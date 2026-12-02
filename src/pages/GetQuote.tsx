import { Band } from "../components/Band"
import { useEffect, useRef, useState } from "react"
import { cx, fmtDate } from "../lib/cx"
import { Button, Input, Textarea, RadioRows, Skeleton, StateBlock, Swatch, SizeShape, SectionTitle, Tag, useAsync, useMedia } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { BranchMenu } from "../components/BranchMenu"
import { CutoutCard } from "../components/blocks"
import { ArtworkRules, FileUpload, makeFileRecs, previewUrl, runUpload } from "../components/uploads"
import { VoiceField } from "../components/voice"
import { notesOf, voiceTotals } from "../lib/voicemap"
import { NOT_SURE, QUOTE_STEPS, SKELETONS } from "../data/config"
import { api } from "../data/api"
import { USER } from "../data/stub"
import { optionLabel, productById, questionsFor, typeOf } from "../data/products"
import { addItem, clearDraft, openModal, patchItem, setDraft, useDraft, usePreview, useSession, draft } from "../app/store"
import { go, useRoute } from "../app/router"
import type { DraftItem, FileRec, Product, Question } from "../data/contract"

const talk = (product?: string) => openModal("talk", { product })

function Step1({ products }: { products: Product[] }) {
  const choose = (p: Product) => {
    const d = draft.get(); const cur = d.items.find((i) => i.id === d.activeId)
    const blank = cur && !Object.keys(cur.answers).length && !cur.files.length && !cur.description && !cur.questions
    const it = blank ? (patchItem(cur!.id, () => ({ product: p.id, kind: undefined, liked: [] })), cur!) : addItem(p.id)
    setDraft({ activeId: it.id }); openModal("slideshow", { itemId: it.id, productId: p.id })
  }
  return (
    <div>
      <SectionTitle n="01">Pick a product</SectionTitle>
      <p className="mb-6 mt-2 text-[14px] text-muted-foreground">Choose what you need. We show you past work first. No prices here: staff write your quote.</p>
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((p, i) => <li key={p.id} className="flex"><CutoutCard glyph={p.glyph} tone={i} mediaClass="h-36" label={`0${i + 1}`} title={p.short} description={p.blurb} onClick={() => choose(p)} /></li>)}
      </ul>
    </div>
  )
}

