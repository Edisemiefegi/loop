import type { Part, PartType, PlatformId } from "./types"

/** Kinds of parts a piece can be made of. */
export const PART_KINDS: Record<string, { name: string; type: PartType }> = {
  hook: { name: "Hook", type: "text" },
  brief: { name: "Brief", type: "text" },
  script: { name: "Script", type: "text" },
  points: { name: "Talking points", type: "list" },
  steps: { name: "Steps", type: "list" },
  shots: { name: "Shot list", type: "list" },
  scenes: { name: "Scenes", type: "blocks" },
  screen: { name: "Words on screen", type: "list" },
  slides: { name: "Slides", type: "blocks" },
  posts: { name: "Posts in thread", type: "blocks" },
  frames: { name: "Story frames", type: "blocks" },
  questions: { name: "Questions", type: "list" },
  outline: { name: "Outline", type: "list" },
  draft: { name: "Draft", type: "text" },
  cta: { name: "Call to action", type: "text" },
  sound: { name: "Music and sound", type: "text" },
  look: { name: "Look and location", type: "text" },
  cast: { name: "People and props", type: "list" },
  gallery: { name: "Images", type: "images" },
  refs: { name: "References and files", type: "links" },
  todo: { name: "To do", type: "list" },
  feedback: { name: "Feedback", type: "text" },
  notes: { name: "Notes", type: "text" },
}

/** Each format starts with these parts; you can add or remove any. */
export const FORMATS: Record<string, string[]> = {
  "Talking video": ["hook", "script", "shots", "screen", "cta"],
  Tutorial: ["hook", "steps", "script", "shots", "cta"],
  "Short video": ["hook", "scenes", "sound", "screen"],
  Carousel: ["hook", "slides", "cta"],
  "Photo post": ["brief", "gallery", "cast"],
  Story: ["frames", "cta"],
  Thread: ["hook", "posts"],
  Vlog: ["outline", "shots", "sound"],
  "Interview or podcast": ["brief", "questions", "outline", "cast"],
  "Article or newsletter": ["outline", "draft", "refs"],
  "Ad or UGC": ["brief", "hook", "scenes", "cta"],
}

export const GOALS = ["Teach", "Entertain", "Inspire", "Sell", "Build trust", "Start a conversation", "Announce"]

export const makePart = (kind: string, id: string): Part => {
  const k = PART_KINDS[kind] ?? { name: "Notes", type: "text" as const }
  return { id, kind, name: k.name, type: k.type, text: "", items: [] }
}

/** Share of parts with something in them, ignoring notes. */
export const partsProgress = (parts: Part[] = []) => {
  const a = parts.filter((p) => p.kind !== "notes")
  return a.length ? a.filter((p) => p.text.trim() || p.items.some((i) => i.t.trim() || i.b?.trim() || i.media)).length / a.length : 0
}

/* ---------- platform fields ---------- */

export type FieldDef =
  | { id: string; label: string; type: "text" | "area"; max?: number; placeholder?: string; only?: string[] }
  | { id: string; label: string; type: "select"; options: string[]; only?: string[] }
  | { id: string; label: string; type: "toggle"; default?: boolean; only?: string[] }
  | { id: string; label: string; type: "tags"; hash?: boolean; max?: number; countBy?: "tags" | "characters"; only?: string[] }
  | { id: string; label: string; type: "image"; only?: string[] }

const paid: FieldDef = { id: "paid", label: "Paid partnership", type: "toggle" }
const ai: FieldDef = { id: "ai", label: "Made or changed with AI", type: "toggle" }
const ytCategories = ["", "Education", "Howto & Style", "Entertainment", "People & Blogs", "Film & Animation", "Music", "Gaming", "Science & Technology", "Sports", "Travel & Events", "Comedy"]

