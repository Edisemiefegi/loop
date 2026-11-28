/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching"
import { NavigationRoute, registerRoute } from "workbox-routing"
import { clientsClaim } from "workbox-core"
import { SHARE_CACHE, sharedFileKey } from "./lib/share-keys"

declare let self: ServiceWorkerGlobalScope

// "Share to Loopee": another app's share sheet posts here. Hold any images in a cache,
// then open the app, which turns it all into an idea (see src/pages/share-target-page.tsx).
// Registered first so it answers before the app routes below.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== "POST" || url.origin !== self.location.origin || url.pathname !== "/share-target") return
  event.respondWith((async () => {
    const next = new URLSearchParams()
    try {
      const form = await event.request.formData()
      for (const k of ["title", "text", "url"]) { const v = form.get(k); if (typeof v === "string" && v.trim()) next.set(k, v) }
      const files = form.getAll("media").filter((f): f is File => f instanceof File && f.type.startsWith("image/")).slice(0, 10)
      await caches.delete(SHARE_CACHE)
      if (files.length) {
        const cache = await caches.open(SHARE_CACHE)
        await Promise.all(files.map((f, i) => cache.put(sharedFileKey(i), new Response(f, { headers: { "Content-Type": f.type, "x-name": encodeURIComponent(f.name) } }))))
        next.set("files", String(files.length))
      }
    } catch { /* unreadable share: open the page anyway, it explains */ }
    return Response.redirect(`/share-target?${next}`, 303)
  })())
})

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
