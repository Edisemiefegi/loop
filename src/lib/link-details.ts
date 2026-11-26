import { supabase } from "./supabase"
import { describeLink } from "./links"

export interface LinkDetails {
  url: string
  title?: string
  description?: string
  author?: string
  thumbnail?: string
  video?: string
  siteName?: string
  frameable?: boolean
  hashtags: string[]
}

/**
 * Reads a link's title, description, author, thumbnail and hashtags through the
 * link-preview Edge Function. Without it (or if it fails) returns only what
 * can be told from the link itself.
 */
export async function fetchLinkDetails(raw: string): Promise<LinkDetails & { fromServer: boolean }> {
  const basic = describeLink(raw)
  const fallback = { url: basic?.url ?? raw, siteName: basic?.source, author: basic?.author, hashtags: [], fromServer: false }
  if (!supabase || !basic) return fallback
  try {
    const { data, error } = await supabase.functions.invoke<LinkDetails & { error?: string }>("link-preview", { body: { url: basic.url } })
    if (error || !data || data.error) return fallback
    return { ...data, hashtags: data.hashtags ?? [], fromServer: true }
  } catch {
    return fallback
  }
}

/** Pulls #hashtags out of text. */
export const hashtagsIn = (text: string) => [...new Set((text.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.slice(1)))]
