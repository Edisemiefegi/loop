import { useRef, useState } from "react"
import { useGoBack } from "@/hooks/use-go-back"
import { useTheme } from "next-themes"
import { ArrowLeft, Download, RotateCcw, Sparkles, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import { Media } from "@/components/ui/media"
import { Panel } from "@/components/ui/panel"
import { Segmented } from "@/components/ui/segmented"
import { SelectField, TextAreaField, TextField } from "@/components/forms/inputs"
import { DropZone } from "@/components/forms/drop-zone"
import { SaveStatus } from "@/components/feedback/save-status"
import { exportData, importData, updateMe } from "@/data/actions"
import { getData, resetData, useData, type Me } from "@/data/store"
import { useAutosave } from "@/hooks/use-autosave"
import { fileToMedia } from "@/lib/images"
import { initials } from "@/lib/utils"
import { AccountCard } from "@/features/auth/account-card"
import { DeleteAccount } from "@/features/auth/delete-account"
import { InstallPrompt } from "@/pwa/install-prompt"
import { NotificationsCard } from "@/pwa/notifications-card"
import { NotificationPrefs } from "@/pwa/notification-prefs"
import { FeedbackCard } from "@/features/support/feedback-panel"
import { startProductTour } from "@/features/onboarding/product-tour"
import { cloudEnabled } from "@/lib/supabase"

const ROLES = ["Creator", "Social media manager", "Video editor", "Freelancer", "Agency", "Other"]

/** Your profile and app settings, opened from the button on Home. */
export function ProfilePage() {
  const goBack = useGoBack("/")
  const stored = useData((d) => d.me)
  const counts = useData((d) => ({ brands: d.brands.length, ideas: d.ideas.length, pieces: d.pieces.length }))
  const [me, setMe] = useState<Me>(stored)
  // save only what this form edits; settings changed elsewhere (notifications, tour, cleared items) stay as they are
  const save = useAutosave(me, ({ name, role, bio, email, weekStart }) => updateMe({ name, role, bio, email, weekStart }))
  const set = (patch: Partial<Me>) => setMe((m) => ({ ...m, ...patch }))
  const { theme = "system", setTheme } = useTheme()
  const [busy, setBusy] = useState(false)
  const [resetting, setResetting] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `loop-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast("Backup downloaded.")
  }
  const restore = async (f?: File) => {
    if (!f) return
    try {
      const undo = importData(await f.text())
      setMe(getData().me)
      toast("Backup restored.", { action: { label: "Undo", onClick: undo } })
    } catch {
      toast.error("That file is not a Loopee backup.")
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-2.5">
        <IconButton label="Back" icon={<ArrowLeft />} onClick={goBack} />
        <span className="flex-1" />
        <SaveStatus state={save} />
      </div>

      <div className="mb-6 grid justify-items-center gap-2 text-center">
        <span className="relative grid size-28 place-items-center overflow-hidden rounded-full bg-primary text-4xl font-semibold text-primary-foreground">
          {stored.avatar ? <Media media={stored.avatar} className="absolute inset-0" /> : initials(me.name || "You")}
        </span>
        <h1 className="text-[24px] font-semibold tracking-tight">{me.name || "Your profile"}</h1>
        <p className="text-sm text-muted-foreground">{[me.role, `${counts.brands} brands`, `${counts.ideas} ideas`, `${counts.pieces} pieces`].filter(Boolean).join(" · ")}</p>
      </div>

      <h2 className="mb-2.5 text-sm font-medium">Account</h2>
      <AccountCard />

      <h2 className="mt-7 mb-2.5 text-sm font-medium">App and reminders</h2>
      <div className="grid gap-3">
        <button type="button" onClick={startProductTour} className="flex items-center gap-3 rounded-3xl bg-card p-4 text-left shadow-soft hover:bg-muted">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><Sparkles className="size-5" /></span>
          <span className="grid flex-1 text-sm"><b className="font-medium">Take the tour</b><span className="text-muted-foreground">A 30-second look around Loopee.</span></span>
        </button>
        <InstallPrompt />
        <NotificationsCard />
        <NotificationPrefs />
        <FeedbackCard />
      </div>

      <h2 className="mt-7 mb-2.5 text-sm font-medium">About you</h2>
      <Card className="grid gap-4 p-4">
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">Photo</span>
          {stored.avatar ? (
            <span className="relative size-20 overflow-hidden rounded-full">
              <Media media={stored.avatar} />
              <button type="button" aria-label="Remove photo" onClick={() => updateMe({ avatar: undefined })} className="absolute inset-0 m-auto grid size-8 place-items-center rounded-full bg-black/55 text-white"><X className="size-4" /></button>
            </span>
          ) : (
            <DropZone compact multiple={false} busy={busy} label="Add a photo" onFiles={async ([f]) => { setBusy(true); try { updateMe({ avatar: await fileToMedia(f!, 400) }) } catch { toast.error("That image could not be read.") } setBusy(false) }} />
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Name" value={me.name} onChange={(e) => set({ name: e.target.value })} placeholder="Shown in the greeting" autoComplete="name" />
          <SelectField label="What you do" placeholder="Choose" value={me.role} onChange={(e) => set({ role: e.target.value })} options={ROLES} />
        </div>
        {cloudEnabled ? null : <TextField label="Email" type="email" value={me.email} onChange={(e) => set({ email: e.target.value })} hint="Not used yet. It becomes your sign-in when accounts arrive." autoComplete="email" />}
        <TextAreaField label="About" value={me.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="A line about you or your studio" />
      </Card>

      <h2 className="mt-7 mb-2.5 text-sm font-medium">App</h2>
      <Card className="grid gap-4 p-4">
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">Theme</span>
          <Segmented label="Theme" value={theme} onChange={setTheme} options={[{ value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        </div>
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">Weeks start on</span>
          <Segmented label="Weeks start on" value={me.weekStart} onChange={(weekStart) => set({ weekStart })} options={[{ value: "monday", label: "Monday" }, { value: "sunday", label: "Sunday" }]} />
        </div>
      </Card>

      <h2 className="mt-7 mb-2.5 text-sm font-medium">Your data</h2>
      <Card className="grid gap-3 p-4">
        <p className="text-sm text-muted-foreground">{cloudEnabled ? "Your work saves to your account. A backup file is still handy to keep." : "Everything is saved in this browser only. Download a backup now and then, so clearing your browser doesn't lose your work."}</p>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={download}><Download />Download backup</Button>
          <Button variant="outline" onClick={() => file.current?.click()}><Upload />Restore a backup</Button>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Backup file" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = "" }} />
          <Button variant="destructive" onClick={() => setResetting(true)}><RotateCcw />Clear everything</Button>
        </div>
      </Card>

      <h2 className="mt-7 mb-2.5 text-sm font-medium text-destructive">Danger zone</h2>
      <DeleteAccount />

      <Panel
        open={resetting}
        onOpenChange={setResetting}
        title="Clear everything?"
        description="This deletes your brands, ideas, pieces, posts and reminders, here and in your account. Your profile stays. Download a backup first if you might want them back."
        footer={<><Button variant="outline" onClick={() => setResetting(false)}>Keep my work</Button><Button variant="destructive" onClick={() => { const keep = stored; resetData(); updateMe(keep); setResetting(false); toast("Everything cleared.") }}>Clear everything</Button></>}
      >
        <span />
      </Panel>
    </div>
  )
}

