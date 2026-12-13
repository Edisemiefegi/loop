import { PLATFORM_FIELDS, type FieldDef } from "./content-schema"
import type { Media, Part, Piece, PlatformId, Post } from "./types"

/** The field where each platform keeps its main text. */
export const MAIN_TEXT: Record<PlatformId, string> = {
  youtube: "description", shorts: "description", tiktok: "caption", instagram: "caption", linkedin: "caption",
  x: "caption", threads: "caption", facebook: "caption", pinterest: "description", newsletter: "description",
}
const HAS_HASHTAGS = (p: PlatformId) => PLATFORM_FIELDS[p].some((f) => f.id === "hashtags")

/** Character limit of a platform's main text, if it has one. */
export const textLimit = (p: PlatformId) => {
  const f = PLATFORM_FIELDS[p].find((x) => x.id === MAIN_TEXT[p])
  return f && (f.type === "area" || f.type === "text") ? f.max : undefined
}

/** Fields that belong only to this platform (everything shared lives on the piece). */
export const extraFields = (p: PlatformId): FieldDef[] =>
  PLATFORM_FIELDS[p].filter((f) => f.id !== MAIN_TEXT[p] && f.id !== "thumb" && !(f.id === "hashtags" && HAS_HASHTAGS(p)))

/** What the shared caption looks like on a platform, with hashtags added where the platform has no hashtag box. */
export const sharedTextFor = (piece: Piece, p: PlatformId) => {
  const tags = piece.hashtags ?? []
  const caption = piece.caption ?? ""
  return !HAS_HASHTAGS(p) && tags.length ? [caption, tags.map((t) => `#${t}`).join(" ")].filter(Boolean).join("\n\n") : caption
}

/**
 * Brings a post in line with its piece. Every platform uses the piece's one
 * caption, hashtags, cover, date and title; a post only keeps its own status and live link.
 */
export function applyShared(piece: Piece, post: Post): Post {
  const p = post.platform
  const fields = { ...(post.fields ?? {}) }
  // a platform's own caption (optional) wins over the shared one for that platform only
  const own = String(fields.ownCaption ?? "").trim()
  fields[MAIN_TEXT[p]] = own || sharedTextFor(piece, p)
  if (HAS_HASHTAGS(p)) fields.hashtags = piece.hashtags ?? []
  // images live on the piece only; copying them into every post multiplied the data synced
  delete fields.thumb
  if (PLATFORM_FIELDS[p].some((f) => f.id === "title")) fields.title = String(fields.xTitle ?? "").trim() || piece.title
  if (Array.isArray(fields.xTags) && fields.xTags.length) fields.tags = fields.xTags
  const comment = commentFor(piece, post)
  if (comment) fields.firstComment = comment
  else delete fields.firstComment
  const tags = piece.hashtags ?? []
  // with no per-platform status any more, each post follows the piece's stage
  const status = piece.stage === "Posted" ? "posted" : piece.skipped ? "skipped" : piece.stage === "Ready" && piece.publishDate ? "scheduled" : "planned"
  return {
    ...post,
    status,
    custom: undefined,
    fields,
    date: piece.publishDate ?? "",
    time: piece.publishTime,
    title: piece.title,
    brandId: piece.brandId,
    pillar: piece.pillar,
    caption: own || piece.caption || undefined,
    hashtags: tags.length ? tags : undefined,
    cover: undefined,
  }
}

/**
 * One-time move from separate content per platform to shared content:
 * the first platform's text becomes the shared caption; platforms that differ keep their own.
 */
export function toSharedModel(piece: Piece, posts: Post[]): { piece: Piece; posts: Post[] } {
  if (piece.caption !== undefined || !posts.length) return { piece: { ...piece, caption: piece.caption ?? "" }, posts }
  const first = posts[0]!
  const text = (o: Post) => String(o.fields?.[MAIN_TEXT[o.platform]] ?? o.caption ?? "")
  const dated = posts.find((o) => o.date)
  const next: Piece = {
    ...piece,
    caption: text(first),
    hashtags: (first.fields?.hashtags as string[] | undefined) ?? first.hashtags ?? [],
    cover: piece.cover ?? (first.fields?.thumb as Media | undefined) ?? first.cover,
    publishDate: dated?.date || undefined,
    publishTime: dated?.time,
  }
  return {
    piece: next,
    posts: posts.map((o) => ({
      ...o,
      custom: {
        caption: text(o) !== "" && text(o) !== next.caption,
        schedule: !!o.date && (o.date !== next.publishDate || o.time !== next.publishTime),
        cover: !!o.fields?.thumb && (o.fields.thumb as Media).url !== next.cover?.url,
      },
    })),
  }
}

/**
 * Before captions were always shared, a platform could have its own caption.
 * Those captions are kept as a note on the piece so nothing typed is lost.
 */
