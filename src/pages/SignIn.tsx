import { useState } from "react"
import { Band } from "../components/Band"
import { Logo } from "../components/Logo"
import { Button, Input, StateBlock } from "../ui/primitives"
import { cx } from "../lib/cx"
import { api } from "../data/api"
import { STAFF_LOGINS } from "../data/config"
import { USER } from "../data/stub"
import { session } from "../app/store"
import { go, useRoute } from "../app/router"

/** One sign-in page for everyone. Staff emails go to the staff area, customers go back to where they were. Sample sign-in: the real one is secure. */
export default function SignIn() {
  const r = useRoute(); const next = r.query.get("next") ?? ""
  const [tab, setTab] = useState<"signin" | "register">("signin"); const [busy, setBusy] = useState(false); const [mail, setMail] = useState(false); const [err, setErr] = useState<Record<string, string>>({})
  const [f, setF] = useState({ name: USER.name, phone: USER.phone, email: USER.email, password: "sample-password" })
  const finish = () => { const staff = STAFF_LOGINS[f.email.trim().toLowerCase()]; if (staff) { session.set({ signedIn: true, staff }); go(next.startsWith("/admin") ? next : "/admin") } else { session.set({ signedIn: true, staff: "" }); go(next.startsWith("/admin") ? "/" : next || "/") } }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {}
    if (tab === "register" && !f.name.trim()) er.name = "Enter your name."; if (tab === "register" && !f.phone.trim()) er.phone = "Enter your phone number."
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter an email like name@example.com."; if (f.password.length < 8) er.password = "Use at least 8 characters."
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); try { await api.auth(); tab === "register" ? setMail(true) : finish() } catch { setErr({ form: "We could not reach the server. Try again." }) } setBusy(false)
  }
  return (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone="sky" cover={89} side="left" className="py-10"><div className="wrap">
        <div className="mx-auto max-w-[460px]">
          <Logo className="mb-6 h-14" />
          <h1 id="hero-title" tabIndex={-1} className="display mb-2">{tab === "signin" ? "Sign in" : "Register"}</h1>
          <p className="mb-6 text-[14px] text-muted-foreground">{next.startsWith("/admin") ? "Staff area. Sign in with your T-Tech email." : "One sign-in for customers and staff. You need an account to ask for a quote and follow your jobs."}</p>
          {mail ? <StateBlock kind="success" title="Check your email" action={<Button onClick={finish}>Continue</Button>}>We sent a link to {f.email} to confirm your account.</StateBlock> : (
            <div className="border border-border bg-card p-6">
              <div role="tablist" className="mb-5 flex border-b border-border">{(["signin", "register"] as const).map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setErr({}) }} className={cx("hit relative -mb-px h-10 border-b-2 px-4 text-[14px] font-semibold", tab === t ? "border-accent text-foreground" : "border-transparent text-muted-foreground")}>{t === "signin" ? "Sign in" : "Register"}</button>)}</div>
              <form onSubmit={submit} className="space-y-4" noValidate>
                {tab === "register" && <><Input label="Full name" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /><Input label="Phone number" type="tel" value={f.phone} error={err.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></>}
                <Input label="Email" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
                <Input label="Password" type="password" value={f.password} error={err.password} hint={tab === "register" ? "At least 8 characters." : undefined} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={tab === "register" ? "new-password" : "current-password"} />
                {err.form && <p role="alert" className="text-[12px] text-destructive">{err.form}</p>}
                <Button type="submit" full size="L" loading={busy} iconRight="arrowRight">{tab === "signin" ? "Sign in" : "Register"}</Button>
              </form>
            </div>)}
          <p className="mt-5 border border-dashed border-border p-3 text-[12px] text-muted-foreground"><strong className="text-foreground">Design review only.</strong> Any password works. Staff: use prince@ttech.example or galf@ttech.example. Anything else signs in as a customer. The real site uses a secure sign-in.</p>
        </div>
      </div></Band>
    </main>
  )
}
