import { preview, usePreview, session, useSession } from "../app/store"
import { cx } from "../lib/cx"

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="flex items-center justify-between gap-3 py-1 text-[12px]"><span className="text-muted-foreground">{label}</span>{children}</label>
const sel = "h-7 max-w-[150px] border border-border bg-card px-1.5 text-[12px]"
/** Design review only: forces every state so each one can be seen. Not part of the product. */
export function PreviewPanel() {
  const p = usePreview(); const { signedIn } = useSession()
  const set = (x: any) => preview.set(x)
  return (
    <div className="fixed bottom-[72px] left-3 z-[60] md:bottom-4 no-print">
      <button type="button" onClick={() => set({ open: !p.open })} aria-expanded={p.open} className="h-8 border border-foreground/50 bg-card px-3 text-[12px] font-semibold">{p.open ? "Hide" : "Design review"}</button>
      {p.open && (
        <div className="mt-2 max-h-[70vh] w-[290px] overflow-y-auto border border-border bg-card p-3 shadow-[var(--elevation)]">
          <p className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">States (design review only)</p>
          <Row label="Signed in"><input type="checkbox" checked={signedIn} onChange={(e) => session.set({ signedIn: e.target.checked })} /></Row>
          <Row label="Page state"><select className={sel} value={p.pageState} onChange={(e) => set({ pageState: e.target.value })}>{["ready", "loading", "empty", "error"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Quote tag"><select className={sel} value={p.quoteTag} onChange={(e) => set({ quoteTag: e.target.value })}>{["auto", "Draft", "Waiting for quote", "Sent", "Accepted", "Expired", "Checking"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Accepted stage"><select className={sel} value={p.acceptedStage} onChange={(e) => set({ acceptedStage: e.target.value })}>{["auto", "checking", "approved", "proof_rejected"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Order status"><select className={sel} value={p.orderStatus} onChange={(e) => set({ orderStatus: e.target.value })}>{["auto", "Quote sent", "Awaiting payment", "Artwork review", "In production", "Ready", "Completed", "Cancelled"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Payment"><select className={sel} value={p.payment} onChange={(e) => set({ payment: e.target.value })}>{["auto", "unpaid", "partly paid", "paid", "refunded", "payment being checked"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Fulfilment"><select className={sel} value={p.fulfilment} onChange={(e) => set({ fulfilment: e.target.value })}>{["auto", "collection", "delivery"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Delivery failed"><input type="checkbox" checked={p.deliveryFailed} onChange={(e) => set({ deliveryFailed: e.target.checked })} /></Row>
          <Row label="Voice pill"><select className={sel} value={p.voice} onChange={(e) => set({ voice: e.target.value })}>{["auto", "idle", "listening", "processing", "error", "disabled"].map((v) => <option key={v}>{v}</option>)}</select></Row>
          <Row label="Uploads fail"><input type="checkbox" checked={p.uploadFails} onChange={(e) => set({ uploadFails: e.target.checked })} /></Row>
          <Row label="Send fails"><input type="checkbox" checked={p.sendFails} onChange={(e) => set({ sendFails: e.target.checked })} /></Row>
          <Row label="Payment fails"><input type="checkbox" checked={p.payFails} onChange={(e) => set({ payFails: e.target.checked })} /></Row>
        </div>
      )}
    </div>
  )
}
