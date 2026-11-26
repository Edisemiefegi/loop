import { Check, CloudOff } from "lucide-react"
import { Spinner } from "./spinner"
import { cn } from "@/lib/utils"

export type SaveState = "idle" | "saving" | "saved" | "error"

/** Small "Saving… / Saved / Could not save" indicator for editors. */
export function SaveStatus({ state, className }: { state: SaveState; className?: string }) {
  if (state === "idle") return null
  return (
    <span role="status" className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", state === "error" && "text-destructive", className)}>
      {state === "saving" && <><Spinner className="size-3.5" label="Saving" />Saving…</>}
      {state === "saved" && <><Check className="size-3.5" />Saved</>}
      {state === "error" && <><CloudOff className="size-3.5" />Could not save</>}
    </span>
  )
}
