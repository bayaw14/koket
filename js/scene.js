/* 3D-modellen av köket.
   Alla mått i millimeter och i samma koordinatsystem som IKEA:s köksplanerare:
   x = längs långsidan (vänster → höger), y = in mot långsidans vägg, z = upp från golvet. */
var Kitchen = (function () {
  const ROOM = { x0: -1836, x1: 1604, yBack: 1876, yOpen: -3012, yEnd: -5217, h: 2380 };
  const parts = [];      // allt som monteras
  const openers = [];    // luckor och lådor som kan öppnas
  const tags = [];       // skåpnummer
  const walls = [];      // väggar som göms när kameran står utanför
  const M = {};
  let root, hot, edge, ghost, ghostEdge;

  /* ---------- material ---------- */
  function canvasTex(size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    return t;
  }
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function materials() {
    const r = rng(7);
    /* sömlöst brus i flera skalor, 0–1 */
    const noise = (n, seed) => { const q = rng(seed), g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = q(); return (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), G = (i, k) => g[((k % n + n) % n) * n + (i % n + n) % n]; return (G(a, b) * (1 - s) + G(a + 1, b) * s) * (1 - t) + (G(a, b + 1) * (1 - s) + G(a + 1, b + 1) * s) * t; }; };
    const pixels = (g, s, f) => { const d = g.createImageData(s, s), p = d.data; for (let y = 0, i = 0; y < s; y++) for (let x = 0; x < s; x++, i += 4) { const c = f(x / s, y / s); p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255; } g.putImageData(d, 0, 0); };
    /* gråbeige sten: mjuka moln, fina korn och några ljusa ådror */
    const nz = [6, 13, 31, 78, 190].map((n, i) => [n, noise(n, 11 + i * 7)]);
    const stone = canvasTex(512, (g, s) => pixels(g, s, (x, y) => { const v = nz.map(([n, f]) => f(x * n, y * n)), cloud = v[0] * .4 + v[1] * .35 + v[2] * .25, vein = Math.max(0, 1 - Math.abs(cloud - .5) * 26) * v[1], k = .72 + cloud * .42 + (v[3] - .5) * .13 + (v[4] - .5) * .16 + vein * .1; return [157 * k + 2, 146 * k, 130 * k]; }));
    /* ekgolv: 2,4 m stort mönster, brädor på 150 mm med skarvar på slumpade ställen */
    const planks = [], PR = 16; for (let i = 0; i < PR; i++) { const a = r(), b = .38 + r() * .24; [[a, a + b], [a + b, a + 1]].forEach(q => planks.push({ i, a: q[0], b: q[1], l: r(), h: r(), k: r() * 90 })); }
    const gn = noise(256, 91), gm = noise(64, 47), PS = 1024;
    const plank = (x, y) => { const i = Math.min(PR - 1, Math.floor(y * PR)); return planks.find(p => p.i === i && ((x >= p.a && x < p.b) || (x + 1 >= p.a && x + 1 < p.b))); };
    const grain = (p, x, y) => { const w = gm(x * 5 + p.k, y * 64 + p.k) * 1.6; return gn(x * 14 + p.k, y * 256 * 1.3 + w * 5) * .55 + gn(x * 40 + p.k, y * 256 * 3 + p.k) * .45; };
    const joint = (p, x, y) => { const v = (y * PR) % 1, u = x < p.a ? x + 1 : x; return Math.min(v, 1 - v) < .012 || Math.min(u - p.a, p.b - u) < .0007; };
    const wood = canvasTex(PS, (g, s) => pixels(g, s, (x, y) => { const p = plank(x, y), k = (joint(p, x, y) ? .5 : 1) * (.9 + p.l * .13 + (grain(p, x, y) - .5) * .2); return [203 * k, (163 + p.h * 6) * k, (117 + p.h * 9) * k]; }));
    const woodBump = canvasTex(PS, (g, s) => pixels(g, s, (x, y) => { const p = plank(x, y), v = joint(p, x, y) ? 0 : 175 + grain(p, x, y) * 70; return [v, v, v]; }));
    /* hyvlad regel */
    const pine = canvasTex(256, (g, s) => pixels(g, s, (x, y) => { const k = .9 + gn(x * 6, y * 60) * .18; return [214 * k, 172 * k, 118 * k]; }));
    const lin = c => new THREE.Color(c).convertSRGBToLinear();
    const S = (c, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .75, metalness: 0, envMapIntensity: .3 }, o)); m.color.copy(lin(c)); m.emissive.convertSRGBToLinear(); return m; };
    M.stoneTex = stone;
    M.stone = S('#ffffff', { map: stone, roughness: .38 });
    M.floor = S('#ffffff', { map: wood, bumpMap: woodBump, bumpScale: .0012, roughness: .5 });
    M.wall = S('#e9e7e2', { roughness: .95 });
    M.trim = S('#f7f6f3');
    M.white = S('#f1f0ec', { roughness: .48 });
    M.back = S('#dfddd6');
    M.front = S('#b3a68f', { roughness: .46 });
    M.steel = S('#c3c6c8', { roughness: .32, metalness: .75 });
    M.chrome = S('#dfe2e4', { roughness: .16, metalness: .9 });
    M.zinc = S('#a9b0b5', { roughness: .4, metalness: .6 });
    M.fridge = S('#a7aaab', { roughness: .4, metalness: .45 });
    M.black = S('#121315', { roughness: .1, metalness: 0 });
    M.dark = S('#3a3b3d');
    M.plastic = S('#2d2f31');
    M.wood = S('#ffffff', { map: pine, roughness: .8 });
    M.bin = S('#a9adad');
    M.mat = S('#8f9291');
    M.glass = S('#dfeef2', { transparent: true, opacity: .32, roughness: .1 });
    M.window = S('#cfe6f2', { transparent: true, opacity: .4, roughness: .1 });
    M.led = S('#fff3d6', { emissive: '#ffdf9e', emissiveIntensity: 1 });
    M.duct = S('#c9ccce', { roughness: .35, metalness: .7 });
    M.water = S('#1d6fd8'); M.power = S('#e23b2e'); M.air = S('#23a4a0');
    M.level = S('#f0c419');
    [M.steel, M.chrome, M.zinc, M.fridge, M.duct].forEach(m => { m.envMapIntensity = 1; }); M.black.envMapIntensity = .32;
    edge = new THREE.LineBasicMaterial({ color: lin('#3d372d'), transparent: true, opacity: .3 });
    hot = new THREE.LineBasicMaterial({ color: lin('#0a4bd6') });
    ghost = new THREE.MeshBasicMaterial({ color: lin('#0a4bd6'), transparent: true, opacity: .035, depthWrite: false });
    ghostEdge = new THREE.LineBasicMaterial({ color: lin('#0a4bd6'), transparent: true, opacity: .16 });
  }

  /* ---------- byggklossar ---------- */
  function mesh(parent, geo, mat, x, y, z, noEdge) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true;
    if (!noEdge) { const e = new THREE.LineSegments(lines(geo), edge); m.add(e); m.userData.edge = e; }
    m.userData.mat = mat; parent.add(m); return m;
  }
  /* block med lätt rundade kanter: sex plana sidor, tolv smala fasningar och åtta hörn på 24 punkter.
     Normalerna delas med sidorna, så fasningen skuggas som en radie. uv är i meter / 2,4 */
  function block(w, d, h, rad) {
    const S = [w / 2, d / 2, h / 2], r = Math.min(rad, Math.min(w, d, h) * .22), g = new THREE.BufferGeometry(), P = [], N = [], U = [], I = [], id = {};
    if (Math.min(w, d, h) < .01) return new THREE.BoxGeometry(w, d, h);
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const b = (a + 1) % 3, c = (a + 2) % 3, p = [0, 0, 0], n = [0, 0, 0], k = [0, 0, 0]; p[a] = s * S[a]; p[b] = u * (S[b] - r); p[c] = v * (S[c] - r); n[a] = s; k[a] = s; k[b] = u; k[c] = v;
      id[a + ':' + k] = P.length / 3; P.push(...p); N.push(...n); const long = S[b] >= S[c] ? [b, c] : [c, b]; U.push(p[long[0]] / 2400, p[long[1]] / 2400);
    }
    const tri = (a, b, c) => { const q = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = q(a), B = q(b), D = q(c), e = B.map((x, i) => x - A[i]), f = D.map((x, i) => x - A[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; n[0] * (A[0] + B[0] + D[0]) + n[1] * (A[1] + B[1] + D[1]) + n[2] * (A[2] + B[2] + D[2]) < 0 ? I.push(a, c, b) : I.push(a, b, c); };
    const at = (a, k) => id[a + ':' + k], K = (a, s, u, v) => { const k = [0, 0, 0]; k[a] = s; k[(a + 1) % 3] = u; k[(a + 2) % 3] = v; return k; };
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3;
      for (const s of [-1, 1]) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(a, K(a, s, u, v))); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
      for (const s of [-1, 1]) for (const u of [-1, 1]) { const k0 = K(a, s, u, -1), k1 = K(a, s, u, 1); tri(at(a, k0), at(b, k0), at(b, k1)); tri(at(a, k0), at(b, k1), at(a, k1)); }
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const k = [x, y, z]; tri(at(0, k), at(1, k), at(2, k)); }
    g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const [X, Y, Z] = S.map(x => x + .3), L = []; for (const i of [-1, 1]) for (const j of [-1, 1]) L.push(-X, i * Y, j * Z, X, i * Y, j * Z, i * X, -Y, j * Z, i * X, Y, j * Z, i * X, j * Y, -Z, i * X, j * Y, Z);
    g.userData.lines = L; return g;
  }
  const lines = geo => { if (!geo.userData.lines) return new THREE.EdgesGeometry(geo, 30); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(geo.userData.lines, 3)); return g; };
  function box(parent, x0, x1, y0, y1, z0, z1, mat, noEdge) {
    const geo = block(x1 - x0, y1 - y0, z1 - z0, mat === M.front ? 2.6 : 1.3);
    if (mat === M.stone) {   // stenmönstret räknas i mm från samma punkt, så att det fortsätter mellan bitarna
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      for (let i = 0; i < P.count; i++) { const q = [P.getX(i) + c[0], P.getY(i) + c[1], P.getZ(i) + c[2]]; Math.abs(N.getZ(i)) > .5 ? U.setXY(i, q[0], q[1]) : Math.abs(N.getY(i)) > .5 ? U.setXY(i, q[0], q[2]) : U.setXY(i, q[1], q[2]); }
    }
    return mesh(parent, geo, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, noEdge);
  }
  function cyl(parent, r, h, mat, x, y, z, axis, r2) {      // axis: 'z' (stående), 'x' eller 'y'
    const g = new THREE.CylinderGeometry(r2 || r, r, h, 24);
    if (axis === 'x') g.rotateZ(Math.PI / 2); else if (axis !== 'y') g.rotateX(Math.PI / 2);
    return mesh(parent, g, mat, x, y, z, true);
  }
  function tube(parent, pts, r, mat) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .3);
    return mesh(parent, new THREE.TubeGeometry(c, 48, r, 14), mat, 0, 0, 0, true);
  }
  /* En del som monteras i ett visst steg.
     s = steg, o = ordning i steget, f = var den kommer ifrån, u = sista steg den syns, name/art/size/nr = info vid klick */
  function part(parent, q) {
    const g = new THREE.Group(); parent.add(g);
    g.userData = Object.assign({ o: 0, f: [0, -600, 0] }, q); parts.push(g); return g;
  }
  function cab(x, y, rot, nr, tagZ, front) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; root.add(g); g.userData.nr = nr;
    if (nr) tags.push({ nr, g, z: tagZ, y: front });
    return g;
  }
  const T = 18;
  function baseFrame(p, w, z0, h, open) {
    const a = -w / 2, b = w / 2;
    box(p, a, a + T, -300, 297, z0, z0 + h, M.white); box(p, b - T, b, -300, 297, z0, z0 + h, M.white);
    box(p, a + T, b - T, -300, 297, z0, z0 + T, M.white);
    box(p, a + 1, b - 1, 297, 300, z0, z0 + h, M.back);
    if (!open) { box(p, a + T, b - T, -298, -256, z0 + h - 3, z0 + h, M.zinc); box(p, a + T, b - T, 246, 292, z0 + h - 3, z0 + h, M.zinc); }
    else box(p, a + T, b - T, -300, -285, z0 + h - 40, z0 + h, M.zinc);
  }
  function closedFrame(p, w, d, z0, h) {
    const a = -w / 2, b = w / 2, y0 = -d / 2, y1 = d / 2;
    box(p, a, a + T, y0, y1 - 3, z0, z0 + h, M.white); box(p, b - T, b, y0, y1 - 3, z0, z0 + h, M.white);
    box(p, a + T, b - T, y0, y1 - 3, z0, z0 + T, M.white); box(p, a + T, b - T, y0, y1 - 3, z0 + h - T, z0 + h, M.white);
    box(p, a + 1, b - 1, y1 - 3, y1, z0, z0 + h, M.back);
  }
  /* ben under ett skåp. Skåp i samma rad delar på benen i skarven: bd i plan.js = vänstra benen sitter på grannen, c.nr någons bd = högra benen står i skarven */
  function legs(p, w, nr, gap) {
    const X = []; if (!SKAP.find(c => c.nr === nr).bd) X.push(-w / 2 + 55); X.push(SKAP.some(c => c.bd === nr) ? w / 2 + (gap || 0) / 2 : w / 2 - 55);
    for (const x of X) for (const y of [-170, 200]) { cyl(p, 21, 66, M.plastic, x, y, 47); cyl(p, 24, 14, M.plastic, x, y, 7); }
  }
  function barHandle(p, x, z, y) { box(p, x - 63, x + 63, y - 29, y - 21, z - 5.5, z + 5.5, M.chrome); box(p, x - 58, x - 50, y - 21, y, z - 4, z + 4, M.chrome, true); box(p, x + 50, x + 58, y - 21, y, z - 4, z + 4, M.chrome, true); }
  function knob(p, x, z, y) { cyl(p, 6, 20, M.chrome, x, y - 10, z, 'y'); box(p, x - 5.5, x + 5.5, y - 29, y - 20, z - 17, z + 17, M.chrome); }

  /* Låda: lådkorg, glassida och front (steg 25) och handtag (29) som alla glider tillsammans */
  function drawer(g, w, zF, hF, q) {
    const slide = new THREE.Group(); g.add(slide); openers.push({ g: slide, kind: 'drawer', out: (q.depth || 532) * .78, nr: g.userData.nr });
    const nr = g.userData.nr, W = w - 36, d = q.depth || 532, z = zF + 22, h = q.h, y0 = -298;
    const b = part(slide, { s: 25, o: q.o, f: [0, -760, 0], name: q.name, art: q.art, size: q.size, nr });
    box(b, -W / 2, W / 2, y0, y0 + d, z, z + 14, M.white);
    box(b, -W / 2, -W / 2 + 13, y0, y0 + d, z, z + h, M.white); box(b, W / 2 - 13, W / 2, y0, y0 + d, z, z + h, M.white);
    box(b, -W / 2 + 13, W / 2 - 13, y0 + d - 14, y0 + d, z, z + h, M.white);
    if (q.mat) { const m = part(slide, { s: 26, o: q.o, f: [0, 0, 420], name: 'UPPDATERA lådmatta', art: q.mat, nr }); box(m, -W / 2 + 16, W / 2 - 16, y0 + 6, y0 + d - 30, z + 14, z + 18, M.mat); }
    if (q.tray) {
      const m = part(slide, { s: 26, o: q.o, f: [0, 0, 420], name: 'UPPDATERA bestick- och redskapslåda', art: '10460020 / 50460018', nr });
      const n = w > 700 ? 7 : 5, iw = (W - 34) / n; box(m, -W / 2 + 17, W / 2 - 17, y0 + 8, y0 + d - 22, z + 14, z + 18, M.trim);
      for (let i = 0; i <= n; i++) box(m, -W / 2 + 15 + i * iw, -W / 2 + 19 + i * iw, y0 + 8, y0 + d - 22, z + 18, z + 58, M.trim);
    }
    if (q.bins) {
      const m = part(slide, { s: 26, o: q.o, f: [0, 0, 520], name: 'HÅLLBAR källsortering, 5 kärl i stödram', art: '60422870 m.fl.', nr });
      box(m, -W / 2 + 16, W / 2 - 16, y0 + 5, y0 + d - 20, z + 90, z + 98, M.trim);
      [[-355, -100, 0, 205], [-355, -100, 215, 420], [-85, 170, 0, 205], [-85, 170, 215, 420], [185, 350, 0, 200]].forEach(a => { box(m, a[0], a[1], y0 + 8 + a[2], y0 + 8 + a[3], z + 16, z + (a[0] > 180 ? 187 : 330), M.bin); });
    }
    if (q.glass) {
      const m = part(slide, { s: 25, o: q.o, f: [0, -760, 0], name: 'MAXIMERA påbyggnadssida i glas', art: q.glass, nr });
      for (const x of [-W / 2 + 3, W / 2 - 9]) box(m, x, x + 6, y0 + 8, y0 + d - 12, z + h, z + h + q.gh, M.glass);
    }
    if (q.inner) {
      const f = part(slide, { s: 25, o: q.o, f: [0, -900, 0], name: 'UTRUSTA lådfront, låg (innerlåda)', art: '40204651', size: '60 cm', nr });
      box(f, -W / 2 + 5, W / 2 - 5, y0 - 14, y0, z, z + 79, M.white);
    } else {
      const f = part(slide, { s: 25, o: q.o, f: [0, -760, 0], name: 'HAVSTORP lådfront, beige', art: q.front, size: `${w / 10}x${hF / 10} cm`, nr });
      box(f, -w / 2 + 1.5, w / 2 - 1.5, -318, -302, zF + 1.5, zF + hF - 1.5, M.front);
      const k = part(slide, { s: 29, o: q.ho || q.o, f: [0, -240, 0], name: 'STJÄRNHOV handtag, förkromad', art: '60609622', size: '126 mm', nr });
      barHandle(k, 0, zF + hF - 38, -318);
    }
  }
  /* Lucka på gångjärn. hinge: -1 = gångjärn till vänster, 1 = till höger */
  function door(g, x0, x1, yF, z0, z1, hinge, q) {
    const piv = new THREE.Group(), hx = hinge < 0 ? x0 : x1; piv.position.set(hx, yF, 0); g.add(piv);
    openers.push({ g: piv, kind: 'door', sign: hinge, nr: g.userData.nr });
    const nr = g.userData.nr, a = x0 - hx + 1.5, b = x1 - hx - 1.5;
    const d = part(piv, { s: 28, o: q.o, f: [0, -520, 0], name: 'HAVSTORP lucka, beige', art: q.art, size: `${(x1 - x0) / 10}x${(z1 - z0) / 10} cm`, nr });
    box(d, a, b, -18, -2, z0 + 1.5, z1 - 1.5, M.front);
    const hz = z1 - z0 > 500 ? [z0 + 110, z1 - 110] : [z0 + 90, z1 - 90];
    const hg = part(g, { s: 28, o: Math.max(0, q.o - .5), f: [0, -300, 0], name: 'UTRUSTA gångjärn med dämpare', art: '80524882', size: '110°', nr });
    hz.forEach(z => { const i = hinge < 0 ? 1 : -1; box(hg, hx + i * 18, hx + i * 30, yF + 8, yF + 62, z - 9, z + 9, M.steel); });
    const k = part(piv, { s: 29, o: q.o, f: [0, -240, 0], name: q.knobName || 'STJÄRNHOV knopp, förkromad', art: q.knobArt || '90609625', size: '34 mm', nr });
    knob(k, hinge < 0 ? b - 32 : a + 32, z0 + 42, -18);
  }

  /* ---------- rummet ---------- */
  function room() {
    const R = ROOM, H = R.h, d = 150;
    const fg = new THREE.PlaneGeometry(1, 1);
    function floor(x0, x1, y0, y1) {
      const m = M.floor.clone(); m.map = M.floor.map.clone(); m.map.needsUpdate = true; m.map.repeat.set((x1 - x0) / 2400, (y1 - y0) / 2400); m.bumpMap = M.floor.bumpMap.clone(); m.bumpMap.needsUpdate = true; m.bumpMap.repeat.copy(m.map.repeat);
      const p = new THREE.Mesh(fg, m); p.scale.set(x1 - x0, y1 - y0, 1); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); p.receiveShadow = true; root.add(p);
    }
    floor(R.x0, R.x1, R.yEnd, R.yBack); floor(-3849, R.x0, R.yEnd, -2264);
    const wall = (axis, side) => { const g = new THREE.Group(); root.add(g); walls.push({ g, axis, side }); return g; };
    const W = (g, a) => { const m = box(g, ...a, M.wall); m.castShadow = false; };
    let g = wall('y', R.yBack); W(g, [R.x0 - d, R.x1 + d, R.yBack, R.yBack + d, 0, H]);
    // höger vägg: dörr 1100 mm och fönster 2350 mm
    g = wall('x', R.x1); const x0 = R.x1, x1 = R.x1 + d;
    W(g, [x0, x1, 1266, R.yBack, 0, H]); W(g, [x0, x1, 166, 1266, 2100, H]); W(g, [x0, x1, -514, 166, 0, H]);
    W(g, [x0, x1, -2864, -514, 0, 900]); W(g, [x0, x1, -2864, -514, 2100, H]); W(g, [x0, x1, R.yEnd, -2864, 0, H]);
    box(g, x0 + 50, x0 + 90, 226, 1206, 0, 2060, M.trim); for (const a of [[166, 226, 0, 2100], [1206, 1266, 0, 2100], [226, 1206, 2060, 2100]]) box(g, x0 - 8, x1, a[0], a[1], a[2], a[3], M.trim);
    cyl(g, 8, 110, M.steel, x0 + 20, 320, 1040, 'y');
    box(g, x0 + 60, x0 + 70, -2804, -574, 960, 2040, M.window, true);
    for (const a of [[-2864, -2804, 900, 2100], [-574, -514, 900, 2100], [-1719, -1659, 900, 2100]]) box(g, x0 + 20, x0 + 100, a[0], a[1], a[2], a[3], M.trim);
    for (const a of [[900, 960], [2040, 2100]]) box(g, x0 + 20, x0 + 100, -2864, -514, a[0], a[1], M.trim);
    // vänster vägg: dörr 810 mm
    g = wall('x', R.x0); const l1 = R.x0, l0 = R.x0 - d;
    W(g, [l0, l1, 1126, R.yBack, 0, H]); W(g, [l0, l1, 316, 1126, 2100, H]); W(g, [l0, l1, -2264, 316, 0, H]);
    box(g, l1 - 90, l1 - 50, 366, 1076, 0, 2060, M.trim); for (const a of [[316, 366, 0, 2100], [1076, 1126, 0, 2100], [366, 1076, 2060, 2100]]) box(g, l0, l1 + 8, a[0], a[1], a[2], a[3], M.trim);
    cyl(g, 8, 110, M.steel, l1 - 20, 1000, 1040, 'y'); box(g, l1, l1 + 14, 172 + 26, 252, 1400, 1480, M.trim);
  }

  /* ---------- steg 2–6: förberedelser ---------- */
  function prep() {
    const mark = (o, m, x, y, z, name) => { const p = part(root, { s: 2, u: 9, o, f: [0, 0, 260], name }); mesh(p, new THREE.SphereGeometry(38, 20, 14), m, x, y, z, true); return p; };
    mark(0, M.water, 534, 1850, 420, 'Vatten och avlopp till diskhon'); mark(1, M.power, 860, 1850, 300, 'Eluttag diskmaskin'); mark(2, M.power, -1066, 1850, 300, 'Elanslutning häll');
    mark(3, M.power, -700, 1850, 2330, 'El till fläkt och belysning'); const a = mark(4, M.air, -1066, 1850, 2240, 'Ventilationskanal'); a.children[0].scale.set(1.9, 1, 1.9);
    [-127, -727].forEach((y, i) => mark(5 + i, M.power, -1815, y, 1700, 'Eluttag kyl/frys')); mark(7, M.power, -1815, -1328, 1760, 'El till ugn och mikro');
    // uppritade skåp på väggen
    let o = 0; const line = new THREE.LineBasicMaterial({ color: new THREE.Color('#0a4bd6').convertSRGBToLinear() });
    const out = (pts) => { const p = part(root, { s: 3, u: 7, o: o++, f: [0, 0, 0] }); p.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(q => new THREE.Vector3(...q))), line)); };
    const bw = (x0, x1, z0, z1) => out([[x0, 1872, z0], [x1, 1872, z0], [x1, 1872, z1], [x0, 1872, z1]]);
    const lw = (y0, y1, z0, z1) => out([[-1832, y0, z0], [-1832, y1, z0], [-1832, y1, z1], [-1832, y0, z1]]);
    [[-1766, -1466], [-1466, -666], [-666, 134], [134, 934], [934, 1534]].forEach(a => { bw(a[0], a[1], 80, 882); bw(a[0], a[1], 1480, 2280); });
    lw(-2240, -1640, 80, 882); lw(-2240, -1640, 1680, 2280); lw(-1628, -1028, 80, 2280); lw(-1027, -427, 1880, 2280); lw(-427, 172, 1880, 2280);
    // upphängningsskenor: underkant 820 respektive 2220 mm
    const rail = (o, a, size) => { const p = part(root, { s: 4, o, f: a[5] === 'x' ? [500, 0, 0] : [0, -500, 0], name: 'METOD upphängningsskena', art: '60205664', size }); box(p, ...a.slice(0, 4), a[4], a[4] + 55, M.zinc); };
    rail(0, [-1766, 234, 1866, 1876, 820], '2000 mm'); rail(1, [234, 924, 1866, 1876, 820], '690 mm'); rail(2, [-1766, 234, 1866, 1876, 2220], '2000 mm'); rail(3, [234, 1524, 1866, 1876, 2220], '1290 mm');
    rail(4, [-1836, -1826, -2235, -1645, 820, 'x'], '590 mm'); rail(5, [-1836, -1826, -2235, -1645, 2220, 'x'], '590 mm'); rail(6, [-1836, -1826, -1623, 167, 2220, 'x'], '1790 mm');
    // verkstad: en stomme byggs på golvet
    const g = cab(-150, -3500, 0); const w = 800, a0 = -400, b0 = 400, z = 80, h = 802;
    const V = (o, f, name, fn, s) => fn(part(g, { s: s || 5, u: 6, o, f, name, nr: 'exempelstomme 80×60×80' }));
    V(0, [-520, 0, 0], 'Vänster sida', p => box(p, a0, a0 + T, -300, 297, z, z + h, M.white));
    V(1, [-220, 0, 0], 'Excentertappar i sidan', p => { for (const y of [-230, 0, 230]) cyl(p, 6, 34, M.zinc, a0 + 30, y, z + 9, 'x'); });
    V(2, [0, 0, -76], 'Botten', p => box(p, a0 + T, b0 - T, -300, 297, z, z + T, M.white));
    V(3, [0, 0, 420], 'Metallskenor fram och bak', p => { box(p, a0 + 1, b0 - 1, -298, -256, z + h, z + h + 2, M.zinc); box(p, a0 + 1, b0 - 1, 246, 292, z + h, z + h + 2, M.zinc); });
    V(4, [220, 0, 0], 'Excentertappar i sidan', p => { for (const y of [-230, 0, 230]) cyl(p, 6, 34, M.zinc, b0 - 30, y, z + 9, 'x'); });
    V(5, [520, 0, 0], 'Höger sida', p => box(p, b0 - T, b0, -300, 297, z, z + h, M.white));
    V(6, [0, 0, 300], 'Upphängningsbeslag i de bakre hörnen', p => { box(p, a0 + T, a0 + T + 40, 255, 297, z + h - 90, z + h - 22, M.zinc); box(p, b0 - T - 40, b0 - T, 255, 297, z + h - 90, z + h - 22, M.zinc); });
    V(7, [0, 620, 0], 'Rygg', p => box(p, a0 + 1, b0 - 1, 297, 300, z, z + h, M.back));
    let k = 0; for (const x of [a0 + 55, b0 - 55]) for (const y of [200, -170]) V(k++, [0, 0, -78], 'METOD ben, 8 cm', p => { cyl(p, 21, 66, M.plastic, x, y, 47); cyl(p, 24, 14, M.plastic, x, y, 7); }, 6);
  }

  /* ---------- långsidan ---------- */
  const BASE = [[6, -1616, 300], [7, -1066, 800], [8, -266, 800], [9, 534, 800]];
  function backRun() {
    const up = [[18, -1616, 300, '70417298'], [19, -1066, 800, '70547643'], [20, -266, 800, '70205526'], [21, 534, 800, '70205526'], [22, 1234, 600, '30205528']];
    const shelf = { 300: '30417342', 600: '10205614', 800: '10205609' }, led = { 300: '90528498', 600: '60528584', 800: '70528611' };
    let dn = 0;
    up.forEach(([nr, x, w, art], i) => {
      const g = cab(x, 1688, 0, nr, 1880, -210);
      closedFrame(part(g, { s: 7, o: i, f: [0, -700, 60], name: nr === 19 ? 'METOD väggskåp för inbyggd köksfläkt' : 'METOD väggskåp', art, size: `${w / 10}x37x80 cm`, nr }), w, 376, 1480, 800);
      if (nr !== 19) {
        [1745, 2010].forEach((z, j) => box(part(g, { s: 26, o: i + j * .5, f: [0, -420, 0], name: 'UTRUSTA hyllplan', art: shelf[w], size: `${w / 10}x37 cm`, nr }), -w / 2 + T, w / 2 - T, -165, 180, z, z + 18, M.white));
        box(part(g, { s: 27, o: i, f: [0, 0, -260], name: 'MITTLED ljuslist för köksbänk', art: led[w], size: `${w / 10} cm`, nr }), -w / 2 + 12, w / 2 - 12, -160, -139, 1466, 1480, M.led, true);
      }
      if (w === 800) { door(g, -400, 0, -188, 1480, 2280, -1, { o: dn++, art: '50475265' }); door(g, 0, 400, -188, 1480, 2280, 1, { o: dn++, art: '50475265' }); }
      else door(g, -w / 2, w / 2, -188, 1480, 2280, nr === 18 ? -1 : 1, { o: dn++, art: nr === 18 ? '80475259' : '90475273' });
      if (nr === 19) {
        const h = part(g, { s: 21, o: 1, f: [0, 0, -420], name: 'UNDERVERK inbyggd köksfläkt', art: '10393974', size: '80 cm', nr });
        box(h, -380, 380, -170, 178, 1484, 1724, M.steel); box(h, -399, 399, -186, 180, 1470, 1482, M.steel);
        for (const x of [-190, 190]) { box(h, x - 160, x + 160, -120, 130, 1465, 1470, M.zinc); }
        const du = part(g, { s: 21, o: 0, f: [0, 0, 300], name: 'NYTTIG TUB 150, fläktrör', art: '90250259', nr });
        tube(du, [[0, 20, 1724], [0, 20, 1900], [0, 40, 2100], [0, 40, 2378]], 75, M.duct);
        for (let z = 1760; z < 2370; z += 30) { const t = new THREE.Mesh(new THREE.TorusGeometry(75, 3, 6, 28), M.zinc); t.position.set(0, 20 + (z > 2000 ? 20 : z > 1900 ? (z - 1900) / 5 : 0), z); du.add(t); }
      }
    });
    BASE.forEach(([nr, x, w], i) => {
      const g = cab(x, 1576, 0, nr, 470, -322), open = nr === 7 || nr === 9;
      const f = part(g, { s: 8, o: i, f: [0, -900, 0], name: open ? 'METOD bänkskåp för häll/diskho' : 'METOD bänkskåp', art: { 6: '50417195', 7: '50215475', 8: '10205633', 9: '50215475' }[nr], size: `${w / 10}x60x80 cm`, nr });
      baseFrame(f, w, 80, 802, open); legs(f, w, nr);
      if (nr === 6) {
        const s = new THREE.Group(); g.add(s); openers.push({ g: s, kind: 'drawer', out: 470, nr });
        const p = part(s, { s: 25, o: 0, f: [0, -760, 0], name: 'MAXIMERA utdragbar inredning', art: '30417040', size: '30 cm', nr });
        for (const zz of [120, 400, 640]) { box(p, -118, 118, -285, 225, zz, zz + 12, M.white); box(p, -118, -112, -285, 225, zz + 12, zz + 80, M.glass); box(p, 112, 118, -285, 225, zz + 12, zz + 80, M.glass); }
        for (const y of [-290, 225]) box(p, -14, 14, y, y + 10, 110, 740, M.steel);
        const d = part(s, { s: 28, o: 0, f: [0, -520, 0], name: 'HAVSTORP lucka på utdraget', art: '80475259', size: '30x80 cm', nr }); box(d, -148.5, 148.5, -318, -302, 81.5, 878.5, M.front);
        barHandle(part(s, { s: 29, o: 0, f: [0, -240, 0], name: 'STJÄRNHOV handtag, förkromad', art: '60609622', size: '126 mm', nr }), 0, 842, -318);
      }
      if (nr === 7) {
        drawer(g, w, 80, 400, { o: 1, h: 212, name: 'MAXIMERA låda, hög', art: '20204633', size: '80x60 cm', front: '80475283', mat: '40551052', glass: '50238858', gh: 100 });
        drawer(g, w, 480, 200, { o: 2, h: 120, name: 'MAXIMERA låda, medel', art: '50204636', size: '80x60 cm', front: '00475282', mat: '40551052', glass: '30238859', gh: 40 });
        drawer(g, w, 680, 200, { o: 3, h: 77, name: 'MAXIMERA låda, låg', art: '40204627', size: '80x60 cm', front: '00475282', tray: 1 });
        box(part(g, { s: 20, o: 0, f: [0, -500, 0], name: 'NYTTIG avskiljare för häll', art: '30243295', size: '80 cm', nr }), -378, 378, -270, 190, 822, 834, M.zinc);
        const h = part(g, { s: 20, o: 1, f: [0, 0, 560], name: 'Er egen häll (ritad som BLIXTSNABB 78 cm)', art: '60467830', size: '78×52 cm', nr });
        box(h, -390, 390, -260, 260, 910, 915, M.black); box(h, -370, 370, -240, 240, 862, 910, M.dark);
        for (const [a, b] of [[-200, -120], [-200, 125], [200, -120], [200, 125]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(92, 1.6, 6, 40), M.zinc); t.position.set(a, b, 916); h.add(t); }
      }
      if (nr === 8) {
        drawer(g, w, 80, 400, { o: 4, h: 212, name: 'MAXIMERA låda, hög', art: '20204633', size: '80x60 cm', front: '80475283', mat: '40551052', glass: '50238858', gh: 100 });
        drawer(g, w, 480, 200, { o: 5, h: 120, name: 'MAXIMERA låda, medel', art: '50204636', size: '80x60 cm', front: '00475282', mat: '40551052', glass: '30238859', gh: 40 });
        drawer(g, w, 680, 200, { o: 6, h: 120, name: 'MAXIMERA låda, medel', art: '50204636', size: '80x60 cm', front: '00475282', mat: '40551052', glass: '30238859', gh: 40 });
      }
      if (nr === 9) {
        drawer(g, w, 80, 400, { o: 7, h: 212, depth: 450, name: 'MAXIMERA låda, hög (45 cm djup)', art: '00204629', size: '80x45 cm', front: '80475283', bins: 1 });
        drawer(g, w, 480, 200, { o: 8, h: 120, depth: 337, name: 'MAXIMERA låda, medel (37 cm djup)', art: '10204638', size: '80x37 cm', front: '00475282', glass: '70238862', gh: 40 });
        const bl = part(g, { s: 25, o: 9, f: [0, -520, 0], name: 'HAVSTORP blindfront framför diskhon', art: '00475282', size: '80x20 cm', nr }); box(bl, -398.5, 398.5, -318, -302, 681.5, 878.5, M.front);
        barHandle(part(g, { s: 29, o: 9, f: [0, -240, 0], name: 'STJÄRNHOV handtag, förkromad', art: '60609622', size: '126 mm', nr }), 0, 842, -318);
        box(part(g, { s: 19, o: 0, f: [0, -600, 0], name: 'METOD hyllplansskydd i diskbänksskåpet', art: '40620480', size: '80 cm', nr }), -380, 380, -290, 280, 98, 102, M.dark);
        const v = part(g, { s: 19, o: 1, f: [0, 0, -300], name: 'LILLVIKEN vattenlås/bottenventil', art: '10311539', nr });
        cyl(v, 40, 40, M.trim, 0, -55, 680); tube(v, [[0, -55, 662], [0, -55, 560], [0, 60, 540], [0, 180, 560], [0, 290, 440]], 20, M.trim);
        const t = part(g, { s: 19, o: 2, f: [0, 0, 480], name: 'SALLSJÖN köksblandare, neddragbar med dusch', art: '50604559', nr });
        cyl(t, 26, 60, M.steel, 0, 215, 940); tube(t, [[0, 215, 960], [0, 215, 1200], [0, 190, 1300], [0, 105, 1350], [0, 20, 1300], [0, 0, 1200]], 13, M.steel); cyl(t, 17, 90, M.steel, 0, 0, 1165); cyl(t, 7, 90, M.steel, 65, 215, 960, 'x');
      }
    });
    // vattenpass
    const lv = part(root, { s: 9, u: 9, o: 0, f: [-900, 0, 260], name: 'Vattenpass' }); box(lv, -900, 300, 1330, 1370, 884, 934, M.level); box(lv, -340, -260, 1328, 1372, 896, 924, M.glass);
    const sc = part(root, { s: 9, o: 1, f: [0, -260, 0], name: 'Hopskruvning mellan skåpen' });
    for (const x of [-1466, -666, 134]) for (const z of [160, 800]) cyl(sc, 7, 44, M.zinc, x, 1310, z, 'x');
    for (const x of [-1466, -666, 134, 934]) for (const z of [1540, 2220]) cyl(sc, 7, 44, M.zinc, x, 1530, z, 'x');
    // diskmaskin 10
    const dg = cab(1234, 1576, 0, 10, 470, -322);
    box(part(dg, { s: 22, o: 0, f: [0, -600, 0], name: 'NYTTIG golvskydd', art: '40281994', nr: 10 }), -298, 298, -280, 290, 1, 6, M.dark);
    const dw = part(dg, { s: 22, o: 1, f: [0, -900, 0], name: 'Er egen integrerade diskmaskin, 60 cm', nr: 10 }); box(dw, -299, 299, -262, 290, 100, 815, M.steel); box(dw, -299, 299, -286, -262, 110, 815, M.dark); box(dw, -280, 280, -200, 280, 8, 100, M.plastic);
    const br = part(root, { s: 17, o: 0, f: [0, -400, 0], name: 'FIXA stödbeslag för bänkskiva', art: '70274628' }); box(br, 1486, 1534, 1476, 1866, 841, 880, M.zinc);
    const df = part(dg, { s: 28, o: 1, f: [0, -520, 0], name: 'HAVSTORP lucka på diskmaskinen', art: '90475273', size: '60x80 cm', nr: 10 }); box(df, -298.5, 298.5, -318, -302, 81.5, 878.5, M.front);
    barHandle(part(dg, { s: 29, o: 1, f: [0, -240, 0], name: 'STJÄRNHOV handtag, förkromad', art: '60609622', size: '126 mm', nr: 10 }), 0, 842, -318);
    // passbitar 70 mm
    [[-1836, -1766, 1258, 80, 882, 11], [1534, 1604, 1258, 80, 882, 11], [-1836, -1766, 1484, 1480, 2280, 23], [1534, 1604, 1484, 1480, 2280, 23]].forEach((a, i) => {
      const l = part(root, { s: 16, o: i, f: [0, -260, 0], name: 'Stödlist (egen träregel)' }), left = a[0] < 0; box(l, left ? a[0] : a[1] - 40, left ? a[0] + 40 : a[1], a[2] + 16, a[2] + 56, a[3] + 20, a[4] - 20, M.wood);
      box(part(root, { s: 16, o: i + .6, f: [0, -480, 0], name: 'HAVSTORP passbit, sågad ur täcksida', art: '50475251', size: '70 mm bred', nr: a[5] }), a[0] + 1, a[1] - 1, a[2], a[2] + 12, a[3], a[4], M.front);
    });
  }

  /* ---------- bänkskivor ---------- */
  function top(q, x0, x1, y0, y1, holes) {
    const p = part(root, q), s = new THREE.Shape();
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
    (holes || []).forEach(h => { const c = new THREE.Path(); if (h.r) c.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true); else { const [a, b, d, e] = h; c.moveTo(a, d); c.lineTo(a, e); c.lineTo(b, e); c.lineTo(b, d); c.closePath(); } s.holes.push(c); });
    const m = M.stone; mesh(p, new THREE.ExtrudeGeometry(s, { depth: 28, bevelEnabled: false, curveSegments: 20 }), m, 0, 0, 882); return p;
  }
  function tops() {
    M.stoneTex.repeat.set(1 / 900, 1 / 900);
    const w = top({ s: 17, o: 1, f: [0, -350, 620], name: 'EKBACKEN måttbeställd bänkskiva, långsidan', art: '90604312', size: '3436×635×28 mm' }, -1834, 1602, 1241, 1876,
      [[-1441, -691, 1331, 1821], [166, 902, 1301, 1741], { x: 534, y: 1791, r: 17.5 }]);
    // VRESJÖN är underlimmad och följer med skivan
    const a = [164, 904, 1299, 1743], z0 = 697;
    box(w, a[0], a[1], a[2], a[3], z0, z0 + 3, M.steel); box(w, a[0], a[0] + 4, a[2], a[3], z0, 882, M.steel); box(w, a[1] - 4, a[1], a[2], a[3], z0, 882, M.steel); box(w, a[0], a[1], a[2], a[2] + 4, z0, 882, M.steel); box(w, a[0], a[1], a[3] - 4, a[3], z0, 882, M.steel);
    cyl(w, 45, 4, M.chrome, 534, 1521, z0 + 5);
    top({ s: 18, o: 0, f: [600, 0, 420], name: 'EKBACKEN måttbeställd bänkskiva, kortsidan', art: '90604312', size: '600×635×28 mm' }, -1836, -1201, -2240, -1640);
    top({ s: 18, o: 1, f: [0, 0, 700], name: 'EKBACKEN måttbeställd bänkskiva, köksön', art: '70604313', size: '1660×890×28 mm' }, -31, 859, -1384, 276);
  }

  /* ---------- högskåpsväggen ---------- */
  function tallRun() {
    const L = Math.PI / 2;
    const panel = (q, y0, y1, z0, z1) => box(part(root, q), -1836, -1221, y0, y1, z0, z1, M.front);
    const pf = [800, 0, 0];
    panel({ s: 10, o: 0, f: pf, name: 'HAVSTORP täcksida, gavel mot vardagsrummet', art: '90475254', size: '62x240 cm, kapas till takhöjden', nr: 1 }, -2252, -2240, 2, 2376);
    tags.push({ nr: 1, g: root, at: [-1221, -2246, 1200], n: [1, 0] });
    panel({ s: 11, o: 0, f: pf, name: 'HAVSTORP täcksida mellan skåp 2 och 3', art: '10475253', size: '62x220 cm', nr: 3 }, -1640, -1628.5, 80, 2280);
    panel({ s: 12, o: 2, f: pf, name: 'HAVSTORP täcksida, gavel mot dörren', art: '90475254', size: '62x240 cm, kapas till takhöjden', nr: 4 }, 173, 185, 2, 2376);
    tags.push({ nr: 4, g: root, at: [-1221, 179, 1200], n: [1, 0] });
    // skåp 2
    let g = cab(-1536, -1940, L, 2, 470, -322);
    let p = part(g, { s: 10, o: 1, f: [0, -900, 0], name: 'METOD bänkskåp', art: '50205626', size: '60x60x80 cm', nr: 2 }); baseFrame(p, 600, 80, 802); legs(p, 600, 2, 12);
    const m = '50549836';
    drawer(g, 600, 80, 400, { o: 10, h: 212, name: 'MAXIMERA låda, hög', art: '90204639', size: '60x60 cm', front: '40475280', mat: m, glass: '50238858', gh: 40 });
    drawer(g, 600, 380, 0, { o: 11, h: 77, name: 'MAXIMERA innerlåda, låg', art: '20204628', size: '60x60 cm', inner: 1, tray: 1 });
    drawer(g, 600, 480, 200, { o: 12, h: 120, name: 'MAXIMERA låda, medel', art: '20221449', size: '60x60 cm', front: '60475279', mat: m, glass: '30238859', gh: 40 });
    drawer(g, 600, 680, 200, { o: 13, h: 77, name: 'MAXIMERA låda, låg', art: '20204628', size: '60x60 cm', front: '60475279' });
    // 14
    g = cab(-1536, -1940, L, 14, 1980, -322);
    closedFrame(part(g, { s: 10, o: 2, f: [0, -800, 0], name: 'METOD överskåp med ventilation', art: '00205539', size: '60x60x60 cm', nr: 14 }), 600, 600, 1680, 600);
    door(g, -300, 300, -300, 1680, 2280, -1, { o: 11, art: '10475272' });
    box(part(g, { s: 27, o: 5, f: [0, 0, -260], name: 'MITTLED ljuslist för köksbänk', art: '60528584', size: '60 cm', nr: 14 }), -288, 288, -250, -229, 1666, 1680, M.led, true);
    // 3: högskåp som reses framifrån (ligger med ryggen uppåt efter spikningen)
    g = cab(-1536, -1328, L, 3, 1980, -322);
    p = part(g, { s: 11, o: 1, name: 'METOD högskåp för inbyggda vitvaror', art: '50213570', size: '60x60x220 cm', nr: 3,
      path(o, e) { const a = Math.min(1, e / .62), b = Math.max(0, (e - .62) / .38), r = (1 - a) * Math.PI / 2, out = -1000 * (1 - b); o.rotation.x = r; o.position.set(0, out - 300 + 300 * Math.cos(r), 300 * Math.sin(r)); } });
    closedFrame(p, 600, 600, 80, 2200); legs(p, 600, 3);
    [680, 1280].forEach((z, i) => box(part(g, { s: 23, o: i, f: [0, -600, 0], name: 'UTRUSTA fast ventilerat hyllplan', art: '90213573', size: '60x60 cm', nr: 3 }), -282, 282, -296, 270, z - 18, z, M.white));
    p = part(g, { s: 23, o: 2, f: [0, -800, 0], name: 'Er egen inbyggnadsugn', nr: 3 }); box(p, -278, 278, -296, 240, 684, 1270, M.dark); box(p, -297, 297, -318, -298, 684, 1276, M.black); box(p, -240, 240, -322, -318, 740, 1090, M.dark); cyl(p, 8, 480, M.steel, 0, -350, 1130, 'x'); box(p, -80, 80, -321, -318, 1190, 1235, M.zinc);
    p = part(g, { s: 23, o: 3, f: [0, -800, 0], name: 'Er egen inbyggnadsmikro', nr: 3 }); box(p, -278, 278, -296, 200, 1284, 1660, M.dark); box(p, -297, 297, -318, -298, 1284, 1676, M.black); box(p, -260, 130, -322, -318, 1330, 1630, M.dark); box(p, 165, 270, -321, -318, 1560, 1620, M.zinc);
    drawer(g, 600, 80, 400, { o: 14, h: 212, name: 'MAXIMERA låda, hög', art: '90204639', size: '60x60 cm', front: '40475280', mat: m, glass: '50238858', gh: 100 });
    drawer(g, 600, 480, 200, { o: 15, h: 120, name: 'MAXIMERA låda, medel', art: '20221449', size: '60x60 cm', front: '60475279', mat: m, glass: '30238859', gh: 40 });
    door(g, -300, 300, -300, 1680, 2280, -1, { o: 12, art: '10475272', knobName: 'Knopp/handtag (BAGGANÄS i IKEA:s lista)', knobArt: '70338418' });
    // 15, 16 och kyl/frys
    [[15, -727, -1, 0], [16, -127, 1, 1]].forEach(([nr, y, h, i]) => {
      g = cab(-1536, y, L, nr, 2080, -322);
      closedFrame(part(g, { s: 12, o: i, f: [0, -800, 0], name: 'METOD överskåp med ventilation', art: '40205537', size: '60x60x40 cm', nr }), 600, 600, 1880, 400);
      door(g, -300, 300, -300, 1880, 2280, h, { o: 13 + i, art: '30475271' });
      const f = part(cab(-1526, y, L), { s: 24, o: i, f: [0, -1000, 0], name: 'Er egen kyl/frys (ritad 60×62×185 cm)' });
      box(f, -297, 297, -250, 310, 20, 1850, M.fridge); box(f, -297, 297, -312, -254, 40, 740, M.fridge); box(f, -297, 297, -312, -254, 748, 1850, M.fridge);
      const hx = h < 0 ? 262 : -262; for (const z of [[480, 720], [770, 1150]]) box(f, hx - 8, hx + 8, -338, -322, z[0], z[1], M.steel);
      for (const x of [-250, 250]) cyl(f, 18, 24, M.plastic, x, -200, 10);
    });
  }

  /* ---------- köksön ---------- */
  function island() {
    const C = -554, R = -Math.PI / 2;
    // golvram: 150 mm in från ändarna, 170 mm in från framkanten
    const x0 = 174, x1 = 454, y0 = -1204, y1 = 96;
    const fr = part(root, { s: 13, o: 0, f: [0, 0, 420], name: 'METOD golvförankringsram för köksö', art: '80557033', size: 'kapas från 210 till 130 cm' });
    box(fr, x0, x0 + 30, y0, y1, 22, 78, M.zinc); box(fr, x1 - 30, x1, y0, y1, 22, 78, M.zinc); box(fr, x0 + 30, x1 - 30, y0, y0 + 30, 22, 78, M.zinc); box(fr, x0 + 30, x1 - 30, y1 - 30, y1, 22, 78, M.zinc);
    for (const x of [x0 + 15, x1 - 15]) for (const y of [y0 + 15, y1 - 15]) cyl(fr, 14, 22, M.plastic, x, y, 11);
    const bk = part(root, { s: 13, o: 1, f: [0, 0, 300], name: 'Vinkelbeslag, skruvas i golv och ram' });
    for (const y of [y0 + 90, C, y1 - 90]) for (const [x, d] of [[x0, -1], [x1, 1]]) { box(bk, Math.min(x, x + d * 4), Math.max(x, x + d * 4), y - 22, y + 22, 0, 74, M.steel); box(bk, Math.min(x, x + d * 40), Math.max(x, x + d * 40), y - 22, y + 22, 0, 4, M.steel); cyl(bk, 6, 10, M.dark, x + d * 24, y, 8); }
    [[12, -154], [13, -954]].forEach(([nr, y], i) => {
      const g = cab(304, y, R, nr, 470, -322);
      const f = part(g, { s: 14, o: i, f: [0, 0, 700], name: 'METOD bänkskåp', art: '10205633', size: '80x60x80 cm', nr }); baseFrame(f, 800, 80, 802); legs(f, 800, nr);
      const s = part(g, { s: 14, o: 2 + i, f: [0, 0, 260], name: 'Skruvar genom botten ner i ramen', nr }); for (const x of [-250, 0, 250]) for (const yy of [-110, 130]) cyl(s, 7, 8, M.dark, x, yy, 101);
      const n = 16 + i * 3;
      drawer(g, 800, 80, 400, { o: n, h: 212, name: 'MAXIMERA låda, hög', art: '20204633', size: '80x60 cm', front: '80475283', mat: '40551052', glass: '50238858', gh: 100 });
      drawer(g, 800, 480, 200, { o: n + 1, h: 120, name: 'MAXIMERA låda, medel', art: '50204636', size: '80x60 cm', front: '00475282', mat: '40551052', glass: '30238859', gh: 40 });
      drawer(g, 800, 680, 200, { o: n + 2, h: 120, name: 'MAXIMERA låda, medel', art: '50204636', size: '80x60 cm', front: '00475282', mat: '40551052', glass: '30238859', gh: 40 });
    });
    box(part(root, { s: 15, o: 0, f: [420, 0, 0], name: 'METOD kopplingslist för skåp/täcksida', art: '80557028' }), 604, 607, -1340, 232, 780, 812, M.zinc);
    [[246, 258, 0], [-1366, -1354, 0]].forEach((a, i) => box(part(root, { s: 15, o: 1 + i, f: [0, i ? -500 : 500, 0], name: 'HAVSTORP täcksida, köksöns gavel', art: '30475285', size: '62x80 cm', nr: i ? 13 : 12 }), -11, 604, a[0], a[1], 80, 880, M.front));
    [[-1366, -861], [-861, -247], [-247, 258]].forEach((a, i) => box(part(root, { s: 15, o: 3 + i, f: [500, 0, 0], name: 'HAVSTORP täcksida, köksöns baksida', art: '30475285', size: `kapas till ${a[1] - a[0]} mm`, nr: i ? 12 : 13 }), 607, 619, a[0] + 1, a[1] - 1, 80, 880, M.front));
  }

  /* ---------- sockel och taklist ---------- */
  function trims() {
    const s = (o, f, len, ...a) => box(part(root, { s: 30, o, f, name: 'HAVSTORP sockel, beige', art: '40475256', size: `kapas till ${len} mm` }), ...a, 1, 79, M.front);
    s(0, [0, -400, 0], 2200, -1836, 364, 1366, 1376); s(1, [0, -400, 0], 1240, 364, 1604, 1366, 1376);
    s(2, [400, 0, 0], 1172, -1336, -1326, -2220, -1048); s(3, [0, -300, 0], 500, -1836, -1336, -2220, -2210); s(4, [0, 300, 0], 500, -1836, -1336, -1058, -1048);
    s(5, [-400, 0, 0], 1560, 104, 114, -1334, 226); s(6, [400, 0, 0], 1560, 534, 544, -1334, 226); s(7, [0, 400, 0], 440, 104, 544, 216, 226); s(8, [0, -400, 0], 440, 104, 544, -1334, -1324);
    const r = (o, f, len, ...a) => box(part(root, { s: 31, o, f, name: 'HAVSTORP taklist (passbit mot taket)', art: '42466761', size: `${len} × 100 mm` }), ...a, 2281, 2378, M.front);
    r(0, [0, -400, 0], 2370, -1836, 534, 1487, 1500); r(1, [0, -400, 0], 1070, 534, 1604, 1487, 1500);
    r(2, [400, 0, 0], 1200, -1236, -1223, -1028, 172); r(3, [400, 0, 0], 1212, -1236, -1223, -2240, -1028);
  }

  function build(scene) {
    materials();
    root = new THREE.Group(); root.rotation.x = -Math.PI / 2; root.scale.setScalar(.001); scene.add(root);
    room(); walls.forEach(w => w.g.traverse(m => { m.castShadow = false; })); prep(); backRun(); tops(); tallRun(); island(); trims();
    // ordningstal → andel av stegets tid
    const bys = {}; parts.forEach(p => (bys[p.userData.s] = bys[p.userData.s] || []).push(p));
    for (const s in bys) { const mx = Math.max(...bys[s].map(p => p.userData.o)); const w = mx ? Math.max(.16, Math.min(.6, 1.7 / (mx + 1))) : 1; bys[s].forEach(p => { p.userData.w = w; p.userData.t0 = mx ? p.userData.o / mx * (1 - w) : 0; }); }
    parts.forEach(p => { p.userData.ms = []; });
    parts.forEach(p => p.children.forEach(m => { if (m.isMesh) { m.userData.mat = m.userData.mat || m.material; m.userData.part = p; p.userData.ms.push(m); } }));
    api.count = bys; api.root = root;
  }
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* Ställ hela köket i läge: steg s, andel k (0–1), sprängskiss x, öppna luckor open, only = visa bara ett skåp */
  function pose(s, k, o) {
    ghost.opacity = o.only ? .018 : .035; ghostEdge.opacity = o.only ? .07 : .16;
    parts.forEach(p => {
      const u = p.userData; let e = 1, on = true, isHot = false, gh = false;
      if (u.u && s > u.u) on = false;
      else if (u.s > s) { on = o.ghost && !u.u; gh = on; }
      else if (u.s === s) { const t = (k - u.t0) / u.w; on = t > 0 || k >= 1; e = ease(Math.max(0, Math.min(1, t))); isHot = !o.plain; }
      if (o.only && on && u.nr !== o.only) { gh = true; if (o.ren) on = false; }   // ren: filmens skåpvy, utan skuggor av resten
      p.visible = on; if (!on) return;
      if (u.path) { p.rotation.set(0, 0, 0); u.path(p, gh ? 1 : e); } else { const q = (gh ? 0 : 1 - e) + (gh || u.u ? 0 : o.explode * .62); p.position.set(u.f[0] * q, u.f[1] * q, u.f[2] * q); }
      if (u.path && o.explode && e === 1) p.position.y -= 420 * o.explode;
      u.ms.forEach(m => { m.material = gh ? ghost : m.userData.mat; m.castShadow = !gh && m.userData.mat !== M.glass; if (m.userData.edge) m.userData.edge.material = gh ? ghostEdge : isHot ? hot : edge; });
    });
    const n = {};   // i skåpvyn trappas lådorna, så att man ser ner i alla
    openers.forEach(q => { const i = n[q.nr] = (n[q.nr] || 0) + 1, a = !o.only ? o.open : q.nr !== o.only ? 0 : q.kind === 'drawer' ? o.open * Math.max(.25, 1.25 - i * .3) : o.open; if (q.kind === 'drawer') q.g.position.y = -q.out * a; else q.g.rotation.z = q.sign * 1.75 * a; });
  }
  function wallsFor(cam) {  // cam i planerarens mm
    walls.forEach(w => { w.g.visible = w.axis === 'y' ? cam.y < w.side : w.side > 0 ? cam.x < w.side : cam.x > w.side; });
  }
  const api = { build, pose, wallsFor, parts, tags, ROOM, openers, M, mesh, box, cyl, tube, line: () => ({ hot, edge }) };
  return api;
})();
