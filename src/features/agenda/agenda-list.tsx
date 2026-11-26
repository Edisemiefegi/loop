import { CalendarCheck2, Clapperboard, Flag } from "lucide-react"
import { toast } from "sonner"
import { ReminderRow } from "@/components/cards/reminder-row"
import { setReminderDone } from "@/data/actions"
import { getData } from "@/data/store"
import { openReminder } from "@/features/reminders/reminder-panel"
import type { AgendaItem } from "@/lib/agenda"
import { EmptyState } from "@/components/feedback/empty-state"

/** Reminders, due pieces and key dates as rows. */
export function AgendaList({ items, empty = "Nothing due." }: { items: AgendaItem[]; empty?: string }) {
  if (!items.length) return <EmptyState icon={<CalendarCheck2 />} title={empty} className="py-8" />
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
          />
        ),
      )}
    </div>
  )
}
