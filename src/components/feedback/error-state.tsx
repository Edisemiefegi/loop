import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Shown when loading fails; offers a retry. */
export function ErrorState({ message = "Something went wrong while loading.", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-3xl bg-card px-6 py-10 text-center shadow-soft">
      <div className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive"><CircleAlert className="size-6" /></div>
      <p className="text-sm text-muted-foreground">{message}</p>
      {onRetry ? <Button size="sm" variant="outline" onClick={onRetry}>Try again</Button> : null}
    </div>
  )
}
