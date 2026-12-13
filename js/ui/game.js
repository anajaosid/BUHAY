import { names, places, chapter, time, wet } from "../data/world.js";
import { finales, finalChoices, message } from "../data/endings.js";
import { story } from "../engine/simulation.js";
import { peso, free, food, debt, blocked, summary } from "../systems/ledger.js";
import { btn, icon, ib, face, esc, group, asset } from "./dom.js";
export function logo() {
  return `<div class="wordmark"><img class="logo" alt="BUHAY" src="${asset("logo")}"><div class="strap">THE COST OF LIVING</div>${[1, 2, 3].map((i) => icon("sparkle", "glint g" + i)).join("")}</div>`;
}
export function title(a) {
  let more = a.continueSave,
    any = a.hasSave;
  let buttons = [
    ["continue", "Continue", "continue", !more],
    ["new", "New Game", "new"],
    ["open:load", "Load Game", "load", !any],
    ["open:chapters", "Chapters", "book"],
    ["open:gallery", "Ending Gallery", "photo"],
    ["open:awards", "Achievements", "cup"],
    ["open:settings", "Settings", "gear"],
    ["open:about", "About", "info"],
  ];
  return `<div class="titleback"></div><div class="title">${logo()}<nav class="menuList" aria-label="Main menu">${buttons.map(([act, t, ic, dis], i) => btn(act, icon(ic) + `<span>${t}</span>`, (more ? i === 0 : i === 1) ? "selected" : "", dis)).join("")}</nav></div><div class="titleTools">${ib("mute", a.settings.mute ? "mute" : "sound", a.settings.mute ? "Unmute" : "Mute")}${document.fullscreenEnabled ? ib("full", document.fullscreenElement ? "exit" : "full", "Toggle fullscreen") : ""}</div><div class="keys"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>Enter</kbd> Select</div><span class="version">v1.0</span>`;
}
export const badge = (n) =>
  n ? `<span class="badge">${n > 9 ? "9+" : n}</span>` : "";
export const unread = (s) =>
  s.mail.filter((m) => !m.read).length +
  s.notices.filter((m) => !m.read).length;
