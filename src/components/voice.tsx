import { useCallback, useEffect, useRef, useState } from "react"
import { cx, clock, uid, fmtBytes } from "../lib/cx"
import { Icon } from "../ui/icons"
import { Button, Spinner, Textarea } from "../ui/primitives"
import { VOICE_LIMITS } from "../data/config"
import { idbGet, idbPut, idbDel } from "../lib/idb"
import { usePreview } from "../app/store"
import type { VoiceRec } from "../data/contract"

export type VState = "idle" | "listening" | "processing" | "error" | "disabled"

/** Voice NOTES (not an assistant). Records with the phone or computer microphone. Limits are placeholders. */
export function useRecorder(onDone: (blob: Blob, ms: number, mime: string) => void, disabled = false) {
  const [state, setState] = useState<VState>(disabled ? "disabled" : "idle")
  const [ms, setMs] = useState(0); const [error, setError] = useState("")
  const mr = useRef<MediaRecorder | null>(null); const chunks = useRef<Blob[]>([]); const stream = useRef<MediaStream | null>(null)
  const analyser = useRef<AnalyserNode | null>(null); const ctx = useRef<AudioContext | null>(null); const t0 = useRef(0); const timer = useRef<any>(0); const cancelled = useRef(false)
  const done = useRef(onDone); done.current = onDone
  useEffect(() => { if (disabled) setState("disabled"); else setState((s) => (s === "disabled" ? "idle" : s)) }, [disabled])
  const cleanup = useCallback(() => { clearInterval(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; ctx.current?.close().catch(() => {}); ctx.current = null; analyser.current = null }, [])
  useEffect(() => () => { cancelled.current = true; try { mr.current?.state === "recording" && mr.current.stop() } catch {} cleanup() }, [cleanup])
  const start = useCallback(async () => {
    if (state === "listening" || state === "processing" || disabled) return
    setError(""); cancelled.current = false
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError("This browser cannot record. Type your message, or attach a recording you already have."); setState("error"); return }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.current = s
      const AC = window.AudioContext || (window as any).webkitAudioContext; const c = new AC(); ctx.current = c
      const a = c.createAnalyser(); a.fftSize = 256; c.createMediaStreamSource(s).connect(a); analyser.current = a
      const rec = new MediaRecorder(s); mr.current = rec; chunks.current = []
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        const dur = Date.now() - t0.current; cleanup()
        if (cancelled.current) { setState("idle"); setMs(0); return }
        setState("processing")
        setTimeout(() => { const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" }); done.current(blob, dur, blob.type); setState("idle"); setMs(0) }, 450)
      }
      rec.start(); t0.current = Date.now(); setMs(0); setState("listening")
      timer.current = setInterval(() => { const d = Date.now() - t0.current; setMs(d); if (d >= VOICE_LIMITS.maxSeconds * 1000) rec.stop() }, 200)
    } catch (e: any) {
      cleanup(); setError(e?.name === "NotAllowedError" ? "The microphone is blocked. Allow it in your browser settings, then try again. You can also type or attach a recording." : "We could not start the microphone. Type your message or attach a recording."); setState("error")
    }
  }, [state, disabled, cleanup])
  const stop = useCallback(() => { if (mr.current?.state === "recording") mr.current.stop() }, [])
  const cancel = useCallback(() => { cancelled.current = true; if (mr.current?.state === "recording") mr.current.stop(); else { cleanup(); setState("idle") } }, [cleanup])
  const reset = useCallback(() => { setError(""); setState("idle") }, [])
  const level = useCallback(() => { const a = analyser.current; if (!a) return -1; const b = new Uint8Array(a.frequencyBinCount); a.getByteFrequencyData(b); let s = 0; for (let i = 1; i < 32; i++) s += b[i]; return Math.min(1, (s / 31 / 255) * 2.4) }, [])
  return { state, ms, error, start, stop, cancel, reset, level }
}
export type Recorder = ReturnType<typeof useRecorder>

