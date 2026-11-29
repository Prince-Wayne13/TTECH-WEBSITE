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
export type Product = { id: ProductId; name: string; short: string; blurb: string; turnaround: string; glyph: Glyph; image?: string; imageAlt?: string; questions: Question[]; artworkRules: string[] }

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

export type Method = "cash" | "bank" | "mobile"
export type MessageTopic = "change" | "mistake" | "complaint" | "suggestion" | "question" | "other"
export type FileRec = { id: string; name: string; size: number; type: string; progress: number; state: "uploading" | "done" | "failed"; error?: string }
export type VoiceRec = { id: string; ms: number; mime: string; source: "recorded" | "attached" }
export type DraftItem = { id: string; product: ProductId; liked: string[]; answers: Record<string, string | number>; files: FileRec[]; description: string; questions: string; voice: { description?: VoiceRec; questions?: VoiceRec } }
