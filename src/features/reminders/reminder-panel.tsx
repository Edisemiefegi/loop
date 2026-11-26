import { useEffect, useState, useSyncExternalStore } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { deleteReminder, saveReminder } from "@/data/actions"
import { todayISO, whenLabel } from "@/lib/dates"
import type { Reminder } from "@/lib/types"

/** Open from anywhere: openReminder() for a new one, openReminder(r) to edit. */
type Target = { reminder?: Reminder; date?: string } | null
let target: Target = null
const ls = new Set<() => void>()
const set = (t: Target) => { target = t; ls.forEach((l) => l()) }
export const openReminder = (reminder?: Reminder, date?: string) => set({ reminder, date })

export function ReminderPanel() {
  const t = useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => target)
  const [text, setText] = useState("")
  const [date, setDate] = useState(todayISO())
  const [time, setTime] = useState("")
  const [error, setError] = useState("")
  useEffect(() => {
    if (!t) return
    setText(t.reminder?.text ?? "")
    setDate(t.reminder?.date ?? t.date ?? todayISO())
    setTime(t.reminder?.time ?? "")
    setError("")
  }, [t])
  const editing = t?.reminder
  const submit = () => {
    if (!text.trim()) return setError("Write what to remember.")
    saveReminder({ id: editing?.id, text: text.trim(), date: date || todayISO(), time: time || undefined })
    set(null)
    toast(`Reminder set for ${whenLabel(date || todayISO(), time || undefined)}.`)
  }
  return (
    <Panel
      open={!!t}
      onOpenChange={(o) => !o && set(null)}
      title={editing ? "Reminder" : "Set reminder"}
      footer={
        <>
          {editing ? <Button variant="destructive" onClick={() => { deleteReminder(editing.id); set(null); toast("Reminder deleted.") }}>Delete</Button> : null}
          <Button onClick={submit}>Save</Button>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <TextField label="What" placeholder="Send the cut for approval" value={text} onChange={(e) => setText(e.target.value)} error={error} autoFocus />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <TextField label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </form>
    </Panel>
  )
}
