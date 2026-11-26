import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { BrandCard, BrandCardSkeleton } from "@/components/cards/brand-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { addBrand } from "@/data/actions"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { todayISO } from "@/lib/dates"

export function BrandsPage() {
  const { loading } = useInitialLoad()
  const { brands, posts, ideas } = useData((d) => d)
  const [adding, setAdding] = useState(false)
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const today = todayISO()
  const create = () => {
    if (!name.trim()) return
    const b = addBrand(name.trim())
    toast(`${name.trim()} added. Fill in the profile when you're ready.`)
    setName("")
    setAdding(false)
    navigate(`/brands/${b.id}/profile`)
  }
  return (
    <>
      <PageHeader title="Brands" />
      {!loading && !brands.length ? (
        <EmptyState
          art="brands"
          className="mb-4"
          title="Add your first brand"
          description="Your own channel or a client. Each brand keeps its voice, audience, pillars, colours and its own calendar."
          action={<Button onClick={() => setAdding(true)}><Plus />Add a brand</Button>}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }, (_, i) => <BrandCardSkeleton key={i} />)
          : brands.map((b) => {
              const up = posts.filter((o) => o.brandId === b.id && o.date >= today && o.status !== "posted").length
              const n = ideas.filter((i) => i.brandId === b.id).length
              return <BrandCard key={b.id} brand={b} href={`/brands/${b.id}`} stats={`${up} upcoming · ${n} ${n === 1 ? "idea" : "ideas"}`} />
            })}
        {!loading && brands.length ? (
          <button type="button" onClick={() => setAdding(true)} className="grid min-h-48 place-content-center justify-items-center gap-2 rounded-3xl border-[1.5px] border-dashed border-border font-medium hover:bg-card">
            <Plus className="size-6" />Add brand
          </button>
        ) : null}
      </div>
      <Panel open={adding} onOpenChange={setAdding} title="Add brand" description="A client or your own channel. You can fill in the profile after." footer={<Button onClick={create} disabled={!name.trim()}>Add brand</Button>}>
        <form onSubmit={(e) => { e.preventDefault(); create() }}>
          <TextField label="Name" placeholder="Juno Bakery" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </form>
      </Panel>
    </>
  )
}
