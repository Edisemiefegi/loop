import { useState, type CSSProperties } from "react"
import { differenceInCalendarDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from "date-fns"
import { Ban, CalendarDays, Check, ChevronLeft, ChevronRight, Clock } from "lucide-react"
import { Segmented } from "@/components/ui/segmented"
import { Skeleton } from "@/components/ui/skeleton"
import { shiftISO, toISODate, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"
import type { DayMark, PostState } from "@/lib/post-state"

/** One look per status, so they can never be confused: green tick, amber !, grey ⊘, blue number. */
export const STATE_STYLE: Record<PostState, { chip: string; tint: string; label: string }> = {
  posted: { chip: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", tint: "bg-emerald-500/14 text-emerald-900 dark:text-emerald-100", label: "posted" },
  missed: { chip: "bg-amber-500/25 text-amber-800 dark:text-amber-300", tint: "bg-amber-500/22 text-amber-950 dark:text-amber-100", label: "missed" },
  skipped: { chip: "bg-muted text-muted-foreground", tint: "bg-muted text-muted-foreground", label: "skipped" },
  upcoming: { chip: "bg-sky-500/15 text-sky-700 dark:text-sky-300", tint: "bg-sky-500/12 text-sky-950 dark:text-sky-100", label: "coming up" },
}

/** The small icon under a day: tick for posted, ! for missed, ⊘ for skipped, a number for coming up. */
export function StateIcon({ mark, className, symbol }: { mark: DayMark; className?: string; /** Always the symbol, never a count (for labels that already say the number). */ symbol?: boolean }) {
  const st = STATE_STYLE[mark.state]
  const icon = symbol && mark.state === "upcoming" ? <Clock className="size-3" strokeWidth={2.5} />
    : (mark.state === "posted" && (mark.count === 1 || symbol)) ? <Check className="size-3" strokeWidth={3} />
    : mark.state === "missed" && (mark.count === 1 || symbol) ? <span className="text-[11px] leading-none font-bold">!</span>
    : mark.state === "skipped" ? <Ban className="size-3" strokeWidth={2.5} />
    : <span className="text-[10.5px] leading-none font-semibold">{mark.count}</span>
  return <span aria-hidden className={cn("grid h-[18px] min-w-[18px] place-items-center rounded-full px-1", st.chip, className)}>{icon}</span>
}

const describe = (m?: DayMark) =>
  !m ? "" : (["missed", "upcoming", "posted", "skipped"] as PostState[]).filter((s) => m.counts[s]).map((s) => `${m.counts[s]} ${STATE_STYLE[s].label}`).concat(m.extra ? ["reminders or key dates"] : []).join(", ")

export type CalendarMode = "week" | "month"

interface CalendarCardProps {
  selected: string
  onSelect: (iso: string) => void
  mode: CalendarMode
  onModeChange: (m: CalendarMode) => void
  /** Status of each day's posts (and whether reminders or key dates are there), keyed by ISO date. */
  marks?: Record<string, DayMark>
  /** 1 = Monday, 0 = Sunday. */
  weekStartsOn?: 0 | 1
}

/** The white calendar card: range header, Weekly/Monthly switch, week strip or month grid. */
export function CalendarCard({ selected, onSelect, mode, onModeChange, marks = {}, weekStartsOn = 1 }: CalendarCardProps) {
  const sel = parseISO(selected)
  const today = todayISO()
  // Week view stays centred on the selected day. When the day changes, the strip
  // slides over by the number of days moved, like scrolling a row of dates.
  // Month view slides in from the side you moved towards.
  const key = mode === "week" ? selected : toISODate(startOfMonth(sel))
  const [shown, setShown] = useState({ key, mode, shift: 0, n: 0 })
  if (shown.key !== key || shown.mode !== mode) {
    const shift = shown.mode !== mode ? 0
      : mode === "week" ? Math.max(-7, Math.min(7, differenceInCalendarDays(sel, parseISO(shown.key))))
      : key > shown.key ? 7 : -7
    setShown({ key, mode, shift, n: shown.n + 1 })
  }
  const slideStyle = { "--cal-from": `${(shown.shift * 100) / 7}%` } as CSSProperties
  const anim = shown.shift ? "motion-safe:animate-[cal-slide_380ms_cubic-bezier(.2,.8,.2,1)]" : ""

  const days =
    mode === "week"
      ? Array.from({ length: 7 }, (_, i) => shiftISO(selected, i - 3))
      : eachDayOfInterval({ start: startOfWeek(startOfMonth(sel), { weekStartsOn }), end: endOfWeek(endOfMonth(sel), { weekStartsOn }) }).map(toISODate)
  const first = parseISO(days[0]!), last = parseISO(days.at(-1)!)
  const label = mode === "month" ? format(sel, "MMMM yyyy") : isSameMonth(first, last) ? format(first, "MMMM yyyy") : `${format(first, "MMM")} – ${format(last, "MMM yyyy")}`
  const move = (n: number) => onSelect(toISODate(mode === "week" ? addWeeks(sel, n) : addMonths(sel, n)))
  // a day with only reminders or key dates gets a small neutral dot
  const Extra = ({ d, on }: { d: string; on?: boolean }) => (marks[d]?.extra && !marks[d]!.count ? <span aria-hidden className={cn("size-[5px] rounded-full", on ? "bg-primary-foreground" : "bg-foreground/60")} /> : null)
  return (
    <div className="rounded-3xl bg-card p-4 shadow-soft">
      <div className="mb-3.5 flex items-center gap-1">
        <button type="button" aria-label={mode === "week" ? "Previous week" : "Previous month"} onClick={() => move(-1)} className="grid size-8 place-items-center rounded-full hover:bg-muted"><ChevronLeft className="size-5" /></button>
        <button type="button" aria-label={mode === "week" ? "Next week" : "Next month"} onClick={() => move(1)} className="grid size-8 place-items-center rounded-full hover:bg-muted"><ChevronRight className="size-5" /></button>
        <span className="ml-1.5 flex flex-1 items-center gap-2 text-[14.5px] font-medium" aria-live="polite"><CalendarDays className="size-[18px] text-muted-foreground" />{label}</span>
        <button type="button" onClick={() => onSelect(today)} className="h-8 rounded-full border border-border bg-muted px-3.5 text-[13px] font-medium">Today</button>
      </div>
      <Segmented label="Calendar view" value={mode} onChange={onModeChange} options={[{ value: "week", label: "Weekly" }, { value: "month", label: "Monthly" }]} />
      {mode === "week" ? (
        <div className="mt-4 overflow-hidden"><div key={`w${shown.n}`} style={slideStyle} className={cn("grid grid-cols-7 gap-0.5", anim)}>
          {days.map((d) => {
            const on = d === selected
            return (
              <button key={d} type="button" aria-pressed={on} aria-label={`${format(parseISO(d), "EEEE d MMMM")}${marks[d] ? `, ${describe(marks[d])}` : ""}`} onClick={() => onSelect(d)} className={cn("grid justify-items-center gap-1.5 rounded-full pt-2.5 pb-2 transition-colors duration-200", on ? "bg-primary" : marks[d]?.state === "missed" && marks[d]!.count && "bg-amber-500/12")}>
                <small className={cn("text-xs text-muted-foreground", on && "text-primary-foreground")}>{format(parseISO(d), "EEE")}</small>
                <b className={cn("relative grid size-[34px] place-items-center rounded-full font-medium", on && "bg-primary-foreground font-semibold text-primary", !on && d === today && "ring-[1.5px] ring-foreground ring-inset")}>{Number(d.slice(8))}</b>
                <span className="grid h-[18px] place-items-center">{marks[d]?.count ? <StateIcon mark={marks[d]!} /> : <Extra d={d} on={on} />}</span>
              </button>
            )
          })}
        </div></div>
      ) : (
        <div className="mt-4 overflow-hidden"><div key={`m${shown.n}`} style={slideStyle} className={cn("grid grid-cols-7 gap-y-1 text-center", anim)}>
          {(weekStartsOn ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((w) => <small key={w} className="pb-1.5 text-xs text-muted-foreground">{w}</small>)}
          {days.map((d) => {
            const on = d === selected
            return (
              <button key={d} type="button" aria-pressed={on} aria-label={`${format(parseISO(d), "EEEE d MMMM")}${marks[d] ? `, ${describe(marks[d])}` : ""}`} onClick={() => onSelect(d)} className={cn("grid justify-items-center gap-0.5 py-0.5", !isSameMonth(parseISO(d), sel) && "opacity-35")}>
                <b className={cn("relative grid size-[38px] place-items-center rounded-full text-sm font-medium transition-colors duration-200", on ? "bg-primary text-primary-foreground" : marks[d]?.count ? STATE_STYLE[marks[d]!.state].tint : "", !on && d === today && "ring-[1.5px] ring-foreground ring-inset")}>
                  {Number(d.slice(8))}
                  {marks[d]?.state === "missed" && marks[d]!.count && !on ? <span aria-hidden className="absolute -top-0.5 -right-0.5 grid size-3.5 place-items-center rounded-full bg-amber-500 text-[9px] font-bold text-white ring-2 ring-card">!</span> : null}
                </b>
                <span className="grid h-[5px] place-items-center"><Extra d={d} /></span>
              </button>
            )
          })}
        </div></div>
      )}
    </div>
  )
}

export function CalendarCardSkeleton() {
  return (
    <div aria-hidden className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft">
      <Skeleton className="h-8 w-2/3 rounded-full" />
      <Skeleton className="h-11 rounded-full" />
      <div className="grid grid-cols-7 gap-2">{Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="h-16 rounded-full" />)}</div>
    </div>
  )
}
