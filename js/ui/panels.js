import { briefList, surveyView } from "../systems/silong.js";
import { notes } from "../data/phone.js";
import {
  names,
  chapter,
  chapters,
  places,
  memories,
  shifts,
  time,
  weather,
} from "../data/world.js";
import { dues, goods } from "../data/economy.js";

import { finales, message } from "../data/endings.js";
import { awards } from "../data/badges.js";
import { series } from "../data/studio.js";
import { load, read, volatile, exportAll } from "../systems/save.js";
import {
  free,
  left,
  food,
  sideDish,
  debt,
  trip,
  blocked,
  peso,
  summary,
} from "../systems/ledger.js";
import { studioList, puzzleView } from "../systems/studio.js";
import { story, evening, optional, available } from "../engine/simulation.js";
import {
  btn,
  icon,
  ib,
  esc,
  group,
  card,
  row,
  h,
  thumb,
  empty,
} from "./dom.js";

import {
  isFree,
  stats,
  bills,
  plan,
  ledger,
  inventory,
  cooking,
  shop,
  activity,
  moneyStrip,
} from "./ledger.js";
import {
  smartphone,
  calendar,
  journal,
  history,
  diary,
  album,
  relations,
  decisions,
} from "./phone.js";
const cover = (n, caption = "") =>
  `<div class="cover">${thumb(n)}${caption ? `<span>${caption}</span>` : ""}</div>`;
const checks = (cfg, key, text) =>
  `<label class="field"><span>${text}</span><input data-setting="${key}" type="checkbox" ${cfg[key] ? "checked" : ""}></label>`;
const range = (cfg, key, text, min = 0, max = 1, step = 0.05, kind = "") =>
  `<label class="field"><span>${text}</span><div class="flex"><input data-setting="${kind + key}" type="range" min="${min}" max="${max}" step="${step}" value="${cfg[key]}"><output>${max === 1 ? Math.round(cfg[key] * 100) + "%" : cfg[key]}</output></div></label>`;
