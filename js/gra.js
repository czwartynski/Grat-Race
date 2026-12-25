// Stan i zasady gry (bez grafiki i DOM – da się testować w node).
import { AUTA, SILNIKI, CZESCI, PANELE, noweAuto, policz, wartosc } from './dane.js';
import * as T1 from './teksty.js';
import * as T2 from './teksty2.js';
export const T = { ...T1, ...T2 };
export const los = a => a[Math.random() * a.length | 0], kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), miesz = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KLUCZ = 'gratrace1', TYPY = Object.keys(AUTA).filter(t => !['zenek', 'karawan'].includes(t));
export let G = null;

/* rodzaje robót: n, godziny, koszt części (sztuka), robocizna, minigra, które pole stanu */
export const ROBOTY = {
  kolo:        { n: 'Luźne koło', gra: 'sruby', h: .5, cz: 20, rob: 160, ikona: 'kolo' },
  opony:       { n: 'Łyse opony', gra: 'sruby', h: 1, cz: 320, rob: 240, ikona: 'opona' },
  cisnienie:   { n: 'Powietrze w kołach', gra: 'pompa', h: .5, cz: 0, rob: 70, ikona: 'pompka' },
  hamulce:     { n: 'Hamulce', gra: 'klucz', h: 1, cz: 180, rob: 260, st: 'hamulce', ikona: 'hamulec' },
  zawieszenie: { n: 'Zawieszenie', gra: 'klucz', h: 1.5, cz: 260, rob: 320, st: 'zawieszenie', ikona: 'amortyzator' },
  olej:        { n: 'Olej i filtry', gra: 'olej', h: .5, cz: 90, rob: 110, st: 'olej', ikona: 'olej' },
  chlodnica:   { n: 'Chłodnica', gra: 'klucz', h: 1, cz: 190, rob: 210, st: 'chlodnica', ikona: 'chlodnica' },
  akumulator:  { n: 'Akumulator', gra: 'klucz', h: .5, cz: 210, rob: 90, st: 'akumulator', ikona: 'akumulator' },
  wycieraczki: { n: 'Wycieraczki', gra: 'klucz', h: .5, cz: 35, rob: 60, st: 'wycieraczki', ikona: 'wycieraczka' },
  rozrzad:     { n: 'Rozrząd', gra: 'rozrzad', h: 2, cz: 380, rob: 560, st: 'rozrzad', ikona: 'rozrzad' },
  silnik:      { n: 'Remont silnika', gra: 'klucz', h: 3, cz: 900, rob: 1100, st: 'silnik', ikona: 'silnik' },
  blacha:      { n: 'Wgniecenia', gra: 'mlotek', h: 1.5, cz: 60, rob: 340, ikona: 'mlotek' },
  drzwi:       { n: 'Drzwi do wymiany', gra: 'klucz', h: 1, cz: 220, rob: 190, ikona: 'drzwi' },
  zderzak:     { n: 'Zderzak do wymiany', gra: 'klucz', h: .5, cz: 170, rob: 150, ikona: 'zderzak' },
  panel:       { n: 'Brakujący element', gra: 'klucz', h: .5, cz: 200, rob: 150, ikona: 'karoseria' },
  bak:         { n: 'Podejrzane paliwo', gra: 'olej', h: .5, cz: 40, rob: 120, ikona: 'olej' },
};
/* Co można wlać do cudzego baku. moc: jak szybko psuje, zapach: łatwość wykrycia, dym: kolor */
export const PLYNY = {
  cukier:   { n: 'Cukier z cukiernicy', opis: 'Silnik robi się słodki, potem ciężki, a potem cichy.', cena: 40, moc: .75, ryz: .28, dym: [.93, .9, .82] },
  kujawski: { n: 'Olej kujawski', opis: 'Za autem unosi się zapach frytek i brak mocy.', cena: 60, moc: .5, ryz: .2, dym: [.55, .55, .6] },
  oranzada: { n: 'Oranżada w proszku', opis: 'Bąbelki w gaźniku, czkawka na każdym biegu.', cena: 25, moc: .42, ryz: .15, dym: [1, .55, .3] },
  bigos:    { n: 'Woda z bigosu', opis: 'Trzy dni gotowana. Silnik nie wytrzyma tyle co człowiek.', cena: 30, moc: .62, ryz: .36, dym: [.45, .4, .2] },
  naczynia: { n: 'Płyn do naczyń', opis: 'Z rury lecą bańki, a z wykresu mocy powietrze.', cena: 35, moc: .55, ryz: .24, dym: [.6, .9, 1] },
};
export const DEKOR = { ekspres: { n: 'Ekspres do kawy', cena: 1200, d: 5 }, kalendarz: { n: 'Kalendarz z traktorami', cena: 150, d: 1 }, neon: { n: 'Neon nad bramą', cena: 2600, d: 8 }, kanapa: { n: 'Kanapa z busa', cena: 900, d: 4 }, automat: { n: 'Automat z zapiekankami', cena: 3800, d: 11 }, paproc: { n: 'Paproć prezesa', cena: 90, d: 1 }, akwarium: { n: 'Akwarium z karpiem', cena: 1900, d: 6 } };
const LOKAL = [0, 14000, 19000, 24000, 31000], POZIOM = [0, 0, 9000, 22000, 48000, 95000];
export const cenaPoziomu = p => POZIOM[p + 1] || 0;
export const RYW = T.RYWALE.map((r, i) => ({ ...r, id: 'r' + i }));

