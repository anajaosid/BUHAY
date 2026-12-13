// Scene catalogue. Lines: narrator by default, m+/a?/l!/c~ = smile/worry/angry/closed eyes.
// A function is resolved once at scene entry so a later purchase can't change past dialogue.
import { chapter, places } from "./world.js";
import {
  left,
  peso,
  food,
  unpaid,
  debt,
  stability,
} from "../systems/ledger.js";
export const scenes = {};
const resolve = (value, s) => (typeof value === "function" ? value(s) : value);
export function parse(line) {
  const a = line.trim().match(/^([malcjyvtbnoi])([+?!~]?):(.*)$/s);
  return a
    ? [a[1], " +?!~".indexOf(a[2] || " "), a[3].trim()]
    : ["o", 0, line.trim()];
}
export const lines = (str) => str.split("|").map(parse);
const Q = (label, fx, reply, later = "", who) => ({
  label,
  fx,
  reply,
  later,
  who,
});
export function add(id, loc, who, title, body, ...opts) {
  if (scenes[id]) throw new Error(`Duplicate scene ${id}`);
  const day = parseInt(id),
    ch = chapter(day),
    kind = id.replace(/^\d+/, "");
  const next =
    kind === "a"
      ? day + "b"
      : kind === "b"
        ? day === 31
          ? "dilemma"
          : day + 1 + "a"
        : null;
  scenes[id] = {
    id,
    day,
    chapter: ch.n,
    loc,
    who,
    title,
    kind,
    next,
    music: places[loc].track,
    air: places[loc].air,
    read: (s) => ({
      lines: lines(resolve(body, s)),
      options: opts
        .flatMap((o) => resolve(o, s))
        .filter(Boolean)
        .map((o) => ({
          ...o,
          fx: resolve(o.fx, s),
          reply: lines(resolve(o.reply, s)),
        })),
    }),
  };
}
const S = add;
const picked = (s, id, n = 0) => s.flags[id] === n;
const tab = (s, k) => peso(left(s, k));
// I. Payday
S(
  "1a",
  "home",
  "a",
  "Ang unang sobre",
  `Sa pag-uwi ni Miguel galing sa huling night shift, may naghihintay na tatlong tasa sa mesa.|a:Anak, kape? ’Yung sa ’yo, gatas na may konting kape.|m+:Ma, nineteen na ako. Dagdagan mo naman ng kape.|Iniabot niya ang unang sahod sa print shop. Isinama ni Ana sa kinita niya sa carinderia.|a:O, ikaw magbilang. Baka nagdoble na naman ako ng singkwenta.|m:Eight-five lahat. Kasama na ’yung kay Ma.|Humila siya ng pitong kahon sa likod ng payslip. Sa ibaba, ₱9,750 ang suma.|m?:Kulang tayo ng isang libo, dalawang daan at singkwenta. Wala pa ’yung ibang biglaan.|a:Ano’ng gusto mong unahin?`,
  Q(
    "Magtabi ng ₱500 para sa biglaan.",
    { reserve: 500, trust: 2, stress: -2 },
    "a:Itong sobreng may bulaklak. Dito ko dati tinatago ’yung ngipin ninyong dalawa.|m+:Kaya pala may kalansing.",
    "The emergency envelope can be released from Expenses.",
  ),
  Q(
    "Ihulog muna ang kalahati ng renta.",
    { bill: "rent", part: 2000, respect: 2 },
    "a:Sige. Hingi tayo ng resibo kay Jun, ha?|m:Opo. Isusulat ko rin kung magkano pa.",
    "Jun will see the part payment.",
  ),
  Q(
    "Ibigay muna kay Lara ang kalahating baon.",
    { bill: "school", part: 400, school: 4, affection: 1 },
    "a:Sa bulsa sa loob ng bag niya. ’Yung may zipper, hindi ’yung butas.|m+:Ako nagtahi no’n. Di na butas.",
    "Lara’s remaining school fund changes.",
    "l",
  ),
);
S(
  "1b",
  "kitchen",
  "a",
  "Sa likod ng payslip",
  (s) =>
    `a:${s.reserve ? "Nasa iyo ang sobre ha. Kung kailangan, ilabas natin." : left(s, "rent") < 4000 ? "Buti may maipapakita tayong unang hulog." : "Tinext na ako ng kapatid mo. May plano raw siya sa baon."}|m:Ma, dito ko sa phone ililista lahat. Kahit ’yung bente-siyete na hiniram ni Carlo, ibabalik daw sa katapusan.|a:Teka. Bakit may hagdan ’yung listahan?|m:Plato sa drafting. Public space daw. Wala pa akong maisip.|a+:Sa dami ng tao rito, wala ka pa ring makitang public space?|m:May tao nga, Ma. Wala namang maupuan.|Binaligtad ni Ana ang papel at inilapag sa mesa ang lapis.`,
  Q(
    "Iguhit ang kanto mula sa bintana.",
    { minutes: 35, school: 4, tired: 2 },
    "m:Ayun. Pila sa jeep. Pati anino ng poste, pinipilahan.|a:Kunan mo ng sukat bukas.",
    "The first line of your shelter map.",
  ),
  Q(
    "Tulungan si Ma sa mga baon.",
    { minutes: 25, items: { meal: 1 }, bond: 2, affection: 2 },
    "a:Hindi ’yan pantay, o. Kanino ’tong may sobrang lumpia?|m+:Sa nagluto, siyempre.",
    "One extra side dish, packed together.",
  ),
);
S(
  "2a",
  "home",
  "l",
  "Dead air",
  `May kutsarang nakatali sa lapis ni Lara. Nakaharap sa kanya ang lumang cellphone ni Ana.|l:Live mula sa ating tahanan, kasama si Kuya Miguel na hindi pa nagsusuklay.|m:Oy. Pahiram ng mic. Anong balita?|l+:Naghahanap kami ni Bea ng tunog ng barangay. Para sa audition sa radio club.|m:’Yung videoke ni Mang Jun. Sure pasok.|l:Para kang adviser namin. Gusto ko ’yung hindi agad nakikilala.|Bumagsak ang isang patak mula sa bubong, diretso sa lata sa labas.`,
  Q(
    "Irekord ang patak at hulaan ang pagitan.",
    { minutes: 25, affection: 3, bond: 2 },
    "l:Four beats, pahinga. Four ulit. May intro na kami!|m:Kung uulan sa araw ng audition, live version.",
    "Lara saves your recording.",
  ),
  Q(
    "Hiramin niya ang mas malinaw kong phone.",
    { trust: 3, school: 2, minutes: 15 },
    "l:Burahin ko ba ’yung forty takes mong kumakanta?|m!:Wala kang gagalawin sa folder na Finals.",
    "A little trust goes both ways.",
  ),
);
S(
  "2b",
  "work",
  "c",
  "Margins",
  `Inilapat ni Carlo ang punit na limang piso sa salamin ng copier. Ginawa niyang bookmark, hindi kinopya.|c:Baka may makita kang anunsyo ng bakanteng kuwarto, pre. Paki-picture.|m:Lilipat ka na naman?|c:Uuwi pinsan ko. Dalawa na kami sa kama, pangatlo siya. Ayaw ko nang maging gitna.|t:O, deadline natin ’yung modules. Lahat ng cut-off, sa kahon.|m:Pwede kong iuwi ’yung malalaki?|t:Basta walang pangalan ng estudyante sa likod.|c:Magdo-drawing ka na naman ng bahay na walang banyo?`,
  Q(
    "Gumawa ng notice para kay Carlo.",
    {
      minutes: 30,
      tired: 4,
      trust: 3,
      promise: "Magbantay ng mauupahan para kay Carlo.",
    },
    "c:Lagyan mo ng “hindi humihilik.”|m:Hindi ako sinungaling, pre.",
    "A room notice travels to the sari-sari.",
  ),
  Q(
    "Mag-sort ng malinis na papel para sa klase.",
    { minutes: 20, items: { supplies: 1 }, school: 2, respect: 2 },
    "c:Yan, may pang-plate ka na. Bigay ko sa ’yo ’tong ruler.|m:Salamat. Bantayan mo ko pag may nakalimutan ulit akong banyo.",
    "The clean offcuts count as a supply set.",
  ),
);
S(
  "3a",
  "street",
  "j",
  "Silong",
  `Hinila ni Mang Jun ang sampayan bago bumagsak ang malalaking patak. Tatlong taong hindi magkakilala ang nagsiksikan sa ilalim ng hagdan.|j:Miguel, iusog mo nga ’yang paso. Baka may matisod.|m:Ang haba pala ng bubong ninyo, hanggang dito.|j:Kami ng asawa ko nagdagdag niyan. Doon kasi siya nagtitinda ng kakanin dati.|m:Pwede po bang sukatin? Project ko sana.|j:Pwede. Huwag mo lang sabihing ligtas pa ’yung dulo. May tumutulo roon.|i:Kung magkakadugtong kaya lahat ng puwedeng silungan?`,
  Q(
    "Sukatin pati ang tumutulong bahagi.",
    { minutes: 35, school: 3, respect: 3, tired: 4 },
    "j:Guhitan mo ng putol-putol. Ganyan din plano sa construction.|m:May legend na agad ako.",
    "Jun remembers being asked for his craft.",
  ),
  Q(
    "Ilipat ang paso at tabihan ang naghihintay.",
    { minutes: 20, affection: 2, stress: -3 },
    "May iniabot na isang tuyong panyo ang babaeng katabi niya. Binalik niya nang makadaan ang tricycle.|j:Maisusulat mo rin ba sa mapa ’yan?",
    "Space for another person.",
  ),
);
S(
  "3b",
  "school",
  "b",
  "Ang pahintulot",
  (s) =>
    `b:Kuya, sabihin mo kay Lara, kailangan may tao. Hindi puwedeng puro ${picked(s, "2a") ? "patak" : "kalansing"}.|l:Mahirap ’pag may tao. Baka may masabi silang hindi nila gustong marinig ng iba.|m:Kayo ba, gusto n’yo marinig ng lahat buong usapan natin?|b:Hindi, ang pangit ng tawa ko.|l:Ang ganda kaya. Parang bus na nag-start.|Natawa si Bea. Pinindot ni Lara ang stop at inabot sa kaibigan ang earphones.`,
  Q(
    "Gumawa ng simpleng consent card.",
    { minutes: 25, respect: 3, school: 3 },
    "b:May check box na “pakinggan ko muna.” Pati sa mga teacher ha.|l:Sa kuya ko pa lang sulit na ’yan.",
    "Bea can offer playback before broadcast.",
    "l",
  ),
  Q(
    "Mag-volunteer bilang unang interview.",
    { minutes: 20, affection: 3, bond: 2 },
    "l:Kuya, saan ka nakakahinga?|m:Sa bubong. Tsaka pag natapos ang bayarin.|b:Pwede ’yung una lang?",
    "Your rooftop line is on tape.",
    "l",
  ),
);
S(
  "4a",
  "store",
  "y",
  "Barya sa garapon",
  (s) =>
    `y:${picked(s, "2b") ? "Ah, ikaw gumawa nitong sulat ni Carlo? Dami nang nagbasa." : "Pati line spacing mo, nakikilala ko sa mga poster dito."}|m:Talaga po?|y:Oo, lahat nakausog sa kanan. Kumusta na sa bahay?|m:Kinakapa pa po. May binibilhan ba kayong mas mura ng gulay?|y:Hindi lahat sa palengke mura. Isama mo ’yung pamasahe. Tapos ’yung oras mo pa.|Binuhos niya ang barya mula sa garapon. May nakasiksik na maliit na litrato sa ilalim.|y:Ay, ito pala ’yung hinahanap ko.`,
  Q(
    "Tumulong magbilang habang nagkukuwento siya.",
    { minutes: 40, trust: 3, affection: 1 },
    "y:Dito kami unang nagkakilala ng asawa ko. Tignan mo, tindahan pa ’yan ng plaka.|m:Kaya pala may hawakan pa ng gitara sa likod.",
    "Mercy opens her old music drawer.",
  ),
  Q(
    "Ilista ang presyo ng tingi para kay Ma.",
    { minutes: 15, respect: 2, stress: -2 },
    "y:Wag mo kalimutan. Isang tasa ngayon, isang tasa ulit bukas. Mas mahal, pero hindi kailangan ng isang daan agad.",
    "Small quantities matter when cash is tight.",
  ),
);
S(
  "4b",
  "home",
  "a",
  "Limang pinggan",
  (s) =>
    `Iniisa-isa ni Ana ang lalagyan sa ref. ${food(s) ? `May pares pa para sa ${food(s)} araw.` : "Walang kumpletong pares ng kanin at ulam."}|a:Parang kailan lang, may natitira pa sa dalawang daan.|m:May tip share ka pa sa otso, di ba?|a:Meron kung marami ang kumain. Hindi ko ’yon binibilang hanggang wala sa kamay ko.|l:Ma, sama ako bukas. May gusto akong itanong sa mga tindera.|a:Basta ikaw magdadala ng bayong pag-uwi.|l+:Bakit parang nag-apply ako ng trabaho?`,
  Q(
    "Magplano ng tatlong luto bago mamili.",
    { minutes: 35, stress: -4, respect: 2 },
    "a:Unahin ang madaling masira. Yung malunggay, kunin kay Tita.|m:At huwag daanan ang tindahan ng laruan.|l!:Kuya, ikaw lang naman ang tumitigil doon.",
    "The shopping list starts with greens.",
  ),
  Q(
    "Linisin ang ref para sa pinaghatiang biling maramihan.",
    { tired: 4, minutes: 30, bond: 3, affection: 2 },
    "a:Pati ’yung nasa likod. Ano ’to?|m+:Ah. Science experiment ko noong bakasyon.|l:Ilibing na natin.",
    "Ana asks about sharing purchases.",
  ),
);
// II. Presyo
S(
  "5a",
  "market",
  "v",
  "Dating suki",
  (s) =>
    `Bawat hila ng tolda, nag-iiba ang kulay ng palengke. Hindi nagbago ang sulat ni Kuya Noel. Nagbago ang mga numero.|a:Singkuwenta’y singko ’to nung huli, ah.|v:Sesenta na ngayon, Nay. Iba ’yung kuha namin sa bodega. Pati krudo ng nagdedeliver.|m:Asan ’yung dati nating binibili?|v:Nasa ilalim ng bago. Gusto mo amuyin mo, huwag kang mahihiya.|a:’Di ko sinasabing ikaw nagtaas, Noel. Binibilang ko lang kung magkakasya.|l:Kuya, bakit padagdag ang bilang kung pabawas ang laman?`,
  Q(
    "Isang kilo ng bigas muna.",
    { cash: -60, items: { rice: 2 }, respect: 1 },
    "v:Itali natin nang dalawang beses. Baka pumutok sa biyahe.|a:Salamat, anak. Tingnan pa natin ’yung kabila.",
    "Two household portions.",
  ),
  Q(
    "Humingi ng kalahating kilo.",
    { cash: -30, items: { rice: 1 } },
    "v:May maliit akong supot dito. Ganito rin binibili nung naglalako ng champorado.",
    "A smaller purchase leaves cash for ulam.",
  ),
  Q(
    "Mag-ikot muna bago magdesisyon.",
    { minutes: 18, tired: 3 },
    "v:Sige lang. Pagbalik n’yo, ako pa rin ’tong pawisan.|m+:Hanapin namin ’yung pinakapogi.",
    "Check both price boards in the market.",
  ),
);
S(
  "5b",
  "market",
  "l",
  "Boses sa ilalim ng trapal",
  `l:Kuya Noel, ano ’yung unang naririnig n’yo pagdating dito?|v:Kaskas ng yelo. Doon sa isdaan. Bago pa mag-alas tres.|l:Ang aga naman. Tulog pa ako no’n.|v:Buti ka pa. Pakinggan mo ’yung bigas pag sinasalin.|Bumuhos ang bigas mula sa tasa, tumama sa lata at tumunog na parang buhangin sa bubong.|m:Ayun. May ulan ka na kahit walang ulan.|l:Kuya, tama na ang coaching. Ako ang reporter.`,
  Q(
    "Lumayo sa mic. Hayaan siyang magtanong.",
    { minutes: 24, respect: 4, trust: 2 },
    "l:Ano ’yung tunog na hinahanap n’yo pag-uwi?|v:Yung nagagalit sa akin kung bakit ngayon lang ako dumating.",
    "She keeps the last answer.",
  ),
  Q(
    "Kunin ang bayong at mamili sa katabi.",
    { cash: -52, items: { eggs: 2 }, tired: 2, affection: 1 },
    "Pagbalik niya, dalawa na silang nag-aayos ng mic.|l:Tinuruan ako magbalot ng itlog. Baka pwede pa ’yung sa ’yo.",
    "A pack of eggs from the next stall.",
  ),
);
S(
  "6a",
  "diner",
  "a",
  "Isang sandok",
  `May guhit ng pentel pen sa hawakan ng sandok. Hanggang doon lang ang isang order.|a:Pag nagdagdag ako sa isa, kukulangin sa panghuli.|m:Kahit sabaw?|a:Sabaw pwede. ’Yung laman, hindi.|Sa may dulo, hinati ng dalawang estudyante ang isang ulam. Nagdagdag sila ng kanin.|a:Balak kong mag-test ng maliit na order. Parang kalahati. Pero tatlo ang kailangang maghugas.|m:Pwede kong sukatin kung gaano katagal sa lunch rush.`,
  Q(
    "Mag-time ng maliit na serving kasama si Ma.",
    { minutes: 55, tired: 8, respect: 3 },
    "a:O, dalawang minuto lang sana, naging lima.|m:Sa bayad tayo natagalan. Gawan natin ng hiwalay na sukli.",
    "A half-order trial gets a fair test.",
  ),
  Q(
    "Gumawa ng karatulang “Pwedeng hati”.",
    { minutes: 30, school: 2, trust: 2 },
    "a:Mas malaki pa. ’Yung mababasa ng nahihiya pang magtanong.|m:Gets. Sa may pinto pa lang.",
    "A sign makes it easier to ask.",
  ),
);
S(
  "6b",
  "work",
  "t",
  "Presyo ng mali",
  `Isang tumpok ng mga menu ang nakaabang sa cutter. May dagdag na zero ang isang presyo.|t:Miguel, kanino ang huling proof?|m:Sa akin. Pero ganyan po ang nasa file.|c:Pwede namang i-sticker. Sayang ang dalawang daang kopya.|t:Baka akala nila tayo nagdesisyon. Tawagan muna natin.|Isinara ni Tess ang pinto ng shop para marinig ang sagot. Gusto ng kliyente ngayong gabi.|m:Hindi pa po ako nakakagawa ng dalawang daang sticker.`,
  Q(
    "Makipagpalit ng gawain kay Carlo.",
    { minutes: 45, tired: 5, performance: 4, trust: 2 },
    "c:Ako sa cutter, ikaw sa dikit. Sa una, dahan-dahan. Sa pangalawa, ganoon pa rin.|m+:Akala ko may shortcut.",
    "Carlo trusts your hands.",
    "c",
  ),
  Q(
    "Humingi ng extension sa customer.",
    { minutes: 20, performance: 2, stress: 3, respect: 2 },
    "t:Maganda ’yung pagbigay mo ng exact time. Basta bukas, kasama ka sa magbabalot.|m:Sige po. Isasama ko sa checklist.",
    "Tess puts your name on the proofing list.",
  ),
);
S(
  "7a",
  "market",
  "v",
  "May pasa",
  `Nakatabi sa kahon ang mga kamatis na hindi bilog. Kinukuha ng bata ang pinakamaliliit para sa larong tindahan.|v:Ewan ko ba. Pareho lang naman ’yan pag ginisa.|m:Pwede bang bumili ng iba-iba, pang-isang lutuan lang?|v:Kung pipili ka ng pahinog pa lang. ’Yung malambot lutuin n’yo agad.|a:Kung pang-gisa, kuha rin tayo ng kalabasa. Isang hiwa lang.|m:Ma, pang-bahay ba ’to o pinaplano mo ’yung maliit na order?`,
  Q(
    "Bumili ng gulay na kailangang lutuin ngayon.",
    { cash: -39, items: { veg: 2 }, minutes: 20 },
    "a:Pareho, anak. Test kitchen ang tawag d’yan.|m:Kasama ba sa test ’yung hugasin?",
    "Two discounted side portions.",
  ),
  Q(
    "Ipagpalit ang pagbubuhat sa isang hiwa.",
    { items: { veg: 1 }, tired: 10, minutes: 45, respect: 2 },
    "v:Sa tapat lang. Dahan-dahan, huwag mong sagarin likod mo.|m:Ngayon ko lang naisip timbang ng kamatis, bukod sa presyo.",
    "An afternoon of work, not a gift.",
  ),
);
S(
  "7b",
  "kitchen",
  "l",
  "Recipe na walang numero",
  (s) =>
    `l:Ma, gaano kakonti ang konti?|a:Konti lang.|l!:Ma!|m:Dalawang beses na siyang nagre-record ng recipe mo. Paano raw matututo ’yung walang idea?|a:Eh hindi pareho ang alat ng patis araw-araw.|l:Kahit na, paano ko malalaman kung tama?|Hininaan ni Ana ang apoy. Inilapit ang sandok kay Lara para patikimin siya.${s.stock.veg ? " Umangat ang amoy ng gulay." : ""}`,
  Q(
    "Isulat ang tatlong paraan ng pagtikim.",
    { minutes: 35, school: 3, bond: 3 },
    "l:Ah. Pwede palang tanong ang recipe. “May kulang pa ba?”|m:Sa assignment, hindi pwede. Sa atin, oo.",
    "The recipe becomes part of Lara’s show.",
  ),
  Q(
    "Ako muna sa hugasin, sila sa recording.",
    { minutes: 25, tired: 4, trust: 2 },
    "m:Sorry, natamaan ko ’yung baso.|l+:Wag, maganda! Pwede ’yan sa pagitan ng dalawang tanong.",
    "Lara keeps the clink.",
  ),
);
S(
  "8a",
  "store",
  "y",
  "Hati sa sako",
  `y:Kung tatlo tayong kukuha, isang delivery na lang. Bawas apat sa kilo doon sa co-op.|m:Magkakasya kaya dito ’yung bigas?|y:May drum ako. Ang tanong, sinong may oras magtimbang para sa lahat?|c:Ako, kung hindi laging Huwebes.|m:Pag hindi po nakabayad ang isa?|y:Hindi tayo puwedeng mang-ipit. Bawasan ang order. May linggo rin akong walang puhunan.`,
  Q(
    "Sumali at maglista ng iskedyul.",
    {
      minutes: 55,
      respect: 3,
      tired: 6,
      promise: "Bantayan ang takalan sa co-op.",
    },
    "y:Susulatan natin ng presyo kada kilo, ha. Hindi lang kung magkano ang natipid.|c:Lagyan mo ng malaking Thursday para sa akin.",
    "Co-op rice now costs ₱4 less per kilo.",
  ),
  Q(
    "Hindi ko kayang ipangako ang oras ko.",
    { trust: 1, stress: -2 },
    "y:Buti sinabi mo ngayon. Ilalagay kita sa puwedeng tawagan, hindi sa may duty.|m:Salamat po. Mas mahirap pag nandoon na pangalan ko.",
    "No obligation or discount.",
  ),
);
S(
  "8b",
  "home",
  "a",
  "Ang tip jar",
  (s) =>
    `a:Dinivide na sa apat. Isandaan at singkwenta ang parte ko. Nasa listahan mo na ba?|m:Oo, Ma. ${unpaid(s) ? "Makakadagdag sa kailangang bayaran." : "Nakaluwag ng kaunti para sa biyahe."}|Inipit ni Ana ang resibo sa gitna ng librong may lumang bulaklak sa loob.|m:Kanino galing ’yan?|a:Sa akin. Pinulot ko noong pauwi nung unang araw mo sa eskuwela.|m:Akala ko umuwi ka na agad.|a+:Nasa tapat ako hanggang recess.`,
  Q(
    "I-scan ang bulaklak para kay Ma.",
    { minutes: 25, affection: 4, bond: 3 },
    "a:Ayusin mo naman kulay. Dilaw na dilaw ’yan noon.|m:Gagawan ko ng dalawang version. Noon tsaka ngayon.",
    "A pressed flower, twice.",
  ),
  Q(
    "Magreserba para sa pamasahe.",
    { reserve: 100, stress: -3 },
    "a:Huwag buong tip. Bilhan mo rin ng pamalit na tali ang kapatid mo pag may pagkakataon.|m:Sige, Ma. Ito muna.",
    "Part of the tip goes in the envelope.",
  ),
);
S(
  "9a",
  "market",
  "v",
  "Huling kahon",
  (s) =>
    `Nauuna ang ingay ng kariton sa paglitaw nito mula sa likod ng mga puwesto.|v:${picked(s, "8a") ? "Nabalitaan ko ’yung sa co-op. Tama ’yan, magkumpara." : "Sabay-sabay ang dating ng mga kahon. Maaga kami magsasara."}|l:Kuya Noel, magkano ’yung trabaho n’yo bago magbukas?|v:Wala akong sahod, hija. Pag nabenta, saka ako may iuuwi.|l:Pwede po ’yan sa radyo?|v:’Yung boses, oo. Huwag ’yung benta. Sa amin na ’yon ng asawa ko.`,
  Q(
    "I-edit ang usapan kasama si Noel.",
    { minutes: 30, trust: 4, school: 2 },
    "v:Teka, tanggalin mo rin ’yung ubo ko.|l+:Lahat po ng ubo? Dalawang minuto matitira sa atin.",
    "Noel approves the cut.",
  ),
  Q(
    "Iwan ang recorder; tumulong sa pagsara.",
    { tired: 9, minutes: 45, items: { meal: 1 }, respect: 3 },
    "v:May isang balot pa ng pansit. Kayo na mag-uwi.|l:Mas malinaw yata yung naintindihan ko kanina nung walang mic.",
    "A packed dish goes home.",
  ),
);
S(
  "9b",
  "street",
  "c",
  "Ang mahabang daan",
  `May nakapaskil na plywood sa kanto. Simula bukas, sarado ang dating sakayan habang ginagawa ang kanal.|c:Kung hanggang tulay ang ikot, isang sakay pa.|m:Pwede dumaan sa may eskuwelahan?|c:Pag bukas. Pag gabi, kaharap mo na ’yung kandado.|m:Bakit parang wala ’to sa plano ng barangay?|c:Nandoon siguro. Hindi lang tayo kasama sa meeting ng alas dos ng hapon.|Pinatong ni Miguel ang papel sa dingding. Sa unang guhit ng mapa, may bago nang putol.`,
  Q(
    "Samahan si Carlo hanapin ang shortcut.",
    { minutes: 42, tired: 8, trust: 2 },
    "c:Dito may gripo, dito may aso, dito mo kailangan huminga nang malalim.|m:Ilalagay ko lahat ’yan sa legend.",
    "The shortcut earns Carlo’s trust.",
  ),
  Q(
    "Itanong sa hall kung kailan matatapos.",
    { minutes: 20, school: 3, stress: 2 },
    "Dalawang linggo ang nakasulat. Walang petsa kung kailan magsisimula ang bilang.|m:Sulatan ko na lang ng “sa ngayon.”",
    "A dated map handles uncertainty.",
  ),
);
// III. Pamasahe
S(
  "10a",
  "terminal",
  "c",
  "Labintatlo",
  (s) =>
    `Kumakalampag ang barya sa palad ng barker. ${picked(s, "9b") ? "Tama si Carlo. May aso sa may shortcut." : "Basa na ang petsa sa abiso ng detour."}|c:Pre, ’yung tingin mo sa jeep, parang ex mo.|m:Thirteen papunta. Thirteen pabalik. Isang buong tanghalian na rin.|c:Ikumpara mo sa oras. Pag natuyo ’yang buhok mo sa daan, late ka na.|m:Ikaw?|c:Ako? Dito muna. Masama tuhod ko pag umuulan.|Nang bumukas ang pila, sabay umabante ang mga payong.`,
  Q(
    "Bumili ng dalawang tiket para sa mga biyahe.",
    { cash: -26, items: { fare: 2 }, stress: -2 },
    "c:Itago sa loob ng ID. Huwag sa bulsa, mababasa.|m:Tapos saan ko ilalagay ’yung ID?",
    "One ticket replaces ₱13 at boarding.",
  ),
  Q(
    "Sukatin ang lakad sa bagong daan.",
    { minutes: 38, tired: 12, school: 3 },
    "Sa pagbabalik, basa ang tsinelas ni Miguel. May bubong sa kalahati; sa kabila, dahon ng saging.|c:‘Di na ba kita aasahan sa fun run?",
    "A mapped walk costs time and stamina.",
  ),
);
S(
  "10b",
  "work",
  "t",
  "Orasan sa pintuan",
  (s) =>
    `May limang minutong abante ang orasan sa pader. Sadyang hindi pinapantay ni Tess.|t:Ang susundin natin, oras sa phone. ’Yang nasa pader, pang-gising ko lang.|m:${s.daily.shift ? "Nailista n’yo na po ba ’yung oras ko?" : "Paano po pag late ang jeep?"}|t:Nililista ko ang oras ng dating, pati dahilan. Hindi lahat ng nawala, mababawi ko sa may-ari.|c:Pwede bang sabay kaming maaga bukas tapos sabay kaming magreklamo?|t+:Gumawa ka ng matinong proposal, pipirma ako.`,
  Q(
    "Magpanukala ng dalawang oras ng pasok.",
    { minutes: 35, performance: 4, respect: 3, stress: 2 },
    "t:Lagyan mo ng halimbawa. Sinong maiiwan sa closing?|m:Ako po paminsan. Basta nakapaskil na bago mag-Lunes.",
    "Tess takes the proposal to payroll.",
  ),
  Q(
    "Magpaalam para sa sariling schedule.",
    { trust: 2, minutes: 15, stress: -3 },
    "t:Dalhin mo ’yung class card. ’Wag mo nang ipaliwanag lahat sa may-ari, sa ’kin na lang.|m:Salamat po, Ate.",
    "A private accommodation, not a rule.",
  ),
);
S(
  "11a",
  "jeep",
  "c",
  "Abot-kamay",
  `May iniabot na dalawang bente sa batok ni Miguel.|m:Bayad daw po. Dalawa, estudyante.|c:Dalawa saan?|m:Boss, saan daw po?|Sabay-sabay ang sagot ng apat na tao. Natawa ang driver. Huminto muna sa gilid para magbilang.|c:Pwede mo nang thesis ’to, pre. Paano nagkakaintindihan kahit walang magkakakilala.|m:’Yung nasa pinaka-dulo, hindi narinig. Kanina pa niya inaabot ’yung bayad.`,
  Q(
    "Umisod at alalayan ang nasa dulo.",
    { minutes: 8, tired: 2, respect: 2 },
    "May matandang sumenyas ng salamat. Inabot naman nito ang sukli sa estudyante sa tapat.|c:Tayo yata ang extension ng manibela.",
    "A route is made of people.",
  ),
  Q(
    "Iabot ang papel para isulat ang bababaan.",
    { minutes: 5, school: 3 },
    "Sampung minuto pang umikot ang papel. Pagbalik sa kanya, may tatlo nang dagdag na landmark.|m:Mas malinaw pa ’to kaysa sa signboard.",
    "Riders add their landmarks.",
  ),
);
S(
  "11b",
  "court",
  "c",
  "Hindi tuhod",
  (s) =>
    `c:Hindi tuhod ’yung problema ko kahapon.|m:Ha?|c:Sapatos. Bumuka. Ayokong maglakad, papasok lahat ng tubig.|m:Kaya pala nakatsinelas ka ngayon.|c:’Wag mo na ikuwento sa shop, ha. ${picked(s, "2b") ? "May tumawag na pala tungkol sa kuwarto." : "May tinitingnan akong bedspace malapit."} Kailangan ko pa ng pang-advance.|Hinabol ni Carlo ang bolang gumulong sa kanila. Sa tsinelas, walang problema ang kaliwa niya.`,
  Q(
    "Ibigay ang pandikit sa bag ko.",
    { trust: 4, affection: 2, minutes: 20 },
    "c:’Yung pang-plate? May kailangan ka pa bang idikit?|m:Meron. Pero dito na lang ako pupunta pag kailangan ko.|c:Ayos. Joint custody.",
    "Carlo will bring something to the exhibit.",
  ),
  Q(
    "Samahan siyang pumili ng sapatero.",
    { minutes: 50, tired: 6, respect: 4 },
    "c:Oo nga, di kailangang bago. Gusto ko rin ’yung dating lakad ko dito.|m:Kumusta, mas okay na ’yung tuhod?|c+:Huwag mo ko simulan.",
    "A cobbler joins the neighborhood map.",
  ),
);
S(
  "12a",
  "terminal",
  "l",
  "Sa ilalim ng isang payong",
  `Putol ang linya ng mga bubong sa gitna ng terminal. Doon bumubuhos ang tubig na parang tabing sa entablado.|l:Kuya, tinatakpan ng ulan lahat ng boses.|m:Sara mo muna ’yung bag mo.|l:Kailangan naming marinig ’yung pagitan. Kung kailan natatakot tumawid ’yung mga bata.|m:Pwede n’yo namang itanong pag tumila.|l:Pag tumila, ang sagot lagi, “Ayos lang.”|Pumwesto si Lara sa ilalim ng yero, malayo sa agos. Nag-iwan siya ng isang earphone para kay Miguel.`,
  Q(
    "Makinig sa tabi niya, hindi magsalita.",
    { minutes: 30, respect: 3, bond: 2, stress: -3 },
    "Sa pagitan ng dalawang patak, may batang huminga nang malalim. Saka lang sumunod ang yabag.|m:Ah. Narinig ko.",
    "The quiet gap stays in the edit.",
  ),
  Q(
    "Humanap ng tuyong puwesto sa loob.",
    { minutes: 12, health: 2, conflict: 2 },
    "l?:Hindi ’yan yung hinahanap ko. Pero sige, basa na medyas ko.|m:Pwede nating balikan. Ayokong magkasakit ka.|l:Pwede. Basta hindi mo uunahan ’yung sagot ko.",
    "Lara resents a well-meant interruption.",
  ),
);
S(
  "12b",
  "street",
  "a",
  "Dalawang oras",
  (s) =>
    `Madilim ang langit kahit bukas pa ang mga tindahan. Umaabot ang talsik sa ikalawang baitang ng hagdan.|a:Pasensiya na. Ang tagal ba ng hintay n’yo?|m:Nasanay na kami. ${s.tired > 55 ? "Kailangan ko lang umupo." : "Nakuhaan pa nga ng sound si Lara."}|a:Dalawang oras ang biyahe. Pero sa payslip, hanggang sa pagsara lang ng kusina.|m:Parang limang oras ang shift mo, pitong oras kang wala.|a:Dati iniisip ko rin ’yan. Ngayon nagdadala na lang ako ng librong manipis.|May nakausling pahina ng pocketbook sa gilid ng apron niya.`,
  Q(
    "Maghatid ng tuyong tsinelas mula sa itaas.",
    { minutes: 12, tired: 3, affection: 2, health: 1 },
    "a+:Alam mo pa pala anong kulay ko.|m:Ma, nakasulat pangalan mo sa ilalim.",
    "Dry feet, for once.",
  ),
  Q(
    "Maghintay sa tindahan at magbasa nang salitan.",
    { minutes: 35, bond: 4, stress: -5 },
    "m:Ma, bakit kapangalan ko ’yung kontrabida?|a+:Doon ko nga nakuha pangalan mo eh.|m!:Ma naman.",
    "A private running joke.",
  ),
);
S(
  "13a",
  "hall",
  "j",
  "Mapa ng may pahinga",
  `j:Kung dito ang waiting shed, matatamaan ang drain. Kailangang umurong nang konti.|m:Hindi po ba puwedeng upuan lang?|j:Kung upuan lang, iinit. Kung bubong lang, ’di rin makakapahinga.|Nagpatong si Mang Jun ng dalawang manipis na kahoy sa mapa. Gumalaw ang anino habang iniikot ni Miguel ang papel.|m:Gusto kong iguhit ’yung puwedeng tambayan nang hindi kailangang bumili.|j:Lagyan mo rin ng oras. ’Yang tinatambayan natin ngayon, naka-lock ng Sabado.`,
  Q(
    "Ilista ang bukas kahit gabi.",
    { minutes: 45, school: 5, respect: 3 },
    "j:Doon sa puwesto ni Mercy, tanungin mo rin siya. Bahay niya pa rin ’yon.|m:Kahit walang gate.|j:Kahit walang gate.",
    "Opening hours join the map.",
  ),
  Q(
    "I-modelo ang mas malapad na upuan.",
    { cash: -18, minutes: 35, school: 6, trust: 2 },
    "j:Ikaw muna umupo. Dito, ipatong mo ’yang bag mo. Ayan, sakto ba?|m:Ah, kulang pa ng isang dangkal.",
    "A prototype makes room for bags.",
  ),
);
S(
  "13b",
  "home",
  "l",
  "Bilog na papel",
  (s) =>
    `l:Miracle, Kuya. May natira akong barya.|m:Kumain ka ba?|l:Oo. Sinundo ng nanay ni Bea yung magkapitbahay. Kasama ako. Huwag mo akong tingnan nang ganyan.|m:Sorry. Magkano pa ’yung kailangan sa buong buwan?|l:${left(s, "school") ? "Sabi sa listahan mo, " + tab(s, "school") + " pa ang hindi nailalagay." : "Nailagay n’yo na lahat. Pero may kailangan pa sa project."} Pwede bang ako maghawak ng sarili kong listahan?|Ibinukas niya ang papel na nakarolyong parang pamasahe.`,
  Q(
    "Si Lara ang maghahawak ng tala.",
    { trust: 4, respect: 2, school: 2 },
    "l:Unang rule. Hindi income ang sukli.|m+:Aray. Kailangan ko yata ’yan.",
    "Lara takes ownership of her budget.",
  ),
  (s) =>
    left(s, "school")
      ? Q(
          "Dagdagan ng ₱100 ang school fund.",
          { bill: "school", part: 100, school: 5, affection: 1 },
          "l:Salamat, Kuya. Pero gusto ko pa rin ’yung sarili kong listahan.|m:Oo naman. Pakita mo lang sa ’kin minsan.",
          "A practical contribution.",
        )
      : Q(
          "Magkumpara ng mga resibo.",
          { minutes: 20, school: 4, bond: 2 },
          "l:Magkapareho pala tayong bumili ng pentel pen.|m:’Yung akin hindi naibalik ng kaklase ko. Sa ’yo? |l+:Nasa akin pa ’yung sa kaklase ko.",
        ),
);
// IV. Bayarin
S(
  "14a",
  "kitchen",
  "a",
  "Singil sa tubig",
  (s) =>
    `May singit na sobre sa ilalim ng pitsel. Nilagyan ng check ni Ana ang metro.|a:${left(s, "water") ? "Ngayon ang due ng tubig. " + tab(s, "water") + " pa." : "Bayad na ang tubig. Ipit mo rito ’yung resibo."}|m:Tumaas ang reading kahit wala tayo nitong hapon?|a:Pinakinggan ko kagabi, may tumutulo sa likod.|May munting bilog na maitim sa dingding. Hindi maabot ng timba.|m:Pag pinunasan mo, bumabalik.|a:Huwag mong akuin ’yung pagpapagawa ha. Kasama sa renta ang tubo.`,
  (s) =>
    left(s, "water")
      ? Q(
          "Bayaran ang tubig.",
          { bill: "water", stress: -5 },
          "a:Salamat. Babalikan pa rin natin ’yung tagas.|m:Kunan ko ng litrato para may petsa.",
        )
      : Q(
          "Itabi ang resibo kasama ng reading.",
          { respect: 2, stress: -2 },
          "a:May kopya rin sa phone. ’Yung tubig nakakabura ng tinta.",
        ),
  Q(
    "Ireport muna ang tagas kay Mang Jun.",
    { minutes: 28, respect: 3, trust: 1 },
    "j:Alam ko na kung saan. Salamat sa picture. Ako na bahala sa tubero.|m:Pakisabi po kung kailan para walang gamit sa ilalim.",
    "Jun knows which wall to open.",
    "j",
  ),
);
S(
  "14b",
  "street",
  "j",
  "Ang may hawak ng susi",
  (s) =>
    `j:Mga lumang tubo ito. Noong ako ang nagkabit, akala ko hindi ko na ulit makikita.|m:Magkano po aabutin?|j:Ako na roon. Pero ${left(s, "rent") ? "mag-usap tayo sa natitirang " + tab(s, "rent") + " sa renta." : "salamat sa maagang bayad. Hindi ko na kailangang ipagpaliban."}|m:Mang Jun, kailan kayo huling nagpahinga?|j:Noong nagpanggap akong tulog nung bagong taon. Ang ingay n’yong magkapatid.|Pinaglaruan niya sa daliri ang singsing na mas maluwag na ngayon.`,
  Q(
    "Magpakita ng totoong budget.",
    { trust: 4, stress: 3 },
    "j:Huwag mo nang ipakita ’yung sa kapatid mo. Itong petsa lang ang kailangan ko.|m:Akala ko kailangan ko pang magpaliwanag.|j:Hindi naman ako bangko.",
    "Jun understands the household calendar.",
  ),
  Q(
    "Ihiwalay ang usapan sa renta at pagkukumpuni.",
    { respect: 3, conflict: 1 },
    "j:May punto ka. Isusulat ko na rin kung kanino ang aling bayad.|m:Para malinaw lang po, kahit wala ako.|j:Mas mabuti nga.",
    "A written repair agreement.",
  ),
);
S(
  "15a",
  "work",
  "c",
  "Isang advance",
  (s) =>
    `c:May maliit akong naitabi kung kailangan mo. Hindi ako pautangan ha. Isang beses lang.|m:Akala ko ba panglipat mo ’yan?|c:Oo nga. Kaya kung hindi kailangan, mas mabuti. Kung kailangan, walang tubo. Huwag mo akong takbuhan.|m:${s.flags.advance ? "Naitala ko na ’yung sa atin. Ayokong maulit." : "Ayokong magkaproblema ka dahil sa ’min."}|c:Mas gusto ko ’yung nagsasabi. Yung bigla ka na lang tahimik sa buong shift, nakakakaba.|Tinupi niya sa apat ang papel na may nakasulat na petsa.`,
  (s) =>
    !s.flags.advance
      ? Q(
          "Tanggapin ang ₱350 na kailangang ibalik.",
          {
            loan: 350,
            stress: -4,
            trust: 2,
            promise: "Ibalik kay Carlo ang advance, walang tubo.",
          },
          "c:Sa ledger mo lang. Sa shop walang kailangang makaalam.|m:Hindi ito kita, pre. Nakasulat na utang.",
          "An advance adds debt, not income.",
        )
      : Q(
          "I-review ang naunang usapan.",
          { trust: 2, respect: 1 },
          "c:O, malinaw. Walang dagdag, wala ring hiya-hiya.",
        ),
  Q(
    "Huwag galawin ang panglipat niya.",
    { respect: 3, stress: 1 },
    "c:Sige. Baka puwede ako na lang magbantay dito pag kailangan mong umuwi.|m:Malaking bagay din ’yon.",
    "Carlo offers time instead.",
  ),
);
S(
  "15b",
  "home",
  "a",
  "Hindi kasya sa outlet",
  (s) =>
    `a:’Wag mo nang buksan ’yung ilaw. Dito tayo sa tabi ng bintana.|m:${left(s, "power") ? "May " + tab(s, "power") + " pa sa kuryente." : "Bayad na ang kuryente, Ma."}|a:Alam ko. Pero yung electric fan, pumapalya.|Tahimik ang motor sa unang pindot. Sa ikalawa, kumagat ang ikot, may kasamang mahinang kalansing.|l:’Yan ang tunog na kailangan ko. Pag nawala ’yan, ibig sabihin tulog na lahat.|m:O kaya nawalan tayo ng kuryente.|Hindi tumawa si Ana.`,
  Q(
    "Magpa-check sa repair shop.",
    { cash: -85, health: 3, trust: 2, stress: -3, tag: "fanFixed" },
    "a:Kailangan lang palang palitan ’yung bushing. Salamat sa pagdala.|l:Mag-iiba na boses niya. Ire-record ko pareho.",
    "The repaired fan improves rest.",
  ),
  Q(
    "Hiramin muna ang maliit na fan sa kuwarto.",
    { minutes: 20, tired: 4, bond: 2 },
    "a:Eh ikaw, paano ka makakatulog?|m:Mas tahimik naman doon. Iwan ko lang bukas pinto.|l:Kasama na rin ’yung kulambo ko, Kuya.",
    "A stopgap, with warmer nights.",
  ),
);
S(
  "16a",
  "street",
  "j",
  "Petsa sa resibo",
  (s) =>
    `${left(s, "rent") ? "Isinulat ni Mang Jun ang " + tab(s, "rent") + " sa carbon paper. Hindi pa niya pinipirmahan." : "Ibinigay ni Mang Jun ang duplicate ng resibo. May maliit pang piraso ng carbon sa gilid."}|j:Yung anak ko, dito na sana titira. Mas mura raw kaysa sa kabilang city.|m?:Aalis na po ba kami?|j:Hindi. Sinabi kong may nakatira rito. Hindi naman napapahinto ang buhay n’yo sa tuwing may kailangan ako.|m:Salamat po.|j:Ang kailangan ko lang, ’yung pagkakasunduan natin, nakasulat.`,
  (s) =>
    left(s, "rent")
      ? [
          Q(
            "Bayaran ang natitirang renta.",
            { bill: "rent", trust: 4, stress: -7 },
            "j:Ito, dalawang kopya. Tuyo na ang tinta.|m:Nakakagaan pala ’yung tunog ng punit.",
          ),
          !s.extensions.rent &&
            Q(
              "Humingi ng apat na araw na palugit.",
              {
                extend: "rent",
                trust: 1,
                stress: -2,
                promise: "Balikan ang renta sa bagong takdang araw.",
              },
              "j:Apat na araw, ha. Papalitan ko ’yung petsa sa dalawang kopya.|m:Opo. Sasabihin ko rin kay Ma ngayong gabi.",
              "Rent deadline moves four days.",
            ),
        ]
      : [
          Q(
            "Magpasalamat at ayusin ang papeles.",
            { minutes: 20, respect: 3, stress: -4 },
            "j:Mabuti ’yang may kopya ka. Dati puro sa isip ko lang. Hindi ko maalala lahat.",
          ),
        ],
  Q(
    "Ilista ang usapan at sabihin ang totoo.",
    { respect: 2, stress: 2 },
    "j:Kung may kulang sa petsa, dala pa rin ’yon sa susunod. Hindi mabubura.|m:Opo. Basta makita sana rin namin sa papel.",
    "Unpaid rent carries forward on the ledger.",
  ),
);
S(
  "16b",
  "store",
  "y",
  "Sa kanino ang utang",
  (s) =>
    `y:O, kamusta kayo ni Jun? Narinig ko kayong nag-uusap. Hindi ko naman sinadya, malakas lang talaga boses niya.|m:${!left(s, "rent") ? "May resibo na po kami." : s.extensions.rent ? "Pumayag sa extension." : "May natitira pa rin po."}|y:Lagi akong may dalawang notebook. Isa sa utang nila sa akin. Isa sa utang ko sa supplier.|m:Alin ang mas makapal?|y:’Yung una. Pero mas malalaki numero doon sa isa.|Sa likod ng pabalat, may mahabang listahan ng mga kaarawan.`,
  Q(
    "Tumulong gumawa ng hiwalay na due list.",
    { minutes: 40, tired: 5, trust: 4 },
    "y:’Wag na ’yung pangalan. Code lang. Nahihiya sila kapag may nakabasa.|m:Kahit ako, ’wag n’yo nang pakita.|y:O, tama.",
    "Mercy will remember your discretion.",
  ),
  Q(
    "Itanong ang mga birthday sa likod.",
    { minutes: 15, affection: 3, stress: -3 },
    "y:Sa akin libre ang isang kendi pag kaarawan mo. Teka, kelan nga ulit sa ’yo?|m:Kahapon po.|y+:Sinungaling. May record ako.",
    "A ledger of birthdays.",
  ),
);
S(
  "17a",
  "work",
  "t",
  "Maliit na pahabol",
  (s) =>
    `t:Miguel, nabasa ng may-ari ’yung ${picked(s, "10b") ? "proposal ninyo. Dalawang oras ng pasok, pwede sa susunod na buwan." : "class schedule mo. Pinayagan niya ’yung palit pag may exam."}|m:Salamat po. Pati po si Carlo?|t:Para sa lahat ng maglalagay ng oras sa roster. Pero ’yung oras na nawala sa biyahe, hindi niya babayaran.|c:Akala ko may magandang balita.|t:Meron. Hindi kailangang maghula ngayong Sabado. Pero may singit na rush job ngayon.|Nasa unang pahina ang litrato ng batang gumagraduate.`,
  Q(
    "Saluhin ang rush habang may lakad si Carlo.",
    { minutes: 100, tired: 17, cash: 95, performance: 5, trust: 2 },
    "c:Tinawagan ako ng kausap ko sa bedspace. Salamat, pre.|m:Sige. Ikaw ang mag-uuwi ng cutter bukas.",
    "Carlo gets to see the room.",
    "c",
  ),
  Q(
    "I-prioritize ang plate sa school.",
    { minutes: 70, tired: 6, school: 7 },
    "t:Uwi ka na. Yung text ng client, kaya kong ayusin.|m:Salamat po. Bukas, patingin nung layout ha.",
    "A protected study block.",
  ),
);
S(
  "17b",
  "room",
  "l",
  "Ilaw sa silid",
  `Inilapit ni Lara ang kumot sa pinto para hindi tumagas ang ingay sa recording. Bumuo ng maliit na bituin ang ilaw sa pagitan ng mga hibla.|l:May tanong ako. Pag kailangan ko ng tahimik tapos kailangan mo ng ilaw, sino dapat umalis?|m:Pwede naman akong sa kusina.|l:Hindi, ibig ko sabihin, sa drawing mo. Ano’ng mangyayari pag sabay?|m:Magkatabing silid na may harang? Kailangan ko ng malaking lote.|l:Bakit hindi magkaibang oras na lang?`,
  Q(
    "Ipatong ang schedule sa mapa.",
    { respect: 3, school: 4, minutes: 25 },
    "m:Gamitin ko tracing paper. Sa umaga, pila. Sa gabi, puwedeng study area.|l+:Sa hapon, recording studio. Ilagay mo ’yung pangalan ko.",
    "Her idea changes your plans.",
  ),
  Q(
    "Ihinto muna ang drawing at pakinggan siya.",
    { minutes: 40, affection: 4, tired: -5 },
    "Narinig ni Miguel ang sarili niyang buntong-hininga sa pagitan ng mga cut.|m:Ang lalim pala ng hinihinga ko.|l:Kaya nga tinanong kita kung sino dapat umalis.",
    "Lara notices what you hide.",
  ),
);
S(
  "18a",
  "mart",
  "a",
  "Counter three",
  (s) =>
    `Sa may cashier, bukod ang pila para sa bayad sa kuryente. May babaeng dalawang beses nang bumalik sa dulo.|a:${left(s, "power") ? "Huling araw ngayon. " + tab(s, "power") + " ang kailangan." : "Wala na tayong kailangang ipila. Tignan mo kung may maling reference."}|m:Kung may kulang, tatanggapin kaya?|a:Tatanungin natin. Hindi lahat nadadaan sa pakikiusap. Pero hindi rin lahat kailangan hulaan.|Sumindi ang numero sa ibabaw ng counter. Hinila ni Ana ang resibo mula sa gilid ng bag.`,
  (s) =>
    left(s, "power")
      ? [
          Q(
            "Bayaran ang kuryente.",
            { bill: "power", stress: -6, trust: 2 },
            "m:Pasok. Ayan ang code.|a:Kuha ka ng litrato. Huwag umasa sa tinta ng thermal paper.",
          ),
          !s.extensions.power &&
            Q(
              "Mag-file ng payment arrangement.",
              { extend: "power", minutes: 50, tired: 5 },
              "Tinanggap ng help desk ang request. May bagong deadline sa ilalim ng parehong halaga.|a:Naiba ’yung petsa, hindi ’yung bayad. Itabi mo.",
              "Four days to make the same payment.",
            ),
        ]
      : [
          Q(
            "I-double check ang reference number.",
            { minutes: 15, trust: 3 },
            "m:Tama. May text na rin.|a:Ang dali sanang burahin ng kaba tulad ng pagkapunit ng papel.",
          ),
        ],
  Q(
    "Iuwi muna ang tala ng account.",
    { stress: 2, respect: 1 },
    "a:Isulat natin sa tapat kung anong nangyari. Hindi nawawala ’yung obligasyon pag nilagay sa drawer.",
    "Overdue balances add to household debt.",
  ),
);
S(
  "18b",
  "home",
  "a",
  "Hindi natutuloy ang kuwento",
  (s) =>
    `a:Nung ganyan ang ulan dati, kami ng kapatid ko…|Natigil si Ana sa gitna ng pangungusap. Kumapit sa sandalan at umupo.|m?:Ma? May masakit?|a:Parang umiikot. Kanina pa. Baka kaunti lang nakain ko.|m:Hindi mo kailangang tapusin ’yung hugasin. Ako na.|a:May tawag ako sa carinderia bukas. Paano kaya…|l:Ma, bukas na ’yung bukas.|${s.flags.fanFixed ? "Mahina at pantay ang ikot ng bagong ayos na bentilador." : "Inilipat ni Lara ang maliit na bentilador sa tabi ng upuan."}`,
  Q(
    "Tawagan ang ka-shift ni Ma.",
    { minutes: 25, health: 2, trust: 3 },
    "a:Si Linda muna ang magbubukas. Hindi ko pa sinabi kung kailan ako babalik.|m:Tama lang, Ma. Tingnan muna natin.",
    "A substitute can cover the opening.",
  ),
  Q(
    "Ihanda ang mga papeles para sa health center.",
    { minutes: 35, health: 1, stress: -2 },
    "m:Ma, ’yung ID mo, nasa pulang lagayan?|a:Sa lumang pencil case mo.|l:Grabe, buong buhay pala natin nandiyan.",
    "A little less paperwork tomorrow.",
  ),
);
// V. Emergency
S(
  "19a",
  "home",
  "a",
  "Walang tunog ng sandok",
  (s) =>
    `May sinat si Ana. Walang naniniwalang makakaya niyang bumangon para sa unang luto, maliban sa kanya.|a?:Pag umabsent ako, walang araw. Yung tip share pa.|m:Ma, kailangan nating magpatingin.|a:At ikaw? May klase ka.|l:Na-message ko na si Tita Linda. ${picked(s, "18b") ? "Tuloy daw ’yung usapan natin." : "Kaya raw niya muna."}|Bumalik sa unan ang ulo ni Ana. Sa hallway, may pumara ng tricycle.|i:Hindi ko alam ang sasabihin kung magkano. Alam kong kailangan naming pumunta.`,
  Q(
    "Maglaan ng pamasahe para kay Ma.",
    { cash: -65, health: 3, stress: -3 },
    "m:Mauuna kayo ni Lara. Susunod ako agad.|a:Dalhin mo ’yung listahan ng gamot ko, ha.",
    "Ana takes a direct ride. Miguel travels separately.",
  ),
  Q(
    "Humingi ng sakay sa barangay.",
    { minutes: 40, stress: 3, trust: 2 },
    "May isang bakanteng upuan sa service. Hinawakan ni Lara ang bag habang umaakyat si Ana.|a:Ikaw ha, susunod ka.|m:Sa clinic tayo magkita.",
    "The barangay ride has room for Ana.",
  ),
);
S(
  "19b",
  "clinic",
  "n",
  "Numero bente-otso",
  (s) =>
    `n:Kasama ni Ana Santos? Dito muna tayo. Nakausap na siya sa triage.|m:Ako po. May bayad po ba bago makita ng doktor?|n:Wala sa konsultasyon dito. Kung may kailangan sa labas, sabihin n’yo muna sa desk.|a:Anak, palabas ka nang palabas. May hinahanap ka?|m:’Yung oras po ng tawag sa atin.|n:Tatawagin ko kayo mismo. May ilang kailangang mauna. Umupo ka muna.|Sa screen, hindi umaandar ang numero. Sa kabilang sulok, may batang nagbibilang pa rin.`,
  Q(
    "Ayusin ang forms habang naghihintay.",
    { minutes: 45, stress: 2, health: 2 },
    "n:Ang linaw ng sulat mo. Sana ganyan din ako sa pang-apatnapung papel.|m:Hindi rin po. Pangatlo pa lang ’to.",
    "Forms ready at consultation.",
  ),
  Q(
    "Buksan ang pocketbook ni Ma at magbasa.",
    { minutes: 45, bond: 3, tired: -6, affection: 3 },
    "a+:Doon sa may tukod ang pahina. Malalaman na kung sinong may kasalanan.|m:Si Miguel?|a:Hindi lahat ng Miguel, anak.",
    "Some waiting time belongs to Ana.",
    "a",
  ),
);
S(
  "20a",
  "clinic",
  "n",
  "Mga hindi kasama",
  `Nakapagpahinga si Ana matapos ang konsultasyon. Isinulat ng doktor ang oras ng follow-up at kung kailan babalik nang mas maaga.|n:May reseta. May stock tayo ng isang bahagi, ’yung isa kailangan pang hanapan.|m:Magkano po kapag sa labas?|n:Isang daan at tatlumpu’t lima doon sa kabila. Pwede rin tayong mag-request sa kabilang center. Ako ang tatawag.|a:Ako na makikipag-usap. Akin naman ’yung reseta.|m:Opo, Ma.|Inilapit ni Miguel ang upuan para marinig ni Ana ang usapan.`,
  (s) =>
    s.stock.medicine
      ? Q(
          "Ipakita ang naunang biniling packet.",
          { health: 2, respect: 3 },
          "n:Iche-check natin sa listahan ng doktor. Itabi n’yo ’yung resibo, ha.",
        )
      : Q(
          "Bilhin ang packet sa botika.",
          { cash: -135, items: { medicine: 1 }, stress: -2 },
          "a:Kanino ko ipapakita?|n:Sa akin po muna. Ipapaliwanag sa inyo bago kayo umuwi.",
          "A packet for the follow-up.",
        ),
  Q(
    "Hayaang mag-request si Ma sa kabilang center.",
    { minutes: 85, tired: 10, items: { medicine: 1 }, respect: 4 },
    "Pagbalik ni Joy, bitbit niya ang request slip na may pirma. Sa hapon, dumating ang packet kasama ng mga reseta ng iba.|a:Salamat. Pasabi rin sa kabilang center.",
    "Time and coordination instead of a purchase.",
    "a",
  ),
);
S(
  "20b",
  "kitchen",
  "l",
  "Kanin ng dalawa",
  `May tatlong tasa sa mesa. Isang malinis, dalawang may dikit na kanin.|l:Kuya, di ko alam kung paano n’yo napapantay ’yung luto. ’Yung akin parang cake.|m:Ano’ng ginawa mo?|l:Sinunod ko ’yung sinabi ni Ma. “Konting tubig.”|Tahimik silang tumingin sa lutong sinubukang hiwain ni Lara.|l?:Hindi naman ako natatakot sa kanin. Kanina, nung wala kayo, ang tahimik dito.|m:Ako rin. Kahit nasa tabi ko siya, natakot ako.`,
  Q(
    "Sabihin ang plano sa follow-up.",
    { trust: 4, bond: 3, stress: -3 },
    "l:Okay. Lagay ko sa calendar. Gusto ko lang malaman kung nasaan kayo.|m:Magte-text na rin ako pag nakaupo na kami.",
    "Shared facts help with the waiting.",
  ),
  Q(
    "Hatiin ang gawain, hindi ang pag-aalala.",
    { minutes: 25, affection: 2, health: 2 },
    "m:Ako sa sinaing. Ikaw sa mga tasa. Pagkatapos, pili ka ng papakinggan natin.|l:Kahit buong playlist ko?|m+:Kahit ’yung walang lyrics.",
    "No one eats alone.",
  ),
);
S(
  "21a",
  "clinic",
  "a",
  "May boses ang pasyente",
  (s) =>
    `a:Joy, pwede bang sa susunod na balik ko, ako na lang?|n:Pag maayos na ang pakiramdam at pinayagan ng doktor. Pero kayo mismo ang kausap ko kahit may kasama.|m:Ma, di mo naman kailangang mag-isa.|a:Alam ko. Eh lahat ng tanong, sa ’yo ko na naririnig ang sagot.|Napahinto si Miguel sa pagbukas ng bag. ${s.stock.medicine ? "Nasa loob ang packet." : "Naiwan sa bahay ang lalagyan."}|a:Hindi ako sanay sa forms. Pero alam ko kung ano’ng masakit sa akin.`,
  Q(
    "Iabot sa kanya ang mga papeles.",
    (s) => ({
      respect: 4,
      trust: 3,
      health: 5,
      items: s.stock.medicine ? { medicine: -1 } : {},
      tag: "reviewed",
    }),
    "a:Ito muna. Tapos pakibasa nung maliit sa ibaba.|m:Opo. ’Yung oras lang o pati address?|a:Oras lang, anak.",
    "Follow-up completed together.",
  ),
  Q(
    "Maghintay sa hallway hangga’t kailangan.",
    (s) => ({
      minutes: 45,
      affection: 2,
      health: 5,
      tired: -4,
      items: s.stock.medicine ? { medicine: -1 } : {},
      tag: "reviewed",
    }),
    "Paglabas ni Ana, may dala siyang bagong iskedyul at dalawang kendi.|a:O, may pabaon raw sa batang matiyagang naghintay sa labas.",
    "Ana leads her own appointment.",
  ),
);
S(
  "21b",
  "work",
  "c",
  "Sa halip na abuloy",
  (s) =>
    `c:Nag-ambagan kami.|m?:Pre, nakakahiya naman. Paano ’yung panglipat mo?|c:Hindi pera. Oras. Ako sa huling batch, si Tess sa tawag. Ikaw, pili ka ng kaya mo.|m:${s.tired > 60 ? "Kahit pagbasa ng pangalan, nagkakamali ako." : "Kaya ko pang mag-layout."}|c:Tingin mo ba nung nagkasakit si Tatay, ang kailangan ko calculator?|Umakyat sa pulang bahagi ang maliit na gauge ng tinta. Inabot ni Carlo ang kamay sa switch.`,
  Q(
    "Tanggapin ang oras para magpahinga.",
    { minutes: 75, tired: -22, stress: -5, trust: 4 },
    "m:Mas mahirap palang sabihin na hindi ko na kaya.|c:Tapos na. Nasabi mo na. Upo ka.|Sa unang pagkakataon sa linggong iyon, nakatulog siya nang hindi nakapantalon panguwi.",
    "Carlo covers a batch.",
  ),
  Q(
    "Mag-proof ng isang set, saka umuwi.",
    { minutes: 45, tired: 5, performance: 5, respect: 2 },
    "c:Isa ha. Bilang ako hanggang isa.|m+:Opo, boss. Pakiabot ng pulang ballpen.",
    "A boundary you can keep.",
  ),
);
S(
  "22a",
  "diner",
  "a",
  "Walang share",
  (s) =>
    `Wala si Ana sa listahan ng hahatian ng tip ngayong linggo. Walang bura; wala talagang nakasulat sa tapat ng pangalan niya.|a:Pinadala ni Linda ’yung apron ko. Amoy bawang pa.|m:Pwede ka na bang bumalik?|a:Ayoko munang bumalik nang pareho sa dati. Pagpasok, buhat. Pagsara, buhat.|m:${picked(s, "6a") ? "Paano ’yung dalawang klase ng serving?" : "Nandito pa ’yung karatula natin."}|a:Pwede ako sa counter muna. Kaya lang baka mawala ang puwesto ni Linda.|Tahimik na pinagmasdan ni Ana ang dating suki niyang humingi ng sabaw.`,
  Q(
    "Ayusin ang counter para puwedeng magpalitan.",
    { minutes: 55, tired: 9, health: 4, respect: 4 },
    "a:Iikot lang ang listahan sa pagitan naming dalawa.|m:May pahinga pareho.|a:May sasabihan muna. Hindi ko papalitan oras niya nang hindi nagtatanong.",
    "A plan for lighter duties.",
  ),
  Q(
    "Samahan lang siya sa pag-uusap.",
    { minutes: 35, trust: 3, health: 3, bond: 2 },
    "Sa kabilang mesa, nagpasa-pasahan sila ng isang ballpen. Lumabas si Ana na may oras ng pasok para sa isang araw pa lang.|a:’Yan muna ang sigurado.",
    "Ana negotiates one day first.",
  ),
);
S(
  "22b",
  "home",
  "l",
  "Signal check",
  `Ibinigay ni Lara ang magkabilang earphone sa kanila, tig-isa kay Ana at Miguel.|l:Draft lang ’to. Walang tatawa nasa gitna pa.|Bumalik ang ingay ng palengke. Sinundan ng mga hakbang sa terminal, at ng sandok na kumatok sa gilid ng kaldero.|a:Sandali, akin ’yan.|l:Oo. Pag hindi ka nandito, pinapakinggan ko lang.|m:Ano ang title?|l:Wala pa. Gusto ko sana, parang tanong na hindi kailangang sagutin agad.`,
  Q(
    "“Saan ka sumisilong?”",
    { school: 3, affection: 3 },
    "l:Kuya, pwede nating ipares sa mapa mo? Pag nagturo sa lugar, pwedeng marinig kung nasaan.|a:Parang radyo na may daliri.",
    "The map and audio meet.",
  ),
  Q(
    "“Sino ang huli mong hinintay?”",
    { bond: 4, trust: 2 },
    "l:Parang ikaw sa bintana. Magandang ending ’yon.|m:Hindi ako dapat ’yung ending.|l:Project ko ’to, Kuya. Ako bahala.",
    "Lara keeps the question.",
  ),
);
// VI. Sakripisyo
S(
  "23a",
  "school",
  "l",
  "Isang listahan pa",
  (s) =>
    `l:Bago ka magtanong, hindi lahat kailangang bilhin. May hiniram na akong recorder sa club.|m:Ano ’tong colored board? Tsaka folder?|l:Pang-display. ${picked(s, "22b") ? "Ipatong ko ’yung mapa mo sa radyo." : "Bawat pin sa mapa, may kuwentong puwedeng pakinggan."}|m:Akala ko boses lang.|b:May exhibit na kasama. Kami ang unang sasali sa batch namin.|l:At hindi ako papayag na ikaw ang gagawa, ha. Sapat na ’yung papel.|${left(s, "school") ? "Binalikan ni Miguel ang baon na hindi pa naibibigay." : "Buong naibigay ang baon. Hiwalay pa rito ang display."}`,
  (s) =>
    s.stock.supplies
      ? Q(
          "Ibigay ang nakahandang supply set.",
          { items: { supplies: -1 }, school: 7, trust: 3, tag: "kit" },
          "l:May pang-label na rin tayo, Bea.|b:Kulayan natin ng pula ’yung sa jeep. Yung dilaw di mabasa.",
        )
      : Q(
          "Bilhan sila ng supply set.",
          { cash: -95, school: 7, trust: 3, tag: "kit" },
          "l:Itatabi ko ’yung folder para umabot hanggang finals.|m:Hindi kailangang ingatan nang sobra. Gamitin mo.",
        ),
  Q(
    "Sumulat sa school para makahiram ng board.",
    { minutes: 45, school: 4, respect: 3, tag: "borrowboard" },
    "b:Kailangan daw naming ibalik nang walang tape.|l:So, turnilyo?|m!:Walang butas, Lara.|l+:Joke lang.",
    "The borrowed board must go back.",
  ),
);
S(
  "23b",
  "work",
  "t",
  "Dalawang deadline",
  (s) =>
    `t:May bulk order tayo hanggang closing. Labas sa regular hours, may bayad. Gusto mo?|m:Kailan po kailangan ang sagot?|t:Bago ko i-text ’yung isa. Minsan lang may extra na ganito.|c:${s.tired >= 60 ? "Pre, pumikit ka habang nagsasalita siya." : "’Di ba may pasahan ka rin ng plate?"}|m:Sa bente-singko. May dalawang gabi pa.|c:May dalawang gabi rin para matulog.|Nakatupi pa sa ilalim ng salamin ng mesa ang papel ng unang sketch niya.`,
  Q(
    "Kunin ang buong dagdag na shift.",
    {
      cash: 220,
      minutes: 210,
      tired: 34,
      stress: 7,
      performance: 4,
      school: -5,
      tag: "overtime",
    },
    "t:Basta may isang break sa gitna. Ihahatid kita sa sakayan pagkatapos.|m:Isang tawag lang po muna sa bahay.",
    "Pay now, less time for the plate.",
  ),
  Q(
    "Humingi ng kalahating shift.",
    { cash: 105, minutes: 105, tired: 17, performance: 2, school: -1 },
    "t:Hahatiin ko sa inyo ni Liza. Buti na lang gusto rin niya ng kalahati.|c:’Yang break ha. Tatanungin ko si Liza.",
    "A shared batch.",
  ),
  Q(
    "Iuwi ang plate. Oras ko muna.",
    { minutes: 105, school: 8, tired: 4, stress: -2 },
    "t:Sige. Yung pinapasa mo ha, gusto kong makita pag tapos na.|m:May limang drawing na po ng counter n’yo.|t+:Sana inayos mo ’yung kalat.",
    "The plate gets a whole evening.",
  ),
);
S(
  "24a",
  "home",
  "l",
  "Huwag mong ayusin",
  (s) =>
    `l:Hindi ko kailangan ng magandang drawing. Kailangan ko maintindihan ng nakatingin.|m:Kaya ko nga inaayos.|l!:Kuya, kinuha mo ’yung pulang linya. ’Yan ’yung nilakad namin ni Bea. Ang natira kalsada ng jeep.|Napatingin si Miguel sa likod ng papel. ${s.flags.overtime ? "Nakatulog pala siya kagabi sa gitna ng pagbubura." : "Nagkamali siya ng layer sa tracing paper."}|m:Sorry. Babalik ko.|l:Kaya ko. Kung may extra kang oras, pwede kang maging test audience.`,
  Q(
    "Pumikit at sundin ang audio guide.",
    { minutes: 40, respect: 5, school: 4, bond: 3 },
    "l:Sa unang kalansing, kumanan.|m:Nasaan ako?|l+:Sa tindahan. Nasagasaan mo na yata ’yung pusa.|m:Lagyan natin ng meow.",
    "Lara directs the rehearsal.",
  ),
  Q(
    "Iwan ang mesa at humanap ng ibang lugar.",
    { minutes: 25, trust: 2, school: 2, conflict: 1 },
    "l:Salamat. Hindi kita pinapaalis, ha.|m:Alam ko. Mas madali lang para sa akin hindi humawak ng lapis pag malayo.",
    "She has the desk to herself.",
  ),
);
S(
  "24b",
  "store",
  "y",
  "Karapatan sa boses",
  (s) =>
    `y:Ayoko yatang gamitin n’yo ’yung sinabi ko tungkol sa asawa ko.|l:Pwede pong tanggalin. Gusto n’yong pakinggan muna?|y:Hindi ako nahihiya. Gusto ko lang minsan ako lang ’yung nakakaalala.|m:Ano po yung okay sa inyo?|y:Yung magaspang na tunog pag sinasara ko yung gate. Tatlong beses kong ginagawa bago kumagat.|l:${picked(s, "3b") ? "Palitan ko po yung check sa card." : "Ipaparinig ko po bago namin i-play."} Pati sa backup aalisin namin.|Nakasandal ang dalawa sa pinto, nakikinig hanggang lumapat ang bakal.`,
  Q(
    "Magbura ng file kasama si Mercy.",
    { trust: 5, minutes: 30 },
    "y:Salamat ha. Ang bigat minsan ng simpleng tanong.|m:Kayo naman ang may-ari ng sagot.",
    "A private story stays private.",
  ),
  Q(
    "Ipaubaya ang pag-edit sa dalawa.",
    { minutes: 22, respect: 4 },
    "l:O, bago na. Gate na lang, tapos tatlong yabag ni Mingming.|y+:Bakit, pumayag ba ’yung pusa?",
    "Lara handles a request herself.",
    "l",
  ),
);
S(
  "25a",
  "room",
  "m",
  "Plato numero siyete",
  (s) =>
    `Sa ibabaw ng papel, may lilim na gumagalaw mula alas sais hanggang magdilim. ${s.school > 67 ? "Natural nang bumibigay ang kamay ni Miguel sa kurba ng lapis." : "May bahagi pang puti sa baba ng sheet."}|i:Nung bata ako, pinakamadali yung bubong. Dalawang guhit, tagpo sa taas. Ngayon kailangan kong isipin kung kanino babagsak ang tubig.|a:Kumain ka na ba? Hindi ko alam kung anong tawag dito, pero ang ganda nung may bangko.|m:Waiting shed lang, Ma.|a:Hindi “lang.” Pag ikaw ang naghihintay, ang laki niyan.|Mula sa pagitan ng mga papel, lumitaw ang lumang drawing ng bus na may pakpak.`,
  Q(
    "Isama sa margin ang lumang bus.",
    { minutes: 35, school: 4, stress: -6 },
    "m:Okay pa bang maglagay ng ganito sa college?|a:Wag mong itago sa akin pag binalik na may grade.|m+:Ibig sabihin bawal?",
    "A private drawing gets its first audience.",
  ),
  Q(
    "Gamitin ang margin para sa mga pangalan.",
    { minutes: 30, bond: 4, school: 3 },
    "m:Ana, Lara, Carlo, Jun, Mercy. May kulang.|a:Yung nag-ipon ng lapis simula elementary.|Sa ilalim, sinulat niya nang buo: Miguel Santos.",
    "The map credits its neighbors.",
  ),
);
S(
  "25b",
  "work",
  "c",
  "Proof of life",
  (s) =>
    `c:${picked(s, "11b") ? "Dala ko ’yung pandikit natin. Pati ako pasok sa exhibit, utility department." : "Nakita ko na ’yung pangalan ng sapatero sa mapa. Tawang-tawa siya."}|m:Pakicheck ’yung scale. Tapos ko nang ipasa ’yung digital copy sa prof.|c:Scale, oo. Kumusta ka, pre? ${s.flags.overtime ? "Yung mata mo, naka-overtime pa rin." : "Ang tahimik mo ngayong linggo."}|m:Pakiramdam ko kada oras na para sa akin, may nauubusan sa bahay.|c:’Yung tatay ko, gustong-gusto ako naririnig kumanta. Ako rin mismo, minsan nakakalimutan ko gustong-gusto ko.|Pinaandar niya ang printer. Sa unang hagod ng makina, sumabay ang mababang boses niya.`,
  Q(
    "Kumanta ng pangalawang boses.",
    { minutes: 25, affection: 4, stress: -8 },
    "Hindi tama ang unang nota. Ni ang ikalawa. Sa ikatlo, humirit si Tess ng request.|c+:Ayan, may side gig na tayo.|m:Wag. Libre lang muna ’to.",
    "A duet in the shop.",
  ),
  Q(
    "Ikuwento ang gustong trabaho pagka-graduate.",
    { minutes: 25, trust: 4, school: 3 },
    "m:Gusto kong magdrawing para sa siyudad. Hindi lang ’yung may sasakyan.|c:Unang project, upuan na may sandalan.|m:At hindi hihingi ng resibo ng binili mo.",
    "Carlo knows what comes after school.",
  ),
);
S(
  "26a",
  "school",
  "l",
  "Ang pamasahe ni Lara",
  (s) =>
    `l:${left(s, "school") ? "Kinulang pa tayo ng " + tab(s, "school") + " sa budget ko." : "Kompleto na ’yung baon ko para sa buwan."} Pwede ko bang ipakita kung paano ako nag-compute?|m:Go. Walang grade ito.|l:May tatlong araw ng rehearsal na hindi ko naisama. Pero dalawa roon, puwedeng sa bahay lang kami ni Bea.|m:At ’yung pangatlo?|l:Gusto naming subukan sa totoong speaker. Hindi naman mali ’yon, di ba?|m:Hindi. Pag sa tenga lang natin, hindi natin alam kung aabot sa likod.`,
  (s) =>
    left(s, "school")
      ? Q(
          "Ibigay ang natitira sa school fund.",
          { bill: "school", school: 8, trust: 3 },
          "l:Salamat. Ito ’yung listahan, tsaka yung resibo. Sa akin muna ’yung lapis.|m:Sa ’yo na rin ’yung lapis.",
        )
      : Q(
          "Gumawa ng maliit na extra rehearsal fund.",
          { reserve: 40, school: 4, affection: 2 },
          "l:Hindi ko gagalawin pag ’di kailangan. May usapan kami ni Bea tungkol diyan.",
        ),
  Q(
    "Magtanong sa adviser tungkol sa rehearsal ride.",
    { minutes: 40, tired: 4, respect: 4, school: 3 },
    "l:May kasabay pala kaming ibang group. Magkikita sa tapat ng gate.|m:Balitaan mo ko pag nakauwi.|l:Ikaw rin, Kuya.",
    "A shared rehearsal ride; outstanding allowance stays on the books.",
  ),
);
S(
  "26b",
  "hall",
  "b",
  "Walong segundo",
  (s) =>
    `b:Mahaba pa ng walong segundo. Tatlong minuto lang ang slot.|l:Yung sa gitna, wag. Doon naririnig ’yung bata bago tumawid.|m:Alin ’yung kaya n’yong bitawan?|b:Pag tinanggal namin introduction, di malalaman kung sino kami.|l:Pag tinanggal ’yung credits, hindi malalaman kung sino tumulong.|Sa malaking speaker, maririnig mula sa labas ang ${picked(s, "22b") ? "tanong tungkol sa silong." : "tanong tungkol sa paghihintay."} Ipinatong ni Bea ang kamay sa stop.`,
  Q(
    "Ipaubaya sa kanila ang final cut.",
    { minutes: 30, respect: 4, school: 3 },
    "b:Hatiin kaya natin? Apat sa una, apat sa dulo.|l:Sabay tayong magpakilala. Tapos ang credits sa papel.|Magkasabay din silang napasinghal sa unang subok.",
    "Two voices open together.",
    "l",
  ),
  Q(
    "Ialok ang printout para sa credits.",
    { minutes: 25, cash: -12, school: 4, trust: 2 },
    "b:Pwede bang parang tiket? Uuwi silang may pangalan ng pinuntahan nila.|m:Gusto ko ’yan. Half size, para kasya sa bulsa.",
    "A printed list can travel home.",
  ),
);
S(
  "27a",
  "school",
  "l",
  "On air",
  (s) =>
    `Nagpatay ng isang ilaw ang adviser. Sa harap, pumitik ang pulang tanda ng recorder.|l:${picked(s, "22b") ? "Saan ka sumisilong?" : "Sino ang huli mong hinintay?"}|b:Sandali lang. Pakinggan ninyo kung narito kayo.|Kumaskas ang yelo sa palengke, sumara ang gate nang tatlong beses. Sa gitna ng buhos ng ulan, may maikling paghinga.|Nilingon ng isang bata sa unahan ang pintuan. Nakaunat na ang palad niya, susubok kung basa sa labas.|l:Ito po si Lara Santos.|b:At ako si Bea Ramos. Salamat sa tatlong minuto.|Naghintay muna silang dalawa bago lumingon sa audience.`,
  Q(
    "Tanungin si Lara kung ano ang narinig niya.",
    { bond: 5, respect: 5, school: 4 },
    "l:Yung upuan. Walang nag-ingay ng upuan hanggang matapos. Grabe, Kuya.|m+:Oo nga.|l:Akala ko talaga may aalis.",
    "They listened all the way through.",
  ),
  Q(
    "Tulungan si Bea dalhin ang board pabalik.",
    { minutes: 24, tired: 3, trust: 3, school: 3 },
    (s) =>
      `b:${s.flags.borrowboard ? "Walang kahit anong tape. Perfect." : "Ingat sa kanto, may pangalan kayo diyan."}|l:Sandali, Kuya. Picture muna tayong tatlo!`,
    "A photo before packing up.",
  ),
);
S(
  "27b",
  "roof",
  "l",
  "Request line",
  (s) =>
    `Sa bubong, ibinalik ni Lara ang isang earphone kay Miguel.|l:May isa pa. Hindi kasama sa project.|${s.rel.l.trust >= 62 || s.rel.l.respect >= 65 ? "Kaluskos ng papel. Binabasa ni Lara ang isang liham. “Para sa kuya kong nagpahiram ng katahimikan. Hindi ko alam na puwedeng ipahiram ’yon.”" : "Boses ni Miguel, sumasagot sa telepono: “Ha? Oo, pauwi na.” Paulit-ulit, iba-ibang araw."}|m:Ha? Saan galing ’to?|l:Sa bahay. Ayun yung tunog na pinili ko talaga.|Tinapos niya ang recording sa tunog ng susi sa pinto.|m~:Hindi ko alam na may nakikinig sa pagdating ko.`,
  Q(
    "Sagutin siya sa recorder.",
    { minutes: 15, affection: 5, bond: 5, tag: "letter" },
    "m:Lara Santos, pwede pa-request? Pakiulit kapag kinailangan natin.|l+:Kahit araw-araw pa, Kuya.",
    "A recording for the two of you.",
  ),
  Q(
    "I-play ulit habang nakaupo sa bubong.",
    { minutes: 32, stress: -9, bond: 4 },
    "Sa pangalawang ulit, inabangan nilang pareho ang tunog ng susi. May kasunod palang mahinang tahol.|l:Si Tofu. Kasama lagi.",
    "A quiet encore.",
  ),
);
// VII. Katapusan ng buwan
S(
  "28a",
  "hall",
  "j",
  "Pampublikong kopya",
  (s) =>
    `j:May tumawag mula sa opisina. Pwede raw bang mag-iwan ka ng mapa rito?|m:May mali pa ’yung scale sa kanto. ${s.school >= 70 ? "Pero pasado na sa drafting." : "May correction pa rin ang instructor ko."}|j:Sabihin mo “hindi sa pagsukat ng lupa.” Mas kailangan ’yung saan may malilim na hintayan.|y:At hindi lahat ng bahay humaharap sa kalye bukas sa tao, ha.|m:Pwede ko pong iwan ’yung may oras, walang personal na pangalan.|j:Kailangan din ng mag-a-update. Isang tindahang magsara, mali na naman.`,
  Q(
    "Mag-iwan ng lapis na may tali sa tabi nito.",
    { cash: -10, school: 4, respect: 4 },
    "j:O, ipapako ko ’yung patungan. Dapat may petsa rin yung correction.|m:Siguro hindi pala kailangang ako lang ang magdrawing.",
    "Neighbors can amend the map.",
  ),
  Q(
    "Ilagay ang petsa at magplano ng review.",
    {
      minutes: 45,
      trust: 3,
      tired: 4,
      promise: "Balikan ang public map sa susunod na buwan.",
    },
    "y:Bakit hindi sa unang Sabado? Doon kami nagbibilang ng stock.|m:Pwede. Isasabay ko kay Ma.",
    "A date to check the map again.",
  ),
);
S(
  "28b",
  "work",
  "t",
  "Hindi libre ang susunod",
  (s) =>
    `t:May nagtanong kung sino gumawa nung mapa. Baka pwede ka raw gumawa pa ng isa, sa kabilang barangay.|m:May bayad po?|t:Ang sabi, “maganda sa portfolio.”|c!:Ang ganda rin sanang kumain.|m:Kailangan ko ng experience. Pero may gastos din ’yung pagpunta roon.|t:${s.performance > 65 ? "Sabihin mong ako ang reference mo." : "Magdala ka ng dalawang sample. Gagamitin nila ’yon sa pagtingin."} Hindi garantiya ’yan, ha.|May dalawang blangkong linya sa ibaba ng request. Bayad, at takdang araw.`,
  Q(
    "Magpadala ng quote kasama ang pamasahe.",
    { minutes: 35, respect: 4, school: 4, tag: "quote" },
    "m:Ang weird isulat yung halaga ng isang oras ko.|t:Balikan mo pagkatapos mo gawin. Mas matagal kadalasan kaysa iniisip mo.",
    "A quote, not confirmed income.",
  ),
  Q(
    "Humingi muna ng malinaw na saklaw.",
    { minutes: 20, performance: 3, stress: -3 },
    "m:Ilang kanto? Ilang beses puwedeng baguhin? Kailan kailangan?|c+:Pre, mas mahaba pa tanong mo kaysa sa sulat nila.|m:Kulang kasi ’yung sulat.",
    "No promise of unpaid work.",
  ),
);
S(
  "29a",
  "diner",
  "a",
  "Balik-counter",
  (s) =>
    `a:May tip share ulit ako. Isandaan at lima. Nasa sobre na.|m:Kumusta ang ${picked(s, "22a") ? "palitan n’yo ni Tita Linda" : "bagong oras mo"}?|a:Kaya. Pag marami ang tao, napapatayo pa rin ako.|m:Masama pa ba pakiramdam mo?|a:${s.health >= 60 ? "Hindi na katulad dati. Pero ayoko pang subukan ’yung dati kong oras." : "Mabilis pa akong mapagod. Kailangan pang bumalik sa center."}|Nag-abot ng sabaw si Ana sa dalawang estudyanteng may tig-isang kutsara. Nasa pinto pa rin ang sign.`,
  Q(
    "Salo muna sa counter habang nakaupo siya.",
    { minutes: 55, tired: 9, health: 4, affection: 2 },
    "a:Isang oras lang, ha. Wala kang sahod dito.|m:May libreng sabaw?|a+:May libreng payo rin kung gusto mo.",
    "One shared hour.",
  ),
  Q(
    "Magplano ng mas maikling uwian.",
    { minutes: 30, respect: 3, health: 2 },
    "m:May masasakyan sa likod ng paaralan. Ito, may shade hanggang gate.|a:O, unang customer ng mapa mo nanay mo.|m:Hindi ka customer. Contributor ka.",
    "A gentler route home.",
  ),
);
S(
  "29b",
  "street",
  "c",
  "Balik ng tubig",
  (s) =>
    `Umabot ang tubig sa guhit ng bangketa. Hindi makadaan sa tapat ng bagong sarang tindahan.|c:Pre, makikituloy muna sa hagdan? Wala talagang daan doon.|m:Sige. ${picked(s, "2b") ? "Kumusta ’yung kuwartong nakita mo?" : "Kumusta sa pinsan mo?"}|c:Malayo pa. Nagkasundo kami sa bahay na pansamantala, sala muna ako.|m:Okay ka lang?|c:Okay sa magdamag. Bukas, pag nakatupi na ’yung banig, hindi ko alam.|May niyaya pa si Carlo sa ilalim ng hagdan. Tahimik silang umusog.`,
  Q(
    "Ipaalam kay Mang Jun ang nawawalang silong.",
    { minutes: 25, trust: 3, school: 2 },
    "j:O, tama kayong tatlo rito. Ilipat lang natin itong paso.|m:Parang naulit ah.|c:Yung tulo, nandito pa rin.",
    "A correction after the rain.",
  ),
  Q(
    "Mag-abot ng tuyong damit kay Carlo.",
    { minutes: 20, affection: 4 },
    "c:Yung shirt na may drawing mo?|m:Luma na ’yan. Bayaran mo sa pagsuot.|c+:Ayos. Walking billboard.",
    "Carlo takes home an old shirt.",
  ),
);
S(
  "30a",
  "home",
  "a",
  "Mga dapat dalhin",
  (s) =>
    `Binuksan nila ang mesa, pati ’yung isang paa na kailangang kalsohan ng karton.|a:Basahin mo nang malakas. Gusto kong marinig, hindi lang makita.|m:${peso(s.cash)} ang nasa atin. Doon, ${peso(s.reserve)} ang nakahiwalay. ${unpaid(s) ? tab(s, "rent") + " sa upa, " + tab(s, "power") + " sa ilaw." : "Tapos na ang apat na account."}|l:At ’yung utang?|m:${debt(s) ? peso(debt(s)) + " lahat, kasama na ang overdue. Hindi natin bibilangin nang dalawang beses." : "Wala tayong past due o advance ngayon."}|a:’Yung hindi pa bayad, dalhin sa susunod. Pati ’yung bayad, may bago ulit sa susunod.|i:Kahit malinis ang isang pahina, hindi pala hihinto ang notebook.`,
  Q(
    "Gumawa ng kopya para sa kanilang tatlo.",
    { minutes: 35, bond: 4, trust: 4, stress: 1 },
    "a:Alam mo ba kung alin ang gusto ko rito? Yung hindi ko kailangang kabisaduhin lahat.|l:May kopya ako sa phone, Ma. Kahit di mo tanungin si Kuya.",
    "A shared ledger, not a secret.",
  ),
  Q(
    "Itanong kay Ma kung alin ang hindi naisama.",
    { minutes: 25, respect: 4 },
    "a:Yung binili mong pambura. Tsaka ’yung oras ni Linda. Hindi ko pa siya napapalitan.|m:Maglagay ako ng isang page para sa hindi pera.",
    "A page for obligations in kind.",
  ),
);
S(
  "30b",
  "work",
  "c",
  "Papel sa sahig",
  (s) =>
    `Huling batch ng buwan sa Tinta. Nang buksan ni Miguel ang aparador, may lumipad na mga putol ng papel na parang confetti.|c:Walang bonus. Special effects lang.|m+:Sapat na for now.|c:May bente-siyete pa pala akong hawak sa ’yo. Bukas ang balik, ha. Yung pinabili mo ng cutter, nakalimutan kong isauli ang sukli.|m:${s.loan ? "Hiwalay ’yan sa utang ko ha. Nasa listahan pa rin." : "Nasa listahan ka nga rin ni Ma."}|c:Sa phone mo, nakita mo ba yung ads na “bawi agad”? Pati ako sinusundan. Nawala grocery ng tito ko d’yan.|m:Kahit sa paglabas ko ng calculator, may sumusulpot.`,
  Q(
    "Sabihin kay Carlo kung gaano kabigat ang buwan.",
    { trust: 5, stress: -6, minutes: 25 },
    "c:Pag nag-message ka, hindi ko laging masasagot agad. Maghintay ka, pre. Huwag kang mag-isa sa iniisip mo.|m:Kahit sticker lang okay na.|c:Ay, marami ako niyan.",
    "Someone knows to check in.",
  ),
  Q(
    "Tahimik na magwalis kasama niya.",
    { minutes: 20, affection: 2, tired: 3 },
    "Hindi na sila nag-usap hanggang sa pintuan. Bago sila maghiwalay, nag-vibrate ang phone ni Miguel. Isang sticker ng pusang nakayakap sa tinapay.|m+:Ikaw talaga.",
    "A check-in without a speech.",
  ),
);
S(
  "31a",
  "kitchen",
  "l",
  "Anong meron bukas?",
  (s) =>
    `l:${food(s) > 0 ? "Binilang ko rin ang laman ng ref. May pang-" + food(s) + " araw pa kung magkasya sa atin." : "Kailangan natin ng dagdag kung sabay tayong kakain bukas."}|a:${s.health < 50 ? "Magte-text ako sa center sa Lunes. Hindi pa puwede sa mahabang shift." : "Sandali lang ako sa carinderia bukas. Huwag n’yo nang ipaghanda ng baon."}|m:${s.school > 70 ? "Binalik ng prof ’yung plate ko. May note na ipang-portfolio ko raw." : "May mga linya pa akong kailangang baguhin sa plate. Baka sa umaga."}|l:${s.flags.letter ? "Kuya, nandito sa phone ko ’yung sagot mo." : "Ire-record ko ulit ’yung susi. Masyado nang mahina ’yung luma."}|a:${s.bond >= 70 ? "Huwag kang mawawala bukas sa almusal, Miguel. Kahit kape lang." : "Pag may oras ka bukas, mag-usap pa tayo. Ang ikli ng mga sagot mo ngayon."}|Maingat nilang itinupi ang mantel. Sa gitna ng mesa, isang pahinang malinis pa.`,
  Q(
    "Mag-iwan ng lapis sa mesa para sa lahat.",
    { bond: 4, respect: 2 },
    "l:Isusulat ko dito ang unang tanong bukas.|m:Ano yun?|l:Eh di sa bukas na, Kuya.",
    "A page for tomorrow.",
  ),
  Q(
    "Humingi muna ng sandaling mag-isa.",
    { tired: -5, stress: -4, trust: 2 },
    "l:Sige. Iwan kong bukas ’yung pinto?|m:Kahit kaunti lang. Para marinig ko kayo.",
    "A door left ajar.",
  ),
);
S(
  "31b",
  "room",
  "m",
  "Natitirang liwanag",
  (s) =>
    `Gabi na. Sa kabila ng pinto, abot ni Miguel ang mahinang ikot ng electric fan. Isang mensahe ang lumiwanag sa ibabaw ng listahan niya.|c:Naibalik ko na yung bente-siyete, pre. Ingat ka.|i:${peso(s.cash)} ang hawak ko ngayon. ${unpaid(s) ? peso(unpaid(s)) + " pa sa mga account." : "Bayad ngayong buwan. Pero panibagong renta na naman sa susunod."} ${s.loan ? "May utang pa kay Carlo." : ""}|i:${stability(s) < 45 ? "Ang dami pa naming kailangang habulin." : "Kahit ano’ng tipid, isang pagkakasakit lang ang pagitan."} ${s.stress > 68 ? "Hindi ko mapahinto ang kakabilang." : "Magkano ba ang sapat para hindi kabahan?"}|Sa phone, sa pagitan ng dalawang lumang mensahe, may anunsyo. Isang pangalang paulit-ulit na sa feed: Scatter.|m?:Kung manalo ako kahit isang beses... baka makabawi pa tayo.|c:Pre, wag mong subukan kung kailangan mo pa yung pera.|m~:Last chance na siguro.`,
);
// Side routes stay available. One new episode every day, no requirement to do them in order.
S(
  "1x",
  "room",
  "l",
  "Radio LALA",
  `l:Permission to enter the studio!|m:Permission denied. Andiyan ’yung mga medyas ko.|l+:Nasa loob na ako. Kuya, bagay ba yung Radio Lala? Parang kendi, ’no?|m:Akala ko may pangalan na kayo ni Bea.|l:Meron. Ito, pang-sarili ko. Yung kahit walang makikinig.|Inabot ni Lara ang lumang headset. Isang side lang ang gumagana.`,
  Q(
    "Gumawa ng jingle sa gilid ng mesa.",
    { minutes: 20, affection: 3, bond: 1 },
    "Tinapik ni Miguel ang lamesa. Sa pangatlong tapik, nakapasok si Lara nang eksakto.|l:Ayos! Maski may tunog ng jeep sa dulo, kukunin ko.",
  ),
  Q(
    "Magkunwaring tumatawag sa programa.",
    { minutes: 15, respect: 2, stress: -3 },
    "m:Hello, DJ Lala? Paano po ang medyas na walang pares?|l:Sir, unahin natin ang mas malaking problema. Kailan n’yo huling nilabhan?",
  ),
);
S(
  "2x",
  "kitchen",
  "a",
  "Sukli ng sibuyas",
  `a:Yung hiniwang sibuyas, huwag mo muna ilagay lahat. May hinihintay pa akong amoy.|m:Anong amoy?|a:’Yung papunta na sa matamis. Dati pag nagluluto ang lola n’yo, gigising ako bago pumasok ang araw.|m:Ikaw naghahanda?|a:Hindi. Ako nakikikain sa hinihiwa.`,
  Q(
    "Matutong tumantiya sa amoy.",
    { minutes: 35, items: { meal: 1 }, respect: 3 },
    "a:Ayan! Patayin mo na. Hatiin sa dalawang lalagyan.|m+:Ako naman ang makikikain.",
  ),
  Q(
    "Pakinggan pa ang tungkol kay Lola.",
    { minutes: 25, bond: 3, affection: 3 },
    "a:Alam mo bang hindi siya kumakain ng sibuyas? Lahat sa plato ko napupunta.|m:Kaya pala favorite mo.|a:Hindi rin. Kaya nga hinihiwa ko nang pino.",
  ),
);
S(
  "3x",
  "court",
  "c",
  "Kaliwang tira",
  `c:Pag kaliwa, walang bantay. Turo sa ’kin ng tatay ko.|m:Pero kaliwete ka ba?|c:Hindi. Kaya wala ring pumapasok.|Kumuha ng puwesto si Carlo sa gilid ng bitak. Sumabit ang bola sa ring.|c:Swak sana pag mas mababa ’yang ring nang dalawang palapag.`,
  Q(
    "Makipagpalit ng puwesto.",
    { minutes: 35, tired: 7, affection: 3, stress: -7 },
    "m:Ikaw taga-rebound. Ako magpapahiya sa atin.|c:Teamwork, pre. Dalawa tayong mahina sa kaliwa.",
  ),
  Q(
    "Tawagan ang tatay niya pagkatapos.",
    { minutes: 15, trust: 3 },
    "c:Pa, nandito pa yung guhit mo sa pader. Oo, sumasabit pa rin.|Inilayo ni Carlo sa tenga ang phone para marinig ni Miguel ang tawa.",
  ),
);
S(
  "4x",
  "store",
  "y",
  "Sa ilalim ng radyo",
  `y:’Yung itim na kahon sa ibabaw, pakibaba. Huwag sa antenna hahawakan.|m:Cassette pa? May tape kayo?|y:Meron. Mga request ng magtataho sa asawa ko. Nakikinig ’yan sa puwesto dito kahit hapon na.|m:May ilaw pa pero walang tunog.|y:May isa pang speaker sa ilalim ng mga de-lata.`,
  Q(
    "Ayusin ang puwesto ng speaker.",
    { minutes: 30, trust: 3, tired: 3 },
    "Isang mahabang static, saka tawanan sa loob ng tape. May humingi ng kantang wala sa listahan.|y:’Yang tumatawa, ako ’yan.",
  ),
  Q(
    "Tulungang isulat ang mga label.",
    { minutes: 25, respect: 3, school: 2 },
    "y:Pangalan ng nag-request ’yang nakasulat, hindi ng kumanta.|m:Kaya pala ang daming kanta ni Mang Pabling.",
  ),
);
S(
  "5x",
  "market",
  "v",
  "Timbangan ng bago",
  `v:Patingin nga ng sulat mo. Hirap ’yung mga mata ko sa maliliit.|m:Akin na po. Ano ilalagay?|v:Yung presyo kada tali, tapos kada kilo. Magkaiba ng bilis mabenta depende sa sinusulat ko.|m:Hindi pare-pareho ang laki ng tali.|v:Kaya nga gusto ko pareho silang makita.`,
  Q(
    "Gumawa ng price cards sa karton.",
    { minutes: 35, school: 2, respect: 3 },
    "v:Kung ganito kalaki, kaya ko na kahit sa kabila ako nakaupo. Ito, sayo yung lumang sign.|m:May drawing pa ng kalabasa!",
  ),
  Q(
    "Ayusin muna ang bigat ng mga tali.",
    { minutes: 45, tired: 6, items: { veg: 1 } },
    "Sa dulo, may sapat pang tira para sa isang maliit na tali.|v:O. ’Yan ang presyo ng oras mo, kung okay lang sa ’yo.",
  ),
);
S(
  "6x",
  "diner",
  "a",
  "Lupang hinirang na kutsara",
  `a:Tignan mo sa ilalim. May nakaukit na pangalan sa kutsara.|m:Ana. Sa ’yo ’to?|a:Hindi lang. Tatlo kaming Ana sa unang kusinang pinasukan ko.|m:Eh paano kayo nagtatawagan?|a+:Ako yung Ana ni Miguel. Kargo kita minsan pagkatapos ng daycare.`,
  Q(
    "Magpaturo ng unang niluto niya roon.",
    { minutes: 40, tired: 3, items: { meal: 1 }, affection: 3 },
    "a:Itlog. Lahat ng style, pati ’yung hindi sinasadya.|m:Kasama ’yung parang mapa ng Pilipinas?",
  ),
  Q(
    "Ukitin sa sketchbook ang tatlong pangalan.",
    { minutes: 30, school: 3, respect: 3 },
    "a:Si Ana ni Dan, nasa bakery na. Ana na naka-salamin, ewan ko na.|m:Pag nakasalubong mo, may drawing ka nang ipapakita.",
  ),
);
S(
  "7x",
  "market",
  "v",
  "Mga mare sa umaga",
  `v:May nagpahanap sa akin ng sasabay sa kahon ng talong. Hindi pa sure ilang kilo.|m:Para sa karinderya?|v:Oo. Kung marami, tipid sa delivery. Kung hindi, maghihintay tayo ng isa pang puwesto.|May tatlong nakatiklop na resibo sa palad niya.|v:May kakilala ka ba na puwedeng tanungin, kahit hindi bumili?`,
  Q(
    "Ipakilala sa mga taga-carinderia.",
    { minutes: 55, tired: 6, trust: 4 },
    "v:Ayos. Sabi ni Linda sasabay siya sa ikalawang delivery. Mas mababa na kuha n’yo dito.",
    "Noel reduces vegetable bundles by ₱5.",
  ),
  Q(
    "Ilagay ang notice sa tindahan.",
    { minutes: 20, respect: 2 },
    "v:Di bale kung matagal. Baka may gustong mag-umpisa sa isang kilo.|m:Lagyan natin ng number. Tumawag lang muna.",
  ),
);
S(
  "8x",
  "street",
  "j",
  "Tansan sa paso",
  `May lumang tansan sa ilalim ng bawat paso ni Mang Jun.|j:Para ’di kumapit sa sahig. Nung una tingin ko kalat—tapos kinailangan ko.|m:Sinong naglagay nung una?|j:Si Nena, misis ko. Siya pa rin gumagawa niyan pag nandito.|m:Nasaan po siya?|j:Nasa kapatid niya. May bagong apo sa Bulacan.`,
  Q(
    "Kuhanan ng litrato ang mga bagong dahon.",
    { minutes: 18, affection: 3 },
    "j:Ipapadala ko sa kanya. Lagyan mo caption, “Hindi ko pa napapatay.”|m+:May “pa” talaga?",
  ),
  Q(
    "Alukin siya ng kasama sa pagdidilig.",
    { minutes: 35, tired: 4, trust: 3, stress: -3 },
    "j:Dalawang tabo lang sa kabila. Pag sobra, ngayong buwan ko lang malalaman.|m:Ilan po ba nabuhay last time?|j:Huwag kang makulit.",
  ),
);
S(
  "9x",
  "mart",
  "y",
  "Dalawang presyo",
  `m:Aling Mercy? Dito po kayo bumibili?|y:Kapag sale, oo. Bakit, akala mo may bantay sa pinto ang mga tindera?|m:Hindi po. Paano n’yo po alam kung mura nga talaga?|y:Basahin mo yung maliit dito. Bilang ng piraso. Kamukha ng kahapon, iba na ang laman.`,
  Q(
    "Kuwentahin ang presyo bawat piraso.",
    { minutes: 20, school: 2, respect: 3 },
    "m:Mas mura pa rin yung maliit na kahon. Dalawa lang agwat sa loob.|y:Kaya ayokong nagmamadali sa aisle na ’to.",
  ),
  Q(
    "Tumulong sa bitbit niya pauwi.",
    { minutes: 35, tired: 8, trust: 3, items: { soap: 1 } },
    "y:Sa ’yo ang libreng sabon sa ibabaw. Hindi sumama sa bilang ’yan.|m:’Di na maninibago si Ma pag umuwi akong may labada.",
  ),
);
S(
  "10x",
  "terminal",
  "c",
  "Pilang walang marka",
  `c:May pila raw sa kabila. Kanina pa ako nandito, hindi ko makita yung dulo.|m:Doon sa may poste. Pero kanina, sa may kanal.|c:Para tayong nag-iimbento ng rules bawat dating ng jeep.|m:May iniiwan silang bag. ’Yun yata ang marker.|c:Pre, bag ng driver ’yon.`,
  Q(
    "Gumuhit ng arrow sa piraso ng kahon.",
    { minutes: 25, school: 3, respect: 2 },
    "Sumilip ang barker at pinabaligtad ang arrow. Sa kabilang kanto pala talaga.|c+:Certified na yan, may approval na.",
  ),
  Q(
    "Magpauna ng kasabay na naguguluhan din.",
    { minutes: 15, affection: 2, stress: -2 },
    "c:Oh, may pila na ngayon. Kitang kita ko na.|m:Nasaan?|c:Ako na ’yung dulo.",
  ),
);
S(
  "11x",
  "jeep",
  "l",
  "Pakisuyo",
  `l:Kuya, bakit ba sobrang hina ng boses ko kapag para na?|m:Ikaw? DJ ng bayan?|l:Iba ’yung may mic. May nakaabang na makinig. Dito, pano kung di marinig?|m:Sige, subukan natin sa susunod na hintuan.|l:Eh pano pag ang aga nating bumaba?`,
  Q(
    "Hayaan siyang magsabi sa driver.",
    { minutes: 10, respect: 4 },
    "l:Para po sa may kantong may malaking puno!|May tatlong tao pang sabay bumaba. Si Lara ang huling nagsabi ng salamat.",
  ),
  Q(
    "Mag-practice nang sabay, walang mic.",
    { minutes: 18, bond: 2, affection: 3 },
    "m:Sa isa, dalawa…|l:Para po!|m!:May tatlo pa ako!",
  ),
);
S(
  "12x",
  "court",
  "j",
  "Butas sa gitna",
  `Sa gitna ng court, may palanggana. Inusog ni Jun ang paa niya para hindi tamaan ng talsik.|m:Sa labas tayo, bakit may palanggana?|j:Sa gilid ng bubong galing ’yan. Pag nag-ipon, diretso sa upuan.|m:May practice ba ngayon?|j:Sa mga araw lang ng ulan nangyayari ’yang problema. Kaya pag meeting, walang makapagpakita.`,
  Q(
    "Magvideo ng bagsak ng tubig.",
    { minutes: 22, respect: 4, school: 2 },
    "j:Kunan mo rin kung hanggang saan ’yung talsik. Lagyan ko ng tsinelas para may panukat.|m:Teka, ayan pa lang ’yung malakas.",
  ),
  Q(
    "Tumulong maglipat ng upuan.",
    { tired: 8, minutes: 35, trust: 3 },
    "j:Ingat sa paang maikli. ’Yun ang bata pa sa ahensiya.|m:Sinong bata, ’yung upuan?|j:Oo. Lahat ng iba mas matanda sa ’yo.",
  ),
);
S(
  "13x",
  "hall",
  "b",
  "Hand signals",
  `b:Kuya, paano pag ’di marinig ni Lolo ’yung exhibit?|m:Pwede kayong gumawa ng transcript.|b:Hindi puwede yung tunog ng ulan na nakasulat lang “ulan.” Gusto kong kita niya yung patak.|m:Paano pag iginuhit nating parang nota?|b:Di marunong magbasa ng nota si Lolo.|m:Hindi rin ako. Imbento tayo.`,
  Q(
    "Magdisenyo ng mga patak na iba-iba ang laki.",
    { minutes: 45, school: 5, respect: 3 },
    "b:Pag dumadami, paliit nang paliit ang space. Parang payong namin sa bahay.|m:Ayos. Paki-test kay Lolo ha.",
  ),
  Q(
    "Tanungin muna si Lolo sa tawag.",
    { minutes: 22, trust: 3 },
    "b:Ang sagot, gusto raw niyang makita ang paa ng mga tumatakbo.|m:Mas malinaw nga naman ang ulan kung kita ang umiiwas.",
  ),
);
S(
  "14x",
  "kitchen",
  "j",
  "Susi ng tubo",
  `j:Alam mo ba kung saan isasara ang tubig kung may tagas?|m:Sa baba ng lababo?|j:Sa inyo lang ’yan. Yung sa taas, dito rin dumadaan. Huwag basta magpapalit.|m:Eh pag wala kayo?|j:May hawak din si Mercy na susi. Dito sa amin, laging may pangalawa.`,
  Q(
    "Iguhit ang mga label para sa unit.",
    { minutes: 30, respect: 4 },
    "j:’Yang sulat mo pang-label ng museo.|m:Pwede ba kong maglagay ng “Huwag kalabitin”?|j:Ay oo, lalo sa unit three.",
  ),
  Q(
    "Ipadala sa group chat ang kontak ni Jun.",
    { minutes: 10, trust: 2, stress: -2 },
    "j:Ilagay mo ha, hanggang alas siyete lang pag hindi urgent.|m:Para rin makapagpahinga kayo.|j:Para makapanood ng teleserye.",
  ),
);
S(
  "15x",
  "store",
  "y",
  "Kopya ng resibo",
  `y:Nabasa sa bag mo? Itapat mo sa ilaw, minsan lumilitaw ang numero.|m:Ang labo pa rin. May kopya po kayo?|y:Ito. Magkaiba ang kulay ng ballpen kada linggo para alam ko kung saan maghahanap.|m:Ilang taon ’yung nasa drawer?|y:Mula noong nakalagay pa sa papel ang buong text ng load.`,
  Q(
    "Gumawa ng color key sa loob ng drawer.",
    { minutes: 30, respect: 4, school: 2 },
    "y:Pag pumalit anak ko sa akin, maiintindihan niya rin.|m:Pag gusto niya pong magpalit ng kulay?|y:Eh sulatan niya ng sarili niya.",
  ),
  Q(
    "Bilhin ang plastic na lalagyan ng resibo.",
    { cash: -12, stress: -4, trust: 1 },
    "y:Wag mong dikitan ng tape. Hayaan mo lang sa loob.|m:Sa bulsa sa likod, ’yung mga bayad na.",
  ),
);
S(
  "16x",
  "room",
  "l",
  "May kukunin lang",
  `l:Kuya, yung mga libro mo dito, lahat ba kailangan?|m:Ano na naman binebenta mo?|l:Hindi. May reading corner kami. Parang gustong-gusto nung kaklase ko ’yung tungkol sa mga tren.|m:Unang binili ko ’yon sa book sale. May pangalan ko sa unang pahina.|l:Di ko buburahin. Gusto ko nga hihiramin lang nila.`,
  Q(
    "Maglagay ng pocket para sa borrower card.",
    { minutes: 35, school: 3, trust: 3 },
    "l:Ikaw unang pangalan. Ilagay mo kung kailan mo binasa.|m:Pwede bang ilagay “buong grade five”?",
  ),
  Q(
    "Piliin kasama niya ang puwedeng ibigay.",
    { minutes: 25, affection: 3, bond: 3 },
    "l:Talaga? Pati yung paborito mo?|m:Yung sa tren, balikan mo. Sa iba, pwede na.|l:Deal. Ako na bahala sa train.",
  ),
);
S(
  "17x",
  "work",
  "t",
  "Pantone ng langit",
  `t:Tinatanong kung bakit hindi kapareho ng nasa screen ang lumabas.|m:Ibang ilaw ’yan.|t:Alam ko. Paano natin ipapakita sa taong kailangan ng parehong kulay ng blue sa lahat ng invitation?|m:May swatch pa ba nung nakaraan?|t:May isang sample na itinabi ko para sa sarili ko. Sa kapatid ko ’yang invitation.`,
  Q(
    "Mag-print ng maliliit na test strip.",
    { minutes: 40, performance: 5, respect: 2 },
    "t:Pipiliin ko ’yung nasa gitna. Kahit alam kong bukas, iba naman makikita ko.|m:Isulat natin ang code sa likod.",
  ),
  Q(
    "Ihambing sa ilalim ng araw.",
    { minutes: 20, performance: 2, stress: -2 },
    "t:Ang sabi niya, asul ng Baguio nang alas singko.|m:Hindi pa ako nakapunta. Pero ito siguro ’yon.",
  ),
);
S(
  "18x",
  "street",
  "j",
  "Ang kapalit ng upa",
  `j:Naging tenant din ako. Unang aparador ko, kahon ng TV.|m:Kumusta naman kasama n’yo sa bahay?|j:Maingay. Lalo pag nagta-type, alas dos ng umaga.|m:Saan na po siya?|j+:Asawa ko na. ’Wag mo sabihin kinuwento ko sa ’yo.`,
  Q(
    "Ikuwento ang sarili kong pangarap na kuwarto.",
    { minutes: 25, trust: 3, stress: -3 },
    "m:May malaking mesa. Tapos yung taas, hindi tatama ulo ko pag tumayo ako.|j:Nakikita ko na. May liwanag din sana mula kaliwa.",
  ),
  Q(
    "Magpaturo paano magbasa ng lease.",
    { minutes: 40, respect: 4, school: 2 },
    "j:Unahin ang huling pahina. Dito nagkakatalo sa deposit. Dapat pareho kayong may kopya.|m:Dalawa rin ba ’yung inyo?|j:Dati? Wala. Kaya sinasabi ko sa ’yo.",
  ),
);
S(
  "19x",
  "clinic",
  "n",
  "Tatlong biyahe",
  `n:Kung pupunta ka sa kabilang building, pakibigay ito sa registration. Walang pangalan, listahan ng kailangang idagdag na upuan.|m:Tatlo lang po?|n:Tatlong hanay. Ang dami nang bumabalik kasi wala nang makaupo.|m:Paano po yung mga nagtatrabaho?|n:Minsan ibang tao na ang kasama sa susunod. Ilang biyahe rin para sa isang pirma.`,
  Q(
    "Ihatid ang lista.",
    { minutes: 28, tired: 5, trust: 3 },
    "May nakadikit na listahan din sa kabilang building. “Dagdag na staff,” ang nakasulat sa itaas.",
  ),
  Q(
    "Ialok ang drawing ng layout.",
    { minutes: 38, school: 4, respect: 2 },
    "n:May sukat ng pinto? Kailangan madaanan ng wheelchair kahit may nakaupo.|m:Dagdagan ko ng daan sa likod.",
  ),
);
S(
  "20x",
  "mart",
  "c",
  "Tansang pilak",
  `c:’Yung pinakamaliit na toothbrush, asan?|m:Magti-travel ka?|c:Mag-iiwan ako sa clinic. ’Yung mga kasama ng pasyente, walang dala.|m:Noong sa tatay mo ba?|c:Oo. Sa isang linggo, yun pala ’yung ilang minuto na mag-isa lang ako. Nakatitig sa salamin.`,
  Q(
    "Mag-ambag ng isang set.",
    { cash: -28, affection: 4, stress: -3 },
    "c:Walang pangalan, ha.|m:Wala. Lalagyan ko lang ng note kung nasaan yung cr.",
  ),
  Q(
    "Isama ang listahan ng puwedeng labahan.",
    { minutes: 24, respect: 3, school: 2 },
    "c:Ay oo, kailangan ’yan. Pati kung anong oras bukas.|m:At kung sino ang hahanapin. Minsan iba ang nakakakilala.",
  ),
);
S(
  "21x",
  "roof",
  "l",
  "Balitang hindi balita",
  `l:May isang araw na ang report ko, “Wala po akong report.”|m:Pinagalitan ka?|l:Hindi. Tinanong ni Sir kung gusto ko muna makinig sa iba. Hindi ko alam na puwedeng ganun.|m:Baka puwede mo rin gawin sa bahay.|l:Ikaw muna. Ano balita mo ngayon?`,
  Q(
    "Walang report. Upo lang.",
    { minutes: 35, affection: 3, stress: -6 },
    "Nagbilang sila ng dumadaang eroplano. Sa pangalawa, pareho na silang nakatingin sa buwan.",
  ),
  Q(
    "Sabihing pagod na rin ako.",
    { minutes: 18, trust: 4, bond: 3 },
    "l:Wala akong solusyon sa report mo, sir.|m:Hindi ko kailangan.|l:Buti naman. May assignment pa ako sa algebra.",
  ),
);
S(
  "22x",
  "diner",
  "a",
  "Hindi sa menu",
  `a:Ang gusto kong iluto kapag may sarili akong puwesto, sinangag na may tutong.|m:Hindi ba lahat yun iniiwasan?|a:’Yung tama lang. Parang may crunch. Tapos may suka sa gilid.|m:Anong itatawag mo?|a:Hindi ko pa alam. Wag mong sabihin “Tutong ni Ana.”`,
  Q(
    "Gawan ng pangalan ang maliit na puwesto.",
    { minutes: 20, affection: 4, school: 2 },
    "m:Kusina ng Umaga.|a:Maganda. Pero hanggang tanghali sana, anak.|m:Kusina ng Umaga, may extension.",
  ),
  Q(
    "Itanong bakit gusto niya ng sarili.",
    { minutes: 30, respect: 4, bond: 2 },
    "a:Para pag sinabi kong bukas hindi ako papasok, hindi ako matatakot na baka pagbalik ko wala nang sa akin.|m:Kahit walang tutong?|a:Kahit lugaw lang.",
  ),
);
S(
  "23x",
  "school",
  "b",
  "Sino’ng bida?",
  `b:Hindi kami magkasundo ni Lara kung sino ang unang boses.|m:Sino ang gusto mo?|b:Siya. Mas maganda boses niya sa intro. Pero ayaw niya, sabi niya pagkausap ko raw sa tao, parang kilala ko na.|m:Pwede namang hindi boses ang una.|b:Ano ’yon, katahimikan?`,
  Q(
    "Subukan ang maikling katahimikan.",
    { minutes: 18, school: 3, trust: 3 },
    "b:Parang pindot ko ng record tapos hindi ako makapagsalita.|m:Ano nangyari pagkatapos?|b:Pagkatapos sumagot na ’yung ininterview ko.",
  ),
  Q(
    "Mag-record ng bola na tumatalbog.",
    { minutes: 35, tired: 4, respect: 3 },
    "b:Mas gusto ko yung sumasabit. May tunog na parang garalgal na boses.|m:May kilala akong magaling doon.|b:Kuya Carlo?",
  ),
);
S(
  "24x",
  "hall",
  "y",
  "Nawawalang susi",
  `y:Nakita ko yung may-ari ng susi sa lumang bahay. Pinaabot sa akin ang number.|m:Babalikan pa ba niya?|y:Hindi na. Nagpadala na lang ng picture ng unang araw nila doon. Natatandaan ko ’yung upuan sa gilid.|m:Ito na ba ’yung huling araw ng susi?|y:Hindi ko pa alam kung anong gagawin ko.`,
  Q(
    "I-trace ang hugis sa papel.",
    { minutes: 24, school: 3, affection: 3 },
    "y:Para siyang mapa ng baybay-dagat sa taas.|m:Isabit ko ’yung drawing sa parehong pako? |y:Sige. Pag may nagtanong, may kuwento pa.",
  ),
  Q(
    "Itabi sa maliit na kahon ng litrato.",
    { minutes: 14, trust: 4 },
    "y:Hindi lahat ng hindi na nagagamit, nawawalan ng lugar.|m:Kasya pa sa loob.|y:Pag hindi na, saka ko ulit iisipin.",
  ),
);
S(
  "25x",
  "work",
  "c",
  "Dalawang daliri",
  `c:Typing test. Ilan words per minute mo?|m:Hindi ko na binibilang. Bakit?|c:May ina-applyan akong panggabi. Kaso dalawa lang daliri kong gumagalaw.|m:Paano ’yung trabaho mo dito?|c:Hindi puwedeng pareho. Kaya sinusubukan ko muna kung may chance.`,
  Q(
    "Mag-practice gamit ang kuwento niya.",
    { minutes: 45, tired: 5, trust: 4, performance: 3 },
    "c:Di ba dapat “the quick brown fox”?|m:Mas mabilis pag tsismis. O, tingnan mo. Walang mali sa linyang ’yan.",
  ),
  Q(
    "Ikumpara ang oras at netong kita.",
    { minutes: 30, respect: 4 },
    "c:Mas malaki sweldo sa gabi pero tatlong sakay pauwi. Wait, hindi pala ganun kalaki.|m:Tapos ’yung tulog, mahirap presyo niyan.",
  ),
);
S(
  "26x",
  "room",
  "l",
  "Ang talababa",
  `l:Kuya, pangit ba pag may mali sa recording?|m:Depende. Mali ang pangalan, ulitin mo.|l:Hindi. Yung sarili ko. Dalawang beses kong sinabi “ano.”|m:Eh “ano” naman talaga sinasabi mo.|l:Pag ikaw ba nagdrawing, lahat ng bakas ng lapis binubura mo?`,
  Q(
    "Ipakita ang mga naiwan kong linya.",
    { minutes: 20, trust: 3, bond: 2 },
    "m:Ito, unang pintuan. Ang layo sa pinili ko ’no?|l:Ayos rin makita kung gaano kalayo. Iwan ko yung unang “ano.”",
  ),
  Q(
    "Turuan siyang mag-cut nang eksakto.",
    { minutes: 38, school: 4, respect: 3 },
    "l:Parang bago. Ang bilis ko naman yata magsalita ngayon.|m:Mag-iwan ka ng hininga.|l:Buti may undo.",
  ),
);
S(
  "27x",
  "court",
  "b",
  "Confidential score",
  `b:Lagi kong gusto mag-cover ng sports. Kaso pag nakatira ’yung kuya ko, kinakampihan ko.|m:Pwede ka namang maging fan muna.|b:Gusto kong malaman kung kaya kong sabihin na “mintis” nang hindi naiiyak sa inis.|m:Madali ’yan, sakin ka magpractice.|b+:Kuya, may batang nag-aabang ng ring. Mabilis lang ha.`,
  Q(
    "Subukan ang mahirap na tira.",
    { minutes: 20, tired: 5, stress: -6 },
    "b:At dumiretso… sa labas ng court.|m:Ang ganda nung “dumiretso.” May pag-asa pa hanggang sa huli.",
  ),
  Q(
    "Magkunwaring courtside interviewer.",
    { minutes: 20, school: 2, respect: 3 },
    "m:Bea, first game mo, anong natutunan mo?|b:Na kailangan ng microphone na mahaba ang wire. At mas mahaba ang pasensiya sa player.",
  ),
);
S(
  "28x",
  "hall",
  "j",
  "Panukat",
  `j:Wala na akong paglalagyan nito. Sa ’yo na kung magagamit mo.|Inilabas ni Jun ang metrong may tiklop. May gasgas kada pulgada; sa gilid, may puting pintura.|m:May pangalan pa ni Tita Nena.|j:Siya unang gumamit niyan. Mananahi. Nangailangan ako sa site, hindi na nabalik.|m:Sigurado po kayo?`,
  Q(
    "Hiramin para sa susunod na proyekto.",
    { respect: 4, school: 3, promise: "Isauli kay Tita Nena ang metro." },
    "j:Sabihin ko nasa ’yo. Kapag inalok ka ring tahiin ’yang pantalon mo, pumayag ka.|m+:Halata po bang maikli?",
  ),
  Q(
    "Iwan para magamit ng lahat sa hall.",
    { trust: 4, minutes: 22 },
    "j:Sige. Gawan natin ng patungan. Hindi basta patong kung saan-saan.|m:May pangalan ninyo pareho.",
  ),
);
S(
  "29x",
  "store",
  "y",
  "Huling request",
  `y:May nagtanong kung saan nanggagaling yung kanta sa umaga. Matanda pa raw sa kanya.|m:Alam po ba niya yung title?|y:Hindi. Pero kinanta niya. Alam kong siya yung nasa tape namin.|m:Paano n’yo nalaman?|y:Sa parte na walang salita, may sinisipol siya. Walang ibang gumagawa no’n.`,
  Q(
    "Patugtugin ang lumang request.",
    { minutes: 28, trust: 4, stress: -5 },
    "y:Alam mo, ngayo’y mas gusto ko ’yung sipol doon sa kanta.|m:Pwede bang sumabay?|y:Di kita pipigilan. Di rin kita pagagalingin.",
  ),
  Q(
    "Isulat ang petsa sa likod ng tape.",
    { minutes: 18, respect: 3, school: 2 },
    "y:Parang gumawa ka ng ticket pabalik. Salamat.|m:Teka, saan ko isusulat ’yung title?|y:Wala pa rin tayong title.",
  ),
);
S(
  "30x",
  "terminal",
  "c",
  "Huling pasahero",
  `c:Dito ako unang nakatulog nang lumampas ng bababaan. Akala ko may isang kanto pa.|m:Anong ginawa mo?|c:Bumalik ako sa kabilang direksyon. Nakatulog ulit.|m+:Hindi nga?|c:Seryoso. Hinintay ako ng driver sa pangalawa. Kilala niya raw ang antok ng baguhan.`,
  Q(
    "Mag-set ng alarm sa biyahe niya.",
    { minutes: 10, affection: 3 },
    "c:Paano kung traffic?|m:E di bumangon ka tapos matulog ka ulit.|c:Uy, bagay ka sa customer service.",
  ),
  Q(
    "Hintayin ang masasakyan niya.",
    { minutes: 32, trust: 4, tired: 3 },
    "c:Wala ka namang kailangan sa kabila ah.|m:Wala. May ilang minuto pa ako.|c:Sa susunod, ako naman.",
  ),
);
S(
  "31x",
  "roof",
  "a",
  "Isang tasang gatas",
  `a:Inakyat ko na ’yung kape mo. Baka lumamig sa baba.|m:Ang puti pa rin, Ma.|a:Pinagtimpla kita ng gusto ko. Magtimpla ka ng gusto mo minsan.|m+:Sige po. Palit tayo.|Sa ibaba, may nagtitinda ng taho. Bumalik ang boses niya mula sa dingding ng bagong gusali.|a:Wala pa yan nung una kitang inakyat dito.`,
  Q(
    "Itanong ang unang nakita niya sa bubong.",
    { minutes: 25, bond: 4, affection: 4 },
    "a:Yung paa mo sa pagitan ng dalawang bakal. Hindi ako makatingin sa view sa takot.|m:Ngayon?|a:Ngayon kaya ko na. Sandali lang, tingnan ko.",
  ),
  Q(
    "Hatiin ang natitirang kape.",
    { minutes: 25, stress: -8, trust: 3 },
    "m:Mas masarap nga yung sayo.|a:Anak, pareho lang ’yan.|m:Hindi. Sa iyo, marami yung gatas.",
  ),
);
// Seven private calls. The caller leaves a different trace if the player declines.
S(
  "2k",
  "home",
  "c",
  "Isang tawag lang",
  "c:Pre, gising ka pa? May nakita akong lumang drafting table. Libreng pickup daw.|m:Kumusta laki?|c:Mas malaki sa buong kwarto niyo. Kaya lang baka puwede ibabaw lang.|m:May patungan kaya tayo?|c:Meron. Hindi lang sabay makakakain ang pamilya mo.",
  Q(
    "Sukatin muna bago ipakuha.",
    { minutes: 12, respect: 3 },
    "c:Ite-text ko. Kung malaki pa rin, baka pwedeng pang-counter.",
  ),
  Q(
    "Ipaubaya sa ibang studyante.",
    { minutes: 4, stress: -2 },
    "c:Sige. Dito muna ’yung sa shop gamitin mo.",
  ),
);
S(
  "6k",
  "store",
  "y",
  "Puwede bang makisabay?",
  "y:May papel ba kayong pangbalot? Huwag yung may pangalan ng bata sa likod.|m:Yung malinis na tira?|y:Oo. Magbabalot ako ng mga baso, hindi pagkain.|m:Kaya kong magtabi ng kaunti.|y:Kahit lima lang. Anim lang baso ko, sira pa ang isa.",
  Q(
    "Magtabi ng malinis na offcuts.",
    { minutes: 20, trust: 4 },
    "y:O, may pang-anim na. Itatabi ko ’yung nabasag, may paggagamitan pa.",
  ),
  Q(
    "Gumamit ng lumang diyaryo.",
    { minutes: 5, respect: 1 },
    "y:Oo nga. Sa tindahan ng pandesal, may nakikita ako.",
  ),
);
S(
  "11k",
  "terminal",
  "l",
  "Paki-on ang speaker",
  "l:Kuya, papakinggan mo ’to. Huwag kang maingay.|Kumaskas ang dalawang piraso ng papel. Sumipol ang takip ng takure.|m:Ano ’yan?|l:Jeep! Pagsara ng pinto, saka preno.|m:Kapatid, walang pinto yung sinasakyan natin.",
  Q(
    "Mag-record ng totoong preno.",
    { minutes: 15, trust: 3 },
    "l:Yes! Hindi ako mapapahiya kay Bea.",
  ),
  Q(
    "Gamitin sa eksena ng bus.",
    { minutes: 5, school: 2 },
    "l:Oo nga! May pangarap na pala tayong bagong linya.",
  ),
);
S(
  "15k",
  "street",
  "j",
  "Basang papel",
  (s) =>
    `j:Anak, nasaan yung kopya mo ng unang resibo? ${left(s, "rent") ? "Gusto kong i-check yung ledger." : "Kailangan ko yung petsa ng huling pirma."}|m:May picture ako. Bakit po?|j:Nalabhan ko yung akin. Dalawang beses pa.|m:’Yung carbon copy?|j:’Yung notebook.`,
  Q(
    "Kunan ng kopya ang buong tala.",
    { minutes: 25, trust: 4 },
    "j:Nailigtas natin. Mahirap mapagkamalan na naniningil nang doble.",
  ),
  Q(
    "Basahin ang mga petsa sa tawag.",
    { minutes: 10, respect: 2 },
    "j:Salamat. Ikukumpara ko sa text ko sa inyo.",
  ),
);
S(
  "20k",
  "work",
  "t",
  "Huwag munang pumasok",
  "t:Miguel, may makakasama ba ang nanay mo?|m:Meron po. Bakit?|t:Pwede kang makipagpalit ngayon. May nag-volunteer ng kabilang oras.|m:Bayad pa rin ba kapag hindi ako pumasok?|t:Walang leave sa kontrata n’yo. Pasensiya na. Oras lang ang kaya kong ilipat.",
  Q(
    "Magpalit ng oras para sa follow-up.",
    { minutes: 10, stress: -5, trust: 2, tag: "flex" },
    "t:Hanggang tanghali na yung on-time rate mo kung ngayon ang shift. Ako na magsasabi.",
    "Day 20 shift counts on time until noon.",
  ),
  Q(
    "Panatilihin ang dating roster.",
    { minutes: 5, performance: 3 },
    "t:Okay, walang nabago. Tumawag ka lang kung kailangan.",
  ),
);
S(
  "25k",
  "diner",
  "a",
  "Ang gusto mong ulam",
  "a:Anak, may paborito ka bang gusto mong lutuin ko sa susunod?|m:Ma, bakit? May okasyon ba?|a:Wala. Naalala ko lang na matagal na kitang hindi tinatanong niyan.|m:Akala ko kasi kung anong nasa mesa…|a:Alam ko. Pero kung makakapili ka?",
  Q(
    "Tortang talong, sunog sa gilid.",
    { affection: 3, bond: 2 },
    "a:Akala ko ako lang ang pumipili ng sunog. Kaya pala nauubos.",
  ),
  Q(
    "Kahit anong sabaw na sabay nating kainin.",
    { trust: 3, stress: -4 },
    "a:Kailangan siguro natin ng mas malaking kaldero. Antagal mong kumain pag may kuwento.",
  ),
);
S(
  "29k",
  "work",
  "c",
  "May tawag ba?",
  (s) =>
    `c:Pre, may sumagot ba sa ${s.flags.quote ? "quotation" : "tanong"} mo?|m:Wala pa. Ayos lang. Hindi ko naman sinama sa kita.|c:May nakita akong call for plates sa student paper. Puwede mong ipadala ’yung mapa.|m:Ayokong ilagay yung mga pangalan nang di nila alam.|c:Tama. Yung public copy lang.`,
  Q(
    "Ihanda ang public copy.",
    { minutes: 40, school: 4, stress: 2 },
    "c:Maganda ’yung sulat na “as of July.” Parang may kasunod pang month.",
  ),
  Q(
    "Itabi muna para sa mga kapitbahay.",
    { respect: 3, stress: -2 },
    "c:Hindi mo naman kailangang i-post lahat ng nagagawa mo. Tama rin.",
  ),
);
// Optional conversations hidden in the apartment and neighborhood. Discovered by inspecting the object.
export const echoes = {
  photo: 1,
  book: 2,
  line: 3,
  candy: 4,
  scale: 5,
  recipe: 6,
  ticket: 10,
  rail: 11,
  chair: 13,
  meter: 14,
  number: 19,
  board: 23,
  hoop: 24,
  herb: 27,
};
const echo = (which, loc, who, title, text, answer, thought) =>
  S(
    echoes[which] + "h",
    loc,
    who,
    title,
    text,
    Q("Magtanong pa.", { minutes: 20, trust: 2 }, answer),
    Q("I-sketch ang alaala.", { minutes: 30, school: 2, stress: -3 }, thought),
  );
