import { useQuery } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import type { AutoStats } from "@/lib/insights"
import type { Results } from "@/lib/types"

/**
 * Numbers fetched automatically in the cloud (YouTube for now), by post id.
 * The fetch-stats function writes them to the post_stats table; this only reads.
 * Empty when signed out, offline, or before that table exists.
 */
export function useAutoStats(): AutoStats {
  const q = useQuery({
    queryKey: ["post-stats"],
    enabled: !!supabase,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase!.from("post_stats").select("post_id, data")
      if (error) return {}
      return Object.fromEntries((data ?? []).map((r: { post_id: string; data: Results }) => [r.post_id, r.data])) as AutoStats
    },
  })
  return q.data ?? {}
}

/** One YouTube video's views, likes and comments, for the results form. Nothing is saved. */
export async function fetchYouTubeNumbers(url: string): Promise<{ ok: true; results: Results } | { ok: false; message: string }> {
  if (!supabase) return { ok: false, message: "Sign in to get numbers automatically." }
  const { data, error } = await supabase.functions.invoke<{ results?: Results; error?: string }>("fetch-stats", { body: { url } })
  if (error) {
    const notThere = /404|not found/i.test(`${(error as { context?: { status?: number } }).context?.status ?? ""} ${error.message}`)
    return { ok: false, message: notThere ? "Automatic YouTube numbers aren't set up yet. Type them in for now." : "Couldn't reach YouTube. Try again." }
  }
  if (data?.error || !data?.results) return { ok: false, message: data?.error ?? "Couldn't get numbers for that video." }
  return { ok: true, results: data.results }
}
