import { COLLECTION_COLORS, getData, newId, setData, type Data, type KeyDate, type Me } from "./store"
import { track } from "@/lib/analytics"
import type { Brand, Collection, FieldValue, Idea, Piece, PlatformId, Post, Reminder } from "@/lib/types"
import { FORMATS, PLATFORM_FIELDS, makePart, partsProgress } from "@/lib/content-schema"
import { applyShared } from "@/lib/publishing"

const COLORS = ["#a98bff", "#ff7a5c", "#3fb8a9", "#5b7cff", "#f5b82e", "#ff7fa8", "#55b8f5", "#8fcb5e"]

export function saveReminder(r: Omit<Reminder, "id"> & { id?: string }) {
  setData((d) => {
    if (r.id) return { ...d, reminders: d.reminders.map((x) => (x.id === r.id ? { ...x, ...r, id: x.id } : x)) }
    return { ...d, reminders: [...d.reminders, { ...r, id: newId("r") }] }
  })
}

export function setReminderDone(id: string, done: boolean) {
  setData((d) => ({ ...d, reminders: d.reminders.map((x) => (x.id === id ? { ...x, done } : x)) }))
}

export function deleteReminder(id: string) {
  const before = getData().reminders
  setData((d) => ({ ...d, reminders: d.reminders.filter((x) => x.id !== id) }))
  // undo puts it back where it was
  return () => setData((d) => ({ ...d, reminders: d.reminders.some((x) => x.id === id) ? d.reminders : before.filter((x) => x.id === id).concat(d.reminders) }))
}

/** Hide an item (a post going out, a key date) from Home's Reminders list. Returns undo. */
export function clearAgendaItem(key: string) {
  setData((d) => ({ ...d, me: { ...d.me, cleared: [...new Set([...(d.me.cleared ?? []), key])].slice(-200) } }))
  return () => setData((d) => ({ ...d, me: { ...d.me, cleared: (d.me.cleared ?? []).filter((k) => k !== key) } }))
}

export function addBrand(name: string): Brand {
  let brand!: Brand
  setData((d) => {
    brand = { id: newId("b"), name, color: COLORS[d.brands.length % COLORS.length]! }
    return { ...d, brands: [...d.brands, brand] }
  })
  track("brand_created")
  return brand
}

/* ---------- ideas ---------- */

export function saveIdea(idea: Idea) {
  setData((d) => {
    const exists = d.ideas.some((i) => i.id === idea.id)
    return { ...d, ideas: exists ? d.ideas.map((i) => (i.id === idea.id ? idea : i)) : [{ ...idea, createdAt: new Date().toISOString() }, ...d.ideas] }
  })
}

export function deleteIdea(id: string) {
  const before = getData()
  setData((d) => ({ ...d, ideas: d.ideas.filter((i) => i.id !== id) }))
  return () => setData(() => before)
}

/* ---------- pieces ---------- */

export function createPiece(init: Partial<Piece> = {}): Piece {
  const format = init.format ?? "Short video"
  const piece: Piece = {
    id: newId("p"),
    title: "",
    format,
    stage: "Planning",
    progress: 0,
    platforms: [],
    parts: (FORMATS[format] ?? []).map((k) => makePart(k, newId("q"))),
    caption: "",
    hashtags: [],
    ...init,
  }
  setData((d) => ({ ...d, pieces: [piece, ...d.pieces] }))
  track("piece_created")
  return piece
}

/** Turns an idea into a piece, carrying its words, pictures, link and platform. */
export function pieceFromIdea(idea: Idea): Piece {
  const format = idea.format && FORMATS[idea.format] ? idea.format : "Short video"
  const parts = FORMATS[format]!.map((k) => makePart(k, newId("q")))
  const target = { Script: "script", Hook: "hook", Caption: "cta" }[idea.kind as string]
  const slot = parts.find((p) => p.kind === target)
  if (idea.body) {
    if (slot) slot.text = idea.body
    else parts.unshift({ ...makePart("notes", newId("q")), text: idea.body })
  }
  if (idea.images?.length) parts.push({ ...makePart("gallery", newId("q")), items: idea.images.map((m) => ({ id: newId("m"), t: "", media: m })) })
  if (idea.link) parts.push({ ...makePart("refs", newId("q")), items: [{ id: newId("l"), t: idea.link.url }] })
  const piece = createPiece({ title: idea.title, brandId: idea.brandId, pillar: idea.pillar, format, parts, ideaId: idea.id, cover: idea.images?.[0] ?? idea.cover, progress: partsProgress(parts) })
  if (idea.platform) addPlatform(piece.id, idea.platform)
  setData((d) => ({ ...d, ideas: d.ideas.map((i) => (i.id === idea.id ? { ...i, inProgress: true } : i)) }))
  return getData().pieces.find((p) => p.id === piece.id)!
}

