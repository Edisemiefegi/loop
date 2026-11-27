import { Link } from "react-router-dom"
import { Media } from "@/components/ui/media"
import { OverlayTag } from "@/components/ui/overlay-tag"
import { PlatformBadge } from "@/components/ui/platform-badge"
import { BrandDot } from "@/components/ui/brand-dot"
import { ProgressBar } from "@/components/ui/progress-bar"
import { Skeleton } from "@/components/ui/skeleton"
import { dayLabel, isPast } from "@/lib/dates"
import type { Brand, Piece } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PieceCard({ piece, brand, href = "#", className, badge }: { piece: Piece; brand?: Brand; href?: string; className?: string; badge?: string }) {
  const late = !!piece.publishDate && isPast(piece.publishDate) && piece.stage !== "Posted"
  return (
    <Link to={href} className={cn("flex min-w-0 flex-col rounded-[25px] bg-card p-[7px] shadow-soft transition hover:-translate-y-0.5", className)}>
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[18px]">
        <Media media={piece.cover} fallbackColor={brand?.color} fallbackText={piece.format} />
        <OverlayTag className="absolute top-2.5 left-2.5">{piece.stage}</OverlayTag>
        <span className="absolute top-2.5 right-2.5 flex gap-1">
          {piece.platforms.slice(0, 3).map((p) => <PlatformBadge key={p} platform={p} />)}
        </span>
      </span>
      <span className="grid gap-1 px-2 pt-3 pb-2">
        <b className="leading-snug font-semibold">{piece.title}</b>
        <span className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
          {brand ? <BrandDot color={brand.color} name={brand.name} /> : null}
          {badge ? <span className="rounded-full bg-muted px-1.5 font-medium text-foreground">{badge}</span> : null}
          <span>{piece.format}</span>
          {piece.publishDate ? <span className={cn(late && "text-destructive")}>{late ? "Late · " : "Posts "}{dayLabel(piece.publishDate)}</span> : null}
        </span>
        <ProgressBar value={piece.progress} label="Parts filled" className="mt-1.5" />
      </span>
    </Link>
  )
}

export function PieceCardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("rounded-[25px] bg-card p-[7px] shadow-soft", className)}>
      <Skeleton className="aspect-[16/10] rounded-[18px]" />
      <div className="grid gap-2 px-2 pt-3 pb-2.5">
        <Skeleton className="h-4 w-2/3 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
        <Skeleton className="mt-1 h-1.5 w-full rounded-full" />
      </div>
    </div>
  )
}
