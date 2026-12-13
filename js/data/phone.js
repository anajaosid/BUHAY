import { left, peso, food } from "../systems/ledger.js";

// Opening texts follow the actual calendar. Later replies are evaluated when the player asks.
export const messages = [
  null,
  ["l", "Kuya, pakitingin nung bag ko sa sala. Nandun pa ba yung recorder?"],
  [
    "t",
    "Tinta: bagong roster nasa corkboard. 9 ang pasok. May klase ka, sabihin mo lang.",
  ],
  [
    "a",
    (s) =>
      s.flags["1b"] === 0
        ? "Anak, yung drawing mo, nasa ilalim ng kalendaryo. Wag mong itapon."
        : "May isang lalagyan dito na may pangalan mo. Salamat kahapon.",
  ],
  [
    "c",
    (s) =>
      s.flags["2b"] === 0
        ? "Salamat sa notice. May nagtanong na kung marunong akong magluto 😅"
        : "May sumilip na ba sa box ng offcuts? Kunin mo na yung kailangan mo.",
  ],
  [
    "y",
    "Anak, maaga sa palengke ha. Yung pula ang tolda, iba ang kulay ng kamatis pag inilabas mo.",
  ],
  [
    "l",
    (s) =>
      s.flags["5b"] === 0
        ? "Pinakinggan ni Bea yung sagot ni Kuya Noel. Tahimik sya nung dulo."
        : "Kuya may technique na ako sa itlog. Hindi na mababasag promise.",
  ],
  [
    "a",
    (s) =>
      food(s) < 2
        ? "Pakicheck yung bigas at ulam. Kahit tingi muna."
        : "May magkapareha pa sa pantry. Bilangin bago bumili ng gulay.",
  ],
  ["a", "Anak, dumating na yung hati sa tips. ₱150. Isama natin sa tala."],
  [
    "y",
    (s) =>
      s.flags["8a"] === 0
        ? "Naayos na sa co-op. Bawas apat sa kilo ng bigas basta sabihin mo member ka."
        : "Pag ready ka na magtanong sa co-op, may listahan ako dito.",
  ],
  [
    "c",
    "May harang na talaga sa kanto. Daan ka sa terminal bago pumunta sa shop.",
  ],
  [
    "t",
    (s) =>
      s.flags["10b"] === 0
        ? "Itatanong ko sa payroll yung staggered schedule. Hindi pa sure."
        : "Pakiabot ng class card pag may oras ka.",
  ],
  [
    "l",
    "Nasa ilalim ako ng bubong sa terminal. May cover yung recorder. Ako din.",
  ],
  [
    "j",
    "May tumitingin ng proposal sa hall ngayon. Dalhin mo yung mapa mo kung puwede.",
  ],
  [
    "a",
    (s) =>
      left(s, "water")
        ? "Today ang tubig. Paki-check kung kaya na, anak."
        : "Itabi natin yung resibo ng tubig.",
  ],
  [
    "a",
    "₱180 yung hatian. Nailagay ko na. May tira pang sobrang kalamansi dito.",
  ],
  [
    "j",
    (s) =>
      left(s, "rent")
        ? `Bisitahin mo ako sa labas. ${peso(left(s, "rent"))} pa ang nakalista sa renta.`
        : "May kopya ako ng resibo mo. Dumaan ka mamaya.",
  ],
  [
    "c",
    (s) =>
      s.loan
        ? "Usap lang tayo pag kaya mo ibalik yung advance. Di ko ipagsasabi."
        : s.flags.advance
          ? "Salamat sa pagbalik. Nasa akin na."
          : "Pre, nandito yung offer ko mag-cover. Walang pilitan.",
  ],
  [
    "j",
    (s) =>
      left(s, "power")
        ? "Nakalagay sa bill, ngayong araw ang due ng ilaw. May desk sa Bente Mart."
        : "Nakita ko na yung record ng kuryente. Salamat, Miguel.",
  ],
  [
    "l",
    "Kuya hindi pa bumabangon si Ma. Eto na bag nya. Tignan mo rin please.",
  ],
  [
    "t",
    "Na-forward sa akin ni Carlo. Sa akin na lang yung detalye, di kailangang i-post sa group.",
  ],
  ["a", "Anak itabi mo yung slip. Ako ang magtatanong sa follow-up ha."],
  ["a", "Walang tip share sa linggong wala ako. Naitabi ni Linda yung apron."],
  [
    "l",
    (s) =>
      s.stock.supplies
        ? "Kuya pwede ko bang gamitin yung paper set natin? Dala ko na ang listahan."
        : "Kuya may listahan kami para sa exhibit. May mahihiraman naman ako.",
  ],
  [
    "c",
    (s) =>
      s.flags.overtime
        ? "Huwag mo sabayan ng isa pang closing ha. Yung antok mo kahapon nakita ko."
        : "Sana nakagawa ka pa ng plate. Magpadala ka kung gusto mo ng proofreader.",
  ],
  [
    "l",
    (s) =>
      s.flags["24a"] === 0
        ? "May meow na sa track number 3. Secret!"
        : "Natapos ko mag-edit kagabi. Pwede na ulit yung mesa mo.",
  ],
  [
    "a",
    (s) =>
      left(s, "school")
        ? "Yung sa baon ni Lara, upuan natin. May hinahabol pa."
        : "Nakita ko listahan ni Lara. Buo na sa kanya. Salamat.",
  ],
  [
    "l",
    "Kuya! Sa school na kami ni Bea. Check sound muna. Upuan mo sa kanan ha.",
  ],
  [
    "j",
    "Nagtatanong ang hall tungkol sa mapa. Hindi nila kukunin ang original.",
  ],
  [
    "a",
    "May kaunting hatian ulit. Isang daan at lima. Pinauwi rin nila ako nang mas maaga.",
  ],
  [
    "y",
    (s) =>
      s.rel.y.trust > 55
        ? "Migs, nandito yung upuan sa labas kung kailangan mo lang ng kausap."
        : "Hanggang alas otso ang tindahan ngayon. May meeting pa.",
  ],
  [
    "c",
    (s) =>
      s.flags["30b"] === 0
        ? "Pre, kahit isang tuldok lang, send mo pag mabigat ulit."
        : "Gising lang ako. Tapos ko na yung last batch.",
  ],
];
export const ask = {
  a: [
    "Kumusta ka, Ma?",
    (s) =>
      s.day >= 19 && s.day <= 22
        ? "Nagpapahinga. Wag kang mag-alala kung di ako agad makasagot."
        : s.rel.a.conflict > 7
          ? "Anak, pag-usapan natin nang kalmado pag-uwi mo."
          : s.rel.a.trust > 57
            ? "Mas magaan kapag nagkakausap tayo. Salamat sa pagtanong."
            : food(s)
              ? "Okay lang. I-check mo sa pantry yung nakatabi."
              : "Iniisip ko pa ang ulam. Tingnan mo rin stock natin ha.",
  ],
  l: [
    "May bagong tunog?",
    (s) =>
      s.day > 27
        ? "Yung upuan sa audience! Ako lang yata nakapansin."
        : s.rel.l.respect > 55
          ? "Meron. Ikaw unang makakarinig kapag ready na."
          : s.day > 12
            ? "Mga yapak. Kahit pumikit ka alam mo kung takbo."
            : "Nire-record ko pa yung fan. Wait lang.",
  ],
  c: [
    "Kamusta sa shop?",
    (s) =>
      s.tired >= 70
        ? "Pre, wag ka na mag-extra ngayon. Kita ko yung antok mo."
        : s.flags.overtime
          ? "Sabi ni Tess huwag gawing regular yung closing."
          : s.day < 10
            ? "Mainit pa rin ang copier. Yung bentilador sa kanya nakatutok, hindi sa akin."
            : "May naipon na namang cutoffs. Gagamitin mo?",
  ],
  j: [
    "Pa-check po ng renta.",
    (s) =>
      left(s, "rent")
        ? `Sa tala ko ${peso(left(s, "rent"))} pa. ${s.extensions.rent ? "Hanggang July " + s.extensions.rent + " ang usapan." : "July 16 yung nakasulat."}`
        : "Kumpleto na para ngayong buwan. Itago mo resibo, ha.",
  ],
  y: [
    "May bago sa kanto?",
    (s) =>
      s.flags["7x"] === 0
        ? "Balita ko may kausap ka na sa gulay. Mabuti nagkakilala kayo."
        : s.day >= 10
          ? "Mag-ingat sa putik sa dating sakayan. May detour pa."
          : "May dumaan na may dalang lumang radyo. Parang gusto ko rin magpatugtog.",
  ],
  t: [
    "Pwede po mag-check ng oras?",
    (s) =>
      s.daily.shift
        ? "Nailagay ko na sa logbook yung shift mo. Salamat!"
        : s.flags.flex && s.day === 20
          ? "Hanggang tanghali on time ka. Nakausap ko na yung papalit."
          : "Schedule sa calendar. Latest start 4 PM. Sa oras ng pasok nakadepende ang bonus.",
  ],
};
export const notes = [
  null,
  "Kahit may ruler ako, hindi ko mapagkasya ang pitong kahon.",
  "Magkaiba ang walang tunog at may nakikinig.",
  "May sukat ang bubong. Walang sukat ang pag-usog ng mga nakasilong.",
  "Sa garapon ng barya, may litratong hindi nalukot.",
  "Alam na ng kamay ni Ma ang dating presyo. Nagulat siya sa sukli.",
  "May pangalan pala ang kalahating order. Hindi kailangang pabulong hingin.",
  "Kung ang sagot ay konti, kailangan kong matutong tumikim.",
  "Iba ang tip na nasa kamay sa tip na hinihintay.",
  "Nilagyan ko ng petsa ang mga bagay na akala ko permanente.",
  "Tumatakbo ang orasan bago pa ako mag-time in.",
  "Madali akong tumingin sa mukha. Hindi ko napansin ang sapatos ni Carlo.",
  "Ano kaya ang nakasulat sa huling pahina ng pocketbook ni Ma?",
  "Kapag naka-lock ang gate, kailangang may pangalawang linya.",
  "Pareho kaming nakikinig ni Jun sa likod ng pader.",
  "Ilang gabing tulog ang isang ikot ng electric fan?",
  "May tinta sa gilid ng palad ko galing sa carbon paper.",
  "Si Lara ang unang nagtanong kung puwedeng hatiin ang isang kuwarto sa oras.",
  "Hindi niya natapos ang tungkol sa kanilang magkapatid.",
  "Ang bagal ng numero. Ang bilis ng isip ko.",
  "Matagal nang gustong matutong magsaing ni Lara. Mali ang tanong ko sa kanya.",
  "Tinupi ko ang mga papel. Si Ma mismo ang nagbukas.",
  "Sa tabi ng pangalan ni Ma, nagkasya ang isang buong linggo ng kawalan.",
  "Ang hirap humingi ng sariling oras sa sarili ko.",
  "Kapag sinabi nilang burahin, dapat pati kopya.",
  "May pangalan sa bawat dulo ng linya.",
  "Sapat ba ang walong segundo para magpasalamat?",
  "Tatlong minuto. Kahit isang upuang umusog, wala.",
  "Pwede palang ipresyo ang oras ko kahit walang sumagot.",
  "Sa parehong hagdan, nagkasya pa rin tayo.",
  "Nilinis namin ang sahig hanggang sa huling putol ng papel.",
  "Isang blangkong pahina. Hindi kailangang lagyan agad ng sagot.",
];
export const smallTalk = {
  a: [
    "Bago ako maghiwa, tinitingnan ko muna kung ilan tayo. Minsan may inaasahan pa akong bisita.",
    "Sa palengke ka ba? Itabi mo lahat ng sukli kahit piso. Pangbukas natin ng lata de-barya.",
    "Tuloy ang basa ko sa jeep. Pag lumaktaw ako ng linya, ibig sabihin may lubak.",
    "Pag tinitingnan mo ang bills, huwag mong takpan yung init ng kape. Lumalamig.",
    "Sa akin muna ang mga tanong kay Joy. Pag kailangan ko ng tulong, tatawagin kita.",
    "May presentation din pala ako. Paano ko ibebenta kay Linda ’yung bagong menu?",
    "May sobra pa akong lapis na pula. Kung kailangan mo sa mapa, nasa garapon.",
  ],
  l: [
    "Hindi hinahanap ni Bea ang recorder, hinahanap niya yung foam. Akala yata ng pusa daga yun.",
    "Mas maganda pala ang tunog ng bigas kapag nakapikit.",
    "Dapat may sariling instrument ang barya sa jeep.",
    "Kaya kong humawak ng listahan, Kuya. Tingin mo sino nagbilang ng baso natin?",
    "Mas gusto ko yung may ginagawa kaysa nag-aabang. Hingi akong task mamaya.",
    "May nakausap akong taga-high school paper. Gusto ko pa rin ng radyo. Di nila maririnig yung tawa ni Bea sa papel.",
    "May next episode na ako. Tungkol sa paggising bago mag-alarm. Wag kang tatawa.",
  ],
  c: [
    "May kinanta ako sa shop. Akala ko mag-isa ako. Akala ko lang pala.",
    "Pinagluto ako ng pinsan ko. Walang tanungan kung paano niya ginawang kulay blue yung kanin.",
    "Pag umaga, nasa kanan ako ng jeep. Pag hapon kaliwa. Mali lagi, init sa bintana.",
    "Basta yung bayad sa bahay, humingi ka ng kopya. Natuto ako doon.",
    "Di ko ipapasa sa iba ang usapan natin. Dito lang.",
    "Kahit gawin mong mural yang plate mo, sasabihin pa rin nilang kasya sa long bond.",
    "Yung labi sa sketch mo, sa kanan mo pa rin pinapaling. Alam ko nang sa iyo yun.",
  ],
  j: [
    "May ipis sa kahon ng sulat. Ipinaubaya ko sa pusa ni Mercy.",
    "Yung paso ko, lalagyan ng mantika dati. Tingnan mo kung gaano kalaki na yung sili.",
    "Parati nang may nakasilong sa hagdan. Buti walang gate.",
    "Ginawa ko na sa dalawang kopya yung form. Kamusta naman ang sulat ko?",
    "Hindi kailangang sumigaw sa hagdan pag may sakit. Sabihin ko sa mga bata.",
    "Pag may kailangan sa kahoy, tanong ka lang. Hindi lahat kailangan bilhin.",
    "Parang kulang ng isang bangko sa mapa. Ako na gagawa nung maliit.",
  ],
  y: [
    "Yung pusa sa labas, may pangalan dito, iba sa kabila. Dalawang hapunan.",
    "Nakatingin tayong lahat sa presyo. Pati ako, sa tindahan ko mismo.",
    "Maglagay ka ng barya sa magkabilang bulsa. Minsan sira ang isa.",
    "May payong dito si Jun na hindi na niya binalikan. Parang deposit.",
    "Sabihan mo yung nanay mo, yung hiniram niyang timba, hindi ko pa kailangan.",
    "Nagtatanong na naman si Lara ng kanta. May pakulo yan.",
    "Pag umusog ka ng kaunti rito, kasya pa isang tao. Subukan mo.",
  ],
  t: [
    "Yung oras na may bantay sa cutter, yun lang ang bookable sa schedule. Tingnan mo calendar.",
    "Yung isang kahon ng papel, kasing bigat na ng bagong printer sa budget.",
    "Pag nadelay sa jeep, itala mo ang oras. Hindi ka muna uutusan agad.",
    "Hindi ko pa mapipirmahan yung advance hours. I-confirm ko muna sa may-ari.",
    "Pamilya mo muna. Kung kailangan ng cover, mag-message.",
    "Dapat may margin din yung oras mo sa school, hindi lang ang papel.",
    "Pag may pumirma sa quote, saka mo ilagay sa kita.",
  ],
};
