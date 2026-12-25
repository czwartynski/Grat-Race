// Diagnostyka: co wie klient, co widać gołym okiem, a co wychodzi na jeździe próbnej, SKP albo z komputera. Bez DOM.
// Zlecenie: z.tryb wie|objaw|serwis|laweta, z.ukr = [{co, pewne}] ukryte usterki, z.spr = [zrobione sprawdzenia]. Auto gracza: a.ukr = ['silnik', ...].
import * as g from './gra.js';
import * as NC from './naczas.js';
import { elektryk } from './dane.js';
const popsuj = (a, c) => g.popsuj(a, c);
const los = a => a[Math.random() * a.length | 0], kl = (x, a, b) => Math.min(b, Math.max(a, x)), R = () => Math.random();
/* widać od razu, bez narzędzi */
export const OKO = ['blacha', 'opony', 'reflektor', 'szyba', 'zderzak', 'drzwi', 'progi', 'podloga', 'wycieraczki', 'kolo', 'pneumat', 'wydech'];
/* objawy z jazdy próbnej: opisują, nie nazywają */
export const JAZDA = {
  hamulce: 'Pedał bije w stopę, a koła piszczą.', tarcze_tyl: 'Z tyłu coś szura przy każdym hamowaniu.', wezyk: 'Pedał hamulca robi się miękki.', reczny: 'Ręczny trzyma tylko na płaskim.', zawieszenie: 'Na dziurach stuka z przodu.', geometria: 'Auto ściąga na prawo, kierownica stoi krzywo.', lozysko: 'Huczy tym głośniej, im szybciej jedziesz.', cisnienie: 'Pływa w zakrętach.', opony: 'Buczy i ślizga się na mokrym.', kolo: 'Kierownica drży od siedemdziesiątki.', silnik: 'Nie ma siły i dymi pod górę.', swiece: 'Szarpie przy przyspieszaniu.', sprzeglo: 'Obroty rosną, prędkość nie.', turbina: 'Gwiżdże i nie ciągnie.', wydech: 'Warczy jak kuter.', wydech_z: 'Dusi się przy wyższych obrotach.', wspomaganie: 'Kierownica chodzi ciężko i wyje.', maglownica: 'Luz na kierownicy i stukot.', poduszki: 'Szarpnięcie przy ruszaniu i drgania na postoju.', skrzynia_b: 'Trójka zgrzyta i wyskakuje.', pasek: 'Piszczy po ruszeniu.', chlodnica: 'Wskazówka temperatury idzie w górę.', klima: 'Z nawiewu leci ciepłe.', sprezarka: 'Klima grzechocze i nie chłodzi.', abs: 'Kontrolka ABS świeci cały czas.', rekuperacja: 'Po puszczeniu gazu nic nie hamuje.', lozyska_ev: 'Silnik elektryczny wyje.', bateria_hv: 'Zasięg spada w oczach.', dpf: 'Tryb awaryjny pod górkę.', egr: 'Szarpie na niskich obrotach.', wtryski: 'Klekocze i nierówno ciągnie.', pneumat: 'Auto przysiada na jednym rogu.', filtr_pow: 'Mułowaty, jakby oddychał przez koc.', przepustnica: 'Obroty falują na światłach.' };
export const SKP = ['hamulce', 'tarcze_tyl', 'wezyk', 'reczny', 'zawieszenie', 'geometria', 'lozysko', 'opony', 'kolo', 'cisnienie', 'maglownica', 'reflektor', 'szyba', 'progi', 'podloga', 'wydech', 'wydech_z', 'katalizator', 'lambda', 'dpf', 'rama', 'spaw2', 'wycieraczki', 'abs', 'silnik', 'olej', 'drzwi', 'zderzak', 'blacha'];
export const OBD = ['swiece', 'alternator', 'katalizator', 'pompa_paliwa', 'turbina', 'klima', 'akumulator', 'lambda', 'egr', 'wtryski', 'dpf', 'abs', 'kamery', 'bateria_hv', 'falownik', 'rekuperacja', 'przepustnica', 'zarowe', 'silnik', 'chlodnica', 'licznik', 'komfort', 'chlodz_bat', 'pneumat'];
export const SPOSOBY = { jazda: { n: 'Jazda próbna', opis: 'Ściąga, stuka, huczy? Poznasz po objawach.', h: .5, cena: 0 }, skp: { n: 'SKP', opis: 'Diagnosta namierza hamulce, zawieszenie, nadwozie i spaliny.', h: 1, cena: 80 }, obd: { n: 'Komputer OBD2', opis: 'Błędy silnika i elektroniki. Stuków nie słyszy.', h: .25, cena: 0 } };
const cenaR = (z, co) => Math.round((g.ROBOTY[co].cz * 1.2 * g.mnozCz(z.a) + g.ROBOTY[co].rob * g.marza(co) * Math.sqrt(g.mnozCz(z.a))) * g.G.siec[0].ceny / 10) * 10;
const pula = a => Object.keys(g.ROBOTY).filter(c => !['bak', 'panel', 'rama', 'dywanik'].includes(c) && g.dotyczy(a, c) && g.umiemy(c));

