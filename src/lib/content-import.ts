import { isValid, parse } from "date-fns"
import { toISODate } from "./dates"
import { FORMATS } from "./content-schema"
import type { PlatformId, Stage } from "./types"
import { STAGES } from "./types"
import { hashtagsIn } from "./link-details"

/** One piece of content found in an imported file. */
export interface ImportItem {
  key: string
  include: boolean
  title: string
  date?: string
  time?: string
  platforms: PlatformId[]
  caption?: string
  hashtags: string[]
  format?: string
  pillar?: string
  goal?: string
  campaign?: string
  series?: string
  brandName?: string
  stage?: Stage
  /** Asset links: footage, references, drafts. */
  links: string[]
  hook?: string
  script?: string
  scenes?: string[]
  notes?: string
}

/* ---------- reading values ---------- */

const PLATFORM_WORDS: [RegExp, PlatformId][] = [
  [/\b(youtube\s*shorts?|yt\s*shorts?|shorts)\b/i, "shorts"],
  [/\b(youtube|yt)\b/i, "youtube"],
  [/\b(tiktok|tik tok|tt)\b/i, "tiktok"],
  [/\b(instagram|insta|ig|reels?)\b/i, "instagram"],
  [/\b(linkedin|li)\b/i, "linkedin"],
  [/\b(twitter|x)\b/i, "x"],
  [/\bthreads\b/i, "threads"],
  [/\b(facebook|fb)\b/i, "facebook"],
  [/\b(pinterest|pin)\b/i, "pinterest"],
  [/\b(newsletter|email|e-mail)\b/i, "newsletter"],
]

const PLATFORM_ONLY = new RegExp(PLATFORM_WORDS.map(([re]) => re.source).join("|") + "|[,&/+]|\\band\\b", "gi")

export function platformsIn(text = ""): PlatformId[] {
  const found: PlatformId[] = []
  let rest = text
  for (const [re, id] of PLATFORM_WORDS) {
    if (re.test(rest)) { found.push(id); rest = rest.replace(new RegExp(re.source, "gi"), " ") }
  }
  return found
}

const DATE_FORMATS = ["yyyy-MM-dd", "yyyy/MM/dd", "d MMMM yyyy", "d MMM yyyy", "MMMM d, yyyy", "MMM d, yyyy", "MMMM d yyyy", "MMM d yyyy", "EEEE d MMMM yyyy", "EEE d MMM yyyy", "EEEE, MMMM d, yyyy", "d MMMM", "d MMM", "MMMM d", "MMM d", "EEE d MMM", "EEEE d MMMM"]

/** Reads a date written in most common ways. Numeric dates like 03/04/2026 are read day first unless that's impossible. */
export function readDate(raw: unknown, year = new Date().getFullYear()): string | undefined {
  if (raw instanceof Date) return isValid(raw) ? toISODate(raw) : undefined
  if (typeof raw === "number" && raw > 20000 && raw < 80000) {
    // spreadsheet serial day number
    return toISODate(new Date(Math.round((raw - 25569) * 864e5) + new Date().getTimezoneOffset() * 6e4))
  }
  const s = String(raw ?? "").trim().replace(/(\d)(st|nd|rd|th)\b/gi, "$1").replace(/\s+/g, " ")
  if (!s) return undefined
  const num = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/.exec(s)
  if (num) {
    let [a, b] = [+num[1]!, +num[2]!]
    const y = num[3]!.length === 2 ? 2000 + +num[3]! : +num[3]!
    if (a <= 12 && b > 12) [a, b] = [b, a] // written month first
    const d = new Date(y, b - 1, a)
    return isValid(d) && d.getMonth() === b - 1 ? toISODate(d) : undefined
  }
  const ref = new Date(year, 0, 1)
  for (const f of DATE_FORMATS) {
    const d = parse(s, f, ref)
    if (isValid(d)) return toISODate(d)
  }
  return undefined
}

/** "3pm", "15:00", "3:30 PM" → "15:00". */
export function readTime(raw: unknown): string | undefined {
  if (raw instanceof Date) return `${String(raw.getHours()).padStart(2, "0")}:${String(raw.getMinutes()).padStart(2, "0")}`
  const m = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i.exec(String(raw ?? ""))
  if (!m || (!m[2] && !m[3])) return undefined
  let h = +m[1]!
  if (m[3]?.toLowerCase() === "pm" && h < 12) h += 12
  if (m[3]?.toLowerCase() === "am" && h === 12) h = 0
  return h < 24 ? `${String(h).padStart(2, "0")}:${m[2] ?? "00"}` : undefined
}

