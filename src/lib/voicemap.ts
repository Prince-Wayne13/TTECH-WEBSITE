import type { VoiceMap, VoiceRec } from "../data/contract"
/** Older drafts kept one note per box. Always read notes through these helpers. */
export type Totals = { ms: number; count: number }
export const notesOf = (m: VoiceMap | undefined, key: string): VoiceRec[] => { const v = m?.[key]; return Array.isArray(v) ? v : v ? [v] : [] }
export const voiceNotes = (m?: VoiceMap): VoiceRec[] => Object.keys(m ?? {}).flatMap((k) => notesOf(m, k))
export const voiceTotals = (m?: VoiceMap): Totals => { const all = voiceNotes(m); return { ms: all.reduce((a, n) => a + (n.ms || 0), 0), count: all.length } }
