import { readDate, readTime, platformsIn, rowsToItems, findHeader, guessField, textToItems } from "../content-import"

it("reads common date and time formats", () => {
  expect(readDate("2026-12-01")).toBe("2026-12-01")
  expect(readDate("03/04/2026")).toBe("2026-04-03") // day first
  expect(readDate("12/25/2026")).toBe("2026-12-25") // month first when day-first is impossible
  expect(readDate("Mon 1st Dec 2026")).toBe("2026-12-01")
  expect(readDate("December 3, 2026")).toBe("2026-12-03")
  expect(readTime("3pm")).toBe("15:00")
  expect(readTime("07:30")).toBe("07:30")
})

it("finds platforms in text", () => {
  expect(platformsIn("IG, TikTok and YT Shorts")).toEqual(["shorts", "tiktok", "instagram"])
})

it("turns a spreadsheet into items", () => {
  const rows = [["My calendar"], ["Date", "Platform", "Post copy", "Hashtags", "Status"], ["2026-12-01", "Instagram, Facebook", "First tray at seven.", "#bread, smallbakery", "scheduled"], ["", "", "", "", ""]]
  const h = findHeader(rows)
  expect(h).toBe(1)
  const items = rowsToItems(rows, h, rows[h]!.map((c) => guessField(String(c))))
  expect(items).toHaveLength(1)
  expect(items[0]).toMatchObject({ title: "First tray at seven.", date: "2026-12-01", platforms: ["instagram", "facebook"], stage: "Ready" })
  expect(items[0]!.hashtags).toEqual(expect.arrayContaining(["bread", "smallbakery"]))
})

it("splits text by dated lines", () => {
  const items = textToItems("Week 1\nMon 1 Dec 2026 – TikTok – Cut faster\nCaption: Three cuts. #editing\n\nWed 3 Dec 2026 | Instagram | Cinnamon rolls 7:30am")
  expect(items.map((i) => [i.date, i.platforms[0], i.title])).toEqual([["2026-12-01", "tiktok", "Cut faster"], ["2026-12-03", "instagram", "Cinnamon rolls 7:30am"]])
  expect(items[0]!.caption).toBe("Three cuts. #editing")
  expect(items[1]!.time).toBe("07:30")
})

it("reads every content field from the template", async () => {
  const { TEMPLATE_CSV } = await import("../content-import")
  const XLSX = await import("xlsx")
  const rows = XLSX.utils.sheet_to_json<unknown[]>(XLSX.read(TEMPLATE_CSV, { type: "string", raw: true }).Sheets.Sheet1!, { header: 1, raw: true, defval: "" })
  const h = findHeader(rows)
  const [a] = rowsToItems(rows, h, rows[h]!.map((c) => guessField(String(c))))
  expect(a).toMatchObject({
    title: "Cut faster without jump cuts", brandName: "My channel", format: "Short video", pillar: "Editing tips", goal: "Teach", campaign: "Preset pack launch", series: "Editing tip Tuesdays",
    stage: "Planning", platforms: ["shorts", "tiktok"], date: "2026-12-01", time: "18:00", caption: "Three cuts. One faster story.",
    hook: "Your video is slow before anyone hears your point.", scenes: ["Slow version", "J-cut", "Side by side"], links: ["https://drive.google.com/file/d/example"], notes: "Film at the desk",
  })
  expect(a!.hashtags).toEqual(["videoediting", "editortips"])
})

it("reads labelled lines and ignores platforms named inside links", () => {
  const [a] = textToItems("Mon 1 Dec 2026 – TikTok – Stop using transitions\nBrand: My channel\nScript: Do this.\nLinks: https://www.youtube.com/watch?v=abc123def45")
  expect(a).toMatchObject({ platforms: ["tiktok"], brandName: "My channel", script: "Do this.", links: ["https://www.youtube.com/watch?v=abc123def45"] })
})
