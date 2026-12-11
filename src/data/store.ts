import { useSyncExternalStore } from "react"
import type { Brand, Collection, Idea, Media, Piece, Post, Reminder } from "@/lib/types"
import { applyShared, keepOldCaptions, toSharedModel } from "@/lib/publishing"
import { makePart } from "@/lib/content-schema"

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * Local data store, saved in this browser. It stands in for Supabase:
 * pages read through the hooks below, so swapping the source later
 * does not change the pages.
 */
export interface Me {
  name: string
  role: string
  bio: string
  email: string
  avatar?: Media
  weekStart: "monday" | "sunday"
  /** e.g. "Africa/Lagos"; the server uses it to send reminders at the right local time. */
  timeZone?: string
  /** Set when the person closes the Get started checklist on Home. */
  hideGettingStarted?: boolean
  /** Set once the welcome tour has been finished or skipped. */
  tourDone?: boolean
  /** Items cleared from Home's Reminders list (posts going out, key dates), by agenda key. */
  cleared?: string[]
  /** Which notifications to send (missing = on); read by the send-reminders function. */
  notify?: {
    post?: boolean
    reminders?: boolean
    missed?: boolean
    monday?: boolean
    friday?: boolean
    /** Hold notifications during these local hours, e.g. { from: "22:00", to: "08:00" }. */
    quiet?: { from: string; to: string } | null
  }
}
export const emptyMe = (): Me => ({ name: "", role: "", bio: "", email: "", weekStart: "monday", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone })

export interface KeyDate { id: string; brandId: string; name: string; date: string }
export interface Data {
  brands: Brand[]
  ideas: Idea[]
  pieces: Piece[]
  posts: Post[]
  reminders: Reminder[]
  keyDates: KeyDate[]
  collections: Collection[]
  me: Me
}

const KEY = "loop-data-v1"
// Sample data is switched off for now; the app starts empty.
// To bring it back for demos, import from "@/lib/sample-data" and use:
// const seed = (): Data => ({ brands: BRANDS, ideas: IDEAS, pieces: PIECES, posts: POSTS, reminders: REMINDERS, keyDates: KEY_DATES, me: emptyMe() })
const seed = (): Data => ({ brands: [], ideas: [], pieces: [], posts: [], reminders: [], keyDates: [], collections: [], me: emptyMe() })

/** Ids used by the old sample data, removed from saved workspaces once. */
const SAMPLE_IDS = new Set(["b1", "b2", "b3", "i1", "i2", "i3", "i4", "i5", "i6", "p1", "p2", "p3", "p4", "p5", "p6", "o1", "o2", "o3", "o4", "r1", "r2", "d1", "d2"])
/** Moves pieces saved before shared captions existed onto the shared model. */
/** Posts used to carry copies of their piece's cover image (twice). The piece holds it now, so drop them. */
export function withoutPostImages(d: Data): Data {
  if (!d.posts.some((o) => o.cover || o.fields?.thumb)) return d
  return { ...d, posts: d.posts.map((o) => {
    if (!o.cover && !o.fields?.thumb) return o
    const { thumb: _t, ...fields } = o.fields ?? {}
    return { ...o, cover: undefined, fields }
  }) }
}

export function withSharedContent(d: Data): Data {
  if (d.pieces.every((p) => p.caption !== undefined) && d.posts.every((o) => !o.custom)) return d
  const posts: Post[] = []
  const pieces = d.pieces.map((p) => {
    const mine = d.posts.filter((o) => o.pieceId === p.id)
    const r = toSharedModel(p, mine)
    const piece = keepOldCaptions(r.piece, r.posts, (text) => ({ ...makePart("notes", newId("q")), text }))
    posts.push(...r.posts.map((o) => applyShared(piece, o)))
    return piece
  })
  const owned = new Set(posts.map((o) => o.id))
  return { ...d, pieces, posts: [...posts, ...d.posts.filter((o) => !owned.has(o.id))] }
}

