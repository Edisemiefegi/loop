import { useSyncExternalStore } from "react"
import type { Idea, Piece, Post, Stage } from "@/lib/types"

/** Filters shared by Ideas, Content and Calendar, kept while you move between pages. */
export interface Filters { brand: string; platform: string; format: string; pillar: string; stage: Stage | ""; campaign: string; series: string; q: string }
export const EMPTY: Filters = { brand: "", platform: "", format: "", pillar: "", stage: "", campaign: "", series: "", q: "" }

// kept in this browser, so a refresh doesn't reset them (the search box starts empty)
const KEY = "loopee-filters"
const load = (): Filters => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}"), q: "" } } catch { return EMPTY } }
let filters = load()
const ls = new Set<() => void>()
export const setFilters = (patch: Partial<Filters>) => {
  filters = { ...filters, ...patch }
  try { const { q: _q, ...keep } = filters; localStorage.setItem(KEY, JSON.stringify(keep)) } catch { /* storage blocked */ }
  ls.forEach((l) => l())
}
export const clearFilters = () => setFilters({ ...EMPTY, q: filters.q })
export const useFilters = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => filters)

export type FilterKey = Exclude<keyof Filters, "q">
export const countActive = (f: Filters, keys: FilterKey[]) => keys.filter((k) => f[k]).length

const has = (text: unknown, q: string) => !q || JSON.stringify(text).toLowerCase().includes(q.toLowerCase())

export const matchIdea = (i: Idea, f: Filters) =>
  has([i.title, i.body, i.kind, i.link?.source], f.q) && (!f.brand || i.brandId === f.brand) && (!f.platform || i.link?.source.toLowerCase().includes(f.platform))

export const matchPiece = (p: Piece, f: Filters, useStage = false) =>
  has([p.title, p.format, p.pillar], f.q) &&
  (!f.brand || p.brandId === f.brand) &&
  (!f.format || p.format === f.format) &&
  (!f.pillar || p.pillar === f.pillar) &&
  (!f.campaign || p.campaignId === f.campaign) &&
  (!f.series || p.seriesId === f.series) &&
  (!f.platform || p.platforms.includes(f.platform as never)) &&
  (!useStage || !f.stage || p.stage === f.stage)

export const matchPost = (o: Post, piece: Piece | undefined, f: Filters) =>
  (!f.platform || o.platform === f.platform) && (!piece || matchPiece(piece, { ...f, platform: "", q: "" }, true))
