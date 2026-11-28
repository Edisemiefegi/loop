import { Bell, BriefcaseBusiness, Clapperboard, ClipboardPaste, Import, Lightbulb } from "lucide-react"
import { Panel } from "@/components/ui/panel"

export type CreateKind = "idea" | "paste" | "piece" | "reminder" | "brand" | "import"

const ITEMS = [
  { kind: "idea", icon: Lightbulb, title: "Idea", text: "A thought, link or picture" },
  { kind: "paste", icon: ClipboardPaste, title: "Paste a link", text: "Save the link you just copied" },
  { kind: "piece", icon: Clapperboard, title: "Content", text: "Something you will make and post" },
  { kind: "reminder", icon: Bell, title: "Reminder", text: "A nudge on a date" },
  { kind: "brand", icon: BriefcaseBusiness, title: "Brand", text: "A client or your own channel" },
  { kind: "import", icon: Import, title: "Import content", text: "A content calendar from CSV, Excel, PDF or text" },
] as const

export function CreateMenu({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: (k: CreateKind) => void }) {
  return (
    <Panel open={open} onOpenChange={onOpenChange} title="Create">
      <div className="grid grid-cols-2 gap-2.5">
        {ITEMS.map(({ kind, icon: Icon, title, text }) => (
          <button key={kind} type="button" onClick={() => onPick(kind)} className="grid content-start gap-1.5 rounded-[20px] last:odd:col-span-2 bg-card p-4 text-left shadow-soft transition hover:bg-muted">
            <Icon className="mb-1 size-6" strokeWidth={1.8} />
            <span className="font-semibold">{title}</span>
            <span className="text-[12.5px] text-muted-foreground">{text}</span>
          </button>
        ))}
      </div>
    </Panel>
  )
}
