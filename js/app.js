{
  const $ = id => document.getElementById(id), KEY = 'kok-montering-v2';
  const art = {}; BOM.forEach(b => art[b[0]] = b);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* privat läge */ }
  const done = new Set(saved.done || []), klara = new Set(saved.klara || []), got = new Set(saved.got || []), antal = saved.antal || {}, koll = saved.koll || {};   // koll = kontrollen per skåp: {skåp: {artikel: antal}}
    // got = avbockat i leveransen, bland verktygen och i inköpslistan
  const S = { step: 1, m: 0, k: 1, playing: false, auto: false, tab: 'steg', dim: true, tag: true, ghost: false, explode: 0, open: 0, cab: 0, sk: 0, list: 'art', hit: [], q: '' };   // cab = skåpet som visas i köket ('alla' = hela köket att välja ur), sk = skåpet som monteras i närbild
  let sist = saved.sist || (saved.step > 1 ? [0, saved.step, saved.m || 0] : null);   // där man var senast: [skåp eller 0, steg, moment]
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ done: [...done], klara: [...klara], got: [...got], antal, koll, step: S.step, sist })); } catch (e) { /* går bra ändå */ } };

  /* närbilderna i ett steg som en lång lista: [guide-id, moment 1...n] */
  const det = s => (s.det || []).filter(id => Bench.defs[id]);
  const flat = n => det(STEPS[n - 1]).flatMap(id => Bench.defs[id].m.map((m, i) => [id, i + 1]));
  const seq = () => S.sk ? SKAPFILM[S.sk].lista : flat(S.step), now = () => S.m ? seq()[S.m - 1] : null;

  /* ---------- 3D ---------- */
  let ren, scene, cam, lensCam, ctl, ok = false, dirty = true, shadow = true, fly = null, last = 0, dimG;
  const V = a => new THREE.Vector3(a[0] / 1000, a[2] / 1000, -a[1] / 1000);
  function init3d() {
    ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    ren.outputEncoding = THREE.sRGBEncoding;
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
    $('stage').insertBefore(ren.domElement, $('labels'));
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(36, 1, .05, 60);
    Ljus.init(ren, scene); if (window.__snabb) Ljus.off = true;
    Kitchen.build(scene); Bench.init(scene); shine(); lensCam = new THREE.PerspectiveCamera(24, 1, .01, 20);
    dimG = new THREE.Group(); scene.add(dimG);
    ctl = new THREE.OrbitControls(cam, ren.domElement); ctl.enableDamping = !calm; ctl.dampingFactor = .12; ctl.maxPolarAngle = 1.62; ctl.minDistance = .12; ctl.maxDistance = 16;
    ctl.addEventListener('change', () => dirty = true); ctl.addEventListener('start', () => fly = null);
    const ro = new ResizeObserver(size); ro.observe($('stage')); size();
    pick(); ok = true; $('wait').remove(); requestAnimationFrame(loop);
  }
  /* metall behöver något att spegla: ett litet ljust rum med lampor, renderat en gång till en miljökarta */
  function shine() {
    const room = new THREE.Scene(), add = (c, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: THREE.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    add(.62, 0, 0, 0, 10, 8, 10); add(.36, 0, -3.9, 0, 9.9, .1, 9.9); add(2.6, 0, 3.8, 0, 5, .1, 3); add(2.2, 4.8, 1, 1, .1, 4, 3); add(1.5, -4.8, .6, -1, .1, 3, 4); add(.2, 1.5, 0, -4.8, 2, 6, .1); add(1.6, -2, 1, 4.8, 3, 4, .1);
    const gen = new THREE.PMREMGenerator(ren); scene.environment = gen.fromScene(room, .03).texture; gen.dispose();
  }
  function size() {
    const w = $('stage').clientWidth, h = $('stage').clientHeight; if (!w || !h) return;
    ren.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(5e6 / w / h))); ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
    if (!fly && S.camSet) view(S.camSet, true); if (lensCam) refresh();
  }
  function view(c, jump) {
    if (!cam) return; S.camSet = c; const t = V(c[1]);
    const p = c.r ? V(Bench.dir(c.v[0], c.v[1])).multiplyScalar(c.r / Math.sin(18 * Math.PI / 180) / Math.min(1, cam.aspect * .92)).add(t) : V(c[0]).sub(t).multiplyScalar(Math.max(1, 1.62 / cam.aspect)).add(t);
    if (c.pts) fit(c, t, p);
    if (jump || calm) { cam.position.copy(p); ctl.target.copy(t); ctl.update(); fly = null; dirty = true; }
    else fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p, t, a: 0 };
  }
  /* räkna ut avståndet så att hela delen ryms, med plats för knappraden upptill */
  function fit(c, t, p) {
    const n = V(Bench.dir(c.v[0], c.v[1])).normalize(), X = new THREE.Vector3(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X), ty = Math.tan(Math.PI / 10), tx = ty * cam.aspect; let d = 1;
    for (let i = 0; i < 5; i++) {
      const q = c.pts.map(a => { const v = a.clone().sub(t); return [v.dot(X), v.dot(Y), v.dot(n)]; });
      d = Math.max(.3, ...q.map(a => a[2] + Math.max(Math.abs(a[0]) / tx / .9, Math.abs(a[1]) / ty / .8)));
      const u = q.map(a => a[0] / (d - a[2])), w = q.map(a => a[1] / (d - a[2])); t.addScaledVector(X, (Math.max(...u) + Math.min(...u)) / 2 * d).addScaledVector(Y, (Math.max(...w) + Math.min(...w)) / 2 * d + (i === 4 ? d * ty * .05 : 0));
    }
    p.copy(t).addScaledVector(n, d);
  }
  const dur = () => { if (S.m) return Math.max(1.8, Math.min(13, Bench.total(now()[1]) * .95)); const n = new Set((Kitchen.count && Kitchen.count[S.step] || []).map(p => p.userData.o)).size; return Math.min(9, 1.1 + n * .38); };
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (fly) { fly.a = Math.min(1, fly.a + dt / 1.1); const e = fly.a < .5 ? 4 * fly.a ** 3 : 1 - ((2 - 2 * fly.a) ** 3) / 2; cam.position.lerpVectors(fly.p0, fly.p, e); ctl.target.lerpVectors(fly.t0, fly.t, e); if (fly.a >= 1) fly = null; dirty = true; }
    if (S.playing && !(fly && fly.a < .45)) {
      S.k = Math.min(1, S.k + dt / dur()); $('scrub').value = S.k; shadow = dirty = true;
      if (S.k >= 1) { S.playing = false; bar(); }
    }
    ctl.update();
    if (dirty) { dirty = false; draw(); } else if (Ljus.more && !S.playing && !fly && !document.hidden) refine();
  }
  function draw() {
    if (shadow) {
      Kitchen.root.visible = !S.m;
      if (S.m) { Bench.show(); Bench.pose(now()[1], S.k); } else { Bench.close(); Kitchen.pose(S.cab ? STEPS.length : S.step, S.cab ? 1 : S.k, { explode: S.explode, open: S.open, ghost: S.ghost && !S.cab, plain: !!S.cab || S.step === STEPS.length, only: solo(), ren: S.ren }); }
      shadow = false;
    }
    const c = cam.position; if (!S.m) Kitchen.wallsFor({ x: c.x * 1000, y: -c.z * 1000 });
    if (S.m) { const w = cam.position.distanceTo(ctl.target) * 1.6; if (Math.abs(w - (Bench.cur.lw || 0)) > w * .25) { Bench.cur.lw = w; Bench.pose(now()[1], S.k); } }   // linjerna är lika tjocka oavsett avstånd
    Ljus.aim(S.m ? ctl.target : MID, S.m ? cam.position.distanceTo(ctl.target) * .62 * Math.max(1, cam.aspect * .7) : 4.7); Ljus.reset(); ren.shadowMap.needsUpdate = true;
    const near = S.m ? .05 : .2; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
    const bg = getComputedStyle(document.body).backgroundColor.match(/\d+/g); Bench.mat.material.color.set(bg && +bg[0] < 110 ? '#8b8376' : '#d3cbbd').convertSRGBToLinear();
    lens(); if (S.nara > 1) Bench.ghost(true); ren.render(scene, cam); labels();   // S.nara: filmens närbild, 2 = genomskinliga skivor
  }
  /* bilden står still: lägg på en omgång ljus till (se ljus.js) */
  const MID = window.THREE && new THREE.Vector3(-.1, .9, .9);
  function refine() {
    const px = ren.getDrawingBufferSize(new THREE.Vector2()), v = [{ id: 'main', cam, w: px.x, h: px.y }];
    if (lensNow) v.push({ id: 'lens', cam: lensCam, w: lensNow.px, h: lensNow.px, pre: () => lensNow.x && Bench.ghost(true), post: () => lensNow.x && Bench.ghost(false) });
    Ljus.sample(v); if (Ljus.n < 14) return;   // de första omgångarna har hårda dubbla skuggor, visa den snabba bilden så länge
    if (lensNow) corner(() => Ljus.show('lens')); Ljus.show('main');
  }
  /* förstoringsglaset ritas först i huvudytan och kopieras sedan till en egen rund yta */
  let lensNow = null;
  function corner(paint) {
    const h = $('stage').clientHeight, { size, px, cv } = lensNow; ren.setViewport(0, h - size, size, size); ren.setScissor(0, h - size, size, size); ren.setScissorTest(true); ren.clear(); paint();
    const g = cv.getContext('2d'); g.clearRect(0, 0, px, px); g.drawImage(ren.domElement, 0, 0, px, px, 0, 0, px, px); ren.setScissorTest(false); ren.setViewport(0, 0, $('stage').clientWidth, h);
  }
  function lens() {
    const L = $('lens'), l = S.m && !S.nara ? Bench.lens(now()[1], cam.position.clone().sub(ctl.target).normalize()) : null; L.hidden = !l; lensNow = null; if (!l) return;
    const cv = L.firstElementChild, px = Math.round(L.clientWidth * ren.getPixelRatio()), size = px / ren.getPixelRatio(); if (cv.width !== px) cv.width = cv.height = px;
    const d = l.r / Math.sin(12 * Math.PI / 180); lensCam.position.copy(l.c).addScaledVector(l.d, d); lensCam.up.set(0, Math.abs(l.d.y) > .97 ? 0 : 1, Math.abs(l.d.y) > .97 ? -1 : 0); lensCam.lookAt(l.c); lensCam.near = Math.max(.01, d - l.r * 2.6); lensCam.far = d + 3; lensCam.updateProjectionMatrix();
    lensNow = { px, size, cv, x: l.x }; corner(() => { if (l.x) Bench.ghost(true); ren.render(scene, lensCam); if (l.x) Bench.ghost(false); });
  }
  const refresh = () => { shadow = dirty = true; };

  /* ---------- mått, etiketter och skåpnummer ---------- */
  let marks = [];
  function buildMarks() {
    const L = $('labels'); L.textContent = ''; marks = []; if (!dimG) return;
    while (dimG.children.length) { const o = dimG.children.pop(); o.geometry.dispose(); }
    const s = S.cab ? {} : S.m ? Bench.defs[now()[0]].m[now()[1] - 1][2] || {} : STEPS[S.step - 1], add = (cls, text, pos, extra) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; L.append(e); marks.push(Object.assign({ e, pos }, extra)); };
    if ((S.tag || S.hit.length) && !S.m) Kitchen.tags.filter(t => S.hit.length ? S.hit.includes(t.nr) : !solo() || t.nr === S.cab).forEach(t => {
      const n = new THREE.Vector3(), p = new THREE.Vector3(); let g = t.g;
      if (t.at) { p.copy(V(t.at)); n.set(t.n[0], 0, 0); } else { g.updateWorldMatrix(true, false); p.set(0, t.y, t.z).applyMatrix4(g.matrixWorld); n.set(0, -1, 0).transformDirection(g.matrixWorld); }
      const own = Kitchen.parts.filter(q => t.at ? q.userData.nr === t.nr && q.userData.s < 15 : q.parent === g).sort((a, b) => a.userData.s - b.userData.s)[0];
      add(S.hit.length ? 'tag hit' : 'tag', t.nr, p, { n, own, g: t.g, nr: t.nr });
    });
    const blue = new THREE.Color('#0a4bd6').convertSRGBToLinear(), lm = new THREE.LineBasicMaterial({ color: blue, depthTest: false }), sm = new THREE.MeshBasicMaterial({ color: blue, depthTest: false });
    if (S.dim) {
      (s.dim || []).forEach(([a, b, t]) => {
        const A = V(a), B = V(b), l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, B]), lm); l.renderOrder = 9; dimG.add(l);
        const dir = B.clone().sub(A).normalize(), len = Math.min(.07, A.distanceTo(B) * .3);
        [[A, 1], [B, -1]].forEach(([p, d]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.014, len, 12), sm); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().multiplyScalar(-d)); c.position.copy(p).addScaledVector(dir, d * len / 2); c.renderOrder = 9; dimG.add(c); });
        add('dim', t, A.clone().lerp(B, .5));
      });
      (s.pin || []).forEach(([p, t]) => add('pin', t, V(p)));
    }
    dirty = true;
  }
  const solo = () => typeof S.cab === 'number' ? S.cab : 0;   // skåpet som visas ensamt
  const real = u => solo() ? u.nr === S.cab : !(S.ghost && u.s > S.step);   // inte bara en genomskinlig skugga
  const vp = window.THREE && new THREE.Vector3(), vd = window.THREE && new THREE.Vector3();
  /* nummer göms när något annat skåp, en gavel eller en skiva står framför */
  const see = window.THREE && new THREE.Raycaster(); let seenAt = 0, late = 0;
  function cover() {
    const now = performance.now(); clearTimeout(late);
    if (now - seenAt < 140) { late = setTimeout(labels, 150); return; }
    seenAt = now; const list = [];
    Kitchen.root.traverseVisible(o => { if (o.isMesh && o.userData.part && real(o.userData.part.userData)) list.push(o); });
    marks.forEach(m => {
      if (!m.n) return; vd.copy(m.pos).sub(cam.position); see.far = vd.length() - .06; see.set(cam.position, vd.normalize());
      m.hid = see.intersectObjects(list, false).some(q => { const p = q.object.userData.part; return p.userData.nr !== m.nr && (p.parent !== m.g || m.g === Kitchen.root); });
    });
  }
  function labels() {
    const w = $('stage').clientWidth, h = $('stage').clientHeight, taken = []; if (!S.m) cover();
    const st = $('stage').getBoundingClientRect(), busy = ['views', S.m ? 'lens' : 'sliders'].map(i => $(i).getBoundingClientRect()).filter(b => b.width).map(b => [b.left - st.left, b.top - st.top, b.right - st.left, b.bottom - st.top]), top = $('views').offsetWidth ? busy[0][3] : 0;
    marks.slice().reverse().forEach(m => {
      vp.copy(m.pos).project(cam); const lim = m.n ? 1 : 1.12; let on = vp.z < 1 && Math.abs(vp.x) < lim && Math.abs(vp.y) < lim;
      if (on && m.n && !S.hit.length) on = !m.hid && m.own && m.own.visible && real(m.own.userData) && vd.copy(cam.position).sub(m.pos).dot(m.n) > 0;
      let x = (vp.x + 1) / 2 * w, y = (1 - vp.y) / 2 * h; const ow = m.e.offsetWidth / 2;
      if (!m.n) { x = Math.max(ow + 6, Math.min(w - ow - 6, x)); y = Math.max(top + 18, Math.min(h - 18, y)); const b = $('views').offsetWidth ? busy[1] : busy[0]; if (b && x + ow > b[0] && y + 14 > b[1]) y = b[1] - 18; }
      else if (busy.some(b => x + 13 > b[0] && x - 13 < b[2] && y + 13 > b[1] && y - 13 < b[3])) on = false;
      if (on && !m.n) for (let i = 0; i < 4 && taken.some(t => Math.abs(t[0] - x) < t[2] + ow && Math.abs(t[1] - y) < 26); i++) y += 27;   // etiketter får inte täcka varandra
      if (on && m.n && taken.some(t => Math.abs(t[0] - x) < t[2] + 13 && Math.abs(t[1] - y) < 25)) on = false;   // nummer viker för mått
      if (on) taken.push([x, y, ow + 4]);
      m.e.style.visibility = on ? 'visible' : 'hidden';
      if (on) m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    });
  }

  /* ---------- klick på delar ---------- */
  function pick() {
    const ray = new THREE.Raycaster(), el = ren.domElement; let d = null;
    el.addEventListener('pointerdown', e => d = [e.clientX, e.clientY]);
    el.addEventListener('pointerup', e => {
      if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6) return;
      const r = el.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
      const seen = m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
      const hit = ray.intersectObject(S.m ? Bench.root : Kitchen.root, true).find(h => h.object.isMesh && h.object.userData.part && h.object.userData.part.userData.name && seen(h.object) && (S.m || real(h.object.userData.part.userData)));
      if (!hit) { $('info').hidden = true; return; }
      if (S.cab === 'alla' && SKAPFILM[hit.object.userData.part.userData.nr]) return cab(hit.object.userData.part.userData.nr);
      const u = hit.object.userData.part.userData, no = (u.art || '').replace(/^(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3');
      $('info').innerHTML = `<b>${u.name}</b>${[u.size, u.nr && 'Skåp ' + u.nr, no && 'Art.nr ' + no].filter(Boolean).join('<br>')}${u.s ? `<br><button class="go" data-go="${u.s}">Monteras i steg ${u.s}</button>` : ''}${!S.cab && SKAP.some(c => c.nr === u.nr) ? `<br><button class="go" data-skap="${u.nr}">Visa allt till skåp ${u.nr}</button>` : ''}<button class="x" aria-label="Stäng">×</button>`;
      $('info').hidden = false;
    });
    $('info').addEventListener('click', e => { if (e.target.closest('.x')) $('info').hidden = true; });
  }

  /* ---------- panelen ---------- */
  const rows = (list) => list.map(([a, n]) => { const b = art[a]; return `<li><b>${n}</b><span>${b[1]} ${b[2]}${b[3] ? ', ' + b[3] : ''}<small>${a.replace(/^(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3')}</small></span></li>`; }).join('');
  const where = {}; STEPS.forEach((s, i) => (s.parts || []).forEach(([a]) => (where[a] = where[a] || []).push(i + 1)));
  /* per skåp: IKEA:s fördelning av artiklarna, med avbockning när leveransen sorteras */
  const cabOf = n => SKAP.find(c => String(c.nr) === String(n)), isCab = c => typeof c.nr === 'number', label = c => isCab(c) ? `Skåp ${c.nr}` : '', key = (c, a) => 'd:' + c.nr + ':' + a, found = c => c.a.filter(x => got.has(key(c, x[0]))).length;
  const stepOf = (c, a) => { const w = where[a] || []; return !c.s ? 0 : w.includes(c.s) ? c.s : w[0]; };
  const check = (k, t, d, st) => `<li><input type="checkbox" id="c-${k}" data-got="${k}" ${got.has(k) ? 'checked' : ''}><div><label for="c-${k}">${t}</label><p>${d ? `<small>${d}</small>` : ''}${(st || []).map(n => `<button data-go="${n}">Steg ${n}</button>`).join('')}</p></div></li>`;
  function cabPane(c) {
    const st = new Set(c.a.map(x => stepOf(c, x[0]))); if (c.s) st.add(c.s); if (c.b) st.add(6); if (isCab(c) && /^METOD/.test(art[c.a[0][0]][1])) st.add(5); if (c.h || c.k) st.add(29); if (c.nr === 3) st.add(23); if (c.nr === 15 || c.nr === 16) st.add(24); st.delete(0); st.delete(undefined);
    const gem = lista(plock(c).map(p => styck(p.a, p.n)));
    const f = SKAPFILM[c.nr], s = 's' + c.nr, pack = S.tab === 'delar';
    const delar = `<h2>Delarna till ${f && /^(Gavel|Passbit)/.test(c.t) || !f ? 'det här' : 'skåpet'}</h2><p class="meta" id="found" role="status">${found(c)} av ${c.a.length} rader avbockade</p>
      <ul class="arts pick">${c.a.map(([a, n]) => { const b = art[a]; return check(key(c, a), `<b>${n}×</b> ${b[1]} ${b[2]}${b[3] ? ', ' + b[3] : ''}`, a.replace(/^(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3'), [stepOf(c, a)].filter(Boolean)); }).join('')}</ul>
      ${gem ? `<p class="tip">Plocka ur de gemensamma paketen: <b>${gem}</b>.</p>` : ''}${c.e ? `<p class="tip">Köps separat: ${c.e}.</p>` : ''}${c.n ? `<p class="tip">${c.n}</p>` : ''}`;
    const bygg = f ? `<h2>Så monteras ${/^(Gavel|Passbit)/.test(c.t) ? 'det' : 'skåpet'}</h2><div class="list caps">${f.av.map(([r], j) => { const m = f.lista.findIndex(l => l[2] === j) + 1; return `<button data-mont="${c.nr}" data-i="${m}"><span>${j + 1}</span><span>${r}</span><span>${f.lista.filter(l => l[2] === j).length} moment</span></button>`; }).join('')}</div>` : '';
    return `<p class="meta"><button class="back" ${pack ? 'data-t="koll"' : 'data-t="skap"'}>${pack ? 'Alla delar per skåp' : 'Alla skåp'}</button></p><h1>${namn(c)}</h1>${f ? `<p>${f.v}</p>
      <button class="main wide" style="margin-top:14px" data-mont="${c.nr}" data-i="1">Montera i 3D, ${f.lista.length} moment</button>${Film.finns(s) ? `<button class="quiet wide" data-film="${s}">Se filmen, ${Film.tid(FILMER[s].l)}</button>` : ''}` : ''}<button class="quiet wide" data-koll="${c.nr}">Kolla att alla delar finns</button>
      ${pack ? delar + bygg : bygg + delar}${Benkarta.ett(c.nr)}${f ? klarRad(c.nr) : ''}
      ${st.size ? `<h2>Steg som rör ${isCab(c) ? 'skåpet' : 'delarna'}</h2><div class="list">${[...st].sort((a, b) => a - b).map(n => `<button data-go="${n}"><span>${n}</span><span>${STEPS[n - 1].t}</span><span>${done.has(n) ? 'Klart' : ''}</span></button>`).join('')}</div>` : ''}`;
  }
  const namn = c => isCab(c) && !/^(Gavel|Passbit)/.test(c.t) ? `Skåp ${c.nr}. ${c.t}` : c.t, klarRad = n => `<label class="done"><input type="checkbox" data-klar="${n}" ${klara.has(n) ? 'checked' : ''}> ${/^(Gavel|Passbit)/.test(cabOf(n).t) ? 'Det här' : 'Skåpet'} är klart</label>`;
  /* startsidan: alla skåp att välja bland */
  const BYGG = SKAP.filter(c => SKAPFILM[c.nr]), granne = (n, d) => { const i = BYGG.findIndex(c => c.nr === n) + d; return BYGG[i] && BYGG[i].nr; };
  const vidare = () => !sist ? '' : sist[0] ? `<button class="main wide" style="margin-top:14px" data-mont="${sist[0]}" data-i="${sist[2]}">Fortsätt: ${/^(Gavel|Passbit)/.test(cabOf(sist[0]).t) ? cabOf(sist[0]).t.toLowerCase() : 'skåp ' + sist[0]}, moment ${sist[2]}</button>` : `<button class="main wide" style="margin-top:14px" data-go="${sist[1]}" data-gm="${sist[2]}">Fortsätt: steg ${sist[1]}${sist[2] ? ', moment ' + sist[2] : ''}</button>`;
  const allaPane = () => S.ben ? `<p class="meta"><button class="back" data-t="skap">Alla skåp</button></p>${Benkarta.sida()}` : `<h1>Välj ett skåp att montera</h1><p class="meta">Tryck på ett skåp i köket eller i listan. Då visas bara det skåpet, från kartong till färdigt.</p>${vidare()}<button class="quiet wide" data-list="art" style="margin-top:14px">Skanna en låda och hitta skåpet</button><button class="quiet wide" data-t="koll">Kolla att alla delar finns</button><button class="quiet wide" data-ben>Karta över benen</button>
    ${[...new Set(BYGG.map(c => c.g))].map(g => `<h2>${g}</h2><div class="kort">${BYGG.filter(c => c.g === g).map(c => `<button data-skap="${c.nr}"><img src="bild/skap-${String(c.nr).padStart(2, '0')}.webp" alt="" width="300" height="225" loading="lazy"><b>${c.nr}. ${c.t}</b><small>${SKAPFILM[c.nr].lista.length} moment${klara.has(c.nr) ? '. <strong>Klart</strong>' : ''}</small></button>`).join('')}</div>`).join('')}
    <p class="foot">Ska ni bygga hela köket från början? Då står ordningen under <button class="lank" data-t="alla">Alla steg</button>.</p>`;
  /* filmerna: kapitlen i den som spelas, annars hela listan, per skåp eller per steg */
  const filmRad = (n, nr, t) => `<button data-film="${n}"><span>${nr}</span><span>${t}</span><span>${Film.tid(FILMER[n].l)}</span></button>`;
  const filmTitel = n => { if (!Film.arSkap(n)) return `Steg ${n}. ${STEPS[n - 1].t}`; return namn(cabOf(Film.nummer(n))); };
  const filmSteg = () => PHASES.map((p, i) => { const r = STEPS.map((s, j) => s.ph === i && Film.finns(j + 1) ? filmRad(j + 1, j + 1, s.t) : '').join(''); return r && `<h2>${p}</h2>${r}`; }).join('');
  const filmSkap = () => [...new Set(SKAP.map(c => c.g))].map(g => { const r = SKAP.filter(c => c.g === g && Film.finns('s' + c.nr)).map(c => filmRad('s' + c.nr, c.nr, c.t)).join(''); return r && `<h2>${g}</h2>${r}`; }).join('');
  function filmPane() {
    if (!Film.n) {
      const val = [['skap', 'Per skåp', 'En film per skåp, från kartong till färdigt skåp, med skåpets egna mått, lådor och luckor'], ['steg', 'Per steg', 'En film per steg, i den ordning köket byggs']].filter(v => Film.alla(v[0] === 'skap').length); if (!val.length) return '<h1>Filmer</h1>';
      const v = val.find(x => x[0] === S.film) || val[0], a = Film.alla(v[0] === 'skap'), l = a.reduce((x, n) => x + FILMER[n].l, 0);
      return `<h1>${Object.keys(FILMER).length} filmer med svensk röst</h1>${val.length > 1 ? `<div class="seg" role="group" aria-label="Sortera filmerna">${val.map(x => `<button data-filmer="${x[0]}" aria-pressed="${x === v}">${x[1]}</button>`).join('')}</div>` : ''}<p class="meta" style="margin:14px 0 4px">${v[2]}. ${a.length} filmer, ${Math.round(l / 60)} minuter sammanlagt.</p><div class="list">${v[0] === 'skap' ? filmSkap() : filmSteg()}</div><p class="foot">Rösten är datorgjord (Sten-TTS). Texten syns i bild, så filmerna går att följa utan ljud.</p>`;
    }
    const n = Film.n, k = Film.kap(), sk = Film.arSkap(n);
    return `<p class="meta"><button class="back" data-t="film">Alla filmer</button></p><h1>${filmTitel(n)}</h1><p class="meta">Tryck på ett moment för att hoppa dit.</p><div class="list kap">${FILMER[n].k.map((q, i) => `${q[2] && q[2] !== q[1] ? `<h2>${q[2]}</h2>` : ''}<button data-film="${n}" data-kap="${i}" ${i === k ? 'aria-current="step"' : ''}><span>${sk ? (i > 1 && i < FILMER[n].k.length - 1 ? i - 1 : '') : i || ''}</span><span>${q[1]}</span><span>${Film.tid(q[0])}</span></button>`).join('')}</div>${sk ? `<button class="quiet wide" data-skap="${Film.nummer(n)}">Öppna i 3D, med alla delar</button>` : `<button class="quiet wide" data-go="${n}">Öppna steget i 3D</button>`}`;
  }
  function film(n, k) { if (!Film.finns(n)) return; leave(); S.playing = false; S.tab = 'film'; S.film = Film.arSkap(n) ? 'skap' : 'steg'; Film.oppna(n, k); pane(); mark('#film-' + String(n).replace('s', 'skap-')); bar(); }
  Film.api = { visa: n => film(n), titel: filmTitel, ut() { const n = Film.n; Film.stang(); if (Film.arSkap(n)) cab(Film.nummer(n)); else go(n, { still: true }); }, byt(n, k) { document.querySelectorAll('.kap button').forEach((b, i) => { if (i === k) { b.setAttribute('aria-current', 'step'); const p = $('pane'), y = b.offsetTop - p.offsetTop; if (matchMedia('(min-width:901px)').matches && (y < p.scrollTop || y > p.scrollTop + p.clientHeight - 60)) p.scrollTop = y - 90; } else b.removeAttribute('aria-current'); }); } };
  /* byggplanen */
  const toolSteps = r => STEPS.map((s, i) => [...s.tools, ...det(s).flatMap(id => Bench.defs[id].m.flatMap(m => ((m[2] || {}).tool || '').split(', ')))].some(t => t && !EJVERKTYG.test(t) && r.test(t)) ? i + 1 : 0).filter(Boolean);
  const spans = a => { const o = []; a.forEach(n => { const l = o[o.length - 1]; if (l && l[1] === n - 1) l[1] = n; else o.push([n, n]); }); return o.map(([x, y]) => x === y ? x : y === x + 1 ? `${x}, ${y}` : `${x}–${y}`).join(', '); };
  function planPane() {
    const here = PLAN.findIndex(d => d.st.some(n => !done.has(n)));
    return `<h1>Byggplan, dag för dag</h1><p class="meta">Ett förslag för två personer som inte har byggt kök förut. Flytta gränserna som det passar er, men behåll ordningen.</p>
      <h2>Boka i god tid</h2><ul class="book"><li><b>Rörmokare</b> till steg 2 och 19, två besök.</li><li><b>Elektriker</b> till steg 2, 20 och 21, två besök. Ugn, mikro och kyl kopplas samma dag om de har fast anslutning.</li><li><b>En tredje person</b> till steg 17. Långsidans skiva är 3,4 meter lång.</li></ul>
      ${PLAN.map((d, i) => `<section class="day" ${i === here ? 'data-here' : ''}><p class="meta">${d.d}${i === here ? '. Här är ni nu' : ''}</p><h2>${d.t}</h2>${d.w ? `<ul class="tools">${d.w.map(w => `<li><strong>${w}</strong></li>`).join('')}</ul>` : ''}
        <div class="list">${d.st.map(n => `<button data-go="${n}"><span>${n}</span><span>${STEPS[n - 1].t}</span><span>${done.has(n) ? 'Klart' : ''}</span></button>`).join('')}</div>
        <p><b>Samtidigt:</b> ${d.sam}</p><p><b>Klart för dagen när:</b> ${d.ok}</p></section>`).join('')}
      <h2 id="kop">Köp i förväg, ingår inte</h2><ul class="arts pick">${KOP.map((k, i) => check('k:' + i, k[0], k[1], k[2])).join('')}</ul>
      <h2>Verktyg till hela bygget</h2><ul class="arts pick">${VERKTYG.map((v, i) => check('v:' + i, v[0], [v[1], 'Steg ' + spans(toolSteps(v[2]))].filter(Boolean).join('. ').replace('.. ', '. '))).join('')}</ul>`;
  }
  /* hitta låda: numret på kartongen -> skåpen den hör till */
  const num = s => s.replace(/^(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3'), skapTill = a => SKAP.filter(c => c.a.some(x => x[0] === a)).map(c => ({ c, n: c.a.find(x => x[0] === a)[1] })), hittad = a => skapTill(a).every(t => got.has(key(t.c, a)));
  /* paket som delas ut mellan skåpen, alltid 2 i varje: artikel -> hur många skåpet ska ha */
  const DELAS = { '60609622': { f: 'h', ord: ['handtag', 'handtag'], rost: 'p-h' }, '90609625': { f: 'k', ord: ['knopp', 'knoppar'], rost: 'p-k' }, '70556067': { f: 'b', ord: ['ben', 'ben'], rost: 'p-b' } };
  const PAKET = ['60609622', '90609625', '70556067'], styck = (a, n) => `${n} ${DELAS[a].ord[n > 1 ? 1 : 0]}`, plock = c => PAKET.filter(a => c[DELAS[a].f]).map(a => ({ a, n: c[DELAS[a].f] }));
  const oppna = (c, a, n) => { const p = Math.floor(n / 2), los = a === '90609625' ? 'en lös' : 'ett löst'; return `${n % 2 ? p ? `Ta ${p > 1 ? p : 'ett'} paket och ${los}. Finns det inte, öppna ett paket till.` : `Ta ${los} om det finns, annars öppna ett paket.` : `Ta ${p > 1 ? p : 'ett'} paket.`} Det är 2 i varje paket (${num(a)}).${DELAS[a].f === 'b' && c.bd ? ` Två ben till delas med skåp ${c.bd}.` : ''}`; };
  const fordelat = as => `<table class="delas"><thead><tr><th>Skåp</th>${as.map(a => `<th>${DELAS[a].ord[1].replace(/^./, x => x.toUpperCase())}</th>`).join('')}</tr></thead><tbody>${SKAP.filter(c => as.some(a => c[DELAS[a].f])).sort((x, y) => x.nr - y.nr).map(c => `<tr><td>${c.nr}. ${c.t}</td>${as.map(a => `<td>${c[DELAS[a].f] || ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const FABRIK = a => /HACKBOL|YTTRE/.test(art[a][1]);
  const kort = t => isCab(t.c) ? 'skåp ' + t.c.nr : t.c.nr === 'reserv' ? 'reserv' : 'hela köket', lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' och ' + l[l.length - 1];
  const tillText = t => { const s = t.filter(x => isCab(x.c)).map(x => x.c.nr).sort((x, y) => x - y), o = t.filter(x => !isCab(x.c)).map(kort); return [s.length ? 'Skåp ' + lista(s) : '', ...o].filter(Boolean).join(', ').replace(/^./, x => x.toUpperCase()); };
  const artRad = a => { const b = art[a]; return `<button data-art="${a}"><span><b>${num(a)}</b> ${b[1]} ${b[2]}${b[3] ? ', ' + b[3] : ''}</span><span>${FABRIK(a) ? 'Ingen låda' : tillText(skapTill(a))}${!FABRIK(a) && hittad(a) ? ' <strong>Hittad</strong>' : ''}</span></button>`; };
  function artSvar(a) {
    const b = art[a], t = skapTill(a), tot = b[4], d = DELAS[a], al = Object.keys(ALIAS).find(k => ALIAS[k] === a);
    if (FABRIK(a)) return `<div class="svar"><h2>Kommer inte som egen låda</h2><p>${b[1]} ${b[2]} är arbete och kanter som görs på fabriken.</p></div>`;
    return `<div class="svar"><h2>${a === '42465235' ? 'Bänkskivan vid skåp 9' : tillText(t)}</h2><p><b>${b[1]}</b> ${b[2]}${b[3] ? ', ' + b[3] : ''}<br><small>${num(a)}${al ? `, på fraktsedeln ${num(al)}` : ''}. ${d ? `${tot} paket med 2 i varje, ${tot * 2} ${d.ord[1]}` : tot + ' st'} i hela köket.</small></p>
      ${t.length > 1 ? '<p class="tip">Lådorna är likadana, så det spelar ingen roll vilken som hamnar var.</p>' : ''}
      <ul>${t.map(({ c, n }) => `<li>${SKAPFILM[c.nr] ? `<img src="bild/skap-${String(c.nr).padStart(2, '0')}.webp" alt="" width="300" height="225">` : '<i></i>'}<div><b>${namn(c)}</b><small>${isCab(c) ? c.g + '. ' : ''}${n} st hit${lagda(c, a, n) && !got.has(key(c, a)) ? `, ${lagda(c, a, n)} hittad` : ''}</small></div><label><input type="checkbox" data-got="${key(c, a)}" ${got.has(key(c, a)) ? 'checked' : ''}> Hittad</label></li>`).join('')}</ul>
      ${d ? `<h2 class="liten">Så många ska till varje skåp</h2>${fordelat([a])}${a === '70556067' ? '<button class="quiet wide" data-ben>Se var benen sitter på kartan</button>' : ''}` : ''}${a === '42465235' ? '<p class="tip">Diskhon hör till skåp 9. Den ska egentligen sitta limmad under bänkskivan. Kom den löst, fråga IKEA innan ni lägger skivan.</p>' : ''}
      <p class="tip">${t.some(x => isCab(x.c)) ? 'Skriv skåpnumret stort på lådan innan ni ställer undan den.' : 'Skriv ' + (a === '42465235' ? 'BÄNKSKIVA' : t[0].c.nr === 'reserv' ? 'RESERV' : 'HELA KÖKET') + ' stort på lådan och ställ den för sig.'}</p></div>`;
  }
  /* skannern: nästa skåp som saknar en låda med det här numret. antal = hittade när ett skåp ska ha flera likadana */
  const MAL = { bank: 'Bänkskivan', gem: 'Hela köket', ljus: 'Belysningen', reserv: 'Reserv' };
  const lagda = (c, a, n) => got.has(key(c, a)) ? n : Math.min(n, antal[key(c, a)] || 0);
  const rakna = () => { let f = 0, n = 0; SKAP.forEach(c => c.a.forEach(([a, k]) => { if (!FABRIK(a)) { n += k; f += lagda(c, a, k); } })); return `${f} av ${n} delar är hittade`; };
  function plats(a, nr) {   // nr = 1 för nästa låda, 2 för den därefter, när flera skannas på en gång
    const b = art[a], t = skapTill(a).sort((x, y) => (isCab(x.c) ? x.c.nr : 99) - (isCab(y.c) ? y.c.nr : 99)), tot = t.reduce((s, x) => s + x.n, 0), f = t.reduce((s, x) => s + lagda(x.c, a, x.n), 0), led = t.flatMap(x => Array(x.n - lagda(x.c, a, x.n)).fill(x)), m = led[(nr || 1) - 1], c = (m || t[0]).c, bas = { a, tot, namn: b[1], text: b[2] + (b[3] ? ', ' + b[3] : '') };
    if (!m) return Object.assign(bas, { klar: true, titel: 'Redan hittad', under: `${tot > 1 ? `Alla ${tot} lådor med det här numret är avbockade.` : 'Lådan är redan avbockad.'} ${tillText(t)}.`, rost: 'klar' });
    return Object.assign(bas, { i: f + (nr || 1), k: key(c, a), n: m.n, titel: isCab(c) ? 'Skåp ' + c.nr : MAL[c.nr], delas: DELAS[a] ? fordelat([a]) : '', under: isCab(c) ? `${c.t}. ${c.g}.` : c.t + '.', bild: SKAPFILM[c.nr] ? `bild/skap-${String(c.nr).padStart(2, '0')}.webp` : '', rost: isCab(c) ? 'skap-' + c.nr : c.nr });
  }
  const lagd = p => { const n = (antal[p.k] || 0) + 1; if (n >= p.n) { got.add(p.k); delete antal[p.k]; } else antal[p.k] = n; save(); };
  /* kolla delar: välj ett skåp, skanna eller bocka av, se vad som saknas. Skild från sorteringen, så att man kan dubbelkolla */
  const kollRader = c => c.a.filter(x => !FABRIK(x[0])).map(([a, n]) => ({ id: a, n, t: `<b>${art[a][1]}</b> ${art[a][2]}${art[a][3] ? ', ' + art[a][3] : ''}`, u: num(a) }))
    .concat(plock(c).map(p => ({ id: p.a, n: 1, plock: p.n, t: `<b>${styck(p.a, p.n)}</b>`, u: oppna(c, p.a, p.n) })), c.e ? { id: 'e', n: 1, t: `<b>${c.e}</b>`, u: 'Köps separat' } : [])
    .map(r => Object.assign(r, { har: Math.min(r.n, (koll[c.nr] || {})[r.id] || 0) }));
  const kollSum = c => { const r = kollRader(c), n = r.reduce((s, x) => s + x.n, 0), har = r.reduce((s, x) => s + x.har, 0); return { r, n, har, kvar: n - har, borjat: !!koll[c.nr] }; };
  const taggfri = t => t.replace(/<[^>]+>/g, ''), skapNamn = c => isCab(c) ? 'skåp ' + c.nr : MAL[c.nr].toLowerCase();
  function kollSatt(c, id, v) {
    const r = kollRader(c).find(x => x.id === id); if (!r) return; v = Math.max(0, Math.min(r.n, v)); (koll[c.nr] = koll[c.nr] || {})[id] = v;
    if (c.a.some(x => x[0] === id) && v > lagda(c, id, r.n)) { const k = key(c, id); if (v >= r.n) { got.add(k); delete antal[k]; } else antal[k] = v; } save();
  }
  /* svaret till skannern. ja = räkna även om det redan finns en likadan */
  function kolla(nr, a, ja) {
    const c = cabOf(nr), r = kollRader(c).find(x => x.id === a), b = art[a], ut = (typ, titel, under, rost) => { const s = kollSum(c); return { a, typ, titel, under, rost, namn: b[1], text: b[2] + (b[3] ? ', ' + b[3] : ''), har: s.har, n: s.n, kvar: s.r.filter(x => x.har < x.n).map(x => (x.n - x.har > 1 ? x.n - x.har + ' st ' : '') + taggfri(x.t)) }; };
    if (!r && DELAS[a]) return ut('fel', 'Behövs inte här', `${skapNamn(c).replace(/^./, x => x.toUpperCase())} ska inte ha några ${DELAS[a].ord[1]}.`, ['fel', 'gem']);
    const pl = r && r.plock, ta = pl ? `Plocka ${styck(a, pl)}` : '';
    if (!r) { const t = skapTill(a), p = plats(a), m = p.klar ? t.find(x => isCab(x.c)) || t[0] : null; return ut('fel', 'Fel skåp', `Den hör till ${tillText(t).replace(/^./, x => x.toLowerCase())}.`, ['fel', m ? isCab(m.c) ? 'skap-' + m.c.nr : m.c.nr : p.rost]); }
    if (r.har >= r.n) if (pl) return ut('redan', ta, `${r.u} De är redan avbockade.`, ['redan', DELAS[a].rost + pl]); else return ut('redan', 'Redan räknad', r.n > 1 ? `Alla ${r.n} finns.` : 'Den här delen är med.', ['redan']);
    if (r.har && !ja) return ut('entill', 'En till?', `${r.har} av ${r.n} är räknade. Är det här en till likadan låda?`, ['entill']);
    kollSatt(c, a, r.har + 1); const klar = !kollSum(c).kvar; if (pl) return ut(klar ? 'allt' : 'ratt', ta, r.u + (klar ? ` Nu finns alla delar till ${skapNamn(c)}.` : ''), ['ratt', DELAS[a].rost + pl].concat(klar ? 'allt' : [])); return klar ? ut('allt', 'Allt finns', `Alla delar till ${skapNamn(c)} är med.`, ['ratt', 'allt']) : ut('ratt', 'Rätt', `Den hör till ${skapNamn(c)}.${r.n > 1 ? ` ${r.har + 1} av ${r.n} räknade.` : ''}`, ['ratt']);
  }
  const kollRad = (c, r) => `<li ${r.plock ? `class="${r.har ? 'har' : ''}"` : ''}><div>${r.t}<small>${r.u}${r.har < r.n && c.a.some(x => x[0] === r.id) && lagda(c, r.id, r.n) > r.har ? '. Avbockad när ni sorterade' : ''}</small></div>${r.n > 1 ? `<span class="antal"><button data-kn="${r.har - 1}" data-kid="${r.id}" aria-label="En mindre" ${r.har ? '' : 'disabled'}>−</button><b>${r.har} av ${r.n}</b><button data-kn="${r.har + 1}" data-kid="${r.id}" aria-label="En till" ${r.har < r.n ? '' : 'disabled'}>+</button></span>` : `<button class="quiet" data-kn="${r.har ? 0 : 1}" data-kid="${r.id}">${r.plock ? r.har ? 'Ångra' : 'Plockat' : r.har ? 'Ta bort' : 'Finns'}</button>`}</li>`;
  function kollInne(c) {
    const s = kollSum(c), pl = s.r.filter(r => r.plock), sak = s.r.filter(r => !r.plock && r.har < r.n), fin = s.r.filter(r => !r.plock && r.har >= r.n);
    return `<div class="lage ${s.kvar ? '' : 'klar'}" role="status"><b>${s.kvar ? s.borjat ? `${s.kvar} ${s.kvar > 1 ? 'delar' : 'del'} saknas` : `${s.n} delar att kolla` : 'Allt finns'}</b><span>${s.har} av ${s.n}</span><i style="--w:${s.har / s.n * 100}%"></i></div>
      ${pl.length ? `<p class="behov">Plocka ur gemensamma paket: <b>${lista(plock(c).map(p => styck(p.a, p.n)))}</b></p>` : ''}${s.kvar ? Skanna.knappar() : SKAPFILM[c.nr] ? `<button class="main wide" data-mont="${c.nr}" data-i="1">Börja montera</button>` : ''}
      ${pl.length ? `<h2>Plocka ur de gemensamma paketen</h2><ul class="koll plock">${pl.map(r => kollRad(c, r)).join('')}</ul>` : ''}${c.nr === 'gem' ? `<h2>Så många ska till varje skåp</h2>${fordelat(PAKET)}<button class="quiet wide" data-ben>Karta över benen</button>` : ''}
      ${sak.length ? `<h2>${s.borjat ? 'Saknas' : 'Ska finnas'}</h2><ul class="koll">${sak.map(r => kollRad(c, r)).join('')}</ul>` : ''}${fin.length ? `<h2>Finns</h2><ul class="koll finns">${fin.map(r => kollRad(c, r)).join('')}</ul>` : ''}
      ${s.borjat ? `<div class="par">${s.kvar ? `<button class="quiet" data-kopia="${c.nr}">Kopiera det som saknas</button>` : ''}<button class="quiet" data-om="${c.nr}">Börja om kollen</button></div>` : ''}${c.n ? `<p class="tip">${c.n}</p>` : ''}`;
  }
  const kollPane = c => `<p class="meta"><button class="back" data-t="koll">Alla skåp</button></p><h1>${namn(c)}</h1><div id="kollen">${kollInne(c)}</div>`;
  function kollLista() {
    const kvar = SKAP.filter(c => { const s = kollSum(c); return s.borjat && s.kvar; });
    return `<h1>Kolla att alla delar finns</h1><p class="meta">Välj ett skåp. Skanna sedan lådorna eller bocka av dem, så ser ni vad som saknas.</p><div class="list caps">${[...new Set(SKAP.map(c => c.g))].map(g => `<h2>${g}</h2>` + SKAP.filter(c => c.g === g).map(c => { const s = kollSum(c); return `<button data-koll="${c.nr}"><span>${isCab(c) ? c.nr : ''}</span><span>${c.t}</span><span>${!s.borjat ? s.n + ' delar' : s.kvar ? `<strong>${s.kvar} saknas</strong>` : 'Allt finns'}</span></button>`; }).join('')).join('')}</div>${kvar.length ? '<div class="par"><button class="quiet" data-kopia="alla">Kopiera allt som saknas</button></div>' : ''}`;
  }
  const saknasText = l => l.map(c => `Saknas till ${isCab(c) ? `skåp ${c.nr} (${c.t})` : c.t.toLowerCase()}:\n` + kollSum(c).r.filter(r => r.har < r.n).map(r => `- ${r.plock ? taggfri(r.t) + ', ' + num(r.id) : `${r.n - r.har} st ${taggfri(r.t)}, ${r.u}`}`).join('\n')).join('\n\n');
  function kollVal() { S.tab = 'koll'; Film.stang(); S.hit = []; S.cab = 'alla'; S.sk = S.m = 0; S.playing = false; S.k = 1; $('scrub').value = 1; S.open = S.explode = 0; $('s-open').value = $('s-exp').value = 0; $('info').hidden = true; pane(); bar(); mark('#koll'); if (ok) { buildMarks(); refresh(); view(ALLCAM); } }
  const kollSkap = nr => { S.tab = 'koll'; cab(nr); };
  /* söktexten -> [träffar, är de bara lika?]. Siffror matchas mot numret, annars mot namnet */
  function sok(q) {
    const d = q.replace(/[\s.,-]/g, ''), alla = [...BOM.map(b => [b[0], b[0]]), ...Object.entries(ALIAS)], uniq = l => [...new Set(l.map(x => x[1]))];
    if (!/^\d+$/.test(d)) { const w = q.toLowerCase().split(/\s+/); return [BOM.filter(b => { const t = b.slice(0, 4).join(' ').toLowerCase(); return w.every(x => t.includes(x)); }).map(b => b[0]), false]; }
    const hit = uniq(alla.filter(x => x[0].startsWith(d))); if (hit.length) return [hit, false]; const mitt = uniq(alla.filter(x => x[0].includes(d))); if (mitt.length) return [mitt, false];
    if (d.length !== 8) return [[], false];
    const fel = x => [...x].filter((c, i) => c !== d[i]).length, m = Math.min(...alla.map(x => fel(x[0]))); return [m <= 2 ? uniq(alla.filter(x => fel(x[0]) === m)) : [], true];
  }
  function ladaTraffar() {
    const q = $('q').value.trim(), [l, lika] = q ? sok(q) : [BOM.map(b => b[0]).sort(), false], en = l.length === 1 && !lika && q; S.q = q; S.art = en ? l[0] : '';
    $('hits').innerHTML = en ? artSvar(l[0]) : !l.length ? '<p class="warn">Ingen låda i ritningen har det numret eller namnet. Kontrollera siffrorna i den svarta rutan på lådan.</p>' : `${lika ? '<p class="warn">Numret finns inte i ritningen. Menade ni något av de här?</p>' : q ? '' : '<h2>Alla nummer i ordning</h2>'}<div class="nummer">${l.map(artRad).join('')}</div>`;
    S.hit = en ? skapTill(l[0]).flatMap(t => isCab(t.c) ? [t.c.nr] : []).concat(l[0] === '42465235' ? [9] : []) : []; if (ok) { buildMarks(); refresh(); } mark('#lada' + (en ? '-' + l[0] : ''));
  }
  function ladaPane() {
    return `${Skanna.knappar()}<label for="q" class="rad" style="margin-top:14px">${S.ord ? 'Skriv namnet, till exempel maximera' : 'Eller skriv numret i den svarta rutan'}</label><div class="sokrad"><input id="q" type="text" inputmode="${S.ord ? 'text' : 'numeric'}" autocomplete="off" placeholder="${S.ord ? 'maximera' : '304.170.40'}"><button class="quiet" id="q-rensa">Rensa</button></div><button class="lank" id="q-ord">${S.ord ? 'Sök på nummer' : 'Sök på namn i stället'}</button><div id="hits" aria-live="polite"></div><p class="meta" id="found" role="status" style="margin-top:18px">${rakna()}</p>`;
  }
  function lada(q) {
    Film.stang(); S.tab = 'delar'; S.list = 'art'; S.cab = 'alla'; S.sk = S.m = 0; S.playing = false; S.k = 1; $('scrub').value = 1; S.open = S.explode = 0; $('s-open').value = $('s-exp').value = 0; $('info').hidden = true; if (q !== undefined) S.q = q;
    pane(); bar(); if (ok) view(ALLCAM);
  }
  /* skåpvyn: hela köket som skugga och ett skåp på riktigt */
  function cab(n) {
    const c = cabOf(n); if (!c) return; Film.stang(); if (S.tab !== 'koll') S.tab = SKAPFILM[c.nr] ? 'skap' : 'delar'; S.list = 'skap'; S.hit = []; S.cab = c.nr; S.sk = S.m = 0; S.playing = false; S.k = 1; $('scrub').value = 1; $('info').hidden = true;
    S.explode = 0; $('s-exp').value = 0; S.open = isCab(c) ? .8 : 0; $('s-open').value = S.open; pane(); bar();
    if (ok) {
      if (isCab(c)) {
        Kitchen.root.visible = true; Kitchen.pose(STEPS.length, 1, { explode: 0, open: S.open, only: solo() }); Kitchen.root.updateMatrixWorld(true);
        const B = new THREE.Box3(); Kitchen.parts.forEach(p => { if (p.userData.nr === c.nr) p.userData.ms.forEach(m => { m.geometry.computeBoundingBox(); B.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); }); });
        const m = B.getCenter(new THREE.Vector3()), pts = []; for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z)); const q = [null, [m.x * 1000, -m.z * 1000, m.y * 1000]]; q.r = 1; q.v = c.v; q.pts = pts; view(q);
      } else { S.cab = c.nr; view(ALLCAM); }
      buildMarks(); refresh();
    }
    mark((S.tab === 'koll' ? '#koll-' : '#skap-') + c.nr);
  }
  /* alla skåp: det färdiga köket att välja ur */
  function alla() {
    Film.stang(); S.hit = []; S.ben = 0; S.tab = 'skap'; S.cab = 'alla'; S.sk = S.m = 0; S.playing = false; S.k = 1; $('scrub').value = 1; S.open = S.explode = 0; $('s-open').value = $('s-exp').value = 0; $('info').hidden = true; pane(); bar();
    if (ok) { view(ALLCAM); buildMarks(); refresh(); } mark('#skap');
  }
  /* kartan över benen ligger under fliken Skåp */
  function benkarta() { alla(); S.ben = 1; pane(); mark('#ben'); if (ok) view([[-116, -700, 11200], [-116, -600, 0]]); }
  /* montera ett enda skåp, moment för moment */
  function mont(n, m, opt) {
    const f = SKAPFILM[n]; if (!f) return; opt = opt || {}; Film.stang(); const near = S.sk === n && S.m && f.lista[S.m - 1], from = S.m; S.cab = 0; S.hit = []; S.sk = n; S.m = Math.max(1, Math.min(f.lista.length, m || 1)); S.tab = 'skap'; S.explode = 0; $('info').hidden = true;
    S.playing = ok && !calm && !opt.still; S.k = S.playing ? 0 : 1; $('scrub').value = S.k; sist = [n, 0, S.m]; pane(); bar(); save(); if (ok) narbild(opt.still || !from || !(near && near[0] === now()[0])); if (loud) read(); mark(`#skap-${n}-${S.m}`);
  }
  function narbild(jump) {
    const [id, i] = now(); Bench.open(id); const f = Bench.frame(i); Bench.cur.lw = 0; const c = [null, f.c]; c.r = f.r || 1; c.v = f.v; c.pts = f.pts; view(c, jump);
    $('lens').lastElementChild.textContent = (Bench.defs[id].m[i - 1][2] || {}).n || ''; buildMarks(); refresh();
  }
  const packa = kollVal;
  const leave = () => { S.hit = []; if (!S.cab && !S.sk) return; if (S.sk) { S.sk = S.m = 0; S.playing = false; S.k = 1; $('scrub').value = 1; } S.cab = 0; S.open = STEPS[S.step - 1].open || 0; $('s-open').value = S.open; if (ok) { view(STEPS[S.step - 1].cam); buildMarks(); refresh(); } };
  const mark = hash => { if (location.hash !== hash) history.replaceState(null, '', hash); };
  function tab(t) { if (t === 'skap') return alla(); if (t === 'delar') return lada(''); if (t === 'koll') return kollVal(); if (S.tab === t && !S.cab && !S.sk) return; leave(); S.tab = t; if (t !== 'film') Film.stang(); pane(); bar(); mark(t === 'film' ? '#film' : t === 'plan' ? '#plan' : '#steg-' + S.step + (S.m ? '-' + S.m : '')); }
  function pane(keep) {
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === S.tab));
    const s = STEPS[S.step - 1], all = flat(S.step); let h = '';
    const rad = (m, n, on) => `<li><button data-m="${n}" ${n === on ? 'aria-current="step"' : ''}><span>${n}</span><span>${m[0]}</span><span>${(m[2] || {}).n || ''}</span></button></li>`;
    const list = (on) => { let n = 0; return S.sk ? SKAPFILM[S.sk].av.map(([r], j) => `<h3 class="gh">${r}</h3><ol class="moms">${SKAPFILM[S.sk].lista.filter(l => l[2] === j).map(([id, i]) => rad(Bench.defs[id].m[i - 1], ++n, on)).join('')}</ol>`).join('') : det(s).map(id => { const d = Bench.defs[id]; return `<h3 class="gh">${d.t}</h3>${d.sub ? `<p class="meta">${d.sub}</p>` : ''}<ol class="moms">${d.m.map(m => rad(m, ++n, on)).join('')}</ol>`; }).join(''); };
    if (S.m && S.tab === (S.sk ? 'skap' : 'steg')) {
      const [id, i, j] = now(), d = Bench.defs[id], m = d.m[i - 1], q = m[2] || {}, f = SKAPFILM[S.sk], a = f && f.av[j], ny = f && (S.m === 1 || f.lista[S.m - 2][2] !== j), slut = f && S.m === f.lista.length;
      h = `<p class="meta"><button class="back" ${f ? `data-skap="${S.sk}">${namn(cabOf(S.sk))}` : `data-m="0">Steg ${S.step}. ${s.t}`}</button></p><p class="meta">${f ? `${a[0]}. Moment ${S.m} av ${f.lista.length}` : `${d.t}, moment ${i} av ${d.m.length}`}</p><h1>${m[0]}</h1>
      ${Film.finns(f ? 's' + S.sk : S.step) ? `<button class="quiet wide" data-film="${f ? 's' + S.sk : S.step}" data-kap="${f ? S.m + 1 : S.m}">Se momentet på film</button>` : ''}
      ${ny ? `<p class="tip" style="margin:0 0 14px">${a[1].startsWith(a[0] + '. ') ? a[1].slice(a[0].length + 2) : a[1]}</p>` : ''}
      ${q.n || q.tool ? `<ul class="tools">${q.n ? `<li class="cnt">${q.n}</li>` : ''}${(q.tool || '').split(', ').filter(Boolean).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
      ${m[1].split('\n').map(t => `<p class="say">${t}</p>`).join('')}${ny && a[4] ? `<p class="warn"><strong>Se upp:</strong> ${a[4]}</p>` : ''}${q.w ? `<p class="warn"><strong>Se upp:</strong> ${q.w}</p>` : ''}${q.tip ? `<p class="tip">${q.tip}</p>` : ''}
      ${slut ? `<p class="tip"><strong>Klart!</strong> ${f.slut}</p>${klarRad(S.sk)}` : ''}
      ${d.kit ? `<details ${i === 1 ? 'open' : ''}><summary>Det här ingår i påsen</summary><ul class="arts kit">${d.kit.map(k => `<li><b>${k[0]}</b><span>${k[1]}${k[2] ? `<small>${k[2]}</small>` : ''}</span></li>`).join('')}</ul></details>` : ''}
      <h2>Alla moment ${f ? 'i ordning' : 'i steget'}</h2>${list(S.m)}${d.src ? `<p class="foot">Bygger på IKEA:s häfte <a href="${d.src[1]}">${d.src[0]}</a>. Säger häftet i er kartong något annat gäller det.</p>` : f ? '<p class="foot">Säger häftet i er kartong något annat gäller häftet.</p>' : '<p class="foot">Allmän arbetsgång. Följ anvisningen till er egen produkt där den säger något annat.</p>'}`;
    } else if (S.tab === 'steg') h = `<p class="meta">Steg ${S.step} av ${STEPS.length}. ${PHASES[s.ph]}</p><h1>${s.t}</h1>
      ${Film.finns(S.step) ? `<button class="main wide" data-film="${S.step}">Se filmen, ${Film.tid(FILMER[S.step].l)} minuter</button>` : ''}
      ${all.length ? `<button class="${Film.finns(S.step) ? 'quiet' : 'main'} wide" data-m="1">Visa närbilderna, ${all.length} moment</button>` : ''}
      ${s.ben ? '<button class="quiet wide" data-ben>Karta: vilka ben till vilket skåp</button>' : ''}${s.tab ? `<h2 class="liten">${s.tab.t}</h2><p class="meta">${s.tab.u}</p><table class="delas matt"><thead><tr>${s.tab.h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${s.tab.r.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
      <ol class="todo">${s.todo.map(t => `<li><span>${t}</span></li>`).join('')}</ol>
      ${s.warn ? `<p class="warn"><strong>Se upp:</strong> ${s.warn}</p>` : ''}${s.tip ? `<p class="tip">${s.tip}</p>` : ''}
      ${all.length ? `<h2>Så monteras delarna</h2>${list(0)}` : ''}
      <h2>Bemanning och verktyg</h2><ul class="tools"><li><strong>${s.who}</strong></li>${s.tools.map(t => `<li>${t}</li>`).join('')}</ul>
      ${s.parts ? `<h2>Delar i steget</h2><ul class="arts">${rows(s.parts)}</ul>` : ''}
      <label class="done"><input type="checkbox" id="done" ${done.has(S.step) ? 'checked' : ''}> Steget är klart</label>`;
    if (S.tab === 'alla') h = `<h1>${done.size} av ${STEPS.length} steg klara</h1><div class="list">${PHASES.map((p, i) => `<h2>${p}</h2>` + STEPS.map((s, j) => s.ph === i ? `<button data-go="${j + 1}" ${j + 1 === S.step ? 'aria-current="step"' : ''}><span>${j + 1}</span><span>${s.t}</span><span>${done.has(j + 1) ? 'Klart' : ''}</span></button>` : '').join('')).join('')}</div>`;
    if (S.tab === 'plan') h = planPane();
    if (S.tab === 'film') h = filmPane();
    if (S.tab === 'skap' && !S.m) h = cabOf(S.cab) ? cabPane(cabOf(S.cab)) : allaPane();
    if (S.tab === 'delar') h = cabOf(S.cab) ? cabPane(cabOf(S.cab)) : '<h1>Hitta rätt låda</h1>' + ladaPane();
    if (S.tab === 'koll') h = cabOf(S.cab) ? kollPane(cabOf(S.cab)) : kollLista();
    if (S.tab === 'kolla') h = `<h1>Rätta det här innan ni beställer</h1><p class="meta">Hittat när ritningen jämfördes med era noteringar, prislistan och IKEA:s anvisningar.</p>${['Rätta först', 'Mät noga', 'Bra att veta'].map(l => `<h2>${l}</h2><ul class="checks">${CHECKS.filter(c => c.lvl === l).map(c => `<li><h3>${c.t}</h3><p>${c.d}</p>${c.go ? `<button data-go="${c.go}">Visa i 3D, steg ${c.go}</button>` : ''}</li>`).join('')}</ul>`).join('')}
      <p class="foot">Källor: IKEA:s köksplanerare (Kök 23112026 laminat), <a href="https://www.ikea.com/se/sv/files/pdf/b7/cc/b7ccd831/ka-k_installationsguide_all_12_pages.pdf">Köksinstallationsguiden</a>, <a href="https://www.ikea.com/se/en/manuals/underverk-built-in-extractor-hood-stainless-steel__AA-2039317-11-1.pdf">UNDERVERK</a>, <a href="https://www.ikea.com/co/es/assembly_instructions/metod-estructura-anclaje-suelo-cocina__AA-2394743-5-2.pdf">golvramen</a> och <a href="https://www.ikea.com/es/en/assembly_instructions/metod-high-cabinet-frame-white__AA-2499061-1-2.pdf">högskåpet</a>. Inofficiell guide. Säger häftet i kartongen något annat gäller häftet.</p>`;
    $('pane').innerHTML = h; if (!keep) $('pane').scrollTop = 0;
    if ($('q')) { $('q').value = S.q || ''; $('q').oninput = ladaTraffar; $('q-rensa').onclick = () => { $('q').value = ''; ladaTraffar(); $('q').focus(); }; $('q-ord').onclick = () => { S.ord = !S.ord; S.q = ''; pane(); $('q').focus(); }; ladaTraffar(); }
  }
  function bar() {
    const f = SKAPFILM[S.sk || S.cab], nr = S.sk || S.cab, valj = S.cab === 'alla' || !S.sk && !!f, n = seq().length, end = S.m >= n;
    document.body.classList.toggle('bench', !!S.m); document.body.classList.toggle('valj', valj); $('play').textContent = S.playing ? 'Pausa' : S.k < 1 ? 'Spela' : 'Spela igen';
    if (S.cab === 'alla') { $('prev').disabled = true; $('next').disabled = false; $('next').textContent = sist ? 'Fortsätt' : 'Börja'; }
    else if (S.sk) { $('prev').disabled = false; $('next').disabled = end && !granne(nr, 1); $('next').textContent = end ? 'Nästa skåp' : 'Nästa moment'; }
    else if (f) { $('prev').disabled = !granne(nr, -1); $('next').disabled = false; $('next').textContent = 'Montera'; }
    else { $('prev').disabled = S.step === 1 && !S.m; $('next').disabled = S.step === STEPS.length && end; $('next').textContent = end ? 'Nästa steg' : S.m ? 'Nästa moment' : 'Visa närbild'; }
    $('phases').hidden = S.cab === 'alla'; $('phases').innerHTML = f ? f.av.map(([r], j) => { const a = f.lista.findIndex(l => l[2] === j) + 1, n = f.lista.filter(l => l[2] === j).length, w = Math.max(0, Math.min(1, (S.m - a + 1) / n)) * 100; return `<button style="--n:${n};--w:${w}%" data-mont="${nr}" data-i="${a}" aria-label="${r}, från moment ${a}" title="${r}"><i></i></button>`; }).join('') : PHASES.map((p, i) => { const a = STEPS.findIndex(s => s.ph === i) + 1, n = STEPS.filter(s => s.ph === i).length, w = Math.max(0, Math.min(1, (S.step - a + 1) / n)) * 100; return `<button style="--n:${n};--w:${w}%" data-go="${a}" aria-label="${p}, från steg ${a}" title="${p}"><i></i></button>`; }).join('');
  }
  function go(n, opt) {
    opt = opt || {}; Film.stang(); const from = S.m; S.cab = S.sk = 0; S.hit = []; S.step = Math.max(1, Math.min(STEPS.length, n)); const s = STEPS[S.step - 1], tot = flat(S.step).length; S.m = Math.max(0, Math.min(tot, opt.m === 'end' ? tot : opt.m || 0));
    S.open = s.open || 0; $('s-open').value = S.open; S.explode = 0; $('s-exp').value = 0; $('info').hidden = true;
    S.playing = ok && !calm && !opt.still; S.k = S.playing ? 0 : 1; $('scrub').value = S.k;
    if (!opt.tab) S.tab = 'steg'; else S.tab = opt.tab;
    sist = S.step > 1 || S.m ? [0, S.step, S.m] : sist; pane(); bar(); save(); if (ok) { if (S.m) narbild(opt.still || !from || !opt.near); else { view(s.cam, opt.still || !!from); buildMarks(); refresh(); } }
    if (loud) read();
    mark('#steg-' + S.step + (S.m ? '-' + S.m : ''));
  }

  /* ---------- uppläsning, för den som har händerna fulla ---------- */
  const talk = window.speechSynthesis; let voice = null, loud = false;
  const findVoice = () => { const v = talk.getVoices(); voice = v.find(x => /^sv/i.test(x.lang)) || null; $('o-tal').hidden = !voice; };
  function read() {
    if (!talk) return; talk.cancel(); if (!loud || !voice) return;
    const s = STEPS[S.step - 1], c = SKAPFILM[S.cab], a = S.m ? now() : null;
    if (S.cab && !c) return; const m = a && Bench.defs[a[0]].m[a[1] - 1], q = m ? m[2] || {} : s;
    const t = m ? [m[0], m[1], q.w && 'Se upp. ' + q.w] : c ? [namn(cabOf(S.cab)), c.v, c.delar] : ['Steg ' + S.step + '. ' + s.t, ...s.todo, s.warn && 'Se upp. ' + s.warn];
    t.filter(Boolean).forEach(x => { const u = new SpeechSynthesisUtterance(x.replace(/(\d) mm\b/g, '$1 millimeter').replace(/(\d) cm\b/g, '$1 centimeter').replace(/ [×x] /g, ' gånger ')); u.lang = voice.lang; u.voice = voice; u.rate = .95; talk.speak(u); });
  }
  if (talk) { findVoice(); if (talk.addEventListener) talk.addEventListener('voiceschanged', findVoice); addEventListener('pagehide', () => talk.cancel()); }
  $('o-tal').onclick = () => { loud = !loud; $('o-tal').setAttribute('aria-pressed', loud); read(); };

  /* ---------- händelser ---------- */
  const sameGuide = m => { const f = seq(), a = f[S.m - 1], b = f[m - 1]; return !!(a && b && a[0] === b[0]); };
  const fortsatt = () => !sist ? cab(BYGG[0].nr) : sist[0] ? mont(sist[0], sist[2]) : go(sist[1], { m: sist[2] });
  const next = () => { if (S.cab === 'alla') fortsatt(); else if (S.sk) { if (S.m < seq().length) mont(S.sk, S.m + 1); else if (granne(S.sk, 1)) cab(granne(S.sk, 1)); } else if (SKAPFILM[S.cab]) mont(S.cab, 1); else if (S.m < flat(S.step).length) go(S.step, { m: S.m + 1, near: sameGuide(S.m + 1) }); else if (S.step < STEPS.length) go(S.step + 1); };
  const prev = () => { if (S.cab === 'alla') return; if (S.sk) { if (S.m > 1) mont(S.sk, S.m - 1); else cab(S.sk); } else if (SKAPFILM[S.cab]) { if (granne(S.cab, -1)) cab(granne(S.cab, -1)); } else if (S.m) go(S.step, { m: S.m - 1, near: sameGuide(S.m - 1) }); else if (S.step > 1) go(S.step - 1, { m: 'end' }); };
  document.addEventListener('click', e => { const at = q => e.target.closest(q), b = at('[data-go]'), m = at('[data-m]'), c = at('[data-skap]'), l = at('[data-list]'); const v = at('[data-film]'), bak = at('#pane [data-t]'), mo = at('[data-mont]'); if (at('[data-ben]')) benkarta(); else if (mo) mont(+mo.dataset.mont, +mo.dataset.i); else if (v) film(Film.arSkap(v.dataset.film) ? v.dataset.film : +v.dataset.film, +v.dataset.kap || 0); else if (at('[data-filmer]')) { S.film = at('[data-filmer]').dataset.filmer; pane(); } else if (bak && bak.dataset.t !== 'film') tab(bak.dataset.t); else if (bak) { Film.stang(); pane(); mark('#film'); } else if (c) cab(c.dataset.skap); else if (at('[data-art]')) lada(num(at('[data-art]').dataset.art)); else if (l) l.dataset.list === 'art' ? lada('') : packa(); else if (b) go(+b.dataset.go, { m: +b.dataset.gm || 0 }); else if (m && S.sk) mont(S.sk, +m.dataset.m); else if (m) go(S.step, { m: +m.dataset.m, near: sameGuide(+m.dataset.m) }); });
  document.addEventListener('change', e => { const k = e.target.dataset.got; if (k) { delete antal[k]; e.target.checked ? got.add(k) : got.delete(k); save(); if (S.tab === 'delar' && S.list === 'art' && $('found')) $('found').textContent = rakna(); else if ($('found')) $('found').textContent = `${found(cabOf(S.cab))} av ${cabOf(S.cab).a.length} rader avbockade`; } const kl = +e.target.dataset.klar; if (kl) { e.target.checked ? klara.add(kl) : klara.delete(kl); save(); } if (e.target.id === 'done') { e.target.checked ? done.add(S.step) : done.delete(S.step); save(); } });
  Skanna.start({ artikel: n => ALIAS[n] || (art[n] ? n : ''), num, plats, lagd, rakna, kolla, kollNr: () => S.tab === 'koll' && cabOf(S.cab) ? S.cab : 0, kollSum: nr => kollSum(cabOf(nr)), kollNamn: nr => skapNamn(cabOf(nr)), visa: a => lada(a && num(a)), stangd: () => { if (S.tab === 'delar' || S.tab === 'koll') pane(); } });
  document.addEventListener('click', e => {   // kolla delar
    const b = e.target.closest('[data-koll],[data-kid],[data-om],[data-kopia]'); if (!b) return; const d = b.dataset, c = cabOf(S.cab), om = f => { $('kollen').innerHTML = kollInne(c); const g = f && $('kollen').querySelector(f); if (g) g.focus({ preventScroll: true }); };
    if (d.koll) kollSkap(d.koll); else if (d.kid) { kollSatt(c, d.kid, +d.kn); om(`[data-kid="${d.kid}"]:not([disabled])`); } else if (d.om) { if (b.textContent !== 'Säker? Tryck igen') { b.textContent = 'Säker? Tryck igen'; return; } delete koll[d.om]; save(); om(); }
    else { const t = saknasText(d.kopia === 'alla' ? SKAP.filter(c => { const s = kollSum(c); return s.borjat && s.kvar; }) : [c]), fel = () => { const p = document.createElement('pre'); p.className = 'saknas'; p.textContent = t; b.parentNode.after(p); b.disabled = true; }; try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Listan är kopierad'; }, fel); } catch (x) { fel(); } }
  });
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) tab(b.dataset.t); });
  $('prev').onclick = prev; $('next').onclick = next;
  $('play').onclick = () => { if (S.cab) return go(S.step); if (S.playing) S.playing = false; else { if (S.k >= 1) S.k = 0; S.playing = true; } bar(); };
  $('scrub').oninput = e => { if (S.cab) go(S.step, { still: true }); S.playing = false; S.k = +e.target.value; bar(); refresh(); };
  $('s-exp').oninput = e => { S.explode = +e.target.value; refresh(); }; $('s-open').oninput = e => { S.open = +e.target.value; refresh(); };
  const tog = (id, k, f) => $(id).onclick = () => { S[k] = !S[k]; $(id).setAttribute('aria-pressed', S[k]); f(); };
  tog('o-dim', 'dim', buildMarks); tog('o-tag', 'tag', buildMarks); tog('o-ghost', 'ghost', refresh);
  $('v-step').onclick = () => { if (S.m || S.cab) view(S.camSet); else view(STEPS[S.step - 1].cam); }; $('v-kok').onclick = () => S.sk ? cab(S.sk) : go(S.step); $('v-all').onclick = () => view(ALLCAM); $('v-top').onclick = () => view([[-116, -700, 11200], [-116, -600, 0]]);
  addEventListener('keydown', e => { if (Film.n || /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox') return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });
  const fromHash = () => { const q = /^#steg-(\d+)(?:-(\d+))?$/.exec(location.hash); return q ? [+q[1], +q[2] || 0] : null; };
  const other = () => { const h = location.hash, c = /^#skap-(\w+)$/.exec(h), q = /^#skap-(\d+)-(\d+)$/.exec(h); if (h === '#skap') alla(); else if (h === '#ben') benkarta(); else if (q && SKAPFILM[q[1]]) mont(+q[1], +q[2]); else if (c && cabOf(c[1])) cab(c[1]); else if (/^#film-(skap-)?\d+$/.test(h)) { const n = h.slice(6), f = n[0] === 's' ? 's' + n.slice(5) : +n; if (!Film.finns(f)) return false; if (Film.n !== f) film(f); } else if (h === '#delar' || h === '#koll') kollVal(); else if (/^#koll-\w+$/.test(h) && cabOf(h.slice(6))) kollSkap(h.slice(6)); else if (/^#lada(-\d{8})?$/.test(h)) lada(num(h.slice(6))); else if (h === '#plan' || h === '#film') tab(h.slice(1)); else return false; return true; };
  addEventListener('hashchange', () => { if (other()) return; const q = fromHash(); if (q && (S.cab || S.tab !== 'steg' || q[0] !== S.step || q[1] !== S.m)) go(q[0], { m: q[1] }); });

  try { if (!window.THREE || !THREE.OrbitControls) throw 0; init3d(); }
  catch (e) { const w = $('wait'); if (w) w.textContent = '3D-vyn kunde inte starta i den här webbläsaren. Alla steg, mått och delar finns ändå i texten.'; if (e) console.error(e); }
  const first = location.hash, h0 = fromHash(); if (h0) go(h0[0], { m: h0[1] }); else { S.step = saved.step || 1; alla(); }
  if (/^#(ben|plan|delar|lada|koll|film|skap-)/.test(first)) { history.replaceState(null, '', first); other(); }
  window.__kok = { labels() { seenAt = 0; labels(); }, dur, fin() { dirty = false; draw(); for (Ljus.off = false; Ljus.more; Ljus.off = false) refine(); }, S, go, cab, mont, alla, toolSteps, refresh, flat, now, draw: () => { shadow = true; draw(); }, get gl() { return { ren, scene, cam, lensCam, ctl }; } };
}
