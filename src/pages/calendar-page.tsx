import { useState, type ReactNode } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { endOfMonth, format, parseISO } from "date-fns"
import { Ban, CalendarClock, Check, ChevronDown, Plus, RotateCcw } from "lucide-react"
import { createPiece, updatePiece } from "@/data/actions"
import { PostCard, PostCardSkeleton } from "@/components/cards/post-card"
import { ReminderRowSkeleton } from "@/components/cards/reminder-row"
import { CalendarCard, CalendarCardSkeleton, STATE_STYLE, StateIcon, type CalendarMode } from "@/components/calendar/calendar-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { PageHeader } from "@/components/ui/page-header"
import { matchPost, useFilters } from "@/data/filters"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { AgendaList } from "@/features/agenda/agenda-list"
import { FilterButton } from "@/features/filters/filter-panel"
import { openReminder } from "@/features/reminders/reminder-panel"
import { agenda } from "@/lib/agenda"
import { shiftISO, toISODate, todayISO } from "@/lib/dates"
import { dayMarks, postState, STATE_ORDER, type PostState } from "@/lib/post-state"
import { onePerPiece } from "@/lib/publishing"
import type { Post } from "@/lib/types"
import { cn } from "@/lib/utils"

const CHIP_TEXT: Record<PostState, (n: number) => string> = {
  posted: (n) => `${n} posted`,
  missed: (n) => `${n} missed`,
  upcoming: (n) => `${n} coming up`,
  skipped: (n) => `${n} skipped`,
}
const SECTION: Record<PostState, string> = { missed: "Needs attention", upcoming: "Coming up", posted: "Posted", skipped: "Skipped" }