export function updatePiece(id: string, patch: Partial<Piece>) {
  // milestones worth counting, only when they actually change (autosave calls this often)
  const was = getData().pieces.find((p) => p.id === id)
  if (was) {
    if (patch.publishDate && !was.publishDate) track("post_scheduled")
    if (patch.stage === "Posted" && was.stage !== "Posted") track("post_marked_posted")
    if (patch.skipped && !was.skipped) track("post_skipped")
  }
  setData((d) => {
    const old = d.pieces.find((p) => p.id === id)
    if (!old) return d
    const next = { ...old, ...patch }
    // note when the stage moves, so Home can point out pieces stuck in one stage
    if (patch.stage && patch.stage !== old.stage) next.stageAt = new Date().toISOString()
    const piece = { ...next, progress: partsProgress(next.parts) }
    return {
      ...d,
      pieces: d.pieces.map((p) => (p.id === id ? piece : p)),
      // shared caption, hashtags, cover, schedule, title and brand flow into every platform
      posts: d.posts.map((o) => (o.pieceId === id ? applyShared(piece, o) : o)),
    }
  })
}

export function deletePiece(id: string) {
  const before = getData()
  setData((d) => ({ ...d, pieces: d.pieces.filter((p) => p.id !== id), posts: d.posts.filter((o) => o.pieceId !== id) }))
  return () => setData(() => before)
}

export function duplicatePiece(id: string) {
  const p = getData().pieces.find((x) => x.id === id)
  if (!p) return
  const copy = createPiece({ ...structuredClone(p), id: newId("p"), title: `${p.title} (copy)`, stage: "Planning" })
  getData().posts.filter((o) => o.pieceId === id).forEach((o) => setData((d) => ({ ...d, posts: [...d.posts, { ...structuredClone(o), id: newId("o"), pieceId: copy.id, status: "planned", url: "" }] })))
  return copy
}

/* ---------- platforms (posts) ---------- */

export const platformDefaults = (platform: PlatformId) => {
  const f: Record<string, FieldValue> = {}
  for (const def of PLATFORM_FIELDS[platform]) {
    if (def.type === "toggle") f[def.id] = def.default ?? false
    else if (def.type === "select") f[def.id] = def.options[0] ?? ""
    else if (def.type === "tags") f[def.id] = []
    else if (def.type === "image") f[def.id] = null
    else f[def.id] = ""
  }
  return f
}

export function addPlatform(pieceId: string, platform: PlatformId): Post {
  const p = getData().pieces.find((x) => x.id === pieceId)!
  const post: Post = applyShared(p, { id: newId("o"), pieceId, title: p.title, brandId: p.brandId, pillar: p.pillar, platform, date: "", status: "planned", custom: {}, fields: platformDefaults(platform) })
  setData((d) => ({
    ...d,
    posts: [...d.posts, post],
    pieces: d.pieces.map((x) => (x.id === pieceId ? { ...x, platforms: [...new Set([...x.platforms, platform])] } : x)),
  }))
  return post
}

/** Updates one platform's post, then re-applies the piece's shared content where the post doesn't override it. */
export function updatePost(id: string, patch: Partial<Post>) {
  setData((d) => ({
    ...d,
    posts: d.posts.map((o) => {
      if (o.id !== id) return o
      const n = { ...o, ...patch, custom: { ...o.custom, ...patch.custom } }
      const piece = d.pieces.find((p) => p.id === o.pieceId)
      return piece ? applyShared(piece, n) : n
    }),
  }))
}

