import { useEffect, useState } from "react"
import { ModalFrame } from "../ui/Modal"
import { Button, Input, StateBlock, Tag, Visual } from "../ui/primitives"
import { Icon, WhatsAppIcon } from "../ui/icons"
import { SlideViewer } from "../components/blocks"
import { ArtworkRules, FileUpload, makeFileRecs, runUpload, previewUrl } from "../components/uploads"
import { PayNow } from "../components/payment"
import { VoiceField } from "../components/voice"
import { notesOf, voiceTotals } from "../lib/voicemap"
import { MESSAGE_CARDS, SHOP, waLink, MODALS } from "../data/config"
import { PORTFOLIO, USER } from "../data/stub"
import { productById } from "../data/products"
import { api } from "../data/api"
import { closeModal, swapModal, useModal, useDraft, patchItem, session, setDraft, removeItem, openModal } from "../app/store"
import { go } from "../app/router"
import { createStore, useStore } from "../lib/store"
import { cx, mwk, fmtBytes } from "../lib/cx"
import type { FileRec, Method, VoiceRec } from "../data/contract"

export const TERMS = [
  "You are responsible for checking spelling, sizes, colours and content before you approve.",
  "Every order needs a 50% deposit. Production begins only after the deposit and your artwork are approved, unless agreed otherwise.",
  "You can pay the other 50% at any time, but you cannot collect the job until it is paid in full.",
  "If a file is not suitable, we will ask you for a better one at no charge. If you want us to design or redo the artwork, staff will price that work.",
  "Colours on a screen may look different from the printed result.",
  "Low-quality pictures may print badly.",
  "Turnaround time starts after artwork approval and deposit approval.",
  "We may refuse files that are unsuitable, unlawful, offensive, or copy someone else's work.",
  "What happens to your money if you cancel after paying or after artwork approval: to be confirmed by T-Tech (placeholder, not decided yet).",
]
const Done = ({ title, children }: { title: string; children?: React.ReactNode }) => <StateBlock kind="success" title={title}>{children}</StateBlock>

