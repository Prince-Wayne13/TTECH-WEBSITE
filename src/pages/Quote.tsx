import { Band } from "../components/Band"
import { useState } from "react"
import { cx, fmtDate, mwk } from "../lib/cx"
import { Button, Check, Skeleton, StateBlock, Tag, SectionTitle, useAsync } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { ActionCard } from "../components/blocks"
import { BranchMenu } from "../components/BranchMenu"
import { PaymentPicker, ProofUpload, payLabel, payNext, useProof } from "../components/payment"
import { SummaryPanel, totals } from "../components/summary"
import { TERMS } from "../modals"
import { PAY_STEPS, SHOP, SKELETONS, waLink } from "../data/config"
import { QUOTES, USER } from "../data/stub"
import { api } from "../data/api"
import { openModal, usePreview, useSession } from "../app/store"
import { go, useRoute } from "../app/router"
import type { Method, QuoteTag } from "../data/contract"

const scroll = (id: string) => document.getElementById("sec-" + id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })

export default function QuotePage() {
  const r = useRoute(); const id = r.segs[1] ?? "q-sent"; const { signedIn } = useSession(); const pv = usePreview()
  const q = useAsync(() => api.quote(id), [id, pv.pageState])
  const [agreed, setAgreed] = useState(false); const [method, setMethod] = useState<Method | "">(""); const [busy, setBusy] = useState(false); const [local, setLocal] = useState<{ tag?: QuoteTag; at?: string }>({}); const [tried, setTried] = useState(false); const [err, setErr] = useState("")
  const proof = useProof("dep-" + id)
  if (!signedIn) return <Shell><StateBlock kind="info" title="Sign in to see your quote" action={<Button onClick={() => openModal("auth", { returnTo: location.hash.slice(1) })}>Register or sign in</Button>}>Quotes are private. Sign in with the account you used to ask for the quote.</StateBlock></Shell>
  if (q.status === "loading") return <Shell><Skeleton layout={SKELETONS.quote} label="Loading your quote" /></Shell>
  if (q.status === "error") return <Shell><StateBlock kind="error" title="We could not load your quote" action={<Button variant="secondary" icon="refresh" onClick={q.retry}>Try again</Button>}>{q.error} If it keeps happening, message us on WhatsApp.</StateBlock></Shell>
  const base = q.data; if (!base) return <Shell><StateBlock kind="empty" title="We cannot find this quote" action={<Button onClick={() => go("/my-quotes")}>Go to My quotes</Button>}>The link may be old or typed wrong. Check My quotes, or ask us on WhatsApp.</StateBlock></Shell>

  const tag: QuoteTag = local.tag ?? (pv.quoteTag !== "auto" ? pv.quoteTag : base.tag)
  const full = base.lines.length ? base : { ...base, lines: QUOTES["q-sent"].lines, answers: QUOTES["q-sent"].answers, turnaround: QUOTES["q-sent"].turnaround }
  const fulfil = pv.fulfilment !== "auto" ? pv.fulfilment : base.fulfilment
  const delivery = base.delivery ?? QUOTES["q-sent"].delivery!
  const transport = fulfil === "delivery" ? (base.transport ?? 15000) : 0
  const t = totals(full.lines, transport)
  const expiresAt = base.expiresAt ?? new Date(Date.now() + 13 * 864e5).toISOString()
  const stage = local.tag === "Accepted" ? "checking" : pv.acceptedStage !== "auto" ? pv.acceptedStage : base.acceptance?.stage ?? "checking"
  const acc = { at: local.at ?? base.acceptance?.at ?? new Date().toISOString(), name: USER.name }
  const needsProof = method === "bank" || method === "mobile"
  const missing = [!agreed && "tick the terms", !method && "choose how you will pay", needsProof && !proof.proof && "add your proof picture"].filter(Boolean) as string[]
  const active = !agreed ? "agree" : !method || (needsProof && !proof.proof) ? "pay" : "send"
  const ok = async () => { setTried(true); if (missing.length) return; setBusy(true); setErr(""); try { await api.pay(); setLocal({ tag: "Accepted", at: new Date().toISOString() }) } catch { setErr("We could not send that. Your picture and ticks are saved. Try again, or message us on WhatsApp.") } setBusy(false) }
  const msg = () => openModal("message", { kind: "quote", refId: base.ref })
  const tagTone = tag === "Accepted" ? "solid" : tag === "Expired" ? "danger" : "outline"
  const showSummary = !["Draft", "Waiting for quote"].includes(tag)

  const next = (() => {
    switch (tag) {
      case "Draft": return <ActionCard icon="file" title="This request is not sent yet" description="You saved it as a Draft. Finish it and press Send request when you are ready." primary={{ label: "Continue my request", onClick: () => go("/get-a-quote") }} meta={[{ icon: "clock", text: `Saved ${fmtDate(base.createdAt)}` }]} />
      case "Waiting for quote": return <ActionCard icon="clock" title="Staff are writing your quote" description="We aim to reply within 15 minutes in shop hours. You get a link by email and WhatsApp. Outside shop hours you see our away message." secondary={{ label: "Ask on WhatsApp", href: waLink(`Hello T-Tech, about my request ${base.ref}.`) }} meta={[{ icon: "mail", text: "Confirmation email sent" }]} />
      case "Sent": return <ActionCard icon="receipt" title="Your quote is ready" description="Read it, agree to the terms, pay the 50% deposit, then press OK." meta={[{ icon: "clock", text: `Valid until ${fmtDate(expiresAt)}` }, { icon: "info", text: "Quote " + base.ref }]} />
      case "Accepted": return stage === "approved" ? <ActionCard icon="check" title="Payment approved: your order is made" description="Your order has its own number and is tied to this quote." primary={{ label: "View order", iconRight: undefined, onClick: () => go("/order/" + (base.orderId ?? "o-1001")) } as any} meta={[{ icon: "clock", text: `Accepted ${fmtDate(acc.at, true)} by ${acc.name}` }]} />
        : stage === "proof_rejected" ? <ActionCard tone="alert" icon="warn" title="Staff could not read your proof" description="Send the picture again. Make sure the amount, date and reference are clear. Or pay cash at the shop." meta={[{ icon: "clock", text: `Accepted ${fmtDate(acc.at, true)} by ${acc.name}` }]} />
        : <ActionCard icon="clock" title="Payment being checked" description="An order is made only after staff approve your payment. You get an email when they do." status={<Tag size="S" tone="soft" dot>Checking payment</Tag>} meta={[{ icon: "clock", text: `Accepted ${fmtDate(acc.at, true)} by ${acc.name}` }]} />
      case "Expired": return <ActionCard icon="clock" title="This quote has expired" description="Quotes last 14 days. Press Revive and staff check the price first. You cannot accept it until they do." primary={{ label: "Revive this quote", icon: "refresh", onClick: () => openModal("revive", { onConfirm: async () => { await api.revive(); setLocal({ tag: "Checking" }) } }) }} meta={[{ icon: "clock", text: `Expired ${fmtDate(expiresAt)}` }]} />
      case "Checking": return <ActionCard icon="clock" title="Staff are checking the price" description="This quote cannot be accepted yet. Staff either give it 14 new days, or write you an updated quote. You get an email either way." status={<Tag size="S" tone="soft" dot>Checking</Tag>} secondary={{ label: "Ask on WhatsApp", href: waLink(`Hello T-Tech, about my quote ${base.ref}.`) }} />
    }
  })()

  return (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone="sky" cover={89} side="left" className="py-8"><div className="wrap">
      <div className="mb-2 flex flex-wrap items-center gap-3"><span className="eyebrow">Quote {base.ref}</span><Tag size="M" tone={tagTone as any}>{tag}</Tag></div>
      <h1 id="hero-title" tabIndex={-1} className="display">Your quote</h1>
      <div className="mt-8">{next}</div>
      </div></Band>
      <Band kind="grid" tone="stone" cover={84} side="right" className="mt-8 py-10"><div className="wrap">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className={cx("min-w-0", showSummary ? "lg:col-span-7" : "lg:col-span-8")}>
          {(tag === "Draft" || tag === "Waiting for quote") && (
            <section><SectionTitle>{tag === "Draft" ? "What you saved" : "What you asked for"}</SectionTitle><ul className="mt-3 border-y border-border">{base.requestSummary.map((s, i) => <li key={s} className={cx("py-3 text-[14px]", i > 0 && "border-t border-border")}>{s}</li>)}</ul>
              <p className="mt-3 text-[12px] text-muted-foreground">No prices yet. Prices appear only in your staff-written quote.</p></section>
          )}
          {showSummary && (
            <>
              {tag === "Sent" && <div className="mb-8"><BranchMenu label="Quote steps" numbered activeId={active} groups={[{ id: "s", title: "Your quote", items: [{ id: "steps", label: "Steps", defaultOpen: true, children: PAY_STEPS.map((s) => ({ id: s.id, label: s.label, onSelect: () => scroll(s.id) })) }] }]} /></div>}
              <section id="sec-read" className="scroll-mt-24"><SectionTitle n="01">Read</SectionTitle>
                <p className="mb-4 mt-2 text-[14px] text-muted-foreground">Check the items on the right, and the answers staff wrote to your questions.</p>
                <div className="border border-border bg-card p-5">
                  <p className="mb-1 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground"><Icon name={fulfil === "delivery" ? "truck" : "map"} size={14} />{fulfil === "delivery" ? "Delivery, as you asked" : "Collection, as you asked"}</p>
                  {fulfil === "delivery" ? <div className="text-[14px]"><p className="font-semibold">{delivery.recipient} · {delivery.phone}</p><p>{delivery.address}</p>{delivery.notes && <p className="text-muted-foreground">Notes: {delivery.notes}</p>}<p className="mt-2 text-[12px] text-muted-foreground">Transport {mwk(transport)} was added by staff.</p></div>
                    : <div className="text-[14px]"><p className="font-semibold">Collect from the shop</p><p>{SHOP.address}</p><p className="text-muted-foreground">{SHOP.hours[0].days}: {SHOP.hours[0].time}</p></div>}
                </div>
              </section>
              {tag === "Sent" && (<>
                <section id="sec-agree" className="mt-12 scroll-mt-24"><SectionTitle n="02">Agree</SectionTitle>
                  <div tabIndex={0} role="region" aria-label="Terms" className="mt-3 max-h-56 overflow-y-auto border border-border bg-card p-4 text-[14px]"><ol className="list-decimal space-y-2 pl-5">{TERMS.map((x) => <li key={x}>{x}</li>)}</ol></div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><Button size="S" variant="ghost" icon="doc" onClick={() => openModal("terms")}>Read the terms in a window</Button></div>
                  <div className="mt-3"><Check checked={agreed} onChange={setAgreed} error={tried && !agreed}>I have read and agree to the terms.</Check><p className="ml-[30px] mt-1 text-[12px] text-muted-foreground">Agreeing as {USER.name}. We save the date, time and your name.</p>{tried && !agreed && <p role="alert" className="ml-[30px] mt-1 text-[12px] text-destructive">Tick the box to agree to the terms.</p>}</div>
                </section>
                <section id="sec-pay" className="mt-12 scroll-mt-24"><SectionTitle n="03">Pay 50%</SectionTitle>
                  <p className="mb-3 mt-2 text-[14px] text-muted-foreground">Your deposit is <strong className="text-foreground">{mwk(t.deposit)}</strong>. Work starts after staff approve it.</p>
                  <PaymentPicker name="pay" method={method} onMethod={setMethod} amount={t.deposit} proof={proof} proofError={tried && needsProof && !proof.proof ? "Add your proof picture before you press OK." : undefined} viewProof={() => openModal("proof", { url: proof.url, name: proof.proof?.name })} />
                  {tried && !method && <p role="alert" className="mt-2 text-[12px] text-destructive">Choose how you will pay.</p>}
                </section>
                <section id="sec-send" className="mt-12 scroll-mt-24"><SectionTitle n="04">Send</SectionTitle>
                  <Button className="mt-3" size="L" full loading={busy} onClick={ok} aria-disabled={missing.length > 0 || undefined}>{payLabel(method, t.deposit)}</Button>
                  <p className="mt-2 text-[12px] text-muted-foreground">{missing.length ? `Before you press OK: ${missing.join(", ")}.` : payNext(method)}</p>
                  {err && <p role="alert" className="mt-2 flex gap-1.5 text-[14px] text-destructive"><Icon name="warn" size={16} className="mt-0.5" />{err}</p>}
                </section>
              </>)}
              {tag === "Accepted" && stage === "proof_rejected" && <section className="mt-10"><SectionTitle>Send your proof again</SectionTitle><ProofUpload p={proof} onView={() => openModal("proof", { url: proof.url, name: proof.proof?.name })} /><Button className="mt-3" disabled={!proof.proof} onClick={() => setLocal({ ...local, tag: "Accepted" })}>Send for checking</Button></section>}
              {tag === "Accepted" && <section className="mt-10 border border-border bg-card p-5 text-[14px]"><h3 className="t-card mb-1">Your agreement</h3><p>Agreed on {fmtDate(acc.at, true)} by {acc.name}.</p></section>}
            </>
          )}
          {tag !== "Draft" && <div className="mt-12 border-t border-border pt-6"><Button variant="secondary" icon="chat" onClick={msg}>Something is wrong or needs changing</Button><p className="mt-2 text-[12px] text-muted-foreground">Staff reply by email and WhatsApp. A price change means a new quote.</p></div>}
        </div>
        {showSummary && <div className="lg:col-span-5"><SummaryPanel lines={full.lines} answers={full.answers} turnaround={full.turnaround} transport={transport} expiresAt={expiresAt} expired={tag === "Expired"} /></div>}
      </div>
      </div></Band>
    </main>
  )
}
function Shell({ children }: { children: React.ReactNode }) { return <main id="main" className="pb-10 pt-6"><Band kind="grid" tone="sky" cover={89} side="left" className="py-10"><div className="wrap"><h1 id="hero-title" tabIndex={-1} className="display mb-10">Your quote</h1><div className="max-w-[720px]">{children}</div></div></Band></main> }
