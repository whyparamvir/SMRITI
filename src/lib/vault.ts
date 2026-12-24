/** Recordings live in this browser only. IndexedDB, because sound is too big for localStorage. */
const NAME = "smriti";
const STORE = "sound";

let opened: Promise<IDBDatabase> | null = null;
const open = () =>
  (opened ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }).catch((e) => {
    opened = null;
    throw e;
  }));

async function run<T>(mode: IDBTransactionMode, ask: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction(STORE, mode);
    const r = ask(t.objectStore(STORE));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}

export const vault = {
  get: <T>(key: string): Promise<T | undefined> => run("readonly", (s) => s.get(key) as IDBRequest<T>).catch(() => undefined),
  put: (key: string, value: unknown) => run("readwrite", (s) => s.put(value, key)),
  /** Removes everything stored under a prefix. */
  drop: (prefix: string) => run("readwrite", (s) => s.delete(IDBKeyRange.bound(prefix, prefix + "\uffff"))).catch(() => undefined),
};
