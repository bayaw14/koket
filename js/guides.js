/* Innehållet i närbilderna. Varje guide följer ordningen i IKEA:s häfte för delen.
   Moment: [rubrik, text, { n: antal, tool, w: varning, tip, view: [az, el], at + r: kamerans mitt och radie, lens, dim }] */
(function () {
  const SM = 'Skruvmejsel', B = Bench, T = 18;
  const ROW = i => 49 + (i - 1) * 50, rows = Array.from({ length: 15 }, (_, i) => ROW(i + 1));
  const LAY_UP = [-90, 0, 0], LAY_DOWN = [90, 0, 0];

  /* ---------- stommens delar ---------- */
  /* sidopanel med hålrader. s = -1 vänster, 1 höger */
  function side(b, P, s, o, q) {
    const { w, d, h } = o, x0 = s < 0 ? -w / 2 : w / 2 - T, xi = s < 0 ? -w / 2 + T : w / 2 - T;
    const nd = b.node(P, Object.assign({ c: [x0 + T / 2, 0, h / 2], name: 'Skåpsida' }, q)); nd.box(x0, x0 + T, -d / 2, d / 2 - 3, 0, h);
    nd.holes(xi - s * .1, [-d / 2 + 37, -d / 2 + 69, d / 2 - 90].concat(d > 500 ? [0] : []), h > 1000 ? Array.from({ length: 42 }, (_, i) => ROW(i + 1)) : h < 500 ? rows.slice(0, 7) : h < 700 ? rows.slice(0, 11) : rows); return nd;
  }
  const flat = (s, o) => ({ p: [s * (o.h / 2 + 60) - s * (o.w / 2 - T / 2), 0, T / 2 - o.h / 2], r: [0, s * 90, 0] });
  /* upphängningsbeslag: vikt plåt i övre bakre hörnet, uppe vid z */
  function bracket(b, P, s, o, q) {
    const xi = s * (o.w / 2 - T), y = o.d / 2 - 4, z = o.h - 8, a = Math.min(xi, xi - s * 2), nd = b.node(P, Object.assign({ c: [xi, y - 30, z - 38], name: 'Upphängningsbeslag', art: '10049278' }, q));
    nd.box(a, a + 2, y - 62, y, z - 76, z, b.H.metal); const x1 = xi - s * 46; nd.box(Math.min(xi, x1), Math.max(xi, x1), y - 3, y - 1, z - 76, z, b.H.metal);
    nd.cyl(9, 1, xi - s * 24, y - 3.4, z - 38, 'y', b.H.dark); return nd;
  }
  const brScrews = (b, P, s, o, m, t0) => { const xi = s * (o.w / 2 - T - 2), y = o.d / 2 - 4, z = o.h - 8; [[-44, -14], [-24, -38], [-44, -62]].forEach((a, i) => b.put(P, 'euro', [xi, y + a[0], z + a[1]], [s, 0, 0], { m, o: t0 + i * .55, d: .9, tool: 'skruv', art: '10046940' })); };
  const back = (b, P, o, q, z0, z1, x0, x1) => { const nd = b.node(P, Object.assign({ c: [0, o.d / 2 - 1.5, ((z0 || 0) + (z1 || o.h)) / 2], name: 'Rygg' }, q)); nd.box((x0 === undefined ? -o.w / 2 + 1 : x0), (x1 === undefined ? o.w / 2 - 1 : x1), o.d / 2 - 3, o.d / 2, (z0 || 0) + 1, (z1 || o.h) - 1, b.M.back); return nd; };
  const ys = (o, n) => n === 2 ? [-o.d / 2 + 60, o.d / 2 - 70] : [-o.d / 2 + 60, 0, o.d / 2 - 70];
  /* excentertappar i sidorna, pluggar + lås för en liggande skiva (botten eller tak) */
  const taps = (b, P, s, o, z, n, m, t0) => ys(o, n).forEach((y, i) => b.put(P, 'tapp', [s * (o.w / 2 - T), y, z], [s, 0, 0], { m, o: t0 + i * .5, d: .9, tool: 'skruv', art: o.tapp || '118331' }));
  const plugs = (b, P, o, z, n, m) => { let i = 0; for (const s of [-1, 1]) ys(o, n).forEach(y => b.put(P, 'plugg', [s * (o.w / 2 - T), y + 32, z], [-s, 0, 0], { m, o: i++ * .22, d: .7, art: '101351' })); };
  const cams = (b, P, o, z, dz, n, m, t0) => { let i = 0; for (const s of [-1, 1]) ys(o, n).forEach(y => b.put(P, 'exc', [s * (o.w / 2 - T - 34), y, z], [0, 0, dz], { m, o: t0 + i++ * .55, d: 1, tool: 'skruv', art: '113434' })); };
  const panel = (b, P, o, z, q, name) => { const nd = b.node(P, Object.assign({ c: [0, 0, z + T / 2], name }, q)); nd.box(-o.w / 2 + T, o.w / 2 - T, -o.d / 2, o.d / 2 - 3, z, z + T); return nd; };
  /* botten i häll- och diskbänksskåpet: böjt urtag i bakkanten för rör och kablar */
  const panelCut = (b, P, o, z, q, name) => {
    const nd = b.node(P, Object.assign({ c: [0, 0, z + T / 2], name }, q)), s = new THREE.Shape(), x = o.w / 2 - T, y0 = -o.d / 2, y1 = o.d / 2 - 3, u = 210, d = 75;
    s.moveTo(-x, y0); s.lineTo(x, y0); s.lineTo(x, y1); s.lineTo(u, y1); s.bezierCurveTo(u - 40, y1 - 8, u - 55, y1 - d, u - 110, y1 - d); s.lineTo(110 - u, y1 - d); s.bezierCurveTo(55 - u, y1 - d, 40 - u, y1 - 8, -u, y1); s.lineTo(-x, y1); s.closePath();
    Kitchen.mesh(nd.g, new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 14 }), b.M.white, 0, 0, -T / 2); return nd;
  };
  /* rot med stommen, kan läggas på rygg eller mage */
  function shell(b, o) { const nd = b.node(null, { c: [0, 0, o.h / 2], name: 'Stomme', quiet: true }); nd.lay = (m, t, r, k) => nd.to(m, t, Object.assign({ p: r ? [0, 0, o.d / 2 - o.h / 2 + 2] : [0, 0, 0], r: r || [0, 0, 0], d: 1.2, quiet: true }, k)); return nd; }
  /* spika hörn 1-3, plastklossar och resten av spikarna */
  function nails(b, P, o, m1, m2, n) {
    const x = o.w / 2 - 8, y = o.d / 2 + .5, c = [[-x, 26 + (o.nz || 0)], [x, 26 + (o.nz || 0)], [x, o.h - (o.nh || 26)]], spec = { tool: 'hammare', name: 'Spik', art: '319503' };
    c.forEach((p, i) => { const sx = Math.sign(p[0]), sz = i < 2 ? -1 : 1; b.arrow([sx * (o.w / 2 + 14), y + 6, p[1] + sz * -70], [-sx, 0, 0], { m: m1, o: 1.4 + i * 1.5, d: 1, s: .9 }); b.put(P, 'spik', [p[0], y, p[1]], [0, -1, 0], Object.assign({ m: m1, o: 2 + i * 1.5, d: .9 }, spec)); });
    /* klossarna sitter i nederkanten i alla IKEA:s häften: skenan håller avståndet upptill, klossarna nertill. Fläktskåpet är öppet nertill, där sitter de på sidorna */
    [-1, 1].forEach((s, i) => { const k = s * (o.nz ? o.w / 2 - 14 : o.w / 2 - T - 16), nd = b.node(P, { c: [k, y + 6, 16], m: m2, o: i * .7, f: [0, 140, 0], name: 'Plastkloss', art: '10036383' }); nd.box(k - 14, k + 14, y, y + 12, 0, 24, b.H.plast).box(k - 14, k + 14, y, y + 6, 24, 36, b.H.plast); b.put(P, 'spik', [k, y + 12, 11], [0, -1, 0], Object.assign({ m: m2, o: .8 + i * .7, d: .8 }, spec)); });
    const pts = [], side2 = Math.max(2, Math.round((n - 2) / 2)); for (let i = 1; i <= side2; i++) for (const s of [-1, 1]) pts.push([s * x, (o.nz || 0) + (o.h - (o.nz || 0)) * i / (side2 + 1)]); pts.push([-o.w / 5, 9 + (o.nz || 0)], [o.w / 5, 9 + (o.nz || 0)]);
    pts.slice(0, n).forEach((p, i) => b.put(P, 'spik', [p[0], y, p[1]], [0, -1, 0], Object.assign({ m: m2, o: 2.4 + i * (n > 12 ? .3 : .45), d: .7 }, spec)));
  }
  B.lib = { ROW, rows, side, bracket, brScrews, back, panel, taps, plugs, cams, shell, nails };

  /* ---------- texter som återkommer ---------- */
  const tTap = (n, k) => ['Skruva i excentertapparna', `Lägg sidorna på mattan med insidan uppåt. Skruva i ${n} excentertappar i de hål som pekas ut i häftet${k || ''}. Skruva tills kragen ligger mot skivan, inte längre.`, { n: n + '×', tool: SM, view: [0, 38], w: 'Sidorna är spegelvända. Lägg dem med bakkanten (spåret för ryggen) åt samma håll innan ni skruvar.' }];
  const tNail = ['Spika hörn för hörn i rät vinkel', 'Vänd stommen så att den ligger på framsidan. Känn med vinkelhake att hörnet är 90 grader, tryck in ryggen i hörnet och slå i spiken. Gör sedan nästa hörn, och nästa.', { n: '3×', tool: 'Hammare, Vinkelhake', view: [24, 52], lr: 26, w: 'Spiken ska gå ner i sidans kant. Sitter den för långt ut spricker kanten, för långt in missar den skivan.' }];
  const tBlock = n => ['Klossar och resten av spikarna', `Slå fast de två plastklossarna i skåpets nedre hörn. De håller avståndet till väggen. Spika sedan runt om med ${n} spik.`, { n: `2 + ${n}×`, tool: 'Hammare', view: [24, 52], lr: 25 }];
  const kitBase = (r) => [['6', 'Excentertapp', '118331'], ['6', 'Excenterlås', '113434'], ['6', 'Träplugg', '101351'], ['6', 'Beslagsskruv', '10046940'], ['4', 'Skruv till bänkskivan', '108530'], ['8', 'Skruv till skenorna och för att skruva ihop skåp', '10035574'], ['2', 'Upphängningsbeslag', '10049278'], ['2', 'Låsbricka', '124526'], ['2', 'Täckkåpa', '124518'], ['2', 'Plastkloss till ryggen', '10036383'], ['2', 'Metallskena, fram och bak', ''], [r, 'Plastclips till framskenan', '124528'], ['1', 'Påse med spik', '319503']];

  /* ---------- bänkskåp och häll-/diskbänksskåp ---------- */
  function base(b, o) {
    const S = shell(b, o), L = side(b, S, -1, o, flat(-1, o)).to(2, 2.2, { d: 1.4 }), R = side(b, S, 1, o, flat(1, o)).to(2, 2.2, { d: 1.4 });
    taps(b, L, -1, o, 9, 3, 1, 0); taps(b, R, 1, o, 9, 3, 1, 1.7);
    const bot = (o.split ? panelCut : panel)(b, S, o, 0, { m: 2, f: [0, 0, 420], p: [0, 0, 300] }, 'Botten'); bot.to(2, 3, { d: 1 }); plugs(b, bot, o, 9, 3, 2);
    S.lay(3, 0, LAY_UP); cams(b, S, o, 0, 1, 3, 3, 1.3); S.lay(4, 0, null);
    if (o.split) {
      const y = o.d / 2, c = [0, y - 1.5, o.h / 2], pq = { c, m: 4, o: .6, d: .8, f: [0, 0, 1100], p: [0, 0, 840], name: 'Rygg, vikt på mitten' }, A = b.node(S, pq).to(4, 3.2, { p: [0, 0, 0], d: 1.6 }), V = b.node(A, { c, m: 4, d: .1, p: [0, 0, 0], r: [0, 0, 150], name: 'Rygg, vikt på mitten' }).to(4, 1.6, { d: 1.3 });
      [[A, -1], [V, 1]].forEach(([nd, k]) => { const bx = (u, v, z0, z1) => nd.box(Math.min(k * u, k * v), Math.max(k * u, k * v), y - 3, y, z0, z1, b.M.back); bx(.6, o.w / 2 - 66, 1, o.h - 1); bx(o.w / 2 - 66, o.w / 2 - 1, 1, o.h - 86); });
    }
    else back(b, S, o, { m: 4, o: 1.2, d: 2, f: [0, 0, 860] });
    const y0 = -o.d / 2, y1 = o.d / 2, x = o.w / 2, z = o.h;
    /* skenor av plåt: platta + nedvikt kant, vilar på sidornas överkant */
    const rail = (ya, yb, q, lip) => { const nd = b.node(S, Object.assign({ c: [0, (ya + yb) / 2, z + 1], name: 'Metallskena', art: o.railArt }, q)); nd.box(-x + 2, x - 2, ya, yb, z, z + 2, b.H.metal).box(-x + T + 2, x - T - 2, lip, lip + 2, z - 20, z, b.H.metal); for (const s of [-1, 1]) nd.dot(s * (x - 9), (ya + yb) / 2, z + 2.2, 5); nd.dot(-o.w / 5, (ya + yb) / 2, z + 2.2, 6).dot(o.w / 5, (ya + yb) / 2, z + 2.2, 6); return nd; };
    if (o.split) {   // smal skena på högkant med öron som vilar på sidorna, samma skena bak och fram
      const smal = (yk, k, q) => { const n = b.node(S, Object.assign({ c: [0, yk, z - 10], name: 'Metallskena, smal', art: '141160' }, q)), Y = (u, v) => [Math.min(yk + k * u, yk + k * v), Math.max(yk + k * u, yk + k * v)]; n.box(-x + T + 2, x - T - 2, ...Y(0, 2), z - 24, z, b.H.metal).box(-x + T + 2, x - T - 2, ...Y(0, 14), z, z + 2, b.H.metal); for (const s of [-1, 1]) n.box(Math.min(s * x, s * (x - T - 4)), Math.max(s * x, s * (x - T - 4)), ...Y(2, 26), z, z + 2, b.H.metal); for (let i = -4; i <= 4; i++) if (i) n.box(i * 66 - 23, i * 66 + 23, ...Y(-.5, 0), z - 17, z - 8, b.H.dark, true); return n; };
      const B2 = smal(y1 - 4, -1, { m: 5, f: [0, 0, 220], d: 1 }), F2 = smal(y0 + 2, 1, { m: 6, f: [0, -160, 330], fr: [0, 0, 0], p: [0, -120, 170], d: .8 }); F2.to(6, 2.8, { d: 1 });
      [-15, 15].forEach((cx, i) => b.node(F2, { c: [cx, y0 + 2, z - 12], m: 6, o: 1.1 + i * .8, d: .7, f: [0, -130, 0], name: 'Mjuk tass, bara till häll', art: '109398' }).cyl(9, 4, cx, y0, z - 12, 'y', b.H.plast).cyl(6, 3, cx, y0 - 3, z - 12, 'y', b.H.plast));
      [-1, 1].forEach((s, i) => { b.put(S, 'tra', [s * (x - 9), y1 - 18, z + 2], [0, 0, -1], { m: 5, o: 1.3 + i * .8, d: .9, tool: 'skruv', art: '10035574' }); b.put(S, 'tra', [s * (x - 9), y0 + 16, z + 2], [0, 0, -1], { m: 6, o: 4 + i * .8, d: .9, tool: 'skruv', art: '10035574' }); });
    } else {
    const F = rail(y0 + 2, y0 + 42, { m: 5, f: [0, -160, 190], d: .8 }, y0 + 2); F.to(6, 0, { d: 1 }); F.keys[0].p.set(0, -160, 190);
    const K = o.clips; for (let i = 0; i < K; i++) { const cx = (i - (K - 1) / 2) * o.w / (K + .6), c = b.node(F, { c: [cx, y0 + 6, z - 10], m: 5, o: .9 + i * .7, d: .8, f: [0, 0, -110], name: 'Plastclips', art: '124528' }); c.box(cx - 20, cx + 20, y0 - 1, y0 + 8, z - 26, z - 2, b.H.plast).box(cx - 20, cx + 20, y0 + 8, y0 + 13, z - 40, z - 6, b.H.plast); }
    rail(y1 - 54, y1 - 8, { m: 6, o: .6, f: [0, 0, 190] }, y1 - 12);
    let i = 0; for (const ya of [y0 + 22, y1 - 31]) for (const s of [-1, 1]) b.put(S, 'tra', [s * (x - 9), ya, z + 2], [0, 0, -1], { m: 6, o: 1.8 + i++ * .6, d: .9, tool: 'skruv', art: '10035574' });
    }
    S.lay(7, 0, LAY_DOWN); nails(b, S, o.split ? Object.assign({ nh: 120 }, o) : o, 7, 8, 10); S.lay(9, 0, null);
    [-1, 1].forEach((s, j) => { bracket(b, S, s, o, { m: 9, o: 1.2 + j * 2.6, f: [-s * 90, -90, 0] }); brScrews(b, S, s, o, 9, 2 + j * 2.6); });
    S.q.x = null; L.q.x = [9]; R.q.x = [];
  }
  const baseM = o => [tTap(6, ', tre i varje sida längs underkanten'),
    ['Tryck ihop botten och sidor', `${o.split ? 'Vänd bottenskivan med det böjda urtaget bakåt, åt samma håll som sidornas spår. ' : ''}Slå i sex träpluggar i bottenskivans ändar. Res sidorna och tryck dem mot botten, så att tappar och pluggar går in samtidigt. Knacka med handen eller en gummiklubba, aldrig hammare direkt på skivan.`, Object.assign({ n: '6×', tool: 'Gummiklubba', view: [24, 30], li: 5 }, o.split ? { view: [24, 44], pin: [[[0, 270, 20], 'Urtaget bakåt']], tip: 'Urtaget ska finnas i både skåp 7 och skåp 9. De har samma stomme. Rör och kablar kan gå där.' } : {})],
    ['Lås med excentrar', 'Lägg stommen ner så att botten är åtkomlig. Tryck i de sex låsen med pilen mot kanten och vrid medurs ungefär ett halvt varv tills det tar emot. Då dras sidan in mot botten.', { n: '6×', tool: SM, view: [22, 26], w: 'Går ett lås trögt direkt är tappen inte helt i. Backa, tryck ihop skivorna och försök igen.' }],
    ...(o.split ? [['Vik ut ryggen och skjut ner den', 'Res stommen. Ryggen är en enda skiva som är vikt på mitten. Vik ut den och vänd de två små urtagen uppåt. Låt den glida ner i spåret i båda sidorna tills den bottnar.', { view: [32, 30], lens: false }],
      ['Skruva fast den bakre skenan', 'Lägg den smala skenan längst bak, med öronen på sidornas överkant. Skruva en skruv i varje ände.', { n: '2×', tool: SM, view: [26, 34], li: 0 }],
      ['Skruva fast den främre skenan', 'Till hällen, skåp 7: tryck först fast de två mjuka tassarna mitt på skenans framsida. Till diskhon, skåp 9: hoppa över tassarna. Lägg skenan längst fram och skruva en skruv i varje ände.', { n: '2×', tool: SM, view: [-14, 26], lens: [0, -305, 790, 60, -10, 12], l2: [.6, [382, -284, 800, 60, -14, 34]] }]]
    : [['Skjut ner ryggen i spåret', 'Res stommen. Låt ryggen glida ner uppifrån i spåret i båda sidorna tills den bottnar.', { view: [32, 30], lens: false }],
      ['Klicka fast clipsen på framskenan', `Tryck fast plastclipsen på den främre metallskenan tills de klickar. Ett ${o.w} mm brett skåp har ${o.clips} st.`, { n: o.clips + '×', view: [10, 24], lens: [0, -455, 975, 75, 30, 14] }],
      ['Skruva fast skenorna upptill', 'Lägg de två metallskenorna över stommen, clipsen framåt. Skruva en skruv i varje ände. Bänkskivan skruvas senare fast genom skenorna.', { n: '4×', tool: SM, view: [28, 36] }]]), tNail, tBlock(10),
    ['Skruva fast upphängningsbeslagen', 'Res stommen. Sätt ett beslag i varje övre hörn längst bak, med den vikta plåten mot ryggen. Tryck i tre skruvar och dra åt.', { n: '2 × 3', tool: SM, view: [-34, 34], at: [o.w === 800 ? 60 : 0, 180, 740], r: 330, lr: 60, li: 0, tip: 'Beslaget ska haka över skenan på väggen. Kontrollera att båda sitter lika högt.' }]];
  B.def('bas', { t: 'Bänkskåp', sub: 'Skåp 2, 6, 8, 12 och 13. Bilden visar 80 cm.', view: [28, 26], floor: 2.4, kit: kitBase('1–3'), src: ['AA-2230641-9', 'https://www.ikea.com/se/sv/assembly_instructions/metod-baenkskap-vit__AA-2230641-9-2.pdf'], m: baseM({ w: 800, clips: 3 }) }, b => base(b, { w: 800, d: 600, h: 800, clips: 3, railArt: '124523' }));
  B.def('hall', { t: 'Skåp för häll och diskho', sub: 'Skåp 7 (häll) och 9 (diskho). Samma stomme till båda, med ett böjt urtag längst bak i botten. Ryggen är vikt på mitten.', view: [28, 26], floor: 2.4, kit: [['6', 'Excentertapp', '112996'], ['6', 'Excenterlås', '113434'], ['6', 'Träplugg', '101351'], ['14', 'Beslagsskruv', '10046940'], ['6', 'Skruv till bänkskivan', '108530'], ['8', 'Skruv till skenorna och för att skruva ihop skåp', '10035574'], ['2', 'Metallskena, smal', '141160'], ['2', 'Upphängningsbeslag', '10049278'], ['2', 'Låsbricka', '124526'], ['2', 'Täckkåpa', '124518'], ['2', 'Vinklar till blindfront', '124535'], ['2', 'Mjuka tassar, bara till häll', '109398'], ['2', 'Plastkloss till ryggen', '10036383'], ['1', 'Påse med spik', '319503']], src: ['AA-2588989-1', 'https://www.ikea.com/se/sv/assembly_instructions/metod-baenkskap-f-inbyggda-vitvaror-diskho-vit__AA-2588989-1-2.pdf'], m: baseM({ w: 800, clips: 2, split: 1 }) }, b => base(b, { w: 800, d: 600, h: 800, clips: 2, split: 1, tapp: '112996' }));

  /* ---------- väggskåp och överskåp: stängda i båda ändar ---------- */
  function closed(b, o) {
    const S = shell(b, o), n = o.n, L = side(b, S, -1, o, flat(-1, o)).to(3, 2.2, { d: 1.4 }), R = side(b, S, 1, o, flat(1, o)).to(3, 2.2, { d: 1.4 }); let t = 0;
    for (const [P, s] of [[L, -1], [R, 1]]) for (const z of [9, o.h - 9]) { taps(b, P, s, o, z, n, 1, t); t += n * .42; }
    [[L, -1], [R, 1]].forEach(([P, s], j) => { bracket(b, P, s, o, { m: 2, o: j * 2.4, f: [-s * 130, 0, 0] }); brScrews(b, P, s, o, 2, .9 + j * 2.4); });
    const bot = panel(b, S, o, 0, { m: 3, f: [0, 0, 420], p: [0, 0, 300] }, 'Botten'); bot.to(3, 3, { d: 1 }); plugs(b, bot, o, 9, n, 3);
    S.lay(4, 0, LAY_UP); cams(b, S, o, 0, 1, n, 4, 1.3); S.lay(5, 0, null); back(b, S, o, { m: 5, o: 1.2, d: 1.8, f: [0, 0, o.h + 60] });
    const top = panel(b, S, o, o.h - T, { m: 6, o: 0, d: .01, f: [0, 0, 220], p: [0, 0, 220] }, 'Ovansida'); plugs(b, top, o, o.h - 9, n, 6); top.to(6, 2, { d: 1.2 });
    cams(b, S, o, o.h, -1, n, 7, 0); S.lay(8, 0, LAY_DOWN); nails(b, S, o, 8, 9, o.nail);
    if (o.grille) { S.lay(10, 0, null); const y = o.d / 2 - 40, g = b.node(S, { c: [0, y, T + 6], m: 10, o: 1.2, f: [0, -420, 60], name: 'Ventilationsgaller', art: '10116456' }); g.box(-o.w / 2 + T + 2, o.w / 2 - T - 2, y - 26, y + 26, T, T + 4, b.H.plast); for (let x = -o.w / 2 + 50; x < o.w / 2 - 40; x += 26) g.box(x, x + 4, y - 24, y + 24, T + 4, T + 12, b.H.grey, true); for (const [i, s] of [-1, 1].entries()) b.put(S, 'euro', [s * (o.w / 2 - 60), y - 20, T + 4], [0, 0, -1], { m: 10, o: 2.4 + i * .9, d: .9, tool: 'skruv', art: '10046940' }); L.q.x = [10]; }
  }
  const closedM = o => [tTap(o.n * 4, ', hälften vid underkanten och hälften vid överkanten'),
    ['Skruva fast upphängningsbeslagen', 'Sätt ett beslag i varje sidas övre bakre hörn medan sidorna ligger ner. Den vikta plåten ska stå rakt upp, bakåt. Tre skruvar i varje.', { n: '2 × 3', tool: SM, view: [0, 40], lr: 62, w: 'Kontrollera att beslaget sitter i änden som ska bli uppe. Sitter det i fel ände måste skåpet tas isär.' }],
    ['Tryck ihop botten och sidor', `Slå i ${o.n * 2} träpluggar i bottenskivan. Res sidorna och tryck dem mot botten.`, { n: o.n * 2 + '×', tool: 'Gummiklubba', view: [24, 28] }],
    ['Lås botten', `Lägg stommen ner och tryck i ${o.n * 2} lås underifrån. Vrid medurs tills det tar emot.`, { n: o.n * 2 + '×', tool: SM, view: [22, 26] }],
    ['Skjut ner ryggen i spåret', 'Res stommen och låt ryggen glida ner uppifrån. Den måste in före ovansidan, sedan går det inte.', { view: [32, 30], lens: false }],
    ['Lägg på ovansidan', `Slå i ${o.n * 2} träpluggar i ovansidans ändar och tryck ner den mellan sidorna, i liv med överkanten.`, { n: o.n * 2 + '×', tool: 'Gummiklubba', view: [28, 32] }],
    ['Lås ovansidan', `Tryck i ${o.n * 2} lås uppifrån och vrid åt. Nu bär stommen sig själv.`, { n: o.n * 2 + '×', tool: SM, view: [28, 40] }], tNail, tBlock(o.nail)];
  const kitW = (a, n) => [[a, 'Excentertapp', n === 2 ? '118331' : '112996'], [a, 'Excenterlås', '113434'], [a, 'Träplugg', '101351'], [n === 2 ? '6' : '8', 'Beslagsskruv', '10046940'], ['4', 'Skruv för att skruva ihop skåp', '10035574'], ['2', 'Upphängningsbeslag', '10049278'], ['2', 'Låsbricka', '124526'], ['2', 'Täckkåpa', '124518'], ['2', 'Plastkloss till ryggen', '10036383'], ['1', 'Påse med spik', '319503']];
  const grilleM = [['Skruva fast ventilationsgallret', 'Res skåpet och skruva fast gallret inne i skåpet, längst bak i botten. Där stiger varmluften från kyl, frys och ugn. Täck det aldrig.', { n: '2×', tool: SM, view: [-24, 38], lr: 48 }]];
  B.def('vagg', { t: 'Väggskåp', sub: 'Skåp 18, 20, 21 och 22. Bilden visar 80 cm.', view: [28, 24], floor: 2.4, kit: kitW('8', 2), src: ['AA-2238433-6', 'https://www.ikea.com/se/sv/assembly_instructions/metod-vaeggskap-vit__AA-2238433-6-2.pdf'], m: closedM({ n: 2, nail: 12 }) }, b => closed(b, { w: 800, d: 370, h: 800, n: 2, nail: 12 }));
  B.def('over', { t: 'Överskåp med ventilation', sub: 'Skåp 14 (60 cm högt), 15 och 16 (40 cm höga). Bilden visar 40 cm.', view: [28, 28], floor: 2, kit: kitW('12', 3).concat([['1', 'Ventilationsgaller', '10116456']]), src: ['AA-2238531-6', 'https://www.ikea.com/se/sv/assembly_instructions/metod-oeverskap-med-ventilation-vit__AA-2238531-6-2.pdf'], m: closedM({ n: 3, nail: 6 }).concat(grilleM) }, b => closed(b, { w: 600, d: 600, h: 400, n: 3, nail: 6, tapp: '112996', grille: 1 }));

  /* ---------- fläktskåp ---------- */
  B.def('flakt', { t: 'Fläktskåp', sub: 'Skåp 19. Det har mellanvägg och en hylla som skiljer fläkten från förvaringen.', view: [28, 22], floor: 2.4, src: ['AA-2358835-7', 'https://www.ikea.com/se/sv/assembly_instructions/metod-vaeggskap-f-inb-koeksflaekt-vit__AA-2358835-7-2.pdf'],
    kit: [['7', 'Excentertapp', '118331'], ['7', 'Excenterlås', '113434'], ['7', 'Träplugg', '101351'], ['4', 'Lång insexskruv', '100214'], ['1', 'Insexnyckel', '100001'], ['6', 'Beslagsskruv', '10046940'], ['2', 'Upphängningsbeslag', '10049278'], ['9', 'Hyllstöd och pluggar', '101532'], ['2', 'Plastkloss till ryggen', '10036383']],
    m: [['Beslag och tappar i sidorna', 'Lägg sidorna med insidan uppåt. Skruva fast ett upphängningsbeslag i varje övre bakre hörn och skruva i excentertapparna.', { n: '6 + 6', tool: SM, view: [0, 40], lr: 60, tip: 'Bestäm först om fläktröret ska gå till vänster eller höger. Mellanväggen vänds efter det.' }],
      ['Borra för fläkten i sidorna', 'Lägg fläktens pappersmall mot sidans framkant och bakre hålrad som häftet visar. Stick hål med syl och borra 5 mm hål, 15 mm djupt, i båda sidorna. Nu är det lätt att komma åt, när skåpet hänger är det trångt.', { n: '4×', tool: 'Syl, Borr 5 mm, Tejp på borren', view: [0, 40], lr: 70, w: 'Sidan är 18 mm tjock. Sätt tejp på borren vid 15 mm så att den inte går igenom.' }],
      ['Skruva mellanväggen i hyllan', 'Ställ mellanväggen på hyllan. Urtagen för röret ska möta varandra. Skruva med insexnyckel underifrån.', { n: '2×', tool: 'Insexnyckel', view: [26, 24], lr: 70 }],
      ['Res sidorna mot hyllan', 'Slå i pluggar i hyllans ändar. Tryck sidorna mot hyllan och vrid åt excentrarna.', { n: '4×', tool: SM, view: [26, 24] }],
      ['Lägg på ovansidan', 'Sätt pluggar i ovansidan och tryck ner den på sidor och mellanvägg. Lås med tre excentrar.', { n: '3×', tool: SM, view: [28, 34] }],
      ['Tejpa urtagen och skjut in ryggen', 'Sätt kantlisten på de sågade urtagen, så att fukt inte går in i skivan. Skjut in ryggen i spåret.', { view: [-30, 26], lens: false }],
      tNail, tBlock(11)] },
  b => {
    const o = { w: 800, d: 370, h: 800, tapp: '118331', nz: 300 }, S = shell(b, o), L = side(b, S, -1, o, flat(-1, o)).to(4, 1, { d: 1.3 }), R = side(b, S, 1, o, flat(1, o)).to(4, 1, { d: 1.3 }), zh = 300;
    [[L, -1], [R, 1]].forEach(([P, s], j) => { bracket(b, P, s, o, { m: 1, o: j * 2.2, f: [-s * 130, 0, 0] }); brScrews(b, P, s, o, 1, .7 + j * 2.2); taps(b, P, s, o, zh + 9, 2, 1, 4.6 + j); taps(b, P, s, o, 791, 1 + 1, 1, 6.6 + j); [[-100, 60], [60, 60]].forEach((p, i) => b.drill(P, [s * 382, p[0], p[1]], [s, 0, 0], { m: 2, o: (j * 2 + i) * 1.2, d: 1.3 })); });
    const H = b.node(S, { c: [0, 0, zh + 9], m: 3, f: [0, 0, 0], name: 'Hylla med urtag' }), M = b.node(S, { c: [120, 0, 545], m: 3, o: .5, f: [0, 0, 320], name: 'Mellanvägg med urtag' });
    H.box(-382, 382, -185, 30, zh, zh + 18).box(-382, -230, 30, 182, zh, zh + 18).box(-60, 382, 30, 182, zh, zh + 18); M.box(111, 129, -165, 182, zh + 18, 782);
    [-90, 100].forEach((y, i) => b.put(S, 'konf', [120, y, zh], [0, 0, 1], { m: 3, o: 1.8 + i * 1.2, d: 1.2, tool: 'insex', art: '100214', app: 110 }));
    let i = 0; for (const s of [-1, 1]) ys(o, 2).forEach(y => { b.put(H, 'plugg', [s * 382, y + 32, zh + 9], [-s, 0, 0], { m: 4, o: i * .2, d: .6 }); b.put(S, 'exc', [s * 348, y, zh], [0, 0, 1], { m: 4, o: 2.6 + i++ * .6, d: 1, tool: 'skruv', art: '113434' }); });
    const top = panel(b, S, o, 782, { m: 5, f: [0, 0, 240], d: 1.3 }, 'Ovansida'); [[-348, -125], [348, -125], [348, 115]].forEach((p, j) => b.put(S, 'exc', [p[0], p[1], 800], [0, 0, -1], { m: 5, o: 1.6 + j * .7, d: 1, tool: 'skruv', art: '113434' }));
    const tp = b.node(S, { c: [-145, 30, zh + 9], m: 6, f: [0, 200, 0], name: 'Kantlist' }); tp.box(-230, -60, 30, 31, zh, zh + 18, b.H.dark).box(-230, -229, 30, 182, zh, zh + 18, b.H.dark).box(-61, -60, 30, 182, zh, zh + 18, b.H.dark);
    back(b, S, o, { m: 6, o: 1.2, d: 1.6, f: [0, 0, -520] }, zh, 800); S.lay(7, 0, LAY_DOWN); nails(b, S, o, 7, 8, 11);
  });

  /* ---------- högskåp, byggs liggande på ena sidan ---------- */
  B.def('hog', { t: 'Högskåp för ugn och mikro', sub: 'Skåp 3. Var två hela tiden, den färdiga stommen väger runt 50 kg.', view: [22, 30], floor: 3.4, src: ['AA-2584878-1', 'https://www.ikea.com/se/sv/assembly_instructions/metod-hoegskap-foer-inbyggda-vitvaror-vit__AA-2584878-1-2.pdf'],
    kit: [['12', 'Excentertapp', '112996'], ['12', 'Excenterlås', '113434'], ['12', 'Träplugg', '101351'], ['10', 'Beslagsskruv', '10046940'], ['6', 'Hyllstöd', '10055570'], ['4', 'Skruv för att skruva ihop skåp', '10035574'], ['2', 'Upphängningsbeslag', '10049278'], ['2', 'Ventilationsgaller', '10116456'], ['2', 'Plastkloss till ryggen', '10036383']],
    m: [['Tappar och beslag i sidorna', 'Lägg båda sidorna med insidan uppåt. Skruva i tolv excentertappar, tre i varje ände, och ett upphängningsbeslag i varje övre bakre hörn.', { n: '12 + 6', tool: SM, view: [8, 44], lr: 48, l2: [.66, 7, 44] }],
      ['Ställ botten och ovansida på första sidan', 'Slå i pluggarna och tryck botten och ovansidan mot den liggande sidan. Lås med sex excentrar.', { n: '6×', tool: SM, view: [22, 32], li: 1 }],
      ['Skjut in de två ryggbitarna', 'Ryggen är delad. Skjut in den ena biten uppifrån vid botten och den andra vid ovansidan. Mitt på lämnas en öppning för luft och kablar.', { n: '2×', view: [-24, 34], lens: false }],
      ['Lägg på andra sidan', 'Sätt sex pluggar i kanterna. Sänk ner den andra sidan, en person i varje ände, så att alla tappar går in samtidigt. Lås med sex excentrar.', { n: '6×', tool: SM, view: [22, 32] }],
      ['Spika hörn för hörn i rät vinkel', 'Vänd skåpet så att det ligger på framsidan. Känn med vinkelhake och spika ett hörn i taget.', { n: '3×', tool: 'Hammare, Vinkelhake', view: [60, 34], lr: 26, w: 'Vänd det två personer. Skåpet är vekt innan ryggen är spikad.' }],
      ['Klossar och resten av spikarna', 'Slå fast plastklossarna i de nedre hörnen och spika hela vägen runt ryggen.', { n: '2 + 23×', tool: 'Hammare', view: [60, 34], lr: 25 }]] },
  b => {
    /* skåpet ligger: sin höjd längs -x i världen (roten vriden), vänster sida underst */
    const o = { w: 600, d: 600, h: 2200, tapp: '112996' }, S = b.node(null, { c: [0, 0, 1100], name: 'Stomme', quiet: true, p: [0, 0, 300 - 1100], r: [0, -90, 0] });
    const L = side(b, S, -1, o, {}), R = side(b, S, 1, o, { p: [-591, -760, 0], r: [0, 180, 0] }); R.to(4, .8, { p: [320, 0, 0], d: 1.2 }).to(4, 2, { d: 1.2 });
    [[L, -1], [R, 1]].forEach(([P, s], j) => { taps(b, P, s, o, 9, 3, 1, j * 1.6); taps(b, P, s, o, 2191, 3, 1, 3.2 + j * 1.6); bracket(b, P, s, o, { m: 1, o: 6.4 + j * 1.4, d: .8, f: [-s * 130, 0, 0] }); brScrews(b, P, s, o, 1, 7 + j * 1.4); });
    [[0, 1, 0, 'Botten'], [2182, -1, 2200, 'Ovansida']].forEach(([z, dz, zc, nm], j) => { const P = panel(b, S, o, z, { m: 2, o: j * .5, f: [420, 0, 0] }, nm); ys(o, 3).forEach((y, i) => { b.put(P, 'plugg', [-282, y + 32, z + 9], [1, 0, 0], { m: 2, o: .1 + i * .2, d: .6 }); b.put(S, 'exc', [-248, y, zc], [0, 0, dz], { m: 2, o: 1.9 + (j * 3 + i) * .6, d: 1, tool: 'skruv', art: '113434' }); b.put(P, 'plugg', [282, y + 32, z + 9], [-1, 0, 0], { m: 4, o: i * .2, d: .6 }); b.put(S, 'exc', [248, y, zc], [0, 0, dz], { m: 4, o: 3.4 + (j * 3 + i) * .6, d: 1, tool: 'skruv', art: '113434' }); }); });
    back(b, S, o, { m: 3, f: [620, 0, 0], d: 1.4 }, 0, 1020); back(b, S, o, { m: 3, o: 1.2, f: [620, 0, 0], d: 1.4 }, 1240, 2200);
    /* vänd på framsidan: ryggen upp */
    S.to(5, 0, { p: [0, 0, 302 - 1100], r: [90, 0, 0], d: 1.6, quiet: true }); nails(b, S, o, 5, 6, 23);
  });
  Object.assign(B.lib, { base, baseM, closed, closedM, grilleM });   // skåpfilmerna bygger samma stommar i andra mått
})();
