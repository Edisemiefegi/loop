import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Bell, Menu, X, CalendarDays, Clapperboard, FileOutput, Lightbulb, Play, Share, Smartphone, Sparkles, SquarePlus, Users, WifiOff } from "lucide-react"
import { Logo, LogoMark } from "@/components/brand/logo"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useInstall } from "@/pwa/install"

const PLATFORMS = ["YouTube", "TikTok", "Instagram", "YouTube Shorts", "LinkedIn", "X", "Threads", "Facebook", "Pinterest", "Newsletter"]

/** The loop drawn behind the hero: one line through idea, make, post and learn, with a dot travelling round it. */
const LOOP_PATH = "M120 230C120 120 230 70 340 120C450 170 470 300 580 300C690 300 720 180 650 120C580 60 470 110 420 190C370 270 260 330 180 300C140 285 120 260 120 230Z"

function FloatCard({ className, style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div className={cn("absolute rounded-[28px] bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/.05),0_20px_50px_rgb(0_0_0/.12)] motion-safe:animate-[loop-float_7s_ease-in-out_infinite]", className)} style={style}>
      {children}
    </div>
  )
}

function Hero() {
  const { state, install } = useInstall()
  return (
    <section className="relative overflow-hidden px-4 pt-10 pb-16 md:px-8 md:pt-16 md:pb-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <div className="motion-safe:animate-[loop-rise_.7s_ease-out_both]">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[13px] shadow-soft"><Sparkles className="size-3.5" />Free while it's new</span>
          <h1 className="mt-5 text-[44px] leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-[60px] lg:text-[72px]">
            Ideas in. <br className="hidden sm:block" />Posts out. <br /><span className="text-muted-foreground">On a loop.</span>
          </h1>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-muted-foreground">
            Loopee is the calm workspace for creators, social media managers and editors. Catch ideas, make the content, plan every platform and every brand, without the spreadsheet chaos.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/sign-in?mode=up" className={buttonVariants({ size: "lg" })}>Start free <ArrowRight /></Link>
            {state === "android" || state === "desktop" ? (
              <button type="button" onClick={() => void install()} className={buttonVariants({ size: "lg", variant: "outline" })}><Smartphone />Install the app</button>
            ) : (
              <a href="#install" className={buttonVariants({ size: "lg", variant: "outline" })}><Smartphone />Get it on your phone</a>
            )}
          </div>
          <p className="mt-4 text-[13px] text-muted-foreground">No card needed. Works on iPhone, Android and desktop.</p>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-[560px] sm:h-[480px]" aria-hidden>
          <svg viewBox="80 40 640 320" className="absolute inset-0 size-full">
            <path d={LOOP_PATH} fill="none" stroke="var(--border)" strokeWidth="2" />
            <path d={LOOP_PATH} fill="none" stroke="var(--foreground)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1200" className="motion-safe:animate-[loop-draw_2.4s_ease-out_both]" style={{ ["--len" as string]: 1200 }} />
            <g className="motion-reduce:hidden">
              <circle r="11" fill="var(--background)" />
              <circle r="6" fill="var(--foreground)" />
              <animateMotion dur="9s" repeatCount="indefinite" path={LOOP_PATH} />
            </g>
          </svg>

          <FloatCard className="top-[6%] left-[2%] w-44" style={{ ["--r" as string]: "-4deg" }}>
            <div className="relative grid aspect-[4/3] place-items-center rounded-[16px] bg-[linear-gradient(150deg,#3d3b66,#23243a)] text-white"><span className="grid size-9 place-items-center rounded-full bg-white/90 text-neutral-900"><Play className="ml-0.5 size-4 fill-current" /></span><span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/50 px-2 py-0.5 text-[10px]">TikTok</span></div>
            <p className="mt-2 px-1 text-[11px] text-muted-foreground"><span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">Reference</span></p>
            <p className="px-1 pt-1 text-[13px] leading-snug font-semibold">Cut on the breath, like this</p>
          </FloatCard>

          <FloatCard className="top-[2%] right-[2%] w-48 [animation-delay:-2s]" style={{ ["--r" as string]: "3deg" }}>
            <p className="text-[11px] text-muted-foreground">Posting to</p>
            <div className="mt-1.5 flex flex-wrap gap-1">{["TikTok", "Reels", "Shorts"].map((p) => <span key={p} className="rounded-full bg-primary px-2 py-0.5 text-[10.5px] text-primary-foreground">{p}</span>)}</div>
            <p className="mt-2.5 rounded-[16px] bg-muted p-2 text-[11.5px]">First tray at seven. Come early. <span className="text-muted-foreground">#freshbread</span></p>
            <div className="mt-1.5 flex gap-1 text-[9.5px] text-muted-foreground"><span>TT 34/2200</span><span>·</span><span>IG 34/2200</span></div>
          </FloatCard>

          <FloatCard className="bottom-[24%] left-0 w-52 [animation-delay:-4s] sm:bottom-[4%] sm:left-[8%]" style={{ ["--r" as string]: "2deg" }}>
            <div className="flex items-center justify-between text-[12px] font-medium"><span>December</span><CalendarDays className="size-3.5 text-muted-foreground" /></div>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px]">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <span key={d} className={cn("relative grid aspect-square place-items-center rounded-full", d === 4 ? "bg-primary text-primary-foreground" : "bg-muted")}>
                  {d}{d === 2 || d === 5 ? <span className="absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-full bg-foreground text-[8px] text-background">{d === 2 ? 2 : 3}</span> : null}
                </span>
              ))}
            </div>
          </FloatCard>

          <FloatCard className="right-0 bottom-[2%] flex w-60 sm:bottom-[14%] items-center gap-2.5 [animation-delay:-1s]" style={{ ["--r" as string]: "-2deg" }}>
            <LogoMark size={34} />
            <div className="min-w-0 text-[12px] leading-tight"><b className="font-semibold">Time to post</b><p className="truncate text-muted-foreground">Weekend cinnamon rolls goes out now.</p></div>
          </FloatCard>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  return (
    <section aria-label="Platforms Loopee plans for" className="overflow-hidden border-y border-border bg-card/60 py-5">
      <div className="flex w-max gap-3 motion-safe:animate-[loop-marquee_40s_linear_infinite]">
        {[...PLATFORMS, ...PLATFORMS].map((p, i) => (
          <span key={i} className="rounded-full border border-border bg-card px-4 py-2 text-sm whitespace-nowrap" aria-hidden={i >= PLATFORMS.length}>{p}</span>
        ))}
      </div>
    </section>
  )
}

