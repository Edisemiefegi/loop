// Supabase Edge Function: "Save to Loopee" from an iPhone Shortcut (or any app that
// can send a web request). Adds what was shared to the owner's Ideas, without
// opening the app. The app fills in the link's title and cover the next time it opens.
//
// Deploy with: supabase functions deploy save-shared --no-verify-jwt
// (it is protected by the person's share key instead of a sign-in token)
//
// Send a form (multipart) or JSON with:
//   key    the person's share key (from Profile → Share from iPhone), or an x-share-key header
//   text   what was shared: a caption, a note, a link, or all of them
//   url    optional, a link on its own
//   title  optional
//   media  optional, up to 4 images (resize to about 1200 px in the Shortcut first)

import { createClient } from "npm:@supabase/supabase-js@2"
import { describeLink, imageSize, parseShared } from "../_shared/share-parse.ts"

const env = (k: string) => Deno.env.get(k) ?? ""
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } })

const MAX_IMAGES = 4
const MAX_IMAGE_BYTES = 1_500_000
const MAX_TEXT = 5000

const reply = (status: number, message: string) => new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } })

const toBase64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }

async function sha256(text: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("")
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply(405, "Send a POST request.")
  if (Number(req.headers.get("content-length") ?? 0) > 8_000_000) return reply(413, "That's too big. Share fewer or smaller pictures.")

  let key = req.headers.get("x-share-key") ?? ""
  let fields: { title?: string; text?: string; url?: string } = {}
  const files: File[] = []
  try {
    const type = req.headers.get("content-type") ?? ""
    // Shortcuts sends a Form as multipart when it has a file, and url-encoded when it's only text
    if (type.includes("multipart/form-data") || type.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData()
      key ||= String(form.get("key") ?? "")
      fields = { title: String(form.get("title") ?? ""), text: String(form.get("text") ?? ""), url: String(form.get("url") ?? "") }
      for (const f of form.getAll("media")) if (f instanceof File && f.size) files.push(f)
    } else if (type.includes("json")) {
      const body = await req.json()
      key ||= String(body.key ?? "")
      fields = { title: String(body.title ?? ""), text: String(body.text ?? ""), url: String(body.url ?? "") }
    } else {
      // anything else (e.g. a plain-text body): the body is what was shared, the key comes in the header
      fields = { text: await req.text() }
    }
  } catch {
    return reply(400, "Loopee couldn't read what was shared.")
  }

  key = key.trim()
  if (!/^lp_[A-Za-z0-9_-]{20,}$/.test(key)) return reply(401, "Add your Loopee share key to the Shortcut (Profile → Share from iPhone).")
  const { data: owner, error } = await db.from("share_keys").select("user_id").eq("key_hash", await sha256(key)).maybeSingle()
  if (error) { console.error("share_keys", error); return reply(500, "Loopee couldn't save that. Try again.") }
  if (!owner) return reply(401, "That share key isn't valid any more. Copy a new one from Profile → Share from iPhone.")

  // iOS can pass a shared photo's file name as its text; that isn't worth keeping
  const fileName = /^[\w .-]+\.(jpe?g|png|heic|heif|gif|webp)$/i
  for (const k of ["title", "text"] as const) if (fileName.test(fields[k]?.trim() ?? "")) fields[k] = ""
  const shared = parseShared({ title: fields.title?.slice(0, 300), text: fields.text?.slice(0, MAX_TEXT), url: fields.url?.slice(0, 2000) })
  const link = shared.url ? describeLink(shared.url) : undefined

  const images: { url: string; width: number; height: number; alt: string }[] = []
  for (const f of files.slice(0, MAX_IMAGES)) {
    if (!/^image\/(jpeg|png)$/.test(f.type) || f.size > MAX_IMAGE_BYTES) continue
    const bytes = new Uint8Array(await f.arrayBuffer())
    const size = imageSize(bytes)
    if (size) images.push({ url: `data:${f.type};base64,${toBase64(bytes)}`, ...size, alt: "" })
  }
  const skipped = Math.min(files.length, MAX_IMAGES) - images.length + Math.max(0, files.length - MAX_IMAGES)

  if (!shared.title && !shared.body && !link && !images.length) return reply(400, skipped ? "Those pictures were too big. In the Shortcut, resize them to 1200 first." : "Nothing to save. Share a link, some text or a picture.")

  const id = `i${Date.now().toString(36)}${crypto.randomUUID().slice(0, 4)}`
  const idea = {
    id,
    title: shared.title,
    body: shared.body,
    kind: link || images.length ? "Reference" : "Concept",
    images,
    createdAt: new Date().toISOString(),
    ...(link ? { link, fillFromLink: true } : {}),
  }
  const saved = await db.from("ideas").insert({ user_id: owner.user_id, id, data: idea })
  if (saved.error) { console.error("ideas insert", saved.error); return reply(500, "Loopee couldn't save that. Try again.") }
  await db.from("share_keys").update({ last_used_at: new Date().toISOString() }).eq("user_id", owner.user_id)

  return reply(200, skipped ? `Saved to Loopee. ${skipped} picture${skipped === 1 ? " was" : "s were"} too big to add.` : "Saved to Loopee ✓")
})
