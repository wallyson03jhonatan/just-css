import type { ImageColor } from '~/utils/extract'

export type ImagePaletteError = '' | 'type' | 'decode' | 'gray'

export function useImagePalette(options: { k?: number; maxSide?: number } = {}) {
  const file = ref<File | null>(null)
  const swatches = ref<ImageColor[]>([])
  const busy = ref(false)
  const error = ref<ImagePaletteError>('')

  const previewUrl = useObjectUrl(file)

  let latest = 0

  async function accept(f?: File | null): Promise<number | null> {
    const request = ++latest
    if (!f || !f.type.startsWith('image/')) {
      busy.value = false
      error.value = 'type'
      return null
    }
    busy.value = true
    try {
      const pixels = await decodeImagePixels(f, options.maxSide)
      if (request !== latest) return null
      const palette = toImagePalette(extractColors(pixels, { k: options.k }))
      if (!palette.length) {
        error.value = 'gray'
        return null
      }
      file.value = f
      swatches.value = palette
      error.value = ''
      return palette[0]!.h
    } catch {
      if (request === latest) error.value = 'decode'
      return null
    } finally {
      if (request === latest) busy.value = false
    }
  }

  function clear() {
    file.value = null
    swatches.value = []
    error.value = ''
  }

  return { file, previewUrl, swatches, busy, error, accept, clear }
}
