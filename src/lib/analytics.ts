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
  | "feedback_sent"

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

export type FeedbackType = "problem" | "idea" | "question" | "other"

/**
 * Send a message from Help and feedback to PostHog (event `feedback_sent`).
 * Resolves false when it can't get there: analytics off, offline, or PostHog blocked
 * by an ad blocker. The form then offers to email instead, so nothing is lost.
 * The person chose to send this text, so it's the one place typed words are recorded.
 */
export async function sendFeedback(f: { type: FeedbackType; message: string; page: string; replyTo?: string }): Promise<boolean> {
  if (!KEY) return false
  try {
    // ad blockers stop requests to PostHog without telling the page, so check it can be reached first
    await fetch(`${HOST}/decide/?v=3`, { method: "HEAD", mode: "no-cors", cache: "no-store" })
  } catch {
    return false
  }
  if (!ph) initAnalytics()
  for (let i = 0; i < 20 && !ph; i++) await new Promise((r) => setTimeout(r, 150))
  if (!ph) return false
  ph.capture("feedback_sent", { feedback_type: f.type, message: f.message.slice(0, 4000), page: f.page, ...(f.replyTo ? { reply_to: f.replyTo } : {}) }, { send_instantly: true })
  return true
}
