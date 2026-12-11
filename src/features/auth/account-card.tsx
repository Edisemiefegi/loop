import { useState } from "react"
import { markSignedOut } from "@/features/auth/auth-gate"
import { Cloud, CloudOff, LogOut } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/feedback/spinner"
import { TextField } from "@/components/forms/inputs"
import { resetData } from "@/data/store"
import { forgetSyncState, stopSync, useSyncStatus, type SyncState } from "@/data/sync"
import { cloudEnabled, supabase } from "@/lib/supabase"
import { useCurrentSession } from "./auth-gate"

const LABEL: Record<SyncState, string> = {
  off: "Not syncing",
  loading: "Loading your workspace…",
  saving: "Saving…",
  saved: "All changes saved to your account",
  offline: "Offline. Changes will save when you're back online.",
  error: "Could not save to your account. Changes are kept in this browser.",
}

/** Signed-in email, sync status, password change and sign out. */
export function AccountCard() {
  const session = useCurrentSession()
  const status = useSyncStatus()
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)

  if (!cloudEnabled) {
    return (
      <Card className="flex items-start gap-3 p-4 text-sm">
        <CloudOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <p className="text-muted-foreground">Accounts are off: Supabase keys are not set, so everything stays in this browser.</p>
      </Card>
    )
  }

  const changePassword = async () => {
    if (password.length < 8) return toast.error("Use at least 8 characters.")
    setBusy(true)
    const { error } = await supabase!.auth.updateUser({ password })
    setBusy(false)
    if (error) toast.error(error.message)
    else { setPassword(""); toast("Password changed.") }
  }

  return (
    <Card className="grid gap-4 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">{status === "saving" || status === "loading" ? <Spinner className="size-4" /> : status === "error" || status === "offline" ? <CloudOff className="size-5 text-destructive" /> : <Cloud className="size-5" />}</span>
        <div className="grid min-w-0 gap-0.5 text-sm">
          <b className="truncate font-medium">{session?.user.email}</b>
          <span role="status" className={status === "error" ? "text-destructive" : "text-muted-foreground"}>{LABEL[status]}</span>
        </div>
      </div>
      <form className="flex items-end gap-2.5" onSubmit={(e) => { e.preventDefault(); void changePassword() }}>
        <TextField label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="flex-1" />
        <Button type="submit" variant="outline" loading={busy} disabled={!password}>Change</Button>
      </form>
      <Button
        variant="outline"
        onClick={async () => {
          stopSync()
          markSignedOut()
          await supabase!.auth.signOut()
          forgetSyncState()
          resetData() // don't leave this account's work in the browser for the next person
          localStorage.removeItem("loop-data-v1")
        }}
      >
        <LogOut />Sign out
      </Button>
    </Card>
  )
}