const readStage = (raw: string): Stage | undefined => {
  const s = raw.toLowerCase()
  if (/post|publish|live|done/.test(s)) return "Posted"
  if (/ready|approved|scheduled/.test(s)) return "Ready"
  if (/review|feedback|approval/.test(s)) return "Feedback"
  if (/edit/.test(s)) return "Editing"
  if (/film|shoot|record/.test(s)) return "Filming"
  return STAGES.find((x) => x.toLowerCase() === s) ?? (s ? "Planning" : undefined)
}

const readFormat = (raw: string) => {
  const s = raw.toLowerCase()
  if (!s) return undefined
  const exact = Object.keys(FORMATS).find((f) => f.toLowerCase() === s)
  if (exact) return exact
  if (/carousel|slides?/.test(s)) return "Carousel"
  if (/story|stories/.test(s)) return "Story"
  if (/thread/.test(s)) return "Thread"
  if (/tutorial|how ?to/.test(s)) return "Tutorial"
  if (/vlog/.test(s)) return "Vlog"
  if (/podcast|interview/.test(s)) return "Interview or podcast"
  if (/photo|image|static|graphic/.test(s)) return "Photo post"
  if (/article|blog|newsletter/.test(s)) return "Article or newsletter"
  if (/\bad\b|ugc/.test(s)) return "Ad or UGC"
  if (/talking|talking head/.test(s)) return "Talking video"
  if (/reel|short|video|tiktok/.test(s)) return "Short video"
  return undefined
}

/** "1. Slow; 2. J-cut" or one per line → ["Slow", "J-cut"]. */
const splitList = (t: string) => t.split(/\n|;/).map((x) => x.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean)

let n = 0
const key = () => `imp${Date.now().toString(36)}${n++}`

/* ---------- tables: CSV and spreadsheets ---------- */

/** Columns Loopee understands, named as in the content editor. */
export type Field = "title" | "brand" | "format" | "pillar" | "goal" | "campaign" | "series" | "stage" | "platform" | "date" | "time" | "caption" | "hashtags" | "hook" | "script" | "scenes" | "link" | "notes" | "skip"
export const FIELD_LABELS: Record<Field, string> = {
  title: "Title", brand: "Brand", format: "Format", pillar: "Pillar", goal: "Goal", campaign: "Campaign", series: "Series", stage: "Stage",
  platform: "Posting to", date: "Date", time: "Time", caption: "Caption", hashtags: "Hashtags",
  hook: "Hook", script: "Script", scenes: "Scenes", link: "Assets (links)", notes: "Notes", skip: "Don't import",
}
const HEADER_WORDS: [RegExp, Field][] = [
  [/^(date|day|post date|publish date|go live|due|scheduled( for)?)$/i, "date"],
  [/^(time|post time|publish time)$/i, "time"],
  [/^(platforms?|channels?|network|where|social|posting to)$/i, "platform"],
  [/^(caption|copy|post copy|text|description|body)$/i, "caption"],
  [/^(hook|opening line|first line)$/i, "hook"],
  [/^(script|voiceover|vo)$/i, "script"],
  [/^(scenes?|shot list|shots|storyboard)$/i, "scenes"],
  [/^(goal|objective|aim)$/i, "goal"],
  [/^(campaigns?|launch|promotion|promo)$/i, "campaign"],
  [/^(series|show|segment|recurring)$/i, "series"],
  [/^(hashtags?|tags|keywords)$/i, "hashtags"],
  [/^(format|type|content type|post type|media)$/i, "format"],
  [/^(pillar|content pillar|theme|category|topic)$/i, "pillar"],
  [/^(brand|client|account|page)$/i, "brand"],
  [/^(stage|status|progress)$/i, "stage"],
  [/^(links?|urls?|assets?|asset links?|references?|drive links?|files?)$/i, "link"],
  [/^(notes?|comments?|brief|idea|details)$/i, "notes"],
  [/^(title|name|headline|post|content|post title|subject)$/i, "title"],
]
export const guessField = (header: string): Field => HEADER_WORDS.find(([re]) => re.test(header.trim()))?.[1] ?? "skip"

/** Finds the header row (the first of the top rows with 2+ known column names). */
export function findHeader(rows: unknown[][]) {
  for (let i = 0; i < Math.min(rows.length, 8); i++) {
    const hits = rows[i]!.filter((c) => guessField(String(c ?? "")) !== "skip").length
    if (hits >= 2) return i
  }
  return 0
}

