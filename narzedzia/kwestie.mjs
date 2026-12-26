// Wszystkie kwestie mówione w grze jako JSON [{g,t}] na wyjściu (dla glosy.py). Napis bez wpisu tutaj nie zostanie nagrany.
import { readFileSync } from 'node:fs';
const J = f => import(new URL('../js/' + f, import.meta.url)), src = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const [T, KON, NC, TR, TT, WY, DE, U2, OD, RO, MG, GA, Z2, SA, DG, G_] = await Promise.all(['teksty.js', 'kontrakty.js', 'naczas.js', 'trio.js', 'testy_trio.js', 'wyzwania.js', 'demony.js', 'usterki2.js', 'odzywki.js', 'rozmowy.js', 'minigry.js', 'gadki.js', 'zdarzenia2.js', 'samouczek.js', 'diagnostyka.js', 'gra.js'].map(J)); for (const f of ['minigry2.js', 'minigry3.js', 'minigry4.js']) await J(f);
const M = new Map(), d = (g, t) => { for (const x of [t].flat(9)) if (typeof x === 'string' && x.trim() && !x.includes('${')) M.set(g + '|' + x, { g, t: x }); }, K3 = ['klakson', 'chomik', 'majowy'], trojki = o => Object.values(o).forEach(L => L.forEach((q, i) => d(K3[i], q)));
T.wszystkieKwestie().forEach(q => d(q.g, q.t)); OD.wszystkie().forEach(q => d(q.g, q.t)); RO.wszystkie().forEach(q => d(q.g, q.t));
KON.TRIO.forEach((p, i) => d(K3[i], p.t)); KON.TEKSTY.pary().forEach(([i, t]) => d(K3[i], t)); for (const o of [NC.TRIO, TR.T, TT.T, WY.OPINIE]) trojki(o);
GA.wszystkie(G_.T.OBJAWY).forEach(q => d(q.g, q.t)); Z2.ZDARZENIA2.forEach(z => d(z.kw.g, z.kw.t)); Z2.REAKCJE.forEach((L, i) => d(K3[i], L)); d('mietek', SA.KROKI_S.map(k => k.t)); for (const g of ['klient', 'klientka', 'starszy', 'babcia']) d(g, [DG.SERWIS, Object.values(NC.PILNE).map(p => p.t)]);
(await J('reklama.js')).wszystkie().forEach(q => d(q.g, q.t));
(await J('kanapa.js')).wszystkie().forEach(q => d(q.g, q.t));
for (const f of ['zabawa.js', 'historie.js', 'final.js', 'utrudnienia.js', 'docinki.js']) (await J(f)).wszystkie().forEach(q => d(q.g, q.t));
{ const s = src('foto.js'), L = [...s.slice(s.indexOf('export const OCENY'), s.indexOf('];\nexport const wszystkie')).matchAll(/'([^']+)'/g)].map(m => m[1]); L.forEach((t, i) => d(K3[i / 3 | 0], t)); }
d('diagnosta', [DE.BADANIE, DE.OCENA, DE.PUENTA, Object.values(DE.DZIWNE)]); for (const q of [...Object.values(DE.D), DE.demon('brak')]) d('demon', Array.isArray(q) ? q[2] : q.pysk);
const P = MG.PODP; d('mietek', [Object.values(P.T), Object.values(P.K), P.FOCH, P.KLAM, P.PEWN]); for (const f of ['minigry.js', 'minigry2.js', 'minigry3.js', 'minigry4.js']) for (const l of src(f).split('\n')) for (const m of l.matchAll(/pod: \(\) =>(.{0,900})/g)) for (const q of m[1].split(/\bdol\(|\brys\(/)[0].matchAll(/\bt: '([^']+)'/g)) d('mietek', q[1]);
for (const m of src('ui.js').matchAll(/this\.mietek\((los\(\[.*?\]\)|'[^']*')\)/g)) for (const q of m[1].matchAll(/'([^']+)'/g)) d('mietek', q[1]);
process.stdout.write(JSON.stringify([...M.values()]));