export function nowaGra(imie = 'Szef') {
  G = { w: 1, imie, dzien: 1, godz: 8, kasa: 6500, rep: 2.5, szac: 10, pkt: 0, liga: 0, wygr: 0, starty: 0, auta: [], akt: 0, zlec: [], wyscigi: [], rynek: [], komis: [], gadz: { sol: 1 }, wiesci: [], prac: [], kand: [], hist: [], sab: {}, flagi: {},
    siec: [{ dz: 'blokowisko', poziom: 1, ceny: 1, dek: {}, prac: [] }],
    ryw: RYW.map((r, i) => ({ id: r.id, kasa: [60000, 22000, 26000, 15000][i], rep: [4.6, 3.6, 2.9, 3.1][i], um: [.86, .66, .52, .58][i], tun: [2, 1, 0, 1][i], lok: [['rynek', 'blokowisko'], ['przemyslowa'], ['blokowisko'], [T.DZIELNICE[3].id]][i], zly: 0, bak: null, oslab: 0, pkt: 0 })) };
  const a = noweAuto('c5', { nazwa: 'Cytryna', kolor: '#8fb7cf', stan: { silnik: .72, rozrzad: .55, olej: .5, hamulce: .6, zawieszenie: .55, akumulator: .7, wycieraczki: .2, chlodnica: .85 } }); a.kola[1].cis = 1.2; a.wgn.push([.86, .6, .9, -1, 0, .05]); a.wgn = []; G.auta.push(a); ranek(true); zapisz(); return G;
}
export function zapisz() { try { localStorage.setItem(KLUCZ, JSON.stringify(G)); } catch { } }
export function wczytaj() { try { const s = JSON.parse(localStorage.getItem(KLUCZ)); if (s?.w === 1 && s.auta) { G = s; return G; } } catch { } return null; }
export const jestZapis = () => { try { return !!localStorage.getItem(KLUCZ); } catch { return false; } };
export function kasa(ile, za) { G.kasa = Math.round(G.kasa + ile); G.hist.unshift([G.dzien, Math.round(ile), za]); G.hist.length = Math.min(G.hist.length, 40); zapisz(); }
export const zl = n => Math.round(n).toLocaleString('pl-PL').replace(/\u00a0/g, ' ') + ' zł';
export const stac = n => G.kasa >= n;
export function czasPracy(h) { if (G.godz + h > 22) return false; G.godz += h; return true; }
export const autoG = () => G.auta[Math.min(G.akt, G.auta.length - 1)];
export const nazwaAuta = a => a.nazwa ? `${a.nazwa} (${AUTA[a.typ].n})` : AUTA[a.typ].n;

