import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { IconButton } from "./icon-button"

interface PageHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, onBack, actions }: PageHeaderProps) {
  return (
    <header className="mb-5">
      {onBack ? <IconButton label="Back" icon={<ArrowLeft />} onClick={onBack} className="mb-4" /> : null}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex gap-2">{actions}</div> : null}
      </div>
    </header>
  )
}
