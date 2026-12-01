import { useEffect, type ReactNode } from "react"
import { Logo } from "../../components/Logo"
import { BackBar } from "../../components/BackBar"
import { cx } from "../../lib/cx"
import { Button, Input, Select, StateBlock, Tag } from "../../ui/primitives"
import { Icon } from "../../ui/icons"
import { session, useSession } from "../../app/store"
import { go, useRoute } from "../../app/router"

/** Staff frame: header, sign-in gate and a short menu. Sample sign-in only: the real one is secure (SRS FR-85). */
export function AdminShell({ children, counts }: { children: ReactNode; counts?: { inbox: number } }) {
  const { staff } = useSession(); const r = useRoute()
  useEffect(() => { if (!staff) go("/sign-in?next=" + encodeURIComponent(r.path)) }, [staff, r.path])
  const link = (href: string, label: string, on: boolean, n?: number) => <a href={href} aria-current={on ? "page" : undefined} className={cx("hit relative inline-flex h-9 items-center gap-2 rounded-ctl border px-4 text-[14px] font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/60")}>{label}{!!n && <span className={cx("grid h-5 min-w-5 place-items-center rounded-ctl px-1 text-[11px]", on ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground")}>{n}</span>}</a>
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur no-print">
        <div className="wrap flex h-14 items-center gap-4 md:h-16">
          <a href="#/admin" className="flex shrink-0 items-center gap-2" aria-label="T-Tech staff area, dashboard">
            <Logo className="h-8" /><Tag size="S" tone="soft">Staff</Tag>
          </a>
          {staff && <nav aria-label="Staff" className="ml-4 hidden items-center gap-2 sm:flex">{link("#/admin", "Dashboard", r.path === "/admin")}{link("#/admin/inbox", "Inbox", r.path.startsWith("/admin/inbox"), counts?.inbox)}</nav>}
          <div className="ml-auto flex items-center gap-3 text-[14px]">
            {staff && <span className="hidden items-center gap-2 sm:flex"><Icon name="user" size={16} />Signed in as <strong>{staff}</strong></span>}
            <a href="#/" className="font-semibold text-accent underline underline-offset-4">View the website</a>
            {staff && <Button size="S" variant="secondary" onClick={() => { session.set({ staff: "", signedIn: false }); go("/") }}>Sign out</Button>}
          </div>
        </div>
        {staff && <nav aria-label="Staff (phone)" className="wrap flex items-center gap-2 pb-3 sm:hidden">{link("#/admin", "Dashboard", r.path === "/admin")}{link("#/admin/inbox", "Inbox", r.path.startsWith("/admin/inbox"), counts?.inbox)}</nav>}
      </header>
      <BackBar />
      {!staff ? (
        <main id="main" className="wrap py-14"><div className="mx-auto max-w-[440px]"><StateBlock kind="info" title="Staff sign-in" action={<Button onClick={() => go("/sign-in?next=/admin")}>Go to sign in</Button>}>Staff use the same sign-in page as customers.</StateBlock></div></main>
      ) : <main id="main" className="wrap min-w-0 pb-14 pt-8">{children}</main>}
    </>
  )
}
export const useStaff = () => useSession().staff || "Staff"
