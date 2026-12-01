import { Band } from "../components/Band"
import { useState } from "react"
import { cx, fmtBytes, fmtDate, mwk } from "../lib/cx"
import { Button, Skeleton, StateBlock, Tag, SectionTitle, Visual, useAsync } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { ActionCard } from "../components/blocks"
import { SummaryPanel, totals } from "../components/summary"
import { ORDER_FLOW, SHOP, SKELETONS, waLink } from "../data/config"
import { USER } from "../data/stub"
import { api } from "../data/api"
import { openModal, usePreview, useSession } from "../app/store"
import { go, useRoute } from "../app/router"
import type { OrderFile, OrderStatus, PaymentStatus } from "../data/contract"

const Progress = ({ status }: { status: OrderStatus }) => {
  const cur = ORDER_FLOW.indexOf(status as any)
  return (
    <ol className="grid gap-0 sm:grid-cols-6" aria-label="Order progress">
      {ORDER_FLOW.map((s, i) => {
        const done = i < cur || status === "Completed", now = i === cur && status !== "Completed"
        return (
          <li key={s} aria-current={now ? "step" : undefined} className="relative flex gap-3 pb-5 sm:block sm:pb-0 sm:pr-2">
            <span aria-hidden="true" className={cx("absolute left-[7px] top-4 h-full w-px sm:left-4 sm:top-[7px] sm:h-px sm:w-full", i < cur || status === "Completed" ? "bg-primary" : "bg-border", i === ORDER_FLOW.length - 1 && "hidden")} />
            <span aria-hidden="true" className={cx("relative z-10 grid size-4 shrink-0 place-items-center rounded-ctl border", done ? "border-primary bg-primary text-primary-foreground" : now ? "border-accent bg-card outline outline-2 outline-accent" : "border-border bg-card")}>{done && <Icon name="check" size={12} strokeWidth={2.5} />}</span>
            <span className={cx("block text-[12px] leading-tight sm:mt-3", now ? "font-semibold text-foreground" : done ? "text-foreground" : "text-muted-foreground")}>{s}{now && <span className="sr-only"> (now)</span>}</span>
          </li>
        )
      })}
    </ol>
  )
}
const FILE_TAG: Record<string, string> = { approved: "Approved", "needs correction": "Needs a better file", rejected: "Rejected", "in review": "In review" }

