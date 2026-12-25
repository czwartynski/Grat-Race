// Projekt serwisu: działka w kratkę (1 m), pomieszczenia, wyposażenie, drogi dojścia i to, co z układu wynika. Bez DOM.
export const DZIALKA = [null, [16, 16], [20, 18], [26, 22], [32, 26], [40, 30]];
export const POKOJE = {
  hala: { n: 'Hala napraw', m2: 90, min: [6, 7], opis: 'Tu stoją stanowiska. Bramy otwierają się od frontu, naprzeciw stanowisk.' },
  recepcja: { n: 'Recepcja z poczekalnią', m2: 120, min: [3, 3], opis: 'Lada, kanapa i kawa. Klient z kawą rzadziej patrzy na zegarek.' },
  magazyn: { n: 'Magazyn części', m2: 60, min: [2, 3], opis: 'Im bliżej stanowisk, tym mniej spacerów po filtr.' },
  socjal: { n: 'Pokój załogi', m2: 100, min: [3, 3], opis: 'Stół, lodówka i spokój. Morale lubi zupę na ciepło.' },
  lazienka: { n: 'Łazienka', m2: 130, min: [2, 2], opis: 'Z prawdziwym zamkiem. Klienci opowiadają o tym znajomym.' },
  lakiernia: { n: 'Lakiernia', m2: 140, min: [5, 7], opis: 'Miejsce na komorę lakierniczą. Zapach zostaje na zawsze.' },
};
/* w,h = kratki; gdzie = dozwolone pomieszczenia ('' = na dworze) */
export const SPRZETY = {
  stan: { n: 'Stanowisko', w: 4, h: 6, cena: 1500, gdzie: ['hala'], chod: true, opis: 'Jedno auto w naprawie i miejsce dla mechanika.' },
  regal: { n: 'Regał z częściami', w: 3, h: 1, cena: 350, gdzie: ['hala', 'magazyn'], opis: 'Blisko stanowiska przyspiesza pracę.' },
  stol: { n: 'Stół z narzędziami', w: 2, h: 1, cena: 500, gdzie: ['hala'], opis: 'Klucz dziesiątka i tak zginie, ale rzadziej.' },
  kompresor: { n: 'Kompresor', w: 1, h: 1, cena: 800, gdzie: ['hala', 'magazyn'], opis: 'Jeden wystarczy na cały serwis.' },
  opony: { n: 'Stojak na opony', w: 3, h: 1, cena: 400, gdzie: ['hala', 'magazyn'], opis: 'Opony stoją, zamiast się toczyć za Azorem.' },
  komora: { n: 'Komora lakiernicza', w: 4, h: 6, cena: 9000, gdzie: ['lakiernia'], opis: 'Przyciąga lepsze auta i droższe zlecenia.' },
  lada: { n: 'Lada recepcji', w: 2, h: 1, cena: 700, gdzie: ['recepcja'], opis: 'Potrzebna recepcjoniście. Jedna lada, jedna osoba.' },
  sofa: { n: 'Kanapa', w: 3, h: 1, cena: 450, gdzie: ['recepcja', 'socjal'], opis: 'Miękka. Starsza niż większość aut na placu.' },
  ekspres: { n: 'Ekspres do kawy', w: 1, h: 1, cena: 600, gdzie: ['recepcja', 'socjal'], opis: 'Głośniejszy od kompresora, ale lubiany.' },
  tv: { n: 'Telewizor', w: 2, h: 1, cena: 550, gdzie: ['recepcja', 'socjal'], opis: 'Leci program o remontach. Nikt nie przełącza.' },
  jadalnia: { n: 'Stół z krzesłami', w: 2, h: 2, cena: 400, gdzie: ['socjal'], opis: 'Tu zapadają najważniejsze decyzje.' },
  szafki: { n: 'Szafki załogi', w: 2, h: 1, cena: 300, gdzie: ['socjal', 'hala'], opis: 'W jednej ktoś trzyma bigos.' },
  wc: { n: 'Toaleta', w: 1, h: 1, cena: 500, gdzie: ['lazienka'], opis: 'Tron serwisu.' },
  umywalka: { n: 'Umywalka', w: 1, h: 1, cena: 300, gdzie: ['lazienka', 'socjal', 'hala'], opis: 'Z pastą do rąk, która usuwa także skórę.' },
  roslina: { n: 'Fikus', w: 1, h: 1, cena: 80, gdzie: ['recepcja', 'socjal', 'hala', 'lazienka', ''], opis: 'Żyje dzięki resztkom herbaty.' },
  parking: { n: 'Miejsce parkingowe', w: 3, h: 5, cena: 400, gdzie: [''], chod: true, opis: 'Każde miejsce to jeden klient więcej w kolejce.' },
  podest: { n: 'Podest wystawowy', w: 3, h: 5, cena: 2500, gdzie: ['', 'recepcja'], opis: 'Twoje najlepsze auto w pełnym słońcu.' },
  pylon: { n: 'Pylon reklamowy', w: 1, h: 1, cena: 1200, gdzie: [''], opis: 'Widać go z obwodnicy i z kosmosu.' },
  latarnia: { n: 'Latarnia', w: 1, h: 1, cena: 350, gdzie: [''], opis: 'Bezpieczniej i ładniej po zmroku.' },
  lawka: { n: 'Ławka', w: 2, h: 1, cena: 150, gdzie: [''], opis: 'Dla tych, którzy tylko popatrzą.' },
  buda: { n: 'Buda Azora', w: 1, h: 1, cena: 120, gdzie: [''], opis: 'Ochrona obiektu. Głównie śpi.' },
};
export const wym = o => { const S = SPRZETY[o.t]; return o.r % 2 ? [S.h, S.w] : [S.w, S.h]; };
export const pokojW = (p, x, z) => p.pok.find(q => x >= q.x && z >= q.z && x < q.x + q.w && z < q.z + q.h);
export const obiektW = (p, x, z) => p.ob.find(o => { const [w, h] = wym(o); return x >= o.x && z >= o.z && x < o.x + w && z < o.z + h; });
export const kosztPok = q => q.w * q.h * POKOJE[q.t].m2;
export const wartoscPlanu = p => p.pok.reduce((s, q) => s + kosztPok(q), 0) + p.ob.reduce((s, o) => s + SPRZETY[o.t].cena, 0);
const nach = (a, w, h, b, bw, bh) => a.x < b.x + bw && b.x < a.x + w && a.z < b.z + bh && b.z < a.z + h;

