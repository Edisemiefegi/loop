import { afterQuiet, nudges, zonedTime, type NudgeInput } from "../../../supabase/functions/_shared/nudges"

const tz = "Africa/Lagos" // UTC+1, no daylight saving
const at = (date: string, time: string) => zonedTime(date, time, tz).getTime()
const base = (now: number, x: Partial<NudgeInput> = {}): NudgeInput => ({ now, tz, prefs: {}, weekStart: "monday", reminders: [], pieces: [], already: new Set(), ...x })

it("sends reminders and time-to-post on time, once", () => {
  const now = at("2026-12-09", "10:05")
  const out = nudges(base(now, { reminders: [{ id: "r1", text: "Call client", date: "2026-12-09", time: "10:00" }], pieces: [{ id: "p1", title: "Reel", date: "2026-12-09", time: "10:00", stage: "Ready" }] }))
  expect(out.map((n) => n.title)).toEqual(["Reminder", "Time to post"])
  expect(nudges(base(now, { reminders: [{ id: "r1", date: "2026-12-09", time: "10:00" }], already: new Set(["r:r1:2026-12-09:10:00"]) }))).toEqual([])
})

it("respects switches and holds notes until quiet hours end", () => {
  const p = { id: "p1", title: "Late post", date: "2026-12-09", time: "23:00", stage: "Ready" }
  expect(nudges(base(at("2026-12-09", "23:05"), { pieces: [p], prefs: { post: false } }))).toEqual([])
  const quiet = { quiet: { from: "22:00", to: "08:00" } }
  expect(nudges(base(at("2026-12-09", "23:05"), { pieces: [p], prefs: quiet }))).toEqual([])
  expect(nudges(base(at("2026-12-10", "08:02"), { pieces: [p], prefs: quiet })).map((n) => n.title)).toEqual(["Time to post"])
  expect(afterQuiet(at("2026-12-09", "12:00"), tz, quiet.quiet)).toBe(at("2026-12-09", "12:00"))
})

it("flags yesterday's missed posts at 9:15, but not skipped or posted ones", () => {
  const pieces = [
    { id: "a", title: "Chaos", date: "2026-12-09", stage: "Editing" },
    { id: "b", title: "Done", date: "2026-12-09", stage: "Posted" },
    { id: "c", title: "Dropped", date: "2026-12-09", stage: "Planning", skipped: "true" },
  ]
  const out = nudges(base(at("2026-12-10", "09:20"), { pieces }))
  expect(out).toHaveLength(1)
  expect(out[0]).toMatchObject({ title: "Missed yesterday's post?", url: "/calendar?day=2026-12-09" })
  expect(out[0]!.body).toContain('"Chaos"')
})

it("sends the Monday plan with the first empty weekday", () => {
  const pieces = [{ id: "a", date: "2026-12-07" }, { id: "b", date: "2026-12-08" }, { id: "c", date: "2026-12-09" }]
  const out = nudges(base(at("2026-12-07", "09:01"), { pieces }))
  expect(out[0]).toMatchObject({ title: "Your week: 3 posts planned", body: "Thursday has nothing yet. Plan something?", url: "/calendar?day=2026-12-10" })
  expect(nudges(base(at("2026-12-08", "09:01"), { pieces })).filter((n) => n.key.startsWith("w:plan"))).toEqual([])
})

it("sends the Friday wrap-up with the best post", () => {
  const pieces = [
    { id: "a", title: "Artist", date: "2026-12-07", stage: "Posted" },
    { id: "b", title: "Group chat", date: "2026-12-09", stage: "Posted" },
    { id: "c", title: "Late", date: "2026-12-10", stage: "Editing" },
  ]
  const out = nudges(base(at("2026-12-11", "17:03"), { pieces, views: { a: 9800, b: 1200 } })).filter((n) => n.key.startsWith("w:wrap"))
  expect(out[0]).toMatchObject({ title: "Your week: 2 of 3 posted", body: 'Best: "Artist" · 9.8K views', url: "/week" })
  expect(nudges(base(at("2026-12-11", "17:03"), { pieces, prefs: { friday: false } })).filter((n) => n.key.startsWith("w:wrap"))).toEqual([])
})
