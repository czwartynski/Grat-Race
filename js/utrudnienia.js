// Większe zdarzenia dnia z własną zabawą: awaria prądu, Azor z kluczem, kontrola, cieknący dach, wejście na żywo, ekspres. Bez DOM.
// Stan: G.utr = { id, do: godzina bezwzględna, start }, G.utrB = ostatnio widziane.
import * as g from './gra.js';
const los = a => a[Math.random() * a.length | 0], teraz = () => g.G.dzien * 24 + g.G.godz;
export const UTR = {
  prad: { n: 'Ciemność!', od: 2, kto: 'mietek', t: 'Szefie, wysiadł prąd! Albo ktoś zgasił słońce, bo w kanale też ciemno!', opis: 'W warsztacie nie widać własnych rąk. Mietek świeci telefonem, telefon świeci resztką baterii.' },
  azor: { n: 'Azor zwinął dziesiątkę', od: 2, kto: 'mietek', t: 'Szefie! Azor ukradł klucz dziesiątkę i gdzieś go zakopał! Uśmiecha się, drań!', opis: 'Bez dziesiątki nie da się nic odkręcić. Azor siedzi pośrodku podwórka i patrzy w chmury.' },
  kontrola: { n: 'Kontrola!', od: 3, kto: 'starszy', imie: 'Inspektor Paragraf', t: 'Dzień dobry, inspektor Paragraf. Proszę się nie denerwować. Ja denerwuję się zawodowo.', opis: 'Ma teczkę, drugą teczkę na teczkę i spojrzenie, od którego prostują się śrubki.' },
  dach: { n: 'Dach cieknie', od: 3, kto: 'mietek', t: 'Szefie, pada! Na dworze już przestało, ale u nas dopiero się rozkręca!', opis: 'Woda kapie prosto na skrzynkę z narzędziami. W kącie stoi jedno wiadro.' },
  live: { n: 'Wchodzimy na żywo!', od: 4, kto: 'klakson', t: 'Jesteśmy NA ŻYWO! Za trzy godziny ma stąd wyjechać gotowe auto! Kraj patrzy!', opis: 'Kamera już kręci. Majowy trzyma mikrofon do góry nogami, a Chomik macha do babci.' },
  kawa: { n: 'Ekspres nie żyje', od: 4, kto: 'mietek', t: 'Szefie, ekspres do kawy odszedł. Ostatnie słowo brzmiało: pssst.', opis: 'Załoga stoi wokół z pustymi kubkami. Ktoś zapalił lampkę warsztatową.', gdy: () => g.G.prac.length > 0 },
};
export const T = {
  prad_ok: 'Jest prąd! I radio! I ten okropny kalendarz też znowu widać!', prad_zle: 'Teraz światło ma tylko sąsiad. I macha do nas.', prad_lat: 'Dobra, robimy przy latarce. Dwa razy przykręciłem własny rękaw.',
  azor_ok: 'Jest dziesiątka! Trochę pogryziona, ale to dodaje przyczepności!', azor_zle: 'Kupiłem nową dziesiątkę. Azor już na nią patrzy.',
  kon_ok: 'Porządek. Naprawdę porządek. Nie wiem, co mam teraz wpisać. Dawno tego nie robiłem.', kon_sr: 'Są uwagi. Małe, ale z pieczątką. Pieczątki akurat mam duże.', kon_zle: 'Zapisałem obie strony i zacząłem trzecią. Proszę o większy długopis.', kon_kawa: 'Sernik nie wpływa na ocenę. Proszę o drugi kawałek, żebym mógł się upewnić.', kon_sch: 'Ciekawe. Ten pies siedzi na rolce taśmy i bardzo się poci.',
  dach_ok: 'Sucho jak na pustyni! Tylko wiadro trzeba wylać. Nie tam, szefie!', dach_zle: 'Klucze pływają. Ten płaski nawet całkiem ładnie.',
  live_ok: ['WYJECHAŁO! Na żywo! Bez dymu! Kraj wstał z kanapy!', 'Babcia dzwoniła! Widziała! Pytała, kto to ten przystojny z tyłu!', 'Oglądalność wzrosła. Moje tętno też, ale już wraca.'], live_zle: ['Trzy godziny nadawaliśmy ZAMKNIĘTĄ MASKĘ! To nasz najdłuższy film!', 'Musiałem śpiewać, żeby widzowie nie uciekli! Uciekli szybciej!', 'Pokazaliśmy tablicę kontrolną. Zebrała dobre recenzje.'],
  kawa_ok: 'Działa! Pierwsza kawa smakuje olejem, ale druga już tylko trochę!', kawa_zle: 'Herbata też jest dobra. Tak sobie powtarzam i nadal nie wierzę.',
};
export const jest = id => { const u = g.G?.utr; return !!u && (!id || u.id === id) && teraz() < u.do; };
/* przy zgaszonym świetle robota trwa dłużej */
export const tempo = () => jest('prad') ? 1.5 : 1;
/* losowanie w środku dnia, co dwa, trzy dni */
export function losuj() {
  if (globalThis.bezZdarzen) return null; const G = g.G, t = teraz(); if (G.utr && t >= G.utr.do && G.utr.id !== 'live') G.utr = null; if (G.utr || G.dzien < 2 || G.godz < 9.6 || G.godz > 17 || t < (G.utrO ??= 24 * 2 + 10) || Math.random() > .4) return null;
  const B = G.utrB ||= [], L = Object.keys(UTR).filter(k => UTR[k].od <= G.dzien && (UTR[k].gdy?.() ?? true)), P = L.filter(k => !B.slice(-3).includes(k)), id = los(P.length ? P : L); B.push(id); if (B.length > 6) B.shift(); G.utrO = t + 40 + Math.random() * 28; if (id === 'prad') G.utr = { id, do: t + 5 }; return id;
}
export const koniec = () => { g.G.utr = null; g.zapisz(); };
/* na żywo: jedno oddane auto w trzy godziny */
export const zacznijLive = () => { g.G.utr = { id: 'live', do: teraz() + 3, start: g.G.flagi.zlec || 0 }; g.zapisz(); };
export function sprawdzLive() { const u = g.G.utr; if (u?.id !== 'live') return null; const ok = (g.G.flagi.zlec || 0) > u.start; if (!ok && teraz() < u.do) return null; const kasa = ok ? 300 + 200 * g.G.siec[0].poziom : 0; koniec(); if (ok) { g.kasa(kasa, 'Wejście na żywo'); g.G.slawa = Math.min(100, (g.G.slawa || 0) + 5); } else g.G.slawa = Math.max(0, (g.G.slawa || 0) - 2); g.zapisz(); return { ok, kasa }; }
/* kontrola patrzy na prawdziwy stan warsztatu */
export function protokol(jak) {
  const G = g.G, L = [['Taśma i trytytki', !G.zlec.some(z => z.rob.some(r => r.sposob === 'janusz')), 'W oddawanych autach czysto', 'Znaleziono taśmę w zawieszeniu'], ['Narzędzia', (G.pods || 0) > 0 || Object.keys(G.sprzet || {}).length > 1, 'Sprzęt jak należy', 'Podnośnik: cegły. Dwie'], ['Terminy', !G.zlec.some(z => !z.mech && g.zostalo(z) < 1.5), 'Nikt nie czeka za długo', 'Klient w kolejce zapuścił brodę'], ['Opinie', G.rep >= 2.4, 'Ludzie chwalą', 'Ludzie mówią różne rzeczy'], ['Azor', true, 'Pies uprzejmy, podał łapę', '']];
  let P = L.map(([n, ok, a, b]) => ({ n, ok, t: ok ? a : b })), zl = null; if (jak === 'kawa') { const z = P.find(p => !p.ok); if (z) { z.ok = true; z.t = 'Pominięto. Okruszki sernika na protokole'; } }
  if (jak === 'schowaj') { const z = P.filter(p => !p.ok); if (z.length && Math.random() < .5) z.forEach(p => { p.ok = true; p.t = 'Nic nie znaleziono. Azor siedzi bardzo sztywno'; }); else { zl = true; P.push({ n: 'Szczerość', ok: false, t: 'Coś wystaje spod psa' }); } }
  const zle = P.filter(p => !p.ok).length, kara = zle ? Math.round(zle * (90 + 45 * G.siec[0].poziom) / 10) * 10 : 0, nag = zle ? 0 : 200 + 100 * G.siec[0].poziom; if (kara) g.kasa(-kara, 'Kontrola: uwagi'); if (nag) g.kasa(nag, 'Kontrola: dyplom porządku'); g.rep(zle ? -.03 * zle : .15); g.zapisz(); return { P, zle, kara, nag, t: jak === 'kawa' ? T.kon_kawa : zl ? T.kon_sch : !zle ? T.kon_ok : zle < 3 ? T.kon_sr : T.kon_zle };
}
export const morale = d => { for (const l of g.G.siec) l.mor = Math.max(0, Math.min(1, (l.mor ?? .6) + d)); g.zapisz(); };
export const wszystkie = () => { const K = ['klakson', 'chomik', 'majowy'], W = Object.values(UTR).map(u => ({ g: u.kto, t: u.t })); for (const k in T) if (Array.isArray(T[k])) T[k].forEach((t, i) => W.push({ g: K[i], t })); else W.push({ g: k.startsWith('kon_') ? 'starszy' : 'mietek', t: T[k] }); return W; };
