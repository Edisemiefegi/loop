import type { ReactNode } from "react"
import { useKeepSelectedVisible } from "@/hooks/use-keep-selected-visible"
import { cn } from "@/lib/utils"

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  count?: number
  /** Colour dot before the label, e.g. a brand colour. */
  dot?: string
  icon?: ReactNode
}

export function Chip({ selected, count, dot, icon, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-40 [&_svg]:size-4",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted",
        className,
      )}
      {...props}
    >
      {dot ? <span className="size-2.5 rounded-full" style={{ background: dot }} /> : null}
      {icon}
      {children}
      {count != null ? (
        <span className={cn("grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs", selected ? "bg-primary-foreground text-primary" : "bg-muted")}>
          {count}
        </span>
      ) : null}
    </button>
  )
}

export interface ChipOption<T extends string> {
  value: T
  label: string
  count?: number
  dot?: string
}

interface ChipGroupProps<T extends string> {
  label: string
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  /** "scroll" keeps one line that scrolls sideways; "wrap" wraps lines. */
  layout?: "scroll" | "wrap"
  /** "sm" for secondary filters under tabs. */
  size?: "md" | "sm"
  className?: string
}

/** Single-choice set of chips (filters, kinds, stages). */
export function ChipGroup<T extends string>({ label, options, value, onChange, layout = "scroll", size = "md", className }: ChipGroupProps<T>) {
  const ref = useKeepSelectedVisible<HTMLDivElement>(value)
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn("flex gap-2", layout === "wrap" ? "flex-wrap" : "no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0", className)}
    >
      {options.map((o) => (
        <Chip key={o.value} selected={o.value === value} count={o.count} dot={o.dot} onClick={() => onChange(o.value)} className={size === "sm" ? "h-8 gap-1.5 px-3 text-[13px] [&>span:last-child]:h-[18px] [&>span:last-child]:min-w-[18px] [&>span:last-child]:text-[11px]" : undefined}>
          {o.label}
        </Chip>
      ))}
    </div>
  )
}
