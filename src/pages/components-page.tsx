import { useState, type ReactNode } from "react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { ArrowLeft, Bell, CalendarDays, Flag, Layers, ListFilter, Moon, MoreHorizontal, Plus, RotateCw, Sun, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { Segmented } from "@/components/ui/segmented"
import { PillTabs } from "@/components/ui/pill-tabs"
import { Card } from "@/components/ui/card"
import { ProgressBar } from "@/components/ui/progress-bar"
import { StatGroup } from "@/components/ui/stat-group"
import { SectionHeader } from "@/components/ui/section-header"
import { PageHeader } from "@/components/ui/page-header"
import { PlatformBadge } from "@/components/ui/platform-badge"
import { BrandDot } from "@/components/ui/brand-dot"
import { Panel } from "@/components/ui/panel"
import { Skeleton } from "@/components/ui/skeleton"
import { TextField, TextAreaField, SelectField } from "@/components/forms/inputs"
import { SwitchField } from "@/components/forms/switch-field"
import { SearchInput } from "@/components/forms/search-input"
import { TagInput } from "@/components/forms/tag-input"
import { DropZone } from "@/components/forms/drop-zone"
import { Spinner, PageLoader } from "@/components/feedback/spinner"
import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { SaveStatus, type SaveState } from "@/components/feedback/save-status"
import { PostCard, PostCardSkeleton } from "@/components/cards/post-card"
import { IdeaCard, IdeaCardSkeleton } from "@/components/cards/idea-card"
import { PieceCard, PieceCardSkeleton } from "@/components/cards/piece-card"
import { BrandAvatar, BrandTile, BrandTileSkeleton } from "@/components/cards/brand-tile"
import { ReminderRow, ReminderRowSkeleton } from "@/components/cards/reminder-row"
import { CalendarCard, CalendarCardSkeleton, type CalendarMode } from "@/components/calendar/calendar-card"
import { CardGrid, MasonryGrid, Rail, TileRow } from "@/components/layout/grids"
import { useSimulatedLoad } from "@/hooks/use-simulated-load"
import { BRANDS, IDEAS, PIECES, POSTS, REMINDERS, brandById } from "@/lib/sample-data"
import { dayLabel, todayISO, whenLabel } from "@/lib/dates"
import { IDEA_KINDS, STAGES, type IdeaKind, type Stage } from "@/lib/types"
import { PLATFORMS } from "@/lib/platforms"

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6 border-t border-border pt-8 pb-4 first-of-type:border-0 first-of-type:pt-0">
      <h2 id={`${id}-h`} className="text-xl font-semibold tracking-tight">{title}</h2>
      {description ? <p className="mt-1 mb-5 max-w-2xl text-sm text-muted-foreground">{description}</p> : <div className="mb-5" />}
      {children}
    </section>
  )
}

const Label = ({ children }: { children: ReactNode }) => <p className="mt-6 mb-2.5 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase first:mt-0">{children}</p>

const NAV = [["foundations", "Foundations"], ["buttons", "Buttons"], ["choices", "Chips and tabs"], ["forms", "Forms"], ["feedback", "Feedback"], ["cards", "Cards"], ["calendar", "Calendar"], ["brand", "Brand header"]]

