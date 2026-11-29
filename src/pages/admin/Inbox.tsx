import { useRef, useState, type ReactNode } from "react"
import { cx, fmtBytes, fmtDate, mwk } from "../../lib/cx"
import { Button, Input, Skeleton, StateBlock, Tag, Textarea, Visual, useAsync } from "../../ui/primitives"
import { Icon } from "../../ui/icons"
import { AdminShell, useStaff } from "./AdminShell"
import { SKELETONS } from "../../data/config"
import { api } from "../../data/api"
import { usePreview, useSession } from "../../app/store"
import { go, useRoute } from "../../app/router"
import type { AdminArtwork, AdminData, AdminMessage, AdminPayment, AdminRevive } from "../../data/contract"

type Tab = "payments" | "messages" | "revive" | "artwork"
const METHOD = { cash: "Cash", bank: "Bank transfer", mobile: "Mobile money" } as const
const stamp = (who: string, what: string) => `${who} ${what} on ${fmtDate(new Date(), true)}`

/** Two-pane list: items on the left, the open one on the right. On a phone the open one shows below the list. */
function Panes<T extends { id: string }>({ items, sel, setSel, row, children, empty }: { items: T[]; sel: string; setSel: (id: string) => void; row: (t: T) => ReactNode; children: ReactNode; empty: ReactNode }) {
  if (items.length === 0) return <>{empty}</>
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <ul className="border-y border-border lg:col-span-5">{items.map((t, n) => <li key={t.id} className={cx(n > 0 && "border-t border-border")}><button type="button" aria-current={sel === t.id ? "true" : undefined} onClick={() => setSel(t.id)} className={cx("hit relative block w-full px-3 py-4 text-left transition-colors", sel === t.id ? "bg-card" : "hover:bg-black/[.03]")}>{row(t)}</button></li>)}</ul>
      <section aria-live="polite" className="min-w-0 lg:col-span-7">{children}</section>
    </div>
  )
}
const Log = ({ lines }: { lines: string[] }) => lines.length ? <div className="mt-5 border-t border-border pt-4"><p className="mb-2 text-[12px] font-semibold text-muted-foreground">Recorded</p><ul className="space-y-1 text-[13px]">{lines.map((l, i) => <li key={i} className="flex gap-2"><Icon name="check" size={14} className="mt-0.5 shrink-0" />{l}</li>)}</ul></div> : null