export function rowsToItems(rows: unknown[][], headerIndex: number, mapping: Field[]): ImportItem[] {
  const out: ImportItem[] = []
  for (const row of rows.slice(headerIndex + 1)) {
    const get = (f: Field) => mapping.flatMap((m, i) => (m === f ? [row[i]] : [])).filter((v) => v != null && String(v).trim() !== "")
    const text = (f: Field) => get(f).map((v) => String(v).trim()).join("\n")
    const caption = text("caption")
    const title = text("title") || caption.split("\n")[0]?.slice(0, 100) || text("notes").split("\n")[0]?.slice(0, 100) || ""
    if (!title && !caption) continue
    const dateRaw = get("date")[0]
    out.push({
      key: key(),
      include: true,
      title,
      date: readDate(dateRaw),
      time: readTime(get("time")[0]) ?? (dateRaw instanceof Date && (dateRaw.getHours() || dateRaw.getMinutes()) ? readTime(dateRaw) : undefined),
      platforms: platformsIn(text("platform")),
      caption: caption || undefined,
      hashtags: [...new Set([...hashtagsIn(text("hashtags")), ...text("hashtags").split(/[,\s]+/).map((t) => t.replace(/^#/, "")).filter(Boolean), ...hashtagsIn(caption)])],
      format: readFormat(text("format")),
      pillar: text("pillar") || undefined,
      goal: text("goal") || undefined,
      campaign: text("campaign") || undefined,
      series: text("series") || undefined,
      brandName: text("brand") || undefined,
      stage: readStage(text("stage")),
      links: (text("link").match(/https?:\/\/[^\s,;]+/g) ?? []),
      hook: text("hook") || undefined,
      script: text("script") || undefined,
      scenes: text("scenes") ? splitList(text("scenes")) : undefined,
      notes: text("notes") || undefined,
    })
  }
  return out
}

/* ---------- free text: PDFs, documents, pasted text ---------- */

const DATE_IN_LINE = /\b(\d{4}-\d{2}-\d{2}|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+\d{1,2}(?:st|nd|rd|th)?\s+[a-z]{3,9}(?:\s+\d{4})?|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*(?:\s+\d{4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?)\b/i

/**
 * Splits text into content items. A line with a date starts a new item;
 * without any dates, each paragraph is an item. Platforms, times, links and
 * hashtags are picked out of each item's lines.
 */
export function textToItems(text: string): ImportItem[] {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim())
  const groups: { date?: string; lines: string[] }[] = []
  const hasDates = lines.some((l) => DATE_IN_LINE.test(l) && readDate(DATE_IN_LINE.exec(l)![0]))
  if (hasDates) {
    for (const l of lines) {
      const m = DATE_IN_LINE.exec(l)
      const d = m ? readDate(m[0]) : undefined
      if (d) groups.push({ date: d, lines: [l.replace(m![0], "").replace(/^[\s|:–—-]+|[\s|:–—-]+$/g, "")].filter(Boolean) })
      else if (groups.length && l) groups.at(-1)!.lines.push(l)
    }
  } else {
    let cur: string[] = []
    for (const l of [...lines, ""]) {
      if (l) cur.push(l)
      else if (cur.length) { groups.push({ lines: cur }); cur = [] }
    }
  }
  return groups
    .filter((g) => g.lines.some((l) => l.replace(/[^\p{L}\p{N}]/gu, "").length > 2))
    .map((g) => {
      const all = g.lines.join("\n")
      const links = all.match(/https?:\/\/[^\s<>"]+/g) ?? []
      // platforms come from the date line first, never from links
      const noLinks = (t: string) => t.replace(/https?:\/\/\S+/g, " ")
      const platforms = platformsIn(noLinks(g.lines[0] ?? "")).length ? platformsIn(noLinks(g.lines[0] ?? "")) : platformsIn(noLinks(g.lines.filter((l) => !/^(hook|script|caption|copy|notes?|scenes?|links?|assets?)\s*:/i.test(l)).join(" ")))
      const clean = (l: string) => l.replace(/https?:\/\/\S+/g, "").replace(/#[\p{L}\p{N}_]+/gu, "").trim()
      const labelled = (name: RegExp) => g.lines.map((l) => new RegExp(`^(?:${name.source})\\s*[:\\-–]\\s*(.+)$`, "i").exec(l)?.[1]).find(Boolean)
      const firstLine = g.lines.map(clean).find((l) => l && !/^(platform|time|format|pillar|status|stage|caption|copy|link)\s*:/i.test(l)) ?? ""
      // drop segments that only name a platform or a time, e.g. "TikTok – Cut faster" → "Cut faster"
      const titleText = firstLine.split(/\s+[–—|-]\s+|\s*\|\s*/).filter((seg) => seg && !(platformsIn(seg).length && !seg.replace(PLATFORM_ONLY, "").trim()) && !/^\d{1,2}(:\d{2})?\s*(am|pm)?$/i.test(seg)).join(" – ")
      const captionLines = g.lines.filter((l) => l !== g.lines[0] && !/^(platform|posting to|time|format|pillar|goal|campaign|series|brand|client|status|stage|links?|assets?|hook|script|scenes?|notes?)s?\s*:/i.test(l))
      return {
        key: key(),
        include: true,
        title: (labelled(/title|post|headline/) ?? (titleText || firstLine)).slice(0, 120),
        date: g.date,
        time: readTime(labelled(/time/) ?? all),
        platforms: labelled(/platforms?|channels?|posting to/) ? platformsIn(labelled(/platforms?|channels?|posting to/)) : platforms,
        caption: (labelled(/caption|copy/) ?? captionLines.join("\n")).trim() || undefined,
        hashtags: hashtagsIn(all),
        format: readFormat(labelled(/format|type/) ?? ""),
        pillar: labelled(/pillar|theme/),
        goal: labelled(/goal/),
        campaign: labelled(/campaign/),
        series: labelled(/series/),
        brandName: labelled(/brand|client/),
        stage: readStage(labelled(/status|stage/) ?? ""),
        links,
        hook: labelled(/hook/),
        script: labelled(/script/),
        scenes: (labelled(/scenes?|shots?/) ? splitList(labelled(/scenes?|shots?/)!) : undefined),
        notes: labelled(/notes?/),
      }
    })
}

/* ---------- files ---------- */

export type Parsed =
  | { kind: "table"; rows: unknown[][]; headerIndex: number; mapping: Field[]; fileName: string }
  | { kind: "text"; items: ImportItem[]; fileName: string }

export async function readImportFile(file: File): Promise<Parsed> {
  const name = file.name.toLowerCase()
  if (/\.(csv|tsv|xlsx|xlsm|xls|ods|numbers)$/.test(name)) {
    const XLSX = await import("xlsx")
    const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true })
    const sheet = wb.Sheets[wb.SheetNames[0]!]!
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false, raw: true, defval: "" })
    const headerIndex = findHeader(rows)
    return { kind: "table", rows, headerIndex, mapping: (rows[headerIndex] ?? []).map((h) => guessField(String(h ?? ""))), fileName: file.name }
  }
  if (name.endsWith(".pdf")) return { kind: "text", items: textToItems(await pdfText(file)), fileName: file.name }
  return { kind: "text", items: textToItems(await file.text()), fileName: file.name }
}

async function pdfText(file: File) {
  const pdfjs = await import("pdfjs-dist")
  pdfjs.GlobalWorkerOptions.workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  const out: string[] = []
  for (let p = 1; p <= Math.min(doc.numPages, 60); p++) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    // group text pieces into lines by their vertical position
    const rows = new Map<number, { x: number; s: string }[]>()
    for (const it of content.items) {
      if (!("str" in it) || !it.str.trim()) continue
      const y = Math.round(it.transform[5] / 3)
      rows.set(y, [...(rows.get(y) ?? []), { x: it.transform[4], s: it.str }])
    }
    ;[...rows.entries()].sort((a, b) => b[0] - a[0]).forEach(([, parts]) => out.push(parts.sort((a, b) => a.x - b.x).map((x) => x.s).join(" ")))
    out.push("")
  }
  return out.join("\n")
}

/** A sample with every column Loopee reads, in the same order as the content editor. */
export const TEMPLATE_CSV = [
  "Title,Brand,Format,Pillar,Goal,Campaign,Series,Stage,Posting to,Date,Time,Caption,Hashtags,Hook,Script,Scenes,Assets,Notes",
  'Cut faster without jump cuts,My channel,Short video,Editing tips,Teach,Preset pack launch,Editing tip Tuesdays,Planning,"TikTok, YouTube Shorts",2026-12-01,18:00,Three cuts. One faster story.,#videoediting #editortips,Your video is slow before anyone hears your point.,,"1. Slow version; 2. J-cut; 3. Side by side",https://drive.google.com/file/d/example,Film at the desk',
  'Weekend cinnamon rolls,Juno Bakery,Short video,Weekend specials,Sell,Holiday orders,,Ready,"Instagram, Facebook",2026-12-03,07:30,First tray at seven. Come early.,#freshbread #smallbakery,The first tray leaves the oven at seven.,,Tray out and steam fills the frame,,Natural sound only',
].join("\n")
