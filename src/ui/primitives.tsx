import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react"
import { cx } from "../lib/cx"
import { Icon, type IconName } from "./icons"
import { usePreview } from "../app/store"
import { useRoute } from "../app/router"
import type { Bone } from "../data/config"

/* ---------- Button: S 28 / M 36 / L 44, padding 12/16/20, label 12/14/14 weight 600, 2px radius ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "S" | "M" | "L"; loading?: boolean; icon?: IconName; iconRight?: IconName; full?: boolean; as?: "button" | "a"; href?: string; target?: string }
const SIZE = { S: "h-7 px-3 text-[12px] gap-2", M: "h-9 px-4 text-[14px] gap-2", L: "h-11 px-5 text-[14px] gap-2" }
const VAR = {
  primary: "bg-primary text-primary-foreground hover:bg-[#33383d] active:bg-black border border-primary",
  secondary: "bg-card text-foreground border border-foreground/60 hover:border-foreground hover:bg-muted active:bg-[#e4e4e4]",
  ghost: "bg-transparent text-foreground border border-transparent hover:bg-black/5 active:bg-black/10",
  danger: "bg-destructive text-destructive-foreground border border-destructive hover:brightness-90",
}
export const Button = forwardRef<any, BtnProps>(function Button({ variant = "primary", size = "M", loading, icon, iconRight, full, className, children, disabled, as, href, ...r }, ref) {
  const cls = cx("hit relative inline-flex select-none items-center justify-center rounded-ctl font-semibold leading-none whitespace-nowrap transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50", SIZE[size], VAR[variant], full && "w-full", className)
  const inner = (<>
    {loading ? <Spinner /> : icon ? <Icon name={icon} size={size === "L" ? 20 : 16} /> : null}
    {children}
    {!loading && iconRight ? <Icon name={iconRight} size={size === "L" ? 20 : 16} /> : null}
  </>)
  if (as === "a" || href) return <a ref={ref} href={href} className={cls} aria-disabled={disabled || undefined} {...(r as any)}>{inner}</a>
  return <button ref={ref} type="button" data-v={variant} disabled={disabled || loading} aria-busy={loading || undefined} className={cls} {...r}>{inner}</button>
})
export const Spinner = ({ className }: { className?: string }) => <span aria-hidden="true" className={cx("round inline-block size-4 animate-spin border border-current border-t-transparent", className)} />

/* ---------- Tag / pill: same S/M/L as buttons ---------- */
export function Tag({ children, size = "S", tone = "outline", icon, dot, className }: { children: ReactNode; size?: "S" | "M" | "L"; tone?: "outline" | "solid" | "soft" | "danger"; icon?: IconName; dot?: boolean; className?: string }) {
  const sz = { S: "h-7 px-3 text-[12px]", M: "h-9 px-4 text-[14px]", L: "h-11 px-5 text-[14px]" }[size]
  const tn = { outline: "border border-border bg-card text-foreground", solid: "border border-primary bg-primary text-primary-foreground", soft: "border border-transparent bg-black/[.06] text-foreground", danger: "border border-destructive text-destructive bg-card" }[tone]
  return <span className={cx("inline-flex items-center gap-2 rounded-ctl font-semibold leading-none whitespace-nowrap", sz, tn, className)}>{dot && <span className="round size-1.5 bg-current" />}{icon && <Icon name={icon} size={size === "L" ? 20 : 16} />}{children}</span>
}