// ---------- usterki ----------
/* lista rzeczy do zrobienia przy aucie: [{co, panel?, ile (0..1 jak źle)}] */
export function diagnoza(a) {
  const r = [], s = a.stan; if (a.bak && a.bakWie) r.push({ co: 'bak', ile: 1 }); if (a.kola.some(k => !k.jest || k.dokr < .7)) r.push({ co: 'kolo', ile: 1 }); if (a.kola.some(k => k.cis < 1.9 || k.cis > 2.7)) r.push({ co: 'cisnienie', ile: .5 }); if (a.kola.some(k => k.bieznik < .35)) r.push({ co: 'opony', ile: .7 });
  for (const k of ['hamulce', 'zawieszenie', 'olej', 'chlodnica', 'akumulator', 'wycieraczki', 'rozrzad', 'silnik']) if (s[k] < .62) r.push({ co: k, ile: 1 - s[k] }); for (const k in a.panele) if (!a.panele[k].jest) r.push({ co: 'panel', panel: k, ile: .6 }); else if (a.panele[k].luz) r.push({ co: k.startsWith('drzwi') ? 'drzwi' : k.startsWith('zderzak') ? 'zderzak' : 'panel', panel: k, ile: .5 }); if (a.wgn.length) r.push({ co: 'blacha', ile: Math.min(1, a.wgn.length / 8) }); return r;
}
export const nazwaRob = q => (q.sm && T.USTERKI_SMIESZNE.find(u => u.id === q.sm)?.n) || (q.panel ? `${PANELE[q.panel].n}: ${q.co === 'panel' ? 'do montażu' : 'do wymiany'}` : ROBOTY[q.co].n);
function popsuj(a, co) {
  const s = a.stan, k = ri(0, 3); if (co === 'kolo') a.kola[k].dokr = rnd(.05, .3); if (co === 'opony') a.kola.forEach(q => q.bieznik = rnd(.05, .25)); if (co === 'cisnienie') { a.kola[k].cis = rnd(.6, 1.4); a.kola[(k + 1) % 4].cis = rnd(1, 1.7); } if (s[co] !== undefined) s[co] = rnd(.08, .35);
  if (co === 'blacha') for (let i = 0, A = AUTA[a.typ]; i < ri(3, 6); i++) { const z = los([-1, 1]); a.wgn.push([z * A.W / 2 * .97, rnd(.45, .75), rnd(-A.L * .3, A.L * .3), -z, 0, rnd(.05, .1)]); } if (co === 'zderzak') { a.panele.zderzakP.stan = .3; a.panele.zderzakP.luz = true; } if (co === 'drzwi') { a.panele.drzwiLP.stan = .3; a.panele.drzwiLP.luz = true; }
}
const SMIESZNE = { rozrzad: ['pasek_rajstopa', 'rozrzad_znaki', 'lancuch_rozrzad'], hamulce: ['hamulec_lyzka', 'pedal_drut'] };
const smieszna = co => { const u = T.USTERKI_SMIESZNE.filter(u => u.wplyw.stan === co); return u.length && Math.random() < .5 ? los(u).id : null; };
export function noweZlecenie() {
  const i = ri(0, T.KLIENCI.length - 1), K = T.KLIENCI[i]; if (G.zlec.some(z => z.k === i)) return null; const typ = los(K.auta.filter(t => AUTA[t]).concat(Math.random() < .25 ? TYPY : [])) || los(TYPY), a = noweAuto(typ, { kolor: los(['#b9bec2', '#30383f', '#8b1f22', '#24466e', '#e6dcc0', '#1d5c4a', '#c4a12f', '#5a3f6b', '#d8dde0']), felga: ri(0, 2), brud: rnd(.15, .7) });
  const co = [...new Set(K.usterki)].filter(c => ROBOTY[c]); if (Math.random() < .2 + G.siec[0].poziom * .08) { const d = los(Object.keys(ROBOTY).filter(c => !['bak', 'panel', 'silnik'].includes(c) && !co.includes(c))); co.push(d); } co.forEach(c => popsuj(a, c)); const rob = co.map(c => ({ co: c, sm: smieszna(c), panel: c === 'zderzak' ? 'zderzakP' : c === 'drzwi' ? 'drzwiLP' : undefined }));
  const cena = rob.reduce((s, r) => s + ROBOTY[r.co].cz * 1.25 + ROBOTY[r.co].rob, 0) * G.siec[0].ceny * rnd(.92, 1.15); return { id: Math.random().toString(36).slice(2, 8), k: i, a, rob, cena: Math.round(cena / 10) * 10, dni: 2, wzr: false };
}
/* skutki zrobionej roboty. sposob: sztuka|janusz|patent, jakosc 0..1 z minigry */
export function koszt(co, sposob, a, panel) { const R = ROBOTY[co], m = a && AUTA[a.typ].cena > 9000 ? 1.35 : 1, c = panel ? PANELE[panel].cena : R.cz; return sposob === 'sztuka' ? Math.round(c * m / 5) * 5 : sposob === 'janusz' ? Math.round((c * .08 + 6)) : 0; }
export function wykonaj(a, q, sposob, jak) {
  const co = q.co, R = ROBOTY[co]; let ef = sposob === 'sztuka' ? .72 + .28 * jak : sposob === 'janusz' ? .5 + .22 * jak : 0, tekst = '', genialne = false;
  if (sposob === 'patent') { const u = Math.random() < .35 + jak * .45; genialne = u; ef = u ? .85 + .15 * jak : .15; tekst = los(u ? T.NAPRAWY.patent.udany : T.NAPRAWY.patent.klapa); } else tekst = los(T.NAPRAWY[sposob].teksty);
  a.tasmy = (a.tasmy || []).filter(t => !(t.kl === co && t.panel === q.panel)); if (sposob === 'janusz' || (sposob === 'patent' && !genialne)) a.tasmy.push({ kl: co, panel: q.panel, pewnosc: sposob === 'janusz' ? .35 + .4 * jak : .2 });
  if (R.st) a.stan[R.st] = Math.max(a.stan[R.st], ef); if (co === 'kolo' || co === 'opony') a.kola.forEach(k => { k.jest = true; k.dokr = sposob === 'sztuka' ? .75 + .25 * jak : .45 + .25 * jak; if (co === 'opony') k.bieznik = ef; }); if (co === 'cisnienie') a.kola.forEach(k => k.cis = 2.2 + (1 - jak) * .7 * (Math.random() < .5 ? -1 : 1)); if (co === 'blacha') { if (sposob !== 'sztuka') a.wgn = a.wgn.slice(0, Math.floor(a.wgn.length * .35)); else a.wgn = a.wgn.slice(0, Math.floor(a.wgn.length * (1 - jak) * .7)); for (const k in a.panele) if (a.panele[k].jest) a.panele[k].stan = Math.max(a.panele[k].stan, ef); }
  if (q.panel) a.panele[q.panel] = { ...a.panele[q.panel], jest: true, stan: ef, luz: sposob !== 'sztuka' && jak < .4 }; if (co === 'bak') { a.bak = null; a.bakWie = false; } q.ok = ef; q.sposob = sposob; q.zrobione = true; zapisz(); return { ef, tekst, genialne };
}
export function oddaj(z) {
  const K = T.KLIENCI[z.k], n = z.rob.length, zr = z.rob.filter(r => r.zrobione), sr = z.rob.reduce((s, r) => s + (r.ok || 0), 0) / n, zad = sr > .68, tasma = zr.some(r => r.sposob === 'janusz'); let plac = z.cena * (zad ? 1 : sr * .7), nap = zad && sr > .92 ? Math.round(z.cena * rnd(.05, .15) / 5) * 5 : 0; plac = Math.round(plac / 5) * 5;
  kasa(plac + nap, K.imie); rep(zad ? .05 + (sr - .68) * .22 : -.14); if (tasma && Math.random() < .3) G.reklam = [...(G.reklam || []), { k: z.k, dz: G.dzien + 1, ile: Math.round(z.cena * .4) }]; G.zlec = G.zlec.filter(q => q !== z); G.flagi.zlec = (G.flagi.zlec || 0) + 1; zapisz(); return { zad, plac, nap, tekst: zad ? K.zadowolony : K.wsciekly };
}
export function rep(d) { G.rep = kl(G.rep + d, .3, 5); }

