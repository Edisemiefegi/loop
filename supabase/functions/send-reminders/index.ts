// Supabase Edge Function: sends phone notifications for reminders and for posts
// that are due to go out. Called every minute by pg_cron (see migrations/0004_schedule.sql),
// protected by a shared secret instead of a user token.
//
// Secrets it needs (set with: npx supabase secrets set --env-file supabase/functions.env):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

import { createClient } from "npm:@supabase/supabase-js@2"
import webpush from "npm:web-push@3.6.7"

const env = (k: string) => Deno.env.get(k) ?? ""
webpush.setVapidDetails(env("VAPID_SUBJECT") || "mailto:hello@example.com", env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"))
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } })

/** "2026-12-01" + "15:00" in a time zone → the moment it happens. */
function zonedTime(date: string, time: string | undefined, tz: string) {
  const [y, m, d] = date.split("-").map(Number)
  const [hh, mm] = (time || "09:00").split(":").map(Number)
  const guess = Date.UTC(y!, m! - 1, d!, hh!, mm!)
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess)).map((p) => [p.type, p.value]))
  const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute)
  return new Date(guess - (shown - guess))
}

type Note = { key: string; title: string; body: string; url: string }

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== env("CRON_SECRET") || !env("CRON_SECRET")) return new Response("Forbidden", { status: 403 })
  const now = Date.now()
  const windowStart = now - 30 * 60_000 // catch up on anything missed in the last 30 minutes, never hours late

  const { data: subs, error } = await db.from("push_subscriptions").select("user_id, endpoint, p256dh, auth")
  // say so instead of quietly reporting no users (e.g. missing table grants for service_role)
  if (error) { console.error("push_subscriptions", error); return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } }) }
  const users = [...new Set((subs ?? []).map((s) => s.user_id))]
  let sent = 0

  for (const userId of users) {
    const [{ data: profile }, { data: reminders }, { data: pieces }, { data: done }] = await Promise.all([
      db.from("profiles").select("data").eq("user_id", userId).maybeSingle(),
      db.from("reminders").select("id, data").eq("user_id", userId),
      db.from("pieces").select("id, data").eq("user_id", userId),
      db.from("sent_notifications").select("key").eq("user_id", userId).gte("sent_at", new Date(now - 7 * 864e5).toISOString()),
    ])
    const tz = (profile?.data?.timeZone as string) || "UTC"
    const already = new Set((done ?? []).map((r) => r.key))
    const notes: Note[] = []

    for (const r of reminders ?? []) {
      const x = r.data as { text?: string; date?: string; time?: string; done?: boolean }
      if (!x.date || x.done) continue
      const at = zonedTime(x.date, x.time, tz).getTime()
      const key = `r:${r.id}:${x.date}:${x.time ?? ""}`
      if (at <= now && at > windowStart && !already.has(key)) notes.push({ key, title: "Reminder", body: x.text || "You have a reminder.", url: "/calendar" })
    }
    for (const p of pieces ?? []) {
      const x = p.data as { title?: string; publishDate?: string; publishTime?: string; stage?: string }
      if (!x.publishDate || !x.publishTime || x.stage === "Posted") continue
      const at = zonedTime(x.publishDate, x.publishTime, tz).getTime()
      const key = `p:${p.id}:${x.publishDate}:${x.publishTime}`
      if (at <= now && at > windowStart && !already.has(key)) notes.push({ key, title: "Time to post", body: `${x.title || "A piece"} is due to go out now.`, url: `/content/${p.id}` })
    }

    for (const n of notes) {
      const mine = (subs ?? []).filter((s) => s.user_id === userId)
      await Promise.all(mine.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: n.title, body: n.body, url: n.url, tag: n.key }), { TTL: 3600 })
          sent++
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode
          console.error("push failed", code, (e as { body?: string }).body)
          if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint) // device unsubscribed
        }
      }))
      await db.from("sent_notifications").upsert({ user_id: userId, key: n.key })
    }
  }
  return new Response(JSON.stringify({ users: users.length, sent }), { headers: { "Content-Type": "application/json" } })
})
