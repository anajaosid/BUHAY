import {
  names,
  actors,
  places,
  chapter,
  time,
  events,
  dow,
  shifts,
  weather,
  people,
  bios,
  memories,
} from "../data/world.js";
import { scenes } from "../data/scenes.js";

import { ask, notes } from "../data/phone.js";
import { dues } from "../data/economy.js";
import {
  story,
  evening,
  walkThroughs,
  secrets,
  optional,
} from "../engine/simulation.js";
import { left, deadline, peso } from "../systems/ledger.js";
import {
  btn,
  icon,
  ib,
  face,
  esc,
  group,
  card,
  row,
  h,
  thumb,
  empty,
} from "./dom.js";
import { gauge, isFree } from "./ledger.js";
import { badge } from "./game.js";
export const labels = {
  phone: "Santos",
  messages: "Messages",
  contacts: "Contacts",
  calls: "Calls",
  calendar: "Calendar",
  reminders: "Reminders",
  notifications: "Notifications",
  bills: "Expenses",
  journal: "Journal",
  album: "Gallery",
  settings: "Settings",
  thread: "Conversation",
  contact: "Contact",
};
const apps = [
  "messages",
  "contacts",
  "calls",
  "calendar",
  "reminders",
  "notifications",
  "bills",
  "journal",
  "album",
  "settings",
];
const icons = [
  "chat",
  "people",
  "call",
  "calendar",
  "check",
  "bell",
  "wallet",
  "book",
  "photo",
  "gear",
];
const colors = [
  "#357a83",
  "#99616a",
  "#307455",
  "#b65645",
  "#74599c",
  "#935075",
  "#9a642b",
  "#3a6696",
  "#b74f69",
  "#484e6c",
];
const stamp = (m) => "Jul " + m.d + " · " + time(m.t);
const vn = (s, who) => s.mail.filter((m) => !m.read && m.who === who).length;
function appsGrid(s) {
  return `<div class="phonehero"><b>${time(s.clock)}</b><span>${dow(s.day)}, July ${s.day} · ${weather(s.day)}</span></div><div class="apps">${apps.map((app, i) => btn("open:" + app, `<span style="background:${colors[i]}">${icon(icons[i])}${badge(i === 0 ? s.mail.filter((m) => !m.read).length : i === 5 ? s.notices.filter((m) => !m.read).length : 0)}</span>${labels[app]}`, "appicon")).join("")}</div>`;
}
export function smartphone(a, id, arg) {
  const s = a.s;
  let body = "",
    title = labels[id],
    locked = !isFree(a);
  if (id === "phone") body = appsGrid(s);
  if (id === "contacts")
    body = people
      .map((w) =>
        btn(
          "open:contact:" + w,
          face(w) + `<b>${names[w]}</b>` + icon("arrow"),
          "person row",
        ),
      )
      .join("");
  if (id === "contact") {
    const w = arg;
    title = names[w];
    body =
      `<div class="contacthead">${face(w, 1)}<p>${bios[w]}</p></div>` +
      group([
        btn("open:thread:" + w, icon("chat") + " Message"),
        btn(
          "call:" + w,
          icon("call") + " Call",
          "",
          locked || s.daily["ask" + w],
        ),
      ]) +
      (locked
        ? empty("Calls are available between scenes.")
        : s.daily["ask" + w]
          ? empty("Checked in today.")
          : empty(
              "One optional call or check-in message per person each day.",
            )) +
      row("open:relation:" + w, "Shared memories", "", "heart");
  }
  if (id === "messages")
    body = people
      .slice()
      .sort(
        (a, b) =>
          s.mail.map((x) => x.who).lastIndexOf(b) -
          s.mail.map((x) => x.who).lastIndexOf(a),
      )
      .map((w) => {
        let last = s.mail.filter((m) => m.who === w).at(-1);
        return btn(
          "open:thread:" + w,
          face(w) +
            `<span class="grow"><b>${names[w]}</b><small class="preview">${last ? esc(last.text) : "Say hello"}</small><small>${last ? stamp(last) : ""}</small></span>` +
            badge(vn(s, w)),
          "row person withbadge " + (vn(s, w) ? "unread" : ""),
        );
      })
      .join("");
  if (id === "thread") {
    title = names[arg];
    const ms = s.mail.filter((m) => m.who === arg);
    body =
      `<div class="chatlog">${ms.map((m) => `<div class="bubble ${m.mine ? "mine" : ""}">${esc(m.text)}<small>${stamp(m)}${m.mine ? " · Sent" : " · Read"} </small></div>`).join("") || empty("No messages yet.")}</div>` +
      (s.daily["ask" + arg]
        ? empty("Checked in today.")
        : group([
            btn(
              "message:" + arg,
              icon("chat") + esc(ask[arg][0]),
              "primary",
              locked,
            ),
          ]));
  }
  if (id === "calls")
    body =
      row(
        "open:contacts",
        "Make a call",
        "One check-in per person each day",
        "call",
      ) +
      h("Recents") +
      (s.calls
        .map(
          (m) =>
            `<div class="line flex">${face(m.who)}<div class="grow"><b>${names[m.who]}</b> · <span class="${m.secs ? "" : "red"}">${m.status}</span><small>${stamp(m)}${m.secs ? " · " + Math.floor(m.secs / 60) + ":" + String(m.secs % 60).padStart(2, "0") : ""}</small></div>${ib("open:contact:" + m.who, "call", "Contact", "plain")}</div>`,
        )
        .join("") || empty("No calls yet."));
  if (id === "notifications")
    body =
      s.notices
        .map(
          (m) =>
            `<div class="line"><div class="between">${btn("open:" + m.app, esc(m.text), "plain openNotice")}</div><small>${stamp(m)}</small></div>`,
        )
        .join("") || empty("No notifications.");
  if (id === "reminders") body = reminders(a);
  return `<div class="shade" data-do="close"></div><div class="smartphone ${id === "phone" ? "phonehome" : ""}" role="dialog" aria-modal="true" aria-label="${title}"><div class="between status"><b>${time(s.clock)}</b><span class="signal">▂▃▅ &nbsp;▰</span></div><div class="phead">${ib("back", "arrow", "Back", "plain return")}<span>${id === "phone" ? "" : esc(title)}</span>${ib("close", "close", "Close phone", "plain")}</div><div class="phonebody scroll">${body}</div>${btn(id === "phone" ? "close" : "phonehome", "<i></i>", "homebar", false, "Phone home")}</div>`;
}
function reminders(a) {
  const s = a.s,
    obj = story(s);
  return (
    row(
      "open:journal",
      obj?.title || "Wind down for the night",
      places[obj?.loc || "room"].title,
      "book",
    ) +
    Object.entries(dues)
      .filter(([k]) => left(s, k))
      .map(([k, [t]]) =>
        row(
          "open:bills",
          t + " · " + peso(left(s, k)),
          "Due July " + deadline(s, k),
          "bill",
        ),
      )
      .join("") +
    row(
      "open:calendar",
      "Shift planner",
      shifts.includes(s.day)
        ? s.daily.shift
          ? "Today’s shift is logged."
          : "Today • 9 AM, latest 4 PM"
        : "No regular shift today.",
      "clock",
    ) +
    h("Remind me in game") +
    group(
      [30, 60, 120].map((n) =>
        btn("alarm:" + n, n + " min", "", s.clock + n > 1430),
      ),
    ) +
    (s.alarm
      ? row("alarm:0", "Reminder at " + time(s.alarm), "Tap to cancel", "close")
      : "")
  );
}
export function calendar(a, d) {
  const s = a.s;
  d = Number(d) || s.day;
  let due = Object.keys(dues).filter((k) => deadline(s, k) === d && left(s, k));
  return (
    `<div class="between"><h2>July</h2><div class="gold">Day ${s.day} · ${time(s.clock)}</div></div><div class="daysheet">${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<b>${d}</b>`).join("")}<i></i><i></i><i></i>` +
    Array.from({ length: 31 }, (_, i) => {
      const v = i + 1;
      return btn(
        "date:" + v,
        `<b>${v}</b><em>${shifts.includes(v) ? "<i></i>" : ""}${events[v] ? '<i class="event"></i>' : ""}</em>`,
        (s.day === v ? "today " : "") +
          (d === v ? "active" : "") +
          (v < s.day ? " past" : ""),
      );
    }).join("") +
    `</div><div class="between hint"><span class="green">• Shift</span><span class="gold">• Event</span> <span>Outline · today</span></div>` +
    card(
      `${dow(d)}, July ${d} · ${weather(d)}`,
      `Chapter ${chapter(d).n} · ${chapter(d).title}<br>${esc(scenes[d + "a"].title)} → ${esc(scenes[d + "b"].title)}<br>${shifts.includes(d) ? "Tinta 9 AM – 1 PM · Flexible start until 4 PM" : "No scheduled shift"}${events[d] ? "<br>" + events[d] : ""}${due.length ? "<br>Open deadline: " + due.map((k) => dues[k][0] + " " + peso(left(s, k))).join(", ") : ""}`,
    ) +
    group([btn("open:bills", "Expenses"), btn("open:reminders", "Reminders")]) +
    (isFree(a) && s.clock < 1240
      ? h("Off the clock") +
        '<p class="hint">Rest until a later hour. Hunger rises, fatigue eases. Shifts close after 4 PM.</p>' +
        group(
          [720, 1030, 1240]
            .filter((t) => t > s.clock)
            .map((t) => btn("wait:" + t, "Until " + time(t))),
        )
      : "")
  );
}
const fmtEntry = (s, x, ix) =>
  `<div class="line"><small>July ${x.d} · Chapter ${x.chapter} · ${names[x.who]}</small><b>${esc(x.title)}</b><p class="gold">${esc(x.label)}</p>${x.reaction ? `<p>${esc(x.reaction)}</p>` : ""}<small>${esc(x.consequence)}${x.later ? " · " + esc(x.later) : ""}</small></div>`;
export function decisions(s, w) {
  return (
    s.decisions
      .slice()
      .reverse()
      .filter((x) => !w || x.who === w)
      .map((x) => fmtEntry(s, x))
      .join("") || empty("No recorded decisions yet.")
  );
}
export function relations(s, w) {
  if (!w)
    return actors
      .slice(1)
      .map((w) =>
        btn(
          "open:relation:" + w,
          face(w) +
            `<span class="grow"><b>${names[w]}</b><small>${s.decisions.filter((m) => m.who === w).length} shared decisions · ${s.rel[w].talks} check-ins</small></span>` +
            icon("arrow"),
          "row person",
        ),
      )
      .join("");
  let r = s.rel[w];
  return (
    `<div class="flex">${face(w, 1)}<span>${bios[w]}</span></div><div class="statgrid">${["trust", "affection", "respect", "conflict"].map((k) => gauge(k[0].toUpperCase() + k.slice(1), r[k], k === "conflict" ? "red" : "")).join("")}</div>` +
    h("Promises made") +
    (r.promises
      .map(
        (p) =>
          `<div class="line">July ${p.day} · ${esc(p.text)}${s.flags.advance && w === "c" && !s.loan && p.text.startsWith("Ibalik") ? " ✓" : ""}</div>`,
      )
      .join("") || empty("None recorded.")) +
    h("Shared decisions") +
    decisions(s, w)
  );
}
const job = (a, sc) =>
  row(
    "quest:" + sc.id,
    sc.title,
    `${places[sc.loc].title} · ${names[sc.who]}`,
    sc.kind === "h" ? "photo" : "star",
    "",
    !isFree(a),
  );
export function journal(a) {
  const s = a.s,
    obj = story(s),
    extra = optional(s),
    secret = secrets(s);
  return (
    `<div class="eyebrow">Chapter ${chapter(s.day).n} / 7 · Day ${s.day}</div>` +
    h("Main objective") +
    row(
      "guide",
      obj?.title || "Sleep until tomorrow",
      obj
        ? places[obj.loc].title + " · " + (s.step + 1) + " of 2"
        : "Bedroom • finish the day when ready",
      "pin",
      "primary",
      !isFree(a),
    ) +
    group([
      btn("open:diary", "Diary"),
      btn("open:decisions", "Choices"),
      btn("open:people", "People"),
      btn("open:completed", "Completed"),
      btn("open:album", "Gallery"),
      btn("open:studio", "Studio"),
    ]) +
    row(
      "open:silong",
      "Masilungan · fieldwork",
      "Plan shelters and unlock neighborhood walk-throughs",
      "map",
      "",
      !isFree(a),
    ) +
    (evening(s) ? job(a, evening(s)) : "") +
    walkThroughs(s)
      .map((x) => job(a, x))
      .join("") +
    h("Side stories • this chapter") +
    (extra.map((x) => job(a, x)).join("") ||
      empty("All available side stories complete.")) +
    h("Hidden conversations") +
    (secret.map((x) => job(a, x)).join("") ||
      empty("Inspect objects to discover conversations.")) +
    `<p class="hint">One new side story arrives each morning. Unfinished side stories retire at chapter end. Object memories and studio orders stay available.</p>`
  );
}
export function diary(s) {
  return (
    (s.day < 31 || !s.ending
      ? card(
          `July ${s.day} · Today`,
          s.step === 2
            ? notes[s.day]
            : "Nakatupi pa sa bulsa ang papel. Isusulat ko sa dulo ng araw.",
        )
      : "") +
    s.journal
      .slice()
      .reverse()
      .map(
        (m) =>
          `${chapter(m.d).end === m.d ? card("Chapter " + chapter(m.d).n + " • " + chapter(m.d).title, chapter(m.d).summary, "highlight") : ""}<div class="line"><small>July ${m.d} · ${peso(m.cash)} cash · ${peso(m.debt)} debt</small><b>${esc(m.end)}</b><p>${m.text}</p><small>${esc(m.menu || "")}${m.missed ? " · Shift missed" : ""} · Stability ${m.balance}</small></div>`,
      )
      .join("")
  );
}
export function history(s) {
  return (
    s.history
      .slice()
      .reverse()
      .map(
        ({ d, t, id, line: [who, m, talk] }) =>
          `<div class="line"><div class="between"><b class="gold">${names[who]} <small>Day ${d} · ${time(t)}</small></b></div><p>${esc(talk)}</p></div>`,
      )
      .join("") || empty("Lines you have read appear here.")
  );
}
export function album(a) {
  let s = a.s;
  return (
    h(
      `Memories · ${Object.keys(s.found).length} / ${Object.keys(memories).length}`,
    ) +
    `<div class="photogrid smallgrid">` +
    (Object.entries(s.found)
      .map(([k, m]) =>
        btn(
          "open:memory:" + k,
          thumb(m.loc) + `<b>${memories[k][0]}</b><small>Jul ${m.d}</small>`,
          "lesson",
        ),
      )
      .join("") || empty("Inspect a photo or object.")) +
    "</div>" +
    h("Studio collection") +
    ["prints", "tiles", "routes"]
      .map((k) =>
        row(
          "open:" + k,
          {
            prints: "Sketchbook",
            tiles: "Print layouts",
            routes: "Radio signals",
          }[k],
          `${Object.keys(s.solved[k]).length}/31 complete`,
          k === "tiles" ? "book" : k === "prints" ? "photo" : "mic",
          "",
          !isFree(a),
        ),
      )
      .join("") +
    h("Visited places") +
    '<div class="photogrid smallgrid">' +
    Object.keys(s.visited)
      .map((k) =>
        btn(
          "open:place:" + k,
          thumb(k) + `<b>${places[k].title}</b>`,
          "lesson",
        ),
      )
      .join("") +
    "</div>"
  );
}