function settings(a) {
  let c = a.settings;
  return (
    h("Sound") +
    checks(c, "mute", "Mute all audio") +
    range(c, "master", "Master") +
    range(c, "music", "Music") +
    range(c, "sfx", "Effects & ambience") +
    h("Reading & display") +
    range(c, "speed", "Letters / second", 10, 100, 5) +
    `<small>At 100, the whole line appears instantly. Tap a line or press Space to reveal it.</small>` +
    checks(c, "large", "Larger text") +
    checks(c, "contrast", "High contrast text") +
    checks(c, "reduce", "Reduced motion") +
    group([
      document.fullscreenEnabled
        ? btn(
            "full",
            document.fullscreenElement ? "Exit fullscreen" : "Fullscreen",
          )
        : "",
      btn("open:controls", "Controls"),
    ]) +
    h("Local storage") +
    card(
      volatile ? "Temporary session" : "This device only",
      volatile
        ? "Storage was blocked or full. Keep this tab open; changes may be lost on reload."
        : "No sign-in or cloud saves. Keep the same browser and address for your saves. " +
            a.offline,
    ) +
    (a.sound.failed
      ? empty("Web Audio unavailable. Try a current browser.")
      : "")
  );
}
function transfer(a) {
  const pack = exportAll(),
    size = Math.round(JSON.stringify(pack).length / 1024);
  return (
    `<div class="card"><b>Backup file</b><p>Save a copy of your slots, settings, achievements and unlocked endings as a file. Import it on another device or after clearing browser data. Nothing is uploaded.</p>` +
    `<small>${Object.keys(pack.data).length} records · about ${size} KB</small>` +
    group([
      btn("export", icon("save") + " Download backup", "primary"),
      btn("import", icon("load") + " Restore from file", "ghost"),
      btn("copybackup", "Copy backup text", "ghost"),
    ]) +
    `<small>Importing overwrites matching slots on this device. Chapter checkpoints are not included.</small></div>`
  );
}
function saveList(a, mode) {
  return `${volatile ? card("Temporary session", "Local storage unavailable. Changes may not survive reload.") : ""}${(mode ===
  "load"
    ? ["auto", 1, 2, 3]
    : [1, 2, 3]
  )
    .map((v) => {
      let rec = load("slot" + v),
        s = rec?.data;
      return `<div class="slot"><div class="between"><b>${v === "auto" ? "Autosave" : "Slot 0" + v}</b><small>${s ? new Date(rec.stamp).toLocaleString() : ""}</small></div>${s ? `<div class="flex">${thumb(s.loc)}<div><b>${s.ending ? finales[s.ending].title : "Chapter " + chapter(s.day).n + " · " + chapter(s.day).title}</b><p>Day ${s.day} · ${time(s.clock)} · ${peso(s.cash)}</p><small>${s.active ? esc(s.active.title) : places[s.loc].title}</small></div></div>` : empty(rec?.error ? "Damaged save. No valid backup." : "Empty slot")}${rec?.recovered ? card("Backup found", "The latest snapshot is damaged. Loading will use the previous verified copy.") : ""}${group([btn(`${mode}slot:${v}`, mode === "save" ? (rec ? "Overwrite" : "Save here") : rec?.recovered ? "Recover" : "Load", "primary", mode === "load" && !s), rec ? btn("delete:" + v, "Delete", "danger") : ""])}</div>`;
    })
    .join("")}${mode === "load" ? transfer(a) : ""}`;
}
function chapterList(a) {
  return chapters
    .map((ch) => {
      let ok = !!read("open." + ch.n) || a.s?.day >= ch.start;
      return `<div class="chaptercard">${thumb(["home", "market", "terminal", "street-night", "clinic", "school", "roof"][ch.n - 1])}<div><small>Chapter ${ch.n} · July ${ch.start} – ${ch.end}</small><h3>${ch.title}</h3><p>${ok ? ch.intro : "Reach this chapter to open its starting checkpoint."}</p>${btn("chapter:" + ch.n, icon(ok ? "play" : "lock") + (ok ? "Load checkpoint" : "Locked"), "", !ok)}</div></div>`;
    })
    .join("");
}
function gallery(a) {
  return (
    `<p>Only discovered endings can be replayed. Replays use a separate snapshot and never write to your campaign.</p>` +
    Object.entries(finales)
      .map(([k, f]) => {
        const s = read("end." + k);
        return `<div class="slot ${s ? "" : "locked"}">${cover(k === "loss" ? "room-night" : "roof", s ? f.label : icon("lock") + " Locked")}<h2>${f.title}</h2>${s ? `<p class="gold">${icon("cup")} ${awards[f.achievement][0]}</p>${group([btn("replay:" + k, "Replay cinematic", "primary"), btn("endinfo:" + k + ":transcript", "Dialogue"), btn("endinfo:" + k + ":decisions", "Decisions"), btn("endinfo:" + k + ":people", "Memories")])}` : "<small>Reach the last night of July to unlock.</small>"}</div>`;
      })
      .join("")
  );
}
function achievementList(a) {
  let got = a.badges;
  return (
    `<div class="eyebrow">${Object.keys(got).length} / ${Object.keys(awards).length} unlocked</div>` +
    Object.entries(awards)
      .map(
        ([k, [t, b, i]]) =>
          `<div class="award flex ${got[k] ? "won" : ""}"><div class="medal">${icon(i)}</div><div><b>${t.toUpperCase()}</b><small>${b}</small><small class="${got[k] ? "gold" : ""}">${got[k] ? "Unlocked · Day " + got[k].day : "Locked"}</small></div></div>`,
      )
      .join("")
  );
}
function about(a) {
  return (
    cover("title") +
    h("BUHAY · The Cost of Living") +
    `<p>Miguel Santos is nineteen. He makes copies for a living and draws places to rest. His sister records the parts of their neighborhood most people miss.</p><p>Play through July in a fictional Metro Manila neighborhood. The story includes illness, financial hardship and a fictional gambling loss. No purchases, wagers or real money.</p><p class="gold">${message}</p>` +
    group([
      btn("open:controls", "How to play"),
      btn("open:credits", "Credits"),
    ]) +
    card(
      "Offline play",
      a.offline +
        " All data stays in this browser. Audio starts after your first tap or key press.",
    )
  );
}
const controls = () =>
  card(
    "Two story scenes per day",
    "Follow the gold ! objective. Tap the objective to travel or walk to a scene. Choose how to spend the rest of your day, then sleep in the bedroom. Optional stars expire when the chapter ends.",
  ) +
  card(
    "Getting around",
    "WASD / arrows or tap the ground to walk. Tap a marker to approach and interact, or press E at the nearest object. The Map lists all locations, nearby activities and travel costs. On a phone use the direction pad. The clock only advances through actions.",
  ) +
  card(
    "While reading",
    "Space, Enter or tap to reveal and continue. Use 1–3 to choose. Open the book in the dialogue box to review past lines. Text size, contrast and letter speed are in Settings.",
  ) +
  card(
    "House money",
    "Tap your balance to pay bills or make a reserve. Each night the household shares rice and a side if available. You can cook first, shop in small quantities, or ask the community pantry. Regular wages come next month. Missed shifts lose a chance for a handling allowance, never the rest of the story.",
  ) +
  card(
    "Studio",
    "Each day brings a sketch, cutting job and radio signal. Open them in Journal → Studio. Untimed. Reset or ask for hints when needed. You can finish earlier plates later.",
  ) +
  card(
    "Shortcuts",
    "M map · J journal · I bag · P phone · B budget · H history · Esc back / pause. Tab moves focus. Three manual slots and an autosave are on this device.",
  );
