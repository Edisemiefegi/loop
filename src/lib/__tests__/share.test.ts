import { parseShared } from "../share"

it("pulls the link out of a caption, the way TikTok and Instagram share", () => {
  expect(parseShared({ text: "Three cuts every editor should know 🔥 https://www.tiktok.com/@ed/video/123?is_from_webapp=1" })).toEqual({
    title: "Three cuts every editor should know 🔥",
    body: "",
    url: "https://www.tiktok.com/@ed/video/123?is_from_webapp=1",
  })
})

it("uses the page title as the name and keeps the note", () => {
  expect(parseShared({ title: "How I plan a month of content", text: "watch this later\nhttps://youtu.be/abc", url: "" })).toEqual({
    title: "How I plan a month of content",
    body: "watch this later",
    url: "https://youtu.be/abc",
  })
})

it("handles a bare link, and plain text with no link", () => {
  expect(parseShared({ url: "https://example.com/post" })).toEqual({ title: "", body: "", url: "https://example.com/post" })
  const long = "A long thought about why behind-the-scenes clips do better than polished ones on weekdays"
  expect(parseShared({ text: long })).toEqual({ title: "", body: long, url: undefined })
})
