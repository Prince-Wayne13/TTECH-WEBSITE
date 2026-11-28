import { useEffect, useRef, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { cx } from "../lib/cx"
import { Icon } from "./icons"
import { Button } from "./primitives"
import { MODALS } from "../data/config"
import { backModal, closeModal, useModal } from "../app/store"

const SIZE = { sm: "sm:max-w-[440px]", md: "sm:max-w-[600px]", lg: "sm:max-w-[920px]" }
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** White, 4px radius, thin header, close, right-aligned footer. Focus trap, Esc, blurred backdrop. Full-width sheet on phones. */
export function Modal({ id, title, footer, children, onClose, back }: { id: string; title?: string; footer?: ReactNode; children: ReactNode; onClose: () => void; back?: boolean }) {
  const cfg = MODALS[id] ?? { title: "", size: "md", variant: "form" }
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const app = document.getElementById("app"); app?.setAttribute("inert", ""); const prev = document.body.style.overflow; document.body.style.overflow = "hidden"
    const first = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE); (first ?? panel.current)?.focus()
    return () => { app?.removeAttribute("inert"); document.body.style.overflow = prev }
  }, [id])
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return }
    if (e.key !== "Tab") return
    const els = Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((n) => n.offsetParent !== null)
    if (!els.length) return
    const a = document.activeElement, f = els[0], l = els[els.length - 1]
    if (e.shiftKey && (a === f || a === panel.current)) { e.preventDefault(); l.focus() } else if (!e.shiftKey && a === l) { e.preventDefault(); f.focus() }
  }
  return createPortal(
    <div className="m-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-black/40 backdrop-blur-[3px] sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={onKey}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} className={cx("m-panel flex max-h-[92dvh] w-full flex-col rounded-modal bg-card text-card-foreground shadow-[0_8px_32px_rgba(0,0,0,.18)] outline-none max-sm:rounded-b-none", SIZE[cfg.size])}>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border pl-4 pr-1.5">
          {back && <Button variant="ghost" size="S" icon="arrowLeft" onClick={backModal} aria-label="Back">Back</Button>}
          <h2 id="modal-title" className="t-card min-w-0 flex-1 truncate">{title ?? cfg.title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="hit relative grid size-9 place-items-center rounded-ctl hover:bg-black/5"><Icon name="x" size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
        {footer && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3">{footer}</footer>}
      </div>
    </div>, document.body)
}
export function ModalFrame(p: { id: string; title?: string; footer?: ReactNode; children: ReactNode }) {
  const { back } = useModal()
  return <Modal {...p} onClose={closeModal} back={!!back}>{p.children}</Modal>
}