/** Collapsed mic expands LEFT to ~280px so the mic never moves. Width animates in 200ms. */
export function VoicePill({ rec, fieldLabel, placement = "fixed", size = "L", force }: { rec: Recorder; fieldLabel: string; placement?: "fixed" | "inline"; size?: "M" | "L"; force?: VState }) {
  const pv = usePreview(); const voice = force ?? pv.voice
  const st: VState = voice !== "auto" ? voice : rec.state
  const forced = voice !== "auto"
  const open = st === "listening" || st === "processing" || st === "error"
  const h = size === "L" ? 44 : 36
  const cv = useRef<HTMLCanvasElement>(null); const hist = useRef<number[]>([]); const raf = useRef(0)
  const [simMs, setSimMs] = useState(0)
  useEffect(() => { if (!(forced && st === "listening")) return; const t = setInterval(() => setSimMs((m) => m + 200), 200); return () => clearInterval(t) }, [forced, st])
  useEffect(() => {
    if (st !== "listening") { hist.current = []; return }
    const c = cv.current; if (!c) return; const t0 = performance.now(); const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const draw = () => {
      const dpr = Math.min(2, devicePixelRatio || 1); const r = c.getBoundingClientRect(); c.width = Math.max(1, r.width * dpr); c.height = Math.max(1, r.height * dpr)
      const x = c.getContext("2d")!; x.clearRect(0, 0, c.width, c.height)
      let lv = rec.level(); if (lv < 0) { const t = (performance.now() - t0) / 1000; lv = reduce ? 0.35 : 0.12 + 0.5 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 1.7 + 1)) }
      hist.current.push(lv); const step = 4 * dpr, bw = 2 * dpr, max = Math.floor(c.width / step); if (hist.current.length > max) hist.current.shift()
      x.fillStyle = "#fff"; hist.current.forEach((v, i) => { const bh = Math.max(bw, (0.12 + 0.88 * v) * c.height); const px = c.width - (hist.current.length - i) * step; x.globalAlpha = 0.35 + 0.65 * (i / hist.current.length); x.fillRect(px, (c.height - bh) / 2, bw, bh) })
      raf.current = requestAnimationFrame(draw)
    }
    draw(); return () => cancelAnimationFrame(raf.current)
  }, [st, rec])
  const ms = forced ? simMs : rec.ms
  const status = st === "listening" ? `Recording ${clock(ms)}` : st === "processing" ? "Saving your voice note" : st === "error" ? (forced ? "Could not use the microphone" : rec.error || "Could not record") : st === "disabled" ? "Voice notes are off" : `Record a voice note for ${fieldLabel}`
  const onMic = () => { if (forced || st === "disabled") return; if (st === "listening") rec.stop(); else if (st === "error") { rec.reset(); rec.start() } else rec.start() }
  const micLabel = st === "listening" ? "Stop and save voice note" : st === "error" ? "Try the microphone again" : st === "processing" ? "Saving" : `Record voice note for ${fieldLabel}`
  const box = (
    <div role="group" aria-label={`Voice note: ${fieldLabel}`} onKeyDown={(e) => e.key === "Escape" && st === "listening" && rec.cancel()}
      className={cx("vp flex items-center justify-end rounded-voice border border-white/10 bg-primary text-primary-foreground shadow-[var(--elevation)]", placement === "inline" && "absolute right-0 top-0", st === "disabled" && "opacity-50")}
      style={{ height: h, width: open ? "min(280px, calc(100vw - 48px))" : h }}>
      <div className="flex min-w-0 shrink-0 items-center gap-2 pl-3" style={{ width: "min(280px, calc(100vw - 48px))", paddingRight: h }} aria-hidden={!open}>
        {st === "processing" ? <Spinner /> : st === "error" ? <Icon name="warn" size={16} className="shrink-0" /> : <span className="round size-2 shrink-0 animate-pulse bg-white" />}
        <span className="min-w-0 flex-1 truncate text-[12px] font-semibold leading-tight" title={status}>{st === "listening" ? `${fieldLabel} · ${clock(ms)}` : status}</span>
        {st === "listening" && <canvas ref={cv} className="h-5 w-12 shrink-0" aria-hidden="true" />}
        {(st === "listening" || st === "error") && <button type="button" tabIndex={open ? 0 : -1} aria-label={st === "listening" ? "Cancel recording" : "Close message"} onClick={() => (st === "listening" ? rec.cancel() : rec.reset())} className="hit relative grid size-7 shrink-0 place-items-center rounded-ctl hover:bg-white/15"><Icon name="x" size={14} /></button>}
      </div>
      <button type="button" onClick={onMic} disabled={st === "disabled" || st === "processing"} aria-label={micLabel} aria-pressed={st === "listening"} className="absolute right-0 top-0 grid place-items-center rounded-voice hover:bg-white/10 disabled:cursor-not-allowed" style={{ width: h, height: h }}>
        <Icon name={st === "listening" ? "stop" : st === "error" ? "refresh" : "mic"} size={size === "L" ? 20 : 16} />
      </button>
    </div>
  )
  const live = <span className="sr-only" role="status" aria-live="polite">{status}</span>
  if (placement === "inline") return <div className="relative w-full" style={{ height: h }}>{box}{live}</div>
  return (
    <div className="vp-anchor no-print">
      {st === "idle" && <p className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap border border-border bg-card px-2 py-1 text-[12px] text-muted-foreground">Voice note: {fieldLabel}</p>}
      <div className="relative" style={{ height: h, width: h }}>{box}</div>{live}
    </div>
  )
}

