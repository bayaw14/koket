/* Närbilder: väggen, upphängningen, gavlarna, ön och bänkskivorna */
(function () {
  const B = Bench, T = 18, SM = 'Skruvmejsel', SD = 'Skruvdragare', L = B.lib;
  /* färdig stomme som en enda del. x, y = mitt, z0 = underkant, type: bas (öppen med skenor) | stangd */
  function carc(b, P, o, q) {
    const { w, d, h } = o, x = o.x || 0, y = o.y === undefined ? -d / 2 - 10 : o.y, z = o.z || 0, W = b.M.white, nd = b.node(P, Object.assign({ c: [x, y, z + h / 2], name: o.name || 'Skåp' }, q));
    nd.box(x - w / 2, x - w / 2 + T, y - d / 2, y + d / 2 - 3, z, z + h).box(x + w / 2 - T, x + w / 2, y - d / 2, y + d / 2 - 3, z, z + h).box(x - w / 2 + T, x + w / 2 - T, y - d / 2, y + d / 2 - 3, z, z + T);
    if (!o.noback) nd.box(x - w / 2 + 1, x + w / 2 - 1, y + d / 2 - 3, y + d / 2, z, z + h, b.M.back);
    if (o.bas) nd.box(x - w / 2, x + w / 2, y - d / 2 + 2, y - d / 2 + 42, z + h, z + h + 2, b.H.metal).box(x - w / 2, x + w / 2, y + d / 2 - 54, y + d / 2 - 8, z + h, z + h + 2, b.H.metal);
    else nd.box(x - w / 2 + T, x + w / 2 - T, y - d / 2, y + d / 2 - 3, z + h - T, z + h);
    if (!o.nohole) for (const s of [-1, 1]) nd.holes(x + s * (w / 2 - T), [y - d / 2 + 37, y - d / 2 + 69, y + d / 2 - 90], L.rows.filter(r => r < h - 30).map(r => r + z));
    if (o.br) for (const s of [-1, 1]) { const xi = x + s * (w / 2 - T), a = z + h - 3, yb = y + d / 2 - 3, mm = (p, q2) => [Math.min(p, q2), Math.max(p, q2)]; nd.box(...mm(xi, xi - s * 2), yb - 62, yb, a - 80, a, b.H.metal).box(...mm(xi, xi - s * 46), yb - 3, yb - 1, a - 80, a, b.H.metal).box(...mm(xi - s * 4, xi - s * 40), yb - 1, yb + 6, a, a + 2, b.H.metal).box(...mm(xi - s * 4, xi - s * 40), yb + 4, yb + 6, a - 12, a, b.H.metal).dot(xi - s * 24, yb - 3.4, a - 38, 8, 'y'); }
    if (o.legs) for (const sx of [-1, 1]) for (const sy of [-150, 170]) nd.cyl(18, 66, x + sx * (w / 2 - 55), y + sy, z - 33, 'z', b.M.plastic).cyl(24, 14, x + sx * (w / 2 - 55), y + sy, z - 73, 'z', b.M.plastic);
    return nd;
  }
  /* låsbricka + skruv i beslaget */
  function lock(b, x, y, z, m, t) { const nd = b.node(null, { c: [x, y, z], m, o: t, f: [0, -150, 0], fr: [0, 90, 0], name: 'Låsbricka', art: '124526' }); nd.box(x - 21, x + 21, y - 3, y, z - 9, z + 9, b.H.metal).cyl(13, 3, x, y - 1.5, z, 'y'); b.put(null, 'tra', [x, y - 3, z], [0, 1, 0], { m, o: t + 1, d: 1, tool: 'skruv', art: '108530' }); }
  function cap(b, x, y, z, s, m, t) { const nd = b.node(null, { c: [x, y, z], m, o: t, f: [0, -160, 0], name: 'Täckkåpa', art: '124518' }); nd.box(x - 25, x + 25, y - 22, y - 20, z - 45, z + 45, b.H.plast).box(x - s * 25 - 1, x - s * 25 + 1, y - 22, y, z - 45, z + 45, b.H.plast); }
  const saw = (g, H) => { const K = Kitchen; K.box(g, -120, 60, -28, 28, 14, 100, H.tool); K.box(g, -100, 40, -16, 16, 100, 128, H.grip); K.box(g, -110, 80, -36, 36, 0, 5, H.metal); K.box(g, 30, 38, -1, 1, -46, 14, H.metal); };
  const pen = (g, H) => { const h = new THREE.Group(); g.add(h); h.rotation.y = .35; Kitchen.cyl(h, 4, 120, H.tool, 0, 0, 72); Kitchen.cyl(h, .8, 12, H.dark, 0, 0, 6, 'z', 4); };
  const gun = (g, H) => { const h = new THREE.Group(); g.add(h); h.rotation.x = .9; Kitchen.cyl(h, 24, 200, H.sil, 0, 0, 150); Kitchen.cyl(h, 3, 60, H.sil, 0, 0, 26, 'z', 9); Kitchen.cyl(h, 5, 130, H.metal, 0, 0, 310); Kitchen.box(h, -8, 8, 10, 100, 240, 262, H.grip); };
  const tape = (g, H) => { Kitchen.box(g, -26, 26, -26, 26, 2, 30, H.tool); Kitchen.box(g, -400, -26, -12, 12, 3, 4, H.metal); };
  Object.assign(L, { carc, lock, cap, saw, pen, gun, tape });
  /* syl som sticker ett märke */
  const awl = (b, P, p, d, q) => b.drill(P, p, d, Object.assign({ tool: 'skruv', r: 1.6, L: 5, name: 'Märke' }, q));

  /* ---------- skenan ---------- */
  B.def('skena', { t: 'Upphängningsskena', sub: 'Fem skenor på 2 meter kapas till sju bitar. Bilden visar en kort bit.', view: [-24, 16], floor: 0, src: ['AA-2241622-5', 'https://www.ikea.com/se/sv/assembly_instructions/metod-upphaengningsskena-foerzinkad__AA-2241622-5-2.pdf'], kit: [['5', 'Upphängningsskena 200 cm', '60205664'], ['10', 'Droppformad justerbricka, per skena', ''], ['', 'Skruv och plugg till väggen ingår inte', '']],
    m: [['Mät och kapa skenan', 'Mät mellan märkena på väggen och för över måttet till skenan. Den ska vara 10 mm kortare än skåpraden. Såga med bågfil eller vinkelslip och fila bort graderna.', { tool: 'Måttband, Bågfil, Fil', view: [-20, 30], lens: [330, -345, 850, 90, -20, 34], dim: [[[-500, -350, 900], [330, -350, 900], 'Skåpraden minus 10 mm']], w: 'Kanten blir vass. Använd handskar.' }],
      ['Märk ut skruvhålen', 'Håll skenans underkant mot linjen och änden mot märket. Rita ett kors genom vart sjätte hål. Högst 30 cm mellan skruvarna och högst 12 cm från varje ände.', { tool: 'Vattenpass, Penna', view: [-18, 14], lens: [-460, -4, 838, 38, -30, 12], dim: [[[-460, -14, 930], [-160, -14, 930], 'Max 300'], [[290, -14, 1000], [330, -14, 1000], 'Max 120'], [[-560, -4, 0], [-560, -4, 818], '820 mm över golvets högsta punkt']] }],
      ['Borra och sätt plugg', 'Ta ner skenan. Borra och sätt plugg som passar väggen. I träreglar räcker det att förborra.', { n: '4×', tool: 'Borrmaskin, Hammare', view: [-26, 14], lr: 60, w: 'Kontrollera med detektor att inga rör eller kablar går bakom.' }],
      ['Trä i justerbrickorna', 'Trä de droppformade brickorna i skenans spår där skruvarna ska sitta. De gör att skenan kan flyttas lite i höjd och sidled efteråt.', { n: '4×', view: [-26, 14], at: [-150, -10, 850], r: 330, lens: [-450, -14, 836, 60, -28, 10] }],
      ['Skruva löst, justera och dra åt', 'Skruva i alla skruvar löst. Lägg vattenpasset på skenan, knacka den rätt och dra åt. Fyll med distans bakom där väggen buktar, annars blir skenan böjd.', { n: '4×', tool: 'Skruvdragare, Vattenpass', view: [-26, 14], lr: 60 }],
      ['Kontrollmät båda ändarna', 'Mät från samma höjd som golvets högsta punkt till skenans underkant, i båda ändarna. Det ska vara 820 mm på den nedre och 2220 mm på den övre. Där två skenor möts ska kanterna ligga lika högt.', { n: '2×', tool: 'Måttband, Vattenpass', view: [-20, 14], lens: [-440, -14, 826, 70, -24, 8], dim: [[[-560, -30, 0], [-560, -30, 820], '820 mm'], [[390, -30, 0], [390, -30, 820], '820 mm']], tip: 'Är det fel, lossa skruvarna ett halvt varv. Justerbrickorna gör att skenan går att flytta lite.' }]] },
  b => {
    b.wall(-800, 700, 0, 1150).q.env = 0; const xs = [-460, -160, 140, 290];   // första hålet, sedan vart sjätte, sist nära änden
    const r = b.rail(null, -500, 330, -1, 820, { p: [0, -340, 0] }); r.to(2, 0, { d: 1.2 }); r.to(3, 0, { p: [0, -380, -260], d: 1, quiet: true }).to(4, 0, { p: [0, -60, 0], d: 1 }).to(5, 0, { d: .8 });
    b.rail(null, 332, 560, -1, 820, { p: [0, -340, 0], out: 1, name: 'Spillbit' });
    b.run(null, (g, H) => { Kitchen.box(g, -2, 2, -130, 130, -4, 14, H.metal); Kitchen.box(g, -6, 6, -140, 130, 60, 72, H.grip); Kitchen.box(g, -6, 6, -140, -128, 0, 70, H.grip); Kitchen.box(g, -8, 8, 120, 230, -6, 66, H.tool); }, [331, -400, 878], [331, -300, 878], { m: 1, d: 3, n: 5, sink: 55 });
    xs.forEach((x, i) => { b.run(null, pen, [x, -14, 838], [x + 3, -8, 838], { m: 2, o: 1.2 + i * .7, d: .7, n: 2 }); const k = b.node(null, { c: [x, -1, 838], m: 2, o: 1.6 + i * .7, d: .1, p: [0, -3.6, 0], name: 'Märke' }); k.to(3, 0, { d: .01, quiet: true }); k.box(x - 9, x + 9, -1.4, -.6, 837, 839, b.H.dark, true).box(x - 1, x + 1, -1.4, -.6, 829, 847, b.H.dark, true);
      b.drill(null, [x, -1, 838], [0, 1, 0], { m: 3, o: i * 1.4, d: 1.2, r: 4, L: 30 }); const p = b.node(null, { c: [x, 18, 838], m: 3, o: 1 + i * 1.4, d: .7, f: [0, -120, 0], name: 'Plugg' }); p.cyl(4.6, 40, x, 19, 838, 'y', b.H.grey).cyl(6, 1.5, x, -1.6, 838, 'y', b.H.grey);
      const a = b.node(r, { c: [x, -8, 838], m: 4, o: 1 + i * .7, f: [0, -110, 60], name: 'Justerbricka' }); a.cyl(12, 2.5, x, -8, 838, 'y').box(x - 6, x + 6, -9, -7, 838, 860, b.H.metal);
      b.put(null, 'vagg', [x, -10, 838], [0, 1, 0], { m: 5, o: .8 + i * 1, d: 1.1, tool: 'borr', name: 'Skruv till väggen (ingår inte)' }); });
    [-440, 270].forEach((x, i) => { const n = b.node(null, { c: [x, -20, 410], m: 6, o: i * 1.1, d: .9, f: [0, -260, 0], name: 'Måttband' }); n.box(x - 13, x + 13, -20, -18, 60, 820, b.H.tool, true).box(x - 36, x + 36, -58, -18, 0, 72, b.H.grip); });
    const v = b.node(null, { c: [-80, -10, 890], m: 5, o: .3, f: [0, -200, 120], name: 'Vattenpass' }); v.box(-330, 170, -26, -3, 876, 920, b.H.tool).box(-110, -50, -27, -2, 886, 910, b.M.level);
  });

  /* ---------- ben ---------- */
  const benDef = (id, w, h) => { const X = w / 2 - 55, Y = h / 2 - 600; B.def(id, { t: 'Ben till bänkskåpen', sub: 'Skåp 2, 3, 6, 7, 8, 9, 12 och 13. Skåpet ligger på rygg.', view: [30, 14], floor: 2, src: ['AA-2410132-2', 'https://www.ikea.com/se/sv/assembly_instructions/metod-ben-foer-skap__AA-2410132-2-2.pdf'], kit: [['2', 'Ben', ''], ['2', 'Fästplatta', ''], ['3', 'Sockelklämma, sparas till steg 30', '']],
    m: [['Tryck fast fästplattorna', 'Plattans tappar passar i hålen i skåpets botten. Tryck tills plattan ligger helt an. Mot en vägg eller en gavel vänds plattan så att benet kommer längre in.', { n: '4×', view: [32, 14], lens: [15 - X, -640, 440, 95, -30, 24], tip: 'Där två skåp möts sätts plattan över skarven, så delar skåpen på benet. Den sista plattan trycks dit när skåpen står bredvid varandra.' }],
      ['Vrid i benen', 'Sätt benet i plattan och vrid tills det låser. Sätt alla ben innan skåpet reses.', { n: '4×', view: [32, 14], lens: [15 - X, -690, 440, 110, -30, 20] }],
      ['Ställ in 80 mm', 'Vrid foten så att benet blir 80 mm. Finjustera när skåpet står på plats.', { tool: 'Måttband', view: [60, 14], dim: [[[X + 85, -600, 440], [X + 85, -680, 440], '80 mm']], lens: false }],
      ['Lyft upp skåpet, två personer', 'Lyft rakt upp och ställ ner skåpet på alla fyra benen samtidigt.', { view: [30, 18], w: 'Tippa eller dra aldrig skåpet på benen, då bryts fästplattan av.', lens: false }]] },
  b => {
    /* liggande på rygg: framsidan uppåt, botten mot betraktaren */
    const S = carc(b, null, { w, d: 600, h, y: 0, z: 80, bas: h < 900 }, { p: [0, Y, 222 - h / 2], r: [-90, 0, 0] });
    [[-X, -150], [X, -150], [-X, 170], [X, 170]].forEach(([x, y], i) => {
      const a = b.node(S, { c: [x, y, 78], m: 1, o: i * .9, f: [0, 0, -160], name: 'Fästplatta' }); a.box(x - 34, x + 34, y - 34, y + 34, 75, 80, b.H.dark).cyl(20, 10, x, y, 72, 'z', b.M.plastic).cyl(4, 16, x - 22, y - 22, 84, 'z', b.M.plastic).cyl(4, 16, x + 22, y + 22, 84, 'z', b.M.plastic);
      const l = b.node(S, { c: [x, y, 40], m: 2, o: i * .9, f: [0, 0, -190], fr: [0, 0, 120], name: 'Ben' }); l.cyl(18, 50, x, y, 47, 'z', b.M.plastic);
      const f = b.node(l, { c: [x, y, 10], name: 'Fot' }); f.cyl(24, 14, x, y, 7, 'z', b.M.plastic).cyl(9, 14, x, y, 18, 'z', b.H.dark).box(x + 14, x + 26, y - 3, y + 3, 2, 12, b.M.plastic); f.to(3, i * .5, { r: [0, 0, 175], p: [0, 0, 0], d: 1 }); });
    b.arrow([-X, -700, 442], [0, 1, 0], { m: 3, turn: 1, d: 2.4, s: 1.1 }); S.to(4, 0, { p: [0, Y, 260], r: [-90, 0, 0], d: .8 }).to(4, .8, { p: [0, 0, 200], d: 1 }).to(4, 2, { d: .8 });
  }); };
  benDef('ben', 800, 800);

  /* ---------- hänga på skenan ---------- */
  const hang = (id, t, sub, src, o) => B.def(id, { t, sub, view: [-28, 14], floor: 0, src, kit: [['2', 'Låsbricka', '124526'], ['2', 'Skruv', '108530'], ['2', 'Täckkåpa', '124518']].slice(0, o.drawer ? 2 : 3),
    m: [['Haka på skåpet', (o.bas ? 'Lyft skåpet två personer och sätt ner det på benen strax framför väggen.' : 'Lyft skåpet två personer, lite högre än skenan och nära väggen.') + ' Sänk ner det så att båda beslagen griper över skenans kant.', { view: [-28, 14], lens: [-o.w / 2 + 44, -14, o.rail + 40, 80, 24, 16], lx: 1, w: 'Känn efter på båda sidor innan ni släpper. Ett beslag som inte hakat i ser rätt ut från framsidan.' }],
      ['Lås med brickan', 'Lägg låsbrickan över hålet i beslaget, vänd så att den ligger plant, och skruva fast den genom hålet i skenan. En på varje sida.', { n: '2×', tool: SM, view: [-20, 12], at: [0, -120, o.rail - 60], r: 420, lx: 1, lens: [-o.w / 2 + 42, -7, o.rail + 19, 44, 14, 10], w: 'Utan låsbrickan kan skåpet lyftas av skenan när det är lastat.' }],
      ['Justera i sidled', 'Lossa skruven ett kvarts varv, skjut skåpet till strecket på väggen och dra åt igen. Kontrollera med vattenpass.', { tool: 'Vattenpass, Skruvmejsel', view: [-24, 14], lens: false, tip: o.drawer ? 'Täckkåporna som följer med ska inte sitta i skåp med lådor, de är i vägen för skenorna.' : '' }],
      ['Sätt på täckkåporna', 'Tryck kåpan över beslaget tills den klickar.', { n: '2×', view: [-20, 12], at: [0, -120, o.rail - 60], r: 420, lens: [-o.w / 2 + 44, -30, o.rail + 25, 90, 22, 8], lx: 1 }]].slice(0, o.drawer ? 3 : 4) },
  b => {
    const w = o.w, h = o.h || 800, z = o.rail + 60 - h, q = Math.min(250, w / 2 + 20); const W = b.wall(-700, 700, 0, o.rail + 260); W.q.env = 1; if (o.bas) W.box(-700, 700, -900, 0, -8, -1, b.M.floor);
    b.rail(null, -600, 600, -1, o.rail); const S = carc(b, null, { w, d: o.d, h, z, br: 1, bas: o.bas, legs: o.bas }, { m: 1, f: [0, -420, o.bas ? 40 : 90], p: [0, -14, 26], d: 1.4 }); S.to(1, 1.8, { d: .7 });
    [-1, 1].forEach((s, i) => { const x = s * (w / 2 - T - 24); lock(b, x, -16, o.rail + 19, 2, i * 2.2); if (!o.drawer) cap(b, x, -16, o.rail + 18, s, 4, i * 1); });
    S.q.x = [2, 4]; S.to(3, 0, { p: [-14, 0, 0], d: .9 }).to(3, 1.4, { d: .9 }); b.arrow([-w / 2 - 10, -200, o.rail - 200], [1, 0, 0], { m: 3, o: 1.2, d: 1.4, s: 1.6 });
    const v = b.node(null, { c: [0, -120, o.rail + 80], m: 3, f: [0, -200, 160], name: 'Vattenpass' }); v.box(-q, q, -130, -110, o.rail + 62, o.rail + 104, b.H.tool).box(-30, 30, -131, -109, o.rail + 72, o.rail + 94, b.M.level); v.q.out = 3;
  });
  hang('haka', 'Häng skåpet på skenan', 'Gäller väggskåpen 18 till 22 och överskåpen 14, 15 och 16.', ['AA-2238433-6', ''], { w: 800, d: 370, rail: 900 });
  hang('hakabas', 'Häng bänkskåpet på skenan', 'Gäller skåp 2, 6, 7, 8 och 9. Väggen bär baktill, benen framtill.', ['AA-2230641-9', ''], { w: 800, d: 600, rail: 820, bas: 1, drawer: 1 });

  /* ---------- öppning för vatten ---------- */
  B.def('genom', { t: 'Hål i ryggen på skåp 9', sub: 'Görs innan skåpet hängs upp.', view: [-30, 20], floor: 2.2, m: [
    ['Märk ut rör och uttag', 'Mät på väggen var vatten, avlopp och uttag sitter i förhållande till skåpets plats. För över måtten till ryggens nedre bit, med 10 mm marginal runt om.', { tool: 'Måttband, Penna', view: [-24, 16], at: [0, -300, 330], r: 400, lens: [-130, -304, 200, 110, -20, 10] }],
    ['Borra i hörnen', 'Borra ett 10 mm hål i varje hörn, så får sågbladet plats och hörnen spricker inte.', { n: '4×', tool: 'Borr 10 mm', view: [-24, 16], at: [0, -300, 330], r: 400, lr: 80 }],
    ['Såga ur öppningen', 'Såga längs linjerna med sticksåg och slipa kanten.', { tool: 'Sticksåg, Sandpapper', view: [-24, 16], at: [0, -300, 330], r: 400, lens: false }]] },
  b => {
    const S = carc(b, null, { w: 800, d: 600, h: 800, y: 300, z: 0, bas: 1, noback: 1 }), W = b.M.back; S.box(-399, 399, 597, 600, 430, 800, W).box(-399, -130, 597, 600, 0, 430, W).box(130, 399, 597, 600, 0, 430, W).box(-130, 130, 597, 600, 0, 200, W).box(-130, 130, 597, 600, 360, 430, W);
    /* ligger på framsidan med ryggen mot betraktaren */
    S.keys[0].p.set(0, 300 - 600, 0); S.keys[0].f.copy(S.keys[0].p); S.keys[0].r.setFromEuler(new THREE.Euler(0, 0, Math.PI)); S.keys[0].fr.copy(S.keys[0].r);
    const c = b.node(null, { c: [0, -302, 280], name: 'Urtag' }); c.box(-129, 129, -303, -300, 201, 359, W); c.to(3, 3.4, { p: [0, -170, -200], r: [70, 0, 0], d: 1 });
    const C = [[-130, 200], [130, 200], [130, 360], [-130, 360]]; C.forEach((p, i) => { const q = C[(i + 1) % 4], n = b.node(null, { c: [0, -304, 0], m: 1, o: .5 + i * .8, d: .1, name: 'Streck' }); n.box(Math.min(p[0], q[0]) - 1, Math.max(p[0], q[0]) + 1, -304.5, -303.5, Math.min(p[1], q[1]) - 1, Math.max(p[1], q[1]) + 1, b.H.dark, true);
      const flip = f => (g, H) => { const h = new THREE.Group(); g.add(h); h.rotation.x = Math.PI / 2; f(h, H); }; b.run(null, flip(pen), [p[0], -305, p[1]], [q[0], -305, q[1]], { m: 1, o: i * .8, d: .8 });
      b.drill(null, [p[0] * .95, -304, p[1] + (p[1] < 300 ? 7 : -7)], [0, 1, 0], { m: 2, o: i * 1.1, d: 1.1, r: 5, L: 10 }); const long = p[1] === q[1]; b.run(null, (g, H) => { const h = new THREE.Group(); g.add(h); h.rotation.set(Math.PI / 2, 0, 0); const k = new THREE.Group(); h.add(k); k.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); saw(k, H); }, [p[0], -304, p[1]], [q[0], -304, q[1]], { m: 3, o: i * .85, d: .85 }); });
  });

  /* ---------- skruva ihop ---------- */
  B.def('ihop', { t: 'Skruva ihop två skåp', sub: 'Samma sak för alla skåp som står eller hänger tätt ihop.', view: [-24, 24], floor: 2.6, src: ['AA-2230641-9', 'https://www.ikea.com/se/sv/assembly_instructions/metod-baenkskap-vit__AA-2230641-9-2.pdf'], kit: [['4', 'Skruv, per skarv', '10035574']],
    m: [['Väg av båda skåpen', 'Lägg vattenpasset över båda skåpen, längs och tvärs. Vrid benen tills bubblan ligger i mitten och överkanterna är lika höga.', { tool: 'Vattenpass', view: [-24, 22], lens: [-110, -430, 40, 110, -20, 14] }],
      ['Tvinga ihop dem', 'Sätt en tving upptill och en nertill i framkant. Framkanterna ska ligga i liv, känn med fingret över skarven.', { n: '2×', tool: 'Tvingar', view: [-20, 20], lens: [0, -620, 640, 110, -24, 14], w: 'Lägg en träbit mellan tving och skåp så att ytan inte får märken.' }],
      ['Stick upp hålen', 'I sidorna finns små märkta hål. Stick igenom dem med en syl så att skruven styr rätt.', { n: '4×', tool: 'Syl', view: [-38, 20], lr: 60 }],
      ['Skruva ihop sidorna', 'Skruva från insidan av det ena skåpet, två skruvar fram och två bak. Ta sedan bort tvingarna.', { n: '4×', tool: SM, view: [-38, 20], lr: 60, w: 'Använd bara skruvarna som följer med. Längre skruv går ut i skåpet bredvid.' }]] },
  b => {
    const A = carc(b, null, { w: 500, d: 600, h: 800, x: -251, z: 80, bas: 1, legs: 1, noback: 1 }), C = carc(b, null, { w: 500, d: 600, h: 800, x: 251, z: 80, bas: 1, legs: 1, noback: 1 }, { p: [22, 0, -7] }); A.q.x = [3, 4]; C.to(1, 1, { p: [22, 0, 0], d: 1.4 }).to(2, 0, { d: 1 });
    const v = b.node(null, { c: [0, -300, 910], m: 1, f: [0, -200, 220], name: 'Vattenpass', out: 1 }); v.box(-420, 420, -312, -290, 884, 930, b.H.tool).box(-34, 34, -313, -289, 894, 918, b.M.level); b.arrow([-90, -462, 20], [0, 0, -1], { m: 1, o: .8, turn: 1, d: 1.8, s: 1 });
    [760, 200].forEach((z, i) => b.clamp(null, -19, 19, -560, z, { m: 2, o: 1 + i * .8, out: 4 }));
    [[-560, 700], [-560, 240], [-90, 700], [-90, 240]].forEach(([y, z], i) => { awl(b, null, [-19, y, z], [1, 0, 0], { m: 3, o: i * .9, d: .9 }); b.put(null, 'tra', [-19, y, z], [1, 0, 0], { m: 4, o: i * 1.1, d: 1.1, tool: 'skruv', art: '10035574' }); });
  });

  /* ---------- täcksidor ---------- */
  function sidoguide(id, o) {
    const h = o.h, n = o.n, z0 = o.z0 || 0, zc = z0 + h / 2;
    B.def(id, { t: o.t, sub: o.sub, view: [34, 16], floor: 2.6, src: o.src, kit: [[String(n), 'Skruv', o.scr]],
      m: [o.low ? ['Klossa upp till sockelhöjd', o.cut, { n: '2×', tool: 'Måttband, Klossar', view: [30, 26], lens: [340, -320, 40, 170, 40, 24], dim: [[[430, -500, 0], [430, -500, 80], '80 mm']] }] : ['Mät, märk och såga', `${o.cut} Tejpa över såglinjen, skär ett snitt med kniv och såga från baksidan. Då flisar sig inte den synliga ytan.`, { tool: 'Måttband, Maskeringstejp, Kniv, Cirkelsåg', view: [20, 34], lens: [400 + h / 2, -960, 20, 170, 10, 40], w: 'Den sågade kanten ska neråt eller mot väggen. Fabrikskanterna ska synas.' }],
        ['Ställ sidan på plats', `Res sidan och tryck den mot ${o.mot}. Framkanten ska ligga i liv med luckornas framsida, alltså 18 mm framför stommen.`, { view: [36, 16], lens: false, dim: o.zcab ? [[[330, -630, o.z + 500], [330, -612, o.z + 500], '18 mm']] : [] }],
        ['Tvinga fast och stick hål', `Spänn fast sidan med tvingar. Stick ${n} märken med syl inifrån skåpet, genom de små hålen.`, { n: n + '×', tool: 'Tvingar, Syl', view: [-34, 20], lens: [297, -600, 700, 110, 20, 30], l2: [.5, 0, 40] }],
        ['Skruva inifrån skåpet', `Skruva ${n} skruvar inifrån. Ta sedan bort tvingarna.`, { n: n + '×', tool: SM, view: [-34, 20], lr: 60, w: 'Skåpsidan (18 mm) och täcksidan är tillsammans ungefär 30 mm. Använd bara skruven som följer med, annars syns den på utsidan.' }]] },
    b => {
      const C = [carc(b, null, { w: 600, d: 600, h: 800, x: -10, z: 80, bas: 1, legs: 1 })]; if (o.top) C.push(carc(b, null, { w: 600, d: 600, h: 600, x: -10, z: 1680 })); C.forEach(c => { c.q.x = [3, 4]; });
      const P = b.node(null, { c: [297, -310, zc], p: [103, -740, 8 - zc], r: [0, 90, 0], name: 'HAVSTORP täcksida', art: o.art }), x0 = 290.5; P.box(x0, x0 + 13, -630, -10, z0, z0 + h, b.M.front); if (o.low) for (const [i, y] of [-520, -120].entries()) b.node(null, { c: [297, y, 40], m: 1, o: i, f: [300, 0, 40], out: 3, name: 'Kloss, 80 mm' }).box(268, 326, y - 40, y + 40, 0, 80, b.M.wood); else { const cut = b.node(P, { c: [297, -310, h + 40], name: 'Spill', out: 1 }); cut.box(x0, x0 + 13, -630, -10, h + 1, h + 80, b.M.front); cut.to(1, 3, { p: [-60, 0, 130], r: [0, -30, 0], d: .8 });
      const xw = 400 + h / 2; b.run(null, saw, [xw, -1400, 16], [xw, -740, 16], { m: 1, o: .8, d: 2.2 }); const tp = b.node(P, { c: [300, -310, h], out: 1, name: 'Maskeringstejp' }); tp.box(x0 - .6, x0 - .1, -630, -10, h - 24, h + 24, b.H.tool, true); }
      P.to(2, 0, { p: [400, -260, 0], r: [0, 0, 0], d: 1.8 }).to(2, 2, { d: 1 });
      const zs = o.top ? [[150, 800], [150, 800], [1760, 2200]] : [[140, 800]]; const pts = o.top ? [[-560, 180], [-90, 180], [-560, 780], [-90, 780], [-560, 1760], [-90, 2200]] : [[-560, 180], [-90, 180], [-560, 780], [-90, 780]];
      (o.top ? [700, 260, 1900] : [700, 260]).forEach((z, i) => b.clamp(null, 271, 304, -560, z, { m: 3, o: i * .7, out: 4 }));
      pts.slice(0, n).forEach(([y, z], i) => { awl(b, null, [272, y, z], [1, 0, 0], { m: 3, o: 2.2 + i * .7, d: .8 }); b.put(null, 'tra', [272, y, z], [1, 0, 0], { m: 4, o: i * 1, d: 1.05, tool: 'skruv', art: o.scr }); });
    });
  }
  sidoguide('gavel', { t: 'Hög täcksida', sub: 'Gavel 1 och 4 (62×240 cm) och sidan mellan skåp 2 och 3 (62×220 cm).', h: 2370, n: 6, top: 1, scr: '117494', art: '90475254', mot: 'väggen', cut: 'Mät golv till tak där sidan ska stå och dra av några millimeter.', src: ['AA-716096-6', 'https://www.ikea.com/se/sv/assembly_instructions/havstorp-taecksida-beige__AA-716096-6-2.pdf'] });
  sidoguide('gavel80', { t: 'Täcksida 62×80 på öns gavlar', sub: 'En på varje kortsida av ön.', h: 800, z0: 80, low: 1, n: 4, scr: '117494', art: '30475285', mot: 'skåpets sida', cut: 'Sidan är 80 cm hög, precis som stommen, och ska sitta 80 mm över golvet så att sockeln får plats under. Lägg två klossar på 80 mm där den ska stå. Sticker den ut för långt bak sågas bakkanten.', src: ['AA-2030486-2', 'https://www.ikea.com/se/sv/assembly_instructions/havstorp-taecksida-beige__AA-2030486-2-2.pdf'] });

  /* ---------- resa högskåpet ---------- */
  B.def('resa', { t: 'Res och lås högskåpet', sub: 'Skåp 3. Två personer, helst en tredje som håller koll på taket.', view: [-32, 12], floor: 0, src: ['AA-2584878-1', 'https://www.ikea.com/se/sv/assembly_instructions/metod-hoegskap-foer-inbyggda-vitvaror-vit__AA-2584878-1-2.pdf'], kit: [['2', 'Låsbricka', '124526'], ['2', 'Täckkåpa', '124518'], ['4', 'Skruv mot grannskåpen', '10035574']],
    m: [['Res skåpet fritt från väggen', 'Lägg skåpet på rygg med botten mot väggen. Fäll upp det tills det står på benen. En person håller emot i nederkanten.', { view: [-52, 10], lens: false, dim: [[[-420, -200, 0], [-420, -200, 2380], 'Tak 2380 mm']], w: 'Högsta punkten när skåpet svänger upp är ungefär 2360 mm utan ben. Benen sätts därför dit sist om taket är lågt.' }],
      ['Lyft in mot väggen och haka på', 'Lyft skåpet lite och haka båda beslagen över skenan på 2220 mm. Släpp inte förrän båda har gripit.', { view: [-32, 10], lens: [-300 + 44, -14, 2260, 90, 24, 10], lx: 1 }],
      ['Lås direkt', 'Skruva fast en låsbricka i varje beslag. Skåpet kan tippa ända tills det är gjort.', { n: '2×', tool: 'Skruvmejsel, Stege', view: [-24, 4], at: [0, -200, 2020], r: 420, lens: [-258, -7, 2239, 46, 14, 8], lx: 1, w: 'Lämna aldrig skåpet stående utan låsbrickor, inte ens en kort stund.' }],
      ['Väg av och skruva ihop', 'Vrid benen tills skåpet står i lod och överkanten ligger på 2280 mm. Skruva sedan ihop det med grannskåpen genom sidorna.', { n: '4×', tool: 'Vattenpass, Skruvmejsel', view: [-34, 10], lr: 60 }]] },
  b => {
    const W = b.wall(-600, 600, 0, 2380); W.box(-600, 600, -2600, 0, -8, -1, b.M.floor); b.rail(null, -500, 500, -1, 2220);
    const S = carc(b, null, { w: 600, d: 600, h: 2200, z: 80, br: 1, legs: 1, noback: 0 }, { p: [0, -1400, -878], r: [-90, 0, 0] }); S.g.name = 'hog'; S.keys[0].r.setFromEuler(new THREE.Euler(Math.PI / 2 * -1, 0, 0)); S.keys[0].fr.copy(S.keys[0].r); S.q.x = [3, 4];
    S.to(1, .4, { p: [0, -700, 60], d: 2.4 }).to(1, 2.9, { p: [0, -700, 0], d: .5 }); S.to(2, 0, { p: [0, -14, 26], d: 1.6 }).to(2, 1.8, { d: .7 });
    [-1, 1].forEach((s, i) => lock(b, s * (300 - T - 24), -16, 2239, 3, i * 2.2)); [[-560, 700], [-90, 700], [-560, 1500], [-90, 1500]].forEach(([y, z], i) => b.put(null, 'tra', [-281, y, z], [-1, 0, 0], { m: 4, o: .8 + i * 1.1, d: 1.1, tool: 'skruv', art: '10035574' }));
    const v = b.node(null, { c: [320, -560, 1200], m: 4, f: [300, 0, 0], name: 'Vattenpass' }); v.box(301, 323, -590, -545, 900, 1500, b.H.tool).box(300, 324, -580, -555, 1180, 1230, b.M.level);
  });

  /* ---------- golvram till ön ---------- */
  B.def('golvram', { t: 'Golvförankringsram', sub: 'Till skåp 12 och 13. Ramen är 1300 mm lång när den är kapad.', view: [28, 28], floor: 2.2, src: ['AA-2394743-6', 'https://www.ikea.com/se/sv/assembly_instructions/metod-golvfoerankringsram-foer-koeksoe__AA-2394743-6-2.pdf'], kit: [['8', 'Insexskruv', ''], ['4', 'Ställbar fot', ''], ['6', 'Vinkelbeslag till golvet', ''], ['12', 'Skruv till skåpens botten', ''], ['8', 'Skruv till hörnen', ''], ['', 'Skruv till golvet ingår inte', '']],
    m: [['Kapa ramens långsidor', 'Lossa det ena ändstycket. Märk 1300 mm på båda långsidorna och kapa dem lika långa.', { tool: 'Insexnyckel, Bågfil, Fil', view: [24, 34], lens: [650, -200, 60, 120, 20, 30], dim: [[[-650, -260, 90], [650, -260, 90], '1300 mm']] }],
      ['Skruva ihop ändarna', 'Skjut tillbaka ändstycket och dra åt fyra insexskruvar i varje ände. Mät diagonalerna innan du drar åt helt.', { n: '8×', tool: 'Insexnyckel', view: [44, 28], lr: 60 }],
      ['Skruva i fötterna och väg av', 'Skruva i de fyra fötterna. Lägg ramen på sin plats, 150 mm innanför skåpens ändar och 170 mm bakom framkanten. Vrid fötterna tills överkanten ligger på 80 mm och plant åt båda håll.', { n: '4×', tool: 'Vattenpass, Skiftnyckel', view: [28, 24], lens: [-620, -195, 20, 90, -30, 8], dim: [[[-720, -215, 0], [-720, -215, 80], '80 mm']] }],
      ['Skruva vinklarna i golvet', 'Ställ två vinklar i varje ände och två på mitten, tätt mot ramens insida. Skruva fast dem i golvet med skruv som passar golvet.', { n: '6×', tool: 'Borrmaskin, Skruvdragare', view: [28, 34], lr: 80, li: 1, w: 'Kontrollera var golvvärme och rör går innan ni borrar. Skruvhuvudet ska vara platt under, inte försänkt.' }],
      ['Skruva vinklarna i ramen', 'Förborra 3,5 mm i ramen och skruva fast varje vinkel.', { n: '12×', tool: 'Borr 3,5 mm, Skruvdragare', view: [28, 34], lr: 70 }]] },
  b => {
    const G = b.H.metal, F = b.node(null, { c: [0, 0, 60], name: 'Ram', p: [0, 0, -38], quiet: true }), y = 195; F.to(3, 0, { p: [0, 0, 120], d: .8 }).to(3, 3.6, { d: .9 });
    [-1, 1].forEach(s => { const n = b.node(F, { c: [0, s * y, 60], name: 'Långsida' }); n.box(-650, 650, s * y - 20, s * y + 20, 40, 80, G); const c = b.node(F, { c: [800, s * y, 60], out: 1, name: 'Spill' }); c.box(652, 960, s * y - 20, s * y + 20, 40, 80, G); c.to(1, 1.7 + (s > 0 ? 1.6 : 0), { p: [130, 0, 0], d: .7 }); b.run(null, (g, H) => { Kitchen.box(g, -2, 2, -130, 130, -4, 14, H.metal); Kitchen.box(g, -6, 6, -140, 130, 60, 72, H.grip); Kitchen.box(g, -8, 8, 120, 230, -6, 66, H.tool); }, [651, s * y - 60, 44], [651, s * y + 40, 44], { m: 1, o: s > 0 ? 1.8 : 0, d: 1.6, n: 5, sink: 40 }); });
    b.node(F, { c: [-671, 0, 60], name: 'Ändstycke' }).box(-690, -650, -215, 215, 40, 80, G); b.node(F, { c: [671, 0, 60], name: 'Ändstycke', p: [430, 0, 0] }).box(650, 690, -215, 215, 40, 80, G).to(2, 0, { d: 1 });
    let i = 0; for (const s of [1, -1]) for (const a of [-1, 1]) for (const z of [50, 70]) b.put(F, 'konf', [s * 690, a * y, z], [-s, 0, 0], { m: 2, o: 1.2 + i++ * .8, d: .9, tool: 'insex', app: 90, name: 'Insexskruv' });
    i = 0; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const n = b.node(F, { c: [sx * 620, sy * y, 20], m: 3, o: .8 + i++ * .5, f: [0, 0, -100], fr: [0, 0, 150], name: 'Ställbar fot' }); n.cyl(5, 46, sx * 620, sy * y, 25, 'z').cyl(20, 7, sx * 620, sy * y, 3.5, 'z', b.M.plastic); }
    const v = b.node(null, { c: [0, -y, 100], m: 3, o: 4.6, f: [0, 0, 160], out: 3, name: 'Vattenpass' }); v.box(-320, 320, -y - 11, -y + 11, 82, 126, b.H.tool).box(-30, 30, -y - 12, -y + 12, 92, 116, b.M.level);
    i = 0; for (const x of [-560, 0, 560]) for (const s of [-1, 1]) { const yy = s * (y - 20), n = b.node(null, { c: [x, yy, 30], m: 4, o: i * .3, f: [0, -s * 120, 60], name: 'Vinkelbeslag' }), a = Math.min(yy, yy - s * 50); n.box(x - 25, x + 25, a, a + 50, 0, 4, G).box(x - 25, x + 25, Math.min(yy, yy - s * 4), Math.max(yy, yy - s * 4), 0, 72, G);
      b.put(null, 'vagg', [x, yy - s * 32, 4], [0, 0, -1], { m: 4, o: 2 + i * .9, d: 1, tool: 'borr', name: 'Skruv till golvet (ingår inte)' }); [-12, 12].forEach((d, k) => b.put(null, 'tra', [x + d, yy - s * 4, 60], [0, s, 0], { m: 5, o: i * 1 + k * .5, d: .8, tool: 'borr' })); i++; }
  });

  B.def('opaRam', { t: 'Skruva fast skåpen på ramen', sub: 'Skåp 12 och 13.', view: [-24, 34], floor: 2.6, src: ['AA-2394743-6', 'https://www.ikea.com/se/sv/assembly_instructions/metod-golvfoerankringsram-foer-koeksoe__AA-2394743-6-2.pdf'], kit: [['12', 'Skruv genom botten', ''], ['8', 'Skruv i hörnen', '']],
    m: [['Ställ skåpen över ramen', 'Lyft skåpen rakt upp och ner över ramen. Benen står utanför ramen. Ställ in 882 mm och skruva ihop skåpen som i steg 9.', { view: [-24, 26], lens: false, dim: [[[-860, -300, 0], [-860, -300, 882], '882 mm']] }],
      ['Märk var ramen ligger', 'Mät från skåpens utsida och rita en linje inne i skåpen, 20 mm innanför ramens kant. Där tar skruven mitt i ramen.', { tool: 'Måttband, Penna', view: [-20, 46], at: [-300, -20, 260], r: 700, lens: [-400, -195, 100, 110, -14, 40] }],
      ['Förborra och skruva genom botten', 'Förborra 3,5 mm och skruva sex skruvar i varje skåp ner i ramen.', { n: '12×', tool: 'Borr 3,5 mm, Skruvdragare', view: [-20, 46], at: [-300, -20, 260], r: 700, lr: 60 }],
      ['Sneda skruvar i hörnen', 'Skruva en sned skruv i varje hörn, genom skåpsidan och botten. Känn sedan att ön inte går att rubba.', { n: '8×', tool: 'Borr 3,5 mm, Skruvdragare', view: [-20, 46], at: [-300, -20, 260], r: 700, lr: 60, w: 'Montera inga lådor förrän ön sitter fast. Utdragna lådor kan välta den.' }]] },
  b => {
    const G = b.H.metal, F = b.node(null, { name: 'Golvram' }); for (const s of [-1, 1]) F.box(-650, 650, s * 195 - 20, s * 195 + 20, 40, 80, G).box(Math.min(s * 650, s * 690), Math.max(s * 650, s * 690), -215, 215, 40, 80, G);
    [-1, 1].forEach((s, j) => { const C = carc(b, null, { w: 800, d: 600, h: 800, x: s * 400, y: 0, z: 81, bas: 1, legs: 0 }, { m: 1, o: j * 1.2, f: [0, -60, 520], d: 1.3 }); C.q.x = s < 0 ? [2, 3, 4] : [];
      for (const lx of [-345, 345]) for (const ly of [-255, 255]) C.cyl(18, 66, s * 400 + lx, ly, 46, 'z', b.M.plastic).cyl(24, 14, s * 400 + lx, ly, 7, 'z', b.M.plastic);
      for (const a of [-1, 1]) { const n = b.node(null, { c: [s * 400, a * 195, 100], m: 2, o: .8 + (j * 2 + (a > 0)) * .8, d: .1, name: 'Linje' }); n.box(s * 400 - 382 + (s < 0 ? 130 : 0), s * 400 + 382 - (s > 0 ? 130 : 0), a * 195 - 1, a * 195 + 1, 99, 99.8, b.H.dark, true); b.run(null, pen, [s * 400 - 300, a * 195, 100], [s * 400 + 370, a * 195, 100], { m: 2, o: (j * 2 + (a > 0)) * .8, d: .8 }); [-180, 60, 300].forEach((d, i) => b.put(null, 'tra', [s * 400 + d * s * -1, a * 195, 99.5], [0, 0, -1], { m: 3, o: (j * 6 + (a > 0) * 3 + i) * .55, d: .8, tool: 'borr' })); [-1, 1].forEach((c, i) => b.put(null, 'tra', [s * 400 + c * 374, a * 262, 108], [c * .7, 0, -.7], { m: 4, o: (j * 4 + (a > 0) * 2 + i) * .8, d: .9, tool: 'borr', app: 60 })); } });
  });

  /* ---------- öns baksida ---------- */
  B.def('obak', { t: 'Baksidans skivor på kopplingslist', sub: 'Tre skivor täcker öns baksida (1624 mm). Bilden visar en av dem.', view: [-26, 22], floor: 2.4, src: ['AA-2407897-3', 'https://www.ikea.com/se/sv/assembly_instructions/metod-kopplingslist-foer-skap-taecksida__AA-2407897-3-2.pdf'], kit: [['1', 'Kopplingslist, kapas till skåpens bredd', '80557028'], ['2', 'Vinkelkrok per skiva', ''], ['4', 'Skruv från insidan per skiva', '']],
    m: [['Skruva fast listen på ryggen', 'Lossa beslagens inre skruvar i skåpets övre bakre hörn, häng plåtarna på listen och skruva fast den. Kapa listen så att den slutar innanför gavlarna.', { tool: 'Skruvmejsel, Bågfil', view: [-26, 22], lr: 70 }],
      ['Ta bort klossar och spik nertill', 'Dra ut de plastklossar och spikar som sticker ut på ryggen, annars ligger skivan inte an.', { tool: 'Kniptång', view: [-26, 14], lens: [-360, -6, 100, 90, -30, 10] }],
      ['Skruva krokarna på skivan', 'Lägg skivan med framsidan ner på en filt. Mät ut krokarna från överkanten enligt häftet, förborra 3,5 mm och skruva fast dem.', { n: '2 × 2', tool: 'Borr 3,5 mm, Skruvmejsel', view: [-10, 44], at: [0, -900, 20], r: 560, lr: 54, w: 'Skivan är tunn. Tejpa borren så att den inte går igenom till framsidan.' }],
      ['Häng skivan på listen', 'Res skivan och haka krokarna över listen uppifrån. Skjut i sidled tills skarven är jämn.', { view: [-40, 18], lens: [-200, -30, 838, 100, -60, 14] }],
      ['Tvinga och skruva inifrån', 'Spänn fast överkanten med två tvingar. Skruva fyra skruvar i nederkanten, från skåpets insida.', { n: '4×', tool: 'Tvingar, Skruvmejsel', view: [150, 34], lens: [-260, -11, 150, 42, -90, 10], lx: 1, tip: 'Börja med mittskivan och mät ut åt båda håll, så blir ytterbitarna lika breda.' }]] },
  b => {
    const C = carc(b, null, { w: 800, d: 600, h: 800, y: 300, z: 80, bas: 1, legs: 1, noback: 1 }); C.keys[0].r.setFromEuler(new THREE.Euler(0, 0, 0)); C.box(-399, 399, -3, 0, 80, 880, b.M.back); C.q.x = [];
    const G = b.H.metal, R = b.node(null, { c: [0, -8, 840], m: 1, f: [0, -260, 60], name: 'Kopplingslist', art: '80557028' }); R.box(-385, 385, -5, -3, 815, 865, G).box(-385, 385, -14, -12, 838, 865, G).box(-385, 385, -14, -3, 836, 838, G); [-350, -120, 120, 350].forEach((x, i) => b.put(null, 'tra', [x, -5, 826], [0, 1, 0], { m: 1, o: 1.2 + i * .8, d: .9, tool: 'skruv' }));
    [-1, 1].forEach((s, i) => { const k = b.node(null, { c: [s * 366, -8, 98], name: 'Plastkloss' }); k.box(s * 366 - 14, s * 366 + 14, -14, -3, 80, 104, b.H.plast).box(s * 366 - 14, s * 366 + 14, -8, -3, 104, 116, b.H.plast); k.to(2, i * .9, { p: [s * 60, -160, -60], d: 1 }); k.q.out = 2; });
    const P = b.node(null, { c: [0, -24, 480], m: 3, d: .01, p: [0, -820, -464], r: [90, 0, 0], f: [0, -820, -464], name: 'HAVSTORP täcksida', art: '30475285' }); P.box(-307, 307, -31, -18, 80, 880, b.M.front);
    [-200, 200].forEach((x, i) => { const k = b.node(P, { c: [x, -14, 840], m: 3, o: .5 + i * 2, f: [0, 120, 0], name: 'Vinkelkrok' }); k.box(x - 18, x + 18, -18, -16, 800, 874, G).box(x - 18, x + 18, -18, -9, 872, 874, G).box(x - 18, x + 18, -11, -9, 852, 874, G); [812, 830].forEach((z, j) => b.put(P, 'kort', [x, -16, z], [0, -1, 0], { m: 3, o: 1.2 + i * 2 + j * .7, d: .8, tool: 'skruv' })); });
    P.to(4, 0, { p: [0, -140, 60], r: [0, 0, 0], d: 1.6 }).to(4, 1.7, { p: [0, 0, 30], d: .8 }).to(4, 2.6, { d: .6 });
    [-1, 1].forEach((s, i) => { const k = b.node(null, { c: [s * 220, -10, 880], m: 5, o: i * .5, f: [0, 0, 200], name: 'Tving' }); k.box(s * 220 - 6, s * 220 + 6, -60, 60, 940, 954, G).box(s * 220 - 8, s * 220 + 8, -52, -36, 850, 946, b.H.grip).box(s * 220 - 8, s * 220 + 8, 20, 36, 850, 960, b.H.tool).cyl(10, 8, s * 220, -34, 858, 'y', b.H.dark).cyl(9, 20, s * 220, 12, 858, 'y', b.H.dark); });
    [-260, -90, 90, 260].forEach((x, i) => b.put(null, 'tra', [x, 1, 150], [0, -1, 0], { m: 5, o: 1.2 + i * .9, d: .9, tool: 'skruv' }));
  });

  /* ---------- passbit ---------- */
  B.def('passbit', { t: 'Passbit mot väggen', sub: 'Fyra bitar, cirka 70 mm breda: två nere och två uppe.', view: [24, 18], floor: 2, src: ['AA-2429316-2', 'https://www.ikea.com/se/sv/assembly_instructions/havstorp-taecksida-beige__AA-2429316-2-2.pdf'], kit: [['4', 'Bit sågad ur täcksida 39×86', '50475251'], ['4', 'Träregel som stödlist, ingår inte', '']],
    m: [['Rita av väggen', 'Ställ biten framför springan, i lod. Håll en kloss mot väggen och dra den nerifrån och upp med pennan mot biten. Då får linjen väggens exakta form.', { tool: 'Kloss, Penna, Tejp', view: [8, 14], lens: [-420, -650, 460, 110, 0, 12] }],
      ['Såga längs linjen', 'Tejpa och såga från baksidan. Slipa kanten som ska mot väggen lätt snedställd bakåt, så blir fogen tät fram.', { tool: 'Sticksåg, Sandpapper', view: [10, 40], lens: false }],
      ['Skruva fast stödlisten', 'Skruva fast en träregel på skåpets sida, passbitens tjocklek bakom luckornas framsida.', { n: '3×', tool: SD, view: [-30, 20], lr: 60 }],
      ['Sätt passbiten', 'Tryck in biten mot listen, i liv med luckorna. Skruva genom listen från skåpets insida, eller fäst med monteringslim där skruv inte går att nå.', { n: '3×', tool: SM, view: [20, 16], lens: [-425, -593, 220, 38, 150, -10] }]] },
  b => {
    b.wall(-560, -470, -640, 0); const W = b.node(null, { name: 'Vägg', env: 1 }); W.box(-560, -473, -760, 60, 0, 1000, b.M.wall); const C = carc(b, null, { w: 500, d: 600, h: 800, x: -150, z: 80, bas: 1, legs: 1 }); C.q.x = [3, 4];
    const P = b.node(null, { c: [-436, -619, 480], p: [38, -60, 0], name: 'Passbit', art: '50475251' }); P.box(-470, -401, -628, -612, 80, 880, b.M.front); const S = b.node(P, { c: [-478, -619, 480], out: 2, name: 'Spill' }); S.box(-484, -471, -628, -612, 80, 880, b.M.front);
    b.run(null, (g, H) => { Kitchen.box(g, -32, 0, -10, 10, -30, 30, b.M.wood); Kitchen.cyl(g, 4, 90, H.tool, 6, -40, 0, 'y'); }, [-441, -700, 120], [-441, -700, 850], { m: 1, d: 2.6 }); const ln = b.node(P, { c: [-470, -628.5, 480], m: 1, o: 2.2, d: .1, name: 'Linje' }); ln.box(-471, -470, -629.2, -628.2, 80, 880, b.H.dark, true);
    P.to(2, 0, { p: [300, -480, -471], r: [-90, 0, 0], d: 1 }); b.run(null, (g, H) => { const h = new THREE.Group(); g.add(h); h.rotation.z = Math.PI / 2; saw(h, H); }, [-170, -1470, 20], [-170, -760, 20], { m: 2, o: 1.1, d: 2 }); S.to(2, 3.2, { p: [-90, 0, 0], d: .7 });
    const L2 = b.node(null, { c: [-420, -590, 480], m: 3, f: [0, -300, 0], name: 'Stödlist' }); L2.box(-440, -401, -611, -572, 90, 870, b.M.wood); [180, 480, 780].forEach((z, i) => { b.put(null, 'lang', [-381, -590, z], [-1, 0, 0], { m: 3, o: 1.1 + i * .9, d: .9, tool: 'borr', app: 90 }); b.put(null, 'lang', [-425, -572, z + 40], [0, -1, 0], { m: 4, o: 2.2 + i * .8, d: .8, tool: 'skruv' }); });
    P.to(3, 0, { p: [200, -400, 0], r: [0, 0, 0], d: .8, quiet: true }).to(4, 0, { p: [0, -120, 0], d: .9 }).to(4, 1, { d: .8 });
  });

  /* ---------- bänkskiva ---------- */
  B.def('fixa', { t: 'FIXA stödbeslag', sub: 'Vid diskmaskinen, där det inte finns något skåp under skivan.', view: [-30, 20], floor: 2, src: ['AA-1519280-3', 'https://www.ikea.com/se/sv/assembly_instructions/fixa-stoedbeslag-foer-baenkskiva-foerzinkad__AA-1519280-3-2.pdf'], kit: [['1', 'Stödbeslag', '70274628'], ['6', 'Skruv', '']],
    m: [['Håll beslaget i höjd med skåpen', 'Lägg en rak bräda från skåpets överkant och märk höjden på väggen. Beslagets ovansida ska ligga exakt i liv med skåpen.', { tool: 'Vattenpass, Penna', view: [-30, 22], lens: [60, -30, 876, 110, -30, 24] }],
      ['Skruva fast beslaget', 'Skruva tre skruvar i väggen eller skåpsidan. De tre andra används genom ovansidan, upp i skivan, när den ligger på plats.', { n: '3 + 3×', tool: SM, view: [-30, 22], lens: [80, -4, 860, 60, -24, -14] }]] },
  b => {
    b.wall(-600, 700, 0, 1050); carc(b, null, { w: 500, d: 600, h: 800, x: -250, z: 80, bas: 1, legs: 1 }); const F = b.node(null, { c: [250, -20, 870], m: 1, f: [0, -260, 40], name: 'FIXA stödbeslag', art: '70274628' }); F.box(20, 580, -2, 0, 842, 882, b.H.metal).box(20, 580, -42, 0, 880, 882, b.H.metal);
    const v = b.node(null, { c: [100, -120, 900], m: 1, o: 1, f: [0, -160, 140], out: 1, name: 'Vattenpass' }); v.box(-350, 500, -60, -36, 883, 930, b.H.tool).box(40, 110, -61, -35, 894, 918, b.M.level); [80, 300, 520].forEach((x, i) => b.put(null, 'tra', [x, -2, 860], [0, 1, 0], { m: 2, o: i, d: 1, tool: 'skruv', app: 90 }));
  });
  B.def('skiva', { t: 'Bänkskiva EKBACKEN', sub: 'Samma arbetsgång för långsidan, kortsidan och ön. Diskhon sitter redan fast från fabriken.', view: [-26, 26], floor: 2.8, src: ['AA-2363398-6', 'https://www.ikea.com/se/sv/assembly_instructions/ekbacken-mattbestaelld-baenkskiva-grabeige-stenmoenstrad-laminat__AA-2363398-6-2.pdf'], kit: [['12', 'Skruv, 20 mm upp i skivan', '10133064'], ['2', 'Plastkil för silikon', ''], ['1', 'Kantlist och lim', '']],
    m: [['Provlägg och märk', 'Lägg skivan på skåpen och skjut den mot väggen. Kontrollera överhänget fram och att hålen för häll och ho ligger mitt över sina skåp.', { view: [-26, 28], lens: false, w: 'Bär skivan på högkant, minst två personer. Vid hålen är den som svagast.' }],
      ['Täta alla sågade kanter', 'Stryk silikon på alla obehandlade kanter: i hålen och där skivan kapats. Släta ut med plastkilen så att träet är helt täckt.', { tool: 'Silikon, Plastkil', view: [-20, 36], lens: [-275, -85, 896, 100, 0, 34], w: 'Vatten som tränger in i spånskivan får den att svälla, och det går inte att laga.' }],
      ['Förborra underifrån', 'Borra genom hålen i skåpens metallskenor, 2 mm hål och högst 10 mm djupt upp i skivan. Tejp på borren visar djupet.', { n: '12×', tool: 'Borr 2 mm, Tejp', view: [-22, -12], at: [0, -300, 760], r: 480, lens: [640, -45, 868, 62, -90, -8], dim: [], w: 'Skivan är 28 mm. Borras det för djupt syns hålet på ovansidan.' }],
      ['Skruva fast underifrån', 'Skruva fast skivan genom skenorna. Börja i mitten och gå utåt. Dra åt lagom, skivan ska kunna röra sig lite.', { n: '12×', tool: SM, view: [-22, -12], at: [0, -300, 760], r: 480, lens: [460, -585, 888, 46, -90, 8] }],
      ['Tejpa och foga mot väggen', 'Sätt maskeringstejp på väggen och skivan, 5 mm från hörnet. Dra en jämn sträng silikon, släta ut den med kilen och dra bort tejpen direkt.', { tool: 'Maskeringstejp, Silikon, Plastkil', view: [-22, 34], lens: [60, -6, 912, 90, -20, 34], k: [.3], tip: 'Ovanför diskmaskinen ska det sitta diffusionsspärr på skivans undersida innan maskinen skjuts in.' }]] },
  b => {
    b.wall(-900, 900, 0, 1150); const C = [-400, 400].map(x => carc(b, null, { w: 800, d: 600, h: 800, x, z: 80, bas: 1, legs: 1 })); C.forEach(c => c.q.x = [3, 4]);
    const P = b.node(null, { c: [0, -318, 896], m: 1, f: [0, -500, 260], p: [0, -60, 14], d: 1.4, name: 'EKBACKEN bänkskiva', art: '90604312' }), S = b.M.stone; P.box(-800, -650, -636, -2, 882, 910, S).box(100, 800, -636, -2, 882, 910, S).box(-650, 100, -636, -575, 882, 910, S).box(-650, 100, -85, -2, 882, 910, S); P.to(1, 1.5, { p: [0, 0, 0], d: .8 });
    const K = [[-650, -575], [100, -575], [100, -85], [-650, -85]]; K.forEach((p, i) => { const q = K[(i + 1) % 4], n = b.node(null, { c: [0, 0, 896], m: 2, o: .8 + i * .9, d: .1, name: 'Silikon' }); n.box(Math.min(p[0], q[0]) - 1, Math.max(p[0], q[0]) + 1, Math.min(p[1], q[1]) - 1, Math.max(p[1], q[1]) + 1, 883, 909, b.H.sil, true); b.run(null, gun, [p[0], p[1], 900], [q[0], q[1], 900], { m: 2, o: i * .9, d: .9 }); });
    let i = 0; for (const x of [-560, -240, 160, 340, 460, 640]) for (const y of [-585, -45]) { b.drill(null, [x, y, 880], [0, 0, 1], { m: 3, o: i * .7, d: .9, r: 2, L: 10 }); b.put(null, 'tra', [x, y, 880], [0, 0, 1], { m: 4, o: i++ * .7, d: .9, tool: 'skruv', art: '10133064' }); }
    const t1 = b.node(null, { c: [0, -8, 910], m: 5, name: 'Maskeringstejp', f: [900, 0, 0], d: .9 }); t1.box(-800, 800, -34, -9, 910, 910.8, b.H.tool, true).box(-800, 800, -1.2, -.4, 918, 942, b.H.tool, true); const s2 = b.node(null, { c: [0, -4, 912], m: 5, o: 2.6, d: .1, name: 'Silikonfog' }); s2.box(-800, 800, -8, 0, 909, 916, b.H.sil, true); b.run(null, gun, [-780, -6, 914], [780, -6, 914], { m: 5, o: 1, d: 2 }); t1.to(5, 3.2, { p: [1700, -200, 200], d: 1 });
  });
  Object.assign(L, { benDef, hang });
})();
