import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Lightbulb, Plus } from "lucide-react"
import { IdeaCard, IdeaCardSkeleton } from "@/components/cards/idea-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { SearchInput } from "@/components/forms/search-input"
import { MasonryGrid } from "@/components/layout/grids"
import { ChipGroup } from "@/components/ui/chip"
import { PageHeader } from "@/components/ui/page-header"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { clearFilters, matchIdea, setFilters, useFilters } from "@/data/filters"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { FilterButton } from "@/features/filters/filter-panel"
import { IDEA_KINDS, type IdeaKind } from "@/lib/types"

export function IdeasPage() {
  const { loading } = useInitialLoad()
  const navigate = useNavigate()
  const f = useFilters()
  const [kind, setKind] = useState<IdeaKind | "all">("all")
  const all = useData((d) => d.ideas)
  const brands = useData((d) => d.brands)
  const shown = all.filter((i) => matchIdea(i, f) && (kind === "all" || i.kind === kind)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))

  return (
    <>
      <PageHeader title="Ideas" actions={<><FilterButton keys={["brand", "platform"]} /><IconButton label="New idea" variant="dark" icon={<Plus />} onClick={() => navigate("/ideas/new")} /></>} />
      <SearchInput value={f.q} onChange={(q) => setFilters({ q })} placeholder="Search ideas" className="mb-3.5" />
      <ChipGroup
        label="Kind of idea"
        value={kind}
        onChange={setKind}
        options={[{ value: "all", label: "All", count: all.length }, ...IDEA_KINDS.map((k) => ({ value: k, label: k, count: all.filter((i) => i.kind === k).length }))]}
      />
      <div className="mt-4">
        {loading ? (
          <MasonryGrid>{[1.5, 0, 0.75, 1, 0, 0.6, 1.2, 0].map((r, i) => <IdeaCardSkeleton key={i} imageRatio={r} />)}</MasonryGrid>
        ) : shown.length ? (
          <MasonryGrid>{shown.map((i) => <IdeaCard key={i.id} idea={i} brand={brands.find((b) => b.id === i.brandId)} href={`/ideas/${i.id}`} />)}</MasonryGrid>
        ) : all.length ? (
          <EmptyState title="No ideas match" description="Try another kind, or clear the search and filters." action={<Button size="sm" variant="outline" onClick={() => { clearFilters(); setFilters({ q: "" }); setKind("all") }}>Clear all</Button>} />
        ) : (
          <EmptyState icon={<Lightbulb />} title="No ideas yet" description="Add one now, or tap + any time." action={<Button size="sm" onClick={() => navigate("/ideas/new")}><Plus />New idea</Button>} />
        )}
      </div>
    </>
  )
}