function Payments({ init }: { init: AdminPayment[] }) {
  const staff = useStaff(); const [list, setList] = useState(init); const [sel, setSel] = useState(init[0]?.id ?? ""); const [why, setWhy] = useState(""); const [busy, setBusy] = useState(""); const file = useRef<HTMLInputElement>(null)
  const p = list.find((x) => x.id === sel) ?? list[0]; const patch = (fn: (p: AdminPayment) => AdminPayment) => setList((l) => l.map((x) => (x.id === p.id ? fn(x) : x)))
  const run = async (k: string, fn: () => void) => { setBusy(k); await api.staffAction(); fn(); setBusy("") }
  const needsProof = p && p.method !== "cash" && !p.hasProof
  return (
    <Panes items={list} sel={p?.id ?? ""} setSel={(id) => { setSel(id); setWhy("") }} empty={<StateBlock kind="empty" title="No payments waiting">Nothing to approve right now.</StateBlock>}
      row={(t) => <><span className="flex items-center justify-between gap-3"><span className="t-card mono">{t.ref}</span><Tag size="S" tone={t.state === "pending" ? "solid" : t.state === "approved" ? "outline" : "danger"}>{t.state === "pending" ? "To approve" : t.state === "approved" ? "Approved" : "Rejected"}</Tag></span><span className="mt-1 block text-[14px]">{t.customer} · {t.kind === "deposit" ? "50% deposit" : "Other 50%"}</span><span className="block text-[12px] text-muted-foreground">{mwk(t.amount)} · {METHOD[t.method]} · {fmtDate(t.submittedAt, true)}</span></>}>
      {p && <div className="border border-border bg-card p-6 text-[14px]">
        <div className="flex flex-wrap items-center gap-3"><h2 className="t-section">{p.ref}: {p.kind === "deposit" ? "50% deposit" : "the other 50%"}</h2><Tag size="S" tone="soft">{METHOD[p.method]}</Tag></div>
        <dl className="mt-4 grid grid-cols-3 gap-4"><div><dt className="text-[12px] text-muted-foreground">Customer</dt><dd className="font-semibold">{p.customer}</dd></div><div><dt className="text-[12px] text-muted-foreground">Amount</dt><dd className="font-semibold tabular-nums">{mwk(p.amount)}</dd></div><div><dt className="text-[12px] text-muted-foreground">Sent</dt><dd className="font-semibold">{fmtDate(p.submittedAt, true)}</dd></div></dl>
        <div className="mt-5 border-t border-border pt-4">
          {p.method === "cash" ? <p className="flex gap-2"><Icon name="info" size={16} className="mt-0.5 shrink-0" />Cash: you approve it after taking the money. No picture is needed.</p>
            : p.hasProof ? <div className="flex items-center gap-3 border border-border bg-muted p-3"><div className="size-20 shrink-0 border border-border"><Visual glyph="receipt" label={false} alt="Proof of payment, sample picture" crop={false} /></div><div><p className="font-semibold">Proof of payment attached</p><p className="text-[12px] text-muted-foreground">Check the amount, the reference ({p.ref}) and the date before you approve.</p></div></div>
            : <div role="alert" className="border border-destructive/60 p-3"><p className="flex items-center gap-2 font-semibold text-destructive"><Icon name="warn" size={16} />No picture of the proof yet</p><p className="mt-1 text-muted-foreground">Many customers do not come back to upload the second payment. You can upload it for them. The website records that you did.</p>
              <input ref={file} type="file" accept="image/*,.pdf" className="sr-only" aria-label="Choose the proof picture" onChange={(e) => { if (e.target.files?.[0]) patch((x) => ({ ...x, hasProof: true, log: [...x.log, stamp(staff, `uploaded the proof for ${x.customer} on their behalf`)] })) }} />
              <Button className="mt-3" size="M" variant="secondary" icon="upload" onClick={() => file.current?.click()}>Upload proof for the customer</Button></div>}
        </div>
        {p.state === "pending" ? <div className="mt-5 space-y-4 border-t border-border pt-4">
          <div className="flex flex-wrap gap-3"><Button icon="check" loading={busy === "ok"} disabled={!!needsProof} onClick={() => run("ok", () => patch((x) => ({ ...x, state: "approved", log: [...x.log, stamp(staff, `approved the ${x.kind === "deposit" ? "deposit" : "second payment"}`)] })))}>Approve payment</Button></div>
          {needsProof && <p className="text-[12px] text-muted-foreground">Bank and mobile money need a picture before you can approve.</p>}
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><Input label="Reason, if you reject it" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="For example: the amount is too low" /><Button variant="danger" disabled={why.trim().length < 3} loading={busy === "no"} onClick={() => run("no", () => patch((x) => ({ ...x, state: "rejected", log: [...x.log, stamp(staff, `rejected it: ${why.trim()}`)] })))}>Reject</Button></div>
        </div> : <p className="mt-5 flex gap-2 border-t border-border pt-4 font-semibold"><Icon name={p.state === "approved" ? "check" : "x"} size={16} className="mt-0.5" />{p.state === "approved" ? (p.kind === "deposit" ? "Approved. The order is created and work can start." : "Approved. If this makes the order paid in full, the customer can collect.") : "Rejected. The customer is told why and can send a new proof."}</p>}
        <Log lines={p.log} />
      </div>}
    </Panes>
  )
}