/** One saved voice note: play, delete, re-record (PROPOSED). */
export function VoiceNote({ rec, onDelete, onRerecord }: { rec: VoiceRec; onDelete: () => void; onRerecord?: () => void }) {
  const [playing, setPlaying] = useState(false); const a = useRef<HTMLAudioElement | null>(null); const [err, setErr] = useState("")
  useEffect(() => () => { a.current?.pause() }, [])
  const toggle = async () => {
    if (playing) { a.current?.pause(); setPlaying(false); return }
    const blob = await idbGet("voice:" + rec.id); if (!blob) { setErr("This recording is not on this device any more. Record it again."); return }
    const el = new Audio(URL.createObjectURL(blob)); a.current = el; el.onended = () => setPlaying(false); el.onerror = () => { setErr("This recording could not be played."); setPlaying(false) }; el.play().then(() => setPlaying(true)).catch(() => setErr("This recording could not be played."))
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 border border-border bg-muted px-3 py-2">
      <Button size="S" variant="secondary" icon={playing ? "pause" : "play"} onClick={toggle} aria-label={playing ? "Pause voice note" : "Play voice note"}>{playing ? "Pause" : "Play"}</Button>
      <span className="text-[12px]"><span className="font-semibold">Voice note</span> · {clock(rec.ms)} · {rec.source === "attached" ? "attached" : "recorded"}</span>
      <span className="ml-auto flex gap-1">{onRerecord && <Button size="S" variant="ghost" icon="refresh" onClick={onRerecord}>Re-record</Button>}<Button size="S" variant="ghost" icon="trash" onClick={onDelete} aria-label="Delete voice note">Delete</Button></span>
      {err && <p role="alert" className="w-full text-[12px] text-destructive">{err}</p>}
    </div>
  )
}

/** A text box that can also take a voice note: type, record, or attach a recording you already have. */
export function VoiceField({ label, value, onChange, hint, voice, onVoice, onRecord, active, rows = 4, placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; voice?: VoiceRec; onVoice: (v?: VoiceRec) => void; onRecord: () => void; active?: boolean; rows?: number; placeholder?: string }) {
  const file = useRef<HTMLInputElement>(null); const [err, setErr] = useState("")
  const attach = async (f?: File) => {
    if (!f) return; setErr("")
    if (!f.type.startsWith("audio/")) return setErr(`“${f.name}” is not a sound file. Choose an audio recording, or type your message.`)
    if (f.size > VOICE_LIMITS.maxMB * 1024 * 1024) return setErr(`“${f.name}” is ${fmtBytes(f.size)}. The limit is ${VOICE_LIMITS.maxMB} MB (placeholder). Record a shorter note.`)
    if (voice) await idbDel("voice:" + voice.id)
    const id = uid("vn"); await idbPut("voice:" + id, f); onVoice({ id, ms: 0, mime: f.type, source: "attached" })
  }
  return (
    <div>
      <Textarea label={label} hint={hint} value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button size="S" variant={active ? "primary" : "secondary"} icon="mic" onClick={onRecord} aria-label={`Record a voice note for ${label}`}>Record a voice note</Button>
        <Button size="S" variant="ghost" icon="upload" onClick={() => file.current?.click()}>Attach a recording</Button>
        <input ref={file} type="file" accept="audio/*" className="sr-only" tabIndex={-1} onChange={(e) => { attach(e.target.files?.[0]); e.target.value = "" }} />
        <span className="text-[12px] text-muted-foreground">or just type. Up to {VOICE_LIMITS.maxSeconds / 60} minutes, {VOICE_LIMITS.maxMB} MB (placeholder).</span>
      </div>
      {err && <p role="alert" className="mt-1 flex gap-1.5 text-[12px] text-destructive"><Icon name="warn" size={14} className="mt-0.5" />{err}</p>}
      {voice && <VoiceNote rec={voice} onDelete={async () => { await idbDel("voice:" + voice.id); onVoice(undefined) }} onRerecord={() => { onVoice(undefined); idbDel("voice:" + voice.id); onRecord() }} />}
    </div>
  )
}
export async function saveVoice(blob: Blob, ms: number, mime: string): Promise<VoiceRec> { const id = uid("vn"); await idbPut("voice:" + id, blob); return { id, ms, mime, source: "recorded" } }
