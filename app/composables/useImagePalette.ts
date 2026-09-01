import type { ImageColor } from '~/utils/extract'

export type ImagePaletteError = '' | 'type' | 'decode' | 'gray'

// `file` is only set on success — `file !== null` ⟺ swatches exist. Doesn't touch the store; `accept` returns the hue.
export function useImagePalette(options: { k?: number, maxSide?: number } = {}) {
  const file = ref<File | null>(null)
  const swatches = ref<ImageColor[]>([])
  const busy = ref(false)
  const error = ref<ImagePaletteError>('')

  // VueUse revokes the previous URL on every change and on scope dispose — do not revoke by hand.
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
    }
    catch {
      error.value = 'decode'
      return null
    }
    finally {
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
