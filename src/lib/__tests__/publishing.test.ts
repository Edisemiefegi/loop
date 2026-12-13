import { applyShared, extraFields, keepOldCaptions, textLimit, toSharedModel } from "../publishing"
import type { Piece, Post } from "../types"

const piece: Piece = { id: "p", title: "Cut faster", format: "Short video", stage: "Planning", progress: 0, platforms: ["tiktok", "youtube"], caption: "Three cuts.", hashtags: ["editing"], publishDate: "2026-12-01", publishTime: "18:00" }
const post = (platform: Post["platform"], extra: Partial<Post> = {}): Post => ({ id: platform, pieceId: "p", title: "", platform, date: "", status: "planned", fields: {}, ...extra })

it("shares caption, hashtags and schedule with every platform", () => {
  const tt = applyShared(piece, post("tiktok"))
  expect(tt.fields).toMatchObject({ caption: "Three cuts.", hashtags: ["editing"] })
  expect([tt.date, tt.time, tt.title]).toEqual(["2026-12-01", "18:00", "Cut faster"])
  // YouTube has no hashtag box, so hashtags go at the end of the description
  expect(applyShared(piece, post("youtube")).fields?.description).toBe("Three cuts.\n\n#editing")
})

it("always uses the shared caption, date and stage", () => {
  const o = applyShared(piece, post("tiktok", { custom: { caption: true, schedule: true }, date: "2026-12-05", status: "posted", url: "https://x.test", fields: { caption: "Mine" } }))
  expect(o.fields?.caption).toBe("Three cuts.")
  expect([o.date, o.status, o.custom]).toEqual(["2026-12-01", "planned", undefined])
  expect(applyShared({ ...piece, stage: "Posted" }, o).status).toBe("posted")
})

it("keeps an old platform caption as a note", () => {
  const note = (text: string) => ({ id: "n", kind: "notes", name: "Notes", type: "text" as const, text, items: [] })
  const p2 = keepOldCaptions(piece, [post("instagram", { custom: { caption: true }, fields: { caption: "Insta only" } })], note)
  expect(p2.parts?.at(-1)?.text).toContain("Insta only")
})

it("only shows what is unique to each platform", () => {
  expect(extraFields("tiktok").map((f) => f.id)).not.toContain("caption")
  expect(extraFields("youtube").map((f) => f.id)).toContain("title")
  expect(textLimit("x")).toBe(280)
})

it("converts separate captions to shared ones, keeping ones that differ", () => {
  const { piece: p, posts } = toSharedModel({ ...piece, caption: undefined, publishDate: undefined }, [
    post("tiktok", { date: "2026-12-01", fields: { caption: "Same" } }),
    post("instagram", { date: "2026-12-01", fields: { caption: "Different" } }),
  ])
  expect(p.caption).toBe("Same")
  expect(p.publishDate).toBe("2026-12-01")
  expect(posts.map((o) => o.custom?.caption)).toEqual([false, true])
})

it("uses a platform's own caption, title and tags only where set", () => {
  const yt = applyShared(piece, post("youtube", { fields: { ownCaption: "Long YouTube description", xTitle: "Custom title", xTags: ["j cut"] } }))
  expect(yt.fields).toMatchObject({ description: "Long YouTube description", title: "Custom title", tags: ["j cut"] })
  expect(yt.caption).toBe("Long YouTube description")
  const tt = applyShared(piece, post("tiktok", { fields: { ownCaption: "" } }))
  expect(tt.fields?.caption).toBe("Three cuts.")
})

it("uses the shared starter comment unless a platform has its own", () => {
  const p = { ...piece, firstComment: "Which cut was your favourite?" }
  expect(applyShared(p, post("instagram")).fields?.firstComment).toBe("Which cut was your favourite?")
  expect(applyShared(p, post("tiktok", { fields: { pinned: "Part 2 tomorrow" } })).fields?.firstComment).toBe("Part 2 tomorrow")
  // newsletters have no comments
  expect(applyShared(p, post("newsletter")).fields?.firstComment).toBeUndefined()
  expect(applyShared(piece, post("instagram")).fields?.firstComment).toBeUndefined()
})
