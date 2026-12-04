import type { ReactNode } from "react"
import { Clapperboard, Flag } from "lucide-react"
import { toast } from "sonner"
import { ReminderRow } from "@/components/cards/reminder-row"
import { clearAgendaItem, deleteReminder, setReminderDone } from "@/data/actions"
import { getData } from "@/data/store"
import { openReminder } from "@/features/reminders/reminder-panel"
import { agendaKey, type AgendaItem } from "@/lib/agenda"
import { EmptyState } from "@/components/feedback/empty-state"

/**
 * Reminders, due pieces and key dates as rows. With `clearable`, each row gets a ✕:
 * reminders are deleted; posts going out and key dates are only hidden from this list.
 */
export function AgendaList({ items, empty = "Nothing due.", emptyHint, emptyAction, clearable }: { items: AgendaItem[]; empty?: string; emptyHint?: string; emptyAction?: ReactNode; clearable?: boolean }) {
  if (!items.length) return <EmptyState art="reminders" compact title={empty} description={emptyHint} action={emptyAction} />
  return (
    <div className="grid gap-2">
      {items.map((i) =>
        i.kind === "reminder" ? (
          <ReminderRow
            key={i.id}
            title={i.title}
            subtitle={i.subtitle}
            late={i.late}
            onDone={() => {
              setReminderDone(i.id, true)
              toast("Done.", { action: { label: "Undo", onClick: () => setReminderDone(i.id, false) } })
            }}
            onOpen={() => openReminder(getData().reminders.find((r) => r.id === i.id))}
            clearLabel="Delete reminder"
            onClear={clearable ? () => { const undo = deleteReminder(i.id); toast("Reminder deleted.", { action: { label: "Undo", onClick: undo } }) } : undefined}
          />
        ) : (
          <ReminderRow
            key={`${i.kind}-${i.id}`}
            icon={i.kind === "due" ? <Clapperboard /> : <Flag />}
            iconColor={i.color}
            title={i.title}
            subtitle={i.subtitle}
            late={i.late}
            href={i.kind === "due" ? `/content/${i.id}` : `/brands/${i.brandId}`}
            clearLabel="Clear from reminders"
            onClear={clearable ? () => { const undo = clearAgendaItem(agendaKey(i)); toast("Cleared from your reminders.", { action: { label: "Undo", onClick: undo } }) } : undefined}
          />
        ),
      )}
    </div>
  )
}
