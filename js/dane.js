// Dane aut, silników i części. Wymiary i osiągi zbliżone do prawdziwych egzemplarzy z epoki.
// krzywa: [obroty, Nm]; dz = typ dźwięku (dzwiek.js); masa silnika w kg; ceny w zł.
export const SILNIKI = {
  m652:   { n: '0.65 „kaszlak"', km: 24, nm: 43, masa: 75, idle: 900, red: 5200, dz: 'maluch', cena: 400, uklad: 'pasek', krzywa: [[800, 30], [1800, 39], [3000, 43], [4500, 38], [5400, 28]] },
  vvti10: { n: '1.0 VVT-i', km: 68, nm: 90, masa: 85, idle: 800, red: 6400, dz: 'r4', cena: 900, uklad: 'lancuch', krzywa: [[800, 62], [2500, 82], [4100, 90], [6000, 79], [6600, 62]] },
  fire12: { n: '1.2 8V Fire', km: 60, nm: 102, masa: 88, idle: 800, red: 6000, dz: 'r4', cena: 700, uklad: 'pasek', krzywa: [[800, 70], [2500, 102], [4000, 95], [5000, 84], [6200, 60]] },
  k14:    { n: '1.4 8V', km: 75, nm: 114, masa: 100, idle: 780, red: 6200, dz: 'r4', cena: 900, uklad: 'pasek', krzywa: [[800, 78], [2800, 112], [4250, 114], [5500, 97], [6300, 72]] },
  gli16:  { n: '1.6 GLI „pancerny"', km: 76, nm: 126, masa: 135, idle: 850, red: 5700, dz: 'r4', cena: 600, uklad: 'pasek', krzywa: [[800, 90], [2200, 118], [3200, 126], [5000, 106], [5900, 70]] },
  b6:     { n: '1.6 16V', km: 88, nm: 134, masa: 115, idle: 800, red: 6800, dz: 'r4', cena: 1300, uklad: 'pasek', krzywa: [[800, 88], [2500, 122], [4000, 134], [5500, 113], [7000, 80]] },
  xu18:   { n: '1.8 16V', km: 110, nm: 155, masa: 125, idle: 800, red: 6500, dz: 'r4', cena: 1700, uklad: 'pasek', krzywa: [[800, 105], [2500, 142], [4250, 155], [5500, 141], [6700, 102]] },
  tdi100: { n: '1.9 TDI 100', km: 100, nm: 240, masa: 150, idle: 850, red: 4700, dz: 'diesel', cena: 2600, uklad: 'pasek', turbo: .5, krzywa: [[800, 110], [1400, 190], [1800, 240], [2400, 240], [4000, 175], [4900, 90]] },
  tdi130: { n: '1.9 TDI 130', km: 130, nm: 310, masa: 152, idle: 850, red: 4700, dz: 'diesel', cena: 3600, uklad: 'pasek', turbo: .55, krzywa: [[800, 120], [1400, 220], [1900, 310], [2500, 305], [4000, 228], [4900, 110]] },
  hdi20:  { n: '2.0 HDi 110', km: 110, nm: 250, masa: 155, idle: 820, red: 4800, dz: 'diesel', cena: 2500, uklad: 'pasek', turbo: .5, krzywa: [[800, 115], [1300, 190], [1750, 250], [2400, 245], [4000, 193], [4900, 100]] },
  hyb15:  { n: '1.5 hybryda', km: 113, nm: 230, masa: 165, idle: 1000, red: 5000, dz: 'hybryda', cena: 3200, uklad: 'lancuch', krzywa: [[0, 235], [1200, 225], [2500, 195], [4000, 172], [5000, 158], [5400, 120]] },
  l23:    { n: '2.3 16V', km: 166, nm: 207, masa: 130, idle: 750, red: 6700, dz: 'r4sport', cena: 3400, uklad: 'lancuch', krzywa: [[800, 135], [2500, 185], [4000, 207], [6500, 179], [7000, 140]] },
  t18:    { n: '1.8 turbo 20V', km: 180, nm: 235, masa: 145, idle: 850, red: 6700, dz: 'r4sport', cena: 5200, uklad: 'pasek', turbo: .7, krzywa: [[800, 110], [1950, 235], [5000, 235], [5500, 228], [6800, 160]] },
  wankel: { n: '1.3 Wankel', km: 231, nm: 211, masa: 112, idle: 900, red: 9200, dz: 'wankel', cena: 6500, uklad: 'lancuch', krzywa: [[900, 118], [3000, 172], [5500, 211], [8200, 198], [9400, 150]] },
  moto13: { n: '1.3 z motocykla', km: 175, nm: 140, masa: 82, idle: 1100, red: 10800, dz: 'moto', cena: 7800, uklad: 'lancuch', krzywa: [[1100, 62], [4000, 104], [7000, 140], [9800, 126], [11000, 96]] },
  v6:     { n: '2.8 V6', km: 204, nm: 270, masa: 170, idle: 750, red: 6500, dz: 'v6', cena: 6900, uklad: 'lancuch', krzywa: [[800, 180], [2400, 250], [3400, 270], [6200, 232], [6700, 180]] },
  v8:     { n: '5.0 V8', km: 306, nm: 460, masa: 215, idle: 650, red: 6000, dz: 'v8', cena: 14500, uklad: 'lancuch', krzywa: [[700, 300], [1800, 410], [2700, 460], [5600, 384], [6200, 290]] },
  v12:    { n: '5.5 V12 biturbo', km: 550, nm: 900, masa: 280, idle: 600, red: 6000, dz: 'v8', cena: 46000, uklad: 'lancuch', krzywa: [[700, 420], [1500, 780], [2300, 900], [3000, 900], [5000, 772], [6000, 610]] },
  v8big:  { n: '6.4 V8 „Baronowa"', km: 325, nm: 575, masa: 290, idle: 600, red: 5200, dz: 'v8', cena: 21000, uklad: 'lancuch', krzywa: [[600, 400], [1600, 530], [2800, 575], [4800, 480], [5400, 330]] },
  zen:    { n: 'Turbina „Zenek"', km: 420, nm: 520, masa: 160, idle: 1500, red: 8800, dz: 'hybryda', cena: 42000, uklad: 'lancuch', krzywa: [[0, 430], [2500, 520], [5000, 510], [8000, 370], [9000, 290]] },
};
const S5 = [3.55, 1.95, 1.28, .94, .75], D5 = [3.78, 2.06, 1.32, .92, .69];
// fo = zwis przedni, prz = udział masy z przodu, sr = średnica felgi (cale), kol = kolor fabryczny, gc = prześwit progu
export const AUTA = {
  c5:      { n: 'Citroen C5 Kombi', rok: 2003, L: 4.756, W: 1.77, H: 1.511, wb: 2.75, fo: .95, track: 1.51, masa: 1480, prz: .61, naped: 'FWD', silnik: 'hdi20', biegi: [3.42, 1.78, 1.12, .8, .61], final: 4.06, R: .317, sr: 15, CdA: .69, hCG: .55, k: 21, hydro: true, cena: 6900, kol: '#7f93a6', opis: 'Kanapa na sferach. Rano wstaje, wieczorem klęka. Jak teść.' },
  prius:   { n: 'Toyota Prius II', rok: 2006, L: 4.45, W: 1.725, H: 1.49, wb: 2.7, fo: .865, track: 1.49, masa: 1300, prz: .6, naped: 'FWD', silnik: 'hyb15', biegi: [3.0], final: 4.1, cvt: true, R: .305, sr: 15, CdA: .59, hCG: .53, k: 23, cena: 12900, kol: '#c9d4d6', opis: 'Tak cichy, że piesi się obrażają. Milion na taksówce to dopiero rozgrzewka.' },
  rx8:     { n: 'Mazda RX-8', rok: 2004, L: 4.43, W: 1.77, H: 1.34, wb: 2.7, fo: .835, track: 1.5, masa: 1390, prz: .5, naped: 'RWD', silnik: 'wankel', biegi: [3.76, 2.27, 1.65, 1.19, 1, .84], final: 4.44, R: .327, sr: 18, CdA: .63, hCG: .46, k: 34, szpera: .4, cena: 17900, kol: '#b3221d', opis: 'Pije olej, pali benzynę, kręci jak suszarka. Kocha cię, dopóki nie zgasisz na zimnym.' },
  passat:  { n: 'Volkswagen Passat B5', rok: 2002, L: 4.703, W: 1.746, H: 1.462, wb: 2.703, fo: .965, track: 1.515, masa: 1410, prz: .6, naped: 'FWD', silnik: 'tdi130', biegi: D5, final: 3.39, R: .316, sr: 15, CdA: .6, hCG: .54, k: 24, cena: 9900, kol: '#39434c', opis: 'Igła. Od lekarza. Przebieg taki, jaki sobie pan życzy.' },
  mazda6:  { n: 'Mazda 6', rok: 2004, L: 4.68, W: 1.78, H: 1.435, wb: 2.675, fo: .96, track: 1.54, masa: 1365, prz: .61, naped: 'FWD', silnik: 'l23', biegi: [3.42, 1.84, 1.31, .97, .75], final: 4.1, R: .322, sr: 17, CdA: .62, hCG: .52, k: 28, cena: 9400, kol: '#24466e', opis: 'Prowadzi się pięknie. Rdzewieje jeszcze piękniej.' },
  p306:    { n: 'Peugeot 306', rok: 1998, L: 4.03, W: 1.689, H: 1.38, wb: 2.58, fo: .79, track: 1.45, masa: 1090, prz: .62, naped: 'FWD', silnik: 'xu18', biegi: S5, final: 4.06, R: .289, sr: 14, CdA: .6, hCG: .51, k: 23, cena: 2900, kol: '#1d5c4a', opis: 'Tylna belka skrzypi melodię, którą zna każdy mechanik.' },
  thalia:  { n: 'Renault Thalia I', rok: 2001, L: 4.15, W: 1.639, H: 1.437, wb: 2.472, fo: .745, track: 1.4, masa: 960, prz: .62, naped: 'FWD', silnik: 'k14', biegi: [3.73, 2.05, 1.39, 1.03, .8], final: 4.07, R: .284, sr: 14, CdA: .66, hCG: .53, k: 20, cena: 2600, kol: '#a9adb0', opis: 'Hatchback, któremu ktoś dokleił kuferek na niedzielę.' },
  yaris:   { n: 'Toyota Yaris I', rok: 2001, L: 3.615, W: 1.66, H: 1.5, wb: 2.37, fo: .7, track: 1.44, masa: 850, prz: .62, naped: 'FWD', silnik: 'vvti10', biegi: [3.55, 1.91, 1.31, 1.03, .86], final: 4.1, R: .281, sr: 14, CdA: .63, hCG: .54, k: 21, cena: 5200, kol: '#c4a12f', opis: 'Mały, wesoły i przeżyje nas wszystkich.' },
  golf:    { n: 'Volkswagen Golf IV', rok: 2001, L: 4.149, W: 1.735, H: 1.444, wb: 2.511, fo: .865, track: 1.51, masa: 1250, prz: .62, naped: 'FWD', silnik: 'tdi100', biegi: D5, final: 3.39, R: .307, sr: 15, CdA: .65, hCG: .53, k: 24, cena: 6500, kol: '#8b1f22', opis: 'Klasyk pod blok. Szyba kierowcy sama wpada w drzwi, w standardzie.' },
  m323f:   { n: 'Mazda 323F BG', rok: 1992, L: 4.26, W: 1.675, H: 1.335, wb: 2.5, fo: .87, track: 1.43, masa: 1050, prz: .62, naped: 'FWD', silnik: 'b6', biegi: [3.42, 1.84, 1.29, .92, .73], final: 4.1, R: .288, sr: 14, CdA: .6, hCG: .49, k: 23, cena: 3400, kol: '#b8322a', opis: 'Otwierane lampy. Mruga do dziewczyn, czasem jednym okiem, bo drugie nie działa.' },
  punto:   { n: 'Fiat Punto II', rok: 2001, L: 3.8, W: 1.66, H: 1.48, wb: 2.46, fo: .73, track: 1.4, masa: 880, prz: .63, naped: 'FWD', silnik: 'fire12', biegi: [3.91, 2.16, 1.48, 1.12, .9], final: 3.56, R: .281, sr: 14, CdA: .63, hCG: .54, k: 20, cena: 2400, kol: '#d98a1e', opis: 'Tryb City kręci kierownicą jednym palcem. Drugim trzymasz lusterko.' },
  maluch:  { n: 'Fiat 126p', rok: 1987, L: 3.054, W: 1.377, H: 1.335, wb: 1.84, fo: .59, track: 1.17, masa: 600, prz: .41, naped: 'RWD', tylny: true, dwoje: true, silnik: 'm652', biegi: [3.25, 2.07, 1.3, .87], final: 4.33, R: .262, sr: 12, CdA: .68, hCG: .47, k: 14, cena: 3900, kol: '#e6dcc0', opis: 'Kaszlak. Cztery osoby, przyczepa i wakacje w Bułgarii.' },
  polonez: { n: 'Polonez Caro', rok: 1993, L: 4.318, W: 1.65, H: 1.42, wb: 2.509, fo: .85, track: 1.38, masa: 1140, prz: .53, naped: 'RWD', silnik: 'gli16', biegi: [3.75, 2.13, 1.39, 1, .82], final: 4.1, R: .298, sr: 13, CdA: .7, hCG: .55, k: 20, cena: 3200, kol: '#5d1f2b', opis: 'Polska myśl techniczna. Myśl była, z techniką różnie.' },
  maybach: { n: 'Maybach 57', rok: 2004, L: 5.728, W: 1.98, H: 1.572, wb: 3.39, fo: .95, track: 1.68, masa: 2735, prz: .52, naped: 'RWD', silnik: 'v12', biegi: [3.59, 2.19, 1.41, 1, .83], final: 3.95, R: .37, sr: 19, CdA: .78, hCG: .58, k: 34, cena: 98000, kol: '#1a1d28', luks: true, opis: 'Kanapa większa niż salon. Szofer w komplecie, cierpliwość osobno.' },
  infiniti: { n: 'Infiniti G35', rok: 2005, L: 4.737, W: 1.752, H: 1.466, wb: 2.85, fo: .84, track: 1.52, masa: 1590, prz: .53, naped: 'RWD', silnik: 'v6', biegi: [3.79, 2.32, 1.62, 1.27, 1, .79], final: 3.5, R: .327, sr: 18, CdA: .6, hCG: .5, k: 32, cena: 24000, kol: '#5b6770', luks: true, opis: 'Szybka, cicha i obrażona na każdą rysę.' },
  karawan: { n: "Krążownik „Baronowa '66\"", rok: 1966, L: 5.42, W: 1.98, H: 1.4, wb: 3.02, fo: .9, track: 1.58, masa: 1850, prz: .54, naped: 'RWD', silnik: 'v8big', biegi: [2.9, 1.8, 1.22, 1], final: 3.1, R: .345, sr: 15, CdA: .92, hCG: .55, k: 24, cena: 68000, premium: true, kol: '#3a1430', opis: 'Śliwkowa Baronowa z kremowym dachem. Bagażnik większy niż kawalerka, a w nim wszystko na duchy usterek.' },
  zenek:   { n: 'ZENEK 3000', rok: 1989, L: 4.5, W: 1.88, H: 1.19, wb: 2.6, fo: .95, track: 1.56, masa: 1420, prz: .45, naped: 'RWD', dwoje: true, silnik: 'zen', biegi: [2.9, 1.9, 1.38, 1.05, .82, .66], final: 3.4, R: .325, sr: 17, CdA: .52, hCG: .42, k: 40, szpera: .5, cena: 120000, premium: true, kol: '#23484c', opis: 'Zautomatyzowany Elektroniczny Nadzorca Eksploatacji Kół. Gada. Głównie o przeglądach.' },
};
// Części tuningowe: poziomy 0 (seria) .. 3; ceny za poziom
export const CZESCI = {
  rozrzad:    { n: 'Rozrząd i wałki', ceny: [350, 1400, 3200], op: ['zwykły pasek', 'nowy zestaw z pompą', 'ostre wałki', 'wałki „diabeł"'] },
  dolot:      { n: 'Dolot', ceny: [250, 800, 1900], op: ['fabryczny filtr', 'stożek', 'zimny dolot', 'cztery przepustnice'] },
  wydech:     { n: 'Wydech', ceny: [300, 950, 2400], op: ['seria z rdzą', 'puszka po bigosie', 'przelot', 'tytan'] },
  ecu:        { n: 'Komputer', ceny: [500, 1500, 3500], op: ['mapa fabryczna', 'chip z bazaru', 'strojenie na hamowni', 'własna mapa'] },
  turbo:      { n: 'Doładowanie', ceny: [2800, 5500, 9800], op: ['bez zmian', 'turbo z rozbitka', 'duże turbo', 'suszarka z lotniska'] },
  skrzynia:   { n: 'Skrzynia i sprzęgło', ceny: [600, 1800, 4200], op: ['seria', 'nowe sprzęgło', 'krótkie przełożenia', 'sekwencja'] },
  szpera:     { n: 'Szpera', ceny: [900, 2200, 4000], op: ['otwarty dyfer', 'używana szpera', 'płytkowa', 'wyścigowa'] },
  hamulce:    { n: 'Hamulce', ceny: [300, 1100, 2800], op: ['seria', 'nowe klocki', 'nacinane tarcze', 'cztery tłoczki'] },
  zawieszenie:{ n: 'Zawieszenie', ceny: [450, 1300, 3000], op: ['seria', 'sprężyny −40', 'gwint', 'zawias torowy'] },
  opony:      { n: 'Opony', ceny: [400, 1200, 2600], op: ['miejskie', 'nowe miejskie', 'sportowe', 'półslicki'] },
  nitro:      { n: 'Podtlenek', ceny: [1500, 2800, 4600], op: ['brak', 'butla 2 s', 'butla 4 s', 'butla 6 s'] },
};
export const ODCHUDZ = { // kg, które można wyrzucić z auta
  tylna: { n: 'Tylna kanapa', kg: 28 }, pasazer: { n: 'Fotel pasażera', kg: 18 }, wygluszenie: { n: 'Wygłuszenie i dywany', kg: 32 },
  zapas: { n: 'Koło zapasowe i lewarek', kg: 21 }, klima: { n: 'Klima i nagrzewnica', kg: 24 }, radio: { n: 'Radio z tubą', kg: 14 },
};
export const PANELE = { maska: { n: 'Maska', kg: 17, cena: 260 }, klapa: { n: 'Klapa bagażnika', kg: 16, cena: 260 }, zderzakP: { n: 'Zderzak przedni', kg: 8, cena: 180 }, zderzakT: { n: 'Zderzak tylny', kg: 8, cena: 170 },
  drzwiLP: { n: 'Drzwi lewe przednie', kg: 26, cena: 240 }, drzwiPP: { n: 'Drzwi prawe przednie', kg: 26, cena: 240 }, drzwiLT: { n: 'Drzwi lewe tylne', kg: 23, cena: 210 }, drzwiPT: { n: 'Drzwi prawe tylne', kg: 23, cena: 210 },
  blotnikL: { n: 'Błotnik lewy', kg: 5, cena: 130 }, blotnikP: { n: 'Błotnik prawy', kg: 5, cena: 130 } };
