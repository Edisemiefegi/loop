import { useState } from "react"
import type { Media as MediaT } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Skeleton } from "./skeleton"

interface MediaProps {
  media?: MediaT
  /** Shown when there is no image: brand colour + text. */
  fallbackColor?: string
  fallbackText?: string
  className?: string
}

/** Image that fades in over a skeleton and falls back to a colour tile. */
export function Media({ media, fallbackColor = "#a1a1aa", fallbackText, className }: MediaProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!media || failed) {
    return (
      <div
        className={cn("grid size-full place-items-center p-4 text-center text-base font-semibold text-white", className)}
        style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${fallbackColor} 55%, white), ${fallbackColor})` }}
      >
        {fallbackText}
      </div>
    )
  }
  return (
    <div className={cn("relative size-full", className)}>
      {!loaded ? <Skeleton className="absolute inset-0 rounded-none" /> : null}
      <img
        src={media.url}
        alt={media.alt ?? ""}
        width={media.width}
        height={media.height}
        loading="lazy"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn("size-full object-cover transition-opacity duration-300", loaded ? "opacity-100" : "opacity-0")}
      />
    </div>
  )
}
