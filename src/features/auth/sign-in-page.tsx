import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Segmented } from "@/components/ui/segmented"
import { TextField } from "@/components/forms/inputs"
import { supabase } from "@/lib/supabase"
import { LogoMark } from "@/components/brand/logo"
import { Link } from "react-router-dom"

type Mode = "in" | "up"

export function SignInPage() {
  const [mode, setMode] = useState<Mode>(() => (new URLSearchParams(location.search).get("mode") === "up" ? "up" : "in"))
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  const submit = async () => {
    setError("")
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter your email address.")
    if (password.length < 8) return setError("Use at least 8 characters for the password.")
    setBusy(true)
    const res = mode === "in"
      ? await supabase!.auth.signInWithPassword({ email, password })
      : await supabase!.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } })
    setBusy(false)
    if (res.error) return setError(res.error.message.includes("Invalid login") ? "That email and password don't match." : res.error.message)
    if (mode === "up" && !res.data.session) setSent(true)
  }

  const google = async () => {
    setError("")
    setGoogleBusy(true)
    // Supabase sends people to an error page if Google isn't switched on, so check first
    if (!(await googleEnabled())) {
      setGoogleBusy(false)
      return setError("Google sign-in isn't available yet. Use your email for now.")
    }
    const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/sign-in${location.search}` } })
    if (error) {
      setGoogleBusy(false)
      setError(/provider is not enabled/i.test(error.message) ? "Google sign-in isn't switched on in Supabase yet." : error.message)
    }
    // on success the browser goes to Google, then comes back signed in
  }

  const reset = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter your email first, then tap Forgot password.")
    const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: location.origin })
    if (error) setError(error.message)
    else toast("If that email has an account, a reset link is on its way.")
  }

  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link to="/welcome" aria-label="About Loopee"><LogoMark size={56} className="mx-auto mb-4" /></Link>
          <h1 className="text-[26px] font-semibold tracking-tight">{mode === "in" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Your ideas, content and brands, on every device.</p>
        </div>
        {sent ? (
          <Card className="p-5 text-center text-sm">
            <p className="font-medium">Check your email</p>
            <p className="mt-1.5 text-muted-foreground">We sent a link to {email}. Open it on this device to finish signing up.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => { setSent(false); setMode("in") }}>Back to sign in</Button>
          </Card>
        ) : (
          <Card className="p-5">
            <Button variant="outline" block loading={googleBusy} onClick={() => void google()}>
              {googleBusy ? null : <GoogleMark />}Continue with Google
            </Button>
            <div className="my-5 flex items-center gap-3 text-[12.5px] text-muted-foreground"><span className="h-px flex-1 bg-border" />or use email<span className="h-px flex-1 bg-border" /></div>
            <Segmented label="Sign in or sign up" value={mode} onChange={(m) => { setMode(m); setError("") }} options={[{ value: "in", label: "Sign in" }, { value: "up", label: "Sign up" }]} className="mb-5" />
            <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); void submit() }}>
              <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} error={error || undefined} hint={mode === "up" ? "At least 8 characters." : undefined} />
              <Button type="submit" block loading={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
              {mode === "in" ? <button type="button" onClick={() => void reset()} className="justify-self-center text-[13px] text-muted-foreground underline-offset-2 hover:underline">Forgot password?</button> : null}
            </form>
          </Card>
        )}
      </div>
    </main>
  )
}

/** Asks Supabase whether the Google provider is switched on. */
async function googleEnabled() {
  try {
    const url = import.meta.env.VITE_SUPABASE_URL as string
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
    if (!res.ok) return true // can't tell: let Supabase decide
    const settings = (await res.json()) as { external?: { google?: boolean } }
    return settings.external?.google !== false
  } catch {
    return true
  }
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  )
}
