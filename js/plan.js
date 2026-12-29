/* Byggplanen, verktygen, inköpslistan och artiklarna per skåp.
   SKAP är IKEA:s egen fördelning i ritningen. Summan av allt i SKAP är exakt BOM (kontrolleras av prova.js).
   nr = skåpnummer eller id, s = steget där stommen/skivan monteras, a = [artikelnummer, antal],
   h/k = handtag/knoppar ur de gemensamma förpackningarna, b = ben att plocka (skåp i samma rad delar två ben, bd = skåpet de delas med, summan är 22), e = egna saker, v = kamerans riktning. */
const SKAP = (function () {
  const L = [24, 14], N = [24, 30], HV = [64, 12], O = [-62, 32];
  const ladskap = ['20204633', '80475283', '50238858', ['50204636', 2], ['00475282', 2], ['30238859', 2], ['40551052', 3]];
  const over = ['40205537', '30475271', '80524882'], par = ['70205526', '10205609', ['50475265', 2], ['80524882', 2], '70528611'];
  return [
    { nr: 18, g: 'Långsidan, uppe', t: 'Väggskåp 30 cm', s: 7, v: L, k: 1, a: ['70417298', '30417342', '80475259', '80524882', '90528498'] },
    { nr: 19, g: 'Långsidan, uppe', t: 'Fläktskåp 80 cm', s: 7, v: L, k: 2, a: ['70547643', '10393974', '90250259', ['50475265', 2], ['80524882', 2]] },
    { nr: 20, g: 'Långsidan, uppe', t: 'Väggskåp 80 cm', s: 7, v: L, k: 2, a: par },
    { nr: 21, g: 'Långsidan, uppe', t: 'Väggskåp 80 cm', s: 7, v: L, k: 2, a: par },
    { nr: 22, g: 'Långsidan, uppe', t: 'Väggskåp 60 cm', s: 7, v: L, k: 1, a: ['30205528', '10205614', '90475273', '80524882', '60528584'] },
    { nr: 23, g: 'Långsidan, uppe', t: 'Passbitar bredvid väggskåpen', s: 16, v: L, a: ['50475251'], n: 'Två bitar sågas ur skivan, 70 mm breda.' },
    { nr: 6, g: 'Långsidan, nere', t: 'Skafferi 30 cm', s: 8, v: N, h: 1, b: 4, a: ['50417195', '30417040', '80475259', '50238858', '30238859'] },
    { nr: 7, g: 'Långsidan, nere', t: 'Hällskåp 80 cm', s: 8, v: N, h: 3, b: 2, bd: 6, a: ['50215475', '20204633', '80475283', '50238858', '50204636', '30238859', '40204627', ['00475282', 2], ['40551052', 2], '10460020', ['50460018', 2], '30243295', '60467830'], n: 'Hällen ligger med i IKEA:s lista. Köper ni en egen ska den bort.' },
    { nr: 8, g: 'Långsidan, nere', t: 'Lådskåp 80 cm', s: 8, v: N, h: 3, b: 2, bd: 7, a: ['10205633'].concat(ladskap) },
    { nr: 9, g: 'Långsidan, nere', t: 'Diskbänksskåp 80 cm', s: 8, v: N, h: 3, b: 2, bd: 8, a: ['50215475', '00204629', '80475283', '10204638', '70238862', ['00475282', 2], '40620480', '10311539', '20317852', '50604559', '60422870', '20420203', ['80398058', 2], '80433882', '90432194'], n: 'En av de två 80×20-fronterna är blindfront framför diskhon. Diskhon ligger under Bänkskivor.' },
    { nr: 10, g: 'Långsidan, nere', t: 'Diskmaskin 60 cm', s: 22, v: N, h: 1, a: ['40281994', '90475273', '70274628'], e: 'Integrerad diskmaskin, 60 cm' },
    { nr: 11, g: 'Långsidan, nere', t: 'Passbitar bredvid bänkskåpen', s: 16, v: N, a: ['50475251'], n: 'Två bitar sågas ur skivan, 70 mm breda. Alla fyra passbitarna ryms ur en skiva, så den andra blir reserv.' },
    { nr: 1, g: 'Högskåpsväggen', t: 'Gavel mot vardagsrummet', s: 10, v: [64, 10], a: ['90475254'], n: 'Kapas till takhöjden.' },
    { nr: 2, g: 'Högskåpsväggen', t: 'Lådskåp 60 cm', s: 10, v: [64, 30], h: 3, b: 4, a: ['50205626', '90204639', '40475280', '50238858', '20221449', '30238859', ['20204628', 2], '40204651', ['60475279', 2], ['50549836', 2], '10460020', '50460018'], n: 'En av de två låga lådorna är innerlåda och får fronten UTRUSTA.' },
    { nr: 14, g: 'Högskåpsväggen', t: 'Överskåp 60×60 cm', s: 10, v: HV, k: 1, a: ['00205539', '10475272', '80524882', '60528584'] },
    { nr: 3, g: 'Högskåpsväggen', t: 'Högskåp för ugn och mikro', s: 11, v: HV, h: 2, b: 2, bd: 2, a: ['50213570', '10475253', ['90213573', 2], '90204639', '40475280', '50238858', '20221449', '60475279', '30238859', ['50549836', 2], '10475272', '80524882', '70338418'], e: 'Inbyggnadsugn och inbyggnadsmikro', n: 'Täcksidan 62×220 står mellan skåp 2 och 3.' },
    { nr: 15, g: 'Högskåpsväggen', t: 'Överskåp 60×40 cm', s: 12, v: HV, k: 1, a: over, e: 'Kyl eller frys under skåpet' },
    { nr: 16, g: 'Högskåpsväggen', t: 'Överskåp 60×40 cm', s: 12, v: HV, k: 1, a: over, e: 'Kyl eller frys under skåpet' },
    { nr: 4, g: 'Högskåpsväggen', t: 'Gavel mot dörren', s: 12, v: [64, 10], a: ['90475254'], n: 'Kapas till takhöjden.' },
    { nr: 12, g: 'Köksön', t: 'Lådskåp 80 cm, närmast långsidan', s: 14, v: O, h: 3, b: 4, a: ['10205633'].concat(ladskap, [['30475285', 3]]), n: 'Täcksidorna är till öns gavel och baksida. För hela ön räcker fem av de sex.' },
    { nr: 13, g: 'Köksön', t: 'Lådskåp 80 cm, mot vardagsrummet', s: 14, v: O, h: 3, b: 2, bd: 12, a: ['10205633'].concat(ladskap, [['30475285', 3]]), n: 'Täcksidorna är till öns gavel och baksida. För hela ön räcker fem av de sex.' },
    { nr: 'bank', g: 'För hela köket', t: 'Bänkskivor och diskho', s: 17, a: [['90604312', 2], '70604313', '42465235', '42464752', '00345573', '42461557', ['42468135', 5]], n: 'HACKBOL och YTTRE PP är arbete och kanter som görs på fabriken. De kommer inte som egna kartonger. Diskhon ska vara limmad under skivan. På fraktsedeln står den som en egen vara (204.946.99). Kom den löst, fråga IKEA innan ni lägger skivan.' },
    { nr: 'gem', g: 'För hela köket', t: 'Skenor, ben, handtag och sockel', s: 4, a: [['60205664', 5], ['70556067', 11], '80557033', '80557028', ['60609622', 11], ['90609625', 6], ['40475256', 6], '42466761', '42466759'], n: '11 paket handtag är 22 handtag, 6 paket knoppar är 12 knoppar och 11 paket ben är 22 ben.' },
    { nr: 'ljus', g: 'För hela köket', t: 'Belysningens elektronik', s: 27, a: [['50609444', 3], ['50446881', 3], ['70463600', 3], ['10604165', 3]], n: 'Ljuslisterna ligger under sina skåp: 14, 18, 20, 21 och 22.' },
    { nr: 'reserv', g: 'För hela köket', t: 'Skivor utan plats i ritningen', s: 0, a: ['30475285', '10475253', '50475251', '70475250'], n: 'Finns i IKEA:s lista men används inte i guiden. Ställ dem åt sidan. Fråga IKEA om det är spill.' }
  ].map(c => Object.assign(c, { a: c.a.map(x => Array.isArray(x) ? x : [x, 1]) }));
})();

