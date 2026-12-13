// Cast order is shared with the two actor atlases. Short IDs key the sprite and portrait rows.
export const names = {
  m: "Miguel",
  a: "Ana",
  l: "Lara",
  c: "Carlo",
  j: "Mang Jun",
  y: "Aling Mercy",
  t: "Ate Tess",
  v: "Kuya Noel",
  b: "Bea",
  n: "Nurse Joy",
  o: "Narrator",
  i: "Miguel · Thoughts",
};
export const actors = Object.keys(names).slice(0, 10);
export const bios = {
  m: "Miguel Santos · 19 · Drafting student, part-time print shop assistant. Draws better when there’s noise.",
  a: "Ana Santos · 43 · Ma. Cooks at the carinderia. Knows exactly when to put the garlic in.",
  l: "Lara Santos · 13 · Radio club. Collects the noises people tune out.",
  c: "Carlo · Press operator. Knows three shortcuts to Cubao and the words to every videoke duet.",
  j: "Mang Jun · Our landlord. Retired carpenter, reluctant bookkeeper.",
  y: "Aling Mercy · Runs the sari-sari store. Has a shelf for everything, including lost things.",
  t: "Ate Tess · Schedules the print shop around its one working copier.",
  v: "Kuya Noel · Sells produce and organizes pooled deliveries.",
  b: "Bea · Lara’s co-producer. Wants to broadcast a whole game one day.",
  n: "Nurse Joy · Keeps the local health center’s referrals moving.",
};
export const people = ["a", "l", "c", "j", "y", "t"];
export const chapters = [
  [
    1,
    "Payday",
    "Isang sobre, pitong paglalaanan. Sa likod ng payslip, may espasyo pa para sa drawing.",
    "Sa unang tiklop ng papel, nagkasya kaming tatlo.",
  ],
  [
    5,
    "Presyo",
    "Sa parehong perang dala ni Ana noong nakaraang linggo, ibang bayong na ang maiuuwi niya ngayon.",
    "Pati ang presyo, may pinanggalingan.",
  ],
  [
    10,
    "Pamasahe",
    "Ang layo ng bahay sa trabaho, hindi lang kilometro ang sukat.",
    "Minuto ang pagitan ng maraming desisyon.",
  ],
  [
    14,
    "Bayarin",
    "Magkakasunod ang petsa sa mga puting papel. Magkakalayo ang sahod.",
    "May pangalan sa kabilang dulo ng resibo.",
  ],
  [
    19,
    "Emergency",
    "Kanina pa dapat kumakalansing ang sandok ni Ana. Tahimik ang kusina.",
    "Hindi lang si Ma ang marunong mag-alaga.",
  ],
  [
    23,
    "Sakripisyo",
    "Isang rolyo na lang ng papel. Dalawang deadline. Pareho nilang kailangan ng mesa.",
    "Minsan ang pagsuporta, pagtabi muna.",
  ],
  [
    28,
    "Katapusan ng Buwan",
    "Sa unang beses, buong-buo nang kita ang mapa. May mga bahay pa ring walang masilungan.",
    "Bawat guhit, may nakatira.",
  ],
].map(([start, title, intro, summary], i) => ({
  n: i + 1,
  start,
  title,
  intro,
  summary,
  end: [4, 9, 13, 18, 22, 27, 31][i],
}));
export const chapter = (d) => chapters.find((x) => d >= x.start && d <= x.end);
export const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const dow = (d) => weekdays[(d + 2) % 7]; // July, Wednesday opening
export const time = (t) =>
  `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, "0")} ${t < 720 ? "AM" : "PM"}`;
export const wet = (d) =>
  [3, 7, 10, 12, 13, 16, 18, 19, 20, 24, 27, 29, 31].includes(d);
export const weather = (d) =>
  wet(d)
    ? [12, 19, 29].includes(d)
      ? "Downpour"
      : "Showers"
    : [5, 9, 14, 17, 21, 26].includes(d)
      ? "Hot"
      : "Fair";
