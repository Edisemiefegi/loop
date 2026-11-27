import { useState, type ReactNode } from "react"
import { Check, FileOutput, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Select mode for a list: which ids are picked, and whether select mode is on. */
export function useSelection() {
  const [on, setOn] = useState(false)
  const [ids, setIds] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setIds((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const stop = () => { setOn(false); setIds(new Set()) }
  return { on, ids, toggle, start: () => setOn(true), stop, setAll: (all: string[]) => setIds(new Set(all)) }
}

/** Wraps a card. In select mode a tap picks it instead of opening it. */
export function Selectable({ selecting, selected, onToggle, label, children, className }: { selecting: boolean; selected: boolean; onToggle: () => void; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative break-inside-avoid", className)}>
      <div className={cn("transition", selecting && "pointer-events-none", selected && "scale-[.97] opacity-80")}>{children}</div>
      {selecting ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={selected}
          aria-label={`Select ${label}`}
          onClick={onToggle}
          className={cn("absolute inset-0 rounded-[25px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40", selected && "ring-2 ring-primary")}
        >
          <span className={cn("absolute right-3 bottom-3 grid size-8 place-items-center rounded-full border-2 shadow-md", selected ? "border-primary bg-primary text-primary-foreground" : "border-white bg-black/25")}>
            {selected ? <Check className="size-4" strokeWidth={3} /> : null}
          </span>
        </button>
      ) : null}
    </div>
  )
}

/** Floating bar shown in select mode: count, select all, delete. Sits above the bottom nav. */
export function SelectionBar({ count, total, onAll, onDelete, onCancel, onExport, noun }: { count: number; total: number; onAll: () => void; onDelete: () => void; onCancel: () => void; onExport?: () => void; noun: [string, string] }) {
  return (
    <div role="toolbar" aria-label="Selection" className="fixed inset-x-0 bottom-[calc(92px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div className="flex w-full max-w-md items-center gap-2 rounded-full bg-primary p-1.5 pl-2 text-primary-foreground shadow-2xl motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:fade-in">
        <button type="button" aria-label="Cancel selection" onClick={onCancel} className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X className="size-5" /></button>
        <span className="flex-1 text-sm font-medium" aria-live="polite">{count} {count === 1 ? noun[0] : noun[1]} selected</span>
        <button type="button" onClick={onAll} className="rounded-full px-3 py-2 text-[13px] hover:bg-white/10">{count === total ? "None" : "All"}</button>
        {onExport ? <button type="button" aria-label="Export selected" disabled={!count} onClick={onExport} className="grid size-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-40"><FileOutput className="size-[18px]" /></button> : null}
        <Button size="sm" variant="destructive" disabled={!count} onClick={onDelete} className="border-0"><Trash2 />Delete</Button>
      </div>
    </div>
  )
}
