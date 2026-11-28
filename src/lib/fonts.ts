import pairings from "../tokens/font-pairings.json"
import { FONT_LOADERS } from "../fonts/loaders"

export type Pairing = (typeof pairings)[number]
export const PAIRINGS: Pairing[] = pairings
export const DEFAULT_PAIRING = "public-source"
const KEY = "ttech.font"
const loaded = new Set<string>()

export const isUsable = (id: string) => PAIRINGS.some((p) => p.id === id && p.status === "ok")
export const readPairing = () => {
  let id = document.documentElement.getAttribute("data-font-pairing") || DEFAULT_PAIRING
  if (!isUsable(id)) id = DEFAULT_PAIRING
  return id
}
export async function loadPairing(id: string) {
  if (loaded.has(id) || !FONT_LOADERS[id]) return
  loaded.add(id)
  try { await FONT_LOADERS[id]() } catch { loaded.delete(id) }
}
/** Loads the files first, then switches, so the page never jumps through a fallback. */
export async function setPairing(id: string, persist = true) {
  if (!isUsable(id)) return
  await loadPairing(id)
  document.documentElement.setAttribute("data-font-pairing", id)
  if (persist) { try { localStorage.setItem(KEY, id) } catch {} }
  window.dispatchEvent(new CustomEvent("ttech:font", { detail: id }))
}
