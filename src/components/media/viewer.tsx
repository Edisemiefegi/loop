import { useSyncExternalStore } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { LinkViewer } from "./link-viewer"
import type { Media } from "@/lib/types"

/** Full-screen viewer for a link or an image, opened from anywhere with openViewer(). */
type Item = { url: string; title?: string; frameable?: boolean; thumbnail?: string } | { media: Media; title?: string }
let item: Item | null = null
const ls = new Set<() => void>()
const set = (i: Item | null) => { item = i; ls.forEach((l) => l()) }
export const openViewer = (i: Item) => set(i)

export function Viewer() {
  const it = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => item)
  return (
    <Dialog.Root open={!!it} onOpenChange={(o) => !o && set(null)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 pt-16 outline-none transition data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <Dialog.Title className="sr-only">{it?.title || "Viewer"}</Dialog.Title>
          <Dialog.Close aria-label="Close" className="fixed top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"><X className="size-5" /></Dialog.Close>
          <div className="w-full max-w-4xl [&_a]:text-white/75 [&_span]:text-white/60">
            {it && "media" in it ? (
              <img src={it.media.url} alt={it.media.alt ?? ""} className="mx-auto max-h-[85svh] rounded-2xl object-contain" />
            ) : it ? (
              <LinkViewer url={it.url} frameable={it.frameable} thumbnail={it.thumbnail} title={it.title} />
            ) : null}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
