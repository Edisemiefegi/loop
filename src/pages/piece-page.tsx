import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Ban, Copy, Lightbulb, MoreHorizontal, RotateCcw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { IconButton } from "@/components/ui/icon-button"
import { Panel } from "@/components/ui/panel"
import { SectionHeader } from "@/components/ui/section-header"
import { SelectField } from "@/components/forms/inputs"
import { EmptyState } from "@/components/feedback/empty-state"
import { SaveStatus } from "@/components/feedback/save-status"
import { deletePiece, duplicatePiece, updatePiece } from "@/data/actions"
import { newId, useData } from "@/data/store"
import { episodeOf, pillarNames } from "@/data/selectors"
import { CollectionPicker } from "@/features/collections/collection-picker"
import { useGoBack } from "@/hooks/use-go-back"
import { useAutosave } from "@/hooks/use-autosave"
import { FORMATS, GOALS, PART_KINDS, makePart } from "@/lib/content-schema"
import { STAGES, type Part, type Piece } from "@/lib/types"
import { PartEditor } from "@/features/pieces/part-editor"
import { PlatformExtras, PostingTo, SharedPost } from "@/features/pieces/publishing"
import { Assets } from "@/features/pieces/assets"
import { ResultsCard } from "@/features/insights/results-card"

export function PiecePage() {
  const { id } = useParams()
  const stored = useData((d) => d.pieces.find((p) => p.id === id))
  if (!stored) return <EmptyState title="Piece not found" description="It may have been deleted." action={<BackToContent />} />
  return <PieceEditor key={stored.id} initial={stored} />
}

function BackToContent() {
  const goBack = useGoBack("/content")
  return <Button size="sm" variant="outline" onClick={goBack}>Go back</Button>
}

