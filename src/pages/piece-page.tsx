import { useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, Copy, Lightbulb, MoreHorizontal, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { IconButton } from "@/components/ui/icon-button"
import { Panel } from "@/components/ui/panel"
import { SectionHeader } from "@/components/ui/section-header"
import { SelectField, TextField } from "@/components/forms/inputs"
import { EmptyState } from "@/components/feedback/empty-state"
import { SaveStatus } from "@/components/feedback/save-status"
import { addPlatform, deletePiece, duplicatePiece, removePlatform, updatePiece } from "@/data/actions"
import { newId, useData } from "@/data/store"
import { pillarNames } from "@/data/selectors"
import { useAutosave } from "@/hooks/use-autosave"
import { FORMATS, GOALS, PART_KINDS, makePart } from "@/lib/content-schema"
import { PLATFORMS } from "@/lib/platforms"
import { STAGES, type Part, type Piece, type PlatformId } from "@/lib/types"
import { PartEditor } from "@/features/pieces/part-editor"
import { PlatformEditor } from "@/features/pieces/platform-editor"

export function PiecePage() {
  const { id } = useParams()
  const stored = useData((d) => d.pieces.find((p) => p.id === id))
  if (!stored) return <EmptyState title="Piece not found" description="It may have been deleted." action={<Button size="sm" variant="outline" onClick={() => history.back()}>Go back</Button>} />
  return <PieceEditor key={stored.id} initial={stored} />
}

function PieceEditor({ initial }: { initial: Piece }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [piece, setPiece] = useState<Piece>(() => ({ ...initial, parts: initial.parts ?? (FORMATS[initial.format] ?? []).map((k) => makePart(k, newId("q"))) }))
  const posts = useData((d) => d.posts.filter((o) => o.pieceId === initial.id))
  const brands = useData((d) => d.brands)
  const source = useData((d) => d.ideas.find((i) => i.id === initial.ideaId))
  const pillarList = useData((d) => pillarNames(d, piece.brandId))
  const [menu, setMenu] = useState(false)
  const [adding, setAdding] = useState<"part" | "platform" | null>(null)
  // platforms and progress are owned by the store, so never write them back from here
  const save = useAutosave(piece, ({ platforms: _p, progress: _g, ...rest }) => updatePiece(rest.id, rest))
  const set = (patch: Partial<Piece>) => setPiece((p) => ({ ...p, ...patch }))
  const parts = piece.parts ?? []
  const setParts = (next: Part[]) => set({ parts: next })

  const platformParam = params.get("platform")
  const active = posts.find((o) => o.platform === platformParam) ?? posts[0]
  const pick = (p: string) => setParams({ platform: p }, { replace: true })

  const changeFormat = (format: string) => {
    const have = new Set(parts.map((p) => p.kind))
    const extra = (FORMATS[format] ?? []).filter((k) => !have.has(k))
    set({ format, parts: [...parts, ...extra.map((k) => makePart(k, newId("q")))] })
    if (extra.length) toast(`Added ${extra.map((k) => PART_KINDS[k]!.name.toLowerCase()).join(", ")} for ${format}.`)
  }

  return (
    <div className="mx-auto max-w-[1120px]">
      <div className="mb-5 flex items-center gap-2.5">
        <IconButton label="Back" icon={<ArrowLeft />} onClick={() => navigate(-1)} />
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
            <TextField label="Start" type="date" value={piece.start ?? ""} onChange={(e) => set({ start: e.target.value || undefined })} />
            <TextField label="Due" type="date" value={piece.due ?? ""} onChange={(e) => set({ due: e.target.value || undefined })} />
            <TextField label="Series" value={piece.series ?? ""} onChange={(e) => set({ series: e.target.value })} />
            <TextField label="Campaign" value={piece.campaign ?? ""} onChange={(e) => set({ campaign: e.target.value })} />
          </Card>

          <SectionHeader title="Content" actionLabel="Add part" actionIcon="add" onAction={() => setAdding("part")} className="mt-7" />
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
          <SectionHeader title="Platforms" actionLabel="Add" actionIcon="add" onAction={() => setAdding("platform")} className="mt-7" />
          {active ? (
            <>
              <div role="tablist" aria-label="Platforms" className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
                {posts.map((o) => (
                  <Chip key={o.id} role="tab" aria-selected={o.id === active.id} selected={o.id === active.id} onClick={() => pick(o.platform)}>
                    {PLATFORMS[o.platform].name}{o.status === "posted" ? " ✓" : ""}
                  </Chip>
                ))}
              </div>
              <PlatformEditor
                key={active.id}
                post={active}
                onRemove={() => { const undo = removePlatform(active.id); toast(`${PLATFORMS[active.platform].name} removed.`, { action: { label: "Undo", onClick: undo } }) }}
              />
            </>
          ) : (
            <EmptyState title="No platforms yet" description="Add where this goes. Each platform gets its own fields, like tags for YouTube or a cover for TikTok." action={<Button size="sm" onClick={() => setAdding("platform")}><Plus />Add platform</Button>} />
          )}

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
      <Panel open={adding === "platform"} onOpenChange={(o) => !o && setAdding(null)} title="Add a platform" description="Each platform gets its own fields.">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PLATFORMS) as PlatformId[]).map((p) => (
            <Chip key={p} disabled={posts.some((o) => o.platform === p)} onClick={() => { addPlatform(piece.id, p); setAdding(null); pick(p) }}>{PLATFORMS[p].name}</Chip>
          ))}
        </div>
      </Panel>
      <Panel open={menu} onOpenChange={setMenu} title={piece.title || "Piece"}>
        <div className="grid gap-2.5">
          <Button variant="outline" block onClick={() => { const { platforms: _p, progress: _g, ...rest } = piece; updatePiece(piece.id, rest); const c = duplicatePiece(piece.id); setMenu(false); if (c) { toast("Duplicated."); navigate(`/content/${c.id}`) } }}><Copy />Duplicate</Button>
          <Button variant="destructive" block onClick={() => { const undo = deletePiece(piece.id); setMenu(false); navigate("/content"); toast("Piece deleted.", { action: { label: "Undo", onClick: undo } }) }}><Trash2 />Delete piece</Button>
        </div>
      </Panel>
    </div>
  )
}
