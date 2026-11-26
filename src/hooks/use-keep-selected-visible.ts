import { useEffect, useRef } from "react"

/**
 * For sideways-scrolling rows of chips or tabs: whenever the selected one changes,
 * glide the row so it sits in the middle and stays fully visible. Only the row
 * moves, never the page.
 */
export function useKeepSelectedVisible<T extends HTMLElement>(value: unknown) {
  const ref = useRef<T>(null)
  const first = useRef(true)
  useEffect(() => {
    const row = ref.current
    const el = row?.querySelector<HTMLElement>('[aria-pressed="true"], [aria-selected="true"], [aria-checked="true"]')
    if (!row || !el || row.scrollWidth <= row.clientWidth) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const left = el.offsetLeft - row.offsetLeft - (row.clientWidth - el.offsetWidth) / 2
    row.scrollTo({ left: Math.max(0, left), behavior: first.current || reduce ? "auto" : "smooth" })
    first.current = false
  }, [value])
  return ref
}
