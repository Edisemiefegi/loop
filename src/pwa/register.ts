import { registerSW } from "virtual:pwa-register"
import { toast } from "sonner"

/**
 * Registers the service worker and keeps the app current: it checks for a new
 * deploy every minute and whenever the app comes back to the screen, then reloads
 * onto it. Your work is saved continuously, so a reload loses nothing.
 */
export function registerPWA() {
  if (!("serviceWorker" in navigator)) return
  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_url, reg) {
      if (!reg) return
      const check = () => { if (navigator.onLine) void reg.update() }
      setInterval(check, 60_000)
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check() })
    },
    onNeedRefresh() {
      toast("Loopee was updated.")
      void updateSW(true)
    },
  })
}
