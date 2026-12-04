import { Mail } from "lucide-react"
import { siFacebook, siInstagram, siPinterest, siThreads, siTiktok, siX, siYoutube, siYoutubeshorts, type SimpleIcon } from "simple-icons"
import type { PlatformId } from "@/lib/types"
import { PLATFORMS } from "@/lib/platforms"
import { cn } from "@/lib/utils"

const ICONS: Partial<Record<PlatformId, SimpleIcon>> = {
  youtube: siYoutube,
  shorts: siYoutubeshorts,
  tiktok: siTiktok,
  instagram: siInstagram,
  x: siX,
  threads: siThreads,
  facebook: siFacebook,
  pinterest: siPinterest,
}

/**
 * A platform's logo. In colour, black logos (TikTok, X, Threads) use the text colour
 * instead, so they stay visible in dark mode. `mono` draws every logo in the text colour.
 */
export function PlatformIcon({ platform, mono, className }: { platform: PlatformId; mono?: boolean; className?: string }) {
  const name = PLATFORMS[platform].name
  const size = cn("size-4 shrink-0", className)
  if (platform === "newsletter") return <Mail aria-label={name} className={size} />
  if (platform === "linkedin") {
    // simple-icons leaves LinkedIn out at LinkedIn's request, so a plain "in" square stands in
    return (
      <svg viewBox="0 0 24 24" role="img" aria-label={name} className={size}>
        <rect width="24" height="24" rx="4" fill={mono ? "currentColor" : "#0A66C2"} />
        <text x="12" y="17.5" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="Arial, sans-serif" fill={mono ? "var(--background, #fff)" : "#fff"}>in</text>
      </svg>
    )
  }
  const icon = ICONS[platform]!
  const color = mono || icon.hex === "000000" ? "currentColor" : `#${icon.hex}`
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={name} className={size} fill={color}>
      <path d={icon.path} />
    </svg>
  )
}
