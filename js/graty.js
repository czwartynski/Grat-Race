// Złomowisko, sklep, hurtownia, pory roku, zlot gruzów. Bez DOM. Stan: G.mat (blacha, rury), G.mag (nowe części), G.uzyw (używki), G.dziwy, G.hurt.
import * as g from './gra.js';
import { AUTA } from './dane.js';
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), los = a => a[Math.random() * a.length | 0];
/* ---------- złomowisko: co leży. mat = materiał, cz = używana część na półkę, dz = dziwadło (siła 1..5) ---------- */
export const RZECZY = {
  pralka: { n: 'Pralka po wujku', kg: 34, mat: ['blacha', 2] }, lodowka: { n: 'Lodówka bez drzwi', kg: 40, mat: ['blacha', 3] }, kuchenka: { n: 'Kuchenka po cioci', kg: 24, mat: ['blacha', 1] }, trzepak: { n: 'Trzepak osiedlowy', kg: 16, mat: ['rury', 2] }, rury: { n: 'Rury od hydraulika', kg: 8, mat: ['rury', 1] }, wanna: { n: 'Wanna z historią', kg: 38, mat: ['blacha', 2] },
  alternator: { n: 'Alternator z kombajnu', kg: 7, cz: 'alternator' }, akumulator: { n: 'Akumulator z ciągnika', kg: 16, cz: 'akumulator' }, amortyzatory: { n: 'Komplet amortyzatorów', kg: 11, cz: 'zawieszenie' }, tarcze: { n: 'Tarcze hamulcowe', kg: 13, cz: 'hamulce' }, chlodnica: { n: 'Chłodnica prawie szczelna', kg: 6, cz: 'chlodnica' }, reflektor: { n: 'Reflektor z jednym okiem', kg: 2, cz: 'reflektor' },
  krasnal: { n: 'Krasnal ogrodowy', kg: 6, dz: 3, t: 'Patrzy oskarżycielsko.' }, poroze: { n: 'Poroże jelenia', kg: 4, dz: 4, t: 'Aerodynamika lasu.' }, kula: { n: 'Kula dyskotekowa', kg: 3, dz: 3, t: 'Błyszczy lepiej niż lakier.' }, manekin: { n: 'Manekin bez głowy', kg: 9, dz: 4, t: 'Idealny pasażer: nie komentuje.' }, syrena: { n: 'Syrena strażacka', kg: 5, dz: 4, t: 'Działa. Niestety.' }, swinia: { n: 'Świnka z reklamy mięsnego', kg: 10, dz: 5, t: 'Uśmiecha się od trzydziestu lat.' }, smiglo: { n: 'Śmigło od motolotni', kg: 7, dz: 5, t: 'Klakson już chce je montować.' }, tuba: { n: 'Tuba z orkiestry', kg: 6, dz: 4, t: 'Wydech dla konesera.' }, kaktus: { n: 'Plastikowy kaktus', kg: 3, dz: 2, t: 'Nie trzeba podlewać.' }, globus: { n: 'Globus z klasy geografii', kg: 2, dz: 2, t: 'Kręci się i ma wgnieciony Pacyfik.' },
};
export const DZIWNE = Object.keys(RZECZY).filter(k => RZECZY[k].dz), UDZWIG = 75, CZAS_ZL = 110, ZA_KG = 1.2;
const zwykle = Object.keys(RZECZY).filter(k => RZECZY[k].mat), czesci = Object.keys(RZECZY).filter(k => RZECZY[k].cz);
export const wylosuj = () => { const r = Math.random(); return los(r < .4 ? zwykle : r < .65 ? czesci : DZIWNE); };
/* co leży na wierzchu (różne) i co kryją sterty */
export function rozloz(n = 11) { const W = []; while (W.length < n) { const k = wylosuj(); if (W.filter(q => q === k).length < (RZECZY[k].dz ? 1 : 2)) W.push(k); } return W; }
export const mozeJechac = () => g.G.godz <= 20;
/* rozliczenie przy bramie */
export function zabierz(L) {
  const G = g.G, kg = L.reduce((s, k) => s + RZECZY[k].kg, 0), c = Math.round(kg * ZA_KG), M = G.mat ||= { blacha: 0, rury: 0 }, O = []; if (!L.length) return { c: 0, kg: 0, O: ['Pusty wózek. Stróż i tak zagląda pod spód.'] };
  g.kasa(-c, 'Złomowisko: ' + kg + ' kg'); for (const k of L) { const R = RZECZY[k]; if (R.mat) { M[R.mat[0]] = (M[R.mat[0]] || 0) + R.mat[1]; O.push(`${R.n}: ${R.mat[0]} +${R.mat[1]}`); } else if (R.cz) { (G.uzyw ||= {})[R.cz] = (G.uzyw[R.cz] || 0) + 1; O.push(`${R.n}: używana część na półkę`); } else { (G.dziwy ||= []).push(k); O.push(`${R.n}: do kolekcji dziwadeł`); } } g.zapisz(); return { c, kg, O };
}
/* kolekcjoner skupuje dziwadła */
export const cenaDziwa = k => RZECZY[k].dz * 45;
export function sprzedajDziw(i) { const G = g.G, k = G.dziwy?.[i]; if (!k) return 0; G.dziwy.splice(i, 1); for (const a of G.auta) if (a.ozd) a.ozd = a.ozd.filter(q => G.dziwy.includes(q)); g.kasa(cenaDziwa(k), 'Kolekcjoner: ' + RZECZY[k].n); g.zapisz(); return cenaDziwa(k); }
/* ---------- półka z częściami ---------- */
const pasuje = (a, panel) => !panel && (!a || g.mnozCz(a) <= 1.4);
export const zPolki = (co, a, panel) => !pasuje(a, panel) ? null : g.G.mag?.[co] > 0 ? 'mag' : g.G.uzyw?.[co] > 0 ? 'uzyw' : null;
export function zuzyj(co, a, panel) { const p = zPolki(co, a, panel); if (p) g.G[p][co]--; else obrot(co, a, panel); return p; }
/* ---------- sklep motoryzacyjny ---------- */
export const SKLEP = { n: 'Pod Korbą', kto: 'Pani Halinka', opis: 'Zna numer każdej uszczelki w mieście i trzy przepisy na szarlotkę.' }, PLUS = .88;
export const rabat = () => 1 - (poziomH()?.r || 0);
export const wSprzedazy = () => Object.keys(g.ROBOTY).filter(k => g.ROBOTY[k].cz >= 25 && !['panel', 'rama', 'blacha', 'zderzak', 'drzwi', 'lakier', 'progi', 'podloga'].includes(k));
export const promocje = () => { const L = wSprzedazy(), d = g.G.dzien; return [L[d * 7 % L.length], L[(d * 13 + 5) % L.length], L[(d * 5 + 11) % L.length]]; };
export const cenaS = co => Math.max(5, Math.round(g.ROBOTY[co].cz * PLUS * rabat() * (promocje().includes(co) ? .7 : 1) / 5) * 5);
export function kup(co, n = 1) { const c = cenaS(co) * n; if (!wSprzedazy().includes(co) || !g.stac(c) || (g.G.mag?.[co] || 0) + n > 12) return false; g.kasa(-c, SKLEP.n + ': ' + g.ROBOTY[co].n); const M = g.G.mag ||= {}; M[co] = (M[co] || 0) + n; if (g.G.hurt?.p) g.G.hurt.wyd += c; g.zapisz(); return true; }
/* czego brakuje na dzisiejszą kolejkę i do własnego auta */
export function potrzeby() { const S = new Set(wSprzedazy()), L = {}; for (const z of g.G.zlec) for (const r of z.rob) if (!r.zrobione && S.has(r.co) && g.znana(r)) L[r.co] = (L[r.co] || 0) + 1; for (const r of g.diagnoza(g.autoG())) if (S.has(r.co)) L[r.co] = (L[r.co] || 0) + 1; return Object.keys(L).filter(k => (g.G.mag?.[k] || 0) < L[k]); }
/* ---------- hurtownia: umowa od pewnej renomy, z tygodniowym minimum ---------- */
export const HURT = { n: 'Hurtownia Tłok i Synowie', kto: 'Pan Tłok senior' }, UMOWY = [null, { n: 'Umowa na próbę', r: .1, aut: 12, rep: 2.8, min: 400 }, { n: 'Stały odbiorca', r: .18, aut: 35, rep: 3.5, min: 1200 }, { n: 'Złoty partner', r: .27, aut: 80, rep: 4.2, min: 3000 }];
export const poziomH = () => UMOWY[g.G.hurt?.p || 0], obsl = () => g.G.flagi.zlec || 0;
export function warunki(p) { const U = UMOWY[p], B = []; if (obsl() < U.aut) B.push(`obsłużone auta: ${obsl()} z ${U.aut}`); if (g.G.rep < U.rep) B.push(`opinia ${g.G.rep.toFixed(1).replace('.', ',')}, potrzeba ${String(U.rep).replace('.', ',')}`); return B; }
export function podpisz() { const G = g.G, p = (G.hurt?.p || 0) + 1; if (!UMOWY[p] || warunki(p).length) return null; G.hurt = { p, wyd: 0, do: G.dzien + 7 }; g.zapisz(); return UMOWY[p]; }
function obrot(co, a, panel) { if (g.G.hurt?.p && !panel) g.G.hurt.wyd += Math.round((g.ROBOTY[co]?.cz || 0) * (a ? g.mnozCz(a) : 1) * rabat()); }
/* ---------- pory roku: po 12 dni, zaczynamy wiosną ---------- */
export const PORY = [
  { k: 'wiosna', n: 'Wiosna', deszcz: .3, ust: ['opony', 'zawieszenie', 'podloga', 'progi', 'wycieraczki'], w: 'Wiosna. Spod śniegu wychodzą dziury, a w dziurach zawieszenia.' },
  { k: 'lato', n: 'Lato', deszcz: .12, ust: ['klima', 'chlodnica', 'akumulator', 'cisnienie'], w: 'Lato. Klimatyzacje padają, chłodnice gotują zupę.' },
  { k: 'jesien', n: 'Jesień', deszcz: .5, ust: ['wycieraczki', 'reflektor', 'alternator', 'hamulce'], w: 'Jesień. Leje, a połowa miasta odkrywa, że nie ma wycieraczek.' },
  { k: 'zima', n: 'Zima', deszcz: 0, snieg: true, ust: ['akumulator', 'opony', 'opony', 'rozrusznik', 'wycieraczki'], w: 'Zima zaskoczyła wszystkich, jak co roku. Kolejka na wymianę opon sięga piekarni.' },
];
export const nrPory = d => Math.floor(((d - 1) % 48) / 12), pora = () => PORY[nrPory(g.G.dzien || 1)], zima = () => !!pora().snieg;
/* noc: sól gryzie stare blachy, hurtownia sprawdza obroty */
export function noca(R) {
  const G = g.G; if (zima()) { let rdza = 0; for (const a of G.auta) if (AUTA[a.typ].rok < 2008 && !a.wlasny) { const p = a.podl ?? 1; a.podl = Math.max(.2, p - .012); a.prog = Math.max(.2, (a.prog ?? 1) - .014); if (p >= .5 && a.podl < .5) rdza = 1; } if (rdza) R.wyd.push('Sól z ulic wygryzła podłogę w jednym z Twoich aut. Mietek widzi kostkę przez dywanik.'); }
  const H = G.hurt; if (H?.p && G.dzien >= H.do) { const U = UMOWY[H.p]; if (H.wyd < U.min) { H.p--; R.wyd.push(`${HURT.n}: za małe zakupy w tym tygodniu (${g.zl(H.wyd)} z ${g.zl(U.min)}). ${H.p ? 'Rabat spada do ' + Math.round(UMOWY[H.p].r * 100) + '%.' : 'Umowa rozwiązana.'}`); } H.wyd = 0; H.do = G.dzien + 7; }
  if (nrPory(G.dzien) !== nrPory(G.dzien + 1)) G.wiesci.push(PORY[nrPory(G.dzien + 1)].w);
}
/* ---------- zlot gruzów: konkurs na najdziwniejszy patent ---------- */
export const zlotDzis = () => g.G.dzien % 8 === 6 && g.G.flagi.zlot !== g.G.dzien, doZlotu = () => (6 - g.G.dzien % 8 + 8) % 8 || 8;
export const HISTORIE = [{ n: 'Podobno należał do kaskadera', gust: 0 }, { n: 'Babcia jeździła nim po ziemniaki', gust: 1 }, { n: 'Mam komplet faktur od nowości', gust: 2 }];
const GR = [['Zbyszek z Rdzawki', 'kosiarka na dachu zamiast bagażnika'], ['Ciotka Krysia', 'firanki w szybach i pelargonie na masce'], ['Seba „Bokiem”', 'wydech z rury od odkurzacza'], ['Pan Edek', 'drzwi od lodówki, światło gaśnie po zamknięciu'], ['Młody od Karczewskich', 'fotel fryzjerski kierowcy'], ['Mirek „Igła”', 'przebieg cofnięty poniżej zera']];
export function wystawZlot(ai, ozd, h) {
  const G = g.G, a = G.auta[ai]; if (!a || !zlotDzis() || !g.czasPracy(3)) return null; G.flagi.zlot = G.dzien; ozd = ozd.filter(k => G.dziwy?.includes(k)).slice(0, 3); a.ozd = [...ozd];
  const patenty = Math.min(4, (a.tasmy?.length || 0) + (a.dywan ? 1 : 0) + (a.ciezar ? 1 : 0)), wiek = kl((2006 - AUTA[a.typ].rok) / 35), dziw = ozd.reduce((s, k) => s + RZECZY[k].dz, 0), baza = 2.4 + dziw * .3 + patenty * .5 + wiek * 1.6;
  const oc = [1.15, 1, .8].map((m, i) => Math.round(kl(baza * (i === 2 ? .7 + .3 * (1 - patenty / 4) : m) + (HISTORIE[h]?.gust === i ? 1.6 : 0) + Math.random() * 1.4, 1, 10))), moje = oc.reduce((s, x) => s + x, 0), T = [...GR].sort(() => Math.random() - .5).slice(0, 4).map(([k, t]) => ({ k, t, p: 9 + Math.random() * 13 | 0 })); T.push({ k: G.imie || 'Ty', t: [...ozd.map(q => RZECZY[q].n.toLowerCase()), patenty ? 'patenty: ' + patenty : ''].filter(Boolean).join(', ') || 'sam gruz, bez dodatków', p: moje, ja: 1 }); T.sort((x, y) => y.p - x.p || (y.ja ? 1 : -1));
  const m = T.findIndex(q => q.ja) + 1, nag = [1600, 700, 300][m - 1] || 0; if (nag) g.kasa(nag, 'Zlot gruzów'); let dar = null; if (m <= 3) { dar = los(DZIWNE); (G.dziwy ||= []).push(dar); } g.rozglos({ miejsce: m }, T.length); g.naAntene('zlot gruzów i ' + (ozd[0] ? RZECZY[ozd[0]].n.toLowerCase() : 'nasz gruz'), 6 + dziw); if (m === 1) G.flagi.zlotW = (G.flagi.zlotW || 0) + 1; g.zapisz(); return { oc, T, m, nag, dar };
}
