import { addDays, format, isToday, isTomorrow, isYesterday, parseISO } from "date-fns"

export const toISODate = (d: Date) => format(d, "yyyy-MM-dd")
export const todayISO = () => toISODate(new Date())
export const shiftISO = (iso: string, days: number) => toISODate(addDays(parseISO(iso), days))

/** "Today", "Tomorrow", "Yesterday" or "Sat 28 Nov". */
export function dayLabel(iso: string) {
  const d = parseISO(iso)
  if (isToday(d)) return "Today"
  if (isTomorrow(d)) return "Tomorrow"
  if (isYesterday(d)) return "Yesterday"
  return format(d, "EEE d MMM")
}

/** "15:00" → "3:00 PM". */
export function timeLabel(time?: string) {
  if (!time) return ""
  const [h, m] = time.split(":").map(Number)
  return format(new Date(2000, 0, 1, h, m), "h:mm a")
}

export const whenLabel = (iso: string, time?: string) =>
  time ? `${dayLabel(iso)} · ${timeLabel(time)}` : dayLabel(iso)

export const isPast = (iso: string) => iso < todayISO()

/** "1–15 Dec", "28 Nov – 4 Dec", "From 1 Dec", or "" */
export function dateRange(start?: string, end?: string) {
  if (!start && !end) return ""
  if (start && !end) return `From ${format(parseISO(start), "d MMM")}`
  if (!start && end) return `Until ${format(parseISO(end!), "d MMM")}`
  const a = parseISO(start!), b = parseISO(end!)
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear() ? `${format(a, "d")}–${format(b, "d MMM")}` : `${format(a, "d MMM")} – ${format(b, "d MMM")}`
}
