import { useNavigate } from "react-router-dom"

/**
 * Back to the previous page in Loopee, or to `fallback` when there is none
 * (the app was opened from a share, a notification or a pasted link).
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}
