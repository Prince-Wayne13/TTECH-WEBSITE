import { useState } from "react"
import { cx, fmtDate, mwk } from "../../lib/cx"
import { Button, Skeleton, StateBlock, Tag, SectionTitle, useAsync } from "../../ui/primitives"
import { Icon } from "../../ui/icons"
import { AdminShell } from "./AdminShell"
import { SKELETONS } from "../../data/config"
import { api } from "../../data/api"
import { usePreview, useSession } from "../../app/store"
import { go } from "../../app/router"
import type { AdminData } from "../../data/contract"

const compact = (n: number) => (n >= 1_000_000 ? (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : String(n))
const pending = (d: AdminData) => ({
  req: d.requests.filter((r) => r.state !== "revive").length, rev: d.revives.filter((r) => r.state === "checking").length, msg: d.messages.filter((m) => !m.replied).length,
  pay: d.payments.filter((p) => p.state === "pending").length, art: d.artwork.filter((a) => a.state === "in review").length, prod: d.jobs.filter((j) => j.status === "In production").length,
})
const go2 = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })

export default function Dashboard() {
  const pv = usePreview(); const { staff } = useSession(); const q = useAsync(() => (staff ? api.admin() : Promise.resolve(null as AdminData | null)), [staff, pv.pageState])
  const [period, setPeriod] = useState<"day" | "week" | "month">("week")
  const d = q.data as AdminData | null | undefined; const c = d ? pending(d) : null
  return (
    <AdminShell counts={c ? { inbox: c.rev + c.msg + c.pay + c.art } : undefined}>
      <p className="eyebrow mb-2">Staff area · sample data</p>
      <h1 id="hero-title" tabIndex={-1} className="display">Dashboard</h1>
      <p className="mt-3 max-w-[620px] text-[16px] text-muted-foreground">What needs you now, what is being printed, and how the shop is doing.</p>
      {q.status === "loading" ? <div className="mt-8"><Skeleton layout={SKELETONS.order} label="Loading the dashboard" /></div>
        : q.status === "error" ? <div className="mt-8"><StateBlock kind="error" title="We could not load the dashboard" action={<Button variant="secondary" icon="refresh" onClick={q.retry}>Try again</Button>}>{q.error}</StateBlock></div>
        : !d || !c ? null : (
        <>
          <section aria-label="Needs you now" className="mt-8">
            <SectionTitle>Needs you now</SectionTitle>
            <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {([["New quote requests", c.req, "doc", () => go2("requests")], ["Revive requests", c.rev, "refresh", () => go("/admin/inbox?tab=revive")], ["Messages to answer", c.msg, "chat", () => go("/admin/inbox?tab=messages")], ["Payments to approve", c.pay, "receipt", () => go("/admin/inbox?tab=payments")], ["Artwork to review", c.art, "image", () => go("/admin/inbox?tab=artwork")], ["Jobs in production", c.prod, "box", () => go2("production")]] as const).map(([l, n, ic, fn]) => (
                <li key={l}><button type="button" onClick={fn} className="hit lift flex h-full w-full flex-col items-start gap-3 border border-border bg-card p-4 text-left hover:border-foreground/60"><Icon name={ic as any} size={20} className="text-muted-foreground" /><span className="display !text-[34px] !leading-none tabular-nums">{n}</span><span className="text-[13px] font-semibold">{l}</span></button></li>
              ))}
            </ul>
          </section>

          <section id="requests" aria-label="Quote requests" className="mt-12 min-w-0 scroll-mt-24">
            <SectionTitle>Quote requests</SectionTitle><p className="mb-3 mt-1 text-[14px] text-muted-foreground">Open one to write the quote. Oldest first, so nobody waits too long.</p>
            <div className="overflow-x-auto border border-border bg-card"><table className="w-full min-w-[700px] text-left text-[14px]">
              <thead><tr className="border-b border-border text-[12px] text-muted-foreground"><th scope="col" className="px-4 py-3 font-semibold">Request</th><th scope="col" className="px-4 py-3 font-semibold">Customer</th><th scope="col" className="px-4 py-3 font-semibold">Items</th><th scope="col" className="px-4 py-3 font-semibold">Received</th><th scope="col" className="px-4 py-3 font-semibold">State</th><th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th></tr></thead>
              <tbody>{[...d.requests].sort((a, b) => +new Date(a.receivedAt) - +new Date(b.receivedAt)).map((r, n) => (
                <tr key={r.id} className={cx(n > 0 && "border-t border-border")}>
                  <td className="px-4 py-3 font-semibold mono">{r.ref}</td><td className="px-4 py-3">{r.customer.name}{r.callMe && <Tag size="S" tone="solid" className="ml-2" icon="phone">Call me</Tag>}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.items.map((i) => `${i.name} x ${i.qty}`).join(", ")}</td><td className="px-4 py-3 text-muted-foreground">{fmtDate(r.receivedAt, true)}</td>
                  <td className="px-4 py-3"><Tag size="S" tone={r.state === "new" ? "solid" : "outline"}>{r.state === "new" ? "New" : "Waiting for quote"}</Tag></td>
                  <td className="px-4 py-3 text-right"><Button size="S" variant="secondary" iconRight="arrowRight" onClick={() => go("/admin/quote/" + r.id)}>Write quote</Button></td>
                </tr>))}</tbody>
            </table></div>
          </section>

          <section id="production" aria-label="Jobs in production" className="mt-12 min-w-0 scroll-mt-24">
            <SectionTitle>Jobs in progress</SectionTitle>
            <div className="mt-3 overflow-x-auto border border-border bg-card"><table className="w-full min-w-[700px] text-left text-[14px]">
              <thead><tr className="border-b border-border text-[12px] text-muted-foreground"><th scope="col" className="px-4 py-3 font-semibold">Order</th><th scope="col" className="px-4 py-3 font-semibold">Customer</th><th scope="col" className="px-4 py-3 font-semibold">What</th><th scope="col" className="px-4 py-3 font-semibold">Status</th><th scope="col" className="px-4 py-3 font-semibold">Payment</th><th scope="col" className="px-4 py-3 font-semibold">Finish</th></tr></thead>
              <tbody>{d.jobs.map((j, n) => (
                <tr key={j.id} className={cx(n > 0 && "border-t border-border")}>
                  <td className="px-4 py-3 font-semibold mono"><a className="underline underline-offset-4" href={"#" + j.orderPath}>{j.number}</a></td><td className="px-4 py-3">{j.customer}</td><td className="px-4 py-3 text-muted-foreground">{j.summary}</td>
                  <td className="px-4 py-3"><Tag size="S">{j.status}</Tag></td><td className="px-4 py-3"><Tag size="S" tone={j.payment === "paid" ? "solid" : "soft"}>{j.payment === "paid" ? "Paid" : "Partly paid"}</Tag>{j.status === "Ready" && j.payment !== "paid" && <span className="ml-2 text-[12px] text-destructive">Cannot collect yet</span>}</td>
                  <td className="px-4 py-3 text-muted-foreground">{fmtDate(j.estFinish)}</td>
                </tr>))}</tbody>
            </table></div>
          </section>

          <section aria-label="Reports" className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3"><SectionTitle>Reports</SectionTitle>
              <div role="group" aria-label="Sales period" className="flex gap-2">{(["day", "week", "month"] as const).map((p) => <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={cx("hit relative inline-flex h-9 items-center rounded-ctl border px-4 text-[14px] font-semibold", period === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{p === "day" ? "Daily" : p === "week" ? "Weekly" : "Monthly"}</button>)}</div></div>
            <div className="mt-4 grid gap-6 lg:grid-cols-12">
              <div className="border border-border bg-card p-5 lg:col-span-8">
                {(() => { const rows = d.sales[period]; const max = Math.max(...rows.map((r) => r.mwk), 1); const total = rows.reduce((s, r) => s + r.mwk, 0); return (<>
                  <p className="flex items-baseline justify-between"><span className="t-card">Sales totals</span><span className="text-[14px]"><span className="text-muted-foreground">Total shown: </span><strong className="tabular-nums">{mwk(total)}</strong></span></p>
                  <ul className="mt-5 flex h-[180px] items-end gap-3" aria-label="Sales bars">{rows.map((r) => <li key={r.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[11px] tabular-nums text-muted-foreground">{compact(r.mwk)}</span><span className="w-full bg-primary" style={{ height: `${Math.max(2, (r.mwk / max) * 100)}%` }} role="img" aria-label={`${r.label}: ${mwk(r.mwk)}`} /><span className="text-[12px] font-semibold">{r.label}</span></li>)}</ul></>) })()}
              </div>
              <div className="border border-border bg-card p-5 lg:col-span-4">
                <p className="t-card">Orders</p>
                <dl className="mt-4 grid grid-cols-2 gap-4">{([["Received", d.orders.received], ["Completed", d.orders.completed], ["Pending", d.orders.pending], ["Cancelled", d.orders.cancelled]] as const).map(([k, v]) => <div key={k}><dt className="text-[12px] text-muted-foreground">{k}</dt><dd className="display !text-[30px] !leading-tight tabular-nums">{v}</dd></div>)}</dl>
                <p className="mt-4 border-t border-border pt-3 text-[12px] text-muted-foreground">Sample figures. More reports come after launch.</p>
              </div>
            </div>
          </section>

          <section aria-label="Recent activity" className="mt-12">
            <SectionTitle>Recent activity</SectionTitle><p className="mb-3 mt-1 text-[14px] text-muted-foreground">Every approval and change is recorded with who did it and when.</p>
            <ul className="border-y border-border">{d.activity.map((a, n) => <li key={n} className={cx("flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 text-[14px]", n > 0 && "border-t border-border")}><span className="w-[150px] shrink-0 text-[12px] text-muted-foreground">{fmtDate(a.at, true)}</span><strong className="w-[60px] shrink-0">{a.who}</strong><span>{a.what}</span></li>)}</ul>
          </section>
        </>
      )}
    </AdminShell>
  )
}
