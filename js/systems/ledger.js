import { chapter, weather, shifts } from "../data/world.js";
import {
  dues,
  goods,
  vendors,
  change,
  tips,
  statNames,
  START,
} from "../data/economy.js";
export const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(n, max));
export const peso = (n) => "₱" + Number(n).toLocaleString("en-US");
export const free = (s) => s.cash - s.reserve;
export const left = (s, k) => dues[k][1] - s.paid[k];
export const deadline = (s, k) => s.extensions[k] || dues[k][2];
export const unpaid = (s) =>
  Object.keys(dues).reduce((a, k) => a + left(s, k), 0);
export const overdue = (s) =>
  Object.keys(dues).filter((k) => left(s, k) && s.day > deadline(s, k));
export const debt = (s) =>
  s.loan + overdue(s).reduce((a, k) => a + left(s, k), 0);
export const food = (s) =>
  Math.min(s.stock.rice, s.stock.meal + s.stock.veg + s.stock.eggs);
export const expected = (s) =>
  Object.entries(tips).reduce((t, [d, v]) => t + (d > s.day ? v : 0), 0) +
  (s.flags.returned ? 0 : 27);
export const stability = (s) =>
  clamp(
    Math.round(
      (s.health + s.bond + s.school + (100 - s.stress) + (100 - s.tired)) / 5 +
        (Math.min(4, food(s)) - 2) * 4 -
        debt(s) / 120 -
        (unpaid(s) > free(s) ? 7 : 0),
    ),
  );