function PieceEditor({ initial }: { initial: Piece }) {
  const navigate = useNavigate()
  const goBack = useGoBack("/content")
  const [piece, setPiece] = useState<Piece>(() => ({ ...initial, parts: initial.parts ?? (FORMATS[initial.format] ?? []).map((k) => makePart(k, newId("q"))) }))
  const posts = useData((d) => d.posts.filter((o) => o.pieceId === initial.id))
  const brands = useData((d) => d.brands)
  const episode = useData((d) => (piece.seriesId ? episodeOf({ ...d, pieces: d.pieces.map((p) => (p.id === piece.id ? { ...p, seriesId: piece.seriesId, publishDate: piece.publishDate } : p)) }, piece.id) : undefined))
  const source = useData((d) => d.ideas.find((i) => i.id === initial.ideaId))
  const pillarList = useData((d) => pillarNames(d, piece.brandId))
  const [menu, setMenu] = useState(false)
  // skipping is set from the calendar or this menu, so read it from the store
  const stored = useData((d) => d.pieces.find((p) => p.id === initial.id)) ?? initial
  const [adding, setAdding] = useState<"part" | null>(null)
  // platforms, progress and the stage date are owned by the store, so never write them back from here
  const save = useAutosave(piece, ({ platforms: _p, progress: _g, stageAt: _s, ...rest }) => updatePiece(rest.id, rest))
  const set = (patch: Partial<Piece>) => setPiece((p) => ({ ...p, ...patch }))
  const parts = piece.parts ?? []
  const setParts = (next: Part[]) => set({ parts: next })


  /**
   * Switching format swaps the writing parts to the new format's set, in its order.
   * Parts both formats share keep what you wrote; parts the new format doesn't use go.
   * If any of those had writing in them, Undo brings it all back.
   */
  const changeFormat = (format: string) => {
    const before = { format: piece.format, parts }
    const wanted = FORMATS[format] ?? []
    const next = wanted.map((k) => parts.find((p) => p.kind === k) ?? makePart(k, newId("q")))
    const dropped = parts.filter((p) => !wanted.includes(p.kind))
    const lostWriting = dropped.filter((p) => p.text.trim() || p.items.some((i) => i.t.trim() || i.b?.trim() || i.media))
    set({ format, parts: next })
    if (lostWriting.length) {
      toast(`Removed ${lostWriting.map((p) => p.name.toLowerCase()).join(", ")}, which ${format} doesn't use.`, { action: { label: "Undo", onClick: () => set(before) }, duration: 8000 })
    } else if (dropped.length || next.length !== parts.length) {
      toast(`Writing parts set for ${format}.`)
    }
  }

  return (
    <div className="mx-auto max-w-[1120px]">
      <div className="mb-5 flex items-center gap-2.5">
        <IconButton label="Back" icon={<ArrowLeft />} onClick={goBack} />
        <span className="flex-1" />
        <SaveStatus state={save} />
        <IconButton label="More actions" icon={<MoreHorizontal />} onClick={() => setMenu(true)} />
      </div>

      <textarea
        aria-label="Title"
        value={piece.title}
        onChange={(e) => set({ title: e.target.value })}
        rows={1}
        placeholder="Name this piece"
        autoFocus={!initial.title}
        className="mb-4 w-full resize-none bg-transparent text-[26px] leading-tight font-semibold tracking-tight outline-none [field-sizing:content] placeholder:text-muted-foreground"
      />
      <ChipGroup label="Stage" value={piece.stage} onChange={(stage) => set({ stage })} options={STAGES.map((s) => ({ value: s, label: s }))} />

      <div className="mt-2 grid gap-x-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <SectionHeader title="Details" className="mt-7" extra={source ? <Link to={`/ideas/${source.id}`} className="inline-flex min-w-0 items-center gap-1.5 truncate text-[13px] text-muted-foreground"><Lightbulb className="size-4 shrink-0" />From <b className="truncate font-medium text-foreground">{source.title || "idea"}</b></Link> : null} />
          <Card className="grid grid-cols-2 gap-3 p-4">
            <SelectField label="Brand" placeholder="No brand" value={piece.brandId ?? ""} onChange={(e) => set({ brandId: e.target.value || undefined, pillar: undefined })} options={brands.map((b) => ({ value: b.id, label: b.name }))} />
            <SelectField label="Format" value={piece.format} onChange={(e) => changeFormat(e.target.value)} options={Object.keys(FORMATS)} />
            <SelectField label="Pillar" placeholder="None" value={piece.pillar ?? ""} onChange={(e) => set({ pillar: e.target.value || undefined })} options={pillarList.length ? pillarList : piece.pillar ? [piece.pillar] : []} />
            <SelectField label="Goal" placeholder="None" value={piece.goal ?? ""} onChange={(e) => set({ goal: e.target.value || undefined })} options={GOALS} />
            <CollectionPicker kind="campaign" className="col-span-2" value={piece.campaignId} brandId={piece.brandId} onChange={(campaignId) => set({ campaignId })} />
            <CollectionPicker kind="series" className="col-span-2" value={piece.seriesId} brandId={piece.brandId} badge={episode ? `Ep ${episode}` : undefined} onChange={(seriesId) => set({ seriesId })} />
          </Card>

          <SectionHeader title="Content" className="mt-7" />
          <div className="grid gap-3">
            <Card className="p-3.5"><PostingTo pieceId={piece.id} posts={posts} /></Card>
            <SharedPost piece={piece} set={set} posts={posts} />
            <PlatformExtras posts={posts} />
            <Assets assets={piece.assets ?? []} onChange={(assets) => set({ assets })} />
          </div>
          <SectionHeader title="Writing" actionLabel="Add part" actionIcon="add" onAction={() => setAdding("part")} className="mt-6" />
          <div className="grid gap-3">
            {parts.length ? parts.map((p, i) => (
              <PartEditor
                key={p.id}
                part={p}
                onChange={(next) => setParts(parts.map((x, j) => (j === i ? next : x)))}
                onRemove={() => { const before = parts; setParts(parts.filter((_, j) => j !== i)); toast(`${p.name} removed.`, { action: { label: "Undo", onClick: () => setParts(before) } }) }}
              />
            )) : <EmptyState title="No parts yet" description="Add a hook, script, shot list or anything else." />}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mt-7 grid gap-3 empty:hidden"><ResultsCard piece={piece} posts={posts} /></div>

          <SectionHeader title="What did you learn?" className="mt-7" />
          <Card className="p-4">
            <textarea aria-label="What did you learn" value={piece.lesson ?? ""} onChange={(e) => set({ lesson: e.target.value })} rows={2} placeholder="After it's out: what worked, what to try next time" className="w-full resize-none bg-transparent outline-none [field-sizing:content] placeholder:text-muted-foreground" />
          </Card>
        </div>
      </div>

      <Panel open={adding === "part"} onOpenChange={(o) => !o && setAdding(null)} title="Add a part">
        <div className="flex flex-wrap gap-2">
          {Object.entries(PART_KINDS).map(([k, { name }]) => (
            <Chip key={k} onClick={() => { setParts([...parts, makePart(k, newId("q"))]); setAdding(null) }}>{name}</Chip>
          ))}
        </div>
      </Panel>
      <Panel open={menu} onOpenChange={setMenu} title={piece.title || "Piece"}>
        <div className="grid gap-2.5">
          <Button variant="outline" block onClick={() => { const { platforms: _p, progress: _g, stageAt: _s, ...rest } = piece; updatePiece(piece.id, rest); const c = duplicatePiece(piece.id); setMenu(false); if (c) { toast("Duplicated."); navigate(`/content/${c.id}`) } }}><Copy />Duplicate</Button>
          {piece.stage !== "Posted" ? (
            <Button variant="outline" block onClick={() => { const skipped = !stored.skipped; updatePiece(piece.id, { skipped }); setMenu(false); toast(skipped ? "Skipped. It won't count as missed." : "Back on the plan.") }}>
              {stored.skipped ? <RotateCcw /> : <Ban />}{stored.skipped ? "Put back on the plan" : "Skip this piece"}
            </Button>
          ) : null}
          <Button variant="destructive" block onClick={() => { const undo = deletePiece(piece.id); setMenu(false); navigate("/content"); toast("Piece deleted.", { action: { label: "Undo", onClick: undo } }) }}><Trash2 />Delete piece</Button>
        </div>
      </Panel>
    </div>
  )
}