/** Turns old free-text Series and Campaign names on pieces into proper campaigns and series. */
export function withCollections(d: Data): Data {
  const collections = [...(d.collections ?? [])]
  let changed = !d.collections
  const find = (kind: Collection["kind"], name: string, brandId?: string) => {
    let c = collections.find((x) => x.kind === kind && x.name.toLowerCase() === name.toLowerCase() && (x.brandId ?? "") === (brandId ?? ""))
    if (!c) { c = { id: newId(kind === "campaign" ? "c" : "s"), kind, name, brandId, color: COLLECTION_COLORS[collections.length % COLLECTION_COLORS.length]! }; collections.push(c) }
    return c.id
  }
  const pieces = d.pieces.map((p) => {
    if (!p.series?.trim() && !p.campaign?.trim()) return p
    changed = true
    const { series, campaign, ...rest } = p
    return {
      ...rest,
      seriesId: p.seriesId ?? (series?.trim() ? find("series", series.trim(), p.brandId) : undefined),
      campaignId: p.campaignId ?? (campaign?.trim() ? find("campaign", campaign.trim(), p.brandId) : undefined),
    }
  })
  // a piece pointing at a campaign or series that no longer exists (e.g. lost before the
  // collections table was set up) gets a stand-in, so its group comes back and can be renamed
  for (const p of pieces) {
    for (const [kind, id] of [["campaign", p.campaignId], ["series", p.seriesId]] as const) {
      if (!id || collections.some((c) => c.id === id)) continue
      collections.push({ id, kind, name: kind === "campaign" ? "Recovered campaign" : "Recovered series", brandId: p.brandId, color: COLLECTION_COLORS[collections.length % COLLECTION_COLORS.length]! })
      changed = true
    }
  }
  return changed ? { ...d, collections, pieces } : d
}

export const COLLECTION_COLORS = ["#5b7cff", "#ff7a5c", "#3fb8a9", "#f5b82e", "#a98bff", "#ff7fa8", "#55b8f5", "#8fcb5e"]

export function withoutSamples(d: Data): Data {
  const keep = <T extends { id: string }>(xs: T[]) => xs.filter((x) => !SAMPLE_IDS.has(x.id))
  const brands = keep(d.brands)
  const brandIds = new Set(brands.map((b) => b.id))
  const unbrand = <T extends { brandId?: string }>(x: T) => (x.brandId && !brandIds.has(x.brandId) ? { ...x, brandId: undefined } : x)
  const pieces = keep(d.pieces).map(unbrand)
  const pieceIds = new Set(pieces.map((p) => p.id))
  return {
    ...d,
    brands,
    ideas: keep(d.ideas).map(unbrand),
    pieces,
    posts: keep(d.posts).filter((o) => pieceIds.has(o.pieceId)).map(unbrand),
    reminders: keep(d.reminders),
    keyDates: keep(d.keyDates).filter((k) => brandIds.has(k.brandId)),
  }
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = { ...seed(), ...JSON.parse(raw) } as Data
      saved.me = { ...emptyMe(), ...saved.me }
      return withoutPostImages(withCollections(withSharedContent(withoutSamples(saved))))
    }
  } catch { /* storage blocked or corrupt: start empty */ }
  return seed()
}

let state = load()
const listeners = new Set<() => void>()

export function getData() { return state }

export function setData(update: (d: Data) => Data) {
  state = update(state)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* full or blocked */ }
  listeners.forEach((l) => l())
}

export function resetData() { setData(() => seed()) }

/** Every change, for syncing. */
export function subscribeData(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } }

/** Replaces everything (after loading from the cloud). */
export function replaceData(next: Data) { setData(() => withoutPostImages(withCollections(withSharedContent(withoutSamples({ ...seed(), ...next, me: { ...emptyMe(), ...next.me } }))))) }

export const emptyData = seed

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

/** Reads from the store; the component re-renders when anything changes. */
export function useData<T>(select: (d: Data) => T): T {
  return select(useSyncExternalStore(subscribe, getData))
}

