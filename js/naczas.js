// Naprawy na czas: klient ma minutę. Negocjacje o czas, odjazd niedokończonym autem i skutki. Bez DOM. z.pilne = {id, sek}.
import * as g from './gra.js';
import * as KON from './kontrakty.js';
const los = a => a[Math.random() * a.length | 0], kl = (x, a, b) => Math.min(b, Math.max(a, x));
export const PILNE = { pociag: { n: 'Pociąg za chwilę', t: 'Pociąg mam za trzy minuty, dworzec za dwie. Reszta jest Pana.' }, slub: { n: 'Kolumna weselna czeka', t: 'Panna młoda siedzi z tyłu i liczy na głos.' }, pit: { n: 'Pit stop', t: 'Wyścig trwa! Minuta i musimy wrócić na tor!' }, pizza: { n: 'Pizza stygnie', t: 'Mam dwanaście pizz i minutę. Potem to już zapiekanki.' }, mecz: { n: 'Zaraz mecz', t: 'Pierwszy gwizdek za chwilę. Bez ciśnienia, ale proszę szybko.' } };
const SZYBKIE = ['kolo', 'opony', 'cisnienie', 'wezyk', 'swiece', 'hamulce', 'filtr_pow', 'reflektor', 'wycieraczki', 'pasek', 'olej', 'akumulator'];
export function oznacz(z) { const r = z.rob.find(r => SZYBKIE.includes(r.co)); if (!r || g.G.dzien < 2 || Math.random() > .3) return z; z.rob = [r]; z.ukr = []; z.tryb = 'pilne'; r.sm = null; r.wie = true; z.pilne = { id: los(Object.keys(PILNE)), sek: 60 }; z.cena = Math.round((g.ROBOTY[r.co].cz * 1.2 * g.mnozCz(z.a) + g.ROBOTY[r.co].rob * g.marza(r.co) * 1.6) * g.G.siec[0].ceny / 10) * 10; z.mowi = PILNE[z.pilne.id].t; z.do = g.G.dzien * 24 + g.G.godz + 3; return z; }
export const szansaN = z => kl(.4 + g.cechyKl(z.k).cierp * .3 + g.sympatia(z.k) * .3 - (z.pilne.neg || 0) * .22, .08, .92);
/* zgoda: 30 sekund za rachunek niższy o jedną czwartą; odmowa: klient odjeżdża */
export function negocjuj(z) { const ok = Math.random() < szansaN(z); z.pilne.neg = (z.pilne.neg || 0) + 1; if (ok) z.cena = Math.round(z.cena * .75 / 10) * 10; g.zapisz(); return ok ? 30 : 0; }
export const napiwek = (z, zost) => Math.round(z.cena * .6 * kl(zost / 60, 0, 1) / 5) * 5;
const WAGA = { hamulce: 3, wezyk: 3, kolo: 3, opony: 2, reflektor: 2, cisnienie: 1.5, wycieraczki: 1.5 };
const SKUTKI = {
  nic: ['Dojechał, zdążył i nawet nie zauważył. Świat bywa łaskawy.', 'Auto jedzie. Wbrew instrukcji, ale jedzie.'],
  laweta: ['Dojechał do drugiego ronda. Reszta trasy odbyła się na lawecie.', 'Auto stanęło na środku mostu i odmówiło zeznań. Wraca na lawecie.'],
  kolo: ['Koło wyprzedziło kierowcę na prostej i pierwsze dotarło na dworzec. Nikomu nic się nie stało, tylko kosz na śmieci jest w szoku.', 'Kawałek auta skręcił w lewo, reszta pojechała prosto. Wszyscy cali, krzak trochę mniej.'],
  gazeta: ['W „Głosie Blachowic” jest zdjęcie auta w fontannie. Kierowca suchy i cały, a nazwa warsztatu wyszła bardzo ostro.', 'Auto zatrzymało się na stoisku z arbuzami. Nikt nie ucierpiał poza arbuzami. Podpis pod zdjęciem jest nasz.'],
};
export function odjazd(z) {
  const G = g.G, r = z.rob[0], w = WAGA[r.co] || 1, x = Math.random(), k = x < .62 - w * .11 ? 'nic' : x < .8 - w * .03 ? 'laweta' : x < .92 && ['kolo', 'opony', 'hamulce'].includes(r.co) ? 'kolo' : 'gazeta', t = los(SKUTKI[k]); G.zlec = G.zlec.filter(q => q !== z); let zwrot = 0; if (k !== 'nic') { zwrot = Math.round((60 + w * 70) / 10) * 10; g.kasa(-zwrot, 'Zadośćuczynienie'); g.rep(k === 'gazeta' ? -.14 : -.07); G.wiesci.push(`Kronika drogowa: ${t}`); G.wpadka = t; } else g.rep(-.02);
  if (k === 'laweta') (G.wroci ||= []).push({ dz: G.dzien + 1, k: z.k, a: z.a, co: r.co, panel: r.panel }); g.zapisz(); return { k, t, zwrot };
}
/* pośpiech: słabo zrobione koło czy hamulec wraca */
export function pospiech(z, j) { if (j < .55 && WAGA[z.rob[0].co]) (g.G.wroci ||= []).push({ dz: g.G.dzien + 1, k: z.k, a: z.a, co: z.rob[0].co }); }
export const TRIO = {
  start: ['Minuta? W minutę zjadłem kiedyś obiad i zmieniłem poglądy! Ruszać się!', 'Uwielbiam to! Trzymam stoper! Odwrotnie, ale trzymam!', 'Minuta to za mało, żeby wybrać właściwy klucz. Nie mogę na to patrzeć.'],
  targ: ['Targujesz się o czas? Trzeba było targować się o większy młotek!', 'Trzydzieści sekund! W tyle potrafię się rozbić dwa razy!', 'Nareszcie ktoś prosi o więcej czasu. Ja poprosiłbym o wtorek.'],
  ok: ['To było szybkie, głośne i niemal profesjonalne. Jestem poruszony!', 'Zdążył! Zdążył! Czy mogę go przytulić?', 'Szybko i śruby są równo. Muszę usiąść.'],
  nic: ['Nic się nie stało! Czyli instrukcje są zbędne. Zawsze to mówiłem!', 'Dojechał! Połowa śrub, cały kierowca! Fantastycznie!', 'Statystycznie to nie powinno było się udać. Zapiszę to i będę się martwił.'],
  zle: ['To nie jest wpadka. To jest rozbiórka z rozmachem! Kamera, powtórka!', 'Też tak kiedyś jechałem! Trzy razy! W tym tygodniu!', 'Mówiłem o kolejności. Nikt nie słucha. Teraz słucha krzak.'],
};
export const trio = k => { const i = Math.random() * 3 | 0; return { ...KON.TRIO[i], t: TRIO[k][i] }; };