/* ---------- Underline fields: radius 0, 1px bottom line ---------- */
type FieldBase = { label: string; hint?: string; error?: string; optional?: boolean; className?: string }
export const lineCls = "block w-full rounded-none border-0 border-b border-foreground/40 bg-transparent px-0 py-2 text-[14px] leading-6 text-foreground placeholder:text-muted-foreground/80 transition-colors hover:border-foreground focus:border-foreground focus:shadow-[0_1px_0_0_var(--accent)] focus-visible:outline-none disabled:opacity-50"
function FieldShell({ label, hint, error, optional, id, children, className }: FieldBase & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-0.5 flex items-baseline justify-between text-[12px] font-semibold text-muted-foreground"><span>{label}</span>{optional && <span className="font-normal">optional</span>}</label>
      {children}
      {error ? <p id={id + "-e"} role="alert" className="mt-1 flex gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5 shrink-0" />{error}</p> : hint ? <p id={id + "-h"} className="mt-1 text-[12px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
export const Input = forwardRef<HTMLInputElement, FieldBase & InputHTMLAttributes<HTMLInputElement>>(function Input({ label, hint, error, optional, className, ...r }, ref) {
  const id = useId()
  return <FieldShell {...{ label, hint, error, optional, id, className }}><input ref={ref} id={id} aria-invalid={!!error || undefined} aria-describedby={error ? id + "-e" : hint ? id + "-h" : undefined} className={cx(lineCls, error && "border-destructive")} {...r} /></FieldShell>
})
export const Textarea = forwardRef<HTMLTextAreaElement, FieldBase & TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ label, hint, error, optional, className, rows = 3, ...r }, ref) {
  const id = useId()
  return <FieldShell {...{ label, hint, error, optional, id, className }}><textarea ref={ref} id={id} rows={rows} aria-invalid={!!error || undefined} aria-describedby={error ? id + "-e" : hint ? id + "-h" : undefined} className={cx(lineCls, "resize-y", error && "border-destructive")} {...r} /></FieldShell>
})
export function Select({ label, hint, error, optional, className, children, ...r }: FieldBase & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return <FieldShell {...{ label, hint, error, optional, id, className }}><select id={id} className={cx(lineCls, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23242424%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_2px_center] bg-no-repeat pr-6")} {...r}>{children}</select></FieldShell>
}
export function Check({ checked, onChange, children, id, error }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; id?: string; error?: boolean }) {
  const gen = useId(); const i = id ?? gen
  return (
    <label htmlFor={i} className="hit relative flex cursor-pointer items-start gap-3 text-[14px]">
      <input id={i} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={cx("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-ctl border bg-card text-primary-foreground peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring", error ? "border-destructive" : "border-foreground/60")}>{checked && <Icon name="check" size={14} strokeWidth={2.4} />}</span>
      <span>{children}</span>
    </label>
  )
}
/** Radio rows with hairline dividers. Marker is a 2px-radius square. */
export function RadioRows<T extends string>({ value, onChange, options, name, legend }: { value: T | ""; onChange: (v: T) => void; options: { id: T; label: string; desc?: string; children?: ReactNode }[]; name: string; legend: string }) {
  return (
    <fieldset className="border-y border-border">
      <legend className="sr-only">{legend}</legend>
      {options.map((o, i) => (
        <div key={o.id} className={cx(i > 0 && "border-t border-border")}>
          <label className="hit relative flex cursor-pointer items-start gap-3 px-0 py-3.5">
            <input type="radio" name={name} className="peer sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
            <span className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-ctl border border-foreground/60 bg-card peer-checked:border-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">{value === o.id && <span className="size-2 rounded-[1px] bg-primary" />}</span>
            <span className="min-w-0"><span className="block text-[16px] font-semibold leading-snug">{o.label}</span>{o.desc && <span className="block text-[14px] text-muted-foreground">{o.desc}</span>}</span>
          </label>
          {value === o.id && o.children ? <div className="pb-4 pl-[30px]">{o.children}</div> : null}
        </div>
      ))}
    </fieldset>
  )
}

