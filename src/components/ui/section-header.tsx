import { Link } from "react-router-dom"
import type { ReactNode } from "react"
import { ChevronRight, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface SectionHeaderProps {
  title: string
  /** Text for the right-hand action, e.g. "See all". */
  actionLabel?: string
  actionIcon?: "more" | "add"
  onAction?: () => void
  href?: string
  extra?: ReactNode
  className?: string
}

export function SectionHeader({ title, actionLabel, actionIcon = "more", onAction, href, extra, className }: SectionHeaderProps) {
  const icon = actionIcon === "add" ? <Plus /> : <ChevronRight />
  const action = actionLabel ? (
    <>
      {actionLabel}
      <span className="grid size-[18px] place-items-center rounded-full bg-primary text-primary-foreground [&_svg]:size-3 [&_svg]:stroke-3">{icon}</span>
    </>
  ) : null
  const cls = "inline-flex items-center gap-1.5 text-[13.5px] font-medium"
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
      {extra}
      {action && href ? <Link to={href} className={cls}>{action}</Link> : null}
      {action && !href ? <button type="button" onClick={onAction} className={cls}>{action}</button> : null}
    </div>
  )
}
