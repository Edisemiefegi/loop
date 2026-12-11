import { useEffect, useState } from "react"
import { identify, track } from "@/lib/analytics"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import { startSync, stopSync } from "@/data/sync"

/** Tracks the signed-in session and starts or stops syncing with it. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(!supabase)
  useEffect(() => {
    if (!supabase) return
    let current: string | undefined
    const apply = (s: Session | null) => {
      setSession(s)
      setReady(true)
      const id = s?.user.id
      if (id === current) return
      current = id
      identify(id ?? null)
      if (id) void startSync(id)
      else stopSync()
      // a brand-new account (created in the last 10 minutes) counts once as a sign-up
      if (id && s && Date.now() - new Date(s.user.created_at).getTime() < 10 * 60_000) {
        try {
          if (!localStorage.getItem(`loopee-signup-${id}`)) { track("signed_up"); localStorage.setItem(`loopee-signup-${id}`, "1") }
        } catch { /* storage blocked */ }
      }
    }
    supabase.auth.getSession().then(({ data }) => apply(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => apply(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return { session, ready }
}
