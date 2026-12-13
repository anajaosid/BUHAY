// Each score: tonic, bpm, modal scale, eight diatonic bass steps, eight 8th-note bars,
// instrumentation and activity. A dash means sustain/rest, not a repeated attack.
const major = [0, 2, 4, 5, 7, 9, 11],
  minor = [0, 2, 3, 5, 7, 8, 10],
  dorian = [0, 2, 3, 5, 7, 9, 10];
export const scores = {
  title: [
    57,
    78,
    major,
    "03514240",
    "4--5-74-|2--10---|2-457-5-|4---2---|3--45-73|2-10-2--|1--24-1-|0-------",
    "keys",
    2,
  ],
  morning: [
    60,
    90,
    major,
    "03145420",
    "0-24-2--|5---4-2-|1-32--4-|2---1---|4--0-24-|5---7---|2-10-1--|0-------",
    "guitar",
    2,
  ],
  evening: [
    55,
    67,
    major,
    "50312140",
    "2---4-2-|1-------|5--43--5|7---4---|2--1--02|3---2---|1--0--1-|0-------",
    "flute",
    1,
  ],
  market: [
    57,
    109,
    major,
    "03254014",
    "0-24-5-4|3-52-3--|42-40-2-|5---72--|1-24--1-|4-02--4-|35-21-3-|4---2-1-",
    "wood",
    3,
  ],
  commute: [
    55,
    101,
    dorian,
    "03603461",
    "0--2-4-3|5-4--2--|6-3-1--2|0---4---|0-2--4-5|7--64---|6-1--3-1|2---0---",
    "guitar",
    3,
  ],
  work: [
    58,
    95,
    dorian,
    "01043620",
    "2-2-4--2|3--1---5|4-2-4--7|1---4---|35--61--|3-2---1-|2--45-2-|0---2---",
    "wood",
    2,
  ],
  school: [
    62,
    96,
    major,
    "30250134",
    "5--75-3-|2---4---|6-7-64--|2---0---|4--02--4|5--3--1-|3-45-3--|2---1---",
    "keys",
    2,
  ],
  clinic: [
    56,
    63,
    dorian,
    "03260541",
    "4-------|3---5---|2--3----|1-------|0---2---|5--4----|4-----1-|3-------",
    "keys",
    0,
  ],
  rain: [
    57,
    71,
    minor,
    "05136420",
    "7---4-2-|0-------|1---3---|2--1----|6--4----|1---4---|2--10---|0-------",
    "flute",
    1,
  ],
  family: [
    58,
    70,
    major,
    "35250410",
    "0--24--5|7---5---|6-74-2--|0-------|2--4--7-|6---4---|3---2-1-|0-------",
    "guitar",
    1,
  ],
  dilemma: [
    54,
    57,
    minor,
    "00550035",
    "0-------|----2---|1-------|--------|4-------|----3---|1-------|0-------",
    "keys",
    0,
  ],
  loss: [
    53,
    55,
    minor,
    "05360150",
    "4-------|0---2---|3-------|1-------|2---4---|3---1---|0-------|--------",
    "keys",
    0,
  ],
  keep: [
    60,
    73,
    major,
    "30512430",
    "2--4--5-|7---4---|5--7--4-|3-----1-|2-4-52--|1-----2-|0-23-1--|0-------",
    "flute",
    1,
  ],
  credits: [
    57,
    84,
    major,
    "03251430",
    "4-5-7--4|3---0---|2-4-7--6|5---4---|3--2-1--|2-4---5-|3-42-1--|0-------",
    "guitar",
    2,
  ],
};
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const note = (scale, n) => scale[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
export class Sound {
  constructor(settings) {
    this.cfg = settings;
    this.request = ["title", "birds", 0];
    this.track = "";
    this.amb = "";
    this.bus = null;
    this.step = 0;
    this.fxAt = {};
  }
  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended" && !document.hidden)
        this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const ctx = (this.ctx = new (
        window.AudioContext || window.webkitAudioContext
      )());
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      this.music = this.gain(this.master, 0);
      this.effects = this.gain(this.master, 0);
      this.air = this.gain(this.effects, 1);
      this.echo = ctx.createDelay(1);
      this.echo.delayTime.value = 0.33;
      this.echo.connect(this.gain(this.music, 0.16));
      this.echo.connect(this.gain(this.echo, 0.17));
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const out = this.noise.getChannelData(0);
      for (let i = 0; i < out.length; i++) out[i] = Math.random() * 2 - 1;
      this.volumes();
      this.set(...this.request);
      this.timer = setInterval(() => this.fill(), 80);
      this.fill();
    } catch {
      this.ctx = null;
      this.failed = true;
    }
  }
  gain(dest, v) {
    let g = this.ctx.createGain();
    g.gain.value = v;
    g.connect(dest);
    return g;
  }
  volumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    let c = this.cfg;
    for (let [g, v] of [
      [this.master, c.mute ? 0 : c.master],
      [this.music, c.music * 0.63],
      [this.effects, c.sfx * 0.68],
    ]) {
      g.gain.setTargetAtTime(v, t, 0.05);
    }
  }
  duck(speaking) {
    if (this.ctx)
      this.music.gain.setTargetAtTime(
        this.cfg.music * (speaking ? 0.23 : 0.63),
        this.ctx.currentTime,
        0.11,
      );
  }
  fade(old) {
    if (!old) return;
    old.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    setTimeout(() => {
      old.disconnect();
    }, 1350);
  }
  set(id = "morning", amb = "street", chapter = 1) {
    this.request = [id, amb, chapter];
    if (!this.ctx) return;
    let t = this.ctx.currentTime;
    if (this.track !== id || this.ch !== chapter) {
      this.fade(this.bus);
      this.track = id;
      this.ch = chapter;
      this.bus = this.gain(this.music, 0);
      this.bus.connect(this.echo);
      this.bus.gain.setTargetAtTime(0.9, t, 0.3);
      this.step = 0;
      this.next = t + 0.04;
    }
    if (this.amb !== amb) {
      this.fade(this.bed);
      const prev = this.loops;
      setTimeout(
        () =>
          prev?.forEach((n) => {
            try {
              n.stop();
            } catch {}
          }),
        1150,
      );
      this.loops = [];
      this.amb = amb;
      this.bed = this.gain(this.air, 0);
      this.bed.gain.setTargetAtTime(1, t, 0.3);
      for (let a of amb.split("+")) this.ambience(a);
      this.nextEvent = t + 1;
    }
  }
  ambience(a) {
    let rain = a === "rain",
      engine = ["engine", "traffic"].includes(a),
      crowd = ["crowd", "vendor", "street"].includes(a),
      hum = ["hum", "press", "fan", "kitchen"].includes(a);
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noise;
    noise.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = rain ? "lowpass" : "bandpass";
    filt.frequency.value = rain
      ? 2300
      : engine
        ? 145
        : crowd
          ? 440
          : hum
            ? 225
            : 760;
    filt.Q.value = 0.65;
    noise.connect(filt);
    filt.connect(
      this.gain(
        this.bed,
        rain ? 0.245 : crowd ? 0.098 : engine ? 0.25 : hum ? 0.07 : 0.018,
      ),
    );
    noise.start(0, Math.random() * 2);
    this.loops.push(noise);
    const drone = (freq, vol, speed, depth, type) => {
      const os = this.ctx.createOscillator();
      os.type = type || "sine";
      os.frequency.value = freq;
      const wob = this.ctx.createOscillator();
      wob.frequency.value = speed;
      wob.connect(this.gain(os.frequency, depth));
      os.connect(this.gain(this.bed, vol));
      os.start();
      wob.start();
      this.loops.push(os, wob);
    };
    if (engine) {
      drone(a === "engine" ? 55 : 70, 0.058, 0.14, 8, "triangle");
      drone(103, 0.018, 0.28, 14);
    }
    if (hum) {
      drone(60, 0.022, 0.5, 1);
      drone(a === "fan" ? 118 : 121, 0.009, 1, 2);
    }
    if (crowd) {
      for (let i = 0; i < 3; i++)
        drone(123 + 41 * i, 0.006, 0.6 + i * 0.35, 13, "triangle");
    }
  }
  tone(out, t, f, d, v, type = "sine", bend = 1, attack = 0.009) {
    let ctx = this.ctx,
      o = ctx.createOscillator(),
      g = this.gain(out, 0);
    o.type = type;
    o.frequency.value = f;
    if (bend !== 1)
      o.frequency.exponentialRampToValueAtTime(f * bend, t + d * 0.88);
    o.connect(g);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(attack, d * 0.32));
    g.gain.exponentialRampToValueAtTime(0.00001, t + d);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  brush(out, t, d, f, v) {
    let b = this.ctx.createBufferSource();
    b.buffer = this.noise;
    let flt = this.ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = f;
    flt.Q.value = 0.7;
    let g = this.gain(out, 0);
    b.connect(flt);
    flt.connect(g);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    b.start(t, Math.random());
    b.stop(t + d + 0.02);
  }
  pluck(t, n, v, d, inst) {
    let f = hz(n);
    this.tone(
      this.bus,
      t,
      f,
      d,
      v,
      "sine",
      0.999,
      inst === "flute" ? 0.09 : 0.008,
    );
    this.tone(
      this.bus,
      t,
      f * 2.003,
      d * 0.62,
      v * (inst === "wood" ? 0.25 : 0.17),
      "sine",
      1,
      0.007,
    );
    if (inst === "guitar" || inst === "keys")
      this.tone(
        this.bus,
        t + 0.002,
        f * 0.998,
        d * 0.8,
        v * 0.28,
        "triangle",
        1,
        0.018,
      );
    if (inst === "wood") this.tone(this.bus, t, f * 3.1, 0.12, v * 0.1);
  }
  fill() {
    if (!this.ctx || this.ctx.state !== "running" || document.hidden) return;
    const t = this.ctx.currentTime;
    if (this.next < t - 0.22) this.next = t + 0.01;
    const [root, bpm, mode, chords, bars, inst, busy] =
        scores[this.track] || scores.title,
      seq = bars.split("|"),
      tick = 30 / bpm,
      shift = [0, 0, 2, -2, -4, 1, 3, -1][this.ch] || 0;
    while (this.next < t + 0.34) {
      let i = this.step,
        k = i % 8,
        bar = Math.floor(i / 8) % 8,
        section = Math.floor(i / 64) % 4,
        base = Number(chords[bar]),
        mel = seq[bar][k],
        at = this.next + (k % 2 && busy > 1 ? 0.018 : 0);
      let pitch = (n) => root + shift + note(mode, n);
      if (k === 0) {
        this.pluck(at, pitch(base) - 24, 0.183, 3.6, "guitar");
        for (let n of [0, 2, 4, 6]) {
          this.tone(
            this.bus,
            at + 0.02 * n,
            hz(pitch(base + n) - 12),
            tick * 12,
            0.044,
            "sine",
            1.002,
            0.29,
          );
        }
      }
      if (mel !== "-" && mel !== undefined) {
        let degree = Number(mel);
        if (section === 3 && bar % 2 === 1) degree += 2;
        this.pluck(
          at,
          pitch(degree),
          0.138 - (i % 3) * 0.011,
          inst === "wood" ? 1.15 : 2.18,
          inst,
        );
        if (section === 1 && k % 4 === 0)
          this.pluck(at + 0.02, pitch(degree + 2), 0.063, 1.7, "flute");
      }
      if (busy && ([2, 6].includes(k) || (busy > 1 && [0, 3, 5].includes(k))))
        this.pluck(
          at,
          pitch(base + [0, 4, 2, 4, 6, 7, 4, 2][(k + section) % 8]) - 12,
          0.061,
          1.4,
          "guitar",
        );
      if (busy >= 2) {
        if (k === 0 || (busy === 3 && k === 5))
          this.tone(this.bus, at, 94, 0.28, 0.12, "sine", 0.44);
        if (k === 4) this.brush(this.bus, at, 0.22, 1280, 0.061);
        if (k % 2 === 1) this.brush(this.bus, at, 0.105, 6200, 0.026);
      }
      this.next += tick;
      this.step++;
    }
    if (this.nextEvent < t + 0.1) {
      this.nextEvent = t + 2 + Math.random() * 3.6;
      let f = (n, d, v, b = 1, k = 0, type) =>
          this.tone(this.bed, t + 0.18 + k, n, d, v, type, b),
        a = this.amb;
      if (a.includes("rain"))
        for (let i = 0; i < 6; i++)
          this.brush(
            this.bed,
            t + 0.1 + Math.random() * 2,
            0.1,
            1100 + Math.random() * 5200,
            0.038,
          );
      if (a === "birds" || a === "street" || a === "fan") {
        for (let i = 0; i < 3; i++)
          f(
            1540 + i * 110,
            0.154,
            a === "fan" ? 0.007 : 0.018,
            1.36,
            0.125 * i,
          );
      }
      if (a === "traffic" || a === "engine") {
        f(204, 0.62, 0.025, 1.025, 0, "triangle");
        f(256, 0.5, 0.019, 1.02);
      }
      if (a === "press") this.brush(this.bed, t + 0.2, 1.2, 604, 0.076);
      if (a === "kitchen") {
        f(1190, 0.21, 0.025);
        f(1790, 0.26, 0.011, 1, 0.152);
        this.brush(this.bed, t + 0.4, 0.52, 4500, 0.04);
      }
      if (a === "crowd" || a === "vendor") {
        let freq = a === "vendor" ? 388 : 230;
        for (let i = 0; i < 4; i++)
          f(
            freq * Math.pow(1.06, i),
            0.24,
            0.009,
            i === 3 ? 0.81 : 1.15,
            i * 0.18,
            "triangle",
          );
      }
    }
  }
  fx(id = "click") {
    if (!this.ctx || this.cfg.mute) return;
    const t = this.ctx.currentTime;
    if (t - (this.fxAt[id] ?? -1) < 0.045) return;
    this.fxAt[id] = t;
    let f = (freq, d = 0.1, v = 0.092, k = 0, b = 1, type = "sine") =>
        this.tone(this.effects, t + k, freq, d, v, type, b),
      b = (d, f, v, k = 0) => this.brush(this.effects, t + k, d, f, v);
    switch (id) {
      case "foot":
        b(0.09, 312, 0.09);
        f(127, 0.065, 0.061, 0, 0.58);
        break;
      case "click":
        f(570, 0.075, 0.055, 0, 0.73, "triangle");
        b(0.046, 2010, 0.023);
        break;
      case "next":
        b(0.085, 2225, 0.05);
        break;
      case "open":
        f(330, 0.17, 0.09);
        f(494, 0.23, 0.071, 0.054);
        break;
      case "back":
        f(392, 0.12, 0.05);
        f(261, 0.2, 0.063, 0.05);
        break;
      case "door":
        b(0.19, 470, 0.2);
        f(129, 0.22, 0.09, 0.09, 0.69, "triangle");
        break;
      case "coin":
        [1244, 1760, 2349].forEach((n, i) => f(n, 0.32, 0.048, 0.045 * i));
        break;
      case "notice":
        f(740, 0.35, 0.066);
        f(988, 0.42, 0.063, 0.14);
        break;
      case "paper":
        b(0.22, 3300, 0.12);
        b(0.16, 1500, 0.09, 0.09);
        break;
      case "switch":
        b(0.09, 2670, 0.23);
        f(216, 0.081, 0.15, 0, 0.54);
        break;
      case "item":
        b(0.1, 640, 0.14);
        f(311, 0.14, 0.09, 0.065, 1.14);
        break;
      case "award":
        [392, 494, 587, 784].forEach((n, i) => f(n, 0.62, 0.079, 0.115 * i));
        break;
      case "end":
        f(180, 1.6, 0.12, 0, 0.31);
        b(1.42, 614, 0.095);
        break;
      case "bounce":
        f(188, 0.16, 0.19, 0, 0.52);
        b(0.12, 560, 0.16);
        break;
    }
  }
  hide(yes) {
    if (!this.ctx) return;
    if (yes) this.ctx.suspend().catch(() => {});
    else {
      this.next = this.ctx.currentTime + 0.05;
      this.ctx.resume().catch(() => {});
    }
  }
}
