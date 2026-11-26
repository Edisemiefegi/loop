import { cn } from "@/lib/utils"

/** White rounded surface used everywhere. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-3xl bg-card text-card-foreground shadow-soft", className)} {...props} />
}
