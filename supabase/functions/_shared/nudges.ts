// Which notifications a person should get right now. Plain TypeScript (no Deno APIs),
// so the app's tests check the same rules the send-reminders function runs.

export type Note = { key: string; title: string; body: string; url: string }

/** Profile → Notifications. Anything missing counts as on; quiet hours are off unless set. */
export interface NotifyPrefs {
  post?: boolean
  reminders?: boolean
  missed?: boolean
  monday?: boolean
  friday?: boolean
  quiet?: { from: string; to: string } | null
}

export interface ReminderRow { id: string; text?: string | null; date?: string | null; time?: string | null; done?: string | null }
export interface PieceRow { id: string; title?: string | null; date?: string | null; time?: string | null; stage?: string | null; skipped?: string | null }

export interface NudgeInput {
  now: number
  tz: string
  prefs: NotifyPrefs
  weekStart: "monday" | "sunday"
  reminders: ReminderRow[]
  pieces: PieceRow[]
  /** Keys already sent (from sent_notifications), so nothing goes out twice. */
  already: Set<string>
  /** Views per piece id, for the Friday wrap-up. Only fetched when a wrap-up is due. */
  views?: Record<string, number>
}

/** How far back a missed run (or the end of quiet hours) can still catch up. */
export const CATCH_UP = 30 * 60_000

/** "2026-12-01" + "15:00" in a time zone → the moment it happens. */
export function zonedTime(date: string, time: string | undefined, tz: string) {
  const [y, m, d] = date.split("-").map(Number)
  const [hh, mm] = (time || "09:00").split(":").map(Number)
  const guess = Date.UTC(y!, m! - 1, d!, hh!, mm!)
  const parts = localParts(guess, tz)
  const shown = Date.UTC(parts.y, parts.m - 1, parts.d, parts.hh, parts.mm)
  return new Date(guess - (shown - guess))
}

/** The local date, weekday (0 = Sunday) and time of a moment in a time zone. */
export function localParts(at: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short" }).formatToParts(new Date(at)).map((x) => [x.type, x.value]))
  const date = `${p.year}-${p.month}-${p.day}`
  return { y: +p.year!, m: +p.month!, d: +p.day!, hh: +p.hour!, mm: +p.minute!, date, weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday!) }
}

/** A date string moved by whole days. */
export const shiftDate = (date: string, days: number) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 864e5).toISOString().slice(0, 10)
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h! * 60 + (m ?? 0) }

/** If a moment falls in quiet hours, it waits until they end (same rules for every kind of note). */
export function afterQuiet(at: number, tz: string, quiet: NotifyPrefs["quiet"]) {
  if (!quiet) return at
  const from = toMin(quiet.from), to = toMin(quiet.to)
  if (from === to) return at
  const p = localParts(at, tz)
  const now = p.hh * 60 + p.mm
  const inside = from < to ? now >= from && now < to : now >= from || now < to
  if (!inside) return at
  const wait = (to - now + 1440) % 1440
  return at + wait * 60_000
}

const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K` : String(n))
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

/** Every note that is due now for one person. */
export function nudges(i: NudgeInput): Note[] {
  const { now, tz, prefs, already } = i
  const notes: Note[] = []
  const due = (at: number, key: string) => {
    const when = afterQuiet(at, tz, prefs.quiet)
    return when <= now && when > now - CATCH_UP && !already.has(key)
  }
  const live = i.pieces.filter((p) => p.date && p.stage !== "Posted" && p.skipped !== "true")

  // reminders people set, and "time to post"
  if (prefs.reminders !== false) for (const r of i.reminders) {
    if (!r.date || r.done === "true") continue
    const key = `r:${r.id}:${r.date}:${r.time ?? ""}`
    if (due(zonedTime(r.date, r.time ?? undefined, tz).getTime(), key)) notes.push({ key, title: "Reminder", body: r.text || "You have a reminder.", url: `/calendar?day=${r.date}` })
  }
  if (prefs.post !== false) for (const p of live) {
    if (!p.time) continue
    const key = `p:${p.id}:${p.date}:${p.time}`
    if (due(zonedTime(p.date!, p.time, tz).getTime(), key)) notes.push({ key, title: "Time to post", body: `${p.title || "A piece"} is due to go out now.`, url: `/content/${p.id}` })
  }

  const today = localParts(now, tz)

  // the morning after: anything from yesterday that didn't go out
  if (prefs.missed !== false) {
    const yesterday = shiftDate(today.date, -1)
    const missed = live.filter((p) => p.date === yesterday)
    const key = `m:${yesterday}`
    if (missed.length && due(zonedTime(today.date, "09:15", tz).getTime(), key)) {
      notes.push(missed.length === 1
        ? { key, title: "Missed yesterday's post?", body: `"${missed[0]!.title || "A piece"}" didn't go out. Mark it posted, move it or skip it.`, url: `/calendar?day=${yesterday}` }
        : { key, title: "Missed yesterday's posts?", body: `${missed.length} posts from yesterday didn't go out. Mark them posted, move them or skip them.`, url: `/calendar?day=${yesterday}` })
    }
  }

  // start of the week, 9:00: what's planned, and the first empty weekday
  const startDay = i.weekStart === "sunday" ? 0 : 1
  if (prefs.monday !== false && today.weekday === startDay) {
    const key = `w:plan:${today.date}`
    if (due(zonedTime(today.date, "09:00", tz).getTime(), key)) {
      const week = Array.from({ length: 7 }, (_, n) => shiftDate(today.date, n))
      const planned = i.pieces.filter((p) => p.date && week.includes(p.date) && p.skipped !== "true")
      const gap = week.map((d, n) => ({ d, wd: (startDay + n) % 7 })).find(({ d, wd }) => wd >= 1 && wd <= 5 && !planned.some((p) => p.date === d))
      notes.push({
        key,
        title: planned.length ? `Your week: ${planned.length} ${planned.length === 1 ? "post" : "posts"} planned` : "Nothing planned this week yet",
        body: planned.length ? (gap ? `${DAY_NAMES[gap.wd]} has nothing yet. Plan something?` : "Every weekday has something. Nice.") : "Plan your first post of the week?",
        url: `/calendar?day=${gap?.d ?? today.date}`,
      })
    }
  }

  // Friday, 17:00: how the week went
  if (prefs.friday !== false && today.weekday === 5) {
    const key = `w:wrap:${today.date}`
    if (due(zonedTime(today.date, "17:00", tz).getTime(), key)) {
      const back = (5 - startDay + 7) % 7
      const from = shiftDate(today.date, -back)
      const week = i.pieces.filter((p) => p.date && p.date >= from && p.date <= today.date && p.skipped !== "true")
      const posted = week.filter((p) => p.stage === "Posted")
      if (week.length) {
        const best = posted.map((p) => ({ p, v: i.views?.[p.id] ?? 0 })).sort((a, b) => b.v - a.v)[0]
        notes.push({
          key,
          title: `Your week: ${posted.length} of ${week.length} posted`,
          body: best && best.v ? `Best: "${best.p.title || "A piece"}" · ${views(best.v)} views` : posted.length === week.length ? "Everything went out. Well done." : "See how the week went.",
          url: "/week",
        })
      }
    }
  }
  return notes
}

/** Whether anyone could get a Friday wrap-up now (so views are only fetched when needed). */
export const wrapUpWindow = (now: number, tz: string) => {
  const p = localParts(now, tz)
  return p.weekday === 5 && p.hh * 60 + p.mm >= 17 * 60 && p.hh * 60 + p.mm < 17 * 60 + 30 + 12 * 60
}