export function initMoney() {
  return {
    cash: START,
    reserve: 0,
    loan: 0,
    paid: Object.fromEntries(Object.keys(dues).map((k) => [k, 0])),
    extensions: {},
    stock: {
      rice: 5,
      eggs: 3,
      veg: 2,
      oil: 3,
      water: 4,
      meal: 1,
      fare: 0,
      soap: 2,
      medicine: 0,
      supplies: 0,
    },
    ledger: [
      {
        d: 1,
        t: 360,
        why: "Payday • household envelope",
        cash: START,
        balance: START,
        reserve: 0,
        debt: 0,
        items: {},
      },
    ],
    health: 80,
    school: 55,
    bond: 65,
    stress: 30,
    tired: 15,
    hunger: 22,
    performance: 60,
  };
}
export function price(s, v, k, half = false) {
  let n =
    goods[k][2] + (change[chapter(s.day).n - 1][k] || 0) + vendors[v][1][k];
  if (s.flags["7x"] === 0 && v === "noel" && k === "veg") n -= 5;
  if (s.flags["8a"] === 0 && v === "coop" && k === "rice") n -= 4;
  return half ? Math.ceil(n / goods[k][3]) : n;
}
export function basketCost(s, v, cart) {
  let cash = 0,
    items = {};
  for (let [id, count] of Object.entries(cart)) {
    const [k, part] = id.split(".");
    if (
      !Object.hasOwn(vendors[v][1], k) ||
      !Number.isInteger(count) ||
      count < 0 ||
      count > 30
    )
      return null;
    cash -= count * price(s, v, k, !!part);
    items[k] = (items[k] || 0) + count * (part ? 1 : goods[k][3]);
  }
  return { cash, items, minutes: 10 };
}
export function cost(s, fx) {
  return (
    Math.min(fx.part ?? Infinity, fx.bill ? left(s, fx.bill) : 0) -
    (fx.cash || 0) -
    (fx.loan || 0)
  );
}
export function blocked(s, f = {}) {
  if (f.bill && left(s, f.bill) <= 0) return "Already paid";
  if (f.extend && (!left(s, f.extend) || s.extensions[f.extend]))
    return "Not needed";
  if (f.reserve && s.reserve + f.reserve < 0) return "Not in reserve";
  if (f.loan > 0 && s.flags.advance) return "Advance used";
  if (f.loan < 0 && -f.loan > s.loan) return "Nothing to repay";
  if (cost(s, f) + (f.reserve || 0) > free(s))
    return "Not enough available cash";
  for (let [k, n] of Object.entries(f.items || {}))
    if (!(k in s.stock) || s.stock[k] + n < 0)
      return "Missing " + (goods[k]?.[0] || k);
  return "";
}
export function summary(s, fx = {}) {
  let bits = [];
  const n = cost(s, fx);
  if (n) bits.push((n < 0 ? "+" : "−") + peso(Math.abs(n)));
  if (fx.reserve)
    bits.push(
      (fx.reserve > 0 ? "Set aside " : "Release ") + peso(Math.abs(fx.reserve)),
    );
  if (fx.loan) bits.push(fx.loan > 0 ? "Advance" : "Repay");
  if (fx.extend) bits.push("4 extra days");
  for (let [k, v] of Object.entries(fx.items || {}))
    if (v) bits.push(`${v > 0 ? "+" : ""}${v} ${goods[k][0].toLowerCase()}`);
  if (fx.minutes)
    bits.push(
      fx.minutes >= 60
        ? `${Math.floor(fx.minutes / 60)}h${fx.minutes % 60 ? ` ${fx.minutes % 60}m` : ""}`
        : fx.minutes + " min",
    );
  for (let [k, name] of Object.entries(statNames))
    if (fx[k]) bits.push(name + " " + (fx[k] > 0 ? "+" : "") + fx[k]);
  return bits.join(" · ");
}
export function tick(s, n) {
  if (!n) return;
  const next = Math.min(1430, s.clock + n);
  const h = Math.floor(next / 60) - Math.floor(s.clock / 60);
  s.hunger = clamp(s.hunger + h * 3);
  s.tired = clamp(s.tired + h);
  s.clock = next;
}
// A single atomic transaction path for story choices, meals, bills, income and shops.
export function apply(s, fx = {}, why, who) {
  const error = blocked(s, fx);
  if (error) throw new Error(why + ": " + error);
  const amount = -cost(s, fx) || 0,
    items = fx.items || {};
  if (!Number.isSafeInteger(amount))
    throw new Error("Amounts must be whole pesos");
  if (fx.bill)
    s.paid[fx.bill] += Math.min(fx.part ?? Infinity, left(s, fx.bill));
  if (fx.extend)
    s.extensions[fx.extend] = Math.max(s.day, deadline(s, fx.extend)) + 4;
  if (fx.loan) {
    s.loan += fx.loan;
    s.flags.advance = 1;
  }
  s.cash += amount;
  s.reserve += fx.reserve || 0;
  for (let [k, v] of Object.entries(items)) s.stock[k] += v;
  if (
    amount ||
    fx.loan ||
    fx.reserve ||
    fx.extend ||
    Object.values(items).some(Boolean)
  )
    s.ledger.push({
      d: s.day,
      t: s.clock,
      why,
      cash: amount,
      balance: s.cash,
      reserve: s.reserve,
      debt: debt(s),
      items,
    });
  tick(s, fx.minutes);
  for (const k of Object.keys(statNames)) if (fx[k]) s[k] = clamp(s[k] + fx[k]);
  if (fx.tag) s.flags[fx.tag] = true;
  const rel = s.rel?.[who];
  if (rel) {
    for (let k of ["affection", "trust", "respect", "conflict"])
      if (fx[k]) rel[k] = clamp(rel[k] + fx[k]);
    if (fx.promise) rel.promises.push({ day: s.day, text: fx.promise });
  }
  return amount;
}
export const sideDish = (s) => ["veg", "eggs", "meal"].find((k) => s.stock[k]);
export function dinner(s) {
  if (s.daily.meal) return "The family meal is packed.";
  const rice = s.stock.rice > 0,
    side = sideDish(s),
    water = s.stock.water > 0,
    items = {};
  if (rice) items.rice = -1;
  if (side) items[side] = -1;
  if (water) items.water = -1;
  const ok = rice && side;
  let txt = ok
    ? "Rice and " + goods[side][0].toLowerCase()
    : rice
      ? "Lugaw, no ulam"
      : side
        ? "Shared " + goods[side][0].toLowerCase() + " without rice"
        : "Soup from the community kitchen";
  apply(
    s,
    {
      items,
      health: (ok ? 1 : -3) - (water ? 0 : 1),
      hunger: ok ? -45 : -18,
      stress: ok ? -1 : 4,
    },
    "Family meal • " + txt,
  );
  return txt + (water ? "" : " · bought no refill, boiled tap water");
}
export function trip(s, to, kind) {
  const rain = weather(s.day),
    heavy = rain === "Downpour",
    wet = rain === "Showers" || heavy;
  const slow = s.tired > 82 || s.hunger > 86 ? 10 : 0;
  if (kind === "jeep")
    return {
      cash: s.stock.fare ? 0 : -13,
      items: s.stock.fare ? { fare: -1 } : {},
      minutes: heavy ? 47 : wet ? 35 : 22,
      tired: 3,
      stress: heavy ? 2 : 0,
    };
  if (kind === "trike")
    return { cash: -42, minutes: heavy ? 24 : 15, tired: 1 };
  if (kind === "short") return { minutes: 18 + slow, tired: wet ? 8 : 4 };
  if (kind === "inside") return { minutes: 2 };
  return {
    minutes: (heavy ? 76 : wet ? 62 : 48) + slow,
    tired: heavy ? 18 : wet ? 13 : 10,
    stress: heavy ? 4 : 0,
    hunger: 4,
  };
}
export function wage(s) {
  const late = s.clock > (s.flags.flex && s.day === 20 ? 720 : 540),
    unwell = s.health < 45 || s.hunger > 70 || s.tired >= 70,
    skilled = s.performance >= 75;
  const cash = 36 + (late ? 0 : 16) + (unwell ? 0 : 12) + (skilled ? 10 : 0);
  return {
    cash,
    minutes: 240,
    tired: 23,
    stress: unwell ? 6 : 2,
    performance: (late ? -3 : 3) + (unwell ? -4 : 1),
  };
}
export const shiftAvailable = (s) =>
  shifts.includes(s.day) && !s.daily.shift && s.clock <= 960;
