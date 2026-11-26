import { useEffect, useState } from "react"

/** Pretends to load for `ms`, then returns false. Only for demos until real data exists. */
export function useSimulatedLoad(ms = 1200, key: unknown = 0) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
  }, [ms, key])
  return loading
}
