import { useState } from "react"
import { Check, ChevronDown, Plus, Search } from "lucide-react"
import { Panel } from "@/components/ui/panel"
import { fieldBox } from "@/components/forms/field"
import { createCollection } from "@/data/actions"
import { useData } from "@/data/store"
import type { Collection } from "@/lib/types"
import { cn } from "@/lib/utils"

interface Props {
  kind: Collection["kind"]
  value?: string
  onChange: (id: string | undefined) => void
  /** Prefer and tag new ones with this brand. */
  brandId?: string
  /** e.g. "Ep 4", shown next to the name. */
  badge?: string
  className?: string
}

/** Pick a campaign or series, or type a new name to create one. */
export function CollectionPicker({ kind, value, onChange, brandId, badge, className }: Props) {
  const all = useData((d) => d.collections.filter((c) => c.kind === kind))
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const label = kind === "campaign" ? "Campaign" : "Series"
  const current = all.find((c) => c.id === value)
  const list = all
    .filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(b.brandId === brandId) - Number(a.brandId === brandId) || a.name.localeCompare(b.name))
  const exact = all.some((c) => c.name.toLowerCase() === q.trim().toLowerCase())
  const pick = (id: string | undefined) => { onChange(id); setOpen(false); setQ("") }

  return (
    <div className={cn("grid min-w-0 gap-1.5", className)}>
      <span className="text-[12.5px] text-muted-foreground">{label}</span>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={cn(fieldBox, "flex h-10 items-center gap-2 text-left")}>
        {current ? <span className="size-2.5 shrink-0 rounded-full" style={{ background: current.color }} /> : null}
        <span className={cn("min-w-0 flex-1 truncate", !current && "text-muted-foreground/75 text-[13.5px]")}>{current?.name ?? `No ${label.toLowerCase()}`}</span>
        {current && badge ? <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11.5px] font-medium">{badge}</span> : null}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </button>

      <Panel open={open} onOpenChange={setOpen} title={`Choose a ${label.toLowerCase()}`} description={kind === "campaign" ? "A push with dates and a goal, like a launch or a sale." : "A repeating format. Pieces are numbered as episodes."}>
        <div className="grid gap-3">
          <form
            onSubmit={(e) => { e.preventDefault(); if (q.trim() && !exact) pick(createCollection(kind, q, brandId).id) }}
            className="flex items-center gap-2 rounded-[14px] border border-input bg-background px-3 focus-within:border-foreground/60"
          >
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Find or name a new ${label.toLowerCase()}`} aria-label={`Find or create a ${label.toLowerCase()}`} className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none md:text-[15px]" />
          </form>
          <ul className="grid gap-1">
            <li>
              <button type="button" onClick={() => pick(undefined)} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm hover:bg-muted">
                <span className="w-4">{!value ? <Check className="size-4" /> : null}</span><span className="text-muted-foreground">No {label.toLowerCase()}</span>
              </button>
            </li>
            {list.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => pick(c.id)} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm hover:bg-muted">
                  <span className="w-4">{c.id === value ? <Check className="size-4" /> : null}</span>
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                  <span className="flex-1 truncate">{c.name}</span>
                </button>
              </li>
            ))}
            {q.trim() && !exact ? (
              <li>
                <button type="button" onClick={() => pick(createCollection(kind, q, brandId).id)} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm font-medium hover:bg-muted">
                  <span className="w-4"><Plus className="size-4" /></span>New {label.toLowerCase()} "{q.trim()}"
                </button>
              </li>
            ) : null}
          </ul>
        </div>
      </Panel>
    </div>
  )
}
