import { useState } from "react"

/**
 * Like useState, but kept in this browser so a refresh doesn't reset it
 * (a chosen tab or filter chip). Falls back to `initial` if the saved value
 * isn't one of `allowed`, or storage is blocked.
 */
export function useRemembered<T extends string>(key: string, initial: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key) as T | null
      return saved && allowed.includes(saved) ? saved : initial
    } catch {
      return initial
    }
  })
  const set = (v: T) => {
    setValue(v)
    try { localStorage.setItem(key, v) } catch { /* storage blocked */ }
  }
  return [value, set] as const
}
