import type { ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "@/lib/utils"

type IconButtonProps = ButtonPrimitive.Props & {
  /** Required: icon buttons have no visible text. */
  label: string
  icon: ReactNode
  variant?: "default" | "dark" | "glass" | "plain"
  size?: "sm" | "md"
  /** Small number shown on the corner, e.g. active filters. */
  badge?: number
}

const variants = {
  default: "bg-card text-foreground shadow-soft hover:bg-muted",
  dark: "bg-primary text-primary-foreground hover:bg-primary/85",
  glass: "bg-glass text-foreground backdrop-blur-md shadow-soft",
  plain: "text-muted-foreground hover:bg-muted hover:text-foreground",
}

export function IconButton({ label, icon, variant = "default", size = "md", badge, className, ...props }: IconButtonProps) {
  return (
    <ButtonPrimitive
      aria-label={badge ? `${label}, ${badge} on` : label}
      title={label}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full transition outline-none focus-visible:ring-3 focus-visible:ring-ring/30 active:scale-95 disabled:opacity-50 [&_svg]:size-5",
        size === "md" ? "size-11" : "size-8 [&_svg]:size-4",
        variants[variant],
        className,
      )}
      {...props}
    >
      {icon}
      {badge ? (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-background bg-primary px-1 text-[10.5px] font-semibold text-primary-foreground">
          {badge}
        </span>
      ) : null}
    </ButtonPrimitive>
  )
}
