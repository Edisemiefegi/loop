import { Link } from "react-router-dom"
import { format, parseISO } from "date-fns"
import { ArrowLeft, Flame, TrendingUp } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import { useAutoStats } from "@/data/auto-stats"
import { useData } from "@/data/store"
import { useGoBack } from "@/hooks/use-go-back"
import { compact, weekReport } from "@/lib/insights"
import { cn } from "@/lib/utils"

/** "Your week": what went out, how it did, the streak, and a nudge to plan next week. The Friday wrap-up opens here. */
export function WeekPage() {
  const goBack = useGoBack("/")
  const auto = useAutoStats()
  const data = useData((d) => d)
  const r = weekReport(data, auto, data.me.weekStart === "sunday" ? 0 : 1)
  const change = r.change === undefined ? null : Math.round(r.change * 100)
  const range = `${format(parseISO(r.from), "d MMM")} – ${format(parseISO(r.to), "d MMM")}`

  return (
    <div className="mx-auto grid max-w-xl gap-3">
      <div className="mb-2 flex items-center gap-2.5">
        <IconButton label="Back" icon={<ArrowLeft />} onClick={goBack} />
      </div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h1 className="text-[26px] font-semibold tracking-tight">Your week</h1>
        <span className="text-sm text-muted-foreground">{range}</span>
      </div>

      <Card className="grid grid-cols-3 divide-x divide-border p-4 text-center">
        <div><b className="block text-[22px] font-semibold tracking-tight">{r.due ? `${r.posted}/${r.due}` : "–"}</b><span className="text-[12px] text-muted-foreground">posted</span></div>
        <div><b className="block text-[22px] font-semibold tracking-tight">{r.views ? compact(r.views) : "–"}</b><span className="text-[12px] text-muted-foreground">views</span></div>
        <div>
          <b className={cn("block text-[22px] font-semibold tracking-tight", change !== null && (change >= 0 ? "text-success" : "text-destructive"))}>{change === null ? "–" : `${change >= 0 ? "+" : ""}${change}%`}</b>
          <span className="text-[12px] text-muted-foreground">vs last week</span>
        </div>
      </Card>

      {r.best ? (
        <Link to={`/content/${r.best.piece.id}`} className="grid gap-1 rounded-3xl bg-card p-4 shadow-soft hover:bg-muted/60">
          <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground"><TrendingUp className="size-4 text-success" />Best this week</span>
          <b className="font-medium">{r.best.piece.title || "Untitled piece"}</b>
          <span className="text-[13px] text-muted-foreground">{compact(r.best.views)} views</span>
        </Link>
      ) : null}

      {r.streak ? (
        <div className="flex items-center gap-3 rounded-3xl bg-emerald-500/12 p-4 text-emerald-900 dark:text-emerald-100">
          <Flame className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="grid text-sm">
            <b className="font-medium">{r.streak} {r.streak === 1 ? "week" : "weeks in a row"} on plan</b>
            <span className="text-[13px] opacity-80">Everything you planned went out. Keep it going.</span>
          </div>
        </div>
      ) : r.due && r.posted < r.due ? (
        <Link to="/calendar" className="rounded-3xl bg-amber-500/12 p-4 text-sm hover:bg-amber-500/18">
          <b className="font-medium">{r.due - r.posted} {r.due - r.posted === 1 ? "piece hasn't" : "pieces haven't"} gone out yet</b>
          <span className="block text-[13px] text-muted-foreground">Mark them posted, move them or skip them in the calendar.</span>
        </Link>
      ) : null}

      <Card className="grid gap-1 p-4">
        <span className="text-[12.5px] text-muted-foreground">Next week</span>
        <span className="text-sm">{r.next.planned ? `${r.next.planned} ${r.next.planned === 1 ? "post" : "posts"} planned` : "Nothing planned yet"} · {r.next.openDays} open {r.next.openDays === 1 ? "day" : "days"}</span>
      </Card>

      <Link to={`/calendar?day=${r.next.from}`} className={cn(buttonVariants(), "mt-1")}>Plan next week</Link>
    </div>
  )
}
