import { useQuery } from "@tanstack/react-query"
import { cloudEnabled } from "@/lib/supabase"
import { useSyncStatus } from "./sync"

/**
 * True while the app's data is first loading: the first pull from Supabase
 * when signed in, or a short pause in this-browser-only mode.
 */
export function useInitialLoad() {
  const sync = useSyncStatus()
  const q = useQuery({
    queryKey: ["initial-load"],
    queryFn: () => new Promise<true>((ok) => setTimeout(() => ok(true), cloudEnabled ? 0 : 400)),
    staleTime: Infinity,
  })
  return { loading: q.isPending || sync === "loading", error: q.isError, retry: () => q.refetch() }
}
