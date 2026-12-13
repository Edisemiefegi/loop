export type PlatformId =
  | "youtube" | "shorts" | "tiktok" | "instagram" | "linkedin"
  | "x" | "threads" | "facebook" | "pinterest" | "newsletter"

export type Stage = "Planning" | "Filming" | "Editing" | "Feedback" | "Ready" | "Posted"
export const STAGES: Stage[] = ["Planning", "Filming", "Editing", "Feedback", "Ready", "Posted"]

export type IdeaKind = "Script" | "Concept" | "Caption" | "Hook" | "Trend" | "Reference" | "Other"
export const IDEA_KINDS: IdeaKind[] = ["Script", "Concept", "Caption", "Hook", "Trend", "Reference", "Other"]

export type PostStatus = "planned" | "scheduled" | "posted" | "skipped"

export interface Media {
  url: string
  width: number
  height: number
  alt?: string
}

export interface Pillar { id: string; name: string; target: number; about: string; angles: string }
export interface AudienceGroup { id: string; name: string; who: string; wants: string; worries: string; where: string }
export interface Channel { id: string; platform: PlatformId; handle: string; perWeek: number; time: string; goal: string; tags: string }
export interface Offer { id: string; name: string; what: string; cta: string; url: string }
export interface Goal { id: string; what: string; now: number; target: number; by: string }
export interface TagSet { id: string; name: string; tags: string }
export interface Contact { id: string; name: string; role: string; reach: string; approves: boolean }
export interface Inspiration { id: string; url: string; note: string }
export interface BrandLink { id: string; name: string; url: string }

export interface BrandProfile {
  story: { mission: string; promise: string; different: string }
  people: AudienceGroup[]
  voice: { casual: number; playful: number; bold: number; expert: number; energy: number }
  say: string
  never: string
  sample: string
  pillars: Pillar[]
  palette: string[]
  fonts: string
  look: string
  mood: Media[]
  channels: Channel[]
  offers: Offer[]
  goals: Goal[]
  tagsets: TagSet[]
  contacts: Contact[]
  inspo: Inspiration[]
  rules: string
  links: BrandLink[]
}

export interface Brand extends Partial<BrandProfile> {
  id: string
  name: string
  color: string
  line?: string
  handle?: string
  logo?: Media
  cover?: Media
  /** Short label under the brand tile. */
  pillar?: string
}

export interface Idea {
  id: string
  title: string
  body?: string
  kind: IdeaKind
  brandId?: string
  createdAt?: string
  pinned?: boolean
  inProgress?: boolean
  cover?: Media
  link?: { url: string; source: string; author?: string; playable?: boolean }
  images?: Media[]
  platform?: PlatformId
  format?: string
  pillar?: string
}

export type PartType = "text" | "list" | "blocks" | "images" | "links"

export interface PartItem {
  id: string
  t: string
  b?: string
  done?: boolean
  media?: Media
}

export interface Part {
  id: string
  kind: string
  name: string
  type: PartType
  text: string
  items: PartItem[]
}

export interface Asset {
  id: string
  kind: "image" | "link"
  media?: Media
  url?: string
  title?: string
  source?: string
  thumbnail?: string
}

export interface Piece {
  id: string
  title: string
  brandId?: string
  format: string
  pillar?: string
  stage: Stage
  due?: string
  progress: number
  platforms: PlatformId[]
  cover?: Media
  ideaId?: string
  goal?: string
  start?: string
  /** Old free-text names, moved into collections on load. */
  series?: string
  campaign?: string
  /** The campaign and series this piece belongs to. */
  campaignId?: string
  seriesId?: string
  parts?: Part[]
  lesson?: string
  /** Files and links that belong to this piece: footage, references, drafts. */
  assets?: Asset[]
  /** Shared publishing content, used by every platform unless that platform has its own. */
  caption?: string
  hashtags?: string[]
  /** Starter comment (first, pinned or reply, depending on the platform), used everywhere unless a platform has its own. */
  firstComment?: string
  publishDate?: string
  publishTime?: string
  /** When the stage last changed, to spot pieces stuck in one stage. */
  stageAt?: string
  /** Decided not to post it. Shown as skipped on the calendar, left out of on-time counts. */
  skipped?: boolean
}

/** How a post did. Typed in by hand, or fetched automatically where a platform allows it. */
export interface Results {
  views?: number
  likes?: number
  comments?: number
  shares?: number
  saves?: number
  updatedAt: string
  /** "manual" when typed in; otherwise the source it was fetched from. */
  source?: "manual" | "youtube"
}

export interface Post {
  id: string
  pieceId: string
  title: string
  brandId?: string
  platform: PlatformId
  date: string
  time?: string
  status: PostStatus
  pillar?: string
  caption?: string
  hashtags?: string[]
  cover?: Media
  url?: string
  /** What this platform does differently from the piece's shared content. */
  custom?: { caption?: boolean; schedule?: boolean; cover?: boolean }
  /** Platform-specific answers, keyed by field id from PLATFORM_FIELDS. */
  fields?: Record<string, FieldValue>
  /** Numbers typed in by hand. Automatic ones live in the cloud (post_stats) and win. */
  results?: Results
}

export type FieldValue = string | boolean | string[] | Media | null

export interface Reminder {
  id: string
  text: string
  date: string
  time?: string
  done?: boolean
}

/** A campaign (a push with dates and a goal) or a series (a repeating format, numbered in episodes). */
export interface Collection {
  id: string
  kind: "campaign" | "series"
  name: string
  brandId?: string
  color: string
  /** Campaigns */
  start?: string
  end?: string
  goal?: string
  /** Series, e.g. "Every Tuesday" */
  cadence?: string
  description?: string
}
