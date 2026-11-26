import type { Data } from "./store"

/** Pillar names for a brand (from its profile, then any used on pieces), or for all brands. */
export function pillarNames(d: Data, brandId?: string) {
  const brands = brandId ? d.brands.filter((b) => b.id === brandId) : d.brands
  const fromProfiles = brands.flatMap((b) => (b.pillars ?? []).map((p) => p.name))
  const fromPieces = d.pieces.filter((p) => !brandId || p.brandId === brandId).map((p) => p.pillar)
  return [...new Set([...fromProfiles, ...fromPieces].filter((x): x is string => !!x?.trim()))]
}
