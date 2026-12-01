import { img } from "./config"
import type { AdminData, AdminRequest } from "./contract"

/** SAMPLE staff data for design review. Names, numbers and amounts are made up. */
const iso = (d: number) => new Date(Date.now() + d * 86400000).toISOString()
const L = (title: string, file: string) => ({ title, src: img("portfolio/" + file) })

export const REQUESTS: AdminRequest[] = [
  { id: "r-2001", ref: "Q-0002", state: "new", receivedAt: iso(-0.2), customer: { name: "Sample Customer A", phone: "+265 000 000 001", email: "a@example.invalid" }, callMe: true,
    fulfilment: "delivery", delivery: { address: "Plot 00, Area 00, Lilongwe", recipient: "Sample Recipient", phone: "+265 000 000 001", notes: "Call when you arrive." }, deadline: iso(9), instructions: "Need everything before the church conference.",
    items: [
      { id: "i1", product: "banners", name: "Pull-up banners", qty: "2", answers: [{ q: "Main colour", a: "Deep blue" }, { q: "Side colour", a: "White" }, { q: "Size", a: "85 x 200 cm" }, { q: "Material", a: "Needs confirming" }], liked: [L("Pull-up banner set", "rollup-banners-3.webp"), L("Roll-up banner stands in a row", "rollup-banners-2.webp")], files: [{ name: "logo-final.pdf", size: 2_400_000 }], description: "Our logo at the top, the words Welcome to the conference in the middle, our phone number at the bottom.", voiceMs: 42000, questions: "Can the stands be delivered together with the banners?" },
      { id: "i2", product: "tshirts", name: "Branded T-shirts", qty: "12", answers: [{ q: "Shirt colour", a: "White" }, { q: "Print size", a: "A4 front" }, { q: "Sizes", a: "4 M, 5 L, 3 XL" }], liked: [L("Branded polos and shirts", "polos-shirts.webp")], files: [], description: "Same logo on the chest, small.", questions: "" },
    ] },
  { id: "r-2002", ref: "Q-0011", state: "new", receivedAt: iso(-0.6), customer: { name: "Sample Customer B", phone: "+265 000 000 002", email: "b@example.invalid" },
    fulfilment: "collection", instructions: "", items: [
      { id: "i1", product: "idcards", name: "PVC ID cards", qty: "40", answers: [{ q: "Card side", a: "Both sides" }, { q: "Lanyard hole", a: "Yes" }, { q: "Photo on card", a: "Yes" }], liked: [L("ID lanyards with card holders", "id-lanyards.webp")], files: [{ name: "card-front.png", size: 1_100_000 }, { name: "card-back.png", size: 900_000 }], description: "Staff cards for a school. Photo left, name and number right.", questions: "Do you print photos from a spreadsheet?" },
    ] },
  { id: "r-2003", ref: "Q-0012", state: "waiting", receivedAt: iso(-1.4), customer: { name: "Sample Customer C", phone: "+265 000 000 003", email: "c@example.invalid" },
    fulfilment: "collection", instructions: "Big job. Please call before pricing.", items: [
      { id: "i1", product: "large", name: "Large-format print", qty: "1", answers: [{ q: "Size", a: "3 x 2 m" }, { q: "Material", a: "Vinyl" }, { q: "Where it goes", a: "Shop wall" }], liked: [L("Shop sign panel", "shop-sign.webp"), L("Truck wall vinyl wrap", "truck-wrap.webp")], files: [{ name: "wall-design.zip", size: 8_700_000 }], description: "Full colour wall wrap for our new shop.", questions: "Can you install it?" },
    ] },
]

