// The game simulation is synchronous and serializable. Time never advances during a menu or on a wall-clock timer.
import {
  names,
  actors,
  chapter,
  people,
  places,
  memories,
  shifts,
  events,
} from "../data/world.js";
import { dues, tips } from "../data/economy.js";
import { scenes, lines, parse, echoes } from "../data/scenes.js";
import { messages, notes, smallTalk, ask } from "../data/phone.js";
import { finalChoices, finales } from "../data/endings.js";
import {
  apply,
  blocked,
  initMoney,
  food,
  left,
  peso,
  deadline,
  overdue,
  stability,
  debt,
  summary,
  trip,
  dinner,
} from "../systems/ledger.js";
export const copy = (x) => JSON.parse(JSON.stringify(x));
export const now = (s) => ({ d: s.day, t: s.clock });
export const story = (s) =>
  s.step < 2 ? scenes[s.day + (s.step === 0 ? "a" : "b")] : null;
export const optional = (s) =>
  Object.values(scenes).filter(
    (x) =>
      x.kind === "x" &&
      x.day <= s.day &&
      !s.done[x.id] &&
      x.chapter === chapter(s.day).n,
  );
export const secrets = (s) =>
  Object.entries(echoes)
    .filter(([k, d]) => s.found[k] && d <= s.day && !s.done[d + "h"])
    .map(([, d]) => scenes[d + "h"]);
export const walkThroughs = (s) =>
  Object.values(scenes).filter(
    (z) => z.kind === "p" && s.flags["site" + z.day] && !s.done[z.id],
  );
export const evening = (s) =>
  s.step === 2 && !s.done[s.day + "e"] ? scenes[s.day + "e"] : null;
export const available = (s) =>
  [
    story(s),
    evening(s),
    ...walkThroughs(s),
    ...optional(s),
    ...secrets(s),
  ].filter(Boolean);
