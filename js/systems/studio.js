import { series, portfolio } from "../data/studio.js";
import { btn, icon, esc, group, card, h } from "../ui/dom.js";
import { apply } from "./ledger.js";
import { copy, notify } from "../engine/simulation.js";
export const sizes = (d) => ({
  tiles: Math.min(9, 4 + Math.floor(d / 6)),
  routes: Math.min(12, 4 + Math.floor(d / 4)),
  prints: portfolio[d - 1][0],
});
const steps = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  index = (n, x, y) => y * n + x;
function nextTo(n, i, k) {
  let [dx, dy] = steps[k],
    x = (i % n) + dx,
    y = Math.floor(i / n) + dy;
  return x >= 0 && y >= 0 && x < n && y < n ? index(n, x, y) : -1;
}
function randFor(d) {
  let k = d * 1345129;
  return (n) => {
    k = (Math.imul(k, 1664525) + 1013904223) >>> 0;
    return Math.floor((k / 4294967296) * n);
  };
}
const clues = (a) =>
  a
    .join("")
    .split(/0+/)
    .filter(Boolean)
    .map((r) => r.length)
    .join(" ") || "0";
const scan = (n, arr, i, v) =>
  Array.from({ length: n }, (_, j) =>
    arr[v ? j * n + i : i * n + j] === 1 ? 1 : 0,
  );
