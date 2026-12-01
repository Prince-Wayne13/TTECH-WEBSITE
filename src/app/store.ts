import { createStore, useStore } from "../lib/store"
import type { DraftItem, FileRec, QuoteTag, OrderStatus, PaymentStatus } from "../data/contract"
import { idbDel } from "../lib/idb"
import { uid } from "../lib/cx"
import { voiceNotes } from "../lib/voicemap"

/* ---------------- session ---------------- */
export const session = createStore({ signedIn: false, staff: "" as string, returnTo: "" as string }, "ttech.session")
export const useSession = () => useStore(session)

/* ---------------- design-review preview (not part of the product) ---------------- */
export type PageState = "ready" | "loading" | "empty" | "error"
export const preview = createStore({
  open: false,
  pageState: "ready" as PageState,
  quoteTag: "auto" as "auto" | QuoteTag,
  acceptedStage: "auto" as "auto" | "checking" | "approved" | "proof_rejected",
  orderStatus: "auto" as "auto" | OrderStatus,
  payment: "auto" as "auto" | PaymentStatus,
  fulfilment: "auto" as "auto" | "collection" | "delivery",
  deliveryFailed: false,
  voice: "auto" as "auto" | "idle" | "listening" | "processing" | "error" | "disabled",
  uploadFails: false,
  sendFails: false,
  payFails: false,
})
export const usePreview = () => useStore(preview)

/* ---------------- one pop-up at a time ---------------- */
export type ModalView = { view: string; props?: any }
export const modal = createStore({ current: null as ModalView | null, back: null as ModalView | null })
export const useModal = () => useStore(modal)
let opener: HTMLElement | null = null
export const openModal = (view: string, props: any = {}) => {
  if (view === "auth") { location.hash = "/sign-in" + (props.returnTo ? "?next=" + encodeURIComponent(props.returnTo) : ""); return }
  if (!modal.get().current) opener = document.activeElement as HTMLElement
  modal.set({ current: { view, props }, back: null })
}
/** Help inside a pop-up swaps the content and offers Back. Pop-ups never stack. */
export const swapModal = (view: string, props: any = {}, withBack = true) => {
  const cur = modal.get().current
  modal.set({ current: { view, props }, back: withBack && cur ? cur : null })
}
export const backModal = () => { const b = modal.get().back; if (b) modal.set({ current: b, back: null }) }
export const closeModal = () => {
  modal.set({ current: null, back: null })
  setTimeout(() => { try { opener?.focus() } catch {} opener = null }, 0)
}

/* ---------------- quote draft (autosaved on this device) ---------------- */
export type Draft = {
  items: DraftItem[]; activeId: string | null; step: 1 | 2 | 3 | 4
  deadline: string; fulfilment: "collection" | "delivery"
  delivery: { address: string; recipient: string; phone: string; notes: string }
  instructions: string; savedAt?: string; savedToDrafts?: boolean; sentAt?: string
}
export const emptyDraft = (): Draft => ({ items: [], activeId: null, step: 1, deadline: "", fulfilment: "collection", delivery: { address: "", recipient: "", phone: "", notes: "" }, instructions: "" })
export const draft = createStore<Draft>(emptyDraft(), "ttech.draft")
export const useDraft = () => useStore(draft)

export const newItem = (product: DraftItem["product"]): DraftItem => ({ id: uid("it"), product, liked: [], answers: {}, files: [], description: "", questions: "", voice: {} })
const touch = () => draft.set({ savedAt: new Date().toISOString() })
export function patchItem(id: string, fn: (i: DraftItem) => Partial<DraftItem>) {
  draft.set((d) => ({ items: d.items.map((i) => (i.id === id ? { ...i, ...fn(i) } : i)), savedAt: new Date().toISOString() }))
}
export function addItem(product: DraftItem["product"]) {
  const it = newItem(product)
  draft.set((d) => ({ items: [...d.items, it], activeId: it.id, savedAt: new Date().toISOString() }))
  return it
}
export function removeItem(id: string) {
  const it = draft.get().items.find((i) => i.id === id)
  it?.files.forEach((f) => idbDel("file:" + f.id)); voiceNotes(it?.voice).forEach((n) => idbDel("voice:" + n.id))
  draft.set((d) => { const items = d.items.filter((i) => i.id !== id); return { items, activeId: items.at(-1)?.id ?? null, step: items.length ? d.step : 1, savedAt: new Date().toISOString() } })
}
export const setDraft = (p: Partial<Draft>) => { draft.set({ ...p, savedAt: new Date().toISOString() }); void touch }
export const clearDraft = () => { draft.get().items.forEach((i) => { i.files.forEach((f) => idbDel("file:" + f.id)) }); draft.set({ ...emptyDraft(), savedAt: undefined, sentAt: undefined, savedToDrafts: undefined }) }
// A refresh interrupts any upload in flight: say so instead of showing a progress bar that never finishes.
export const settleInterrupted = () => draft.set((d) => ({ items: d.items.map((i) => ({ ...i, files: i.files.map((f): FileRec => f.state === "uploading" ? { ...f, state: "failed", error: "The upload was interrupted. Your file is still saved here: press Try again." } : f) })) }))

/** Top nav: full or minimised (remembered on this device). */
export const chrome = createStore({ navMin: false }, "ttech.nav")
export const useChrome = () => useStore(chrome)
