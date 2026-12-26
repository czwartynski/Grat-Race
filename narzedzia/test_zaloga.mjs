// Załoga sama rozładowuje kolejkę: im więcej ludzi i im lepsi, tym więcej aut dziennie bez udziału szefa: node narzedzia/test_zaloga.mjs
globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
const g = await import('../js/gra.js'); let zle = 0; const ok = (w, t) => { console.log(w ? 'OK ' : 'BŁĄD', t); if (!w) zle++; };
function proba(ile, poz, sprzet, sama = 1) {
  g.nowaGra('T'); const G = g.G; G.kasa = 60000; G.sama = sama; G.siec[0].poziom = 3; G.pods = 4; if (sprzet) for (const k in g.SPRZET) (G.sprzet ||= {})[k] = true; for (let i = 0; i < ile; i++) G.prac.push({ i, cecha: g.T.PRACOWNICY[i].cecha, poz, dz: G.siec[0].dz, dni: 0, stawka: 100, morale: .8 }); let n = 0, u = 0, kol = 0; const k0 = G.kasa;
  for (let d = 0; d < 12; d++) { while (G.godz < 21) { G.godz += 1; g.ruch(); for (const e of g.zdarz.splice(0)) { if (e.t === 'mech') n++; if (e.t === 'uciekl') u++; } } kol += G.zlec.filter(z => !z.mech).length; g.noc(); g.zdarz.length = 0; }
  return { n: n / 12, u: u / 12, kol: kol / 12, kasa: Math.round((G.kasa - k0) / 12) };
}
const sr = (...a) => { const L = [0, 1, 2, 3].map(() => proba(...a)); return Object.fromEntries(Object.keys(L[0]).map(k => [k, +(L.reduce((s, x) => s + x[k], 0) / 4).toFixed(2)])); };
const T = { zero: sr(0, 1, 1), jeden: sr(1, 1, 1), jedenPro: sr(1, 4, 1), trzech: sr(3, 2, 1), trzechPro: sr(3, 5, 1), bez: sr(3, 5, 0), reczny: sr(3, 5, 1, 0) }; console.table(T);
ok(T.zero.n === 0 && T.reczny.n === 0, 'bez załogi albo przy ręcznym przydziale nic się samo nie robi'); ok(T.jeden.n > .5, 'jeden początkujący coś zrobi'); ok(T.jedenPro.n > T.jeden.n, 'lepszy mechanik robi więcej'); ok(T.trzech.n > T.jeden.n, 'więcej ludzi robi więcej'); ok(T.trzechPro.n > T.trzech.n && T.trzechPro.kol < T.zero.kol && T.trzechPro.u < T.zero.u * .5, 'mocna załoga opróżnia kolejkę, klienci nie uciekają'); ok(T.bez.n < T.trzechPro.n, 'bez narzędzi robią mniej');
/* odłożone dla szefa i złote zostają */
g.nowaGra('T'); const G = g.G; G.kasa = 60000; G.prac.push({ i: 0, cecha: 'x', poz: 5, dz: G.siec[0].dz, dni: 0, stawka: 100 }); G.sprzet = Object.fromEntries(Object.keys(g.SPRZET).map(k => [k, true])); G.pods = 4; G.zlec = G.zlec.slice(0, 2); g.dlaMnie(G.zlec[0]); G.zlec[1].zloty = 1; const Z = [...G.zlec]; G.godz += .5; g.ruch(); ok(!Z[0].mech && !Z[1].mech, 'odłożone „dla mnie” i złote czekają na szefa');
console.log(zle ? 'BŁĘDÓW: ' + zle : 'ZAŁOGA OK'); process.exit(zle ? 1 : 0);
