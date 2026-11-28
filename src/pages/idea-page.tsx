import { useEffect, useRef, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, Check, ExternalLink, Link2, Pin, Sparkles, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Chip } from "@/components/ui/chip"
import { IconButton } from "@/components/ui/icon-button"
import { Media } from "@/components/ui/media"
import { SelectField } from "@/components/forms/inputs"
import { DropZone } from "@/components/forms/drop-zone"
import { EmptyState } from "@/components/feedback/empty-state"
import { SaveStatus } from "@/components/feedback/save-status"
import { deleteIdea, pieceFromIdea, saveIdea } from "@/data/actions"
import { newId, useData } from "@/data/store"
import { pillarNames } from "@/data/selectors"
import { useGoBack } from "@/hooks/use-go-back"
import { useAutosave } from "@/hooks/use-autosave"
import { FORMATS } from "@/lib/content-schema"
import { filesToMedia } from "@/lib/images"
import { describeLink, findUrl } from "@/lib/links"
import { fetchLinkDetails } from "@/lib/link-details"
import { LinkViewer } from "@/components/media/link-viewer"
import { openViewer } from "@/components/media/viewer"
import { Spinner } from "@/components/feedback/spinner"
import { PLATFORMS } from "@/lib/platforms"
import { IDEA_KINDS, type Idea, type PlatformId } from "@/lib/types"

const blank = (): Idea => ({ id: newId("i"), title: "", body: "", kind: "Concept", images: [] })

/** /ideas/new and /ideas/:id. New ideas save on ✓; existing ones save as you type. */
export function IdeaPage() {
  const { id } = useParams()
  const isNew = !id
  const stored = useData((d) => d.ideas.find((i) => i.id === id))
  if (!isNew && !stored) return <EmptyState title="Idea not found" description="It may have been deleted." action={<BackToIdeas />} />
  return <IdeaEditor key={id ?? "new"} initial={stored ?? blank()} isNew={isNew} />
}

function BackToIdeas() {
  const goBack = useGoBack("/ideas")
  return <Button size="sm" variant="outline" onClick={goBack}>Go back</Button>
}

