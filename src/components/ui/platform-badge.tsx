import { PLATFORMS } from "@/lib/platforms"
import type { PlatformId } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Round white badge with the platform's short name, used on image cards. */
export function PlatformBadge({ platform, className }: { platform: PlatformId; className?: string }) {
  const p = PLATFORMS[platform]
  return (
    <span title={p.name} aria-label={p.name} className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-white text-[10.5px] font-bold tracking-wide text-neutral-900 shadow-md", className)}>
      {p.short}
    </span>
  )
}
