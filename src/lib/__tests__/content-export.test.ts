import * as XLSX from "xlsx"
import { piecesToRows, toCSV } from "../content-export"
import { findHeader, guessField, rowsToItems } from "../content-import"
import { emptyData } from "@/data/store"
import type { Piece, Post } from "../types"

it("exports a calendar that imports back the same", () => {
  const piece: Piece = {
    id: "p1", title: "Cut faster, \"really\"", brandId: "b", format: "Short video", pillar: "Editing tips", goal: "Teach", stage: "Ready", progress: 0, campaignId: "c1", seriesId: "s1",
    platforms: ["tiktok", "instagram"], publishDate: "2026-12-02", publishTime: "18:00", caption: "Line one\nLine two", hashtags: ["editing", "tips"],
    parts: [
      { id: "h", kind: "hook", name: "Hook", type: "text", text: "Your cuts are slow.", items: [] },
      { id: "s", kind: "scenes", name: "Scenes", type: "blocks", text: "", items: [{ id: "1", t: "Slow version" }, { id: "2", t: "J-cut" }] },
    ],
    assets: [{ id: "a", kind: "link", url: "https://drive.google.com/x" }],
  }
  const post = (platform: Post["platform"]): Post => ({ id: platform, pieceId: "p1", title: "", platform, date: "", status: "planned" })
  const data = { ...emptyData(), collections: [{ id: "c1", kind: "campaign" as const, name: "Preset pack launch", color: "#000" }, { id: "s1", kind: "series" as const, name: "Editing tip Tuesdays", color: "#000" }], brands: [{ id: "b", name: "My channel", color: "#000" }], pieces: [piece], posts: [post("tiktok"), post("instagram")] }

  const csv = toCSV(piecesToRows(data, data.pieces))
  const rows = XLSX.utils.sheet_to_json<unknown[]>(XLSX.read(csv, { type: "string", raw: true }).Sheets.Sheet1!, { header: 1, raw: true, defval: "" })
  const h = findHeader(rows)
  const [back] = rowsToItems(rows, h, rows[h]!.map((c) => guessField(String(c))))
  expect(back).toMatchObject({
    title: 'Cut faster, "really"', brandName: "My channel", campaign: "Preset pack launch", series: "Editing tip Tuesdays", format: "Short video", pillar: "Editing tips", goal: "Teach", stage: "Ready",
    platforms: ["tiktok", "instagram"], date: "2026-12-02", time: "18:00", caption: "Line one\nLine two", hook: "Your cuts are slow.",
    scenes: ["Slow version", "J-cut"], links: ["https://drive.google.com/x"],
  })
  expect(back!.hashtags).toEqual(["editing", "tips"])
})