/* null = wolno, inaczej powód */
export function moznaPokoj(p, poziom, q) {
  const [W, H] = DZIALKA[poziom], P = POKOJE[q.t], a = Math.min(q.w, q.h), b = Math.max(q.w, q.h);
  if (q.x < 0 || q.z < 0 || q.x + q.w > W || q.z + q.h > H) return 'Poza działką';
  if (a < P.min[0] || b < P.min[1]) return `Za małe, minimum ${P.min[0]} na ${P.min[1]} m`;
  if (p.pok.some(o => nach(q, q.w, q.h, o, o.w, o.h))) return 'Nachodzi na inne pomieszczenie';
  if (p.ob.some(o => nach(q, q.w, q.h, o, ...wym(o)))) return 'Coś tu już stoi';
  return null;
}
export function moznaSprzet(p, poziom, o, bez) {
  const [W, H] = DZIALKA[poziom], [w, h] = wym(o), S = SPRZETY[o.t]; if (o.x < 0 || o.z < 0 || o.x + w > W || o.z + h > H) return 'Poza działką';
  if (p.ob.some(q => q !== bez && nach(o, w, h, q, ...wym(q)))) return 'Coś tu już stoi';
  const a = pokojW(p, o.x, o.z); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (pokojW(p, o.x + i, o.z + j) !== a) return 'Ściana przechodzi przez środek';
  if (!S.gdzie.includes(a?.t || '')) return 'Stawiaj tu: ' + S.gdzie.map(g => g ? POKOJE[g].n.toLowerCase() : 'na dworze').join(', ');
  if (o.t === 'stan' && o.r % 2) return 'Stanowisko musi stać przodem do bramy'; return null;
}
/* krawędzie: ściany, drzwi, bramy. Klucz 'v x z' = krawędź między (x-1,z) i (x,z), 'h x z' = między (x,z-1) i (x,z) */
export function sciany(p, poziom) {
  const [W, H] = DZIALKA[poziom], E = new Map(), par = new Map(), id = (x, z) => p.pok.indexOf(pokojW(p, x, z));
  const dod = (k, a, b, os, l, t) => { E.set(k, 'sciana'); const n = `${Math.min(a, b)}|${Math.max(a, b)}|${os}|${l}`; (par.get(n) || par.set(n, []).get(n)).push([t, k]); };
  for (let x = 0; x <= W; x++) for (let z = 0; z <= H; z++) { const c = x < W && z < H ? id(x, z) : -1; if (z < H) { const l = x ? id(x - 1, z) : -1; if (l !== c) dod(`v ${x} ${z}`, l, c, 'v', x, z); } if (x < W) { const g = z ? id(x, z - 1) : -1; if (g !== c) dod(`h ${x} ${z}`, g, c, 'h', z, x); } }
  const naj = new Map(); for (const [n, L] of par) { const [a, b, os] = n.split('|'), A = p.pok[+a], B = p.pok[+b]; if (!A && B.t !== 'recepcja') continue; L.sort((u, v) => u[0] - v[0]); let ciag = []; const spr = () => { const front = !A && os === 'h' && ciag.length && +ciag[0][1].split(' ')[2] === B.z + B.h ? 100 : 0, w = ciag.length + front, k = a + '|' + b; if (ciag.length && (!naj.has(k) || naj.get(k).w < w)) naj.set(k, { w, e: ciag[ciag.length >> 1][1] }); }; for (const q of L) { const wolne = !blok(p, q[1]); if (!wolne || (ciag.length && ciag[ciag.length - 1][0] !== q[0] - 1)) { spr(); ciag = []; } if (wolne) ciag.push(q); } spr(); }
  for (const { e } of naj.values()) E.set(e, 'drzwi');
  for (const o of p.ob) if (o.t === 'stan') { const q = pokojW(p, o.x, o.z), z = q && q.z + q.h; if (!q || pokojW(p, o.x + 1, z) || z >= H) continue; for (let i = 0; i < 4; i++) if (E.has(`h ${o.x + i} ${z}`)) E.set(`h ${o.x + i} ${z}`, 'brama'); }
  return E;
}
/* drzwi nie wypadają za meblem */
function blok(p, k) { const [t, x, z] = k.split(' '), a = t === 'v' ? [+x - 1, +z] : [+x, +z - 1]; return [a, [+x, +z]].some(([u, v]) => { const o = obiektW(p, u, v); return o && !SPRZETY[o.t].chod; }); }

