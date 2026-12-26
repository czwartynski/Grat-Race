// Początek kampanii: jeden budżet na gruza, lokal i narzędzia, a potem droga z gruza do perełki. Bez DOM.
import * as g from './gra.js';
import { noweAuto } from './dane.js';
export const BUDZET = 7500;
/* braki: czego trzeba, żeby silnik zagadał */
export const GRUZY = {
  maluch: { n: 'Maluch spod jabłoni', cena: 900, opis: 'Rosło na nim drzewko. Drzewko poszło, korzenie zostały.', kolor: '#b8a13a', brak: ['akumulator', 'kolo', 'podloga'], bez: ['zderzakP'], s: .3 },
  trabant: { n: 'Trabant ze stodoły', cena: 1100, opis: 'Kury zgodziły się wyprowadzić po długich negocjacjach.', kolor: '#8fb0a0', brak: ['akumulator', 'podloga', 'opony'], bez: ['klapa'], s: .34 },
  syrena: { n: 'Syrena po dziadku', cena: 1900, opis: 'Dziadek mówił, że jeździ. Dziadek mówił różne rzeczy.', kolor: '#9a4a3a', brak: ['akumulator', 'podloga', 'bak'], bez: [], s: .4 },
  polonez: { n: 'Polonez z krzaków', cena: 1500, opis: 'Krzaki rosną w nim, na nim i pod nim. Bagażnik zajęty przez jeża.', kolor: '#7a3030', brak: ['akumulator', 'olej', 'podloga'], bez: ['zderzakT', 'drzwiLT'], s: .36 },
};
export const LOKALE = [{ n: 'Szopa z charakterem', cena: 400, opis: 'Dach przecieka tylko, gdy pada.', p: 1 }, { n: 'Szopa po remoncie', cena: 1500, opis: 'Dwa plakaty, kwiatek i szyld. Klienci chętniej wchodzą.', p: 1, rep: .25, dek: 1 }, { n: 'Mały warsztat z kanałem', cena: 4600, opis: 'Poziom drugi od pierwszego dnia. Na resztę zostaną drobne.', p: 2 }];
export const NARZEDZIA = [{ n: 'Skrzynka po dziadku', cena: 0, opis: 'Klucz 13, młotek i śrubokręt do wszystkiego.' }, { n: 'Porządny zestaw i miernik', cena: 1300, opis: 'Klucz dynamometryczny, multimetr i miernik lakieru w komplecie.', s: ['miernik', 'dynamo', 'multimetr'] }, { n: 'Klucz udarowy na wypasie', cena: 3200, opis: 'Wszystko trwa o jedną czwartą krócej.', s: ['udar', 'dynamo'] }];
export const koszt = w => GRUZY[w.auto].cena + LOKALE[w.lokal].cena + NARZEDZIA[w.narz].cena;
/* ile kosztują części, żeby auto w ogóle odpaliło */
export const rozruch = t => GRUZY[t].brak.reduce((s, co) => s + (co === 'podloga' ? 0 : g.koszt(co, 'sztuka')), 0);
export function wrak(t) {
  const Q = GRUZY[t], a = noweAuto(t, { nazwa: Q.n, kolor: Q.kolor, brud: .95, przebieg: 240000 + Math.random() * 160000 | 0 }), los = (p, q) => p + Math.random() * (q - p); for (const k in a.stan) a.stan[k] = los(Q.s - .08, Q.s + .16);
  for (const n in a.panele) a.panele[n].stan = los(.3, .6); for (const n of Q.bez) if (a.panele[n]) a.panele[n].jest = false; a.kola.forEach(k => { k.bieznik = Q.brak.includes('opony') ? .1 : .4; k.dokr = .75; k.cis = 2; }); a.podl = .15; if (t !== 'syrena') a.prog = .2; if (Q.brak.includes('kolo')) a.kola[2].jest = false; if (Q.brak.includes('akumulator')) a.stan.akumulator = .04; if (Q.brak.includes('olej')) a.stan.olej = .05; if (Q.brak.includes('bak')) { a.bak = 'woda'; a.bakWie = true; } a.milczy = Q.brak.filter(c => c !== 'opony' && c !== 'podloga'); a.gruz = 1; return a;
}
export function zacznij(w) {
  const G = g.G, L = LOKALE[w.lokal]; G.kasa = BUDZET - koszt(w); G.auta = [wrak(w.auto)]; G.akt = 0; G.siec[0].poziom = L.p; if (L.rep) G.rep += L.rep; for (const s of NARZEDZIA[w.narz].s || []) (G.sprzet ||= {})[s] = true; G.nsp = 1; G.flagi.gruz = w.auto; g.zapisz();
}
/* czego jeszcze brakuje do pierwszego odpalenia */
export const brakuje = a => (a.milczy || []).filter(co => g.diagnoza(a).some(r => r.co === co));
export const milczy = a => !!a.milczy?.length;
export function odpal(a) { const b = brakuje(a); if (b.length) return { ok: false, b }; delete a.milczy; g.rep(.12); g.zapisz(); return { ok: true }; }
/* 0..1: ile z gruza zrobiła się perełka */
export function perelka(a) { const s = Object.values(a.stan), p = Object.values(a.panele), sr = L => L.reduce((x, y) => x + y, 0) / L.length; return Math.min(1, sr(s) * .35 + sr(p.map(q => q.jest ? q.stan : 0)) * .25 + (1 - (a.brud || 0)) * .05 + (a.podl ?? 1) * .1 + (a.odb?.kon ? .25 * a.odb.ocena : (a.odb?.etap || 0) * .03)); }
/* gdy gruz jest już perełką: Mietek oddaje swoją Cytrynę */
export function nagroda(a) { if (!a.gruz || g.G.flagi.perelka || perelka(a) < .85) return false; g.G.flagi.perelka = 1; const c = g.cytryna(); g.G.auta.push(c); g.rep(.2); g.zapisz(); return true; }
