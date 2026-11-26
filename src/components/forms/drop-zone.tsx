import { useId, useState } from "react"
import { ImagePlus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/feedback/spinner"

interface DropZoneProps {
  onFiles: (files: File[]) => void
  multiple?: boolean
  compact?: boolean
  label?: string
  /** Shows a spinner while files upload. */
  busy?: boolean
}

/** Drag and drop or click to pick images. Only image files are passed on. */
export function DropZone({ onFiles, multiple = true, compact, label = "Add images", busy }: DropZoneProps) {
  const id = useId()
  const [over, setOver] = useState(false)
  const take = (list: FileList | null) => {
    const files = [...(list ?? [])].filter((f) => f.type.startsWith("image/"))
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }
  return (
    <label
      htmlFor={id}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files) }}
      className={cn(
        "flex cursor-pointer items-center justify-center rounded-2xl border-[1.5px] border-dashed border-border text-center text-[13px] text-muted-foreground transition hover:border-ring has-focus-visible:border-ring",
        compact ? "gap-2 p-3.5" : "flex-col gap-2 p-6",
        over && "border-ring bg-muted",
        busy && "pointer-events-none opacity-70",
      )}
    >
      {busy ? <Spinner className="size-6 text-foreground" label="Uploading" /> : <ImagePlus className={cn("text-foreground", compact ? "size-5" : "size-7")} />}
      {compact ? <span>{busy ? "Uploading…" : label}</span> : (
        <span>{busy ? "Uploading…" : <>Drag & Drop<br />or <u className="text-foreground underline-offset-2">select media</u></>}</span>
      )}
      <input id={id} type="file" accept="image/*" multiple={multiple} className="sr-only" onChange={(e) => { take(e.target.files); e.target.value = "" }} />
    </label>
  )
}
