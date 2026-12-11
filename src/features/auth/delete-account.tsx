import { useState } from "react"
import { markSignedOut } from "@/features/auth/auth-gate"
import { useNavigate } from "react-router-dom"
import { Download, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { exportData } from "@/data/actions"
import { resetData } from "@/data/store"
import { forgetSyncState, stopSync } from "@/data/sync"
import { download } from "@/lib/content-export"
import { cloudEnabled, supabase } from "@/lib/supabase"
import { useCurrentSession } from "./auth-gate"

const WORD = "DELETE"

/** Danger zone: permanently delete the account and everything in it. */
export function DeleteAccount() {
  const session = useCurrentSession()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const ready = typed.trim().toUpperCase() === WORD

  const backup = () => download(`loopee-backup-${new Date().toISOString().slice(0, 10)}.json`, new Blob([exportData()], { type: "application/json" }))

  const clearThisBrowser = () => {
    stopSync()
    forgetSyncState()
    resetData()
    try { localStorage.removeItem("loop-data-v1") } catch { /* ignore */ }
  }

  const remove = async () => {
    if (!ready) return
    setBusy(true)
    setError("")
    if (cloudEnabled && session) {
      const { data, error } = await supabase!.functions.invoke<{ deleted?: boolean; error?: string }>("delete-account", { method: "POST" })
      if (error || !data?.deleted) {
        setBusy(false)
        return setError(data?.error || "Your account couldn't be deleted. Check your connection and try again.")
      }
      clearThisBrowser()
      markSignedOut()
      await supabase!.auth.signOut().catch(() => {})
    } else {
      clearThisBrowser()
    }
    setBusy(false)
    setOpen(false)
    toast("Your account and everything in it has been deleted.")
    navigate("/welcome", { replace: true })
  }

  return (
    <>
      <Card className="grid gap-3 p-4">
        <div className="grid gap-0.5 text-sm">
          <b className="font-medium">Delete account</b>
          <span className="text-muted-foreground">
            {cloudEnabled ? "Permanently delete your account and everything in it: brands, ideas, content, reminders and settings, on every device." : "Permanently delete everything Loopee has saved in this browser."}
          </span>
        </div>
        <Button variant="destructive" onClick={() => { setTyped(""); setError(""); setOpen(true) }}><Trash2 />Delete account</Button>
      </Card>

      <Panel
        open={open}
        onOpenChange={(o) => !busy && setOpen(o)}
        title="Delete your account?"
        description="This can't be undone. Everything is deleted straight away and can't be recovered."
        footer={
          <>
            <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Keep my account</Button>
            <Button variant="destructive" className="border-destructive bg-destructive text-white hover:bg-destructive/90" loading={busy} disabled={!ready} onClick={() => void remove()}>
              <Trash2 />Delete forever
            </Button>
          </>
        }
      >
        <div className="grid gap-4 text-sm">
          <ul className="grid gap-1.5 text-muted-foreground">
            <li>• All your brands, ideas, content and posts</li>
            <li>• Your calendar, reminders and notification settings</li>
            <li>• Your profile{cloudEnabled ? ` and sign-in for ${session?.user.email ?? "this account"}` : ""}</li>
          </ul>
          <button type="button" onClick={backup} className="flex items-center gap-2.5 rounded-2xl bg-muted px-3.5 py-3 text-left hover:bg-border/60">
            <Download className="size-4 shrink-0" /><span><b className="font-medium">Download a backup first</b><span className="block text-[12.5px] text-muted-foreground">A file you can restore into a new account later.</span></span>
          </button>
          <TextField label={`Type ${WORD} to confirm`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" error={error || undefined} />
        </div>
      </Panel>
    </>
  )
}
