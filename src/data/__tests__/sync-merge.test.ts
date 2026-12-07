import { vi } from "vitest"
vi.mock("@/lib/supabase", () => ({ supabase: null }))
import { keepLocalEdits, prints } from "../sync"
import { emptyData } from "../store"
import type { Idea } from "@/lib/types"

const idea = (id: string, title = id): Idea => ({ id, title, kind: "Concept" })
const data = (ideas: Idea[]) => ({ ...emptyData(), ideas })

it("keeps an idea shared into the app that never reached the cloud", () => {
  const confirmed = prints(data([idea("old")]))
  const now = data([idea("shared"), idea("old")])
  const remote = data([idea("old"), idea("from-phone")])
  expect(keepLocalEdits(remote, confirmed, now).ideas.map((i) => i.id)).toEqual(["shared", "old", "from-phone"])
})

it("keeps local edits and deletions, and takes the cloud's version of everything else", () => {
  const confirmed = prints(data([idea("a"), idea("b"), idea("c")]))
  const now = data([idea("a", "renamed"), idea("c")])
  const remote = data([idea("a"), idea("b"), idea("c", "cloud edit")])
  expect(keepLocalEdits(remote, confirmed, now).ideas).toEqual([idea("a", "renamed"), idea("c", "cloud edit")])
})

it("returns the cloud copy as is when nothing changed here", () => {
  const now = data([idea("a")])
  const remote = data([idea("z")])
  expect(keepLocalEdits(remote, prints(now), now)).toEqual(remote)
})

it("never reads an empty browser as 'delete everything'", () => {
  const confirmed = prints(data([idea("a"), idea("b")]))
  const remote = data([idea("a"), idea("b")])
  expect(keepLocalEdits(remote, confirmed, data([])).ideas.map((i) => i.id)).toEqual(["a", "b"])
})

it("rebuilds a list from ids, changed rows and the local copy, and asks for anything unknown", async () => {
  const { assembleList } = await import("../sync")
  const local = [idea("a", "old a"), idea("b"), idea("gone")]
  const { rows, need } = assembleList(["a", "b", "new"], [{ id: "a", data: idea("a", "edited elsewhere") }], local)
  expect(rows).toEqual([idea("a", "edited elsewhere"), idea("b")])
  expect(need).toEqual(["new"])
})
