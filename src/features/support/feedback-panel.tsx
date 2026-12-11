import { useState } from "react"
import { useLocation } from "react-router-dom"
import { CircleCheck, Mail, MessageCircle } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { Panel } from "@/components/ui/panel"
import { TextAreaField } from "@/components/forms/inputs"
import { useCurrentSession } from "@/features/auth/auth-gate"
import { sendFeedback, type FeedbackType } from "@/lib/analytics"
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support"
import { cn } from "@/lib/utils"

const TYPES: [FeedbackType, string][] = [["problem", "Something's broken"], ["idea", "Idea"], ["question", "Question"], ["other", "Other"]]
const PLACEHOLDER: Record<FeedbackType, string> = {
  problem: "What happened, and what did you expect? The calendar's Move to button does nothing when I tap it.",
  idea: "What would make Loopee more useful for you?",
  question: "What would you like to know?",
  other: "Tell us anything.",
}

/** Profile → Help and feedback: a row that opens a short form. Messages go to the Loopee team in PostHog, or by email if that can't be reached. */
export function FeedbackCard() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-3 rounded-3xl bg-card p-4 text-left shadow-soft hover:bg-muted">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><MessageCircle className="size-5" /></span>
        <span className="grid flex-1 text-sm"><b className="font-medium">Help and feedback</b><span className="text-muted-foreground">Report a problem or share an idea.</span></span>
      </button>
      {open ? <FeedbackPanel onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function FeedbackPanel({ onClose }: { onClose: () => void }) {
  const session = useCurrentSession()
  const { pathname } = useLocation()
  const email = session?.user.email
  const [type, setType] = useState<FeedbackType>("problem")
  const [message, setMessage] = useState("")
  const [reply, setReply] = useState(!!email)
  const [state, setState] = useState<"edit" | "sending" | "sent" | "failed">("edit")
  const [error, setError] = useState("")
  const label = TYPES.find(([t]) => t === type)![1]
  const mailto = supportMailto(`Loopee: ${label}`, `${message.trim()}\n\n---\nPage: ${pathname}`)

  const send = async () => {
    if (message.trim().length < 3) return setError("Write a few words first.")
    setState("sending")
    const ok = await sendFeedback({ type, message: message.trim(), page: pathname, replyTo: reply && email ? email : undefined })
    setState(ok ? "sent" : "failed")
  }

  return (
    <Panel
      open
      onOpenChange={(o) => !o && onClose()}
      title={state === "sent" ? "Thanks, it's sent" : "Help and feedback"}
      description={state === "edit" || state === "sending" ? "Read by the Loopee team. Sent with the page you're on and your device type, to help fix problems." : undefined}
      footer={state === "sent" ? <Button onClick={onClose}>Done</Button>
        : state === "failed" ? <><Button variant="outline" onClick={onClose}>Close</Button><a href={mailto} onClick={onClose} className={cn(buttonVariants())}><Mail />Email it instead</a></>
        : <><Button variant="outline" onClick={onClose}>Cancel</Button><Button loading={state === "sending"} onClick={() => void send()}>Send</Button></>}
    >
      {state === "sent" ? (
        <div className="grid justify-items-center gap-2 py-4 text-center">
          <CircleCheck className="size-9 text-success" />
          <p className="max-w-xs text-sm text-muted-foreground">We read every message.{reply && email ? ` If it needs an answer, we'll reply to ${email}.` : ""}</p>
        </div>
      ) : state === "failed" ? (
        <p className="text-sm text-muted-foreground">
          Your message couldn't be sent from this device (an ad blocker or the connection can stop it). Your email app can send it instead, with what you wrote filled in, to <b className="font-medium text-foreground">{SUPPORT_EMAIL}</b>.
        </p>
      ) : (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <span className="text-[12.5px] text-muted-foreground">What's this about?</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Type of feedback">
              {TYPES.map(([t, name]) => <Chip key={t} role="radio" aria-checked={type === t} selected={type === t} onClick={() => setType(t)}>{name}</Chip>)}
            </div>
          </div>
          <TextAreaField label="Your message" rows={5} value={message} maxChars={4000} placeholder={PLACEHOLDER[type]} error={error || undefined} onChange={(e) => { setMessage(e.target.value); setError("") }} />
          {email ? (
            <label className="flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked={reply} onChange={(e) => setReply(e.target.checked)} className="mt-0.5 size-4 accent-primary" />
              <span>You can reply to me at <b className="font-medium">{email}</b></span>
            </label>
          ) : null}
          <p className="text-[12.5px] text-muted-foreground">Prefer email? Write to <a href={mailto} className="underline underline-offset-2">{SUPPORT_EMAIL}</a>.</p>
        </div>
      )}
    </Panel>
  )
}
