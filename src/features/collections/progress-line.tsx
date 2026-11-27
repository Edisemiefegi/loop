import { ProgressBar } from "@/components/ui/progress-bar"
import { progressOf } from "@/data/selectors"
import type { Piece } from "@/lib/types"

/** Bar plus "4 of 7 posted · 2 scheduled · 1 to make". */
export function ProgressLine({ pieces, className }: { pieces: Piece[]; className?: string }) {
  const p = progressOf(pieces)
  return (
    <div className={className}>
      <ProgressBar value={p.share} label="Posted" />
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        {p.posted} of {p.total} posted{p.scheduled ? ` · ${p.scheduled} scheduled` : ""}{p.toMake ? ` · ${p.toMake} to make` : ""}
      </p>
    </div>
  )
}
