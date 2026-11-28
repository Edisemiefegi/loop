import { pasteLink } from "@/features/share/paste-link"
import { useFillSharedIdeas } from "@/features/share/use-fill-shared-ideas"
import { useState } from "react"
import { Outlet, useNavigate } from "react-router-dom"
import { createPiece } from "@/data/actions"
import { ImportPanel, openImport } from "@/features/import/import-panel"
import { Viewer } from "@/components/media/viewer"
import { ProductTour } from "@/features/onboarding/product-tour"
import { BottomNav } from "./bottom-nav"
import { CreateMenu, type CreateKind } from "./create-menu"
import { ReminderPanel, openReminder } from "@/features/reminders/reminder-panel"

/** Page frame: content column, bottom fade, floating nav, create menu and shared panels. */
export function AppShell() {
  useFillSharedIdeas()
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const pick = (kind: CreateKind) => {
    // read the clipboard first, while it still counts as part of the tap
    if (kind === "paste") { void pasteLink((to) => navigate(to)); setCreating(false); return }
    setCreating(false)
    if (kind === "reminder") openReminder()
    else if (kind === "brand") navigate("/brands")
    else if (kind === "idea") navigate("/ideas/new")
    else if (kind === "import") openImport()
    else navigate(`/content/${createPiece().id}`)
  }
  return (
    <div className="min-h-svh">
      <main className="mx-auto max-w-[1180px] px-4 pt-[max(14px,env(safe-area-inset-top))] pb-40 md:px-8 md:pt-8">
        <Outlet />
      </main>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-b from-transparent to-background to-75%" />
      <BottomNav onCreate={() => setCreating(true)} />
      <CreateMenu open={creating} onOpenChange={setCreating} onPick={pick} />
      <ReminderPanel />
      <ImportPanel />
      <Viewer />
      <ProductTour />
    </div>
  )
}
