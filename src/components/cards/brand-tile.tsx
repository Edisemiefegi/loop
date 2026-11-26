import { Link } from "react-router-dom"
import { Media } from "@/components/ui/media"
import { Skeleton } from "@/components/ui/skeleton"
import type { Brand } from "@/lib/types"
import { cn, initials } from "@/lib/utils"

const gradient = (c: string) => ({ background: `linear-gradient(150deg, color-mix(in oklab, ${c} 70%, white), color-mix(in oklab, ${c} 75%, black))` })

/** Square brand picture with a name pill, like the Clients row on Home. */
export function BrandTile({ brand, href = "#", caption, className }: { brand: Brand; href?: string; caption?: string; className?: string }) {
  return (
    <Link to={href} className={cn("grid gap-2 text-center", className)}>
      <span className="relative grid aspect-[1/1.08] place-items-center overflow-hidden rounded-[20px] text-white" style={gradient(brand.color)}>
        {brand.logo ? <Media media={brand.logo} className="absolute inset-0" /> : <b className="text-[34px] font-semibold tracking-tight">{initials(brand.name)}</b>}
        <span className="absolute inset-x-1.5 bottom-1.5 truncate rounded-full bg-card px-2 py-1.5 text-[12.5px] font-medium text-foreground">{brand.name}</span>
      </span>
      {caption ?? brand.pillar ? <small className="text-[12.5px] text-muted-foreground">{caption ?? brand.pillar}</small> : null}
    </Link>
  )
}

export function BrandTileSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("grid gap-2", className)}>
      <Skeleton className="aspect-[1/1.08] rounded-[20px]" />
      <Skeleton className="mx-auto h-3 w-2/3 rounded-full" />
    </div>
  )
}

/** Round logo for profile headers. */
export function BrandAvatar({ brand, size = 104, className }: { brand: Brand; size?: number; className?: string }) {
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full border-[5px] border-background font-semibold text-white", className)} style={{ width: size, height: size, fontSize: size / 3, ...gradient(brand.color) }}>
      {brand.logo ? <Media media={brand.logo} className="absolute inset-0" /> : initials(brand.name)}
    </span>
  )
}
