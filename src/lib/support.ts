/** Where people can reach the Loopee team, and where the feedback form falls back to. */
export const SUPPORT_EMAIL = "edisemiefegi@gmail.com"

/** A ready-to-send email, for when feedback can't go through the app. */
export function supportMailto(subject: string, body: string) {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
