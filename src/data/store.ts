import { useSyncExternalStore } from "react"
import { BRANDS, IDEAS, KEY_DATES, PIECES, POSTS, REMINDERS } from "@/lib/sample-data"
import type { Brand, Idea, Media, Piece, Post, Reminder } from "@/lib/types"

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
}
export const emptyMe = (): Me => ({ name: "", role: "", bio: "", email: "", weekStart: "monday" })

export interface KeyDate { id: string; brandId: string; name: string; date: string }
export interface Data {
  brands: Brand[]
  ideas: Idea[]
  pieces: Piece[]
  posts: Post[]
  reminders: Reminder[]
  keyDates: KeyDate[]
  me: Me
}

const KEY = "loop-data-v1"
const seed = (): Data => ({ brands: BRANDS, ideas: IDEAS, pieces: PIECES, posts: POSTS, reminders: REMINDERS, keyDates: KEY_DATES, me: emptyMe() })

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = { ...seed(), ...JSON.parse(raw) } as Data
      saved.me = { ...emptyMe(), ...saved.me }
      // give the sample brands their profiles if they were saved before profiles existed
      saved.brands = saved.brands.map((b) => (b.pillars ? b : { ...BRANDS.find((x) => x.id === b.id), ...b }))
      return saved
    }
  } catch { /* storage blocked or corrupt: start from the sample */ }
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

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

/** Reads from the store; the component re-renders when anything changes. */
export function useData<T>(select: (d: Data) => T): T {
  return select(useSyncExternalStore(subscribe, getData))
}

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
