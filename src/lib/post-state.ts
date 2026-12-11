import type { Post } from "@/lib/types"

/** Where a post stands, as the calendar shows it. */
export type PostState = "posted" | "missed" | "skipped" | "upcoming"

/** Posted and skipped come from the piece; otherwise a date in the past means it was missed. */
export function postState(post: Pick<Post, "status" | "date">, today: string): PostState {
  if (post.status === "posted") return "posted"
  if (post.status === "skipped") return "skipped"
  return post.date && post.date < today ? "missed" : "upcoming"
}

/** The one state a day shows when it has several: what needs attention wins. */
export const STATE_ORDER: PostState[] = ["missed", "upcoming", "posted", "skipped"]

export interface DayMark { state: PostState; count: number; counts: Record<PostState, number>; extra: boolean }

/** Per day: the leading state, how many posts share it, and whether reminders or key dates are there too. */
export function dayMarks(posts: Pick<Post, "status" | "date">[], today: string, extraDates: string[] = []): Record<string, DayMark> {
  const out: Record<string, DayMark> = {}
  const blank = (): Record<PostState, number> => ({ posted: 0, missed: 0, skipped: 0, upcoming: 0 })
  for (const o of posts) {
    if (!o.date) continue
    const m = (out[o.date] ??= { state: "upcoming", count: 0, counts: blank(), extra: false })
    m.counts[postState(o, today)]++
  }
  for (const m of Object.values(out)) {
    m.state = STATE_ORDER.find((s) => m.counts[s] > 0)!
    m.count = m.counts[m.state]
  }
  for (const d of extraDates) (out[d] ??= { state: "upcoming", count: 0, counts: blank(), extra: true }).extra = true
  return out
}
