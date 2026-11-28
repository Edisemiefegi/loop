import { toast } from "sonner"

/**
 * "Paste a link": reads what was just copied (a TikTok, reel or YouTube link, or a caption)
 * and saves it as an idea through the same page sharing uses. Must run from a tap, since
 * phones only allow reading the clipboard then (iPhone shows a small "Paste" button).
 */
export async function pasteLink(go: (to: string) => void) {
  let text = ""
  try { text = (await navigator.clipboard.readText()).trim() } catch {
    toast("Loopee can't read what you copied here. Paste it into a new idea instead.")
    return go("/ideas/new")
  }
  if (!text) return toast("Nothing copied yet. Copy a link in TikTok, Instagram or YouTube, then try again.")
  go(`/share-target?${new URLSearchParams({ text: text.slice(0, 5000) })}`)
}
