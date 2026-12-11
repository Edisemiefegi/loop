// Supabase Edge Function: sends phone notifications: reminders, posts due to go out,
// yesterday's missed posts, the start-of-week plan and the Friday wrap-up
// (rules in ../_shared/nudges.ts, each one switchable in Profile). Called every minute by pg_cron (see migrations/0004_schedule.sql),
// protected by a shared secret instead of a user token.
//
// Secrets it needs (set with: npx supabase secrets set --env-file supabase/functions.env):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

import { createClient } from "npm:@supabase/supabase-js@2"
import webpush from "npm:web-push@3.6.7"
import { nudges, wrapUpWindow, type NotifyPrefs } from "../_shared/nudges.ts"

const env = (k: string) => Deno.env.get(k) ?? ""
webpush.setVapidDetails(env("VAPID_SUBJECT") || "mailto:hello@example.com", env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"))
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } })

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== env("CRON_SECRET") || !env("CRON_SECRET")) return new Response("Forbidden", { status: 403 })
  const now = Date.now()

  const { data: subs, error } = await db.from("push_subscriptions").select("user_id, endpoint, p256dh, auth")
  // say so instead of quietly reporting no users (e.g. missing table grants for service_role)
  if (error) { console.error("push_subscriptions", error); return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } }) }
  const users = [...new Set((subs ?? []).map((s) => s.user_id))]
  let sent = 0
  if (!users.length) return new Response(JSON.stringify({ users: 0, sent }), { headers: { "Content-Type": "application/json" } })

  // Runs every minute, so read as little as possible: only the fields used, only items
  // dated in the 8 days either side of today (the week view for the Monday plan and the
  // Friday wrap-up), in one query per table for everyone. Never select the whole `data`
  // column: it holds images.
  const day = (offset: number) => new Date(now + offset * 864e5).toISOString().slice(0, 10)
  const [from, to] = [day(-8), day(8)]
  const [{ data: profiles }, { data: reminders, error: rErr }, { data: pieces, error: pErr }, { data: done }] = await Promise.all([
    db.from("profiles").select("user_id, tz:data->>timeZone, weekStart:data->>weekStart, notify:data->notify").in("user_id", users),
    db.from("reminders").select("user_id, id, text:data->>text, date:data->>date, time:data->>time, done:data->>done")
      .in("user_id", users).gte("data->>date", day(-1)).lte("data->>date", day(1)),
    db.from("pieces").select("user_id, id, title:data->>title, date:data->>publishDate, time:data->>publishTime, stage:data->>stage, skipped:data->>skipped")
      .in("user_id", users).gte("data->>publishDate", from).lte("data->>publishDate", to),
    db.from("sent_notifications").select("user_id, key").in("user_id", users).gte("sent_at", new Date(now - 3 * 864e5).toISOString()),
  ])
  if (rErr || pErr) { console.error("read", rErr ?? pErr); return new Response(JSON.stringify({ error: (rErr ?? pErr)!.message }), { status: 500, headers: { "Content-Type": "application/json" } }) }
  const prof = (id: string) => (profiles ?? []).find((p) => p.user_id === id)
  const tzOf = (id: string) => prof(id)?.tz || "UTC"

  // views for the Friday wrap-up: only fetched on Friday evenings, only for people who get one
  const wrapUsers = users.filter((u) => (prof(u)?.notify as NotifyPrefs | null)?.friday !== false && wrapUpWindow(now, tzOf(u)))
  const views: Record<string, Record<string, number>> = {}
  if (wrapUsers.length) {
    const [typed, auto] = await Promise.all([
      db.from("posts").select("user_id, id, piece:data->>pieceId, v:data->results->>views").in("user_id", wrapUsers).gte("data->>date", from).lte("data->>date", to),
      db.from("post_stats").select("user_id, post_id, v:data->>views").in("user_id", wrapUsers),
    ])
    const autoV = new Map((auto.data ?? []).map((r) => [`${r.user_id}:${r.post_id}`, Number(r.v) || 0]))
    for (const r of typed.data ?? []) {
      const v = autoV.get(`${r.user_id}:${r.id}`) ?? (Number(r.v) || 0)
      const m = (views[r.user_id] ??= {})
      if (r.piece) m[r.piece] = (m[r.piece] ?? 0) + v
    }
  }

  for (const userId of users) {
    const notes = nudges({
      now,
      tz: tzOf(userId),
      prefs: (prof(userId)?.notify as NotifyPrefs | null) ?? {},
      weekStart: prof(userId)?.weekStart === "sunday" ? "sunday" : "monday",
      reminders: (reminders ?? []).filter((x) => x.user_id === userId),
      pieces: (pieces ?? []).filter((x) => x.user_id === userId),
      already: new Set((done ?? []).filter((r) => r.user_id === userId).map((r) => r.key)),
      views: views[userId],
    })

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
