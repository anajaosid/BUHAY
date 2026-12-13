// A line-of-sight placement game inspired by penciling in public spaces on a survey map.
// Starting from walls, construct and certify a feasible set of stops before deriving the clues.
import { briefs } from "../data/silong.js";
import { copy, notify } from "../engine/simulation.js";
import { icon, btn, row, card, group, h, thumb } from "../ui/dom.js";
import { places, names } from "../data/world.js";

const deltas = [
  [1, 0],
  [-1, 0],
  [0, -1],
  [0, 1],
];
function adj(n, i, k) {
  let [dx, dy] = deltas[k],
    x = (i % n) + dx,
    y = Math.floor(i / n) + dy;
  return x < 0 || x >= n || y < 0 || y >= n ? -1 : y * n + x;
}
export function draft(id) {
  const num = Math.floor(id / 2),
    night = id % 2,
    n = 5 + Math.floor(num / 2) + night;
  let seed = 318937 * id + 2489;
  const pick = (n) => {
    seed = (Math.imul(seed, 22695477) + 1) >>> 0;
    return seed % n;
  };
  const squares = Array.from({ length: n * n }, (_, i) => i);
  const lots = squares.map((i) => pick(100) < 25 + (num % 3) * 3);
  const edges = squares.map((i) =>
    deltas.map((_, d) => adj(n, i, d)).filter((j) => j >= 0 && !lots[j]),
  );
  const rays = squares.map((i) => {
    if (lots[i]) return [];
    let v = [i];
    for (let d = 0; d < 4; d++) {
      let j = i;
      while ((j = adj(n, j, d)) >= 0 && !lots[j]) v.push(j);
    }
    return v;
  });
  const opens = squares.filter((i) => !lots[i]);
  let open = new Set(opens),
    stops = [];
  while (open.size) {
    const i = [...open][pick(open.size)];
    stops.push(i);
    for (const j of rays[i]) open.delete(j);
  }
  const count = squares.map((i) =>
    !lots[i] || pick(100) < Math.min(30, num * 2)
      ? null
      : edges[i].filter((j) => stops.includes(j)).length,
  );
  const fixed = stops.filter((i, z) => num > 0 && z === 0);
  const lanes = opens.filter(
    (i) =>
      !stops.includes(i) && (night || num >= 7) && pick(100) < (night ? 17 : 9),
  );
  return {
    id,
    num,
    n,
    night,
    opens,
    lots,
    edges,
    rays,
    stops,
    count,
    fixed,
    lanes,
    undo: [],
    state: {
      cells: squares.map((i) => (fixed.includes(i) ? 1 : 0)),
      pen: false,
      hints: 0,
    },
  };
}
export function surveyResult(p) {
  let covered = new Set(),
    conflict = new Set(),
    satisfied = new Set(),
    stations = 0,
    correct = true;
  const g = p.state.cells;
  for (let i of p.opens)
    if (g[i] === 1) {
      stations++;
      for (let j of p.rays[i]) {
        covered.add(j);
        if (j !== i && g[j] === 1) {
          conflict.add(i);
          conflict.add(j);
        }
      }
    }
  p.count.forEach((v, i) => {
    if (v === null) return;
    let k = p.edges[i].filter((j) => g[j] === 1).length;
    if (k === v) satisfied.add(i);
    else {
      correct = false;
      if (k > v) conflict.add(i);
    }
  });
  return {
    covered,
    conflict,
    satisfied,
    stations,
    win: correct && !conflict.size && covered.size === p.opens.length,
  };
}
export function launchSurvey(s, id) {
  let p = draft(id);
  p.replay = !!s.plans?.[id]?.done;
  if (!p.replay && s.plans?.[id]) p.state = copy(s.plans[id]);
  return p;
}
export function changeSurvey(p, cmd, num) {
  if (surveyResult(p).win) return;
  const { state: t } = p;
  if (cmd === "pen") {
    t.pen = !t.pen;
    return;
  }
  if (cmd === "undo") {
    if (p.undo.length) p.state = p.undo.pop();
    return;
  }
  p.undo.push(copy(t));
  if (p.undo.length > 120) p.undo.shift();
  if (cmd === "hint") {
    const wrong = p.opens.find((i) => t.cells[i] === 1 && !p.stops.includes(i));
    if (wrong !== undefined) t.cells[wrong] = -1;
    else t.cells[p.stops.find((i) => t.cells[i] !== 1)] = 1;
    t.hints++;
  } else if (
    cmd === "cell" &&
    p.opens.includes(num) &&
    !p.lanes.includes(num) &&
    !p.fixed.includes(num)
  ) {
    const ink = t.pen ? -1 : 1;
    t.cells[num] = t.cells[num] === ink ? 0 : ink;
  }
}
export function saveSurvey(s, p) {
  if (p.replay) return false;
  s.plans ??= {};
  let done = surveyResult(p).win;
  s.plans[p.id] = { ...copy(p.state), done };
  if (done && s.plans[p.id ^ 1]?.done) {
    let [when, , , title] = briefs[p.num];
    s.flags["site" + when] = true;
    notify(s, "Walk-through ready • " + title, "journal");
    return true;
  }
  return false;
}
export function briefList(s) {
  return (
    `<p>Draw the neighborhood’s network of shaded waiting places. Submit both the day and night plan for a site to open a personal walk-through with a resident. Come back anytime before the final night.</p>` +
    h(
      "Fieldwork · " + briefs.filter(([d]) => s.done[d + "p"]).length + " / 14",
    ) +
    briefs
      .map(([d, loc, who, title, brief], i) => {
        if (d > s.day)
          return row(
            "",
            "July " + d + " · " + title,
            places[loc].title,
            "lock",
            "",
            true,
          );
        return `<div class="site"><div class="flex">${thumb(loc)}<div><small>${names[who]} · ${places[loc].title}</small><b>${title}</b></div></div><p>${brief}</p>${group(
          [0, 1].map((n) => {
            const id = 2 * i + n,
              old = s.plans?.[id];
            return btn(
              "survey:" + id,
              icon(n ? "moon" : "sun") +
                (old?.done ? "Solved" : old ? "Resume" : n ? "Night" : "Day"),
              old?.done ? "solved" : "",
            );
          }),
        )}${s.done[d + "p"] ? '<small class="green">Walk-through complete</small>' : s.flags["site" + d] ? row("quest:" + d + "p", "Go to walk-through", "", "map", "primary") : ""}</div>`;
      })
      .join("")
  );
}
export function surveyView(p, s) {
  const result = surveyResult(p),
    [day, loc, who, title, brief] = briefs[p.num];
  const { n, state: t, night } = p;
  const grid = t.cells
    .map((v, i) => {
      const wall = p.lots[i],
        fixed = p.fixed.includes(i),
        lane = p.lanes.includes(i),
        active = v === 1,
        lamp = result.covered.has(i),
        good = result.satisfied.has(i),
        num = p.count[i];
      let cell = wall
        ? (num ?? "")
        : active
          ? icon(fixed ? "home" : night ? "moon" : "sun")
          : lane
            ? "≡"
            : v < 0
              ? "×"
              : "";
      return btn(
        "sv:cell:" + i,
        cell,
        "pcell " +
          (wall ? "block " : active ? "stop " : lamp ? "lit " : "") +
          (result.conflict.has(i) ? "clash " : good ? "good " : "") +
          (fixed ? "fixed " : "") +
          (lane ? "lane " : ""),
        wall || fixed || lane || result.win,
        `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1} · ${wall ? "Lot " + (num ?? "") : fixed ? "Existing station" : active ? "Shelter" : lane ? "Keep clear" : lamp ? "Served" : "Unserved"}`,
      );
    })
    .join("");
  return `<div class="worktable"><div class="gridp shadegrid ${night ? "evening" : ""}" style="--n:${n}">${grid}</div><div class="toolbox"><div class="eyebrow">${night ? "Night" : "Day"} · ${places[loc].title}</div><h2>${title}</h2><p>${brief}</p>${h(`${result.covered.size} / ${p.opens.length} spaces served`)}${result.win ? card("Plan filed", s.flags["site" + day] ? "Both studies complete. You can now inspect the site with " + names[who] + "." : "Finish the other plan to unlock a walk-through.", "win") + group([btn("back", "All sites"), s.flags["site" + day] ? (s.done[day + "p"] ? "" : btn("quest:" + day + "p", "Walk-through", "primary")) : btn("othersurvey:" + (p.id ^ 1), "Other plan", "primary")]) : `<p>A stop serves straight along its row and column up to a brown lot. Cover every blue street. Two stops must not see each other.</p><p>A numbered lot needs that many stops touching its sides, not corners. Green means exact. A house is fixed. Keep ≡ lanes served but empty.</p>${group([btn("sv:pen", t.pen ? "× Mark only" : icon("sun") + " Place stop", "active"), btn("sv:undo", "Undo", "", !p.undo.length), btn("sv:hint", "Hint")])}<small>Red means conflict. A hint adjusts one square toward Miguel’s sketch. Other valid layouts count too.</small>`}</div></div>`;
}
