import type { Media } from "./types"

/** Shrinks a picked image and returns it as a data URL. Swapped for Supabase Storage later. */
export async function fileToMedia(file: File, maxSide = 1200): Promise<Media> {
  const bitmap = await createImageBitmap(file)
  const k = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(bitmap.width * k))
  canvas.height = Math.max(1, Math.round(bitmap.height * k))
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return { url: canvas.toDataURL("image/jpeg", 0.82), width: canvas.width, height: canvas.height, alt: "" }
}

export async function filesToMedia(files: File[]) {
  const out: Media[] = []
  for (const f of files) {
    try { out.push(await fileToMedia(f)) } catch { /* unreadable image: skip it */ }
  }
  return out
}
