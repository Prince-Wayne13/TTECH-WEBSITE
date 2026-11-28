import { FOOTER_MENUS, SHOP, waLink } from "../data/config"
import { BranchMenu } from "./BranchMenu"
import { FontSwitcher } from "./FontSwitcher"
import { Icon, WhatsAppIcon } from "../ui/icons"

/** Black footer, oversized type, NAVIGATION and INFO branch menus, contacts, font switcher, CMYK registration strip. No newsletter (not in the SRS). */
export function Footer() {
  return (
    <footer className="mt-24 bg-footer text-white no-print">
      <div className="wrap pb-10 pt-16">
        <p aria-hidden="true" className="display select-none !text-[clamp(64px,17vw,232px)] !leading-[0.8] text-white/95">T-Tech</p>
        <div className="mt-14 grid gap-10 md:grid-cols-12 md:gap-6">
          {FOOTER_MENUS.map((m, i) => (
            <div key={m.id} className="md:col-span-3"><BranchMenu tone="dark" label={m.title} groups={[{ id: m.id, title: m.title, items: m.items }]} /></div>
          ))}
          <div className="md:col-span-3">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-footer-muted">Contact</p>
            <ul className="space-y-2.5 text-[14px]">
              <li><a className="inline-flex min-h-9 items-center gap-2.5 hover:underline" href={waLink("Hello T-Tech, I need help.")} target="_blank" rel="noreferrer"><WhatsAppIcon />WhatsApp us</a></li>
              <li><a className="inline-flex items-center gap-2.5 hover:underline" href={`tel:${SHOP.phoneTel}`}><Icon name="phone" />{SHOP.phone}</a></li>
              <li><a className="inline-flex items-center gap-2.5 hover:underline" href="#/contact"><Icon name="mail" />{SHOP.email}</a></li>
              <li className="flex items-start gap-2.5 text-footer-muted"><Icon name="map" className="mt-1 shrink-0" />{SHOP.address}</li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-footer-muted">Opening hours</p>
            <ul className="space-y-1.5 text-[14px]">{SHOP.hours.map((h) => <li key={h.days} className="flex flex-col"><span>{h.days}</span><span className="text-footer-muted">{h.time}</span></li>)}</ul>
            <p className="mb-2 mt-8 text-[10px] font-semibold uppercase tracking-[0.14em] text-footer-muted">Font</p>
            <FontSwitcher tone="dark" up />
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-footer-line pt-6 text-[12px] text-footer-muted">
          <p>© {new Date().getFullYear()} {SHOP.name}. Prices in Malawi Kwacha. English only.</p>
          {/* Registration strip: decoration only. CMYK never becomes a UI colour. */}
          <div aria-hidden="true" className="flex items-center gap-2">
            <span className="relative size-4 border border-white/60"><span className="absolute left-1/2 top-[-3px] h-[22px] w-px bg-white/60" /><span className="absolute left-[-3px] top-1/2 h-px w-[22px] bg-white/60" /></span>
            {["#00aeef", "#ec008c", "#fff200", "#000"].map((c) => <span key={c} className="size-3 border border-white/30" style={{ background: c }} />)}
            <span className="ml-1 flex gap-px">{[20, 40, 60, 80, 100].map((p) => <span key={p} className="h-3 w-2" style={{ background: `rgba(255,255,255,${p / 100})` }} />)}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
