// Plain TypeScript (no Deno APIs) so the app's tests can check it too.
// Kept in step with src/lib/links.ts and src/lib/share.ts.
const findUrl = (text: string) => /https?:\/\/[^\s<>"]+/.exec(text)?.[0]?.replace(/[),.;]+$/, "")

export function describeLink(raw: string) {
  const url = /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`
  let host = "", path = ""
  try { const u = new URL(url); host = u.hostname.replace(/^(www|m)\./, ""); path = u.pathname } catch { return undefined }
  const is = (d: string) => host === d || host.endsWith(`.${d}`)
  const source = is("tiktok.com") ? "TikTok" : is("youtube.com") || host === "youtu.be" ? "YouTube" : is("instagram.com") ? "Instagram" : is("vimeo.com") ? "Vimeo" : is("pinterest.com") ? "Pinterest" : is("x.com") || is("twitter.com") ? "X" : host
  const author = /\/(@[\w.-]+)/.exec(path)?.[1]
  const playable = /\/video\/|watch|shorts|\/reel\/|vimeo\.com\/\d/.test(url)
  return { url, source, ...(author ? { author } : {}), playable }
}

export function parseShared(p: { title?: string; text?: string; url?: string }) {
  const title = (p.title ?? "").trim()
  const text = (p.text ?? "").trim()
  const url = (p.url ?? "").trim() || findUrl(text) || findUrl(title)
  const strip = (s: string) => (url ? s.split(url).join(" ") : s).replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim()
  const body = strip(text)
  const name = strip(title)
  return {
    title: name || (body && body.length <= 80 && !body.includes("\n") ? body : ""),
    body: name || body.length > 80 || body.includes("\n") ? body : "",
    url: url || undefined,
  }
}

/** Width and height from a JPEG or PNG's header, without decoding it. */
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  if (b[0] === 0x89 && b[1] === 0x50) return { width: (b[16]! << 24) | (b[17]! << 16) | (b[18]! << 8) | b[19]!, height: (b[20]! << 24) | (b[21]! << 16) | (b[22]! << 8) | b[23]! }
  if (b[0] !== 0xff || b[1] !== 0xd8) return null
  let i = 2
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue }
    const marker = b[i + 1]!
    const len = (b[i + 2]! << 8) | b[i + 3]!
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: (b[i + 5]! << 8) | b[i + 6]!, width: (b[i + 7]! << 8) | b[i + 8]! }
    i += 2 + len
  }
  return null
}

