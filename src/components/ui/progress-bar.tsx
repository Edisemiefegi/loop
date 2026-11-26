import { cn } from "@/lib/utils"

interface ProgressBarProps {
  /** 0 to 1. */
  value: number
  label: string
  /** Optional target marker, 0 to 1. */
  target?: number
  className?: string
}

export function ProgressBar({ value, label, target, className }: ProgressBarProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className={cn("relative h-1.5 rounded-full bg-muted", className)}>
      <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      {target != null ? <span className="absolute -inset-y-1 w-0.5 rounded bg-destructive" style={{ left: `calc(${Math.round(target * 100)}% - 1px)` }} /> : null}
    </div>
  )
}
