import { differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns"
import type { Data } from "@/data/store"
import { shiftISO, toISODate, todayISO } from "@/lib/dates"
import type { Piece, Post, Results } from "@/lib/types"

/** Automatic numbers fetched in the cloud, by post id. They win over typed-in ones. */
export type AutoStats = Record<string, Results>

/** A post's numbers: automatic if there are any, otherwise what was typed in. */
export const resultsOf = (post: Post, auto: AutoStats = {}): Results | undefined => auto[post.id] ?? post.results
export const viewsOf = (post: Post, auto?: AutoStats) => resultsOf(post, auto)?.views ?? 0
const hasNumbers = (r?: Results) => !!r && [r.views, r.likes, r.comments, r.shares, r.saves].some((n) => typeof n === "number")

/** A post counts as out once it's marked posted (or its piece is) and its date has come. */
const isOut = (o: Post, piece: Piece | undefined, today: string) => (o.status === "posted" || piece?.stage === "Posted") && !!o.date && o.date <= today
const inRange = (o: Post, from: string, to: string) => !!o.date && o.date >= from && o.date <= to
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

/** Which bucket earns the most views per piece, among pieces that have numbers. */
function best(groups: Map<string, number[]>) {
  let top: { name: string; avg: number } | undefined
  for (const [name, xs] of groups) {
    const a = avg(xs)
    if (xs.length && (!top || a > top.avg)) top = { name, avg: a }
  }
  return top
}

export interface BrandInsights {
  days: number
  views: number
  /** Change in views against the period before, e.g. 0.18 for +18%. Undefined with nothing to compare. */
  change?: number
  posted: number
  planned: number
  /** Posts in the period that have any numbers yet. */
  measured: number
  bestPillar?: { name: string; avg: number }
  bestFormat?: { name: string; avg: number }
  bestTime?: { name: string; avg: number }
  pillars: { name: string; share: number; target: number }[]
  top: { piece: Piece; views: number }[]
}

/** Everything on a brand's Insights tab, for the last `days` days up to today. */
export function brandInsights(data: Data, brandId: string, days: number, auto: AutoStats = {}, today = todayISO()): BrandInsights {
  const from = shiftISO(today, -(days - 1))
  const prevFrom = shiftISO(today, -(2 * days - 1))
  const prevTo = shiftISO(today, -days)
  const pieceOf = new Map(data.pieces.map((p) => [p.id, p]))
  const posts = data.posts.filter((o) => o.brandId === brandId && o.status !== "skipped")
  const out = posts.filter((o) => inRange(o, from, today) && isOut(o, pieceOf.get(o.pieceId), today))
  const prevOut = posts.filter((o) => inRange(o, prevFrom, prevTo) && isOut(o, pieceOf.get(o.pieceId), today))
  const due = posts.filter((o) => inRange(o, from, today))

  const views = out.reduce((n, o) => n + viewsOf(o, auto), 0)
  const prevViews = prevOut.reduce((n, o) => n + viewsOf(o, auto), 0)
  const measuredPosts = out.filter((o) => hasNumbers(resultsOf(o, auto)))

  // views per piece (all its platforms together), for pieces with numbers
  const perPiece = new Map<string, number>()
  for (const o of measuredPosts) perPiece.set(o.pieceId, (perPiece.get(o.pieceId) ?? 0) + viewsOf(o, auto))
  const byPillar = new Map<string, number[]>()
  const byFormat = new Map<string, number[]>()
  for (const [id, v] of perPiece) {
    const p = pieceOf.get(id)
    if (!p) continue
    if (p.pillar) byPillar.set(p.pillar, [...(byPillar.get(p.pillar) ?? []), v])
    byFormat.set(p.format, [...(byFormat.get(p.format) ?? []), v])
  }
  // best time: day of the week and hour the post went out
  const byTime = new Map<string, number[]>()
  for (const o of measuredPosts) {
    if (!o.time) continue
    const at = parseISO(`${o.date}T${o.time}`)
    const key = `${format(at, "EEE")}, ${format(at, "h a")}`
    byTime.set(key, [...(byTime.get(key) ?? []), viewsOf(o, auto)])
  }

  // pillar balance: share of this period's planned pieces per pillar, against the aim
  const brand = data.brands.find((b) => b.id === brandId) as (Data["brands"][number] & { pillars?: { name: string; target: number }[] }) | undefined
  const periodPieces = [...new Set(due.map((o) => o.pieceId))].map((id) => pieceOf.get(id)).filter((p): p is Piece => !!p)
  const pillars = (brand?.pillars ?? []).filter((p) => p.name).map((p) => ({
    name: p.name,
    share: periodPieces.length ? periodPieces.filter((x) => x.pillar === p.name).length / periodPieces.length : 0,
    target: (p.target || 0) / 100,
  }))

  const top = [...perPiece].map(([id, v]) => ({ piece: pieceOf.get(id)!, views: v })).filter((t) => t.piece && t.views > 0).sort((a, b) => b.views - a.views).slice(0, 5)

  return {
    days,
    views,
    change: prevViews > 0 ? (views - prevViews) / prevViews : undefined,
    posted: out.length,
    planned: due.length,
    measured: measuredPosts.length,
    bestPillar: best(byPillar),
    bestFormat: best(byFormat),
    bestTime: best(byTime),
    pillars,
    top,
  }
}

export interface WeekSummary {
  posted: number
  views: number
  /** Posts due so far this week, and how many of those went out. */
  due: number
  onTime: number
  top?: { piece: Piece; views: number }
}

/** Home's "This week": all brands, from the start of this week up to today. */
export function weekSummary(data: Data, auto: AutoStats = {}, weekStartsOn: 0 | 1 = 1, today = todayISO()): WeekSummary {
  const from = toISODate(startOfWeek(parseISO(today), { weekStartsOn }))
  const pieceOf = new Map(data.pieces.map((p) => [p.id, p]))
  const due = data.posts.filter((o) => o.status !== "skipped" && inRange(o, from, today))
  const out = due.filter((o) => isOut(o, pieceOf.get(o.pieceId), today))
  const perPiece = new Map<string, number>()
  for (const o of out) perPiece.set(o.pieceId, (perPiece.get(o.pieceId) ?? 0) + viewsOf(o, auto))
  const [topId, topViews] = [...perPiece].sort((a, b) => b[1] - a[1])[0] ?? []
  return {
    posted: out.length,
    views: out.reduce((n, o) => n + viewsOf(o, auto), 0),
    due: due.length,
    onTime: out.length,
    top: topId && topViews ? { piece: pieceOf.get(topId)!, views: topViews } : undefined,
  }
}

/** Pieces sitting in one stage (not Planning, Ready or Posted) for `days` or more. */
export function stuckPieces(data: Data, days = 5, now = new Date()) {
  const stuck = data.pieces.filter((p) => p.stageAt && !["Planning", "Ready", "Posted"].includes(p.stage) && differenceInCalendarDays(now, new Date(p.stageAt)) >= days)
  const byStage = new Map<string, Piece[]>()
  for (const p of stuck) byStage.set(p.stage, [...(byStage.get(p.stage) ?? []), p])
  return [...byStage].map(([stage, pieces]) => ({ stage, pieces })).sort((a, b) => b.pieces.length - a.pieces.length)
}

/** Total views across a set of pieces (e.g. a campaign). */
export function viewsForPieces(data: Data, pieceIds: Set<string>, auto: AutoStats = {}) {
  return data.posts.filter((o) => pieceIds.has(o.pieceId)).reduce((n, o) => n + viewsOf(o, auto), 0)
}

/** 12400 → "12.4k", 1200000 → "1.2M". */
export function compact(n: number) {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(Math.round(n))
}

export interface WeekReport {
  from: string
  to: string
  posted: number
  /** Pieces dated in the week up to today, not skipped. */
  due: number
  views: number
  /** Change in views on the week before, e.g. 0.18 for +18%. */
  change?: number
  best?: { piece: Piece; views: number }
  /** Weeks in a row (ending with the last full week, or this one if it's complete) with nothing missed. */
  streak: number
  next: { planned: number; openDays: number; from: string }
}

const weekStartOf = (iso: string, weekStartsOn: 0 | 1) => toISODate(startOfWeek(parseISO(iso), { weekStartsOn }))

/** One piece per post group: the week's numbers for "Your week". */
export function weekReport(data: Data, auto: AutoStats = {}, weekStartsOn: 0 | 1 = 1, today = todayISO()): WeekReport {
  const from = weekStartOf(today, weekStartsOn)
  const to = shiftISO(from, 6)
  const live = data.pieces.filter((p) => p.publishDate && !p.skipped)
  const inWeek = (start: string, end: string) => live.filter((p) => p.publishDate! >= start && p.publishDate! <= end)
  const viewsOf = (ids: Set<string>) => data.posts.filter((o) => ids.has(o.pieceId)).reduce((n, o) => n + (resultsOf(o, auto)?.views ?? 0), 0)

  const due = inWeek(from, today)
  const posted = due.filter((p) => p.stage === "Posted")
  const views = viewsOf(new Set(posted.map((p) => p.id)))
  const lastFrom = shiftISO(from, -7)
  const lastPosted = inWeek(lastFrom, shiftISO(from, -1)).filter((p) => p.stage === "Posted")
  const lastViews = viewsOf(new Set(lastPosted.map((p) => p.id)))
  const best = posted.map((piece) => ({ piece, views: viewsOf(new Set([piece.id])) })).sort((a, b) => b.views - a.views)[0]

  // streak: count back week by week while every dated piece went out (an empty week ends it)
  let streak = 0
  const thisWeekDone = due.length > 0 && posted.length === due.length && today >= to
  for (let start = thisWeekDone ? from : lastFrom; ; start = shiftISO(start, -7)) {
    const week = inWeek(start, shiftISO(start, 6))
    if (!week.length || week.some((p) => p.stage !== "Posted")) break
    if (++streak > 104) break
  }

  const nextFrom = shiftISO(from, 7)
  const nextWeek = inWeek(nextFrom, shiftISO(nextFrom, 6))
  const days = Array.from({ length: 7 }, (_, i) => shiftISO(nextFrom, i))
  return {
    from,
    to,
    posted: posted.length,
    due: due.length,
    views,
    change: lastViews > 0 ? (views - lastViews) / lastViews : undefined,
    best: best && best.views > 0 ? best : undefined,
    streak,
    next: { planned: nextWeek.length, openDays: days.filter((d) => !nextWeek.some((p) => p.publishDate === d)).length, from: nextFrom },
  }
}
