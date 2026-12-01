import { useState } from "react"
import { cx, fmtBytes, fmtDate, mwk, clock } from "../../lib/cx"
import { Button, Check, Input, Skeleton, StateBlock, Tag, Textarea, SectionTitle, Visual, useAsync } from "../../ui/primitives"
import { Icon } from "../../ui/icons"
import { AdminShell, useStaff } from "./AdminShell"
import { totals } from "../../components/summary"
import { PRODUCTS } from "../../data/products"
import { NEEDS_CONFIRMING, SKELETONS } from "../../data/config"
import { api } from "../../data/api"
import { usePreview, useSession } from "../../app/store"
import { go, useRoute } from "../../app/router"
import type { AdminRequest } from "../../data/contract"

const digits = (s: string) => s.replace(/\D/g, "")

function Builder({ r }: { r: AdminRequest }) {
  const staff = useStaff()
  const [price, setPrice] = useState<Record<string, string>>({}); const [note, setNote] = useState<Record<string, string>>(() => Object.fromEntries(r.items.map((i) => { const u = i.answers.filter((a) => a.a === NEEDS_CONFIRMING).map((a) => a.q); return [i.id, u.length ? `Needs confirming: ${u.join(", ")}. We assumed: ` : i.answers.map((a) => a.a).join(" · ")] })))
  const [transport, setTransport] = useState(r.fulfilment === "delivery" ? "" : "0"); const [turn, setTurn] = useState(PRODUCTS.find((p) => p.id === r.items[0].product)?.turnaround ?? "5 working days after artwork and deposit are approved")
  const [reply, setReply] = useState<Record<string, string>>({}); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [sent, setSent] = useState<string>(""); const [saved, setSaved] = useState("")
  const [playing, setPlaying] = useState<string>("")
  const n = (v: string) => Math.max(0, Math.round(Number(v) || 0))
  const lines = r.items.map((i) => ({ price: n(price[i.id] ?? "") }))
  const t = totals(lines as any, n(transport)); const allPriced = r.items.every((i) => n(price[i.id] ?? "") > 0); const needTransport = r.fulfilment === "delivery" && transport === ""
  const canSend = allPriced && !needTransport && turn.trim().length > 3 && ok
  const send = async () => { setBusy(true); setErr(""); try { await api.sendQuote(); setSent(new Date().toISOString()) } catch (e: any) { setErr(e.message) } finally { setBusy(false) } }
  const save = async () => { await api.staffAction(); setSaved(new Date().toISOString()) }

  if (sent) return (
    <div className="mt-8 max-w-[640px]"><StateBlock kind="success" title={`Quote ${r.ref} sent`} action={<div className="flex flex-wrap gap-3"><Button iconRight="arrowRight" onClick={() => go("/admin")}>Back to the dashboard</Button><Button variant="secondary" as="a" href="#/quote/q-sent">See what the customer sees</Button></div>}>
      {r.customer.name} gets a link by email, and by WhatsApp or SMS when we can. It is valid for 14 days, until {fmtDate(new Date(Date.now() + 14 * 86400000))}. Total {mwk(t.total)}; the 50% deposit is {mwk(t.deposit)}. Recorded: {staff} sent this quote on {fmtDate(sent, true)}.</StateBlock></div>
  )
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 space-y-10 lg:col-span-7">
        <section aria-label="Customer"><SectionTitle>Customer</SectionTitle>
          <div className="mt-3 border border-border bg-card p-5 text-[14px]">
            <div className="flex flex-wrap items-center gap-3"><p className="t-card">{r.customer.name}</p>{r.callMe && <Tag size="S" tone="solid" icon="phone">Asked: please call me</Tag>}</div>
            <p className="mt-1 text-muted-foreground">{r.customer.phone} · {r.customer.email}</p>
            <div className="mt-4 flex flex-wrap gap-3"><Button size="M" variant="secondary" icon="phone" as="a" href={`tel:${digits(r.customer.phone)}`}>Call</Button></div>
            <dl className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2"><div><dt className="text-[12px] text-muted-foreground">Received</dt><dd className="font-semibold">{fmtDate(r.receivedAt, true)}</dd></div><div><dt className="text-[12px] text-muted-foreground">Needed by</dt><dd className="font-semibold">{r.deadline ? fmtDate(r.deadline) : "No date given"}</dd></div>
              <div><dt className="text-[12px] text-muted-foreground">Getting it</dt><dd className="font-semibold">{r.fulfilment === "delivery" ? "Delivery and install" : "Collection from the shop"}</dd></div>{r.delivery && <div><dt className="text-[12px] text-muted-foreground">Deliver to</dt><dd>{r.delivery.address}<br />{r.delivery.recipient}, {r.delivery.phone}<br /><span className="text-muted-foreground">{r.delivery.notes}</span></dd></div>}</dl>
            {r.instructions && <p className="mt-4 border-t border-border pt-3"><span className="text-[12px] text-muted-foreground">Notes for the whole request: </span>{r.instructions}</p>}
          </div>
        </section>
        {r.items.map((it, idx) => (
          <section key={it.id} aria-label={it.name}><SectionTitle n={`Item ${idx + 1}`}>{it.name} x {it.qty}</SectionTitle>
            <div className="mt-3 border border-border bg-card p-5 text-[14px]">
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{it.answers.map((a) => <div key={a.q}><dt className="text-[12px] text-muted-foreground">{a.q}</dt><dd className="font-semibold">{a.a === NEEDS_CONFIRMING ? <><Tag size="S" tone="danger">Needs confirming</Tag><span className="mt-1 block text-[12px] font-normal text-muted-foreground">The customer was not sure. Write what you assume in the quote note.</span></> : a.a}</dd></div>)}</dl>
              {it.liked.length > 0 && <div className="mt-5 border-t border-border pt-4"><p className="mb-2 text-[12px] font-semibold text-muted-foreground">Pictures the customer liked</p><ul className="flex flex-wrap gap-3">{it.liked.map((l) => <li key={l.title} className="w-[110px]"><div className="aspect-[4/3] border border-border"><Visual glyph="large" label={false} src={l.src} alt={l.title} crop={false} /></div><p className="mt-1 truncate text-[11px] text-muted-foreground">{l.title}</p></li>)}</ul></div>}
              <div className="mt-5 border-t border-border pt-4"><p className="mb-1 text-[12px] font-semibold text-muted-foreground">In the customer words</p><p>{it.description || "No description."}</p>
                {it.voiceMs && <div className="mt-3 flex items-center gap-3 border border-border bg-muted p-2.5"><Button size="S" variant="secondary" icon={playing === it.id ? "pause" : "play"} onClick={() => setPlaying(playing === it.id ? "" : it.id)} aria-label={playing === it.id ? "Pause voice note" : "Play voice note"}>{playing === it.id ? "Pause" : "Play"}</Button><span className="text-[13px]">Voice note · {clock(it.voiceMs)}</span><span className="ml-auto text-[11px] text-muted-foreground">Sample, no audio</span></div>}</div>
              <div className="mt-5 border-t border-border pt-4"><p className="mb-2 text-[12px] font-semibold text-muted-foreground">Files</p>{it.files.length === 0 ? <p className="text-muted-foreground">No files. The customer has no design yet.</p> : <ul>{it.files.map((f) => <li key={f.name} className="flex items-center gap-3 py-1.5"><Icon name="file" size={16} className="text-muted-foreground" /><span className="flex-1 truncate font-semibold">{f.name}</span><span className="text-[12px] text-muted-foreground">{fmtBytes(f.size)}</span></li>)}</ul>}</div>
              {it.questions && <div className="mt-5 border-t border-border pt-4"><p className="mb-1 flex items-center gap-2 text-[12px] font-semibold text-muted-foreground"><Icon name="help" size={14} />Customer asks</p><p className="font-semibold">{it.questions}</p></div>}
            </div>
          </section>
        ))}
      </div>

      <aside aria-label="Write the quote" className="lg:col-span-5"><div className="border border-border bg-card lg:sticky lg:top-24">
        <div className="flex items-center justify-between border-b border-border px-5 py-3"><h2 className="t-card">Write the quote</h2><Tag size="S" tone="soft">Valid 14 days</Tag></div>
        <div className="space-y-6 p-5">
          {r.items.map((it) => (
            <div key={it.id} className="space-y-3">
              <p className="text-[14px] font-semibold">{it.name} x {it.qty}</p>
              <Input label="Price for this item (MWK)" type="number" inputMode="numeric" min={0} value={price[it.id] ?? ""} onChange={(e) => setPrice((p) => ({ ...p, [it.id]: e.target.value }))} placeholder="0" />
              <Textarea label="What the customer sees on the quote" value={note[it.id] ?? ""} onChange={(e) => setNote((p) => ({ ...p, [it.id]: e.target.value }))} rows={2} />
              {it.questions && <Textarea label={`Your answer to: ${it.questions}`} value={reply[it.id] ?? ""} onChange={(e) => setReply((p) => ({ ...p, [it.id]: e.target.value }))} rows={2} optional />}
            </div>
          ))}
          {r.fulfilment === "delivery" && <Input label="Transport (MWK)" type="number" inputMode="numeric" min={0} value={transport} onChange={(e) => setTransport(e.target.value)} hint="Worked out by hand and added to the total." error={needTransport && allPriced ? "Add the transport cost, or 0 if free." : undefined} />}
          <Input label="Turnaround shown to the customer" value={turn} onChange={(e) => setTurn(e.target.value)} />
          <dl className="border-t border-border pt-4 text-[14px]">{[["Items", mwk(t.sub)], ["Transport", mwk(n(transport))]].map(([k, v]) => <div key={k} className="flex justify-between py-1"><dt className="text-muted-foreground">{k}</dt><dd className="tabular-nums">{v}</dd></div>)}<div className="mt-1 flex justify-between border-t border-border py-2 text-[16px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{mwk(t.total)}</dd></div><div className="flex justify-between py-1"><dt className="text-muted-foreground">50% deposit to start</dt><dd className="tabular-nums">{mwk(t.deposit)}</dd></div><div className="flex justify-between py-1"><dt className="text-muted-foreground">Other 50% before collection</dt><dd className="tabular-nums">{mwk(t.balance)}</dd></div></dl>
          <Check checked={ok} onChange={setOk}>I checked the prices, the finish date and the customer answers.</Check>
          {err && <p role="alert" className="flex gap-2 text-[13px] text-destructive"><Icon name="warn" size={16} className="mt-0.5 shrink-0" />{err}</p>}
          <div className="flex flex-wrap gap-3"><Button iconRight="arrowRight" loading={busy} disabled={!canSend} onClick={send}>Send quote</Button><Button variant="secondary" onClick={save}>Save draft</Button><Button variant="ghost" as="a" href="#/quote/q-sent">Preview as customer</Button></div>
          {!canSend && <p className="text-[12px] text-muted-foreground">To send: price every item{r.fulfilment === "delivery" ? ", add transport" : ""} and tick the box.</p>}
          {saved && <p role="status" className="text-[12px] text-muted-foreground">Draft saved by {staff} at {fmtDate(saved, true)}.</p>}
          <p className="border-t border-border pt-3 text-[12px] text-muted-foreground">The customer gets a link by email, and by WhatsApp or SMS when we can. {staff} and the time are recorded.</p>
        </div>
      </div></aside>
    </div>
  )
}

