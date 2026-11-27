import { useState, type ReactNode } from "react"
import { ChevronRight, Plus, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Media } from "@/components/ui/media"
import { ProgressBar } from "@/components/ui/progress-bar"
import { TextAreaField, TextField } from "@/components/forms/inputs"
import { DropZone } from "@/components/forms/drop-zone"
import { RowsEditor, splitList } from "@/components/forms/rows-editor"
import { TagInput } from "@/components/forms/tag-input"
import { SaveStatus } from "@/components/feedback/save-status"
import { setBrandDates, updateBrand } from "@/data/actions"
import { useData, type KeyDate } from "@/data/store"
import { useAutosave } from "@/hooks/use-autosave"
import { withProfile, type FullBrand } from "@/lib/brand-profile"
import { filesToMedia } from "@/lib/images"
import { PLATFORMS } from "@/lib/platforms"
import type { Brand } from "@/lib/types"
import { cn } from "@/lib/utils"
import { format, parseISO } from "date-fns"

const VOICE = [
  ["casual", "Formal", "Casual"],
  ["playful", "Serious", "Playful"],
  ["bold", "Gentle", "Bold"],
  ["expert", "Simple", "Expert"],
  ["energy", "Calm", "Lively"],
] as const

const platformOptions = Object.entries(PLATFORMS).map(([value, p]) => ({ value, label: p.name }))

