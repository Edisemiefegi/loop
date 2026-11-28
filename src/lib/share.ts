import { findUrl } from "@/lib/links"
import { SHARE_CACHE, sharedFileKey } from "@/lib/share-keys"

export interface Shared { title: string; body: string; url?: string }

/**
 * What another app sent through the share sheet. Apps fill the fields differently:
 * TikTok and Instagram put the link inside the text, some send only a URL, others a
 * page title. This pulls out one link, a name and a note without repeating the link.
 */
export function parseShared(p: { title?: string | null; text?: string | null; url?: string | null }): Shared {
  const title = (p.title ?? "").trim()
  const text = (p.text ?? "").trim()
  const url = (p.url ?? "").trim() || findUrl(text) || findUrl(title)
  const strip = (s: string) => (url ? s.split(url).join(" ") : s).replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim()
  const body = strip(text)
  const name = strip(title)
  return {
    // a page title is a good name; when there's none, the first line of a short note works
    title: name || (body && body.length <= 80 && !body.includes("\n") ? body : ""),
    body: name || body.length > 80 || body.includes("\n") ? body : "",
    url: url || undefined,
  }
}

/** Images the service worker held for us; read once, then cleared. */
export async function takeSharedFiles(count: number): Promise<File[]> {
  if (!count || !("caches" in self)) return []
  const cache = await caches.open(SHARE_CACHE)
  const files: File[] = []
  for (let i = 0; i < count; i++) {
    const res = await cache.match(sharedFileKey(i))
    if (!res) continue
    const blob = await res.blob()
    files.push(new File([blob], decodeURIComponent(res.headers.get("x-name") || "") || `shared-${i + 1}`, { type: blob.type }))
  }
  await caches.delete(SHARE_CACHE)
  return files
}
