import { cn } from "@/lib/utils"

type Div = React.HTMLAttributes<HTMLDivElement>

/** 1 → 2 → 3 columns for piece and post cards. */
export const CardGrid = ({ className, ...p }: Div) => <div className={cn("grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3", className)} {...p} />

/** Pinterest-style columns for idea cards: 2 → 3 → 4. */
export const MasonryGrid = ({ className, ...p }: Div) => <div className={cn("columns-2 gap-3 md:columns-3 md:gap-3.5 lg:columns-4 [&>*]:mb-3 md:[&>*]:mb-3.5", className)} {...p} />

/** Sideways scrolling row on phones; turns into a grid from `lg` when `gridFrom` is set. */
export function Rail({ className, itemWidth = 240, ...p }: Div & { itemWidth?: number }) {
  return (
    <div
      className={cn("no-scrollbar -mx-4 grid snap-x snap-mandatory auto-cols-[var(--w)] grid-flow-col gap-3 overflow-x-auto px-4 pb-2 [&>*]:snap-start md:mx-0 md:px-0", className)}
      style={{ "--w": `${itemWidth}px` } as React.CSSProperties}
      {...p}
    />
  )
}

/** Three-across tiles that scroll sideways when there are more. */
export const TileRow = ({ className, ...p }: Div) => (
  <div className={cn("no-scrollbar grid auto-cols-[calc((100%-24px)/3)] grid-flow-col gap-3 overflow-x-auto", className)} {...p} />
)
