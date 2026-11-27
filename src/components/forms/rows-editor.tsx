import { useState } from "react"
import { ChevronDown, Plus, Trash2 } from "lucide-react"
import { SelectField, TextAreaField, TextField } from "./inputs"
import { SwitchField } from "./switch-field"
import { TagInput } from "./tag-input"

/** "a, b, #c" → ["a", "b", "c"] */
export const splitList = (v: unknown, spaces = false) => String(v ?? "").split(spaces ? /[,\n\s]+/ : /[,\n]+/).map((x) => x.trim().replace(/^#/, "")).filter(Boolean)
import { newId } from "@/data/store"
import { cn } from "@/lib/utils"

export type RowField<T> = {
  key: keyof T & string
  label: string
  type?: "text" | "area" | "number" | "date" | "time" | "url" | "select" | "toggle" | "tags"
  /** For "tags": show each as #tag. */
  hash?: boolean
  options?: { value: string; label: string }[]
  placeholder?: string
  /** Span both columns on wider screens. */
  wide?: boolean
}

interface RowsEditorProps<T extends { id: string }> {
  rows: T[]
  onChange: (rows: T[]) => void
  fields: RowField<T>[]
  /** A blank row, without its id. */
  blank: Omit<T, "id">
  addLabel: string
  /** Name of one row, shown on its folded header and the remove button. */
  rowName: (row: T, index: number) => string
  /** A short line under the name while folded, e.g. "10 of 100 by 28 Nov". */
  summary?: (row: T) => string
}

/** Editable list of small records: audience groups, pillars, channels, goals and so on. */
export function RowsEditor<T extends { id: string }>({ rows, onChange, fields, blank, addLabel, rowName, summary }: RowsEditorProps<T>) {
  // rows start folded; a new row opens so you can fill it in
  const [open, setOpen] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const add = () => {
    const id = newId("x")
    onChange([...rows, { ...blank, id } as T])
    setOpen((s) => new Set(s).add(id))
    // put the cursor in the new row's first field, so typing lands there
    setTimeout(() => document.querySelector<HTMLElement>(`#row-${id} :is(input, textarea, select)`)?.focus(), 0)
  }
  const set = (i: number, key: keyof T, value: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)))
  return (
    <div className="grid gap-3">
      {rows.map((row, i) => (
        <div key={row.id} className="overflow-hidden rounded-[18px] border border-border bg-muted/50">
          <button type="button" aria-expanded={open.has(row.id)} aria-controls={`row-${row.id}`} onClick={() => toggle(row.id)} className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
            <span className="grid min-w-0 flex-1">
              <b className="truncate text-sm font-medium">{rowName(row, i) || "Untitled"}</b>
              {summary?.(row) ? <small className="truncate text-[12.5px] text-muted-foreground">{summary(row)}</small> : null}
            </span>
            <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open.has(row.id) && "rotate-180")} />
          </button>
          {open.has(row.id) ? (
          <div id={`row-${row.id}`} className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
          {fields.map((f) => {
            const v = row[f.key] as unknown
            const span = cn((f.wide || f.type === "area" || f.type === "toggle") && "sm:col-span-2")
            if (f.type === "area") return <TextAreaField key={f.key} className={span} label={f.label} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => set(i, f.key, e.target.value)} />
            if (f.type === "select") return <SelectField key={f.key} className={span} label={f.label} value={String(v ?? "")} options={f.options ?? []} onChange={(e) => set(i, f.key, e.target.value)} />
            if (f.type === "tags") return <div key={f.key} className="sm:col-span-2"><TagInput label={f.label} hash={f.hash} placeholder={f.placeholder ?? "Type and press comma or Enter"} value={splitList(v, f.hash)} onChange={(t) => set(i, f.key, t.join(", "))} /></div>
            if (f.type === "toggle") return <SwitchField key={f.key} className={span} label={f.label} checked={!!v} onCheckedChange={(c) => set(i, f.key, c)} />
            return (
              <TextField
                key={f.key}
                className={span}
                label={f.label}
                type={f.type ?? "text"}
                inputMode={f.type === "number" ? "numeric" : undefined}
                value={v == null ? "" : String(v)}
                placeholder={f.placeholder}
                onChange={(e) => set(i, f.key, f.type === "number" ? (e.target.value === "" ? 0 : Number(e.target.value)) : e.target.value)}
              />
            )
          })}
          <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="inline-flex items-center gap-1.5 justify-self-end text-[13px] text-destructive sm:col-span-2" aria-label={`Remove ${rowName(row, i)}`}>
            <Trash2 className="size-3.5" />Remove
          </button>
          </div>
          ) : null}
        </div>
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-1.5 justify-self-start py-1 text-[13.5px] font-medium">
        <Plus className="size-4" />{addLabel}
      </button>
    </div>
  )
}
