// Zadanie dnia, seria, pojedynki, złote zlecenie. node narzedzia/test_zabawa.mjs
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import('../js/gra.js'), ZA = await import('../js/zabawa.js'); let zle = 0; const ok = (w, n) => { if (!w) { zle++; console.log('BŁĄD', n); } };
const L = { zlote: 0, poj: 0, auta: 0, zad: 0, dni: 0, klienci: 0, nap: 0, bezN: 0, kasa: [] }, typy = new Set();
for (let gra = 0; gra < 25; gra++) {
  g.nowaGra('Test', 'kampania'); const G = g.G; G.kasa = 9000; ok(ZA.zadanie(), 'zadanie pierwszego dnia');
  for (let d = 0; d < 20; d++) {
    L.dni++; const z0 = ZA.zadanie(); ok(z0 && z0.v < z0.cel, `zadanie ${z0?.t} gotowe od rana`); typy.add(z0.t);
    if (G.poj) { L.poj++; const p = G.poj, w = ZA.wyscig(p), R = g.stawka(w); ok(R.length === 1 && R[0].id === 'r' + p.i, 'w pojedynku jest tylko wyzywający'); const a0 = G.auta.length, wygr = Math.random() < .5, x = { miejsce: wygr ? 1 : 2, tabela: [{ gracz: 1, miejsce: wygr ? 1 : 2, typ: 'c5' }, { id: 'r' + p.i, miejsce: wygr ? 2 : 1, typ: 'c5' }], punkty: 0 }, k0 = G.kasa; if (Math.random() < .8) { const o = g.poWyscigu(w, x); ok(o.poj && o.poj.co && !G.poj, 'pojedynek rozstrzygnięty'); if (p.typ === 'auto') { L.auta++; ok(wygr ? G.auta.length === a0 + 1 || G.kasa > k0 : G.kasa <= k0, 'stawka auta'); } if (G.auta.length > 3) G.auta.length = 1; } else { ZA.odmow(); ok(!G.poj, 'odmowa'); } }
    for (const z of [...G.zlec].slice(0, 4)) { if (z.zloty) { L.zlote++; const razem = z.cena, c = ZA.zaliczka(z); ok(c > 0 && !ZA.zaliczka(z) && z.cena > 0 && z.cena >= razem * .39, 'zaliczka raz'); } L.klienci++; const dobrze = Math.random() < .85; z.rob.forEach(r => { r.zrobione = 1; r.ok = dobrze ? .95 : .3; r.sposob = 'sztuka'; }); const s0 = ZA.seria(), w = g.oddaj(z); ok(w.dod.seria === (dobrze ? s0 + 1 : 0), 'licznik serii'); L.nap += w.dod.extra; ok(w.dod.extra <= z.cena * .3 + 5, 'premia w ryzach'); g.czasPracy(1.5); }
    const q = ZA.sprawdz(); if (q) { L.zad++; ok(!ZA.sprawdz(), 'nagroda tylko raz'); } g.noc(); ok(G.kasa === Math.round(G.kasa) && Number.isFinite(G.kasa), 'kasa'); JSON.parse(JSON.stringify(G));
  }
}
/* kawa dla autora: rzadko w gazecie i w telewizji */
{ const REK = await import('../js/reklama.js'); g.nowaGra('Test', 'wolna'); const G = g.G, D = [], TV = []; for (let d = 0; d < 120; d++) { G.kasa = 50000; g.noc(); if (G.gazeta.k !== undefined) D.push(G.dzien); if (REK.kawaTv('tv')) TV.push(G.dzien); ok(!REK.kawaTv('radio'), 'kawa w radiu'); } const min = L => Math.min(99, ...L.slice(1).map((x, i) => x - L[i])); console.log('kawa w gazecie:', D.join(), 'w TV:', TV.join()); ok(D[0] >= 8 && D.length >= 5 && D.length <= 9 && min(D) >= 14, 'kawa w gazecie'); ok(TV.length <= 5 && min(TV) >= 25 && !(TV[0] < 6), 'kawa w TV'); }
ok(L.zlote > 25 && L.zlote < 25 * 6, 'częstość złotych: ' + L.zlote); ok(L.poj > 80 && L.poj < 260, 'częstość pojedynków: ' + L.poj); ok(typy.size === Object.keys(ZA.ZADANIA).length, 'wszystkie rodzaje zadań');
console.log(`${L.dni} dni: zadań zrobionych ${L.zad}, pojedynków ${L.poj} (o auto ${L.auta}), złotych ${L.zlote}, średnia premia za serię ${Math.round(L.nap / L.klienci)} zł`); console.log(zle ? 'BŁĘDÓW: ' + zle : 'WSZYSTKO OK'); process.exit(zle ? 1 : 0);