function Section({ id, title, summary, open, onToggle, children }: { id: string; title: string; summary: string; open: boolean; onToggle: (id: string) => void; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <button type="button" aria-expanded={open} aria-controls={`sec-${id}`} onClick={() => onToggle(id)} className="flex w-full items-center gap-3 px-4.5 py-4 text-left">
        <b className="flex-1 font-semibold">{title}</b>
        <small className="truncate text-[13px] text-muted-foreground">{summary}</small>
        <ChevronRight className={cn("size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
      </button>
      {open ? <div id={`sec-${id}`} className="grid gap-4 px-4 pb-4">{children}</div> : null}
    </Card>
  )
}

const n = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** The 13 profile sections, saved as you type. */
export function BrandProfile({ brand: stored }: { brand: Brand }) {
  const [b, setB] = useState<FullBrand>(() => withProfile(stored))
  const [open, setOpen] = useState<Set<string>>(new Set(["story"]))
  const dates = useData((d) => d.keyDates.filter((k) => k.brandId === stored.id))
  const pieces = useData((d) => d.pieces.filter((p) => p.brandId === stored.id && p.pillar))
  // name, colour and logo belong to the settings panel, so never write them back from here
  const save = useAutosave(b, ({ name: _n, color: _c, logo: _l, ...rest }) => updateBrand(rest.id, rest))
  const set = (patch: Partial<FullBrand>) => setB((x) => ({ ...x, ...patch }))
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const sec = (id: string, title: string, summary: string, children: ReactNode) => <Section id={id} title={title} summary={summary} open={open.has(id)} onToggle={toggle}>{children}</Section>

  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      <div className="flex min-h-5 justify-end"><SaveStatus state={save} /></div>

      {sec("story", "Story", b.story.mission ? "Mission set" : "Mission, promise, difference", <>
        <TextField label="One line about the brand" placeholder="Bread that takes its time." value={b.line ?? ""} onChange={(e) => set({ line: e.target.value })} />
        <TextAreaField label="Mission" placeholder="Why this brand exists, in a sentence or two" value={b.story.mission} onChange={(e) => set({ story: { ...b.story, mission: e.target.value } })} />
        <TextAreaField label="Promise to the audience" placeholder="What people can always count on from you" value={b.story.promise} onChange={(e) => set({ story: { ...b.story, promise: e.target.value } })} />
        <TextAreaField label="What makes it different" placeholder="What you do that others in your space don't" value={b.story.different} onChange={(e) => set({ story: { ...b.story, different: e.target.value } })} />
      </>)}

      {sec("people", "Audience", n(b.people.length, "group"), (
        <RowsEditor rows={b.people} onChange={(people) => set({ people })} addLabel="Add a group" rowName={(r) => r.name || "New group"} summary={(r) => r.who || r.wants}
          blank={{ name: "", who: "", wants: "", worries: "", where: "" }}
          fields={[{ key: "name", label: "Who they are", wide: true, placeholder: "New editors, 18–25" }, { key: "who", label: "Describe them", type: "area", placeholder: "Edit for friends and small shops" }, { key: "wants", label: "What they want", type: "area", placeholder: "To look professional and charge more" }, { key: "worries", label: "What worries them", type: "area", placeholder: "Their edits feel slow" }, { key: "where", label: "Where they spend time", wide: true, placeholder: "TikTok, YouTube" }]} />
      ))}

      {sec("voice", "Voice", b.say ? "Set" : "Tone and words", <>
        <div className="grid gap-3">
          {VOICE.map(([k, lo, hi]) => (
            <div key={k} className="grid grid-cols-[76px_1fr_76px] items-center gap-3 text-[13px] text-muted-foreground">
              <span>{lo}</span>
              <input type="range" min={0} max={100} value={b.voice[k]} aria-label={`${lo} to ${hi}`} onChange={(e) => set({ voice: { ...b.voice, [k]: Number(e.target.value) } })} className="accent-primary" />
              <span className="text-right">{hi}</span>
            </div>
          ))}
        </div>
        <TextAreaField label="Words and phrases we use" placeholder="Come early. Fresh today. Made by hand." value={b.say} onChange={(e) => set({ say: e.target.value })} />
        <TagInput label="Words we never use" placeholder="Type a word, then a comma" value={splitList(b.never)} onChange={(t) => set({ never: t.join(", ") })} />
        <TextAreaField label="A line that sounds like us" placeholder="Your cut is not late. Your sound is." value={b.sample} onChange={(e) => set({ sample: e.target.value })} />
      </>)}

      {sec("pillars", "Content pillars", n(b.pillars.length, "pillar"), <>
        {b.pillars.some((p) => p.name) ? (
          <div className="grid gap-3 rounded-[18px] bg-muted p-3.5">
            <p className="text-[12.5px] text-muted-foreground">Share of this brand's pieces, with your aim marked in red.</p>
            {b.pillars.filter((p) => p.name).map((p) => {
              const share = pieces.length ? pieces.filter((x) => x.pillar === p.name).length / pieces.length : 0
              return (
                <div key={p.id} className="grid gap-1.5 text-[13px]">
                  <span className="flex justify-between"><b className="font-medium">{p.name}</b><span className="text-muted-foreground">{Math.round(share * 100)}% · aim {p.target}%</span></span>
                  <ProgressBar value={share} target={Math.min(1, p.target / 100)} label={`${p.name} share`} className="bg-card" />
                </div>
              )
            })}
          </div>
        ) : null}
        <RowsEditor rows={b.pillars} onChange={(pillars) => set({ pillars })} addLabel="Add a pillar" rowName={(r) => r.name || "New pillar"} summary={(r) => [r.target ? `Aim ${r.target}%` : "", r.about].filter(Boolean).join(" · ")}
          blank={{ name: "", target: 0, about: "", angles: "" }}
          fields={[{ key: "name", label: "Pillar", placeholder: "Editing tips" }, { key: "target", label: "Aim, % of posts", type: "number" }, { key: "about", label: "What it covers", type: "area", placeholder: "One technique, shown twice" }, { key: "angles", label: "Angles that work", type: "area", placeholder: "Before and after; one clip, three cuts" }]} />
      </>)}

      {sec("look", "Look and feel", n(b.palette.length, "colour"), <>
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">Colours</span>
          <div className="flex flex-wrap items-center gap-2.5">
            {b.palette.map((c, i) => (
              <span key={i} className="relative size-13 overflow-hidden rounded-2xl ring-1 ring-black/10" style={{ background: c }}>
                <input type="color" aria-label={`Colour ${i + 1}`} value={/^#[0-9a-f]{6}$/i.test(c) ? c : "#cccccc"} onChange={(e) => set({ palette: b.palette.map((x, j) => (j === i ? e.target.value : x)) })} className="absolute -inset-2 size-[calc(100%+16px)] cursor-pointer opacity-0" />
                <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => set({ palette: b.palette.filter((_, j) => j !== i) })} className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-black/50 text-white"><X className="size-3" /></button>
              </span>
            ))}
            <button type="button" onClick={() => set({ palette: [...b.palette, "#888888"] })} className="inline-flex items-center gap-1.5 text-[13.5px] font-medium"><Plus className="size-4" />Colour</button>
          </div>
        </div>
        <TagInput label="Fonts" placeholder="Type a font, then a comma" value={splitList(b.fonts)} onChange={(t) => set({ fonts: t.join(", ") })} />
        <TextAreaField label="How it looks and feels" placeholder="Window light, warm tones, natural sound" value={b.look} onChange={(e) => set({ look: e.target.value })} />
        <div className="grid gap-1.5">
          <span className="text-[12.5px] text-muted-foreground">Mood images. The first one becomes the cover.</span>
          {b.mood.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
              {b.mood.map((m, i) => (
                <span key={i} className="relative aspect-square overflow-hidden rounded-2xl">
                  <Media media={m} />
                  <button type="button" aria-label="Remove image" onClick={() => set({ mood: b.mood.filter((_, j) => j !== i) })} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white"><X className="size-3.5" /></button>
                </span>
              ))}
            </div>
          ) : null}
          <DropZone compact onFiles={async (f) => set({ mood: [...b.mood, ...(await filesToMedia(f))] })} />
        </div>
      </>)}

      {sec("channels", "Channels", b.channels.map((c) => PLATFORMS[c.platform]?.name).join(", ") || "None yet", (
        <RowsEditor rows={b.channels} onChange={(channels) => set({ channels })} addLabel="Add a channel" rowName={(r) => PLATFORMS[r.platform]?.name ?? "Channel"} summary={(r) => [r.handle, r.perWeek ? `${r.perWeek} a week` : "", r.time].filter(Boolean).join(" · ")}
          blank={{ platform: "instagram", handle: "", perWeek: 2, time: "", goal: "", tags: "" }}
          fields={[{ key: "platform", label: "Platform", type: "select", options: platformOptions }, { key: "handle", label: "Handle", placeholder: "@name" }, { key: "perWeek", label: "Posts a week", type: "number" }, { key: "time", label: "Best time", type: "time" }, { key: "goal", label: "What it is for", wide: true, placeholder: "Reach new people" }, { key: "tags", label: "Default hashtags", type: "tags", hash: true, placeholder: "Type a hashtag, then a comma" }]} />
      ))}

      {sec("offers", "Offers", n(b.offers.length, "offer"), (
        <RowsEditor rows={b.offers} onChange={(offers) => set({ offers })} addLabel="Add an offer" rowName={(r) => r.name || "New offer"} summary={(r) => r.what || r.cta}
          blank={{ name: "", what: "", cta: "", url: "" }}
          fields={[{ key: "name", label: "Offer", placeholder: "Preset pack" }, { key: "url", label: "Link", type: "url", placeholder: "https://" }, { key: "what", label: "What it is", type: "area", placeholder: "12 sound transitions" }, { key: "cta", label: "Call to action", wide: true, placeholder: "Get the pack from my profile" }]} />
      ))}

      {sec("goals", "Goals", n(b.goals.length, "goal"), <>
        {b.goals.filter((g) => g.target > 0).map((g) => (
          <div key={g.id} className="grid gap-1.5 text-[13px]">
            <span className="flex justify-between gap-2"><b className="font-medium">{g.what}</b><span className="text-muted-foreground">{g.now} of {g.target}{g.by ? ` by ${format(parseISO(g.by), "d MMM")}` : ""}</span></span>
            <ProgressBar value={g.now / g.target} label={g.what} />
          </div>
        ))}
        <RowsEditor rows={b.goals} onChange={(goals) => set({ goals })} addLabel="Add a goal" rowName={(r) => r.what || "New goal"} summary={(r) => (r.target ? `${r.now} of ${r.target}${r.by ? ` by ${format(parseISO(r.by), "d MMM")}` : ""}` : "")}
          blank={{ what: "", now: 0, target: 0, by: "" }}
          fields={[{ key: "what", label: "Goal", wide: true, placeholder: "YouTube subscribers" }, { key: "now", label: "Now", type: "number" }, { key: "target", label: "Target", type: "number" }, { key: "by", label: "By", type: "date" }]} />
      </>)}

      {sec("tagsets", "Hashtag sets", n(b.tagsets.length, "set"), (
        <RowsEditor rows={b.tagsets} onChange={(tagsets) => set({ tagsets })} addLabel="Add a set" rowName={(r) => r.name || "New set"} summary={(r) => r.tags}
          blank={{ name: "", tags: "" }}
          fields={[{ key: "name", label: "Name", wide: true, placeholder: "Editing core" }, { key: "tags", label: "Hashtags", type: "tags", hash: true, placeholder: "Type a hashtag, then a comma" }]} />
      ))}

      {sec("dates", "Key dates", n(dates.length, "date"), (
        <RowsEditor<KeyDate> rows={dates} onChange={(rows) => setBrandDates(stored.id, rows)} addLabel="Add a date" rowName={(r) => r.name || "New date"} summary={(r) => (r.date ? format(parseISO(r.date), "EEE d MMM yyyy") : "")}
          blank={{ brandId: stored.id, name: "", date: "" }}
          fields={[{ key: "name", label: "What", placeholder: "Holiday orders open" }, { key: "date", label: "Date", type: "date" }]} />
      ))}

      {sec("contacts", "Contacts and approvals", n(b.contacts.length, "contact"), (
        <RowsEditor rows={b.contacts} onChange={(contacts) => set({ contacts })} addLabel="Add a contact" rowName={(r) => r.name || "New contact"} summary={(r) => [r.role, r.approves ? "Approves posts" : ""].filter(Boolean).join(" · ")}
          blank={{ name: "", role: "", reach: "", approves: false }}
          fields={[{ key: "name", label: "Name", placeholder: "Juno" }, { key: "role", label: "Role", placeholder: "Owner" }, { key: "reach", label: "How to reach them", wide: true, placeholder: "WhatsApp, before 2pm" }, { key: "approves", label: "Approves posts", type: "toggle" }]} />
      ))}

      {sec("inspo", "Inspiration", n(b.inspo.length, "link"), (
        <RowsEditor rows={b.inspo} onChange={(inspo) => set({ inspo })} addLabel="Add inspiration" rowName={(r) => r.url.replace(/^https?:\/\/(www\.)?/, "") || "New link"} summary={(r) => r.note}
          blank={{ url: "", note: "" }}
          fields={[{ key: "url", label: "Link", type: "url", wide: true, placeholder: "https://" }, { key: "note", label: "Why it works", type: "area", placeholder: "The hook lands in one second" }]} />
      ))}

      {sec("rules", "Rules and links", b.rules ? "Set" : "Always do, never do", <>
        <TextAreaField label="Rules to always follow" placeholder="Show the result in the first two seconds. Get faces approved." value={b.rules} onChange={(e) => set({ rules: e.target.value })} rows={3} />
        <RowsEditor rows={b.links} onChange={(links) => set({ links })} addLabel="Add a link" rowName={(r) => r.name || "New link"} summary={(r) => r.url}
          blank={{ name: "", url: "" }}
          fields={[{ key: "name", label: "Name", placeholder: "Brand guide" }, { key: "url", label: "Link", type: "url", placeholder: "https://" }]} />
      </>)}
    </div>
  )
}
