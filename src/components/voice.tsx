import { useCallback, useEffect, useId, useRef, useState } from "react"
import { cx, clock, uid } from "../lib/cx"
import { Icon } from "../ui/icons"
import { Button } from "../ui/primitives"
import { lineCls } from "../ui/primitives"
import { VOICE_LIMITS as L } from "../data/config"
import { idbGet, idbPut, idbDel } from "../lib/idb"
import type { VoiceRec } from "../data/contract"
import { type Totals } from "../lib/voicemap"

export type VState = "idle" | "listening" | "processing" | "error"
export type Warning = { kind: "note" | "total"; seconds: number } | null


const pickMime = () => ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(t)) ?? ""

/**
 * Voice NOTES (not an assistant). Records in Opus at 24 kbps, about 180 KB a minute.
 * Limits: 2 minutes a note; 4 minutes and 4 notes in all for the product. Warns in the last 15 seconds of a note
 * and when 30 seconds are left in total. `used` is what the product already holds.
 */
export function useRecorder(onDone: (blob: Blob, ms: number, mime: string) => void, used: Totals = { ms: 0, count: 0 }) {
  const [state, setState] = useState<VState>("idle"); const [ms, setMs] = useState(0); const [error, setError] = useState(""); const [warning, setWarning] = useState<Warning>(null); const [capMs, setCapMs] = useState(L.maxSeconds * 1000)
  const mr = useRef<MediaRecorder | null>(null); const chunks = useRef<Blob[]>([]); const stream = useRef<MediaStream | null>(null); const t0 = useRef(0); const timer = useRef<any>(0); const cancelled = useRef(false)
  const done = useRef(onDone); done.current = onDone; const usedRef = useRef(used); usedRef.current = used
  const cleanup = useCallback(() => { clearInterval(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }, [])
  useEffect(() => () => { cancelled.current = true; try { mr.current?.state === "recording" && mr.current.stop() } catch {} cleanup() }, [cleanup])
  const fail = (m: string) => { setError(m); setState("error") }
  const start = useCallback(async () => {
    if (state === "listening" || state === "processing") return
    setError(""); setWarning(null); cancelled.current = false
    const u = usedRef.current; const totalLeft = L.totalSeconds * 1000 - u.ms
    if (u.count >= L.maxNotes) return fail(`You have ${L.maxNotes} voice notes for this product. Delete one to record again, or type your message.`)
    if (totalLeft < 2000) return fail(`You have used all ${L.totalSeconds / 60} minutes of voice notes for this product. Delete one to record again, or type your message.`)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return fail("This browser cannot record. Please type your message.")
    const cap = Math.min(L.maxSeconds * 1000, totalLeft); setCapMs(cap)
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); stream.current = s
      const mime = pickMime(); const rec = new MediaRecorder(s, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: L.bitrate }); mr.current = rec; chunks.current = []
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        const dur = Math.min(cap, Date.now() - t0.current); cleanup()
        if (cancelled.current) { setState("idle"); setMs(0); setWarning(null); return }
        setState("processing")
        setTimeout(() => { const blob = new Blob(chunks.current, { type: rec.mimeType || mime || "audio/webm" }); done.current(blob, dur, blob.type); setState("idle"); setMs(0); setWarning(null) }, 350)
      }
      rec.start(); t0.current = Date.now(); setMs(0); setState("listening")
      timer.current = setInterval(() => {
        const d = Date.now() - t0.current; setMs(d)
        const noteLeft = L.maxSeconds * 1000 - d; const tl = totalLeft - d
        setWarning(noteLeft <= L.warnNoteSeconds * 1000 && noteLeft <= tl ? { kind: "note", seconds: Math.max(0, Math.ceil(noteLeft / 1000)) } : tl <= L.warnTotalSeconds * 1000 ? { kind: "total", seconds: Math.max(0, Math.ceil(tl / 1000)) } : null)
        if (d >= cap) rec.stop()
      }, 250)
    } catch (e: any) {
      cleanup(); fail(e?.name === "NotAllowedError" ? "The microphone is blocked. Allow it in your browser settings, then try again. You can also type your message." : "We could not start the microphone. Please type your message.")
    }
  }, [state, cleanup])
  const stop = useCallback(() => { if (mr.current?.state === "recording") mr.current.stop() }, [])
  const cancel = useCallback(() => { cancelled.current = true; if (mr.current?.state === "recording") mr.current.stop(); else { cleanup(); setState("idle") } }, [cleanup])
  const reset = useCallback(() => { setError(""); setState("idle") }, [])
  return { state, ms, capMs, error, warning, start, stop, cancel, reset }
}
export type Recorder = ReturnType<typeof useRecorder>

export const warnText = (w: Warning) => !w ? "" : w.kind === "note" ? `${w.seconds} seconds left in this note.` : `${w.seconds} seconds of voice notes left for this product.`