export function siatka(p, poziom) {
  const [W, H] = DZIALKA[poziom], E = sciany(p, poziom), zaj = new Uint8Array(W * H); for (const o of p.ob) { if (SPRZETY[o.t].chod) continue; const [w, h] = wym(o); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (o.x + i < W && o.z + j < H) zaj[o.x + i + (o.z + j) * W] = 1; }
  const przejdz = (x, z, u, v) => { if (u < 0 || v < 0 || u >= W || v >= H || zaj[u + v * W]) return false; return E.get(u !== x ? `v ${Math.max(x, u)} ${z}` : `h ${x} ${Math.max(z, v)}`) !== 'sciana'; };
  return { W, H, E, zaj, przejdz };
}
const K4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function odleglosci(S, start) { const d = new Int16Array(S.W * S.H).fill(-1), q = start.filter(([x, z]) => x >= 0 && z >= 0 && x < S.W && z < S.H && !S.zaj[x + z * S.W]); q.forEach(([x, z]) => d[x + z * S.W] = 0); for (let i = 0; i < q.length; i++) { const [x, z] = q[i]; for (const [a, b] of K4) if (S.przejdz(x, z, x + a, z + b) && d[x + a + (z + b) * S.W] < 0) { d[x + a + (z + b) * S.W] = d[x + z * S.W] + 1; q.push([x + a, z + b]); } } return d; }
export function droga(S, od, d) { const w = [od]; let [x, z] = od, n = d[x + z * S.W]; if (n < 0) return null; while (n > 0) { const k = K4.find(([a, b]) => S.przejdz(x, z, x + a, z + b) && d[x + a + (z + b) * S.W] === n - 1); if (!k) return null; x += k[0]; z += k[1]; n--; w.push([x, z]); } return w; }
/* wolne kratki, z których da się obsłużyć przedmiot */
export function przy(p, S, o) { const [w, h] = wym(o), r = [], c = SPRZETY[o.t].chod, pk = pokojW(p, o.x, o.z); if (c) return [[o.x, o.z + 2], [o.x + w - 1, o.z + 2]]; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) { const x = o.x + i, z = o.z + j; if ((i === -1 || i === w) === (j === -1 || j === h) || x < 0 || z < 0 || x >= S.W || z >= S.H) continue; if (!S.zaj[x + z * S.W] && pokojW(p, x, z) === pk) r.push([x, z]); } return r; }

