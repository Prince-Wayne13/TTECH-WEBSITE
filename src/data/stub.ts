import type { PortfolioItem, Quote, Order, QuoteLine } from "./contract"
import { PH } from "./config"

/** One place for all stub data. Every number and name here is SAMPLE data for design review. */
export const USER = { name: "Sample Customer", phone: "+265 000 000 000" + PH, email: "customer@example.invalid" }

const t = (title: string, product: any, date: string, tone: number): PortfolioItem => ({ id: "p_" + title.toLowerCase().replace(/\W+/g, "_").slice(0, 24), title, product, date, tone, privacyChecked: true })
export const PORTFOLIO: PortfolioItem[] = [
  t("Conference welcome banner", "banners", "2026-09-14", 0), t("Roll-up stand set of three", "banners", "2026-08-02", 1),
  t("School open day banner", "banners", "2026-06-20", 2), t("Shop window stickers", "stickers", "2026-09-30", 3),
  t("Jar labels, one colour", "stickers", "2026-07-11", 4), t("Sticker sheets for a launch", "stickers", "2026-05-27", 0),
  t("Team T-shirts, front print", "tshirts", "2026-10-05", 1), t("Church choir shirts", "tshirts", "2026-08-23", 2),
  t("Work polos with chest logo", "tshirts", "2026-04-18", 3), t("Staff ID cards, lanyard hole", "idcards", "2026-10-12", 4),
  t("Student cards, standing", "idcards", "2026-03-09", 0), t("Event poster A1", "large", "2026-09-02", 1),
  t("Backlit shop sign film", "large", "2026-07-29", 2), t("Canvas print, A0", "large", "2026-06-01", 3),
]

const line = (id: string, productId: any, product: string, size: string, material: string, finishing: string, qty: number, price: number): QuoteLine => ({ id, productId, product, size, material, finishing, qty, price })
const LINES: QuoteLine[] = [
  line("l1", "banners", "Pull-up banner", "85 × 200 cm", "PVC", "Hemmed edges, eyelets", 2, 180000),
  line("l2", "stickers", "Logo stickers", "10 × 10 cm", "Gloss vinyl", "Cut to shape", 100, 65000),
  line("l3", "tshirts", "Branded T-shirts", "A4 front print", "Cotton", "Heat transfer", 12, 144000),
]
const ANSWERS = [
  { question: "Can the banner stand be delivered with the banner?", answer: "Yes. We deliver and set it up for you. Transport is added below." },
  { question: "Can the stickers be cut round?", answer: "Yes, we cut them to the shape of your logo. No extra charge." },
]
const iso = (d: number) => new Date(Date.now() + d * 86400000).toISOString()
const base = (id: string, ref: string, tag: Quote["tag"], extra: Partial<Quote> = {}): Quote => ({
  id, ref, tag, createdAt: iso(-6), fulfilment: "collection", lines: LINES, answers: ANSWERS, turnaround: "5 working days after artwork and deposit are approved" + PH,
  requestSummary: ["Pull-up banner x 2", "Logo stickers x 100", "Branded T-shirts x 12"], ...extra,
})
export const QUOTES: Record<string, Quote> = {
  "q-draft": base("q-draft", "Q-0001", "Draft", { lines: [], answers: [] }),
  "q-waiting": base("q-waiting", "Q-0002", "Waiting for quote", { lines: [], answers: [] }),
  "q-sent": base("q-sent", "Q-0003", "Sent", { sentAt: iso(-1), expiresAt: iso(13), fulfilment: "delivery", delivery: { address: "Plot 00, Area 00, Lilongwe" + PH, recipient: "Sample Recipient", phone: "+265 000 000 000" + PH, notes: "Call when you arrive." }, transport: 15000 }),
  "q-accepted": base("q-accepted", "Q-0004", "Accepted", { sentAt: iso(-8), expiresAt: iso(6), orderId: "o-1001", acceptance: { at: iso(-1), name: "Sample Customer", stage: "checking" } }),
  "q-expired": base("q-expired", "Q-0005", "Expired", { sentAt: iso(-20), expiresAt: iso(-6) }),
  "q-checking": base("q-checking", "Q-0006", "Checking", { sentAt: iso(-20), expiresAt: iso(-6) }),
}

const tail = (id: string, status: Order["status"], payment: Order["payment"], extra: Partial<Order> = {}): Order => ({
  id, number: "TT-0001" + PH, quoteId: "q-accepted", status, payment, createdAt: iso(-4), estFinish: iso(5), fulfilment: "collection", lines: LINES,
  files: [
    { id: "f1", name: "logo-final.pdf", size: 2_400_000, uploadedAt: iso(-3), state: "approved" },
    { id: "f2", name: "banner-front.png", size: 6_100_000, uploadedAt: iso(-3), state: "needs correction", note: "The picture is blurry at this size. We will call you for a better file." },
  ],
  depositApproved: true, artworkApproved: true,
  messages: [
    { id: "m1", from: "you", at: iso(-3), topic: "Question", text: "Can you print the banner with a darker blue?" },
    { id: "m2", from: "staff", at: iso(-2.8), topic: "Question", text: "Yes. We will use the darker blue. No change to the price." },
  ], ...extra,
})
export const ORDERS: Record<string, Order> = { "o-1001": tail("o-1001", "In production", "partly paid", { proof: { savedAt: iso(-2), by: "Staff" } }) }
export const QUOTE_LIST = Object.values(QUOTES)
export const ORDER_LIST = Object.values(ORDERS)