/* ---- Message the shop: draft kept per quote or order, so closing never loses it ---- */
const msgStore = createStore<{ drafts: Record<string, { topic?: string; text: string; voice?: Record<string, VoiceRec[]>; sent?: boolean }> }>({ drafts: {} }, "ttech.msg")
function MessageView({ kind, refId }: { kind: string; refId: string }) {
  const s = useStore(msgStore); const d = s.drafts[refId] ?? { text: "" }
  const put = (p: any) => msgStore.set((x) => ({ drafts: { ...x.drafts, [refId]: { ...(x.drafts[refId] ?? { text: "" }), ...p } } }))
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [pic, setPic] = useState<File | null>(null); const [picErr, setPicErr] = useState("")
  const card = MESSAGE_CARDS.find((c) => c.id === d.topic)
  const send = async () => { setBusy(true); setErr(""); try { await api.sendMessage(); put({ sent: true }) } catch (e: any) { setErr(e.message || "We could not send your message. Your words are saved. Try again.") } setBusy(false) }
  if (d.sent) return <ModalFrame id="message" footer={<Button onClick={() => { put({ sent: false, text: "", voice: undefined, topic: undefined }); closeModal() }}>Back to my {kind}</Button>}>
    <Done title="Message sent">We send the reply by email (and by WhatsApp or SMS when we can), and it also shows under this {kind}. If your change affects the price, we will send you a new quote.</Done></ModalFrame>
  if (!card) return (
    <ModalFrame id="message" footer={<Button variant="ghost" onClick={closeModal}>Cancel</Button>}>
      <p className="mb-4 text-[14px] text-muted-foreground">What is this about? We reply by email, and it also shows here.</p>
      <ul className="grid gap-3 sm:grid-cols-2">{MESSAGE_CARDS.map((c) => <li key={c.id}><button type="button" onClick={() => put({ topic: c.id })} className="hit relative flex h-full w-full flex-col items-start gap-1 rounded-ctl border border-border bg-card p-4 text-left hover:border-foreground"><span className="t-card">{c.title}</span><span className="text-[14px] text-muted-foreground">{c.desc}</span></button></li>)}</ul>
    </ModalFrame>)
  return (
    <ModalFrame id="message" title={card.title} footer={<><Button variant="ghost" onClick={() => put({ topic: undefined })}>Change topic</Button><Button icon="arrowRight" loading={busy} disabled={!d.text.trim() && !voiceTotals(d.voice).count} onClick={send}>Send message</Button></>}>
      <div className="space-y-5">
        <VoiceField label="Your message" hint={card.id === "change" ? "A price change means we send you a new quote." : undefined} value={d.text} onChange={(v) => put({ text: v })} notes={notesOf(d.voice, "msg")} total={voiceTotals(d.voice)} rows={4}
          onAdd={(n) => msgStore.set((x) => ({ drafts: { ...x.drafts, [refId]: { ...(x.drafts[refId] ?? { text: "" }), voice: { msg: [...notesOf(x.drafts[refId]?.voice, "msg"), n] } } } }))}
          onRemove={(id) => msgStore.set((x) => ({ drafts: { ...x.drafts, [refId]: { ...(x.drafts[refId] ?? { text: "" }), voice: { msg: notesOf(x.drafts[refId]?.voice, "msg").filter((n) => n.id !== id) } } } }))} />
        <div>
          <p className="mb-1 text-[12px] font-semibold text-muted-foreground">A picture <span className="font-normal">optional</span></p>
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f && !f.type.startsWith("image/")) setPicErr("That is not a picture. Choose a JPG or PNG."); else { setPicErr(""); setPic(f ?? null) } }} className="block w-full text-[14px] file:mr-3 file:h-9 file:rounded-ctl file:border file:border-foreground/50 file:bg-card file:px-4 file:text-[14px] file:font-semibold" />
          {pic && <p className="mt-1 text-[12px] text-muted-foreground">{pic.name} · {fmtBytes(pic.size)}</p>}{picErr && <p role="alert" className="mt-1 text-[12px] text-destructive">{picErr}</p>}
        </div>
        {err && <p role="alert" className="flex gap-1.5 text-[14px] text-destructive"><Icon name="warn" size={16} className="mt-0.5" />{err}</p>}
      </div>
    </ModalFrame>)
}

function TalkView({ product }: { product?: string }) {
  const [phone, setPhone] = useState(USER.phone); const [st, setSt] = useState<"form" | "busy" | "sent" | "error">("form")
  const call = async () => { setSt("busy"); try { await api.callMe(); setSt("sent") } catch { setSt("error") } }
  return (
    <ModalFrame id="talk" footer={<Button variant="ghost" onClick={closeModal}>Close</Button>}>
      <div className="space-y-6">
        <div><p className="t-card">Call the shop</p><p className="mb-3 text-[14px] text-muted-foreground">Call us{product ? ` about ${product}` : ""} during opening hours. Your quote request stays saved here.</p>
          <Button as="a" size="L" href={`tel:${SHOP.phoneTel}`} icon="phone">{SHOP.phone}</Button></div>
        <div className="border-t border-border pt-6"><p className="t-card">Please call me</p>
          {st === "sent" ? <div className="mt-2"><Done title="We will call you">Staff can see your number and will call you back during opening hours.</Done></div> : <>
            <p className="mb-3 text-[14px] text-muted-foreground">Leave your number. Staff see it and call you back.</p>
            <Input label="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {st === "error" && <p role="alert" className="mt-2 text-[12px] text-destructive">We could not send that. Check your connection and try again, or call {SHOP.phone}.</p>}
            <Button className="mt-3" variant="secondary" loading={st === "busy"} disabled={!phone.trim()} onClick={call}>Please call me</Button></>}
        </div>
      </div>
    </ModalFrame>)
}