/* --- z czym przyjeżdża klient --- */
export const SERWIS = ['Proszę o serwis i sprawdzenie wszystkiego. Jak coś znajdziecie, to robimy.', 'Auto ma urodziny. Poproszę pełny przegląd i coś miłego w prezencie.', 'Zróbcie przegląd. Jedziemy nad morze, a ono jest po drugiej stronie kraju.'], WIE = ['Wiem, co jest zepsute. Szwagier już patrzył.', 'Diagnoza jest z internetu, więc na pewno dobra.', 'Tu macie listę usterek. Spisana na serwetce, ale czytelna.'];
export const NIE_ZNA = ['Coś się dzieje, ale nie wiem co.', 'Jeździ inaczej niż w zeszłym tygodniu.', 'W domu mówią, że stuka. Ja słyszę radio.'];
export function rozpisz(z) {
  const x = R(), a = z.a; z.ukr = []; z.spr = []; if (x < .1 && g.G.dzien > 1) return naLawete(z);
  if (x < .28) { z.tryb = 'serwis'; const B = ['olej', 'kabinowy', 'cisnienie', 'filtr_pow', 'wycieraczki', 'swiece', 'hamulce', 'akumulator', 'geometria', 'klima'].filter(c => g.dotyczy(a, c) && g.umiemy(c)), baza = g.swiezy('s', B.length ? B : ['olej'], 5), reszta = z.rob.filter(r => r.co !== baza); popsuj(a, baza); z.ukr = reszta.map(r => ({ co: r.co, panel: r.panel })); while (z.ukr.length < 2 && R() < .6) dorzuc(z); z.rob = [{ co: baza, ob: null, sm: null, wie: true }]; z.cena = cenaR(z, baza) + 80; z.mowi = los(SERWIS); }
  else if (x < .6) { z.tryb = 'wie'; NC.oznacz(z); if (z.pilne) return z; z.rob.forEach(r => { r.wie = true; }); z.mowi = los(WIE); }
  else { z.tryb = 'objaw'; z.mowi = los(NIE_ZNA); }
  if (z.tryb !== 'serwis' && R() < .42) dorzuc(z); return z;
}
function dorzuc(z) { const c = los(pula(z.a).filter(c => !z.rob.some(r => r.co === c) && !z.ukr.some(r => r.co === c))); if (!c) return; popsuj(z.a, c); z.ukr.push({ co: c, panel: c === 'zderzak' ? 'zderzakP' : c === 'drzwi' ? 'drzwiLP' : undefined }); }
/* pierwszy rzut oka przy przyjęciu: im więcej umiesz, tym więcej widzisz */
export function rzutOka(z) { if (z.oko) return []; z.oko = 1; return wyjmij(z, q => OKO.includes(q.co) && R() < .55 + g.poziomW(g.dziedzina(q.co)) * .1, 'oko'); }
function wyjmij(z, f, jak) {
  const w = []; for (const q of [...(z.ukr || [])]) if (f(q)) { z.ukr = z.ukr.filter(p => p !== q); const r = { co: q.co, panel: q.panel, ob: jak === 'jazda' ? JAZDA[q.co] : null, sm: null, znal: jak }, c = cenaR(z, q.co); if (jak !== 'jazda') r.wie = true; z.rob.push(r); z.cena += c; w.push({ r, c }); } return w;
}
export function mozna(z, a, jak) { const S = SPOSOBY[jak]; if (z?.nieodp && jak !== 'obd') return 'Auto nie odpala'; if (z?.spr?.includes(jak)) return 'Już sprawdzone'; if (!z && a.spr?.[jak] === g.G.dzien) return 'Dziś już sprawdzone'; if (jak === 'obd' && !g.G.sprzet?.obd) return 'Kup go w Handlu, w Narzędziach'; if (jak === 'obd' && !g.maObd(a)) return 'Auto starsze niż gniazdo OBD2'; if (jak !== 'obd' && a.kola.some(k => !k.jest)) return 'Brakuje koła'; if (!g.stac(S.cena)) return 'Za mało pieniędzy'; if (g.G.godz + S.h > 22) return 'Za późno'; return null; }
/* -> { w:[{r|co, t, c}], slabe:[nazwy], pomoc } */
export function szukaj(z, a, jak) {
  if (mozna(z, a, jak)) return null; const S = SPOSOBY[jak], M = { jazda: Object.keys(JAZDA), skp: SKP, obd: OBD }[jak]; if (S.cena) g.kasa(-S.cena, S.n); g.czasPracy(S.h);
  if (!z) { (a.spr ||= {})[jak] = g.G.dzien; const w = (a.ukr || []).filter(c => M.includes(c)); a.ukr = (a.ukr || []).filter(c => !w.includes(c)); if (w.includes('spaw2')) a.spawWie = true; g.zapisz(); return { w: w.map(co => ({ co, t: jak === 'jazda' ? JAZDA[co] : null })), slabe: [], pomoc: 0 }; }
  z.spr = [...(z.spr || []), jak]; let pomoc = 0; for (const r of z.rob) if (!r.zrobione && !r.wie && !r.nie && r.ob && M.includes(r.co)) { pomoc++; if (jak === 'jazda') { r.pudla = (r.pudla || 0) + .8; r.przecz = null; } else r.wie = true; }
  const slabe = jak === 'obd' ? [] : z.rob.filter(r => r.zrobione && (r.ok || 0) < .6 && !r.slabe && M.includes(r.co)); slabe.forEach(r => { r.slabe = 1; }); const w = wyjmij(z, q => M.includes(q.co) && R() < .94, jak); g.zapisz(); return { w: w.map(q => ({ ...q, co: q.r.co, t: q.r.ob })), slabe: slabe.map(g.nazwaRob), pomoc };
}
export function popraw(r) { r.zrobione = false; r.slabe = 0; r.wie = true; g.zapisz(); }

