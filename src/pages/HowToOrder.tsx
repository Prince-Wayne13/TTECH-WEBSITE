import { useState } from "react"
import { Band } from "../components/Band"
import { cx } from "../lib/cx"
import { Button, Tag, SectionTitle } from "../ui/primitives"
import { Icon } from "../ui/icons"
import { STAGES, TAG_HELP } from "../data/journey"
import { FILE_RULES, SHOP, waLink } from "../data/config"
import { openModal, session } from "../app/store"
import { go } from "../app/router"

const startQuote = () => { if (session.get().signedIn) go("/get-a-quote"); else openModal("auth", { returnTo: "/get-a-quote" }) }

export default function HowToOrder() {
  const [i, setI] = useState(0); const s = STAGES[i]
  const pick = (n: number) => setI(Math.max(0, Math.min(STAGES.length - 1, n)))
  return (
    <main id="main" className="pb-10 pt-6">
      <Band kind="grid" tone="sky" cover={92} side="left" className="py-10 md:py-14"><div className="wrap">
        <p className="eyebrow mb-3">How to order</p>
        <h1 id="hero-title" tabIndex={-1} className="display text-balance">From first idea to a finished job, in {STAGES.length} steps.</h1>
        <p className="mt-5 max-w-[580px] text-[16px] leading-relaxed text-muted-foreground text-pretty">There is no cart and no price on this site. You ask, we quote, you pay half, we print, you pay the rest and collect. Press a step to see what you do and what we do.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button size="L" iconRight="arrowRight" onClick={startQuote}>Get a quote</Button><Button size="L" variant="secondary" as="a" href={waLink("Hello T-Tech, I have a question about how to order.")} target="_blank" rel="noreferrer">Ask on WhatsApp</Button></div>
      </div></Band>

      <Band kind="grid" tone="stone" cover={86} side="right" className="mt-10 py-10"><div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <nav aria-label="Steps" className="lg:col-span-5">
            <ol className="border-y border-border">
              {STAGES.map((st, n) => (
                <li key={st.id} className={cx(n > 0 && "border-t border-border")}>
                  <button type="button" aria-current={n === i ? "step" : undefined} onClick={() => pick(n)} className={cx("hit relative flex w-full items-center gap-4 px-3 py-4 text-left transition-colors", n === i ? "bg-card" : "hover:bg-black/[.03]")}>
                    <span aria-hidden="true" className={cx("grid size-8 shrink-0 place-items-center rounded-ctl border text-[13px] font-semibold", n < i ? "border-primary bg-primary text-primary-foreground" : n === i ? "border-accent outline outline-2 outline-accent bg-card" : "border-border bg-card text-muted-foreground")}>{n < i ? <Icon name="check" size={14} strokeWidth={2.5} /> : n + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{st.title}</span><span className="block text-[12px] text-muted-foreground">{st.who === "You" ? "Your turn" : "We do this"} · Tag: {st.tag}</span></span>
                    <Icon name="chevRight" size={16} className="shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <section aria-live="polite" aria-label={s.title} className="lg:col-span-7">
            <div className="border border-border bg-card p-6 sm:p-8 lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center gap-3"><span className="eyebrow mono">Step {i + 1} of {STAGES.length}</span><Tag size="S" tone={s.who === "You" ? "solid" : "soft"}>{s.who === "You" ? "Your turn" : "T-Tech does this"}</Tag><Tag size="S" tone="outline">You will see: {s.tag}</Tag></div>
              <h2 className="t-page mt-3">{s.title}</h2>
              <p className="mt-3 text-[16px] text-muted-foreground text-pretty">{s.summary}</p>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div><h3 className="t-card flex items-center gap-2"><Icon name="user" size={16} />What you do</h3><ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px]">{s.you.map((t) => <li key={t}>{t}</li>)}</ul></div>
                <div><h3 className="t-card flex items-center gap-2"><Icon name="box" size={16} />What we do</h3><ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px]">{s.we.map((t) => <li key={t}>{t}</li>)}</ul></div>
              </div>
              <p className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-[14px]"><Icon name="clock" size={16} /><span className="text-muted-foreground">How long:</span><strong>{s.time}</strong></p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button variant="secondary" icon="arrowLeft" disabled={i === 0} onClick={() => pick(i - 1)}>Back</Button>
                <Button iconRight="arrowRight" disabled={i === STAGES.length - 1} onClick={() => pick(i + 1)}>Next step</Button>
                {s.cta && <Button variant="ghost" as="a" href={s.cta.href} iconRight="arrowUpRight">{s.cta.label}</Button>}
              </div>
            </div>
          </section>
        </div>
      </div></Band>

      <section className="wrap mt-12 md:mt-16" aria-label="Things to know">
        <SectionTitle>Three things to know</SectionTitle>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <div className="border border-border bg-card p-5"><h3 className="t-card flex items-center gap-2"><Icon name="receipt" size={18} />Money</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px]"><li>Prices are in Malawi Kwacha. Every job is quoted by our staff.</li><li>You pay 50% to start. Work starts after we approve it.</li><li>You pay the other 50% at any time. You can only collect when the order is paid in full.</li><li>Cash: pay at the shop, no picture needed. Bank and mobile money: upload a picture of your proof.</li></ul></div>
          <div className="border border-border bg-card p-5"><h3 className="t-card flex items-center gap-2"><Icon name="file" size={18} />Your files</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px]"><li>We accept {FILE_RULES.types.join(", ")} files.</li><li>The largest file is {FILE_RULES.maxMB} MB.</li><li>If a file will not print well, we call you and ask for a better one. There is no charge for asking.</li><li>No design? Describe it or record a voice note, and our designer helps.</li></ul></div>
          <div className="border border-border bg-card p-5"><h3 className="t-card flex items-center gap-2"><Icon name="chat" size={18} />If something is wrong</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px]"><li>On any quote or order, press Something is wrong or needs changing.</li><li>Pick a card, write or record your message, add a picture if you like.</li><li>We reply by email and WhatsApp, and the reply shows under your quote or order.</li><li>A change to the price means a new quote.</li></ul></div>
        </div>
      </section>

      <Band kind="grid" tone="sage" cover={84} side="left" className="mt-12 py-10 md:mt-16"><div className="wrap">
        <SectionTitle>What the tags mean</SectionTitle>
        <p className="mb-5 mt-1 text-[14px] text-muted-foreground">Every quote and order wears one tag. Find yours to see what it means and what to do.</p>
        <div className="overflow-x-auto border border-border bg-card"><table className="w-full min-w-[640px] text-left text-[14px]">
          <thead><tr className="border-b border-border text-[12px] text-muted-foreground"><th scope="col" className="px-4 py-3 font-semibold">Tag</th><th scope="col" className="px-4 py-3 font-semibold">On a</th><th scope="col" className="px-4 py-3 font-semibold">What it means</th><th scope="col" className="px-4 py-3 font-semibold">What to do</th></tr></thead>
          <tbody>{TAG_HELP.map((t, n) => <tr key={t.tag} className={cx(n > 0 && "border-t border-border")}><td className="px-4 py-3"><Tag size="S" tone={t.mine ? "solid" : "outline"}>{t.tag}</Tag></td><td className="px-4 py-3 text-muted-foreground">{t.kind}</td><td className="px-4 py-3">{t.meaning}</td><td className="px-4 py-3 font-semibold">{t.next}</td></tr>)}</tbody>
        </table></div>
        <p className="mt-3 text-[12px] text-muted-foreground">A solid tag means it is usually your turn. Opening hours: {SHOP.hours[0].days}, {SHOP.hours[0].time}.</p>
      </div></Band>

      <section className="wrap mt-12 md:mt-16"><div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-6"><div><h2 className="t-section">Ready when you are</h2><p className="mt-1 text-[14px] text-muted-foreground">Asking for a quote is free and takes about 5 minutes.</p></div><Button size="L" iconRight="arrowRight" onClick={startQuote}>Get a quote</Button></div></section>
    </main>
  )
}