export const ADMIN: AdminData = {
  requests: REQUESTS,
  payments: [
    { id: "pay1", ref: "Q-0004", customer: "Sample Customer D", kind: "deposit", amount: 194500, method: "cash", submittedAt: iso(-0.1), hasProof: false, state: "pending", log: ["Customer chose to pay cash at the shop."] },
    { id: "pay2", ref: "TT-0003", customer: "Sample Customer E", kind: "balance", amount: 85000, method: "cash", submittedAt: iso(-0.3), hasProof: false, state: "pending", log: [] },
    { id: "pay3", ref: "TT-0002", customer: "Sample Customer F", kind: "balance", amount: 120000, method: "airtel", submittedAt: iso(-1.1), hasProof: false, reference: "PC-7K2QXA", state: "approved", log: ["Verified by PayChangu. The order is paid in full."] },
    { id: "pay4", ref: "Q-0002", customer: "Sample Customer A", kind: "deposit", amount: 76000, method: "tnm", submittedAt: iso(-1.6), hasProof: false, reference: "PC-M4D9TB", state: "approved", log: ["Verified by PayChangu. The order TT-0005 was created."] },
    { id: "pay5", ref: "Q-0011", customer: "Sample Customer B", kind: "deposit", amount: 54000, method: "card", submittedAt: iso(-2), hasProof: false, state: "rejected", log: ["The card was declined. The customer was told and can try again."] },
  ],
  messages: [
    { id: "m1", customer: "Sample Customer G", refLabel: "Order TT-0001", refPath: "/order/o-1001", topic: "Change my order or quote", at: iso(-0.15), voice: true, replied: false, thread: [{ from: "customer", at: iso(-0.15), text: "Voice note (0:18). Please make the banner blue darker and move the phone number up." }] },
    { id: "m2", customer: "Sample Customer H", refLabel: "Quote Q-0003", refPath: "/quote/q-sent", topic: "Question", at: iso(-0.8), replied: false, thread: [{ from: "customer", at: iso(-0.8), text: "Can the stickers be cut round? And is delivery to Area 00 possible?" }] },
    { id: "m3", customer: "Sample Customer I", refLabel: "Order TT-0004", refPath: "/order/o-1004", topic: "Report a mistake", at: iso(-2), replied: true, thread: [{ from: "customer", at: iso(-2), text: "Two shirts have the logo too low." }, { from: "staff", at: iso(-1.8), text: "Sorry about that. Please bring them in and we will reprint the two shirts." }] },
  ],
  revives: [
    { id: "rv1", quoteRef: "Q-0006", quotePath: "/quote/q-checking", customer: "Sample Customer J", expiredAt: iso(-6), requestedAt: iso(-0.4), total: 389000, state: "checking" },
    { id: "rv2", quoteRef: "Q-0005", quotePath: "/quote/q-expired", customer: "Sample Customer K", expiredAt: iso(-9), requestedAt: iso(-1.2), total: 144000, state: "checking" },
  ],
  artwork: [
    { id: "a1", orderNumber: "TT-0002", orderPath: "/order/o-1002", customer: "Sample Customer F", file: "pull-up-front.pdf", size: 3_200_000, uploadedAt: iso(-0.2), state: "in review" },
    { id: "a2", orderNumber: "TT-0001", orderPath: "/order/o-1001", customer: "Sample Customer G", file: "banner-front.png", size: 6_100_000, uploadedAt: iso(-3), state: "needs correction", note: "The picture is blurry at this size." },
  ],
  jobs: [
    { id: "j1", number: "TT-0001", orderPath: "/order/o-1001", customer: "Sample Customer G", summary: "Pull-up banner x 2, T-shirts x 12", status: "In production", estFinish: iso(5), payment: "partly paid" },
    { id: "j2", number: "TT-0003", orderPath: "/order/o-1003", customer: "Sample Customer E", summary: "PVC ID cards x 40", status: "Ready", estFinish: iso(-1), payment: "partly paid" },
    { id: "j3", number: "TT-0002", orderPath: "/order/o-1002", customer: "Sample Customer F", summary: "Pull-up banner x 4", status: "Artwork review", estFinish: iso(8), payment: "partly paid" },
  ],
  sales: {
    day: [{ label: "Mon", mwk: 180000 }, { label: "Tue", mwk: 95000 }, { label: "Wed", mwk: 310000 }, { label: "Thu", mwk: 140000 }, { label: "Fri", mwk: 420000 }, { label: "Sat", mwk: 260000 }, { label: "Sun", mwk: 0 }],
    week: [{ label: "W1", mwk: 1050000 }, { label: "W2", mwk: 880000 }, { label: "W3", mwk: 1320000 }, { label: "W4", mwk: 1405000 }],
    month: [{ label: "Jun", mwk: 3100000 }, { label: "Jul", mwk: 3650000 }, { label: "Aug", mwk: 2900000 }, { label: "Sep", mwk: 4200000 }, { label: "Oct", mwk: 4655000 }],
  },
  orders: { received: 38, completed: 29, cancelled: 2, pending: 7 },
  activity: [
    { at: iso(-0.05), who: "Galf", what: "Approved deposit for Q-0004 (mobile money)" },
    { at: iso(-0.4), who: "Prince", what: "Sent quote Q-0003 to the customer" },
    { at: iso(-1), who: "Galf", what: "Uploaded proof of payment for TT-0003 on the customer's behalf" },
    { at: iso(-1.2), who: "Prince", what: "Revived quote Q-0005 after checking the price" },
    { at: iso(-2), who: "Galf", what: "Changed TT-0001 to In production" },
  ],
}
