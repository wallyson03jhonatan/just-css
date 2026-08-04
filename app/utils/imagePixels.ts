// 128 px = up to 16,384 pixels = 64 KB: K-means on that takes single-digit
// milliseconds, synchronously, with no worker. A raw 12 MP photo would be a
// 48 MB buffer and ~1 s of main thread.
export const SAMPLE_MAX_SIDE = 128

/**
 * The ONLY point in the whole extraction flow that touches canvas — which is why
 * it lives in its own file: happy-dom has no canvas adapter (`getContext('2d')`
 * returns `null`), so this is the seam the integration tests mock, leaving the
 * rest of the pipeline (extractColors, toImagePalette, store, render) real.
 */
export async function decodeImagePixels(
  file: Blob,
  maxSide: number = SAMPLE_MAX_SIDE
): Promise<Uint8ClampedArray> {
  // createImageBitmap decodes off the main thread and its rejection already is
  // the "undecodable image" signal — no <img> load/error plumbing.
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const w = Math.max(1, Math.round(bitmap.width * scale))
    const h = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    // willReadFrequently forces a CPU-backed surface: the single getImageData
    // below pays no GPU readback.
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('no-2d-context')

    // White background before the draw: pixels with alpha composite against
    // white, which is also what the user sees against `--bg`. Kills the entire
    // transparent-PNG class of bugs before it reaches the extractor.
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    // The browser box-filters the downsample for free (a real average, not point sampling).
    ctx.drawImage(bitmap, 0, 0, w, h)

    return ctx.getImageData(0, 0, w, h).data
  } finally {
    bitmap.close?.()
  }
}
