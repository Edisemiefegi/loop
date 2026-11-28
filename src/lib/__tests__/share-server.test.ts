import { describeLink, imageSize, parseShared } from "../../../supabase/functions/_shared/share-parse"
import { parseShared as appParse } from "../share"
import { describeLink as appDescribe } from "../links"

it("reads the same shared text the same way on the server and in the app", () => {
  const cases = [
    { text: "Three cuts every editor should know 🔥 https://www.tiktok.com/@ed/video/123" },
    { title: "How I plan a month of content", text: "watch later\nhttps://youtu.be/abc" },
    { url: "https://www.instagram.com/reel/xyz/" },
    { text: "A long thought about why behind-the-scenes clips do better than polished ones on weekdays" },
  ]
  for (const c of cases) expect(parseShared(c)).toEqual(appParse(c))
  expect(describeLink("https://www.youtube.com/shorts/ksl9")).toEqual(appDescribe("https://www.youtube.com/shorts/ksl9"))
})

it("reads a picture's size from its header", () => {
  const png = new Uint8Array(24)
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0x02, 0x80, 0, 0, 0x01, 0xe0])
  expect(imageSize(png)).toEqual({ width: 640, height: 480 })
  // JPEG: start, an APP0 block to skip, then the frame header with the size
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x04, 0xb0, 0x03, 0x20, 0x03, 0x01, 0x22, 0x00])
  expect(imageSize(jpeg)).toEqual({ width: 800, height: 1200 })
  expect(imageSize(new Uint8Array([1, 2, 3]))).toBeNull()
})
