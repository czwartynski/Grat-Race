// Pomoc drogowa: telefon z trasy, laweta (własna lub wynajęta) i mobilny serwis w busie. Bez DOM. Stan: G.tel (zgłoszenie), G.bus (części w busie), G.busDo (do kiedy bus w trasie).
import * as g from './gra.js';
import * as DG from './diagnostyka.js';
const popsuj = (a, c) => g.popsuj(a, c);
const los = a => a[Math.random() * a.length | 0], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), teraz = () => g.G.dzien * 24 + g.G.godz;
export const BAZA = ['akumulator', 'kolo', 'cisnienie', 'wycieraczki'], WIECEJ = ['wezyk', 'reflektor', 'swiece', 'pasek', 'opony'];
const OB = { akumulator: 'Cyka i cisza.', kolo: 'Koło pojechało trochę inną drogą.', cisnienie: 'Opona siadła i nie chce wstać.', wycieraczki: 'Leje, a wycieraczka leży w rowie.', wezyk: 'Pod autem kapie, a hamulec jest miękki.', reflektor: 'Jadę po ciemku, lampa zgasła.', swiece: 'Szarpie i ledwo jedzie.', pasek: 'Coś pisnęło, strzeliło i świeci kontrolka.', opony: 'Opona wygląda jak skarpeta.' };
const GDZIE = ['przy rondzie z kapustą', 'na obwodnicy, kilometr za rdzą', 'pod wiaduktem', 'na parkingu pod marketem', 'w polu, bo nawigacja kazała', 'przed przejazdem kolejowym', 'na moście, który trochę skrzypi'];
export const umieBus = co => BAZA.includes(co) || (!!g.G.sprzet?.narzbus && WIECEJ.includes(co));
export function telefon() {
  const G = g.G; if (G.tel && G.tel.do < teraz()) { const r = los(G.ryw), n = g.RYW[+r.id[1]]; r.kasa += G.tel.opl; G.tel = null; g.zdarz.push({ t: 'uciekl', tekst: `Zgłoszenie z drogi przejął: ${n.warsztat}.` }); }
  if (G.telD?.d !== G.dzien) G.telD = { d: G.dzien, n: 0 }; const lim = 1 + (G.sprzet?.laweta ? 1 : 0) + (G.sprzet?.bus ? 1 : 0); if (G.tel || G.dzien < 2 || G.godz > 18 || G.telD.n >= lim || Math.random() > .16) return;
  const z = g.noweZlecenie(); if (!z) return; G.telD.n++; const km = ri(4, 45), L = [...BAZA, ...WIECEJ].filter(c => g.dotyczy(z.a, c) && g.umiemy(c)), dr = Math.random() < .55 ? los(L) : null; if (dr) { popsuj(z.a, dr); z.rob = [{ co: dr, ob: OB[dr], sm: null, wie: true }]; z.ukr = []; z.tryb = 'wie'; z.nieodp = false; z.cena = Math.round((g.ROBOTY[dr].cz * 1.2 * g.mnozCz(z.a) + g.ROBOTY[dr].rob * g.marza(dr)) * G.siec[0].ceny / 10) * 10; z.mowi = 'Stoję na poboczu. Dobrze, że ktoś odebrał.'; } else DG.naLawete(z);
  G.tel = { z, km, gdzie: los(GDZIE), dr, deszcz: Math.random() < .35, opl: Math.round((140 + km * 6) / 10) * 10, do: teraz() + 2.5 }; g.zdarz.push({ t: 'nowy', tekst: `Dzwoni telefon: ${g.T.KLIENCI[z.k].imie} stoi ${G.tel.gdzie}.` });
}
export const czas = t => .5 + Math.round(t.km / 15) * .25, najem = t => Math.round(t.opl * .7 / 10) * 10;
/* powód odmowy albo null */
export function mozna(jak) {
  const G = g.G, t = G.tel; if (!t) return 'Brak zgłoszeń'; if (jak === 'mechanik') { if (!G.sprzet?.bus) return 'Potrzebny bus'; if (!G.prac.length) return 'Zatrudnij mechanika'; } else if (G.godz + czas(t) + (jak === 'bus' ? .5 : 0) > 22) return 'Za późno';
  if (jak === 'laweta' && !G.sprzet?.laweta) return 'Kup lawetę w Narzędziach'; if (jak === 'wynajem' && !g.stac(najem(t))) return 'Za mało pieniędzy'; if ((jak === 'laweta' || jak === 'wynajem') && G.zlec.length >= g.miejscaKolejki()) return 'Pod bramą brak miejsca';
  if (jak === 'bus' || jak === 'mechanik') { if (!G.sprzet?.bus) return 'Kup busa w Narzędziach'; if (!t.dr) return 'Za duża awaria, tu trzeba lawety'; if (!umieBus(t.dr)) return 'Brakuje zestawu narzędzi do busa'; if (!zapas(t.dr)) return 'Tej części nie ma w busie'; if ((G.busDo || 0) > teraz()) return 'Bus jest w trasie'; } return null;
}
export function holuj(jak, j = 1) { if (mozna(jak)) return null; const G = g.G, t = G.tel, h = czas(t); if (jak === 'wynajem') g.kasa(-najem(t), 'Wynajem lawety'); g.kasa(t.opl, 'Holowanie'); let rysa = 0; if (j < .3) { rysa = 120; g.kasa(-rysa, 'Zarysowany zderzak'); } G.tel = null; t.z.do = teraz() + h + 9; G.zlec.push(t.z); G.flagi.hol = (G.flagi.hol || 0) + 1; g.czasPracy(h); g.zapisz(); return { z: t.z, opl: t.opl, rysa }; }
export function naMiejscu(jak, j) {
  if (mozna(jak)) return null; const G = g.G, t = G.tel, m = jak === 'mechanik', p = m ? [...G.prac].sort((a, b) => b.poz - a.poz)[0] : null; if (m) j = Math.min(1, .5 + p.poz * .09 + Math.random() * .12); const zad = j > .45, plac = Math.round((t.opl + t.z.cena) * (m ? .75 : 1) * (zad ? 1 : .4) / 10) * 10; if (t.dr !== 'cisnienie') G.bus[t.dr]--; if (m) G.busDo = teraz() + czas(t) * 2; g.kasa(plac, 'Mobilny serwis'); g.rep(zad ? .06 : -.06); G.tel = null; G.flagi.mob = (G.flagi.mob || 0) + 1; if (zad) (G.stali ||= {})[t.z.k] = (G.stali[t.z.k] || 0) + 1; if (!m) g.czasPracy(czas(t) + .5); g.zapisz(); return { zad, plac, p, z: t.z };
}
export function odmow() { const G = g.G; if (!G.tel) return; G.tel.do = 0; telefon(); g.zapisz(); }
/* zapas części w busie: osobno na każdą awarię, najwyżej 8 sztuk razem */
export const MIEJSC = 8, zapas = co => co === 'cisnienie' ? 9 : g.G.bus?.[co] || 0, razem = () => Object.values(g.G.bus || {}).reduce((s, n) => s + n, 0), cenaCz = co => Math.round(Math.max(30, g.ROBOTY[co].cz) / 5) * 5, doBusa = () => [...BAZA, ...(g.G.sprzet?.narzbus ? WIECEJ : [])].filter(c => c !== 'cisnienie');
export function zapakuj(co) { if (razem() >= MIEJSC || !doBusa().includes(co) || !g.stac(cenaCz(co))) return false; g.kasa(-cenaCz(co), 'Do busa: ' + g.ROBOTY[co].n); (g.G.bus ||= {})[co] = zapas(co) + 1; g.zapisz(); return true; }
