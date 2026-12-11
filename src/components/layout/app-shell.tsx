import { useEffect, useState } from "react"
import { Outlet, useNavigate } from "react-router-dom"
import { createPiece } from "@/data/actions"
import { ImportPanel, openImport } from "@/features/import/import-panel"
import { Viewer } from "@/components/media/viewer"
import { ProductTour } from "@/features/onboarding/product-tour"
import { BottomNav } from "./bottom-nav"
import { CreateMenu, type CreateKind } from "./create-menu"
import { ReminderPanel } from "@/features/reminders/reminder-panel"

/** Page frame: content column, bottom fade, floating nav, create menu and shared panels. */
export function AppShell() {
  // the landing page uses the long, search-friendly title; inside the app it's just the name
  useEffect(() => { document.title = "Loopee" }, [])
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const pick = (kind: CreateKind) => {
    setCreating(false)
    if (kind === "brand") navigate("/brands")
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
