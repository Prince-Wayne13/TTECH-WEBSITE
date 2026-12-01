import { preview } from "../app/store"
import { wait } from "../lib/cx"
import { PORTFOLIO, QUOTES, ORDERS, QUOTE_LIST, ORDER_LIST } from "./stub"
import { ADMIN, REQUESTS } from "./admin"
import { PRODUCTS } from "./products"
import type { Quote, Order, AdminData, AdminRequest } from "./contract"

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
  quotes: () => gate((): Quote[] => (preview.get().pageState === "empty" ? [] : QUOTE_LIST), 600),
  orders: () => gate((): Order[] => (preview.get().pageState === "empty" ? [] : ORDER_LIST), 600),
  admin: () => gate((): AdminData => ADMIN, 600),
  adminRequest: (id: string) => gate((): AdminRequest | null => REQUESTS.find((r) => r.id === id) ?? null, 600),
  async sendQuote() { await wait(900); if (preview.get().sendFails) throw new Error("We could not send the quote. Nothing was sent. Try again."); return { ok: true } },
  async staffAction() { await wait(600); return { ok: true } },
  async sendRequest() { await wait(900); if (preview.get().sendFails) throw new Error("We could not send your request. Your answers are saved. Try again, or use Talk to staff."); return { ref: "Q-0007" } },
  async saveDraft() { await wait(500); return { ok: true } },
  async sendMessage() { await wait(800); return { ok: true } },
  async callMe() { await wait(700); return { ok: true } },
  async pay() { await wait(900); return { ok: true } },
  /** Mock of POST /payments/online (PayChangu). The real server verifies with PayChangu, then creates the order on a verified deposit. A number ending 0000 always fails. */
  async payOnline(a: { method: "airtel" | "tnm" | "card"; amount: number; phone?: string; kind: "deposit" | "balance"; ref: string }) {
    await wait(1800)
    if (preview.get().payFails || (a.phone ?? "").endsWith("0000")) throw new Error("The payment did not go through. You were not charged. Check your balance and try again, or pay cash at the shop.")
    return { status: "verified" as const, reference: "PC-" + Math.random().toString(36).slice(2, 8).toUpperCase(), orderCreated: a.kind === "deposit" }
  },
  /** Mock of POST /payments/cash-intent. Staff record the cash in the Inbox. */
  async payCash(_a: { amount: number; kind: "deposit" | "balance"; ref: string }) { await wait(600); return { status: "awaiting_shop" as const } },
  async revive() { await wait(700); return { ok: true } },
  async auth() { await wait(700); return { ok: true } },
}