export function notify(s, text, app = "journal") {
  s.notices.unshift({ ...now(s), text, app, read: false });
  if (s.notices.length > 100) s.notices.pop();
}
export function sms(s, who, text, mine = false) {
  s.mail.push({ ...now(s), who, text, mine, read: mine });
}
export function checkIn(s, who, call = false) {
  const key = "ask" + who;
  if (!people.includes(who) || s.daily[key]) return false;
  s.daily[key] = 1;
  const [q, r] = ask[who];
  if (call) {
    s.calls.unshift({ ...now(s), who, status: "Outgoing", secs: 24 });
    startTalk(
      s,
      "out" + s.day + who,
      who,
      "On the line",
      `m:${q}|${who}:${r(s)}`,
    );
  } else {
    sms(s, who, q, true);
    sms(s, who, r(s));
  }
  return true;
}
export function newGame() {
  const s = {
    schema: 2,
    day: 1,
    step: 0,
    clock: 360,
    loc: "home",
    x: 321,
    y: 316,
    ...initMoney(),
    flags: {},
    daily: {},
    done: {},
    found: {},
    solved: { tiles: {}, routes: {}, prints: {} },
    progress: {},
    plans: {},
    bags: 0,
    calls: [],
    mail: [],
    notices: [],
    decisions: [],
    journal: [],
    history: [],
    rel: {},
    active: null,
    inbound: null,
    choice: false,
    ending: null,
    visited: { home: 1 },
    alarm: null,
    meals: 0,
    workDays: 0,
  };
  actors.forEach(
    (k, i) =>
      (s.rel[k] = {
        trust: [50, 51, 48, 48, 38, 43, 40, 35, 36, 35][i],
        affection: [50, 70, 65, 50, 25, 40, 26, 30, 30, 30][i],
        respect: 48,
        conflict: 0,
        promises: [],
        seen: [],
        talks: 0,
      }),
  );
  morning(s);
  return s;
}
function morning(s) {
  s.daily = {};
  s.step = 0;
  s.bags = 0;
  s.loc = "home";
  s.x = 296;
  s.y = 318;
  s.clock = 360;
  s.alarm = null;
  if (tips[s.day]) apply(s, { cash: tips[s.day] }, "Ana • share of tips");
  const [who, text] = messages[s.day];
  sms(s, who, typeof text === "function" ? text(s) : text);
  if (shifts.includes(s.day))
    notify(s, "Tinta • 9 AM shift; latest start 4 PM.", "calendar");
  if (events[s.day]) notify(s, events[s.day], "calendar");
  for (let k of Object.keys(dues))
    if (deadline(s, k) === s.day && left(s, k))
      notify(s, `${dues[k][0]} • ${peso(left(s, k))} due today.`, "bills");
  for (let k of overdue(s))
    if (deadline(s, k) === s.day - 1)
      notify(s, `${dues[k][0]} carried forward as arrears.`, "bills");
  if (food(s) < 2) notify(s, "Check the pantry before dinner.", "inventory");
}
export function patchClock(s) {
  if (s.alarm && s.clock >= s.alarm) {
    notify(s, "Personal reminder • check your plans.", "reminders");
    s.alarm = null;
    return true;
  }
}
export function night(s) {
  if (s.step !== 2 || s.day >= 31 || s.active || s.inbound)
    throw Error("Finish today’s story first.");
  const menu = dinner(s),
    late = Math.max(0, Math.floor((s.clock - 1290) / 12)),
    arrears = overdue(s),
    hard = stability(s) < 43;
  apply(
    s,
    {
      health: (s.day >= 19 && s.day <= 21 ? -6 : 0) + (s.tired > 85 ? -2 : 0),
      tired: -52 + late + (s.flags["15b"] === 1 && !s.flags.fanFixed ? 4 : 0),
      hunger: 8,
      stress: arrears.length * 2 + (hard ? 3 : 0) - (s.bond >= 68 ? 6 : 3),
      school: s.hunger > 72 ? -1 : 0,
    },
    "Sleep",
  );
  const last = s.decisions.filter((x) => x.d === s.day && x.main).at(-1);
  s.journal.push({
    ...now(s),
    text: notes[s.day],
    end: last?.title || "",
    menu,
    missed: shifts.includes(s.day) && !s.daily.shift,
    cash: s.cash,
    debt: debt(s),
    balance: stability(s),
  });
  s.day++;
  morning(s);
}
export function moveTo(s, loc, mode) {
  if (!Object.hasOwn(places, loc)) throw Error("Unknown location");
  if (loc === s.loc) return;
  const paid = mode === "jeep";
  apply(
    s,
    trip(s, loc, mode),
    `${mode === "jeep" ? "Jeepney" : mode === "trike" ? "Tricycle" : "On foot"} • ${places[loc].title}`,
  );
  if (paid) s.flags.ride = true;
  if (mode === "walk") s.flags.walk = true;
  if (places[loc].group === 0 && s.bags) {
    s.bags = 0;
    notify(s, "Groceries put away at home.", "inventory");
  }
  s.loc = loc;
  s.x = loc === "home" ? 115 : loc === "jeep" ? 320 : 120;
  s.y = Math.max(316, places[loc].floor + 8);
  s.visited[loc] = 1;
}
export function talk(s, a) {
  const id = "talk" + a;
  s.daily[id] = 1;
  let speech =
    smallTalk[a]?.[chapter(s.day).n - 1] ||
    {
      b: "Pag may dulo ka nang gustong marinig, doon mo malalaman kung saan magsisimula.",
      n: "May nakapaskil na oras sa tabi ng pinto. Sabihin n’yo sa akin pag kailangan n’yong mabasa.",
      v: "Pag may nakita kang gulay na di mo kilala, tanungin mo ako. Sasama ko pa ang recipe.",
    }[a];
  const rel = s.rel[a];
  const contextual = {
    a:
      s.health < 45
        ? "Sandali lang, ha. Pahinga muna ako."
        : rel.conflict >= 6
          ? "Alam kong nagkasagutan tayo. Puwede tayong umupo muna nang tahimik."
          : rel.trust >= 64
            ? "Di ko alam na puwede kitang masabihan kahit ng mga bagay na wala tayong sagot."
            : null,
    l:
      rel.respect >= 65
        ? "Pag kailangan mo ng audience sa drawing, sabihan mo ko. Ako naman."
        : null,
    c:
      s.tired > 72
        ? "Pre, yung mga titik mo bumabagsak na rin sa antok. Mag-break ka muna."
        : s.loan
          ? "Pre, alam kong nakalista pa iyon. Usap tayo kung kailan kaya."
          : null,
    j: !left(s, "rent")
      ? "Naitabi ko na yung kopya natin. Bayad na tayo sa July."
      : s.extensions.rent
        ? `Ang usapan natin, hanggang July ${deadline(s, "rent")}. Kasama sa ledger ko.`
        : null,
    y:
      rel.trust >= 56
        ? "Suki, iniwan kong walang laman yung tabi ng kahon. Puwedeng patungan ng mga drawing mo."
        : null,
  };
  const line = contextual[a];
  const fresh =
    line && !rel.seen.includes(line)
      ? line
      : !rel.seen.includes(speech)
        ? speech
        : null;
  if (!fresh) return false;
  rel.talks++;
  rel.seen.push(fresh);
  startTalk(s, "chat" + a + s.day, a, places[s.loc].title, `${a}:${fresh}`);
  return true;
}
export function inspect(s, k) {
  const [title, text] = memories[k];
  if (!s.found[k]) {
    s.found[k] = { ...now(s), loc: s.loc };
    notify(s, "Memory • " + title, "album");
  }
  let more = "";
  if (k === "rice") more = `|May ${s.stock.rice} pang takal sa lalagyan.`;
  if (k === "meter")
    more = `|${left(s, "power") ? peso(left(s, "power")) + " pa ang babayaran sa kuryente." : "Bayad na ang bill ngayong buwan."}`;
  startTalk(s, "obj" + k, "m", title, "i:" + text + more);
}
function logLine(s) {
  const a = s.active;
  s.history.push({ ...now(s), id: a.id, line: a.lines[a.index] });
}
export function startTalk(s, id, who, title, text) {
  s.active = {
    id,
    loc: s.loc,
    who,
    title,
    lines: lines(text),
    index: 0,
    options: [],
  };
  logLine(s);
}
export function startScene(s, id) {
  const scene = scenes[id];
  if (
    !scene ||
    s.active ||
    s.ending ||
    s.choice ||
    s.done[id] ||
    !(scene.kind === "k" ? s.inbound === id : available(s).includes(scene)) ||
    (s.loc !== scene.loc && scene.kind !== "k")
  )
    throw Error("Scene not available: " + id);
  if (scene.kind === "e") s.clock = Math.max(1140, s.clock);
  if (id === "31b") {
    // Return of the cutter change set up in 1b. One time only, even at zero balance.
    s.clock = Math.max(s.clock, 1290);
    if (!s.flags.returned) {
      apply(
        s,
        { cash: 27, reserve: -s.reserve, tag: "returned" },
        "Carlo • cutter change returned; open all envelopes",
      );
      sms(s, "c", "Naibalik ko na yung bente-siyete, pre. Ingat ka.");
    }
  }
  let data = scene.read(s);
  if (chapter(s.day).start === s.day && scene.kind === "a")
    data.lines.unshift(parse(chapter(s.day).intro));
  s.active = {
    id,
    title: scene.title,
    loc: scene.kind === "k" ? s.loc : scene.loc,
    who: scene.who,
    kind: scene.kind,
    ...data,
    index: 0,
    after: false,
  };
  logLine(s);
}
export function choose(s, i) {
  const a = s.active,
    o = a?.options[i];
  if (!o || a.index !== a.lines.length - 1 || blocked(s, o.fx))
    throw Error("Unavailable choice");
  const who = o.who || a.who,
    consequence = summary(s, o.fx);
  const t = now(s),
    delta = apply(s, o.fx, o.label, who);
  s.flags[a.id] = i;
  s.decisions.push({
    ...t,
    id: a.id,
    main: ["a", "b"].includes(a.kind),
    who,
    chapter: chapter(s.day).n,
    title: a.title,
    label: o.label,
    consequence,
    reaction: (o.reply.find((x) => x[0] === who) || o.reply[0])[2],
    later: o.later,
    delta,
  });
  s.history.push({ ...t, id: a.id, line: ["m", 0, o.label] });
  if (o.fx.promise) notify(s, o.fx.promise, "people");
  s.active = { ...a, index: 0, after: true, options: [], lines: o.reply };
  logLine(s);
}
export function advance(s) {
  const a = s.active;
  if (!a) return "none";
  if (a.index < a.lines.length - 1) {
    a.index++;
    logLine(s);
    return "line";
  }
  if (a.options.length) return "pick";
  s.active = null;
  if (a.kind) {
    s.done[a.id] = { ...now(s), title: a.title };
    if (a.kind === "a" || a.kind === "b") {
      apply(s, { minutes: 25 }, a.title);
      s.step++;
      if (a.kind === "a") {
        if (s.day === 19)
          apply(s, { health: -22, stress: 11 }, "Ana needs care");
        if (s.day === 31) s.clock = Math.max(s.clock, 1100);
        if (scenes[s.day + "k"]) s.inbound = s.day + "k";
        if (s.day === 15)
          sms(
            s,
            "c",
            s.loan
              ? "Nasa atin lang yung advance ha. No interest."
              : "Sabihan mo ako kung kailangan ng cover.",
          );
        if (s.day === 16)
          sms(
            s,
            "j",
            left(s, "rent")
              ? `Nasa papel ang ${peso(left(s, "rent"))} pa. Itabi mo yung kopya.`
              : "Salamat, kumpleto na ang renta.",
          );
      }
      if (a.id === "31b") {
        s.choice = true;
        sms(s, "c", "Pre, wag mong subukan kung kailangan mo pa yung pera.");
      }
    }
    if (a.kind === "k") {
      const call = s.calls.find((c) => c.id === a.id);
      if (call)
        call.secs += a.lines.reduce(
          (n, l) => n + Math.max(3, Math.ceil(l[2].length / 13)),
          0,
        );
    }
  }
  return "done";
}
export function answer(s, accept) {
  const id = s.inbound,
    a = scenes[id];
  if (!a) return;
  const who = a.who;
  let secs = 0;
  if (accept) {
    startScene(s, id);
    secs = s.active.lines.reduce(
      (n, l) => n + Math.max(3, Math.ceil(l[2].length / 13)),
      0,
    );
  } else {
    sms(
      s,
      who,
      {
        c: "Pre, di kita naabutan. Chat na lang tayo.",
        y: "Migs, may itatanong lang sana ako. Sa tindahan na lang.",
        l: "Kuuuya. Nasa drafts ko yung ipaparinig ko sana.",
        j: "Tanong lang sa papeles. Balikan kita.",
        t: "Default schedule pa rin tayo kung wala kang ibang bilin.",
        a: "Anak, usap na lang tayo sa bahay.",
      }[who],
    );
    notify(s, `Missed call • ${names[who]}`, "calls");
    s.flags[id] = -1;
  }
  s.calls.unshift({
    ...now(s),
    id,
    who,
    status: accept ? "Incoming" : "Missed",
    secs,
  });
  s.inbound = null;
}
export function resolveEnding(s, key) {
  if (!s.choice || s.ending || !["loss", "keep"].includes(key))
    throw Error("Invalid ending");
  const before = s.cash;
  if (key === "loss") apply(s, { cash: -before }, "Scatter • loss, no return");
  s.choice = false;
  s.ending = key;
  s.decisions.push({
    ...now(s),
    id: "scatter",
    main: true,
    who: "m",
    chapter: 7,
    title: finales[key].title,
    label: finalChoices[key === "loss" ? 0 : 1],
    consequence: `${peso(before)} → ${peso(s.cash)}`,
    reaction: finales[key].subtitle,
    later: "",
    delta: s.cash - before,
  });
  s.journal.push({
    ...now(s),
    text: notes[31],
    end: finales[key].title,
    cash: s.cash,
    debt: debt(s),
    balance: stability(s),
  });
  return s;
}
export function galleryCopy(s) {
  const {
    day,
    clock,
    ending,
    cash,
    reserve,
    paid,
    stock,
    rel,
    decisions,
    loan,
    extensions,
    flags,
  } = s;
  return copy({
    day,
    clock,
    ending,
    cash,
    reserve,
    paid,
    stock,
    rel,
    decisions,
    loan,
    extensions,
    flags,
  });
}
