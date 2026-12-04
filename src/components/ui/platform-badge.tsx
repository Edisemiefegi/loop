import { PLATFORMS } from "@/lib/platforms"
import type { PlatformId } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PlatformIcon } from "./platform-icon"

/** Round white badge with the platform's logo, used on image cards. */
export function PlatformBadge({ platform, className }: { platform: PlatformId; className?: string }) {
  return (
    <span title={PLATFORMS[platform].name} className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-white text-neutral-900 shadow-md", className)}>
      <PlatformIcon platform={platform} />
    </span>
  )
}

/** Several platform logos, slightly overlapping; past `max` the rest show as "+2". */
export function PlatformStack({ platforms, max = 4, className }: { platforms: PlatformId[]; max?: number; className?: string }) {
  const shown = platforms.slice(0, max)
  const more = platforms.length - shown.length
  return (
    <span className={cn("flex -space-x-2", className)} aria-label={platforms.map((p) => PLATFORMS[p].name).join(", ")}>
      {shown.map((p) => <PlatformBadge key={p} platform={p} className="ring-2 ring-white/70" />)}
      {more > 0 ? <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[11px] font-semibold text-neutral-900 shadow-md ring-2 ring-white/70">+{more}</span> : null}
    </span>
  )
}
