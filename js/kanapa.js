// Kanapa trio: Klakson, Chomik i Majowy na ekranie oceniają postępy gracza i kłócą się na głos. SCENY i wybor() bez DOM, kanapa() rysuje.
// Kwestia: 'K:tekst' albo 'K!mina:tekst' (mina mówiącego, nazwy z portrety.js MINY). Własne teksty, bez cytatów i wulgaryzmów.
import * as g from './gra.js';
import { KTO } from './rozmowy.js';
import { TRIO } from './kontrakty.js';
export const SCENY = {
  start: { gdy: G => (G.flagi.zlec || 0) < 4, L: [
    ['K!radosc:Mamy nowy warsztat w programie! Blacha faluje, dach przecieka, IDEALNIE!', 'M!neutral:Policzyłem gaśnice. Wyszło mi zero. Zapisałem to na czerwono.', 'C!radosc:Ja policzyłem krzesła. Jedno. Pies na nim siedzi.', 'K!zlosc:Krzesła są dla tych, którzy nie jeżdżą!'],
    ['C!szok:Widziałem ten warsztat w nocy. Myślałem, że to kurnik z ambicjami.', 'K!radosc:Każda legenda zaczyna się w kurniku!', 'M!chytry:Znam trzy, które się w nim skończyły.'] ] },
  duzo: { gdy: G => (G.flagi.zlec || 0) >= 12, L: [
    ['M!radosc:Prowadzę statystykę napraw. Słupek urósł tak, że musiałem dokleić kartkę.', 'K!radosc:Słupki są do OMIJANIA!', 'C!smutek:Mów za siebie. Ja jeden mam w zderzaku.'],
    ['K!radosc:Ile aut już stąd wyjechało! I większość NA KOŁACH!', 'C!oszolomiony:Jedno wyjechało bokiem. Ale samo, z radości.', 'M!neutral:Potwierdzam. Machałem mu lizakiem.'] ] },
  seria: { gdy: G => (G.zab?.seria || 0) >= 4, L: [
    ['K!radosc:Naprawa za naprawą i ani jednej wpadki! To NUDNE! Brawo!', 'M!radosc:Dla mnie to najpiękniejszy serial od lat. Obejrzałem dwa razy.', 'C!chytry:Założyłem się, że coś wybuchnie. Szefie, nie zostawiaj mnie z tym zakładem.'] ] },
  wpadka: { gdy: G => G.rep < 1.9, L: [
    ['K!zlosc:Opinie mamy takie, że internet poprosił o przerwę!', 'M!smutek:Czytałem jedną. Miała gwiazdkę. Jedną. Wyglądała na zmęczoną.', 'C!radosc:Ale jaka szczera! Oprawię ją i powieszę w toalecie.'],
    ['C!szok:Klient wrócił do nas pieszo. Z kierownicą w ręku.', 'K!radosc:Przynajmniej kierownica TRZYMA SIĘ dobrze!', 'M!neutral:Proponuję dokręcać. Wszystko. Po dwa razy.'] ] },
  slawa: { gdy: G => G.rep > 3.8, L: [
    ['C!radosc:Klient powiedział, że czuł się u nas jak w sanatorium!', 'K!szok:Jak ŚMIE! To warsztat! Tu ma śmierdzieć przygodą!', 'M!radosc:Ja go rozumiem. Też tu wypoczywam. Przy kompresorze.'] ] },
  wygrane: { gdy: G => (G.wygr || 0) >= 2, L: [
    ['K!radosc:PUCHARY! Trzeba dobudować ścianę! Albo dwie!', 'M!neutral:Najpierw fundament. Potem ściana. Potem herbata.', 'C!chytry:Z jednego pucharu piłem zupę. Nie powiem z którego.'],
    ['K!radosc:Widzieliście ten finisz?! Płakałem! Spalinami!', 'C!oszolomiony:Ja widziałem głównie podsufitkę.', 'M!neutral:Zauważyłem użycie kierunkowskazu. Dałem za to dodatkowy punkt.'] ] },
  bezwyscigu: { gdy: G => G.dzien > 5 && !G.starty, L: [
    ['K!zlosc:Tyle dni i ANI JEDNEGO wyścigu?! Auto się zaraz ukorzeni!', 'M!radosc:Proszę nie słuchać. Najbezpieczniejszy wyścig to ten, na który się spóźnimy.', 'C!chytry:Widziałem już listek na wycieraczce.'] ] },
  szopa: { gdy: G => G.dzien > 6 && G.siec[0].poziom === 1, L: [
    ['C!radosc:Lubię tę szopę. Jak wieje, to gra na niej melodia.', 'K!zlosc:Rozbudowa! Większa brama! Większe WSZYSTKO!', 'M!neutral:Zacząłbym od podłogi. Obecna mnie wczoraj wciągnęła do kostek.'] ] },
  palac: { gdy: G => G.siec[0].poziom >= 3, L: [
    ['K!szok:Tu jest teraz tak elegancko, że wytarłem buty! JA!', 'C!oszolomiony:Ja zdjąłem. Teraz ich szukam.', 'M!radosc:Podłoga równa, światło równe, regał równy. Mogę tu zamieszkać?', 'K!zlosc:NIE!'] ] },
  siec: { gdy: G => G.siec.length > 1, L: [
    ['M!radosc:Drugi warsztat. Zrobiłem mapę z pinezkami i nitką.', 'C!smutek:Wiem. Zaplątałem się w nią o świcie.', 'K!radosc:Dziś dzielnica, jutro ŚWIAT! Pojutrze myjnia!'] ] },
  zaloga: { gdy: G => G.prac.length > 0, L: [
    ['C!radosc:Mechanicy opowiedzieli mi żart. Nie zrozumiałem, ale śmiałem się najgłośniej.', 'M!neutral:To nie był żart. To była lista braków.', 'K!radosc:NAJLEPSZE żarty mają numery katalogowe!'] ] },
  bieda: { gdy: G => G.kasa < 350, L: [
    ['M!smutek:Zajrzałem do kasy. Kasa zajrzała do mnie. Obie strony były zawiedzione.', 'C!radosc:Znalazłem tam guzik! Ładny! Z czterema dziurkami!', 'K!zlosc:Sprzedać guzik! Kupić TURBINĘ!'] ] },
  bogato: { gdy: G => G.kasa > 25000, L: [
    ['K!radosc:Kasa się nie domyka! WYDAĆ! Natychmiast! Na coś głośnego!', 'M!neutral:Ja bym odłożył. Potem jeszcze raz odłożył. Potem usiadł obok.', 'C!chytry:A ja bym kupił kucyka. Z hakiem holowniczym.'] ] },
  szkoda: { gdy: G => G.flagi.szkJ > (G.flagi.szkJkan || 0), po: G => { G.flagi.szkJkan = G.flagi.szkJ; }, L: [
    ['K!radosc:Jazda próbna autem klienta zakończona SUKCESEM! Słup też był próbny!', 'M!zlosc:Klient oddał auto z jednym stukiem. Dostał cały zestaw.', 'C!chytry:Powiedzmy mu, że to edycja kolekcjonerska.'] ] },
  zawsze: { gdy: () => true, L: [
    ['C!radosc:Dziś rano Azor sam otworzył bramę i przyjął klienta.', 'M!neutral:I wystawił rachunek. Uczciwy. Trochę obśliniony.', 'K!szok:PODWYŻKA dla psa!'],
    ['K!zlosc:Kto schował mój młotek numer pięć?!', 'M!neutral:Ja. Od piątku nic się nie zepsuło.', 'C!smutek:Od piątku nie mam czym otwierać konserw.'],
    ['M!chytry:Mam propozycję na dziś. Jedziemy wolno, dokręcamy mocno, wracamy przed kolacją.', 'K!szok:To najstraszniejsze zdanie, jakie słyszałem!', 'C!radosc:Mnie przekonała kolacja.'],
    ['C!oszolomiony:Śniło mi się, że byłem gaźnikiem.', 'K!radosc:I JAK?!', 'C!smutek:Mokro.', 'M!neutral:Prosiłem, żeby nie jeść pierogów na noc.'],
    ['K!radosc:Mój ranking na dziś: moc, hałas, moc, kanapka, moc!', 'M!neutral:Hamulców na liście brak.', 'K!zlosc:Bo hamulce to TCHÓRZOSTWO w płynie!', 'C!chytry:Kanapka czwarta? Ktoś tu dojrzewa.'],
    ['M!smutek:Mieszkańcy pytali, czy możemy być ciszej.', 'K!szok:CO?! NIE SŁYSZĘ!', 'M!neutral:Właśnie o tym mówili.', 'C!radosc:Ja im odpisałem. Klaksonem.'] ] },
};
export const wszystkie = () => Object.values(SCENY).flatMap(s => s.L.flat()).map(t => ({ g: KTO[t[0]][0], t: t.slice(t.indexOf(':') + 1) }));
export const rozbij = q => { const i = q.indexOf(':'), [k, m] = q.slice(0, i).split('!'); return { k, m: m || 'neutral', t: q.slice(i + 1) }; };
/* co 2-3 dni; najpierw to, co gracz ostatnio osiągnął albo zepsuł, bez powtórek, póki starcza scen */
export function pora() { const s = g.G.kan ||= { d: 0, byly: [] }, od = g.G.dzien - s.d; return g.G.dzien > 1 && od >= 2 && (od > 3 || Math.random() < .6); }
export function wybor() {
  const G = g.G, s = G.kan ||= { d: 0, byly: [] }, W = Object.entries(SCENY).filter(([, S]) => S.gdy(G)).flatMap(([n, S]) => S.L.map((L, i) => ({ n, L, id: n + i }))); let P = W.filter(w => !s.byly.includes(w.id)); if (!P.length) { s.byly = s.byly.slice(-2); P = W.filter(w => !s.byly.includes(w.id)); }
  const o = P.filter(w => w.n !== 'zawsze'), sz = P.filter(w => w.n === 'szkoda'), Q = sz.length ? sz : o.length && Math.random() < .75 ? o : P, w = Q[Math.random() * Q.length | 0]; s.d = G.dzien; s.byly.push(w.id); SCENY[w.n].po?.(G); g.zapisz(); return w;
}
/* jak słuchacz reaguje na minę mówiącego: Klakson się zapala, Chomik śmieje, Majowy martwi */
const REAKCJA = { K: { radosc: 'radosc', zlosc: 'zlosc', szok: 'szok', smutek: 'chytry', chytry: 'zlosc', oszolomiony: 'chytry', neutral: 'zlosc' }, C: { radosc: 'radosc', zlosc: 'szok', szok: 'radosc', smutek: 'chytry', chytry: 'radosc', oszolomiony: 'radosc', neutral: 'chytry' }, M: { radosc: 'szok', zlosc: 'smutek', szok: 'neutral', smutek: 'neutral', chytry: 'smutek', oszolomiony: 'smutek', neutral: 'neutral' } };
export function kanapa(rod, w, { portret, mow, cisza, poziom, glosy }) {
  return new Promise(ok => {
    const el = document.createElement('div'), por = {}, tel = innerWidth < 700, r = Math.round(Math.min(tel ? innerWidth * .29 : innerWidth * .2, innerHeight * .4)); el.className = 'kanapa'; el.innerHTML = `<div class="kn-st"><header><b>Top Garage</b><span>na żywo z kanapy</span></header><div class="kn-tr"></div><div class="kn-dy" hidden><b></b><p></p></div><button>Pomiń</button></div>`; rod.append(el);
    const tr = el.querySelector('.kn-tr'), dy = el.querySelector('.kn-dy'); ['K', 'C', 'M'].forEach((k, i) => { const d = document.createElement('div'); d.className = 'kn-os'; d.style.setProperty('--kol', KTO[k][2]); const p = portret(TRIO[i].wyglad, { ziarno: TRIO[i].imie, rozmiar: r, mina: 'neutral' }); d.append(p, Object.assign(document.createElement('span'), { textContent: KTO[k][1] })); tr.append(d); por[k] = { d, p }; });
    let kon = false, kto = null, n = 0, udaj = 0; const klik = {}, zeg = setInterval(() => { n++; for (const k in por) { const m = k === kto; if (!m && (n + k.charCodeAt(0)) % 3) continue; let v = 0; if (m) { v = poziom(); if (udaj > performance.now() && v < .02) v = .25 + .45 * Math.abs(Math.sin(performance.now() / 85)) * (Math.sin(performance.now() / 310) > -.6 ? 1 : 0); } por[k].p.zyj(v); } }, 50);
    const zamknij = () => { if (kon) return; kon = true; clearInterval(zeg); cisza(); klik.f?.(); el.classList.add('zn'); setTimeout(() => { el.remove(); ok(); }, 260); }; el.querySelector('button').onclick = e => { e.stopPropagation(); zamknij(); }; el.onclick = () => klik.f?.();
    (async () => {
      await new Promise(f => setTimeout(f, 650));
      for (const q of w.L.map(rozbij)) { if (kon) return; kto = q.k; for (const k in por) { por[k].d.classList.toggle('mo', k === kto); por[k].p.nastroj(k === kto ? q.m : 'neutral'); } setTimeout(() => { if (kto === q.k && !kon) for (const k in por) if (k !== kto) por[k].p.nastroj(REAKCJA[k][q.m]); }, 700);
        dy.hidden = false; dy.style.setProperty('--kol', KTO[q.k][2]); dy.dataset.k = q.k; dy.querySelector('b').textContent = KTO[q.k][1]; dy.querySelector('p').textContent = q.t; const min = 900 + q.t.length * 52; udaj = performance.now() + (glosy ? 0 : min - 300);
        await Promise.race([Promise.all([mow(KTO[q.k][0], q.t), new Promise(f => setTimeout(f, glosy ? 900 : min))]), new Promise(f => setTimeout(f, 15000)), new Promise(f => { klik.f = f; })]); cisza(); kto = null; await new Promise(f => setTimeout(f, 220)); }
      if (!kon) { await new Promise(f => setTimeout(f, 700)); zamknij(); }
    })();
  });
}