/** One saved voice note: play and delete. */
export function VoiceNote({ rec, n, onDelete }: { rec: VoiceRec; n: number; onDelete: () => void }) {
  const [playing, setPlaying] = useState(false); const a = useRef<HTMLAudioElement | null>(null); const [err, setErr] = useState("")
  useEffect(() => () => { a.current?.pause() }, [])
  const toggle = async () => {
    if (playing) { a.current?.pause(); setPlaying(false); return }
    const blob = await idbGet("voice:" + rec.id); if (!blob) { setErr("This recording is not on this device any more. Record it again."); return }
    const el = new Audio(URL.createObjectURL(blob)); a.current = el; el.onended = () => setPlaying(false); el.onerror = () => { setErr("This recording could not be played."); setPlaying(false) }; el.play().then(() => setPlaying(true)).catch(() => setErr("This recording could not be played."))
  }
  return (
    <li className="flex flex-wrap items-center gap-2 border border-border bg-muted px-3 py-1.5">
      <Button size="S" variant="secondary" icon={playing ? "pause" : "play"} onClick={toggle} aria-label={playing ? `Pause voice note ${n}` : `Play voice note ${n}`}>{playing ? "Pause" : "Play"}</Button>
      <span className="text-[12px]"><span className="font-semibold">Voice note {n}</span> · {clock(rec.ms)}</span>
      <Button className="ml-auto" size="S" variant="ghost" icon="trash" onClick={onDelete} aria-label={`Delete voice note ${n}`}>Delete</Button>
      {err && <p role="alert" className="w-full text-[12px] text-destructive">{err}</p>}
    </li>
  )
}

/** A text box with the microphone inside it: type, or tap the mic and talk. `total` is every note the product holds, across all its boxes. */
export function VoiceField({ label, hint, value, onChange, notes, onAdd, onRemove, total, rows = 4, placeholder, optional }: { label: string; hint?: string; value: string; onChange: (v: string) => void; notes: VoiceRec[]; onAdd: (v: VoiceRec) => void; onRemove: (id: string) => void; total: Totals; rows?: number; placeholder?: string; optional?: boolean }) {
  const id = useId(); const rec = useRecorder(async (b, ms, mime) => onAdd(await saveVoice(b, ms, mime)), total)
  const st = rec.state; const on = st === "listening"; const pct = Math.min(100, (rec.ms / rec.capMs) * 100)
  const left = Math.max(0, L.totalSeconds * 1000 - total.ms)
  return (
    <div>
      <label htmlFor={id} className="mb-0.5 flex items-baseline justify-between text-[12px] font-semibold text-muted-foreground"><span>{label}</span>{optional && <span className="font-normal">optional</span>}</label>
      <div className="relative">
        <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-describedby={id + "-h"} className={cx(lineCls, "resize-y pb-11 pr-14")} />
        <div className="absolute bottom-1.5 left-0 right-0 flex items-center gap-2">
          {on || st === "processing" ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-voice bg-primary px-3 py-1.5 text-primary-foreground" role="group" aria-label={`Voice note for ${label}`}>
              <span className="round size-2 shrink-0 animate-pulse bg-white" aria-hidden="true" />
              <span className="shrink-0 text-[12px] font-semibold tabular-nums">{st === "processing" ? "Saving" : `Recording ${clock(rec.ms)}`}</span>
              <span className="relative h-1 min-w-0 flex-1 overflow-hidden bg-white/25" aria-hidden="true"><span className="absolute inset-y-0 left-0 bg-white" style={{ width: pct + "%" }} /></span>
              {on && <button type="button" onClick={rec.cancel} aria-label="Cancel recording" className="hit relative grid size-6 shrink-0 place-items-center rounded-ctl hover:bg-white/15"><Icon name="x" size={14} /></button>}
            </div>
          ) : <span className="flex-1" />}
          <button type="button" onClick={() => (on ? rec.stop() : rec.start())} disabled={st === "processing"} aria-pressed={on} aria-label={on ? `Stop and save voice note for ${label}` : `Record a voice note for ${label}`} title={on ? "Stop and save" : "Record a voice note"}
            className={cx("hit relative grid size-9 shrink-0 place-items-center rounded-voice transition-colors disabled:opacity-50", on ? "bg-destructive text-white" : "bg-primary text-primary-foreground hover:opacity-90")}><Icon name={on ? "stop" : "mic"} size={18} /></button>
        </div>
      </div>
      <p id={id + "-h"} className="mt-1 text-[12px] text-muted-foreground">{hint ? hint + " " : ""}Type, or tap the mic. Up to {L.maxSeconds / 60} minutes a note; {L.maxNotes} notes and {L.totalSeconds / 60} minutes for each product ({clock(left)} left).</p>
      <p role="status" aria-live="polite" className={cx("mt-1 min-h-[18px] text-[12px] font-semibold", rec.warning ? "text-destructive" : "sr-only")}>{rec.warning ? warnText(rec.warning) : st === "listening" ? `Recording ${clock(rec.ms)}` : ""}</p>
      {st === "error" && <p role="alert" className="mt-1 flex items-start gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5 shrink-0" /><span className="flex-1">{rec.error}</span><button type="button" onClick={rec.reset} className="underline">Close</button></p>}
      {notes.length > 0 && <ul className="mt-2 space-y-1.5">{notes.map((n, i) => <VoiceNote key={n.id} rec={n} n={i + 1} onDelete={async () => { await idbDel("voice:" + n.id); onRemove(n.id) }} />)}</ul>}
    </div>
  )
}
export async function saveVoice(blob: Blob, ms: number, mime: string): Promise<VoiceRec> { const id = uid("vn"); await idbPut("voice:" + id, blob); return { id, ms, mime, source: "recorded" } }
