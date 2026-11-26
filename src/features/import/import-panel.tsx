import { useSyncExternalStore } from "react"
import { FileImport } from "./file-import"

let isOpen = false
const ls = new Set<() => void>()
export const openImport = () => { isOpen = true; ls.forEach((l) => l()) }
export const closeImport = () => { isOpen = false; ls.forEach((l) => l()) }

/** Import a content calendar from a file or pasted text. */
export function ImportPanel() {
  const open = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => isOpen)
  return <FileImport open={open} />
}
