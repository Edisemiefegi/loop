import { createContext, useContext, type ReactNode } from "react"
import { Navigate, Outlet, useLocation, useSearchParams } from "react-router-dom"
import type { Session } from "@supabase/supabase-js"
import { PageLoader } from "@/components/feedback/spinner"
import { cloudEnabled } from "@/lib/supabase"
import { useSession } from "./session"
import { SignInPage } from "./sign-in-page"

type AuthState = { session: Session | null; ready: boolean }
const AuthContext = createContext<AuthState>({ session: null, ready: true })
export const useCurrentSession = () => useContext(AuthContext).session

/** Tracks the session for the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useSession()
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

/** Protects the app's pages: signed-out people go to /sign-in, then come back. Without Supabase keys everyone is let in. */
export function RequireAuth() {
  const { session, ready } = useContext(AuthContext)
  const location = useLocation()
  if (!cloudEnabled) return <Outlet />
  if (!ready) return <PageLoader label="Opening Loopee" />
  // signed-out visitors to the front door see the landing page; deep links go to sign-in and come back
  if (!session) return <Navigate to={location.pathname === "/" ? "/welcome" : `/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <Outlet />
}

/** /sign-in: the sign-in page, or straight on to the app when already signed in. */
export function SignInRoute() {
  const { session, ready } = useContext(AuthContext)
  const [params] = useSearchParams()
  const next = params.get("next")
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/"
  if (!cloudEnabled) return <Navigate to="/" replace />
  if (!ready) return <PageLoader label="Opening Loopee" />
  if (session) return <Navigate to={safeNext} replace />
  return <SignInPage />
}