const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), pam = new WeakMap();
/* wszystko, co wynika z układu */
export function ocena(p, poziom) {
  const c = pam.get(p); if (c && c.v === p.v && c.poziom === poziom) return c.w; const S = siatka(p, poziom), d = odleglosci(S, Array.from({ length: S.W }, (_, x) => [x, S.H - 1])), uw = [], zle = new Set(), n = {};
  for (const o of p.ob) { const nazwa = SPRZETY[o.t].n; let ok = ['roslina', 'pylon', 'latarnia', 'podest'].includes(o.t) || przy(p, S, o).some(([x, z]) => d[x + z * S.W] >= 0); if (!ok) uw.push(nazwa + ': brak dojścia');
    if (o.t === 'stan' && ok) { const q = pokojW(p, o.x, o.z), z = q ? q.z + q.h : 0; if (!q || S.E.get(`h ${o.x + 1} ${z}`) !== 'brama') { ok = false; uw.push('Stanowisko bez bramy: ściana frontowa hali musi wychodzić na plac'); } else for (let i = 0; i < 4 && ok; i++) for (let j = 0; j < 3; j++) { const b = obiektW(p, o.x + i, z + j); if (b || pokojW(p, o.x + i, z + j) || z + j >= S.H) { ok = false; uw.push('Wyjazd z bramy zastawiony, zostaw 3 m placu'); break; } } }
    if (ok) n[o.t] = (n[o.t] || 0) + 1; else zle.add(o); }
  const N = t => n[t] || 0, st = p.ob.filter(o => o.t === 'stan' && !zle.has(o)), reg = p.ob.filter(o => (o.t === 'regal' || o.t === 'stol') && !zle.has(o)); let tempo = .84;
  if (reg.length && st.length) { const D = odleglosci(S, reg.flatMap(o => przy(p, S, o))), sr = st.reduce((s, o) => { const v = przy(p, S, o).map(([x, z]) => D[x + z * S.W]).filter(q => q >= 0); return s + (v.length ? Math.min(...v) : 25); }, 0) / st.length; tempo += kl(1 - sr / 14) * .16 + kl(reg.length / st.length / 1.5) * .06; if (sr > 9) uw.push('Mechanicy mają daleko do części'); } else if (st.length) uw.push('Brak regału z częściami');
  if (N('kompresor')) tempo += .05; if (N('opony')) tempo += .03;
  const komfort = kl(Math.min(N('sofa'), 3) * .14 + Math.min(N('ekspres'), 2) * .14 + Math.min(N('tv'), 1) * .1 + (N('wc') ? .16 : 0) + (N('umywalka') ? .05 : 0) + Math.min(N('roslina'), 5) * .03 + Math.min(N('lawka'), 2) * .03), jest = t => p.pok.some(q => q.t === t);
  const socjal = kl((jest('socjal') ? .25 : 0) + (N('jadalnia') ? .3 : 0) + (N('szafki') ? .15 : 0) + (N('wc') ? .15 : 0) + (p.ob.some(o => !zle.has(o) && pokojW(p, o.x, o.z)?.t === 'socjal' && ['sofa', 'ekspres', 'tv'].includes(o.t)) ? .15 : 0));
  const prestiz = kl(Math.min(N('podest'), 2) * .18 + Math.min(N('pylon'), 1) * .22 + Math.min(N('latarnia'), 4) * .05 + (N('komora') ? .25 : 0) + (jest('recepcja') ? .15 : 0)), m2 = p.pok.reduce((s, q) => s + q.w * q.h, 0);
  if (!st.length) uw.push('Brak działającego stanowiska'); if (st.length > 1 && N('parking') < st.length * 2) uw.push('Za mały parking: klienci odjeżdżają'); if (st.length > 1 && !N('lada')) uw.push('Przy tym ruchu przyda się recepcja z ladą');
  const w = { stan: st.length, park: N('parking'), lady: N('lada'), tempo: Math.round(tempo * 100) / 100, komfort, socjal, prestiz, komora: !!N('komora'), m2, media: Math.round(m2 * .5), uwagi: [...new Set(uw)], zle, S }; pam.set(p, { v: p.v, poziom, w }); return w;
}
/* gotowy, sensowny układ dla poziomu */
export function gotowy(poziom) {
  const b = [0, 1, 2, 3, 4, 6][poziom], [W, H] = DZIALKA[poziom], w = b * 4 + 2 + (b === 1 ? 1 : 0), p = { v: 1, pok: [{ t: 'hala', x: 1, z: 1, w, h: 8 }], ob: [] }, o = (t, x, z, r = 0) => p.ob.push({ t, x, z, r }), R = w + 1;
  for (let i = 0; i < b; i++) { o('stan', 2 + i * 4, 3); if (i % 2 === 0) o('regal', 2 + i * 4, 1); else o('stol', 2 + i * 4, 1); } if (poziom > 1) o('kompresor', w, 1);
  if (poziom > 1) { p.pok.push({ t: 'recepcja', x: R, z: 4, w: 7, h: 5 }); o('lada', R + 4, 5); o('sofa', R + 1, 4); o('roslina', R + 6, 8); if (poziom > 2) o('ekspres', R + 6, 4); if (poziom > 3) o('lada', R + 4, 7); }
  if (poziom > 2) { p.pok.push({ t: 'magazyn', x: R, z: 1, w: 7, h: 3 }); o('regal', R + 1, 1); o('opony', R + 4, 1); }
  if (poziom > 3) { p.pok.push({ t: 'socjal', x: R + 7, z: 1, w: 5, h: 5 }); o('jadalnia', R + 8, 2); o('szafki', R + 10, 1); p.pok.push({ t: 'lazienka', x: R + 7, z: 6, w: 5, h: 3 }); o('wc', R + 10, 6); o('umywalka', R + 8, 6); }
  if (poziom === 1) { o('parking', 9, 9); o('parking', 12, 9); o('parking', 9, 2); o('buda', 14, 2); } else { const n = [0, 0, 5, 7, 9, 12][poziom]; for (let i = 0; i < n; i++) o('parking', 1 + i * 3, H - 5); } if (poziom > 3) o('pylon', W - 2, H - 7); return p;
}