function Messages({ init }: { init: AdminMessage[] }) {
  const staff = useStaff(); const [list, setList] = useState(init); const [sel, setSel] = useState(init[0]?.id ?? ""); const [text, setText] = useState(""); const [busy, setBusy] = useState(false)
  const m = list.find((x) => x.id === sel) ?? list[0]
  const send = async () => { setBusy(true); await api.staffAction(); setList((l) => l.map((x) => (x.id === m.id ? { ...x, replied: true, thread: [...x.thread, { from: "staff", at: new Date().toISOString(), text: text.trim() }] } : x))); setText(""); setBusy(false) }
  return (
    <Panes items={list} sel={m?.id ?? ""} setSel={setSel} empty={<StateBlock kind="empty" title="No messages">Customers use Something is wrong or needs changing. Messages appear here.</StateBlock>}
      row={(t) => <><span className="flex items-center justify-between gap-3"><span className="t-card">{t.customer}</span><Tag size="S" tone={t.replied ? "outline" : "solid"}>{t.replied ? "Answered" : "To answer"}</Tag></span><span className="mt-1 block text-[14px]">{t.topic} · {t.refLabel}</span><span className="block truncate text-[12px] text-muted-foreground">{t.thread[t.thread.length - 1].text}</span></>}>
      {m && <div className="border border-border bg-card p-6 text-[14px]">
        <div className="flex flex-wrap items-center gap-3"><h2 className="t-section">{m.topic}</h2><Tag size="S" tone="soft">{m.refLabel}</Tag>{m.voice && <Tag size="S" icon="mic">Voice note</Tag>}</div>
        <p className="mt-1 text-[12px] text-muted-foreground">From {m.customer} · <a className="underline underline-offset-4" href={"#" + m.refPath}>Open it as the customer sees it</a></p>
        <ul className="mt-4 space-y-3">{m.thread.map((t, i) => <li key={i} className={cx("max-w-[520px] border p-3.5", t.from === "staff" ? "ml-auto border-border bg-muted" : "border-border bg-card")}><p className="mb-1 text-[12px] text-muted-foreground"><strong className="text-foreground">{t.from === "staff" ? "T-Tech staff" : m.customer}</strong> · {fmtDate(t.at, true)}</p><p>{t.text}</p></li>)}</ul>
        <div className="mt-5 border-t border-border pt-4">
          <Textarea label="Your reply" value={text} onChange={(e) => setText(e.target.value)} rows={3} hint="The customer is told by email and WhatsApp, and the reply shows under their quote or order." />
          <div className="mt-3 flex flex-wrap items-center gap-3"><Button iconRight="arrowRight" loading={busy} disabled={text.trim().length < 2} onClick={send}>Send reply</Button><p className="text-[12px] text-muted-foreground">If this changes the price, write a new quote instead. You are replying as {staff}.</p></div>
        </div>
      </div>}
    </Panes>
  )
}

function Revives({ init }: { init: AdminRevive[] }) {
  const staff = useStaff(); const [list, setList] = useState(init); const [sel, setSel] = useState(init[0]?.id ?? ""); const [busy, setBusy] = useState(""); const [log, setLog] = useState<Record<string, string>>({})
  const r = list.find((x) => x.id === sel) ?? list[0]
  const act = async (state: AdminRevive["state"], what: string) => { setBusy(state); await api.staffAction(); setList((l) => l.map((x) => (x.id === r.id ? { ...x, state } : x))); setLog((o) => ({ ...o, [r.id]: stamp(staff, what) })); setBusy("") }
  return (
    <Panes items={list} sel={r?.id ?? ""} setSel={setSel} empty={<StateBlock kind="empty" title="No revive requests">When a customer presses Revive on an expired quote, it appears here.</StateBlock>}
      row={(t) => <><span className="flex items-center justify-between gap-3"><span className="t-card mono">{t.quoteRef}</span><Tag size="S" tone={t.state === "checking" ? "solid" : "outline"}>{t.state === "checking" ? "Check price" : t.state === "reactivated" ? "Active again" : "Updating"}</Tag></span><span className="mt-1 block text-[14px]">{t.customer} · {mwk(t.total)}</span><span className="block text-[12px] text-muted-foreground">Expired {fmtDate(t.expiredAt)} · asked {fmtDate(t.requestedAt, true)}</span></>}>
      {r && <div className="border border-border bg-card p-6 text-[14px]">
        <div className="flex flex-wrap items-center gap-3"><h2 className="t-section">Revive {r.quoteRef}</h2><Tag size="S" tone="soft">Showing Checking to the customer</Tag></div>
        <p className="mt-3 text-muted-foreground">{r.customer} asked to revive an expired quote of <strong className="text-foreground">{mwk(r.total)}</strong>. It cannot be accepted until you decide. Check the price with Galf if materials or costs changed.</p>
        <p className="mt-2 text-[12px]"><a className="underline underline-offset-4" href={"#" + r.quotePath}>Open the old quote</a></p>
        {r.state === "checking" ? <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4"><Button icon="check" loading={busy === "reactivated"} onClick={() => act("reactivated", `made ${r.quoteRef} active again for 14 days (price unchanged)`)}>Price is right: make it active</Button><Button variant="secondary" loading={busy === "updating"} onClick={() => act("updating", `chose to write an updated quote for ${r.quoteRef}`)}>Price changed: write an updated quote</Button></div>
          : <div className="mt-5 border-t border-border pt-4"><p className="flex gap-2 font-semibold"><Icon name="check" size={16} className="mt-0.5" />{r.state === "reactivated" ? "Active again. The customer has a new 14 days and is told by email and WhatsApp." : "Updated quote started. The customer keeps seeing Checking until you send it."}</p>{r.state === "updating" && <Button className="mt-3" size="M" iconRight="arrowRight" onClick={() => go("/admin/quote/r-2003")}>Open the quote workbench (sample)</Button>}</div>}
        <Log lines={log[r.id] ? [log[r.id]] : []} />
      </div>}
    </Panes>
  )
}