// ---------- dzień ----------
export function ranek(pierwszy) {
  G.godz = 8; const n = 2 + (G.rep > 3 ? 1 : 0) + (G.siec[0].poziom > 2 ? 1 : 0); G.zlec = G.zlec.filter(z => --z.dni > 0); for (let i = 0; i < 9 && G.zlec.length < n + 1; i++) { const z = noweZlecenie(); if (z) G.zlec.push(z); }
  G.wyscigi = kalendarz(); if (pierwszy || G.dzien % 2) G.rynek = Array.from({ length: 6 }, okazja); if (pierwszy || G.dzien % 3 === 1) G.kand = miesz(T.PRACOWNICY.map((p, i) => i)).filter(i => !G.prac.some(p => p.i === i)).slice(0, 3); G.stolik = null;
}
export function okazja() { const typ = los(TYPY), a = noweAuto(typ, { kolor: los(['#b9bec2', '#30383f', '#8b1f22', '#24466e', '#e6dcc0', '#1d5c4a', '#c4a12f', AUTA[typ].kol]), brud: rnd(.2, .8), przebieg: ri(120, 390) * 1000 }), q = rnd(.25, .8); for (const k in a.stan) a.stan[k] = kl(q + rnd(-.3, .25), .05); a.kola.forEach(k => k.bieznik = rnd(.1, .8)); const ukr = miesz(Object.keys(a.stan)).filter(k => a.stan[k] < .4).slice(0, 2); if (Math.random() < .4) popsuj(a, los(['blacha', 'zderzak', 'cisnienie'])); return { a, opis: los(T.GIELDA.opisy), ukr, cena: Math.round(wartosc(a) * rnd(.85, 1.45) / 50) * 50, utarg: 0 }; }
const LIGI = ['Liga Podwórkowa', 'Liga Osiedlowa', 'Liga Miejska', 'Puchar Blachowic'];
export const nazwaLigi = () => LIGI[G.liga];
function kalendarz() {
  const L = G.liga, m = [1, 1.9, 3.3, 5.5][L], e = [
    { n: 'Autodrom: runda ' + ((G.starty % 8) + 1), rodzaj: 'tor', tryb: 'okrazenia', trasaNr: G.dzien % 2, okr: 2, wpis: 100, nag: 900, noc: false }, { n: 'Nocny przejazd', rodzaj: 'miasto', tryb: 'okrazenia', trasaNr: G.dzien % 3, okr: 2, wpis: 200, nag: 1700, noc: true, policja: 1 + (L > 1 ? 1 : 0), nielegalny: true }, { n: 'Ćwierć mili', rodzaj: 'drag', tryb: 'drag', okr: 1, wpis: 80, nag: 700, noc: G.dzien % 2 === 0 }, { n: 'Rynek Grand Prix', rodzaj: 'miasto', tryb: 'okrazenia', trasaNr: (G.dzien + 1) % 3, okr: 2, wpis: 150, nag: 1200, noc: false }, { n: 'Derby na błocie', rodzaj: 'derby', tryb: 'derby', wpis: 60, nag: 1300, noc: G.dzien % 2 === 1 }];
  return miesz(e).slice(0, 3).map(x => ({ ...x, id: Math.random().toString(36).slice(2, 7), wpis: Math.round(x.wpis * m / 10) * 10, nag: Math.round(x.nag * m / 50) * 50, deszcz: x.rodzaj !== 'derby' && Math.random() < .25, h: 2 }));
}
export function stawka(w) {
  const L = G.liga, kto = w.tryb === 'drag' ? [los([0, 1, 2, 3])] : [0, 1, 2, 3]; const r = kto.map(i => { const R = G.ryw[i], d = RYW[i], t = kl(L + R.tun - 1, 0, 3), a = noweAuto(d.auto, { kolor: d.kolor, felga: 1 + i, spoiler: i === 1 ? 2 : i === 3 ? 1 : 0, neon: i === 1 ? '#ff2f92' : i === 3 ? '#37ff7a' : null, brud: i === 2 ? .3 : .03, czesci: { opony: Math.min(3, t), hamulce: Math.min(3, t), zawieszenie: Math.min(2, t), ecu: Math.min(2, t), rozrzad: Math.min(3, t + (i === 0 ? 1 : 0)), dolot: Math.min(3, t), wydech: Math.min(3, t) } }); if (i === 0) { a.silnik = ['b6', 'xu18', 'l23', 't18'][L]; } a.stan = Object.fromEntries(Object.keys(a.stan).map(k => [k, .95])); if (R.bak) a.bak = R.bak; if (R.sruby) a.kola[ri(0, 3)].dokr = .12; if (R.powietrze) a.kola.forEach(k => k.cis = 1.1); return { id: 'r' + i, i, imie: d.imie, stan: a, um: kl(R.um + L * .03 - R.oslab, .2, .97), agr: [.35, .55, .7, .85][i] }; });
  while (r.length < (w.tryb === 'drag' ? 1 : 5)) { const P = los(T.KLIENCI), t = los(TYPY); if (r.some(q => q.imie === P.imie)) continue; r.push({ id: 'x', imie: P.imie, um: .4 + L * .08, agr: .4, stan: noweAuto(t, { kolor: los(['#e6dcc0', '#24466e', '#c4a12f', '#5a3f6b']), felga: ri(0, 5), czesci: { opony: Math.min(2, L), ecu: Math.min(2, L) } }) }); } return miesz(r);
}
export function poWyscigu(w, x) {
  G.starty++; const o = { nag: 0, mandat: 0, pkt: 0, txt: null, awans: false }; if (x.zlapany) { o.mandat = Math.min(Math.max(0, G.kasa), 400 + G.liga * 350); kasa(-o.mandat, 'Mandat'); } else if (!x.poddany) { o.nag = Math.round(w.nag * ([1, .55, .3, .12, .05, 0][x.miejsce - 1] || 0) / 10) * 10; if (w.tryb === 'drag' && x.miejsce > 1) o.nag = 0; o.nag += x.punkty * 2 || 0; if (o.nag) kasa(o.nag, w.n); o.pkt = [10, 6, 4, 2, 1, 0][x.miejsce - 1] || 0; G.pkt += o.pkt; if (x.miejsce === 1) G.wygr++; }
  const krz = x.tabela.find(t => t.id === 'r0'); if (krz && !x.zlapany && !x.poddany) { const wyg = x.miejsce < krz.miejsce; G.szac = kl(G.szac + (wyg ? 7 : 2), 0, 100); o.krz = los(wyg ? RYW[0].przegral : RYW[0].wygral); } x.tabela.forEach(t => { const i = +String(t.id || '').slice(1); if (t.id?.[0] === 'r') G.ryw[i].pkt += [10, 6, 4, 2, 1, 0][t.miejsce - 1] || 0; }); for (const r of G.ryw) { r.bak = null; r.sruby = r.powietrze = false; r.oslab = 0; }
  autoG().bak = null; autoG().bakWie = false; if (G.pkt >= [30, 80, 150, 9e9][G.liga]) { G.liga++; o.awans = true; } zapisz(); return o;
}

