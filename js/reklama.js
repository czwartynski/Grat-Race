// Reklama w radiu i telewizji. Bez DOM. Stan: G.spoty = { radio: { s, do, b, w }, tv: … , ost: { radio: dzień końca } }.
// Kampania podnosi ruch pod bramą (gra.ruch) i liczbę klientów wszystkich warsztatów (gra.prognoza).
import * as g from './gra.js';
export const MEDIA = {
  radio: { n: 'Spot w radiu', st: 'Radio Blacha', cena: 700, dni: 3, b: .25, sl: 1, opis: 'Leci między prognozą pogody a disco polo.' },
  tv: { n: 'Spot w telewizji', st: 'TV Blachowice', cena: 4200, dni: 5, b: .6, sl: 4, opis: 'Pół miasta ogląda, drugie pół słyszy przez ścianę.' },
};
/* hit, klapa: szanse; reszta to zwykły, porządny spot */
export const GLOSY = {
  mietek: { n: 'Pan Mietek', hit: .15, klapa: .1, opis: 'Swojsko i szczerze. Czasem aż za szczerze.' },
  klakson: { n: 'Klakson', i: 0, hit: .4, klapa: .35, opis: 'Krzyczy. Wielki hit albo wielka klapa.' },
  chomik: { n: 'Chomik', i: 1, hit: .28, klapa: .18, opis: 'Śmieszny, choć bywa, że zapomni, co reklamuje.' },
  majowy: { n: 'Majowy', i: 2, hit: .06, klapa: 0, opis: 'Spokojnie i pewnie. Klapy nie będzie.' },
};
export const SPOTY = {
  radio: {
    mietek: 'Puka? Stuka? Kapie? Przyjeżdżaj. Kawa jest, klucze są, dziesiątka się szuka.',
    klakson: 'Uwaga, kierowcy! Twoje auto wydaje dziwne dźwięki? Zagłusz je! Albo przyjedź do nas, naprawimy szybciej, niż zdążysz się wystraszyć!',
    chomik: 'Dzień dobry! Mam przeczytać reklamę, ale zjadłem na niej kanapkę! Widać tylko słowo „hamulce”! Bardzo dobre hamulce, polecam!',
    majowy: 'Dzień dobry. To jest warsztat. Naprawiają tu auta. Byłem, sprawdziłem, wróciłem własnym samochodem.',
  },
  tv: {
    mietek: 'Dzień dobry państwu. Do kamery mam się uśmiechać, to się uśmiecham. Auto naprawimy, pies dopilnuje, a paragon damy bez proszenia.',
    klakson: 'Widzisz ten samochód? Wczoraj był wrakiem! Dziś też jest wrakiem, ale jakim szybkim! Przyjeżdżaj, zanim go rozbiję!',
    chomik: 'Kaskader zachorował, więc skaczę ja! Przez płonącą obręcz! Mama prosiła tylko, żebym nie zgubił czapki!',
    majowy: 'Producent prosił o wybuch. Odmówiłem. Zamiast tego pokażę państwu równo dokręcone koło. Proszę patrzeć. Piękne.',
  },
};
export const WYNIKI = {
  hit: { m: 1.5, n: 'Hit!', t: 'Całe miasto powtarza ten tekst. Nawet gołębie.' },
  ok: { m: 1, n: 'Dobry spot', t: 'Ludzie zapamiętali nazwę, a połowa nawet adres.' },
  klapa: { m: .45, n: 'Klapa.', t: 'Spot puszczono po północy, między horoskopem a szumem. Ktoś jednak nie spał.' },
};
/* czasem po spocie w telewizji: żart o kawie dla autora, najwyżej raz na 25 dni */
export const KAWA_TV = [
  ['klakson', 'Autor tej gry pije kawę szybciej, niż ja palę opony! Szanuję!'],
  ['chomik', 'Wypiłem autorowi kawę. Myślałem, że to olej. Smakowała jak olej!'],
  ['majowy', 'Ten program powstał dzięki kawie. Autora. Letniej. Sprawdziłem termometrem.'],
];
export const kawaTv = m => { if (m !== 'tv' || g.G.dzien < 6 || g.G.dzien < (g.G.kawaTv || 0) || Math.random() > .3) return null; g.G.kawaTv = g.G.dzien + 25; const [k, t] = KAWA_TV[Math.random() * 3 | 0]; return { g: k, t, i: GLOSY[k].i }; };
export const wszystkie = () => [...Object.values(SPOTY).flatMap(o => Object.entries(o).map(([k, t]) => ({ g: k, t }))), ...KAWA_TV.map(([k, t]) => ({ g: k, t }))];
const S = () => (g.G.spoty ||= {});
export const trwa = m => { const q = g.G.spoty?.[m]; return q && g.G.dzien < q.do ? { ...q, zost: q.do - g.G.dzien } : null; };
/* o ile więcej klientów, 0.25 = o ćwierć */
export const moc = () => Object.keys(MEDIA).reduce((s, m) => s + (trwa(m)?.b || 0), 0);
/* spot puszczany bez przerwy nudzi: przez cztery dni po kampanii następna w tym samym medium działa słabiej */
export const znudzeni = m => { const k = g.G.spoty?.[m]?.do; return k !== undefined && g.G.dzien < k + 4; };
export function zamow(m, kto) {
  const M = MEDIA[m], K = GLOSY[kto]; if (!M || !K || trwa(m) || !g.stac(M.cena)) return null;
  const x = Math.random(), w = x < K.hit ? 'hit' : x < K.hit + K.klapa ? 'klapa' : 'ok', b = Math.round(M.b * WYNIKI[w].m * (znudzeni(m) ? .7 : 1) * 100) / 100;
  g.kasa(-M.cena, 'Reklama: ' + M.st); S()[m] = { s: kto, do: g.G.dzien + M.dni, b, w }; g.G.slawa = Math.min(100, (g.G.slawa || 0) + M.sl * WYNIKI[w].m); g.zapisz(); return { ...S()[m], t: SPOTY[m][kto] };
}
/* wołane rano: co się skończyło */
export const koniec = () => Object.keys(MEDIA).filter(m => g.G.spoty?.[m]?.do === g.G.dzien).map(m => `${MEDIA[m].st}: Twój spot zszedł z anteny. Możesz zamówić następny.`);