export function phoneKey(s) {
  return btn(
    "open:phone",
    icon("phone") + badge(unread(s)),
    "iconbtn glass phoneKey",
    false,
    "Phone",
  );
}
function top(s, quiet = false) {
  const c = chapter(s.day);
  return `<div class="hud"><div class="cluster">${btn("open:calendar", `<span class="dayicon">${icon(wet(s.day) ? "rain" : s.clock >= 1090 ? "moon" : "sun")}</span><span><b>Day ${s.day} <i>·</i> ${time(s.clock)}</b><small>Ch. ${c.n} · ${c.title}</small></span>`, "plate day")}${!quiet ? btn("look", `${icon("pin")} ${places[s.loc].title}`, "where") : ""}</div><div class="topright">${btn("open:bills", `<span class="money">${icon("wallet")} ${peso(free(s))}</span><span class="food">${icon("bowl")} ${food(s)}</span><span class="debts">${icon("bill")} ${peso(debt(s))}</span>`, "plate finance", false, "Available cash, days of food and total debt")}${phoneKey(s)}${ib("open:pause", "pause", "Pause", "glass")}</div></div>`;
}
export function hud(a) {
  const s = a.s,
    obj = story(s);
  let target = obj?.loc || "room",
    label = obj?.title || "Sleep until tomorrow";
  const here = target === s.loc;
  return `${top(s)}<div class="objective">${btn("guide", `<b>!</b><span>${label}<small>${here ? (obj ? "Begin scene" : "Explore or end day") : places[target].title}</small></span>${icon("arrow")}`, here ? "here" : "")}</div>
 <div class="bottom"><div class="tools">${[
   ["map", "map", "Map"],
   ["journal", "book", "Journal"],
   ["inventory", "bag", "Bag"],
 ]
   .map(([n, ic, t]) =>
     btn("open:" + n, icon(ic) + `<span>${t}</span>`, "glass", false, t),
   )
   .join("")}</div>
 ${btn("open:nearby", "<kbd>E</kbd> Nearby", "primary nearbutton", false, "Interact or list nearby objects").replace('type="button"', 'type="button" id="near"')}
 ${btn("open:stats", `<span>${icon("heart", "red")}<i><u style="width:${s.health}%"></u></i></span><span>${icon("bolt", "gold")}<i><u style="width:${100 - s.tired}%"></u></i></span>`, "vitals plate", false, "Health and stamina • household status")}</div>
 <div class="touch dpad">${["arrowup", "arrowleft", "arrowdown", "arrowright"].map((k, i) => `<button aria-label="Move ${k.slice(5)}" data-move="${k}" style="--r:${[-90, 180, 90, 0][i]}deg">${icon("arrow")}</button>`).join("")}</div>
 ${s.day === 1 && !s.done["1b"] ? `<div class="onboard"><span class="desktop">WASD to walk &nbsp;·&nbsp; E to interact &nbsp;·&nbsp; </span>Tap a marker to walk there</div>` : ""}`;
}
export function dialogueTools() {
  return `<div class="talktools">${ib("open:history", "book", "Dialogue history", "plain")}</div>`;
}
export function lineView(a, line, ending = false) {
  let [who, mood, text] = line,
    s = a.s,
    sc = ending ? null : s.active,
    narr = who === "o",
    endline = !ending && sc.index === sc.lines.length - 1,
    pick = endline && sc.options.length > 0,
    oncall = sc?.kind === "k" || sc?.id?.startsWith("out");
  let title = ending ? finales[s.ending].title : sc.title;
  let count = ending
    ? a.shotIndex + 1 + " / " + a.shots.length
    : sc.index + 1 + " / " + sc.lines.length;
  return `<div class="movie"></div>${ending ? ib("finish", "down", "View ending", "skipend glass") : top(s, true)}<section class="dialogue ${narr ? "narr" : ""} ${pick ? "choosing" : ""}"><div class="cap">${icon(oncall ? "call" : ending ? "photo" : "sparkle")}<span>${oncall ? "On call · " : ""}${esc(title)}</span><small>${count}</small></div><div class="talkbox"><div class="talkmain">${narr ? "" : `<div class="portrait">${face(who, mood)}</div>`}<div class="words"><div class="speaker"><b>${esc(names[who])}</b>${dialogueTools()}</div><div id="words" class="scroll" aria-label="${esc(text)}" role="status"></div></div></div>
 ${
   pick
     ? `<div class="options">${sc.options
         .map(({ label, fx }, i) => {
           let why = blocked(s, fx);
           return btn(
             "pick:" + i,
             `<kbd>${i + 1}</kbd><span>${esc(label)}<small>${why || esc(summary(s, fx)) || "Personal choice"}</small></span>`,
             "option",
             !!why,
           );
         })
         .join("")}</div>`
     : ""
 }
 <div class="advance">${btn("next", `${pick ? "Show choices" : ending && a.shotIndex === a.shots.length - 1 ? "View ending" : endline ? "Finish" : "Continue"}${icon("down")}`, "plain nextline")}</div>
 </div></section>`;
}
export function incoming(a) {
  let who = a.inCaller;
  return `<div class="shade"></div><section class="incoming"><small>${time(a.s.clock)}</small><div class="eyebrow">Incoming call</div>${face(who, 0, "caller")}<h2>${names[who]}</h2><p>Mobile · Manila</p><div class="between">${btn("decline", icon("call") + " Decline", "danger")}${btn("accept", icon("call") + " Accept", "accept")}</div></section>`;
}
export function dilemma(a) {
  return `<div class="shade night"></div><div class="endcard decision"><div class="ad">${icon("phone")} <b>SCATTER</b> <small>Sponsored · ${time(a.s.clock)}</small></div><h2>“Baka makabawi pa…”</h2><div class="remaining"><span>Family cash · all envelopes</span><strong>${peso(a.s.cash)}</strong></div><p>Ang perang ito ang natitira sa pamilya. Isang desisyon. Walang bawian.</p>${group([btn("final:loss", finalChoices[0]), btn("final:keep", finalChoices[1])], "branch")}${ib("open:pause", "pause", "Pause", "plain")}</div>`;
}
export function scatter(a) {
  return `<div class="shade night"></div><div class="endcard darkcard"><div class="eyebrow">Scatter</div><div class="lossanim">${[0, 1, 2].map((i) => `<span style="--i:${i}">×</span>`).join("")}</div><h2>LOSS · NO RETURN</h2><p>BALANCE: ₱0.00</p>${btn("beginEnd", "Continue", "plain")}</div>`;
}
export function finalCard(a) {
  const key = a.s.ending,
    f = finales[key];
  return `<div class="shade finish ${key}"></div><article class="endcard scroll"><div class="eyebrow">${f.label}</div><h1>${f.title.toUpperCase()}</h1><p>${f.subtitle}</p><div class="remaining"><b>${icon("cup")} ${key === "loss" ? "HULING TAYA" : "PINILI ANG PAMILYA"}</b><strong>${peso(a.s.cash)}</strong></div><p class="gold">${message}</p>${group([btn("replay:" + key, "Replay ending"), btn("open:transcript", "View dialogue"), btn("open:decisions", "Review decisions"), btn("open:people", "Memories"), btn("open:credits", "Credits"), ...(a.galleryMode ? [btn("toGallery", "Return to gallery", "primary")] : [btn("new", "Restart game"), btn("menu", "Main menu", "primary")])], "endbuttons")}</article>`;
}
