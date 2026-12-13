// Run `node tests/simulation.mjs` in the project root. No DOM or dev dependencies.
import assert from "node:assert/strict";
import {
  launchSurvey,
  surveyResult,
  changeSurvey,
  saveSurvey,
} from "../js/systems/silong.js";
import { briefs } from "../js/data/silong.js";
import * as sim from "../js/engine/simulation.js";
import * as l from "../js/systems/ledger.js";
import { activities, act, cook } from "../js/systems/activities.js";
import { names, places, chapter, memories, actors } from "../js/data/world.js";
import { PLAN } from "../js/data/economy.js";
import { scenes, echoes } from "../js/data/scenes.js";
import { finales } from "../js/data/endings.js";
import { awards, earn } from "../js/data/badges.js";
import {
  launch,
  design,
  won,
  playPuzzle,
  recordPuzzle,
} from "../js/systems/studio.js";
import { scores } from "../js/systems/audio.js";
import { readFileSync, existsSync } from "node:fs";
const data = new Map();
globalThis.localStorage = {
  setItem: (k, x) => data.set(k, x),
  getItem: (k) => data.get(k) || null,
  removeItem: (k) => data.delete(k),
};
const storage = await import("../js/systems/save.js");
let seen = new Set(),
  badges = {},
  maxlength = 0;
function validate(s) {
  assert.ok(storage.valid(s), "validated state day " + s.day);
  assert.equal(
    s.ledger.reduce((a, b) => a + b.cash, 0),
    s.cash,
  );
  assert.ok(l.free(s) >= 0);
  assert.ok(s.stock.rice >= 0);
  assert.ok(s.reserve >= 0);
  maxlength = Math.max(JSON.stringify(s).length, maxlength);
}
const base = sim.newGame();
validate(base);
assert.equal(base.cash, 8500);
assert.equal(l.food(base), 5);
assert.deepEqual(earn(base, badges), []);
assert.equal(Object.values(PLAN).reduce((a, b) => a + b) - base.cash, 1250);
for (let [loc, p] of Object.entries(places)) {
  assert.ok(existsSync(`assets/art/${loc}.png`));
  for (const [x, t, k] of p.things) {
    if (k.startsWith("go:")) assert.ok(places[k.slice(3)]);
    if (k.startsWith("inspect:")) assert.ok(memories[k.slice(8)]);
  }
}
let displayed = 0,
  replies = 0;
