import { cn } from "@/lib/utils"

export function BrandDot({ color, name, className }: { color: string; name?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="size-2 shrink-0 rounded-full" style={{ background: color }} />
      {name}
    </span>
  )
}