/* ---------- Skeletons drawn from layout config ---------- */
export function Skeleton({ layout, label = "Loading" }: { layout: Bone[]; label?: string }) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-4">
      {layout.map((b, i) => b.cols ? (
        <div key={i} className="grid gap-6" style={{ gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${Math.floor(1200 / b.cols - 24)}px),1fr))`, gap: b.gap }}>{Array.from({ length: b.cols }).map((_, k) => <div key={k} className="skel rounded-ctl" style={{ height: b.h }} />)}</div>
      ) : <div key={i} className="skel rounded-ctl" style={{ height: b.h, width: b.w ?? "100%" }} />)}
      <span className="sr-only">{label}</span>
    </div>
  )
}
export function TopProgress() {
  const { pageState } = usePreview(); const r = useRoute(); const [busy, setBusy] = useState(false)
  useEffect(() => { setBusy(true); const t = setTimeout(() => setBusy(false), 500); return () => clearTimeout(t) }, [r.path])
  return pageState === "loading" || busy ? <div className="topbar" role="progressbar" aria-label="Loading page" /> : null
}

/* ---------- Print-shop details ---------- */
export function CropFrame({ children, className, tone = "#8a8a8a", inset = 8 }: { children: ReactNode; className?: string; tone?: string; inset?: number }) {
  const m = (pos: string) => <span aria-hidden="true" className={cx("pointer-events-none absolute size-3", pos)} style={{ color: tone }} />
  return (
    <div className={cx("relative", className)} style={{ padding: inset }}>
      {m("left-0 top-0 border-l border-t")}{m("right-0 top-0 border-r border-t")}{m("bottom-0 left-0 border-b border-l")}{m("bottom-0 right-0 border-b border-r")}
      {children}
    </div>
  )
}
export function Swatch({ css, pattern, label, selected, onClick, size = 36 }: { css?: string; pattern?: string; label: string; selected?: boolean; onClick?: () => void; size?: number }) {
  const bg = pattern === "mesh" ? "repeating-radial-gradient(circle at 3px 3px, #8b8b8b 0 1px, #e8e8e8 1px 4px)" : pattern === "weave" ? "repeating-linear-gradient(45deg, #d9d9d9 0 2px, #efefef 2px 4px), repeating-linear-gradient(-45deg, #e6e6e6 0 2px, #f7f7f7 2px 4px)" : pattern === "smooth" ? "linear-gradient(135deg, #f4f4f4, #cfcfcf)" : css
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className="hit relative flex flex-col items-start gap-1.5 text-left">
      <span className={cx("block rounded-ctl border", selected ? "border-primary outline outline-2 outline-offset-2 outline-primary" : "border-foreground/30")} style={{ width: size, height: size, background: bg }} />
      <span className={cx("max-w-[110px] text-[12px] leading-tight", selected ? "font-semibold text-foreground" : "text-muted-foreground")}>{label}</span>
    </button>
  )
}
/** To-scale size shape: the shape keeps the real width:height ratio inside a fixed box. */
export function SizeShape({ wcm, hcm, label, selected, onClick, box = 64 }: { wcm?: number; hcm?: number; label: string; selected?: boolean; onClick?: () => void; box?: number }) {
  const has = wcm && hcm; const k = has ? box / Math.max(wcm!, hcm!) : 0
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={cx("hit relative flex w-[132px] flex-col items-start gap-2 rounded-ctl border bg-card p-3 text-left transition-colors", selected ? "border-primary outline outline-1 outline-primary" : "border-border hover:border-foreground/50")}>
      <span className="grid place-items-center" style={{ width: box, height: box }}>
        {has ? <span className="block border border-foreground/70 bg-muted" style={{ width: Math.max(8, wcm! * k), height: Math.max(8, hcm! * k) }} /> : <span className="t-caption text-muted-foreground">?</span>}
      </span>
      <span className={cx("text-[12px] leading-tight", selected ? "font-semibold" : "text-muted-foreground")}>{label}</span>
    </button>
  )
}
const TONES = ["#dcdcdc", "#d3d3d3", "#e2e0dc", "#d7dadd", "#dfdad3"]
export const GLYPH: Record<string, string> = {
  banner: "M40 10h40v100H40zM46 16h.01M74 16h.01M46 104h.01M74 104h.01M30 112h60",
  sticker: "M24 24h60v60H24zM84 56l-18 28M66 84l18-12",
  tshirt: "M38 18l-26 16 10 18 14-6v52h50V46l14 6 10-18-26-16c-4 8-10 12-18 12s-14-4-18-12z",
  card: "M14 32h92v58H14zM28 32v-8h14v8M24 52h26v26H24zM60 54h36M60 66h36M60 78h24",
  large: "M10 24h100v72H10zM10 34h8M10 44h8M10 54h8M110 34h-8M110 44h-8M24 106h72M24 102v8M96 102v8",
}
export function Visual({ glyph, tone = 0, className, label = "Photo placeholder", alt, src, crop = true, ratio }: { glyph: string; tone?: number; className?: string; label?: string | false; alt?: string; src?: string; crop?: boolean; ratio?: string }) {
  const [broken, setBroken] = useState(false)
  const bg = TONES[tone % TONES.length]
  return (
    <div className={cx("relative h-full w-full overflow-hidden", className)} style={{ background: bg, aspectRatio: ratio }} role={alt ? "img" : undefined} aria-label={alt}>
      {src && !broken ? <img src={src} alt={alt ?? ""} loading="lazy" onError={() => setBroken(true)} className="absolute inset-0 size-full object-cover" /> : (
        <svg aria-hidden="true" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 m-auto size-[56%] text-foreground/55" fill="none" stroke="currentColor" strokeWidth="1.2"><path d={GLYPH[glyph] ?? GLYPH.large} strokeLinecap="square" /></svg>
      )}
      {crop && (<>{["left-2 top-2 border-l border-t", "right-2 top-2 border-r border-t", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"].map((c) => <span key={c} aria-hidden="true" className={cx("absolute size-3 text-foreground/40", c)} />)}</>)}
      {label && !src && <span className="absolute bottom-2 left-6 text-[11px] uppercase tracking-wider text-foreground/55">{label}</span>}
    </div>
  )
}
export const Dot = ({ className }: { className?: string }) => <span aria-hidden="true" className={cx("round inline-block size-2 bg-current", className)} />
export const Avatar = ({ children }: { children: ReactNode }) => <span aria-hidden="true" className="round inline-grid size-8 place-items-center bg-primary text-[12px] font-semibold text-primary-foreground">{children}</span>

/* ---------- Plain state blocks: empty, error, info ---------- */
export function StateBlock({ kind, title, children, action }: { kind: "empty" | "error" | "info" | "success"; title: string; children?: ReactNode; action?: ReactNode }) {
  const icon: IconName = kind === "error" ? "warn" : kind === "success" ? "check" : kind === "empty" ? "box" : "info"
  return (
    <div role={kind === "error" ? "alert" : "status"} className={cx("border bg-card p-6 sm:p-8", kind === "error" ? "border-destructive/60" : "border-border")}>
      <div className="flex gap-4">
        <span className={cx("mt-0.5 shrink-0", kind === "error" ? "text-destructive" : "text-foreground")}><Icon name={icon} size={20} /></span>
        <div className="min-w-0"><h3 className="t-card">{title}</h3>{children && <div className="mt-1 text-[14px] text-muted-foreground">{children}</div>}{action && <div className="mt-4 flex flex-wrap gap-2">{action}</div>}</div>
      </div>
    </div>
  )
}
export const SectionTitle = ({ n, children, id }: { n?: string; children: ReactNode; id?: string }) => (
  <h2 id={id} className="t-section flex items-baseline gap-3 scroll-mt-24">{n && <span className="mono text-[12px] font-normal text-muted-foreground">{n}</span>}{children}</h2>
)
export function useMedia(q: string) {
  const [m, set] = useState(() => (typeof window === "undefined" ? false : matchMedia(q).matches))
  useEffect(() => { const mq = matchMedia(q); const f = () => set(mq.matches); f(); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f) }, [q])
  return m
}
export function useAsync<T>(fn: () => Promise<T>, deps: any[]) {
  const [s, set] = useState<{ status: "loading" | "ok" | "error"; data?: T; error?: string }>({ status: "loading" })
  const run = useRef(0); const [n, setN] = useState(0)
  useEffect(() => { const id = ++run.current; set({ status: "loading" }); fn().then((d) => id === run.current && set({ status: "ok", data: d }), (e) => id === run.current && set({ status: "error", error: e.message })); return () => { run.current++ } }, [...deps, n])
  return { ...s, retry: () => setN((x) => x + 1) }
}
