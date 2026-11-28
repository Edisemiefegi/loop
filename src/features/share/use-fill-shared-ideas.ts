import { useEffect, useRef } from "react"
import { getData, setData, useData } from "@/data/store"
import { fetchLinkDetails } from "@/lib/link-details"

/**
 * Ideas saved from outside the app (the iPhone Shortcut) arrive with just a link.
 * Once they're here, fill in the link's title, description and cover, the same way
 * pasting a link does, then clear the flag. One at a time, each tried once per visit.
 */
export function useFillSharedIdeas() {
  const waiting = useData((d) => d.ideas.filter((i) => i.fillFromLink && i.link).map((i) => i.id).join(","))
  const tried = useRef(new Set<string>())

  useEffect(() => {
    const id = waiting.split(",").find((x) => x && !tried.current.has(x))
    if (!id) return
    tried.current.add(id)
    const idea = getData().ideas.find((i) => i.id === id)
    if (!idea?.link) return
    void fetchLinkDetails(idea.link.url).then((d) => {
      setData((data) => ({
        ...data,
        ideas: data.ideas.map((i) => {
          if (i.id !== id) return i
          const { fillFromLink: _done, ...rest } = i
          if (!d.fromServer) return rest
          return {
            ...rest,
            title: i.title || d.title || "",
            body: i.body || [d.description, d.hashtags.length && !d.description?.includes("#") ? d.hashtags.map((t) => `#${t}`).join(" ") : ""].filter(Boolean).join("\n\n"),
            cover: i.cover ?? (d.thumbnail ? { url: d.thumbnail, width: 1280, height: i.link?.source === "TikTok" ? 2276 : 720 } : undefined),
            link: i.link ? { ...i.link, url: d.url || i.link.url, author: d.author || i.link.author } : i.link,
          }
        }),
      }))
    })
  }, [waiting])
}
