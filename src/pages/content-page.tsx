import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Selectable, SelectionBar, useSelection } from "@/components/layout/selection"
import { createPiece, deletePieces } from "@/data/actions"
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
import { STAGES, type Stage } from "@/lib/types"

export function ContentPage() {
  const { loading } = useInitialLoad()
  const f = useFilters()
  const [stage, setStage] = useState<Stage | "all">("all")
  const pieces = useData((d) => d.pieces)
  const brands = useData((d) => d.brands)
  const matching = pieces.filter((p) => matchPiece(p, f))
  const sel = useSelection()
  const navigate = useNavigate()
  const [exporting, setExporting] = useState(false)
  const shown = matching.filter((p) => stage === "all" || p.stage === stage).sort((a, b) => (a.publishDate ?? "9999").localeCompare(b.publishDate ?? "9999"))

  return (
    <>
      <PageHeader title="Content" actions={<>{shown.length ? <Button size="sm" variant="outline" className="h-11" onClick={sel.on ? sel.stop : sel.start}>{sel.on ? "Done" : "Select"}</Button> : null}<FilterButton keys={["brand", "platform", "format", "pillar"]} /><IconButton label="Export content calendar" icon={<FileOutput />} onClick={() => setExporting(true)} /></>} />
      <SearchInput value={f.q} onChange={(q) => setFilters({ q })} placeholder="Search content" className="mb-3.5" />
      <ChipGroup
        label="Stage"
        value={stage}
        onChange={setStage}
        options={[{ value: "all", label: "All", count: matching.length }, ...STAGES.map((s) => ({ value: s, label: s, count: matching.filter((p) => p.stage === s).length }))]}
      />
      <div className="mt-4">
        {loading ? (
          <CardGrid>{Array.from({ length: 6 }, (_, i) => <PieceCardSkeleton key={i} />)}</CardGrid>
        ) : shown.length ? (
          <CardGrid>{shown.map((p) => (
            <Selectable key={p.id} selecting={sel.on} selected={sel.ids.has(p.id)} onToggle={() => sel.toggle(p.id)} label={p.title || "piece"}>
              <PieceCard piece={p} brand={brands.find((b) => b.id === p.brandId)} href={`/content/${p.id}`} />
            </Selectable>
          ))}</CardGrid>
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