// ---------- sieć ----------
const atrak = (l, r) => (l.poziom * 1.1 + Object.keys(l.dek || {}).reduce((s, k) => s + DEKOR[k].d, 0) * .09 + 1) * (.4 + r / 4) / (l.ceny || 1) ** 2;
export const POPYT = { }; T.DZIELNICE.forEach((d, i) => POPYT[d.id] = [15, 12, 18, 10, 14][i]);
const CECHA = { szybki: [1.4, .94], dokladny: [.85, 1.25], tani: [.9, .95], leniwy: [.65, 1], dusza: [1, 1.12] };
export const placa = p => Math.round((90 + p.poz * 45) * (p.cecha === 'tani' ? .6 : 1));
export function prognoza(l) { const d = l.dz, kon = G.ryw.reduce((s, r) => s + (r.lok.includes(d) ? (1.4 + r.tun * .5) * (.4 + r.rep / 4) * (r.przest ? .3 : 1) : 0), 0), a = atrak(l, G.rep) * (G.sab.opinie ? .6 : 1), ud = a / (a + kon + 1.2), kl_ = POPYT[d] * ud, pr = G.prac.filter(p => p.dz === d), moce = pr.reduce((s, p) => s + 2.6 * (CECHA[p.cecha]?.[0] || 1) * (1 + p.poz * .18), 0) * (1 + l.poziom * .08), obs = Math.min(kl_, moce); return { ud, kl: kl_, moce, obs, zysk: Math.round(obs * 95 * l.ceny * (1 + l.poziom * .12) - pr.reduce((s, p) => s + placa(p), 0) - l.poziom * 60) }; }
export function kupLokal(dz) { const c = LOKAL[Math.min(G.siec.length, 4)]; if (!stac(c) || G.siec.some(s => s.dz === dz)) return false; kasa(-c, 'Nowy warsztat'); G.siec.push({ dz, poziom: 1, ceny: 1, dek: {}, prac: [] }); zapisz(); return true; }
export const cenaLokalu = () => LOKAL[Math.min(G.siec.length, 4)];
export function zatrudnij(i, dz) { const P = T.PRACOWNICY[i]; if (!stac(300) || G.prac.filter(p => p.dz === dz).length >= G.siec.find(s => s.dz === dz).poziom + 1) return false; kasa(-300, 'Premia na start'); G.prac.push({ i, cecha: P.cecha, poz: 1, dz, dni: 0, humor: .8 }); G.kand = G.kand.filter(k => k !== i); zapisz(); return true; }

