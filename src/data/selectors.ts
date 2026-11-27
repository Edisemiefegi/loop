import type { Data } from "./store"
import type { Piece } from "@/lib/types"

/** Pillar names for a brand (from its profile, then any used on pieces), or for all brands. */
export function pillarNames(d: Data, brandId?: string) {
  const brands = brandId ? d.brands.filter((b) => b.id === brandId) : d.brands
  const fromProfiles = brands.flatMap((b) => (b.pillars ?? []).map((p) => p.name))
  const fromPieces = d.pieces.filter((p) => !brandId || p.brandId === brandId).map((p) => p.pillar)
  return [...new Set([...fromProfiles, ...fromPieces].filter((x): x is string => !!x?.trim()))]
}

/** A series' pieces in episode order: by posting date, undated ones last (in the order they were made). */
export function seriesPieces(d: Data, seriesId: string) {
  return d.pieces
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.seriesId === seriesId)
    .sort((a, b) => (a.p.publishDate ?? "9999").localeCompare(b.p.publishDate ?? "9999") || b.i - a.i)
    .map(({ p }) => p)
}

/** "Ep 4", or undefined if the piece isn't in a series. */
export function episodeOf(d: Data, pieceId: string) {
  const p = d.pieces.find((x) => x.id === pieceId)
  if (!p?.seriesId) return undefined
  return seriesPieces(d, p.seriesId).findIndex((x) => x.id === pieceId) + 1
}

/** Posted / scheduled / still to make, for a campaign or any set of pieces. */
export function progressOf(pieces: Piece[]) {
  const posted = pieces.filter((p) => p.stage === "Posted").length
  const scheduled = pieces.filter((p) => p.stage !== "Posted" && p.publishDate && p.stage === "Ready").length
  const toMake = pieces.length - posted - scheduled
  return { total: pieces.length, posted, scheduled, toMake, share: pieces.length ? posted / pieces.length : 0 }
}
