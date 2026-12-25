// Relacje z rywalami i zazdrość o rozgłos. Bez DOM. Stan w G.ryw[i]: zly (świeże urazy 0..3), przyj (przyjaźń 0..45), pow (ostatni powód), pog (dzień rozmowy).
import * as g from './gra.js';
const kl = (x, a, b) => Math.min(b, Math.max(a, x)), los = a => a[Math.random() * a.length | 0];
const CHAR = [.12, .4, .45, .32];   // skłonność do zazdrości: Krzysztof prawie wcale
export const zazdrosc = i => Math.round((g.G.slawa || 0) * CHAR[i]);
export const relacja = i => { const r = g.G.ryw[i]; return Math.round(kl((i ? 56 : 44 + g.G.szac * .3) + (r.przyj || 0) - (r.zly || 0) * 20 - zazdrosc(i), 0, 100)); };
export const nazwaRel = v => v >= 78 ? 'przyjaźń' : v >= 58 ? 'szacunek' : v >= 40 ? 'chłodno' : v >= 20 ? 'zazdrość i dąsy' : 'wojna';
export function powod(i) { const r = g.G.ryw[i], z = zazdrosc(i); if ((r.zly || 0) > .35) return r.pow || 'Pamięta Ci ostatniego psikusa.'; if (z > 14 && z > (r.przyj || 0)) return 'Zazdrości Ci kolejki aut z całej okolicy.'; if ((r.przyj || 0) > 12) return r.mile || 'Dobrze wspomina ostatnie spotkanie.'; return i ? 'Obserwuje Cię zza firanki.' : 'Ocenia ludzi po równo dokręconych śrubach.'; }
/* szansa na nocny sabotaż od rywala; Krzysztof nie robi psikusów */
export const ryzyko = i => i === 0 ? 0 : kl(.02 + (100 - relacja(i)) / 100 * .13 + (g.G.ryw[i].zly || 0) * .05, .01, .32);
export const uraz = (i, t) => { if (g.G.ryw[i]) g.G.ryw[i].pow = t; };
export const GESTY = {
  kawa: { n: 'Zaproś na kawę', opis: 'Ekspres, drożdżówka i rozmowa o niczym.', cena: 30, h: .5, lubi: 3 },
  pomoc: { n: 'Pomóż przy naprawie', opis: 'Dwie godziny pod cudzym autem, za darmo.', cena: 0, h: 2, lubi: 0 },
  klient: { n: 'Oddaj klienta', opis: 'Ostatnie auto z Twojej kolejki jedzie do rywala.', cena: 0, h: 0, lubi: 1 },
  prezent: { n: 'Przeproś z prezentem', opis: 'Kosz delikatesów i dwa zdania bez „ale”.', cena: 180, h: .25, lubi: 2 },
};
const wolny = () => [...g.G.zlec].reverse().find(z => !z.rob.some(r => r.zrobione));
export function mozna(i, k) { const D = GESTY[k]; if (g.G.ryw[i].pog === g.G.dzien) return 'Dziś już rozmawialiście'; if (!g.stac(D.cena)) return 'Za mało pieniędzy'; if (g.G.godz + D.h > 22) return 'Za późno'; if (k === 'klient' && !wolny()) return 'Brak wolnego zlecenia'; return null; }
export const szansaG = (i, k) => kl(.55 + (GESTY[k].lubi === i ? .28 : 0) - (g.G.ryw[i].zly || 0) * (k === 'prezent' ? .02 : .12), .15, .95);
const TAK = { kawa: ['kawa wypita, drożdżówka podzielona. Pada zdanie „Może nie jesteś taki zły”.', 'po drugiej kawie pokazuje zdjęcia pierwszego auta.'], pomoc: ['śruba puściła, atmosfera też.', 'podaje klucz bez proszenia. To znak pokoju.'], klient: ['przyjmuje klienta i mruczy coś, co brzmi jak „dziękuję”.', 'odwdzięczy się. Kiedyś. Podobno.'], prezent: ['bierze kosz i od razu otwiera ogórki. Przeprosiny przyjęte.', 'kiwa głową. Pasztet załatwił resztę.'] };
const NIE = { kawa: ['nie ma czasu, bo właśnie patrzy w ścianę.', 'mówi, że pije tylko herbatę. Od dziś.'], pomoc: ['woli, żeby nikt nie widział, jak tu się naprawia.', 'chowa klucze i zamyka bramę.'], klient: ['wietrzy podstęp i sprawdza klienta latarką.', 'pyta, co z tym autem jest nie tak.'], prezent: ['odsyła kosz. Bez ogórków.', 'liczy, ile było „ale”. Były dwa.'] };
export function gest(i, k) {
  if (mozna(i, k)) return null; const G = g.G, r = G.ryw[i], D = GESTY[k], ok = Math.random() < szansaG(i, k), n = g.RYW[i].ksywa; r.pog = G.dzien; if (D.cena) g.kasa(-D.cena, D.n + ': ' + n); if (k === 'klient') { const z = wolny(); G.zlec = G.zlec.filter(q => q !== z); r.kasa += z.cena * .5; } if (D.h) g.czasPracy(D.h);
  const p = relacja(i); if (ok) { r.przyj = kl((r.przyj || 0) + (D.lubi === i ? 13 : 8), 0, 45); r.zly = (r.zly || 0) * (k === 'prezent' ? .35 : .7); r.mile = { kawa: 'Dobrze wspomina wspólną kawę.', pomoc: 'Pamięta, że leżałeś pod tym samym autem.', klient: 'Docenia oddanego klienta.', prezent: 'Przyjął przeprosiny i ogórki.' }[k]; if (i === 0) G.szac = kl(G.szac + 3, 0, 100); } else r.przyj = kl((r.przyj || 0) - 2, 0, 45);
  g.zapisz(); return { ok, zm: relacja(i) - p, t: `${n} ${los((ok ? TAK : NIE)[k])}` };
}
/* co noc: przyjaźń powoli stygnie, a zazdrosny rywal opowiada o nas w gazecie */
const PLOTKI = ['liczy auta pod Twoją bramą i twierdzi, że to statyści.', 'mówi, że Twoje kolejki są sztuczne, a jego naturalnie krótkie.', 'pyta w radiu, czy popularność nie szkodzi na uszczelki.', 'kupuje lornetkę. Do ptaków, oczywiście.', 'ogłasza, że sławę też się da naprawić. Od ręki.'];
export function noca() { const G = g.G; G.ryw.forEach((r, i) => { r.przyj = Math.max(0, (r.przyj || 0) - .35); if (i && zazdrosc(i) > 16 && relacja(i) < 45 && Math.random() < .12) G.wiesci.push(`${g.RYW[i].ksywa} ${los(PLOTKI)}`); }); }
export const OKOLICE = ['Rdzawka Dolna', 'Olejniki', 'Stare Blachy', 'Gumowice', 'Wielkie Tłoki', 'Sprężynów', 'Kolonia Korbowa'];