// ---------- sabotaż ----------
export const SAB = { bak: { n: 'Dolej coś do baku', opis: 'Wybierasz, co trafi do baku. W najbliższym wyścigu rywal zacznie szarpać, dymić i tracić moc.', cena: 0, ryz: 0 }, ziemniak: { ...T.SABOTAZE.ziemniak, cena: 10, ryz: .2 }, sruby: { ...T.SABOTAZE.sruby, cena: 0, ryz: .4 }, powietrze: { ...T.SABOTAZE.powietrze, cena: 0, ryz: .25 }, opinie: { ...T.SABOTAZE.opinie, cena: 80, ryz: .2 }, kontrola: { ...T.SABOTAZE.kontrola, cena: 250, ryz: .35 }, golebie: { ...T.SABOTAZE.golebie, cena: 60, ryz: .15 } };
export function sabotuj(i, co, plyn, jak) {
  const r = G.ryw[i], R = RYW[i], P = plyn && PLYNY[plyn], S = SAB[co], ryz = (P ? P.ryz : S.ryz) * (i === 0 ? 1.5 : 1) * (1.5 - jak); kasa(-(P ? P.cena : S.cena), 'Zakupy na psikusa'); G.sab.dzis = true; const zlap = Math.random() < ryz; if (zlap) { const k = Math.min(G.kasa > 0 ? G.kasa : 0, 350); kasa(-k, 'Przeprosiny'); rep(-.15); if (i === 0) G.szac = kl(G.szac - 12, 0, 100); r.zly += 1; wiesc((co === 'bak' ? T.SABOTAZE[plyn === 'kujawski' ? 'olejKujawski' : 'cukier'] : T.SABOTAZE[co]).wpadka, R.ksywa); return { zlap, k, tekst: los(R.zlapal) }; }
  r.zly += .5; if (co === 'bak') r.bak = plyn; else if (co === 'sruby') r.sruby = true; else if (co === 'powietrze') r.powietrze = true; else if (co === 'ziemniak') r.oslab = .18; else { r.przest = 2; r.rep = kl(r.rep - .15, 1, 5); r.kasa -= 1500; } const t = co === 'bak' ? T.SABOTAZE[plyn === 'kujawski' ? 'olejKujawski' : 'cukier'] : T.SABOTAZE[co]; if (t && (plyn !== 'bigos' && plyn !== 'oranzada' && plyn !== 'naczynia')) wiesc(t.udany, R.ksywa); else wiesc('TAJEMNICZY ZAPACH: przy aucie {ofiara} pachnie jak w stołówce. Dochodzenie prowadzi kot.', R.ksywa); zapisz(); return { zlap, tekst: los(R.sabotowany) };
}
function wiesc(t, of) { if (t) G.wiesci.push(t.replace(/\{ofiara\}/g, of)); }

