import { dayMarks, postState } from "../post-state"

const today = "2026-12-11"

it("tells posted, missed, skipped and coming up apart", () => {
  expect(postState({ status: "posted", date: "2026-12-01" }, today)).toBe("posted")
  expect(postState({ status: "skipped", date: "2026-12-01" }, today)).toBe("skipped")
  expect(postState({ status: "scheduled", date: "2026-12-10" }, today)).toBe("missed")
  expect(postState({ status: "planned", date: today }, today)).toBe("upcoming")
  expect(postState({ status: "planned", date: "2026-12-20" }, today)).toBe("upcoming")
})

it("shows the most urgent state for a day, and marks reminder-only days", () => {
  const m = dayMarks([
    { status: "posted", date: "2026-12-09" },
    { status: "planned", date: "2026-12-09" },
    { status: "posted", date: "2026-12-08" },
    { status: "posted", date: "2026-12-08" },
  ], today, ["2026-12-12"])
  expect(m["2026-12-09"]).toMatchObject({ state: "missed", count: 1, counts: { posted: 1, missed: 1 } })
  expect(m["2026-12-08"]).toMatchObject({ state: "posted", count: 2 })
  expect(m["2026-12-12"]).toMatchObject({ count: 0, extra: true })
})
