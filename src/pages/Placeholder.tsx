import { Band } from "../components/Band"
import { Tag } from "../ui/primitives"
import { QUOTE_LIST, ORDER_LIST } from "../data/stub"
import { useRoute } from "../app/router"
import { cx } from "../lib/cx"

const TITLES: Record<string, string> = { products: "Products", about: "About us", services: "Services", portfolio: "Portfolio", faqs: "FAQs", contact: "Contact us", "how-to-order": "How to order", "artwork-guidelines": "Artwork guidelines", policies: "Policies", "my-account": "My account", "my-quotes": "My quotes", "my-orders": "My orders" }
/** Simple placeholders for routes outside this build. My quotes and My orders list sample items so every tag can be opened (PROPOSED). */
export default function Placeholder() {
  const r = useRoute(); const key = r.segs[0] ?? ""; const title = TITLES[key] ?? "Page not found"
  return (
    <main id="main" className="pb-10 pt-6"><Band kind="grid" tone="stone" cover={86} side="left" className="py-12"><div className="wrap">
      <p className="eyebrow mb-3">Placeholder page</p>
      <h1 tabIndex={-1} className="display">{title}</h1>
      <p className="mt-5 max-w-[560px] text-[16px] text-muted-foreground">{TITLES[key] ? "This page is not part of this build. It will be designed after Home, Get a quote, One quote and One order are approved." : "We cannot find that page. Use the menu, or go home."}</p>
      {key === "my-quotes" && <ul className="mt-10 max-w-[640px] border-y border-border">{QUOTE_LIST.map((q, i) => <li key={q.id} className={cx(i > 0 && "border-t border-border")}><a href={`#/quote/${q.id}`} className="flex items-center justify-between gap-4 py-3.5 hover:bg-black/[.03]"><span><span className="t-card">{q.ref}</span> <span className="text-muted-foreground">· {q.requestSummary[0]}{q.requestSummary.length > 1 ? ` +${q.requestSummary.length - 1}` : ""}</span></span><Tag>{q.tag}</Tag></a></li>)}</ul>}
      {key === "my-orders" && <ul className="mt-10 max-w-[640px] border-y border-border">{ORDER_LIST.map((o) => <li key={o.id}><a href={`#/order/${o.id}`} className="flex items-center justify-between gap-4 py-3.5 hover:bg-black/[.03]"><span className="t-card">Order {o.number}</span><Tag>{o.status}</Tag></a></li>)}</ul>}
      <a href="#/" className="mt-10 inline-block text-[14px] font-semibold text-accent underline underline-offset-4">Back to Home</a>
    </div></Band></main>
  )
}
