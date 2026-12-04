import { Link } from "react-router-dom"
import { differenceInCalendarDays } from "date-fns"
import { ChevronRight, Hourglass, TrendingUp } from "lucide-react"
import { Card } from "@/components/ui/card"
import { ProgressBar } from "@/components/ui/progress-bar"
import { useAutoStats } from "@/data/auto-stats"
import { useData } from "@/data/store"
import { compact, stuckPieces, weekSummary } from "@/lib/insights"

/**
 * Home → This week, kept to one quiet card: how much of this week's plan is out,
 * the best post if there are numbers, and one row for anything stuck in a stage.
 */
export function WeekCard() {
  const auto = useAutoStats()
  const data = useData((d) => d)
  const w = weekSummary(data, auto, data.me.weekStart === "sunday" ? 0 : 1)
  const stuck = stuckPieces(data)[0]
  if (!w.due && !stuck) return null

  const oldest = stuck ? Math.max(...stuck.pieces.map((p) => differenceInCalendarDays(new Date(), new Date(p.stageAt!)))) : 0
  const stuckHref = stuck?.pieces.length === 1 ? `/content/${stuck.pieces[0]!.id}` : "/content"

  return (
    <Card className="mt-4 grid overflow-hidden p-0">
      {w.due ? (
        <div className="grid gap-2.5 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium">This week</p>
            <p className="text-[13px] text-muted-foreground">
              <b className="font-medium text-foreground">{w.posted}</b> of {w.due} out{w.views ? <> · {compact(w.views)} views</> : null}
            </p>
          </div>
          <ProgressBar value={w.posted / w.due} label="Posts out this week" />
          {w.top ? (
            <Link to={`/content/${w.top.piece.id}`} className="-mx-1 mt-1 flex items-center gap-2 rounded-xl px-1 py-1 text-[13px] hover:bg-muted">
              <TrendingUp className="size-4 shrink-0 text-success" />
              <span className="min-w-0 flex-1 truncate">{w.top.piece.title || "Untitled piece"}</span>
              <span className="shrink-0 text-muted-foreground">{compact(w.top.views)} views</span>
            </Link>
          ) : null}
        </div>
      ) : null}
      {stuck ? (
        <Link to={stuckHref} className={`flex items-center gap-3 px-4 py-3 hover:bg-muted/60 ${w.due ? "border-t border-border" : ""}`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-500/15"><Hourglass className="size-4 text-amber-700 dark:text-amber-400" /></span>
          <span className="grid min-w-0 flex-1 text-[13px]">
            <b className="truncate font-medium">{stuck.pieces.length === 1 ? stuck.pieces[0]!.title || "Untitled piece" : `${stuck.pieces.length} pieces stuck in ${stuck.stage}`}</b>
            <span className="text-muted-foreground">{stuck.pieces.length === 1 ? `In ${stuck.stage} for ${oldest} ${oldest === 1 ? "day" : "days"}` : `The oldest for ${oldest} ${oldest === 1 ? "day" : "days"}`}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      ) : null}
    </Card>
  )
}
