import type { ImageColor } from '~/utils/extract'

export type ImagePaletteError = '' | 'type' | 'decode' | 'gray'

/**
 * Invariant that simplifies everything else: `file` is only set on SUCCESS. So
 * `file !== null` ⟺ `swatches.length > 0` ⟺ the last extraction worked. Every
 * failure leaves the empty state up with one error line — no half-state, no
 * rollback.
 *
 * Does not touch the store: `accept` returns the primary's hue and the component
 * applies it, so both entry points (drop and input) share one path.
 */
export function useImagePalette(options: { k?: number; maxSide?: number } = {}) {
  const file = ref<File | null>(null)
  const swatches = ref<ImageColor[]>([])
  const busy = ref(false)
  const error = ref<ImagePaletteError>('')

  // VueUse already revokes the previous URL on every change and on scope dispose
  // — do not revoke by hand. With `file` null (including on SSR) it never even
  // calls createObjectURL.
  const previewUrl = useObjectUrl(file)

  async function accept(f?: File | null): Promise<number | null> {
    if (!f || !f.type.startsWith('image/')) {
      error.value = 'type'
      return null
    }
    busy.value = true
    try {
      const pixels = await decodeImagePixels(f, options.maxSide)
      const palette = toImagePalette(extractColors(pixels, { k: options.k }))
      // Grayscale image: the hue would be numeric noise. Apply nothing.
      if (!palette.length) {
        error.value = 'gray'
        return null
      }
      file.value = f
      swatches.value = palette
      error.value = ''
      return palette[0]!.h
    } catch {
      error.value = 'decode'
      return null
    } finally {
      busy.value = false
    }
  }

  function clear() {
    file.value = null
    swatches.value = []
    error.value = ''
  }

  return { file, previewUrl, swatches, busy, error, accept, clear }
}