// ---------- noc: rywale, wyniki sieci, gazeta ----------
export function noc() {
  const R = { siec: [], wyd: [], sab: null }; G.wiesci = G.wiesci.slice(-2); const st = G.kasa;
  for (const l of G.siec) { const p = prognoza(l), z = Math.round(p.zysk * rnd(.85, 1.15)); if (G.prac.some(q => q.dz === l.dz)) { kasa(z, 'Warsztat ' + T.DZIELNICE.find(d => d.id === l.dz).n); R.siec.push({ dz: l.dz, z, obs: Math.round(p.obs) }); } } for (const p of G.prac) { p.dni++; if (p.dni % 6 === 0 && p.poz < 5) p.poz++; } G.sab = {};
  const czynsz = 60 * G.siec.length + 25 * Math.max(0, G.auta.length - 1); kasa(-czynsz, 'Czynsz i prąd'); R.czynsz = czynsz; for (const q of (G.reklam || []).filter(q => q.dz <= G.dzien)) { kasa(-q.ile, 'Reklamacja'); rep(-.1); R.wyd.push(`${T.KLIENCI[q.k].imie} wraca z reklamacją: taśma puściła. ${zl(q.ile)} zwrotu.`); } G.reklam = (G.reklam || []).filter(q => q.dz > G.dzien);
  G.ryw.forEach((r, i) => { const n = RYW[i]; r.kasa += r.lok.length * ri(700, 1700) * (r.przest ? .3 : 1); if (r.przest) r.przest--; if (r.kasa > 26000 && r.lok.length < 5 && Math.random() < .3) { const d = los(T.DZIELNICE.filter(d => !r.lok.includes(d.id))); r.lok.push(d.id); r.kasa -= 20000; G.wiesci.push(`${n.ksywa} otwiera nowy warsztat: ${d.n}. Były balony i jeden kompresor.`); } else if (r.kasa > 15000 && r.tun < 3 && Math.random() < .12) { r.tun++; r.kasa -= 9000; G.wiesci.push(`${n.ksywa} montuje w swoim aucie nowe części. Osiedle słyszało.`); }
    if (Math.random() < .3 && i !== 0) { const j = los([0, 1, 2, 3].filter(q => q !== i)), v = G.ryw[j]; v.kasa -= 900; v.rep = kl(v.rep - .05, 1, 5); r.rep = kl(r.rep + rnd(-.05, .08), 1, 5); G.wiesci.push(los(T.GAZETA.rywale).replace(/\{a\}/g, n.ksywa).replace(/\{b\}/g, RYW[j].ksywa)); } });
  const zly = G.ryw.findIndex((r, i) => i !== 0 && Math.random() < .07 + r.zly * .12); if (G.dzien > 2 && zly >= 0) { G.ryw[zly].zly *= .4; const typ = los(['bak', 'bak', 'powietrze', 'sruby', 'opinie', 'prac']), a = autoG(); let t = los(T.MIETEK.sabotazNaNas); if (typ === 'bak') { a.bak = los(Object.keys(PLYNY)); a.bakWie = false; R.sab = { typ, kto: zly, g: t }; } else if (typ === 'powietrze') { a.kola.forEach(k => k.cis = .6); R.sab = { typ, kto: zly, g: t, opis: T.SABOTAZE.powietrze.nasz }; } else if (typ === 'sruby') { a.kola[ri(0, 3)].dokr = .15; R.sab = { typ, kto: zly, g: t, opis: null }; } else if (typ === 'opinie') { G.sab.opinie = true; rep(-.12); R.sab = { typ, kto: zly, g: t, opis: T.SABOTAZE.opinie.nasz }; } else if (G.prac.length > 1) { const p = G.prac.splice(ri(0, G.prac.length - 1), 1)[0]; R.sab = { typ, kto: zly, g: t, opis: `${T.PRACOWNICY[p.i].imie} „${T.PRACOWNICY[p.i].ksywa}” przechodzi do konkurencji: ${RYW[zly].warsztat}. Skusili go lepszą kanapką.` }; } }
  G.dzien++; R.bilans = G.kasa - st; for (const k of G.komis) if (Math.random() < .55) k.kupiec = { i: ri(0, T.KOMIS.kupcy.length - 1), of: Math.round(k.cena * rnd(.72, 1.02) / 50) * 50, max: Math.round(wartosc(k.a) * (k.a.wlasny ? 1.7 : 1.15) * rnd(.85, 1.2) / 50) * 50, r: 0 }; else k.kupiec = null; ranek();
  G.gazeta = { t: G.wiesci.length ? miesz(G.wiesci).slice(0, 3) : [los(T.GAZETA.rywale).replace('{a}', RYW[1].ksywa).replace('{b}', RYW[3].ksywa)], m: los(T.GAZETA.miasto), p: los(T.GAZETA.pogoda), o: miesz(T.GAZETA.ogloszenia).slice(0, 2) }; G.wiesci = []; R.sab ||= null; G.raport = R; zapisz(); return R;
}
// ---------- SKP i komis ----------
export function badanie(a) {
  const s = a.stan, tasma = (a.tasmy || []).length > 0, pan = Object.values(a.panele), w = { hamulce: s.hamulce > .6, swiatla: s.akumulator > .5 && s.wycieraczki > .4, zawieszenie: s.zawieszenie > .58 && a.kola.every(k => k.jest && k.dokr > .7 && k.bieznik > .25 && k.cis > 1.7), spaliny: s.silnik > .5 && s.olej > .4 && !a.bak, nadwozie: !tasma && pan.every(p => p.jest && !p.luz) && a.wgn.length < 5, zderzeniowy: pan.filter(p => p.jest).length > 7 - (AUTA[a.typ].dwoje ? 2 : 0) && s.zawieszenie > .3 && !(a.rama && a.spaw < .55) };
  const pkt = Object.entries(w).map(([k, ok]) => ({ k, n: T.SKP.punkty[k].n, ok, t: los(ok ? T.SKP.punkty[k].ok : T.SKP.punkty[k].zle) })), zda = pkt.every(p => p.ok); kasa(-150, 'Badanie na SKP'); a.skp = zda ? G.dzien + 10 : 0; zapisz(); return { pkt, zda, tasma, gwiazdki: pkt.filter(p => p.ok).length - 1, tekst: los(tasma ? T.SKP.diagnosta.tasma : zda ? T.SKP.diagnosta.zdane : T.SKP.diagnosta.oblane) };
}
export function wystaw(a) { if (!(a.skp >= G.dzien) || G.auta.length < 2) return false; G.auta = G.auta.filter(q => q !== a); G.akt = 0; G.komis.push({ a, cena: Math.round(wartosc(a) * (a.wlasny ? 1.5 : 1.1) / 50) * 50, opis: los(T.KOMIS.opisy), kupiec: null }); zapisz(); return true; }
export function sprzedaj(k, c) { kasa(c, 'Sprzedaż: ' + nazwaAuta(k.a)); G.komis = G.komis.filter(q => q !== k); zapisz(); }
// ---------- własny wóz ----------
export const RAMY = T.KONSTRUKTOR.ramy.map((r, i) => ({ ...r, cena: [4200, 1800, 3000, 6500][i] || 3000, masa: [.72, .88, .8, .66][i] || .8, sztyw: [1.2, .95, 1.05, 1.3][i] || 1 }));
export function zbuduj(o) { const r = RAMY[o.rama], c = r.cena + SILNIKI[o.silnik].cena + 2500; if (!stac(c)) return null; kasa(-c, 'Własny wóz: ' + o.nazwa); const a = noweAuto(o.typ, { kolor: o.kolor, nazwa: o.nazwa, wlasny: true, rama: r.id, ramaM: r.masa, ramaS: r.sztyw * (.8 + .2 * o.jak), spaw: o.jak, silnik: o.silnik, felga: 4, spoiler: o.spoiler || 0, paski: 1, brud: 0, przebieg: 0, wywalone: { tylna: true, pasazer: true, wygluszenie: true, zapas: true, klima: true, radio: true } }); for (const k in a.stan) a.stan[k] = 1; a.kola.forEach(k => { k.bieznik = 1; k.dokr = .6 + .4 * o.jak; }); G.auta.push(a); G.akt = G.auta.length - 1; zapisz(); return a; }
export const cenaCzesci = (k, p) => CZESCI[k].ceny[p - 1];
export const krol = () => G.liga === 3 && G.pkt >= 220 && G.siec.length >= 3 && G.szac >= 60;
