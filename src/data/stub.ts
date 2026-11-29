import type { PortfolioItem, Quote, Order, QuoteLine } from "./contract"
import { PH, img } from "./config"

/** One place for all stub data. Every number and name here is SAMPLE data for design review. */
export const USER = { name: "Sample Customer", phone: "+265 000 000 000" + PH, email: "customer@example.invalid" }

const t = (title: string, product: any, date: string, tone: number, file?: string, alt?: string, privacyChecked = true): PortfolioItem => ({ id: "p_" + title.toLowerCase().replace(/\W+/g, "_").slice(0, 24), title, product, date, tone, privacyChecked, imageUrl: file ? img("portfolio/" + file) : undefined, imageAlt: alt })
/** Real photos of T-Tech work. Items with privacyChecked false show a client name or logo: get permission before going live. Sticker photos are still placeholders. */
export const PORTFOLIO: PortfolioItem[] = [
  t("Pull-up banner set", "banners", "2026-11-10", 0, "rollup-banners-3.webp", "Two pull-up banners with a crest, vision and mission text", false),
  t("Roll-up banner stands in a row", "banners", "2026-11-08", 1, "rollup-banners-2.webp", "Row of maroon, green and pink roll-up banners", false),
  t("Roll-up banners, full run", "banners", "2026-11-06", 2, "rollup-banners-1.webp", "Many roll-up banners lined up for an event", false),
  t("Shop sign panel", "large", "2026-10-28", 3, "shop-sign.webp", "Printed shop sign panel with logo and contact details", false),
  t("Event stage backdrop", "large", "2026-10-20", 4, "stage-backdrop.webp", "Printed stage backdrop with Christmas trees and a red carpet"),
  t("Delivery bike box branding", "large", "2026-10-12", 0, "motorbike-box.webp", "Motorbike with a branded delivery box"),
  t("Truck wall vinyl wrap", "large", "2026-10-04", 1, "truck-wrap.webp", "Colourful printed vinyl wrap on a truck body"),
  t("ID lanyards with card holders", "idcards", "2026-10-30", 2, "id-lanyards.webp", "Printed lanyards in grey, red, blue and black with ID card holders"),
  t("PVC cards and lanyards", "idcards", "2026-10-18", 3, "pvc-cards.webp", "PVC ID cards, tags and lanyards"),
  t("Loyalty card, free car wash", "idcards", "2026-09-26", 4, "loyalty-card.webp", "Black loyalty card for a free car wash"),
  t("Branded polos and shirts", "tshirts", "2026-10-25", 0, "polos-shirts.webp", "Red polo, blue shirt, umbrella and mug with a logo"),
  t("Embroidered caps", "tshirts", "2026-10-15", 1, "caps.webp", "Black caps with an embroidered star logo"),
  t("T-shirt and hoodie prints", "tshirts", "2026-10-02", 2, "tshirt-prints.webp", "Printed T-shirts and a hoodie beside a printer"),
  t("Branded mug", "tshirts", "2026-09-20", 3, "mug.webp", "White mug printed with the T-Tech logo"),
  t("Shop window stickers", "stickers", "2026-03-30", 3), t("Jar labels, one colour", "stickers", "2026-03-11", 4), t("Sticker sheets for a launch", "stickers", "2026-02-27", 0),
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
  "q-acc-2": base("q-acc-2", "Q-0008", "Accepted", { sentAt: iso(-12), expiresAt: iso(2), orderId: "o-1002", acceptance: { at: iso(-9), name: "Sample Customer", stage: "approved" }, requestSummary: ["Pull-up banner x 4"] }),
  "q-acc-3": base("q-acc-3", "Q-0009", "Accepted", { sentAt: iso(-22), expiresAt: iso(-8), orderId: "o-1003", acceptance: { at: iso(-18), name: "Sample Customer", stage: "approved" }, requestSummary: ["PVC ID cards x 40"] }),
  "q-acc-4": base("q-acc-4", "Q-0010", "Accepted", { sentAt: iso(-40), expiresAt: iso(-26), orderId: "o-1004", acceptance: { at: iso(-36), name: "Sample Customer", stage: "approved" }, requestSummary: ["Branded T-shirts x 24"] }),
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
export const ORDERS: Record<string, Order> = {
  "o-1001": tail("o-1001", "In production", "partly paid", { proof: { savedAt: iso(-2), by: "Staff" } }),
  "o-1002": tail("o-1002", "Artwork review", "partly paid", { number: "TT-0002", quoteId: "q-acc-2", createdAt: iso(-9), estFinish: iso(8), files: [], artworkApproved: false, messages: [] }),
  "o-1003": tail("o-1003", "Ready", "partly paid", { number: "TT-0003", quoteId: "q-acc-3", createdAt: iso(-18), estFinish: iso(-1), messages: [] }),
  "o-1004": tail("o-1004", "Completed", "paid", { number: "TT-0004", quoteId: "q-acc-4", createdAt: iso(-36), estFinish: iso(-28), completedAt: iso(-26), messages: [] }),
}
export const QUOTE_LIST = Object.values(QUOTES)
export const ORDER_LIST = Object.values(ORDERS)
