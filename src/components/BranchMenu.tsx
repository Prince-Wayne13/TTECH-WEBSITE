import { useRef, useState, type ReactNode } from "react"
import { cx } from "../lib/cx"

export type BranchChild = { id: string; label: ReactNode; href?: string; onSelect?: () => void; meta?: ReactNode }
export type BranchItem = { id: string; label: ReactNode; href?: string; onSelect?: () => void; children?: BranchChild[]; defaultOpen?: boolean }
export type BranchGroup = { id: string; title?: string; items: BranchItem[] }

/**
 * Branch menu (restyled from BranchedMenu): generated from config, no icons, no glow, no rounding.
 * 1px hairline and ticks, 24px indent. Headings 16/18 regular, children 12px with 01/02/03.
 * Arrow keys move, Right opens, Left closes. Used in the footer and step rails, never as primary nav.
 */
export function BranchMenu({ groups, activeId, tone = "light", numbered = false, label }: { groups: BranchGroup[]; activeId?: string; tone?: "light" | "dark"; numbered?: boolean; label: string }) {
  const dark = tone === "dark"
  const line = dark ? "bg-footer-line" : "bg-border"
  const idle = dark ? "text-footer-muted hover:text-white" : "text-muted-foreground hover:text-foreground"
  const on = dark ? "text-white" : "text-foreground"
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<Record<string, boolean>>(() => { const o: Record<string, boolean> = {}; groups.forEach((g) => g.items.forEach((i) => { o[i.id] = i.defaultOpen ?? (i.children?.some((c) => c.id === activeId) || false) })); return o })
  const toggle = (id: string, v?: boolean) => setOpen((s) => ({ ...s, [id]: v ?? !s[id] }))

  const key = (e: React.KeyboardEvent, item?: BranchItem) => {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-bm]") ?? []).filter((n) => n.offsetParent !== null)
    const i = els.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown") { e.preventDefault(); els[Math.min(els.length - 1, i + 1)]?.focus() }
    else if (e.key === "ArrowUp") { e.preventDefault(); els[Math.max(0, i - 1)]?.focus() }
    else if (e.key === "Home") { e.preventDefault(); els[0]?.focus() }
    else if (e.key === "End") { e.preventDefault(); els.at(-1)?.focus() }
    else if (e.key === "ArrowRight" && item?.children) { e.preventDefault(); toggle(item.id, true) }
    else if (e.key === "ArrowLeft" && item?.children) { e.preventDefault(); toggle(item.id, false) }
  }
  const press = (x: { href?: string; onSelect?: () => void }) => (e: React.MouseEvent) => { if (x.onSelect) { e.preventDefault(); x.onSelect() } }
  const focus = cx("outline-offset-2 focus-visible:outline focus-visible:outline-1", dark ? "focus-visible:outline-white" : "focus-visible:outline-foreground")

  return (
    <nav ref={root} aria-label={label} className="text-[14px]">
      {groups.map((g) => (
        <div key={g.id} className="mb-6 last:mb-0">
          {g.title && <p className={cx("mb-3 text-[10px] font-semibold uppercase tracking-[0.14em]", dark ? "text-footer-muted" : "text-muted-foreground")}>{g.title}</p>}
          <ul>
            {g.items.map((item) => {
              const kids = item.children; const isOpen = !!open[item.id]
              const HeadTag: any = item.href || item.onSelect ? "a" : "span"
              return (
                <li key={item.id} className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <HeadTag data-bm href={item.href} onClick={press(item)} onKeyDown={(e: any) => key(e, item)} tabIndex={0} className={cx("min-h-9 flex-1 py-1.5 text-[16px] leading-snug transition-colors", focus, item.id === activeId ? on : idle, "cursor-pointer")}>{item.label}</HeadTag>
                    {kids && <button type="button" data-bm aria-expanded={isOpen} aria-label={(isOpen ? "Close " : "Open ") + (typeof item.label === "string" ? item.label : "section")} onClick={() => toggle(item.id)} onKeyDown={(e) => key(e, item)} className={cx("hit relative grid size-6 place-items-center font-mono text-[14px] leading-none", idle, focus)}>{isOpen ? "−" : "+"}</button>}
                  </div>
                  {kids && isOpen && (
                    <ul className="relative ml-[1px] pb-2 pt-0.5">
                      <span aria-hidden="true" className={cx("absolute bottom-3 left-0 top-0 w-px", line)} />
                      {kids.map((c, n) => {
                        const act = c.id === activeId; const Tag: any = c.href || c.onSelect ? "a" : "span"
                        return (
                          <li key={c.id} className="relative pl-6">
                            <span aria-hidden="true" className={cx("absolute left-0 top-1/2 -translate-y-1/2", act ? cx("h-0.5 w-4", dark ? "bg-white" : "bg-accent") : cx("h-px w-3", line))} />
                            <Tag data-bm href={c.href} onClick={press(c)} onKeyDown={(e: any) => key(e)} tabIndex={0} aria-current={act ? "step" : undefined} className={cx("flex min-h-8 cursor-pointer items-center gap-3 py-1 text-[12px] leading-snug transition-colors", focus, act ? cx(on, "font-semibold") : idle)}>
                              {numbered && <span className="mono w-5 shrink-0 text-[11px] opacity-70">{String(n + 1).padStart(2, "0")}</span>}
                              <span className="min-w-0">{c.label}</span>{c.meta && <span className="ml-auto pl-2 text-[11px] opacity-80">{c.meta}</span>}
                            </Tag>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
