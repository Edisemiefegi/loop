import { useState } from "react"
import { Clapperboard } from "lucide-react"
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
  const shown = matching.filter((p) => stage === "all" || p.stage === stage).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"))

  return (
    <>
      <PageHeader title="Content" actions={<FilterButton keys={["brand", "platform", "format", "pillar"]} />} />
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
          <CardGrid>{shown.map((p) => <PieceCard key={p.id} piece={p} brand={brands.find((b) => b.id === p.brandId)} href={`/content/${p.id}`} />)}</CardGrid>
        ) : (
          <EmptyState icon={<Clapperboard />} title={pieces.length ? "Nothing here" : "No content yet"} description={pieces.length ? "Nothing matches this stage and these filters." : "Turn an idea into a piece, or tap + and choose Content."} />
        )}
      </div>
    </>
  )
}
