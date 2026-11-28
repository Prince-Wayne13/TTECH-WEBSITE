import { useEffect, useRef, useState } from "react"
import { cx } from "../lib/cx"
import { PAIRINGS, loadPairing, readPairing, setPairing } from "../lib/fonts"
import { Icon } from "../ui/icons"

/** Medium 2px control. "Aa + headline" previews, 2px active tick, arrow keys. No font names here: previews remap through data-font-pairing. */
export function FontSwitcher({ tone = "light", inline = false, up = false }: { tone?: "light" | "dark"; inline?: boolean; up?: boolean }) {
  const [active, setActive] = useState(readPairing)
  const [open, setOpen] = useState(inline)
  const list = useRef<HTMLUListElement>(null); const btn = useRef<HTMLButtonElement>(null)
  const dark = tone === "dark"
  useEffect(() => { const f = (e: any) => setActive(e.detail); window.addEventListener("ttech:font", f); return () => window.removeEventListener("ttech:font", f) }, [])
  useEffect(() => { if (open) PAIRINGS.filter((p) => p.status === "ok").forEach((p) => loadPairing(p.id)) }, [open]) // lazy: only when someone looks
  const pick = (id: string) => { setPairing(id); if (!inline) { setOpen(false); btn.current?.focus() } }
  const key = (e: React.KeyboardEvent) => {
    const els = Array.from(list.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? []); const i = els.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown") { e.preventDefault(); els[Math.min(els.length - 1, i + 1)]?.focus() }
    if (e.key === "ArrowUp") { e.preventDefault(); els[Math.max(0, i - 1)]?.focus() }
    if (e.key === "Escape" && !inline) { setOpen(false); btn.current?.focus() }
  }
  const cur = PAIRINGS.find((p) => p.id === active)
  const panel = (
    <ul ref={list} role="listbox" aria-label="Font pairing" onKeyDown={key} className={cx("max-h-[60vh] overflow-y-auto border", dark ? "border-footer-line bg-[#111] text-white" : "border-border bg-card text-foreground", !inline && "absolute z-50 w-[300px]", !inline && (up ? "bottom-full mb-2" : "top-full mt-2"))}>
      {PAIRINGS.map((p) => {
        const sel = p.id === active; const blocked = p.status !== "ok"
        return (
          <li key={p.id} role="option" aria-selected={sel} className={cx("border-b last:border-0", dark ? "border-footer-line" : "border-border")}>
            <button type="button" disabled={blocked} title={blocked ? p.licence : undefined} onClick={() => pick(p.id)} data-autofocus={sel || undefined} className={cx("flex w-full items-center gap-3 border-l-2 px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:opacity-45", sel ? (dark ? "border-white" : "border-primary") : "border-transparent", !blocked && (dark ? "hover:bg-white/5" : "hover:bg-black/[.04]"))}>
              <span data-font-pairing={p.id} className="flex w-[84px] shrink-0 items-baseline gap-1.5" aria-hidden="true">
                <span style={{ fontFamily: "var(--font-display)", fontWeight: "var(--display-weight)" as any }} className="text-[22px] leading-none">Aa</span>
                <span style={{ fontFamily: "var(--font-body)" }} className="text-[13px] leading-none">Aa</span>
              </span>
              <span className="min-w-0 flex-1">
                <span data-font-pairing={p.id} style={{ fontFamily: "var(--font-display)", fontWeight: "var(--display-weight)" as any, letterSpacing: "var(--display-tracking)", textTransform: "var(--display-case)" as any }} className="block truncate text-[13px] leading-tight" aria-hidden="true">Print that looks right</span>
                <span className={cx("block truncate text-[11px]", dark ? "text-footer-muted" : "text-muted-foreground")}>{p.label}{blocked ? " · not available here" : ""}</span>
              </span>
              {sel && <Icon name="check" size={14} />}
            </button>
          </li>
        )
      })}
    </ul>
  )
  if (inline) return panel
  return (
    <div className="relative inline-block">
      <button ref={btn} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cx("hit relative inline-flex h-9 items-center gap-2.5 rounded-ctl border px-3 text-[14px] font-semibold", dark ? "border-footer-line text-white hover:border-white" : "border-foreground/50 bg-card hover:border-foreground")}>
        <span aria-hidden="true" className="text-[16px] leading-none" style={{ fontFamily: "var(--font-display)", fontWeight: "var(--display-weight)" as any }}>Aa</span>
        <span className="max-w-[170px] truncate">{cur?.label}</span><Icon name="chevDown" size={14} />
      </button>
      {open && <><button aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />{panel}</>}
    </div>
  )
}
