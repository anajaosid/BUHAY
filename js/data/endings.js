import { peso, unpaid, food } from "../systems/ledger.js";
export const finalChoices = [
  "Subukan ang Scatter gamit ang natitirang pera.",
  "Huwag sumugal. Itabi ang natitirang pera para sa pamilya.",
];
export const finales = {
  loss: {
    title: "Huling Taya",
    label: "Bad ending",
    achievement: "loss",
    subtitle:
      "Sometimes desperation makes us believe that one more chance will solve everything. But the money was never something he could afford to lose.",
    shots: (s) => [
      [
        "room",
        "o",
        "Sa loob ng ilang segundo, walang ibang ilaw sa silid kundi ang maliit na parihaba sa kamay ni Miguel.",
        "balance",
      ],
      [
        "home",
        "o",
        "Tulog na si Ana. Sa kabilang dulo ng sala, patuloy ang ikot ng electric fan. Bawat ikot, may maikling lagitik.",
        "asleep",
      ],
      [
        "home",
        "o",
        `Sa ibabaw ng mesa: ang pitakang walang laman, ${unpaid(s) ? "mga hindi pa nababayarang papel" : "ang unang singil para sa susunod na buwan"}, at isang lapis na nakaturo sa unang araw ng bagong buwan.`,
        "wallet",
      ],
      ["room", "m?", "Akala ko makakabawi ako.", "balance"],
      ["room", "m~", "Pero naubos ko pa.", "balance"],
      [
        "street-night",
        "o",
        "Pinatay niya ang screen. Walang nagbago sa halagang kailangan pa nila. Sa labas, may unang jeep nang dumaan sa kanto.",
        "dark",
      ],
    ],
  },
  keep: {
    title: "May Bukas Pa",
    label: "Secret ending",
    achievement: "keep",
    subtitle:
      "Things are still difficult. But tomorrow is another chance to keep going.",
    shots: (s) => [
      [
        "room",
        "o",
        "Itinaob niya ang telepono. Kinuha niya ang papel sa ilalim ng unan at dinala sa kusina.",
        "down",
      ],
      ["kitchen", "a?", "Anak, bakit gising ka pa?", "mother"],
      [
        "kitchen",
        "m?",
        "Ma, may natira pa tayong pera. Hindi man marami, pero hindi ko na isinugal.",
        "together",
      ],
      ["kitchen", "a~", "Salamat, Miguel.", "together"],
      ["kitchen", "m+", "Susubukan pa natin bukas.", "together"],
      [
        "home",
        "o",
        `Hinila ni Ana ang isa pang upuan. Dumating si Lara, antok pa. ${peso(s.cash)} ang hawak nila. ${unpaid(s) ? `May ${peso(unpaid(s))} pang hindi bayad sa listahan.` : "May panibagong singil sa upa sa susunod na buwan."}`,
        "family",
      ],
      [
        "home",
        "l",
        food(s)
          ? "Kuya, ano’ng una kong isusulat? Kanin muna?"
          : "Una sa listahan, pagkain. Ako ang magsusulat, Kuya.",
        "family",
      ],
      [
        "roof",
        "o",
        "Nang sumilip ang araw, may tubig pa rin sa mga yero. Mula sa unang bukas na bintana, tumunog ang kutsarang nakatama sa tasa.",
        "dawn",
      ],
    ],
  },
};
export const message =
  "Sometimes, surviving another day is already an achievement.";
