import { useState } from "react"
import { Band } from "../components/Band"
import { cx, fmtDate, mwk } from "../lib/cx"
import { Button, Skeleton, StateBlock, Tag, Input, useAsync } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { OrderStage, QuoteStage, orderNext, quoteNext } from "../components/journey"
import { totals } from "../components/summary"
import { SKELETONS } from "../data/config"
import { api } from "../data/api"
import { openModal, usePreview, useSession } from "../app/store"
import { go, useRoute } from "../app/router"
import type { Order, Quote } from "../data/contract"

const QFILTERS = [["all", "All"], ["mine", "Your turn"], ["wait", "Waiting"], ["done", "Accepted"]] as const
const OFILTERS = [["all", "All"], ["mine", "Your turn"], ["active", "In progress"], ["done", "Finished"]] as const
const quoteTotal = (q: Quote) => q.lines.length ? mwk(totals(q.lines, q.transport ?? 0).total) : "Price to come"
const orderTotal = (o: Order) => mwk(totals(o.lines, o.transport ?? 0).total)

export default function MyJobs() {
  const r = useRoute(); const isQuotes = r.segs[0] !== "my-orders"; const { signedIn } = useSession(); const pv = usePreview()
  const [f, setF] = useState("all"); const [q, setQ] = useState("")
  const quotes = useAsync(() => (signedIn && isQuotes ? api.quotes() : Promise.resolve([] as Quote[])), [signedIn, isQuotes, pv.pageState])
  const orders = useAsync(() => (signedIn && !isQuotes ? api.orders() : Promise.resolve([] as Order[])), [signedIn, isQuotes, pv.pageState])
  const cur = isQuotes ? quotes : orders
  const title = isQuotes ? "My quotes" : "My orders"
  const Shell = ({ children }: { children: React.ReactNode }) => (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone={isQuotes ? "sky" : "sage"} cover={90} side="left" className="py-10"><div className="wrap">
        <p className="eyebrow mb-2">{isQuotes ? "Step 1 to 4: request, wait, read, accept" : "Step 5 to 8: artwork, printing, ready, collected"}</p>
        <h1 id="hero-title" tabIndex={-1} className="display">{title}</h1>
        <p className="mt-4 max-w-[560px] text-[16px] text-muted-foreground">{isQuotes ? "Every request you sent, with where it is now and what to do next." : "An order starts after you accept a quote and your 50% is approved. Each one comes from a quote."}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3" role="tablist" aria-label="Quotes or orders">
          <a role="tab" aria-selected={isQuotes} href="#/my-quotes" className={cx("hit inline-flex h-9 items-center rounded-ctl border px-4 text-[14px] font-semibold", isQuotes ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>My quotes</a>
          <a role="tab" aria-selected={!isQuotes} href="#/my-orders" className={cx("hit inline-flex h-9 items-center rounded-ctl border px-4 text-[14px] font-semibold", !isQuotes ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>My orders</a>
          <a href="#/how-to-order" className="ml-auto inline-flex items-center gap-2 text-[14px] font-semibold text-accent underline underline-offset-4"><Icon name="help" size={16} />What do the steps mean?</a>
        </div>
      </div></Band>
      <div className="wrap mt-8">{children}</div>
    </main>
  )
  if (!signedIn) return <Shell><StateBlock kind="info" title={`Sign in to see ${title.toLowerCase()}`} action={<Button onClick={() => openModal("auth", { returnTo: location.hash.slice(1) })}>Register or sign in</Button>}>These pages are private. Sign in with the account you used to ask for a quote.</StateBlock></Shell>
  if (cur.status === "loading") return <Shell><Skeleton layout={SKELETONS.quote} label={`Loading ${title.toLowerCase()}`} /></Shell>
  if (cur.status === "error") return <Shell><StateBlock kind="error" title={`We could not load ${title.toLowerCase()}`} action={<Button variant="secondary" icon="refresh" onClick={cur.retry}>Try again</Button>}>{cur.error}</StateBlock></Shell>

  const list: any[] = ((isQuotes ? quotes.data : orders.data) as any[]) ?? []
  const info = (it: any) => (isQuotes ? quoteNext(it) : orderNext(it))
  const bucket = (it: any) => {
    if (f === "mine") return info(it).mine
    if (isQuotes) return f === "wait" ? ["Waiting for quote", "Sent", "Checking"].includes(it.tag) : f === "done" ? it.tag === "Accepted" : true
    return f === "active" ? ["Artwork review", "In production", "Ready", "Awaiting payment", "Quote sent"].includes(it.status) : f === "done" ? ["Completed", "Cancelled"].includes(it.status) : true
  }
  const label = (it: any) => (isQuotes ? it.ref + " " + it.requestSummary.join(" ") : it.number + " " + it.lines.map((l: any) => l.product).join(" ")).toLowerCase()
  const shown = list.filter((it) => bucket(it) && label(it).includes(q.trim().toLowerCase()))
  const mineCount = list.filter((it) => info(it).mine).length
  const filters = isQuotes ? QFILTERS : OFILTERS

  return (
    <Shell>
      {list.length === 0 ? (
        <StateBlock kind="empty" title={isQuotes ? "You have not asked for a quote yet" : "You have no orders yet"} action={<Button iconRight="arrowRight" onClick={() => go("/get-a-quote")}>Get a quote</Button>}>{isQuotes ? "Pick a product and tell us what you need. It takes about 5 minutes." : "An order appears here after you accept a quote and your 50% deposit is approved."}</StateBlock>
      ) : (
        <>
          {mineCount > 0 && <div role="status" className="mb-6 flex items-start gap-3 border border-accent bg-card p-4 text-[14px]"><Icon name="info" size={18} className="mt-0.5 shrink-0 text-accent" /><p><strong>{mineCount} {mineCount === 1 ? "item needs" : "items need"} you.</strong> They are marked Your turn. Everything else is with us.</p></div>}
          <div className="mb-5 grid gap-4 lg:grid-cols-12 lg:items-end">
            <div role="group" aria-label="Filter" className="flex flex-wrap gap-2 lg:col-span-7">{filters.map(([id, l]) => <button key={id} type="button" aria-pressed={f === id} onClick={() => setF(id)} className={cx("hit relative inline-flex h-9 items-center rounded-ctl border px-4 text-[14px] font-semibold", f === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/60")}>{l}</button>)}</div>
            <div className="lg:col-span-5"><Input label="Search" type="search" placeholder={isQuotes ? "Try a number or a product" : "Try an order number"} value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
          <p className="sr-only" role="status" aria-live="polite">{shown.length} shown</p>
          {shown.length === 0 ? <StateBlock kind="empty" title="Nothing matches that" action={<Button variant="secondary" onClick={() => { setF("all"); setQ("") }}>Clear filters</Button>}>Try another word, or choose All.</StateBlock> : (
            <ul className="border-y border-border">
              {shown.map((it, i) => {
                const n = info(it); const href = isQuotes ? `#/quote/${it.id}` : `#/order/${it.id}`
                return (
                  <li key={it.id} className={cx(i > 0 && "border-t border-border")}>
                    <a href={href} className="group grid gap-3 py-5 hover:bg-black/[.03] sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-3">
                      <div className="min-w-0 sm:col-span-4">
                        <p className="flex flex-wrap items-center gap-2"><span className="t-card mono">{isQuotes ? it.ref : "Order " + it.number}</span>{n.mine && <Tag size="S" tone="solid">Your turn</Tag>}</p>
                        <p className="mt-1 truncate text-[14px] text-muted-foreground">{isQuotes ? it.requestSummary.join(", ") : it.lines.map((l: any) => `${l.product} x ${l.qty}`).join(", ")}</p>
                        <p className="mt-0.5 text-[12px] text-muted-foreground">{isQuotes ? "Sent " : "Started "}{fmtDate(isQuotes ? it.createdAt : it.createdAt)}{!isQuotes && it.status !== "Completed" && it.status !== "Cancelled" ? ` · Finish ${fmtDate(it.estFinish)}` : ""}</p>
                      </div>
                      <div className="sm:col-span-4">{isQuotes ? <QuoteStage tag={it.tag} /> : <OrderStage status={it.status} />}<p className="mt-2 text-[14px]">{n.text}</p></div>
                      <div className="flex items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
                        <div className="text-right"><Tag size="S" tone={it.tag === "Expired" || it.status === "Cancelled" ? "danger" : it.tag === "Accepted" || it.status === "Completed" ? "solid" : "outline"}>{isQuotes ? it.tag : it.status === "Ready" ? "Ready: not collected" : it.status}</Tag><p className="mt-1.5 text-[14px] font-semibold tabular-nums">{isQuotes ? quoteTotal(it) : orderTotal(it)}</p></div>
                        <Icon name="chevRight" size={18} className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-6 text-[12px] text-muted-foreground">Sample figures. Orders and quotes shown here are made-up examples for design review.</p>
        </>
      )}
    </Shell>
  )
}
