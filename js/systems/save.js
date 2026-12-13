import { places, chapter } from "../data/world.js";
import { goods, dues } from "../data/economy.js";
import { scenes } from "../data/scenes.js";
import { newGame, copy } from "../engine/simulation.js";
// Compact autosaves, a last-known-good backup and an independent checkpoint archive.
// LocalStorage is synchronous at decision boundaries. IndexedDB holds the larger chapter archive.
const prefix = "buhay.v2.",
  temp = new Map();
export let volatile = false;
try {
  localStorage.setItem(prefix + "test", "1");
  localStorage.removeItem(prefix + "test");
} catch {
  volatile = true;
}
function get(key) {
  try {
    return temp.has(key) ? temp.get(key) : localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}
function set(key, v) {
  try {
    if (v === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, v);
    temp.delete(key);
    return true;
  } catch {
    volatile = true;
    temp.set(key, v);
    return false;
  }
}
export function read(key, fallback = null) {
  try {
    let v = JSON.parse(get(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
export const write = (key, obj) => set(key, JSON.stringify(obj));
export function valid(s) {
  return (
    !!s &&
    s.schema === 2 &&
    Number.isInteger(s.day) &&
    chapter(s.day) &&
    [0, 1, 2].includes(s.step) &&
    Object.hasOwn(places, s.loc) &&
    Number.isFinite(s.x) &&
    Number.isFinite(s.y) &&
    [
      s.clock,
      s.cash,
      s.reserve,
      s.loan,
      ...Object.keys(goods).map((k) => s.stock?.[k]),
    ].every((n) => Number.isInteger(n) && n >= 0) &&
    s.reserve <= s.cash &&
    s.clock < 1440 &&
    [
      "health",
      "school",
      "bond",
      "stress",
      "tired",
      "hunger",
      "performance",
    ].every((k) => s[k] >= 0 && s[k] <= 100) &&
    Object.keys(dues).every(
      (k) =>
        Number.isInteger(s.paid?.[k]) &&
        s.paid[k] >= 0 &&
        s.paid[k] <= dues[k][1],
    ) &&
    [
      "mail",
      "history",
      "ledger",
      "journal",
      "decisions",
      "calls",
      "notices",
    ].every((k) => Array.isArray(s[k])) &&
    [
      "flags",
      "rel",
      "daily",
      "progress",
      "solved",
      "done",
      "found",
      "extensions",
      "visited",
    ].every((k) => s[k] && typeof s[k] === "object") &&
    s.rel.l?.seen &&
    s.solved.tiles &&
    (!s.ending || ["keep", "loss"].includes(s.ending)) &&
    (!s.active ||
      (s.active.lines?.[s.active.index]?.length === 3 &&
        Array.isArray(s.active.options))) &&
    (!s.inbound || scenes[s.inbound]) &&
    s.ledger.at(-1)?.balance === s.cash
  );
}
function checksum(str) {
  let v = 2166136261;
  for (let i = 0; i < str.length; i++) {
    v = Math.imul(v ^ str.charCodeAt(i), 16777619);
  }
  return (v >>> 0).toString(36);
}
function decode(str) {
  if (!str) return null;
  try {
    let e = JSON.parse(str);
    if (e.version === 1 && e.data) {
      const f = newGame();
      e.data = {
        ...f,
        ...e.data,
        schema: 2,
        stock: { ...f.stock, ...e.data.stock },
        rel: { ...f.rel, ...e.data.rel },
      };
    } else if (e.version !== 2 || e.hash !== checksum(JSON.stringify(e.data)))
      return null;
    if (!valid(e.data)) return null;
    return e;
  } catch {
    return null;
  }
}
// A portable copy of every slot, settings and unlocks, so clearing browser data
// or moving to another phone does not mean losing the month.
export const exportKeys = [
  "slotauto",
  "slot1",
  "slot2",
  "slot3",
  "badges",
  "endings",
  "settings",
  "open.1",
  "open.2",
  "open.3",
  "open.4",
  "open.5",
  "open.6",
  "open.7",
];
export function exportAll() {
  const data = {};
  for (const key of exportKeys) {
    const raw = get(key);
    if (raw != null) {
      try {
        data[key] = JSON.parse(raw);
      } catch {}
    }
  }
  return {
    app: "buhay",
    kind: "save-export",
    version: 2,
    exported: new Date().toISOString(),
    data,
  };
}
export function importAll(text) {
  let pack;
  try {
    pack = JSON.parse(text);
  } catch {
    return { error: "That file is not readable JSON." };
  }
  if (!pack || pack.app !== "buhay" || pack.kind !== "save-export")
    return { error: "That is not a BUHAY save file." };
  if (!pack.version || pack.version > 2)
    return { error: "That save comes from a newer version of the game." };
  const data = pack.data && typeof pack.data === "object" ? pack.data : null;
  if (!data) return { error: "The file has no save data." };
  let slots = 0,
    skipped = 0;
  for (const [key, value] of Object.entries(data)) {
    if (!exportKeys.includes(key)) {
      skipped++;
      continue;
    }
    if (key.startsWith("slot")) {
      const state = value?.data ?? value;
      if (!valid(state)) {
        skipped++;
        continue;
      }
      const str = JSON.stringify(state);
      set(
        key,
        `{"version":2,"stamp":${Date.now()},"hash":"${checksum(str)}","data":${str}}`,
      );
      slots++;
    } else {
      set(key, JSON.stringify(value));
    }
  }
  return skipped && !slots
    ? { error: "No valid save slots were found in that file." }
    : { slots, skipped, stamp: pack.exported };
}
export function load(key) {
  let raw = get(key),
    e = decode(raw);
  if (e) return e;
  let last = decode(get(key + ".bak"));
  if (last) return { ...last, recovered: true };
  return raw || get(key + ".bak") ? { error: true } : null;
}
export function save(key, s) {
  if (!valid(s)) throw Error("Invalid state; keeping previous snapshot");
  const str = JSON.stringify(s),
    raw = get(key);
  if (decode(raw)) set(key + ".bak", raw);
  return set(
    key,
    `{"version":2,"stamp":${Date.now()},"hash":"${checksum(str)}","data":${str}}`,
  );
}
export const remove = (key) => {
  set(key, null);
  set(key + ".bak", null);
};
let db;
function archiveDB() {
  if (db) return db;
  return (db = new Promise((res, rej) => {
    const q = indexedDB.open("BuhayArchives", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("chapters");
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
    q.onblocked = () => rej(Error("blocked"));
  }));
}
const cache = new Map();
export async function checkpoint(s) {
  const snap = copy(s),
    k = chapter(s.day).n;
  cache.set(k, snap);
  try {
    let store = await archiveDB();
    await new Promise((resolve, reject) => {
      let t = store.transaction("chapters", "readwrite");
      t.objectStore("chapters").put(snap, k);
      t.oncomplete = resolve;
      t.onabort = reject;
    });
    write("open." + k, true);
  } catch {
    save("chapter" + k, snap);
    write("open." + k, true);
  }
}
export async function recall(n) {
  if (cache.has(n)) return copy(cache.get(n));
  try {
    let db = await archiveDB(),
      get = db.transaction("chapters").objectStore("chapters").get(n);
    let s = await new Promise((res, rej) => {
      get.onsuccess = () => res(get.result);
      get.onerror = rej;
    });
    if (valid(s)) return s;
  } catch {}
  return load("chapter" + n)?.data;
}
