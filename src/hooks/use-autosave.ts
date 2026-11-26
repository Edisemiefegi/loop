import { useEffect, useRef, useState } from "react"
import type { SaveState } from "@/components/feedback/save-status"

/** Saves `value` a moment after it stops changing, and reports Saving / Saved / Could not save. */
export function useAutosave<T>(value: T, save: (v: T) => void, delay = 500) {
  const [state, setState] = useState<SaveState>("idle")
  const last = useRef(JSON.stringify(value))
  const saveRef = useRef(save)
  useEffect(() => { saveRef.current = save })
  useEffect(() => {
    const json = JSON.stringify(value)
    if (json === last.current) return // nothing changed since the last save (or since opening)
    setState("saving")
    const t = setTimeout(() => {
      try { saveRef.current(value); last.current = json; setState("saved") } catch { setState("error") }
    }, delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return state
}
