import type { Data } from "@/data/store"
import { dayLabel, whenLabel } from "./dates"

export type AgendaItem =
  | { kind: "reminder"; id: string; date: string; time?: string; title: string; subtitle: string; late: boolean }
  | { kind: "due"; id: string; date: string; title: string; subtitle: string; late: boolean; color?: string }
  | { kind: "keydate"; id: string; date: string; title: string; subtitle: string; late: false; color?: string; brandId: string }

/** Identifies an item in the list; includes the date, so moving it brings it back after clearing. */
export const agendaKey = (i: AgendaItem) => `${i.kind}:${i.id}:${i.date}`

/** Reminders, pieces going out and brand key dates between two dates, in order. */
export function agenda(d: Data, from: string, to: string, today: string, brand = ""): AgendaItem[] {
  const color = (id?: string) => d.brands.find((b) => b.id === id)?.color
  const items: AgendaItem[] = [
    ...d.reminders
      .filter((r) => !r.done && r.date >= from && r.date <= to)
      .map((r) => ({ kind: "reminder" as const, id: r.id, date: r.date, time: r.time, title: r.text, subtitle: whenLabel(r.date, r.time), late: r.date < today })),
    ...d.pieces
      .filter((p) => p.publishDate && p.publishDate >= from && p.publishDate <= to && p.stage !== "Posted" && !p.skipped && (!brand || p.brandId === brand))
      .map((p) => ({ kind: "due" as const, id: p.id, date: p.publishDate!, title: `${p.title || "Untitled"} goes out`, subtitle: `${p.publishDate! < today ? "Late · " : ""}${dayLabel(p.publishDate!)} · ${p.stage}`, late: p.publishDate! < today, color: color(p.brandId) })),
    ...d.keyDates
      .filter((k) => k.date >= from && k.date <= to && (!brand || k.brandId === brand))
      .map((k) => ({ kind: "keydate" as const, id: k.id, date: k.date, title: k.name, subtitle: `${d.brands.find((b) => b.id === k.brandId)?.name ?? ""} · ${dayLabel(k.date)}`, late: false as const, color: color(k.brandId), brandId: k.brandId })),
  ]
  return items.sort((a, b) => (a.date + ("time" in a && a.time ? a.time : "99")).localeCompare(b.date + ("time" in b && b.time ? b.time : "99")))
}
