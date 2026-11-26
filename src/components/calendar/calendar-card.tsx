import { useState, type CSSProperties } from "react"
import { differenceInCalendarDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from "date-fns"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { Segmented } from "@/components/ui/segmented"
import { Skeleton } from "@/components/ui/skeleton"
import { shiftISO, toISODate, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"

export type CalendarMode = "week" | "month"

interface CalendarCardProps {
  selected: string
  onSelect: (iso: string) => void
  mode: CalendarMode
  onModeChange: (m: CalendarMode) => void
  /** Colours of the dots under each day, keyed by ISO date. */
  dots?: Record<string, string[]>
  /** 1 = Monday, 0 = Sunday. */
  weekStartsOn?: 0 | 1
}

/** The white calendar card: range header, Weekly/Monthly switch, week strip or month grid. */
export function CalendarCard({ selected, onSelect, mode, onModeChange, dots = {}, weekStartsOn = 1 }: CalendarCardProps) {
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
  // how many things are on a day, as a small number on the date
  const Count = ({ d }: { d: string }) => {
    const n = dots[d]?.length ?? 0
    return n ? <span aria-hidden className="absolute -top-1 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-foreground px-1 text-[10px] leading-none font-semibold text-background ring-2 ring-card">{n}</span> : null
  }
  const Dots = ({ d, on }: { d: string; on?: boolean }) => (
    <span className="flex h-[5px] gap-[3px]">
      {(dots[d] ?? []).slice(0, 3).map((c, i) => <span key={i} className="size-[5px] rounded-full" style={{ background: on ? "var(--primary-foreground)" : c }} />)}
    </span>
  )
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
              <button key={d} type="button" aria-pressed={on} aria-label={`${format(parseISO(d), "EEEE d MMMM")}${dots[d]?.length ? `, ${dots[d]!.length} ${dots[d]!.length === 1 ? "item" : "items"}` : ""}`} onClick={() => onSelect(d)} className={cn("grid justify-items-center gap-2 rounded-full pt-2.5 pb-2 transition-colors duration-200", on && "bg-primary")}>
                <small className={cn("text-xs text-muted-foreground", on && "text-primary-foreground")}>{format(parseISO(d), "EEE")}</small>
                <b className={cn("relative grid size-[34px] place-items-center rounded-full font-medium", on && "bg-primary-foreground font-semibold text-primary", !on && d === today && "ring-[1.5px] ring-foreground ring-inset")}>{Number(d.slice(8))}<Count d={d} /></b>
                <Dots d={d} on={on} />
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
              <button key={d} type="button" aria-pressed={on} aria-label={`${format(parseISO(d), "EEEE d MMMM")}${dots[d]?.length ? `, ${dots[d]!.length} ${dots[d]!.length === 1 ? "item" : "items"}` : ""}`} onClick={() => onSelect(d)} className={cn("grid justify-items-center gap-0.5 py-0.5", !isSameMonth(parseISO(d), sel) && "opacity-35")}>
                <b className={cn("relative grid size-[38px] place-items-center rounded-full text-sm font-medium transition-colors duration-200", on && "bg-primary text-primary-foreground", !on && d === today && "ring-[1.5px] ring-foreground ring-inset")}>{Number(d.slice(8))}<Count d={d} /></b>
                <Dots d={d} />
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
