/* Skanna lådan: kameran eller en bild läser koden på kartongen, och rösten säger vilket skåp lådan hör till.
   Rättigheten 'camera' frågas via claude.use('permissions'): 'unavailable' (appen) ger telefonens egen kamera, annars livekameran.
   Första gången frågar visaren om lov och laddar om sidan. START minns att skanningen var på väg att börja.
   IKEA:s streckkod (ITF, 14 siffror) och den fyrkantiga koden (goto.ikea.com/240/...) börjar båda med artikelnumret, 8 siffror.
   Livekameran finns i webbläsaren. I Claude-appen är den avstängd, och då tar man en bild i stället. */
var Skanna = (function () {
  const VINKLAR = [0, 8, -8, 16, -16, 24, -24, 32, -32, 40, -40], START = 'skanna-start', LANK = 'https://claude.ai/artifact/KaHDvFGkeiXVBcNkBuCDVj';
  const kom = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  let api = null, lage = '', koll = 0, ko = [], kan = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? 'live' : 'foto', strom = null, spar = { a: '', t: 0 }, nu = null, omg = 0, okanda = {}, rost = kom('skanna-rost') !== 'av';
  document.body.insertAdjacentHTML('beforeend', `<section id="skan" role="dialog" aria-modal="true" aria-label="Skanna lådan" hidden>
    <div class="top"><b>Skanna lådan</b><button class="quiet" id="k-ljus" aria-pressed="false" hidden>Lampa</button><button class="quiet" id="k-rost"></button><button class="quiet" id="k-ut">Stäng</button></div>
    <div class="vy"><video playsinline muted></video><img alt="Bilden ni tog"><i></i></div><div class="ut" aria-live="assertive"></div>
    <input type="file" id="k-foto" accept="image/*" capture="environment" hidden><input type="file" id="k-fil" accept="image/*" multiple hidden></section>`);
  const $ = i => document.getElementById(i), box = $('skan'), v = box.querySelector('video'), bild = box.querySelector('img'), ut = box.querySelector('.ut'), duk = document.createElement('canvas'), ljud = new Audio();

  /* koden -> artikelnummer. Halvlästa koder räknas inte. Okänt men helt nummer ger {okand} */
  function tolka(format, text) {
    const m = /\/240\/(\d{8})/.exec(text) || (/^\d{14}$/.test(text) || format !== 'ITF' && /^\d{8}(\d{6})?$/.test(text) ? /^(\d{8})/.exec(text) : null) || /(?:^|\D)240(\d{8})(?!\d)/.exec(text);
    if (!m) return null; const a = api.artikel(m[1]); return a ? { a } : { okand: m[1] };
  }
  function saga(k) {   // ett klipp, eller flera efter varandra
    ko = [].concat(k); if (rost) spela();
  }
  ljud.onended = () => { if (rost && ko.length && !ljud.muted) spela(); };
  function spela() {
    ljud.muted = false; ljud.src = `rost/${ko.shift()}.mp3`; const p = ljud.play();
    if (p) p.catch(e => { if (e.name === 'AbortError' || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(ut.querySelector('h2') ? ut.querySelector('h2').textContent : ''); u.lang = 'sv-SE'; speechSynthesis.speak(u); });
  }
  const vack = () => { ko = []; ljud.src = 'rost/klar.mp3'; ljud.muted = true; const p = ljud.play(); if (p) p.catch(() => {}); };   // mobiler spelar bara ljud som startats av ett tryck
  const rostText = () => { $('k-rost').textContent = rost ? 'Röst på' : 'Röst av'; $('k-rost').setAttribute('aria-pressed', rost); };

  /* läsaren: egen tråd om det går, annars på sidan. Telefonens inbyggda läsare används också när den finns */
  let las = null, inbyggd = null;
  function lasare() {
    return las = las || new Promise(klar => {
      const sida = () => { const s = document.createElement('script'); s.src = 'lib/zxing.js'; s.onerror = () => klar(null); s.onload = () => { try { ZXingWASM.prepareZXingModule({ overrides: { locateFile: () => new URL('lib/zxing.wasm', document.baseURI).href } }); } catch (e) { return klar(null); }
        klar(d => ZXingWASM.readBarcodes(d, { formats: ['ITF', 'DataMatrix', 'QRCode', 'Code128'], tryHarder: true, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 4 }).then(l => l.map(k => [k.format, k.text]), () => [])); }; document.head.append(s); };
      let w, redo = false, nr = 0; const vantar = {}; const fel = () => { if (redo) return; redo = true; try { w.terminate(); } catch (e) { /* startade aldrig */ } sida(); };
      try { w = new Worker('js/skanna-las.js'); } catch (e) { return fel(); }
      w.onerror = fel; setTimeout(fel, 12000);
      w.onmessage = e => { if (e.data.fel) return fel(); if (e.data.redo) { if (redo) return; redo = true; return klar(d => new Promise(r => { vantar[++nr] = r; w.postMessage({ id: nr, w: d.width, h: d.height, buf: d.data.buffer }, [d.data.buffer]); })); } vantar[e.data.id](e.data.koder); delete vantar[e.data.id]; };
    });
  }
  (async () => { try { const f = await BarcodeDetector.getSupportedFormats(), q = ['itf', 'data_matrix', 'qr_code'].filter(x => f.includes(x)); if (q.length) inbyggd = new BarcodeDetector({ formats: q }); } catch (e) { /* finns inte här */ } })();
  const medInbyggd = async kalla => { if (!inbyggd) return []; try { return (await inbyggd.detect(kalla)).map(k => [k.format.toUpperCase(), k.rawValue]); } catch (e) { return []; } };
  /* en bit av bilden, vriden och förstorad, som pixlar till läsaren */
  function bit(im, [x, y, w, h], kant, vinkel) {
    const k = kant / Math.max(w, h), W = w * k, H = h * k, a = vinkel * Math.PI / 180, g = duk.getContext('2d', { willReadFrequently: true });
    duk.width = Math.ceil(Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a))); duk.height = Math.ceil(Math.abs(H * Math.cos(a)) + Math.abs(W * Math.sin(a)));
    g.fillStyle = '#888'; g.fillRect(0, 0, duk.width, duk.height); g.translate(duk.width / 2, duk.height / 2); g.rotate(a); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, -W / 2, -H / 2, W, H);
    return g.getImageData(0, 0, duk.width, duk.height);
  }
  const forsta = koder => { let o = null; for (const [f, t] of koder) { const r = tolka(f, t); if (r && r.a) return r; o = o || r; } return o; };

  function visa(html, s) { lage = s; box.dataset.lage = s; box.classList.toggle('tom', s === 'lista' || s === 'stopp' && !bild.getAttribute('src')); ut.innerHTML = html; }
  const FOTO = (t, c) => `<button class="${c}" data-k="foto">${t}</button>`;
  function svar(r) {
    if (navigator.vibrate) navigator.vibrate(80); v.pause();
    if (r.okand) { nu = null; visa(`<h2>Finns inte i ritningen</h2><p>Numret är ${api.num(r.okand)}. Lägg lådan åt sidan och jämför med fraktsedeln.</p><div class="knappar"><button class="main" data-k="nasta">Skanna nästa</button></div>`, 'svar'); return saga('okand'); }
    if (koll) return kollSvar(api.kolla(koll, r.a));
    const p = nu = api.plats(r.a);
    visa(`<div class="rad">${p.bild ? `<img src="${p.bild}" alt="" width="300" height="225">` : ''}<div><h2>${p.titel}</h2><p>${p.under}</p></div></div><p><b>${p.namn}</b> ${p.text}<br><small>${api.num(r.a)}. ${p.klar ? '' : p.tot > 1 ? `Låda ${p.i} av ${p.tot} med det här numret.` : 'Den enda med det här numret.'}</small></p>${p.delas || ''}
      <div class="knappar">${p.klar ? '<button class="main" data-k="nasta">Skanna nästa</button>' : '<button class="main" data-k="lagd">Lagd på plats. Nästa låda</button><button class="quiet" data-k="nasta">Hoppa över</button>'}<button class="quiet" data-k="igen">Säg igen</button><button class="quiet" data-k="kok">Visa i köket</button></div><p class="meta">${api.rakna()}</p>`, 'svar');
    saga(p.rost); const f = ut.querySelector('.main'); if (f) f.focus({ preventScroll: true });
  }

  /* kontrollen av ett skåp: hör lådan hit, och vad saknas än? */
  function kollSvar(p) {
    nu = p; const klar = p.typ === 'allt', fler = p.kvar.length > 4 ? ` och ${p.kvar.length - 4} till` : '';
    visa(`<h2 class="${p.typ}">${p.titel}</h2><p>${p.under}</p><p><b>${p.namn}</b> ${p.text} <small>${api.num(p.a)}</small></p><div class="knappar">${klar ? '<button class="main" data-k="visa">Klar</button>' : p.typ === 'entill' ? '<button class="main" data-k="entill">Ja, räkna den</button><button class="quiet" data-k="nasta">Nej, skanna nästa</button>' : '<button class="main" data-k="nasta">Skanna nästa</button>'}${klar ? '' : '<button class="quiet" data-k="visa">Visa listan</button>'}</div>${klar ? '' : `<p class="meta">${p.har} av ${p.n} finns. Saknas: ${p.kvar.slice(0, 4).join('; ')}${fler}.</p>`}`, 'svar');
    saga(p.rost); titel(); const f = ut.querySelector('.main'); if (f) f.focus({ preventScroll: true });
    if (p.typ === 'ratt' && strom) setTimeout(() => { if (nu === p && lage === 'svar' && strom) { spar = { a: p.a, t: Date.now() }; sikta(omg); } }, 3000);   // livekameran fortsätter själv
  }
  const titel = () => { const s = koll && api.kollSum(koll); box.querySelector('.top b').textContent = koll ? `Kollar ${api.kollNamn(koll)}: ${s.har} av ${s.n}` : 'Skanna lådan'; };
  /* får sidan använda kameran? */
  async function tillstand() {
    try { const p = window.claude && claude.use ? await Promise.race([claude.use('permissions'), new Promise(r => setTimeout(r, 8000))]) : null; return p ? await p.state('camera') : ''; } catch (e) { return ''; }
  }
  /* livekameran */
  function slack() { omg++; if (strom) strom.getTracks().forEach(t => t.stop()); strom = null; v.srcObject = null; $('k-ljus').hidden = true; $('k-ljus').setAttribute('aria-pressed', false); }
  async function live() {
    oppna(); vack(); slack(); const o = omg; visa('<p><b>Startar kameran …</b></p><p>Kommer det en fråga, tryck på <b>Tillåt</b>.</p>', 'live'); kom(START, Date.now()); bild.removeAttribute('src');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0;
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (o !== omg) return s.getTracks().forEach(t => t.stop()); strom = s; v.srcObject = s; await v.play(); kom(START, 0);
      const t = s.getVideoTracks()[0], c = t.getCapabilities ? t.getCapabilities() : {}; if (c.focusMode && c.focusMode.includes('continuous')) t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); $('k-ljus').hidden = !c.torch;
      sikta(o);
    } catch (e) {
      if (o !== omg) return; slack(); const u = omg; setTimeout(() => kom(START, 0), 3000);   // godkändes kameran laddas sidan om innan dess
      const st = await tillstand(), varfor = st === 'denied' ? 'Kameran är blockerad för guiden. Öppna guidens meny i webbläsaren, välj behörigheter (Permissions) och tillåt kameran.' : e && e.name === 'NotFoundError' ? 'Den här enheten har ingen kamera som guiden hittar.' : e && e.name === 'NotReadableError' ? 'Ett annat program använder kameran. Stäng det och försök igen.' : 'Kameran fick inte startas här. Den kan vara nekad i webbläsaren.';
      if (u !== omg) return; if (st === 'unavailable') kan = 'foto';
      visa(`<h2>Kameran startade inte</h2><p>${kan === 'foto' ? 'I Claude-appen går det inte att skanna direkt. Ta en bild av koden, så läser guiden den.' : varfor}</p><div class="knappar">${FOTO('Ta en bild av koden', 'main')}${kan === 'foto' ? '' : '<button class="quiet" data-k="live">Försök igen</button>'}<button class="quiet" data-k="fil">Välj bilder</button></div>`, 'stopp');
    }
  }
  async function sikta(o) {
    visa(`<p><b>${spar.a && Date.now() - spar.t < 500 ? 'Visa nästa låda.' : 'Håll koden inne i ramen.'}</b> Streckkoden eller den fyrkantiga koden går lika bra.</p><p class="meta">Går det trögt? ${FOTO('Ta en bild i stället', 'lank')}</p>`, 'live'); okanda = {}; if (v.paused) v.play().catch(() => {});
    const l = await lasare(), start = Date.now(); let i = 0;
    while (o === omg && lage === 'live') {
      if (v.videoWidth && !document.hidden) {
        const W = v.videoWidth, H = v.videoHeight, q = Math.min(W, H), w = Math.min(W, q * 1.25), h = Math.min(H, q * 1.25); let r = forsta(await medInbyggd(v));
        if (!(r && r.a) && l) r = forsta(await l(bit(v, [(W - w) / 2, (H - h) / 2, w, h], i % 3 === 2 ? 1700 : 1150, VINKLAR[i++ % 7]))) || r;
        if (o !== omg || lage !== 'live') return;
        const nyss = r && r.a && r.a === spar.a && Date.now() - spar.t < (koll ? 3000 : 2500) && Date.now() - start < 8000; if (nyss && koll) spar.t = Date.now();   // samma låda är kvar i bild
        if (r && r.a && !nyss) return svar(r);
        if (r && r.okand && (okanda[r.okand] = (okanda[r.okand] || 0) + 1) > 2) return svar(r);
      }
      await new Promise(f => setTimeout(f, 40));
    }
  }

  /* en bild: hela bilden i flera vinklar, sedan nio delar av den */
  async function foto(fil) {
    if (!fil) return; oppna(); slack(); const o = omg; visa('<p><b>Läser koden …</b></p><p class="meta">Det tar några sekunder.</p>', 'laser'); if (bild.src) URL.revokeObjectURL(bild.src); bild.src = URL.createObjectURL(fil);
    let im; try { im = await createImageBitmap(fil); } catch (e) { try { await bild.decode(); im = bild; } catch (f) { im = null; } }
    if (o !== omg) return; const r = im && await sokBild(im, () => o !== omg); if (o !== omg) return; if (r) return svar(r);
    visa(`<h2>Hittar ingen kod</h2><p>Gå närmare, håll telefonen stilla och ta bilden rakt framifrån. Koden ska fylla halva bilden.</p><div class="knappar">${FOTO('Ta en ny bild', 'main')}<button class="quiet" data-k="skriv">Skriv numret</button></div>`, 'stopp'); saga('ingen');
  }
  /* flera bilder från galleriet: en rad per låda */
  async function flera(filer) {
    oppna(); slack(); const o = omg, rader = [], raknat = {}; visa('<h2></h2><ul class="bilder"></ul><div class="knappar"></div>', 'lista'); nu = null;
    const h = ut.querySelector('h2'), ul = ut.querySelector('ul'), kn = ut.querySelector('.knappar');
    for (let i = 0; i < filer.length; i++) {
      h.textContent = `Läser bild ${i + 1} av ${filer.length}`; let r = null; try { const im = await createImageBitmap(filer[i]); r = await sokBild(im, () => o !== omg, 9000); im.close(); } catch (e) { /* inte en bild */ }
      if (o !== omg) return; const p = r && r.a ? koll ? api.kolla(koll, r.a, true) : api.plats(r.a, raknat[r.a] = (raknat[r.a] || 0) + 1) : null; rader.push(p);
      const li = document.createElement('li'), bi = document.createElement('img'); bi.alt = ''; bi.src = URL.createObjectURL(filer[i]); bi.onload = () => URL.revokeObjectURL(bi.src);
      li.append(bi); li.insertAdjacentHTML('beforeend', p ? `<div><b>${p.titel}</b><small>${koll ? p.under + ' ' : ''}${p.namn} ${p.text}</small></div>${koll || p.klar ? '' : `<button class="quiet" data-rad="${i}">Lagd</button>`}` : `<div><b>${r ? 'Finns inte i ritningen' : 'Hittar ingen kod'}</b><small>${r ? api.num(r.okand) : 'Ta en ny bild närmare koden.'}</small></div>`); ul.append(li);
    }
    titel(); h.textContent = koll ? `${rader.filter(p => p && p.typ !== 'fel').length} av ${filer.length} hör till skåpet` : `${rader.filter(p => p).length} av ${filer.length} lådor hittade`; kn.innerHTML = koll ? '<button class="main" data-k="visa">Visa vad som saknas</button><button class="quiet" data-k="fil">Välj fler bilder</button>' : `<button class="main" data-k="fil">Välj fler bilder</button>${FOTO('Ta en bild', 'quiet')}`;
    ul.onclick = e => { const b = e.target.closest('[data-rad]'); if (b) { const p = rader[b.dataset.rad]; api.lagd(p); saga(p.rost); b.disabled = true; b.textContent = 'Avbockad'; } };
  }
  async function sokBild(im, avbruten, tid) {
    const W = im.width || im.naturalWidth, H = im.height || im.naturalHeight, slut = Date.now() + (tid || 25000), hel = [0, 0, W, H], l = await lasare(); let okand = null;
    const bitar = [1, 0, 2].flatMap(y => [1, 0, 2].map(x => [W * x / 4, H * y / 4, W / 2, H / 2]));
    let r = forsta(await medInbyggd(im)); if (r && r.a) return r; okand = r; if (!l) return okand;
    for (const [rutor, kant] of [[[hel], 1800], [[hel], 3000], [bitar, 1800]]) for (const a of VINKLAR) for (const q of rutor) {
      if (avbruten() || Date.now() > slut) return okand; r = forsta(await l(bit(im, q, kant, a))); if (r && r.a) return r; if (r && okand && r.okand === okand.okand) return r; okand = r || okand;
    }
    return okand;
  }

  function oppna() { lasare(); if (box.hidden) { koll = api.kollNr(); titel(); box.hidden = false; $('k-ut').focus({ preventScroll: true }); } }
  function stang() { if (box.hidden) return; slack(); ljud.pause(); box.hidden = true; lage = ''; api.stangd(); }
  const oppnaFil = id => { vack(); $(id).value = ''; $(id).click(); }, tagBild = () => oppnaFil('k-foto');
  const nasta = () => { if (strom) sikta(omg); else tagBild(); };
  $('k-foto').onchange = $('k-fil').onchange = e => { const f = [...e.target.files]; if (f.length > 1) flera(f); else foto(f[0]); };
  $('k-ut').onclick = stang; $('k-rost').onclick = () => { rost = !rost; kom('skanna-rost', rost ? 'pa' : 'av'); if (!rost) ljud.pause(); rostText(); }; rostText();
  $('k-ljus').onclick = async () => { const p = $('k-ljus').getAttribute('aria-pressed') !== 'true'; try { await strom.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: p }] }); $('k-ljus').setAttribute('aria-pressed', p); } catch (e) { $('k-ljus').hidden = true; } };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === 'foto') tagBild(); else if (k === 'fil') oppnaFil('k-fil'); else if (k === 'live') live(); else if (k === 'kopiera') { const f = () => { b.textContent = 'Kopiera länken ovan för hand'; }; try { navigator.clipboard.writeText(LANK).then(() => { b.textContent = 'Länken är kopierad'; }, f); } catch (x) { f(); } } else if (k === 'igen') saga(nu.rost); else if (k === 'visa') stang(); else if (k === 'entill') kollSvar(api.kolla(koll, nu.a, true)); else if (k === 'nasta') { spar = { a: nu ? nu.a : '', t: Date.now() }; nasta(); }
    else if (k === 'lagd') { api.lagd(nu); spar = { a: nu.a, t: Date.now() }; nasta(); } else if (k === 'kok') { const a = nu.a; stang(); api.visa(a); } else if (k === 'skriv') { stang(); api.visa(''); }
  });
  addEventListener('keydown', e => { if (!box.hidden) { e.stopPropagation(); if (e.key === 'Escape') stang(); } }, true);
  addEventListener('pagehide', slack);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-skanna]'); if (!b) return; const k = b.dataset.skanna;
    if (k === 'foto') tagBild(); else if (k === 'fil') oppnaFil('k-fil'); else if (k === 'live') live();
    else { oppna(); slack(); bild.removeAttribute('src'); visa(`<h2>Skanna i webbläsaren</h2><p>Där kan kameran vara på hela tiden, så att ni skannar låda efter låda.</p><ol><li>Kopiera länken.</li><li>Öppna Chrome eller Safari och klistra in den.</li><li>Logga in på Claude om sidan ber om det.</li><li>Tryck på <b>Öppna kameran</b> och sedan på <b>Tillåt</b>.</li></ol><p class="lanken">${LANK}</p><div class="knappar"><button class="main" data-k="kopiera">Kopiera länken</button></div>`, 'stopp'); }
  });
  const rad = () => { const k = (l, t, c) => `<button class="${c}" data-skanna="${l}">${t}</button>`; return k(kan, 'Öppna kameran', 'main wide') + `<div class="par">${k('fil', 'Välj bilder', 'quiet')}${kan === 'live' ? k('foto', 'Ta en bild', 'quiet') : k('lank', 'Skanna i webbläsaren', 'quiet')}</div>` + (kan === 'live' ? '' : '<p class="meta">Ta en bild av streckkoden på lådan. Guiden säger vilket skåp den hör till.</p>'); };
  const knappar = () => `<div id="skanna-knappar">${rad()}</div>`;
  tillstand().then(t => { if (t !== 'unavailable') return; kan = 'foto'; if ($('skanna-knappar')) $('skanna-knappar').innerHTML = rad(); });
  function fortsatt() {   // sidan laddades om när kameran godkändes
    const t = +kom(START); kom(START, 0); if (!t || Date.now() - t > 60000) return; oppna(); visa('<h2>Kameran är redo</h2><p>Tryck på knappen och håll koden framför kameran.</p><div class="knappar"><button class="main" data-k="live">Börja skanna</button></div>', 'stopp');
  }
  return { start: a => { api = a; setTimeout(fortsatt, 0); }, knappar, tolka, foto, sokBild, stang, oppen: () => !box.hidden, get lage() { return lage; }, ljud };
})();
