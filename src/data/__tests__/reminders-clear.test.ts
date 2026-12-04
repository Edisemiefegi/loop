import { clearAgendaItem, deleteReminder } from "../actions"
import { getData, setData } from "../store"
import { agenda, agendaKey } from "@/lib/agenda"

it("deletes a reminder and Undo brings it back", () => {
  setData((d) => ({ ...d, reminders: [{ id: "r1", text: "Send cut", date: "2026-12-05" }, { id: "r2", text: "Call", date: "2026-12-06" }] }))
  const undo = deleteReminder("r1")
  expect(getData().reminders.map((r) => r.id)).toEqual(["r2"])
  undo()
  expect(getData().reminders.map((r) => r.id).sort()).toEqual(["r1", "r2"])
})

it("clears a post going out from the list until its date changes", () => {
  setData((d) => ({ ...d, reminders: [], keyDates: [], pieces: [{ id: "p1", title: "Game night", format: "Short video", stage: "Ready", progress: 0, platforms: [], publishDate: "2026-12-06" }] }))
  const item = agenda(getData(), "0000-00-00", "2026-12-08", "2026-12-04")[0]!
  const undo = clearAgendaItem(agendaKey(item))
  expect(getData().me.cleared).toContain("due:p1:2026-12-06")
  undo()
  expect(getData().me.cleared).not.toContain("due:p1:2026-12-06")
  clearAgendaItem(agendaKey(item))
  setData((d) => ({ ...d, pieces: d.pieces.map((p) => ({ ...p, publishDate: "2026-12-07" })) }))
  const moved = agenda(getData(), "0000-00-00", "2026-12-08", "2026-12-04")[0]!
  expect(getData().me.cleared).not.toContain(agendaKey(moved))
})
