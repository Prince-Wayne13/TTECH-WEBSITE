import { useState } from "react"
import { mwk } from "../lib/cx"
import { METHODS } from "../data/config"
import { RadioRows, Button, Input, Spinner } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { api } from "../data/api"
import type { Method } from "../data/contract"

export type Paid = { method: Method; cash: boolean; reference?: string }
type Online = "airtel" | "tnm" | "card"

/** Malawi mobile numbers: Airtel starts 098 or 099, TNM starts 088 or 089. Accepts 0999..., 999... or +265 999.... */
export const normaliseMw = (v: string) => { const d = v.replace(/\D/g, ""); return d.startsWith("265") ? d.slice(3) : d.startsWith("0") ? d.slice(1) : d }
export const phoneProblem = (m: Method | "", v: string) => {
  if (m !== "airtel" && m !== "tnm") return ""
  const n = normaliseMw(v); const ok = n.length === 9 && (m === "airtel" ? /^9[89]/.test(n) : /^8[89]/.test(n))
  return ok ? "" : m === "airtel" ? "Enter your Airtel Money number, like 0999 123 456." : "Enter your TNM Mpamba number, like 0888 123 456."
}

/**
 * Pay a deposit or the other 50% through PayChangu (Airtel Money, TNM Mpamba, bank card) or in cash at the shop.
 * The server verifies every online payment, so there is no proof picture and no staff approval. Sample site: api.payOnline is a mock.
 */
export function PayNow({ amount, kind, refKey, blocked, onPaid }: { amount: number; kind: "deposit" | "balance"; refKey: string; blocked?: string; onPaid: (p: Paid) => void }) {
  const [method, setMethod] = useState<Method | "">(""); const [phone, setPhone] = useState(""); const [st, setSt] = useState<"idle" | "waiting">("idle"); const [err, setErr] = useState(""); const [tried, setTried] = useState(false)
  const m = METHODS.find((x) => x.id === method); const pErr = tried ? phoneProblem(method, phone) : ""
  const go = async () => {
    setTried(true); setErr(""); if (blocked || !method) return; if (phoneProblem(method, phone)) return
    setSt("waiting")
    try {
      if (method === "cash") { await api.payCash({ amount, kind, ref: refKey }); onPaid({ method, cash: true }) }
      else { const r = await api.payOnline({ method: method as Online, amount, phone: normaliseMw(phone), kind, ref: refKey }); onPaid({ method, cash: false, reference: r.reference }) }
    } catch (e: any) { setErr(e?.message || "The payment did not go through. You were not charged. Try again.") }
    setSt("idle")
  }
  const label = !method ? "Choose how you will pay" : method === "cash" ? `OK, I will pay ${mwk(amount)} at the shop` : method === "card" ? `Pay ${mwk(amount)} by card` : `Pay ${mwk(amount)} with ${m!.label}`
  return (
    <div>
      <RadioRows<Method> name={"pay-" + kind + refKey} legend="How will you pay?" value={method} onChange={(v) => { setMethod(v); setErr("") }} options={METHODS.map((x) => ({
        id: x.id as Method, label: x.label, desc: x.blurb,
        children: (
          <div className="space-y-3">
            <div className="border border-border bg-muted p-4 text-[14px]">
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">{x.online ? "Pay" : "How to pay"} {mwk(amount)}</p>
              <ul className="space-y-1">{x.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
            {x.phone && <div className="max-w-[320px]"><Input label={`${x.label} number`} type="tel" inputMode="tel" autoComplete="tel" placeholder={x.id === "airtel" ? "0999 123 456" : "0888 123 456"} value={phone} error={pErr} onChange={(e) => setPhone(e.target.value)} /></div>}
          </div>
        ),
      }))} />
      {st === "waiting" && <div role="status" className="mt-4 flex items-start gap-3 border border-border bg-muted p-4 text-[14px]"><Spinner /><div><p className="font-semibold">{method === "cash" ? "Saving" : method === "card" ? "Opening the secure PayChangu page" : "Check your phone"}</p>{method !== "cash" && method !== "card" && <p className="text-muted-foreground">Approve the {mwk(amount)} payment with your PIN. This takes about a minute. Do not close this page.</p>}</div></div>}
      {err && <p role="alert" className="mt-4 flex gap-2 border border-destructive/60 bg-card p-3 text-[14px] text-destructive"><Icon name="warn" size={16} className="mt-0.5 shrink-0" />{err}</p>}
      <Button className="mt-4" size="L" full loading={st === "waiting"} disabled={!method || !!blocked} onClick={go}>{label}</Button>
      <p className="mt-2 text-[12px] text-muted-foreground">{blocked || (method === "cash" ? "You pay at the shop. Staff record it, then your order is created." : kind === "deposit" ? "We confirm the payment straight away and your order is created." : "We confirm the payment straight away. Then you can collect.")}</p>
    </div>
  )
}
