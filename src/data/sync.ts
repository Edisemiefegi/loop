import { useSyncExternalStore } from "react"
import { supabase } from "@/lib/supabase"
import { emptyData, getData, replaceData, setData, subscribeData, type Data } from "./store"

/** Which store list lives in which table. */
const TABLES = { brands: "brands", ideas: "ideas", pieces: "pieces", posts: "posts", reminders: "reminders", keyDates: "key_dates", collections: "collections" } as const
type ListKey = keyof typeof TABLES
const KEYS = Object.keys(TABLES) as ListKey[]

export type SyncState = "off" | "loading" | "saving" | "saved" | "offline" | "error"
let status: SyncState = "off"
const ls = new Set<() => void>()
const setStatus = (s: SyncState) => { status = s; ls.forEach((l) => l()) }
export const useSyncStatus = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => status)

/** What the cloud holds, as far as we know; pushes send only the difference. */
let mirror: Data | null = null
const missing = new Set<ListKey>()
let stop: (() => void) | null = null

async function pull(userId: string): Promise<Data | null> {
  const db = supabase!
  const lists = await Promise.all(KEYS.map((k) => db.from(TABLES[k]).select("id, data").eq("user_id", userId)))
  // a table that hasn't been created yet (a newer migration not run) is treated as empty, not an error
  missing.clear()
  const rows: { id: string; data: unknown }[][] = []
  lists.forEach((r, i) => {
    if (r.error && /PGRST205|42P01|does not exist|schema cache/i.test(`${r.error.code} ${r.error.message}`)) { missing.add(KEYS[i]!); rows[i] = []; return }
    if (r.error) throw r.error
    rows[i] = (r.data ?? []) as { id: string; data: unknown }[]
  })
  const profile = await db.from("profiles").select("data").eq("user_id", userId).maybeSingle()
  if (profile.error) throw profile.error
  const empty = rows.every((r) => !r.length) && !profile.data
  if (empty) return null
  const out = { ...emptyData(), me: { ...emptyData().me, ...(profile.data?.data ?? {}) } } as Data
  KEYS.forEach((k, i) => { (out[k] as unknown[]) = rows[i]!.map((r) => r.data) })
  return out
}

async function push(userId: string) {
  const db = supabase!
  const now = getData()
  const before = mirror
  const jobs: PromiseLike<{ error: unknown }>[] = []
  for (const k of KEYS) {
    if (missing.has(k)) continue
    const prev = new Map((before?.[k] ?? []).map((r) => [r.id, JSON.stringify(r)]))
    const next = now[k] as { id: string }[]
    const changed = next.filter((r) => prev.get(r.id) !== JSON.stringify(r))
    const removed = [...prev.keys()].filter((id) => !next.some((r) => r.id === id))
    if (changed.length) jobs.push(db.from(TABLES[k]).upsert(changed.map((r) => ({ user_id: userId, id: r.id, data: r }))))
    if (removed.length) jobs.push(db.from(TABLES[k]).delete().eq("user_id", userId).in("id", removed))
  }
  if (!before || JSON.stringify(before.me) !== JSON.stringify(now.me)) jobs.push(db.from("profiles").upsert({ user_id: userId, data: now.me }))
  if (!jobs.length) return setStatus("saved")
  setStatus("saving")
  const results = await Promise.all(jobs)
  const err = results.find((r) => r.error)
  if (err) {
    setStatus(navigator.onLine ? "error" : "offline")
    return
  }
  mirror = now
  setStatus("saved")
}

/**
 * Starts syncing for a signed-in person.
 * First time on an empty account: uploads what is in this browser.
 * Otherwise: the cloud copy replaces this browser's copy.
 */
export async function startSync(userId: string) {
  stopSync()
  if (!supabase) return
  setStatus("loading")
  try {
    const remote = await pull(userId)
    if (remote) {
      // a list whose table isn't set up yet stays as it is in this browser, never wiped
      for (const k of missing) (remote[k] as unknown[]) = getData()[k]
      replaceData(remote)
      mirror = remote
    } else { mirror = null }
    // keep the time zone current, so reminders arrive at the right local time
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (getData().me.timeZone !== tz) setData((d) => ({ ...d, me: { ...d.me, timeZone: tz } }))
    await push(userId)
  } catch {
    setStatus(navigator.onLine ? "error" : "offline")
  }
  let t: ReturnType<typeof setTimeout>
  const unsub = subscribeData(() => { clearTimeout(t); setStatus("saving"); t = setTimeout(() => void push(userId), 800) })
  const retry = () => void push(userId)
  addEventListener("online", retry)
  stop = () => { clearTimeout(t); unsub(); removeEventListener("online", retry) }
}

export function stopSync() {
  stop?.()
  stop = null
  mirror = null
  setStatus("off")
}
