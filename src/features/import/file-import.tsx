import { useId, useState } from "react"
import { useNavigate } from "react-router-dom"
import { format, parseISO } from "date-fns"
import { FileSpreadsheet, FileText, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Panel } from "@/components/ui/panel"
import { Spinner } from "@/components/feedback/spinner"
import { SelectField, TextAreaField } from "@/components/forms/inputs"
import { addPlatform, addBrand, createPiece } from "@/data/actions"
import { getData, useData } from "@/data/store"
import { FIELD_LABELS, readImportFile, rowsToItems, TEMPLATE_CSV, textToItems, type Field, type ImportItem, type Parsed } from "@/lib/content-import"
import { FORMATS, makePart } from "@/lib/content-schema"
import { newId } from "@/data/store"
import { PLATFORMS } from "@/lib/platforms"
import type { Asset, Part, PlatformId } from "@/lib/types"
import { describeLink } from "@/lib/links"
import { cn } from "@/lib/utils"
import { closeImport } from "./import-panel"

const ACCEPT = ".csv,.tsv,.xlsx,.xls,.xlsm,.ods,.numbers,.pdf,.txt,.md"

/** Creates one piece per item, filled in the same way you'd fill the content editor. */
function createAll(items: ImportItem[], brandId: string) {
  let made = 0
  for (const it of items) {
    let bId = brandId || undefined
    if (!bId && it.brandName) {
      const name = it.brandName.trim()
      bId = getData().brands.find((b) => b.name.toLowerCase() === name.toLowerCase())?.id ?? addBrand(name).id
    }
    const format = it.format && FORMATS[it.format] ? it.format : "Short video"
    const parts = FORMATS[format]!.map((k) => makePart(k, newId("q")))
    const fill = (kind: string, patch: Partial<Part>) => {
      const i = parts.findIndex((p) => p.kind === kind)
      if (i >= 0) parts[i] = { ...parts[i]!, ...patch }
      else parts.push({ ...makePart(kind, newId("q")), ...patch })
    }
    if (it.hook) fill("hook", { text: it.hook })
    if (it.script) fill("script", { text: it.script })
    if (it.scenes?.length) fill("scenes", { items: it.scenes.map((t) => ({ id: newId("s"), t })) })
    if (it.notes) fill("notes", { text: it.notes })
    const assets: Asset[] = it.links.map((url) => ({ id: newId("a"), kind: "link", url, source: describeLink(url)?.source }))
    const piece = createPiece({ title: it.title, brandId: bId, format, pillar: it.pillar, goal: it.goal, stage: it.stage ?? "Planning", parts, assets, caption: it.caption ?? "", hashtags: it.hashtags, publishDate: it.date, publishTime: it.time })
    for (const p of it.platforms) addPlatform(piece.id, p)
    made++
  }
  return made
}

