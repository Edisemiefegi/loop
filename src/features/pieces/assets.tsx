import { useState } from "react"
import { Eye, Link2, Plus, X } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Media } from "@/components/ui/media"
import { DropZone } from "@/components/forms/drop-zone"
import { Spinner } from "@/components/feedback/spinner"
import { openViewer } from "@/components/media/viewer"
import { newId } from "@/data/store"
import { filesToMedia } from "@/lib/images"
import { fetchLinkDetails } from "@/lib/link-details"
import { describeLink } from "@/lib/links"
import type { Asset } from "@/lib/types"

/** Pictures and links that belong to a piece. Everything opens inside the app. */
export function Assets({ assets, onChange }: { assets: Asset[]; onChange: (a: Asset[]) => void }) {
  const [link, setLink] = useState("")
  const [busy, setBusy] = useState(false)
  const [reading, setReading] = useState(false)

  const addLink = async () => {
    const l = describeLink(link)
    if (!link.trim() || !l) return toast.error("That doesn't look like a link.")
    setLink("")
    const id = newId("a")
    const base: Asset = { id, kind: "link", url: l.url, source: l.source, title: l.author }
    onChange([...assets, base])
    setReading(true)
    const d = await fetchLinkDetails(l.url)
    setReading(false)
    if (d.fromServer) onChange([...assets, { ...base, url: d.url, title: d.title || base.title, source: d.siteName || base.source, thumbnail: d.thumbnail }])
  }
  const remove = (id: string) => {
    const before = assets
    onChange(assets.filter((a) => a.id !== id))
    toast("Asset removed.", { action: { label: "Undo", onClick: () => onChange(before) } })
  }

  return (
    <Card className="grid gap-3.5 p-4">
      <p className="text-sm font-medium">Assets <span className="font-normal text-muted-foreground">· footage, pictures, references</span></p>
      {assets.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2.5">
          {assets.map((a) => (
            <div key={a.id} className="group relative">
              <button
                type="button"
                aria-label={`View ${a.title || a.source || "asset"}`}
                onClick={() => (a.kind === "image" && a.media ? openViewer({ media: a.media }) : a.url ? openViewer({ url: a.url, title: a.title, thumbnail: a.thumbnail }) : undefined)}
                className="grid w-full gap-1.5 text-left"
              >
                <span className="relative block aspect-square overflow-hidden rounded-2xl bg-muted">
                  {a.kind === "image" ? <Media media={a.media} /> : a.thumbnail ? <img src={a.thumbnail} alt="" className="size-full object-cover" /> : (
                    <span className="grid size-full place-items-center text-muted-foreground"><Link2 className="size-7" /></span>
                  )}
                  {a.kind === "link" ? <span className="absolute bottom-1.5 left-1.5 max-w-[85%] truncate rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">{a.source}</span> : null}
                  <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100"><Eye className="size-6" /></span>
                </span>
                {a.kind === "link" ? <span className="line-clamp-2 text-[12px] text-muted-foreground">{a.title || a.url}</span> : null}
              </button>
              <button type="button" aria-label="Remove asset" onClick={() => remove(a.id)} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
            </div>
          ))}
        </div>
      ) : null}
      {reading ? <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground"><Spinner className="size-3.5" />Reading the link…</p> : null}
      <form className="flex items-center gap-2 rounded-2xl bg-muted pr-1.5 pl-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring/20" onSubmit={(e) => { e.preventDefault(); void addLink() }}>
        <Link2 className="size-5 shrink-0" />
        <input aria-label="Add a link" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste a link: Drive, YouTube, a reference…" className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground" />
        <button type="submit" aria-label="Add link" disabled={!link.trim()} className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><Plus className="size-4" /></button>
      </form>
      <DropZone compact busy={busy} label="Add pictures" onFiles={async (files) => { setBusy(true); const m = await filesToMedia(files); setBusy(false); onChange([...assets, ...m.map((media) => ({ id: newId("a"), kind: "image" as const, media }))]) }} />
    </Card>
  )
}
