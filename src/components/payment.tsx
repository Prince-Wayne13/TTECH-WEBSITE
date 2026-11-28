import { useEffect, useRef, useState } from "react"
import { cx, fmtBytes, mwk } from "../lib/cx"
import { METHODS, FILE_RULES } from "../data/config"
import { RadioRows, Button, Tag } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { idbDel, idbGet, idbPut } from "../lib/idb"
import { openModal, swapModal, modal } from "../app/store"
import type { Method } from "../data/contract"

export type Proof = { name: string; size: number }
/** A proof picture survives refresh and closed pop-ups: metadata in localStorage, the picture in IndexedDB. */
export function useProof(key: string) {
  const [proof, setProof] = useState<Proof | null>(() => { try { return JSON.parse(localStorage.getItem("ttech.proof." + key) || "null") } catch { return null } })
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => { let u: string | null = null; if (proof) idbGet("proof:" + key).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } else { setProof(null) } }); return () => { if (u) URL.revokeObjectURL(u) } }, [proof?.name, proof?.size])
  const [error, setError] = useState("")
  const set = async (f?: File) => {
    if (!f) return; setError("")
    if (!/^image\//.test(f.type)) return setError(`“${f.name}” is not a picture. Take a photo or a screenshot of your payment message and upload it as a JPG or PNG.`)
    if (f.size > FILE_RULES.maxMB * 1024 * 1024) return setError(`“${f.name}” is ${fmtBytes(f.size)}. The limit is ${FILE_RULES.maxMB} MB. Choose a smaller picture.`)
    await idbPut("proof:" + key, f); const p = { name: f.name, size: f.size }; localStorage.setItem("ttech.proof." + key, JSON.stringify(p)); setProof(p)
  }
  const clear = async () => { await idbDel("proof:" + key); localStorage.removeItem("ttech.proof." + key); setProof(null); setUrl(null) }
  return { proof, url, error, set, clear }
}

export function ProofUpload({ p, error, onView }: { p: ReturnType<typeof useProof>; error?: string; onView: () => void }) {
  const input = useRef<HTMLInputElement>(null); const err = error || p.error
  return (
    <div className="mt-3">
      <p className="mb-1 text-[12px] font-semibold text-muted-foreground">Picture of your proof of payment</p>
      {p.proof ? (
        <div className="flex items-center gap-3 border border-border bg-muted p-2.5">
          <button type="button" onClick={onView} aria-label="View proof picture" className="hit relative size-14 shrink-0 overflow-hidden border border-border bg-card">{p.url ? <img src={p.url} alt="Your proof of payment" className="size-full object-cover" /> : <Icon name="image" className="m-auto" />}</button>
          <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{p.proof.name}</p><p className="text-[12px] text-muted-foreground">{fmtBytes(p.proof.size)} · Ready to send</p></div>
          <Button size="S" variant="ghost" onClick={() => input.current?.click()}>Replace</Button><Button size="S" variant="ghost" icon="x" aria-label="Remove proof picture" onClick={p.clear} />
        </div>
      ) : (
        <Button variant="secondary" icon="upload" onClick={() => input.current?.click()}>Choose a picture</Button>
      )}
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { p.set(e.target.files?.[0]); e.target.value = "" }} />
      {err && <p role="alert" className="mt-2 flex gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5 shrink-0" />{err}</p>}
    </div>
  )
}

/** Cash, bank transfer, mobile money as radio rows with hairline dividers. Bank and mobile money need a proof picture; cash does not. */
export function PaymentPicker({ method, onMethod, amount, proof, proofError, name, viewProof }: { method: Method | ""; onMethod: (m: Method) => void; amount: number; proof: ReturnType<typeof useProof>; proofError?: string; name: string; viewProof: () => void }) {
  return (
    <RadioRows<Method> name={name} legend="How will you pay?" value={method} onChange={onMethod} options={METHODS.map((m) => ({
      id: m.id as Method, label: m.label, desc: m.blurb,
      children: (
        <div className="space-y-3">
          <div className="border border-border bg-muted p-4 text-[14px]">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">How to pay {mwk(amount)}</p>
            <ul className="space-y-1">{m.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          {m.proof ? <ProofUpload p={proof} error={proofError} onView={viewProof} /> : <p className="flex items-start gap-2 text-[14px]"><Icon name="info" size={16} className="mt-0.5 shrink-0" />No picture needed. Pay at the shop and staff approve your payment.</p>}
        </div>
      ),
    }))} />
  )
}
export const payLabel = (m: Method | "", amount: number) => m === "cash" ? `OK, I will pay ${mwk(amount)} at the shop` : m ? "OK, I agree and my proof is attached" : "OK"
export const payNext = (m: Method | "") => m === "cash" ? "You pay the deposit at the shop. Staff approve it, then your order is created." : m ? "Staff check your picture. When they approve, your order is created and you get an email." : "Choose how you will pay."
