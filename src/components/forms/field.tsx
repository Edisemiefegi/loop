import { useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Classes shared by every text box, select and textarea. */
export const fieldBox =
  "w-full min-w-0 rounded-[14px] border border-input bg-background px-3 py-2 text-base md:text-[15px] outline-none transition placeholder:text-muted-foreground/75 hover:border-foreground/25 focus:border-foreground/60 focus:bg-card focus:ring-4 focus:ring-foreground/[.06] aria-invalid:border-destructive aria-invalid:focus:ring-destructive/15 disabled:opacity-50"

interface FieldProps {
  label: string
  /** Render prop gets the id and described-by to put on the control. */
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
  hint?: string
  error?: string
  /** Character count, e.g. { used: 42, max: 100 }. */
  count?: { used: number; max: number; unit?: string }
  className?: string
}

/** Label, control, then a hint or error. Handles ids for accessibility. */
export function Field({ label, children, hint, error, count, className }: FieldProps) {
  const id = useId()
  const msgId = `${id}-msg`
  const over = count && count.used > count.max
  return (
    <div className={cn("grid min-w-0 gap-1.5", className)}>
      <div className="flex justify-between gap-2 text-[12.5px] text-muted-foreground">
        <label htmlFor={id}>{label}</label>
        {count ? <span className={cn(over && "text-destructive")}>{count.used}/{count.max}{count.unit ? ` ${count.unit}` : ""}</span> : null}
      </div>
      {children({ id, describedBy: error || hint ? msgId : undefined, invalid: !!error || !!over })}
      {error ? <p id={msgId} className="text-[12.5px] text-destructive">{error}</p> : hint ? <p id={msgId} className="text-[12.5px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
