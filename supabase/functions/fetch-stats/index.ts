// Supabase Edge Function: fetches YouTube views, likes and comments for posts that have
// a link to the live video, and stores them in post_stats (the app reads them as "auto").
//
// Two ways in:
//   - the daily schedule (migrations/0008_post_stats.sql), with the x-cron-secret header: everyone
//   - the app's "Update YouTube" button, with the person's sign-in token: just their posts
//   - the "Get numbers from YouTube" button, with a sign-in token and { url }: one video, nothing saved
// Deploy with: supabase functions deploy fetch-stats --no-verify-jwt
// (it checks the secret or the token itself)
//
// Secrets it needs: YOUTUBE_API_KEY (Google Cloud → YouTube Data API v3), CRON_SECRET.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

import { createClient } from "npm:@supabase/supabase-js@2"
import { toResults, youtubeId } from "../_shared/youtube.ts"

const env = (k: string) => Deno.env.get(k) ?? ""
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } })

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } })

type Row = { user_id: string; id: string; url: string | null }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  if (req.method !== "POST") return json({ error: "Use POST." }, 405)

  // who this run is for: everyone (schedule) or the signed-in person (button)
  let onlyUser: string | null = null
  const fromCron = !!env("CRON_SECRET") && req.headers.get("x-cron-secret") === env("CRON_SECRET")
  if (!fromCron) {
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
    const { data, error } = token ? await db.auth.getUser(token) : { data: { user: null }, error: true }
    if (error || !data.user) return json({ error: "Sign in to update numbers." }, 401)
    onlyUser = data.user.id
  }
  if (!env("YOUTUBE_API_KEY")) return json({ error: "Automatic YouTube numbers aren't set up yet." })

  // the "Get numbers from YouTube" button: look up one video and return its numbers, saving nothing
  const body = await req.json().catch(() => ({})) as { url?: string }
  if (onlyUser && body.url) {
    const vid = youtubeId(body.url)
    if (!vid) return json({ error: "That isn't a YouTube video link." })
    const api = new URL("https://www.googleapis.com/youtube/v3/videos")
    api.searchParams.set("part", "statistics")
    api.searchParams.set("id", vid)
    api.searchParams.set("key", env("YOUTUBE_API_KEY"))
    const res = await fetch(api, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok) { console.error("youtube", res.status, await res.text()); return json({ error: "YouTube didn't answer. Try again later." }) }
    const item = ((await res.json()) as { items?: { statistics: Record<string, string> }[] }).items?.[0]
    if (!item) return json({ error: "YouTube couldn't find that video. Is it public?" })
    return json({ results: toResults(item.statistics, new Date().toISOString()) })
  }

  // only the link, never the whole row (it can hold images)
  let q = db.from("posts").select("user_id, id, url:data->>url").in("data->>platform", ["youtube", "shorts"]).not("data->>url", "is", null)
  if (onlyUser) q = q.eq("user_id", onlyUser)
  const { data: rows, error } = await q
  if (error) { console.error("posts", error); return json({ error: "Couldn't read posts." }, 500) }

  const byVideo = new Map<string, Row[]>()
  for (const r of (rows ?? []) as Row[]) {
    const vid = youtubeId(r.url)
    if (vid) byVideo.set(vid, [...(byVideo.get(vid) ?? []), r])
  }

  const at = new Date().toISOString()
  const ids = [...byVideo.keys()]
  let updated = 0
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50)
    const api = new URL("https://www.googleapis.com/youtube/v3/videos")
    api.searchParams.set("part", "statistics")
    api.searchParams.set("id", batch.join(","))
    api.searchParams.set("key", env("YOUTUBE_API_KEY"))
    const res = await fetch(api, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok) { console.error("youtube", res.status, await res.text()); return json({ error: "YouTube didn't answer. Try again later.", updated }, 502) }
    const body = (await res.json()) as { items?: { id: string; statistics: Record<string, string> }[] }
    const stats = (body.items ?? []).flatMap((item) => (byVideo.get(item.id) ?? []).map((r) => ({ user_id: r.user_id, post_id: r.id, data: toResults(item.statistics, at), updated_at: at })))
    if (stats.length) {
      const saved = await db.from("post_stats").upsert(stats)
      if (saved.error) { console.error("post_stats", saved.error); return json({ error: "Couldn't save numbers.", updated }, 500) }
      updated += stats.length
    }
  }
  return json({ updated })
})
