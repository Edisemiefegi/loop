import { useQuery } from "@tanstack/react-query"

/**
 * True while the app's data is first loading. Today the data is local,
 * so this waits briefly to exercise the loading states; with Supabase
 * it becomes the real first fetch.
 */
export function useInitialLoad() {
  const q = useQuery({
    queryKey: ["initial-load"],
    queryFn: () => new Promise<true>((ok) => setTimeout(() => ok(true), 500)),
    staleTime: Infinity,
  })
  return { loading: q.isPending, error: q.isError, retry: () => q.refetch() }
}