/** What each platform asks for. `only` limits a field to some post types. */
export const PLATFORM_FIELDS: Record<PlatformId, FieldDef[]> = {
  youtube: [
    { id: "title", label: "Title", type: "area", max: 100 },
    { id: "description", label: "Description", type: "area", max: 5000 },
    { id: "thumb", label: "Thumbnail", type: "image" },
    { id: "tags", label: "Tags", type: "tags", max: 500, countBy: "characters" },
    { id: "chapters", label: "Chapters", type: "area", placeholder: "0:00 Intro" },
    { id: "playlist", label: "Playlist", type: "text" },
    { id: "category", label: "Category", type: "select", options: ytCategories },
    { id: "visibility", label: "Visibility", type: "select", options: ["Public", "Unlisted", "Private"] },
    { id: "pinned", label: "Pinned comment", type: "area" },
    { id: "kids", label: "Made for kids", type: "toggle" },
    paid, ai,
  ],
  shorts: [
    { id: "title", label: "Title", type: "area", max: 100 },
    { id: "description", label: "Description", type: "area", max: 5000 },
    { id: "tags", label: "Tags", type: "tags", max: 500, countBy: "characters" },
    { id: "thumb", label: "Cover frame", type: "image" },
    { id: "related", label: "Related video", type: "text" },
    { id: "sound", label: "Sound", type: "text" },
    paid, ai,
  ],
  tiktok: [
    { id: "caption", label: "Caption", type: "area", max: 2200 },
    { id: "hashtags", label: "Hashtags", type: "tags", hash: true },
    { id: "thumb", label: "Cover", type: "image" },
    { id: "coverText", label: "Words on cover", type: "text" },
    { id: "sound", label: "Sound", type: "text" },
    { id: "mentions", label: "Mentions", type: "tags" },
    { id: "location", label: "Location", type: "text" },
    { id: "privacy", label: "Who can watch", type: "select", options: ["Everyone", "Friends", "Followers", "Only me"] },
    { id: "comments", label: "Allow comments", type: "toggle", default: true },
    { id: "duet", label: "Allow duet", type: "toggle", default: true },
    { id: "stitch", label: "Allow stitch", type: "toggle", default: true },
    paid, ai,
  ],
  instagram: [
    { id: "type", label: "Post type", type: "select", options: ["Reel", "Carousel", "Photo", "Story"] },
    { id: "caption", label: "Caption", type: "area", max: 2200 },
    { id: "hashtags", label: "Hashtags", type: "tags", hash: true, max: 30 },
    { id: "thumb", label: "Cover or first image", type: "image" },
    { id: "first", label: "First comment", type: "area" },
    { id: "collab", label: "Collaborators", type: "tags", max: 3 },
    { id: "tagged", label: "People tagged", type: "tags", max: 20 },
    { id: "location", label: "Location", type: "text" },
    { id: "alt", label: "Alt text", type: "area", max: 1000, only: ["Photo", "Carousel"] },
    { id: "sound", label: "Audio name", type: "text", only: ["Reel"] },
    { id: "feed", label: "Also share to feed", type: "toggle", default: true, only: ["Reel"] },
    { id: "sticker", label: "Stickers and link", type: "area", only: ["Story"] },
    paid, ai,
  ],
  linkedin: [
    { id: "caption", label: "Post", type: "area", max: 3000 },
    { id: "thumb", label: "Image or first page", type: "image" },
    { id: "hashtags", label: "Hashtags", type: "tags", hash: true },
    { id: "first", label: "First comment", type: "area" },
    { id: "as", label: "Posting as", type: "select", options: ["Yourself", "Company page"] },
  ],
  x: [
    { id: "caption", label: "Post", type: "area", max: 280 },
    { id: "thumb", label: "Image", type: "image" },
    { id: "alt", label: "Alt text", type: "area" },
    { id: "reply", label: "First reply", type: "area" },
    { id: "replies", label: "Who can reply", type: "select", options: ["Everyone", "People you follow", "Only mentioned"] },
  ],
  threads: [
    { id: "caption", label: "Post", type: "area", max: 500 },
    { id: "topic", label: "Topic", type: "text", max: 50 },
    { id: "thumb", label: "Image", type: "image" },
    { id: "reply", label: "Next post in thread", type: "area" },
    ai,
  ],
  facebook: [
    { id: "type", label: "Post type", type: "select", options: ["Post", "Reel", "Story", "Event"] },
    { id: "caption", label: "Text", type: "area" },
    { id: "thumb", label: "Image or cover", type: "image" },
    { id: "link", label: "Link", type: "text" },
    paid,
  ],
  pinterest: [
    { id: "title", label: "Title", type: "area", max: 100 },
    { id: "description", label: "Description", type: "area", max: 500 },
    { id: "thumb", label: "Pin image", type: "image" },
    { id: "link", label: "Link", type: "text" },
    { id: "board", label: "Board", type: "text" },
    { id: "topics", label: "Tagged topics", type: "tags" },
  ],
  newsletter: [
    { id: "title", label: "Subject line", type: "area", max: 150 },
    { id: "preheader", label: "Preview text", type: "text", max: 150 },
    { id: "description", label: "Opening", type: "area" },
    { id: "thumb", label: "Header image", type: "image" },
    { id: "cta", label: "Button words", type: "text" },
    { id: "link", label: "Button link", type: "text" },
  ],
}
