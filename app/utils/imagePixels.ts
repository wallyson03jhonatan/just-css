// 128px keeps K-means to single-digit ms — a 12MP photo would be ~1s of main thread.
export const SAMPLE_MAX_SIDE = 128

// Only place touching canvas — happy-dom has no canvas adapter, so this is the sole test-mock seam.
export async function decodeImagePixels(
  file: Blob,
  maxSide: number = SAMPLE_MAX_SIDE,
): Promise<Uint8ClampedArray> {
  // createImageBitmap decodes off-thread; its rejection is already the "undecodable image" signal.
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const w = Math.max(1, Math.round(bitmap.width * scale))
    const h = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    // willReadFrequently forces a CPU-backed surface, so the single getImageData below pays no GPU readback.
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('no-2d-context')

    // White background before the draw so alpha composites against white, like what the user sees against `--bg`.
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    // The browser box-filters the downsample for free (a real average, not point sampling).
    ctx.drawImage(bitmap, 0, 0, w, h)

    return ctx.getImageData(0, 0, w, h).data
  }
  finally {
    bitmap.close?.()
  }
}
