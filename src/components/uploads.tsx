import { useRef, useState } from "react"
import { cx, uid, fmtBytes } from "../lib/cx"
import { FILE_RULES, ARTWORK_RULES_COMMON, SHOP, waLink } from "../data/config"
import { Button, Tag } from "../ui/primitives"
import { Icon, WhatsAppIcon } from "../ui/icons"
import { idbPut, idbGet } from "../lib/idb"
import { preview, openModal } from "../app/store"
import type { FileRec } from "../data/contract"

const OKEXT = ["pdf", "jpg", "jpeg", "png", "zip"]
export function validateFile(f: File): string | null {
  const ext = f.name.split(".").pop()?.toLowerCase() ?? ""
  if (!OKEXT.includes(ext)) return `“${f.name}” is a .${ext || "?"} file. We accept ${FILE_RULES.types.join(", ")} only. Save it as a PDF, JPG or PNG and try again.`
  if (f.size > FILE_RULES.maxMB * 1024 * 1024) return `“${f.name}” is ${fmtBytes(f.size)}. The limit is ${FILE_RULES.maxMB} MB for each file. Make it smaller, or send it on WhatsApp.`
  return null
}
/** Simulated upload with visible progress (no real server in this build). The file itself is kept in IndexedDB. */
export function runUpload(rec: FileRec, update: (id: string, p: Partial<FileRec>) => void) {
  let p = rec.progress || 0; const fails = preview.get().uploadFails
  const t = setInterval(() => {
    p = Math.min(100, p + 6 + Math.random() * 14)
    if (fails && p > 55) { clearInterval(t); update(rec.id, { state: "failed", progress: Math.round(p), error: "The upload stopped part-way. Your file is still saved here. Try again, send it on WhatsApp, or bring it to the shop." }); return }
    if (p >= 100) { clearInterval(t); update(rec.id, { progress: 100, state: "done" }) } else update(rec.id, { progress: Math.round(p) })
  }, 220)
}
export async function makeFileRecs(files: File[], update: (id: string, p: Partial<FileRec>) => void): Promise<{ ok: FileRec[]; errors: string[] }> {
  const ok: FileRec[] = [], errors: string[] = []
  for (const f of files) {
    const e = validateFile(f); if (e) { errors.push(e); continue }
    const rec: FileRec = { id: uid("fl"), name: f.name, size: f.size, type: f.type, progress: 0, state: "uploading" }
    await idbPut("file:" + rec.id, f); ok.push(rec)
  }
  setTimeout(() => ok.forEach((r) => runUpload(r, update)), 0)
  return { ok, errors }
}
export async function previewUrl(rec: FileRec) { const b = await idbGet("file:" + rec.id); return b ? URL.createObjectURL(b) : null }

/** The rules and limits, shown BEFORE the upload box. */
export function ArtworkRules({ extra, compact }: { extra?: string[]; compact?: boolean }) {
  return (
    <div className="border border-border bg-muted p-4">
      <p className="t-card mb-2 flex items-center gap-2"><Icon name="info" size={16} />Before you upload</p>
      <p className="mb-3 flex flex-wrap gap-2 text-[14px]">{FILE_RULES.types.map((t) => <Tag key={t} size="S" tone="solid">{t}</Tag>)}<span className="self-center">Up to {FILE_RULES.maxMB} MB for each file.</span></p>
      {!compact && <ul className="list-disc space-y-1 pl-5 text-[14px] text-muted-foreground">{[...ARTWORK_RULES_COMMON, ...(extra ?? [])].map((r) => <li key={r}>{r}</li>)}</ul>}
    </div>
  )
}
export function FailureHelp({ product }: { product?: string }) {
  return (
    <div role="alert" className="mt-3 border border-destructive/60 bg-card p-4">
      <p className="t-card flex items-center gap-2 text-destructive"><Icon name="warn" size={16} />A file did not upload</p>
      <p className="mt-1 text-[14px] text-muted-foreground">Nothing is lost. You can try again, send the file on WhatsApp, or bring it to the shop and staff will add it to your request.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button as="a" href={waLink(`Hello T-Tech, my file did not upload${product ? " for " + product : ""}. I will send it here.`)} target="_blank" rel="noreferrer" size="S" variant="secondary"><WhatsAppIcon />Send it on WhatsApp</Button>
        <span className="inline-flex min-h-7 items-center gap-2 text-[12px] text-muted-foreground"><Icon name="map" size={14} />Or bring it to the shop: {SHOP.address}</span>
      </div>
    </div>
  )
}
export function FileUpload({ files, onAdd, onRetry, onRemove, onView, product, label = "Your design" }: { files: FileRec[]; onAdd: (f: File[]) => Promise<string[]> | string[]; onRetry: (id: string) => void; onRemove: (id: string) => void; onView?: (f: FileRec) => void; product?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null); const [errors, setErrors] = useState<string[]>([]); const [drag, setDrag] = useState(false)
  const take = async (list: FileList | null) => { if (!list?.length) return; setErrors(await onAdd(Array.from(list))) }
  return (
    <div>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files) }}
        className={cx("flex flex-col items-start gap-3 border border-dashed p-5 sm:flex-row sm:items-center", drag ? "border-primary bg-muted" : "border-foreground/40 bg-card")}>
        <Icon name="upload" size={24} />
        <div className="flex-1"><p className="t-card">Add your {label.toLowerCase()}</p><p className="text-[12px] text-muted-foreground">Drop a file here, or choose one. {FILE_RULES.types.join(", ")} · {FILE_RULES.maxMB} MB each.</p></div>
        <Button variant="secondary" icon="plus" onClick={() => input.current?.click()}>Choose files</Button>
        <input ref={input} type="file" multiple accept={FILE_RULES.accept} className="sr-only" tabIndex={-1} onChange={(e) => { take(e.target.files); e.target.value = "" }} />
      </div>
      {errors.map((e) => <p key={e} role="alert" className="mt-2 flex gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5 shrink-0" />{e}</p>)}
      {files.length > 0 && (
        <ul className="mt-3 border-y border-border">
          {files.map((f, i) => (
            <li key={f.id} className={cx("py-3", i > 0 && "border-t border-border")}>
              <div className="flex items-center gap-3">
                <Icon name="file" size={18} className="shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{f.name}</p><p className="text-[12px] text-muted-foreground">{fmtBytes(f.size)} · {f.state === "uploading" ? `Uploading ${f.progress}%` : f.state === "done" ? "Uploaded" : "Not uploaded"}</p></div>
                {f.state === "done" && onView && <Button size="S" variant="ghost" onClick={() => onView(f)}>View</Button>}
                {f.state === "failed" && <Button size="S" variant="secondary" icon="refresh" onClick={() => onRetry(f.id)}>Try again</Button>}
                <Button size="S" variant="ghost" icon="x" onClick={() => onRemove(f.id)} aria-label={`Remove ${f.name}`} />
              </div>
              {f.state !== "done" && <div role="progressbar" aria-valuenow={f.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Upload progress for ${f.name}`} className="mt-2 h-0.5 bg-border"><div className={cx("h-full transition-[width] duration-200", f.state === "failed" ? "bg-destructive" : "bg-primary")} style={{ width: f.progress + "%" }} /></div>}
              {f.state === "failed" && f.error && <p className="mt-1 text-[12px] text-destructive">{f.error}</p>}
            </li>
          ))}
        </ul>
      )}
      {files.some((f) => f.state === "failed") && <FailureHelp product={product} />}
    </div>
  )
}
