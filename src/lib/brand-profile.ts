import type { Brand, BrandProfile } from "./types"

export const emptyProfile = (): BrandProfile => ({
  story: { mission: "", promise: "", different: "" },
  people: [],
  voice: { casual: 50, playful: 50, bold: 50, expert: 50, energy: 50 },
  say: "", never: "", sample: "",
  pillars: [], palette: [], fonts: "", look: "", mood: [],
  channels: [], offers: [], goals: [], tagsets: [], contacts: [], inspo: [],
  rules: "", links: [],
})

/** A brand with every profile field filled in, so editors never meet undefined. */
export type FullBrand = Brand & BrandProfile
export const withProfile = (b: Brand): FullBrand => ({ ...emptyProfile(), ...b, story: { ...emptyProfile().story, ...b.story }, voice: { ...emptyProfile().voice, ...b.voice } })

export const BRAND_COLORS = ["#a98bff", "#ff7a5c", "#3fb8a9", "#5b7cff", "#f5b82e", "#ff7fa8", "#55b8f5", "#8fcb5e", "#71717a"]
