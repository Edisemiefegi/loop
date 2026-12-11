import { emptyData } from "@/data/store"
import { brandInsights, compact, resultsOf, stuckPieces, viewsForPieces, weekSummary } from "../insights"
import { toResults, youtubeId } from "../../../supabase/functions/_shared/youtube"
import type { Piece, Post } from "@/lib/types"

const today = "2026-11-28" // a Saturday
const piece = (id: string, x: Partial<Piece> = {}): Piece => ({ id, title: id, format: "Short video", stage: "Posted", progress: 0, platforms: [], brandId: "b", ...x })
const post = (id: string, pieceId: string, date: string, views?: number, x: Partial<Post> = {}): Post => ({
  id, pieceId, title: pieceId, brandId: "b", platform: "tiktok", date, status: "posted",
  ...(views != null ? { results: { views, updatedAt: "2026-11-28T00:00:00Z", source: "manual" as const } } : {}), ...x,
})
const brand = { id: "b", name: "Drawam", color: "#000", pillars: [{ id: "p1", name: "Chaos", target: 40, about: "", angles: "" }, { id: "p2", name: "Friends", target: 40, about: "", angles: "" }] }

const data = () => ({
  ...emptyData(),
  brands: [brand as never],
  pieces: [
    piece("a", { pillar: "Chaos", format: "Short video" }),
    piece("b2", { pillar: "Chaos", format: "Carousel" }),
    piece("c", { pillar: "Friends", format: "Short video" }),
    piece("old", { pillar: "Friends" }),
    piece("late", { pillar: "Friends", stage: "Editing" }),
  ],
  posts: [
    post("a1", "a", "2026-11-20", 9000, { time: "19:00" }),
    post("a2", "a", "2026-11-20", 1000, { platform: "instagram", time: "19:00" }),
    post("b1", "b2", "2026-11-25", 3000),
    post("c1", "c", "2026-11-26"),
    post("o1", "old", "2026-10-10", 5000),
    post("l1", "late", "2026-11-27", undefined, { status: "planned" }),
  ],
})

it("adds up a brand's last 30 days and compares with the 30 before", () => {
  const s = brandInsights(data(), "b", 30, {}, today)
  expect(s.views).toBe(13000)
  expect(s.change).toBeCloseTo(13000 / 5000 - 1)
  expect([s.posted, s.planned, s.measured]).toEqual([4, 5, 3])
  expect(s.bestPillar).toEqual({ name: "Chaos", avg: 6500 })
  expect(s.bestFormat?.name).toBe("Short video")
  expect(s.bestTime?.name).toBe("Fri, 7 PM")
  expect(s.top.map((t) => [t.piece.id, t.views])).toEqual([["a", 10000], ["b2", 3000]])
  expect(s.pillars.find((p) => p.name === "Chaos")).toEqual({ name: "Chaos", share: 0.5, target: 0.4 })
})

it("prefers automatic numbers over typed-in ones", () => {
  const d = data()
  const auto = { a1: { views: 20000, updatedAt: "x", source: "youtube" as const } }
  expect(resultsOf(d.posts[0]!, auto)?.views).toBe(20000)
  expect(brandInsights(d, "b", 30, auto, today).views).toBe(24000)
  expect(viewsForPieces(d, new Set(["a"]), auto)).toBe(21000)
})

it("sums this week and counts what went out on time", () => {
  const w = weekSummary(data(), {}, 1, today)
  expect([w.posted, w.due, w.views]).toEqual([2, 3, 3000])
  expect(w.top?.piece.id).toBe("b2")
})

it("finds pieces stuck in a stage for 5 days or more", () => {
  const d = { ...data(), pieces: [piece("s1", { stage: "Feedback", stageAt: "2026-11-20T10:00:00Z" }), piece("s2", { stage: "Feedback", stageAt: "2026-11-27T10:00:00Z" }), piece("s3", { stage: "Ready", stageAt: "2026-11-01T10:00:00Z" })] }
  expect(stuckPieces(d, 5, new Date("2026-11-28T12:00:00Z")).map((s) => [s.stage, s.pieces.map((p) => p.id)])).toEqual([["Feedback", ["s1"]]])
})

it("reads YouTube video ids from every kind of link", () => {
  expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toBe("dQw4w9WgXcQ")
  expect(youtubeId("https://youtu.be/dQw4w9WgXcQ?si=abc")).toBe("dQw4w9WgXcQ")
  expect(youtubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ")
  expect(youtubeId("https://m.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ")
  expect(youtubeId("https://www.tiktok.com/@a/video/1")).toBeNull()
  expect(youtubeId("not a link")).toBeNull()
  expect(toResults({ viewCount: "1200", commentCount: "4" }, "t")).toEqual({ views: 1200, likes: undefined, comments: 4, updatedAt: "t", source: "youtube" })
  expect(compact(12400)).toMatch(/12\.4/)
})

it("builds the weekly report with a streak and next week's gaps", async () => {
  const { weekReport } = await import("../insights")
  const P = (id: string, date: string, stage: Piece["stage"], x: Partial<Piece> = {}) => piece(id, { publishDate: date, stage, ...x })
  const d = {
    ...emptyData(),
    pieces: [
      P("w1", "2026-11-23", "Posted"), P("w2", "2026-11-30", "Posted"), P("w3", "2026-12-01", "Posted"),
      P("t1", "2026-12-07", "Posted"), P("t2", "2026-12-09", "Editing"), P("t3", "2026-12-10", "Planning", { skipped: true }),
      P("n1", "2026-12-15", "Planning"),
    ],
    posts: [post("o1", "t1", "2026-12-07", 9800), post("o2", "w2", "2026-11-30", 4900)],
  }
  const r = weekReport(d, {}, 1, "2026-12-11")
  expect([r.from, r.to, r.posted, r.due, r.views]).toEqual(["2026-12-07", "2026-12-13", 1, 2, 9800])
  expect(r.change).toBeCloseTo(1)
  expect(r.best?.piece.id).toBe("t1")
  expect(r.streak).toBe(2)
  expect(r.next).toEqual({ planned: 1, openDays: 6, from: "2026-12-14" })
})
