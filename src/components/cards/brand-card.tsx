import { Link } from "react-router-dom"
import { Media } from "@/components/ui/media"
import { Skeleton } from "@/components/ui/skeleton"
import type { Brand } from "@/lib/types"
import { initials } from "@/lib/utils"

/** Larger brand card for the Brands page. */
export function BrandCard({ brand, stats, href = "#" }: { brand: Brand; stats: string; href?: string }) {
  return (
    <Link to={href} className="grid content-start gap-2.5 rounded-[25px] bg-card p-[7px] pb-3 shadow-soft transition hover:-translate-y-0.5">
      <span
        className="relative grid aspect-square place-items-center overflow-hidden rounded-[18px] text-white"
        style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${brand.color} 70%, white), color-mix(in oklab, ${brand.color} 75%, black))` }}
      >
        {brand.logo ? <Media media={brand.logo} className="absolute inset-0" /> : <b className="text-4xl font-semibold tracking-tight">{initials(brand.name)}</b>}
      </span>
      <span className="grid gap-0.5 px-1.5">
        <b className="font-semibold">{brand.name}</b>
        <small className="line-clamp-2 text-[13px] text-muted-foreground">{brand.line || "Add a one-line description in the profile."}</small>
        <small className="mt-1 text-[12.5px] text-muted-foreground">{stats}</small>
      </span>
    </Link>
  )
}

export function BrandCardSkeleton() {
  return (
    <div aria-hidden className="grid gap-2.5 rounded-[25px] bg-card p-[7px] pb-3 shadow-soft">
      <Skeleton className="aspect-square rounded-[18px]" />
      <div className="grid gap-2 px-1.5"><Skeleton className="h-4 w-2/3 rounded-full" /><Skeleton className="h-3 w-full rounded-full" /></div>
    </div>
  )
}