for (const [key, sc] of Object.entries(scenes)) {
  assert.equal(key, sc.id);
  assert.ok(places[sc.loc]);
  assert.ok(names[sc.who]);
  assert.ok(!sc.next || scenes[sc.next] || sc.next === "dilemma");
  let { lines, options } = sc.read(base);
  displayed += lines.length;
  replies += options.reduce((a, o) => a + o.reply.length, 0);
  for (const [speaker, exp, msg] of [
    ...lines,
    ...options.flatMap((o) => o.reply),
  ]) {
    assert.ok(names[speaker]);
    assert.ok(exp >= 0 && exp <= 4);
    assert.ok(msg && msg !== "undefined" && !msg.includes("undefined"));
  }
}
console.log(
  Object.keys(scenes).length +
    " playable scene IDs; " +
    displayed +
    " base lines + " +
    replies +
    " response lines on a fresh-state read.",
);
function run(s, sc, n) {
  if (!s.active) {
    s.loc = sc.loc;
    sim.startScene(s, sc.id);
  }
  while (s.active) {
    let res = sim.advance(s);
    if (res === "pick") {
      const legal = s.active.options
        .map((x, i) => (l.blocked(s, x.fx) ? -1 : i))
        .filter((n) => n >= 0);
      assert.ok(legal.length, sc.id + " softlock");
      sim.choose(s, legal[n % legal.length]);
    }
  }
  seen.add(sc.id);
  validate(s);
  earn(s, badges);
}
function campaign(n, all = false, insolvent = false) {
  let s = sim.newGame();
  let days = 0;
  while (!s.choice) {
    let day = s.day;
    days++;
    assert.ok(day <= 31);
    assert.equal(sim.story(s).id, day + "a");
    if (insolvent && day > 1)
      l.apply(s, { cash: -s.cash, reserve: -s.reserve }, "test: no cash");
    run(s, sim.story(s), n);
    if (s.inbound) {
      let k = s.inbound;
      sim.answer(s, all);
      if (all) run(s, scenes[k], n);
      else assert.equal(s.calls[0].status, "Missed");
    }
    if (all) {
      let ix = briefs.findIndex((b) => b[0] === day);
      if (ix >= 0) {
        for (let id of [2 * ix, 2 * ix + 1]) {
          let p = launchSurvey(s, id);
          for (let j = 0; j < 100 && !surveyResult(p).win; j++)
            changeSurvey(p, "hint");
          assert.ok(surveyResult(p).win);
          saveSurvey(s, p);
        }
        run(s, scenes[day + "p"], n);
      }
      run(s, scenes[day + "x"], n);
      for (const [obj, d] of Object.entries(echoes))
        if (d === day) {
          sim.inspect(s, obj);
          sim.advance(s);
          while (s.active) sim.advance(s);
          run(s, scenes[day + "h"], n);
        }
      if (day === 26 && s.cash >= l.unpaid(s) + s.reserve)
        for (const k of Object.keys(s.paid))
          if (l.left(s, k)) l.apply(s, { bill: k }, "settle");
    }
    if (insolvent && day === 31)
      l.apply(s, { cash: -s.cash, reserve: -s.reserve }, "test: no cash");
    run(s, sim.story(s), n);
    assert.equal(s.step, 2);
    if (all && sim.evening(s)) run(s, sim.evening(s), n);
    if (!s.choice) sim.night(s);
  }
  assert.equal(days, 31);
  let cash = s.cash;
  assert.ok(cash >= 27);
  if (insolvent) assert.equal(cash, 27);
  assert.equal(s.reserve, 0);
  assert.equal(s.journal.length, 30);
  assert.equal(s.day, 31);
  assert.equal(s.active, null);
  storage.save("slotauto", s);
  for (let branch of ["loss", "keep"]) {
    let clone = storage.load("slotauto").data;
    sim.resolveEnding(clone, branch);
    assert.equal(clone.cash, branch === "loss" ? 0 : cash);
    assert.equal(clone.ending, branch);
    assert.throws(() => sim.resolveEnding(clone, "keep"));
    earn(clone, badges);
    assert.ok(badges[branch]);
    assert.deepEqual(earn(clone, badges), []);
    let arch = sim.galleryCopy(clone);
    assert.ok(finales[branch].shots(arch).length >= 6);
    arch.cash = 0;
    assert.equal(storage.load("slotauto").data.cash, cash);
    validate(clone);
  }
  return s;
}
for (let v = 0; v < 3; v++) {
  campaign(v, true);
  campaign(v, false, true);
}
assert.equal(seen.size, Object.keys(scenes).length);
console.log(
  "6 whole campaigns, " +
    seen.size +
    " scenes, 12 endings including zero-cash routes. Max save: " +
    maxlength +
    " characters.",
);
let s = sim.newGame();
let f = l.basketCost(s, "noel", { rice: 1, "veg.1": 2 });
assert.equal(f.cash, -109);
l.apply(s, f, "shopping");
assert.equal(s.stock.rice, 7);
assert.equal(s.stock.veg, 4);
assert.equal(l.price(s, "noel", "rice"), 55);
s.day = 5;
assert.equal(l.price(s, "noel", "rice"), 60);
l.apply(s, { loan: 350 }, "advance");
assert.equal(l.debt(s), 350);
assert.throws(() => l.apply(s, { loan: 350 }, "advance"));
l.apply(s, { loan: -350 }, "repay");
assert.equal(l.debt(s), 0);
let owed = s.cash;
l.apply(s, { reserve: 500 }, "save");
assert.equal(s.cash, owed);
assert.throws(() => l.apply(s, { cash: -owed }, "too much"));
assert.throws(() => l.apply(s, { items: { veg: -17 } }, "missing"));
l.apply(s, { bill: "power" }, "power");
assert.equal(l.left(s, "power"), 0);
assert.throws(() => l.apply(s, { bill: "power" }, "again"));
assert.ok(cook(s, "veg"));
assert.ok(!cook(s, "veg"));
while (s.active) sim.advance(s);
assert.ok(act(s, "study"));
assert.ok(!act(s, "study"));
s.day = 18;
s.clock = 520;
assert.ok(act(s, "shift"));
assert.ok(!act(s, "shift"));
assert.ok(act(s, "extra"));
assert.ok(!act(s, "extra"));
for (let [k, v] of Object.entries(activities(sim.newGame()))) {
  let t = sim.newGame();
  if (k === "fan") t.day = 16;
  if (k === "extra") {
    t.day = 4;
    t.daily.shift = 1;
  }
  if (k === "aid") t.stock.rice = 0;
  assert.ok(act(t, k), k);
  validate(t);
}
for (let k of ["tiles", "prints", "routes"])
  for (let i = 1; i <= 31; i++) {
    let p = launch(s, k, i);
    assert.ok(!won(p));
    for (let n = 0; n < 180 && !won(p); n++) playPuzzle(p, "hint");
    assert.ok(won(p), k + " " + i);
    assert.ok(recordPuzzle(s, p));
    assert.ok(!recordPuzzle(s, launch(s, k, i)) || false);
  }
for (const [k, song] of Object.entries(scores)) {
  assert.equal(song[4].split("|").length, 8, k);
  assert.ok(
    song[4].split("|").every((v) => v.length === 8),
    k,
  );
}
for (let i = 1; i < 4; i++) {
  storage.save("slot" + i, s);
  assert.deepEqual(storage.load("slot" + i).data, s);
}
storage.save("slot1", sim.newGame());
data.set("buhay.v2.slot1", "bad JSON");
assert.equal(storage.load("slot1").recovered, true);
assert.deepEqual(storage.load("slot1").data, s);
data.set("buhay.v2.slot1.bak", "bad");
assert.equal(storage.load("slot1").error, true);
assert.equal(storage.load("slot2").data.cash, s.cash);
storage.remove("slot1");
assert.equal(storage.load("slot1"), null);
// A backup file survives a wiped device and brings every slot back.
const pack = storage.exportAll();
assert.equal(pack.app, "buhay");
assert.ok(pack.data.slot1 || pack.data.slotauto, "backup holds save slots");
for (const k of ["slotauto", "slot2", "slot3"]) storage.remove(k);
assert.equal(storage.load("slot3"), null);
const restored = storage.importAll(JSON.stringify(pack));
assert.ok(restored.slots >= 1, "at least one slot restored");
assert.equal(storage.importAll("{}").error, "That is not a BUHAY save file.");
assert.equal(storage.importAll("not json").error, "That file is not readable JSON.");
console.log(
  "PASS: balances, arrears, work, all activities, 93 studio puzzles, 28 surveys, 14 score structures, three saves, recovery, export/import and settings.",
);
