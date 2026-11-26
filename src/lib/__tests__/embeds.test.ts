import { getEmbed } from "../embeds"
import { withoutSamples, emptyData } from "@/data/store"

it.each([
  ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"],
  ["https://youtu.be/dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"],
  ["https://www.tiktok.com/@a/video/7234567890123456789", "https://www.tiktok.com/player/v1/7234567890123456789?rel=0"],
  ["https://www.instagram.com/reel/Cabc123/", "https://www.instagram.com/reel/Cabc123/embed"],
  ["https://vimeo.com/76979871", "https://player.vimeo.com/video/76979871"],
])("plays %s inside the app", (url, src) => {
  expect(getEmbed(url)).toMatchObject({ kind: "iframe", src })
})

it("shows images, video files and other pages", () => {
  expect(getEmbed("https://x.test/a.jpg")?.kind).toBe("image")
  expect(getEmbed("https://x.test/a.mp4")?.kind).toBe("video")
  expect(getEmbed("https://example.com/post")?.kind).toBe("page")
  expect(getEmbed("javascript:alert(1)")).toBeNull()
})

it("removes old sample records but keeps your own", () => {
  const d = { ...emptyData(), brands: [{ id: "b1", name: "Sample", color: "#000" }, { id: "bmine", name: "Mine", color: "#000" }], ideas: [{ id: "i1", title: "s", kind: "Concept" as const }, { id: "imine", title: "m", kind: "Concept" as const, brandId: "b1" }] }
  const out = withoutSamples(d)
  expect(out.brands.map((b) => b.id)).toEqual(["bmine"])
  expect(out.ideas).toEqual([{ id: "imine", title: "m", kind: "Concept", brandId: undefined }])
})
