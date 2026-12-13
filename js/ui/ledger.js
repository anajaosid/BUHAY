import { chapter, time } from "../data/world.js";
import {
  dues,
  goods,
  statNames,
  PLAN,
  START,
  vendors,
  priceStory,
} from "../data/economy.js";
import {
  price,
  free,
  food,
  left,
  peso,
  unpaid,
  overdue,
  debt,
  deadline,
  expected,
  stability,
  blocked,
  summary,
  basketCost,
} from "../systems/ledger.js";
import {
  meals,
  recipe,
  activities,
  actionBlock,
} from "../systems/activities.js";
import { btn, icon, esc, group, h, card, row } from "./dom.js";
export const moneyCell = (t, m, c = "") =>
  `<div class="cell ${c}"><small>${t}</small><b>${peso(m)}</b></div>`;
export const moneyStrip = (s) =>
  `<div class="cells">${moneyCell("Cash on hand", s.cash)}${moneyCell("Reserved", s.reserve)}${moneyCell("Available", free(s), "gold")}</div>`;
export const isFree = (a) =>
  a.screen === "play" && !a.s.active && !a.s.inbound && !a.s.choice;
export const gauge = (title, n, col = "") =>
  `<div class="stat ${col}"><div class="between">${title}<b>${n}</b></div><div><i style="width:${Math.min(100, n)}%"></i></div></div>`;
export function stats(s) {
  return `${moneyStrip(s)}<div class="statgrid">${gauge("Household stability", stability(s), "gold")}${gauge("Full meals · days", food(s))}${Object.entries(
    statNames,
  )
    .map(([k, label]) =>
      gauge(
        label,
        s[k],
        ["stress", "hunger", "tired"].includes(k) ? "red" : "",
      ),
    )
    .join(
      "",
    )}</div>${card("How the household feels", "Hunger and fatigue slow trips and lower your handling allowance. Rest, share a meal or eat at the carinderia. Low health changes shifts and Ana’s recovery. Stress, overdue bills and a low pantry affect sleep and stability. A close family eases stress at night.")} ${card("Miguel’s month", `${s.workDays} shifts · ${s.meals} meals prepared · ${Object.keys(s.visited).length} locations visited. The drafting plate and your job reflect education and work quality.`)}${group([btn("open:people", "Relationships"), btn("open:bills", "Expenses"), btn("open:inventory", "Inventory")])}`;
}
const exBtn = (s, cmd, label, fx, locked = false) =>
  btn(cmd, label, "", locked || !!blocked(s, fx), blocked(s, fx));
