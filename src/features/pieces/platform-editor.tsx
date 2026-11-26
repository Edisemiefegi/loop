import { useState } from "react"
import { Copy, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Media } from "@/components/ui/media"
import { SelectField, TextAreaField, TextField } from "@/components/forms/inputs"
import { SwitchField } from "@/components/forms/switch-field"
import { TagInput } from "@/components/forms/tag-input"
import { DropZone } from "@/components/forms/drop-zone"
import { platformDefaults, updatePost } from "@/data/actions"
import { PLATFORM_FIELDS, type FieldDef } from "@/lib/content-schema"
import { fileToMedia } from "@/lib/images"
import type { FieldValue, Media as MediaT, Post, PostStatus } from "@/lib/types"

const STATUSES: { value: PostStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "scheduled", label: "Scheduled" },
  { value: "posted", label: "Posted" },
  { value: "skipped", label: "Skipped" },
]

/** Date, status and every field this platform asks for. */
export function PlatformEditor({ post, onRemove }: { post: Post; onRemove: () => void }) {
  const fields: Record<string, FieldValue> = { ...platformDefaults(post.platform), ...(post.caption && !post.fields ? { caption: post.caption, title: post.caption } : {}), ...(post.hashtags && !post.fields ? { hashtags: post.hashtags } : {}), ...post.fields }
  const setField = (id: string, v: FieldValue) => updatePost(post.id, { fields: { ...fields, [id]: v } })
  const defs = PLATFORM_FIELDS[post.platform].filter((d) => !d.only || d.only.includes(String(fields.type)))
  const copyText = () => {
    const tags = ((fields.hashtags || fields.tags) as string[] | undefined) ?? []
    const text = [fields.title, fields.caption, fields.description, tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")].filter((x) => typeof x === "string" && x.trim()).join("\n\n")
    navigator.clipboard.writeText(text).then(() => toast("Copied."), () => toast.error("Copy is blocked here."))
  }

  return (
    <Card className="grid gap-4 p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <TextField label="Date" type="date" value={post.date} onChange={(e) => updatePost(post.id, { date: e.target.value })} />
        <TextField label="Time" type="time" value={post.time ?? ""} onChange={(e) => updatePost(post.id, { time: e.target.value || undefined })} />
        <SelectField label="Status" className="col-span-2 sm:col-span-1" value={post.status} onChange={(e) => updatePost(post.id, { status: e.target.value as PostStatus })} options={STATUSES} />
      </div>
      {post.status === "posted" ? <TextField label="Live link" type="url" placeholder="https://" value={post.url ?? ""} onChange={(e) => updatePost(post.id, { url: e.target.value })} /> : null}
      {defs.map((d) => <FieldInput key={d.id} def={d} value={fields[d.id] ?? null} onChange={(v) => setField(d.id, v)} />)}
      <div className="flex flex-wrap justify-end gap-2.5 pt-1">
        <Button size="sm" variant="destructive" onClick={onRemove}><Trash2 />Remove platform</Button>
        <Button size="sm" variant="outline" onClick={copyText}><Copy />Copy text</Button>
      </div>
    </Card>
  )
}

function FieldInput({ def, value, onChange }: { def: FieldDef; value: FieldValue; onChange: (v: FieldValue) => void }) {
  const [busy, setBusy] = useState(false)
  switch (def.type) {
    case "area":
      return <TextAreaField label={def.label} maxChars={def.max} value={String(value ?? "")} placeholder={def.placeholder} onChange={(e) => onChange(e.target.value)} rows={def.id === "description" ? 3 : 1} />
    case "text":
      return <TextField label={def.max ? `${def.label} (${String(value ?? "").length}/${def.max})` : def.label} value={String(value ?? "")} placeholder={def.placeholder} onChange={(e) => onChange(e.target.value)} />
    case "select":
      return <SelectField label={def.label} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} options={def.options.map((o) => ({ value: o, label: o || "Choose…" }))} />
    case "toggle":
      return <SwitchField label={def.label} checked={!!value} onCheckedChange={onChange} />
    case "tags":
      return <TagInput label={def.label} hash={def.hash} max={def.max} countBy={def.countBy} value={Array.isArray(value) ? value : []} onChange={onChange} />
    case "image": {
      const media = value && typeof value === "object" && !Array.isArray(value) ? (value as MediaT) : null
      return (
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">{def.label}</span>
          {media ? (
            <span className="relative block w-44 overflow-hidden rounded-2xl" style={{ aspectRatio: `${media.width}/${media.height}` }}>
              <Media media={media} />
              <button type="button" aria-label={`Remove ${def.label}`} onClick={() => onChange(null)} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
            </span>
          ) : (
            <DropZone compact multiple={false} busy={busy} label={`Add ${def.label.toLowerCase()}`} onFiles={async ([f]) => { setBusy(true); try { onChange(await fileToMedia(f!)) } catch { toast.error("That image could not be read.") } setBusy(false) }} />
          )}
        </div>
      )
    }
  }
}
