import { Eye, Plus, X } from "lucide-react"
import { openViewer } from "@/components/media/viewer"
import { Card } from "@/components/ui/card"
import { Media } from "@/components/ui/media"
import { DropZone } from "@/components/forms/drop-zone"
import { newId } from "@/data/store"
import { filesToMedia } from "@/lib/images"
import type { Part, PartItem } from "@/lib/types"

interface PartEditorProps {
  part: Part
  onChange: (part: Part) => void
  onRemove: () => void
}

const box = "w-full min-w-0 rounded-[12px] border border-input bg-background px-2.5 py-1.5 text-base outline-none transition placeholder:text-muted-foreground/75 hover:border-foreground/25 focus:border-foreground/60 focus:bg-card focus:ring-4 focus:ring-foreground/[.06] md:text-[15px]"

/** One block of a piece: text, a list, numbered scenes/slides, images or links. */
export function PartEditor({ part, onChange, onRemove }: PartEditorProps) {
  const setItems = (items: PartItem[]) => onChange({ ...part, items })
  const setItem = (i: number, patch: Partial<PartItem>) => setItems(part.items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  const removeItem = (i: number) => setItems(part.items.filter((_, j) => j !== i))
  const addItem = () => setItems([...part.items, { id: newId("i"), t: "" }])
  const checkable = part.kind === "todo" || part.kind === "shots"
  const addLabel = { list: "Add line", blocks: part.kind === "scenes" ? "Add scene" : "Add slide", links: "Add link", images: "", text: "" }[part.type]

  return (
    <Card className="grid gap-2.5 p-3.5">
      <div className="flex items-center gap-2">
        <input
          aria-label="Part name"
          value={part.name}
          onChange={(e) => onChange({ ...part, name: e.target.value })}
          className="min-w-0 flex-1 bg-transparent px-0.5 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase outline-none"
        />
        <button type="button" aria-label={`Remove ${part.name}`} onClick={onRemove} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
      </div>

      {part.type === "text" ? (
        <textarea
          aria-label={part.name}
          value={part.text}
          onChange={(e) => onChange({ ...part, text: e.target.value })}
          rows={2}
          placeholder={`Write the ${part.name.toLowerCase()}`}
          className="w-full resize-none bg-transparent px-0.5 leading-relaxed outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
      ) : null}

      {part.type === "list" || part.type === "links" ? (
        <div className="grid gap-2">
          {part.items.map((it, i) => (
            <div key={it.id} className="flex items-center gap-2">
              {checkable ? (
                <input type="checkbox" aria-label="Done" checked={!!it.done} onChange={(e) => setItem(i, { done: e.target.checked })} className="size-5 shrink-0 accent-primary" />
              ) : part.type === "list" ? (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[11.5px] text-muted-foreground">{i + 1}</span>
              ) : null}
              <input aria-label={`${part.name} ${i + 1}`} value={it.t} onChange={(e) => setItem(i, { t: e.target.value })} placeholder={part.type === "links" ? "Paste a link or file name" : "Add a line"} className={box} />
              {part.type === "links" && /^https?:\/\//.test(it.t) ? (
                <button type="button" aria-label="View here" title="View here" onClick={() => openViewer({ url: it.t })} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"><Eye className="size-4" /></button>
              ) : null}
              <button type="button" aria-label="Remove line" onClick={() => removeItem(i)} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
            </div>
          ))}
        </div>
      ) : null}

      {part.type === "blocks" ? (
        <div className="grid gap-2">
          {part.items.map((it, i) => (
            <div key={it.id} className="grid gap-1.5 rounded-2xl bg-muted p-2.5 pl-3">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-card text-[11.5px]">{i + 1}</span>
                <input aria-label={`Title ${i + 1}`} value={it.t} onChange={(e) => setItem(i, { t: e.target.value })} placeholder={part.kind === "scenes" ? "What we see" : "Headline"} className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground" />
                <button type="button" aria-label="Remove" onClick={() => removeItem(i)} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-card"><X className="size-4" /></button>
              </div>
              <textarea aria-label={`Details ${i + 1}`} value={it.b ?? ""} onChange={(e) => setItem(i, { b: e.target.value })} rows={1} placeholder={part.kind === "scenes" ? "What we hear, words on screen" : "Body text"} className="w-full resize-none bg-transparent pl-8 text-[14.5px] outline-none [field-sizing:content] placeholder:text-muted-foreground" />
            </div>
          ))}
        </div>
      ) : null}

      {part.type === "images" ? (
        <>
          {part.items.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
              {part.items.map((it, i) => (
                <span key={it.id} className="relative aspect-square overflow-hidden rounded-2xl">
                  <button type="button" aria-label="View image" className="absolute inset-0" onClick={() => it.media && openViewer({ media: it.media })}><Media media={it.media} /></button>
                  <button type="button" aria-label="Remove image" onClick={() => removeItem(i)} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
                </span>
              ))}
            </div>
          ) : null}
          <DropZone compact onFiles={async (f) => setItems([...part.items, ...(await filesToMedia(f)).map((media) => ({ id: newId("m"), t: "", media }))])} />
        </>
      ) : null}

      {addLabel ? (
        <button type="button" onClick={addItem} className="inline-flex items-center gap-1.5 justify-self-start px-0.5 py-1 text-[13.5px] font-medium"><Plus className="size-4" />{addLabel}</button>
      ) : null}
    </Card>
  )
}