/* --- auto nie odpala --- */
export const PRZYCZYNY = { rozl: { n: 'Rozładowany akumulator', op: 'Wystarczy ładowanie', co: 'akumulator', tani: 15 }, akumulator: { n: 'Zużyty akumulator', op: 'Do wymiany', co: 'akumulator' }, alternator: { n: 'Alternator nie ładuje', op: 'Akumulator jest tylko ofiarą', co: 'alternator' }, swiece: { n: 'Świece', op: 'Brak iskry', co: 'swiece' }, pompa_paliwa: { n: 'Pompa paliwa', op: 'Paliwo nie dochodzi', co: 'pompa_paliwa' }, pusty: { n: 'Pusty bak', op: 'Kanister i po sprawie', co: 'pompa_paliwa', tani: 40 } };
const PRAD = ['rozl', 'akumulator', 'alternator'];
export const przyczyny = a => Object.keys(PRZYCZYNY).filter(k => (k === 'rozl' || k === 'akumulator' || (!elektryk(a) && (k === 'pusty' || g.dotyczy(a, PRZYCZYNY[k].co)))) && (PRZYCZYNY[k].tani || g.umiemy(PRZYCZYNY[k].co)));
export function naLawete(z) {
  const k = los(przyczyny(z.a)), P = PRZYCZYNY[k]; if (!P.tani) popsuj(z.a, P.co); else if (k === 'rozl') z.a.stan.akumulator = .5; z.tryb = 'laweta'; z.nieodp = true; z.ukr = []; z.spr = [];
  z.rob = [{ co: P.co, nie: k, sm: null, ob: los(PRAD.includes(k) ? ['Cyka i cisza.', 'Przekręcam kluczyk, kontrolki gasną, on też.', 'Wczoraj jeszcze jechał. Dziś tylko mruga.'] : ['Kręci i nie pali.', 'Rozrusznik śpiewa, silnik nie dołącza.', 'Kręci, kręci i nic. Jak ja na siłowni.']) }]; z.cena = P.tani ? 160 : cenaR(z, P.co) + 90; z.mowi = 'Przyjechał na lawecie. Nie odpala i koniec.'; return z;
}
export const TESTY = { napiecie: { n: 'Zmierz napięcie', opis: 'Miernik na klemach, silnik zgaszony' }, kable: { n: 'Odpal z kabli', opis: 'Prąd od sąsiedniego auta' }, ladowanie: { n: 'Zmierz ładowanie', opis: 'Miernik przy pracującym silniku' }, obciaz: { n: 'Test pod obciążeniem', opis: 'Doładuj i sprawdź, czy trzyma' }, iskra: { n: 'Sprawdź iskrę', opis: 'Tester między cewką a świecą', spal: 1 }, pompa: { n: 'Posłuchaj pompy', opis: 'Ucho przy baku, zapłon włączony', spal: 1 }, paliwo: { n: 'Zajrzyj do baku', opis: 'Wskaźnik też potrafi kłamać', spal: 1 } };
export const testy = a => Object.keys(TESTY).filter(k => !TESTY[k].spal || !elektryk(a));
export function test(z, r, t) {
  if (r.testy?.[t]) return r.testy[t]; const k = r.nie, p = PRAD.includes(k), ev = elektryk(z.a), n = (x, s = .15) => (x + (R() - .5) * s).toFixed(1).replace('.', ',') + ' V';
  const w = { napiecie: () => `${n({ rozl: 11.5, akumulator: 10.7, alternator: 11.6 }[k] || 12.6)}. ${p ? 'Zdrowy ma około 12,6 V.' : 'Akumulator jest naładowany.'}`, kable: () => ({ rozl: ev ? 'System wstaje i już nie gaśnie.' : 'Odpala od strzału i pracuje równo.', akumulator: 'Z kabli rusza. Po zgaszeniu znowu cisza.', alternator: 'Odpala, ale po odpięciu kabli światła powoli przygasają.' }[k] || 'Kręci żwawo, ale nadal nie pali. To nie prąd.'), ladowanie: () => !p ? 'Silnik nie pracuje, nie ma czego mierzyć.' : k === 'alternator' ? `${n(12)} przy pracującym silniku. Powinno być około 14 V.` : `${n(14.2)}. Ładuje jak trzeba.`, obciaz: () => k === 'akumulator' ? `Spada do ${n(7.2)}. Cela mówi dobranoc.` : `Trzyma ${n(10.4)}. Akumulator zdrowy.`, iskra: () => k === 'swiece' ? 'Iskry brak albo jest pomarańczowa i leniwa.' : 'Niebieska, ładna iskra.', pompa: () => k === 'pompa_paliwa' ? 'Cisza. Nawet nie bzyknie.' : k === 'pusty' ? 'Bzyczy, ale jakoś na sucho.' : 'Krótkie bzyknięcie, ciśnienie jest.', paliwo: () => k === 'pusty' ? 'W baku słychać echo.' : 'Paliwo chlupie.' }[t]();
  (r.testy ||= {})[t] = w; g.czasPracy(.1); g.zapisz(); return w;
}
/* gracz stawia diagnozę. ok: trafiona; pozor: działa, ale wróci; pudlo: dalej nie pali */
export function werdykt(z, r, k) {
  const P = PRZYCZYNY[k], T = PRZYCZYNY[r.nie], gotowe = (n, ok) => { Object.assign(r, { zrobione: true, ok, sposob: 'sztuka', wie: true, nn: n }); z.nieodp = false; };
  if (k === r.nie) { r.wie = true; if (T.tani) { g.kasa(-T.tani, T.n); g.czasPracy(k === 'rozl' ? .5 : .25); gotowe(k === 'rozl' ? 'Naładowany akumulator' : 'Tankowanie z kanistra', 1); if (k === 'rozl') z.a.stan.akumulator = .9; } else z.nieodp = false; g.zapisz(); return { w: 'ok', gotowe: !!T.tani }; }
  if (PRAD.includes(k) && PRAD.includes(r.nie) && k !== 'alternator') { const c = k === 'akumulator' ? g.koszt('akumulator', 'sztuka', z.a) : P.tani; g.kasa(-c, P.n); g.czasPracy(.5); const byl = PRZYCZYNY[r.nie].co; gotowe(k === 'akumulator' ? 'Nowy akumulator' : 'Naładowany akumulator', .9); if (r.nie !== 'rozl') z.ukr.push({ co: byl, pewne: 1 }); if (k === 'akumulator') z.a.stan.akumulator = 1; g.zapisz(); return { w: 'pozor', c }; }
  const c = P.tani || Math.round(g.ROBOTY[P.co].cz * .35 / 5) * 5; g.kasa(-c, 'Pudło: ' + P.n); g.czasPracy(.5); (r.odpada ||= []).push(k); g.zapisz(); return { w: 'pudlo', c };
}

