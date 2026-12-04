import { useState } from "react"
import { useRemembered } from "@/hooks/use-remembered"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Selectable, SelectionBar, useSelection } from "@/components/layout/selection"
import { createCollection, createPiece, deletePieces } from "@/data/actions"
import { episodeOf } from "@/data/selectors"
import { PlaylistCard } from "@/features/collections/playlist-card"
import { cn } from "@/lib/utils"
import { dateRange } from "@/lib/dates"
import { FileOutput, Import, Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { openImport } from "@/features/import/import-panel"
import { ExportPanel } from "@/features/export/export-panel"
import { IconButton } from "@/components/ui/icon-button"
import { PieceCard, PieceCardSkeleton } from "@/components/cards/piece-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { SearchInput } from "@/components/forms/search-input"
import { CardGrid } from "@/components/layout/grids"
import { ChipGroup } from "@/components/ui/chip"
import { PageHeader } from "@/components/ui/page-header"
import { matchPiece, setFilters, useFilters } from "@/data/filters"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { FilterButton } from "@/features/filters/filter-panel"
import { STAGES, type Piece, type Stage } from "@/lib/types"

type Tab = "all" | "campaigns" | "series"
const TABS: [Tab, string][] = [["all", "All"], ["campaigns", "Campaigns"], ["series", "Series"]]

export function ContentPage() {
  const { loading } = useInitialLoad()
  const f = useFilters()
  const [stage, setStage] = useRemembered<Stage | "all">("loopee-content-stage", "all", ["all", ...STAGES])
  const pieces = useData((d) => d.pieces)
  const brands = useData((d) => d.brands)
  const data = useData((d) => d)
  const matching = pieces.filter((p) => matchPiece(p, f))
  const sel = useSelection()
  const navigate = useNavigate()
  const [exporting, setExporting] = useState(false)
  const [tab, setTabState] = useState<Tab>(() => { try { return (localStorage.getItem("loopee-content-tab") as Tab) || "all" } catch { return "all" } })
  const setTab = (t: Tab) => { setTabState(t); sel.stop(); try { localStorage.setItem("loopee-content-tab", t) } catch { /* ignore */ } }
  const byDate = (a: Piece, b: Piece) => (a.publishDate ?? "9999").localeCompare(b.publishDate ?? "9999")
  const shown = matching.filter((p) => stage === "all" || p.stage === stage).sort(byDate)

  // Campaigns / Series tabs: one playlist per collection, holding only its own pieces
  const kind = tab === "campaigns" ? "campaign" : "series"
  const playlists = data.collections
    .filter((c) => c.kind === kind)
    .map((c) => {
      const mine = matching.filter((p) => (kind === "campaign" ? p.campaignId : p.seriesId) === c.id).sort(byDate)
      return { c, pieces: mine, cover: mine.find((p) => p.cover)?.cover, meta: kind === "campaign" ? dateRange(c.start, c.end) : c.cadence }
    })
    // with a brand filter, only that brand's campaigns/series (tagged with it, or holding its pieces)
    .filter(({ c, pieces: mine }) => !f.brand || c.brandId === f.brand || mine.length)
    .filter(({ c, pieces: mine }) => !f.q || mine.length || c.name.toLowerCase().includes(f.q.toLowerCase()))
    .sort((a, b) => (b.c.start ?? "").localeCompare(a.c.start ?? "") || a.c.name.localeCompare(b.c.name))

  const card = (p: Piece) => {
    const ep = p.seriesId ? episodeOf(data, p.id) : undefined
    return (
      <Selectable key={p.id} selecting={sel.on} selected={sel.ids.has(p.id)} onToggle={() => sel.toggle(p.id)} label={p.title || "piece"}>
        <PieceCard piece={p} brand={brands.find((b) => b.id === p.brandId)} href={`/content/${p.id}`} badge={ep ? `Ep ${ep}` : undefined} />
      </Selectable>
    )
  }
  const newCollection = () => { const c = createCollection(kind, kind === "campaign" ? "New campaign" : "New series"); navigate(`/collections/${c.id}?edit=1`) }

  return (
    <>
      <PageHeader title="Content" actions={<>{tab === "all" && shown.length ? <Button size="sm" variant="outline" className="h-11" onClick={sel.on ? sel.stop : sel.start}>{sel.on ? "Done" : "Select"}</Button> : null}<FilterButton keys={["brand", "platform", "format", "pillar", "campaign", "series"]} /><IconButton label="Export content calendar" icon={<FileOutput />} onClick={() => setExporting(true)} /></>} />
      <SearchInput value={f.q} onChange={(q) => setFilters({ q })} placeholder="Search content" className="mb-3.5" />
      <div role="tablist" aria-label="Content views" className="no-scrollbar -mx-4 mb-4 flex gap-6 overflow-x-auto border-b border-border px-4 md:mx-0 md:px-0">
        {TABS.map(([t, label]) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("relative shrink-0 pt-1 pb-3 text-[15px] font-medium transition", tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {label}
            {tab === t ? <span className="absolute inset-x-0 -bottom-px h-[2.5px] rounded-full bg-foreground" /> : null}
          </button>
        ))}
      </div>
      {tab === "all" ? (
        <ChipGroup
          label="Stage"
          size="sm"
          value={stage}
          onChange={setStage}
          options={[{ value: "all", label: "All", count: matching.length }, ...STAGES.map((s) => ({ value: s, label: s, count: matching.filter((p) => p.stage === s).length }))]}
        />
      ) : null}
      <div className="mt-4">
        {loading ? (
          <CardGrid>{Array.from({ length: 6 }, (_, i) => <PieceCardSkeleton key={i} />)}</CardGrid>
        ) : tab !== "all" ? (
          playlists.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {playlists.map(({ c, pieces: mine, cover, meta }) => <PlaylistCard key={c.id} collection={c} pieces={mine} cover={cover} meta={meta} />)}
              <button type="button" onClick={newCollection} className="grid min-h-40 place-content-center justify-items-center gap-2 rounded-[25px] border-[1.5px] border-dashed border-border text-sm font-medium hover:bg-card">
                <Plus className="size-6" />New {kind}
              </button>
            </div>
          ) : (
            <EmptyState
              art="content"
              title={kind === "campaign" ? "No campaigns yet" : "No series yet"}
              description={kind === "campaign" ? "Group pieces for a launch, a sale or an event, and watch the campaign fill up." : "Group a repeating format, like Tip Tuesdays. Pieces are numbered as episodes."}
              action={<Button onClick={newCollection}><Plus />New {kind}</Button>}
              hint={`Or pick a ${kind} from the ${kind === "campaign" ? "Campaign" : "Series"} field on any piece.`}
            />
          )
        ) : shown.length ? (
          <CardGrid>{shown.map(card)}</CardGrid>
        ) : (
          pieces.length ? (
            <EmptyState art="search" compact title={stage === "all" ? "Nothing matches" : `Nothing in ${stage}`} description={stage === "all" ? "Try clearing the search or filters." : "Pieces move here when you set their stage."} />
          ) : (
            <EmptyState
              art="content"
              title="Make your first piece"
              description="A piece holds the hook, script, caption and where it's going. Start fresh, or bring in a calendar you already have."
              action={<><Button onClick={() => navigate(`/content/${createPiece().id}`)}><Plus />New piece</Button><Button variant="outline" onClick={openImport}><Import />Import a calendar</Button></>}
            />
          )
        )}
      </div>
      {exporting ? <ExportPanel open onOpenChange={setExporting} shown={shown} selected={shown.filter((p) => sel.ids.has(p.id))} /> : null}
      {sel.on ? (
        <SelectionBar
          onExport={() => setExporting(true)}
          count={sel.ids.size}
          total={shown.length}
          noun={["piece", "pieces"]}
          onAll={() => sel.setAll(sel.ids.size === shown.length ? [] : shown.map((p) => p.id))}
          onCancel={sel.stop}
          onDelete={() => { const n = sel.ids.size; const undo = deletePieces([...sel.ids]); sel.stop(); toast(`${n} ${n === 1 ? "piece" : "pieces"} deleted.`, { action: { label: "Undo", onClick: undo } }) }}
        />
      ) : null}
    </>
  )
}
