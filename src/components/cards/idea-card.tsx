import { Link } from "react-router-dom"
import { Link2, Pin, Play } from "lucide-react"
import { Media } from "@/components/ui/media"
import { BrandDot } from "@/components/ui/brand-dot"
import { Skeleton } from "@/components/ui/skeleton"
import type { Brand, Idea } from "@/lib/types"
import { cn } from "@/lib/utils"

export function IdeaCard({ idea, brand, href = "#", className }: { idea: Idea; brand?: Brand; href?: string; className?: string }) {
  const { cover, link } = idea
  return (
    <Link to={href} className={cn("block break-inside-avoid rounded-[22px] bg-card p-1.5 shadow-soft transition hover:-translate-y-0.5", className)}>
      {cover ? (
        <span className="relative block overflow-hidden rounded-[17px]" style={{ aspectRatio: `${cover.width}/${cover.height}` }}>
          <Media media={cover} />
          {link ? <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur">{link.source}</span> : null}
          {link?.playable ? (
            <span className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-white/90 text-neutral-900"><Play className="ml-0.5 size-4 fill-current" /></span>
          ) : null}
        </span>
      ) : link ? (
        <span className="grid gap-1 rounded-[17px] bg-muted px-3.5 py-4">
          <Link2 className="size-5" />
          <b className="font-semibold">{link.source}</b>
          <small className="truncate text-muted-foreground">{link.author ?? link.url}</small>
        </span>
      ) : null}
      <span className="grid gap-1.5 px-2 pt-2.5 pb-2">
        <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">{idea.kind}</span>
          {idea.pinned ? <Pin className="size-3.5" aria-label="Pinned" /> : null}
          {idea.inProgress ? "In progress" : null}
        </span>
        <b className="leading-snug font-semibold">{idea.title}</b>
        {idea.body ? <p className="line-clamp-4 text-[13.5px] text-muted-foreground">{idea.body}</p> : null}
        {brand ? <BrandDot color={brand.color} name={brand.name} className="text-[12.5px] text-muted-foreground" /> : null}
      </span>
    </Link>
  )
}

export function IdeaCardSkeleton({ imageRatio = 0.8, className }: { imageRatio?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("break-inside-avoid rounded-[22px] bg-card p-1.5 shadow-soft", className)}>
      {imageRatio ? <Skeleton className="rounded-[17px]" style={{ aspectRatio: `1/${imageRatio}` }} /> : null}
      <div className="grid gap-2 px-2 pt-3 pb-2">
        <Skeleton className="h-4 w-14 rounded-full" />
        <Skeleton className="h-4 w-4/5 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
    </div>
  )
}