function IdeaEditor({ initial, isNew }: { initial: Idea; isNew: boolean }) {
  const navigate = useNavigate()
  const goBack = useGoBack("/ideas")
  const [idea, setIdea] = useState<Idea>(initial)
  const [linkText, setLinkText] = useState(initial.link?.url ?? "")
  const [uploading, setUploading] = useState(false)
  const [reading, setReading] = useState(false)
  const [frame, setFrame] = useState<boolean | undefined>(undefined)
  const brands = useData((d) => d.brands)
  const pieces = useData((d) => d.pieces.filter((p) => p.ideaId === initial.id))
  const save = useAutosave(idea, (v) => { if (!isNew) saveIdea(v) })
  const set = (patch: Partial<Idea>) => setIdea((i) => ({ ...i, ...patch }))
  const pillars = useData((d) => pillarNames(d, idea.brandId))
  const empty = !idea.title.trim() && !idea.body?.trim() && !idea.link && !idea.images?.length

  const applyLink = (raw: string) => {
    const text = raw.trim()
    if (!text) return set({ link: undefined })
    const l = describeLink(text)
    if (!l) return toast.error("That does not look like a link.")
    set({ link: l, kind: idea.kind === "Concept" && !idea.body ? "Reference" : idea.kind })
    setLinkText(l.url)
    // fill in what's empty from the link's own details
    setReading(true)
    void fetchLinkDetails(l.url).then((d) => {
      setReading(false)
      if (!d.fromServer) return
      setFrame(d.frameable)
      setIdea((i) => (i.link?.url !== l.url ? i : {
        ...i,
        title: i.title || d.title || "",
        body: i.body || [d.description, d.hashtags.length && !d.description?.includes("#") ? d.hashtags.map((t) => `#${t}`).join(" ") : ""].filter(Boolean).join("\n\n"),
        cover: i.cover ?? (d.thumbnail ? { url: d.thumbnail, width: 1280, height: l.source === "TikTok" ? 2276 : 720 } : undefined),
        link: { ...i.link!, url: d.url || i.link!.url, author: d.author || i.link!.author },
      }))
    })
  }
  const addImages = async (files: File[]) => {
    setUploading(true)
    const media = await filesToMedia(files)
    setUploading(false)
    if (media.length < files.length) toast.error("Some images could not be read. Try JPG or PNG.")
    set({ images: [...(idea.images ?? []), ...media] })
  }
  // just shared into Loopee: fill the name, note and cover from the link, once
  const [params, setParams] = useSearchParams()
  const filled = useRef(false)
  useEffect(() => {
    if (filled.current || params.get("shared") !== "1") return
    filled.current = true
    setParams({}, { replace: true })
    if (initial.link) applyLink(initial.link.url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const finish = () => {
    if (isNew) {
      if (empty) return toast("Add a name, a note, a link or a picture first.")
      saveIdea(idea)
      toast("Idea saved.")
    }
    navigate("/ideas")
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-2.5">
        <IconButton label={isNew ? "Discard" : "Back"} icon={isNew ? <X /> : <ArrowLeft />} onClick={goBack} />
        <span className="flex-1" />
        {!isNew ? <SaveStatus state={save} /> : null}
        {!isNew ? <IconButton label={idea.pinned ? "Unpin" : "Pin to top"} aria-pressed={!!idea.pinned} icon={<Pin className={idea.pinned ? "fill-current" : ""} />} onClick={() => set({ pinned: !idea.pinned })} /> : null}
        <IconButton label={isNew ? "Save idea" : "Done"} variant="dark" icon={<Check />} onClick={finish} />
      </div>

      <h1 className="mb-5 text-[28px] font-semibold tracking-tight">{isNew ? "New Idea" : "Idea"}</h1>

      <p className="mb-2.5 text-sm font-medium">What kind of idea is this?</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Kind of idea">
        {IDEA_KINDS.map((k) => <Chip key={k} role="radio" aria-checked={idea.kind === k} selected={idea.kind === k} onClick={() => set({ kind: k })}>{k}</Chip>)}
      </div>

      <p className="mt-6 mb-2.5 text-sm font-medium">Your idea</p>
      <Card className="grid gap-3.5 p-4">
        <input
          aria-label="Name"
          value={idea.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="Give it a name you'll remember…"
          className="w-full bg-transparent px-0.5 py-1 text-[17px] font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground"
          autoFocus={isNew}
        />
        <hr className="border-border" />
        <textarea
          aria-label="Notes"
          value={idea.body ?? ""}
          onChange={(e) => set({ body: e.target.value })}
          onPaste={(e) => {
            const t = e.clipboardData.getData("text").trim()
            const url = findUrl(t)
            if (url && url === t && !idea.link) { e.preventDefault(); applyLink(url) }
          }}
          rows={5}
          placeholder="Write it down: the hook, the angle, the music, the shot…"
          className="min-h-28 w-full resize-none bg-transparent px-0.5 leading-relaxed outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
        <label className="flex items-center gap-2.5 rounded-2xl bg-muted px-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring/20">
          <Link2 className="size-5 shrink-0" />
          <input
            aria-label="Link"
            inputMode="url"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            onBlur={() => applyLink(linkText)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyLink(linkText))}
            placeholder="Paste a TikTok, YouTube or any link"
            className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        {reading ? <p className="flex items-center gap-2 text-[13px] text-muted-foreground"><Spinner className="size-4" />Reading the link's details…</p> : null}
        {idea.link ? <LinkViewer url={idea.link.url} frameable={frame} thumbnail={idea.cover?.url} title={idea.title} /> : null}
        {idea.link ? (
          <div className="flex items-center gap-3 rounded-2xl bg-muted p-2.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-card"><Link2 className="size-5" /></span>
            <span className="grid min-w-0 flex-1">
              <b className="font-semibold">{idea.link.source}{idea.link.playable ? " video" : " link"}</b>
              <small className="truncate text-[12.5px] text-muted-foreground">{idea.link.author ?? idea.link.url}</small>
            </span>
            <a href={idea.link.url} target="_blank" rel="noopener noreferrer" aria-label="Open link" className="grid size-9 place-items-center rounded-full hover:bg-card"><ExternalLink className="size-4" /></a>
            <button type="button" aria-label="Remove link" onClick={() => { set({ link: undefined }); setLinkText("") }} className="grid size-9 place-items-center rounded-full hover:bg-card"><X className="size-4" /></button>
          </div>
        ) : null}
        {idea.images?.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
            {idea.images.map((m, i) => (
              <span key={i} className="relative aspect-square overflow-hidden rounded-2xl">
                <button type="button" aria-label="View image" className="absolute inset-0" onClick={() => openViewer({ media: m })}><Media media={m} /></button>
                <button type="button" aria-label="Remove image" onClick={() => set({ images: idea.images!.filter((_, j) => j !== i) })} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
              </span>
            ))}
          </div>
        ) : null}
        <DropZone onFiles={addImages} busy={uploading} />
      </Card>

      <p className="mt-6 mb-2.5 text-sm font-medium">Details</p>
      <Card className="grid gap-4 p-4">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Brand">
          <Chip role="radio" aria-checked={!idea.brandId} selected={!idea.brandId} onClick={() => set({ brandId: undefined, pillar: undefined })}>No brand</Chip>
          {brands.map((b) => <Chip key={b.id} role="radio" aria-checked={idea.brandId === b.id} dot={b.color} selected={idea.brandId === b.id} onClick={() => set({ brandId: b.id, pillar: undefined })}>{b.name}</Chip>)}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField label="Platform" placeholder="Any" value={idea.platform ?? ""} onChange={(e) => set({ platform: (e.target.value || undefined) as PlatformId | undefined })} options={Object.entries(PLATFORMS).map(([value, p]) => ({ value, label: p.name }))} />
          <SelectField label="Format" placeholder="Not sure" value={idea.format ?? ""} onChange={(e) => set({ format: e.target.value || undefined })} options={Object.keys(FORMATS)} />
          <SelectField label="Pillar" placeholder="None" value={idea.pillar ?? ""} onChange={(e) => set({ pillar: e.target.value || undefined })} options={pillars} disabled={!pillars.length} />
        </div>
      </Card>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {isNew ? (
          <Button block onClick={finish}><Check />Save idea</Button>
        ) : (
          <>
            <Button className="flex-1" onClick={() => { saveIdea(idea); const p = pieceFromIdea(idea); toast("Piece made from your idea."); navigate(`/content/${p.id}`) }}>
              <Sparkles />{pieces.length ? "Make another piece" : "Make it"}
            </Button>
            {pieces.map((p) => <Button key={p.id} variant="outline" onClick={() => navigate(`/content/${p.id}`)}>Open {p.title || "piece"}</Button>)}
            <Button variant="destructive" onClick={() => { const undo = deleteIdea(idea.id); navigate("/ideas"); toast("Idea deleted.", { action: { label: "Undo", onClick: undo } }) }}><Trash2 />Delete</Button>
          </>
        )}
      </div>
    </div>
  )
}

