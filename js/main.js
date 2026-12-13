import {
  launchSurvey,
  saveSurvey,
  changeSurvey,
  surveyResult,
} from "./systems/silong.js";
import { $, toast, esc, asset, btn, group } from "./ui/dom.js";
import {
  title,
  hud,
  lineView,
  incoming,
  scatter,
  dilemma,
  finalCard,
} from "./ui/game.js";
import { panel, ways } from "./ui/panels.js";
import { isFree } from "./ui/ledger.js";
import { places, chapter, wet, weather, time } from "./data/world.js";
import { scenes, parse } from "./data/scenes.js";
import { finales } from "./data/endings.js";
import { dues } from "./data/economy.js";
import { awards, earn } from "./data/badges.js";
import * as sim from "./engine/simulation.js";
import { Stage } from "./engine/stage.js";
import { startCourt, shoot } from "./engine/court.js";
import { Sound } from "./systems/audio.js";
import { loadSettings } from "./systems/settings.js";
import * as storage from "./systems/save.js";
import {
  free,
  left,
  peso,
  apply,
  summary,
  blocked,
  trip,
  basketCost,
} from "./systems/ledger.js";
import { activities, act, cook } from "./systems/activities.js";
import { launch, recordPuzzle, playPuzzle } from "./systems/studio.js";
const a = {
  boardZoom: false,
  screen: "title",
  s: null,
  stack: [],
  badges: storage.read("badges", {}),
  settings: loadSettings(storage.read("settings", null)),
  offline: "Game resources are served locally.",
  galleryMode: false,
  galleryInfo: null,
  cart: {},
  enabled: false,
};
const ui = $("#ui"),
  layer = $("#overlay"),
  top = () => a.stack.at(-1);
let charTimer,
  endTimer,
  persistTimer,
  shown = true,
  line = null,
  booting = true,
  saveWarning = false;
