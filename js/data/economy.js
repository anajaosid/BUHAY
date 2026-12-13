// Fictional July balance sheet, in whole Philippine pesos. These are not statistics.
export const START = 8500;
export const PLAN = {
  Rent: 4000,
  Electricity: 1200,
  Groceries: 2000,
  Transportation: 1000,
  School: 800,
  Water: 250,
  "Emergency reserve": 500,
};
export const dues = {
  rent: ["Rent", 4000, 16],
  power: ["Electricity", 1200, 18],
  water: ["Water", 250, 14],
  school: ["School allowance", 800, 26],
};
export const tips = { 8: 150, 15: 180, 29: 105 };
// Price is per package. Stock is measured in usable household portions.
export const goods = {
  rice: ["Rice", "1 kg", 55, 2, "Two days of rice at half a kilo per day."],
  eggs: ["Eggs", "4 pcs", 48, 2, "Two pairs for breakfast or dinner."],
  veg: ["Vegetables", "bundle", 80, 3, "Three shares of seasonal greens."],
  oil: ["Cooking oil", "bottle", 95, 10, "Ten measures for the pan."],
  water: [
    "Drinking water",
    "refill",
    25,
    5,
    "Five refills for the household jug.",
  ],
  meal: [
    "Packed ulam",
    "portion",
    38,
    1,
    "One shared side dish. Can replace eggs or vegetables.",
  ],
  medicine: [
    "Prescription",
    "packet",
    135,
    1,
    "Only for the health center follow-up.",
  ],
  supplies: [
    "School supplies",
    "set",
    95,
    1,
    "Paper, pencils and a folder for Lara’s reporting.",
  ],
  fare: ["Jeepney tickets", "pair", 26, 2, "One ticket covers one ride."],
  soap: ["Laundry soap", "pack", 21, 3, "Three washes."],
};
export const change = [
  {},
  { rice: 5, eggs: 4, veg: 8, oil: 5 },
  { rice: 5, eggs: 4, veg: 6, oil: 5 },
  { rice: 5, eggs: 6, veg: 8, oil: 7 },
  { rice: 7, eggs: 6, veg: 12, oil: 7 },
  { rice: 7, eggs: 4, veg: 10, oil: 7 },
  { rice: 6, eggs: 4, veg: 6, oil: 7 },
];
export const priceStory = [
  "Opening quotes for July.",
  "Higher deliveries and wholesale costs.",
  "A new harvest eases vegetable prices.",
  "Route diversions raise freight costs.",
  "Rain damaged part of the crop.",
  "Egg deliveries resume; greens recover.",
  "A pooled truck lowers some costs.",
];
export const vendors = {
  noel: ["Noel • stall 4", { rice: 0, eggs: 0, veg: 0, oil: 0, water: 0 }],
  coop: ["Co-op • stall 8", { rice: 3, eggs: -2, veg: -4, oil: 4, water: 0 }],
  mercy: [
    "Mercy • tingi",
    { rice: 5, eggs: 2, oil: 4, soap: 1, water: 0, fare: 0, meal: 5 },
  ],
  mart: [
    "Bente Mart",
    { eggs: 7, oil: 8, water: 5, medicine: 0, supplies: 0, fare: 0, soap: 0 },
  ],
  diner: ["Kainan", { meal: 0, eggs: 2, veg: 2 }],
};
export const statNames = {
  health: "Family health",
  school: "Education",
  bond: "Family bond",
  stress: "Stress",
  tired: "Fatigue",
  hunger: "Hunger",
  performance: "Work quality",
};
