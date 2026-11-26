/**
 * Turns a pasted link into something the app can show itself:
 * an official player, an image, a video or audio file, a PDF, or the page in a frame.
 */
export type Embed =
  | { kind: "iframe"; src: string; ratio: string; source: string; height?: number }
  | { kind: "image" | "video" | "audio"; src: string; source: string }
  | { kind: "page"; src: string; source: string }

const IMG = /\.(png|jpe?g|gif|webp|avif|svg)(\?|#|$)/i
const VID = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i
const AUD = /\.(mp3|wav|m4a|ogg|aac|flac)(\?|#|$)/i
const PDF = /\.pdf(\?|#|$)/i

export function getEmbed(raw: string): Embed | null {
  let u: URL
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`) } catch { return null }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null
  const host = u.hostname.replace(/^(www|m|mobile)\./, "")
  const p = u.pathname
  const is = (d: string) => host === d || host.endsWith(`.${d}`)
  let m: RegExpExecArray | null

  if (is("youtube.com") || host === "youtu.be" || is("youtube-nocookie.com")) {
    const id = host === "youtu.be" ? p.slice(1) : u.searchParams.get("v") ?? /\/(?:shorts|embed|live|v)\/([\w-]{6,})/.exec(p)?.[1]
    if (id && /^[\w-]{6,20}$/.test(id)) {
      const start = u.searchParams.get("t")?.replace(/s$/, "")
      return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0${start && /^\d+$/.test(start) ? `&start=${start}` : ""}`, ratio: /\/shorts\//.test(p) ? "9/16" : "16/9", source: "YouTube" }
    }
  }
  if (is("vimeo.com") && (m = /\/(?:video\/)?(\d+)/.exec(p))) return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}`, ratio: "16/9", source: "Vimeo" }
  if (is("tiktok.com") && (m = /\/video\/(\d+)/.exec(p))) return { kind: "iframe", src: `https://www.tiktok.com/player/v1/${m[1]}?rel=0`, ratio: "9/16", source: "TikTok" }
  if (is("instagram.com") && (m = /\/(p|reel|reels|tv)\/([\w-]+)/.exec(p))) return { kind: "iframe", src: `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed`, ratio: "4/5", source: "Instagram", height: 620 }
  if ((is("x.com") || is("twitter.com")) && (m = /\/status\/(\d+)/.exec(p))) return { kind: "iframe", src: `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&dnt=true`, ratio: "4/5", source: "X", height: 560 }
  if (is("open.spotify.com") && (m = /\/(track|episode|album|playlist|show)\/(\w+)/.exec(p))) return { kind: "iframe", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, ratio: "auto", source: "Spotify", height: m[1] === "track" || m[1] === "episode" ? 152 : 352 }
  if (is("loom.com") && (m = /\/share\/(\w+)/.exec(p))) return { kind: "iframe", src: `https://www.loom.com/embed/${m[1]}`, ratio: "16/9", source: "Loom" }
  if (is("soundcloud.com")) return { kind: "iframe", src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u.href)}&visual=true`, ratio: "auto", source: "SoundCloud", height: 300 }
  if (is("pinterest.com") && (m = /\/pin\/(\d+)/.exec(p))) return { kind: "iframe", src: `https://assets.pinterest.com/ext/embed.html?id=${m[1]}`, ratio: "auto", source: "Pinterest", height: 620 }
  if (is("drive.google.com") && (m = /\/file\/d\/([\w-]+)/.exec(p))) return { kind: "iframe", src: `https://drive.google.com/file/d/${m[1]}/preview`, ratio: "16/9", source: "Google Drive" }
  if (is("figma.com") && /\/(file|design|proto)\//.test(p)) return { kind: "iframe", src: `https://www.figma.com/embed?embed_host=loop&url=${encodeURIComponent(u.href)}`, ratio: "16/10", source: "Figma" }
  if ((is("facebook.com") || host === "fb.watch") && /\/(videos|reel|watch)/.test(p + u.search)) return { kind: "iframe", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.href)}&show_text=false`, ratio: "16/9", source: "Facebook" }

  if (IMG.test(p)) return { kind: "image", src: u.href, source: host }
  if (VID.test(p)) return { kind: "video", src: u.href, source: host }
  if (AUD.test(p)) return { kind: "audio", src: u.href, source: host }
  if (PDF.test(p)) return { kind: "iframe", src: u.href, ratio: "3/4", source: "PDF", height: 720 }
  return { kind: "page", src: u.href, source: host }
}