/* --- niewykryte wraca --- */
export function poOddaniu(z) { for (const q of z.ukr || []) if (q.pewne || R() < (z.tryb === 'serwis' ? .5 : .22)) (g.G.wroci ||= []).push({ dz: g.G.dzien + 2 + (R() * 3 | 0), k: z.k, a: z.a, co: q.co, panel: q.panel }); g.G.wroci = (g.G.wroci || []).slice(-8); }
export function powroty() {
  const G = g.G, w = []; for (const q of (G.wroci || []).filter(q => q.dz <= G.dzien)) { if (G.zlec.some(z => z.k === q.k)) { q.dz++; continue; } G.wroci = G.wroci.filter(p => p !== q); g.rep(-.03); w.push(q); G.zlec.unshift({ id: Math.random().toString(36).slice(2, 8), k: q.k, a: q.a, rob: [{ co: q.co, panel: q.panel, ob: JAZDA[q.co] || 'Było dobrze trzy dni. Trzy!', sm: null }], cena: 0, rekl: true, tryb: 'rekl', ukr: [], spr: [], mowi: 'Byłem tu parę dni temu i znowu to samo. Teraz poproszę za darmo.', do: G.dzien * 24 + 9 + 10, wzr: false }); } return w;
}
export const NAZWA_TRYBU = { wie: 'Wie, co naprawić', objaw: 'Zna tylko objawy', serwis: 'Serwis i przegląd', laweta: 'Nie odpala', rekl: 'Reklamacja, gratis', pilne: 'Ma tylko minutę' };

