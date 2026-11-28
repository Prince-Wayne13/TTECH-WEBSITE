// Files and voice recordings go to IndexedDB so a refresh or a closed pop-up never loses them.
const DB = "ttech-files", STORE = "blobs"
const open = () => new Promise<IDBDatabase>((res, rej) => {
  if (!("indexedDB" in window)) return rej(new Error("no idb"))
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => r.result.createObjectStore(STORE)
  r.onsuccess = () => res(r.result)
  r.onerror = () => rej(r.error)
})
export async function idbPut(key: string, blob: Blob) { try { const db = await open(); await new Promise<void>((res, rej) => { const t = db.transaction(STORE, "readwrite"); t.objectStore(STORE).put(blob, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error) }) } catch {} }
export async function idbGet(key: string): Promise<Blob | undefined> { try { const db = await open(); return await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error) }) } catch { return undefined } }
export async function idbDel(key: string) { try { const db = await open(); await new Promise<void>((res) => { const t = db.transaction(STORE, "readwrite"); t.objectStore(STORE).delete(key); t.oncomplete = () => res() }) } catch {} }
