import { Plus, Trash2 } from "lucide-react"
import { SelectField, TextAreaField, TextField } from "./inputs"
import { SwitchField } from "./switch-field"
import { newId } from "@/data/store"
import { cn } from "@/lib/utils"

export type RowField<T> = {
  key: keyof T & string
  label: string
  type?: "text" | "area" | "number" | "date" | "time" | "url" | "select" | "toggle"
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
  /** Name of one row, for the remove button's label. */
  rowName: (row: T, index: number) => string
}

/** Editable list of small records: audience groups, pillars, channels, goals and so on. */
export function RowsEditor<T extends { id: string }>({ rows, onChange, fields, blank, addLabel, rowName }: RowsEditorProps<T>) {
  const set = (i: number, key: keyof T, value: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)))
  return (
    <div className="grid gap-3">
      {rows.map((row, i) => (
        <div key={row.id} className="grid gap-3 rounded-[18px] bg-muted p-3 sm:grid-cols-2 [&_input]:bg-card [&_select]:bg-card [&_textarea]:bg-card">
          {fields.map((f) => {
            const v = row[f.key] as unknown
            const span = cn((f.wide || f.type === "area" || f.type === "toggle") && "sm:col-span-2")
            if (f.type === "area") return <TextAreaField key={f.key} className={span} label={f.label} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => set(i, f.key, e.target.value)} />
            if (f.type === "select") return <SelectField key={f.key} className={span} label={f.label} value={String(v ?? "")} options={f.options ?? []} onChange={(e) => set(i, f.key, e.target.value)} />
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
      ))}
      <button type="button" onClick={() => onChange([...rows, { ...blank, id: newId("x") } as T])} className="inline-flex items-center gap-1.5 justify-self-start py-1 text-[13.5px] font-medium">
        <Plus className="size-4" />{addLabel}
      </button>
    </div>
  )
}