const STEPS = [
  { icon: Lightbulb, title: "Catch the idea", text: "Paste a TikTok, a YouTube link or a photo. It plays right inside Loopee, next to your notes." },
  { icon: Clapperboard, title: "Make it", text: "Turn an idea into a piece with a hook, script and scenes that fit its format." },
  { icon: CalendarDays, title: "Post everywhere", text: "Write the caption once, tick the platforms, set the date. See it on the calendar." },
  { icon: Sparkles, title: "Learn and go again", text: "Note what worked, and the next idea is already waiting. That's the loop." },
]

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 px-4 py-20 md:px-8">
      <div className="mx-auto max-w-[1180px]">
        <p className="text-sm font-medium text-muted-foreground">How it works</p>
        <h2 className="mt-2 max-w-xl text-[34px] leading-tight font-semibold tracking-[-0.035em] sm:text-[44px]">One loop, from spark to posted.</h2>
        <ol className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <span aria-hidden className="absolute top-9 right-[12%] left-[12%] hidden h-px bg-border lg:block" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-3xl bg-card p-5 shadow-soft">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-5" /></span>
              <p className="mt-4 text-[12px] font-medium text-muted-foreground">Step {i + 1}</p>
              <h3 className="mt-0.5 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Features() {
  const tile = "rounded-3xl bg-card p-6 shadow-soft"
  return (
    <section id="features" className="scroll-mt-20 px-4 py-20 md:px-8">
      <div className="mx-auto max-w-[1180px]">
        <p className="text-sm font-medium text-muted-foreground">Everything in one place</p>
        <h2 className="mt-2 max-w-2xl text-[34px] leading-tight font-semibold tracking-[-0.035em] sm:text-[44px]">Built for people who post for a living.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-6">
          <div className={cn(tile, "md:col-span-4")}>
            <h3 className="text-xl font-semibold tracking-tight">Write once. Post everywhere.</h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">One caption, hashtags and cover for every platform you tick, with each platform's character limit checked as you type.</p>
            <div className="mt-5 grid gap-2 rounded-2xl bg-muted p-4 sm:grid-cols-[1fr_auto]">
              <div className="rounded-xl bg-card p-3 text-sm">Your video isn't slow. Your cuts are. <span className="text-muted-foreground">#videoediting #editingtips</span></div>
              <div className="flex flex-wrap content-start gap-1.5 text-[11px]">{["TT 62/2200", "IG 62/2200", "X 62/280"].map((c) => <span key={c} className="rounded-full bg-card px-2 py-1">{c}</span>)}</div>
            </div>
          </div>
          <div className={cn(tile, "md:col-span-2")}>
            <Play className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Links play inside</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">YouTube, TikTok, Instagram, Vimeo, Spotify, Drive and PDFs open right in Loopee. No tab-hopping.</p>
          </div>
          <div className={cn(tile, "md:col-span-2")}>
            <Users className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">A home for every brand</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">Voice, audience, pillars, colours, hashtag sets and key dates for each client, plus a feed preview of what's coming.</p>
          </div>
          <div className={cn(tile, "md:col-span-2")}>
            <CalendarDays className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">A calendar you can read</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">Week or month, counts on every day, filters by brand, platform, format and stage.</p>
          </div>
          <div className={cn(tile, "md:col-span-2")}>
            <FileOutput className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Import and export</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">Bring in a content calendar from Excel, CSV or PDF. Send one back to a client in the same format.</p>
          </div>
          <div className={cn(tile, "md:col-span-3")}>
            <Bell className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Reminders on your phone</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">A nudge when a post should go out or a reminder is due, even with Loopee closed.</p>
          </div>
          <div className={cn(tile, "md:col-span-3")}>
            <WifiOff className="size-6" />
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Fast, and always the latest</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">Opens instantly, keeps working offline, and updates itself the moment something new ships.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Install() {
  return (
    <section id="install" className="scroll-mt-20 px-4 py-20 md:px-8">
      <div className="mx-auto grid max-w-[1180px] gap-8 rounded-[32px] bg-primary p-8 text-primary-foreground md:grid-cols-2 md:p-12">
        <div>
          <h2 className="text-[32px] leading-tight font-semibold tracking-[-0.035em] sm:text-[40px]">Put Loopee on your home screen.</h2>
          <p className="mt-3 max-w-sm opacity-70">No app store needed. It opens full screen, works offline and can send you reminders.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-primary-foreground/10 p-5">
            <p className="font-semibold">iPhone</p>
            <ol className="mt-3 grid gap-2.5 text-sm opacity-85">
              <li className="flex gap-2"><span>1.</span><span>Open Loopee in Safari.</span></li>
              <li className="flex gap-2"><span>2.</span><span>Tap <Share className="inline size-4 align-[-3px]" /> Share.</span></li>
              <li className="flex gap-2"><span>3.</span><span>Tap <SquarePlus className="inline size-4 align-[-3px]" /> Add to Home Screen.</span></li>
            </ol>
          </div>
          <div className="rounded-3xl bg-primary-foreground/10 p-5">
            <p className="font-semibold">Android</p>
            <ol className="mt-3 grid gap-2.5 text-sm opacity-85">
              <li className="flex gap-2"><span>1.</span><span>Open Loopee in Chrome.</span></li>
              <li className="flex gap-2"><span>2.</span><span>Tap Install when asked, or use the menu.</span></li>
              <li className="flex gap-2"><span>3.</span><span>Find Loopee with your other apps.</span></li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

const FAQ = [
  ["Is Loopee free?", "Yes. It's free while it's new. If that ever changes, you'll hear about it first, and your work stays yours."],
  ["Does it post for me?", "Not yet. Loopee plans, writes and reminds you, and copies captions with one tap. Automatic posting is on the way."],
  ["Can I manage clients?", "Yes. Each brand gets its own profile, colours, pillars and calendar, and you can filter everything by brand."],
  ["Where is my work stored?", "In your private account, synced across your devices. You can download a backup or export your calendar any time."],
]

export function LandingPage() {
  const [menu, setMenu] = useState(false)
  useEffect(() => { document.title = "Loopee: content planner for creators and social media managers" }, [])
  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false) }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [menu])
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-4 md:px-8">
          <Link to="/welcome" aria-label="Loopee home"><Logo size={32} /></Link>
          <div className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#install" className="hover:text-foreground">Get the app</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </div>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Link to="/sign-in" className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "hidden sm:inline-flex")}>Sign in</Link>
            <Link to="/sign-in?mode=up" className={buttonVariants({ size: "sm" })}>Start free</Link>
            <button
              type="button"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              aria-controls="landing-menu"
              onClick={() => setMenu(!menu)}
              className="grid size-9 place-items-center rounded-full bg-card shadow-soft md:hidden"
            >
              {menu ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}
            </button>
          </div>
        </nav>
        {menu ? (
          <div id="landing-menu" className="border-t border-border bg-background px-4 pb-5 shadow-[0_20px_40px_rgb(0_0_0/.08)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 md:hidden">
            <ul className="grid py-2">
              {[["#how", "How it works"], ["#features", "Features"], ["#install", "Get the app"], ["#faq", "FAQ"]].map(([href, label]) => (
                <li key={href}>
                  <a href={href} onClick={() => setMenu(false)} className="flex h-12 items-center justify-between border-b border-border text-[15px] font-medium last:border-0">
                    {label}<ArrowRight className="size-4 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link to="/sign-in" className={buttonVariants({ variant: "outline" })}>Sign in</Link>
              <Link to="/sign-in?mode=up" className={buttonVariants()}>Start free</Link>
            </div>
          </div>
        ) : null}
      </header>
      <main>
        <Hero />
        <Marquee />
        <HowItWorks />
        <Features />
        <Install />
        <section id="faq" className="scroll-mt-20 px-4 py-20 md:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-[34px] leading-tight font-semibold tracking-[-0.035em]">Questions</h2>
            <div className="mt-6 grid gap-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-3xl bg-card p-5 shadow-soft">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<span className="grid size-7 place-items-center rounded-full bg-muted text-lg transition group-open:rotate-45">+</span></summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="px-4 pb-24 md:px-8">
          <div className="mx-auto grid max-w-[1180px] justify-items-center gap-5 text-center">
            <LogoMark size={64} />
            <h2 className="max-w-xl text-[36px] leading-tight font-semibold tracking-[-0.04em] sm:text-[48px]">Start your loop today.</h2>
            <Link to="/sign-in?mode=up" className={buttonVariants({ size: "lg" })}>Start free <ArrowRight /></Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 text-[13px] text-muted-foreground">
          <Logo size={24} />
          <span>Made for creators, social media managers and editors.</span>
        </div>
      </footer>
    </div>
  )
}
