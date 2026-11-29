import { cx } from "../lib/cx"
import { Icon } from "../ui/icons"
import { ORDER_FLOW } from "../data/config"
import type { Order, OrderStatus, Quote, QuoteTag } from "../data/contract"

/** Compact progress dots. The current step is named, the others are dots. Works for quotes and orders. */
export function StageDots({ steps, cur, state = "normal" }: { steps: readonly string[]; cur: number; state?: "normal" | "warn" | "done" }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Step ${cur + 1} of ${steps.length}: ${steps[cur]}`}>
      {steps.map((s, i) => {
        const done = i < cur || state === "done", now = i === cur && state !== "done"
        return (
          <li key={s} className="flex items-center gap-1.5" aria-current={now ? "step" : undefined}>
            <span aria-hidden="true" className={cx("grid size-4 place-items-center rounded-ctl border", done ? "border-primary bg-primary text-primary-foreground" : now ? (state === "warn" ? "border-destructive bg-card outline outline-2 outline-destructive" : "border-accent bg-card outline outline-2 outline-accent") : "border-border bg-card")}>{done && <Icon name="check" size={11} strokeWidth={2.5} />}</span>
            {now && <span className="text-[12px] font-semibold">{s}</span>}
            {i < steps.length - 1 && <span aria-hidden="true" className={cx("h-px w-3 sm:w-5", i < cur || state === "done" ? "bg-primary" : "bg-border")} />}
          </li>
        )
      })}
    </ol>
  )
}
export const QUOTE_STEPS_SHORT = ["Request", "Waiting", "Quote sent", "Accepted"] as const
const QI: Record<QuoteTag, number> = { Draft: 0, "Waiting for quote": 1, Sent: 2, Expired: 2, Checking: 2, Accepted: 3 }
export const QuoteStage = ({ tag }: { tag: QuoteTag }) => <StageDots steps={QUOTE_STEPS_SHORT} cur={QI[tag]} state={tag === "Expired" ? "warn" : tag === "Accepted" ? "done" : "normal"} />
export const OrderStage = ({ status }: { status: OrderStatus }) => status === "Cancelled" ? <span className="text-[12px] font-semibold text-destructive">Cancelled</span> : <StageDots steps={ORDER_FLOW} cur={Math.max(0, ORDER_FLOW.indexOf(status as any))} state={status === "Completed" ? "done" : "normal"} />

/** What the customer should do next, in plain words. `mine` means it is the customer's turn. */
export function quoteNext(q: Quote): { text: string; mine: boolean } {
  switch (q.tag) {
    case "Draft": return { text: "Finish your request and send it.", mine: true }
    case "Waiting for quote": return { text: "We are pricing it. Nothing to do.", mine: false }
    case "Sent": return { text: "Read the quote and pay 50% to start.", mine: true }
    case "Accepted": return { text: q.orderId ? "Accepted. Follow it in My orders." : "Accepted. Staff are checking your payment.", mine: false }
    case "Expired": return { text: "Expired. Press Revive.", mine: true }
    case "Checking": return { text: "We are checking the price. Nothing to do.", mine: false }
  }
}
export function orderNext(o: Order): { text: string; mine: boolean } {
  const unpaid = o.payment !== "paid" && o.payment !== "refunded"
  switch (o.status) {
    case "Quote sent": return { text: "Read the quote and pay 50%.", mine: true }
    case "Awaiting payment": return { text: "Pay the 50% deposit.", mine: true }
    case "Artwork review": return o.files.length === 0 ? { text: "Upload your artwork.", mine: true } : { text: "Staff are checking your artwork.", mine: false }
    case "In production": return { text: "Printing. Nothing to do.", mine: false }
    case "Ready": return unpaid ? { text: "Finished. Pay the other 50% to collect.", mine: true } : { text: "Finished. Come and collect it.", mine: true }
    case "Completed": return { text: "You have your order.", mine: false }
    case "Cancelled": return { text: "This order will not go ahead.", mine: false }
  }
}