export const shifts = [
  1, 2, 4, 6, 8, 10, 11, 13, 14, 16, 18, 20, 22, 23, 25, 27, 28, 30,
];
export const events = {
  1: "Payday • count the envelope",
  3: "First radio club meeting",
  5: "New market prices",
  7: "Produce delivery",
  8: "Ana’s tip share",
  10: "Route diversion",
  12: "Heavy rain warning",
  13: "Fare desk open",
  14: "Water due",
  15: "Ana’s tip share",
  16: "Rent due",
  18: "Electricity due",
  19: "Health center",
  21: "Follow-up window",
  22: "Carinderia payroll review",
  23: "Supply list posted",
  24: "Radio rehearsal",
  25: "Drafting plate review",
  26: "School fund due",
  27: "Radio club exhibit",
  28: "Community map review",
  29: "Ana’s tip share",
  30: "Print shop closing shift",
  31: "Month-end accounts",
};
// [x on 640px stage, label, interaction command, y of physical detail if inspected].
const place = (title, group, floor, track, air, things, desc) => ({
  title,
  group,
  floor,
  track,
  air,
  things,
  desc,
});
export const places = {
  home: place(
    "Santos apartment",
    0,
    298,
    "morning",
    "fan",
    [
      [68, "Street", "go:street"],
      [121, "Calendar", "calendar", 124],
      [164, "School bag", "inspect:bag", 248],
      [229, "Family photos", "inspect:photo", 108],
      [273, "Rest", "rest"],
      [327, "Fan", "fan", 184],
      [394, "Window", "inspect:window", 116],
      [451, "Wallet", "wallet", 214],
      [516, "Bills", "bills", 205],
      [584, "Kitchen", "go:kitchen"],
      [601, "Bedroom", "go:room", 105],
    ],
    "Hapong-hapo na ang upuan sa gitna. Doon pa rin kaming tatlo nagsisiksikan.",
  ),
  kitchen: place(
    "Kitchen",
    0,
    296,
    "morning",
    "kitchen",
    [
      [62, "Living room", "go:home"],
      [195, "Refrigerator", "pantry", 166],
      [254, "Water", "water", 161],
      [330, "Wash dishes", "tidy"],
      [412, "Cook a meal", "cook", 179],
      [445, "Rice bin", "inspect:rice", 184],
      [514, "Help Ma", "prep"],
      [600, "Bathroom · CR", "go:bath"],
    ],
    "Dito unang nalalaman kung may pasok. Isang takal ng bigas pag walang klase, dalawa pag meron.",
  ),
  bath: place(
    "Washroom",
    0,
    307,
    "morning",
    "hum",
    [
      [56, "Kitchen", "go:kitchen"],
      [164, "Pail", "inspect:pail", 229],
      [295, "Wash up", "wash"],
      [359, "Mirror", "inspect:mirror", 108],
      [461, "Refill bottle", "water"],
      [557, "Laundry", "laundry"],
    ],
    "Naaalala ko kung gaano kalamig ang unang buhos ng tubig bago pumasok sa klase.",
  ),
  room: place(
    "Miguel’s room",
    0,
    295,
    "evening",
    "fan",
    [
      [107, "Sleep", "sleep"],
      [195, "Old notebook", "inspect:book", 94],
      [261, "Rooftop", "go:roof"],
      [285, "Draft a shelter", "silong", 158],
      [353, "Study", "study"],
      [407, "Sketchbook", "prints"],
      [468, "School bag", "inventory"],
      [578, "Living room", "go:home"],
    ],
    "Sakto sa pagitan ng kama at mesa ang isang dipa ko. Sinukat ko noong gusto kong maging arkitekto.",
  ),
  roof: place(
    "Rooftop",
    0,
    320,
    "family",
    "birds",
    [
      [79, "Herbs", "inspect:herb"],
      [224, "Breathe", "rest"],
      [345, "City sketch", "prints"],
      [455, "Towers", "inspect:towers", 174],
      [575, "Bedroom", "go:room"],
    ],
    "Pag nakapikit ka, halinhinan ang preno, radyo, at tawag ng magtataho.",
  ),
  street: place(
    "Calle Sampaguita",
    1,
    318,
    "morning",
    "traffic",
    [
      [64, "Home", "go:home"],
      [163, "Laundry", "inspect:line", 62],
      [251, "Electric meter", "inspect:meter", 197],
      [330, "Court", "go:court"],
      [436, "Sari-sari", "go:store"],
      [554, "Terminal", "go:terminal"],
      [603, "Tricycle", "inspect:trike", 260],
    ],
    "Nakabaluktot ang anino ng mga kable. May sumasayaw na medyas sa dulo.",
  ),
  store: place(
    "Mercy’s sari-sari",
    1,
    321,
    "market",
    "vendor",
    [
      [61, "Street", "go:street"],
      [157, "Buy tingi", "shop:mercy"],
      [254, "Candy jars", "inspect:candy", 211],
      [363, "Lost & found", "inspect:key", 149],
      [514, "Ginger cat", "cat", 263],
      [588, "Corner mart", "go:mart"],
    ],
    "May maliit na kampana sa tabi ng garapon. Wala pa akong nakitang gumamit. Lahat sumisigaw ng pabili.",
  ),
  court: place(
    "Half court",
    1,
    280,
    "school",
    "street",
    [
      [60, "Street", "go:street"],
      [131, "Fish balls", "snack"],
      [229, "Bleachers", "inspect:bench"],
      [321, "Linger", "rest"],
      [418, "Shoot hoops", "hoops"],
      [538, "Backboard", "inspect:hoop", 92],
      [609, "Hall", "go:hall"],
    ],
    "Ang tres dito, mula sa takip ng kanal. Basta hindi gumagalaw ang takip.",
  ),
  hall: place(
    "Barangay hall",
    1,
    304,
    "school",
    "street",
    [
      [77, "Court", "go:court"],
      [238, "Support desk", "aid"],
      [329, "Shelter plans", "silong", 142],
      [452, "Water jug", "water"],
      [536, "Chair stack", "inspect:chair"],
      [604, "School", "go:school"],
    ],
    "Bawat gasgas sa sahig, galing sa ibang ayos ng mga upuan.",
  ),
  school: place(
    "Mabini High",
    1,
    308,
    "school",
    "birds",
    [
      [67, "Bulletin", "inspect:board", 202],
      [189, "Radio club", "routes"],
      [323, "Supply fund", "bills"],
      [431, "Exhibit", "prints"],
      [500, "Flagpole", "inspect:flag", 144],
      [584, "Gate", "map"],
    ],
    "Naririnig ko pa rin ang bell kahit wala nang tao sa corridor.",
  ),
  terminal: place(
    "Jeepney terminal",
    1,
    321,
    "commute",
    "engine",
    [
      [38, "Street", "go:street"],
      [106, "Route board", "routes", 200],
      [167, "Old ticket", "inspect:ticket"],
      [318, "Board jeep", "board"],
      [465, "Seat by the window", "inspect:seat", 203],
      [576, "Walk to work", "go:work"],
    ],
    "Umaandar na ang susunod na jeep bago pa bumaba ang huling pasahero.",
  ),
  jeep: place(
    "Inside the jeep",
    2,
    301,
    "commute",
    "engine",
    [
      [101, "Get off", "map"],
      [223, "Rail", "inspect:rail", 93],
      [315, "Trace a route", "routes"],
      [451, "View outside", "inspect:view", 151],
      [567, "Print shop", "go:work"],
    ],
    "Bawat abot ng barya, may kasunod na salamat.",
  ),
  market: place(
    "Public market",
    2,
    321,
    "market",
    "crowd",
    [
      [48, "Exit", "map"],
      [137, "Rice stall", "shop:noel"],
      [209, "Scale", "inspect:scale", 265],
      [310, "Vegetables", "shop:noel"],
      [417, "Compare prices", "shop:coop"],
      [540, "Eggs & oil", "shop:coop"],
      [604, "Carry home", "go:kitchen"],
    ],
    "Nakabitin ang mga ilaw sa pagitan ng tatlong kulay ng tolda. Iba ang pula ng kamatis sa ilalim ng bawat isa.",
  ),
  diner: place(
    "Ana’s carinderia",
    2,
    298,
    "market",
    "kitchen",
    [
      [65, "Exit", "map"],
      [121, "Pancit", "lunch"],
      [253, "Help serve", "prep"],
      [359, "Recipe card", "inspect:recipe", 179],
      [488, "Pack ulam", "shop:diner"],
      [559, "Menu", "inspect:menu", 162],
    ],
    "Wala nang kailangang itanong ang suki. Titingin lang sa kaldero at tatango ang nanay ko.",
  ),
  mart: place(
    "Bente Mart",
    1,
    303,
    "work",
    "hum",
    [
      [48, "Exit", "go:street"],
      [174, "Checkout", "shop:mart"],
      [271, "Receipt", "inspect:slip"],
      [363, "Household", "shop:mart"],
      [521, "Cold cabinet", "inspect:cold", 168],
      [606, "Water", "shop:mart"],
    ],
    "Sa loob ng limang segundo pagkabukas ng pinto, sabay mong mararamdaman ang aircon at init sa labas.",
  ),
  work: place(
    "Tinta print shop",
    2,
    302,
    "work",
    "press",
    [
      [76, "Clock out", "map"],
      [216, "Shift desk", "shift"],
      [275, "Scraps", "prints"],
      [367, "Cutting table", "tiles"],
      [480, "Paper shelf", "inspect:shelf", 148],
      [568, "Roster", "calendar", 129],
    ],
    "Pagkatapos ng isang araw, pati palad ko amoy papel na mainit.",
  ),
  clinic: place(
    "Health center",
    2,
    307,
    "clinic",
    "hum",
    [
      [62, "Exit", "map"],
      [172, "Waiting area", "rest"],
      [222, "Health poster", "inspect:poster", 130],
      [325, "Assistance", "aid"],
      [430, "Consultation slip", "inspect:number", 208],
      [566, "Follow-up", "care"],
    ],
    "Bawat tawag sa numero, may gumagalaw na upuan sa kabilang dulo ng silid.",
  ),
};
export const homeOf = {
  a: "kitchen",
  l: "home",
  j: "street",
  c: "work",
  y: "store",
  t: "work",
  v: "market",
  b: "school",
  n: "clinic",
};
export function residents(s, id = s.loc) {
  const roster = {
    a: ["kitchen", 344],
    l: ["home", 241],
    c: ["work", 325],
    j: ["street", 206],
    y: ["store", 311],
    t: ["work", 503],
    v: ["market", 357],
    b: ["school", 217],
    n: ["clinic", 376],
  };
  if (s.day >= 19 && s.day <= 22) roster.a = ["home", 406];
  else if (s.clock >= 525 && s.clock < 1010) roster.a = ["diner", 329];
  if (s.clock >= 480 && s.clock < 980 && !["Sat", "Sun"].includes(dow(s.day)))
    roster.l = ["school", 304];
  if (s.clock > 1030) roster.c = ["court", 366];
  if (s.clock > 1120) roster.j = ["hall", 195];
  return Object.entries(roster)
    .filter(([, a]) => a[0] === id)
    .map(([who, [, x]]) => ({ x, who }));
}
export const memories = {
  pail: [
    "One blue tabo",
    "Noong maliit pa si Lara, yung tabo ang barko niya. Ako raw ang dagat. Nung minsang lumubog yung barko, buong hapon kong sinubukang ipaliwanag kung bakit.",
  ],
  mirror: [
    "A two-minute speech",
    "Humihingi ako ng pahintulot sa salamin bago ako magsalita sa harap ng klase. Pasado na raw. Bukas ulit.",
  ],
  bag: [
    "Purple zipper",
    "Lumang bag ko ’to. Pinalitan ni Lara ang sira kong zipper ng kulay ube. Lagi na tuloy nilang tinatanong kung saan niya binili.",
  ],
  photo: [
    "The fourth take",
    "Ikatlong kuha pa lang, pinipigilan na ni Ma ang tawa. Sa pang-apat bumahing ako. ’Yun ang pina-frame niya.",
  ],
  window: [
    "Six windows",
    "Naglalaro kami ni Lara dati: sino ang huling magpapatay ng ilaw sa kabila? Ngayon madalas kami ang huli.",
  ],
  rice: [
    "Line in the plastic",
    "’Yung gasgas sa loob, marka ni Ma noong may darating na bisita. Pwedeng kapusin ng upuan, huwag lang daw ng kanin.",
  ],
  book: [
    "A bus with wings",
    "Grade four. Gusto kong gumawa ng lumilipad na bus. May sariling hagdan ang lola sa drawing ko.",
  ],
  herb: [
    "Cuttings",
    "Galing pa kay Tita sa Bicol itong oregano. Sa apat na beses naming paglipat, lagi itong karga ni Ma.",
  ],
  towers: [
    "Seventeen floors",
    "Sa liit ng bintana mula rito, ang dali magdagdag ng isang palapag. Ang hirap gumuhit ng isang kwartong pwedeng rentahan.",
  ],
  line: [
    "Missing pair",
    "May medyas sa kabilang sampayan na kapareho ng nawawala ko. Baka mas gusto niya doon.",
  ],
  meter: [
    "Counterpoint",
    "Dalawang metro, magkaiba ang bilis. Sa pagitan, may pugad ng gagambang hindi takot sa ingay.",
  ],
  trike: [
    "The sidecar",
    "Noong bumaha, ito ang naging bangka ng mga bag namin. Kami, naglakad. Mas takot si Mang Jun sa basang libro.",
  ],
  candy: [
    "Exact change",
    "Dalawang kendi dati ang sukli sa akin. Binalikan ko si Aling Mercy para palitan ng barya. May hulugan kasi ng kanta sa kanto.",
  ],
  key: [
    "Key no. 8",
    "Walong taon nang nakasabit ang susi sa tabing ito. Giniba na ang bahay, pero hindi pa tinatanggal ni Aling Mercy.",
  ],
  bench: [
    "Chalk score",
    "Nanalo si Lara sa pustahang hugas-pinggan. Nakasulat pa sa ilalim ng upuan: Lara 11, Kuya 2.",
  ],
  hoop: [
    "A crooked square",
    "Si Mang Jun ang nagpinta ng kahong ’yan. Nakapikit ang isang mata habang sinusukat. Lagi niyang sinasabing tabingi ang mundo.",
  ],
  chair: [
    "Ninety-nine seats",
    "May isang pulang upuang nakapangalan sa lola ko. Minsan daw kasi, nagdala siya ng sarili para hindi na agawan.",
  ],
  board: [
    "Two names",
    "Sa listahan ng radio club, inuna ni Bea ang apelyido niya. Para magkatabi sila ni Lara sa alpabeto.",
  ],
  flag: [
    "Knotted cord",
    "Naipit dito dati ang lubid noong ako ang naka-duty. Kumanta ang buong section nang nakatingin sa kalahating poste.",
  ],
  ticket: [
    "Ink on my hand",
    "Noong unang biyahe ko mag-isa, sinulat ni Ma ang bababaan ko sa palad ko. Pagbaba, kulay asul na lang ang natira.",
  ],
  seat: [
    "Seat fourteen",
    "May uka sa sandalan mula sa maraming taon ng pagpipiloto ng mga batang nakaluhod dito.",
  ],
  rail: [
    "A small hand",
    "May hawakang mas mababa kaysa sa iba. Dinugtungan daw ng driver para sa apo niya.",
  ],
  view: [
    "Reverse skyline",
    "Pag sa salamin mo tiningnan, paatras ang takbo ng lahat bukod sa ’yo.",
  ],
  scale: [
    "Zero",
    "Si Kuya Noel ang nagturo sa akin tumingin kung nakatapat sa sero ang timbangan. Bago raw mag-isip ng balanse, i-check ang umpisa.",
  ],
  recipe: [
    "Two measures",
    "Nakasulat sa recipe ni Ma: bawang, tama lang. Sa ilalim, ibang sulat: Ma, gaano karami nga?",
  ],
  menu: [
    "No blackboard eraser",
    "Sa basang basahan inuulit ang menu. Pag naarawan, nababasa ko pa ang ulam noong isang linggo.",
  ],
  slip: [
    "Vanishing print",
    "Pumuti na ang unang resibo ng binili ko sa sahod. Naitabi ko pa rin. Alam ko ang laman: tatlong ice cream.",
  ],
  cold: [
    "Cold front",
    "Sa pinto ng freezer dati nagsusulat ng pangalan si Lara. Ngayon, waveform na ang iginuguhit niya sa hamog.",
  ],
  shelf: [
    "Good side up",
    "May kahon ng mga papel na isang side lang ang mali. Dito ako nagsimulang gumuhit ng bahay na may sarili kaming lababo.",
  ],
  poster: [
    "Blue arrows",
    "Ang bata sa poster ang nagturo sa nanay niya kung saan pipila. Napansin ko kasi ganoon din kami ni Ma kanina sa labas.",
  ],
  number: [
    "Turn over",
    "May nag-drawing ng munting bulaklak sa likod ng numero. Baka may oras pa ako para dagdagan ng dahon.",
  ],
};
