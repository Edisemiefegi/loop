import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChipGroup } from "@/components/ui/chip"
import { ProgressBar } from "@/components/ui/progress-bar"
import { EmptyState } from "@/components/feedback/empty-state"
import { useAutoStats } from "@/data/auto-stats"
import { useData } from "@/data/store"
import { brandInsights, compact } from "@/lib/insights"
import { cn } from "@/lib/utils"

type Period = "30" | "90"

/** Brand → Insights: how this brand's posts are doing, and what to make more of. */
export function BrandInsights({ brandId, brandName }: { brandId: string; brandName: string }) {
  const [period, setPeriod] = useState<Period>("30")
  const auto = useAutoStats()
  const data = useData((d) => d)
  const days = Number(period)
  const s = brandInsights(data, brandId, days, auto)

  if (!s.planned && !s.posted) {
    return (
      <EmptyState
        art="posts"
        compact
        title={`No posts in the last ${days} days`}
        description={`Once ${brandName} has posts going out, you'll see what's working here.`}
        action={period === "30" ? <Button size="sm" variant="outline" onClick={() => setPeriod("90")}>Look at 90 days</Button> : undefined}
      />
    )
  }

  const change = s.change === undefined ? null : Math.round(s.change * 100)

  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      <ChipGroup label="Period" size="sm" value={period} onChange={setPeriod} options={[{ value: "30", label: "30 days" }, { value: "90", label: "90 days" }]} />

      <div className="grid grid-cols-2 gap-3">
        <Card className="grid gap-0.5 p-4">
          <span className="text-[12.5px] text-muted-foreground">Views</span>
          <b className="text-[22px] font-semibold tracking-tight">{compact(s.views)}</b>
          <span className={cn("text-[12.5px]", change === null ? "text-muted-foreground" : change >= 0 ? "text-success" : "text-destructive")}>
            {change === null ? "No earlier period to compare" : `${change >= 0 ? "+" : ""}${change}% on the ${days} days before`}
          </span>
        </Card>
        <Card className="grid gap-0.5 p-4">
          <span className="text-[12.5px] text-muted-foreground">Posted</span>
          <b className="text-[22px] font-semibold tracking-tight">{s.posted} <span className="text-base font-normal text-muted-foreground">/ {s.planned}</span></b>
          <span className="text-[12.5px] text-muted-foreground">{s.planned ? `${Math.round((s.posted / s.planned) * 100)}% of what was planned` : "Nothing was planned"}</span>
        </Card>
      </div>

      <Card className="grid gap-3 p-4">
        <p className="text-sm font-medium">What's working</p>
        {s.measured ? (
          <dl className="grid gap-2.5 text-sm">
            {[["Best pillar", s.bestPillar], ["Best format", s.bestFormat], ["Best time to post", s.bestTime]].map(([label, b]) => (
              <div key={label as string} className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">{label as string}</dt>
                <dd className="text-right">{b && typeof b === "object" ? <>{b.name} <span className="text-muted-foreground">· {compact(b.avg)} avg views</span></> : <span className="text-muted-foreground">Not enough yet</span>}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-[13.5px] text-muted-foreground">Add results to posted pieces (open a piece, then Results) and Loopee shows which pillars, formats and times do best.</p>
        )}
        <p className="text-[12px] text-muted-foreground">
          {s.measured ? `Based on ${s.measured} ${s.measured === 1 ? "post" : "posts"} with numbers. ` : ""}YouTube numbers update by themselves every morning for posts with a saved link.
        </p>
      </Card>

      {s.pillars.length ? (
        <Card className="grid gap-3 p-4">
          <div>
            <p className="text-sm font-medium">Pillar balance</p>
            <p className="text-[12.5px] text-muted-foreground">Share of pieces planned in this period, with your aim marked.</p>
          </div>
          {s.pillars.map((p) => (
            <div key={p.name} className="grid gap-1.5">
              <span className="flex justify-between gap-3 text-sm"><span className="truncate">{p.name}</span><span className="shrink-0 text-muted-foreground">{Math.round(p.share * 100)}%{p.target ? ` · aim ${Math.round(p.target * 100)}%` : ""}</span></span>
              <ProgressBar value={p.share} target={p.target || undefined} label={`${p.name} share`} />
            </div>
          ))}
        </Card>
      ) : null}

      {s.top.length ? (
        <Card className="grid gap-1 p-2">
          <p className="px-2 pt-1.5 pb-1 text-sm font-medium">Top posts</p>
          {s.top.map(({ piece, views }, i) => (
            <Link key={piece.id} to={`/content/${piece.id}`} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-muted/60">
              <span className="w-4 text-center text-[13px] text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm">{piece.title || "Untitled piece"}</span>
              <span className="shrink-0 text-sm font-medium">{compact(views)} <span className="font-normal text-muted-foreground">views</span></span>
            </Link>
          ))}
        </Card>
      ) : null}
    </div>
  )
}
