// Plain TypeScript (no Deno APIs) so the app's tests can check it too.

/** The video id from any YouTube link: watch?v=, youtu.be/, /shorts/, /live/, /embed/. */
export function youtubeId(raw: string | undefined | null): string | null {
  if (!raw) return null
  let u: URL
  try { u = new URL(raw.trim()) } catch { return null }
  const host = u.hostname.replace(/^(www|m|music)\./, "")
  const ok = (id?: string | null) => (id && /^[\w-]{11}$/.test(id) ? id : null)
  if (host === "youtu.be") return ok(u.pathname.split("/")[1])
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null
  if (u.pathname === "/watch") return ok(u.searchParams.get("v"))
  const m = /^\/(shorts|live|embed|v)\/([\w-]{11})/.exec(u.pathname)
  return ok(m?.[2])
}

/** YouTube's statistics for one video → Loopee's results. Counts come as strings; hidden ones are missing. */
export function toResults(stats: { viewCount?: string; likeCount?: string; commentCount?: string }, at: string) {
  const n = (v?: string) => (v == null || v === "" ? undefined : Number(v))
  return { views: n(stats.viewCount), likes: n(stats.likeCount), comments: n(stats.commentCount), updatedAt: at, source: "youtube" as const }
}