export const FELGI = ['Stalowe z kołpakiem', 'Pięć ramion', 'Wieloszprychowe', 'Siatka', 'Szpilki turbo', 'Ośmioramienne retro'];

/* stan auta (zapisywany) – nowy egzemplarz */
export function noweAuto(typ, o = {}) {
  const A = AUTA[typ];
  return { id: Math.random().toString(36).slice(2, 9), typ, kolor: o.kolor || A.kol, silnik: A.silnik, czesci: {}, felga: o.felga ?? 0, kolorFelgi: '#c8ccd0', spoiler: 0, neon: null, paski: 0, szyby: 0, obniz: 0,
    stan: { silnik: .9, rozrzad: .8, olej: .8, hamulce: .8, zawieszenie: .8, akumulator: .9, wycieraczki: .7, chlodnica: 1 },
    kola: [0, 1, 2, 3].map(() => ({ jest: true, cis: 2.2, bieznik: .8, dokr: 1 })), panele: Object.fromEntries(Object.keys(PANELE).filter(k => !(A.dwoje && /T$/.test(k) && k.startsWith('drzwi'))).map(k => [k, { jest: true, stan: 1, luz: false }])),
    wgn: [], wywalone: {}, brud: .08, przebieg: 180000, ...o };
}
/* stan auta -> spec dla fizyki + liczby do pokazania */
export function policz(a) {
  const A = AUTA[a.typ], S = SILNIKI[a.silnik], c = k => a.czesci[k] || 0, seria = SILNIKI[A.silnik], st = a.stan;
  const zdr = (.55 + .45 * st.silnik) * (.75 + .25 * Math.min(1, st.rozrzad * 2)) * (.9 + .1 * st.olej);
  const m = zdr * (1 + [0, .02, .08, .14][c('rozrzad')] + [0, .02, .05, .09][c('dolot')] + [0, .02, .06, .1][c('wydech')] + [0, .05, .11, .17][c('ecu')] * (S.turbo ? 1.4 : 1)) * (1 + [0, .28, .55, .9][c('turbo')] * (S.turbo ? .6 : 1));
  const gora = [0, 0, .06, .12][c('rozrzad')], krzywa = S.krzywa.map(([o, n]) => [o, n * m * (1 + gora * (o / S.red - .5))]);
  let masa = A.masa - seria.masa + S.masa + c('turbo') * 6 + (c('nitro') ? 12 : 0) + (a.spoiler ? 6 : 0);
  for (const k in a.wywalone) if (a.wywalone[k]) masa -= ODCHUDZ[k].kg;
  for (const k in a.panele) if (!a.panele[k].jest) masa -= PANELE[k].kg; else if (a.panele[k].wegiel) masa -= PANELE[k].kg * .55;
  if (a.szyby) masa -= 19;
  if (a.rama) masa *= a.ramaM;
  const km = Math.max(...krzywa.map(([o, n]) => o * n / 7024)), nm = Math.max(...krzywa.map(q => q[1]));
  const biez = a.kola.reduce((s, k) => s + k.bieznik, 0) / 4, mu = (.86 + .12 * Math.min(1, biez * 1.6)) * [1, 1.06, 1.2, 1.36][c('opony')];
  const k = A.k * 1000 * [1, 1.15, 1.4, 1.75][c('zawieszenie')] * (.75 + .25 * st.zawieszenie) * (a.rama ? a.ramaS : 1), nar = masa / 4;
  const krot = c('skrzynia') >= 2 ? 1.08 : 1;
  const spec = { masa, wb: A.wb, track: A.track, L: A.L, W: A.W, H: A.H, fo: A.fo, hCG: A.hCG - [0, .02, .035, .05][c('zawieszenie')], przod: A.prz, R: A.R, naped: A.naped, krzywa, idle: S.idle, redline: S.red * (1 + gora * .5),
    biegi: A.biegi, wsteczny: 3.4, final: A.final * krot * dopasuj(S, seria), cvt: !!A.cvt, tBiegu: [.42, .34, .24, .09][c('skrzynia')], hamulec: masa * 9.81 * A.R * [.98, 1.08, 1.25, 1.42][c('hamulce')] * (.55 + .45 * st.hamulce), abs: A.rok > 1999 || c('hamulce') > 1, mu,
    zaw: { k, c: 2 * .34 * Math.sqrt(k * nar) * (.35 + .65 * st.zawieszenie) * (1 + .25 * c('zawieszenie')), arb: k * [.35, .5, .75, 1][c('zawieszenie')], skok: .19 - .03 * c('zawieszenie') }, CdA: A.CdA, docisk: [0, .35, .7, 1.2][a.spoiler] || 0, szpera: Math.max(A.szpera || 0, [0, .4, .7, .9][c('szpera')]), turbo: Math.max(S.turbo || 0, [0, .6, .75, .9][c('turbo')]),
    cisnienie: a.kola.map(q => q.cis), dokrecenie: a.kola.map(q => q.dokr), automat: true, zapasNitro: [0, 2, 4, 6][c('nitro')], hydro: !!A.hydro, chlodnica: st.chlodnica };
  const mocKg = km / masa * 1000, klasa = Math.round(Math.min(999, 40 + mocKg * 2.1 + (mu - .86) * 330 + c('hamulce') * 9 + c('zawieszenie') * 12 + c('skrzynia') * 8));
  return { spec, km: Math.round(km), nm: Math.round(nm), masa: Math.round(masa), klasa, dz: S.dz };
}
const dopasuj = (S, s) => Math.min(1.9, Math.max(.62, S.red / s.red)) ** .85; // po podmianie silnika dyfer pasuje do nowych obrotów
export function wartosc(a) {
  const A = AUTA[a.typ], st = a.stan, sr = Object.values(st).reduce((s, x) => s + x, 0) / 8, pan = Object.values(a.panele).reduce((s, p) => s + (p.jest ? p.stan : 0), 0) / Object.keys(a.panele).length;
  let w = A.cena * (.25 + .45 * sr + .3 * pan) * (1 - Math.min(.25, a.wgn.length * .02)); for (const k in a.czesci) for (let i = 0; i < a.czesci[k]; i++) w += CZESCI[k].ceny[i] * .5;
  w += (SILNIKI[a.silnik].cena - SILNIKI[A.silnik].cena) * .55; for (const k in a.wywalone) if (a.wywalone[k]) w -= 120; if (a.kola.some(k => !k.jest)) w -= 400; if (a.spaw2) w *= .55; if (a.licznik) w *= .84; if (a.szpachla) w *= .9;
  return Math.max(300, Math.round(w / 50) * 50);
}
