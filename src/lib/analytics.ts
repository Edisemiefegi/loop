import type { PostHog } from "posthog-js"

/**
 * Product analytics (PostHog): which steps people reach, so we can see where they drop off.
 * Off unless VITE_POSTHOG_KEY is set. Loaded after the app starts, so it never slows the
 * first screen. Privacy: people are identified by their account id only (never email),
 * nothing they type is recorded, and session replay stays off.
 */
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || "https://eu.i.posthog.com"

/** The events we track. Keep this list short: each one answers a question about the product. */
export type AnalyticsEvent =
  | "signed_up"
  | "brand_created"
  | "piece_created"
  | "post_scheduled"
  | "post_marked_posted"
  | "post_skipped"
  | "calendar_imported"
  | "notifications_enabled"

let ph: PostHog | null = null
let queue: ((p: PostHog) => void)[] = []
const run = (fn: (p: PostHog) => void) => (ph ? fn(ph) : KEY ? queue.push(fn) : undefined)

/** Start analytics (once, at app start). */
export function initAnalytics() {
  if (!KEY || ph || typeof window === "undefined") return
  void import("posthog-js").then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: HOST,
      person_profiles: "identified_only",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
      mask_all_text: true,
      mask_all_element_attributes: true,
    })
    ph = posthog
    for (const fn of queue) fn(posthog)
    queue = []
  }).catch(() => { queue = [] })
}

/** Record that something happened. Props should be counts or labels, never what people typed. */
export function track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>) {
  run((p) => p.capture(event, props))
}

/** Link events to the signed-in account (by id only), or forget it on sign-out. */
export function identify(userId: string | null) {
  run((p) => (userId ? p.identify(userId) : p.reset()))
}