export function removePlatform(postId: string) {
  const before = getData()
  setData((d) => {
    const o = d.posts.find((x) => x.id === postId)
    if (!o) return d
    const posts = d.posts.filter((x) => x.id !== postId)
    return { ...d, posts, pieces: d.pieces.map((p) => (p.id === o.pieceId ? { ...p, platforms: posts.filter((x) => x.pieceId === p.id).map((x) => x.platform) } : p)) }
  })
  return () => setData(() => before)
}

/* ---------- brands ---------- */

export function updateBrand(id: string, patch: Partial<Brand>) {
  setData((d) => ({
    ...d,
    brands: d.brands.map((b) => (b.id === id ? { ...b, ...patch, handle: patch.channels?.find((c) => c.handle)?.handle ?? patch.handle ?? b.handle, pillar: patch.pillars?.[0]?.name ?? b.pillar } : b)),
  }))
}

/** Deletes a brand; its ideas, pieces and posts stay, without a brand. */
export function deleteBrand(id: string) {
  const before = getData()
  const strip = <T extends { brandId?: string }>(x: T) => (x.brandId === id ? { ...x, brandId: undefined } : x)
  setData((d) => ({ ...d, brands: d.brands.filter((b) => b.id !== id), ideas: d.ideas.map(strip), pieces: d.pieces.map(strip), posts: d.posts.map(strip), keyDates: d.keyDates.filter((k) => k.brandId !== id) }))
  return () => setData(() => before)
}

export function setBrandDates(brandId: string, dates: KeyDate[]) {
  setData((d) => ({ ...d, keyDates: [...d.keyDates.filter((k) => k.brandId !== brandId), ...dates.map((k) => ({ ...k, brandId }))] }))
}

/* ---------- you ---------- */

export function updateMe(patch: Partial<Me>) {
  setData((d) => ({ ...d, me: { ...d.me, ...patch } }))
}

/** Replaces everything with a backup made by exportData. Throws if the file is not a Loopee backup. */
export function importData(json: string) {
  const parsed = JSON.parse(json) as Partial<Data>
  if (!Array.isArray(parsed.brands) || !Array.isArray(parsed.ideas) || !Array.isArray(parsed.pieces)) throw new Error("not a backup")
  const before = getData()
  setData((d) => ({ ...d, ...parsed, me: { ...d.me, ...parsed.me } }))
  return () => setData(() => before)
}

export const exportData = () => JSON.stringify(getData(), null, 2)

/* ---------- several at once ---------- */

export function deleteIdeas(ids: string[]) {
  const before = getData()
  const set = new Set(ids)
  setData((d) => ({ ...d, ideas: d.ideas.filter((i) => !set.has(i.id)) }))
  return () => setData(() => before)
}

export function deletePieces(ids: string[]) {
  const before = getData()
  const set = new Set(ids)
  setData((d) => ({ ...d, pieces: d.pieces.filter((p) => !set.has(p.id)), posts: d.posts.filter((o) => !set.has(o.pieceId)) }))
  return () => setData(() => before)
}

/* ---------- campaigns and series ---------- */

export function createCollection(kind: Collection["kind"], name: string, brandId?: string): Collection {
  let c!: Collection
  setData((d) => {
    c = { id: newId(kind === "campaign" ? "c" : "s"), kind, name: name.trim(), brandId, color: COLLECTION_COLORS[d.collections.length % COLLECTION_COLORS.length]! }
    return { ...d, collections: [...d.collections, c] }
  })
  return c
}

export function updateCollection(id: string, patch: Partial<Collection>) {
  setData((d) => ({ ...d, collections: d.collections.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
}

/** Deletes a campaign or series. Its pieces stay, just no longer grouped. */
export function deleteCollection(id: string) {
  const before = getData()
  setData((d) => ({
    ...d,
    collections: d.collections.filter((c) => c.id !== id),
    pieces: d.pieces.map((p) => (p.campaignId === id ? { ...p, campaignId: undefined } : p.seriesId === id ? { ...p, seriesId: undefined } : p)),
  }))
  return () => setData(() => before)
}

/** Finds a campaign or series by name (for import), creating it if it doesn't exist. */
export function collectionByName(kind: Collection["kind"], name: string, brandId?: string) {
  const n = name.trim()
  return getData().collections.find((c) => c.kind === kind && c.name.toLowerCase() === n.toLowerCase() && (!brandId || !c.brandId || c.brandId === brandId)) ?? createCollection(kind, n, brandId)
}
