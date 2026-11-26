import { useState } from "react"
import { ExternalLink, Globe } from "lucide-react"
import { Spinner } from "@/components/feedback/spinner"
import { getEmbed } from "@/lib/embeds"
import { cn } from "@/lib/utils"

interface LinkViewerProps {
  url: string
  /** False when the site is known to refuse being shown inside other apps. */
  frameable?: boolean
  thumbnail?: string
  title?: string
  className?: string
}

/** Plays or shows a link inside the app. Falls back to a card with Open only when the site can't be shown. */
export function LinkViewer({ url, frameable, thumbnail, title, className }: LinkViewerProps) {
  const e = getEmbed(url)
  const [loaded, setLoaded] = useState(false)
  if (!e) return null

  const open = (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-foreground">
      <ExternalLink className="size-3.5" />Open on {e.source}
    </a>
  )

  if (e.kind === "image") return <figure className={cn("grid gap-2", className)}><img src={e.src} alt={title ?? ""} className="max-h-[70vh] w-full rounded-2xl bg-muted object-contain" /><figcaption>{open}</figcaption></figure>
  if (e.kind === "video") return <div className={cn("grid gap-2", className)}><video src={e.src} controls playsInline preload="metadata" poster={thumbnail} className="max-h-[70vh] w-full rounded-2xl bg-black" />{open}</div>
  if (e.kind === "audio") return <div className={cn("grid gap-2", className)}><audio src={e.src} controls className="w-full" />{open}</div>

  if (e.kind === "page" && frameable === false) {
    return (
      <div className={cn("grid gap-3 rounded-2xl bg-muted p-3", className)}>
        {thumbnail ? <img src={thumbnail} alt="" className="max-h-72 w-full rounded-xl object-cover" /> : null}
        <div className="flex items-center gap-2.5 text-sm"><Globe className="size-4 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 truncate">{title || e.source}</span></div>
        <p className="text-[12.5px] text-muted-foreground">{e.source} doesn't allow being shown inside other apps.</p>
        {open}
      </div>
    )
  }

  const tall = e.kind === "iframe" && e.ratio === "9/16"
  const fixedHeight = e.kind === "iframe" ? e.height : 600
  const style = fixedHeight ? { height: fixedHeight } : { aspectRatio: e.kind === "iframe" ? e.ratio : "16/9" }
  return (
    <div className={cn("grid gap-2", className)}>
      <div className={cn("relative w-full overflow-hidden rounded-2xl bg-muted", tall && "mx-auto max-w-[340px]")} style={style}>
        {!loaded ? <div className="absolute inset-0 grid place-items-center text-muted-foreground"><Spinner /></div> : null}
        <iframe
          src={e.src}
          title={title || `${e.source} content`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox={e.kind === "page" ? "allow-scripts allow-same-origin allow-popups allow-forms" : undefined}
          className="absolute inset-0 size-full border-0"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        {e.kind === "page" ? <span className="text-[12px] text-muted-foreground">Blank? Some sites block this view.</span> : <span />}
        {open}
      </div>
    </div>
  )
}
