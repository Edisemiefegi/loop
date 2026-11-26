import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

/** Row of big numbers with labels, split by thin lines. */
export function StatGroup({ stats, className }: { stats: { label: string; value: number | string; href?: string }[]; className?: string }) {
  return (
    <div className={cn("grid rounded-3xl border border-border bg-gradient-to-b from-border/50 to-card py-5", className)} style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}>
      {stats.map((s, i) => {
        const inner = (
          <>
            <span className="text-2xl font-semibold tracking-tight">{s.value}</span>
            <span className="text-[13px] text-muted-foreground">{s.label}</span>
          </>
        )
        const cls = cn("flex flex-col items-center gap-1", i > 0 && "border-l border-border")
        return s.href ? <Link key={s.label} to={s.href} className={cls}>{inner}</Link> : <div key={s.label} className={cls}>{inner}</div>
      })}
    </div>
  )
}