/* Dagar: st = steg, w = folk utöver er två, sam = vad som kan göras samtidigt, ok = klart för dagen när ... */
const PLAN = [
  { d: 'Före leveransen', t: 'Mät och förbered', st: [1, 2], w: ['Rörmokare', 'Elektriker'], sam: 'En kan mäta medan den andra ringer om det som står på Rätta först i fliken Kolla först.', ok: 'Måtten är jämförda med ritningen, ledningarna är dragna, och vägg och golv är färdiga.' },
  { d: 'Dag 1', t: 'Ta emot, rita och sätt skenor', st: [3, 4], sam: 'En ritar och borrar. Den andra sorterar kartongerna per skåp i fliken Delar och skriver numret på varje.', ok: 'Alla skenor sitter vågrätt och går inte att rubba.' },
  { d: 'Dag 2', t: 'Bygg stommarna', st: [5, 6], sam: 'Bygg var sin stomme, men var två om högskåpet. Bygg det först, nära sin plats.', ok: 'Alla 16 stommar är byggda och märkta med nummer.' },
  { d: 'Dag 3', t: 'Långsidan', st: [7, 8, 9], w: ['Gärna en tredje person när väggskåpen hängs'], sam: 'En sågar ur ryggen i skåp 9 och hålet i skåp 19 medan den andra förbereder nästa skåp.', ok: 'Bänkskåpens överkant ligger på 882 mm hela vägen.' },
  { d: 'Dag 4', t: 'Högskåpsväggen', st: [10, 11, 12], w: ['Minst två starka när högskåpet reses'], sam: 'Kapa båda gavlarna medan sågen är framme.', ok: 'Öppningen för kyl och frys är 1200 mm både uppe och nere.' },
  { d: 'Dag 5', t: 'Köksön och passbitarna', st: [13, 14, 15, 16], sam: 'När ön sitter fast klär en in den, och den andra ritar av väggen och sågar passbitarna.', ok: 'Ön står stadigt när ni trycker på den. Alla skåp ligger på samma höjd.' },
  { d: 'Dag 6', t: 'Bänkskivorna', st: [17, 18], w: ['Minst tre personer till långsidans skiva'], sam: 'Silikonet behöver torka i fred. Bygg lådor i ett annat rum så länge (steg 25).', ok: 'Skivorna är fastskruvade och fogen mot väggen är hel.' },
  { d: 'Dag 7', t: 'Vatten och vitvaror', st: [19, 20, 21, 22, 23, 24], w: ['Rörmokare', 'Elektriker'], sam: 'Boka rörmokaren på förmiddagen och elektrikern efter, så trängs de inte i skåp 7 och 9. Bygg lådor under tiden.', ok: 'Allt är provkört och det är torrt under diskhon.' },
  { d: 'Dag 8', t: 'Lådor och ljus', st: [25, 26, 27], sam: 'En bygger och sätter in lådorna. Den andra monterar ljuslisterna under väggskåpen.', ok: 'Alla lådor går lätt och allt ljus lyser.' },
  { d: 'Dag 9', t: 'Luckor och handtag', st: [28, 29], sam: 'En trycker i gångjärnen i luckorna på golvet. Den andra skruvar fästplattorna i skåpen.', ok: 'Alla luckor går att öppna och stänga. Finjusteringen kan vänta.' },
  { d: 'Dag 10', t: 'Sockel, tak och finish', st: [30, 31, 32], sam: 'En monterar sockeln medan den andra ritar av taket.', ok: 'Springorna är jämna, ingenting läcker och ingenting går att rubba.' }
];

