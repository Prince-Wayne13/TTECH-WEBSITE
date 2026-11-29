import { useState, type ReactNode } from "react"
import { cx } from "../../lib/cx"
import { Button, Input, Select, StateBlock, Tag } from "../../ui/primitives"
import { Icon } from "../../ui/icons"
import { session, useSession } from "../../app/store"
import { useRoute } from "../../app/router"

/** Staff frame: header, sign-in gate and a short menu. Sample sign-in only: the real one is secure (SRS FR-85). */
export function AdminShell({ children, counts }: { children: ReactNode; counts?: { inbox: number } }) {
  const { staff } = useSession(); const r = useRoute(); const [who, setWho] = useState("Prince"); const [pw, setPw] = useState("")
  const link = (href: string, label: string, on: boolean, n?: number) => <a href={href} aria-current={on ? "page" : undefined} className={cx("hit relative inline-flex h-9 items-center gap-2 rounded-ctl border px-4 text-[14px] font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/60")}>{label}{!!n && <span className={cx("grid h-5 min-w-5 place-items-center rounded-ctl px-1 text-[11px]", on ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground")}>{n}</span>}</a>
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur no-print">
        <div className="wrap flex h-14 items-center gap-4 md:h-16">
          <a href="#/admin" className="flex shrink-0 items-center gap-2" aria-label="T-Tech staff area, dashboard">
            <span aria-hidden="true" className="relative inline-block size-6 border border-foreground"><span className="absolute inset-[5px] bg-primary" /></span>
            <span className="display !text-[20px] !leading-none">T-Tech</span><Tag size="S" tone="soft">Staff</Tag>
          </a>
          {staff && <nav aria-label="Staff" className="ml-4 hidden items-center gap-2 sm:flex">{link("#/admin", "Dashboard", r.path === "/admin")}{link("#/admin/inbox", "Inbox", r.path.startsWith("/admin/inbox"), counts?.inbox)}</nav>}
          <div className="ml-auto flex items-center gap-3 text-[14px]">
            {staff && <span className="hidden items-center gap-2 sm:flex"><Icon name="user" size={16} />Signed in as <strong>{staff}</strong></span>}
            <a href="#/" className="font-semibold text-accent underline underline-offset-4">View the website</a>
            {staff && <Button size="S" variant="secondary" onClick={() => session.set({ staff: "" })}>Sign out</Button>}
          </div>
        </div>
        {staff && <nav aria-label="Staff (phone)" className="wrap flex items-center gap-2 pb-3 sm:hidden">{link("#/admin", "Dashboard", r.path === "/admin")}{link("#/admin/inbox", "Inbox", r.path.startsWith("/admin/inbox"), counts?.inbox)}</nav>}
      </header>
      {!staff ? (
        <main id="main" className="wrap py-14"><div className="mx-auto max-w-[440px]">
          <p className="eyebrow mb-2">Staff area</p><h1 id="hero-title" tabIndex={-1} className="display mb-6">Staff sign-in</h1>
          <div className="space-y-5 border border-border bg-card p-6">
            <Select label="Who is signing in?" value={who} onChange={(e) => setWho(e.target.value)}><option>Prince</option><option>Galf</option></Select>
            <Input label="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} hint="Sample sign-in: any password works." />
            <Button full iconRight="arrowRight" onClick={() => session.set({ staff: who })}>Sign in</Button>
          </div>
          <div className="mt-5"><StateBlock kind="info" title="Only Prince and Galf">Only Prince and Galf can open this area. The real website uses a secure sign-in.</StateBlock></div>
        </div></main>
      ) : <main id="main" className="wrap pb-14 pt-8">{children}</main>}
    </>
  )
}
export const useStaff = () => useSession().staff || "Staff"
