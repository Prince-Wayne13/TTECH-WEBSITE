import { useState } from "react"
import { cx } from "../lib/cx"
import { NAV, waLink, SHOP } from "../data/config"
import { Button, Avatar } from "../ui/primitives"
import { Icon, WhatsAppIcon, type IconName } from "../ui/icons"
import { openModal, session, useSession } from "../app/store"
import { useRoute } from "../app/router"
import { FontSwitcher } from "./FontSwitcher"
import { USER } from "../data/stub"

const keyFor = (path: string) => path === "/" ? "home" : path.startsWith("/get-a-quote") ? "quote" : path.startsWith("/quote") || path.startsWith("/my-quotes") ? "quotes" : path.startsWith("/order") || path.startsWith("/my-orders") ? "orders" : path.startsWith("/products") ? "products" : ""
const ICONS: Record<string, IconName> = { home: "home", products: "box", quote: "file", quotes: "receipt", orders: "truck" }

/** Restyled Pill nav: quiet light bar, 2px active indicator, no heavy dividers. Phones get a bottom bar. */
export function PillNav() {
  const r = useRoute(); const { signedIn } = useSession(); const active = keyFor(r.path); const [settings, setSettings] = useState(false)
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/92 backdrop-blur no-print">
        <div className="wrap flex h-14 items-center gap-4 md:h-16">
          <a href="#/" className="flex shrink-0 items-center gap-2 text-[20px]" aria-label="T-Tech, home">
            <span aria-hidden="true" className="relative inline-block size-6 border border-foreground"><span className="absolute inset-[5px] bg-primary" /></span>
            <span className="display !text-[20px] !leading-none">T-Tech</span>
          </a>
          <nav aria-label="Main" className="mx-auto hidden md:block">
            <ul className="flex items-stretch gap-1">
              {NAV.map((n) => (
                <li key={n.key} className="relative">
                  <a href={n.href} aria-current={active === n.key ? "page" : undefined} className={cx("hit relative inline-flex h-9 items-center rounded-ctl px-4 text-[14px] font-semibold transition-colors", active === n.key ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>{n.label}</a>
                  {active === n.key && <span aria-hidden="true" className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-accent" />}
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button as="a" href={waLink("Hello T-Tech, I need help.")} target="_blank" rel="noreferrer" variant="secondary" size="M" icon={undefined} aria-label="WhatsApp us" className="!px-3"><WhatsAppIcon /> <span className="hidden sm:inline">WhatsApp</span></Button>
            <div className="relative">
              <button type="button" aria-label="Settings" aria-expanded={settings} onClick={() => setSettings((s) => !s)} className="hit relative grid size-9 place-items-center rounded-ctl border border-foreground/50 bg-card hover:border-foreground"><Icon name="sliders" /></button>
              {settings && (<><button aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setSettings(false)} />
                <div role="dialog" aria-label="Settings" className="absolute right-0 top-full z-50 mt-2 w-[320px] max-w-[calc(100vw-32px)] border border-border bg-card p-3">
                  <p className="mb-2 text-[12px] font-semibold text-muted-foreground">Font pairing</p><FontSwitcher inline />
                </div></>)}
            </div>
            {signedIn ? (
              <div className="flex items-center gap-2"><Avatar>{USER.name.split(" ").map((w) => w[0]).join("")}</Avatar><Button variant="ghost" size="S" className="hidden lg:inline-flex" onClick={() => session.set({ signedIn: false })}>Sign out</Button></div>
            ) : <Button size="M" onClick={() => openModal("auth", { returnTo: "" })}>Sign in</Button>}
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
    </>
  )
}