export function bills(a) {
  const s = a.s,
    active = isFree(a),
    due = overdue(s);
  const paid = Object.values(s.paid).reduce((a, b) => a + b, 0),
    spent = s.ledger.reduce((a, t) => (t.cash < 0 ? a - t.cash : a), 0),
    got = s.ledger.reduce((a, t) => (t.cash > 0 ? a + t.cash : a), 0);
  return (
    moneyStrip(s) +
    `<div class="cells secondary">${moneyCell("Unpaid bills", unpaid(s))}${moneyCell("Debt incl. arrears", debt(s), debt(s) ? "red" : "")}${moneyCell("Expected · not cash", expected(s))}</div>` +
    group([
      btn("open:plan", "Monthly plan"),
      btn("open:ledger", "Transactions"),
      btn("open:stats", "Household"),
    ]) +
    (!active
      ? `<p class="hint note">View only during a scene. Return to exploration to make payments.</p>`
      : "") +
    h("Obligations") +
    Object.entries(dues)
      .map(([k, [label, total, d]]) => {
        const n = left(s, k);
        return `<section class="debtrow"><div class="between"><b>${label}</b><b class="${!n ? "green" : due.includes(k) ? "red" : "gold"}">${n ? peso(n) + " left" : icon("check") + " Paid"}</b></div><small>${peso(total - n)} of ${peso(total)} paid · ${due.includes(k) ? "Overdue since " : s.extensions[k] ? "Extended to " : "Due "}July ${deadline(s, k)}</small>${n && active ? group([btn("pay:" + k, "Pay " + peso(n), "", n > free(s)), ...(n > 1 && free(s) > 0 ? [btn("open:part:" + k, "Pay part")] : [])]) : ""}</section>`;
      })
      .join("") +
    h("Emergency envelope") +
    `<p>Reserved money is still yours. Release it before paying a bill. All envelopes are counted together on the last night.</p>` +
    (active
      ? group([
          exBtn(s, "reserve:100", "Save ₱100", { reserve: 100 }),
          exBtn(s, "reserve:500", "Save ₱500", { reserve: 500 }),
          btn(
            "reserve:" + -s.reserve,
            "Release " + peso(s.reserve),
            "",
            !s.reserve,
          ),
        ])
      : "") +
    h("Temporary help") +
    card(
      "Carlo • " + peso(s.loan) + " owed",
      s.flags.advance
        ? "No interest. Your advance has been used."
        : "One no-interest advance of ₱350 is available from the middle of July. It is debt, not earnings.",
    ) +
    (active
      ? s.loan
        ? group([btn("repay", "Repay " + peso(s.loan), "", s.loan > free(s))])
        : !s.flags.advance && s.day >= 15
          ? group([btn("borrow", "Ask for the ₱350 advance")])
          : ""
      : "") +
    h("Reconciliation") +
    `<p>${peso(got)} confirmed inflows − ${peso(spent)} outflows = ${peso(s.cash)} on hand. ${peso(paid)} paid toward the four bills. Debt includes outstanding advances plus past-due amounts already in unpaid bills. Do not add the latter twice.</p><p class="hint">Expected is Ana’s outstanding scheduled tip shares and Carlo’s ₱27 in change. Neither is spendable until received. Future wages are not counted. Fictional game values.</p>`
  );
}
export function plan(s) {
  const total = Object.values(PLAN).reduce((a, b) => a + b);
  return `<div class="cells">${moneyCell("Opening cash", START)}${moneyCell("Plan", total)}${moneyCell("Funding gap", total - START, "red")}</div>${Object.entries(
    PLAN,
  )
    .map(
      ([t, m]) =>
        `<div class="line between"><span>${t}</span><b>${peso(m)}</b></div>`,
    )
    .join(
      "",
    )}${card("The numbers don’t fit", "₱8,500 is the combined household payday, not a daily allowance. The plan is ₱1,250 short, even before an emergency. Only rent, power, water and Lara’s allowance are bills. Buy food and rides as needed; the reserve is a target, not a charge.")} ${card("Income still to come", "Tip shares: July 8 • ₱150, 15 • ₱180, 22 • no share, 29 • ₱105. Part-time shifts pay handling allowances now; the regular wage falls next month. A completed cutting order pays ₱9 once.")}<p>Illustrative game prices, not official household statistics.</p>`;
}
export function ledger(s) {
  return (
    `${moneyStrip(s)}<div class="log">` +
    s.ledger
      .slice()
      .reverse()
      .map(
        (t) =>
          `<div class="line"><div class="between"><b>${esc(t.why)}</b><b class="${t.cash < 0 ? "red" : "green"}">${t.cash ? (t.cash > 0 ? "+" : "−") + peso(Math.abs(t.cash)) : "—"}</b></div><small>Jul ${t.d} · ${time(t.t)} · ${peso(t.balance)} cash · ${peso(t.reserve)} reserved · ${peso(t.debt)} debt</small>${Object.entries(
            t.items,
          )
            .filter(([, v]) => v !== 0)
            .map(
              ([k, v]) =>
                `<small>${v > 0 ? "+" : ""}${v} ${goods[k][0]} portions</small>`,
            )
            .join("")}</div>`,
      )
      .join("") +
    "</div>"
  );
}
export function inventory(a) {
  const s = a.s;
  return (
    (s.bags
      ? card(
          "On the way home",
          s.bags +
            " purchases in your bayong, included below. They travel with you and are put away when you reach home.",
        )
      : "") +
    `<div class="between"><b class="gold">${icon("bowl")} ${food(s)} days with rice & ulam</b><small>${s.daily.meal ? "Meal ready" : "Dinner not packed"}</small></div>` +
    card(
      "Shared pantry",
      "Buy in packs or by portion. Food goes into the household store even when you are away. Sleep uses one rice, one available side and drinking water unless you cook first. The community kitchen offers soup if nothing is left.",
    ) +
    group([
      btn("open:cook", "Plan a meal"),
      btn("open:album", "Memories"),
      ...(isFree(a) ? [btn("open:map", "Go shopping")] : []),
    ]) +
    `<div class="items">${Object.entries(goods)
      .map(
        ([k, [t, pack, n, qty, text]]) =>
          `<div class="card"><div class="between"><b>${t}</b><strong class="gold">×${s.stock[k]}</strong></div><small>${text}</small><small>Base ${peso(n)} / ${pack} · ${qty} use${qty > 1 ? "s" : ""}</small>${k === "supplies" && isFree(a) && s.stock.supplies ? btn("supplies", "Use for school", "", s.daily.usedSupplies || (!s.flags.kit && s.day === 23 && s.step === 0)) : ""}</div>`,
      )
      .join("")}</div>`
  );
}
export function cooking(a) {
  let s = a.s;
  return (
    `<p>One meal per day feeds everyone. A refill is used if available. You can also leave a simple meal to bedtime.</p>` +
    (s.daily.meal ? card("Ready for today", meals[s.daily.meal][0]) : "") +
    Object.entries(meals)
      .map(([k, [label]]) => {
        let f = recipe(s, k),
          why =
            blocked(s, f) ||
            (!isFree(a)
              ? "Exploration only"
              : s.loc !== "kitchen"
                ? "Cook in the kitchen"
                : s.daily.meal
                  ? "Meal done"
                  : s.clock + f.minutes > 1410
                    ? "Too late tonight"
                    : "");
        return row(
          "cook:" + k,
          label,
          summary(s, f) + (why ? "<br>" + why : ""),
          "bowl",
          "",
          why,
        );
      })
      .join("") +
    (s.loc !== "kitchen" && isFree(a)
      ? row("go:kitchen", "Go to the kitchen", "", "home", "primary")
      : "")
  );
}
export function shop(a, v) {
  const s = a.s,
    cart = a.cart,
    fx = basketCost(s, v, cart),
    ch = chapter(s.day).n;
  return (
    moneyStrip(s) +
    `<p class="note">${priceStory[ch - 1]} ${v === "noel" && s.flags["7x"] === 0 ? "Pooled delivery discount applied." : v === "coop" && s.flags["8a"] === 0 ? "Member price applied." : ""}</p>` +
    (s.loc === "market"
      ? `<div class="buttons tabs">${["noel", "coop"].map((q) => btn("vendor:" + q, vendors[q][0], v === q ? "active" : "")).join("")}</div><small>Compare before filling a basket. Switching stalls empties it.</small>`
      : "") +
    Object.keys(vendors[v][1])
      .map((k) => {
        let [name, u, , n] = goods[k];
        return [false, ...(n > 1 ? [true] : [])]
          .map((part) => {
            const id = k + (part ? ".1" : ""),
              qty = cart[id] || 0,
              cost = price(s, v, k, part);
            return `<div class="goodsline"><div class="grow"><b>${name} · ${peso(cost)}</b><small>${part ? "Tingi · 1 portion" : u + " · " + n + " use" + (n === 1 ? "" : "s")} · ${s.stock[k]} in stock${s.loc === "market" && !part ? ` · Other stall ${peso(price(s, v === "noel" ? "coop" : "noel", k))}` : ""}</small></div><div class="qty">${btn("qty:" + id + ":-1", "−", "", !qty, "Remove " + name)}<b>${qty}</b>${btn("qty:" + id + ":1", "+", "", qty >= 30 || cost - fx.cash > free(s), "Add " + name)}</div></div>`;
          })
          .join("");
      })
      .join("") +
    `<div class="checkout between"><b>Basket · ${peso(-fx.cash)}</b>${btn("buy:" + v, "Purchase", "primary", !fx.cash || blocked(s, fx))}</div>`
  );
}
export function activity(s, k) {
  let [t, f] = activities(s)[k],
    reason = actionBlock(s, k);
  let desc = {
    shift:
      "Four-hour shift. Regular pay is next month. Today’s handling allowance depends on arrival, hunger, fatigue and performance. On time by 9 AM. Latest start 4 PM.",
    extra:
      "A limited extra batch after your regular shift. It takes study time and energy.",
    aid: "For a household with fewer than two days of food. One allocation every four days. No loan.",
    fan: "The service fee is paid from available cash. The repaired fan improves rest.",
    study: "Rest and eat first for the most productive session.",
    prep: "Help with a batch of baon. Ana’s kitchen share brings a portion home.",
    care: "Attend a desk check-in. The story consultation remains a separate appointment.",
  }[k];
  return (
    `${desc ? `<p>${desc}</p>` : ""}${card(t, summary(s, f))}${reason ? `<p class="gold">${reason}</p>` : ""}${group([btn("act:" + k, t, "primary", reason), btn("back", "Back")])}` +
    (k === "shift"
      ? `${h("Also at Tinta")}${row("open:activity:extra", "Extra shift", actionBlock(s, "extra") || "90 min · ₱72", "clock")}${row("open:tiles", "Take a cutting order", "Optional piecework · ₱9 per new solution", "book")}`
      : "")
  );
}