function map(a) {
  let s = a.s,
    all = available(s),
    obj = story(s),
    loc = obj?.loc || "room";
  let ordered = [loc, s.loc, ...Object.keys(places)];
  return (
    `<div class="between"><b>${icon("pin")} ${places[s.loc].title}</b><b class="gold">${time(s.clock)} · ${weather(s.day)}</b></div><p>Choose a destination to compare time and cost. A gold mark follows the story.</p>` +
    row(
      "open:nearby",
      "What’s here?",
      "All interactions at your current location",
      "pin",
    ) +
    `<div class="mapgrid">` +
    [...new Set(ordered)]
      .map((k) => {
        let l = places[k],
          here = s.loc === k;
        let side = all.some((z) => z.loc === k && z !== obj);
        let selected = k === loc;
        let src =
          s.clock > 1080 && ["home", "street", "kitchen", "room"].includes(k)
            ? k + "-night"
            : k;
        return btn(
          here ? "open:nearby" : "go:" + k,
          `${thumb(src)}<div><b>${l.title}</b><small>${selected ? "! Story · " : ""}${here ? "Here" : l.group === 0 ? "Home" : l.group === 1 ? "Neighborhood" : "Across town"}${side ? " · ★" : ""}</small></div>`,
          selected ? "mappin marked" : "mappin",
        );
      })
      .join("") +
    "</div>"
  );
}
export function ways(s, k) {
  let home = places[s.loc].group === 0 && places[k].group === 0,
    local = places[s.loc].group !== 2 && places[k].group !== 2;
  return home
    ? ["inside"]
    : k === "jeep"
      ? ["jeep"]
      : s.loc === "jeep"
        ? ["short"]
        : local
          ? ["short"]
          : ["walk", "jeep", "trike"];
}
function travel(a, k) {
  let s = a.s;
  return (
    cover(k, places[k].title) +
    `<div class="between"><b>${weather(s.day)} · ${time(s.clock)}</b><b>${peso(free(s))} available</b></div><p>${places[k].desc}</p>` +
    ways(s, k)
      .map((v) => {
        let fx = trip(s, k, v),
          why = blocked(s, fx),
          name = {
            inside: "Go inside",
            short: s.loc === "jeep" ? "Get off and walk" : "Walk nearby",
            jeep: s.stock.fare ? "Jeepney · use ticket" : "Jeepney",
            trike: "Tricycle",
            walk: "Walk",
          }[v];
        return row(
          `travel:${k}:${v}`,
          name,
          summary(s, fx) + (why ? " · " + why : ""),
          v === "jeep" || v === "trike" ? "jeep" : "pin",
          "",
          why,
        );
      })
      .join("") +
    (k === "jeep" && blocked(s, trip(s, k, "jeep"))
      ? row(
          "courtesy",
          "Ask Carlo to save a seat",
          "One courtesy ride · no cash",
          "people",
          "",
          !!s.flags.courtesy &&
            !(s.day === 11 && s.step === 0) &&
            !optional(s).some((sc) => sc.loc === "jeep"),
        )
      : "")
  );
}
function nearby(a) {
  let s = a.s;
  return (
    `<p>${places[s.loc].desc}</p>` +
    row("look", "Look around", "Read the description of this place", "pin") +
    a.stage.points
      .map((p, i) =>
        row(
          "hit:" + i,
          p.label,
          p.kind === "quest"
            ? "Main objective"
            : p.kind === "side"
              ? "Side story"
              : p.kind === "echo"
                ? "Hidden conversation"
                : "",
          p.kind === "quest"
            ? "pin"
            : p.kind === "npc"
              ? "chat"
              : p.kind === "door"
                ? "arrow"
                : p.kind === "dot"
                  ? "sparkle"
                  : "star",
        ),
      )
      .join("")
  );
}
function pause(a) {
  let s = a.s;
  const choices = [
    ["save", "Save Game", "save"],
    ["load", "Load Game", "load"],
    ["phone", "Phone", "phone"],
    ["journal", "Journal", "book"],
    ["map", "Map", "map"],
    ["stats", "Household", "heart"],
    ["bills", "Expenses", "wallet"],
    ["inventory", "Inventory", "bag"],
    ["calendar", "Calendar", "calendar"],
    ["studio", "Studio", "star"],
    ["awards", "Achievements", "cup"],
    ["settings", "Settings", "gear"],
    ["controls", "Controls", "info"],
  ];
  return `<div class="between"><b>Day ${s.day} · ${time(s.clock)}</b><b>${peso(s.cash)} cash</b></div>${btn("close", icon("play") + " Resume", "primary wide")}<div class="pausegrid">${choices.map(([id, t, ic]) => btn("open:" + id, icon(ic) + t, "", ["map", "studio"].includes(id) && !isFree(a))).join("")}${btn("menu", icon("home") + " Main Menu")}</div>`;
}
function sleep(s) {
  const ch = chapter(s.day),
    miss = optional(s).length;
  return (
    cover("room-night", "July " + s.day) +
    `<p>${notes[s.day]}</p>` +
    card(
      "Household tonight",
      s.daily.meal
        ? "Family meal ready."
        : food(s)
          ? "We will share rice, " +
            goods[sideDish(s)][0].toLowerCase() +
            " and water."
          : "No full meal is left. Sleep is still possible. Try the market, the barangay pantry, or help pack a side dish.",
    ) +
    card(
      "What carries forward",
      `${peso(s.cash)} on hand · ${peso(debt(s))} in debt · ${s.tired} fatigue.${shifts.includes(s.day) && !s.daily.shift ? " A shift will be missed." : ""}${ch.end === s.day ? ` Chapter complete. ${miss} optional stories will close.` : ""}`,
    ) +
    (evening(s)
      ? row(
          "evening",
          evening(s).title,
          "Optional family scene · advance to 7 PM or later",
          "moon",
        )
      : "") +
    group([
      btn("close", "Stay up"),
      btn("sleep", "Sleep · July " + (s.day + 1), "primary"),
    ])
  );
}
export const titles = {
  settings: "Settings",
  history: "Dialogue history",
  pause: "Paused",
  controls: "How to play",
  awards: "Achievements",
  gallery: "Ending Gallery",
  about: "About",
  credits: "Credits",
  chapters: "Chapters",
  save: "Save Game",
  load: "Load Game",
  journal: "Miguel’s journal",
  calendar: "Calendar",
  map: "Neighborhood map",
  nearby: "Nearby",
  decisions: "Decision history",
  completed: "Completed stories",
  diary: "Diary",
  album: "Gallery",
  memory: "Collectible memory",
  people: "Relationships",
  relation: "Character memory",
  stats: "Household",
  bills: "Expenses",
  plan: "Monthly plan",
  ledger: "Transactions",
  inventory: "Household inventory",
  cook: "Family kitchen",
  part: "Partial payment",
  travel: "Travel",
  shop: "Shop",
  activity: "Daily life",
  sleep: "End the day",
  transcript: "Final dialogue",
  place: "Neighborhood photo",
  studio: "After hours",
  hoops: "Half court",
  confirm: "Confirm",
};
export function panel(a, entry) {
  let { id, arg } = entry,
    s = a.galleryInfo || a.s,
    title = titles[id],
    body = "";
  if (
    [
      "phone",
      "messages",
      "contacts",
      "contact",
      "calls",
      "reminders",
      "notifications",
      "thread",
    ].includes(id)
  )
    return smartphone(a, id, arg);
  if (["prints", "tiles", "routes"].includes(id)) {
    title = series[id][0];
    body = studioList(s, id);
  }
  switch (id) {
    case "survey":
      title = "Masilungan";
      body = surveyView(a.survey, s);
      break;
    case "silong":
      title = "Masilungan · fieldwork";
      body = briefList(s);
      break;
    case "studio":
      body =
        row(
          "open:silong",
          "Masilungan · fieldwork",
          "Draw shaded routes · 14 sites and 28 plans",
          "map",
          "",
          !isFree(a),
        ) +
        cover("room", "Miguel & Lara · The July project") +
        `<p>A small print job, an audio patch and a hand-drawn image open each day. Play at your own pace. Unfinished orders stay in the studio.</p>` +
        ["prints", "tiles", "routes"]
          .map((k) =>
            row(
              "open:" + k,
              series[k][0],
              series[k][1] +
                " · " +
                Object.keys(s.solved[k]).length +
                " / " +
                s.day +
                " available solved",
              k === "prints" ? "photo" : k === "tiles" ? "bill" : "mic",
              "",
              !isFree(a),
            ),
          )
          .join("");
      break;
    case "puzzle":
      title = series[a.puzzle.type][0];
      body = puzzleView(a.puzzle, s.day);
      break;
    case "hoops":
      body = `<p>Set your aim and strength. Bank one off the backboard or go for a clean shot. Five tries • the clock advances once.</p><canvas id="court" width="480" height="220"></canvas><div class="between"><b id="score"></b><span id="shotresult" class="gold"></span></div><label class="field">Angle <input id="aim" type="range" min="35" max="75" value="57"></label><label class="field">Power <input id="power" type="range" min="45" max="110" value="75"></label>${group([btn("shoot", "Shoot", "primary"), btn("close", "Leave court")])}`;
      break;
    case "pause":
      body = pause(a);
      break;
    case "settings":
      body = settings(a);
      break;
    case "history":
      body = history(s);
      break;
    case "controls":
      body = controls();
      break;
    case "about":
      body = about(a);
      break;
    case "credits":
      body =
        cover("roof") +
        `<h2>BUHAY</h2><p>Original story, game systems, sprites, pixel scenes and Web Audio score made for this edition. The first ten scene illustrations were made with generative image tools. The remaining scenes and the cast were drawn with code.</p><p>Fonts: Pixelify Sans & Nunito Sans · SIL Open Font License. Dialogue is presented as text, with a letter-by-letter reveal you can tap through.</p><p>This family and their neighborhood are fictional. Thank you for spending July with them.</p><p class="gold">${message}</p>`;
      break;
    case "gallery":
      body = gallery(a);
      break;
    case "awards":
      body = achievementList(a);
      break;
    case "chapters":
      body = chapterList(a);
      break;
    case "save":
    case "load":
      body = saveList(a, id);
      break;
    case "calendar":
      body = calendar(a, arg);
      break;
    case "journal":
      body = journal(a);
      break;
    case "diary":
      body = diary(s);
      break;
    case "album":
      body = album(a);
      break;
    case "memory": {
      const m = memories[arg];
      body =
        cover(s.found[arg].loc, m[0]) +
        `<p>${m[1]}</p>`;
      break;
    }
    case "place":
      body =
        cover(arg, places[arg].title) +
        `<p>${places[arg].desc}</p>`;
      break;
    case "decisions":
      body = decisions(s);
      break;
    case "completed":
      body =
        Object.values(s.done)
          .reverse()
          .map(
            (x) =>
              `<div class="line">${icon("check", "green")} July ${x.d} · ${x.title}</div>`,
          )
          .join("") || empty("Finish a scene to add it here.");
      break;
    case "people":
    case "relation":
      body = relations(s, arg);
      if (arg) title = names[arg];
      break;
    case "transcript":
      body =
        `<h2>${finales[s.ending].title}</h2>` +
        finales[s.ending]
          .shots(s)
          .map(
            ([loc, who, text]) =>
              `<div class="line"><div class="gold">${names[who[0]]}</div><p>${text}</p></div>`,
          )
          .join("") +
        `<p class="gold">${finales[s.ending].subtitle}</p>`;
      break;
    case "stats":
      body = stats(s);
      break;
    case "bills":
      body = bills(a);
      break;
    case "plan":
      body = plan(s);
      break;
    case "ledger":
      body = ledger(s);
      break;
    case "inventory":
      body = inventory(a);
      break;
    case "cook":
      body = cooking(a);
      break;
    case "part": {
      const max = Math.min(free(s), left(s, arg));
      body =
        moneyStrip(s) +
        `<label class="field">${dues[arg][0]} · up to ${peso(max)}<input type="number" inputmode="numeric" id="partial" value="${Math.min(100, max)}" min="1" max="${max}"></label>` +
        group([btn("pay:" + arg + ":part", "Pay this amount", "primary")]);
      break;
    }
    case "activity":
      body = activity(s, arg);
      break;
    case "shop":
      title = {
        noel: "Public market",
        coop: "Public market",
        mercy: "Mercy’s sari-sari",
        mart: "Bente Mart",
        diner: "Carinderia",
      }[arg];
      body = shop(a, arg);
      break;
    case "travel":
      body = travel(a, arg);
      break;
    case "sleep":
      body = sleep(s);
      break;
    case "map":
      body = map(a);
      break;
    case "nearby":
      body = nearby(a);
      title = places[s.loc].title;
      break;
    case "recap":
      title = "Previously";
      body = arg.body;
      break;
    case "confirm":
      title = arg.title;
      body =
        `<p>${arg.text}</p>` +
        group([
          btn("back", "Cancel"),
          btn(
            "confirmed",
            arg.button || "Confirm",
            arg.danger ? "danger" : "primary",
          ),
        ]);
      break;
    default:
      if (!body) throw Error("Unknown panel " + id);
  }
  // The backdrop only carries a command while it is the only thing in the
  // overlay: a dialog stacked on top of another dialog must not send clicks on
  // the empty area around it to "back", which closed the wrong layer.
  const dim = a.stack.length > 1 ? '<div class="shade"></div>' : '<div class="shade" data-do="back"></div>';
  return dim + `<section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="panel ${id} ${["map", "puzzle", "survey", "album"].includes(id) ? "widepanel" : ""}"><header>${a.stack.length > 1 ? ib("back", "arrow", "Back", "plain return") : icon({ settings: "gear", map: "map", journal: "book", awards: "cup", chapters: "book", save: "save", load: "load", pause: "pause", gallery: "photo", bills: "wallet", inventory: "bag" }[id] || "sparkle")}<h2>${title}</h2>${["puzzle", "survey"].includes(id) ? ib("zoom", a.boardZoom ? "exit" : "full", a.boardZoom ? "Fit board" : "Enlarge board", "plain") : ""}${ib("close", "close", "Close", "plain")}</header><div class="content scroll">${body}</div></section>`;
}
