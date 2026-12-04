import { Link } from "react-router-dom"
import type { ReactNode } from "react"
import { Check, X } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface ReminderRowProps {
  title: string
  subtitle: string
  /** Icon tile on the left (due work, key dates). Omit to show a tick circle instead. */
  icon?: ReactNode
  iconColor?: string
  late?: boolean
  onDone?: () => void
  onOpen?: () => void
  href?: string
  /** Shows a small ✕ on the right: delete a reminder, or clear the item from the list. */
  onClear?: () => void
  clearLabel?: string
}

/** One row in Reminders: a reminder, due piece or key date. */
export function ReminderRow({ title, subtitle, icon, iconColor, late, onDone, onOpen, href, onClear, clearLabel }: ReminderRowProps) {
  const body = (
    <span className="grid min-w-0 flex-1 gap-0.5 text-left">
      <b className="truncate font-medium">{title}</b>
      <small className={cn("text-[13px] text-muted-foreground", late && "text-destructive")}>{subtitle}</small>
    </span>
  )
  return (
    <div className="flex items-center gap-3 rounded-[18px] bg-card px-3.5 py-3 shadow-soft">
      {icon ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-muted [&_svg]:size-5" style={{ color: iconColor }}>{icon}</span>
      ) : (
        <button type="button" aria-label={`Mark done: ${title}`} onClick={onDone} className="group grid size-[26px] shrink-0 place-items-center rounded-full border-2 border-border hover:border-foreground">
          <Check className="size-3.5 opacity-0 group-hover:opacity-60" />
        </button>
      )}
      {href ? <Link to={href} className="flex min-w-0 flex-1">{body}</Link> : <button type="button" onClick={onOpen} className="flex min-w-0 flex-1">{body}</button>}
      {onClear ? (
        <button type="button" aria-label={clearLabel ?? `Clear ${title}`} title={clearLabel} onClick={onClear} className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

export function ReminderRowSkeleton() {
  return (
    <div aria-hidden className="flex items-center gap-3 rounded-[18px] bg-card px-3.5 py-3 shadow-soft">
      <Skeleton className="size-11 rounded-[14px]" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-3/5 rounded-full" />
        <Skeleton className="h-3 w-1/3 rounded-full" />
      </div>
    </div>
  )
}
