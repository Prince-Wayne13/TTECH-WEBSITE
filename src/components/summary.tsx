import { cx, mwk, fmtDate } from "../lib/cx"
import { Visual, Tag } from "../ui/primitives"
import { Icon } from "../ui/icons"
import type { QuoteLine, StaffAnswer } from "../data/contract"
import { PRODUCTS } from "../data/products"

export const totals = (lines: QuoteLine[], transport = 0) => { const sub = lines.reduce((s, l) => s + l.price, 0); const total = sub + transport; const deposit = Math.round(total / 2); return { sub, total, deposit, balance: total - deposit } }
const Row = ({ k, v, strong, rule }: { k: string; v: React.ReactNode; strong?: boolean; rule?: boolean }) => <div className={cx("flex items-baseline justify-between gap-4 py-2", rule && "border-t border-border", strong && "text-[16px] font-semibold")}><dt className={strong ? "" : "text-muted-foreground"}>{k}</dt><dd className="tabular-nums">{v}</dd></div>

/** Sticky right column: line items, staff answers, turnaround, transport, totals, expiry. Sample figures only. */
export function SummaryPanel({ lines, answers, turnaround, transport, expiresAt, expired, paid, showAnswers = true }: { lines: QuoteLine[]; answers?: StaffAnswer[]; turnaround?: string; transport?: number; expiresAt?: string; expired?: boolean; paid?: number; showAnswers?: boolean }) {
  const t = totals(lines, transport)
  return (
    <aside aria-label="Quote summary" className="border border-border bg-card lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-border px-5 py-3"><h2 className="t-card">Your items</h2><Tag size="S" tone="soft">Sample figures</Tag></div>
      <ul className="divide-y divide-border px-5">
        {lines.map((l) => (
          <li key={l.id} className="flex gap-3 py-4">
            <div className="size-16 shrink-0 border border-border"><Visual glyph={PRODUCTS.find((p) => p.id === l.productId)?.glyph ?? "large"} tone={l.productId.length} label={false} crop={false} src={l.imageUrl} alt={`${l.product}, photo placeholder`} /></div>
            <div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{l.product}</p><p className="text-[12px] text-muted-foreground">{l.size} · {l.material} · {l.finishing}</p><p className="text-[12px] text-muted-foreground">Quantity {l.qty}</p></div>
            <p className="shrink-0 text-[14px] font-semibold tabular-nums">{mwk(l.price)}</p>
          </li>
        ))}
      </ul>
      {showAnswers && answers && answers.length > 0 && (
        <div className="border-t border-border px-5 py-4"><h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Staff answers to your questions</h3>
          <dl className="space-y-3 text-[14px]">{answers.map((a) => <div key={a.question}><dt className="font-semibold">{a.question}</dt><dd className="text-muted-foreground">{a.answer}</dd></div>)}</dl></div>
      )}
      <dl className="border-t border-border px-5 py-2 text-[14px]">
        <Row k="Items" v={mwk(t.sub)} />
        {transport ? <Row k="Transport (added by staff)" v={mwk(transport)} /> : null}
        <Row k="Total" v={mwk(t.total)} strong rule />
        <Row k="50% deposit" v={mwk(t.deposit)} />
        <Row k={paid !== undefined ? "Balance still to pay" : "Balance (other 50%)"} v={mwk(paid !== undefined ? t.total - paid : t.balance)} />
      </dl>
      <div className="space-y-1.5 border-t border-border px-5 py-3 text-[12px] text-muted-foreground">
        {turnaround && <p className="flex gap-2"><Icon name="clock" size={14} className="mt-0.5 shrink-0" />Turnaround: {turnaround}</p>}
        {expiresAt && <p className="flex gap-2"><Icon name="info" size={14} className="mt-0.5 shrink-0" />{expired ? `Expired on ${fmtDate(expiresAt)}` : `Valid until ${fmtDate(expiresAt)} (14 days)`}</p>}
      </div>
    </aside>
  )
}
