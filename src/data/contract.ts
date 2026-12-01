/**
 * T-Tech API contract (DRAFT, none existed in _Shared).
 * Everything here is what the screens need. Field names are proposals for the back end to accept or change.
 * All money is whole Malawi Kwacha (MWK). All times are ISO 8601.
 * See deliverables/API_CONTRACT.md for the endpoint list.
 */
export type ProductId = "banners" | "stickers" | "tshirts" | "idcards" | "large"
export type Glyph = "banner" | "sticker" | "tshirt" | "card" | "large"

export type QuestionOption = { value: string; label: string; hint?: string; css?: string; pattern?: "smooth" | "mesh" | "weave"; wcm?: number; hcm?: number }
export type Question = { id: string; label: string; type: "swatch" | "size" | "choice" | "number" | "text"; options?: QuestionOption[]; help?: string; required?: boolean; min?: number; unit?: string; materialPicker?: boolean }
export type ProductType = { id: string; label: string; hint: string; questions: Question[] }
export type Product = { id: ProductId; name: string; short: string; blurb: string; turnaround: string; glyph: Glyph; image?: string; imageAlt?: string; types: ProductType[]; artworkRules: string[] }

export type PortfolioItem = { id: string; title: string; product: ProductId; date: string; tone: number; imageUrl?: string; imageAlt?: string; privacyChecked: boolean }

export type QuoteTag = "Draft" | "Waiting for quote" | "Sent" | "Accepted" | "Expired" | "Checking"
export type QuoteLine = { id: string; productId: ProductId; product: string; size: string; material: string; finishing: string; qty: number; price: number; imageUrl?: string }
export type StaffAnswer = { question: string; answer: string }
export type Quote = {
  id: string; ref: string; tag: QuoteTag; createdAt: string; sentAt?: string; expiresAt?: string
  fulfilment: "collection" | "delivery"; delivery?: { address: string; recipient: string; phone: string; notes: string }
  lines: QuoteLine[]; answers: StaffAnswer[]; turnaround: string; transport?: number
  acceptance?: { at: string; name: string; stage: "checking" | "approved" | "proof_rejected" }
  orderId?: string; requestSummary: string[]
}

export type OrderStatus = "Quote sent" | "Awaiting payment" | "Artwork review" | "In production" | "Ready" | "Completed" | "Cancelled"
export type PaymentStatus = "unpaid" | "partly paid" | "paid" | "refunded" | "payment being checked"
export type ArtworkState = "approved" | "needs correction" | "rejected" | "in review"
export type OrderFile = { id: string; name: string; size: number; uploadedAt: string; state: ArtworkState; note?: string }
export type Message = { id: string; from: "staff" | "you"; at: string; topic: string; text: string; voice?: boolean }
export type Order = {
  id: string; number: string; quoteId: string; status: OrderStatus; payment: PaymentStatus; createdAt: string; estFinish: string
  fulfilment: "collection" | "delivery"; deliveryFailed?: boolean; completedAt?: string
  lines: QuoteLine[]; transport?: number; files: OrderFile[]; proof?: { savedAt: string; by: string }
  depositApproved: boolean; artworkApproved: boolean; messages: Message[]
}

export type Method = "cash" | "airtel" | "tnm" | "card" | "bank" | "mobile"
export type MessageTopic = "change" | "mistake" | "complaint" | "suggestion" | "question" | "other"
export type FileRec = { id: string; name: string; size: number; type: string; progress: number; state: "uploading" | "done" | "failed"; error?: string }
export type VoiceRec = { id: string; ms: number; mime: string; source: "recorded" | "attached" }
/** Voice notes by box ("description", "questions"). Older drafts stored one note per box, so readers must accept both. */
export type VoiceMap = Record<string, VoiceRec[] | VoiceRec | undefined>
export type DraftItem = { id: string; product: ProductId; kind?: string; liked: string[]; answers: Record<string, string | number>; files: FileRec[]; description: string; questions: string; voice: VoiceMap }

/* ---------------- Staff area (admin) ---------------- */
export type AdminItem = { id: string; product: ProductId; kind?: string; name: string; qty: string; answers: { q: string; a: string }[]; liked: { title: string; src: string }[]; files: { name: string; size: number }[]; description: string; voiceMs?: number; questions: string }
export type AdminRequest = {
  id: string; ref: string; state: "new" | "waiting" | "revive"; receivedAt: string
  customer: { name: string; phone: string; email: string }; callMe?: boolean
  items: AdminItem[]; fulfilment: "collection" | "delivery"; delivery?: { address: string; recipient: string; phone: string; notes: string }
  deadline?: string; instructions: string
}
export type AdminPayment = { id: string; ref: string; customer: string; kind: "deposit" | "balance"; amount: number; method: Method; submittedAt: string; hasProof: boolean; reference?: string; state: "pending" | "approved" | "rejected"; log: string[] }
export type AdminThreadMsg = { from: "customer" | "staff"; at: string; text: string }
export type AdminMessage = { id: string; customer: string; refLabel: string; refPath: string; topic: string; at: string; voice?: boolean; thread: AdminThreadMsg[]; replied: boolean }
export type AdminRevive = { id: string; quoteRef: string; quotePath: string; customer: string; expiredAt: string; requestedAt: string; total: number; state: "checking" | "reactivated" | "updating" }
export type AdminArtwork = { id: string; orderNumber: string; orderPath: string; customer: string; file: string; size: number; uploadedAt: string; state: ArtworkState; note?: string }
export type AdminJob = { id: string; number: string; orderPath: string; customer: string; summary: string; status: OrderStatus; estFinish: string; payment: PaymentStatus }
export type AdminData = {
  requests: AdminRequest[]; payments: AdminPayment[]; messages: AdminMessage[]; revives: AdminRevive[]; artwork: AdminArtwork[]; jobs: AdminJob[]
  sales: { day: { label: string; mwk: number }[]; week: { label: string; mwk: number }[]; month: { label: string; mwk: number }[] }
  orders: { received: number; completed: number; cancelled: number; pending: number }
  activity: { at: string; who: string; what: string }[]
}
