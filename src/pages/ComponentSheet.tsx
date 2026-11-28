import { Button, Tag, Input, Textarea, Check, RadioRows, Skeleton, Spinner, Swatch, SizeShape, StateBlock, Visual } from "../ui/primitives"
import { BranchMenu } from "../components/BranchMenu"
import { VoicePill, useRecorder } from "../components/voice"
import { ActionCard, CutoutCard } from "../components/blocks"
import { FontSwitcher } from "../components/FontSwitcher"
import { SKELETONS } from "../data/config"
import { Icon } from "../ui/icons"

const STATES = ["default", "hover", "active", "focus", "disabled", "loading"] as const
const Sec = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="mt-14"><h2 className="t-section mb-4 border-b border-border pb-2">{t}</h2>{children}</section>
const Lab = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[12px] text-muted-foreground">{children}</p>
function VP({ s }: { s: any }) { const rec = useRecorder(() => {}); return <div className="w-[300px]"><Lab>{s}</Lab><VoicePill rec={rec} fieldLabel="Description" placement="inline" force={s} /></div> }
const Modal_ = ({ t, v, foot }: { t: string; v: string; foot: React.ReactNode }) => <div><Lab>{v}</Lab><div className="rounded-modal border border-border bg-card"><div className="flex h-12 items-center justify-between border-b border-border px-4"><span className="t-card">{t}</span><Icon name="x" /></div><p className="p-4 text-[14px] text-muted-foreground">Body text sits here. Radius 4px, white, thin header.</p><div className="flex justify-end gap-2 border-t border-border p-3">{foot}</div></div></div>
export default function ComponentSheet() {
  return (
    <main id="main" className="wrap cs pb-10 pt-10">
      <p className="eyebrow mb-2">Deliverable 3 (design review)</p><h1 tabIndex={-1} className="display">Components</h1>
      <p className="mt-4 max-w-[640px] text-[14px] text-muted-foreground">Hover, active and focus are forced here so they can be seen together. In the product they come from the pointer and keyboard.</p>
      <Sec t="Buttons: 4 variants × 6 states (M, 36px)">
        {(["primary", "secondary", "ghost", "danger"] as const).map((v) => <div key={v} className="mb-5"><Lab>{v}{v === "danger" ? " (red, destructive pop-ups only)" : ""}</Lab><div className="flex flex-wrap items-center gap-3">{STATES.map((s) => <Button key={s} variant={v} data-state={s === "default" ? undefined : s} disabled={s === "disabled"} loading={s === "loading"}>{s}</Button>)}</div></div>)}
        <Lab>Sizes S 28 / M 36 / L 44, with icons 16/16/20</Lab><div className="flex flex-wrap items-center gap-3"><Button size="S" icon="plus">Small</Button><Button size="M" icon="plus">Medium</Button><Button size="L" icon="plus" iconRight="arrowRight">Large</Button></div>
      </Sec>
      <Sec t="Tags and pills (same S/M/L)"><div className="flex flex-wrap items-center gap-3"><Tag>Sent</Tag><Tag tone="solid">Accepted</Tag><Tag tone="soft" dot>Checking</Tag><Tag tone="danger">Expired</Tag><Tag size="M" icon="check">Medium</Tag><Tag size="L">Large</Tag></div></Sec>
      <Sec t="Underline fields (radius 0)"><div className="grid gap-8 sm:grid-cols-4"><Input label="Default" placeholder="Type here" /><div data-state="focus"><Input label="Focus" defaultValue="Focused" /></div><Input label="Error" error="Enter a phone number." defaultValue="" /><Input label="Disabled" disabled defaultValue="Locked" /></div><div className="mt-6 max-w-md"><Textarea label="Textarea" hint="A hint under the field." /></div></Sec>
      <Sec t="Checkbox and radio rows"><div className="grid gap-8 md:grid-cols-2"><div className="space-y-3"><Check checked={false} onChange={() => {}}>Unticked</Check><Check checked onChange={() => {}}>Ticked</Check><Check checked={false} error onChange={() => {}}>Error</Check></div><RadioRows name="x" legend="x" value="b" onChange={() => {}} options={[{ id: "a", label: "Cash", desc: "Pay at the shop." }, { id: "b", label: "Bank transfer", desc: "Upload a proof picture." }, { id: "c", label: "Mobile money" }]} /></div></Sec>
      <Sec t="Swatches and size shapes"><div className="flex flex-wrap gap-4"><Swatch css="#1f3a5f" label="Navy" selected /><Swatch css="#fff" label="White" /><Swatch pattern="mesh" label="Mesh" size={56} /><Swatch pattern="weave" label="Weave" size={56} /><SizeShape wcm={100} hcm={200} label="Banner 100 × 200 cm" selected /><SizeShape wcm={8.6} hcm={5.4} label="ID card" /></div></Sec>
      <Sec t="Branch menu: light (rails) and dark (footer)"><div className="grid gap-8 md:grid-cols-2"><div><BranchMenu label="Light" numbered activeId="2" groups={[{ id: "g", title: "Your quote", items: [{ id: "s", label: "Steps", defaultOpen: true, children: [{ id: "1", label: "Read" }, { id: "2", label: "Agree" }, { id: "3", label: "Pay 50%" }, { id: "4", label: "Send" }] }] }]} /></div><div className="bg-footer p-6"><BranchMenu tone="dark" label="Dark" activeId="b" groups={[{ id: "g", title: "Navigation", items: [{ id: "h", label: "Home" }, { id: "p", label: "Products", defaultOpen: true, children: [{ id: "a", label: "Banners" }, { id: "b", label: "Stickers" }] }] }]} /></div></div></Sec>
      <Sec t="Voice pill: idle, listening, processing, error, disabled"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{(["idle", "listening", "processing", "error", "disabled"] as const).map((s) => <VP key={s} s={s} />)}</div></Sec>
      <Sec t="Modals: confirm, form, destructive"><div className="grid gap-6 md:grid-cols-3"><Modal_ t="Request sent" v="confirm" foot={<Button>Close</Button>} /><Modal_ t="Talk to staff" v="form" foot={<><Button variant="ghost">Cancel</Button><Button>Send</Button></>} /><Modal_ t="Remove this product?" v="destructive" foot={<><Button variant="secondary">Keep it</Button><Button variant="danger">Remove</Button></>} /></div></Sec>
      <Sec t="Cards"><div className="grid gap-6 md:grid-cols-2"><CutoutCard glyph="banner" label="01" pin="Start" title="Cutout card" description="Flat, 2px radius, square notch." action={<Button full size="M">Request a Quote</Button>} /><div className="space-y-4"><ActionCard icon="clock" title="Payment being checked" description="Action card, SRS statuses only." status={<Tag size="S" tone="soft" dot>Checking</Tag>} primary={{ label: "View order" }} /><ActionCard tone="alert" icon="warn" title="Alert variant" description="Used for blocked steps." /></div></div></Sec>
      <Sec t="Loading, empty, error"><div className="grid gap-6 md:grid-cols-3"><Skeleton layout={SKELETONS.form} /><StateBlock kind="empty" title="Empty state">What happens next.</StateBlock><StateBlock kind="error" title="Error state">What happened and how to fix it.</StateBlock></div><div className="mt-4 flex items-center gap-3 text-[14px]"><Spinner /> thin-ring spinner</div></Sec>
      <Sec t="Font switcher"><FontSwitcher inline /></Sec>
    </main>
  )
}
