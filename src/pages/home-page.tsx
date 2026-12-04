import { Plus, UserRound } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { createPiece } from "@/data/actions"
import { Media } from "@/components/ui/media"
import { initials } from "@/lib/utils"
import { InstallPrompt } from "@/pwa/install-prompt"
import { GettingStarted } from "@/features/onboarding/getting-started"
import { format } from "date-fns"
import { BrandTile, BrandTileSkeleton } from "@/components/cards/brand-tile"
import { IdeaCard, IdeaCardSkeleton } from "@/components/cards/idea-card"
import { PostCard, PostCardSkeleton } from "@/components/cards/post-card"
import { ReminderRowSkeleton } from "@/components/cards/reminder-row"
import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { Rail, TileRow } from "@/components/layout/grids"
import { SectionHeader } from "@/components/ui/section-header"
import { StatGroup } from "@/components/ui/stat-group"
import { buttonVariants } from "@/components/ui/button"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { AgendaList } from "@/features/agenda/agenda-list"
import { WeekCard } from "@/features/insights/week-card"
import { openReminder } from "@/features/reminders/reminder-panel"
import { agenda, agendaKey } from "@/lib/agenda"
import { onePerPiece } from "@/lib/publishing"
import { shiftISO, todayISO } from "@/lib/dates"

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
}

export function HomePage() {
  const { loading, error, retry } = useInitialLoad()
  const navigate = useNavigate()
  const data = useData((d) => d)
  const today = todayISO()
  // one card per piece, with every platform it goes to
  const upcoming = onePerPiece(data.posts.filter((p) => p.date >= today && p.status !== "posted" && p.status !== "skipped").sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? ""))))
  const dueToday = data.pieces.filter((p) => p.publishDate === today && p.stage !== "Posted").length
  const items = agenda(data, "0000-00-00", shiftISO(today, 3), today).filter((i) => !data.me.cleared?.includes(agendaKey(i)))
  const ideas = [...data.ideas].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)).slice(0, 6)
  const brand = (id?: string) => data.brands.find((b) => b.id === id)

  if (error) return <ErrorState message="Could not load your workspace." onRetry={retry} />

  return (
    <div className="grid gap-x-10 lg:grid-cols-[1fr_1.15fr]">
      <div className="min-w-0">
        <header data-tour-guide="home-hello" className="mt-2 mb-5 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{greeting()}{data.me.name ? `, ${data.me.name.split(" ")[0]}` : ""}!</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Today, {format(new Date(), "EEEE d MMMM")}</p>
          </div>
          <Link to="/profile" data-tour-guide="profile" aria-label="Your profile and settings" title="Your profile" className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-[15px] font-semibold text-primary-foreground shadow-soft ring-2 ring-card transition active:scale-95">
            {data.me.avatar ? <Media media={data.me.avatar} className="absolute inset-0" /> : data.me.name.trim() ? initials(data.me.name) : <UserRound className="size-5" />}
          </Link>
        </header>

        {!loading ? <GettingStarted /> : null}
        <InstallPrompt className="mb-4" />
        <StatGroup
          stats={[
            { label: "brands", value: loading ? "–" : data.brands.length, href: "/brands" },
            { label: "posting today", value: loading ? "–" : dueToday, href: "/content" },
            { label: "scheduled", value: loading ? "–" : upcoming.length, href: "/calendar" },
          ]}
        />
        {!loading ? <WeekCard /> : null}

        <section className="mt-7">
          <SectionHeader title="Brands" actionLabel="Manage" href="/brands" />
          <TileRow>{loading ? Array.from({ length: 3 }, (_, i) => <BrandTileSkeleton key={i} />) : data.brands.map((b) => <BrandTile key={b.id} brand={b} href={`/brands/${b.id}`} />)}</TileRow>
          <Link to="/brands" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border text-sm font-medium hover:bg-card"><Plus className="size-4" />Add brand</Link>
        </section>

        <section className="mt-7">
          <SectionHeader title="Reminders" actionLabel="Add" actionIcon="add" onAction={() => openReminder()} />
          {loading ? <div className="grid gap-2">{Array.from({ length: 3 }, (_, i) => <ReminderRowSkeleton key={i} />)}</div> : <AgendaList clearable items={items} empty="You're all clear" emptyHint="Reminders and posts due in the next few days show up here." emptyAction={<Button size="sm" variant="outline" onClick={() => openReminder()}><Plus />Add a reminder</Button>} />}
        </section>
      </div>

      <div className="min-w-0 lg:pt-2">
        <section className="mt-7 lg:mt-0">
          <SectionHeader title="Upcoming" actionLabel="See all" href="/calendar" />
          {loading ? (
            <Rail className="lg:grid-flow-row lg:grid-cols-2 lg:overflow-visible">{Array.from({ length: 4 }, (_, i) => <PostCardSkeleton key={i} />)}</Rail>
          ) : upcoming.length ? (
            <Rail className="lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-2 lg:overflow-visible [&>*:nth-child(n+5)]:lg:hidden">
              {upcoming.slice(0, 8).map(({ post: p, platforms }) => <PostCard key={p.pieceId} post={p} platforms={platforms} brand={brand(p.brandId)} href={`/content/${p.pieceId}`} />)}
            </Rail>
          ) : (
            <EmptyState art="posts" title="Nothing scheduled yet" description="Plan a post with a date and platforms, and it lines up here." action={<Button size="sm" onClick={() => navigate(`/content/${createPiece({ brandId: data.brands[0]?.id }).id}`)}><Plus />Plan a post</Button>} />
          )}
        </section>

        <section className="mt-7">
          <SectionHeader title="Fresh ideas" actionLabel="See all" href="/ideas" />
          {loading ? (
            <Rail itemWidth={180}>{Array.from({ length: 3 }, (_, i) => <IdeaCardSkeleton key={i} />)}</Rail>
          ) : ideas.length ? (
            <Rail itemWidth={180} className="items-start lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-3 lg:overflow-visible [&>*:nth-child(n+4)]:lg:hidden">
              {ideas.map((i) => <IdeaCard key={i.id} idea={i} brand={brand(i.brandId)} href={`/ideas/${i.id}`} />)}
            </Rail>
          ) : (
            <EmptyState art="ideas" title="Catch your first idea" description="A thought, a link you loved or a photo. Keep them here until you make them." action={<Link to="/ideas/new" className={buttonVariants({ size: "sm" })}><Plus />New idea</Link>} />
          )}
        </section>
      </div>
    </div>
  )
}