/* --- jazda próbna autem klienta: co rozbijesz, to naprawiasz na swój koszt --- */
export const odcisk = a => ({ s: { ...a.stan }, k: a.kola.map(k => [k.jest, k.cis]), p: Object.fromEntries(Object.entries(a.panele).map(([n, q]) => [n, [q.jest, q.stan, !!q.luz]])) });
export function szkodyZJazdy(z, a, o) {
  const N = [], jest = (co, panel) => z.rob.some(r => r.co === co && !r.zrobione && (!panel || r.panel === panel)) || N.some(q => q.co === co && q.panel === panel), dod = (co, panel) => { if ((panel || g.dotyczy(a, co)) && !jest(co, panel)) N.push({ co, panel }); };
  if (a.kola.some((k, i) => o.k[i][0] && !k.jest)) dod('kolo'); if (a.kola.some((k, i) => k.jest && k.cis < .5 && o.k[i][1] >= .5)) dod('cisnienie');
  for (const [k, d] of [['chlodnica', .12], ['silnik', .12], ['zawieszenie', .09]]) if (o.s[k] - a.stan[k] > d) { a.stan[k] = Math.min(a.stan[k], .5); dod(k); }
  let ubytek = 0; for (const n in a.panele) { const q = a.panele[n], b = o.p[n]; if (!b?.[0]) continue; if (!q.jest || (q.luz && !b[2])) dod(n.startsWith('drzwi') ? 'drzwi' : n.startsWith('zderzak') ? 'zderzak' : 'panel', n); else ubytek += b[1] - q.stan; }
  if (ubytek > .12) { if (!jest('blacha')) popsuj(a, 'blacha'); dod('blacha'); }
  for (const q of N) z.rob.push({ ...q, ob: null, sm: null, wie: true, szk: 'jazda' });
  const koszt = N.reduce((s, q) => s + g.koszt(q.co, 'sztuka', a, q.panel), 0); if (N.length) { z.szk = (z.szk || 0) + N.length; g.G.flagi.szkJ = (g.G.flagi.szkJ || 0) + 1; g.zapisz(); } return { L: N, koszt };
}
/* jak = 'prawda' | 'udaj'. Prawda boli mniej, udawanie działa tylko przy drobiazgach. */
export const szansaUdaj = L => kl(.62 - L.length * .14 - (L.some(q => ['kolo', 'panel', 'drzwi'].includes(q.co)) ? .25 : 0), .05, .55);
export function rozmowaOSzkodzie(z, L, jak) {
  const c = g.cechyKl(z.k), ciecie = p => { const x = Math.round(z.cena * p / 10) * 10; z.cena -= x; return x; }; let w;
  if (jak === 'udaj') { if (R() < szansaUdaj(L)) w = { t: 'udalo', n: 'Przeszło bez słowa', x: 0 }; else { w = { t: 'furia', n: 'Wszystko widać', x: ciecie(.4) }; g.rep(-.14); z.do -= 3; } }
  else if (R() < .3 + c.luz * .4 + g.sympatia(z.k) * .3 - L.length * .08) w = { t: 'zgoda', n: 'Zdarza się', x: 0 }; else { w = { t: 'zlosc', n: 'Klient się wściekł', x: ciecie(.2) }; g.rep(-.05); }
  z.do = Math.max(z.do, g.G.dzien * 24 + g.G.godz + 2); g.zapisz(); return w;
}
