import { Card } from "@/components/ui/card"
import { SwitchField } from "@/components/forms/switch-field"
import { updateMe } from "@/data/actions"
import { useData, type Me } from "@/data/store"

type Prefs = NonNullable<Me["notify"]>
type Key = Exclude<keyof Prefs, "quiet">

const ITEMS: [Key, string, string][] = [
  ["post", "Time to post", "When a post is due to go out"],
  ["reminders", "Reminders you set", "At the time you picked"],
  ["missed", "Missed posts", "Next morning, if something didn't go out"],
  ["monday", "Weekly plan", "Start of the week, 9:00: what's planned and any gaps"],
  ["friday", "Friday wrap-up", "Friday, 17:00: what went out and how it did"],
]

/** Profile → choose which notifications Loopee sends, and quiet hours. Saved to the profile, so every device follows it. */
export function NotificationPrefs() {
  const prefs = useData((d) => d.me.notify) ?? {}
  const set = (patch: Partial<Prefs>) => updateMe({ notify: { ...prefs, ...patch } })
  const quiet = prefs.quiet ?? null
  const time = "h-9 rounded-xl border border-input bg-background px-2.5 text-sm outline-none focus:border-foreground/60"
  return (
    <Card className="grid gap-4 p-4">
      <div className="grid gap-0.5">
        <b className="text-sm font-medium">What to send</b>
        <span className="text-[12.5px] text-muted-foreground">Applies on every device where reminders are on.</span>
      </div>
      {ITEMS.map(([key, label, description]) => (
        <SwitchField key={key} label={label} description={description} checked={prefs[key] !== false} onCheckedChange={(on) => set({ [key]: on })} />
      ))}
      <div className="grid gap-2.5 border-t border-border pt-4">
        <SwitchField label="Quiet hours" description="Hold notifications overnight and send them when quiet hours end" checked={!!quiet} onCheckedChange={(on) => set({ quiet: on ? { from: "22:00", to: "08:00" } : null })} />
        {quiet ? (
          <div className="flex items-center gap-2 text-sm">
            <input type="time" aria-label="Quiet from" value={quiet.from} onChange={(e) => e.target.value && set({ quiet: { ...quiet, from: e.target.value } })} className={time} />
            <span className="text-muted-foreground">to</span>
            <input type="time" aria-label="Quiet until" value={quiet.to} onChange={(e) => e.target.value && set({ quiet: { ...quiet, to: e.target.value } })} className={time} />
          </div>
        ) : null}
      </div>
    </Card>
  )
}
