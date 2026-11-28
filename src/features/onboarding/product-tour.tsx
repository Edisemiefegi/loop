import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { TourGuideManager, type TourGuideManagerRef, type TourGuideStep } from "r-tour-guide"
import "r-tour-guide/style.css"
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, Clapperboard, Lightbulb, ListChecks, Plus, Sparkles, UserRound } from "lucide-react"
import { updateMe } from "@/data/actions"
import { useData } from "@/data/store"
import { useInitialLoad } from "@/data/use-initial-load"
import { cn } from "@/lib/utils"

/** Start the tour from anywhere (e.g. Profile → Take the tour). */
let requested = 0
const ls = new Set<() => void>()
export const startProductTour = () => { requested++; ls.forEach((l) => l()) }

const ICONS: Record<string, typeof Sparkles> = {
  welcome: Sparkles, checklist: ListChecks, ideas: Lightbulb, content: Clapperboard,
  calendar: CalendarDays, brands: BriefcaseBusiness, create: Plus, profile: UserRound,
}

/** The welcome tour: a quick look around the main parts of Loopee. Steps are skipped if their target isn't on screen. */
const ALL_STEPS: TourGuideStep[] = ([
  { id: "welcome", target: "home-hello", direction: "bottom", radius: 20, title: "Welcome to Loopee", content: "A quick look around. It takes about 30 seconds, and you can skip any time." },
  { id: "checklist", target: "getting-started", direction: "bottom", radius: 28, title: "Your first steps", content: "Five small steps to set up a working loop. Tap any of them to jump straight there." },
  { id: "ideas", target: "nav-ideas", direction: "top", radius: 24, title: "Ideas", content: "Catch thoughts, links you loved and photos. TikTok and YouTube links play right inside." },
  { id: "content", target: "nav-content", direction: "top", radius: 24, title: "Content", content: "Turn ideas into pieces: hook, script, scenes, one caption and where it's posting." },
  { id: "calendar", target: "nav-calendar", direction: "top", radius: 24, title: "Calendar", content: "Every post and reminder by day or month, with counts so you always know what's coming." },
  { id: "brands", target: "nav-brands", direction: "top", radius: 24, title: "Brands", content: "A home for each client or channel: voice, audience, pillars, colours and their own feed." },
  { id: "create", target: "nav-create", direction: "top", radius: 32, title: "Create anything", content: "A new idea, piece of content or brand, or import a whole content calendar from a file." },
  { id: "profile", target: "profile", direction: "bottom", radius: 24, title: "You and your app", content: "Your profile, the theme, installing Loopee on your phone and turning on reminders." },
] as TourGuideStep[]).map((s) => ({ ...s, showAction: true }))

export function ProductTour() {
  const ref = useRef<TourGuideManagerRef>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { loading } = useInitialLoad()
  const tourDone = useData((d) => d.me.tourDone)
  const ask = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => requested)
  const [steps, setSteps] = useState<TourGuideStep[]>(ALL_STEPS)
  const [go, setGo] = useState(0)

  const begin = () => {
    // only include steps whose element is on screen right now
    const present = ALL_STEPS.filter((s) => document.querySelector(`[data-tour-guide="${s.target}"]`))
    if (!present.length) return
    setSteps(present)
    setGo((n) => n + 1)
  }
  // start once the filtered steps have reached the tour
  useEffect(() => { if (go) ref.current?.startTourGuide() }, [go])

  // first visit: start on Home once the workspace has loaded
  useEffect(() => {
    if (loading || tourDone || pathname !== "/") return
    const t = setTimeout(begin, 700)
    return () => clearTimeout(t)
  }, [loading, tourDone, pathname])

  // replay from Profile: go Home, then start
  useEffect(() => {
    if (!ask) return
    if (pathname !== "/") navigate("/")
    const t = setTimeout(begin, 500)
    return () => clearTimeout(t)
  }, [ask])

  const finish = () => { if (!tourDone) updateMe({ tourDone: true }) }

  return (
    <TourGuideManager
      ref={ref}
      steps={steps}
      fluid
      fluidDuration={350}
      highlightPadding={6}
      viewportMargin={16}
      labels={{ skip: "Skip tour", next: "Next", previous: "Back", finish: "Let's go" }}
      onComplete={finish}
      onSkip={finish}
      tooltip={{
        backgroundColor: "var(--card)",
        textColor: "var(--foreground)",
        borderRadius: "24px",
        padding: "18px",
        maxWidth: "320px",
        minWidth: "260px",
        boxShadow: "0 0 0 1px var(--border), 0 24px 60px rgb(0 0 0 / .22)",
        progressActiveColor: "var(--primary)",
        progressInactiveColor: "var(--border)",
        tooltipClassName: "loopee-tour",
      }}
      renderHeader={({ stepIndex, totalSteps }) => {
        const step = steps[stepIndex]
        const Icon = ICONS[step?.id ?? ""] ?? Sparkles
        return (
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-5" /></span>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase">{stepIndex + 1} of {totalSteps}</span>
              <b className="text-[17px] leading-tight font-semibold tracking-tight">{step?.title}</b>
            </div>
          </div>
        )
      }}
      renderContent={({ stepIndex }) => <p className="text-[14px] leading-relaxed text-muted-foreground">{steps[stepIndex]?.content}</p>}
      renderProgress={({ stepIndex, totalSteps }) => (
        <div className="flex items-center gap-1" aria-hidden>
          {Array.from({ length: totalSteps }, (_, i) => (
            <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === stepIndex ? "w-5 bg-primary" : "w-1.5 bg-border")} />
          ))}
        </div>
      )}
      renderSkipButton={({ onSkip, skipLabel }) => (
        <button type="button" onClick={onSkip} className="absolute top-0 right-0 text-[12.5px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">{skipLabel}</button>
      )}
      renderActions={({ isLastStep, showPrevious, onNext, onPrevious, prevLabel, nextLabel, finishLabel }) => (
        <div className="flex items-center gap-1.5">
          {showPrevious ? (
            <button type="button" aria-label={prevLabel} onClick={onPrevious} className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted"><ArrowLeft className="size-4" /></button>
          ) : null}
          <button type="button" onClick={onNext} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary/85">
            {isLastStep ? finishLabel : nextLabel}{isLastStep ? null : <ArrowRight className="size-4" />}
          </button>
        </div>
      )}
    />
  )
}
