import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export function Spinner({ className, label = "Loading" }: { className?: string; label?: string }) {
  return <LoaderCircle role="status" aria-label={label} className={cn("size-5 animate-spin text-current", className)} />
}

/** Centered spinner for a whole page or panel while it loads. */
export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center text-muted-foreground">
      <div className="flex flex-col items-center gap-3 text-sm">
        <Spinner className="size-6" label={label} />
        <span>{label}…</span>
      </div>
    </div>
  )
}