function Question_({ q, item, set, error }: { q: Question; item: DraftItem; set: (v: string | number) => void; error?: string }) {
  const v = item.answers[q.id]; const unsure = v === NOT_SURE
  return (
    <fieldset className="border-t border-border pt-5">
      <legend className="mb-1 text-[16px] font-semibold">{q.label}</legend>
      {q.help && <p className="mb-3 text-[12px] text-muted-foreground">{q.help}</p>}
      {q.type === "swatch" && <div className="flex flex-wrap gap-4">{q.options!.map((o) => <Swatch key={o.value} css={o.css} pattern={o.pattern} label={o.label} selected={v === o.value} onClick={() => set(o.value)} size={q.materialPicker ? 56 : 36} />)}</div>}
      {q.type === "size" && <div className="flex flex-wrap gap-3">{q.options!.map((o) => <SizeShape key={o.value} wcm={o.wcm} hcm={o.hcm} label={o.label} selected={v === o.value} onClick={() => set(o.value)} />)}</div>}
      {q.type === "choice" && <RadioRows name={q.id + item.id} legend={q.label} value={unsure ? "" : ((v as string) ?? "")} onChange={set} options={q.options!.map((o) => ({ id: o.value, label: o.label, desc: o.hint }))} />}
      {q.type === "number" && <div className="max-w-[220px]"><Input label={q.unit ?? "Amount"} type="number" inputMode="numeric" min={q.min} value={unsure ? "" : ((v as any) ?? "")} onChange={(e) => set(e.target.value === "" ? "" : Number(e.target.value))} hint={q.help} /></div>}
      {q.id === "size" && v === "other" && <div className="mt-3 max-w-[420px]"><Input label="Tell us the size you need" value={(item.answers.size_other as string) ?? ""} onChange={(e) => patchItem(item.id, (i) => ({ answers: { ...i.answers, size_other: e.target.value } }))} /></div>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" aria-pressed={unsure} onClick={() => set(unsure ? "" : NOT_SURE)} className={cx("hit relative inline-flex h-9 items-center gap-2 rounded-ctl border px-4 text-[14px] font-semibold", unsure ? "border-primary bg-primary text-primary-foreground" : "border-foreground/50 bg-card hover:border-foreground")}><Icon name="help" size={16} />Not sure</button>
        {unsure && <span className="text-[12px] text-muted-foreground">Staff will confirm this and write what they assume in your quote.</span>}
      </div>
      {error && <p role="alert" className="mt-2 flex gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5" />{error}</p>}
    </fieldset>
  )
}
function Step2({ p, item }: { p: Product; item: DraftItem }) {
  const [errs, setErrs] = useState<Record<string, string>>({})
  const kind = typeOf(p, item.kind); const qs = questionsFor(p, item.kind)
  if (!kind) return (
    <div>
      <SectionTitle n="02">What exactly?</SectionTitle>
      <p className="mb-6 mt-2 text-[14px] text-muted-foreground">Which kind of {p.short.toLowerCase()} do you need? Pick the closest one.</p>
      <ul className="grid gap-4 sm:grid-cols-3">{p.types.map((t) => <li key={t.id}><button type="button" onClick={() => patchItem(item.id, () => ({ kind: t.id, answers: {} }))} className="hit relative flex h-full w-full flex-col items-start gap-1 rounded-ctl border border-border bg-card p-4 text-left hover:border-foreground"><span className="t-card">{t.label}</span><span className="text-[14px] text-muted-foreground">{t.hint}</span></button></li>)}</ul>
      <Nav back={() => setDraft({ step: 1 })} next={() => {}} nextLabel="Pick one to continue" disabled />
    </div>)
  const next = () => {
    const e: Record<string, string> = {}
    qs.forEach((q) => { const v = item.answers[q.id]
      if (v === undefined || v === "") e[q.id] = q.type === "number" ? "Enter how many, or tap Not sure." : "Choose one, or tap Not sure."
      else if (q.type === "number" && v !== NOT_SURE && q.min && Number(v) < q.min) e[q.id] = `The smallest order is ${q.min}. Enter ${q.min} or more, tap Not sure, or call us for a smaller job.` })
    if (item.answers.size === "other" && !String(item.answers.size_other ?? "").trim()) e.size = "Tell us the size you need, or tap Not sure."
    setErrs(e); if (!Object.keys(e).length) setDraft({ step: 3 })
    else document.getElementById("q-err")?.focus()
  }
  return (
    <div>
      <SectionTitle n="02">Details: {kind.label}</SectionTitle>
      <p className="mb-2 mt-2 flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">A few short questions. Not sure? Tap Not sure. Staff confirm everything in your quote. <button type="button" className="underline underline-offset-4" onClick={() => patchItem(item.id, () => ({ kind: undefined, answers: {} }))}>Change the kind</button></p>
      {Object.keys(errs).length > 0 && <p id="q-err" tabIndex={-1} role="alert" className="mb-2 border border-destructive/60 bg-card p-3 text-[14px] text-destructive">Please check {Object.keys(errs).length} answer{Object.keys(errs).length > 1 ? "s" : ""} below.</p>}
      <div className="space-y-6">{qs.map((q) => <Question_ key={q.id} q={q} item={item} error={errs[q.id]} set={(v) => { patchItem(item.id, (i) => ({ answers: { ...i.answers, [q.id]: v } })); if (errs[q.id]) setErrs((x) => ({ ...x, [q.id]: "" })) }} />)}</div>
      <Nav back={() => setDraft({ step: 1 })} next={next} nextLabel="Next: your design" />
    </div>
  )
}
const Nav = ({ back, next, nextLabel, loading, disabled, extra }: { back?: () => void; next: () => void; nextLabel: string; loading?: boolean; disabled?: boolean; extra?: React.ReactNode }) => (
  <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-border pt-6">{back && <Button variant="secondary" size="L" icon="arrowLeft" onClick={back}>Back</Button>}{extra}<span className="flex-1" /><Button size="L" iconRight="arrowRight" loading={loading} disabled={disabled} onClick={next}>{nextLabel}</Button></div>
)

function Step3({ p, item }: { p: Product; item: DraftItem }) {
  const tot = voiceTotals(item.voice)
  const add = (key: string) => (n: any) => patchItem(item.id, (i) => ({ voice: { ...i.voice, [key]: [...notesOf(i.voice, key), n] } }))
  const rem = (key: string) => (id: string) => patchItem(item.id, (i) => ({ voice: { ...i.voice, [key]: notesOf(i.voice, key).filter((n) => n.id !== id) } }))
  const upd = (id: string, pt: Partial<FileRec>) => patchItem(item.id, (i) => ({ files: i.files.map((f) => (f.id === id ? { ...f, ...pt } : f)) }))
  const uploading = item.files.some((f) => f.state === "uploading"); const failed = item.files.some((f) => f.state === "failed")
  return (
    <div>
      <SectionTitle n="03">Your design</SectionTitle>
      <p className="mb-6 mt-2 text-[14px] text-muted-foreground">Add your own file, write what you want, ask questions, or leave a voice note. Use any of these. You can add more later by message.</p>
      <div className="space-y-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="t-card">Your file</h3><Button size="S" variant="ghost" icon="info" onClick={() => openModal("rules", { extra: p.artworkRules })}>Artwork rules</Button></div>
          <ArtworkRules extra={p.artworkRules} />
          <FileUpload product={p.name} files={item.files}
            onAdd={async (fs) => { const r = await makeFileRecs(fs, upd); patchItem(item.id, (i) => ({ files: [...i.files, ...r.ok] })); return r.errors }}
            onRetry={(id) => { const f = item.files.find((x) => x.id === id)!; upd(id, { state: "uploading", progress: 0, error: undefined }); runUpload({ ...f, progress: 0 }, upd) }}
            onRemove={(id) => patchItem(item.id, (i) => ({ files: i.files.filter((f) => f.id !== id) }))}
            onView={async (f) => openModal("file", { url: await previewUrl(f), name: f.name })} />
        </div>
        <VoiceField label="Description" hint="What should it look like? Words, colours, where things go." value={item.description} onChange={(v) => patchItem(item.id, () => ({ description: v }))} notes={notesOf(item.voice, "description")} onAdd={add("description")} onRemove={rem("description")} total={tot} />
        <VoiceField label="Questions" hint="Anything you want cleared up before you accept the quote. Staff answer in the quote." value={item.questions} onChange={(v) => patchItem(item.id, () => ({ questions: v }))} notes={notesOf(item.voice, "questions")} onAdd={add("questions")} onRemove={rem("questions")} total={tot} rows={3} />
      </div>
      {(uploading || failed) && <p role="status" className="mt-6 text-[14px] text-muted-foreground">{uploading ? "Wait for your files to finish uploading, or remove them, to continue." : "Fix or remove the file that did not upload, to continue."}</p>}
      <Nav back={() => setDraft({ step: 2 })} next={() => setDraft({ step: 4 })} nextLabel="Next: review" disabled={uploading || failed} extra={<Button size="L" variant="secondary" icon="plus" onClick={() => setDraft({ step: 1, activeId: null })}>Add another product</Button>} />
    </div>
  )
}

function Step4() {
  const d = useDraft(); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [fe, setFe] = useState<Record<string, string>>({})
  const del = d.fulfilment === "delivery"
  const send = async () => {
    const e: Record<string, string> = {}
    if (del) { if (!d.delivery.address.trim()) e.address = "Enter the full delivery address."; if (!d.delivery.recipient.trim()) e.recipient = "Enter who will receive it."; if (!d.delivery.phone.trim()) e.phone = "Enter a phone number for the delivery." }
    setFe(e); if (Object.keys(e).length) return
    setBusy(true); setErr(""); try { await api.sendRequest(); setDraft({ sentAt: new Date().toISOString() }); openModal("sent") } catch (x: any) { setErr(x.message) } setBusy(false)
  }
  if (!d.items.length) return <div><SectionTitle n="04">Review</SectionTitle><div className="mt-4"><StateBlock kind="empty" title="No products in this request yet" action={<Button onClick={() => setDraft({ step: 1 })}>Pick a product</Button>}>Add at least one product to send a request.</StateBlock></div></div>
  return (
    <div>
      <SectionTitle n="04">Review your request</SectionTitle>
      <p className="mb-6 mt-2 text-[14px] text-muted-foreground">Check everything. Press Edit to change it. Nothing is sent until you press Send request.</p>
      <ul className="space-y-4">
        {d.items.map((it) => { const p = productById(it.product)!
          return (
            <li key={it.id} className="border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="t-card">{p.short}{typeOf(p, it.kind) ? `: ${typeOf(p, it.kind)!.label}` : ""}</h3><div className="flex gap-1"><Button size="S" variant="secondary" icon="file" onClick={() => setDraft({ step: 2, activeId: it.id })}>Edit</Button><Button size="S" variant="ghost" icon="trash" onClick={() => openModal("remove", { itemId: it.id, name: p.short })}>Remove</Button></div></div>
              <dl className="mt-3 grid gap-x-8 gap-y-1 text-[14px] sm:grid-cols-2">
                {!typeOf(p, it.kind) && <p className="text-[14px] text-destructive sm:col-span-2">You have not said which kind. Press Edit to finish.</p>}
                {questionsFor(p, it.kind).map((q) => { const a = it.answers[q.id]; return <div key={q.id} className="flex gap-2 border-b border-border/60 py-1"><dt className="w-28 shrink-0 text-muted-foreground">{q.label}</dt><dd className="min-w-0 font-semibold">{a === NOT_SURE ? "Not sure (staff confirm)" : q.id === "size" && a === "other" ? `Other: ${it.answers.size_other || "?"}` : q.type === "number" ? `${a ?? "?"} ${q.unit ?? ""}` : String(optionLabel(p, it.kind, q.id, a) || "Not chosen")}</dd></div> })}
              </dl>
              <p className="mt-3 flex flex-wrap gap-2 text-[12px] text-muted-foreground"><Tag size="S" tone="soft">{it.liked.length} liked design{it.liked.length === 1 ? "" : "s"}</Tag><Tag size="S" tone="soft">{it.files.length} file{it.files.length === 1 ? "" : "s"}</Tag>{voiceTotals(it.voice).count > 0 && <Tag size="S" tone="soft" icon="mic">{voiceTotals(it.voice).count} voice note{voiceTotals(it.voice).count === 1 ? "" : "s"}</Tag>}{it.description && <Tag size="S" tone="soft">Description</Tag>}{it.questions && <Tag size="S" tone="soft">Questions</Tag>}</p>
            </li>)
        })}
      </ul>
      <Button className="mt-4" variant="secondary" icon="plus" onClick={() => setDraft({ step: 1, activeId: null })}>Add another product</Button>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <Input label="When do you need it?" type="date" optional value={d.deadline} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDraft({ deadline: e.target.value })} hint="Turnaround times are in your quote." />
        <div className="border border-border bg-muted p-4 text-[14px]"><p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Your details (from your account)</p><p className="font-semibold">{USER.name}</p><p>{USER.phone}</p><p>{USER.email}</p></div>
      </div>
      <div className="mt-8"><h3 className="t-card mb-2">Collection or delivery</h3>
        <RadioRows name="ful" legend="Collection or delivery" value={d.fulfilment} onChange={(v) => setDraft({ fulfilment: v })} options={[
          { id: "collection", label: "I will collect it from the shop", desc: "Free. We tell you when it is ready." },
          { id: "delivery", label: "Deliver it to me", desc: "Only for items our staff install. Staff add the transport cost to your quote.", children: (
            <div className="grid gap-4 sm:grid-cols-2"><Input className="sm:col-span-2" label="Full address" value={d.delivery.address} error={fe.address} onChange={(e) => setDraft({ delivery: { ...d.delivery, address: e.target.value } })} /><Input label="Who receives it" value={d.delivery.recipient} error={fe.recipient} onChange={(e) => setDraft({ delivery: { ...d.delivery, recipient: e.target.value } })} /><Input label="Phone number" type="tel" value={d.delivery.phone} error={fe.phone} onChange={(e) => setDraft({ delivery: { ...d.delivery, phone: e.target.value } })} /><Textarea className="sm:col-span-2" label="Notes for the driver" optional rows={2} value={d.delivery.notes} onChange={(e) => setDraft({ delivery: { ...d.delivery, notes: e.target.value } })} /></div>) },
        ]} />
      </div>
      <div className="mt-8"><Textarea label="Special instructions" optional rows={3} value={d.instructions} onChange={(e) => setDraft({ instructions: e.target.value })} /></div>
      {err && <p role="alert" className="mt-6 flex gap-2 border border-destructive/60 bg-card p-3 text-[14px] text-destructive"><Icon name="warn" size={16} className="mt-0.5" />{err}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6"><Button variant="secondary" size="L" icon="arrowLeft" onClick={() => setDraft({ step: 3 })}>Back</Button><span className="flex-1 text-[12px] text-muted-foreground sm:text-right">You will get an email to say your request arrived.</span><Button size="L" loading={busy} iconRight="arrowRight" onClick={send}>Send request</Button></div>
    </div>
  )
}

export default function GetQuote() {
  const r = useRoute(); const { signedIn } = useSession(); const d = useDraft(); const { pageState } = usePreview(); const wide = useMedia("(min-width: 1024px)")
  const prods = useAsync(api.products, [pageState]); const [railOpen, setRailOpen] = useState(false); const [saving, setSaving] = useState(false)
  const item = d.items.find((i) => i.id === d.activeId); const p = item ? productById(item.product) : undefined
  // arrive from Home with ?product=: start that product, open its slideshow, tidy the address
  useEffect(() => {
    const pid = r.query.get("product"); if (!pid || !signedIn || prods.status !== "ok" || !productById(pid)) return
    go("/get-a-quote"); const it = addItem(pid as any); setDraft({ step: 1, activeId: it.id }); openModal("slideshow", { itemId: it.id, productId: pid })
  }, [r.query.get("product"), signedIn, prods.status])
  useEffect(() => { document.getElementById("hero-title")?.focus({ preventScroll: true }) }, [])
  // every step starts at the top of the page, not where the Next button was
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }) }, [d.step, d.activeId, d.sentAt])
  const setStep = (n: number) => { if (n > 1 && !d.items.length) { openModal("talk", {}); return } setDraft({ step: n as any, activeId: d.activeId ?? d.items.at(-1)?.id ?? null }) }
  const step = d.step; const body = () => {
    if (step === 1) return <Step1 products={prods.data ?? []} />
    if (!item || !p) return <StateBlock kind="info" title="Pick a product first" action={<Button onClick={() => setDraft({ step: 1 })}>Pick a product</Button>}>Your answers belong to a product.</StateBlock>
    return step === 2 ? <Step2 p={p} item={item} /> : step === 3 ? <Step3 p={p} item={item} /> : <Step4 />
  }
  const save = async () => { setSaving(true); await api.saveDraft(); setDraft({ savedToDrafts: true }); setSaving(false) }
  const rail = (
    <BranchMenu label="Quote steps" numbered activeId={String(step)} groups={[
      { id: "s", title: "Your request", items: [{ id: "steps", label: "Steps", defaultOpen: true, children: QUOTE_STEPS.map((s) => ({ id: s.id, label: s.label, onSelect: () => { setStep(+s.id); setRailOpen(false) } })) }] },
      { id: "p", items: [{ id: "prods", label: `Products (${d.items.length})`, defaultOpen: true, children: [...d.items.map((i) => ({ id: i.id, label: productById(i.product)!.short, meta: i.id === d.activeId ? "Editing" : "Edit", onSelect: () => { setDraft({ activeId: i.id, step: 2 }); setRailOpen(false) } })), { id: "add", label: "+ Add another product", onSelect: () => { setDraft({ step: 1, activeId: null }); setRailOpen(false) } }] }] },
    ]} />
  )
  return (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone="stone" cover={90} side="left" className="py-8"><div className="wrap"><h1 id="hero-title" tabIndex={-1} className="display">Get a quote</h1></div></Band>
      <Band kind="wash" tone="sky" cover={83} side="right" className="mt-8 pb-10 pt-2"><div className="wrap">
      {!signedIn ? <div className="mt-10 max-w-[640px]"><StateBlock kind="info" title="Sign in to ask for a quote" action={<><Button onClick={() => openModal("auth", { returnTo: "/get-a-quote" })}>Register or sign in</Button><Button variant="secondary" onClick={() => talk()}>Talk to staff</Button></>}>You need an account so we can send you your quote and track your job. Anything you start here is kept on this device.</StateBlock></div>
      : d.sentAt ? <div className="mt-10 max-w-[640px]"><StateBlock kind="success" title="Request sent: waiting for quote" action={<><Button onClick={() => go("/my-quotes")}>View my quotes</Button><Button variant="secondary" onClick={() => { clearDraft() }}>Start another request</Button></>}><p className="mb-2"><Tag size="S" tone="solid">Waiting for quote</Tag></p>We sent an email to {USER.email} to say it arrived. Staff will write your quote and send you the link by email, and by WhatsApp or SMS when we can.</StateBlock></div>
      : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-border py-3">
            <Button size="M" variant="secondary" icon="file" loading={saving} onClick={save} disabled={!d.items.length}>Save and finish later</Button>
            <Button size="M" variant="secondary" icon="help" onClick={() => talk(p?.name)}>Talk to staff</Button>
            <span role="status" aria-live="polite" className="ml-auto text-[12px] text-muted-foreground">{d.savedToDrafts ? "Saved as Draft in My quotes. " : ""}{d.savedAt ? `Saved on this device at ${new Date(d.savedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : "Your answers are saved as you go."}</span>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-6">
            <aside className="lg:col-span-3" aria-label="Steps">
              {wide ? <div className="sticky top-24">{rail}</div> : (
                <div className="border border-border bg-card p-3"><button type="button" aria-expanded={railOpen} onClick={() => setRailOpen((o) => !o)} className="hit relative flex w-full items-center justify-between gap-3 text-left"><span className="text-[14px] font-semibold">Step {step} of 4: {QUOTE_STEPS[step - 1].label}</span><span className="mono">{railOpen ? "−" : "+"}</span></button>
                  <div className="mt-2 flex gap-1" aria-hidden="true">{QUOTE_STEPS.map((s) => <span key={s.id} className={cx("h-0.5 flex-1", +s.id <= step ? "bg-primary" : "bg-border")} />)}</div>
                  {railOpen && <div className="mt-4">{rail}</div>}</div>
              )}
            </aside>
            <section className="min-w-0 lg:col-span-9" aria-label={`Step ${step}`}>
              <div className="max-w-[820px]">{prods.status === "loading" ? <Skeleton layout={SKELETONS.form} label="Loading the quote form" />
                : prods.status === "error" ? <StateBlock kind="error" title="We could not load the quote form" action={<><Button variant="secondary" icon="refresh" onClick={prods.retry}>Try again</Button><Button variant="secondary" onClick={() => talk()}>Talk to staff</Button></>}>{prods.error} Your saved answers are safe.</StateBlock>
                : (prods.data ?? []).length === 0 ? <StateBlock kind="empty" title="Products are not available right now" action={<Button onClick={() => talk()}>Talk to staff</Button>}>You can still ask for a quote on WhatsApp.</StateBlock>
                : body()}</div>
            </section>
          </div>
        </>
      )}
      </div></Band>
    </main>
  )
}
