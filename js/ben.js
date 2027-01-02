/* Benkartan: var de 22 benen sitter. Antalen kommer från plan.js (b = ben att plocka, bd = skåpet som två delas med).
   IKEA AA-2410132-2: två skåp i samma rad delar på benet i skarven. Bak i skarven ritar häftet inget ben när bänkskåpen hänger på skenan (x nedan). */
const Benkarta = (() => {
  const RAD = [
    { t: 'Långsidan', bak: 'Väggen', x: [7, 8, 9], d: [[6, 72], [7, 84], [8, 84], [9, 84], ['Disk-', 62, 'maskin']] },
    { t: 'Högskåpsväggen', bak: 'Väggen', d: [['', 10], [2, 84], [3, 84], ['Kyl och', 84, 'frys'], ['', 10]] },
    { t: 'Köksön', bak: 'Öns baksida', d: [['', 10], [12, 84], [13, 84], ['', 10]] }
  ];
  const H = 112, Y0 = 22, cab = n => SKAP.find(c => c.nr === n), delarMed = n => SKAP.filter(c => c.bd === n || cab(n).bd === c.nr).map(c => c.nr).sort((a, b) => a - b);
  const rad = n => RAD.find(r => r.d.some(x => x[0] === n)), skap = () => RAD.flatMap(r => r.d.map(x => x[0]).filter(n => typeof n === 'number'));
  /* alla ben i en rad: [x, bak?, skåpet det plockas till, skåpet det delas med, extra?] */
  function ben(r) {
    const o = []; let x = 1;
    r.d.forEach(([n, w], i) => { if (typeof n === 'number') { const c = cab(n), nx = r.d[i + 1], dl = nx && typeof nx[0] === 'number' && cab(nx[0]).bd === n ? nx[0] : 0; for (const bak of [1, 0]) { if (!c.bd) o.push([x + 15, bak, n, 0, 0]); o.push([dl ? x + w : x + w - 15, bak, n, dl, bak && dl && (r.x || []).includes(dl) ? 1 : 0]); } } x += w; }); return o;
  }
  function rita(r, nr) {
    let x = 1, s = ''; const W = r.d.reduce((a, d) => a + d[1], 2), B = ben(r), y = bak => bak ? Y0 + 20 : Y0 + H - 20;
    r.d.forEach(([n, w, n2]) => { const m = x + w / 2, k = typeof n === 'number';
      s += k ? `<g class="sk${n === nr ? ' vald' : ''}" data-skap="${n}"><rect x="${x}" y="${Y0}" width="${w}" height="${H}"/><text class="nr" x="${m}" y="${Y0 + 55}">${n}</text><text x="${m}" y="${Y0 + 73}">ta ${cab(n).b} ben</text></g>` : `<rect class="utan" x="${x}" y="${Y0}" width="${w}" height="${H}"/>${n ? `<text class="svag" x="${m}" y="${Y0 + 53}">${n}</text><text class="svag" x="${m}" y="${Y0 + 68}">${n2}</text>` : ''}`; x += w; });
    B.forEach(([bx, bak, n, d, e]) => { s += `<g class="ben${d ? ' delat' : ''}${e ? ' extra' : ''}${nr && n !== nr && d !== nr ? ' dim' : ''}"><circle cx="${bx}" cy="${y(bak)}" r="11"/><text x="${bx}" y="${y(bak) + 4.5}">${n}</text></g>`; });
    return `<svg class="benk" viewBox="0 0 ${W} ${H + 44}" style="width:${(W / 388 * 100).toFixed(1)}%" role="img" aria-label="${r.t}: ${B.length} ben. ${r.d.filter(d => typeof d[0] === 'number').map(([n]) => `Skåp ${n}, ${cab(n).b} ben${delarMed(n).length ? ', delar med skåp ' + delarMed(n).join(' och ') : ''}`).join('. ')}"><text class="kant" x="1" y="14">${r.bak}</text>${s}<text class="kant" x="1" y="${H + 39}">Framsidan, här står ni</text></svg>`;
  }
  const forklaring = e => `<ul class="benf"><li><i>6</i>Benet plockas till skåpet med den siffran</li><li><i class="delat">6</i>Ben i skarven, bär två skåp</li>${e ? '<li><i class="delat extra">6</i>Ben bak i skarven. Skåpen hänger på väggen där, så det kan undvaras om ni får ont om ben</li>' : ''}</ul>`;
  /* hela kartan */
  const sida = () => `<h1>Karta över benen</h1><p>Så här sitter de <b>${RAD.reduce((a, r) => a + ben(r).length, 0)} benen</b>, sett uppifrån. Tryck på ett skåp för att öppna det.</p>${forklaring(1)}
    ${RAD.map(r => `<h2>${r.t}, ${ben(r).length} ben</h2>${rita(r)}`).join('')}<p class="meta">Bredderna är inte skalenliga.</p>
    <h2>Så många ben tar ni till varje skåp</h2><table class="delas bent"><thead><tr><th>Skåp</th><th>Ta</th><th>Delar två med</th></tr></thead><tbody>${skap().map(n => `<tr><td><button class="lank" data-skap="${n}">${n}. ${cab(n).t}</button></td><td><b>${cab(n).b}</b></td><td>${delarMed(n).map(x => 'skåp ' + x).join(', ') || ''}</td></tr>`).join('')}<tr><td><b>Alla</b></td><td><b>${skap().reduce((a, n) => a + cab(n).b, 0)}</b></td><td>11 paket</td></tr></tbody></table>
    <h2>Så gör ni i skarven</h2><ol class="todo"><li><span>Börja med skåpet som ska ha fyra ben: 6, 2 och 12.</span></li><li><span>Sätt fästplattan i de yttersta hålen på den sida där nästa skåp ska stå. Då sticker plattan ut en bit utanför skåpet.</span></li><li><span>Vrid i benet så att det hamnar mitt under skarven.</span></li><li><span>Ställ nästa skåp så att det vilar på samma platta. Det skåpet behöver då bara två egna ben.</span></li></ol>
    <p class="warn"><strong>Se upp:</strong> Skåp som inte hänger på väggen än står ostadigt på två ben. Ha nästa skåp intill, eller var två som håller.</p>
    <p class="tip">De skåp som inte är med på kartan har inga ben. 14 till 16 och 18 till 22 hänger på väggen, och diskmaskinen har egna fötter.</p>
    <button class="quiet wide" data-go="6">Öppna steg 6, montera benen</button><p class="foot">Bygger på IKEA:s häfte <a href="https://www.ikea.com/se/sv/assembly_instructions/metod-ben-foer-skap__AA-2410132-2-2.pdf">AA-2410132-2</a> och på de 11 paketen i er lista.</p>`;
  /* ett skåp, på skåpets egen sida */
  const ett = n => { const r = rad(n); if (!r) return ''; const c = cab(n), d = delarMed(n); return `<h2>Benen till skåp ${n}</h2><p>Ta <b>${c.b} ben</b>.${c.bd ? ` De två andra sitter redan på skåp ${c.bd}.` : ''}${d.some(x => x > n || cab(x).bd === n) ? ` Två av dem ska stå i skarven mot skåp ${d.find(x => cab(x).bd === n)}.` : ''}</p>${rita(r, n)}<button class="quiet wide" data-ben>Visa hela benkartan</button>`; };
  return { sida, ett, ben, RAD, antal: () => RAD.reduce((a, r) => a + ben(r).length, 0) };
})();
