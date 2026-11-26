import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { EmptyArt, type EmptyArtName } from "./empty-art"

interface EmptyStateProps {
  /** A small illustration; or pass `icon` for a simple icon tile. */
  art?: EmptyArtName
  icon?: ReactNode
  title: string
  description?: string
  /** One or two buttons. The first is the main one. */
  action?: ReactNode
  /** A short tip under the buttons. */
  hint?: ReactNode
  /** Smaller padding for empty lists inside a page section. */
  compact?: boolean
  className?: string
}

/** An invitation, not an apology: what goes here, and the button that starts it. */
export function EmptyState({ art, icon, title, description, action, hint, compact, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center rounded-3xl bg-card text-center shadow-soft", compact ? "gap-1.5 px-5 py-7" : "gap-2 px-6 py-10", className)}>
      {art ? <EmptyArt name={art} className={cn("mb-3", compact && "mb-1 h-16")} /> : null}
      {!art && icon ? <div className="mb-1 grid size-12 place-items-center rounded-2xl bg-muted [&_svg]:size-6">{icon}</div> : null}
      <p className={cn("font-semibold tracking-tight", compact ? "text-[15px]" : "text-[17px]")}>{title}</p>
      {description ? <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div> : null}
      {hint ? <p className="mt-2 max-w-xs text-[12.5px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
