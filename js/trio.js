// Sympatia prowadzących i punkty za kreatywność. Bez DOM. Stan: G.trio = [Klakson, Chomik, Majowy] 0..100, G.kreat, G.trwa (dziwne naprawy pod obserwacją).
import * as g from './gra.js';
import * as KON from './kontrakty.js';
const los = a => a[Math.random() * a.length | 0], kl = (x, a, b) => Math.min(b, Math.max(a, x));
/* spostrzegawczość: kto zauważy fuszerkę */
export const IQ = [.4, .6, .95];
export const GUST_T = ['Kocha rozmach, hałas i najdziksze pomysły. Szczegółów nie zauważa.', 'Lubi odwagę, tempo i wygłupy. Zauważa co drugą trytytkę.', 'Lubi spokojną, bezpieczną robotę i równe śruby. Widzi wszystko.'];
/* zdarzenie: zmiana sympatii każdego z trójki */
const Z = { sztuka: [.2, .7, 1.8], plaz: [4, 2.5, -1.5], trwa: [7, 4.5, 1.5], puscilo: [1, -2, -6], wpadka: [4, 1.5, -6], tempo: [2.5, 3, -.5], wygrana: [3, 2.5, 1], porazka: [-2.5, -.5, 0], skarga: [0, -2, -4] };
export const T = {
  plaz: [['Nikt nic nie zauważył! To znaczy, że było zrobione dobrze. Tak działa nauka!', 'Uszło na sucho! Następnym razem użyj dwa razy więcej taśmy i petardy!', 'Genialne! Kto potrzebuje śrub, kiedy ma się tupet?!'], ['Uszło! Aż mi ręce drżą! Zróbmy to jeszcze raz!', 'Cały czas wstrzymywałem oddech! Chyba trochę zsiniałem, ale warto!', 'Udawałem, że kicham, żeby nikt nie patrzył. Drużyna!'], ['Ja zauważyłem. Milczę wyłącznie dlatego, że herbata jest jeszcze ciepła.', 'Proszę, żebyś jutro zrobił to porządnie. Poczekam. Umiem czekać.', 'Powoli, spokojnie i jeszcze raz od początku. Tak byłoby odpowiedzialnie.']],
  trwa: [['Trytytka wytrzymała! Inżynierowie płaczą, ja biję brawo!', 'Zamontujmy to we wszystkich autach! I w mostach! I w mojej kuchni!', 'To jest najgłupsza rzecz, jaką widziałem. Chcę cztery!'], ['To jest tak głupie, że aż piękne! Mogę dostać taką w ramce?', 'Trzyma! Skakałem po tym! Raz spadłem, ale trzyma!', 'Moja babcia miała taki sam patent na płot. Płot uciekł, a tu proszę!'], ['To nie powinno działać. Działa. Zapisuję w zeszycie pod literą „wstyd”, podkreślone.', 'Sprawdziłem trzy razy, bardzo powoli. Trzyma. Mimo to jeździj ostrożnie.', 'Przyznaję, że to bezpieczne. Zajęło mi to dwa dni i dzbanek herbaty.']],
  puscilo: [['Puściło? Bo było za mało taśmy! Zawsze jest za mało taśmy!', 'Wspaniale! Teraz przyspawamy to armatą!', 'Porażka? Nie! Test zderzeniowy bez zapowiedzi!'], ['Och nie! A tak w nią wierzyłem. W tę taśmę.', 'Miałem przemowę na jej cześć. Teraz mam przemowę pożegnalną.', 'To moja wina, chuchnąłem na nią. Chyba.'], ['Uprzedzałem. Szeptem, ale uprzedzałem.', 'Odpowiedzialność to też część zamienna. Akurat jej zabrakło.', 'Usiądźmy, odetchnijmy i zróbmy to raz, a dobrze.']],
  sztuka: [['Zrobione jak trzeba. Trochę nudne, ale jeździ!', 'Działa i nic nie wybuchło. Jestem rozdarty!'], ['Ładnie! Prawie się wzruszyłem przy tych klockach!', 'Pięknie! Mogę się przejechać? Tylko raz! Dobrze, dwa!'], ['Śruby równo. Klucz odłożony. Proszę o chwilę dla mnie.', 'Bez pośpiechu i bezpiecznie. Tak wygląda szczęście.']],
};
export const lubi = () => g.G.trio ||= [50, 50, 50];
export const srednia = () => lubi().reduce((a, b) => a + b, 0) / 300;
export const nastroj = v => v > 78 ? 'Uwielbia Cię' : v > 58 ? 'Lubi Cię' : v > 38 ? 'Przygląda się' : v > 20 ? 'Kręci nosem' : 'Udaje, że Cię nie zna';
/* zwraca kwestię tego, kogo sprawa ruszyła najmocniej (albo null) */
export function ocen(k, n = 1) { const L = lubi(), d = Z[k].map((x, i) => x * n * (x < 0 && Math.random() > IQ[i] ? 0 : 1)); L.forEach((v, i) => { L[i] = kl(v + d[i] * (d[i] > 0 ? 1.3 - v / 125 : 1), 0, 100); }); if (!T[k]) return null; const i = Math.random() < .55 ? d.map(Math.abs).indexOf(Math.max(...d.map(Math.abs))) : Math.random() * 3 | 0; return { ...KON.TRIO[i], t: los(T[k][i]), i }; }
/* po oddaniu auta: dziwne naprawy idą pod obserwację, fuszerka bez skargi uchodzi płazem */
export function poOddaniu(z, w) {
  const dz = z.rob.filter(r => r.sposob === 'janusz' || r.sposob === 'patent'), r = dz[0]; let q = null; if (w.fusz && w.fusz.t !== 'oko' && w.fusz.t !== 'nie') ocen('skarga'); else if (dz.length && w.zad) q = ocen('plaz'); else if (w.zad) { q = ocen('sztuka'); if (Math.random() > .12) q = null; }
  if (r && w.zad) (g.G.trwa ||= []).push({ dz: g.G.dzien + 2, k: z.k, co: r.co, sposob: r.sposob, sz: r.sposob === 'patent' ? .85 : .45 + (r.ok || 0) * .3 }); g.G.trwa = (g.G.trwa || []).slice(-12); return q;
}
export function wNocy(R) {
  const G = g.G; for (const q of (G.trwa || []).filter(q => q.dz <= G.dzien)) { const n = g.ROBOTY[q.co].n.toLowerCase(), im = g.T.KLIENCI[q.k].imie; if ((G.reklam || []).some(x => x.k === q.k) || Math.random() > q.sz) { const t = ocen('puscilo'); R.wyd.push(`Dziwna naprawa nie wytrzymała (${im}, ${n}). ${t.imie}: „${t.t}”`); g.rep(-.02); } else { const p = q.sposob === 'patent' ? 20 : 10, t = ocen('trwa'), byl = G.kreat || 0; G.kreat = byl + p; R.wyd.push(`Dziwna naprawa trzyma (${im}, ${n}). Kreatywność +${p}. ${t.imie}: „${t.t}”`); if (Math.floor(G.kreat / 100) > Math.floor(byl / 100)) { g.kasa(1500, 'Nagroda za kreatywność'); KON.dajSlawe(3); R.wyd.push('Trio przyznaje Złotą Trytytkę za kreatywność: 1500 zł i minuta w programie.'); } } } G.trwa = (G.trwa || []).filter(q => q.dz > G.dzien);
}
