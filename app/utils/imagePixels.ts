export const SAMPLE_MAX_SIDE = 128

export async function decodeImagePixels(file: Blob, maxSide: number = SAMPLE_MAX_SIDE): Promise<Uint8ClampedArray> {
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const w = Math.max(1, Math.round(bitmap.width * scale))
    const h = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('no-2d-context')

    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(bitmap, 0, 0, w, h)

    return ctx.getImageData(0, 0, w, h).data
  } finally {
    bitmap.close?.()
  }
}
