import { PLATFORM_FIELDS, type FieldDef } from "./content-schema"
import type { Media, Part, Piece, PlatformId, Post } from "./types"

/** The field where each platform keeps its main text. */
export const MAIN_TEXT: Record<PlatformId, string> = {
  youtube: "description", shorts: "description", tiktok: "caption", instagram: "caption", linkedin: "caption",
  x: "caption", threads: "caption", facebook: "caption", pinterest: "description", newsletter: "description",
}
const HAS_HASHTAGS = (p: PlatformId) => PLATFORM_FIELDS[p].some((f) => f.id === "hashtags")
const HAS_THUMB = (p: PlatformId) => PLATFORM_FIELDS[p].some((f) => f.id === "thumb")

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
  fields[MAIN_TEXT[p]] = sharedTextFor(piece, p)
  if (HAS_HASHTAGS(p)) fields.hashtags = piece.hashtags ?? []
  if (HAS_THUMB(p)) fields.thumb = piece.cover ?? null
  if (PLATFORM_FIELDS[p].some((f) => f.id === "title")) fields.title = piece.title
  const tags = piece.hashtags ?? []
  // with no per-platform status any more, each post follows the piece's stage
  const status = piece.stage === "Posted" ? "posted" : piece.stage === "Ready" && piece.publishDate ? "scheduled" : "planned"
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
    caption: piece.caption || undefined,
    hashtags: tags.length ? tags : undefined,
    cover: piece.cover,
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
