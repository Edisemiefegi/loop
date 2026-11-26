/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching"
import { NavigationRoute, registerRoute } from "workbox-routing"
import { clientsClaim } from "workbox-core"

declare let self: ServiceWorkerGlobalScope

// Take over straight away when a new version is deployed, so everyone is on the latest app.
self.skipWaiting()
clientsClaim()

// Cache the built app so it opens instantly and works offline.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL("/index.html"), { denylist: [/^\/api\//, /\.[a-z0-9]+$/i] }))

// Reminders sent from the server while Loopee is closed.
self.addEventListener("push", (event) => {
  let data: { title?: string; body?: string; url?: string; tag?: string } = {}
  try { data = event.data?.json() ?? {} } catch { data = { body: event.data?.text() } }
  event.waitUntil(
    self.registration.showNotification(data.title || "Loopee", {
      body: data.body,
      tag: data.tag,
      icon: "/pwa-192x192.png",
      badge: "/pwa-64x64.png",
      data: { url: data.url || "/" },
    }),
  )
})

// Tapping a notification opens Loopee on the right page (or focuses it if it's already open).
self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL((event.notification.data as { url?: string })?.url ?? "/", self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (wins) => {
      const win = wins.find((w) => w.url.startsWith(self.location.origin))
      if (win) { await win.focus(); return win.navigate(url) }
      return self.clients.openWindow(url)
    }),
  )
})
