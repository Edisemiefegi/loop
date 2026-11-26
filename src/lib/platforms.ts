import type { PlatformId } from "./types"

export const PLATFORMS: Record<PlatformId, { name: string; short: string }> = {
  youtube: { name: "YouTube", short: "YT" },
  shorts: { name: "YouTube Shorts", short: "SH" },
  tiktok: { name: "TikTok", short: "TT" },
  instagram: { name: "Instagram", short: "IG" },
  linkedin: { name: "LinkedIn", short: "LI" },
  x: { name: "X", short: "X" },
  threads: { name: "Threads", short: "TH" },
  facebook: { name: "Facebook", short: "FB" },
  pinterest: { name: "Pinterest", short: "PI" },
  newsletter: { name: "Newsletter", short: "NL" },
}