export default function QuoteWorkbench() {
  const r = useRoute(); const id = r.segs[2] ?? ""; const pv = usePreview(); const { staff } = useSession()
  const q = useAsync(() => (staff ? api.adminRequest(id) : Promise.resolve(null as AdminRequest | null)), [id, staff, pv.pageState])
  const req = q.data as AdminRequest | null | undefined
  return (
    <AdminShell>
      <a href="#/admin" className="mb-4 inline-flex items-center gap-2 text-[14px] font-semibold text-accent underline underline-offset-4"><Icon name="arrowLeft" size={16} />Dashboard</a>
      <div className="flex flex-wrap items-center gap-3"><span className="eyebrow mono">{req ? `Request ${req.ref}` : "Quote request"}</span>{req && <Tag size="M" tone={req.state === "new" ? "solid" : "outline"}>{req.state === "new" ? "New" : "Waiting for quote"}</Tag>}</div>
      <h1 id="hero-title" tabIndex={-1} className="display">Write the quote</h1>
      {q.status === "loading" ? <div className="mt-8"><Skeleton layout={SKELETONS.order} label="Loading the request" /></div>
        : q.status === "error" ? <div className="mt-8"><StateBlock kind="error" title="We could not load this request" action={<Button variant="secondary" icon="refresh" onClick={q.retry}>Try again</Button>}>{q.error}</StateBlock></div>
        : !req ? <div className="mt-8"><StateBlock kind="empty" title="We cannot find this request" action={<Button onClick={() => go("/admin")}>Back to the dashboard</Button>}>It may have been sent already.</StateBlock></div>
        : <Builder key={req.id} r={req} />}
    </AdminShell>
  )
}
