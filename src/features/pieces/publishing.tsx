import { useState } from "react"
import { PlatformIcon } from "@/components/ui/platform-icon"
import { ChevronDown, X } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Chip } from "@/components/ui/chip"
import { Media } from "@/components/ui/media"
import { TextAreaField, TextField } from "@/components/forms/inputs"
import { TagInput } from "@/components/forms/tag-input"
import { DropZone } from "@/components/forms/drop-zone"
import { addPlatform, removePlatform, updatePost } from "@/data/actions"
import { fileToMedia } from "@/lib/images"
import { PLATFORMS } from "@/lib/platforms"
import { PLATFORM_EXTRAS, extrasSummary, sharedTextFor, textLimit } from "@/lib/publishing"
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
  const counts = posts.filter((o) => !String(o.fields?.ownCaption ?? "").trim()).map((o) => ({ o, limit: textLimit(o.platform), len: sharedTextFor(piece, o.platform).length })).filter((x) => x.limit)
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
              <span key={o.id} title={PLATFORMS[o.platform].name} className={cn("inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground", len > limit! && "bg-destructive/10 text-destructive")}><PlatformIcon platform={o.platform} mono className="size-3" />{len}/{limit}</span>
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

/** Optional, folded: anything a platform should get differently from the shared post. */
export function PlatformExtras({ posts }: { posts: Post[] }) {
  const [open, setOpen] = useState<string | null>(null)
  if (!posts.length) return null
  return (
    <Card className="grid gap-1 p-2">
      <p className="px-2 pt-1.5 pb-1 text-[12.5px] text-muted-foreground">Per platform <span className="opacity-70">· optional</span></p>
      {posts.map((o) => {
        const name = PLATFORMS[o.platform].name
        const f = o.fields ?? {}
        const set = (key: string, v: unknown) => updatePost(o.id, { fields: { ...f, [key]: v as never } })
        const filled = extrasSummary(o)
        const isOpen = open === o.id
        return (
          <div key={o.id} className={cn("rounded-2xl", isOpen && "bg-muted/60")}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : o.id)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left hover:bg-muted/60">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><PlatformIcon platform={o.platform} /></span>
              <span className="grid min-w-0 flex-1">
                <b className="text-sm font-medium">{name}</b>
                <small className="truncate text-[12px] text-muted-foreground">{filled.length ? filled.join(", ") : "Uses the shared post"}</small>
              </span>
              <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
            </button>
            {isOpen ? (
              <div className="grid gap-3 px-2 pt-1 pb-3">
                <TextAreaField
                  label={`Caption for ${name}`}
                  value={String(f.ownCaption ?? "")}
                  onChange={(e) => set("ownCaption", e.target.value)}
                  maxChars={textLimit(o.platform)}
                  rows={2}
                  placeholder="Leave empty to use the shared caption"
                />
                {PLATFORM_EXTRAS[o.platform].map((x) =>
                  x.type === "tags" ? (
                    <TagInput key={x.key} label={x.label} hash={x.hash} placeholder={x.placeholder} value={Array.isArray(f[x.key]) ? (f[x.key] as string[]) : []} onChange={(v) => set(x.key, v)} />
                  ) : x.type === "area" ? (
                    <TextAreaField key={x.key} label={x.label} value={String(f[x.key] ?? "")} onChange={(e) => set(x.key, e.target.value)} maxChars={x.max} rows={1} placeholder={x.placeholder} />
                  ) : (
                    <TextField key={x.key} label={x.label} value={String(f[x.key] ?? "")} onChange={(e) => set(x.key, e.target.value)} placeholder={x.placeholder} />
                  ),
                )}
              </div>
            ) : null}
          </div>
        )
      })}
    </Card>
  )
}
