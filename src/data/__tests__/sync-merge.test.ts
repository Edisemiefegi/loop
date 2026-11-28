import { vi } from "vitest"
vi.mock("@/lib/supabase", () => ({ supabase: null }))
import { keepLocalEdits } from "../sync"
import { emptyData } from "../store"
import type { Idea } from "@/lib/types"

const idea = (id: string, title = id): Idea => ({ id, title, kind: "Concept" })

it("keeps an idea shared into the app while the cloud copy was loading", () => {
  const before = { ...emptyData(), ideas: [idea("old")] }
  const now = { ...before, ideas: [idea("shared"), idea("old")] }
  const remote = { ...emptyData(), ideas: [idea("old"), idea("from-phone")] }
  expect(keepLocalEdits(remote, before, now).ideas.map((i) => i.id)).toEqual(["shared", "old", "from-phone"])
})

it("keeps local edits and deletions, and leaves untouched items as the cloud has them", () => {
  const before = { ...emptyData(), ideas: [idea("a"), idea("b"), idea("c")] }
  const now = { ...before, ideas: [idea("a", "renamed"), idea("c")] }
  const remote = { ...emptyData(), ideas: [idea("a"), idea("b"), idea("c", "cloud edit")] }
  expect(keepLocalEdits(remote, before, now).ideas).toEqual([idea("a", "renamed"), idea("c", "cloud edit")])
})

it("returns the cloud copy as is when nothing changed locally", () => {
  const before = { ...emptyData(), ideas: [idea("a")] }
  const remote = { ...emptyData(), ideas: [idea("z")] }
  expect(keepLocalEdits(remote, before, before)).toEqual(remote)
})
