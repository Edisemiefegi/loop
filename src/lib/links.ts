/** Works out where a pasted link comes from. No network: real previews come from a server later. */
export function describeLink(raw: string) {
  const url = /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`
  let host = ""
  let path = ""
  try { const u = new URL(url); host = u.hostname.replace(/^(www|m)\./, ""); path = u.pathname } catch { return null }
  const is = (d: string) => host === d || host.endsWith(`.${d}`)
  const source = is("tiktok.com") ? "TikTok" : is("youtube.com") || host === "youtu.be" ? "YouTube" : is("instagram.com") ? "Instagram" : is("vimeo.com") ? "Vimeo" : is("pinterest.com") ? "Pinterest" : is("x.com") || is("twitter.com") ? "X" : host
  const author = /\/(@[\w.-]+)/.exec(path)?.[1]
  const playable = /\/video\/|watch|shorts|\/reel\/|vimeo\.com\/\d/.test(url)
  return { url, source, author, playable }
}

export const findUrl = (text: string) => /https?:\/\/[^\s<>"]+/.exec(text)?.[0]?.replace(/[),.;]+$/, "")
