import { useState } from "react"
import { cx } from "../lib/cx"
import { NAV, waLink, SHOP } from "../data/config"
import { Button, Avatar } from "../ui/primitives"
import { Icon, WhatsAppIcon, type IconName } from "../ui/icons"
import { openModal, session, useSession, chrome, useChrome } from "../app/store"
import { go, useRoute } from "../app/router"
import { FontSwitcher } from "./FontSwitcher"
import { USER } from "../data/stub"
import { Logo } from "./Logo"

const keyFor = (path: string) => path === "/" ? "home" : path.startsWith("/get-a-quote") ? "quote" : path.startsWith("/quote") || path.startsWith("/my-quotes") ? "quotes" : path.startsWith("/order") || path.startsWith("/my-orders") ? "orders" : path.startsWith("/products") ? "products" : ""
const ICONS: Record<string, IconName> = { home: "home", products: "box", quote: "file", quotes: "receipt", orders: "truck" }

/** Pill nav: logo, centred icon links, utilities on the right. A "minimise" button folds it into a small floating pill (remembered). Phones get a bottom bar. */
export function PillNav() {
  const r = useRoute(); const { signedIn, staff } = useSession(); const { navMin } = useChrome(); const active = keyFor(r.path); const [settings, setSettings] = useState(false)
  const iconBtn = "hit relative grid size-9 place-items-center rounded-ctl text-muted-foreground transition-colors hover:bg-black/[.05] hover:text-foreground"
  return (
    <>
      {navMin && (
        <header className="pointer-events-none sticky top-0 z-40 hidden h-16 items-start justify-center pt-3 md:flex no-print">
          <nav aria-label="Main (minimised)" className="nav-in pointer-events-auto flex items-center gap-0.5 rounded-ctl border border-border bg-card/95 p-1 backdrop-blur" style={{ boxShadow: "0 8px 22px -10px rgba(0,0,0,.25), 0 2px 5px -2px rgba(0,0,0,.1)" }}>
            <a href="#/" aria-label="T-Tech, home" className="hit relative grid size-9 place-items-center"><Logo mark className="h-6" /></a>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
            {NAV.map((n) => (
              <a key={n.key} href={n.href} title={n.label} aria-label={n.label} aria-current={active === n.key ? "page" : undefined} className={cx(iconBtn, active === n.key && "bg-black/[.06] !text-foreground")}><Icon name={ICONS[n.key]} size={18} />
                {active === n.key && <span aria-hidden="true" className="absolute inset-x-2 bottom-0.5 h-[2px] bg-accent" />}</a>
            ))}
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
            <button type="button" onClick={() => chrome.set({ navMin: false })} aria-label="Expand the menu" title="Expand the menu" className={iconBtn}><Icon name="expand" size={18} /></button>
          </nav>
        </header>
      )}
      <header className={cx("sticky top-0 z-40 border-b border-border/70 bg-background/92 backdrop-blur no-print", navMin && "md:hidden")}>
        <div className="wrap nav-in flex h-14 items-center gap-4 md:h-16">
          <a href="#/" className="flex shrink-0 items-center" aria-label="T-Tech, home"><Logo className="h-8 md:h-9" /></a>
          <nav aria-label="Main" className="mx-auto hidden md:block">
            <ul className="flex items-stretch gap-1">
              {NAV.map((n) => (
                <li key={n.key} className="relative">
                  <a href={n.href} aria-current={active === n.key ? "page" : undefined} className={cx("hit relative inline-flex h-9 items-center gap-2 rounded-ctl px-3.5 text-[14px] font-semibold transition-colors", active === n.key ? "text-foreground" : "text-muted-foreground hover:text-foreground")}><Icon name={ICONS[n.key]} size={16} />{n.label}</a>
                  {active === n.key && <span aria-hidden="true" className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-accent" />}
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <button type="button" onClick={() => chrome.set({ navMin: true })} aria-label="Minimise the menu" title="Minimise the menu" className={cx(iconBtn, "hidden md:grid")}><Icon name="collapse" size={18} /></button>
            <a href={`tel:${SHOP.phoneTel}`} aria-label={`Call us on ${SHOP.phone}`} title={`Call us: ${SHOP.phone}`} className={iconBtn}><Icon name="phone" size={18} /></a>
            {staff && <a href="#/admin" className="hit relative hidden h-9 items-center gap-2 rounded-ctl border border-foreground/50 px-3 text-[14px] font-semibold md:inline-flex"><Icon name="user" size={16} />Staff area</a>}
            <div className="relative">
              <button type="button" aria-label="Settings" title="Settings" aria-expanded={settings} onClick={() => setSettings((s) => !s)} className={iconBtn}><Icon name="sliders" size={18} /></button>
              {settings && (<><button aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setSettings(false)} />
                <div role="dialog" aria-label="Settings" className="absolute right-0 top-full z-50 mt-2 w-[320px] max-w-[calc(100vw-32px)] border border-border bg-card p-3">
                  <p className="mb-2 text-[12px] font-semibold text-muted-foreground">Font pairing</p><FontSwitcher inline />
                </div></>)}
            </div>
            {signedIn ? (
              <div className="ml-1 flex items-center gap-2"><Avatar>{USER.name.split(" ").map((w) => w[0]).join("")}</Avatar><Button variant="ghost" size="S" className="hidden lg:inline-flex" onClick={() => { session.set({ signedIn: false, staff: "" }); go("/") }}>Sign out</Button></div>
            ) : <Button size="M" className="ml-1" onClick={() => openModal("auth", { returnTo: "" })}>Sign in</Button>}
          </div>
        </div>
      </header>
      <nav aria-label="Main (phone)" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden no-print">
        <ul className="grid grid-cols-5">
          {NAV.map((n) => (
            <li key={n.key} className="relative">
              <a href={n.href} aria-current={active === n.key ? "page" : undefined} className={cx("flex h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none", active === n.key ? "text-foreground" : "text-muted-foreground")}>
                <Icon name={ICONS[n.key]} size={18} />{n.label.replace("Get a quote", "Quote")}
              </a>
              {active === n.key && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[3px] bg-accent" />}
            </li>
          ))}
        </ul>
      </nav>
      {staff && <a href="#/admin" className="fixed bottom-[64px] right-3 z-40 inline-flex h-10 items-center gap-2 rounded-ctl border border-foreground bg-card px-3 text-[14px] font-semibold md:hidden no-print"><Icon name="user" size={16} />Staff area</a>}
    </>
  )
}