export function ComponentsPage() {
  const { resolvedTheme, setTheme } = useTheme()
  const [replay, setReplay] = useState(0)
  const [forceLoading, setForceLoading] = useState(false)
  const simulated = useSimulatedLoad(1400, replay)
  const loading = forceLoading || simulated

  const [kind, setKind] = useState<IdeaKind | "all">("all")
  const [stage, setStage] = useState<Stage | "all">("all")
  const [view, setView] = useState<CalendarMode>("week")
  const [tab, setTab] = useState("up")
  const [day, setDay] = useState(todayISO())
  const [search, setSearch] = useState("")
  const [title, setTitle] = useState("Make a talking video feel faster in 3 cuts")
  const [tags, setTags] = useState(["video editing", "j cut"])
  const [paid, setPaid] = useState(false)
  const [busyBtn, setBusyBtn] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [save, setSave] = useState<SaveState>("saved")
  const [panel, setPanel] = useState(false)
  const [filters, setFilters] = useState(0)

  const dots: Record<string, string[]> = {}
  POSTS.forEach((p) => (dots[p.date] ??= []).push(brandById(p.brandId)?.color ?? "#999"))
  REMINDERS.forEach((r) => (dots[r.date] ??= []).push("var(--foreground)"))
  const fakeWork = (set: (b: boolean) => void, ms = 1500) => { set(true); setTimeout(() => set(false), ms) }

  return (
    <div>
      <PageHeader
        title="Components"
        subtitle="Every reusable piece of Loopee, with its loading state. Sample data only."
        actions={<IconButton label={resolvedTheme === "dark" ? "Use light theme" : "Use dark theme"} icon={resolvedTheme === "dark" ? <Sun /> : <Moon />} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} />}
      />
      <nav aria-label="Sections" className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-card px-3.5 text-[13px] hover:bg-muted">{label}</a>)}
      </nav>

      <Section id="foundations" title="Foundations" description="Soft grey page, white cards, black for the main or selected action. Brand colour shows as dots, tiles and covers.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[["Background", "bg-background border border-border"], ["Card", "bg-card"], ["Muted", "bg-muted"], ["Primary", "bg-primary"], ["Border", "bg-border"], ["Destructive", "bg-destructive"]].map(([n, c]) => (
            <Card key={n} className="p-2"><div className={`h-16 rounded-2xl ${c}`} /><p className="px-1.5 pt-2 pb-1 text-[13px]">{n}</p></Card>
          ))}
        </div>
        <Label>Type</Label>
        <Card className="grid gap-2 p-5">
          <p className="text-[28px] leading-tight font-semibold tracking-tight">Page title, 28</p>
          <p className="text-[17px] font-semibold tracking-tight">Section title, 17</p>
          <p className="text-[15px]">Body text, 15. Calm, short sentences.</p>
          <p className="text-[13px] text-muted-foreground">Supporting text, 13, muted.</p>
        </Card>
        <Label>Brand colours and platforms</Label>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {BRANDS.map((b) => <BrandDot key={b.id} color={b.color} name={b.name} />)}
          <span className="flex flex-wrap gap-1.5 rounded-3xl bg-neutral-400/40 p-1.5">{(Object.keys(PLATFORMS) as (keyof typeof PLATFORMS)[]).map((p) => <PlatformBadge key={p} platform={p} />)}</span>
        </div>
      </Section>

      <Section id="buttons" title="Buttons" description="Pill buttons for actions, round icon buttons for tools. Every button has a loading state that keeps its width.">
        <Label>Variants</Label>
        <div className="flex flex-wrap gap-2.5">
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive"><Trash2 />Delete</Button>
          <Button variant="link">Link</Button>
        </div>
        <Label>Sizes, icons and loading</Label>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button size="sm"><Plus />Small</Button>
          <Button><Plus />Default</Button>
          <Button size="lg">Large</Button>
          <Button loading={busyBtn} onClick={() => fakeWork(setBusyBtn)}>{busyBtn ? "Saving" : "Click to save"}</Button>
          <Button variant="outline" loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
        <Label>Icon buttons</Label>
        <div className="flex flex-wrap items-center gap-2.5 rounded-3xl bg-gradient-to-br from-orange-300 to-violet-400 p-4">
          <IconButton label="More" icon={<MoreHorizontal />} />
          <IconButton label="Filter" icon={<ListFilter />} badge={filters || undefined} onClick={() => setFilters((n) => (n + 1) % 4)} />
          <IconButton label="Done" icon={<Plus />} variant="dark" />
          <IconButton label="Settings" icon={<Bell />} variant="glass" />
          <IconButton label="Small" icon={<Plus />} size="sm" />
        </div>
        <p className="mt-2 text-[12.5px] text-muted-foreground">The filter button shows a count; click it to change the number.</p>
      </Section>

      <Section id="choices" title="Chips, segments and tabs">
        <Label>Chip filter with counts (scrolls on phones)</Label>
        <ChipGroup label="Kind of idea" value={kind} onChange={setKind} options={[{ value: "all", label: "All", count: IDEAS.length }, ...IDEA_KINDS.map((k) => ({ value: k, label: k, count: IDEAS.filter((i) => i.kind === k).length }))]} />
        <Label>Wrapping chips with brand dots</Label>
        <div className="flex flex-wrap gap-2">
          <Chip selected>No brand</Chip>
          {BRANDS.map((b) => <Chip key={b.id} dot={b.color}>{b.name}</Chip>)}
          <Chip disabled>Disabled</Chip>
        </div>
        <Label>Stage filter</Label>
        <ChipGroup label="Stage" value={stage} onChange={setStage} options={[{ value: "all", label: "All", count: PIECES.length }, ...STAGES.map((s) => ({ value: s, label: s, count: PIECES.filter((p) => p.stage === s).length }))]} />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="min-w-0"><Label>Segmented</Label><Segmented label="Calendar view" value={view} onChange={setView} options={[{ value: "week", label: "Weekly" }, { value: "month", label: "Monthly" }]} /></div>
          <div className="min-w-0"><Label>Pill tabs</Label><PillTabs label="Brand sections" value={tab} onChange={setTab} tabs={[{ value: "up", label: "Upcoming", count: 4 }, { value: "drafts", label: "Drafts", count: 2 }, { value: "feed", label: "Feed view" }, { value: "profile", label: "Profile" }]} className="mx-0" /></div>
        </div>
      </Section>

      <Section id="forms" title="Forms" description="Soft grey fields that turn white with a dark border on focus. Labels, hints, errors and counters are built in.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="grid gap-4 p-4">
            <SearchInput value={search} onChange={setSearch} placeholder="Search ideas" className="shadow-none ring-1 ring-border" />
            <TextAreaField label="Title" maxChars={100} value={title} onChange={(e) => setTitle(e.target.value)} hint="YouTube shows about 70 characters in search." />
            <TextField label="Live link" type="url" placeholder="https://" error="That link does not start with https://" defaultValue="youtube.com/watch" />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Format" options={["Talking video", "Tutorial", "Carousel", "Short video"]} defaultValue="Talking video" />
              <SelectField label="Pillar" placeholder="None" options={["Editing tips", "My process", "Gear and setup"]} />
              <TextField label="Date" type="date" defaultValue={todayISO()} />
              <TextField label="Time" type="time" defaultValue="16:00" />
            </div>
          </Card>
          <Card className="grid content-start gap-4 p-4">
            <TagInput label="Tags" value={tags} onChange={setTags} max={500} countBy="characters" />
            <TagInput label="Hashtags" hash value={["freshbread", "smallbakery"]} onChange={() => toast("This one is read-only in the example.")} max={30} />
            <SwitchField label="Paid partnership" description="Adds the platform's paid label." checked={paid} onCheckedChange={setPaid} />
            <DropZone onFiles={(f) => { fakeWork(setUploading); toast(`${f.length} image${f.length > 1 ? "s" : ""} picked.`) }} busy={uploading} />
            <DropZone compact label="Add thumbnail" multiple={false} onFiles={() => fakeWork(setUploading)} busy={uploading} />
          </Card>
        </div>
      </Section>

      <Section id="feedback" title="Feedback and loading" description="Skeletons match the shape of what is loading. Spinners are for actions and small areas. Every list has an empty and an error state.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="grid place-items-center gap-3 p-6">
            <div className="flex items-center gap-4"><Spinner /><Spinner className="size-7" /><Button size="sm" loading>Saving</Button></div>
            <p className="text-[12.5px] text-muted-foreground">Spinner</p>
          </Card>
          <Card className="grid place-items-center gap-3 p-6">
            <div className="flex flex-wrap items-center justify-center gap-4">{(["saving", "saved", "error"] as const).map((s) => <SaveStatus key={s} state={s} />)}</div>
            <Button size="sm" variant="outline" onClick={() => { setSave("saving"); setTimeout(() => setSave(Math.random() > 0.3 ? "saved" : "error"), 1000) }}>Try a save</Button>
            <SaveStatus state={save} />
          </Card>
          <Card className="grid place-items-center gap-2.5 p-6">
            <Button size="sm" onClick={() => toast("Idea saved.")}>Show a toast</Button>
            <Button size="sm" variant="outline" onClick={() => toast("Idea deleted.", { action: { label: "Undo", onClick: () => toast("Restored.") } })}>Toast with Undo</Button>
            <Button size="sm" variant="outline" onClick={() => setPanel(true)}>Open a panel</Button>
          </Card>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Card className="overflow-hidden"><PageLoader label="Loading your calendar" /></Card>
          <EmptyState icon={<CalendarDays />} title="Nothing on this day" description="Give a piece a date and it shows up here." action={<Button size="sm"><Plus />Set reminder</Button>} />
          <ErrorState message="Could not load your ideas." onRetry={() => toast("Retrying…")} />
        </div>
        <Label>Text and block skeletons</Label>
        <Card className="grid gap-3 p-4"><Skeleton className="h-5 w-1/3 rounded-full" /><Skeleton className="h-4 w-full rounded-full" /><Skeleton className="h-4 w-5/6 rounded-full" /><Skeleton className="h-24" /></Card>
      </Section>

      <Section id="cards" title="Cards" description="Each card has a skeleton of the same size, so nothing jumps when data arrives.">
        <div className="sticky top-2 z-20 mb-6 flex flex-wrap items-center gap-2 rounded-full bg-glass p-1.5 shadow-soft backdrop-blur-md md:w-max">
          <Button size="sm" variant={forceLoading ? "default" : "outline"} onClick={() => setForceLoading((v) => !v)} aria-pressed={forceLoading}>{forceLoading ? "Showing loading" : "Show loading"}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setForceLoading(false); setReplay((n) => n + 1) }}><RotateCw />Replay load</Button>
        </div>

        <StatGroup stats={[{ label: "brands", value: loading ? "–" : BRANDS.length }, { label: "due today", value: loading ? "–" : 1 }, { label: "scheduled", value: loading ? "–" : POSTS.length }]} className="max-w-md" />
        <div className="mt-3 max-w-md"><ProgressBar value={0.45} target={0.5} label="Editing tips share" /><p className="mt-1.5 text-[12.5px] text-muted-foreground">Progress bar with a target marker</p></div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader title="Brands" actionLabel="Manage" href="#brand" />
            <TileRow>{loading ? Array.from({ length: 3 }, (_, i) => <BrandTileSkeleton key={i} />) : BRANDS.map((b) => <BrandTile key={b.id} brand={b} />)}</TileRow>
          </div>
          <div>
            <SectionHeader title="Reminders" actionLabel="Add" actionIcon="add" onAction={() => setPanel(true)} />
            <div className="grid gap-2">
              {loading ? Array.from({ length: 3 }, (_, i) => <ReminderRowSkeleton key={i} />) : (
                <>
                  <ReminderRow title={REMINDERS[0]!.text} subtitle={whenLabel(REMINDERS[0]!.date, REMINDERS[0]!.time)} onDone={() => toast("Done.")} onOpen={() => setPanel(true)} />
                  <ReminderRow icon={<Layers />} iconColor={BRANDS[2]!.color} title="Meet the back of the pack is due" subtitle={`Late · ${dayLabel(PIECES[2]!.due!)} · Filming`} late href="#cards" />
                  <ReminderRow icon={<Flag />} iconColor={BRANDS[1]!.color} title="Holiday orders open" subtitle="Juno Bakery · Tomorrow" href="#cards" />
                </>
              )}
            </div>
          </div>
        </div>

        <SectionHeader title="Upcoming posts" actionLabel="See all" href="#calendar" className="mt-10" />
        <Rail>{loading ? Array.from({ length: 4 }, (_, i) => <PostCardSkeleton key={i} />) : POSTS.map((p) => <PostCard key={p.id} post={p} brand={brandById(p.brandId)} />)}</Rail>

        <SectionHeader title="Content pieces" className="mt-10" />
        <CardGrid>{loading ? Array.from({ length: 3 }, (_, i) => <PieceCardSkeleton key={i} />) : PIECES.map((p) => <PieceCard key={p.id} piece={p} brand={brandById(p.brandId)} />)}</CardGrid>

        <SectionHeader title="Ideas" className="mt-10" />
        <MasonryGrid>{loading ? [1.6, 0, 0.75, 1, 0, 0.6].map((r, i) => <IdeaCardSkeleton key={i} imageRatio={r} />) : IDEAS.map((i) => <IdeaCard key={i.id} idea={i} brand={brandById(i.brandId)} />)}</MasonryGrid>
      </Section>

      <Section id="calendar" title="Calendar" description="Weekly strip or monthly grid. Dots show brand-coloured posts and black reminders. Below, a day's post uses the detailed card.">
        <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
          {loading ? <CalendarCardSkeleton /> : <CalendarCard selected={day} onSelect={setDay} mode={view} onModeChange={setView} dots={dots} />}
          <div className="grid gap-3">
            <SectionHeader title={dayLabel(day)} className="mb-0" />
            {loading ? <PostCardSkeleton shape="wide" /> : POSTS.filter((p) => p.date === day).map((p) => <PostCard key={p.id} post={p} brand={brandById(p.brandId)} shape="wide" detailed />)}
            {!loading && !POSTS.some((p) => p.date === day) ? <EmptyState title="Nothing on this day" description="Pick a day with a dot to see a post." /> : null}
          </div>
        </div>
      </Section>

      <Section id="brand" title="Brand header" description="Cover, round logo and tabs for a brand page.">
        <div className="overflow-hidden rounded-[28px]">
          <div className="flex h-44 items-start justify-between p-4" style={{ background: `linear-gradient(150deg, ${BRANDS[1]!.color}, #5c3a2a)` }}>
            <IconButton label="Back" icon={<ArrowLeft />} variant="glass" />
            <IconButton label="Brand settings" icon={<MoreHorizontal />} variant="glass" />
          </div>
        </div>
        <div className="-mt-13 grid justify-items-center gap-1 text-center">
          <BrandAvatar brand={BRANDS[1]!} />
          <h3 className="mt-1 text-[22px] font-semibold tracking-tight">{BRANDS[1]!.name}</h3>
          <p className="text-sm text-muted-foreground">{BRANDS[1]!.handle}</p>
          <p className="text-sm">{BRANDS[1]!.line}</p>
        </div>
        <PillTabs label="Brand sections" value={tab} onChange={setTab} className="mt-5" tabs={[{ value: "up", label: "Upcoming", count: 1 }, { value: "drafts", label: "Drafts", count: 2 }, { value: "feed", label: "Feed view" }, { value: "profile", label: "Profile" }]} />
      </Section>

      <Panel
        open={panel}
        onOpenChange={setPanel}
        title="Set reminder"
        description="A bottom sheet on phones and a centred card on larger screens."
        footer={<><Button variant="outline" onClick={() => setPanel(false)}>Cancel</Button><Button onClick={() => { setPanel(false); toast("Reminder saved.") }}>Save</Button></>}
      >
        <div className="grid gap-4">
          <TextField label="What" placeholder="Send the cut for approval" autoFocus />
          <div className="grid grid-cols-2 gap-3"><TextField label="Date" type="date" defaultValue={todayISO()} /><TextField label="Time" type="time" /></div>
        </div>
      </Panel>
    </div>
  )
}