export function FileImport({ open }: { open: boolean }) {
  const navigate = useNavigate()
  const inputId = useId()
  const brands = useData((d) => d.brands)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [parsed, setParsed] = useState<Parsed | null>(null)
  const [items, setItems] = useState<ImportItem[]>([])
  const [pasted, setPasted] = useState("")
  const [brandId, setBrandId] = useState("")

  const reset = () => { setParsed(null); setItems([]); setPasted(""); setBusy(false) }
  const load = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const p = await readImportFile(file)
      setParsed(p)
      const found = p.kind === "table" ? rowsToItems(p.rows, p.headerIndex, p.mapping) : p.items
      setItems(found)
      if (!found.length) toast("No content found in that file. Try the template, or paste the text.")
    } catch {
      toast.error("That file couldn't be read. Try CSV, Excel or a PDF with selectable text.")
    }
    setBusy(false)
  }
  const remap = (col: number, f: Field) => {
    if (parsed?.kind !== "table") return
    const mapping = parsed.mapping.map((m, i) => (i === col ? f : m))
    setParsed({ ...parsed, mapping })
    setItems(rowsToItems(parsed.rows, parsed.headerIndex, mapping))
  }
  const setItem = (k: string, patch: Partial<ImportItem>) => setItems((xs) => xs.map((x) => (x.key === k ? { ...x, ...patch } : x)))
  const chosen = items.filter((i) => i.include)
  const create = () => {
    const n = createAll(chosen, brandId)
    toast(`${n} ${n === 1 ? "piece" : "pieces"} imported.`)
    closeImport()
    reset()
    navigate("/content")
  }
  const template = () => {
    const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = "loop-content-calendar-template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Panel
      open={open}
      onOpenChange={(o) => { if (!o) { closeImport(); reset() } }}
      title="Import"
      description="Bring in a content calendar or a list of posts. Loopee reads each one and creates the pieces for you."
      className="md:w-[720px]"
      footer={items.length ? (
        <><Button variant="outline" onClick={reset}>Start over</Button><Button onClick={create} disabled={!chosen.length}><Upload />Create {chosen.length} {chosen.length === 1 ? "piece" : "pieces"}</Button></>
      ) : pasted.trim() ? (
        <Button onClick={() => { const found = textToItems(pasted); setParsed({ kind: "text", items: found, fileName: "Pasted text" }); setItems(found); if (!found.length) toast("No content found in that text.") }}>Read text</Button>
      ) : undefined}
    >
      {!items.length ? (
        <div className="grid gap-4">
          <label
            htmlFor={inputId}
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); void load(e.dataTransfer.files[0]) }}
            className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border p-7 text-center text-[13px] text-muted-foreground hover:border-ring", over && "border-ring bg-muted")}
          >
            {busy ? <Spinner className="size-7 text-foreground" label="Reading file" /> : <span className="flex gap-2 text-foreground"><FileSpreadsheet className="size-7" /><FileText className="size-7" /></span>}
            <span>{busy ? "Reading…" : <>Drop a file or <u className="text-foreground underline-offset-2">choose one</u></>}</span>
            <span>CSV, Excel, Google Sheets export, PDF or text</span>
            <input id={inputId} type="file" accept={ACCEPT} className="sr-only" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = "" }} />
          </label>
          <TextAreaField label="Or paste a calendar or list of posts" value={pasted} onChange={(e) => setPasted(e.target.value)} rows={4} placeholder={"Mon 1 Dec – TikTok – Cut faster without jump cuts\nCaption: Three cuts. One faster story. #videoediting\n\nWed 3 Dec – Instagram – Weekend cinnamon rolls"} />
          <p className="text-[13px] text-muted-foreground">
            Best results come from a spreadsheet with one post per row.{" "}
            <button type="button" onClick={template} className="font-medium text-foreground underline underline-offset-2">Download the template</button>{" "}
            to see the columns Loopee understands: the same fields as the content editor. PDFs and text are read by dates: each line with a date starts a new post.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          <p className="text-[13px] text-muted-foreground">Found {items.length} in {parsed?.fileName}. Untick anything you don't want, and fix titles, dates or platforms below.</p>

          {parsed?.kind === "table" ? (
            <details className="rounded-2xl bg-muted p-3 text-sm">
              <summary className="cursor-pointer font-medium">Columns ({parsed.mapping.filter((m) => m !== "skip").length} matched)</summary>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 [&_select]:bg-card">
                {(parsed.rows[parsed.headerIndex] ?? []).map((h, i) => (
                  <SelectField key={i} label={String(h || `Column ${i + 1}`)} value={parsed.mapping[i] ?? "skip"} onChange={(e) => remap(i, e.target.value as Field)} options={Object.entries(FIELD_LABELS).map(([value, label]) => ({ value, label }))} />
                ))}
              </div>
            </details>
          ) : null}

          <SelectField label="Brand for all of these" placeholder="Use the file's brand column, or none" value={brandId} onChange={(e) => setBrandId(e.target.value)} options={brands.map((b) => ({ value: b.id, label: b.name }))} />

          <div className="flex items-center justify-between text-[13px]">
            <span className="text-muted-foreground">{chosen.length} of {items.length} selected</span>
            <button type="button" className="font-medium" onClick={() => setItems((xs) => xs.map((x) => ({ ...x, include: chosen.length !== items.length })))}>{chosen.length === items.length ? "Select none" : "Select all"}</button>
          </div>

          <ul className="grid gap-2.5">
            {items.map((it) => (
              <li key={it.key} className={cn("grid gap-2.5 rounded-[18px] bg-card p-3 shadow-soft", !it.include && "opacity-50")}>
                <div className="flex items-start gap-2.5">
                  <input type="checkbox" aria-label={`Import ${it.title}`} checked={it.include} onChange={(e) => setItem(it.key, { include: e.target.checked })} className="mt-3 size-5 shrink-0 accent-primary" />
                  <input aria-label="Title" value={it.title} onChange={(e) => setItem(it.key, { title: e.target.value })} className="h-11 min-w-0 flex-1 rounded-xl bg-muted px-3 font-medium outline-none focus:bg-card focus:ring-2 focus:ring-ring/20" />
                </div>
                <div className="grid grid-cols-2 gap-2 pl-7.5">
                  <input type="date" aria-label="Date" value={it.date ?? ""} onChange={(e) => setItem(it.key, { date: e.target.value || undefined })} className="h-10 rounded-xl bg-muted px-3 text-sm outline-none" />
                  <input type="time" aria-label="Time" value={it.time ?? ""} onChange={(e) => setItem(it.key, { time: e.target.value || undefined })} className="h-10 rounded-xl bg-muted px-3 text-sm outline-none" />
                </div>
                <div className="flex flex-wrap gap-1.5 pl-7.5" role="group" aria-label="Platforms">
                  {(Object.keys(PLATFORMS) as PlatformId[]).filter((p) => p !== "newsletter" || it.platforms.includes(p)).map((p) => {
                    const on = it.platforms.includes(p)
                    return (
                      <button key={p} type="button" aria-pressed={on} onClick={() => setItem(it.key, { platforms: on ? it.platforms.filter((x) => x !== p) : [...it.platforms, p] })} className={cn("h-7 rounded-full border px-2.5 text-[12px]", on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground")}>
                        {PLATFORMS[p].short}
                      </button>
                    )
                  })}
                </div>
                <p className="line-clamp-2 pl-7.5 text-[12.5px] text-muted-foreground">
                  {[it.date ? format(parseISO(it.date), "EEE d MMM") : "No date", it.brandName, it.format, it.pillar, it.goal, it.stage, it.hook ? `Hook: ${it.hook}` : "", it.caption, it.links.length ? `${it.links.length} asset${it.links.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ")}
                  {it.hashtags.length ? ` · ${it.hashtags.map((t) => `#${t}`).join(" ")}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  )
}
