import { cn } from "@/lib/utils"

/** Dark glass label that sits on top of images. */
export function OverlayTag({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex max-w-[65%] items-center gap-1.5 truncate rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md [&_svg]:size-3.5 [&_svg]:shrink-0", className)}
      {...props}
    />
  )
}
