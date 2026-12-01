export interface PendingArtworkImage {
  large: string
  thumb: string
  original: Blob
  thumbnail: Blob
}

export async function prepareImage(file: File, message: string): Promise<PendingArtworkImage> {
  if (!file.size || file.size > 100 * 1024 * 1024) throw new Error(message)
  const bytes = new Uint8Array(await file.arrayBuffer())
  const matches = (signature: number[], offset = 0) => signature.every((n, i) => bytes[i + offset] === n)
  let extension = ''
  if (matches([255, 216, 255])) extension = 'jpg'
  if (matches([137, 80, 78, 71, 13, 10, 26, 10])) extension = 'png'
  if (matches([82, 73, 70, 70]) && matches([87, 69, 66, 80], 8)) extension = 'webp'
  if (!extension) throw new Error(message)
  const img = new Image()
  const url = URL.createObjectURL(file)
  let thumbnail: Blob
  try {
    img.src = url
    await img.decode()
    const ratio = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(message)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    thumbnail = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      (blob) => blob?.type === 'image/webp' ? resolve(blob) : reject(new Error(message)), 'image/webp', 0.85,
    ))
  } catch {
    throw new Error(message)
  } finally {
    URL.revokeObjectURL(url)
  }
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  const stem = 'extras/uploads/' + Array.from(hash, (n) => n.toString(16).padStart(2, '0')).join('')
  return { large: stem + '.' + extension, thumb: stem + '-thumb.webp', original: file, thumbnail }
}
