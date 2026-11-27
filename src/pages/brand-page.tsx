import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Plus, Settings } from "lucide-react"
import { BrandAvatar } from "@/components/cards/brand-tile"
import { PieceCard, PieceCardSkeleton } from "@/components/cards/piece-card"
import { PostCard, PostCardSkeleton } from "@/components/cards/post-card"
import { EmptyState } from "@/components/feedback/empty-state"
import { CardGrid } from "@/components/layout/grids"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { IconButton } from "@/components/ui/icon-button"
import { Media } from "@/components/ui/media"
import { PillTabs } from "@/components/ui/pill-tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { createPiece } from "@/data/actions"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { BrandProfile } from "@/features/brands/brand-profile"
import { BrandSettings } from "@/features/brands/brand-settings"
import { todayISO } from "@/lib/dates"
import { PLATFORMS } from "@/lib/platforms"
import type { PlatformId } from "@/lib/types"
import { format, parseISO } from "date-fns"
import { useKeepSelectedVisible } from "@/hooks/use-keep-selected-visible"

type Tab = "upcoming" | "drafts" | "feed" | "profile"
const TABS: Tab[] = ["upcoming", "drafts", "feed", "profile"]

export function BrandPage() {
  const { id, tab: tabParam } = useParams()
  const navigate = useNavigate()
  const { loading } = useInitialLoad()
  const data = useData((d) => d)
  const brand = data.brands.find((b) => b.id === id)
  const [settings, setSettings] = useState(false)
  const [feedPlatform, setFeedPlatform] = useState<PlatformId | "">("")
  const feedRow = useKeepSelectedVisible<HTMLDivElement>(feedPlatform)
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "upcoming"

  if (!brand) return loading ? <Skeleton className="h-52 rounded-[28px]" /> : <EmptyState title="Brand not found" description="It may have been deleted." action={<Button size="sm" variant="outline" onClick={() => navigate("/brands")}>All brands</Button>} />

  const today = todayISO()
  const pieces = data.pieces.filter((p) => p.brandId === brand.id)
  const posts = data.posts.filter((o) => o.brandId === brand.id && o.date && o.status !== "skipped")
  const upcoming = posts.filter((o) => o.date >= today && o.status !== "posted").sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))
  const drafts = pieces.filter((p) => p.stage !== "Posted")
  const feedPlatforms = [...new Set(posts.map((o) => o.platform))]
  const feed = posts.filter((o) => !feedPlatform || o.platform === feedPlatform).sort((a, b) => (b.date + (b.time ?? "")).localeCompare(a.date + (a.time ?? "")))
  const coverImg = brand.mood?.[0] ?? brand.cover
  const go = (t: Tab) => navigate(`/brands/${brand.id}/${t}`, { replace: true })
  const handle = brand.channels?.find((c) => c.handle)?.handle ?? brand.handle
  const brandCollections = data.collections.filter((c) => c.brandId === brand.id)

  return (
    <div>
      <div
        className="relative -mx-4 -mt-[max(14px,env(safe-area-inset-top))] flex h-48 items-start justify-between overflow-hidden px-4 pt-[max(14px,env(safe-area-inset-top))] md:mx-0 md:mt-0 md:h-56 md:rounded-[28px] md:pt-4"
        style={{ background: `linear-gradient(150deg, ${brand.palette?.[0] ?? brand.color}, ${brand.palette?.[1] ?? `color-mix(in oklab, ${brand.color} 60%, black)`})` }}
      >
        {coverImg ? <Media media={coverImg} className="absolute inset-0" /> : null}
        <IconButton label="Back" icon={<ArrowLeft />} variant="glass" className="z-10" onClick={() => navigate("/brands")} />
        <IconButton label="Brand settings" icon={<Settings />} variant="glass" className="z-10" onClick={() => setSettings(true)} />
      </div>

      <div className="relative -mt-13 grid justify-items-center gap-1 text-center">
        <BrandAvatar brand={brand} />
        <h1 className="mt-1 text-[22px] font-semibold tracking-tight">{brand.name}</h1>
        {handle ? <p className="text-sm text-muted-foreground">{handle}</p> : null}
        {brand.line ? <p className="max-w-md text-sm">{brand.line}</p> : null}
      </div>

      <PillTabs
        label="Brand sections"
        value={tab}
        onChange={go}
        className="mt-5 mb-5"
        tabs={[
          { value: "upcoming", label: "Upcoming", count: upcoming.length },
          { value: "drafts", label: "Drafts", count: drafts.length },
          { value: "feed", label: "Feed" },
          { value: "profile", label: "Profile" },
        ]}
      />

      <div role="tabpanel" aria-label={tab}>
        {tab === "upcoming" ? (
          loading ? <CardGrid>{Array.from({ length: 3 }, (_, i) => <PostCardSkeleton key={i} shape="wide" />)}</CardGrid>
          : upcoming.length ? <CardGrid>{upcoming.map((o) => <PostCard key={o.id} post={o} brand={brand} shape="wide" href={`/content/${o.pieceId}?platform=${o.platform}`} />)}</CardGrid>
          : <EmptyState art="posts" compact title={`Nothing scheduled for ${brand.name}`} description="Plan a post with a date and it shows here." action={<Button size="sm" onClick={() => navigate(`/content/${createPiece({ brandId: brand.id }).id}`)}><Plus />Plan a post</Button>} />
        ) : null}

        {tab === "drafts" ? (
          <>
            {brandCollections.length ? (
              <div className="mb-5">
                <p className="mb-2 text-[12.5px] text-muted-foreground">Campaigns and series</p>
                <div className="flex flex-wrap gap-2">
                  {brandCollections.map((c) => (
                    <Link key={c.id} to={`/collections/${c.id}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[13px] hover:bg-muted">
                      <span className="size-2.5 rounded-full" style={{ background: c.color }} />{c.name}
                      <span className="text-muted-foreground">{c.kind === "campaign" ? "Campaign" : "Series"}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
            {loading ? <CardGrid>{Array.from({ length: 3 }, (_, i) => <PieceCardSkeleton key={i} />)}</CardGrid>
              : drafts.length ? <CardGrid>{drafts.map((p) => <PieceCard key={p.id} piece={p} brand={brand} href={`/content/${p.id}`} />)}</CardGrid>
              : <EmptyState art="content" compact title="No drafts" description={pieces.length ? "Everything for this brand is posted." : `Start the first piece for ${brand.name} below.`} />}
            <button type="button" onClick={() => navigate(`/content/${createPiece({ brandId: brand.id }).id}`)} className="mt-3.5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border text-sm font-medium hover:bg-card">
              <Plus className="size-4" />New piece for {brand.name}
            </button>
          </>
        ) : null}

        {tab === "feed" ? (
          <div className="mx-auto max-w-xl">
            {feedPlatforms.length > 1 ? (
              <div ref={feedRow} className="no-scrollbar mb-3.5 flex gap-2 overflow-x-auto sm:justify-center">
                <Chip selected={!feedPlatform} onClick={() => setFeedPlatform("")}>All</Chip>
                {feedPlatforms.map((p) => <Chip key={p} selected={feedPlatform === p} onClick={() => setFeedPlatform(p)}>{PLATFORMS[p].name}</Chip>)}
              </div>
            ) : null}
            {feed.length ? (
              <>
                <div className="grid grid-cols-3 gap-[3px] overflow-hidden rounded-[18px]">
                  {feed.map((o) => {
                    const future = o.status !== "posted"
                    return (
                      <button key={o.id} type="button" onClick={() => navigate(`/content/${o.pieceId}?platform=${o.platform}`)} aria-label={`${o.title}, ${PLATFORMS[o.platform].name}, ${format(parseISO(o.date), "d MMM")}`} className="relative aspect-[4/5] overflow-hidden">
                        <Media media={o.cover} fallbackColor={brand.color} fallbackText={o.title} className="text-xs" />
                        {future ? <span className="absolute inset-2 rounded-lg border-2 border-dashed border-white/80" /> : null}
                        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">{format(parseISO(o.date), "d MMM")}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-center text-[13px] text-muted-foreground">Newest first. Dashed tiles are not posted yet.</p>
              </>
            ) : <EmptyState art="posts" compact title="Your feed starts here" description="Posts with a date show as a grid, like your profile will look." />}
          </div>
        ) : null}

        {tab === "profile" ? (loading ? <div className="mx-auto grid max-w-3xl gap-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-14 rounded-3xl" />)}</div> : <BrandProfile key={brand.id} brand={brand} />) : null}
      </div>

      <BrandSettings brand={brand} open={settings} onOpenChange={setSettings} />
    </div>
  )
}
