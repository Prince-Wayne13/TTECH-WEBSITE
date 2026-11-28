import { preview } from "../app/store"
import { wait } from "../lib/cx"
import { PORTFOLIO, QUOTES, ORDERS } from "./stub"
import { PRODUCTS } from "./products"
import type { Quote, Order } from "./contract"

/** Stub API. Same shapes the real API will return (see contract.ts). The preview panel can force loading, empty and error. */
const gate = async <T,>(data: () => T, delay = 700): Promise<T> => {
  const s = preview.get().pageState
  await wait(delay)
  if (s === "error") throw new Error("We could not reach the server. Check your connection and try again.")
  return data()
}
export const api = {
  products: () => gate(() => (preview.get().pageState === "empty" ? [] : PRODUCTS), 500),
  portfolio: () => gate(() => (preview.get().pageState === "empty" ? [] : PORTFOLIO), 700),
  quote: (id: string) => gate((): Quote | null => (preview.get().pageState === "empty" ? null : QUOTES[id] ?? null), 600),
  order: (id: string) => gate((): Order | null => (preview.get().pageState === "empty" ? null : ORDERS[id] ?? null), 600),
  async sendRequest() { await wait(900); if (preview.get().sendFails) throw new Error("We could not send your request. Your answers are saved. Try again, or use Talk to staff."); return { ref: "Q-0007" } },
  async saveDraft() { await wait(500); return { ok: true } },
  async sendMessage() { await wait(800); return { ok: true } },
  async callMe() { await wait(700); return { ok: true } },
  async pay() { await wait(900); return { ok: true } },
  async revive() { await wait(700); return { ok: true } },
  async auth() { await wait(700); return { ok: true } },
}
