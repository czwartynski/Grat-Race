// Wielki finał sezonu: co szesnaście dni trio sprawdza Ciebie i rywali w trzech rundach (ucho, ręka, gaz). Bez DOM.
// Stan: G.fin = { nr, d: dzień finału, r: rozegrane rundy 0..3, pkt: [Ty, r0..r3], ost, kon }.
import * as g from './gra.js';
const los = a => a[Math.random() * a.length | 0], miesz = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), rnd = (a, b) => a + Math.random() * (b - a);
export const CO = 16, ZAP = 3;
export const stan = () => { const G = g.G, n = Math.max(1, Math.ceil(G.dzien / CO)); return G.fin ||= { nr: n, d: n * CO, r: 0, pkt: [0, 0, 0, 0, 0], ost: null }; };
export const dni = () => stan().d - g.G.dzien;
export const dzis = () => dni() <= 0;
export const RUNDY = [
  { n: 'Ucho Majowego', kto: 2, opis: 'Pięć opisów od klientów. Zgadnij, co się zepsuło, zanim Majowy dopije herbatę.' },
  { n: 'Ręce Chomika', kto: 1, opis: 'Jedna wylosowana robota. Liczy się precyzja, a Chomik głośno przeszkadza.' },
  { n: 'Gaz Klaksona', kto: 0, opis: 'Wyścig z całą czwórką rywali. Punkty podwójne, wymówki pojedyncze.' },
];
export const T = {
  start: ['WIELKI FINAŁ! Pięć warsztatów, trzy rundy i jeden puchar! Zaczynamy, zanim ktoś się rozmyśli!', 'Mam pompony! Mam gwizdek! Nie mam pojęcia, jakie są zasady!', 'Zasady wysłałem pocztą. Runda pierwsza: słuch. Proszę o ciszę, zwłaszcza Klaksona.'],
  runda: ['Runda pierwsza. Klient opisuje, Ty rozpoznajesz. Bez zgadywania, bardzo proszę.', 'Runda druga! Moja ulubiona! Tu można coś upuścić!', 'Runda trzecia! WYŚCIG! Nareszcie coś, co umiem ocenić!'],
  po: ['Idzie świetnie! Zdenerwuj ich jeszcze bardziej!', 'Rywale szepczą! Nic nie słyszę, ale kiwam głową!', 'Punkty policzyłem dwa razy. Potem trzeci, dla przyjemności.'],
  wygr: ['MISTRZ! Złota Rura jest Twoja! Dmuchnij w nią! No DMUCHNIJ!', 'Płaczę! To łzy szczęścia i trochę pasta do rąk!', 'Zasłużone zwycięstwo. Wyprostowałem Ci medal, bo krzywo wisiał.'],
  podium: ['Podium! Prawie wygrana! Prawie to też prędkość!', 'Podium jest super! Tylko nie skacz, bo sam je zbijałem!', 'Podium to solidny wynik. Lubię solidne wyniki.'],
  slabo: ['Przegraliśmy! Winny jest wiatr, sędzia i ta kanapka!', 'Za to najładniej machaliśmy! Mam to na filmie!', 'Dziś się nie udało. Zrobiłem listę poprawek, tylko cztery strony.'],
  walk: ['Nie było Cię na finale! Musiałem wygłosić mowę do krzesła!', 'Trzymałem Ci miejsce! Potem Azor mi je zabrał!', 'Finał się odbył. Punktualnie. Szkoda, że bez nas.'],
};
/* pytania: objaw i cztery robocze nazwy usterek, jedna prawdziwa */
export function pytania(n = 5) {
  const K = Object.keys(g.T.OBJAWY).filter(k => g.ROBOTY[k] && g.T.OBJAWY[k]?.length); return miesz(K).slice(0, n).map(co => { const t = los(g.T.OBJAWY[co]), dz = g.dziedzina?.(co), bl = miesz(K.filter(k => k !== co && g.ROBOTY[k].n !== g.ROBOTY[co].n && g.dziedzina?.(k) === dz)), in_ = [...bl.slice(0, 2), ...miesz(K.filter(k => k !== co && g.ROBOTY[k].n !== g.ROBOTY[co].n && !bl.slice(0, 2).includes(k)))]; const odp = [co]; for (const k of in_) if (odp.length < 4 && !odp.some(o => g.ROBOTY[o].n === g.ROBOTY[k].n)) odp.push(k); return { co, t: typeof t === 'string' ? t : t.t, odp: miesz(odp).map(k => ({ k, n: g.ROBOTY[k].n })) }; });
}
export const GRA = ['sruby', 'klucz', 'kolejnosc', 'bezpieczniki', 'spawanie', 'rozrzad'];
/* p: Twoje punkty 0..10; rywale grają według poziomu ligi */
export function runda(p) { const F = stan(), L = g.G.liga; const w = [Math.round(p)]; for (let i = 0; i < 4; i++) w.push(Math.round(Math.max(1, Math.min(10, rnd(3.2, 7.4) + L * .6 + [1.2, .4, -.6, 0][i])))); F.pkt = F.pkt.map((x, i) => x + w[i]); F.ost = w; F.r++; g.zapisz(); return w; }
export const wyscig = () => ({ n: 'Wielki finał: ' + RUNDY[2].n, rodzaj: stan().nr % 2 ? 'miasto' : 'tor', tryb: 'okrazenia', trasaNr: stan().nr % 2, okr: 2, wpis: 0, nag: 0, h: 1, fin: 1, noc: false, deszcz: false });
export function poWyscigu(x) {
  const F = stan(), P = [15, 11, 8, 5, 3, 1], w = [x.poddany || x.wypadl ? 0 : P[x.miejsce - 1] || 1, 0, 0, 0, 0]; for (const t of x.tabela || []) if (/^r[0-3]$/.test(t.id || '')) w[+t.id[1] + 1] = P[t.miejsce - 1] || 1; F.pkt = F.pkt.map((q, i) => q + w[i]); F.ost = w; F.r = 3; return koniec();
}
export const tabela = () => stan().pkt.map((p, i) => ({ i, p, n: i ? g.RYW[i - 1].ksywa : g.nazwaW() })).sort((a, b) => b.p - a.p || a.i - b.i);
export function koniec() {
  const F = stan(), L = tabela(), m = L.findIndex(q => !q.i) + 1, G = g.G, baza = 2500 + 1500 * G.siec[0].poziom + 700 * Math.min(8, F.nr), nag = Math.round([1, .45, .25, .08, .03][m - 1] * baza / 50) * 50, w = { m, L, nag, nr: F.nr };
  g.kasa(nag, 'Wielki finał sezonu'); G.slawa = Math.min(100, (G.slawa || 0) + [9, 5, 3, 1, 0][m - 1]); if (m === 1) { G.flagi.finaly = (G.flagi.finaly || 0) + 1; g.osiag('rura'); } g.rep([.2, .1, .05, 0, 0][m - 1]); G.fin = { nr: F.nr + 1, d: Math.max(F.d, G.dzien) + CO, r: 0, pkt: [0, 0, 0, 0, 0], ost: null, byl: m }; g.zapisz(); return w;
}
/* rano: kto nie przyszedł przez trzy dni, ten przegrywa walkowerem; zwraca kwestię trio */
export function rano() { const F = stan(), G = g.G; if (G.dzien < F.d + ZAP) return null; G.fin = { nr: F.nr + 1, d: G.dzien + CO, r: 0, pkt: [0, 0, 0, 0, 0], ost: null }; G.slawa = Math.max(0, (G.slawa || 0) - 2); G.finW = 1; return true; }
export const wszystkie = () => { const K = ['klakson', 'chomik', 'majowy'], W = []; for (const k in T) T[k].forEach((t, i) => W.push({ g: k === 'runda' ? K[RUNDY[i].kto] : K[i], t })); return W; };