function SlideshowView({ itemId, productId }: { itemId: string; productId: string }) {
  const d = useDraft(); const item = d.items.find((i) => i.id === itemId); const list = PORTFOLIO.filter((p) => p.product === productId); const [i, setI] = useState(0)
  const p = productById(productId)
  const finish = () => { setDraft({ step: 2 }); closeModal() }
  const like = (id: string) => patchItem(itemId, (it) => ({ liked: it.liked.includes(id) ? it.liked.filter((x) => x !== id) : [...it.liked, id] }))
  return (
    <ModalFrame id="slideshow" title={`Past work: ${p?.short ?? ""}`} footer={<><Button variant="ghost" icon="help" onClick={() => swapModal("talk", { product: p?.name })}>Talk to staff</Button><span className="flex-1" /><Button variant="secondary" onClick={finish}>Skip</Button><Button onClick={finish}>Done{item?.liked.length ? ` (${item.liked.length} liked)` : ""}</Button></>}>
      <p className="mb-4 text-[14px] text-muted-foreground">Tick the designs you like. We use them as ideas. You can skip this.</p>
      <SlideViewer items={list} index={i} setIndex={setI} liked={item?.liked} onLike={like} />
    </ModalFrame>)
}
function ViewerView({ items, index, product }: { items: any[]; index: number; product: string }) {
  const [i, setI] = useState(index)
  return <ModalFrame id="viewer" footer={<><Button variant="secondary" onClick={closeModal}>Close</Button><Button iconRight="arrowRight" onClick={() => { closeModal(); go(session.get().signedIn ? `/get-a-quote?product=${product}` : "/"); if (!session.get().signedIn) openModal("auth", { returnTo: `/get-a-quote?product=${product}` }) }}>Get a quote for this</Button></>}><SlideViewer items={items} index={i} setIndex={setI} /></ModalFrame>
}

function BalanceView({ amount, onDone, quoteKey }: { amount: number; onDone: () => void; quoteKey: string }) {
  const [done, setDone] = useState<"" | "paid" | "cash">("")
  if (done) return <ModalFrame id="balance" footer={<Button onClick={closeModal}>Back to my order</Button>}>{done === "cash" ? <Done title="Pay at the shop">Pay {mwk(amount)} at the shop. Staff record it, then you can collect. You get an email when it is done.</Done> : <Done title="Payment received">We checked your payment. The order is now paid in full and you can collect it.</Done>}</ModalFrame>
  return (
    <ModalFrame id="balance" footer={<Button variant="ghost" onClick={closeModal}>Close</Button>}>
      <p className="mb-4 text-[14px] text-muted-foreground">The other half of your order: <strong className="text-foreground">{mwk(amount)}</strong>. You can pay at any time.</p>
      <PayNow kind="balance" refKey={quoteKey} amount={amount} onPaid={(r) => { setDone(r.cash ? "cash" : "paid"); if (!r.cash) onDone() }} />
    </ModalFrame>)
}

function UploadArtView({ onAdded }: { onAdded: (f: FileRec[]) => void }) {
  const [files, setFiles] = useState<FileRec[]>([])
  const upd = (id: string, p: Partial<FileRec>) => setFiles((l) => l.map((f) => (f.id === id ? { ...f, ...p } : f)))
  const done = files.length > 0 && files.every((f) => f.state === "done")
  return (
    <ModalFrame id="upload" footer={<Button disabled={!done} onClick={() => { onAdded(files); closeModal() }}>Send to staff</Button>}>
      <div className="space-y-4"><ArtworkRules />
        <FileUpload files={files} label="artwork" onAdd={async (fs) => { const r = await makeFileRecs(fs, upd); setFiles((l) => [...l, ...r.ok]); return r.errors }} onRetry={(id) => { const f = files.find((x) => x.id === id)!; upd(id, { state: "uploading", progress: 0, error: undefined }); runUpload({ ...f, progress: 0 }, upd) }} onRemove={(id) => setFiles((l) => l.filter((f) => f.id !== id))} />
      </div>
    </ModalFrame>)
}
function ImageView({ id, title, url, name, note }: { id: string; title?: string; url?: string; name?: string; note?: string }) {
  return <ModalFrame id={id} title={title} footer={<Button variant="secondary" onClick={closeModal}>Close</Button>}>
    <div className="relative aspect-[4/3] w-full border border-border bg-muted">{url ? <img src={url} alt={name ?? "Preview"} className="size-full object-contain" /> : <Visual glyph="large" label="Preview placeholder" alt={name} />}</div>
    {name && <p className="mt-3 text-[14px] font-semibold">{name}</p>}{note && <p className="text-[12px] text-muted-foreground">{note}</p>}</ModalFrame>
}

