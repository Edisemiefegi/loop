import { useRemembered } from "@/hooks/use-remembered"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Selectable, SelectionBar, useSelection } from "@/components/layout/selection"
import { deleteIdeas } from "@/data/actions"
import { Plus } from "lucide-react"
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
  const [kind, setKind] = useRemembered<IdeaKind | "all">("loopee-ideas-kind", "all", ["all", ...IDEA_KINDS])
  const all = useData((d) => d.ideas)
  const brands = useData((d) => d.brands)
  const sel = useSelection()
  const shown = all.filter((i) => matchIdea(i, f) && (kind === "all" || i.kind === kind)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))

  return (
    <>
      <PageHeader title="Ideas" actions={<>{shown.length ? <Button size="sm" variant="outline" className="h-11" onClick={sel.on ? sel.stop : sel.start}>{sel.on ? "Done" : "Select"}</Button> : null}<FilterButton keys={["brand", "platform"]} /><IconButton label="New idea" variant="dark" icon={<Plus />} onClick={() => navigate("/ideas/new")} /></>} />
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
          <MasonryGrid>{shown.map((i) => (
            <Selectable key={i.id} selecting={sel.on} selected={sel.ids.has(i.id)} onToggle={() => sel.toggle(i.id)} label={i.title || "idea"}>
              <IdeaCard idea={i} brand={brands.find((b) => b.id === i.brandId)} href={`/ideas/${i.id}`} />
            </Selectable>
          ))}</MasonryGrid>
        ) : all.length ? (
          <EmptyState art="search" title="No ideas match" description="Try another kind, or clear the search and filters." action={<Button size="sm" variant="outline" onClick={() => { clearFilters(); setFilters({ q: "" }); setKind("all") }}>Clear all</Button>} />
        ) : (
          <EmptyState art="ideas" title="Catch your first idea" description="Write a thought, paste a TikTok or YouTube link, or add a photo. Links play right inside Loopee." action={<Button onClick={() => navigate("/ideas/new")}><Plus />New idea</Button>} hint="Tip: turn any idea into content later with Make it." />
        )}
      </div>
      {sel.on ? (
        <SelectionBar
          count={sel.ids.size}
          total={shown.length}
          noun={["idea", "ideas"]}
          onAll={() => sel.setAll(sel.ids.size === shown.length ? [] : shown.map((i) => i.id))}
          onCancel={sel.stop}
          onDelete={() => { const n = sel.ids.size; const undo = deleteIdeas([...sel.ids]); sel.stop(); toast(`${n} ${n === 1 ? "idea" : "ideas"} deleted.`, { action: { label: "Undo", onClick: undo } }) }}
        />
      ) : null}
    </>
  )
}
