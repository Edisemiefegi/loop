import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { createPiece } from "@/data/actions"
import { endOfMonth, format, parseISO } from "date-fns"
import { Plus } from "lucide-react"
import { PostCard, PostCardSkeleton } from "@/components/cards/post-card"
import { ReminderRowSkeleton } from "@/components/cards/reminder-row"
import { CalendarCard, CalendarCardSkeleton, type CalendarMode } from "@/components/calendar/calendar-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { matchPost, useFilters } from "@/data/filters"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { AgendaList } from "@/features/agenda/agenda-list"
import { FilterButton } from "@/features/filters/filter-panel"
import { openReminder } from "@/features/reminders/reminder-panel"
import { agenda } from "@/lib/agenda"
import { shiftISO, toISODate, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"

export function CalendarPage() {
  const { loading } = useInitialLoad()
  const navigate = useNavigate()
  const f = useFilters()
  const data = useData((d) => d)
  const [day, setDay] = useState(todayISO())
  const [mode, setMode] = useState<CalendarMode>("week")
  const today = todayISO()
  const posts = data.posts.filter((o) => o.status !== "skipped" && matchPost(o, data.pieces.find((p) => p.id === o.pieceId), f))
  // posts already show as cards here, so leave out the "goes out" rows
  const all = agenda(data, "0000-00-00", "9999-12-31", today, f.brand).filter((a) => a.kind !== "due")
  const dots: Record<string, string[]> = {}
  posts.forEach((o) => (dots[o.date] ??= []).push(data.brands.find((b) => b.id === o.brandId)?.color ?? "#999"))
  all.forEach((a) => (dots[a.date] ??= []).push("var(--foreground)"))
  const dayPosts = posts.filter((o) => o.date === day).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
  const dayItems = all.filter((a) => a.date === day)

  // totals for the week or month on screen
  const [from, to] = mode === "week" ? [shiftISO(day, -3), shiftISO(day, 3)] : [day.slice(0, 8) + "01", toISODate(endOfMonth(parseISO(day)))]
  const inRange = (d: string) => d >= from && d <= to
  const rangePosts = posts.filter((o) => inRange(o.date))
  const totals = [
    { n: rangePosts.length, one: "post", many: "posts" },
    { n: rangePosts.filter((o) => o.status === "posted").length, one: "posted", many: "posted" },
    { n: all.filter((a) => a.kind === "reminder" && inRange(a.date)).length, one: "reminder", many: "reminders" },
    { n: all.filter((a) => a.kind === "keydate" && inRange(a.date)).length, one: "key date", many: "key dates" },
  ]
  const count = dayPosts.length + dayItems.length

  return (
    <>
      <PageHeader title="Calendar" actions={<FilterButton keys={["brand", "platform", "format", "pillar", "campaign", "series", "stage"]} />} />
      <div className="grid items-start gap-x-8 lg:grid-cols-[400px_1fr]">
        <div className="grid gap-3 lg:sticky lg:top-6">
          {loading ? <CalendarCardSkeleton /> : <CalendarCard selected={day} onSelect={setDay} mode={mode} onModeChange={setMode} dots={dots} weekStartsOn={data.me.weekStart === "sunday" ? 0 : 1} />}
          {!loading ? (
            <div className="grid grid-cols-4 rounded-3xl border border-border bg-gradient-to-b from-border/50 to-card py-3.5" aria-label={`${mode === "week" ? "These 7 days" : format(parseISO(day), "MMMM")} in numbers`}>
              {totals.map((t, i) => (
                <div key={t.one} className={cn("grid justify-items-center gap-0.5", i > 0 && "border-l border-border")}>
                  <b className="text-xl font-semibold tracking-tight">{t.n}</b>
                  <span className="text-[11.5px] text-muted-foreground">{t.n === 1 ? t.one : t.many}</span>
                </div>
              ))}
            </div>
          ) : null}
          <Button variant="outline" block onClick={() => openReminder(undefined, day)}><Plus />Set reminder</Button>
        </div>
        <section key={day} aria-live="polite" className="mt-7 grid content-start gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-300 lg:mt-0">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold tracking-tight">{format(parseISO(day), "EEEE d MMMM")}</h2>
            {!loading && count ? <span className="text-[13px] text-muted-foreground">{count} {count === 1 ? "item" : "items"}</span> : null}
          </div>
          {loading ? (
            <><ReminderRowSkeleton /><PostCardSkeleton shape="wide" /></>
          ) : count ? (
            <>
              {dayItems.length ? <AgendaList items={dayItems} /> : null}
              {dayPosts.map((o) => <PostCard key={o.id} post={o} brand={data.brands.find((b) => b.id === o.brandId)} shape="wide" detailed href={`/content/${o.pieceId}?platform=${o.platform}`} />)}
            </>
          ) : (
            <EmptyState art="calendar" compact title={`Nothing on ${format(parseISO(day), "EEEE")}`} description="Plan a post for this day, or set yourself a reminder." action={<><Button size="sm" onClick={() => navigate(`/content/${createPiece({ publishDate: day, brandId: f.brand || undefined }).id}`)}><Plus />Plan a post</Button><Button size="sm" variant="outline" onClick={() => openReminder(undefined, day)}>Set reminder</Button></>} />
          )}
        </section>
      </div>
    </>
  )
}
