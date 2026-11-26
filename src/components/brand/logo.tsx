import { cn } from "@/lib/utils"

/**
 * Loopee's mark: a looping "l" that ends in a dot, like a post going out and the
 * next idea coming round. It flips with the theme (dark tile in light mode, light tile in dark mode).
 */
export function LogoMark({ size = 40, className, title = "Loopee" }: { size?: number; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={title} className={cn("shrink-0", className)}>
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path d="M17 48C25 44 34 34 34 23C34 16 30.5 13 27.5 13C23.5 13 21 17 21 23C21 36 27 48 37 48C40.5 48 43 46.5 45 44.5" fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" />
      <circle cx="49" cy="39.5" r="3.6" className="fill-primary-foreground" />
    </svg>
  )
}

/** Mark plus the word "loopee". */
export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} title="" />
      <span className="font-semibold tracking-[-0.04em]" style={{ fontSize: size * 0.62 }}>loopee</span>
      <span className="sr-only">Loopee</span>
    </span>
  )
}