const clue = (p, i, v, arr = p.goal) => clues(scan(p.n, arr, i, v));
const rot = (x) => ((x << 1) & 15) | (x >> 3);
const normalize = (a) => {
  let left = Math.min(...a.map((v) => v[0])),
    top = Math.min(...a.map((v) => v[1]));
  return a
    .map(([x, y]) => [x - left, y - top])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
const turn = (shape) => normalize(shape.map(([x, y]) => [-y, x]));
const colors = [
  "#e07d56",
  "#93cdac",
  "#d3aeff",
  "#ffc558",
  "#7da9e6",
  "#de7ca3",
  "#6dd4d5",
  "#e5ad74",
  "#97bc69",
  "#d997d3",
  "#faab40",
  "#8d95d8",
  "#dd7475",
  "#b3cb90",
  "#8ec3fb",
  "#cba1d1",
  "#ecbd70",
  "#93c9ca",
  "#ed946a",
  "#d0c186",
];
export function design(type, d) {
  const rng = randFor(d),
    record = portfolio[d - 1];
  let n = sizes(d)[type],
    goal = [],
    grid = [],
    origin = 0,
    shapes = [];
  if (type === "prints") {
    const rows = record[3].split("/");
    n = rows.length;
    goal = rows.flatMap((v) =>
      Array.from(v.padEnd(n, ".").slice(0, n), (x) => (x === "X" ? 1 : 0)),
    );
    grid = goal.map(() => 0);
  } else if (type === "routes") {
    goal = Array(n * n).fill(0);
    origin = rng(n * n);
    const visited = new Set([origin]),
      stack = [origin];
    // Randomized spanning tree, seeded by the day. The generated orientation is a solution.
    while (visited.size < n * n) {
      let p = rng(4) ? stack.length - 1 : rng(stack.length),
        i = stack[p],
        opts = steps
          .map((_, k) => k)
          .filter((k) => nextTo(n, i, k) >= 0 && !visited.has(nextTo(n, i, k)));
      if (!opts.length) {
        stack.splice(p, 1);
        continue;
      }
      let k = opts[rng(opts.length)],
        j = nextTo(n, i, k);
      goal[i] |= 1 << k;
      goal[j] |= 1 << ((k + 2) % 4);
      visited.add(j);
      stack.push(j);
    }
    grid = goal.map((x) => {
      for (let i = rng(4); i; i--) x = rot(x);
      return x;
    });
  } else {
    goal = Array(n * n).fill(-1);
    grid = Array(n * n).fill(-1);
    while (goal.includes(-1)) {
      const start = goal.indexOf(-1),
        id = shapes.length,
        part = [start];
      goal[start] = id;
      const target = 3 + rng(Math.ceil(n / 2));
      while (part.length < target) {
        const ops = part
          .flatMap((i) => steps.map((_, k) => nextTo(n, i, k)))
          .filter((i) => i >= 0 && goal[i] === -1);
        if (!ops.length) break;
        const v = ops[rng(ops.length)];
        part.push(v);
        goal[v] = id;
      }
      if (part.length === 1 && id) {
        const cells = steps
          .map((_, k) => nextTo(n, start, k))
          .filter((j) => j >= 0 && goal[j] >= 0);
        if (cells.length) {
          goal[start] = goal[cells[0]];
          shapes[goal[start]].push(start);
          continue;
        }
      }
      shapes.push(part);
    }
    // Shuffle numbering so the labels don't give away the cutting order.
    const ids = shapes.map((_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) {
      let k = rng(i + 1);
      [ids[i], ids[k]] = [ids[k], ids[i]];
    }
    goal = goal.map((v) => ids[v]);
    shapes = ids.map((_, i) =>
      normalize(shapes[ids.indexOf(i)].map((j) => [j % n, Math.floor(j / n)])),
    );
  }
  return {
    type,
    d,
    n,
    goal,
    origin,
    shapes,
    title: record[["prints", "tiles", "routes"].indexOf(type)],
    state: { grid, piece: 0, turns: 0, cross: false, hints: 0, moves: 0 },
  };
}
function liveCells(p) {
  const {
      n,
      origin,
      state: { grid },
    } = p,
    live = new Set([origin]);
  let loose = 0;
  for (const i of live)
    for (let k = 0; k < 4; k++)
      if (grid[i] & (1 << k)) {
        let j = nextTo(n, i, k);
        if (j >= 0 && grid[j] & (1 << ((k + 2) % 4))) live.add(j);
        else loose++;
      }
  return { live, loose };
}
export function won(p) {
  const {
    type,
    n,
    state: { grid },
  } = p;
  if (type === "tiles") return !grid.includes(-1);
  if (type === "routes") {
    const { live, loose } = liveCells(p);
    return !loose && live.size === n * n;
  }
  for (let i = 0; i < n; i++)
    for (let v of [true, false])
      if (clue(p, i, v) !== clue(p, i, v, grid)) return false;
  return true;
}
export function launch(s, type, d) {
  const p = design(type, d);
  if (s.progress[type + d]) p.state = copy(s.progress[type + d]);
  p.undo = [];
  p.replay = !!s.solved[type][d];
  return p;
}
function orient(p) {
  let { piece, turns } = p.state,
    sh = p.shapes[piece];
  for (let i = 0; i < turns; i++) sh = turn(sh);
  return sh;
}
function lift(p, id) {
  p.state.grid = p.state.grid.map((k) => (k === id ? -1 : k));
  p.state.piece = id;
  p.state.turns = 0;
}
function hint(p) {
  let { type, n, goal, state: s } = p;
  s.hints++;
  let i = goal.findIndex(
    (v, j) =>
      s.grid[j] !== v && (v === 1 || type !== "prints" || s.grid[j] === 1),
  );
  if (i < 0) return;
  if (type === "tiles") {
    let id = goal[i];
    if (s.grid.includes(id)) lift(p, id);
    for (let j = 0; j < goal.length; j++)
      if (goal[j] === id && s.grid[j] !== -1) lift(p, s.grid[j]);
    goal.forEach((x, j) => {
      if (x === id) s.grid[j] = x;
    });
    s.piece = Math.max(
      0,
      p.shapes.findIndex((x, i) => !s.grid.includes(i)),
    );
    s.turns = 0;
  } else if (type === "prints") {
    // Confirm one full line of the artist's solution including empty cells.
    for (let j = Math.floor(i / n) * n, k = 0; k < n; k++)
      s.grid[j + k] = goal[j + k] || -1;
  } else s.grid[i] = goal[i];
}
export function playPuzzle(p, op, i) {
  let { n, state: s, type } = p;
  if (won(p)) return;
  if (op === "cross") {
    s.cross = !s.cross;
    return;
  }
  if (op === "piece") {
    s.piece = i;
    s.turns = 0;
    return;
  }
  if (op === "turn") {
    s.turns = (s.turns + 1) % 4;
    return;
  }
  if (op === "undo") {
    if (p.undo.length) p.state = p.undo.pop();
    return;
  }
  const save = copy(s);
  p.message = "";
  if (op === "hint") hint(p);
  else if (op === "reset") p.state = design(type, p.d).state;
  else if (op === "cell" || op === "x") {
    if (type === "prints") {
      let c = op === "x" || s.cross ? -1 : 1;
      s.grid[i] = s.grid[i] === c ? 0 : c;
    }
    if (type === "routes") s.grid[i] = rot(s.grid[i]);
    if (type === "tiles") {
      const old = s.grid[i];
      if (old !== -1) lift(p, old);
      else {
        if (s.grid.includes(s.piece)) {
          p.message = "Lift this piece first.";
          return;
        }
        const sh = orient(p),
          pts = sh.map(([u, v]) => [
            u - sh[0][0] + (i % n),
            v + Math.floor(i / n),
          ]);
        if (
          pts.some(
            ([x, y]) => x < 0 || x >= n || y >= n || s.grid[y * n + x] !== -1,
          )
        ) {
          p.message = "That overlaps an edge or another piece. Try rotating.";
          return;
        }
        for (const [x, y] of pts) s.grid[y * n + x] = s.piece;
        s.piece = Math.max(
          0,
          p.shapes.findIndex((x, i) => !s.grid.includes(i)),
        );
        s.turns = 0;
      }
    }
  }
  s.moves++;
  p.undo.push(save);
  if (p.undo.length > 80) p.undo.shift();
}
export function recordPuzzle(s, p) {
  const { type, d } = p;
  if (!p.replay) {
    if (!won(p)) {
      s.progress[type + d] = copy(p.state);
      return false;
    }
    delete s.progress[type + d];
    s.solved[type][d] = {
      day: s.day,
      hints: p.state.hints,
      moves: p.state.moves,
    };
    const fx =
      type === "tiles"
        ? { performance: 2, cash: 9 }
        : type === "prints"
          ? { school: 2, stress: -2 }
          : { bond: 1, stress: -2 };
    apply(s, fx, "Studio • " + p.title);
    notify(s, "Portfolio • " + p.title, "album");
    return true;
  }
  return false;
}
export function studioList(s, type) {
  return (
    `<p>${series[type][2]}</p>${h("July • " + Object.keys(s.solved[type]).length + " / 31 finished")}<div class="photogrid smallgrid">` +
    portfolio
      .map((a, i) => {
        let d = i + 1,
          b = design(type, d),
          win = s.solved[type][d],
          res = s.progress[type + d];
        return btn(
          `puzzle:${type}:${d}`,
          `<span class="eyebrow">${d > s.day ? icon("lock") : win ? icon("check") : res ? "Resume" : "Day " + d}</span><b>${esc(b.title)}</b><small>${b.n} × ${b.n}</small>`,
          win ? "lesson solved" : "lesson",
          d > s.day,
        );
      })
      .join("") +
    "</div>"
  );
}
const pieceView = (sh, id) => {
  const w = Math.max(...sh.map((p) => p[0])) + 1,
    h = Math.max(...sh.map((p) => p[1])) + 1;
  return `<svg class="offcut" viewBox="0 0 ${w * 10} ${h * 10}" width="${w * 10}" height="${h * 10}">${sh.map(([x, y], j) => `<rect x="${10 * x + 0.4}" y="${10 * y + 0.4}" width="9.2" height="9.2" fill="${colors[id % colors.length]}"/>${j ? "" : `<circle cx="${10 * x + 5}" cy="${10 * y + 5}" r="2.4" fill="#111426"/>`}`).join("")}</svg>`;
};
export function puzzleView(p, day = 31) {
  const { type, d, state: s, n } = p,
    done = won(p),
    print = type === "prints",
    tile = type === "tiles";
  let board = "",
    tray = "";
  const chip = (i, html, cls = "") =>
    btn(
      "puz:cell:" + i,
      html,
      "pcell " + cls,
      done,
      `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}`,
    );
  if (print) {
    let span = 0;
    const numbers = (i, v) => {
      const txt = clue(p, i, v);
      span = Math.max(span, txt.split(" ").length);
      return `<div class="clue ${v ? "vertical" : ""} ${txt === clue(p, i, v, s.grid) ? "ok" : ""}">${v ? txt.replaceAll(" ", "<br>") : txt}</div>`;
    };
    board =
      "<div></div>" +
      Array.from({ length: n }, (_, i) => numbers(i, true)).join("");
    s.grid.forEach((v, i) => {
      if (i % n === 0) board += numbers(Math.floor(i / n), false);
      board += chip(
        i,
        v === -1 ? "×" : "",
        (v === 1 ? "ink " : "") +
          ((i % n) % 5 === 0 ? "v5 " : "") +
          (Math.floor(i / n) % 5 === 0 ? "h5" : ""),
      );
    });
    p.span = span;
  } else if (tile) {
    board = s.grid
      .map((v, i) =>
        chip(
          i,
          v === -1
            ? ""
            : `<span style="background:${colors[v % colors.length]}">${v + 1}</span>`,
        ),
      )
      .join("");
    tray =
      '<div class="tray">' +
      p.shapes
        .map((shape, j) =>
          btn(
            `puz:piece:${j}`,
            `${pieceView(j === s.piece ? orient(p) : shape, j)}<small>${j + 1}</small>`,
            s.piece === j ? "held" : "",
            s.grid.includes(j),
          ),
        )
        .join("") +
      "</div>";
  } else {
    let { live } = liveCells(p);
    board = s.grid
      .map((v, i) =>
        chip(
          i,
          `<i></i>` +
            steps
              .map((_, k) =>
                v & (1 << k)
                  ? `<span style="transform:rotate(${k * 90}deg)"></span>`
                  : "",
              )
              .join(""),
          (live.has(i) ? "wired " : "") + (i === p.origin ? "origin" : ""),
        ),
      )
      .join("");
  }
  return `<div class="worktable"><div class="gridp ${type}" style="--n:${n};--span:${p.span || 0}">${board}</div><div class="toolbox"><div class="eyebrow">July ${d} · ${s.moves} moves</div><h2>${esc(p.title)}</h2>${done ? card("Completed" + (p.replay ? " • replay" : ""), portfolio[d - 1][4] + (p.replay ? "" : type === "tiles" ? " • +₱9 piecework" : print ? " • Education +2" : " • Family bond +1"), "win") + group([btn("back", "Portfolio", "primary"), ...(d < day ? [btn(`nextp:${type}:${d + 1}`, "Next")] : [])]) : `<p>${series[type][2]}</p>${tray}${group([print ? btn("puz:cross", s.cross ? "× Marking blanks" : "■ Inking", s.cross ? "" : "active") : tile ? btn("puz:turn", icon("replay") + " Rotate") : "", btn("puz:undo", "Undo", "", !p.undo.length), btn("puz:hint", "Hint"), btn("puz:reset", "Reset")])}<small>${p.message || "Progress saved when you leave. Hints use the original solution."}</small>`}</div></div>`;
}
