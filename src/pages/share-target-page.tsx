import { useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageLoader } from "@/components/feedback/spinner"
import { saveIdea } from "@/data/actions"
import { newId } from "@/data/store"
import { filesToMedia } from "@/lib/images"
import { describeLink } from "@/lib/links"
import { parseShared, takeSharedFiles } from "@/lib/share"
import type { Idea } from "@/lib/types"

/**
 * /share-target: where "Share to Loopee" lands (the service worker sends it here).
 * Saves what was shared as a new idea straight away, so nothing is lost, then opens it
 * to pick a kind and brand. The idea page fills in the link's title and cover.
 */
export function ShareTargetPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [nothing, setNothing] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    void (async () => {
      const shared = parseShared({ title: params.get("title"), text: params.get("text"), url: params.get("url") })
      const files = await takeSharedFiles(Number(params.get("files")) || 0)
      const images = files.length ? await filesToMedia(files) : []
      const link = shared.url ? describeLink(shared.url) ?? undefined : undefined
      if (!shared.title && !shared.body && !link && !images.length) return setNothing(true)
      const idea: Idea = {
        id: newId("i"),
        title: shared.title,
        body: shared.body,
        kind: link || images.length ? "Reference" : "Concept",
        link,
        images,
      }
      saveIdea(idea)
      toast("Saved to Ideas.")
      navigate(`/ideas/${idea.id}${link ? "?shared=1" : ""}`, { replace: true })
    })()
  }, [params, navigate])

  if (nothing) {
    return (
      <EmptyState
        title="Nothing came through"
        description="That app didn't send a link, text or picture Loopee can read. Try sharing the link instead."
        action={<Button onClick={() => navigate("/ideas/new", { replace: true })}>Add an idea yourself</Button>}
      />
    )
  }
  return <PageLoader label="Saving to Ideas" />
}