export function keepOldCaptions(piece: Piece, posts: Post[], makeNote: (text: string) => Part): Piece {
  const own = posts.filter((o) => o.custom?.caption && String(o.fields?.[MAIN_TEXT[o.platform]] ?? "").trim() && o.fields?.[MAIN_TEXT[o.platform]] !== piece.caption)
  if (!own.length) return piece
  const text = own.map((o) => `${o.platform} caption:\n${String(o.fields?.[MAIN_TEXT[o.platform]])}`).join("\n\n")
  return { ...piece, parts: [...(piece.parts ?? []), { ...makeNote(text), name: "Earlier platform captions" }] }
}

/* ---------- optional per-platform extras ---------- */

export type ExtraField = { key: string; label: string; type: "text" | "area" | "tags"; placeholder?: string; max?: number; hash?: boolean }

/**
 * Small, optional additions for each platform. Everything here can be left empty:
 * the shared post is used. A platform's own caption replaces the shared one only for that platform.
 */
export const PLATFORM_EXTRAS: Record<PlatformId, ExtraField[]> = {
  youtube: [
    { key: "xTitle", label: "Title", type: "area", max: 100, placeholder: "Uses the piece's name if empty" },
    { key: "xTags", label: "Tags", type: "tags", placeholder: "Type a tag, then a comma" },
    { key: "pinned", label: "Pinned comment", type: "area", placeholder: "First comment you'll pin" },
  ],
  shorts: [
    { key: "xTitle", label: "Title", type: "area", max: 100, placeholder: "Uses the piece's name if empty" },
    { key: "xTags", label: "Tags", type: "tags", placeholder: "Type a tag, then a comma" },
  ],
  tiktok: [
    { key: "pinned", label: "Pinned comment", type: "area", placeholder: "A comment to pin under the video" },
    { key: "sound", label: "Sound", type: "text", placeholder: "Trending sound or original audio" },
  ],
  instagram: [
    { key: "first", label: "First comment", type: "area", placeholder: "Extra hashtags or a question to start the chat" },
    { key: "collab", label: "Collaborators", type: "tags", placeholder: "@handle, then a comma" },
  ],
  linkedin: [{ key: "first", label: "First comment", type: "area", placeholder: "Put the link here to keep reach up" }],
  x: [{ key: "first", label: "First reply", type: "area", max: 280, placeholder: "The link or the rest of the thread" }],
  threads: [{ key: "first", label: "Next post in thread", type: "area", max: 500, placeholder: "Keep the story going" }],
  facebook: [{ key: "first", label: "First comment", type: "area", placeholder: "Link or a question" }],
  pinterest: [
    { key: "xTitle", label: "Pin title", type: "text", max: 100, placeholder: "Uses the piece's name if empty" },
    { key: "board", label: "Board", type: "text", placeholder: "Editing tips" },
    { key: "link", label: "Link", type: "text", placeholder: "https://" },
  ],
  newsletter: [
    { key: "xTitle", label: "Subject line", type: "text", max: 150, placeholder: "Uses the piece's name if empty" },
    { key: "preheader", label: "Preview text", type: "text", max: 150, placeholder: "The line people see before opening" },
  ],
}

/** What each platform calls the starter comment; platforms without one have none. */
export const COMMENT_LABEL: Partial<Record<PlatformId, string>> = {
  youtube: "Pinned comment", shorts: "Pinned comment", tiktok: "Pinned comment",
  instagram: "First comment", facebook: "First comment", linkedin: "First comment",
  x: "First reply", threads: "First reply",
}
/** The extra that holds a platform's own starter comment, if it has one. */
export const COMMENT_KEY = (p: PlatformId) => PLATFORM_EXTRAS[p].find((x) => x.key === "first" || x.key === "pinned")?.key

/** The starter comment a post goes out with: its own, else the shared one. */
export function commentFor(piece: Piece, post: Post) {
  if (!COMMENT_LABEL[post.platform]) return ""
  const key = COMMENT_KEY(post.platform)
  return (key ? String(post.fields?.[key] ?? "").trim() : "") || (piece.firstComment ?? "").trim()
}

/** Which extras a post has filled in, as a short list for its folded row. */
export function extrasSummary(post: Post) {
  const f = post.fields ?? {}
  const names = [
    String(f.ownCaption ?? "").trim() ? "Own caption" : "",
    ...PLATFORM_EXTRAS[post.platform].filter((x) => { const v = f[x.key]; return Array.isArray(v) ? v.length : String(v ?? "").trim() }).map((x) => x.label),
  ].filter(Boolean)
  return names
}

/**
 * One entry per piece from a list of posts (kept in the list's order): the first post
 * stands for the piece, with every platform it's going to.
 */
export function onePerPiece(posts: Post[]): { post: Post; platforms: PlatformId[] }[] {
  const out = new Map<string, { post: Post; platforms: PlatformId[] }>()
  for (const o of posts) {
    const e = out.get(o.pieceId)
    if (e) { if (!e.platforms.includes(o.platform)) e.platforms.push(o.platform) }
    else out.set(o.pieceId, { post: o, platforms: [o.platform] })
  }
  return [...out.values()]
}
