// Supabase Edge Function: reads a public link's details (title, description,
// author, thumbnail, hashtags) so Loopee can fill them in for you.
// Only signed-in users can call it (Supabase checks their token by default).
// It refuses private and local addresses, follows at most 5 redirects,
// waits at most 8 seconds and reads at most 1 MB of a page.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } })

const PRIVATE_V4 = [/^0\./, /^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./, /^22[4-9]\./, /^2[3-5]\d\./]
const isPrivateIp = (ip: string) =>
  ip.includes(":") ? /^(::1?$|f[cd]|fe80|::ffff:(10|127|192\.168|169\.254)\.)/i.test(ip) : PRIVATE_V4.some((r) => r.test(ip))

async function assertPublic(u: URL) {
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Only web links can be read.")
  if (u.port && !["80", "443"].includes(u.port)) throw new Error("That port is not allowed.")
  const host = u.hostname.replace(/^\[|\]$/g, "")
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) throw new Error("Private addresses are not allowed.")
  if (/^[\d.]+$/.test(host) || host.includes(":")) {
    if (isPrivateIp(host)) throw new Error("Private addresses are not allowed.")
    return
  }
  const ips = [...(await Deno.resolveDns(host, "A").catch(() => [])), ...(await Deno.resolveDns(host, "AAAA").catch(() => []))]
  if (!ips.length) throw new Error("That site could not be found.")
  if (ips.some(isPrivateIp)) throw new Error("Private addresses are not allowed.")
}

async function safeFetch(start: string, accept: string) {
  let url = new URL(start)
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url)
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0 (compatible; LoopPreview/1.0)", Accept: accept } })
    const loc = res.headers.get("location")
    if (res.status >= 300 && res.status < 400 && loc) { url = new URL(loc, url); continue }
    return { res, url }
  }
  throw new Error("Too many redirects.")
}

async function readText(res: Response, limit = 1_000_000) {
  const reader = res.body?.getReader()
  if (!reader) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  while (size < limit) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    size += value.length
  }
  reader.cancel().catch(() => {})
  return new TextDecoder().decode(new Uint8Array(chunks.flatMap((c) => [...c])))
}

const OEMBED: [RegExp, (u: string) => string][] = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, (u) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u)}`],
  [/(^|\.)tiktok\.com$/, (u) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}`],
  [/(^|\.)vimeo\.com$/, (u) => `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(u)}`],
  [/(^|\.)open\.spotify\.com$/, (u) => `https://open.spotify.com/oembed?url=${encodeURIComponent(u)}`],
  [/(^|\.)(x|twitter)\.com$/, (u) => `https://publish.twitter.com/oembed?omit_script=true&url=${encodeURIComponent(u)}`],
  [/(^|\.)soundcloud\.com$/, (u) => `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(u)}`],
]

const decode = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim()
const meta = (html: string, names: string[]) => {
  for (const n of names) {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, "i")
    const m = re.exec(html)
    if (m) return decode(m[1] ?? m[2])
  }
  return ""
}
const tags = (text: string) => [...new Set((text.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.slice(1)))]
const stripHtml = (s: string) => decode(s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "))

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  if (req.method !== "POST") return json({ error: "Use POST." }, 405)
  let input: string
  try { input = String((await req.json()).url ?? "").trim() } catch { return json({ error: "Send { url }." }, 400) }
  if (!input || input.length > 2048) return json({ error: "Send a link." }, 400)

  try {
    const start = /^https?:\/\//i.test(input) ? input : `https://${input}`
    const page = await safeFetch(start, "text/html,application/xhtml+xml")
    const finalUrl = page.url.href
    const host = page.url.hostname.replace(/^www\./, "")
    const type = page.res.headers.get("content-type") ?? ""
    const xfo = (page.res.headers.get("x-frame-options") ?? "").toLowerCase()
    const csp = page.res.headers.get("content-security-policy") ?? ""
    const frameable = !(xfo.includes("deny") || xfo.includes("sameorigin") || /frame-ancestors\s+('none'|'self')/i.test(csp))

    if (!type.includes("html")) {
      page.res.body?.cancel()
      return json({ url: finalUrl, siteName: host, contentType: type.split(";")[0], frameable: true, hashtags: [] })
    }
    const html = await readText(page.res)

    let o: Record<string, string> = {}
    const oe = OEMBED.find(([re]) => re.test(host))
    if (oe) {
      try {
        const r = await safeFetch(oe[1](finalUrl), "application/json")
        if (r.res.ok) o = await r.res.json()
      } catch { /* fall back to page tags */ }
    }

    const title = decode(o.title) || meta(html, ["og:title", "twitter:title"]) || decode(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1])
    const description = meta(html, ["og:description", "twitter:description", "description"]) || (o.html ? stripHtml(o.html) : "")
    const author = decode(o.author_name) || meta(html, ["author", "article:author", "twitter:creator"])
    let thumbnail = o.thumbnail_url || meta(html, ["og:image", "og:image:url", "twitter:image", "twitter:image:src"])
    if (thumbnail) { try { thumbnail = new URL(thumbnail, finalUrl).href } catch { thumbnail = "" } }
    const video = meta(html, ["og:video:secure_url", "og:video:url", "og:video"])
    const siteName = decode(o.provider_name) || meta(html, ["og:site_name"]) || host

    return json({
      url: finalUrl,
      title: title.slice(0, 300),
      description: description.slice(0, 5000),
      author: author.slice(0, 120),
      authorUrl: o.author_url ?? "",
      thumbnail,
      video,
      siteName,
      frameable,
      hashtags: tags(`${title} ${description}`).slice(0, 30),
    })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Could not read that link." }, 422)
  }
})
