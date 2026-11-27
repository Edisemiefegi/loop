import { Link } from "react-router-dom"
import { ListVideo } from "lucide-react"
import { Media } from "@/components/ui/media"
import { ProgressBar } from "@/components/ui/progress-bar"
import { progressOf } from "@/data/selectors"
import type { Collection, Piece } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * A campaign or series shown like a playlist: a stacked cover with the piece count
 * on its side, then the name and a short line underneath.
 */
export function PlaylistCard({ collection: c, pieces, meta, cover }: { collection: Collection; pieces: Piece[]; meta?: string; cover?: Piece["cover"] }) {
  const p = progressOf(pieces)
  const isCampaign = c.kind === "campaign"
  return (
    <Link to={`/collections/${c.id}`} className="group grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5 rounded-[25px] bg-card p-[7px] pb-3 shadow-soft transition hover:-translate-y-0.5">
      <span className="relative mx-[5px] mt-2.5 block">
        {/* the stack behind, like a playlist */}
        <span aria-hidden className="absolute inset-x-5 -top-2 h-4 rounded-t-[14px] opacity-40" style={{ background: c.color }} />
        <span aria-hidden className="absolute inset-x-2.5 -top-1 h-4 rounded-t-[16px] opacity-70" style={{ background: c.color }} />
        <span className="relative block aspect-[16/10] overflow-hidden rounded-[18px]">
          <Media media={cover} fallbackColor={c.color} fallbackText="" />
          <span className="absolute inset-y-0 right-0 flex w-[34%] flex-col items-center justify-center gap-1 bg-black/55 text-white backdrop-blur-sm">
            <ListVideo className="size-5" />
            <b className="text-[14px] font-semibold leading-none">{pieces.length}</b>
            <small className="text-[10.5px] opacity-80">{isCampaign ? (pieces.length === 1 ? "piece" : "pieces") : pieces.length === 1 ? "episode" : "episodes"}</small>
          </span>
        </span>
      </span>
      <span className="grid min-w-0 gap-1 px-1.5">
        <span className="flex min-w-0 items-start gap-2">
          <span className="mt-[7px] size-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
          <b className="line-clamp-2 min-w-0 leading-snug font-semibold break-words" title={c.name}>{c.name}</b>
        </span>
        <small className={cn("truncate text-[12.5px] text-muted-foreground")}>{meta || (isCampaign ? "No dates yet" : "Add how often it runs")}</small>
        {isCampaign && pieces.length ? (
          <>
            <ProgressBar value={p.share} label={`${c.name} posted`} className="mt-1" />
            <small className="text-[12px] text-muted-foreground">{p.posted} of {p.total} posted{p.scheduled ? ` · ${p.scheduled} scheduled` : ""}</small>
          </>
        ) : null}
      </span>
    </Link>
  )
}