/* Verktyg: [namn, tillägg, mönster]. Stegen räknas fram ur texterna i STEPS och närbilderna. */
const VERKTYG = [
  ['Skruvdragare och borrmaskin', 'med bits och borr 2, 3,5, 5 och 10 mm. Elverktyg med reglerbar kraft.', /skruvdragare|borrmaskin|^borr |tejp på borren/i],
  ['Skruvmejslar', 'kryss och platt', /skruvmejs/i],
  ['Vattenpass', 'ett kort och ett på minst 100 cm', /vattenpass/i],
  ['Korslaser', 'går att hyra, sparar mycket tid', /laser/i],
  ['Måttband, tumstock och vinkelhake', '', /måttband|tumstock|vinkelhake/i],
  ['Detektor', 'för reglar, rör och kablar', /detektor|regelsökare/i],
  ['Tvingar', 'minst fyra', /tving/i],
  ['Stege', 'gärna två', /steg(e|ar)$/i],
  ['Hammare, gummiklubba och syl', '', /hammare|gummiklubba|^syl/i],
  ['Cirkelsåg med fintandat blad', 'och styrskena eller anhåll', /cirkelsåg|styrskena/i],
  ['Sticksåg och hålsåg', '', /sticksåg|hålsåg/i],
  ['Bågfil, fil och sandpapper', '', /bågfil|vinkelslip|^fil|sandpapper/i],
  ['Fintandad såg och geringslåda', 'till sockeln', /fintandad såg/i],
  ['Skiftnycklar och rörtång', 'plus hylsnyckel till blandaren', /skiftnyck|rörtång|hylsnyckel/i],
  ['Kniv, sax och kniptång', '', /kniv|sax|kniptång/i],
  ['Borrmall för handtag', 'eller gör en egen', /borrmall/i],
  ['Penna, maskeringstejp och klossar', '', /penna|tejp|kloss/i],
  ['Skydd', 'matta eller kartong att bygga på, filt, skyddsglasögon och handskar', /matta|skydd/i],
  ['Hink och ficklampa', '', /hink|ficklampa/i]
];
/* sådant i verktygsraderna som inte är ett verktyg att skaffa */
const EJVERKTYG = /^ritningen|^inga verktyg|ingår|följer med|medföljande|^enligt |plastkil|insexnyckel|^skruv |^träregel|^silikon|slangkläm|kabelkläm|aluminiumtejp/i;
const KOP = [
  ['Skruv och plugg till skenorna', 'cirka 35 av varje. Sorten beror på om väggen är gips, trä, tegel eller betong.', [4]],
  ['Distanser', 'tunna plastbrickor bakom skenorna där väggen buktar.', [4]],
  ['Skruv till golvet', 'till sex vinkelbeslag under ön. Sorten beror på golvet.', [13]],
  ['Träregel', 'cirka 3,5 m till stödlister bakom passbitarna och 6 m till remsan mot taket.', [16, 31]],
  ['Skruv till reglarna', 'så kort att den inte går igenom fronten.', [16, 31]],
  ['Silikon', 'våtrumssilikon till bänkskivorna.', [17, 18, 32]],
  ['Fuktspärr över diskmaskinen', 'bara om den inte följer med maskinen.', [17]],
  ['Anslutningar till vatten och avlopp', 'avstängningar, slangar och kopplingar. Fråga vad rörmokaren har med sig.', [2, 19, 22]],
  ['Aluminiumtejp', 'till fläktrörets skarvar. En slangklämma följer med fläkten, köp en till.', [21]],
  ['Kabelklämmor', 'till belysningens sladdar.', [27]],
  ['Målarfog', 'till springan mot taket.', [31]]
];
