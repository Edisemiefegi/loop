import { useState } from "react"
import { ListFilter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { IconButton } from "@/components/ui/icon-button"
import { Panel } from "@/components/ui/panel"
import { clearFilters, countActive, setFilters, useFilters, type FilterKey } from "@/data/filters"
import { useData } from "@/data/store"
import { pillarNames } from "@/data/selectors"
import { PLATFORMS } from "@/lib/platforms"
import { STAGES } from "@/lib/types"

/** Round filter button with a count, opening the filter panel for the given keys. */
export function FilterButton({ keys }: { keys: FilterKey[] }) {
  const [open, setOpen] = useState(false)
  const f = useFilters()
  const brands = useData((d) => d.brands)
  const collections = useData((d) => d.collections)
  const pieces = useData((d) => d.pieces)
  const n = countActive(f, keys)
  const formats = [...new Set(pieces.map((p) => p.format))]
  const pillars = useData((d) => pillarNames(d, f.brand || undefined))

  const group = (key: FilterKey, title: string, options: { value: string; label: string; dot?: string }[]) =>
    keys.includes(key) && options.length ? (
      <div key={key}>
        <p className="mt-5 mb-2.5 text-sm font-medium first:mt-0">{title}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
          {[{ value: "", label: "All" }, ...options].map((o) => (
            <Chip key={o.value} dot={"dot" in o ? o.dot : undefined} selected={f[key] === o.value} onClick={() => setFilters({ [key]: o.value, ...(key === "brand" ? { pillar: "" } : {}) })}>
              {o.label}
            </Chip>
          ))}
        </div>
      </div>
    ) : null

  return (
    <>
      <IconButton label="Filter" icon={<ListFilter />} badge={n || undefined} onClick={() => setOpen(true)} />
      <Panel
        open={open}
        onOpenChange={setOpen}
        title="Filter"
        footer={<><Button variant="outline" onClick={clearFilters}>Clear all</Button><Button onClick={() => setOpen(false)}>Show results</Button></>}
      >
        {group("brand", "Brand", brands.map((b) => ({ value: b.id, label: b.name, dot: b.color })))}
        {group("platform", "Platform", Object.entries(PLATFORMS).map(([value, p]) => ({ value, label: p.name })))}
        {group("format", "Format", formats.map((x) => ({ value: x, label: x })))}
        {group("pillar", "Pillar", pillars.map((x) => ({ value: x, label: x })))}
        {group("campaign", "Campaign", collections.filter((c) => c.kind === "campaign").map((c) => ({ value: c.id, label: c.name, dot: c.color })))}
        {group("series", "Series", collections.filter((c) => c.kind === "series").map((c) => ({ value: c.id, label: c.name, dot: c.color })))}
        {group("stage", "Stage", STAGES.map((x) => ({ value: x, label: x })))}
      </Panel>
    </>
  )
}