export function CalendarPage() {
  const { loading } = useInitialLoad()
  const navigate = useNavigate()
  const f = useFilters()
  const data = useData((d) => d)
  // a notification can open a particular day: /calendar?day=2026-12-09
  const [params] = useSearchParams()
  const [day, setDay] = useState(() => { const d = params.get("day"); return d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : todayISO() })
  const [mode, setMode] = useState<CalendarMode>("week")
  // tap a status in the summary to see only those on the calendar and in the day list
  const [only, setOnly] = useState<PostState | null>(null)
  const [showSkipped, setShowSkipped] = useState(false)
  const [moving, setMoving] = useState<Post | null>(null)
  const today = todayISO()
  const pieceOf = (id: string) => data.pieces.find((p) => p.id === id)
  const posts = data.posts.filter((o) => o.date && matchPost(o, pieceOf(o.pieceId), f))
  const shown = only ? posts.filter((o) => postState(o, today) === only) : posts
  // posts already show as cards here, so leave out the "goes out" rows
  const all = agenda(data, "0000-00-00", "9999-12-31", today, f.brand).filter((a) => a.kind !== "due")
  // one mark per piece (not per platform), so the day icons match the counts below
  const marks = dayMarks(onePerPiece(shown).map((x) => x.post), today, only ? [] : all.map((a) => a.date))

  // the week or month on screen, counted by status
  const [from, to] = mode === "week" ? [shiftISO(day, -3), shiftISO(day, 3)] : [day.slice(0, 8) + "01", toISODate(endOfMonth(parseISO(day)))]
  const inRange = (d: string) => d >= from && d <= to
  const counts = { posted: 0, missed: 0, skipped: 0, upcoming: 0 } as Record<PostState, number>
  for (const { post } of onePerPiece(posts.filter((o) => inRange(o.date)))) counts[postState(post, today)]++
  const due = counts.posted + counts.missed
  const total = due + counts.skipped + counts.upcoming
  const extras = { reminders: all.filter((a) => a.kind === "reminder" && inRange(a.date)).length, keyDates: all.filter((a) => a.kind === "keydate" && inRange(a.date)).length }

  // the selected day: one card per piece, grouped by status, what needs attention first
  const dayGroups = STATE_ORDER.map((state) => ({
    state,
    items: onePerPiece(shown.filter((o) => o.date === day).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))).filter(({ post }) => postState(post, today) === state),
  })).filter((g) => g.items.length)
  const dayItems = only ? [] : all.filter((a) => a.date === day)
  const count = dayGroups.reduce((n, g) => n + g.items.length, 0) + dayItems.length

  const markPosted = (o: Post) => { const before = pieceOf(o.pieceId)?.stage; updatePiece(o.pieceId, { stage: "Posted", skipped: false }); toast("Marked as posted.", { action: { label: "Undo", onClick: () => updatePiece(o.pieceId, { stage: before }) } }) }
  const skip = (o: Post, skipped: boolean) => { updatePiece(o.pieceId, { skipped }); toast(skipped ? "Skipped. It won't count as missed." : "Back on the plan.", { action: { label: "Undo", onClick: () => updatePiece(o.pieceId, { skipped: !skipped }) } }) }
  const move = (o: Post, date: string) => {
    const before = pieceOf(o.pieceId)?.publishDate
    updatePiece(o.pieceId, { publishDate: date, skipped: false })
    setMoving(null)
    setDay(date)
    toast(`Moved to ${format(parseISO(date), "EEE d MMM")}.`, { action: { label: "Undo", onClick: () => updatePiece(o.pieceId, { publishDate: before }) } })
  }

  return (
    <>
      <PageHeader title="Calendar" actions={<FilterButton keys={["brand", "platform", "format", "pillar", "campaign", "series", "stage"]} />} />
      <div className="grid items-start gap-x-8 lg:grid-cols-[400px_1fr]">
        <div className="grid gap-3 lg:sticky lg:top-6">
          {loading ? <CalendarCardSkeleton /> : <CalendarCard selected={day} onSelect={setDay} mode={mode} onModeChange={setMode} marks={marks} weekStartsOn={data.me.weekStart === "sunday" ? 0 : 1} />}
          {!loading ? (
            <div className="grid gap-3 rounded-3xl bg-card p-4 shadow-soft">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium">{mode === "week" ? "These 7 days" : format(parseISO(day), "MMMM")}</p>
                {due ? <p className="text-[13px] text-muted-foreground"><b className="font-medium text-foreground">{counts.posted}</b> of {due} posted</p> : null}
              </div>
              {total ? (
                <div aria-hidden className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                  {(["posted", "missed", "skipped", "upcoming"] as PostState[]).map((s) => counts[s] ? <span key={s} style={{ width: `${(counts[s] / total) * 100}%` }} className={cn({ posted: "bg-emerald-500", missed: "bg-amber-500", skipped: "bg-foreground/25", upcoming: "bg-sky-400/60" }[s])} /> : null)}
                </div>
              ) : null}
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show only">
                {STATE_ORDER.filter((s) => counts[s] || only === s).map((s) => (
                  <button key={s} type="button" aria-pressed={only === s} onClick={() => setOnly(only === s ? null : s)} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full pr-3 pl-1.5 text-[13px] font-medium transition", STATE_STYLE[s].chip, only === s ? "ring-2 ring-foreground" : only && "opacity-50")}>
                    <StateIcon mark={{ state: s, count: 1, counts: { posted: 0, missed: 0, skipped: 0, upcoming: 0, [s]: 1 }, extra: false }} className="bg-card/70" symbol />
                    {CHIP_TEXT[s](counts[s])}
                  </button>
                ))}
                {!total ? <p className="text-[13px] text-muted-foreground">No posts planned {mode === "week" ? "these days" : "this month"}.</p> : null}
              </div>
              {extras.reminders || extras.keyDates ? (
                <p className="text-[12.5px] text-muted-foreground">{[extras.reminders && `${extras.reminders} ${extras.reminders === 1 ? "reminder" : "reminders"}`, extras.keyDates && `${extras.keyDates} key ${extras.keyDates === 1 ? "date" : "dates"}`].filter(Boolean).join(" · ")}</p>
              ) : null}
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
              {dayGroups.map(({ state, items }) => {
                const folded = state === "skipped" && !showSkipped && only !== "skipped"
                return (
                  <div key={state} className="grid gap-2.5">
                    <div className="mt-1 flex items-center justify-between">
                      <p className={cn("text-[13px] font-medium", state === "missed" ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}>{SECTION[state]} · {items.length}</p>
                      {state === "skipped" && only !== "skipped" ? (
                        <button type="button" onClick={() => setShowSkipped(!showSkipped)} className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground">{showSkipped ? "Hide" : "Show"}<ChevronDown className={cn("size-3.5 transition", showSkipped && "rotate-180")} /></button>
                      ) : null}
                    </div>
                    {folded ? null : items.map(({ post: o, platforms }) => (
                      <div key={o.pieceId} className={cn("grid gap-2", state === "skipped" && "opacity-60")}>
                        <PostCard post={o} platforms={platforms} state={state} brand={data.brands.find((b) => b.id === o.brandId)} shape="wide" detailed href={`/content/${o.pieceId}`} className={cn(state === "missed" && "ring-1 ring-amber-500/50")} />
                        {state === "missed" ? (
                          <div className="flex flex-wrap gap-2">
                            <Action onClick={() => markPosted(o)} icon={<Check />}>Mark posted</Action>
                            <Action onClick={() => setMoving(o)} icon={<CalendarClock />}>Move to…</Action>
                            <Action onClick={() => skip(o, true)} icon={<Ban />}>Skip</Action>
                          </div>
                        ) : state === "skipped" ? (
                          <div><Action onClick={() => skip(o, false)} icon={<RotateCcw />}>Undo skip</Action></div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )
              })}
            </>
          ) : only ? (
            <EmptyState art="calendar" compact title={`Nothing ${CHIP_TEXT[only](0).replace(/^0 /, "")} on ${format(parseISO(day), "EEEE")}`} description="Pick another day, or tap the status again to see everything." />
          ) : (
            <EmptyState art="calendar" compact title={`Nothing on ${format(parseISO(day), "EEEE")}`} description="Plan a post for this day, or set yourself a reminder." action={<><Button size="sm" onClick={() => navigate(`/content/${createPiece({ publishDate: day, brandId: f.brand || undefined }).id}`)}><Plus />Plan a post</Button><Button size="sm" variant="outline" onClick={() => openReminder(undefined, day)}>Set reminder</Button></>} />
          )}
        </section>
      </div>
      {moving ? <MovePanel post={moving} today={today} onMove={(d) => move(moving, d)} onClose={() => setMoving(null)} /> : null}
    </>
  )
}

/** Pick a new date for a missed piece: a quick choice, or any date. */
function MovePanel({ post, today, onMove, onClose }: { post: Post; today: string; onMove: (date: string) => void; onClose: () => void }) {
  const [date, setDate] = useState(shiftISO(today, 1))
  const quick: [string, string][] = [["Today", today], ["Tomorrow", shiftISO(today, 1)], ["In 2 days", shiftISO(today, 2)], ["Next week", shiftISO(today, 7)]]
  return (
    <Panel open onOpenChange={(o) => !o && onClose()} title="Move to another day" description={post.title || "This piece"}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={() => date && onMove(date)}>Move to {date ? format(parseISO(date), "EEE d MMM") : "…"}</Button></>}>
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          {quick.map(([label, d]) => (
            <Chip key={label} selected={date === d} onClick={() => setDate(d)}>{label} <span className="text-muted-foreground">{format(parseISO(d), "EEE d")}</span></Chip>
          ))}
        </div>
        <TextField label="Or pick a date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
    </Panel>
  )
}

function Action({ onClick, icon, children }: { onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium hover:bg-muted [&_svg]:size-4">
      {icon}{children}
    </button>
  )
}
