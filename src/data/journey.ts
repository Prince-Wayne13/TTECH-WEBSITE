import type { OrderStatus, QuoteTag } from "./contract"
import { PH } from "./config"

/** The customer journey in plain words. Used by How to Order, My quotes and My orders so every page tells the same story. */
export type Stage = {
  id: string; title: string; who: "You" | "T-Tech"; tag: string; summary: string
  you: string[]; we: string[]; time: string; cta?: { label: string; href: string }
}
export const STAGES: Stage[] = [
  { id: "ask", title: "Ask for a quote", who: "You", tag: "Draft", summary: "Pick what you want printed and tell us the details. This is a request, not a purchase. Nothing is charged.",
    you: ["Pick a product, such as banners.", "Look at past work and tick the ones you like (you can skip this).", "Answer a few short questions, such as colours and size.", "Add your own design, describe it, or record a voice note."],
    we: ["Nothing yet. You can stop at any time: Save and finish later keeps it as a Draft."], time: "About 5 minutes", cta: { label: "Start a request", href: "#/get-a-quote" } },
  { id: "wait", title: "We write your quote", who: "T-Tech", tag: "Waiting for quote", summary: "Staff read your request, check the design and work out the price. There is nothing for you to do now.",
    you: ["Wait. You do not need to send anything else.", "If you are in a hurry, press Talk to staff or call the shop."], we: ["Check your answers, pictures and files.", "Work out the price and the finish date.", "Call or message you if we need a better file or more details."], time: "We message you when it is ready" },
  { id: "read", title: "Your quote arrives", who: "You", tag: "Sent", summary: "We send you a link by email. We also send it by WhatsApp or SMS when we can. Open it to see the price, the items and the finish date. It is valid for 14 days.",
    you: ["Read every line of the quote.", "Ask us if something is not right: use Something is wrong or needs changing.", "If 14 days pass, the quote shows Expired. Press Revive and we check the price again."], we: ["Keep the price for 14 days.", "Remind you before it expires."], time: "14 days to decide", cta: { label: "See My quotes", href: "#/my-quotes" } },
  { id: "pay", title: "Agree and pay 50%", who: "You", tag: "Accepted", summary: "Tick the terms and pay half. We confirm your payment straight away and your order is made.",
    you: ["Tick the terms.", "Pay 50% with Airtel Money, TNM Mpamba or a bank card. Or pay cash at the shop.", "There is no picture to upload. We confirm the payment straight away."], we: ["Check the payment with PayChangu. For cash, staff record it at the shop.", "Create your order with its own number."], time: "A few seconds online. Cash: when you pay at the shop." },
  { id: "art", title: "Send your artwork", who: "You", tag: "Artwork review", summary: "Upload your design file. Staff check that it will print well. If it will not, we call you and ask for a better file. There is no charge for asking.",
    you: ["Upload PDF, JPG, PNG or ZIP files, up to 10 MB each.", "Your designer puts the proof on your order. Check it and press Approve."], we: ["Check size, sharpness and margins.", "Tell you if a file needs fixing."], time: "We tell you if a file needs fixing", cta: { label: "See My orders", href: "#/my-orders" } },
  { id: "make", title: "We print", who: "T-Tech", tag: "In production", summary: "Your job is being printed. Your order shows the date we aim to finish.",
    you: ["Wait for our message. You can pay the other 50% at any time."], we: ["Print, cut and finish your job.", "Update the status on your order."], time: "See the estimate on your order" },
  { id: "ready", title: "Ready, pay the rest", who: "You", tag: "Ready", summary: "Your job is finished. Ready does not mean collected. You can only collect when the order is paid in full.",
    you: ["Pay the other 50% if you have not yet. We confirm it straight away."], we: ["Confirm your second payment.", "Keep the job safe for you."], time: "Pay the other half at any time" },
  { id: "done", title: "Collect or delivery", who: "You", tag: "Completed", summary: "Come to the shop, or we deliver and install it. Bring your order number and ID. Then the order is Completed.",
    you: ["Bring your order number and a photo ID.", "For delivery, keep your phone on. We call before we arrive."], we: ["Hand over the job, or deliver and install it.", "Mark the order Completed."], time: "On the day you choose" },
]

/** What every tag means and what to do about it. */
export const TAG_HELP: { tag: QuoteTag | OrderStatus; kind: "Quote" | "Order"; meaning: string; next: string; mine: boolean }[] = [
  { tag: "Draft", kind: "Quote", meaning: "You started a request but have not sent it.", next: "Finish it and press Send request.", mine: true },
  { tag: "Waiting for quote", kind: "Quote", meaning: "We have your request and are pricing it.", next: "Nothing. We will message you.", mine: false },
  { tag: "Sent", kind: "Quote", meaning: "Your quote is ready to read.", next: "Read it, tick the terms and pay 50%.", mine: true },
  { tag: "Accepted", kind: "Quote", meaning: "You agreed and paid. Your order is made, or we are waiting for your cash.", next: "Watch My orders for your order.", mine: false },
  { tag: "Expired", kind: "Quote", meaning: "14 days passed without an answer.", next: "Press Revive.", mine: true },
  { tag: "Checking", kind: "Quote", meaning: "You asked to revive it. Staff are checking the price.", next: "Nothing. It cannot be accepted until we finish checking.", mine: false },
  { tag: "Awaiting payment", kind: "Order", meaning: "We are waiting for your 50% deposit.", next: "Pay the deposit.", mine: true },
  { tag: "Artwork review", kind: "Order", meaning: "We need your file, or we are checking it.", next: "Upload artwork, or fix a file we asked about.", mine: true },
  { tag: "In production", kind: "Order", meaning: "Your job is being printed.", next: "Nothing. We tell you when it is ready.", mine: false },
  { tag: "Ready", kind: "Order", meaning: "Finished and waiting. Not collected yet.", next: "Pay the other 50% if unpaid, then collect.", mine: false },
  { tag: "Completed", kind: "Order", meaning: "You have your order.", next: "Message us if something is wrong.", mine: false },
  { tag: "Cancelled", kind: "Order", meaning: "This order will not go ahead.", next: "Message the shop with questions.", mine: false },
]
