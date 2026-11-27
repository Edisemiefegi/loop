import { useState } from "react"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Chip } from "@/components/ui/chip"
import { Media } from "@/components/ui/media"
import { TextAreaField, TextField } from "@/components/forms/inputs"
import { TagInput } from "@/components/forms/tag-input"
import { DropZone } from "@/components/forms/drop-zone"
import { addPlatform, removePlatform } from "@/data/actions"
import { fileToMedia } from "@/lib/images"
import { PLATFORMS } from "@/lib/platforms"
import { sharedTextFor, textLimit } from "@/lib/publishing"
import type { Piece, PlatformId, Post } from "@/lib/types"
import { cn } from "@/lib/utils"


/** Platform chips: tick where the piece goes. */
export function PostingTo({ pieceId, posts }: { pieceId: string; posts: Post[] }) {
  const chosen = new Set(posts.map((o) => o.platform))
  const toggle = (p: PlatformId) => {
    const existing = posts.find((o) => o.platform === p)
    if (!existing) return void addPlatform(pieceId, p)
    const undo = removePlatform(existing.id)
    toast(`${PLATFORMS[p].name} removed.`, { action: { label: "Undo", onClick: undo } })
  }
  return (
    <div className="grid gap-2">
      <span className="text-[12.5px] text-muted-foreground">Posting to</span>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Posting to">
        {(Object.keys(PLATFORMS) as PlatformId[]).map((p) => (
          <Chip key={p} selected={chosen.has(p)} onClick={() => toggle(p)} className="h-8 px-3 text-[13px]">{PLATFORMS[p].name}</Chip>
        ))}
      </div>
    </div>
  )
}

/** The one post every ticked platform uses: date, time, caption, hashtags and cover. */
export function SharedPost({ piece, set, posts }: { piece: Piece; set: (patch: Partial<Piece>) => void; posts: Post[] }) {
  const [busy, setBusy] = useState(false)
  const counts = posts.map((o) => ({ o, limit: textLimit(o.platform), len: sharedTextFor(piece, o.platform).length })).filter((x) => x.limit)
  const over = counts.filter((x) => x.len > x.limit!)
  return (
    <Card className="grid gap-4 p-4">
      <p className="text-sm font-medium">Post{posts.length > 1 ? <span className="font-normal text-muted-foreground"> · written once, used on all {posts.length}</span> : null}</p>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Date" type="date" value={piece.publishDate ?? ""} onChange={(e) => set({ publishDate: e.target.value || undefined })} />
        <TextField label="Time" type="time" value={piece.publishTime ?? ""} onChange={(e) => set({ publishTime: e.target.value || undefined })} />
      </div>
      <div className="grid gap-1.5">
        <TextAreaField label="Caption" value={piece.caption ?? ""} onChange={(e) => set({ caption: e.target.value })} rows={3} placeholder="What goes with the post" />
        {counts.length ? (
          <div className="flex flex-wrap gap-1.5 text-[11.5px]">
            {counts.map(({ o, limit, len }) => (
              <span key={o.id} className={cn("rounded-full bg-muted px-2 py-0.5 text-muted-foreground", len > limit! && "bg-destructive/10 text-destructive")}>{PLATFORMS[o.platform].short} {len}/{limit}</span>
            ))}
          </div>
        ) : null}
        {over.length ? <p className="text-[12.5px] text-destructive">Too long for {over.map((x) => PLATFORMS[x.o.platform].name).join(", ")}.</p> : null}
      </div>
      <TagInput label="Hashtags" hash value={piece.hashtags ?? []} onChange={(hashtags) => set({ hashtags })} />
      <div className="grid gap-1.5">
        <span className="text-[12.5px] text-muted-foreground">Cover</span>
        {piece.cover ? (
          <span className="relative block w-36 overflow-hidden rounded-2xl" style={{ aspectRatio: `${piece.cover.width}/${piece.cover.height}` }}>
            <Media media={piece.cover} />
            <button type="button" aria-label="Remove cover" onClick={() => set({ cover: undefined })} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
          </span>
        ) : (
          <DropZone compact multiple={false} busy={busy} label="Add a cover" onFiles={async ([f]) => { setBusy(true); try { set({ cover: await fileToMedia(f!) }) } catch { toast.error("That image could not be read.") } setBusy(false) }} />
        )}
      </div>
    </Card>
  )
}
