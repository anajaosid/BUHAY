import {
  names,
  actors,
  places,
  residents,
  wet,
  weather,
} from "../data/world.js";
import { available, story } from "./simulation.js";

import { btn, icon, esc, asset } from "../ui/dom.js";
export const assets = [
  "title",
  "logo",
  "faces",
  "actors",
  ...Object.keys(places),
  "street-night",
  "room-night",
  "home-night",
  "kitchen-night",
];
const indoor = [
  "room",
  "kitchen",
  "home",
  "bath",
  "work",
  "clinic",
  "mart",
  "hall",
  "diner",
  "jeep",
];
const fans = {
  home: [328, 186, 19],
  work: [378, 67, 18],
  kitchen: null,
  room: [351, 145, 10],
  clinic: [157, 65, 14],
};
const box = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const rnd = (i) => {
  const v = Math.sin(i * 284.937 + 133.7) * 9487;
  return v - Math.floor(v);
};

export class Stage {
  constructor(canvas, markers, app, interact) {
    this.el = canvas;
    this.c = canvas.getContext("2d", { alpha: false });
    this.dom = markers;
    this.app = app;
    this.interact = interact;
    this.img = {};
    this.points = [];
    this.keys = new Set();
    this.cam = { x: 0, y: 0, w: 640, h: 360 };
    this.face = 1;
    this.clock = 0;
    this.pointer = 0;
    this.lastFoot = 0;
    this.motion = 0;
    this.frames = 0;
    this.el.addEventListener("pointerdown", (e) => {
      if (!this.live()) return;
      let q = this.el.getBoundingClientRect();
      this.target = {
        x: this.cam.x + (this.cam.w * (e.clientX - q.x)) / q.width,
        y: this.cam.y + (this.cam.h * (e.clientY - q.y)) / q.height,
      };
    });
    window.addEventListener("pointermove", (e) => {
      this.pointer = e.clientX / innerWidth - 0.5;
    });
    window.addEventListener("resize", () => this.resize());
    this.resize();
  }
  async init() {
    const load = (key) =>
      new Promise((res, rej) => {
        let img = new Image();
        this.img[key] = img;
        img.onload = () => res();
        img.onerror = () => rej(Error("Cannot load " + key));
        img.src = asset(key);
      });
    await Promise.all(assets.map(load));
    this.draw = () => this.frame(performance.now());
    this.draw();
  }
  resize() {
    let r = this.el.getBoundingClientRect();
    let a = (this.ratio = (r.width || 1) / (r.height || 1));
    this.el.width = Math.round(Math.min(640, 360 * a));
    this.el.height = Math.round(Math.min(360, 640 / a));
    this.c.imageSmoothingEnabled = false;
    this.snap = true;
    this.dirty = true;
  }
  live() {
    const a = this.app;
    return (
      a.screen === "play" &&
      !a.stack.length &&
      !a.s?.active &&
      !a.s?.inbound &&
      !a.s?.choice
    );
  }
  reset() {
    this.keys.clear();
    this.target = null;
    this.walking = false;
    this.near = null;
    this.prompt = null;
    this.dirty = true;
  }
  refresh() {
    const { s } = this.app;
    this.dirty = true;
    this.dom.replaceChildren();
    this.points = [];
    this.dom.hidden = !this.live();
    this.reset();
    // Markers stay hidden while a panel is open, but the point list is still
    // needed: the nearby panel reads it to list what is in the room.
    if (!(this.app.screen === "play" && !s?.active && !s?.inbound && !s?.choice))
      return;
    const place = places[s.loc],
      folks = residents(s),
      slots = [];
    for (const sc of available(s).filter((sc) => sc.loc === s.loc)) {
      let x =
        folks.find((p) => p.who === sc.who)?.x ||
        {
          home: 405,
          room: 347,
          kitchen: 357,
          jeep: 348,
          street: 300,
          work: 372,
          school: 359,
          market: 352,
        }[s.loc] ||
        332;
      for (let k = 0; k < 7 && slots.some((i) => Math.abs(i - x) < 48); k++)
        x = box(x + (x > 450 ? -115 : 67), 62, 570);
      slots.push(x);
      let main = sc === story(s);
      this.points.push({
        x,
        y: place.floor - 121,
        label: sc.title,
        cmd: "scene:" + sc.id,
        who: sc.who,
        kind: main ? "quest" : sc.kind === "h" ? "echo" : "side",
      });
    }
    for (const { x, who } of folks)
      if (!this.points.some((p) => p.who === who && Math.abs(p.x - x) < 8))
        this.points.push({
          x,
          y: place.floor - 112,
          label: "Talk · " + names[who],
          cmd: "talk:" + who,
          who,
          kind: "npc",
        });
    let n = 0;
    for (let [x, label, cmd, y] of place.things) {
      let kind = cmd.startsWith("go:") ? "door" : "dot";
      y = y || place.floor - (n++ % 2 ? 39 : 54);
      let z = 0;
      while (
        this.points.some(
          (p) => Math.abs(p.x - x) < 23 && Math.abs(p.y - y) < 24,
        ) &&
        z++ < 6
      )
        y -= 24;
      this.points.push({ x, y, label, cmd, kind });
    }
    this.dom.innerHTML = this.points
      .map((p, i) =>
        btn(
          "hit:" + i,
          `<span>${p.kind === "quest" ? "!" : p.kind === "door" ? icon("arrow") : p.kind === "npc" ? icon("chat") : p.kind === "dot" ? "" : icon("star")}</span><em>${esc(p.label)}</em>`,
          "marker " + p.kind,
          false,
          p.label,
        ),
      )
      .join("");
    this.points.forEach((p, i) => {
      p.el = this.dom.children[i];
      p.el.hidden = true;
    });
  }
  walkTo(i) {
    const p = this.points[i],
      s = this.app.s;
    if (!p || !this.live()) return;
    if (Math.abs(s.x - p.x) < 39) this.interact(p.cmd);
    else
      this.target = {
        x: p.x,
        y: Math.max(places[s.loc].floor + 10, 315),
        cmd: p.cmd,
      };
  }
  key(k, down) {
    if (down) {
      this.target = null;
      this.keys.add(k);
    } else this.keys.delete(k);
  }
  stop() {
    this.keys.clear();
    this.target = null;
  }
  frame(ts) {
    requestAnimationFrame(this.draw);
    if (document.hidden) {
      this.last = ts;
      return;
    }
    let a = this.app,
      stopped = a.stack.length > 0,
      red = a.settings.reduce;
    const rate = stopped
      ? 0
      : red && !this.keys.size && !this.target
        ? 8
        : a.screen === "title"
          ? 32
          : 60;
    if (!this.dirty && (!rate || ts - (this.last || 0) < 1000 / rate - 1))
      return;
    let dt = box((ts - (this.last || ts)) / 1000, 0.001, 0.055);
    this.last = ts;
    this.frames++;
    this.dirty = false;
    if (!stopped) this.clock += dt;
    const t = red ? 0 : this.clock;
    const w = this.el.width,
      h = this.el.height;
    this.c.setTransform(1, 0, 0, 1, 0, 0);
    this.c.imageSmoothingEnabled = false;
    if (a.screen === "title") {
      this.title(t, w, h);
      return;
    }
    let s = a.s;
    if (!s) return;
    let mobile = this.ratio < 0.98;
    const show = a.screen === "play",
      ending = !show,
      shot = a.shot,
      focus = s.active,
      wrap = !!(focus || s.inbound || s.choice || ending);
    let loc = ending ? shot?.[0] || "room" : s.loc,
      base = loc.replace("-night", ""),
      floor = places[base]?.floor || 307,
      night = ending ? shot?.[3] !== "dawn" : s.clock >= 1090,
      wetDay = wet(s.day);
    const image = night && this.img[base + "-night"] ? base + "-night" : base;
    const cinematic = shot?.[3],
      sunrise = cinematic === "dawn";
    if (ending && sunrise) wetDay = false;
    if (this.live()) this.update(s, dt, floor);
    let cast = [],
      cx = s.x || 320,
      cy = 235,
      zoom = 1;
    if (!wrap) {
      zoom = mobile ? 1 : 1.14;
      cy = floor - 87;
      cast = [...residents(s), { who: "m", x: s.x, y: s.y }];
      for (let p of this.points)
        if (p.who && p.who !== "m" && !cast.some((k) => k.who === p.who))
          cast.push({ who: p.who, x: p.x });
    } else if (ending) {
      zoom = mobile ? 1.04 : 1.32;
      cx = 350;
      cy = 232;
      if (cinematic === "asleep") {
        cx = 268;
        cy = 214;
        cast = [{ who: "a", x: 207, y: 276, sleep: true }];
      } else if (cinematic === "wallet") {
        cx = 466;
        cy = 211;
        zoom = mobile ? 1.2 : 1.62;
      } else if (cinematic === "dark" || sunrise) {
        cx = 380;
        cy = 172;
        zoom = 1.04;
      } else if (cinematic === "family") {
        cx = 381;
        cast = [
          { who: "a", x: 326 },
          { who: "l", x: 385 },
          { who: "m", x: 444 },
        ];
      } else if (cinematic === "mother" || cinematic === "together") {
        cx = 345;
        cast = [
          { who: "a", x: 389 },
          { who: "m", x: 303 },
        ];
      } else {
        cx = 324;
        cast = [{ who: "m", x: 314 }];
      }
    } else if (
      s.choice ||
      s.inbound ||
      focus?.kind === "k" ||
      focus?.id?.startsWith("out")
    ) {
      cx = 320;
      zoom = 1.25;
      cast = [{ who: "m", x: 309 }];
    } else if (focus) {
      const voice = focus.lines[focus.index]?.[0];
      let buddy = focus.who === "m" ? "" : focus.who;
      if (!["i", "m", "o", buddy].includes(voice)) buddy = voice;
      let b = box(s.x, 189, 451);
      if (focus.id === "1a") b = 327;
      cast = buddy
        ? [
            { who: "m", x: b - 43 },
            { who: buddy, x: b + 43 },
          ]
        : [{ who: "m", x: b }];
      cx =
        b + (voice === "m" || voice === "i" ? -20 : voice === buddy ? 21 : 0);
      if (focus.id.startsWith("obj")) {
        let obj = places[base].things.find(
          (x) => x[2] === "inspect:" + focus.id.slice(3),
        );
        if (obj) {
          cx = obj[0];
          cy = box((obj[3] || 230) + 38, 149, 239);
          cast = [{ who: "m", x: box(cx + 64, 50, 590) }];
        }
      }
      zoom = mobile ? 1.02 : voice === "o" ? 1.14 : 1.38;
    }
    if (wrap && !sunrise && cy >= 220) {
      cy = floor - 57 + (mobile ? 44 : 16);
      if (this.ratio > 2.1) cy -= 5;
    }
    // On portrait phones the lower half is reserved for text. Keep both faces clear of it.
    if (mobile && wrap && !sunrise && cy >= 216) {
      zoom = 1.09;
      cy = floor - 27;
    }
    let tw = w / zoom,
      th = h / zoom;
    if (red || this.snap || this.oldLoc !== loc) {
      this.cam = {
        x: box(cx - tw / 2, 0, 640 - tw),
        y: box(cy - th / 2, 0, 360 - th),
        w: tw,
        h: th,
      };
      this.snap = false;
    }
    if (this.oldLoc !== loc || this.wasWrap !== wrap) {
      this.entered = this.clock;
      this.oldLoc = loc;
      this.wasWrap = wrap;
    }
    if (!red && wrap)
      cx +=
        Math.cos(Math.min(1, (this.clock - this.entered) / 3) * Math.PI) * 7;
    this.cam.w = mix(this.cam.w, tw, dt * 5);
    this.cam.h = mix(this.cam.h, th, dt * 5);
    this.cam.x = box(
      mix(this.cam.x, cx - this.cam.w / 2, dt * (wrap ? 4 : 10)),
      0,
      640 - this.cam.w,
    );
    this.cam.y = box(
      mix(this.cam.y, cy - this.cam.h / 2, dt * 7),
      0,
      360 - this.cam.h,
    );
    let { x, y } = this.cam,
      sc = w / this.cam.w;
    this.c.setTransform(sc, 0, 0, sc, -Math.round(x * sc), -Math.round(y * sc));
    if (
      wrap &&
      !sunrise &&
      !["dark", "wallet", "asleep"].includes(cinematic) &&
      !focus?.id.startsWith("obj")
    ) {
      const lastOption =
        focus?.options.length && focus.index === focus.lines.length - 1;
      const aim = mobile
        ? 0.31
        : this.ratio > 2
          ? lastOption
            ? 0.265
            : 0.35
          : lastOption
            ? 0.345
            : 0.43;
      const brow =
        base === "street" || base === "terminal"
          ? 94
          : ["market", "store", "court", "hall", "jeep"].includes(base)
            ? 84
            : 105;
      const offset = box(floor - brow - y - this.cam.h * aim, 0, 125);
      this.offset =
        red || this.offset == null ? offset : mix(this.offset, offset, dt * 8);
      this.c.translate(0, -Math.floor(this.offset));
      // Extend the unoccupied edge of the floor behind dialogue during cinematic close-ups.
      if (this.offset > 0)
        this.c.drawImage(this.img[image], 0, 350, 640, 9, 0, 359, 640, 128);
    }
    this.c.drawImage(this.img[image], 0, 0);
    const color = (v) => {
      this.c.fillStyle = v;
      this.c.fillRect(0, 0, 640, 360);
    };
    if (base === "jeep") this.windows(t);
    if (night && image === base)
      color(indoor.includes(base) ? "#1b20454b" : "#0a153493");
    else if (!night && s.clock > 960 && !ending) color("#ff7b363b");
    else if (wetDay && !night) color("#30376632");
    this.details(base, t, night, wetDay, sc);
    cast.sort((a, b) => (a.y || floor) - (b.y || floor));
    for (const p of cast) {
      const me = p.who === "m",
        point = wrap ? cx : s.x;
      const k =
        me && !wrap
          ? this.walking
            ? 2 + (Math.floor(this.motion * 10) % 4)
            : this.face === 0
              ? 6
              : 0
          : 0;
      let f = wrap
        ? p.x >= point
          ? -1
          : 1
        : me
          ? this.face
          : p.x < s.x
            ? 1
            : -1;
      // A character alone in a staged close-up always faces right so the shot
      // reads correctly. While roaming he keeps whichever way he last walked:
      // forcing him right also froze his facing mid-stride (a moonwalk) and made
      // him snap back the instant you let go of the key.
      if (cast.length === 1 && wrap) f = 1;
      const blink =
        (!k && (t + actors.indexOf(p.who) * 0.73) % 4.47 > 4.31) || p.sleep;
      const idx = actors.indexOf(p.who);
      if (idx < 0) continue;
      let z = me && !wrap ? (p.y - places[base].floor) * 0.0018 : 0;
      let tall =
        base === "street" || base === "terminal"
          ? 1.37
          : base === "market" ||
              base === "store" ||
              base === "court" ||
              base === "hall" ||
              base === "jeep"
            ? 1.18
            : 1.52;
      if (["l", "b"].includes(p.who)) tall *= 0.81;
      if (p.who === "a") tall *= 0.93;
      tall += z;
      const c = this.c;
      c.save();
      c.translate(Math.round(p.x), Math.round(p.y || floor));
      if (!p.sleep) {
        c.fillStyle = night ? "#080d226a" : "#19122d65";
        c.beginPath();
        c.ellipse(0, -2, tall * 17, 4 * tall, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        c.rotate(-Math.PI / 2);
        c.translate(35, 56);
        tall = 1.1;
      }
      if (f === -1) c.scale(-1, 1);
      c.globalAlpha = night ? 0.88 : 1;
      const breath = t && (t + p.x) % 3 > 1.7 ? 1 : 0;
      c.drawImage(
        this.img.actors,
        (blink ? 1 : k) * 48,
        idx * 88,
        48,
        88,
        Math.round(-24 * tall),
        -Math.round(86 * tall) + breath,
        Math.round(48 * tall),
        Math.round(88 * tall) - breath,
      );
      if (me && s.bags && !wrap) {
        c.fillStyle = "#3b2732";
        c.fillRect(12, -44, 29, 22);
        c.strokeStyle = "#36223d";
        c.lineWidth = 3;
        c.strokeRect(19, -50, 13, 10);
        c.fillStyle = "#cf9259";
        c.fillRect(14, -43, 25, 19);
        c.fillStyle = "#f6ca76";
        for (let x = 16; x < 39; x += 6) c.fillRect(x, -42, 2, 17);
        c.fillStyle = "#824631";
        for (let y = -41; y < -24; y += 4) c.fillRect(14, y, 25, 1);
        c.fillStyle = "#66ad73";
        c.fillRect(29, -49, 5, 6);
        c.fillRect(33, -53, 6, 8);
      }
      c.restore();
      if (me && (cinematic === "balance" || s.choice || s.active?.id === "31b"))
        this.litPhone(p.x, floor - 64, t);
    }
    if (night) color("#05092639");
    if (cinematic === "wallet") this.wallet();
    if (!indoor.includes(base) && wetDay)
      this.rain(t, weather(s.day) === "Downpour" || night);
    if (!wrap && this.target) {
      const c = this.c;
      c.fillStyle = "#ffe391";
      c.fillRect(this.target.x - 6, this.target.y, 13, 2);
      c.fillRect(this.target.x - 2, this.target.y - 2, 5, 6);
    }
    // Dust layer moves at a different depth from the world.
    if (!night && !wetDay && t) this.dust(t, 15, x * 0.37);
    if (!wrap) this.offset = null;
    if (this.live()) this.position(s);
  }
  posPoint(p, s) {
    let score =
      Math.abs(s.x - p.x) + Math.max(0, s.y - places[s.loc].floor - 22) * 0.65;
    return (
      score + (p.kind === "quest" ? -15 : p.kind === "npc" || p.who ? -6 : 0)
    );
  }
  position(s) {
    let best,
      near = 39;
    for (const p of this.points) {
      let x = (p.x - this.cam.x) / this.cam.w,
        y = (p.y - this.cam.y) / this.cam.h;
      const score = this.posPoint(p, s);
      if (score < near) {
        best = p;
        near = score;
      }
      const v = !(x < -0.04 || x > 1.04 || y < 0.005 || y > 1);
      if (p.visible !== v) {
        p.el.hidden = !v;
        p.visible = v;
      }
      if (v) {
        const pos = `translate(${Math.round(x * this.dom.clientWidth)}px,${Math.round(y * this.dom.clientHeight)}px) translate(-50%,-50%)`;
        if (p.pos !== pos) {
          p.el.style.transform = pos;
          p.pos = pos;
        }
      }
    }
    if (best !== this.near || !this.prompt) {
      this.near?.el?.classList.remove("near");
      this.near = best;
      best?.el.classList.add("near");
      this.prompt = document.querySelector("#near");
      if (this.prompt) {
        this.prompt.innerHTML = best
          ? `<kbd>E</kbd> ${esc(best.label)}`
          : `${icon("pin")} Nearby`;
        this.prompt.dataset.do = best
          ? "hit:" + this.points.indexOf(best)
          : "open:nearby";
      }
    }
  }
  update(s, dt, floor) {
    let dir = (a, b) => (this.keys.has(a) || this.keys.has(b) ? 1 : 0);
    let dx = dir("d", "arrowright") - dir("a", "arrowleft"),
      dy = dir("s", "arrowdown") - dir("w", "arrowup");
    const step = dt * 128;
    if (this.target) {
      const tar = this.target;
      tar.x = box(tar.x, 26, 615);
      tar.y = box(tar.y, floor, 344);
      dx = tar.x - s.x;
      dy = (tar.y - s.y) / 0.7;
      if (Math.hypot(dx, dy) < step + 2) {
        this.target = null;
        this.walking = false;
        if (tar.cmd) this.interact(tar.cmd);
        return;
      }
    }
    this.walking = !!(dx || dy);
    if (this.walking) {
      let d = Math.max(1, Math.hypot(dx, dy));
      let nx = box(s.x + (dx / d) * step, 26, 615),
        ny = box(s.y + (dy / d) * step * 0.7, floor, 344);
      // Keep feet on the walk band, slide around residents instead of walking through them.
      for (let p of residents(s))
        if (Math.abs(nx - p.x) < 28 && ny < floor + 10) {
          if (Math.abs(dx) > 0.1) ny = floor + 10;
          else ny = box(ny, floor + 10, 344);
        }
      if (Math.abs(nx - s.x) + Math.abs(ny - s.y) < 0.01) {
        this.target = null;
        this.walking = false;
        return;
      }
      s.x = nx;
      s.y = ny;
      this.motion += dt;
      if (Math.abs(dx) > 0.06) this.face = dx < 0 ? -1 : 1;
      else if (dy < 0) this.face = 0;
      else this.face = 1;
      if (this.clock - this.lastFoot > 0.275) {
        this.lastFoot = this.clock;
        this.app.sound.fx("foot");
      }
    }
  }
  title(t, w, h) {
    const c = this.c,
      dx = 640 - w;
    let pos =
      dx *
      (innerWidth / innerHeight < 0.81 ? 0.98 : this.ratio < 1 ? 0.86 : 0.65);
    let x = box(
      Math.floor(pos + (dx && t ? Math.sin(t * 0.1) * 1.5 : 0)),
      0,
      dx,
    );
    c.drawImage(
      this.img.title,
      x,
      Math.floor((360 - h) * 0.34),
      w,
      h,
      0,
      0,
      w,
      h,
    );
    c.save();
    c.translate(-x, -Math.floor((360 - h) * 0.34));
    this.glow(
      384 + this.pointer * 2,
      173,
      93,
      "#ffcc56",
      0.19 + Math.cos(t * 0.8) * 0.045,
    );
    this.dust(t, 43, 0);
    this.birds(t, 328, 86);
    this.birds(t * 0.72, 491, 47);
    for (let [x, y] of [
      [284, 312],
      [471, 321],
      [444, 223],
      [336, 241],
      [486, 275],
      [181, 181],
    ])
      this.glow(x, y, 24, "#ff983b", 0.2 + 0.14 * Math.sin(x + t * 1.2));
    // Catch the light on the gold buckle of Miguel's bag.
    if (t % 9 > 7.7 && innerWidth / innerHeight > 0.8)
      this.star(591, 267, Math.floor(Math.sin(((t % 9) - 7.7) * 2.4) * 3));
    c.restore();
  }
  star(x, y, n) {
    let c = this.c;
    c.fillStyle = "#fff5c9";
    c.fillRect(x - n, y, 2 * n + 1, 1);
    c.fillRect(x, y - n, 1, 2 * n + 1);
  }
  glow(x, y, r, col, a) {
    let c = this.c;
    c.save();
    c.globalAlpha = box(a, 0, 1);
    let g = c.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.restore();
  }
  dust(t, n, sx) {
    let c = this.c;
    for (let i = 1; i < n; i++) {
      let x = Math.floor(
          (rnd(i) * 642 + Math.sin(t * 0.34 + i) * 12 + sx) % 642,
        ),
        y = Math.floor(356 - ((i * 129 + t * (3 + rnd(i) * 5)) % 356));
      let s = Math.sin(t * 0.95 + i * 0.52);
      if (s < 0) continue;
      c.globalAlpha = s * 0.83;
      c.fillStyle = i % 3 ? "#ffdf94" : "#fff1be";
      c.fillRect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
      if (i % 8 === 0 && s > 0.8) this.star(x, y, 2);
    }
    c.globalAlpha = 1;
  }
  birds(t, x, y) {
    const c = this.c;
    for (let i = 0; i < 4; i++) {
      let u = Math.round((x + t * 5 + 9 * i) % 790) - 25,
        v = Math.round(y + (Math.sin(i * 3 + t * 0.62) + i) * 5),
        k = Math.sin(i + t * 4) > 0;
      c.fillStyle = "#342039";
      c.fillRect(u, v, 1, 1);
      for (let q of [-1, 1]) {
        c.fillRect(u + q - (q < 0 ? 1 : 0), v - 1, 2, 1);
        c.fillRect(u + q * 3, v - (k ? 2 : 0), 1, 1);
      }
    }
  }
  rain(t, heavy) {
    let c = this.c;
    c.save();
    c.strokeStyle = "#b9d8f570";
    c.lineWidth = 0.75;
    c.beginPath();
    for (let k = 0; k < (heavy ? 178 : 76); k++) {
      let y = ((rnd(k + 17) * 380 + t * (190 + (k % 7) * 26)) % 380) - 14,
        x = (rnd(k) * 690 - y * 0.14) % 680;
      c.moveTo(x, y);
      c.lineTo(x - 1.5, y + 6 + (k % 7));
      if (y > 306 && k % 3 === 0) {
        c.moveTo(x - 3, y + 7);
        c.lineTo(x + 5, y + 7);
      }
    }
    c.stroke();
    c.restore();
  }
  windows(t) {
    const c = this.c;
    for (let x of [0, 155, 310, 465]) {
      c.save();
      c.beginPath();
      c.rect(x + 1, 95, 144, 112);
      c.clip();
      for (let i = -1; i <= 1; i++)
        c.drawImage(this.img.street, (Math.round(-t * 54) % 640) + 640 * i, 20);
      c.restore();
    }
    c.fillStyle = "#9a5a36";
    c.fillRect(53, 95, 6, 116);
    c.fillRect(514, 95, 6, 116);
  }
  details(loc, t, night, wetDay, sc) {
    let c = this.c;
    let fan = fans[loc];
    if (fan) {
      let [x, y, r] = fan;
      c.save();
      c.translate(x, y);
      c.rotate(t * 4.2);
      c.fillStyle = night ? "#e5b68340" : "#eff8e575";
      for (let k = 0; k < 3; k++) {
        c.rotate((Math.PI * 2) / 3);
        c.fillRect(-2, -r, 4, r - 3);
        c.fillRect(2, -r + 2, 4, Math.round(r * 0.5));
      }
      c.restore();
    }
    if (wetDay && ["home", "kitchen", "room", "work"].includes(loc)) {
      c.save();
      c.beginPath();
      c.rect(
        ...{
          home: [343, 73, 126, 99],
          kitchen: [321, 88, 103, 83],
          room: [242, 69, 145, 78],
          work: [41, 80, 96, 125],
        }[loc],
      );
      c.clip();
      this.rain(t, true);
      c.restore();
    }
    const lamps =
      {
        store: [
          [276, 125],
          [382, 125],
        ],
        market: [
          [86, 156],
          [279, 155],
          [473, 171],
          [565, 163],
        ],
        hall: [[476, 65]],
        diner: [
          [208, 103],
          [542, 86],
        ],
        room: [[452, 171]],
        home: [[429, 112]],
        kitchen: [[370, 133]],
        street: [[570, 114]],
        work: [[75, 124]],
      }[loc] || [];
    for (let [x, y] of lamps)
      this.glow(x, y, 44, "#ffb855", 0.14 + Math.sin(t * 2 + y) * 0.062);
    if (loc === "diner" || loc === "kitchen") {
      c.fillStyle = "#fffed463";
      for (let i = 0; i < 12; i++) {
        let rise = Math.floor((t * 13 + i * 6) % 33);
        c.fillRect(
          410 + Math.round(Math.sin(i + t * 1.8) * 7) + (i % 2) * 85,
          (loc === "diner" ? 176 : 168) - rise,
          2,
          4,
        );
      }
    }
    if (loc === "work") {
      let n = Math.min(1, (t % 7) * 1.8);
      if (t % 7 < 1.4) {
        c.fillStyle = "#fff0c4";
        c.fillRect(341, 201, Math.floor(n * 36), 3);
      }
      c.fillStyle = t % 3 < 2 ? "#9deba6" : "#eca657";
      c.fillRect(394, 190, 3, 2);
    }
    if (loc === "clinic") {
      c.fillStyle = t % 3 < 1.8 ? "#78ffbf" : "#df805f";
      c.fillRect(283, 191, 3, 3);
    }
    if (loc === "roof") this.birds(t, 190, 75);
    if (
      ["court", "street", "school", "hall", "terminal", "mart"].includes(loc)
    ) {
      for (let i = 0; i < 9; i++) {
        let x = Math.floor((911 * rnd(i + 2) + t * 14) % 840),
          y = Math.round(
            276 + Math.sin(t * 1.2 + i) * 14 + Math.sin(t * 2.1 + i) * 5,
          );
        if (loc === "mart") {
          x = x % 100;
          y = ri(i) + 102;
        }
        c.fillStyle = loc === "mart" ? "#fffbdd55" : "#bc8e3d9c";
        c.fillRect(x, y, 3, 1);
        c.fillRect(x + 1, y + 1, 1, 1);
      }
    }
    if (loc === "store" && t % 5 > 4.5) {
      c.fillStyle = "#5d2d32";
      c.fillRect(493, 268, 2, 1);
      c.fillRect(501, 268, 2, 1);
    }
  }
  litPhone(x, y, t) {
    let c = this.c;
    this.glow(x + 25, y, 81, "#81deff", 0.42);
    c.fillStyle = "#080e1f";
    c.fillRect(x + 16, y - 17, 15, 26);
    c.fillStyle = "#a8efff";
    c.fillRect(x + 18, y - 15, 11, 20);
    c.fillStyle = "#394676";
    c.fillRect(x + 19, y - 11, 9, 2);
  }
  wallet() {
    const c = this.c;
    c.fillStyle = "#fff0cf";
    c.fillRect(483, 188, 41, 14);
    c.fillStyle = "#ba5946";
    c.fillRect(485, 193, 36, 2);
    c.fillStyle = "#251527";
    c.fillRect(425, 185, 53, 28);
    c.fillStyle = "#8b4539";
    c.fillRect(427, 187, 49, 23);
    c.fillStyle = "#311928";
    c.fillRect(450, 186, 2, 25);
    c.fillRect(429, 192, 19, 6);
    c.fillRect(454, 192, 19, 6);
    c.fillStyle = "#f8ad48";
    c.fillRect(472, 199, 6, 4);
  }
}
const ri = (i) => Math.floor(rnd(i) * 92);
