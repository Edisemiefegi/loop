import { emptyData, withCollections } from "../store"
import { episodeOf, progressOf } from "../selectors"
import type { Piece } from "@/lib/types"

const piece = (id: string, x: Partial<Piece> = {}): Piece => ({ id, title: id, format: "Short video", stage: "Planning", progress: 0, platforms: [], ...x })

it("turns old free-text series and campaign names into collections", () => {
  const d = withCollections({ ...emptyData(), pieces: [piece("a", { series: "Tips", campaign: "Launch" }), piece("b", { series: "tips" })] })
  expect(d.collections.map((c) => [c.kind, c.name])).toEqual([["series", "Tips"], ["campaign", "Launch"]])
  expect(d.pieces[0]!.seriesId).toBe(d.pieces[1]!.seriesId)
  expect(d.pieces[0]).not.toHaveProperty("series")
})

it("numbers episodes by posting date and counts campaign progress", () => {
  const d = { ...emptyData(), pieces: [piece("late", { seriesId: "s", publishDate: "2026-12-09" }), piece("early", { seriesId: "s", publishDate: "2026-12-02" })] }
  expect([episodeOf(d, "early"), episodeOf(d, "late")]).toEqual([1, 2])
  expect(progressOf([piece("x", { stage: "Posted" }), piece("y", { stage: "Ready", publishDate: "2026-12-01" }), piece("z")])).toMatchObject({ posted: 1, scheduled: 1, toMake: 1 })
})

it("brings back a campaign whose record was lost, keeping its pieces together", () => {
  const d = withCollections({ ...emptyData(), collections: [], pieces: [piece("a", { campaignId: "c1" }), piece("b", { campaignId: "c1" }), piece("c", { seriesId: "s1" })] })
  expect(d.collections.map((c) => [c.id, c.kind, c.name])).toEqual([["c1", "campaign", "Recovered campaign"], ["s1", "series", "Recovered series"]])
})
