import { Bell, BellOff } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePushNotifications } from "./notifications"
import { IOSSteps } from "./install-prompt"

/** Turn reminder notifications on for this device. */
export function NotificationsCard() {
  const { state, busy, enable, disable } = usePushNotifications()
  return (
    <Card className="grid gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">{state === "on" ? <Bell className="size-5" /> : <BellOff className="size-5 text-muted-foreground" />}</span>
        <div className="grid gap-0.5 text-sm">
          <b className="font-medium">Reminders on this device</b>
          <span className="text-muted-foreground">
            {state === "on" ? "On. You'll get a notification when a reminder is due or a post should go out, even with Loopee closed."
              : state === "denied" ? "Notifications are blocked for Loopee. Allow them in your phone or browser settings, then come back."
              : state === "needs-install" ? "On iPhone, add Loopee to your home screen first, then turn reminders on from inside the app."
              : state === "unsupported" ? "This browser can't show notifications from Loopee."
              : "Get a notification when a reminder is due or a post should go out, even with Loopee closed."}
          </span>
        </div>
      </div>
      {state === "needs-install" ? <IOSSteps /> : null}
      {state === "off" ? <Button loading={busy} onClick={async () => { if (await enable()) toast("Reminders are on for this device.") }}><Bell />Turn on reminders</Button> : null}
      {state === "on" ? <Button variant="outline" loading={busy} onClick={() => void disable()}>Turn off on this device</Button> : null}
    </Card>
  )
}
