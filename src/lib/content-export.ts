import { format, parseISO } from "date-fns"
import type { Data } from "@/data/store"
import { PLATFORMS } from "./platforms"
import type { Piece } from "./types"

/** Same columns, in the same order, as the import template, so an export can be imported back. */
export const EXPORT_COLUMNS = ["Title", "Brand", "Format", "Pillar", "Goal", "Campaign", "Series", "Stage", "Posting to", "Date", "Time", "Caption", "Hashtags", "Hook", "Script", "Scenes", "Assets", "Notes"] as const

const partText = (p: Piece, kind: string) => p.parts?.find((x) => x.kind === kind)

/** One row per piece, sorted by date (undated last). */
export function piecesToRows(d: Data, pieces: Piece[]): string[][] {
  const sorted = [...pieces].sort((a, b) => ((a.publishDate ?? "9999") + (a.publishTime ?? "")).localeCompare((b.publishDate ?? "9999") + (b.publishTime ?? "")))
  return sorted.map((p) => {
    const platforms = d.posts.filter((o) => o.pieceId === p.id).map((o) => PLATFORMS[o.platform].name)
    const scenes = partText(p, "scenes")?.items.filter((i) => i.t.trim()).map((i, n) => `${n + 1}. ${i.t}${i.b ? ` (${i.b})` : ""}`) ?? []
    const links = [...(p.assets ?? []).filter((a) => a.kind === "link" && a.url).map((a) => a.url!), ...(partText(p, "refs")?.items.map((i) => i.t).filter((t) => /^https?:\/\//.test(t)) ?? [])]
    return [
      p.title,
      d.brands.find((b) => b.id === p.brandId)?.name ?? "",
      p.format,
      p.pillar ?? "",
      p.goal ?? "",
      d.collections.find((c) => c.id === p.campaignId)?.name ?? "",
      d.collections.find((c) => c.id === p.seriesId)?.name ?? "",
      p.stage,
      platforms.join(", "),
      p.publishDate ?? "",
      p.publishTime ?? "",
      p.caption ?? "",
      (p.hashtags ?? []).map((t) => `#${t}`).join(" "),
      partText(p, "hook")?.text ?? "",
      partText(p, "script")?.text ?? "",
      scenes.join("; "),
      [...new Set(links)].join(" "),
      partText(p, "notes")?.text ?? "",
    ]
  })
}

const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
export const toCSV = (rows: string[][]) => [EXPORT_COLUMNS.join(","), ...rows.map((r) => r.map(cell).join(","))].join("\r\n")

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportExcel(name: string, rows: string[][]) {
  const XLSX = await import("xlsx")
  const sheet = XLSX.utils.aoa_to_sheet([[...EXPORT_COLUMNS], ...rows])
  sheet["!cols"] = EXPORT_COLUMNS.map((c) => ({ wch: ["Caption", "Script", "Scenes", "Hook", "Notes", "Assets"].includes(c) ? 40 : c === "Title" ? 32 : 14 }))
  sheet["!freeze"] = { xSplit: 0, ySplit: 1 }
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, sheet, "Content calendar")
  XLSX.writeFile(wb, name)
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** Opens the print dialog with a clean calendar table; choose "Save as PDF" there. */
export function printCalendar(title: string, rows: string[][]) {
  const cols = [0, 1, 5, 8, 9, 10, 7, 11, 12] // Title, Brand, Campaign, Posting to, Date, Time, Stage, Caption, Hashtags
  const head = cols.map((i) => `<th>${EXPORT_COLUMNS[i]}</th>`).join("")
  const body = rows.map((r) => `<tr>${cols.map((i) => `<td>${esc(i === 9 && r[9] ? format(parseISO(r[9]), "EEE d MMM yyyy") : r[i] ?? "")}</td>`).join("")}</tr>`).join("")
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    @page { size: A4 landscape; margin: 12mm }
    body { font: 10px/1.4 -apple-system, "Segoe UI", Inter, sans-serif; color: #111 }
    h1 { font-size: 16px; margin: 0 0 4px } p { color: #666; margin: 0 0 12px }
    table { width: 100%; border-collapse: collapse; table-layout: fixed }
    th { text-align: left; background: #f1f1f3; padding: 6px; font-weight: 600 }
    td { padding: 6px; border-top: 1px solid #e5e5ea; vertical-align: top; white-space: pre-wrap; word-wrap: break-word }
    tr { page-break-inside: avoid }
  </style></head><body><h1>${esc(title)}</h1><p>${rows.length} ${rows.length === 1 ? "piece" : "pieces"} · exported ${format(new Date(), "d MMM yyyy")}</p><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`
  const frame = document.createElement("iframe")
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  doc.open(); doc.write(html); doc.close()
  frame.contentWindow!.focus()
  setTimeout(() => { frame.contentWindow!.print(); setTimeout(() => frame.remove(), 1000) }, 250)
}
