// Start i przełączanie scen: garaż <-> wyścig <-> miasto. Zawsze istnieje tylko jedna scena 3D.
import { startObrazu, ustawJakosc, O } from './obraz.js';
import * as g from './gra.js';
import { noweAuto, AUTA } from './dane.js';
import { Garaz } from './garaz.js';
import { Wyscig } from './wyscig.js';
import { Projekt } from './projekt.js';
import { Wstawka } from './wstawka.js';
import { Ui } from './ui.js';
import { D } from './dzwiek.js';
import { mow, poziomGlosu, cisza } from './glosy.js';
import { ikona } from './ikony.js';
import * as WY from './wyzwania.js';
import { nalozNaNas } from './niespodzianki.js';
import * as KON from './kontrakty.js';
import * as TT from './testy_trio.js';
import { Siec, odbierzAuto } from './siec.js';
import * as MA from './auto/auto3d.js';
const rod = document.getElementById('ui'), st = document.getElementById('start'), dot = matchMedia('(pointer:coarse)').matches, wczytaj = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ust = { jakosc: dot ? 0 : 1, efekty: .8, muzyka: .45, glosy: 1, ...wczytaj('gr_ust') }; let scena = null, gar = null, laduje = false, ost = performance.now(), kl = 0;
const zapU = () => { try { localStorage.setItem('gr_ust', JSON.stringify(ust)); } catch { } };
const ak = { ust, garaz: () => gar, pokaz: a => pokaz(a), wyscig, proba, testowy, probna, wstawka, miasto, projekt, przebuduj: e => garaz(e), nowe(t) { const a = noweAuto(t); for (const k in a.stan) a.stan[k] = .95; g.G.auta.push(a); g.G.akt = g.G.auta.length - 1; g.zapisz(); pokaz(a); }, ustaw(k, v) { ust[k] = v; zapU(); if (k === 'jakosc') { ustawJakosc(v); garaz(); } else D.glosnosc(ust); }, reset() { g.skasujZapis(); location.reload(); } };
const siec = new Siec({ zmiana() { if (ui.ekran === 'online') ui.rys(); }, blad: t => ui.info(t), okrzyk: (k, t) => ui.info(`${k}: ${t}`), laduj: m => online(m) }); ak.siec = siec;
async function online(m) {
  if (!gar || laduje || ui.zajete) { siec.slij({ t: 'poddaj' }); return ui.info('Wyścig ruszył bez Ciebie, bo masz ręce w robocie.'); }
  try {
    await zaslona(); await sprzataj(); const ja = m.gracze.findIndex(q => q.id === siec.ja), moj = structuredClone(ui.onAuto()), ryw = m.gracze.filter(q => q.id !== siec.ja).map(q => ({ sid: q.id, imie: String(q.imie).slice(0, 16), stan: odbierzAuto(q.auto) }));
    await MA.wczytajModele?.([...new Set([moj, ...ryw.map(q => q.stan)].map(a => a.typ))]); const s = new Wyscig({ ...m.ust, n: 'Online', gracz: moj, rywale: ryw, miejsce: Math.max(0, ja), siec, gadzety: {}, ui: rod }); siec.wyscig = s; await s.start(); s.rysuj(); scena = s; laduje = false; odslon();
    if (!siec.P) s.siecZerwana(); else if (siec.wyn) s.zSieci(siec.wyn); else siec.slij({ t: 'wczytane' }); const x = await s.koniec; if (x.wyniki) { g.osiag('start'); await ui.wynikOnline(x.wyniki, siec.ja ?? m.gracze[ja]?.id); } await garaz('online');
  } catch (x) { siec.rozlacz(); blad(x); }
}
const ui = new Ui(rod, ak); g.przyOsiagnieciu(o => { ui.puchar(o); gar?.g.gablota?.ustaw(g.gablota()); });
rod.addEventListener('input', e => { const k = e.target.dataset?.u; if (k) { ust[k] = +e.target.value; zapU(); D.glosnosc(ust); } });
function zaslona(t) { st.hidden = false; st.style.opacity = 1; st.innerHTML = `<h1>Top Garage</h1><p>${ui && g.T ? g.los(g.T.SZRANKI.ladowanie) : ''}</p>`; return new Promise(r => setTimeout(r, 60)); }
function odslon() { st.style.opacity = 0; setTimeout(() => { if (st.style.opacity === '0') st.hidden = true; }, 500); }
let kolejka = Promise.resolve(); const pokaz = a => (kolejka = kolejka.then(async () => { if (gar && gar.a !== a) await gar.ustaw(a); else gar?.odswiez(); }).catch(blad));
function blad(e) { console.error(e); st.hidden = false; st.style.opacity = 1; st.innerHTML = `<h1>Coś stuka</h1><p>${String(e.message || e).replace(/</g, '&lt;')}</p><button class="gl" onclick="location.reload()">Odpal jeszcze raz</button>`; }
async function sprzataj() { laduje = true; ui.usun(); const s = scena; scena = gar = null; s?.usun(); }
async function garaz(e) { try { await zaslona(); await sprzataj(); const G = g.G; gar = new Garaz({ ui: rod, czesc: o => ui.czesc(o), panel: () => ui.el && !ui.el.querySelector('.panel')?.hidden && !ui.el.classList.contains('praca'), glos: poziomGlosu }); await gar.start(G.siec[0].poziom, g.autoG(), G.auta.filter(a => a !== g.autoG()), G.pods || 0); gar.sprzet(G.sprzet); gar.g.gablota?.ustaw(g.gablota()); scena = gar; laduje = false; if (e) ui.ekran = e; ui.zlec = null; ui.zajete = false; ui.start(); if (e === 'misje' && ui.pw) ui.doProj(); odslon(); } catch (x) { blad(x); } }
async function wyscig(w, r = g.stawka(w), zas = null) { const G = g.G; if (!g.stac(w.wpis)) return; g.kasa(-w.wpis, 'Wpisowe: ' + w.n); g.czasPracy(w.h); G.wyscigi = G.wyscigi.filter(q => q !== w); try { await zaslona(); await sprzataj(); nalozNaNas(g.autoG(), zas); await MA.wczytajModele?.([...new Set([g.autoG(), ...r.map(q => q.stan)].map(a => a.typ).concat(w.policja ? ['passat', 'golf'] : []))]); const s = new Wyscig({ ...w, gracz: g.autoG(), rywale: r, zas, gadzety: G.gadz, ui: rod }); await s.start(); s.rysuj(); scena = s; laduje = false; odslon(); const x = await s.koniec, a = g.autoG(); if (!x.zlapany && !x.poddany) { g.osiag('start'); if (x.miejsce === 1) { g.osiag('wygrana'); if (w.tryb === 'derby') g.osiag('derby'); if (w.tryb === 'drag') g.osiag('drag'); } if (x.miejsce <= 3 && w.tryb !== 'drag') g.osiag('podium'); if (a.kola.some(k => !k.jest)) g.osiag('trojkolowiec'); if (Object.values(a.panele).filter(p => !p.jest).length >= 3) g.osiag('golas'); const k = x.tabela.find(t => t.id === 'r0'); if (k && x.miejsce < k.miejsce) g.osiag('krzysztof'); } if (x.uciekl) g.osiag('ucieczka'); if (x.zlapany) g.osiag('mandat'); const o = g.poWyscigu(w, x); await ui.wynik(w, x, o); await garaz('auto'); if (o.krz) ui.mowi(o.krz, g.RYW[0].wyglad, g.RYW[0].ksywa, 'radosc'); else if (!x.zlapany && !x.poddany) { const q = KON.poWyscigu(x.miejsce); ui.mowi(q, q.wyglad, q.imie, 'radosc'); } if (g.krol() && !G.flagi.krol) { G.flagi.krol = 1; g.zapisz(); await ui.okno(`<h1>Król Blachy!</h1><p>${g.T.SZRANKI.wygrana}</p><button class="gl" data-o="1">Gramy dalej</button>`); } } catch (x) { blad(x); } }
/* szalony projekt: jazda próbna (test) albo próba przed trio */
async function proba(o) {
  try { const A = WY.stanW().akt, W = WY.WYZW[A.id], a = WY.autoAkt(), k = A.kuch ? { ...WY.ryzyko(A.kuch), ...A.kuch } : null; nalozNaNas(a, o.zas); await zaslona(); await sprzataj(); await MA.wczytajModele?.([...new Set([a, ...o.ryw.map(q => q.stan)].map(q => q.typ))]);
    const s = new Wyscig({ ...W.jazda, n: W.n, gracz: a, rywale: o.ryw, zas: o.zas, kuch: k, gadzety: {}, ui: rod }); await s.start(); s.rysuj(); scena = s; laduje = false; odslon(); const x = await s.koniec, w = x.proba || { udane: false, miejsce: 9, opis: ['Zjazd z trasy przed metą.'] }; ui.mz = 'wyz'; ui.pw = true; if (o.test) await ui.poTescie(w, x); else await ui.oceny(w, o); await garaz('misje'); } catch (x) { blad(x); }
}
async function miasto(noc) { try { await zaslona(); await sprzataj(); await MA.wczytajModele?.([g.autoG().typ]); const s = new Wyscig({ tryb: 'wolna', rodzaj: 'miasto', noc, deszcz: Math.random() < .2, trasaNr: 0, gracz: g.autoG(), rywale: [], gadzety: g.G.gadz, ui: rod }); await s.start(); s.rysuj(); scena = s; laduje = false; odslon(); const x = await s.koniec, c = x.wjazd; g.zapisz(); if (c === 'gielda' || c === 'szrot') ui.hz = 'gielda'; if (c === 'komis') ui.hz = 'komis'; if (c === 'skp') ui.hz = 'skp'; if (/^r\d$/.test(c || '')) ui.ofiara = g.G.sab.dzis ? null : +c[1]; await garaz({ gielda: 'handel', szrot: 'handel', komis: 'handel', skp: 'handel', tor: 'wyscigi', drag: 'wyscigi', derby: 'wyscigi', ratusz: 'siec' }[c] || (/^r\d$/.test(c || '') ? 'rywale' : 'auto')); if (/^r\d$/.test(c || '')) { const R = g.RYW[+c[1]]; ui.mowi(g.los(R.powitanie), R.wyglad, R.ksywa); } } catch (x) { blad(x); } }
/* jazda próbna autem klienta albo własnym: objawy pojawiają się w trakcie, na końcu powrót do warsztatu */
async function probna(a, ob, z) { try { await zaslona(); await sprzataj(); await MA.wczytajModele?.([a.typ]); let t = 0, i = 0, wr = 0; const sciaga = ob.some(q => ['geometria', 'zawieszenie', 'cisnienie'].includes(q.co)); const s = new Wyscig({ tryb: 'wolna', rodzaj: 'miasto', noc: false, deszcz: false, trasaNr: 0, gracz: a, rywale: [], gadzety: {}, ui: rod, krokT(s, dt) { const v = s.g.p.v; if (sciaga && v > 4) s.g.p.wej.skret = Math.max(-1, s.g.p.wej.skret - .07); if (v > 5) t += dt; if (i < ob.length && t > 6 + i * 6) { s.hud.wpis(ob[i++].t); D.fx('blacha', { sila: .25 }); } if (!wr && t > 12 + ob.length * 6) { wr = 1; s.hud.duzy('Wystarczy', 'Wracamy do warsztatu'); setTimeout(() => { if (s.kon || s.faza === 'koniec') return; s.kon = true; s.faza = 'koniec'; s._koniec(s.podsumuj({ wjazd: null })); }, 1600); } } }); await s.start(); s.hud.wpis('Jedź i słuchaj. Auto samo powie, co mu dolega.'); s.rysuj(); scena = s; laduje = false; odslon(); await s.koniec; g.zapisz(); await garaz(z ? 'zlecenia' : 'auto'); if (z && g.G.zlec.includes(z)) { ui.zlec = z; z.wzr = true; pokaz(z.a); ui.rys(); } } catch (x) { blad(x); } }
/* jazda testowa autem gracza: kto = 'ja' albo 0..2 z trio */
async function testowy(tor, kto) { const a = g.autoG(), ile = () => Object.values(a.panele).filter(p => !p.jest).length + a.kola.filter(k => !k.jest).length, b0 = ile(); if (!g.czasPracy(1)) return; try { await zaslona(); await sprzataj(); await MA.wczytajModele?.([a.typ]); let t = 3; const s = new Wyscig({ ...TT.TORY[tor].w, n: TT.TORY[tor].n, id: 'test', gracz: a, rywale: [], gadzety: {}, ui: rod, tester: kto === 'ja' ? null : TT.STYL[kto], krokT(s, dt) { if (kto === 'ja' || (t -= dt) > 0) return; t = 7 + Math.random() * 4; const q = TT.gadka(kto); s.hud.wpis(`${q.imie.split(' ')[1]}: „${q.t}”`); } }); await s.start(); s.rysuj(); scena = s; laduje = false; odslon(); const x = await s.koniec, czas = tor === 'przesz' ? x.proba?.czas : x.poddany || !s.g.meta ? null : s.g.czas, w = TT.rozlicz(tor, kto, { czas: czas || null, odp: ile() - b0 }); await ui.poJezdzie(tor, kto, czas, x, w); await garaz('wyscigi'); } catch (x) { blad(x); } }
/* krótka scena po akcji, potem powrót do garażu */
async function wstawka(k, stan, t) { try { await zaslona(); await sprzataj(); await MA.wczytajModele?.([stan.typ, ...(k === 'laweta' ? ['laweta'] : [])]); const s = new Wstawka({ k, stan, t, ui: rod }); await s.start(); s.rysuj(); scena = s; laduje = false; odslon(); await s.koniec; await garaz('zlecenia'); } catch (x) { blad(x); } }
async function projekt(dz) { try { await zaslona(); await sprzataj(); const s = new Projekt({ ui: rod, lokal: g.G.siec.find(l => l.dz === dz), info: t => ui.info(t), kto: (t, i) => ui['a_' + t](i) }); await s.start(); scena = s; laduje = false; odslon(); await s.koniec; g.zapisz(); await garaz('siec'); } catch (x) { blad(x); } }
function petla(t) { requestAnimationFrame(petla); const dt = Math.min(.05, (t - ost) / 1000); ost = t; if (!scena || laduje) return; try { scena.krok(dt); if (!window.bezObrazu) scena.rysuj(); kl++; } catch (e) { scena = null; blad(e); } }
async function menu() {
  startObrazu(document.getElementById('gl')); ustawJakosc(ust.jakosc); if (/nowa/.test(location.hash)) return gra('k', true); if (/dalej/.test(location.hash) && g.jestZapis()) return gra('k');
  const zap = /pokoj=([A-Z0-9]{5})/i.exec(location.hash)?.[1].toUpperCase(), zk = g.jestZapis('kampania'), zw = g.jestZapis('wolna'), ile = z => `Dzień ${+z.dzien}, w kasie ${g.zl(+z.kasa)}`;
  const kar = (m, i, n, o, z) => `<div class="tryb"><button data-m="${m}">${ikona(i)}<b>${n}</b><span>${o}</span></button>${z ? `<button class="odn" data-m="${m}" data-n="1">Zacznij od nowa</button>` : ''}</div>`;
  st.innerHTML = `<h1>Top Garage</h1><p class="pod">${zap ? `Masz zaproszenie do pokoju ${zap}` : 'Zbuduj swój autobiznes'}</p><div class="tryby">${zap ? kar('o', 'flaga', 'Wejdź do wyścigu', 'Wybierz auto i jedź ze znajomymi') : ''}${kar('k', 'gwiazda', 'Kampania', zk ? ile(zk) : 'Od szopy do własnego sezonu w „Top Garage”', zk)}${kar('w', 'garaz', 'Wolna gra', zw ? ile(zw) : 'Własne tempo, bez rozdziałów, trio zagląda', zw)}${zap ? '' : kar('o', 'flaga', 'Multiplayer', 'Wyścigi ze znajomymi w jednym pokoju')}</div>`;
  let pyt = null; st.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.n && pyt !== b) { pyt = b; b.textContent = 'Na pewno? Ten zapis zniknie'; return; } gra(b.dataset.m, !!b.dataset.n); };
}
/* m: k kampania, w wolna gra, o online (na ostatnim zapisie, a bez zapisu na nowej wolnej grze) */
async function gra(m, nowa) {
  st.onclick = null; try { D.start(); D.glosnosc(ust); } catch { } const online = m === 'o', tryb = m === 'w' || online && !g.jestZapis('kampania') ? 'wolna' : 'kampania'; if (nowa || !g.wczytaj(tryb)) g.nowaGra('Szef', tryb); requestAnimationFrame(petla); await garaz('zlecenia');
  if (online) { const zap = /pokoj=([A-Z0-9]{5})/i.exec(location.hash); if (zap) { history.replaceState(null, '', location.pathname + location.search); ui.kodP = zap[1].toUpperCase(); } ui.a_ekran('online'); return; }
  if (g.G.dzien === 1 && !g.G.flagi.wstep && !window.bezZdarzen) { g.G.flagi.wstep = 1; g.zapisz(); await ui.wstep(); if (!g.wolna()) { await ui.poczatek(); await garaz('auto'); } } ui.mietek(g.G.dzien === 1 ? g.T.MIETEK.samouczek.garaz : g.los(g.T.MIETEK.start));
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { cisza(); if (scena instanceof Wyscig && !scena.o.siec && !scena.stop && scena.faza !== 'koniec') scena.pauza(); } });
window.gra = { g, ui, ak, get scena() { return scena; }, get klatki() { return kl; }, O }; menu().catch(blad);
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
