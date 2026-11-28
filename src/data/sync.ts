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
 * The cloud copy, plus whatever changed in this browser while it was loading:
 * items added or edited since `before` win, items deleted since then stay deleted.
 */
export function keepLocalEdits(remote: Data, before: Data, now: Data): Data {
  const out = { ...remote }
  for (const k of KEYS) {
    const was = new Map((before[k] ?? []).map((r) => [r.id, JSON.stringify(r)]))
    const cur = (now[k] ?? []) as { id: string }[]
    const changed = cur.filter((r) => was.get(r.id) !== JSON.stringify(r))
    const removed = new Set([...was.keys()].filter((id) => !cur.some((r) => r.id === id)))
    if (!changed.length && !removed.size) continue
    const ids = new Set(changed.map((r) => r.id))
    ;(out[k] as unknown[]) = [...changed.filter((r) => !(remote[k] ?? []).some((x) => x.id === r.id)), ...(remote[k] ?? []).filter((r) => !removed.has(r.id)).map((r) => (ids.has(r.id) ? changed.find((c) => c.id === r.id)! : r))]
  }
  if (JSON.stringify(before.me) !== JSON.stringify(now.me)) {
    const edits = Object.fromEntries(Object.entries(now.me).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify((before.me as unknown as Record<string, unknown>)[k])))
    out.me = { ...remote.me, ...edits }
  }
  return out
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
  // what this browser held when loading began; anything changed after that (an idea
  // shared into the app, a quick edit) must survive the cloud copy replacing it
  const before = getData()
  try {
    const remote = await pull(userId)
    if (remote) {
      // a list whose table isn't set up yet stays as it is in this browser, never wiped
      for (const k of missing) (remote[k] as unknown[]) = getData()[k]
      replaceData(keepLocalEdits(remote, before, getData()))
      mirror = remote // the cloud copy, so the next push uploads those edits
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
  // coming back to Loopee: pick up ideas added elsewhere (e.g. the iPhone Shortcut)
  const onShow = () => { if (document.visibilityState === "visible") void pullNewIdeas(userId) }
  document.addEventListener("visibilitychange", onShow)
  stop = () => { clearTimeout(t); unsub(); removeEventListener("online", retry); document.removeEventListener("visibilitychange", onShow) }
}

/**
 * Adds ideas the cloud has that this browser has never seen. Only adds: an idea this
 * browser knows about (or deleted and hasn't uploaded yet) is left alone, so unsaved
 * edits are never overwritten.
 */
async function pullNewIdeas(userId: string) {
  if (!supabase || !mirror || missing.has("ideas")) return
  const { data, error } = await supabase.from("ideas").select("id, data").eq("user_id", userId)
  if (error || !data) return
  const known = new Set([...getData().ideas, ...mirror.ideas].map((i) => i.id))
  const fresh = (data as { id: string; data: Data["ideas"][number] }[]).filter((r) => !known.has(r.id)).map((r) => r.data)
  if (!fresh.length) return
  mirror = { ...mirror, ideas: [...fresh, ...mirror.ideas] } // already in the cloud, nothing to upload
  setData((d) => ({ ...d, ideas: [...fresh, ...d.ideas.filter((i) => !fresh.some((f) => f.id === i.id))] }))
}

export function stopSync() {
  stop?.()
  stop = null
  mirror = null
  setStatus("off")
}
