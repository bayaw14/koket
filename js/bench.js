/* Närbildsvyn: varje del byggs på en egen arbetsyta, moment för moment.
   En guide = Bench.def(id, { t, sub, kit, tools, src, m: [momenten] }, b => { ...3D... }).
   Mått i mm, z uppåt, framsidan mot -y. Noder flyttas med nycklar { m: moment, o: ordning, d: längd }. */
var Bench = (function () {
  const defs = {}, K = Kitchen, V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  let host, cur = null, H;
  const deg = Math.PI / 180, quat = r => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * deg, r[1] * deg, r[2] * deg));
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, clamp = t => Math.max(0, Math.min(1, t));

  /* ---------- beslag och verktyg, alla pekar åt +z (in i materialet) med huvudet i origo ---------- */
  function lathe(p, mat) { const g = new THREE.LatheGeometry(p.map(a => new THREE.Vector2(Math.max(.001, a[0]), a[1])), 18); g.rotateX(Math.PI / 2); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.userData.mat = mat; return m; }
  const thread = (r, a, b, pitch) => { const o = []; for (let y = a; y < b - r; y += pitch) o.push([r * .72, y], [r, y + pitch / 2]); return o; };
  const cross = (g, r, z) => { for (const q of [0, 1]) { const m = K.mesh(g, new THREE.BoxGeometry(q ? r * 1.3 : r * .28, q ? r * .28 : r * 1.3, .6), H.dark, 0, 0, z, true); m.castShadow = false; } };
  const screw = (L, r, hr, hh, pan) => g => { g.add(lathe([[0, -hh], [hr * (pan ? .8 : 1), -hh], [hr, pan ? -hh * .4 : -hh * .8], [pan ? hr : r, 0], [r, 0], ...thread(r, 1, L, r * .85), [r * .7, L - r], [0, L]], H.metal)); cross(g, hr, -hh - .1); };
  const HW = {
    tapp: g => { g.add(lathe([[0, -34], [3.4, -34], [3.6, -31], [2, -30], [2, -27], [3.6, -26], [3.6, -6], [4.4, -5], [4.4, 0], [3, 0], ...thread(3, .5, 11, 2.2), [0, 11]], H.metal)); },
    plugg: g => { g.add(lathe([[0, -15], [3.2, -15], [4, -13.5], [4, 13.5], [3.2, 15], [0, 15]], K.M.wood)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; K.box(g, -.35, .35, -.35, .35, -13, 13, H.dark, true).position.set(Math.cos(a) * 3.95, Math.sin(a) * 3.95, 0); } },
    exc: g => { g.add(lathe([[0, 0], [7.5, 0], [7.5, 2.5], [6.4, 3], [6.4, 9], [7.5, 9.5], [7.5, 12.5], [0, 12.5]], H.metal)); cross(g, 3.4, -.2); const m = K.mesh(g, new THREE.ConeGeometry(1.4, 3, 3), H.dark, 0, 5.4, -.2, true); m.scale.z = .2; },
    euro: screw(13, 3, 5, 3, 1), tra: screw(28, 2, 4, 2.6), lang: screw(45, 2.3, 4.6, 3), topp: screw(22, 2.2, 5, 3, 1), vagg: screw(60, 3, 6.5, 4, 1), kort: screw(15, 2, 4, 2.4),
    konf: screw(50, 3.4, 5, 5), bult: g => { g.add(lathe([[0, -6], [6, -6], [6, 0], [4, 0], ...thread(4, .5, 30, 1.6), [0, 30]], H.metal)); K.cyl(g, 2.6, .8, H.dark, 0, 0, -6.2); },
    spik: g => g.add(lathe([[0, -1], [2.2, -1], [2.2, 0], [.9, 0], [.9, 22], [0, 25]], H.metal)),
    hyll: g => { g.add(lathe([[0, -9], [3.6, -9], [3.6, 0], [4.6, 0], [4.6, 1.5], [2.5, 1.5], [2.5, 11], [0, 11]], H.metal)); }
  };
  const TOOL = {
    skruv: g => { K.cyl(g, 3, 95, H.metal, 0, 0, -50); K.cyl(g, 9, 14, H.tool, 0, 0, -104); K.cyl(g, 14, 84, H.tool, 0, 0, -152); K.cyl(g, 14.6, 40, H.grip, 0, 0, -150); },
    borr: g => { K.cyl(g, 2.6, 60, H.metal, 0, 0, -28); K.cyl(g, 15, 34, H.grip, 0, 0, -75, 0, 11); K.box(g, -27, 27, -29, 29, -205, -92, H.tool); K.box(g, -17, 17, -135, -29, -190, -150, H.grip); K.box(g, -31, 31, -172, -135, -212, -128, H.tool); },
    insex: g => { K.cyl(g, 2.4, 60, H.dark, 0, 0, -36); K.cyl(g, 2.4, 95, H.dark, 47, 0, -66, 'x'); },
    hammare: g => { K.cyl(g, 14, 74, H.metal, 0, 0, -40); K.box(g, 0, 270, -9, 9, -52, -28, K.M.wood); },
    penna: g => { K.cyl(g, 4, 130, H.tool, 0, 0, -80); const c = K.mesh(g, new THREE.ConeGeometry(4, 15, 12), K.M.wood, 0, 0, -7.5, true); c.rotation.x = Math.PI / 2; },
    nyckel: g => { K.box(g, 14, 170, -7, 7, -6, 0, H.metal); K.box(g, -14, 14, -17, -9, -6, 0, H.metal); K.box(g, -14, 14, 9, 17, -6, 0, H.metal); }
  };

  function make(def) {
    const g = new THREE.Group(); host.add(g);
    const nodes = [], items = [], n = def.m.length, T = Array(n + 2).fill(1);
    const span = (m, o, d) => { if (m > 0) T[m] = Math.max(T[m], o + d); };
    const reg = (o, u) => { o.traverse(m => { if (m.isMesh) { m.userData.part = m.userData.part || { userData: u }; u.ms.push(m); } }); };
    const parentOf = p => p || { g, c: [0, 0, 0] };
    const b = { g, M: K.M, H, T: 18, W: K.M.white, F: K.M.front };
    /* nod: c = mittpunkt i färdigt läge, f/fr = var den kommer ifrån, p/r = läge efter ankomsten */
    b.node = (parent, q) => {
      const P = parentOf(parent), G = new THREE.Group(), c = q.c || [0, 0, 0]; P.g.add(G);
      const nd = { g: G, c, base: [c[0] - P.c[0], c[1] - P.c[1], c[2] - P.c[2]], q, u: { name: q.name, art: q.art, size: q.size, ms: [] }, keys: [] };
      const p = q.p || [0, 0, 0], r = q.r || [0, 0, 0], f = q.f || p;
      nd.keys.push({ m: q.m || 0, o: q.o || 0, d: q.d || 1, f: V3(f), fr: quat(q.fr || r), p: V3(p), r: quat(r) }); span(q.m || 0, q.o || 0, q.d || 1);
      nd.to = (m, o, k) => { k = k || {}; nd.keys.push({ m, o, d: k.d || 1, p: V3(k.p || [0, 0, 0]), r: quat(k.r || [0, 0, 0]), quiet: k.quiet }); span(m, o, k.d || 1); return nd; };
      nd.box = (x0, x1, y0, y1, z0, z1, mat, ne) => { const m = K.box(G, x0 - c[0], x1 - c[0], y0 - c[1], y1 - c[1], z0 - c[2], z1 - c[2], mat || K.M.white, ne); m.userData.nd = nd; return nd; };
      nd.cyl = (R, h, x, y, z, ax, mat, r2) => { K.cyl(G, R, h, mat || H.metal, x - c[0], y - c[1], z - c[2], ax, r2); return nd; };
      nd.tube = (pts, R, mat) => { K.tube(G, pts.map(a => [a[0] - c[0], a[1] - c[1], a[2] - c[2]]), R, mat || H.metal); return nd; };
      nd.dot = (x, y, z, R, ax) => { const m = K.cyl(G, R, .8, H.dark, x - c[0], y - c[1], z - c[2], ax); m.castShadow = false; return nd; };
      /* förborrade hål i skåpsidan */
      nd.holes = (x, ys, zs) => { const t = new THREE.CylinderGeometry(2.6, 2.6, .8, 10); t.rotateZ(Math.PI / 2); const im = new THREE.InstancedMesh(t, H.dark, ys.length * zs.length), M4 = new THREE.Matrix4(); let i = 0; ys.forEach(y => zs.forEach(z => { M4.setPosition(x - c[0], y - c[1], z - c[2]); im.setMatrixAt(i++, M4); })); im.userData.skip = 1; G.add(im); return nd; };
      nodes.push(nd); return nd;
    };
    const aim = (P, p, dir) => { const G = new THREE.Group(); P.g.add(G); G.position.set(p[0] - P.c[0], p[1] - P.c[1], p[2] - P.c[2]); const d = V3(dir).normalize(); G.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); return G; };
    const item = (q, it) => { it.m = q.m; it.o = q.o || 0; it.d = q.d || .8; it.out = q.out; span(it.m, it.o, it.d); items.push(it); return it; };
    const NAMES = { tapp: 'Excentertapp', plugg: 'Träplugg', exc: 'Excenterlås', euro: 'Beslagsskruv', spik: 'Spik', konf: 'Insexskruv', hyll: 'Hyllstöd' };
    /* skruv, plugg, spik ... med verktyg som följer med */
    b.put = (parent, kind, p, dir, q) => {
      const P = parentOf(parent), G = aim(P, p, dir), spin = new THREE.Group(), u = { ms: [], name: q.name || NAMES[kind] || 'Skruv', art: q.art }; G.add(spin); HW[kind](spin);
      if (q.big) spin.scale.setScalar(q.big);
      reg(spin, u); let tl = null; if (q.tool) { tl = new THREE.Group(); G.add(tl); TOOL[q.tool](tl); }
      const L = q.L || { tapp: 11, plugg: 15, exc: 12.5, spik: 25, konf: 50, vagg: 60, lang: 45, bult: 30, topp: 22, tra: 28, hyll: 11, euro: 13, kort: 15 }[kind], app = q.app || 70, turns = kind === 'plugg' || kind === 'spik' || kind === 'hyll' ? 0 : kind === 'exc' ? 0 : 5;
      item(q, { g: G, u, hw: 1, hide: kind === 'plugg', upd(t, act, last) {
        const a = clamp(t / .4), s = clamp((t - .4) / .6), z = -(1 - ease(a)) * app - (1 - s) * L;
        spin.position.z = z; spin.rotation.z = kind === 'exc' ? -s * Math.PI : -s * turns * 6.283;
        if (kind === 'exc') spin.position.z = -(1 - ease(a)) * app - .5;   // låsets skalle ligger en halv mm ovanför skivan, annars flimrar ytorna
        if (tl) { tl.visible = act && (t < 1 || last); tl.position.z = kind === 'exc' ? -(1 - ease(a)) * app : z - (q.tool === 'hammare' ? 1 : 0); if (q.tool === 'hammare') { tl.rotation.y = t < 1 ? -Math.abs(Math.sin(s * 9.42)) * .7 : 0; tl.position.z -= t < 1 ? Math.abs(Math.sin(s * 9.42)) * 24 : 0; } else if (q.tool !== 'borr') tl.rotation.z = spin.rotation.z; }
      } }); return b;
    };
    /* borra: verktyget går in och ut, hålet blir kvar */
    b.drill = (parent, p, dir, q) => {
      const P = parentOf(parent), G = aim(P, p, dir), tl = new THREE.Group(); G.add(tl); TOOL[q.tool || 'borr'](tl);
      const h = K.cyl(G, q.r || 2.5, .8, H.dark, 0, 0, -.3), u = { ms: [], name: q.name || 'Hål' }; reg(h, u);
      item(q, { g: G, u, upd(t, act, last) { h.visible = t > .5; const s = Math.sin(clamp(t) * Math.PI); tl.visible = act && t < 1 || act && last; tl.position.z = act && last && t >= 1 ? -8 : -(1 - s) * 80 + s * (q.L || 12); } }); return b;
    };
    /* verktyg som rör sig fram och tillbaka längs en linje (såg, penna, spruta) */
    b.run = (parent, build, a, c, q) => {
      const P = parentOf(parent), G = new THREE.Group(); P.g.add(G); build(G, H); const u = { ms: [], name: q.name || 'Verktyg' }; reg(G, u);
      const A = V3(a).sub(V3(P.c)), C = V3(c).sub(V3(P.c)), n = q.n || 1;
      item(q, { g: G, u, tool: 1, upd(t, act, last) { G.visible = act && (t < 1 || last); const x = n === 1 ? t : .5 - Math.cos(t * Math.PI * n) / 2; G.position.lerpVectors(A, C, x); if (q.sink) G.position.z -= q.sink * t; } }); return b;
    };
    /* blå pil som visar riktningen, eller en rund pil för vridning */
    b.arrow = (p, dir, q) => {
      const G = aim({ g, c: [0, 0, 0] }, p, dir), k = q.s || 1, I = new THREE.Group(); G.add(I); I.scale.setScalar(k);
      if (q.turn) { const t = new THREE.Mesh(new THREE.TorusGeometry(34, 4, 8, 30, 4.6), H.arrow), c = new THREE.Mesh(new THREE.ConeGeometry(11, 24, 14), H.arrow); c.position.set(Math.cos(4.6) * 34, Math.sin(4.6) * 34, 0); c.rotation.z = 4.7; I.add(t, c); I.rotation.x = q.turn < 0 ? Math.PI : 0; }
      else { const s = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 80, 12), H.arrow), c = new THREE.Mesh(new THREE.ConeGeometry(17, 36, 16), H.arrow); s.rotation.x = c.rotation.x = Math.PI / 2; s.position.z = -72; c.position.z = -18; I.add(s, c); }
      item(q, { g: G, u: { ms: [] }, tool: 1, upd(t, act) { G.visible = act; I.position.z = q.turn ? 0 : -Math.abs(Math.sin(t * 9)) * 26 * k; if (q.turn) I.rotation.z = -t * 6 * (q.turn < 0 ? -1 : 1); } }); return b;
    };
    b.clamp = (parent, x0, x1, y, z, q) => {   // tving längs x, armen mot -y
      const nd = b.node(parent, Object.assign({ c: [(x0 + x1) / 2, y - 60, z], f: [0, -260, 0], name: 'Tving' }, q));
      nd.box(x0 - 22, x1 + 40, y - 128, y - 112, z - 5, z + 5, H.metal).box(x0 - 22, x0 - 8, y - 122, y + 12, z - 8, z + 8, H.grip).box(x1 + 8, x1 + 24, y - 134, y + 12, z - 9, z + 9, H.tool);
      nd.cyl(11, 8, x0 - 4, y, z, 'x', H.dark).cyl(11, 8, x1 + 4, y, z, 'x', H.dark); return nd;
    };
    b.wall = (x0, x1, y, h) => { const nd = b.node(null, { name: 'Vägg', env: 1 }); nd.box(x0, x1, y, y + 60, 0, h, K.M.wall); return nd; };
    b.rail = (parent, x0, x1, y, z, q) => {   // upphängningsskena, framsidan mot -y, underkant z
      const nd = b.node(parent, Object.assign({ c: [(x0 + x1) / 2, y, z + 27], name: 'METOD upphängningsskena', art: '60205664' }, q || {}));
      nd.box(x0, x1, y - 2, y, z, z + 55, H.metal).box(x0, x1, y - 9, y - 7, z + 38, z + 55, H.metal).box(x0, x1, y - 9, y - 2, z + 36, z + 38, H.metal).box(x0, x1, y - 6, y - 2, z, z + 2, H.metal);
      for (let x = x0 + 40; x < x1 - 10; x += 50) nd.dot(x, y - 2.4, z + 18, 5, 'y'); return nd;
    };
    def.build(b);
    nodes.forEach(nd => { if (nd.q.quiet) nd.quiet = 1; nd.g.children.forEach(m => { if (m.isMesh && !m.isInstancedMesh) { m.userData.mat = m.userData.mat || m.material; m.userData.part = { userData: nd.u }; nd.u.ms.push(m); } }); });
    return { g, nodes, items, T, def };
  }

  function paint(u, act, xr, hw) {
    const L = K.line();
    u.ms.forEach(m => { const own = m.userData.mat || m.material; m.material = xr && H.panel.includes(own) ? H.xray : act && hw && own !== H.dark ? H.active : own; m.castShadow = !xr && !u.ns; if (m.userData.edge) m.userData.edge.material = act ? L.hot : L.edge; });
  }
  /* streckade hjälplinjer från delens hörn till platsen där den ska sitta */
  const LN = 160, UP = new THREE.Vector3(0, 0, 1);
  function guide(nd, p1, r1, on) {
    if (!on) { if (nd.ln) nd.ln.visible = false; return; }
    if (!nd.bb) { nd.bb = new THREE.Box3(); nd.u.ms.forEach(m => { if (m.parent !== nd.g) return; m.geometry.computeBoundingBox(); m.updateMatrix(); nd.bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); }); }
    if (nd.bb.isEmpty()) return;
    if (!nd.ln) { nd.ln = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), H.guide, LN); nd.ln.frustumCulled = false; nd.ln.renderOrder = 5; nd.g.parent.add(nd.ln); }
    const p0 = nd.g.position, r0 = nd.g.quaternion, d = p1.clone().sub(p0), B = nd.bb, S = B.getSize(new THREE.Vector3()), inv = r1.clone().invert(), dl = d.clone().applyQuaternion(inv), pts = [];
    if (S.length() < 110) pts.push(B.getCenter(new THREE.Vector3()));
    else {   // hörnen på den ledande sidan; tunna skivor får en linje per hörn, inte två
      const C = B.getCenter(new THREE.Vector3()), e = 'xyz'.split('').map(x => S[x] < 60 ? [C[x]] : [B.min[x], B.max[x]]);
      for (const x of e[0]) for (const y of e[1]) for (const z of e[2]) pts.push(new THREE.Vector3(x, y, z));
      pts.sort((a, b) => b.dot(dl) - a.dot(dl)); pts.length = Math.min(4, pts.length);
    }
    let n = 0; const w = cur.lw || 2, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    pts.forEach(c => {
      const a = c.clone().applyQuaternion(r0).add(p0), b = c.clone().applyQuaternion(r1).add(p1), L = a.distanceTo(b), u = b.clone().sub(a).normalize(), step = Math.max(w * 11, L / (LN / pts.length)); q.setFromUnitVectors(UP, u);
      for (let x = 0; x < L && n < LN; x += step) { const l = Math.min(step * .58, L - x); nd.ln.setMatrixAt(n++, M4.compose(b.clone().addScaledVector(u, -(x + l / 2)), q, s.set(w, w, l))); }
    });
    nd.ln.count = n; nd.ln.instanceMatrix.needsUpdate = true; nd.ln.visible = n > 0;
  }
  function pose(mi, k) {
    if (!cur) return; cur.k = k; const T = cur.T[mi], ph = (m, o, d) => m < mi ? 1 : m > mi ? 0 : clamp((k * T - o) / d);
    cur.nodes.forEach(nd => {
      const a = nd.keys[0]; let on = a.m === 0 || a.m < mi || (a.m === mi && k * T >= a.o); if (nd.q.out && mi > nd.q.out) on = false; nd.g.visible = on; if (!on) { guide(nd); return; }
      const p = new THREE.Vector3(), r = new THREE.Quaternion(); let act = a.m === mi, e = ease(a.m === 0 ? 1 : ph(a.m, a.o, a.d));
      p.lerpVectors(a.f, a.p, e); r.copy(a.fr).slerp(a.r, e);
      for (let i = 1; i < nd.keys.length; i++) { const q = nd.keys[i]; e = ease(ph(q.m, q.o, q.d)); if (q.m === mi && !q.quiet) act = true; if (e > 0) { p.lerp(q.p, e); r.slerp(q.r, e); } }
      nd.g.position.set(nd.base[0] + p.x, nd.base[1] + p.y, nd.base[2] + p.z); nd.g.quaternion.copy(r);
      { /* nästa plats i momentet */
        const t = k * T, w = nd.keys.find(q => q.m === mi && !q.quiet && t >= q.o - .01 && t < q.o + q.d * .97), far = w && w.p.distanceTo(nd.g.position.clone().sub(V3(nd.base))) > 45;
        guide(nd, w && w.p.clone().add(V3(nd.base)), w && w.r, far && !nd.quiet && !nd.q.env);
      }
      nd.on = act && !nd.quiet; paint(nd.u, nd.on, nd.q.x && nd.q.x.includes(mi));
    });
    cur.items.forEach(it => {
      const act = it.m === mi, t = ph(it.m, it.o, it.d), last = act && it.o + it.d >= T - .01;
      it.g.visible = !(it.out && mi > it.out) && (it.m < mi && !it.tool || act && k * T >= it.o); if (!it.g.visible) return;
      if (it.hw) paint(it.u, act, false, 1); it.upd(t, act, last);
    });
  }
  return {
    defs, order: [], def(id, d, build) { d.id = id; d.build = build; defs[id] = d; this.order.push(id); },
    init(scene) {
      const lin = c => new THREE.Color(c).convertSRGBToLinear(), S = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: .5, envMapIntensity: o && o.metalness ? 1 : .3 }, o));
      H = { metal: S('#c4c9cd', { roughness: .28, metalness: .8 }), dark: S('#2b2b2b'), active: S('#2f6bff', { roughness: .4, emissive: lin('#0a3bb0'), emissiveIntensity: .25 }), tool: S('#f0b400'), grip: S('#33363a'), arrow: new THREE.MeshBasicMaterial({ color: lin('#0a4bd6') }),
        xray: new THREE.MeshStandardMaterial({ color: lin('#e8eefc'), transparent: true, opacity: .2, depthWrite: false }), plast: S('#f4f3ef', { roughness: .4 }), grey: S('#8b9095'), rub: S('#1d1e20'), sil: S('#fdfdfb'), guide: new THREE.MeshBasicMaterial({ color: lin('#0a4bd6'), transparent: true, opacity: .8, depthWrite: false }), steel: S('#d4d7d9', { roughness: .3, metalness: .72 }), lum: S('#fff3d6', { emissive: lin('#ffdf9e'), emissiveIntensity: .8 }), glass: K.M.glass };
      H.panel = [K.M.white, K.M.back, K.M.front, H.steel];
      this.H = H; host = new THREE.Group(); host.rotation.x = -Math.PI / 2; host.scale.setScalar(.001); host.visible = false; scene.add(host); this.root = host;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: .22 })); f.receiveShadow = true; f.position.z = -1; host.add(f);
      /* underlaget tonar ut mot kanten */
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c2 = cv.getContext('2d'), gr = c2.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, '#000'); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 256);
      const mat = new THREE.Mesh(new THREE.PlaneGeometry(4600, 4600), S('#d3cbbd', { roughness: .95, transparent: true, alphaMap: new THREE.CanvasTexture(cv), depthWrite: false })); mat.position.z = -1.5; mat.receiveShadow = true; mat.renderOrder = -1; host.add(mat); this.mat = mat;
    },
    open(id) { if (cur && cur.def.id === id) return; if (cur) cur.g.visible = false; const d = defs[id]; cur = d.made = d.made || make(d); cur.g.visible = true; const s = d.floor || 1.5; this.mat.scale.set(s / 1.5, s / 1.5, 1); this.mat.visible = d.floor !== 0; },
    /* kamerariktning: az = grader åt höger från framsidan, el = grader uppåt */
    dir: (az, el) => [Math.sin(az * deg) * Math.cos(el * deg), -Math.cos(az * deg) * Math.cos(el * deg), Math.sin(el * deg)],
    frame(mi) {
      const q = cur.def.m[mi - 1][2] || {}, v = q.view || cur.def.view || [28, 24]; if (q.at) return { c: q.at, r: q.r || 200, v };
      const B = new THREE.Box3(), I = new THREE.Matrix4(); host.updateMatrixWorld(true); I.copy(host.matrixWorld).invert();
      for (const k of q.k || [.6, 1]) { pose(mi, k); host.updateMatrixWorld(true); cur.nodes.forEach(nd => { if (!nd.q.env && nd.g.visible) nd.u.ms.forEach(m => { const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); B.union(b.clone().applyMatrix4(m.matrixWorld)); }); }); }
      const pts = []; for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z)); const c = B.getCenter(new THREE.Vector3()).applyMatrix4(I); return { c: [c.x, c.y, c.z], pts, v };
    },
    /* förstoringsglaset: följer första skruven i momentet eller en angiven punkt [x, y, z, radie, az, el] */
    lens(mi, camDir) {
      const q = Object.assign({}, cur.def.m[mi - 1][2]), b2 = q.l2;
      if (b2 && cur.k >= b2[0]) { if (Array.isArray(b2[1])) q.lens = b2[1]; else { q.lens = undefined; q.li = b2[1]; } q.lr = b2[2] || q.lr; if (b2[3] !== undefined) q.lx = b2[3]; }   // luppen byter mål mitt i momentet
      if (q.lens === false) return null;
      if (Array.isArray(q.lens)) { const l = q.lens; return { c: host.localToWorld(V3(l)), x: q.lx, r: l[3] / 1000, d: l.length > 4 ? V3(this.dir(l[4], l[5])).applyQuaternion(host.quaternion) : camDir.clone() }; }
      const list = cur.items.filter(i => i.m === mi && !i.tool && i.u.ms.length), it = list[q.li || 0]; if (!it) return null;
      it.g.updateWorldMatrix(true, false); const c = new THREE.Vector3().setFromMatrixPosition(it.g.matrixWorld), a = new THREE.Vector3(0, 0, 1).transformDirection(it.g.matrixWorld);
      const s = camDir.clone().addScaledVector(a, -camDir.dot(a)); if (s.length() < .15) s.set(.3, .8, .4).addScaledVector(a, -a.y * .8); s.normalize();
      return { c, x: it.hide || q.lx, r: (q.lr || 48) / 1000, d: s.multiplyScalar(.75).addScaledVector(a, -.66).normalize() };
    },
    /* röntgen: gör skivorna genomskinliga i förstoringsglaset så att det dolda beslaget syns */
    ghost(on) { cur.nodes.forEach(nd => nd.g.children.forEach(m => { if (!m.isMesh || m.isInstancedMesh || !H.panel.includes(m.userData.mat)) return; if (on) { m.userData.was = m.material; m.material = H.xray; } else m.material = m.userData.was; })); },
    pose, close() { host.visible = false; }, show() { host.visible = true; }, total: mi => cur ? cur.T[mi] : 1, get cur() { return cur; }
  };
})();
