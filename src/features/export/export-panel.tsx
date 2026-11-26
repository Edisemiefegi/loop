import { useState } from "react"
import { FileOutput } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { Panel } from "@/components/ui/panel"
import { Segmented } from "@/components/ui/segmented"
import { TextField } from "@/components/forms/inputs"
import { getData } from "@/data/store"
import { download, exportExcel, piecesToRows, printCalendar, toCSV } from "@/lib/content-export"
import { todayISO } from "@/lib/dates"
import type { Piece } from "@/lib/types"

type Scope = "shown" | "all" | "selected"
type Kind = "csv" | "xlsx" | "pdf"

interface ExportPanelProps {
  open: boolean
  onOpenChange: (o: boolean) => void
  /** Pieces on screen right now (after filters and stage). */
  shown: Piece[]
  /** Pieces picked in Select mode, if any. */
  selected?: Piece[]
}

/** Exports content as a calendar: CSV and Excel use the import columns, PDF is a printable table. */
export function ExportPanel({ open, onOpenChange, shown, selected = [] }: ExportPanelProps) {
  const all = getData().pieces
  const [scope, setScope] = useState<Scope>(selected.length ? "selected" : "shown")
  const [kind, setKind] = useState<Kind>("xlsx")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const base = scope === "selected" ? selected : scope === "all" ? all : shown
  const pieces = base.filter((p) => (!from || (p.publishDate ?? "") >= from) && (!to || (p.publishDate ?? "9999") <= to))
  const undated = from || to ? 0 : pieces.filter((p) => !p.publishDate).length

  const run = async () => {
    if (!pieces.length) return toast("Nothing to export with these choices.")
    const rows = piecesToRows(getData(), pieces)
    const name = `loop-content-calendar-${from || todayISO()}${to ? `-to-${to}` : ""}`
    try {
      if (kind === "csv") download(`${name}.csv`, new Blob(["﻿" + toCSV(rows)], { type: "text/csv;charset=utf-8" }))
      else if (kind === "xlsx") await exportExcel(`${name}.xlsx`, rows)
      else printCalendar("Content calendar", rows)
      toast(kind === "pdf" ? "Choose Save as PDF in the print window." : `${rows.length} ${rows.length === 1 ? "piece" : "pieces"} exported.`)
      onOpenChange(false)
    } catch {
      toast.error("The export didn't work. Try again.")
    }
  }

  return (
    <Panel
      open={open}
      onOpenChange={onOpenChange}
      title="Export content calendar"
      description="CSV and Excel use the same columns as Import, so you can edit a file and bring it back."
      footer={<Button onClick={() => void run()} disabled={!pieces.length}><FileOutput />Export {pieces.length} {pieces.length === 1 ? "piece" : "pieces"}</Button>}
    >
      <div className="grid gap-5">
        <div className="grid gap-2">
          <span className="text-[12.5px] text-muted-foreground">Which content</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Which content">
            {selected.length ? <Chip role="radio" aria-checked={scope === "selected"} selected={scope === "selected"} count={selected.length} onClick={() => setScope("selected")}>Selected</Chip> : null}
            <Chip role="radio" aria-checked={scope === "shown"} selected={scope === "shown"} count={shown.length} onClick={() => setScope("shown")}>What's shown</Chip>
            <Chip role="radio" aria-checked={scope === "all"} selected={scope === "all"} count={all.length} onClick={() => setScope("all")}>Everything</Chip>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="From (optional)" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <TextField label="To (optional)" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        {from || to ? <p className="-mt-2 text-[12.5px] text-muted-foreground">Pieces without a date are left out when you pick dates.</p> : undated ? <p className="-mt-2 text-[12.5px] text-muted-foreground">{undated} without a date will be listed at the end.</p> : null}
        <div className="grid gap-2">
          <span className="text-[12.5px] text-muted-foreground">Format</span>
          <Segmented label="Format" value={kind} onChange={setKind} options={[{ value: "xlsx", label: "Excel" }, { value: "csv", label: "CSV" }, { value: "pdf", label: "PDF" }]} />
          <p className="text-[12.5px] text-muted-foreground">
            {kind === "xlsx" ? "Opens in Excel, Numbers or Google Sheets." : kind === "csv" ? "Works anywhere, including Google Sheets and Notion." : "A printable calendar table. Choose Save as PDF in the print window."}
          </p>
        </div>
      </div>
    </Panel>
  )
}
