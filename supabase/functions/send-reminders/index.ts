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
  if (!users.length) return new Response(JSON.stringify({ users: 0, sent }), { headers: { "Content-Type": "application/json" } })

  // Runs every minute, so read as little as possible: only the fields used, only items
  // dated around today (yesterday to tomorrow covers every time zone), in one query per
  // table for everyone. Never select the whole `data` column: it holds images.
  const day = (offset: number) => new Date(now + offset * 864e5).toISOString().slice(0, 10)
  const [from, to] = [day(-1), day(1)]
  const [{ data: profiles }, { data: reminders, error: rErr }, { data: pieces, error: pErr }, { data: done }] = await Promise.all([
    db.from("profiles").select("user_id, tz:data->>timeZone").in("user_id", users),
    db.from("reminders").select("user_id, id, text:data->>text, date:data->>date, time:data->>time, done:data->>done")
      .in("user_id", users).gte("data->>date", from).lte("data->>date", to),
    db.from("pieces").select("user_id, id, title:data->>title, date:data->>publishDate, time:data->>publishTime, stage:data->>stage, skipped:data->>skipped")
      .in("user_id", users).gte("data->>publishDate", from).lte("data->>publishDate", to),
    db.from("sent_notifications").select("user_id, key").in("user_id", users).gte("sent_at", new Date(now - 3 * 864e5).toISOString()),
  ])
  if (rErr || pErr) { console.error("read", rErr ?? pErr); return new Response(JSON.stringify({ error: (rErr ?? pErr)!.message }), { status: 500, headers: { "Content-Type": "application/json" } }) }

  for (const userId of users) {
    const tz = (profiles ?? []).find((p) => p.user_id === userId)?.tz || "UTC"
    const already = new Set((done ?? []).filter((r) => r.user_id === userId).map((r) => r.key))
    const notes: Note[] = []

    for (const r of (reminders ?? []).filter((x) => x.user_id === userId)) {
      if (!r.date || r.done === "true") continue
      const at = zonedTime(r.date, r.time ?? undefined, tz).getTime()
      const key = `r:${r.id}:${r.date}:${r.time ?? ""}`
      if (at <= now && at > windowStart && !already.has(key)) notes.push({ key, title: "Reminder", body: r.text || "You have a reminder.", url: "/calendar" })
    }
    for (const p of (pieces ?? []).filter((x) => x.user_id === userId)) {
      if (!p.date || !p.time || p.stage === "Posted" || p.skipped === "true") continue
      const at = zonedTime(p.date, p.time, tz).getTime()
      const key = `p:${p.id}:${p.date}:${p.time}`
      if (at <= now && at > windowStart && !already.has(key)) notes.push({ key, title: "Time to post", body: `${p.title || "A piece"} is due to go out now.`, url: `/content/${p.id}` })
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
  // once an hour, forget sent-notification records older than a week so the table stays small
  if (new Date(now).getUTCMinutes() === 0) await db.from("sent_notifications").delete().lt("sent_at", new Date(now - 7 * 864e5).toISOString())
  return new Response(JSON.stringify({ users: users.length, sent }), { headers: { "Content-Type": "application/json" } })
})
