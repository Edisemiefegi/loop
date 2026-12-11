import { Link } from "react-router-dom"
import type { PostState } from "@/lib/post-state"
import { STATE_STYLE } from "@/components/calendar/calendar-card"
import { CalendarDays, Copy } from "lucide-react"
import { toast } from "sonner"
import { Media } from "@/components/ui/media"
import { OverlayTag } from "@/components/ui/overlay-tag"
import { PlatformBadge, PlatformStack } from "@/components/ui/platform-badge"
import { BrandDot } from "@/components/ui/brand-dot"
import { Skeleton } from "@/components/ui/skeleton"
import { whenLabel } from "@/lib/dates"
import { useData } from "@/data/store"
import type { Brand, PlatformId, Post } from "@/lib/types"
import { cn } from "@/lib/utils"

const STATUS = { planned: "Planned", scheduled: "Scheduled", posted: "Posted", skipped: "Skipped" }
const STATE_TEXT: Record<PostState, string> = { posted: "Posted", missed: "Missed", skipped: "Skipped", upcoming: "Coming up" }

interface PostCardProps {
  post: Post
  brand?: Brand
  /** "tall" for rails on Home, "wide" for lists like the calendar day. */
  shape?: "tall" | "wide"
  /** Show caption, hashtags and a copy button. */
  detailed?: boolean
  href?: string
  className?: string
  /** Every platform this piece goes to; shows all their logos instead of just this post's. */
  platforms?: PlatformId[]
  /** Show where it stands (posted, missed, skipped, coming up) as a coloured chip. */
  state?: PostState
}

export function PostCard({ post, brand, shape = "tall", detailed, href = "#", className, platforms, state }: PostCardProps) {
  // a platform with its own title (YouTube, Pinterest) shows that one
  // the image lives on the piece (posts no longer keep copies)
  const cover = useData((d) => d.pieces.find((p) => p.id === post.pieceId)?.cover) ?? post.cover
  const title = (typeof post.fields?.title === "string" && post.fields.title.trim()) || post.title
  const tags = (post.hashtags ?? []).map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")
  return (
    <article className={cn("flex min-w-0 flex-col rounded-[25px] bg-card p-[7px] shadow-soft", className)}>
      <Link to={href} className={cn("relative block overflow-hidden rounded-[18px]", shape === "tall" ? "aspect-[1/1.05]" : "aspect-[16/10]")}>
        <Media media={cover} fallbackColor={brand?.color} fallbackText={title} />
        <OverlayTag className="absolute top-2.5 left-2.5">{post.pillar ?? brand?.name}</OverlayTag>
        {platforms && platforms.length > 1 ? <PlatformStack platforms={platforms} max={3} className="absolute top-2.5 right-2.5" /> : <PlatformBadge platform={post.platform} className="absolute top-2.5 right-2.5" />}
        <OverlayTag className="absolute bottom-2.5 left-2.5"><CalendarDays />{whenLabel(post.date, post.time)}</OverlayTag>
      </Link>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1 px-2 pt-3 pb-1.5">
        <Link to={href} className="line-clamp-2 leading-snug font-semibold break-words">{title}</Link>
        {post.caption ? <p className="line-clamp-2 text-[13px] break-words text-muted-foreground">{post.caption}</p> : null}
        <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
          {brand ? <BrandDot color={brand.color} name={brand.name} /> : null}
          {state ? <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-px text-[11.5px] font-medium", STATE_STYLE[state].chip)}>{STATE_TEXT[state]}</span> : <span>{STATUS[post.status]}</span>}
          {!detailed && tags ? <span className="max-w-full min-w-0 truncate">{tags}</span> : null}
        </div>
        {detailed && tags ? (
          <div className="mt-1 flex items-center gap-2 text-[13.5px]">
            <span className="min-w-0 flex-1 break-words">{tags}</span>
            <button type="button" aria-label="Copy hashtags" className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted" onClick={() => navigator.clipboard.writeText(tags).then(() => toast("Hashtags copied."), () => toast.error("Copy is blocked here."))}>
              <Copy className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export function PostCardSkeleton({ shape = "tall", className }: { shape?: "tall" | "wide"; className?: string }) {
  return (
    <div aria-hidden className={cn("rounded-[25px] bg-card p-[7px] shadow-soft", className)}>
      <Skeleton className={cn("rounded-[18px]", shape === "tall" ? "aspect-[1/1.05]" : "aspect-[16/10]")} />
      <div className="grid gap-2 px-2 pt-3 pb-2">
        <Skeleton className="h-4 w-3/4 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
    </div>
  )
}
