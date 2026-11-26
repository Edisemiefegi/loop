import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Check, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Media } from "@/components/ui/media"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { DropZone } from "@/components/forms/drop-zone"
import { deleteBrand, updateBrand } from "@/data/actions"
import { BRAND_COLORS } from "@/lib/brand-profile"
import { fileToMedia } from "@/lib/images"
import type { Brand } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Name, colour, logo and delete. Changes apply straight away. */
export function BrandSettings({ brand, open, onOpenChange }: { brand: Brand; open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  return (
    <Panel
      open={open}
      onOpenChange={(o) => { setConfirming(false); onOpenChange(o) }}
      title="Brand settings"
      footer={
        confirming ? (
          <>
            <p className="mr-auto self-center text-[13px] text-muted-foreground">Ideas and pieces stay, without a brand.</p>
            <Button variant="outline" onClick={() => setConfirming(false)}>Keep</Button>
            <Button variant="destructive" onClick={() => { const undo = deleteBrand(brand.id); onOpenChange(false); navigate("/brands"); toast(`${brand.name} deleted.`, { action: { label: "Undo", onClick: undo } }) }}><Trash2 />Delete</Button>
          </>
        ) : (
          <>
            <Button variant="destructive" onClick={() => setConfirming(true)}><Trash2 />Delete brand</Button>
            <Button onClick={() => onOpenChange(false)}>Done</Button>
          </>
        )
      }
    >
      <div className="grid gap-5">
        <TextField label="Name" value={brand.name} onChange={(e) => updateBrand(brand.id, { name: e.target.value })} />
        <div className="grid gap-2">
          <span className="text-[12.5px] text-muted-foreground">Colour</span>
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
            {BRAND_COLORS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={brand.color === c} aria-label={c} onClick={() => updateBrand(brand.id, { color: c })} className={cn("grid size-10 place-items-center rounded-full text-white", brand.color === c && "ring-2 ring-foreground ring-offset-2 ring-offset-background")} style={{ background: c }}>
                {brand.color === c ? <Check className="size-4" /> : null}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <span className="text-[12.5px] text-muted-foreground">Logo</span>
          {brand.logo ? (
            <span className="relative size-24 overflow-hidden rounded-full">
              <Media media={brand.logo} />
              <button type="button" aria-label="Remove logo" onClick={() => updateBrand(brand.id, { logo: undefined })} className="absolute inset-0 m-auto grid size-8 place-items-center rounded-full bg-black/55 text-white"><X className="size-4" /></button>
            </span>
          ) : (
            <DropZone compact multiple={false} busy={busy} label="Add logo" onFiles={async ([f]) => { setBusy(true); try { updateBrand(brand.id, { logo: await fileToMedia(f!, 400) }) } catch { toast.error("That image could not be read.") } setBusy(false) }} />
          )}
        </div>
      </div>
    </Panel>
  )
}
