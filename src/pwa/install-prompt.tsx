import { useState } from "react"
import { Download, Share, SquarePlus, X } from "lucide-react"
import { toast } from "sonner"
import { LogoMark } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { Panel } from "@/components/ui/panel"
import { cn } from "@/lib/utils"
import { useInstall } from "./install"

const KEY = "loop-install-dismissed"
const dismissedRecently = () => {
  try { return Date.now() - Number(localStorage.getItem(KEY) ?? 0) < 14 * 864e5 } catch { return false }
}

/** Steps for adding Loopee to an iPhone home screen (Safari has no install button). */
export function IOSSteps({ otherBrowser }: { otherBrowser?: boolean }) {
  if (otherBrowser) return <p className="text-sm text-muted-foreground">On iPhone, apps can only be added from Safari. Open this page in Safari, then tap Share and Add to Home Screen.</p>
  return (
    <ol className="grid gap-3 text-sm">
      <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><Share className="size-[18px]" /></span><span>Tap <b className="font-semibold">Share</b> in Safari's toolbar.</span></li>
      <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><SquarePlus className="size-[18px]" /></span><span>Scroll and tap <b className="font-semibold">Add to Home Screen</b>.</span></li>
      <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><LogoMark size={20} /></span><span>Tap <b className="font-semibold">Add</b>. Open Loopee from your home screen from now on.</span></li>
    </ol>
  )
}

/** A small card inviting people to install Loopee: one tap on Android, a short guide on iPhone. Hidden once installed or dismissed. */
export function InstallPrompt({ className }: { className?: string }) {
  const { state, install } = useInstall()
  const [hidden, setHidden] = useState(dismissedRecently)
  const [steps, setSteps] = useState(false)
  if (hidden || state === "installed" || state === "unsupported") return null
  const dismiss = () => { try { localStorage.setItem(KEY, String(Date.now())) } catch { /* ignore */ } setHidden(true) }
  const go = async () => {
    if (state === "ios" || state === "ios-other-browser") return setSteps(true)
    if (await install()) toast("Loopee is installed. Open it from your home screen.")
  }
  return (
    <>
      <div className={cn("flex items-center gap-3 rounded-3xl bg-card p-3 pr-2 shadow-soft", className)} role="region" aria-label="Install Loopee">
        <LogoMark size={44} />
        <div className="grid min-w-0 flex-1">
          <b className="text-sm font-semibold">Get the Loopee app</b>
          <span className="text-[12.5px] text-muted-foreground">{state === "desktop" ? "Install it for its own window and reminders." : "Add it to your home screen for reminders and a full-screen app."}</span>
        </div>
        <Button size="sm" onClick={() => void go()}><Download />{state === "ios" || state === "ios-other-browser" ? "Add" : "Install"}</Button>
        <button type="button" aria-label="Not now" onClick={dismiss} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
      </div>
      <Panel open={steps} onOpenChange={setSteps} title="Add Loopee to your home screen" description="It opens full screen like any app, and can send you reminders.">
        <IOSSteps otherBrowser={state === "ios-other-browser"} />
      </Panel>
    </>
  )
}