export function ModalHost() {
  const { current: c } = useModal(); const d = useDraft()
  if (!c) return null; const p = c.props ?? {}
  switch (c.view) {
    case "slideshow": return <SlideshowView itemId={p.itemId} productId={p.productId} />
    case "talk": return <TalkView product={p.product} />
    case "message": return <MessageView kind={p.kind} refId={p.refId} />
    case "viewer": return <ViewerView items={p.items} index={p.index} product={p.product} />
    case "rules": return <ModalFrame id="rules" footer={<Button onClick={closeModal}>Got it</Button>}><ArtworkRules extra={p.extra} /></ModalFrame>
    case "remove": return <ModalFrame id="remove" footer={<><Button variant="secondary" onClick={closeModal}>Keep it</Button><Button variant="danger" onClick={() => { removeItem(p.itemId); closeModal() }}>Remove product</Button></>}><p className="text-[14px]">“{p.name}” and its answers, files and voice notes leave this request. This cannot be undone.</p></ModalFrame>
    case "sent": return <ModalFrame id="sent" footer={<><Button variant="secondary" onClick={closeModal}>Close</Button><Button onClick={() => { closeModal(); go("/my-quotes") }}>View my quotes</Button></>}><Done title="Waiting for quote">We sent an email to {USER.email} to say your request arrived. Staff will write your quote and send you a link by email and WhatsApp.</Done></ModalFrame>
    case "terms": return <ModalFrame id="terms" footer={<Button onClick={closeModal}>Close</Button>}><ol className="list-decimal space-y-2 pl-5 text-[14px]">{TERMS.map((t) => <li key={t}>{t}</li>)}</ol></ModalFrame>
    case "proof": return <ImageView id="proof" url={p.url} name={p.name} />
    case "revive": return <ModalFrame id="revive" footer={<><Button variant="secondary" onClick={closeModal}>Not now</Button><Button onClick={() => { closeModal(); p.onConfirm?.() }}>Revive quote</Button></>}><p className="text-[14px]">The quote moves to <Tag size="S">Checking</Tag>. Staff check that the price is still right. If it is, you get 14 new days. If not, they write an updated quote. You cannot accept it while it is being checked.</p></ModalFrame>
    case "balance": return <BalanceView amount={p.amount} onDone={p.onDone} quoteKey={p.key} />
    case "upload": return <UploadArtView onAdded={p.onAdded} />
    case "file": return <ImageView id="file" url={p.url} name={p.name} note={p.note} />
    case "collect": return <ModalFrame id="collect" footer={<><Button as="a" href={SHOP.mapUrl} target="_blank" rel="noreferrer" variant="secondary" icon="map">Open map</Button><Button onClick={closeModal}>Close</Button></>}><dl className="space-y-3 text-[14px]"><div><dt className="text-[12px] font-semibold text-muted-foreground">Address</dt><dd>{SHOP.address}</dd></div><div><dt className="text-[12px] font-semibold text-muted-foreground">Hours</dt><dd>{SHOP.hours.map((h) => <div key={h.days}>{h.days}: {h.time}</div>)}</dd></div><div><dt className="text-[12px] font-semibold text-muted-foreground">Bring</dt><dd><ul className="list-disc pl-5">{SHOP.bring.map((b) => <li key={b}>{b}</li>)}</ul></dd></div></dl></ModalFrame>
    default: return null
  }
}
