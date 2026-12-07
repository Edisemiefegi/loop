import { useRouteError } from "react-router-dom"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ErrorState } from "@/components/feedback/error-state"

/**
 * Shown when a page fails instead of a blank screen. After a new deploy, a page left
 * open can ask for a file that no longer exists; that case reloads once by itself.
 */
export function RouteError() {
  const error = useRouteError() as { message?: string } | undefined
  const stale = /dynamically imported module|Importing a module script failed|Failed to fetch dynamically|error loading dynamically/i.test(error?.message ?? "")
  if (stale) {
    try {
      if (!sessionStorage.getItem("loopee-reloaded")) {
        sessionStorage.setItem("loopee-reloaded", "1")
        location.reload()
        return null
      }
    } catch { /* storage blocked: show the message instead */ }
  }
  console.error(error)
  return (
    <div className="mx-auto grid min-h-[70svh] max-w-md place-items-center px-4">
      <div className="grid gap-3">
        <ErrorState message={stale ? "Loopee was updated. Reload to get the new version." : "Something went wrong on this page. Your work is saved."} />
        <Button variant="outline" onClick={() => { try { sessionStorage.removeItem("loopee-reloaded") } catch { /* ignore */ } location.reload() }}><RotateCcw />Reload</Button>
      </div>
    </div>
  )
}