const current = () => a.screen === "play" && a.s && !a.galleryMode;
function syncSettings() {
  for (const k of ["large", "reduce", "contrast"])
    document.body.classList.toggle(k, !!a.settings[k]);
  a.sound.volumes();
}
a.sound = new Sound(a.settings);
a.stage = new Stage($("#stage"), $("#markers"), a, command);
syncSettings();
function commit() {
  if (!current()) return;
  if (sim.patchClock(a.s)) {
    a.sound.fx("notice");
    toast("Reminder • check your plans.", "bell");
  }
  const fresh = earn(a.s, a.badges);
  if (fresh.length) {
    storage.write("badges", a.badges);
    a.sound.fx("award");
    for (const id of fresh) toast(awards[id][0].toUpperCase(), "cup");
  }
  if (!storage.save("slotauto", a.s) && !saveWarning) {
    saveWarning = true;
    toast(
      "Local storage unavailable or full. Progress is temporary.",
      "info",
      6000,
    );
  }
}
function later() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(commit, 520);
}
function flush() {
  clearTimeout(persistTimer);
  if (current()) commit();
}
function music() {
  let s = a.s;
  if (top()?.id === "credits") return a.sound.set("credits", "birds", 0);
  if (a.screen === "title") return a.sound.set("title", "birds", 0);
  if (a.screen !== "play")
    return a.sound.set(
      s.ending,
      a.shot?.[3] === "dawn"
        ? "birds"
        : a.shot?.[3] === "dark"
          ? "rain"
          : "fan",
      0,
    );
  const p = places[s.loc],
    rain = wet(s.day),
    ch = chapter(s.day).n;
  let track =
    s.clock >= 1080 && ["morning", "market", "work"].includes(p.track)
      ? "evening"
      : p.track;
  if (s.choice || s.active?.id === "31b") track = "dilemma";
  else if (
    (rain && s.clock >= 1060) ||
    s.active?.id === "12b" ||
    s.active?.id === "29b"
  )
    track = "rain";
  else if (
    ["18b", "19a", "22b", "25a", "27a", "27b", "30a", "31a"].includes(
      s.active?.id,
    )
  )
    track = "family";
  a.sound.set(track, p.air + (rain ? "+rain" : ""), ch);
}
function fade() {
  const f = $("#curtain");
  f.classList.remove("fade");
  if (!a.settings.reduce) {
    void f.offsetWidth;
    f.classList.add("fade");
  }
}
function clearText() {
  clearInterval(charTimer);
  shown = true;
  line = null;
}
function reveal() {
  if (!line || !$("#words")) return;
  clearInterval(charTimer);
  shown = true;
  $("#words").textContent = line[2];
  let o = $(".options");
  if (o) {
    o.hidden = false;
    $(".advance").hidden = true;
  }
}
function setText(l, auto = true) {
  line = l;
  let text = l[2],
    words = $("#words");
  let box = $(".options");
  if (box) box.hidden = true;
  // Even at the fastest setting the line is written out at once, so the text is
  // always complete before the next tap.
  shown = a.settings.reduce || a.settings.speed >= 100 || !auto;
  if (shown) reveal();
  else {
    let t = performance.now();
    words.textContent = "";
    charTimer = setInterval(() => {
      let n =
        Math.floor(((performance.now() - t) / 1000) * a.settings.speed) + 1;
      if (n >= text.length) reveal();
      else words.textContent = text.slice(0, n);
    }, 22);
  }
  // A new line must never inherit the previous reading pause.
}
function refreshSaves() {
  const all = ["auto", 1, 2, 3].map((n) => storage.load("slot" + n));
  a.continueSave = all[0]?.data
    ? all[0]
    : all
        .slice(1)
        .filter((e) => e?.data)
        .sort((x, y) => y.stamp - x.stamp)[0];
  a.hasSave = all.some(Boolean);
}
function render(auto = true) {
  clearText();
  clearTimeout(endTimer);
  const s = a.s;
  let l = null;
  if (a.screen === "title") {
    refreshSaves();
    ui.innerHTML = title(a);
  } else if (a.screen === "play") {
    if (s.inbound) {
      a.inCaller = scenes[s.inbound].who;
      ui.innerHTML = incoming(a);
    } else if (s.active) {
      l = s.active.lines[s.active.index];
      ui.innerHTML = lineView(a, l);
    } else if (s.choice) {
      ui.innerHTML = dilemma(a);
    } else ui.innerHTML = hud(a);
  } else if (a.screen === "scatter") {
    ui.innerHTML = scatter(a);
    if (a.settings.reduce) ui.querySelector(".lossanim").style.display = "none";
    endTimer = setTimeout(
      () => command("beginEnd"),
      a.settings.reduce ? 1250 : 2900,
    );
  } else if (a.screen === "film") {
    a.shot = a.shots[a.shotIndex];
    l = parse(a.shot[1] + ":" + a.shot[2]);
    ui.innerHTML = lineView(a, l, true);
    if (a.shot[3] === "balance")
      ui.insertAdjacentHTML(
        "beforeend",
        '<div class="filmBalance">BALANCE: ₱0.00</div>',
      );
  } else if (a.screen === "finished") ui.innerHTML = finalCard(a);
  const roam = a.screen === "play" && !s.active && !s.inbound && !s.choice;
  document.body.classList.toggle("roam", roam);
  document.body.classList.toggle("talking", !!l);
  document.body.classList.toggle("atTitle", a.screen === "title");
  if (a.prevRoam !== roam || a.lastScreen !== a.screen) {
    a.stage.resize();
    a.prevRoam = roam;
    a.lastScreen = a.screen;
  }
  if (l) setText(l, auto);
  a.stage.refresh();
  drawPanel();
  music();
}
function drawPanel(keep = false) {
  const entry = top(),
    scroll = layer.querySelector(".scroll");
  let pos = keep ? scroll?.scrollTop || 0 : entry?.scroll || 0;
  let oldGrid = layer.querySelector(".boardframe"),
    oldLeft = oldGrid?.scrollLeft || 0,
    oldTop = oldGrid?.scrollTop || 0,
    focused = document.activeElement?.dataset.do,
    wasKeyboard = document.activeElement?.matches(":focus-visible");
  ui.inert = !!entry;
  $("#markers").inert = !!entry;
  layer.innerHTML = entry ? panel(a, entry) : "";
  a.stage.dirty = true;
  if (entry) {
    if (["survey", "puzzle"].includes(entry.id)) {
      const el = layer.querySelector(".gridp");
      if (el) {
        const wrap = document.createElement("div");
        wrap.className = "boardframe" + (a.boardZoom ? " enlarged" : "");
        el.before(wrap);
        wrap.append(el);
        if (a.boardZoom && keep) {
          wrap.scrollLeft = oldLeft;
          wrap.scrollTop = oldTop;
        }
        if (keep && focused) {
          const match = [...el.querySelectorAll("button:enabled")].find(
            (n) => n.dataset.do === focused,
          );
          if (match && wasKeyboard) match.focus({ preventScroll: true });
        }
      }
    }
    if (keep) layer.querySelector("[role=dialog]")?.classList.add("refresh");
    const sc = layer.querySelector(".scroll");
    if (sc) sc.scrollTop = entry.id === "thread" ? sc.scrollHeight : pos;
    if (entry.id === "hoops") startCourt(a);
    if (!keep) {
      const p = layer.querySelector('[role="dialog"]');
      if (p) {
        p.tabIndex = -1;
        p.focus({ preventScroll: true });
      }
    }
  }
}
function open(id, arg) {
  if (["survey", "puzzle"].includes(id)) a.boardZoom = false;
  if (!a.stack.length) a.focus = document.activeElement;
  else top().scroll = layer.querySelector(".scroll")?.scrollTop || 0;
  if (!shown) reveal();
  a.stage.stop();
  if (id === "shop") a.cart = {};
  if (id === "thread") {
    for (let m of a.s.mail) if (m.who === arg) m.read = true;
    later();
  }
  if (id === "notifications") {
    a.s.notices.forEach((v) => (v.read = true));
    later();
  }
  a.stack.push({ id, arg });
  a.stage.refresh();
  drawPanel();
  if (id === "credits") music();
}
function pop(all = false) {
  if (all) a.stack = [];
  else a.stack.pop();
  if (
    !a.stack.some((p) =>
      ["people", "relation", "decisions", "transcript"].includes(p.id),
    )
  )
    a.galleryInfo = null;
  if (!a.stack.length) {
    if (current()) commit();
    const focus = a.focus;
    render(false);
    if (focus?.dataset.do && a.screen === "title") {
      const b = [...ui.querySelectorAll("button")].find(
        (b) => b.dataset.do === focus.dataset.do,
      );
      if (b && b.closest(".menuList")) menuSelect(b);
    }
  } else drawPanel();
  music();
}
function wipe() {
  a.stack = [];
  a.galleryInfo = null;
  a.stage.reset();
}
function confirm(title, text, fn, button, danger = false) {
  open("confirm", { title, text, fn, button, danger });
}
function changed(feedback, fx = "item", keepPanel = false) {
  commit();
  if (feedback) toast(feedback, fx === "coin" ? "wallet" : "check");
  a.sound.fx(fx);
  if (keepPanel) drawPanel(true);
  else {
    wipe();
    render();
  }
}
function start(s, fresh = false, recovered = false) {
  wipe();
  a.galleryMode = false;
  a.s = s;
  a.court = null;
  fade();
  if (s.ending) {
    a.screen = "finished";
    a.shots = finales[s.ending].shots(s);
    a.shotIndex = a.shots.length - 1;
    a.shot = a.shots.at(-1);
    render(false);
    return;
  }
  a.screen = "play";
  if (fresh) {
    sim.startScene(s, "1a");
    storage.checkpoint(s);
  }
  commit();
  render();
  if (recovered) toast("Recovered the previous verified save.", "info", 5500);
}
// A calm recap instead of dropping the player cold into the middle of a month.
function recap(s, manual = false) {
  if (!s || s.ending) return;
  const ch = chapter(s.day),
    last = [...(s.decisions || [])].reverse().find((d) => d.main),
    log = (s.decisions || []).slice(-3).reverse();
  const body = [
    last
      ? `<p><b>Last important decision</b> · Day ${last.d} · ${esc(last.title)}</p><p class="gold">${esc(last.label)}</p>`
      : "",
    log.length
      ? `<ul class="recallog">${log.map((d) => `<li><small>Day ${d.d}</small> ${esc(d.label)}</li>`).join("")}</ul>`
      : "",
  ].join("");
  a.stack.push({
    id: "recap",
    arg: {
      body: `<div class="cover"><img alt="" class="thumb" src="${asset(s.loc)}"></div><h2>${esc(ch.title)}</h2><p>Day ${s.day} · ${time(s.clock)} · ${peso(s.cash)} cash · ${esc(places[s.loc].title)}</p><p>${esc(ch.intro)}</p>${body}${group([btn("close", "Keep playing", "primary")])}`,
    },
  });
  drawPanel(true);
}
function newRun() {
  start(sim.newGame(), true);
}
function toMenu() {
  if (current()) flush();
  wipe();
  a.s = null;
  a.screen = "title";
  a.galleryMode = false;
  a.shot = null;
  fade();
  render();
}
function next() {
  if (a.stack.length) return;
  if (!shown) {
    reveal();
    return;
  }
  if (a.screen === "film") {
    if (a.shotIndex >= a.shots.length - 1) return finish();
    a.shotIndex++;
    if (a.shot[0] !== a.shots[a.shotIndex][0]) fade();
    render();
    return;
  }
  if (!current() || !a.s.active) return;
  let prev = a.s.active,
    done = sim.advance(a.s);
  if (done === "pick") return;
  a.sound.fx("next");
  if (done === "done") {
    commit();
    if (a.s.inbound) a.sound.fx("notice");
    else if (prev.kind === "b" && a.s.day < 31)
      toast("Today’s story complete · sleep when ready.", "moon");
    else if (prev.kind === "x" || prev.kind === "h")
      toast("Added to Miguel’s journal", "book");
    else if (prev.id === "1a")
      toast(
        "Follow the gold ! to the kitchen. Tap your wallet to budget.",
        "pin",
        5500,
      );
  } else later();
  render();
}
function pick(i) {
  if (!shown) {
    reveal();
    return;
  }
  let s = a.s;
  if (!s.active?.options?.[i] || blocked(s, s.active.options[i].fx)) return;
  const before = s.cash;
  sim.choose(s, i);
  commit();
  if (before !== s.cash) {
    a.sound.fx("coin");
    toast(
      (s.cash > before ? "+" : "−") +
        peso(Math.abs(s.cash - before)) +
        " · " +
        peso(free(s)) +
        " available",
      "wallet",
    );
  }
  render();
}
function savePrompt(n) {
  let rec = storage.load("slot" + n);
  confirm(
    "Save to slot " + n + "?",
    rec
      ? "This will replace the current contents of this manual slot."
      : "Create a snapshot at the current point in the story.",
    () => {
      let ok = storage.save("slot" + n, a.s);
      pop(true);
      toast(
        ok
          ? "Saved to slot " + n
          : "Storage unavailable. This save is temporary.",
        "save",
      );
    },
    "Save",
  );
}
function move(k, mode, aim = null) {
  sim.moveTo(a.s, k, mode);
  a.sound.fx(mode === "inside" ? "door" : "open");
  fade();
  wipe();
  a.stage.snap = true;
  commit();
  render();
  if (aim && a.stage.live()) {
    if (aim === "sleep") return command("sleepPrompt");
    let i = a.stage.points.findIndex((p) => p.cmd === "scene:" + aim);
    if (i >= 0) a.stage.walkTo(i);
    else if (scenes[aim]) {
      wipe();
      sim.startScene(a.s, aim);
      commit();
      fade();
      render();
    }
  }
}
function go(k, aim) {
  if (!isFree(a) || !places[k]) return;
  if (a.s.loc === k) {
    wipe();
    render(false);
    if (aim === "sleep") return command("sleepPrompt");
    if (aim) {
      let i = a.stage.points.findIndex((p) => p.cmd === "scene:" + aim);
      // Some opportunities have no marker in this room; start them directly
      // rather than leaving a button that appears to do nothing.
      if (i >= 0) a.stage.walkTo(i);
      else if (scenes[aim]) {
        wipe();
        sim.startScene(a.s, aim);
        commit();
        fade();
        render();
      }
    } else open("nearby");
    return;
  }
  const opts = ways(a.s, k);
  if (opts.length === 1 && opts[0] === "inside") return move(k, "inside", aim);
  open("travel", k);
  top().aim = aim;
}
function setEnd(key, gallery = false) {
  clearTimeout(endTimer);
  wipe();
  if (gallery) {
    const r = storage.read("end." + key);
    if (!r) return;
    a.s = sim.copy(r);
    a.galleryMode = true;
  }
  a.shots = finales[key].shots(a.s);
  a.shotIndex = 0;
  a.shot = a.shots[0];
  a.screen = key === "loss" ? "scatter" : "film";
  a.sound.fx("end");
  fade();
  render();
}
function finish() {
  a.shotIndex = a.shots.length - 1;
  a.shot = a.shots.at(-1);
  a.screen = "finished";
  fade();
  render();
}
function financial(f, why, who, tone = "coin") {
  if (!isFree(a)) return;
  const fail = blocked(a.s, f);
  if (fail) {
    toast(fail, "info");
    return;
  }
  let msg = summary(a.s, f);
  apply(a.s, f, why, who);
  changed(msg || why, tone, true);
}
function puzzleMove(op, i) {
  let p = a.puzzle;
  if (op === "reset")
    return confirm(
      "Reset this board?",
      "Only this board will be cleared.",
      () => {
        a.stack.pop();
        p.state = launch({ ...a.s, progress: {} }, p.type, p.d).state;
        p.undo = [];
        sim.notify(a.s, "Reset • " + p.title, "studio");
        recordPuzzle(a.s, p);
        commit();
        drawPanel();
      },
      "Reset",
      true,
    );
  playPuzzle(p, op, Number(i));
  if (recordPuzzle(a.s, p)) {
    a.sound.fx("award");
    commit();
  } else later();
  drawPanel(true);
}
function command(cmd) {
  if (!cmd || booting) return;
  let [op, arg, more] = cmd.split(":"),
    s = a.s;
  switch (op) {
    case "open":
      open(arg, more);
      return;
    case "close":
      pop(true);
      return;
    case "back":
      pop();
      return;
    case "confirmed": {
      // Close the confirmation first so the callback can open its own panel.
      const cb = top().arg.fn;
      pop();
      cb();
      return;
    }
    case "new":
      if (current() || storage.load("slotauto"))
        return confirm(
          "Start a new July?",
          `This replaces the autosave. Manual slots, chapter access, achievements and endings are kept.`,
          newRun,
          "New Game",
          true,
        );
      return newRun();
    case "continue":
      if (a.continueSave) {
        start(a.continueSave.data, false, a.continueSave.recovered);
        recap(a.continueSave.data);
      }
      return;
    case "load":
    case "loadslot": {
      let rec = storage.load("slot" + arg);
      if (!rec?.data) return;
      return confirm(
        rec.recovered ? "Recover backup?" : "Load this save?",
        (rec.recovered
          ? "The latest save is damaged. The previous valid snapshot will be loaded. "
          : "") +
          "Opening this July replaces the current autosave. Manual slots are kept.",
        () => {
          start(rec.data, false, rec.recovered);
          recap(rec.data, true);
          if (rec.data.ending) storage.save("slotauto", rec.data);
        },
        "Load",
      );
    }
    case "save":
    case "saveslot":
      savePrompt(arg);
      return;
    case "delete":
      confirm(
        "Delete save?",
        "This slot and its recovery copy will be deleted. Other slots and your gallery are unaffected.",
        () => {
          storage.remove("slot" + arg);
          a.stack.pop();
          drawPanel();
          toast("Slot cleared.");
        },
        "Delete",
        true,
      );
      return;
    case "chapter":
      confirm(
        "Return to Chapter " + arg + "?",
        "Load your most recent start-of-chapter checkpoint. This replaces the autosave, not manual slots.",
        async () => {
          let state = await storage.recall(Number(arg));
          if (state) start(state);
          else {
            pop();
            toast("Checkpoint not available in this browser.", "info");
          }
        },
        "Load",
      );
      return;
    case "menu":
      if (current())
        return confirm(
          "Return to the main menu?",
          "Your place in the story will be autosaved.",
          toMenu,
          "Main menu",
        );
      toMenu();
      return;
    case "toGallery":
      toMenu();
      open("gallery");
      return;
    case "mute":
      a.settings.mute = !a.settings.mute;
      syncSettings();
      storage.write("settings", a.settings);
      if (a.screen === "title") render();
      return;
    case "full":
      try {
        let p = document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen();
        p.catch(() => toast("Fullscreen is unavailable in this window."));
      } catch {
        toast("Fullscreen unavailable.");
      }
      return;
    case "export": {
      const pack = storage.exportAll(),
        blob = new Blob([JSON.stringify(pack)], { type: "application/json" }),
        url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = `buhay-save-day${a.s?.day ?? 1}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast("Backup file downloaded. Keep it somewhere safe.", "save");
      return;
    }
    case "import": {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        let text = "";
        try {
          text = await file.text();
        } catch {
          toast("That file could not be read.", "info");
          return;
        }
        confirm(
          "Restore this backup?",
          "Matching slots, achievements and settings on this device will be replaced by the file's contents.",
          () => {
            const res = storage.importAll(text);
            if (res.error) {
              toast(res.error, "info", 6000);
              return;
            }
            a.atMenu = false;
            pop(true);
            toast(
              `Restored ${res.slots} save ${res.slots === 1 ? "slot" : "slots"}${res.skipped ? ` · ${res.skipped} entries skipped` : ""}.`,
              "save",
              5200,
            );
            a.continueSave = storage.load("slotauto");
            drawPanel(true);
          },
          "Restore",
        );
      };
      input.click();
      return;
    }
    case "copybackup":
      navigator.clipboard
        ?.writeText(JSON.stringify(storage.exportAll()))
        .then(() => toast("Backup text copied.", "save"))
        .catch(() => toast("Clipboard blocked. Use Download instead.", "info"));
      return;
    case "recap":
      recap(a.s, true);
      return;
    case "next":
      next();
      return;
    case "pick":
      pick(+arg);
      return;
    case "endinfo":
      a.galleryInfo = storage.read("end." + arg);
      if (a.galleryInfo) open(more);
      return;
    case "replay":
      if (storage.read("end." + arg)) setEnd(arg, true);
      return;
    case "beginEnd":
      a.screen = "film";
      render();
      return;
    case "finish":
      finish();
      return;
    case "final":
      if (!s.choice || !current()) return;
      return confirm(
        "Final decision",
        arg === "loss"
          ? `Risk all ${peso(s.cash)} of the family’s money? This cannot be undone in the autosave.`
          : `Set aside all ${peso(s.cash)} for the family and put the phone down?`,
        () => {
          sim.resolveEnding(s, arg);
          commit();
          storage.write("end." + arg, sim.galleryCopy(s));
          setEnd(arg);
        },
        arg === "loss" ? "Ituloy" : "Itabi ang pera",
        arg === "loss",
      );
    case "accept":
    case "decline":
      sim.answer(s, op === "accept");
      changed(null, "open");
      return;
    case "phonehome": {
      let n = a.stack.findIndex((p) => p.id === "phone");
      if (n >= 0) {
        a.stack.length = n + 1;
        drawPanel();
      } else pop();
      return;
    }
    case "wait": {
      if (!isFree(a) || +arg <= s.clock) return;
      let n = +arg - s.clock;
      apply(
        s,
        { minutes: n, tired: -Math.round(n / 8), stress: -3 },
        "Take the afternoon at your own pace",
      );
      fade();
      changed("Time is now " + time(s.clock), "open");
      return;
    }
    case "date":
      top().arg = arg;
      drawPanel(true);
      return;
    case "alarm":
      s.alarm = +arg ? s.clock + Number(arg) : null;
      changed(
        s.alarm ? "Reminder at " + time(s.alarm) : "Reminder cleared",
        "notice",
        true,
      );
      return;
  }
  if (!isFree(a)) return;
  switch (op) {
    case "message":
    case "call":
      if (sim.checkIn(s, arg, op === "call")) {
        if (op === "message") {
          for (let m of s.mail) if (m.who === arg) m.read = true;
          changed(null, "notice", true);
          $(".phonebody").scrollTop = 9999;
        } else changed(null, "notice");
      }
      return;
    case "guide": {
      const sc = sim.story(s);
      go(sc?.loc || "room", sc?.id || "sleep");
      return;
    }
    case "quest":
      go(scenes[arg].loc, arg);
      return;
    case "scene":
      if (scenes[arg].kind === "e" && s.clock < 1140) {
        confirm(
          "Spend the evening?",
          "Skip the remaining afternoon to spend time at home. Any open shift will close.",
          () => {
            wipe();
            sim.startScene(s, arg);
            commit();
            fade();
            render();
          },
          "7 PM",
        );
        return;
      }
      sim.startScene(s, arg);
      commit();
      render();
      return;
    case "evening":
      if (sim.evening(s)) {
        const id = sim.evening(s).id;
        move("home", "inside");
        sim.startScene(s, id);
        commit();
        fade();
        render();
      }
      return;
    case "hit": {
      const point = a.stage.points[arg];
      if (!point) return;
      if (top()) {
        pop(true);
      }
      a.stage.walkTo(+arg);
      return;
    }
    case "talk":
      if (sim.talk(s, arg)) {
        commit();
        render();
      } else if (s.rel[arg]) {
        open("relation", arg);
        toast("A moment of quiet. Check shared memories.", "heart");
      }
      return;
    case "inspect":
      sim.inspect(s, arg);
      changed(null, "paper");
      return;
    case "look":
      wipe();
      sim.startTalk(s, "look", "m", places[s.loc].title, places[s.loc].desc);
      render();
      return;
    case "go":
      go(arg);
      return;
    case "board":
      go("jeep");
      return;
    case "travel":
      if (!ways(s, arg).includes(more) || blocked(s, trip(s, arg, more)))
        return;
      move(arg, more, top().aim);
      return;
    case "courtesy": {
      if (
        s.flags.courtesy &&
        !(s.day === 11 && s.step === 0) &&
        !sim.optional(s).some((sc) => sc.loc === "jeep")
      )
        return;
      const aim = top().aim;
      apply(s, { items: { fare: 1 } }, "Courtesy ride • Carlo");
      s.flags.courtesy = true;
      move("jeep", "jeep", aim);
      return;
    }
    case "sleep":
      if (top()?.id === "sleep" && s.step === 2) {
        let prev = chapter(s.day);
        sim.night(s);
        a.court = null;
        fade();
        if (chapter(s.day) !== prev) storage.checkpoint(s);
        changed(
          "Day " +
            s.day +
            " · " +
            chapter(s.day).title +
            " — " +
            weather(s.day),
          "notice",
        );
        let n = chapter(s.day);
        if (n.start === s.day)
          toast("Chapter " + n.n + " • " + n.title, "book", 4600);
        const notice = s.notices[0];
        if (notice && notice.d === s.day && notice.app === "bills") {
          toast(notice.text, "bell", 5200);
        }
        return;
      }
    // falls through
    case "sleepPrompt":
      if (s.step < 2) {
        toast("Finish the two gold story objectives before sleeping.", "moon");
        open("journal");
      } else open("sleep");
      return;
    case "wallet":
    case "bills":
      open("bills");
      return;
    case "pantry":
      open("inventory");
      return;
    case "inventory":
    case "calendar":
    case "map":
    case "tiles":
    case "routes":
    case "prints":
      open(op);
      return;
    case "pay": {
      const n = more ? Number($("#partial")?.value) : left(s, arg);
      if (!Number.isInteger(n) || n < 1 || n > free(s) || n > left(s, arg)) {
        toast("Enter a valid whole peso amount.", "info");
        return;
      }
      if (more) a.stack.pop();
      financial(
        {
          bill: arg,
          part: n,
          stress: -2,
          ...(arg === "school" ? { school: 3 } : {}),
        },
        "Bill • " + dues[arg][0],
      );
      return;
    }
    case "reserve":
      financial(
        { reserve: Number(arg) },
        +arg > 0 ? "Reserve deposit" : "Release envelope",
      );
      return;
    case "borrow":
      confirm(
        "Request temporary help?",
        "Carlo can lend ₱350 once. The money is recorded as debt, not income.",
        () => {
          a.stack.pop();
          financial(
            { loan: 350, trust: 1, promise: "Pay back the ₱350 advance." },
            "Advance • Carlo",
            "c",
          );
        },
        "Borrow",
      );
      return;
    case "repay":
      financial({ loan: -s.loan, trust: 3, stress: -4 }, "Repaid Carlo", "c");
      return;
    case "supplies":
      financial(
        { items: { supplies: -1 }, school: 4, affection: 2 },
        "Lara • reporting supplies",
        "l",
        "paper",
      );
      s.daily.usedSupplies = true;
      commit();
      drawPanel(true);
      return;
    case "shop":
      open("shop", arg);
      return;
    case "vendor":
      if (top().arg !== arg) {
        top().arg = arg;
        a.cart = {};
        drawPanel();
      }
      return;
    case "qty":
      a.cart[arg] = (a.cart[arg] || 0) + Number(more);
      if (!a.cart[arg]) delete a.cart[arg];
      drawPanel(true);
      return;
    case "buy": {
      const v = basketCost(s, arg, a.cart);
      if (!v?.cash || blocked(s, v)) return;
      s.bags = (s.bags || 0) + Object.values(a.cart).reduce((n, x) => n + x, 0);
      a.cart = {};
      financial(v, "Groceries • " + places[s.loc].title);
      return;
    }
    case "cook":
      if (!arg) open("cook");
      else if (cook(s, arg))
        changed(s.active ? null : "Family meal prepared.", "item");
      return;
    case "act": {
      const f = activities(s)[arg][1];
      if (act(s, arg))
        changed(
          s.active ? null : summary(s, f),
          arg === "fan"
            ? "switch"
            : arg === "shift" || arg === "extra"
              ? "coin"
              : "item",
        );
      return;
    }
    case "zoom":
      a.boardZoom = !a.boardZoom;
      drawPanel(true);
      return;
    case "silong":
      open("silong");
      return;
    case "survey":
    case "othersurvey":
      a.survey = launchSurvey(s, +arg);
      if (op === "othersurvey") a.stack.pop();
      open("survey");
      return;
    case "sv": {
      const p = a.survey;
      if (surveyResult(p).win) return;
      changeSurvey(p, arg, +more);
      const ready = saveSurvey(s, p);
      if (surveyResult(p).win) {
        a.sound.fx("award");
        commit();
        if (ready) toast("Walk-through added to your journal.", "map");
      } else later();
      drawPanel(true);
      return;
    }
    case "puzzle":
    case "nextp":
      if (+more > s.day) return toast("Available on July " + more + ".");
      a.puzzle = launch(s, arg, +more);
      if (op === "nextp") a.stack.pop();
      open("puzzle");
      return;
    case "puz":
      puzzleMove(arg, more);
      return;
    case "hoops":
      open("hoops");
      return;
    case "shoot":
      shoot(a, commit);
      return;
    default:
      if (activities(s)[op]) open("activity", op);
      else throw Error("Unknown interaction " + cmd);
  }
}
function menuSelect(b) {
  if (!b || b.disabled) return;
  for (const x of ui.querySelectorAll(".menuList button"))
    x.classList.toggle("selected", x === b);
}
function navMenu(n) {
  let arr = [...ui.querySelectorAll(".menuList button:enabled")],
    i = arr.findIndex((x) => x.classList.contains("selected"));
  let b = arr[(i + arr.length + n) % arr.length];
  menuSelect(b);
  b.focus({ preventScroll: true });
  a.sound.fx("click");
}
function enable() {
  if (!a.enabled) {
    a.enabled = true;
    a.sound.init();
  }
}
document.addEventListener("pointerdown", enable, { capture: true });
document.addEventListener("click", (e) => {
  let node = e.target.closest("[data-do]");
  if (node) {
    if (node.disabled) return;
    let v = node.dataset.do;
    if (v !== "next")
      a.sound.fx(
        v.startsWith("open")
          ? "open"
          : v === "close" || v === "back"
            ? "back"
            : "click",
      );
    command(v);
  } else if (!a.stack.length && line && e.target.closest(".talkbox,#stage"))
    next();
});
ui.addEventListener("mouseover", (e) => {
  let b = e.target.closest(".menuList button");
  if (b && !b.disabled) {
    if (!b.classList.contains("selected")) a.sound.fx("click");
    menuSelect(b);
  }
});
ui.addEventListener("focusin", (e) =>
  menuSelect(e.target.closest(".menuList button")),
);
ui.addEventListener("pointerdown", (e) => {
  let el = e.target.closest("[data-move]");
  if (el) {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    a.stage.key(el.dataset.move, true);
  }
});
for (let ev of ["pointerup", "pointercancel", "lostpointercapture"])
  ui.addEventListener(ev, (e) => {
    const key = e.target.dataset.move;
    if (key) a.stage.key(key, false);
  });
layer.addEventListener("contextmenu", (e) => {
  const cell = e.target.closest('.prints [data-do^="puz:cell:"]');
  if (cell) {
    e.preventDefault();
    puzzleMove("x", +cell.dataset.do.split(":")[2]);
  }
});
layer.addEventListener("input", (e) => {
  let k = e.target.dataset.setting;
  if (!k) return;
  const t = e.target,
    key = k;
  a.settings[key] =
    t.type === "checkbox"
      ? t.checked
      : t.type === "range"
        ? Number(t.value)
        : t.value;
  if (t.type === "range")
    t.nextElementSibling.textContent =
      t.max === "1" ? Math.round(t.value * 100) + "%" : t.value;
  storage.write("settings", a.settings);
  syncSettings();
  a.stage.dirty = true;
  if (t.tagName === "SELECT") drawPanel(true);
});
window.addEventListener("keydown", (e) => {
  if (booting || e.altKey || e.ctrlKey || e.metaKey) return;
  enable();
  let k = e.key.toLowerCase();
  if (k === "escape") {
    e.preventDefault();
    if (e.repeat) return;
    if (top()) pop();
    else if (current()) open("pause");
    else if (a.screen === "film") finish();
    return;
  }
  if (top()) {
    if (
      ["arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k) &&
      e.target.matches(".pcell")
    ) {
      e.preventDefault();
      const cells = [...layer.querySelectorAll(".pcell")],
        n = Math.sqrt(cells.length);
      let i = cells.indexOf(e.target),
        delta = { arrowleft: -1, arrowright: 1, arrowup: -n, arrowdown: n }[k];
      for (let j = 0; j < n; j++) {
        i += delta;
        if (!cells[i]) break;
        if (!cells[i].disabled) {
          cells[i].focus();
          break;
        }
      }
      return;
    }
    if (k === "e") {
      // Interact also works from inside a panel: it lets you look around.
      e.preventDefault();
      if (top().id !== "nearby") open("nearby");
      return;
    }
    if (k === "tab") {
      const items = [
        ...layer.querySelectorAll(
          "button:enabled,input:enabled,select:enabled",
        ),
      ];
      if (!items.length) return;
      const i = items.indexOf(document.activeElement);
      if (
        i < 0 ||
        (e.shiftKey && i === 0) ||
        (!e.shiftKey && i === items.length - 1)
      ) {
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0].focus();
      }
    }
    if (
      !["INPUT", "SELECT"].includes(e.target.tagName) &&
      ["arrowdown", "arrowup"].includes(k)
    ) {
      e.preventDefault();
      const list = [...layer.querySelectorAll("button:enabled")];
      let i = list.indexOf(document.activeElement);
      list[
        (i < 0 ? 0 : i + (k === "arrowdown" ? 1 : -1) + list.length) %
          list.length
      ]?.focus();
    }
    return;
  }
  if (
    (k === "enter" || k === " ") &&
    e.target.closest("button") &&
    !e.target.closest(".menuList")
  )
    return;
  if (a.screen === "title") {
    if (["arrowdown", "s", "arrowup", "w"].includes(k)) {
      e.preventDefault();
      navMenu(["arrowdown", "s"].includes(k) ? 1 : -1);
    }
    if (k === "enter" || k === " ") {
      e.preventDefault();
      if (!e.repeat) command($(".menuList .selected")?.dataset.do);
    }
    return;
  }
  if (line) {
    if (k === " " || k === "enter") {
      e.preventDefault();
      if (!e.repeat) next();
    } else if (k === "h") open("history");
    else if (
      "123".includes(k) &&
      current() &&
      a.s.active?.index === a.s.active?.lines.length - 1
    )
      pick(Number(k) - 1);
    return;
  }
  if (!a.stage.live()) return;
  if (
    [
      "w",
      "s",
      "a",
      "d",
      "arrowleft",
      "arrowright",
      "arrowup",
      "arrowdown",
    ].includes(k)
  ) {
    e.preventDefault();
    a.stage.key(k, true);
    return;
  }
  if (e.repeat) return;
  if (k === "e" || k === "enter" || k === " ") {
    e.preventDefault();
    if (a.stage.near) command(a.stage.near.cmd);
    else open("nearby");
  } else {
    let id = {
      i: "inventory",
      j: "journal",
      m: "map",
      p: "phone",
      b: "bills",
      h: "history",
    }[k];
    if (id) open(id);
  }
});
window.addEventListener("keyup", (e) =>
  a.stage.key(e.key.toLowerCase(), false),
);
window.addEventListener("blur", () => a.stage.stop());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    flush();
    a.stage.stop();
  } else {
    a.stage.dirty = true;
  }
  a.sound.hide(document.hidden);
});
window.addEventListener("pagehide", flush);
document.addEventListener("fullscreenchange", () => {
  if (top()) drawPanel(true);
  else if (a.screen === "title") render(false);
});
async function boot() {
  try {
    await a.stage.init();
    booting = false;
    render();
    if (volatileCheck())
      toast(
        "Local storage blocked. Saves will last for this tab only.",
        "info",
        5000,
      );
    if (
      "serviceWorker" in navigator &&
      location.protocol.startsWith("http") &&
      window.isSecureContext &&
      (!window.__portable || location.protocol.startsWith("http"))
    ) {
      try {
        await navigator.serviceWorker.register("sw.js");
        await navigator.serviceWorker.ready;
        a.offline =
          "The local cache is ready. You can play offline at this address.";
      } catch {
        a.offline =
          "Offline cache unavailable. Keep the local folder available.";
      }
    } else
      a.offline =
        window.__portable && !location.protocol.startsWith("http")
          ? "Portable edition · assets embedded in this file."
          : "Use localhost or HTTPS for the offline cache.";
  } catch (err) {
    console.error(err);
    ui.innerHTML = `<div class="loading">${esc(err.message)}<small>Check the extracted game folder and reload.</small></div>`;
  }
}
function volatileCheck() {
  return storage.volatile;
}
boot();
