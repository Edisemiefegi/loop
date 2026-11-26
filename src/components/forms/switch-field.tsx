import { useId } from "react"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

interface SwitchFieldProps {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  description?: string
  className?: string
}

export function SwitchField({ label, checked, onCheckedChange, description, className }: SwitchFieldProps) {
  const id = useId()
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <label htmlFor={id} className="grid gap-0.5 text-sm">
        {label}
        {description ? <span className="text-[12.5px] text-muted-foreground">{description}</span> : null}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} className="data-[size=default]:h-7 data-[size=default]:w-12 [&>span]:group-data-[size=default]/switch:size-6" />
    </div>
  )
}
