import { shiftISO, todayISO } from "./dates"
import type { Brand, Idea, Media, Piece, Post, Reminder } from "./types"

/** Simple illustrated covers, so the example page needs no network. */
const art = (w: number, h: number, body: string): Media => ({
  url: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`),
  width: w,
  height: h,
})

export const COVERS = {
  desk: art(360, 600, '<rect width="360" height="600" fill="#23243a"/><circle cx="270" cy="130" r="150" fill="#3d3b66"/><rect x="40" y="150" width="280" height="190" rx="10" fill="#0e0f1c"/><rect x="56" y="166" width="248" height="96" fill="#e28d6d"/><circle cx="180" cy="208" r="28" fill="#ffd9b8"/><rect x="56" y="274" width="92" height="14" fill="#7c6df2"/><rect x="154" y="274" width="60" height="14" fill="#4cc3a5"/><rect x="56" y="296" width="140" height="14" fill="#f0b64b"/><path d="M0 440h360v160H0z" fill="#8a5a44"/>'),
  bread: art(480, 360, '<rect width="480" height="360" fill="#f3c98b"/><path d="M0 0h480v150H0z" fill="#5c3a2a"/><circle cx="380" cy="60" r="90" fill="#ffb454" opacity=".55"/><rect y="250" width="480" height="110" fill="#8b5736"/><ellipse cx="150" cy="228" rx="104" ry="52" fill="#d98b43"/><ellipse cx="345" cy="238" rx="90" ry="45" fill="#cc7d39"/>'),
  road: art(480, 300, '<rect width="480" height="300" fill="#f7b79a"/><circle cx="350" cy="120" r="52" fill="#fff1d6"/><path d="M0 170q120-60 240-10t240-20v160H0z" fill="#6c8ea4"/><path d="M0 210q160-40 480 0v90H0z" fill="#33566b"/><path d="M190 300l36-96h26l62 96z" fill="#d9dde0"/>'),
  wheel: art(300, 300, '<rect width="300" height="300" fill="#233a35"/><circle cx="150" cy="150" r="96" fill="#e7e0cf"/><circle cx="150" cy="150" r="70" fill="#4aa98a"/><path d="M150 150L150 80A70 70 0 01211 185z" fill="#e5744f"/><circle cx="150" cy="150" r="16" fill="#e7e0cf"/>'),
  lamp: art(400, 500, '<rect width="400" height="500" fill="#dfe4f2"/><rect y="330" width="400" height="170" fill="#b9c2db"/><path d="M110 330l40-150h26l-30 150z" fill="#2c3550"/><path d="M40 92l70-30 28 50-74 22z" fill="#5b7cff"/><rect x="230" y="210" width="40" height="120" rx="20" fill="#2c3550"/>'),
}

const today = todayISO()

export const BRANDS: Brand[] = [
  {
    id: "b1", name: "My channel", color: "#a98bff", handle: "@mychannel", line: "Editing that people feel before they notice it.", pillar: "Editing tips",
    story: { mission: "Help new editors make work they are proud of.", promise: "One useful thing in under a minute.", different: "I show the messy timeline, not just the result." },
    people: [{ id: "a1", name: "Tolu, 22", who: "Edits for friends and two small shops", wants: "To look professional and charge more", worries: "Their edits feel slow and they cannot say why", where: "TikTok, YouTube" }],
    voice: { casual: 78, playful: 60, bold: 55, expert: 62, energy: 66 },
    say: "Watch this first. Here is the trick. Try it on your last edit.", never: "Hack, guru, game changer", sample: "Your cut is not late. Your sound is.",
    pillars: [
      { id: "k1", name: "Editing tips", target: 50, about: "One technique, shown twice", angles: "Before and after; one clip, three cuts" },
      { id: "k2", name: "My process", target: 30, about: "How a real project moves", angles: "Folder tours; failed versions" },
      { id: "k3", name: "Gear and setup", target: 20, about: "What is worth having", angles: "What I deleted; cheap swaps" },
    ],
    palette: ["#cba8ff", "#23243a", "#ffc541"], fonts: "Bold condensed headings, plain body", look: "Dark desk, one warm lamp. Timeline visible in every video.",
    channels: [
      { id: "c1", platform: "tiktok", handle: "@mychannel", perWeek: 3, time: "18:00", goal: "Reach new editors", tags: "videoediting, editortips" },
      { id: "c2", platform: "youtube", handle: "@mychannel", perWeek: 1, time: "16:00", goal: "Watch time", tags: "video editing, editing tutorial" },
    ],
    offers: [{ id: "f1", name: "Preset pack", what: "12 sound transitions", cta: "Get the pack from my profile", url: "" }],
    goals: [{ id: "g1", what: "YouTube subscribers", now: 640, target: 1000, by: shiftISO(todayISO(), 60) }],
    tagsets: [{ id: "t1", name: "Editing core", tags: "#videoediting #editortips #postproduction" }],
    rules: "Show the result in the first two seconds.",
  },
  {
    id: "b2", name: "Juno Bakery", color: "#ff7a5c", handle: "@junobakery", line: "Bread that takes its time.", pillar: "Fresh bakes",
    story: { mission: "Be the neighbourhood's morning.", promise: "Baked today, gone today.", different: "Two-day dough and no rush." },
    voice: { casual: 70, playful: 40, bold: 25, expert: 45, energy: 20 }, say: "Come early. First tray at seven.", never: "Cheap, guilt-free, skinny",
    pillars: [
      { id: "k4", name: "Fresh bakes", target: 45, about: "What is in the oven", angles: "Crust sounds; first slice" },
      { id: "k5", name: "The team", target: 30, about: "Hands and early hours", angles: "4am starts" },
      { id: "k6", name: "Weekend specials", target: 25, about: "One bake, one weekend", angles: "Countdown to Saturday" },
    ],
    palette: ["#ff7a5c", "#5c3a2a", "#f3c98b"], look: "Window light and steam. Natural sound only.",
    channels: [{ id: "c3", platform: "instagram", handle: "@junobakery", perWeek: 3, time: "07:30", goal: "Saturday visits", tags: "freshbread, smallbakery" }],
    contacts: [{ id: "n1", name: "Juno", role: "Owner", reach: "WhatsApp, before 2pm", approves: true }],
    rules: "Get faces approved before posting.",
  },
  {
    id: "b3", name: "Pace Run Club", color: "#3fb8a9", handle: "@pacerun", line: "Nobody finishes alone.", pillar: "Members",
    voice: { casual: 66, playful: 50, bold: 62, expert: 30, energy: 80 }, say: "Every pace is a pace.", never: "Burn it off, no excuses",
    pillars: [
      { id: "k7", name: "Members", target: 50, about: "People, not times", angles: "Back of the pack" },
      { id: "k8", name: "Routes", target: 25, about: "Where we meet", angles: "Walk the route" },
      { id: "k9", name: "Training", target: 25, about: "One small drill", angles: "Warm-ups" },
    ],
    palette: ["#5ecbbd", "#33566b", "#f7b79a"],
    channels: [{ id: "c4", platform: "instagram", handle: "@pacerun", perWeek: 2, time: "12:00", goal: "Tuesday turnout", tags: "runclub, beginnerrunner" }],
  },
]
export const brandById = (id?: string) => BRANDS.find((b) => b.id === id)

export const IDEAS: Idea[] = [
  { id: "i1", title: "Cut on the breath, like this", kind: "Reference", brandId: "b1", pinned: true, inProgress: true, cover: COVERS.desk, link: { url: "https://www.tiktok.com/@example/video/1", source: "TikTok", playable: true } },
  { id: "i2", title: "Steam and crust, no music", body: "Start on the sound of the crust before we see anything.", kind: "Concept", brandId: "b2", cover: COVERS.bread },
  { id: "i3", title: "What I deleted from my editing setup", body: "Plugins I never opened, the second monitor, 40 presets. End on the one folder I kept.", kind: "Script", brandId: "b1" },
  { id: "i4", title: "Your first 5 km, told by members", kind: "Concept", brandId: "b3", inProgress: true, cover: COVERS.road },
  { id: "i5", title: "Grade a whole video with one wheel", kind: "Hook", brandId: "b1", cover: COVERS.wheel },
  { id: "i6", title: "Last runner, first cheer", kind: "Caption", brandId: "b3", link: { url: "https://youtube.com/watch?v=x", source: "YouTube", author: "@pacerun" } },
]

export const PIECES: Piece[] = [
  { id: "p1", title: "Cut faster without jump cuts", brandId: "b1", format: "Talking video", pillar: "Editing tips", stage: "Editing", due: today, progress: 0.8, platforms: ["youtube", "tiktok"], cover: COVERS.desk },
  { id: "p2", title: "Weekend cinnamon rolls", brandId: "b2", format: "Short video", pillar: "Weekend specials", stage: "Feedback", due: shiftISO(today, 1), progress: 0.6, platforms: ["instagram"], cover: COVERS.bread },
  { id: "p3", title: "Meet the back of the pack", brandId: "b3", format: "Vlog", pillar: "Members", stage: "Filming", due: shiftISO(today, -2), progress: 0.3, platforms: ["instagram", "tiktok"], cover: COVERS.road },
  { id: "p4", title: "Five swaps under $20", brandId: "b1", format: "Carousel", pillar: "Gear and setup", stage: "Planning", due: shiftISO(today, 9), progress: 0.1, platforms: ["instagram", "pinterest"] },
]

export const POSTS: Post[] = [
  { id: "o1", pieceId: "p2", title: "Weekend cinnamon rolls", brandId: "b2", platform: "instagram", date: shiftISO(today, 2), time: "07:30", status: "scheduled", pillar: "Weekend specials", caption: "First tray at seven. Come early.", hashtags: ["freshbread", "smallbakery"], cover: COVERS.bread },
  { id: "o2", pieceId: "p1", title: "Cut faster without jump cuts", brandId: "b1", platform: "youtube", date: shiftISO(today, 3), time: "16:00", status: "planned", pillar: "Editing tips", caption: "Make a talking video feel faster in 3 cuts", hashtags: ["videoediting", "jcut"], cover: COVERS.desk },
  { id: "o3", pieceId: "p4", title: "Five swaps under $20", brandId: "b1", platform: "instagram", date: shiftISO(today, 5), time: "12:00", status: "planned", pillar: "Gear and setup", cover: COVERS.lamp },
  { id: "o4", pieceId: "p3", title: "Meet the back of the pack", brandId: "b3", platform: "tiktok", date: shiftISO(today, 6), status: "planned", pillar: "Members", cover: COVERS.road },
]

export const REMINDERS: Reminder[] = [
  { id: "r1", text: "Send Juno the cinnamon roll cut", date: today, time: "15:00" },
  { id: "r2", text: "Book a photographer for the Winter 5 km", date: shiftISO(today, 2), time: "10:00" },
]

export const KEY_DATES = [
  { id: "d1", brandId: "b2", name: "Holiday orders open", date: shiftISO(today, 1) },
  { id: "d2", brandId: "b3", name: "Winter 5 km", date: shiftISO(today, 12) },
]
