import { useNavigate } from "react-router-dom"
import { Check, ChevronRight, Import, X } from "lucide-react"
import { toast } from "sonner"
import { ProgressBar } from "@/components/ui/progress-bar"
import { createPiece, updateMe } from "@/data/actions"
import { useData } from "@/data/store"
import { openImport } from "@/features/import/import-panel"
import { isStandalone } from "@/pwa/install"
import { cn } from "@/lib/utils"

/** First-run checklist on Home: five steps that set up a working loop. Each row is the shortcut to do it. */
export function GettingStarted() {
  const navigate = useNavigate()
  const d = useData((x) => x)
  if (d.me.hideGettingStarted) return null

  const steps = [
    { done: d.brands.length > 0, title: "Add your first brand", text: "Your own channel or a client.", go: () => navigate("/brands") },
    { done: d.ideas.length > 0, title: "Catch an idea", text: "A thought, a TikTok link or a photo.", go: () => navigate("/ideas/new") },
    { done: d.pieces.length > 0, title: "Make a piece of content", text: "Hook, script and caption in one place.", go: () => navigate(`/content/${createPiece({ brandId: d.brands[0]?.id }).id}`) },
    { done: d.pieces.some((p) => p.publishDate && p.platforms.length), title: "Plan your first post", text: "Pick the platforms and a date.", go: () => { const p = d.pieces.find((x) => !x.publishDate) ?? d.pieces[0]; navigate(p ? `/content/${p.id}` : "/content") } },
    { done: isStandalone() || (typeof Notification !== "undefined" && Notification.permission === "granted"), title: "Get the app and reminders", text: "Add Loopee to your phone and turn on nudges.", go: () => navigate("/profile") },
  ]
  const done = steps.filter((s) => s.done).length
  if (done === steps.length) return null
  const next = steps.findIndex((s) => !s.done)
  const hide = () => { updateMe({ hideGettingStarted: true }); toast("Hidden. Everything's still in the + menu.") }

  return (
    <section aria-labelledby="gs-title" className="mb-4 rounded-3xl bg-card p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="gs-title" className="text-[17px] font-semibold tracking-tight">Get started</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{done} of {steps.length} done. About two minutes.</p>
        </div>
        <button type="button" aria-label="Hide Get started" onClick={hide} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
      </div>
      <ProgressBar value={done / steps.length} label="Get started progress" className="mt-3" />
      <ol className="mt-3 grid">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={s.go}
              className={cn("flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-muted", i === next && "bg-muted")}
            >
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 text-[12px] font-semibold", s.done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground")}>
                {s.done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className="grid min-w-0 flex-1">
                <b className={cn("text-sm font-medium", s.done && "text-muted-foreground line-through decoration-1")}>{s.title}</b>
                {!s.done ? <small className="truncate text-[12.5px] text-muted-foreground">{s.text}</small> : null}
              </span>
              {!s.done ? <ChevronRight className="size-4 shrink-0 text-muted-foreground" /> : null}
            </button>
          </li>
        ))}
      </ol>
      {d.pieces.length === 0 ? (
        <button type="button" onClick={openImport} className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-dashed border-border px-3 py-3 text-left text-[13px] hover:bg-muted">
          <Import className="size-4 shrink-0" />
          <span className="flex-1">Already have a content calendar? <b className="font-medium">Import it</b> from Excel, CSV or PDF.</span>
        </button>
      ) : null}
    </section>
  )
}
