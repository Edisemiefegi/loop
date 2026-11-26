import { useEffect, useState, useSyncExternalStore } from "react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

/** Android and desktop Chrome hand us this event; we hold on to it until the user taps Install. */
let deferred: BeforeInstallPromptEvent | null = null
const ls = new Set<() => void>()
const emit = () => ls.forEach((l) => l())
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as BeforeInstallPromptEvent; emit() })
  window.addEventListener("appinstalled", () => { deferred = null; emit() })
}

const ua = () => (typeof navigator === "undefined" ? "" : navigator.userAgent)
export const isIOS = () => /iphone|ipad|ipod/i.test(ua()) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
export const isAndroid = () => /android/i.test(ua())
/** iOS only lets Safari add web apps to the home screen. */
export const isIOSNotSafari = () => isIOS() && /crios|fxios|edgios|opios/i.test(ua())
export const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export type InstallState = "installed" | "android" | "ios" | "ios-other-browser" | "desktop" | "unsupported"

/** How (and whether) this device can install Loopee, plus a function to start the Android/desktop prompt. */
export function useInstall() {
  const canPrompt = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => !!deferred)
  const [standalone, setStandalone] = useState(isStandalone)
  useEffect(() => {
    const mq = window.matchMedia("(display-mode: standalone)")
    const on = () => setStandalone(isStandalone())
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  const state: InstallState = standalone ? "installed"
    : isIOS() ? (isIOSNotSafari() ? "ios-other-browser" : "ios")
    : canPrompt ? (isAndroid() ? "android" : "desktop")
    : "unsupported"
  const install = async () => {
    if (!deferred) return false
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    emit()
    return outcome === "accepted"
  }
  return { state, install }
}
