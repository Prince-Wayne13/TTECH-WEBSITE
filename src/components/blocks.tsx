import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { cx, fmtDate } from "../lib/cx"
import { Button, Tag, Visual, Input, Select, Skeleton, StateBlock, CropFrame } from "../ui/primitives"
import { Icon, WhatsAppIcon, type IconName } from "../ui/icons"
import { SHOP, SKELETONS, waLink } from "../data/config"
import { PRODUCTS } from "../data/products"
import type { PortfolioItem, Product } from "../data/contract"

/* ---------------- Cutout card (restyled flat: square notch, 2px radius, border not shadow) ---------------- */
export function CutoutCard({ glyph = "large", tone = 0, src, imageAlt, mediaClass = "h-40", label, pin, title, description, meta, aside, action, href, onClick, className, selected }: { glyph?: string; tone?: number; src?: string; imageAlt?: string; mediaClass?: string; label?: ReactNode; pin?: ReactNode; title: ReactNode; description?: ReactNode; meta?: ReactNode; aside?: ReactNode; action?: ReactNode; href?: string; onClick?: () => void; className?: string; selected?: boolean }) {
  const Wrap: any = href ? "a" : onClick ? "button" : "div"
  return (
    <Wrap href={href} onClick={onClick} type={onClick ? "button" : undefined} className={cx("group relative flex w-full flex-col overflow-hidden rounded-ctl border bg-card text-left text-card-foreground transition-colors duration-150", selected ? "border-primary outline outline-2 outline-primary" : "border-border hover:border-foreground/60", className)}>
      <div className={cx("relative w-full shrink-0 overflow-hidden", mediaClass)}>
        <Visual glyph={glyph} tone={tone} src={src} alt={imageAlt} label={false} />
        {label && <span className="absolute bottom-0 left-0 z-10 bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>}
        {pin && <span className="absolute right-0 top-0 z-10 bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground">{pin}</span>}
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="t-section !text-[18px] text-balance">{title}</h3>
        {description && <p className="mt-1.5 text-[14px] text-muted-foreground text-pretty">{description}</p>}
        {(meta || aside) && <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-[12px]"><div className="min-w-0 font-semibold">{meta}</div><div className="shrink-0 text-muted-foreground">{aside}</div></div>}
        {action && <div className={cx((meta || aside) ? "mt-3" : "mt-auto pt-4")}>{action}</div>}
      </div>
    </Wrap>
  )
}

/* ---------------- Hero + three cards (24px overlap) ---------------- */
function ProofStack() {
  const lab = "absolute -bottom-6 left-0 whitespace-nowrap text-[11px] text-muted-foreground"
  return (
    <div aria-hidden="true" className="relative mx-auto hidden h-[340px] w-[400px] lg:block">
      <CropFrame className="absolute inset-0" inset={0}><span /></CropFrame>
      <div className="absolute left-8 top-6 h-[224px] w-[112px] border border-foreground/70 bg-card">
        {[8, 100].map((t) => <span key={t} className="absolute left-1.5 size-1.5 border border-foreground/60" style={{ top: t === 8 ? 8 : undefined, bottom: t === 8 ? undefined : 8 }} />)}
        {[8, 100].map((t) => <span key={"r" + t} className="absolute right-1.5 size-1.5 border border-foreground/60" style={{ top: t === 8 ? 8 : undefined, bottom: t === 8 ? undefined : 8 }} />)}
        <span className="absolute inset-x-4 top-1/3 h-px bg-foreground/30" /><span className="absolute inset-x-4 top-[calc(33%+10px)] h-px bg-foreground/30" /><span className={lab}>Banner 100 × 200 cm</span>
      </div>
      <div className="absolute right-8 top-6 grid h-[132px] w-[170px] grid-cols-3 gap-1.5 border border-foreground/70 bg-muted p-2">
        {Array.from({ length: 9 }).map((_, i) => <span key={i} className="border border-foreground/50 bg-card" />)}<span className={cx(lab, "left-0")}>Sticker sheet A5</span>
      </div>
      <div className="absolute bottom-10 right-12 h-[108px] w-[170px] border border-foreground/70 bg-card">
        <span className="absolute left-3 top-3 h-8 w-8 border border-foreground/50 bg-muted" /><span className="absolute right-3 top-4 h-px w-16 bg-foreground/40" /><span className="absolute right-3 top-7 h-px w-12 bg-foreground/40" /><span className="absolute inset-x-3 bottom-3 h-px bg-foreground/30" /><span className={cx(lab, "left-0")}>PVC ID card 8.6 × 5.4 cm</span>
      </div>
    </div>
  )
}
export function HeroBanner({ eyebrow, title, text, primary, secondary, cards }: { eyebrow: string; title: ReactNode; text: string; primary: { label: string; onClick: () => void }; secondary: { label: string; href: string }; cards: { title: string; description: string; label: string; pin?: string; glyph: string; tone?: number; href?: string; onClick?: () => void; cta: string }[] }) {
  return (
    <section aria-labelledby="hero-title">
      <div className="relative overflow-hidden border border-border bg-muted px-5 pb-16 pt-10 sm:px-10 sm:pb-20 sm:pt-14">
        {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map((c) => <span key={c} aria-hidden="true" className={cx("absolute size-4 text-foreground/40", c)} />)}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h1 id="hero-title" tabIndex={-1} className="display text-balance">{title}</h1>
            <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-muted-foreground text-pretty">{text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="L" iconRight="arrowRight" onClick={primary.onClick}>{primary.label}</Button>
              <Button as="a" size="L" variant="secondary" href={secondary.href} target="_blank" rel="noreferrer"><WhatsAppIcon size={20} />{secondary.label}</Button>
            </div>
          </div>
          <div className="lg:col-span-5"><ProofStack /></div>
        </div>
      </div>
      <ul className="relative z-10 -mt-6 mx-4 grid gap-6 sm:mx-6 md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.title} className="flex"><CutoutCard {...c} mediaClass="h-28" action={<span className="inline-flex items-center gap-2 text-[14px] font-semibold">{c.cta}<Icon name="arrowRight" /></span>} /></li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- Action card (invite-card pattern): next step on a quote or order ---------------- */
export function ActionCard({ icon, title, description, meta, primary, secondary, status, tone = "default" }: { icon: IconName; title: string; description?: ReactNode; meta?: { icon: IconName; text: ReactNode }[]; primary?: { label: string; onClick?: () => void; href?: string; loading?: boolean; disabled?: boolean; icon?: IconName }; secondary?: { label: string; onClick?: () => void; href?: string }; status?: ReactNode; tone?: "default" | "alert" }) {
  return (
    <section aria-live="polite" className={cx("flex flex-col gap-4 rounded-ctl border bg-card p-5 sm:flex-row sm:items-start", tone === "alert" ? "border-destructive/60" : "border-border")}>
      <span className={cx("grid size-10 shrink-0 place-items-center rounded-ctl border", tone === "alert" ? "border-destructive/60 text-destructive" : "border-foreground/50")}><Icon name={icon} size={20} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><h2 className="t-card">{title}</h2>{status}</div>
        {description && <p className="mt-1 text-[14px] text-muted-foreground">{description}</p>}
        {meta && <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted-foreground">{meta.map((m, i) => <li key={i} className="flex items-center gap-1.5"><Icon name={m.icon} size={14} />{m.text}</li>)}</ul>}
        {(primary || secondary) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {primary && <Button size="M" icon={primary.icon} loading={primary.loading} disabled={primary.disabled} onClick={primary.onClick} href={primary.href}>{primary.label}</Button>}
            {secondary && <Button size="M" variant="secondary" onClick={secondary.onClick} href={secondary.href}>{secondary.label}</Button>}
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------- Carousel of the five launch products ---------------- */
export function ProductCarousel({ products, loading, error, onRetry, onRequest }: { products: Product[]; loading?: boolean; error?: string; onRetry?: () => void; onRequest: (p: Product) => void }) {
  const track = useRef<HTMLDivElement>(null); const hi = useRef<HTMLDivElement>(null); const box = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0); const [edge, setEdge] = useState({ start: true, end: false })
  const step = () => { const c = track.current?.children[0] as HTMLElement | undefined; return c ? c.offsetWidth + 24 : 300 }
  const onScroll = () => { const t = track.current; if (!t) return; setIdx(Math.min(products.length - 1, Math.round(t.scrollLeft / step()))); setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 }) }
  useEffect(onScroll, [products.length, loading])
  const go = (d: number) => track.current?.scrollBy({ left: d * step(), behavior: "smooth" })
  const to = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: "smooth" })
  // soft grid highlight follows the pointer (mouse only, not on touch or reduced motion)
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const el = box.current, h = hi.current; if (!el || !h) return
    let tx = -999, ty = -999, x = -999, y = -999, raf = 0
    const tick = () => { x += (tx - x) * 0.14; y += (ty - y) * 0.14; h.style.setProperty("--mx", x + "px"); h.style.setProperty("--my", y + "px"); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0 }
    const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (x === -999) { x = tx; y = ty } if (!raf) raf = requestAnimationFrame(tick) }
    el.addEventListener("pointermove", mv); return () => { el.removeEventListener("pointermove", mv); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div>
      <div className="wrap mb-6 flex items-end justify-between gap-4">
        <div><p className="eyebrow mb-2">Launch products</p><h2 className="t-page">What we print</h2></div>
        <div className="flex gap-2"><Button variant="secondary" size="M" icon="arrowLeft" aria-label="Previous products" disabled={edge.start || loading} onClick={() => go(-1)} className="!px-3" /><Button variant="secondary" size="M" icon="arrowRight" aria-label="Next products" disabled={edge.end || loading} onClick={() => go(1)} className="!px-3" /></div>
      </div>
      <div ref={box} className="car relative isolate py-8">
        <div aria-hidden="true" className="car-grid" /><div ref={hi} aria-hidden="true" className="car-grid-hi" />
        {error ? <div className="wrap relative"><StateBlock kind="error" title="We could not load the products" action={<Button variant="secondary" size="M" icon="refresh" onClick={onRetry}>Try again</Button>}>{error}</StateBlock></div>
          : loading ? <div className="car-track">{[0, 1, 2, 3].map((i) => <div key={i} className="car-card skel rounded-ctl" />)}</div>
          : products.length === 0 ? <div className="wrap relative"><StateBlock kind="empty" title="No products to show yet">Products appear here once they are added. You can still ask for a quote on WhatsApp.</StateBlock></div>
          : (
            <div ref={track} onScroll={onScroll} className="car-track" tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Launch products">
              {products.map((p, i) => (
                <article key={p.id} className="car-card" aria-label={`${i + 1} of ${products.length}: ${p.name}`}>
                  <CutoutCard className="h-full" mediaClass="flex-1 min-h-0" glyph={p.glyph} tone={i} label={`0${i + 1}`} pin="Request a quote" title={p.name} description={<span className="line-clamp-2">{p.blurb}</span>} meta={<span className="font-normal text-muted-foreground">Turnaround: {p.turnaround}</span>} action={<Button size="M" full iconRight="arrowRight" onClick={() => onRequest(p)}>Request a Quote</Button>} />
                </article>
              ))}
              <div aria-hidden="true" className="w-px shrink-0" />
            </div>
          )}
      </div>
      {!loading && !error && products.length > 0 && <div className="wrap mt-2"><div className="flex gap-2" role="group" aria-label="Choose product card">{products.map((p, i) => <button key={p.id} type="button" onClick={() => to(i)} aria-label={`Show ${p.name}`} aria-current={i === idx} className="hit relative h-1 w-8 bg-border aria-[current=true]:bg-primary"><span className="absolute -inset-y-3 inset-x-0" /></button>)}</div></div>}
    </div>
  )
}

/* ---------------- Project grid: filter, sort, search ---------------- */
export function ProjectGrid({ items, loading, error, onRetry, onOpen, selectedId }: { items: PortfolioItem[]; loading?: boolean; error?: string; onRetry?: () => void; onOpen: (i: PortfolioItem, list: PortfolioItem[]) => void; selectedId?: string }) {
  const [type, setType] = useState("all"); const [sort, setSort] = useState("new"); const [q, setQ] = useState("")
  const shown = useMemo(() => {
    let l = items.filter((i) => (type === "all" || i.product === type) && i.title.toLowerCase().includes(q.trim().toLowerCase()))
    l = [...l].sort((a, b) => sort === "az" ? a.title.localeCompare(b.title) : sort === "old" ? +new Date(a.date) - +new Date(b.date) : +new Date(b.date) - +new Date(a.date)); return l
  }, [items, type, sort, q])
  const clear = () => { setType("all"); setQ("") }
  return (
    <div>
      <div className="mb-8 grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6"><p className="eyebrow mb-2">Portfolio</p><h2 className="t-page">Finished work</h2></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
          <Input label="Search" type="search" placeholder="Try “banner” or “shirts”" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">Name, A to Z</option></Select>
        </div>
      </div>
      <div role="group" aria-label="Filter by product type" className="mb-6 flex flex-wrap gap-2">
        {[{ id: "all", short: "All work" }, ...PRODUCTS].map((p) => <button key={p.id} type="button" aria-pressed={type === p.id} onClick={() => setType(p.id)} className={cx("hit relative inline-flex h-9 items-center rounded-ctl border px-4 text-[14px] font-semibold transition-colors", type === p.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/60")}>{(p as any).short}</button>)}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{loading ? "Loading projects" : `${shown.length} projects shown`}</p>
      {error ? <StateBlock kind="error" title="We could not load the portfolio" action={<Button variant="secondary" size="M" icon="refresh" onClick={onRetry}>Try again</Button>}>{error}</StateBlock>
        : loading ? <Skeleton layout={SKELETONS.grid.slice(1)} label="Loading projects" />
        : items.length === 0 ? <StateBlock kind="empty" title="No finished work to show yet">Photos of past jobs will appear here soon. Ask us on WhatsApp if you would like to see examples now.</StateBlock>
        : shown.length === 0 ? <StateBlock kind="empty" title="Nothing matches that" action={<Button variant="secondary" size="M" onClick={clear}>Clear filters</Button>}>Try another word, or choose All work.</StateBlock>
        : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((p) => (
              <li key={p.id} className="flex"><CutoutCard glyph={PRODUCTS.find((x) => x.id === p.product)!.glyph} tone={p.tone} src={p.imageUrl} imageAlt={p.imageAlt} mediaClass="aspect-[4/3]" selected={selectedId === p.id} title={p.title} meta={<Tag size="S" tone="soft">{PRODUCTS.find((x) => x.id === p.product)!.short}</Tag>} aside={fmtDate(p.date)} onClick={() => onOpen(p, shown)} /></li>
            ))}
          </ul>
        )}
    </div>
  )
}

/* ---------------- Slide viewer (past-work slideshow and viewer) ---------------- */
export function SlideViewer({ items, index, setIndex, liked, onLike }: { items: PortfolioItem[]; index: number; setIndex: (i: number) => void; liked?: string[]; onLike?: (id: string) => void }) {
  const it = items[index]; const n = items.length
  if (!it) return <StateBlock kind="empty" title="No past work for this product yet">Photos are on their way. You can skip this step, or ask staff to show you examples on WhatsApp.</StateBlock>
  const p = PRODUCTS.find((x) => x.id === it.product)!; const on = liked?.includes(it.id)
  return (
    <div onKeyDown={(e) => { if (e.key === "ArrowRight") setIndex((index + 1) % n); if (e.key === "ArrowLeft") setIndex((index - 1 + n) % n) }}>
      <CropFrame inset={10}>
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/9]"><Visual glyph={p.glyph} tone={it.tone} src={it.imageUrl} alt={it.imageAlt ?? `${it.title}: photo placeholder`} crop={false} />
          <div className="absolute inset-y-0 left-0 flex items-center"><Button variant="secondary" size="M" icon="arrowLeft" aria-label="Previous design" onClick={() => setIndex((index - 1 + n) % n)} className="!px-3" /></div>
          <div className="absolute inset-y-0 right-0 flex items-center"><Button variant="secondary" size="M" icon="arrowRight" aria-label="Next design" onClick={() => setIndex((index + 1) % n)} className="!px-3" /></div>
        </div>
      </CropFrame>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div><p className="t-card">{it.title}</p><p className="text-[12px] text-muted-foreground">{p.short} · {fmtDate(it.date)} · Private names and logos are hidden.</p></div>
        {onLike && <Button variant={on ? "primary" : "secondary"} size="M" icon={on ? "check" : "plus"} aria-pressed={!!on} onClick={() => onLike(it.id)}>{on ? "You like this" : "I like this one"}</Button>}
      </div>
      <div className="mt-4 flex items-center gap-3"><span className="mono text-[12px] text-muted-foreground">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span><div className="flex flex-1 gap-1" role="group" aria-label="Choose design">{items.map((x, i) => <button key={x.id} type="button" aria-label={`Design ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)} className="hit relative h-1 flex-1 bg-border aria-[current=true]:bg-primary" />)}</div></div>
    </div>
  )
}

/* ---------------- Contact shortcuts ---------------- */
export function ContactShortcuts() {
  const cell = "flex min-h-[112px] flex-col gap-2 bg-card p-5 transition-colors hover:bg-muted"
  const items: { icon: ReactNode; label: string; value: string; href?: string; ext?: boolean }[] = [
    { icon: <Icon name="phone" size={20} />, label: "Call us", value: SHOP.phone, href: `tel:${SHOP.phoneTel}` },
    { icon: <WhatsAppIcon size={20} />, label: "WhatsApp", value: SHOP.whatsappShow, href: waLink("Hello T-Tech, I need help."), ext: true },
    { icon: <Icon name="mail" size={20} />, label: "Email", value: SHOP.email, href: "#/contact" },
    { icon: <Icon name="map" size={20} />, label: "Find the shop", value: SHOP.address, href: SHOP.mapUrl, ext: true },
  ]
  return (
    <div>
      <div className="mb-8"><p className="eyebrow mb-2">Contact</p><h2 className="t-page">Talk to us</h2></div>
      <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
        {items.map((i) => <li key={i.label} className="flex"><a href={i.href} {...(i.ext ? { target: "_blank", rel: "noreferrer" } : {})} className={cx(cell, "w-full")}>{i.icon}<span className="t-card">{i.label}</span><span className="break-words text-[12px] text-muted-foreground">{i.value}</span></a></li>)}
        <li className="flex sm:col-span-2 lg:col-span-1"><div className={cx(cell, "w-full hover:bg-card")}><Icon name="clock" size={20} /><span className="t-card">Opening hours</span><ul className="space-y-0.5 text-[12px] text-muted-foreground">{SHOP.hours.map((h) => <li key={h.days}>{h.days}: {h.time}</li>)}</ul></div></li>
      </ul>
    </div>
  )
}
