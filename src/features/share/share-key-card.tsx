import { useEffect, useState } from "react"
import { Copy, KeyRound, Share } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { supabase } from "@/lib/supabase"

/** The "Save to Loopee" iPhone Shortcut, shared from iCloud. Set once it's made. */
const SHORTCUT_URL = (import.meta.env.VITE_SHORTCUT_URL as string | undefined) || ""

type KeyInfo = { created_at: string; last_used_at: string | null }

const makeKey = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return `lp_${btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`
}
const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((x) => x.toString(16).padStart(2, "0")).join("")
const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" })

/**
 * Profile → Share from iPhone. iPhones don't list web apps in the share sheet, so a
 * Shortcut does it instead; it needs this personal key to know whose Ideas to add to.
 * Only the key's hash is stored, so the key is shown once, right after it's made.
 */
export function ShareKeyCard() {
  const [info, setInfo] = useState<KeyInfo | null | undefined>(undefined)
  const [fresh, setFresh] = useState("")
  const [busy, setBusy] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    if (!supabase) return
    void supabase.from("share_keys").select("created_at, last_used_at").maybeSingle().then(({ data, error }) => {
      if (error) { setUnavailable(true); return }
      setInfo(data as KeyInfo | null)
    })
  }, [])

  if (!supabase || unavailable) return null

  const create = async () => {
    setBusy(true)
    const key = makeKey()
    const { data: user } = await supabase!.auth.getUser()
    const { error } = await supabase!.from("share_keys").upsert({ user_id: user.user?.id, key_hash: await sha256(key), created_at: new Date().toISOString(), last_used_at: null })
    setBusy(false)
    if (error) return toast.error("Couldn't make a key. Try again.")
    setFresh(key)
    setInfo({ created_at: new Date().toISOString(), last_used_at: null })
    void copy(key)
  }
  const turnOff = async () => {
    setBusy(true)
    const { error } = await supabase!.from("share_keys").delete().not("user_id", "is", null)
    setBusy(false)
    if (error) return toast.error("Couldn't turn it off. Try again.")
    setFresh("")
    setInfo(null)
    toast("Share key removed. The Shortcut stops working until you make a new one.")
  }
  const copy = (key: string) => navigator.clipboard.writeText(key).then(() => toast("Key copied. Paste it into the Shortcut."), () => toast("Press and hold the key to copy it."))

  return (
    <Card className="grid gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><Share className="size-5" /></span>
        <div className="grid gap-0.5 text-sm">
          <b className="font-medium">Share from iPhone</b>
          <span className="text-muted-foreground">
            Save links, captions and screenshots from any app with <b className="font-medium text-foreground">Share → Save to Loopee</b>. They land in Ideas, even with Loopee closed.
          </span>
        </div>
      </div>

      {fresh ? (
        <div className="grid gap-2 rounded-2xl bg-muted p-3">
          <span className="text-[12.5px] text-muted-foreground">Your share key. Copy it now: it's only shown once.</span>
          <code className="select-all break-all rounded-xl bg-card px-3 py-2 font-mono text-[13px]">{fresh}</code>
          <Button size="sm" variant="outline" onClick={() => void copy(fresh)}><Copy />Copy key</Button>
        </div>
      ) : info ? (
        <p className="text-[13px] text-muted-foreground">
          Key made {day(info.created_at)}{info.last_used_at ? `, last used ${day(info.last_used_at)}` : ", not used yet"}. Lost it? Make a new one; the old one stops working.
        </p>
      ) : null}

      {info !== undefined ? (
        <ol className="grid list-decimal gap-1 pl-5 text-[13px] text-muted-foreground">
          <li>{SHORTCUT_URL ? <>On your iPhone, tap <b className="font-medium text-foreground">Get the Shortcut</b> and add it.</> : <>Add the <b className="font-medium text-foreground">Save to Loopee</b> Shortcut on your iPhone.</>}</li>
          <li>When it asks, paste your share key.</li>
          <li>In TikTok, Instagram, Safari or Photos, tap Share, then <b className="font-medium text-foreground">Save to Loopee</b>.</li>
        </ol>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {SHORTCUT_URL ? <a href={SHORTCUT_URL} target="_blank" rel="noreferrer" className={buttonVariants()}><Share />Get the Shortcut</a> : null}
        {info === undefined ? null : (
          <Button variant={SHORTCUT_URL ? "outline" : "default"} loading={busy} onClick={() => void create()}><KeyRound />{info ? "Make a new key" : "Make my share key"}</Button>
        )}
        {info ? <Button variant="ghost" disabled={busy} onClick={() => void turnOff()}>Turn off</Button> : null}
      </div>
    </Card>
  )
}
