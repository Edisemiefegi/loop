import { useState } from "react"
import { PlatformIcon } from "@/components/ui/platform-icon"
import { formatDistanceToNowStrict } from "date-fns"
import { Download, Pencil, Plus, TrendingUp } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Panel } from "@/components/ui/panel"
import { TextField } from "@/components/forms/inputs"
import { updatePost } from "@/data/actions"
import { fetchYouTubeNumbers, useAutoStats } from "@/data/auto-stats"
import { useData } from "@/data/store"
import { compact, resultsOf, viewsOf } from "@/lib/insights"
import { PLATFORMS } from "@/lib/platforms"
import type { Piece, Post, Results } from "@/lib/types"
import { cn } from "@/lib/utils"
import { youtubeId } from "../../../supabase/functions/_shared/youtube"

const METRICS = [
  ["views", "Views"],
  ["likes", "Likes"],
  ["comments", "Comments"],
  ["shares", "Shares"],
  ["saves", "Saves"],
] as const

const detailLine = (r: Results) =>
  METRICS.filter(([k]) => typeof r[k] === "number").map(([k, label]) => `${compact(r[k]!)} ${label.toLowerCase()}`).join(" · ")

/**
 * A piece's numbers, one row per platform it went to. Automatic numbers (YouTube) are
 * marked "auto"; anything else can be typed in. Shows once the piece is out or has numbers.
 */
export function ResultsCard({ piece, posts }: { piece: Piece; posts: Post[] }) {
  const auto = useAutoStats()
  const [editing, setEditing] = useState<Post | null>(null)
  const average = useData((d) => {
    // this brand's average views per piece, to call out a piece that did unusually well
    const per = new Map<string, number>()
    for (const o of d.posts) if (o.brandId === piece.brandId && o.pieceId !== piece.id) per.set(o.pieceId, (per.get(o.pieceId) ?? 0) + viewsOf(o, auto))
    const vals = [...per.values()].filter((v) => v > 0)
    return vals.length >= 3 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  })
  const brand = useData((d) => d.brands.find((b) => b.id === piece.brandId))

  const withNumbers = posts.filter((o) => resultsOf(o, auto))
  if (!posts.length || (piece.stage !== "Posted" && !withNumbers.length)) return null

  const total = posts.reduce((n, o) => n + viewsOf(o, auto), 0)
  const latest = withNumbers.map((o) => resultsOf(o, auto)!.updatedAt).sort().at(-1)
  const times = average ? total / average : 0

  return (
    <>
      <Card className="grid gap-1 p-2">
        <div className="flex items-baseline justify-between px-2 pt-1.5 pb-1">
          <p className="text-sm font-medium">Results</p>
          {latest ? <span className="text-[12px] text-muted-foreground">Updated {formatDistanceToNowStrict(new Date(latest))} ago</span> : null}
        </div>
        {posts.map((o) => {
          const r = resultsOf(o, auto)
          const isAuto = !!auto[o.id]
          return (
            <div key={o.id} className="flex items-center gap-3 rounded-2xl px-2 py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><PlatformIcon platform={o.platform} /></span>
              <span className="grid min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm">
                  <b className="font-medium">{PLATFORMS[o.platform].name}</b>
                  {isAuto ? <span className="rounded-full bg-muted px-1.5 text-[11px] text-muted-foreground">auto</span> : null}
                </span>
                <small className="text-[12.5px] leading-snug text-muted-foreground">{r ? detailLine(r) || "No numbers yet" : "No numbers yet"}</small>
              </span>
              {isAuto ? null : (
                <Button size="sm" variant="outline" className="shrink-0" onClick={() => setEditing(o)} aria-label={`${r ? "Edit" : "Add"} results for ${PLATFORMS[o.platform].name}`}>
                  {r ? <Pencil /> : <Plus />}{r ? "Edit" : "Add"}
                </Button>
              )}
            </div>
          )
        })}
        {posts.some((o) => o.platform === "youtube" || o.platform === "shorts") ? (
          <p className="px-2 pt-1 pb-1.5 text-[12px] text-muted-foreground">YouTube numbers update by themselves every morning once the video's link is saved.</p>
        ) : null}
      </Card>
      {times >= 1.5 ? (
        <div className="flex items-start gap-3 rounded-3xl bg-success/10 p-4">
          <TrendingUp className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="grid text-sm">
            <b className="font-medium">One of your best</b>
            <span className="text-muted-foreground">{times >= 10 ? Math.round(times) : times.toFixed(1)}× the average for {brand?.name ?? "this brand"}.</span>
          </div>
        </div>
      ) : null}
      {editing ? <ResultsPanel post={editing} onClose={() => setEditing(null)} /> : null}
    </>
  )
}

/** Type in a post's numbers, plus the link to the live post. */
function ResultsPanel({ post, onClose }: { post: Post; onClose: () => void }) {
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(METRICS.map(([k]) => [k, post.results?.[k] != null ? String(post.results[k]) : ""])))
  const [url, setUrl] = useState(post.url ?? "")
  const [fetching, setFetching] = useState(false)
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null)
  const fromYouTube = async () => {
    setFetching(true)
    const r = await fetchYouTubeNumbers(url.trim())
    setFetching(false)
    if (!r.ok) return setNote({ text: r.message, error: true })
    setVals((v) => ({ ...v, ...Object.fromEntries((["views", "likes", "comments"] as const).filter((k) => r.results[k] != null).map((k) => [k, String(r.results[k])])) }))
    setNote({ text: "Filled in from YouTube. Tap Save to keep them." })
  }
  const name = PLATFORMS[post.platform].name
  const save = () => {
    const nums = Object.fromEntries(METRICS.map(([k]) => [k, vals[k]!.trim() === "" ? undefined : Math.max(0, Math.round(Number(vals[k]!.replace(/[,\s]/g, ""))))]).filter(([, v]) => v !== undefined && !Number.isNaN(v)))
    const results: Results | undefined = Object.keys(nums).length ? { ...nums, updatedAt: new Date().toISOString(), source: "manual" } : undefined
    updatePost(post.id, { results, url: url.trim() || undefined })
    toast(results ? `Results saved for ${name}.` : `Results cleared for ${name}.`)
    onClose()
  }
  return (
    <Panel
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Results on ${name}`}
      description="Copy them from the app's insights a few days after posting. Leave any you don't have empty."
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}
    >
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          {METRICS.map(([k, label]) => (
            <TextField key={k} label={label} inputMode="numeric" placeholder="0" value={vals[k]} onChange={(e) => setVals((v) => ({ ...v, [k]: e.target.value }))} />
          ))}
        </div>
        <TextField label="Link to the live post" type="url" placeholder={`The ${name} post's link`} value={url} onChange={(e) => { setUrl(e.target.value); setNote(null) }} />
        {youtubeId(url) ? (
          <div className="grid gap-1.5">
            <Button variant="outline" size="sm" className="justify-self-start" loading={fetching} onClick={() => void fromYouTube()}><Download />Get numbers from YouTube</Button>
            <p className={cn("text-[12.5px]", note?.error ? "text-destructive" : "text-muted-foreground")}>
              {note?.text ?? "Fills in views, likes and comments from the video. Saved links also update by themselves every day."}
            </p>
          </div>
        ) : null}
      </div>
    </Panel>
  )
}
