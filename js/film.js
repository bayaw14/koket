/* Filmspelaren. En film heter 5 (steg 5) eller 's9' (skåp 9). Film.oppna(film, kapitel) lägger filmen över 3D-ytan, Film.stang() tar bort den.
   Går filmen inte att strömma eller spola hämtas hela filen först. */
var Film = (function () {
  const $ = i => document.getElementById(i), box = $('film'), v = box.querySelector('video'), info = box.querySelector('.fot p'), FART = [1, 1.25, .75];
  let n = 0, till = 0, hel = false, url = '', nr = 0, api = { byt() {}, visa() {}, titel: String };
  const finns = s => !!FILMER[s], arSkap = s => String(s)[0] === 's', nummer = s => +String(s).replace('s', '');
  const alla = skap => Object.keys(FILMER).filter(k => arSkap(k) === !!skap).map(k => skap ? k : +k).sort((a, b) => nummer(a) - nummer(b));
  const src = s => `film/${arSkap(s) ? 'skap' : 'steg'}-${String(nummer(s)).padStart(2, '0')}.mp4`, granne = (s, d) => { const a = alla(arSkap(s)); return a[a.indexOf(s) + d]; };
  const tid = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
  const kap = () => { if (!n) return -1; const k = FILMER[n].k, t = v.currentTime + .05; let i = k.length - 1; while (i > 0 && k[i][0] > t) i--; return i; };
  const say = t => { info.hidden = !t; info.textContent = t || ''; };
  const spela = () => { const p = v.play(); if (p) p.catch(() => {}); };
  async function hamta() {   // reservväg: hela filmen som en blob
    if (hel || !n) return; hel = true; const jag = ++nr; say('Hämtar filmen …');
    try {
      const r = await fetch(src(n)); if (r.status === 404) return say('Filmen finns inte i den här kopian av guiden, bara i den delade versionen.'); if (!r.ok) throw 0; const b = await r.blob(); if (jag !== nr) return;
      if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); v.src = url; say('');
    } catch (e) { if (jag === nr) say('Filmen gick inte att hämta. Kontrollera nätet och öppna den igen.'); }
  }
  v.addEventListener('error', () => { if (v.getAttribute('src')) hamta(); });
  v.addEventListener('loadedmetadata', () => { v.playbackRate = FART[0]; if (till > 0) { if (!hel && (!v.seekable.length || v.seekable.end(0) < till)) return hamta(); v.currentTime = till; till = 0; } spela(); });
  let sist = -1; v.addEventListener('timeupdate', () => { const k = kap(); if (k !== sist) { sist = k; api.byt(n, k); } const r = n && FILMER[n].r || [], t = v.currentTime + .05; let i = r.length - 1; while (i > 0 && r[i][0] > t) i--; const x = i < 0 ? '' : r[i][1]; if ($('f-text').textContent !== x) $('f-text').textContent = x; });
  function oppna(s, k) {
    if (!finns(s)) return; const t = FILMER[s].k[Math.max(0, Math.min(FILMER[s].k.length - 1, k || 0))][0], ny = s !== n; n = s; sist = -1; box.hidden = false; document.body.classList.add('film');
    box.querySelector('b').textContent = api.titel(s); $('f-prev').disabled = !granne(s, -1); $('f-next').disabled = !granne(s, 1);
    if (ny || !v.getAttribute('src')) { nr++; hel = false; say(''); till = t; v.src = src(s); v.load(); } else if (v.readyState) { v.currentTime = t; spela(); } else till = t;
    api.byt(n, k || 0);
  }
  function stang() { if (!n) return; nr++; v.pause(); v.removeAttribute('src'); v.load(); n = 0; till = 0; say(''); box.hidden = true; document.body.classList.remove('film'); }
  $('t-film').hidden = !Object.keys(FILMER).length;
  $('f-ut').onclick = () => api.ut(); $('f-prev').onclick = () => api.visa(granne(n, -1)); $('f-next').onclick = () => api.visa(granne(n, 1));
  $('f-fart').onclick = () => { FART.push(FART.shift()); v.playbackRate = FART[0]; $('f-fart').textContent = `Hastighet ${String(FART[0]).replace('.', ',')}×`; };
  return { oppna, stang, finns, alla, arSkap, nummer, tid, kap, video: v, get n() { return n; }, set api(a) { api = a; } };
})();
