import { emptyData, withoutPostImages } from "../store"
import { applyShared } from "@/lib/publishing"
import type { Piece, Post } from "@/lib/types"

const cover = { url: "data:image/jpeg;base64,AAAA", width: 10, height: 10 }
const piece: Piece = { id: "p", title: "T", format: "Short video", stage: "Ready", progress: 0, platforms: ["youtube"], cover, publishDate: "2026-12-08" }
const post: Post = { id: "o", pieceId: "p", title: "T", platform: "youtube", date: "", status: "planned", cover, fields: { thumb: cover, xTitle: "Mine" } }

it("drops image copies from posts but keeps their other fields", () => {
  const d = withoutPostImages({ ...emptyData(), pieces: [piece], posts: [post] })
  expect(d.posts[0]!.cover).toBeUndefined()
  expect(d.posts[0]!.fields).toEqual({ xTitle: "Mine" })
})

it("never copies the piece's image into a post again", () => {
  const out = applyShared(piece, { ...post, cover: undefined, fields: { xTitle: "Mine" } })
  expect(out.cover).toBeUndefined()
  expect(out.fields?.thumb).toBeUndefined()
  expect(out.fields?.title).toBe("Mine")
})