echo(
  "photo",
  "home",
  "a",
  "Sa labas ng frame",
  "m:Ma, sino’ng kumuha nito?|a:Yung may-ari ng studio. Sa bintana, kita mo? Andoon siya.|m:Ang bata pa natin.|a:Ikaw. Ako, pagod na sa pagpapa-smile sa inyong dalawa.",
  "a:May isang kopya akong itinago. Sa likod, may marka ng lipstick ko. Sinubukan ko kasi kung transfer-proof.|m+:Kaya may halik sa salamin!",
  "Dinugtungan ko ng maliit na bintana. Sa loob, isang lalaking kalahating nakangiti rin.",
);
echo(
  "book",
  "room",
  "l",
  "Pasahero sa pakpak",
  "l:May seat belt sa bubong ng bus mo?|m:Wala. Hindi pa uso sa lumilipad na bus noong grade four.|l:Eh paano kung gusto kong sumama?|m:Reserved sa ’yo yung walang bintana sa likod.",
  "l:Ayaw. Ako magda-drive. Ituro mo yung pakpak.|m:Automatic ’yan. Lakasan mo lang ang loob mo.",
  "Sa tabi ng maliit na manibela, may dalawang headphone at isang mikropono.",
);
echo(
  "line",
  "street",
  "j",
  "Labada sa labas",
  "j:Naaalala mo yung pulang tuwalya na umabot sa linya ng kabilang bahay?|m:’Yung ginawa n’yo pong bandila sa laro?|j:Oo. Hinahanap ng nanay mo buong linggo.|m:Kaya pala amoy labas.",
  "j:Isinauli ko, may dalawang butas. Napasama sa laro.|m:Meron pa yata ’yun, ginawang basahan.",
  "Isang linya sa ibabaw ng dalawa pang linya. Kung walang damit, parang staff ng musika.",
);
echo(
  "candy",
  "store",
  "y",
  "Dalawang kendi",
  "y:Tatlo kayo laging bumibili niyan.|m:Kami ni Carlo. Sino yung isa?|y:Yung lagi mong binibilhan. Kahit bata ka, may inuuwian ka nang kendi.|m:Si Lara. Hindi ko naalala.",
  "y:Kapag isa lang natira, hahatiin ko sa maliit na gunting. Takot na takot kang madaya siya.",
  "Dalawang wrapper, magkaibang kulay. Pareho ang tupi sa kaliwa.",
);
echo(
  "scale",
  "market",
  "v",
  "Mga panimbang",
  "v:Ginagamit ko pa rin ’yung bakal. Pag nawalan ng kuryente, di titigil ang tindahan.|m:Ang bigat ng kilo kapag hindi bigas.|v:Nagiging magaan kapag puwede mong hatiin.|m:Parang bayong namin.",
  "v:Nag-apprentice ako sa market master. Araw-araw, may iisang bakal kaming iniikot sa lahat.|m:Para pareho ang umpisa.",
  "Sa kabilang dulo ng timbangan, isang kilong hangin ang iginuhit ko.",
);
echo(
  "recipe",
  "diner",
  "a",
  "Sulat ni Linda",
  "a:Hindi ako sumulat niyan. Si Linda.|m:May tanong siya gaano karami.|a:Kanya-kanya tayong tanong. Ang sagot ko nasa likod.|m:Wala akong makita.|a:Eh di yun. Wala.",
  "a+:Champorado kasi yan. Kanina mo pa hinahanapan ng bawang.|m:Dalawang recipe sa iisang card, Ma?",
  "Ginuhitan ko ng linya sa pagitan ng mga ulam. Baka iba ang makabasa.",
);
echo(
  "ticket",
  "terminal",
  "c",
  "Kulay asul",
  "c:Alam mo ba, yung kulay ng jeep noon yung palatandaan ko. Pag asul, sa amin.|m:Tapos dumami sila?|c:Oo. May isang araw, diretso ako sa may simbahan. Wala kami do’n.|m:Ang layo ng nilakad mo.",
  "c:Mas malayo pa yung pinuntahan ni Tatay sa paghahanap sa akin. Hanggang ngayon, laging may hawak na papel na may address.",
  "Tinuldokan ko ng asul ang lugar ng pagkakamali. Isang kanto lang ang layo sa bago naming ruta.",
);
echo(
  "rail",
  "jeep",
  "l",
  "Kasya naman",
  "l:Dati sa belt mo ako humahawak.|m:Kaya pala hindi ako makababa.|l:Hindi mo ba alam? Akala ko kaya ka laging huling bumababa.|m:Hindi ko alam. Pero kung kailangan mo, pwede pa rin.",
  "l:Ngayon, ako na yung pinapahawak ng mga bag ng bata. Grabe, tanda ko na.|m:Hoy, thirteen.",
  "Dalawang kamay sa bakal. Magkahaba na ang hinlalaki namin.",
);
echo(
  "chair",
  "hall",
  "j",
  "Upuang may pangalan",
  "j:Hindi pula yan dati. Puti lahat. Kami nagpintura.|m:May nakaukit dito, June. Sa inyo po?|j:Buwan yan ng unang meeting. Isang hapon, inabot ng hapunan.|m:Ano pinag-usapan?",
  "j:Kung saan ilalagay ang upuan. Totoo. Isang hapon.|m:At dito na po talaga?|j:Hindi. Ginagawa pa rin namin kada meeting.",
  "Inilagay ko sa drawing ang anino ng bawat upuan. Mas maraming tao kaysa nakikita.",
);
echo(
  "meter",
  "street",
  "j",
  "Takbo ng numero",
  "j:Huwag mo masyadong lapitan. Mas kita sa picture kapag nag-zoom ka.|m:Ano po ’yung nasa notebook n’yo?|j:Buwan-buwan kinukunan ko ng reading. Minsan kasi estimate lang ang nasa bill.|m:Oo nga, may maliit na letra.",
  "j:May naitama kaming isang buwan. Mga dalawang biyahe na rin. Hindi ko na inasahan pero bumalik.|m:Kopyahan natin.",
  "Sa halip na mga numero, pitong letrang paulit-ulit: BASAHIN.",
);
echo(
  "number",
  "clinic",
  "n",
  "May gumuguhit din",
  "n:Ikaw ba nagdagdag ng dahon?|m:Ako po yung may lapis. Sino po yung unang nag-drawing?|n:May bata dito tuwing bumabalik lola niya. Mahilig sa maliliit na bulaklak.|m:Pakiabot na lang.",
  "n:May notebook siya. Lahat ng hindi pumayag bunutin ang number, binibigay sa kanya.|m:Ay, para sa kanya na rin ’to.",
  "May maliit na hardin sa tabi ng numero. Hindi ko na sinulatan ng pangalan.",
);
echo(
  "board",
  "school",
  "b",
  "B bago ang S",
  "b:Ramos ako. Santos siya. Alam mo anong nasa pagitan?|m:Rincon? Robles?|b:Mga apat pang apelyido. Pero wala sila sa club.|m:Kaya kayo magkatabi?",
  "b:Pinaghintay ko talaga siya sa pila. Kaya pareho kaming huling nakapirma.|m:Secret na lang natin.",
  "Dalawang maliit na radyo, magkatabi sa pader. Sa gitna, isang mahabang linya ng signal.",
);
echo(
  "hoop",
  "court",
  "c",
  "Pangatlo mula sa taas",
  "c:Kita mo ’yung lusot ng lambat? Ako nagbuhol nung pangatlo.|m:Kaya pala maiikli lahat ng sumunod.|c:Isang oras ako sa hagdan, pre. Wala pa akong silbi sa ring noon.|m:Ngayon naman?|c:May pangatlo na nga.",
  "c:Pinatayo ako ni Mang Jun sa gitna para tignan yung taas. Hindi ko raw malilimutan yung sukat pag ako mismo yung basehan.",
  "Kapag walang lamang bola ang ring, mukha siyang araw na may maikling sinag.",
);
echo(
  "herb",
  "roof",
  "a",
  "Pinagputulan",
  "a:Sa isang biyahe, sa garapon ko lang dinala yung ugat nito.|m:Bakit hindi sa paso?|a:Mas mahal yung dagdag sa bagahe. Sa garapon, pasok sa side ng bag.|m:Kung hindi nabuhay?|a:Eh hihingi ulit ako.",
  "a:May pinutol na rin ako para sa kapitbahay. Pag nawala yung akin, doon ako hihingi.|m:May backup pala.",
  "Sa isang dahon ko sinimulan. Pagkatapos, tatlong magkakaugnay na bubong.",
);
import { briefs } from "./silong.js";
for (const [day, loc, who, title, , body, l1, r1, l2, r2] of briefs) {
  add(
    day + "p",
    loc,
    who,
    title,
    body,
    Q(
      l1,
      { school: 2, minutes: 25, respect: 3 },
      r1,
      "An alteration to your field drawings.",
    ),
    Q(
      l2,
      { stress: -4, minutes: 30, trust: 3 },
      r2,
      "An alternative to the original plan.",
    ),
  );
}
// Six opt-in evenings at chapter boundaries. These move the clock; never real-time gates.
S(
  "4e",
  "home",
  "a",
  "Mesa para sa tatlo",
  (s) =>
    `Sa gitna ng mesa, nakabaligtad ang isang platito. Pilit tinaob ni Lara ang apat na piraso ng barya sa ibabaw nito.|l:Pag napatong ko silang lahat, walang gagalaw ng listahan ni Kuya hanggang bukas.|a:Anak, kailangan pa natin mag-usap niyan.|m:${s.stress > 45 ? "Ma, parang puro pera na lang." : "Kahit isang hapunan lang na hindi puro pera."}|a?:Hindi ko naman gustong itanong araw-araw. Pag hindi ako nagtanong, sinong mag-iisip?|Tumagilid ang platito, kumalansing ang apat na piso. Hindi gumalaw si Lara.`,
  Q(
    "Magtakda ng oras para magbilang magkasama.",
    {
      trust: 3,
      bond: 2,
      minutes: 20,
      promise: "Sa unang kape, sabay magbukas ng listahan.",
    },
    "a:Pagkatapos ng unang kape? Hindi bago, ha.|m+:Pwede. Sabihin mo lang kung araw na wala ka pang tulog.|l:So pwede ko pa rin subukan yung lima?",
    "Ana can ask without keeping it all to herself.",
  ),
  Q(
    "Itabi muna ang papel. Bukas na lang ako sasagot.",
    { conflict: 4, stress: -4, bond: -1 },
    "a:Paano ko kaya sasabihin nang hindi ka nakukulitan?|m:Hindi ako nakukulitan, Ma. Pagod lang talaga akong sumagot.|Naiwan ang lapis sa pagitan ng daliri ni Ana hanggang mahugasan ang mga plato.",
    "The conversation is unfinished.",
  ),
);
S(
  "9e",
  "home",
  "l",
  "Bayong orchestra",
  (s) =>
    `Tinakpan ni Lara ang bibig ng dalawang bote ng mantika. Ang isa may lamang kaunting tubig, ang isa may kanin sa ilalim.|l:Tingin mo alin ang mas mataas na tunog?|m:’Yung pangalawa. Bakit?|l:Magpupulong kasi ang orchestra ng mga grocery. Ako muna lahat. Bayad akong isang palakpak bawat kanta.|a:${s.rel.a.conflict ? "Huwag muna yung platito ha." : "May ganito rin ba sa school n’yo?"}|l:Ma, sa school namin, may tunay na instrumento. Kaso dalawa lang ang puwede humiram kada linggo.`,
  Q(
    "Mag-clap ng kumpas na siya ang pipili.",
    { minutes: 28, affection: 4, stress: -6 },
    "l:Ang bilis mo. Isa, dalawa…|m:Ikaw kaya yung bumabagal.|a+:O, ikaw na nga sa bote at ako sa palakpak. Para malinaw.",
  ),
  Q(
    "Itanong kung gusto niyang pumila sa instrument room.",
    { respect: 4, school: 3 },
    "l:Actually gusto ko ng recorder. Yung hinihipan, hindi yung hawak ko ngayon.|m:May dalawa pa lang klase ng recorder.|l:Kaya nga orchestra ng grocery. Wala naman kaming trumpet.",
  ),
);
S(
  "13e",
  "home",
  "a",
  "Pag nasa bahay na",
  (s) =>
    `Pinagpag ni Miguel ang basang lukot sa dulo ng mapa. Naiwan sa daliri niya ang tinta ng ruta pauwi.|a:Nag-antay ka ba sa terminal nang matagal?|m:${s.flags.walk ? "May mga araw na nilalakad ko." : "Pinag-aaralan ko kung alin ang mabilis sakyan."}|a:Baka kung anu-anong tinitipid mo. Kung yung pagkain ’yan, ha…|m:Ma, wala ngang oras para kumain minsan.|a:Alam ko. Kaya nga tinatanong kita.|i:Pag ako ang nagtatanong, alam ko kung saan ilalagay ang sagot.`,
  Q(
    "Sabihin kung kailan pinakamahirap ang biyahe.",
    { trust: 4, bond: 3, conflict: -2 },
    "m:Pag palabas na ako ng sakayan, parang meron pa akong kailangang patunayan. Hindi pa nagsisimula yung shift, pagod na.|a:O. Iyon yung gusto kong malaman. Hindi kung ilang barya pa ang natira.",
  ),
  Q(
    "Hindi ko kailangan ng bantay, Ma.",
    { conflict: 4, bond: -2, stress: 3 },
    "a?:Hindi kita binabantayan. Iniisip lang kita.|Inilipat ni Ana ang basang sapatos sa tabi ng pinto, saka pumasok sa kusina.|i:Gusto kong bawiin yung salitang bantay. Hindi ko alam paano.",
    "If distance grows, an apology can matter.",
  ),
);
S(
  "18e",
  "home",
  "l",
  "Sa dulo ng higaan",
  (s) =>
    `l:Kuya, gano katagal bukas sa center?|m:Hindi ko alam. Pag maraming tao, mahaba siguro.|l:May deadline kasi si Bea bukas. Kailangan niya yung mga file. Pag natapos ko ngayong gabi…|m:Hindi mo kailangang tapusin lahat.|l:Ikaw din.|Hindi nagkatinginan ang magkapatid. Mabilis ang kamay ni Lara sa paglipat ng mga pangalan ng file.|m:${s.health < 55 ? "Puwede nating ipatawag si Tita kung kailangan." : "Magkasama naman tayo bukas."}`,
  Q(
    "Mag-split ng folders para kay Bea.",
    { minutes: 35, tired: 6, trust: 4, school: 2 },
    "l:Kahit yung sa jeep na lang. Salamat, Kuya.|m:May sampu kang file na ang pangalan Final.|l+:Sabi ko ba sa ’yo wag mong buksan yung Archive?",
  ),
  Q(
    "Ayusin muna ang higaan ni Lara.",
    { minutes: 20, bond: 3, health: 2 },
    "Nilagay niya sa gilid ang paboritong unan ni Lara.|l:Naku, may isang gabi pa akong mag-iisip tungkol sa Final Finals.|m:Mag-isip ka nang nakahiga, para kung sakali tuloy-tuloy na.",
  ),
);
S(
  "22e",
  "home",
  "a",
  "Mga linyang hindi nabasa",
  (s) =>
    `a:Anak, nasan yung listahan ko?|m:Nasa ilalim ng papel ng health center.|a:${s.rel.a.conflict >= 6 ? "Hindi ako maniningil ha. Baka ayaw mo na naman sagutin." : "May gusto lang akong idagdag sa mga numero mo."}|Sa pinakailalim, sumulat siya ng tatlong pangalan. Linda. Joy. Tess.|m:Kailangan ba natin silang bayaran?|a:Hindi. Baka lang kasi akala mo, tayong tatlo lang ang nandito nung nagkasakit ako.|m:Ma, ang dami kong hindi nasabi sa iyo nitong linggo.`,
  Q(
    "Humingi ng tawad sa mga maikling sagot.",
    { conflict: -6, trust: 4, bond: 4 },
    "a:Pwede kang sumagot nang maikli. Sabihin mo lang, “Ma, wala muna.”|m:Kaya mo rin bang sabihin yun pag ako yung makulit?|a+:Ay, malamang matagal mo nang narinig.",
  ),
  Q(
    "Ipadala ang tatlong pasasalamat.",
    { minutes: 28, respect: 4, bond: 2 },
    "Pinindot ni Ana mismo ang send sa bawat mensahe. Si Linda ang unang sumagot, litrato ng bagong apron.|a:Alam mo, sa lahat ng kailangan kong sabihin, ito lang ang hindi ko sinulat muna sa papel.",
  ),
);
S(
  "27e",
  "home",
  "l",
  "Walang encore",
  (s) =>
    `l:Akala ko pag tapos ng exhibit, merong party. Mga isang oras. Malakas na music.|m:Anong nangyari?|l:Nagligpit ng upuan, tapos uwi. Ganoon ba talaga?|a:Anak, kung kaya pa natin, pwede tayong…|l:Ayoko ng palabas. Gusto ko lang parang may nagdiwang.|m:${s.flags.letter ? "May isang recording tayong hindi ipapakita kahit kanino." : "May studio tayo dito. Pwede bang tumawag ang isang listener?"}|Kinuha ni Lara ang kutsara at itinapat sa bibig ni Miguel.`,
  Q(
    "Magbigay ng tunay na review, hindi puro papuri.",
    { respect: 4, school: 3 },
    "m:Sa umpisa hindi ko alam kung sino nagsasalita. Sa dulo kahit pikit ako, kilala ko kayo pareho.|l:Sige, sa susunod, mas malinaw na umpisa.|m:Pero yun sa dulo, huwag mong babaguhin.",
  ),
  Q(
    "Ihanda ang maliit na handaan sa bahay.",
    { minutes: 38, bond: 5, tired: 4, affection: 3 },
    "Tatlong baso, kalahating mangkok na mani. Kinanta ni Ana ang tono sa pagitan ng mga interview.|l+:Hindi ganyan, Ma. Ganito. O, ulit.|i:Yung party niya, tinapos namin sa apat na take.",
  ),
);
