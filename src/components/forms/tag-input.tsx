import { useId, useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface TagInputProps {
  label: string
  value: string[]
  onChange: (tags: string[]) => void
  /** Show tags as #tag. */
  hash?: boolean
  /** Limit by number of tags, or by total characters (YouTube). */
  max?: number
  countBy?: "tags" | "characters"
  placeholder?: string
}

/** Type and press Enter or comma to add; Backspace on empty removes the last. */
export function TagInput({ label, value, onChange, hash, max, countBy = "tags", placeholder = "Type and press Enter" }: TagInputProps) {
  const id = useId()
  const [draft, setDraft] = useState("")
  const used = countBy === "characters" ? value.join(",").length : value.length
  const add = (raw: string) => {
    const parts = raw.split(/[,\n]+/).map((s) => s.trim().replace(/^#/, "")).filter(Boolean)
    const next = [...value, ...parts.filter((p) => !value.includes(p))]
    if (next.length !== value.length) onChange(next)
    setDraft("")
  }
  return (
    <div className="grid gap-1.5">
      <div className="flex justify-between text-[12.5px] text-muted-foreground">
        <label htmlFor={id}>{label}</label>
        {max ? <span className={cn(used > max && "text-destructive")}>{used}/{max}{countBy === "characters" ? " characters" : ""}</span> : null}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-transparent bg-muted p-2 focus-within:border-ring focus-within:bg-card">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-card py-1 pr-1 pl-3 text-[13px] shadow-soft">
            {hash ? "#" : ""}{t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-muted">
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => draft.trim() && add(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft) }
            else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1))
          }}
          className="min-w-32 flex-1 bg-transparent px-1.5 py-1 text-[15px] outline-none placeholder:text-muted-foreground"
        />
      </div>
    </div>
  )
}
