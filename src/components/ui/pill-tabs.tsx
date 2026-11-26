import { cn } from "@/lib/utils"
import { useKeepSelectedVisible } from "@/hooks/use-keep-selected-visible"

interface PillTabsProps<T extends string> {
  label: string
  tabs: { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/** Tabs inside one white pill, e.g. Upcoming 4 · Drafts 2 · Feed view. */
export function PillTabs<T extends string>({ label, tabs, value, onChange, className }: PillTabsProps<T>) {
  const ref = useKeepSelectedVisible<HTMLDivElement>(value)
  return (
    <div ref={ref} role="tablist" aria-label={label} className={cn("no-scrollbar mx-auto flex w-max max-w-full gap-1 overflow-x-auto rounded-full bg-card p-1.5 shadow-soft", className)}>
      {tabs.map((t) => {
        const on = t.value === value
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm sm:gap-2 sm:px-4 font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
              on ? "bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {t.label}
            {t.count != null ? (
              <span className={cn("grid size-5 place-items-center rounded-full text-[11px]", on ? "bg-primary-foreground text-primary" : "bg-muted")}>{t.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
