import { shifts, weather } from "../data/world.js";
import { wage, apply, blocked, food } from "./ledger.js";
import { startTalk } from "../engine/simulation.js";
export function activities(s) {
  const strong = s.tired < 75 && s.hunger < 70,
    low = s.health < 50 || s.stress > 75;
  const hot = weather(s.day) === "Hot";
  return {
    rest: [
      "Take a breather",
      { tired: s.flags.fanFixed ? -34 : -29, stress: -6, minutes: 60 },
      "Humiga ako nang walang alarm. Sa unang limang minuto, hindi tumigil ang listahan sa isip ko. Sa sumunod, puro tunog ng kalye na lang.",
      2,
    ],
    water: [
      "Refill your bottle",
      { items: { water: -1 }, tired: hot ? -12 : -7, hunger: -5, minutes: 5 },
      "Sumakit nang kaunti ang ngipin ko sa lamig. Minsan iyon lang ang kailangan para magising.",
    ],
    cat: [
      "Keep Mingming company",
      { minutes: 20, stress: -9 },
      "Pinanood niya akong iguhit ang bigote niya. Sa huling guhit, iniupo niya ang buong katawan sa papel.",
    ],
    laundry: [
      "Hand wash the uniforms",
      { minutes: 40, tired: 6, items: { soap: -1 }, school: 2, bond: 2 },
      "Naipiga namin ni Lara ang tubig sa huling uniporme. Kahit pahilis sa sampayan, kasya.",
    ],
    wash: [
      "Wash up",
      { minutes: 20, health: 1, tired: -7, stress: -3 },
      "Mahina ang gripo sa umaga. Pero umaabot ang amoy ng sabon hanggang sa buong bahay.",
    ],
    tidy: [
      "Wash dishes & towels",
      { minutes: 35, tired: 6, items: { soap: -1 }, bond: 3, health: 2 },
      "Inuna ko ’yung plato bago matuyo ang kanin. Sa dulo, magkatabi nang natutuyo ang lumang tuwalya at ’yung bago.",
    ],
    prep: [
      "Help prepare baon",
      { minutes: 55, tired: 9, items: { meal: 1 }, bond: 3, trust: 1 },
      "Nakapagbalot kami ng isang dagdag na ulam mula sa share ng kusina. Hindi man ako kasingbilis ni Ma, kaya ko nang pantayin ang tiklop.",
      1,
      "a",
    ],
    study: [
      "Work on your plate",
      {
        minutes: 75,
        tired: 10,
        school: strong ? 6 : 2,
        stress: strong ? -2 : 4,
      },
      strong
        ? "May bagong guhit ang mapa. Sa wakas, may pasukan na hindi tatama ang pinto sa nakaupong pasahero."
        : "Tatlong beses kong binura ’yung parehong linya. Mas maayos siguro kamay ko pagkatapos kumain o magpahinga.",
      1,
    ],
    snack: [
      "Fish balls • merienda",
      { minutes: 15, cash: -15, hunger: -20, stress: -3 },
      "Hindi ko naisawsaw ’yung huli. Masyado akong nakatutok sa tumitirang bata. Pasok, walang sabit.",
    ],
    lunch: [
      "Order pancit",
      { minutes: 25, cash: -25, hunger: -42, tired: -5 },
      "Magkaiba ng kulay ang plato at mangkok pero magkapareho ang tunog pag inilalapag ni Ma sa counter.",
    ],
    care: [
      "Family check-in",
      { minutes: 50, health: low ? 7 : 3, stress: -4 },
      s.day >= 19
        ? "Naipakita namin sa desk ang listahan ng mga tanong. Isinulat ni Ma kung kailan siya dapat bumalik."
        : "Kumuha ako ng kopya ng oras ng health center. Nasa likod ng kalendaryo, kasama ng mga emergency number.",
      1,
      null,
      s.daily.care ? "Already visited" : "",
    ],
    aid: [
      "Community pantry",
      { minutes: 50, tired: 6, items: { rice: 2, veg: 1, water: 1 } },
      "Isinulat ko ang pangalan namin sa listahan. Ang nagbabantay, siya rin ang huling pipila. Sa susunod, pwede rin kaming tumulong.",
      1,
      null,
      food(s) > 1
        ? "Priority for households with fewer than two full meals"
        : s.flags.lastAid && s.day - s.flags.lastAid < 4
          ? "One share per household every four days"
          : "",
    ],
    shift: [
      "Work a scheduled shift",
      wage(s),
      "Nakahabol ang huling pahina bago maubos ang tinta. Binilang ni Tess ang handling allowance ko. Ang regular na sweldo, sa susunod na buwan pa.",
      1,
      "t",
      !shifts.includes(s.day)
        ? "No shift today"
        : s.clock > 960
          ? "Last start was 4 PM"
          : "",
    ],
    extra: [
      "Cover a closing batch",
      {
        minutes: 90,
        cash: 72,
        tired: 19,
        stress: 5,
        school: -2,
        performance: 2,
      },
      "Sa liwanag ng monitor, kahit ang labas kulay papel na rin. May bayad ang oras. Yung pagod, dala ko pa rin pauwi.",
      1,
      "t",
      !s.daily.shift
        ? "Work your scheduled shift first"
        : ![4, 8, 13, 18, 22, 27, 30].includes(s.day)
          ? "No extra batch on the roster"
          : "",
    ],
    fan: [
      s.flags.fanFixed ? "Test the repaired fan" : "Have the fan serviced",
      s.flags.fanFixed
        ? { minutes: 10, tired: -4 }
        : { minutes: 40, cash: -85, tag: "fanFixed", health: 2 },
      s.flags.fanFixed
        ? "Pantay na ang ikot. Pati ’yung papel sa mesa, nagawa nang liparin."
        : "Binalik ng tindahan ang lumang piyesa. Hindi ako makapaniwalang ganun kaliit ang pinagmumulan ng ingay.",
      1,
      null,
      s.day < 16 ? "The fan still works. Its familiar hum fills the room." : "",
    ],
  };
}
export function actionBlock(s, k) {
  let [, f, , limit = 1, , why] = activities(s)[k];
  return (
    why ||
    ((s.daily[k] || 0) >= limit
      ? "Done for today"
      : s.clock + f.minutes > 1410
        ? "Not enough time tonight"
        : blocked(s, f))
  );
}
export function act(s, k) {
  const a = activities(s)[k];
  if (actionBlock(s, k)) return false;
  s.daily[k] = (s.daily[k] || 0) + 1;
  apply(s, a[1], a[0], a[4]);
  if (k === "shift") s.workDays++;
  if (k === "aid") s.flags.lastAid = s.day;
  if (k === "extra") s.flags.extraCount = (s.flags.extraCount || 0) + 1;
  if (!s.flags["seen." + k]) {
    s.flags["seen." + k] = true;
    startTalk(s, "act" + k, "m", a[0], "i:" + a[2]);
  }
  return true;
}
export const meals = {
  veg: [
    "Ginisang gulay",
    { veg: -1, oil: -1 },
    4,
    3,
    "Naamoy ni Lara ang bawang mula sa pinto. Naglabas na siya ng tatlong plato.",
  ],
  eggs: [
    "Itlog at sinangag",
    { eggs: -1, oil: -1 },
    2,
    4,
    "Nag-agawan kaming tatlo sa tutong. Pati ang luma naming sandok, bumigay sa saya.",
  ],
  boil: [
    "Nilagang itlog",
    { eggs: -1, water: -1 },
    2,
    1,
    "Hinati ni Ma nang pantay ang itlog. Kahit ang pula, tatlong piraso.",
  ],
  broth: [
    "Sinigang na gulay",
    { veg: -1, water: -1 },
    3,
    2,
    "Bumalik sa akin yung amoy ng lutuan ni Lola nung itinabi ko yung sabaw para kay Ma.",
  ],
  meal: [
    "Reheat packed ulam",
    { meal: -1 },
    1,
    2,
    "Inayos namin sa mesa ang ulam galing sa labas. May nakasingit pang sulat na “Ingat.”",
  ],
};
export function recipe(s, k) {
  const [, items, health, bond] = meals[k];
  return {
    items: { rice: -1, ...items, water: s.stock.water ? -1 : items.water || 0 },
    minutes: k === "meal" ? 12 : 35,
    hunger: -52,
    tired: -6,
    health,
    bond,
    affection: 1,
  };
}
export function cook(s, k) {
  const f = recipe(s, k);
  if (s.daily.meal || blocked(s, f) || s.clock + f.minutes > 1410) return false;
  apply(s, f, "Family meal • " + meals[k][0], "a");
  s.daily.meal = k;
  s.meals++;
  if (!s.flags["recipe." + k]) {
    s.flags["recipe." + k] = true;
    startTalk(s, "cook" + k, "m", meals[k][0], "i:" + meals[k][4]);
  }
  return true;
}