function Artwork({ init }: { init: AdminArtwork[] }) {
  const staff = useStaff(); const [list, setList] = useState(init); const [sel, setSel] = useState(init[0]?.id ?? ""); const [note, setNote] = useState(""); const [busy, setBusy] = useState(""); const [log, setLog] = useState<Record<string, string>>({})
  const a = list.find((x) => x.id === sel) ?? list[0]
  const act = async (state: AdminArtwork["state"], what: string, n?: string) => { setBusy(state); await api.staffAction(); setList((l) => l.map((x) => (x.id === a.id ? { ...x, state, note: n ?? x.note } : x))); setLog((o) => ({ ...o, [a.id]: stamp(staff, what) })); setBusy(""); setNote("") }
  const TAG = { approved: "Approved", "needs correction": "Needs a better file", rejected: "Rejected", "in review": "To review" } as const
  return (
    <Panes items={list} sel={a?.id ?? ""} setSel={(id) => { setSel(id); setNote("") }} empty={<StateBlock kind="empty" title="No artwork waiting">New files from customers appear here.</StateBlock>}
      row={(t) => <><span className="flex items-center justify-between gap-3"><span className="t-card mono">{t.orderNumber}</span><Tag size="S" tone={t.state === "in review" ? "solid" : t.state === "approved" ? "outline" : "danger"}>{TAG[t.state]}</Tag></span><span className="mt-1 block truncate text-[14px]">{t.file}</span><span className="block text-[12px] text-muted-foreground">{t.customer} · {fmtBytes(t.size)} · {fmtDate(t.uploadedAt, true)}</span></>}>
      {a && <div className="border border-border bg-card p-6 text-[14px]">
        <div className="flex flex-wrap items-center gap-3"><h2 className="t-section">{a.file}</h2><Tag size="S" tone="soft">{a.orderNumber}</Tag></div>
        <div className="mt-4 aspect-[16/9] max-w-[520px] border border-border"><Visual glyph="large" label="Artwork preview (sample)" alt="Artwork preview, sample" /></div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-muted-foreground"><li>Is it the right size, or the same shape at a bigger size?</li><li>Is it sharp when zoomed in?</li><li>Are words and logos away from the edge?</li></ul>
        {a.note && <p className="mt-3 text-[13px]"><span className="text-muted-foreground">Earlier note: </span>{a.note}</p>}
        <p className="mt-2 text-[12px]"><a className="underline underline-offset-4" href={"#" + a.orderPath}>Open the order</a></p>
        {a.state === "in review" || a.state === "needs correction" ? <div className="mt-5 space-y-4 border-t border-border pt-4">
          <div className="flex flex-wrap gap-3"><Button icon="check" loading={busy === "approved"} onClick={() => act("approved", `approved the artwork ${a.file}`)}>Approve artwork</Button></div>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"><Input label="What is wrong with the file?" value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: blurry at this size" /><Button variant="secondary" disabled={note.trim().length < 3} loading={busy === "needs correction"} onClick={() => act("needs correction", `asked the customer for a better file: ${note.trim()}`, note.trim())}>Ask for a better file</Button><Button variant="danger" disabled={note.trim().length < 3} loading={busy === "rejected"} onClick={() => act("rejected", `rejected the artwork: ${note.trim()}`, note.trim())}>Reject</Button></div>
          <p className="text-[12px] text-muted-foreground">Asking for a better file is free. Call or WhatsApp the customer too.</p>
        </div> : <p className="mt-5 flex gap-2 border-t border-border pt-4 font-semibold"><Icon name={a.state === "approved" ? "check" : "x"} size={16} className="mt-0.5" />{a.state === "approved" ? "Approved. When the deposit is also approved, the job can go to production." : "Rejected. The customer is told and can upload another file."}</p>}
        <Log lines={log[a.id] ? [log[a.id]] : []} />
      </div>}
    </Panes>
  )
}

