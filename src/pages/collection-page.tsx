import { useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { useGoBack } from "@/hooks/use-go-back"
import { differenceInCalendarDays, parseISO } from "date-fns"
import { ArrowLeft, Check, Plus, Settings, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { PieceCard } from "@/components/cards/piece-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { CardGrid } from "@/components/layout/grids"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import { Panel } from "@/components/ui/panel"
import { SelectField, TextAreaField, TextField } from "@/components/forms/inputs"
import { createPiece, deleteCollection, updateCollection } from "@/data/actions"
import { progressOf, seriesPieces } from "@/data/selectors"
import { COLLECTION_COLORS, useData } from "@/data/store"
import { useAutoStats } from "@/data/auto-stats"
import { compact, viewsForPieces } from "@/lib/insights"
import { ProgressLine } from "@/features/collections/progress-line"
import { dateRange, dayLabel, todayISO } from "@/lib/dates"
import type { Collection } from "@/lib/types"
import { cn } from "@/lib/utils"

/** A campaign or series: what it is, how it's going, and its pieces in order. */
export function CollectionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack("/content")
  const [params, setParams] = useSearchParams()
  const data = useData((d) => d)
  const auto = useAutoStats()
  const c = data.collections.find((x) => x.id === id)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const editing = params.get("edit") === "1"
  const setEditing = (v: boolean) => setParams(v ? { edit: "1" } : {}, { replace: true })

  if (!c) return <EmptyState title="Not found" description="This campaign or series may have been deleted." action={<Button size="sm" variant="outline" onClick={() => navigate("/content")}>Back to content</Button>} />

  const isCampaign = c.kind === "campaign"
  const brand = data.brands.find((b) => b.id === c.brandId)
  const pieces = isCampaign
    ? data.pieces.filter((p) => p.campaignId === c.id).sort((a, b) => (a.publishDate ?? "9999").localeCompare(b.publishDate ?? "9999"))
    : seriesPieces(data, c.id)
  const prog = progressOf(pieces)
  const views = viewsForPieces(data, new Set(pieces.map((p) => p.id)), auto)
  const today = todayISO()
  const daysLeft = c.end ? differenceInCalendarDays(parseISO(c.end), parseISO(today)) : undefined
  const next = pieces.find((p) => p.publishDate && p.publishDate >= today && p.stage !== "Posted")
  const set = (patch: Partial<Collection>) => updateCollection(c.id, patch)
  const add = () => navigate(`/content/${createPiece({ brandId: c.brandId, ...(isCampaign ? { campaignId: c.id } : { seriesId: c.id }) }).id}`)

  return (
    <div className="mx-auto max-w-[1120px]">
      <div className="mb-5 flex items-center gap-2.5">
        <IconButton label="Back" icon={<ArrowLeft />} onClick={goBack} />
        <span className="flex-1" />
        <IconButton label={`Edit ${isCampaign ? "campaign" : "series"}`} icon={<Settings />} onClick={() => setEditing(true)} />
      </div>

      <div className="mb-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1 text-[12px] font-medium">
          <span className="size-2.5 rounded-full" style={{ background: c.color }} />{isCampaign ? "Campaign" : "Series"}
        </span>
        <h1 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight">{c.name}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {[brand ? <Link key="b" to={`/brands/${brand.id}`} className="text-foreground hover:underline">{brand.name}</Link> : null, isCampaign ? dateRange(c.start, c.end) : c.cadence, isCampaign && c.goal ? `Goal: ${c.goal}` : null]
            .filter(Boolean)
            .flatMap((x, i) => (i ? [" · ", x] : [x]))}
        </p>
        {c.description ? <p className="mt-2 max-w-2xl text-sm">{c.description}</p> : null}
      </div>

      {isCampaign ? (
        <Card className="mb-6 p-5">
          <div className="flex items-baseline justify-between gap-3">
            <b className="text-[34px] leading-none font-semibold tracking-tight">{Math.round(prog.share * 100)}%</b>
            <span className="text-[13px] text-muted-foreground">
              {daysLeft == null ? "No end date" : daysLeft > 0 ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left` : daysLeft === 0 ? "Ends today" : "Ended"}
            </span>
          </div>
          <ProgressLine pieces={pieces} className="mt-3" />
          <div className={cn("mt-4 grid divide-x divide-border text-center", views ? "grid-cols-4" : "grid-cols-3")}>
            {[[prog.posted, "posted"], [prog.scheduled, "scheduled"], [prog.toMake, "to make"], ...(views ? [[compact(views), "views"]] : [])].map(([n, l]) => (
              <div key={l as string}><b className="text-lg font-semibold">{n}</b><p className="text-[12px] text-muted-foreground">{l}</p></div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="mb-6 grid grid-cols-2 divide-x divide-border p-5 text-center">
          <div><b className="text-2xl font-semibold">{pieces.length}</b><p className="text-[12.5px] text-muted-foreground">{pieces.length === 1 ? "episode" : "episodes"}</p></div>
          <div><b className="text-base font-semibold">{next?.publishDate ? dayLabel(next.publishDate) : "—"}</b><p className="text-[12.5px] text-muted-foreground">next episode</p></div>
        </Card>
      )}

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[17px] font-semibold tracking-tight">{isCampaign ? "Pieces" : "Episodes"}</h2>
        <button type="button" onClick={add} className="inline-flex items-center gap-1.5 text-[13.5px] font-medium"><Plus className="size-4" />Add</button>
      </div>
      {pieces.length ? (
        <CardGrid>{pieces.map((p, i) => <PieceCard key={p.id} piece={p} brand={data.brands.find((b) => b.id === p.brandId)} href={`/content/${p.id}`} badge={isCampaign ? undefined : `Ep ${i + 1}`} />)}</CardGrid>
      ) : (
        <EmptyState art="content" compact title={isCampaign ? "No pieces in this campaign yet" : "No episodes yet"} description="Add one here, or pick this from the Campaign or Series field on any piece." />
      )}

      <Panel
        open={editing}
        onOpenChange={setEditing}
        title={`Edit ${isCampaign ? "campaign" : "series"}`}
        footer={confirmDelete ? (
          <>
            <p className="mr-auto self-center text-[13px] text-muted-foreground">Its pieces stay, just ungrouped.</p>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Keep</Button>
            <Button variant="destructive" onClick={() => { const undo = deleteCollection(c.id); navigate("/content"); toast(`${c.name} deleted.`, { action: { label: "Undo", onClick: undo } }) }}><Trash2 />Delete</Button>
          </>
        ) : (
          <>
            <Button variant="destructive" onClick={() => setConfirmDelete(true)}><Trash2 />Delete</Button>
            <Button onClick={() => setEditing(false)}>Done</Button>
          </>
        )}
      >
        <div className="grid gap-4">
          <TextField label="Name" value={c.name} onChange={(e) => set({ name: e.target.value })} autoFocus={c.name.startsWith("New ")} onFocus={(e) => c.name.startsWith("New ") && e.target.select()} />
          <SelectField label="Brand" placeholder="No brand" value={c.brandId ?? ""} onChange={(e) => set({ brandId: e.target.value || undefined })} options={data.brands.map((b) => ({ value: b.id, label: b.name }))} />
          {isCampaign ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <TextField label="Starts" type="date" value={c.start ?? ""} onChange={(e) => set({ start: e.target.value || undefined })} />
                <TextField label="Ends" type="date" value={c.end ?? ""} onChange={(e) => set({ end: e.target.value || undefined })} />
              </div>
              <TextField label="Goal" placeholder="200 preset sales" value={c.goal ?? ""} onChange={(e) => set({ goal: e.target.value })} />
            </>
          ) : (
            <TextField label="How often" placeholder="Every Tuesday" value={c.cadence ?? ""} onChange={(e) => set({ cadence: e.target.value })} />
          )}
          <TextAreaField label="About" placeholder={isCampaign ? "What this push is for" : "What every episode covers"} value={c.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
          <div className="grid gap-2">
            <span className="text-[12.5px] text-muted-foreground">Colour</span>
            <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
              {COLLECTION_COLORS.map((col) => (
                <button key={col} type="button" role="radio" aria-checked={c.color === col} aria-label={col} onClick={() => set({ color: col })} className={cn("grid size-9 place-items-center rounded-full text-white", c.color === col && "ring-2 ring-foreground ring-offset-2 ring-offset-background")} style={{ background: col }}>
                  {c.color === col ? <Check className="size-4" /> : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  )
}

