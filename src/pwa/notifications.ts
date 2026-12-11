import { useEffect, useState } from "react"
import { track } from "@/lib/analytics"
import { supabase } from "@/lib/supabase"
import { isIOS, isStandalone } from "./install"

const PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export type PushState = "unsupported" | "needs-install" | "denied" | "off" | "on"

const toBytes = (base64: string) => {
  const s = atob((base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}

async function currentSub() {
  const reg = await navigator.serviceWorker?.getRegistration()
  return reg ? reg.pushManager.getSubscription() : null
}

function state(sub: PushSubscription | null): PushState {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !PUBLIC_KEY || !supabase) {
    // iPhones only allow notifications once Loopee is on the home screen
    return isIOS() && !isStandalone() ? "needs-install" : "unsupported"
  }
  if (Notification.permission === "denied") return "denied"
  return sub ? "on" : "off"
}

/** Whether this device gets reminder notifications, and switches to turn them on or off. */
export function usePushNotifications() {
  const [s, setS] = useState<PushState>("off")
  const [busy, setBusy] = useState(false)
  useEffect(() => { void currentSub().then((sub) => setS(state(sub))) }, [])

  const enable = async () => {
    setBusy(true)
    try {
      if ((await Notification.requestPermission()) !== "granted") return setS("denied")
      const reg = await navigator.serviceWorker.ready
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(PUBLIC_KEY!) }))
      const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
      const { error } = await supabase!.from("push_subscriptions").upsert({ endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth, user_agent: navigator.userAgent.slice(0, 200) })
      if (error) throw error
      setS("on")
      track("notifications_enabled")
      return true
    } catch {
      return false
    } finally {
      setBusy(false)
    }
  }

  const disable = async () => {
    setBusy(true)
    const sub = await currentSub()
    if (sub) {
      await supabase?.from("push_subscriptions").delete().eq("endpoint", sub.endpoint)
      await sub.unsubscribe()
    }
    setS("off")
    setBusy(false)
  }

  return { state: s, busy, enable, disable }
}
