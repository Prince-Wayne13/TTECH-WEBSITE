import { useSyncExternalStore } from "react"

/** Tiny external store. Optional localStorage persistence (survives refresh). */
export function createStore<T extends object>(init: T, persistKey?: string) {
  let state: T = init
  if (persistKey) {
    try { const raw = localStorage.getItem(persistKey); if (raw) state = { ...init, ...JSON.parse(raw) } } catch {}
  }
  const subs = new Set<() => void>()
  const save = () => { if (persistKey) { try { localStorage.setItem(persistKey, JSON.stringify(state)) } catch {} } }
  return {
    get: () => state,
    set(next: Partial<T> | ((s: T) => Partial<T>)) {
      state = { ...state, ...(typeof next === "function" ? next(state) : next) }
      save(); subs.forEach((f) => f())
    },
    subscribe(f: () => void) { subs.add(f); return () => subs.delete(f) },
    persistKey,
  }
}
export type Store<T extends object> = ReturnType<typeof createStore<T>>
export const useStore = <T extends object>(s: Store<T>): T => useSyncExternalStore(s.subscribe, s.get, s.get)
