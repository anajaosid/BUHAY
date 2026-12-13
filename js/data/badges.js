import { debt, unpaid } from "../systems/ledger.js";
export const awards = {
  payday: [
    "First Payday",
    "Decide what to do with the envelope.",
    "wallet",
    (s) => s.flags["1a"] !== undefined,
  ],
  price: [
    "Presyong Tumaas",
    "Compare the new quotes with Noel.",
    "basket",
    (s) => s.done["5a"],
  ],
  trip: [
    "Diskarte sa Pamasahe",
    "Take the jeep and walk a full route.",
    "jeep",
    (s) => s.flags.ride && s.flags.walk,
  ],
  paid: [
    "Responsableng Pagbabayad",
    "Settle rent and electricity.",
    "bill",
    (s) => s.paid.rent === 4000 && s.paid.power === 1200,
  ],
  family: [
    "Family First",
    "Finish Ana’s follow-up with her.",
    "heart",
    (s) => s.done["21a"],
  ],
  last: [
    "Last Day of the Month",
    "Open the ledger on July 31.",
    "calendar",
    (s) => s.day === 31,
  ],
  siblings: [
    "Ate at Kuya",
    "Share the rooftop recording with Lara.",
    "mic",
    (s) => s.flags.letter,
  ],
  trust: [
    "A Mother’s Trust",
    "Have 60 trust with Ana and complete her consultation.",
    "sun",
    (s) => s.rel.a.trust >= 60 && s.flags.reviewed,
  ],
  pre: [
    "Friend in Need",
    "Help Carlo with his shoes and his room search.",
    "people",
    (s) => s.done["11b"] && s.flags["2b"] === 0,
  ],
  connect: [
    "Neighborhood Connection",
    "Help Mercy with her books and Jun with the wall.",
    "home",
    (s) => s.flags["16b"] === 0 && s.flags["14a"] === 1,
  ],
  shade: [
    "Masilungan",
    "Walk through all 14 completed public-space plans.",
    "map",
    (s) => Object.keys(s.done).filter((k) => k.endsWith("p")).length === 14,
  ],
  collect: [
    "Mga Bakas",
    "Collect 15 object memories.",
    "photo",
    (s) => Object.keys(s.found).length >= 15,
  ],
  play: [
    "Sa Papel",
    "Finish a sketch, a sheet layout and an audio route.",
    "star",
    (s) =>
      ["prints", "tiles", "routes"].every(
        (k) => Object.keys(s.solved[k]).length,
      ),
  ],
  ball: [
    "Sa Kanto",
    "Make three baskets in one visit.",
    "ball",
    (s) => s.flags.baskets,
  ],
  strong: [
    "Walang Sumuko",
    "Reach the last night with debt or obligations still to face.",
    "moon",
    (s) => s.done["31a"] && (debt(s) || unpaid(s)),
  ],
  keep: [
    "Pinili ang Pamilya",
    "Protect the family’s money.",
    "heart",
    (s) => s.ending === "keep",
  ],
  loss: [
    "Huling Taya",
    "Witness the cost of the final wager.",
    "moon",
    (s) => s.ending === "loss",
  ],
  both: [
    "May Bukas Pa",
    "See both outcomes and carry the story home.",
    "sun",
    (_, a) => a.keep && a.loss,
  ],
};
export function earn(s, album) {
  let fresh = [];
  for (const [id, [, , , test]] of Object.entries(awards))
    if (!album[id] && test(s, album)) {
      album[id] = { day: s.day, when: new Date().toISOString() };
      fresh.push(id);
    }
  return fresh;
}