export default function OrderPage() {
  const r = useRoute(); const id = r.segs[1] ?? "o-1001"; const { signedIn } = useSession(); const pv = usePreview()
  const q = useAsync(() => api.order(id), [id, pv.pageState]); const [extra, setExtra] = useState<OrderFile[]>([]); const [paidLocal, setPaidLocal] = useState(false); const [proofOk, setProofOk] = useState<string>("")
  const Shell = ({ children }: { children: React.ReactNode }) => <main id="main" className="pb-10 pt-6"><Band kind="grid" tone="sage" cover={88} side="left" className="py-10"><div className="wrap"><h1 id="hero-title" tabIndex={-1} className="display mb-10">Your order</h1><div className="max-w-[720px]">{children}</div></div></Band></main>
  if (!signedIn) return <Shell><StateBlock kind="info" title="Sign in to see your order" action={<Button onClick={() => openModal("auth", { returnTo: location.hash.slice(1) })}>Register or sign in</Button>}>Orders are private. Sign in with the account you used for your quote.</StateBlock></Shell>
  if (q.status === "loading") return <Shell><Skeleton layout={SKELETONS.order} label="Loading your order" /></Shell>
  if (q.status === "error") return <Shell><StateBlock kind="error" title="We could not load your order" action={<Button variant="secondary" icon="refresh" onClick={q.retry}>Try again</Button>}>{q.error}</StateBlock></Shell>
  const o = q.data; if (!o) return <Shell><StateBlock kind="empty" title="We cannot find this order" action={<Button onClick={() => go("/my-orders")}>Go to My orders</Button>}>Check My orders, or call the shop.</StateBlock></Shell>

  const status: OrderStatus = pv.orderStatus !== "auto" ? pv.orderStatus : o.status
  let pay: PaymentStatus = pv.payment !== "auto" ? pv.payment : o.payment; if (paidLocal) pay = "payment being checked"
  const fulfil = pv.fulfilment !== "auto" ? pv.fulfilment : o.fulfilment; const failed = pv.deliveryFailed || o.deliveryFailed
  const transport = fulfil === "delivery" ? 15000 : 0; const t = totals(o.lines, transport)
  const paid = pay === "paid" ? t.total : pay === "partly paid" ? t.deposit : 0; const balance = t.total - paid
  const depositOk = pay !== "unpaid" && pay !== "payment being checked" && status !== "Quote sent" && status !== "Awaiting payment"
  const artOk = ["In production", "Ready", "Completed"].includes(status)
  const files = [...o.files, ...extra]; const msg = () => openModal("message", { kind: "order", refId: o.number })
  const cancelled = status === "Cancelled"; const canCollect = pay === "paid"
  const payBtn = () => openModal("balance", { amount: balance || t.balance, key: o.id, onDone: () => setPaidLocal(true) })
  const payTone = pay === "paid" ? "solid" : pay === "payment being checked" ? "soft" : "outline"

  const next = (() => {
    switch (status) {
      case "Quote sent": return <ActionCard icon="receipt" title="Your quote was sent" description="Read it, agree and pay the 50% deposit to start your order." primary={{ label: "View the quote", onClick: () => go("/quote/" + o.quoteId) }} />
      case "Awaiting payment": return <ActionCard icon="lock" title="We are waiting for your deposit" description="Work starts only after the 50% deposit is paid." primary={{ label: "Pay the deposit", onClick: () => go("/quote/" + o.quoteId) }} />
      case "Artwork review": return <ActionCard icon="image" title="Staff are checking your artwork" description="If a file needs fixing, staff call you. There is no charge for asking for a better file." primary={{ label: "Upload artwork", icon: "upload", onClick: () => openModal("upload", { onAdded: (f: any[]) => setExtra((e) => [...e, ...f.map((x) => ({ id: x.id, name: x.name, size: x.size, uploadedAt: new Date().toISOString(), state: "in review" as const }))]) }) }} />
      case "In production": return <ActionCard icon="box" title="Printing is under way" description={`We aim to finish by ${fmtDate(o.estFinish)}. We tell you when it is ready.`} meta={[{ icon: "clock", text: `Estimated finish ${fmtDate(o.estFinish)}` }]} />
      case "Ready": return canCollect ? <ActionCard icon="map" title={fulfil === "delivery" ? "Finished and ready to go out" : "Finished and waiting for you"} description={fulfil === "delivery" ? "Delivery is arranged. We will call before we arrive." : "Come to the shop to collect it. See what to bring."} primary={fulfil === "collection" ? { label: "Collection details", onClick: () => openModal("collect") } : undefined} status={<Tag size="S" tone="outline" dot>Ready, not collected yet</Tag>} />
        : <ActionCard tone="alert" icon="lock" title="Finished, but you cannot collect yet" description={`Your job is ready and waiting. Pay the other 50% (${mwk(balance || t.balance)}) first. You can only collect when the order is paid in full.`} primary={{ label: "Pay the other 50%", onClick: payBtn, disabled: pay === "payment being checked" }} status={<Tag size="S" tone="outline" dot>Ready, not collected yet</Tag>} />
      case "Completed": return <ActionCard icon="check" title="You have your order" description={`Collected, delivered or installed on ${fmtDate(o.completedAt ?? o.estFinish)}. Thank you.`} status={<Tag size="S" tone="solid" icon="check">Completed</Tag>} secondary={{ label: "Something wrong? Message us", onClick: msg }} />
      case "Cancelled": return <ActionCard tone="alert" icon="x" title="This order will not go ahead" description="If you have questions about this, message the shop. We reply by email, and the reply shows here." primary={{ label: "Message the shop", onClick: msg }} />
    }
  })()

  return (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone="sage" cover={91} side="left" className="py-8"><div className="wrap">
      <div className="mb-2 flex flex-wrap items-center gap-3"><span className="eyebrow mono">Order {o.number}</span><Tag size="M" tone={cancelled ? "danger" : status === "Completed" ? "solid" : "outline"}>{status === "Ready" ? "Ready: waiting for you" : status === "Completed" ? "Completed: you have it" : status}</Tag></div>
      <h1 id="hero-title" tabIndex={-1} className="display">Your order</h1>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><Button variant="secondary" icon="receipt" onClick={() => go("/quote/" + o.quoteId)}>View the quote</Button><p className="flex items-center gap-2 text-[14px]"><Icon name="clock" size={16} /><span className="text-muted-foreground">Estimated finish:</span> <strong>{cancelled ? "None" : fmtDate(o.estFinish)}</strong></p></div>
      <div className="mt-8">{next}</div>
      </div></Band>

      <Band kind="grid" tone="stone" cover={82} side="right" className="mt-8 py-10"><div className="wrap">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 space-y-12 lg:col-span-7">
          <section aria-label="Progress">
            {cancelled ? <div className="border border-destructive/60 bg-card p-5"><p className="t-card flex items-center gap-2 text-destructive"><Icon name="x" size={18} />Cancelled</p><p className="mt-1 text-[14px] text-muted-foreground">This order ended here. It is not one of the steps below. If money was paid, staff contact you. (Refund rules are not decided yet.)</p></div> : <Progress status={status} />}
            {!cancelled && <p className="mt-4 text-[14px] text-muted-foreground">{status === "Ready" ? "Ready means finished and waiting. It is not Completed until you have it." : status === "Completed" ? "Completed means you have your order." : "Completed comes after Ready, when you have your order."}</p>}
          </section>

          {!cancelled && status !== "Completed" && (
            <section><SectionTitle>Before production</SectionTitle><p className="mb-3 mt-1 text-[14px] text-muted-foreground">Production waits for both of these.</p>
              <ul className="border-y border-border">{[["Artwork approved", artOk], ["Deposit approved", depositOk]].map(([l, v], i) => <li key={l as string} className={cx("flex items-center justify-between py-3 text-[14px]", i > 0 && "border-t border-border")}><span>{l}</span><span className="flex items-center gap-2 font-semibold">{v ? <><Icon name="check" size={16} />Done</> : <><span className="round size-2 border border-foreground/60" />Waiting</>}</span></li>)}</ul></section>
          )}

          <section id="sec-pay"><SectionTitle>Payment</SectionTitle>
            <div className="mt-3 border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><Tag size="M" tone={payTone as any} dot={pay === "payment being checked"}>{pay === "unpaid" ? "Unpaid" : pay === "partly paid" ? "Partly paid" : pay === "paid" ? "Paid in full" : pay === "refunded" ? "Refunded" : "Payment being checked"}</Tag>
                {pay !== "paid" && pay !== "refunded" && !cancelled && <Button icon="plus" disabled={pay === "payment being checked"} onClick={payBtn}>{pay === "unpaid" ? "Pay the deposit" : "Pay the other 50%"}</Button>}</div>
              <dl className="mt-4 grid grid-cols-3 gap-4 text-[14px]"><div><dt className="text-[12px] text-muted-foreground">Total</dt><dd className="font-semibold tabular-nums">{mwk(t.total)}</dd></div><div><dt className="text-[12px] text-muted-foreground">Paid</dt><dd className="font-semibold tabular-nums">{mwk(paid)}</dd></div><div><dt className="text-[12px] text-muted-foreground">{pay === "refunded" ? "Refunded" : "Still to pay"}</dt><dd className="font-semibold tabular-nums">{pay === "refunded" ? mwk(t.deposit) : mwk(balance)}</dd></div></dl>
              {pay === "payment being checked" && <p className="mt-3 text-[14px] text-muted-foreground">We are waiting for your cash payment at the shop. You get an email once staff record it.</p>}
              <p className={cx("mt-4 flex gap-2 border-t border-border pt-3 text-[14px]", pay !== "paid" && "font-semibold")}><Icon name="lock" size={16} className="mt-0.5 shrink-0" />You can only collect when the order is paid in full.</p>
            </div>
          </section>

          <section><div className="flex flex-wrap items-center justify-between gap-2"><SectionTitle>Files and proof</SectionTitle>{!cancelled && status !== "Completed" && <Button size="M" variant="secondary" icon="upload" onClick={() => openModal("upload", { onAdded: (f: any[]) => setExtra((e) => [...e, ...f.map((x) => ({ id: x.id, name: x.name, size: x.size, uploadedAt: new Date().toISOString(), state: "in review" as const }))]) })}>Upload artwork</Button>}</div>
            {files.length === 0 ? <div className="mt-3"><StateBlock kind="empty" title="No artwork yet" action={<Button onClick={() => openModal("upload", { onAdded: (f: any[]) => setExtra(f.map((x) => ({ id: x.id, name: x.name, size: x.size, uploadedAt: new Date().toISOString(), state: "in review" as const }))) })}>Upload artwork</Button>}>Production waits for approved artwork.</StateBlock></div> : (
              <ul className="mt-3 border-y border-border">{files.map((f, i) => <li key={f.id} className={cx("py-3", i > 0 && "border-t border-border")}><div className="flex items-center gap-3"><Icon name="file" size={18} className="shrink-0 text-muted-foreground" /><div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{f.name}</p><p className="text-[12px] text-muted-foreground">{fmtBytes(f.size)} · {fmtDate(f.uploadedAt)}</p></div><Tag size="S" tone={f.state === "approved" ? "solid" : f.state === "in review" ? "soft" : "danger"}>{FILE_TAG[f.state]}</Tag><Button size="S" variant="ghost" onClick={() => openModal("file", { name: f.name, note: f.note })}>View</Button></div>{f.note && <p className="ml-[30px] mt-1 text-[12px] text-muted-foreground">{f.note}</p>}</li>)}</ul>)}
            <div className="mt-5 border border-border bg-card p-5"><h3 className="t-card">Your proof</h3>
              <p className="mt-1 text-[14px] text-muted-foreground">Your designer puts the proof here and tells you by email (and WhatsApp or SMS when we can). Check the spelling, colours and size, then approve it or ask for a change.</p>
              {o.proof || proofOk ? <div className="mt-3 flex items-center gap-3 border border-border bg-muted p-3"><div className="size-14 shrink-0 border border-border"><Visual glyph="large" label={false} alt="Proof, placeholder" /></div><div className="min-w-0 flex-1 text-[14px]"><p className="font-semibold">Proof approved</p><p className="text-[12px] text-muted-foreground">{proofOk ? `Approved by you on ${fmtDate(proofOk, true)}` : `Approved on ${fmtDate(o.proof!.savedAt)}`}</p></div></div>
                : status === "Artwork review" || status === "In production" ? <div className="mt-3 border border-border bg-muted p-4 text-[14px]"><div className="flex items-center gap-3"><div className="size-20 shrink-0 border border-border bg-card"><Visual glyph="large" label={false} alt="Proof to check, placeholder" /></div><p className="text-[12px] text-muted-foreground">Sample proof. Printing starts after you approve it.</p></div><div className="mt-3 flex flex-wrap gap-3"><Button icon="check" onClick={() => setProofOk(new Date().toISOString())}>Approve this proof</Button><Button variant="secondary" icon="chat" onClick={msg}>Ask for a change</Button></div></div>
                : <p className="mt-3 flex gap-2 text-[14px]"><Icon name="info" size={16} className="mt-0.5 shrink-0" />No proof yet. We tell you when it is ready.</p>}
            </div>
          </section>

          <section><SectionTitle>{fulfil === "delivery" ? "Delivery" : "Collection"}</SectionTitle>
            <div className="mt-3 border border-border bg-card p-5 text-[14px]">
              {fulfil === "collection" ? <><p className="font-semibold">{SHOP.address}</p>{SHOP.hours.map((h) => <p key={h.days} className="text-muted-foreground">{h.days}: {h.time}</p>)}<p className="mb-1 mt-3 text-[12px] font-semibold text-muted-foreground">Bring</p><ul className="list-disc pl-5">{SHOP.bring.map((b) => <li key={b}>{b}</li>)}</ul><Button className="mt-4" size="M" variant="secondary" icon="map" onClick={() => openModal("collect")}>Collection details</Button></>
                : <><p className="font-semibold">Sample Recipient · {SHOP.phone}</p><p>Plot 00, Area 00, Lilongwe (placeholder)</p><p className="text-muted-foreground">Staff install this item. Transport {mwk(transport)} is in your total.</p>
                  {failed && <div role="alert" className="mt-4 border border-destructive/60 p-3"><p className="flex items-center gap-2 font-semibold text-destructive"><Icon name="warn" size={16} />Delivery failed</p><p className="mt-1 text-muted-foreground">We could not hand it over. Staff will call or message you on WhatsApp to arrange another try. Nothing else is needed from you.</p><Button className="mt-3" size="S" variant="secondary" onClick={msg}>Message the shop</Button></div>}</>}
            </div>
          </section>

          <section><SectionTitle>Messages</SectionTitle>
            {o.messages.length === 0 ? <div className="mt-3"><StateBlock kind="empty" title="No messages yet" /></div> : <ul className="mt-3 space-y-3">{o.messages.map((m) => <li key={m.id} className={cx("max-w-[560px] border p-4 text-[14px]", m.from === "staff" ? "border-border bg-card" : "ml-auto border-border bg-muted")}><p className="mb-1 flex items-center gap-2 text-[12px] text-muted-foreground"><span className="font-semibold text-foreground">{m.from === "staff" ? "T-Tech staff" : USER.name}</span>· {m.topic} · {fmtDate(m.at, true)}</p><p>{m.text}</p></li>)}</ul>}
            <div className="mt-6"><Button variant="secondary" icon="chat" onClick={msg}>Something is wrong or needs changing</Button><p className="mt-2 text-[12px] text-muted-foreground">We reply by email, and replies show here. A price change means a new quote.</p></div>
          </section>
        </div>
        <div className="lg:col-span-5"><SummaryPanel lines={o.lines} transport={transport} paid={paid} showAnswers={false} /></div>
      </div>
      </div></Band>
    </main>
  )
}