export default function Inbox() {
  const r = useRoute(); const pv = usePreview(); const { staff } = useSession(); const tab = (["payments", "messages", "revive", "artwork"].includes(r.query.get("tab") ?? "") ? r.query.get("tab") : "payments") as Tab
  const q = useAsync(() => (staff ? api.admin() : Promise.resolve(null as AdminData | null)), [staff, pv.pageState]); const d = q.data as AdminData | null | undefined
  const counts: Record<Tab, number> = d ? { payments: d.payments.filter((p) => p.state === "pending").length, messages: d.messages.filter((m) => !m.replied).length, revive: d.revives.filter((x) => x.state === "checking").length, artwork: d.artwork.filter((a) => a.state === "in review").length } : { payments: 0, messages: 0, revive: 0, artwork: 0 }
  const TABS: [Tab, string][] = [["payments", "Payments"], ["messages", "Messages"], ["revive", "Revive requests"], ["artwork", "Artwork"]]
  return (
    <AdminShell counts={d ? { inbox: counts.payments + counts.messages + counts.revive + counts.artwork } : undefined}>
      <p className="eyebrow mb-2">Staff area · sample data</p>
      <h1 id="hero-title" tabIndex={-1} className="display">Inbox</h1>
      <p className="mt-3 max-w-[620px] text-[16px] text-muted-foreground">Payments to approve, customer messages, revive requests and artwork to check. Every action is recorded with your name and the time.</p>
      <div role="tablist" aria-label="Inbox" className="mt-6 flex flex-wrap gap-2">{TABS.map(([id, l]) => <a key={id} role="tab" aria-selected={tab === id} href={`#/admin/inbox?tab=${id}`} className={cx("hit inline-flex h-9 items-center gap-2 rounded-ctl border px-4 text-[14px] font-semibold", tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/60")}>{l}{counts[id] > 0 && <span className={cx("grid h-5 min-w-5 place-items-center rounded-ctl px-1 text-[11px]", tab === id ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground")}>{counts[id]}</span>}</a>)}</div>
      <div className="mt-8">
        {q.status === "loading" ? <Skeleton layout={SKELETONS.order} label="Loading the inbox" />
          : q.status === "error" ? <StateBlock kind="error" title="We could not load the inbox" action={<Button variant="secondary" icon="refresh" onClick={q.retry}>Try again</Button>}>{q.error}</StateBlock>
          : !d ? null : tab === "payments" ? <Payments key="p" init={d.payments} /> : tab === "messages" ? <Messages key="m" init={d.messages} /> : tab === "revive" ? <Revives key="r" init={d.revives} /> : <Artwork key="a" init={d.artwork} />}
      </div>
    </AdminShell>
  )
}
