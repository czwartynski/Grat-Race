// Rozmowy trio na tylnej kanapie: krótkie scenki z ripostami, dobierane do tego, co dzieje się na drodze. K = Klakson, C = Chomik, M = Majowy. Własne teksty.
export const KTO = { K: ['klakson', 'Klakson', '#ff9a5a'], C: ['chomik', 'Chomik', '#ffe08a'], M: ['majowy', 'Majowy', '#9fd0ea'] };
/* pilne tematy przerywają trwającą scenkę */
export const SCENKI = {
  start: { p: 3, L: [
    ['K:Trzech dorosłych na jednej kanapie! Tak wygląda szczyt motoryzacji!', 'C:Siedzę na klamrze od pasa. Albo to jest gwizdek.', 'M:To mój termos. Proszę go nie dmuchać.'],
    ['M:Mam mapę, notes i trzy zapasowe ołówki.', 'K:A ja mam nos! Nos nigdy się nie myli!', 'C:Twój nos zaprowadził nas kiedyś do obory.', 'K:I była to WSPANIAŁA obora!'] ] },
  szybko: { p: 2, L: [
    ['M:Czy możemy zwolnić? Mam w termosie zupę i plany na emeryturę.', 'K:Emerytura jest dla tych, którzy hamują!', 'C:Zupa właśnie przeszła na emeryturę. Do mojego buta.'],
    ['M:Informuję, że krajobraz się rozmazał.', 'K:Bo jest za wolny! Niech się stara!', 'M:Wpisuję do notesu: kierowca ma stopę z żeliwa.'],
    ['C:Moja kanapka jest teraz w bagażniku. Sama tam poszła.', 'M:To się nazywa bezwładność. I śniadanie.', 'K:To się nazywa JAZDA!'],
    ['M:Proszę o spokój. Mówię to spokojnie, bo krzyczę w środku.', 'C:On naprawdę krzyczy w środku. Słychać przez uszy.'] ] },
  ostro: { p: 3, L: [
    ['M:Ten zakręt miał w planach jeszcze trochę zakrętu.', 'C:Poznałem przed chwilą szybę. Miła. Zimna.', 'K:Jeszcze raz! Ale teraz porządnie!'],
    ['M:Majestatycznie. Płynnie. Czyli odwrotnie, niż teraz.', 'K:Bokiem widać więcej!', 'C:Bokiem widać mnie na kolanach Majowego.'],
    ['C:Czy ktoś ma moją lewą nogę? Była tu przed zakrętem.', 'M:Mam trzy. Rozliczymy się na mecie.'],
    ['M:Kiedy byłem młody, zakręty brało się po kolei.', 'K:Kiedy byłeś młody, zakrętów jeszcze nie było!'] ] },
  wolno: { p: 2, L: [
    ['K:Wyprzedził nas ślimak! I miał przyczepę!', 'M:Bardzo rozsądny ślimak. Miał też kierunkowskaz.', 'K:Ty zardzewiały kalkulatorze! Gaz jest po PRAWEJ!'],
    ['K:Kierowco, ty kluchu na zimowych oponach! Rusz się!', 'C:Ja akurat zdążyłem przeczytać każdy szyld. Dwa razy.', 'M:Ja jestem zachwycony. Proszę niczego nie zmieniać.'],
    ['K:Mój fotel bujany jest szybszy! I ma lepszy dźwięk!', 'C:Bo skrzypi w nim Klakson.', 'K:Ty kołpaku bez felgi!'],
    ['M:Idealna prędkość. Herbata stoi w kubku jak na komisji.', 'K:Ty hamulcu ręczny w ludzkiej skórze!', 'M:Dziękuję. To najmilsze, co dziś usłyszałem.'] ] },
  stoi: { p: 2, L: [
    ['C:Zatrzymaliśmy się? To ja szybko otworzę bigos.', 'K:NIE OTWIERAJ BIGOSU!', 'M:Uchylam okno. Zapobiegawczo.'],
    ['K:Dlaczego stoimy? Czy auto umarło?', 'M:Auto odpoczywa. Też bym chciał.', 'C:Zapuszczam korzenie. Czuję je w skarpetce.'] ] },
  stluczka: { p: 4, L: [
    ['K:BRAWO! Zderzak jest od zderzania! Jest to w nazwie!', 'M:A ubezpieczenie jest od płakania. Też powinno być w nazwie.'],
    ['C:Coś odpadło. Mam nadzieję, że z samochodu.', 'M:Policzyłem nas. Wszyscy są. Niestety Klakson też.'],
    ['M:To był obiekt nieruchomy. One rzadko ustępują.', 'K:Niech się uczy!', 'C:Przepraszam pana słupa, my tylko przejazdem.'] ] },
  trawa: { p: 2, L: [
    ['K:SKRÓT! Nareszcie ktoś mnie słucha!', 'M:To nie skrót. To klomb.', 'C:Był. Był klomb.'],
    ['C:Zbieram kwiatki przez okno. Dla żony. Trzymaj równo.', 'M:Straż miejska też coś zbierze. Mandaty.'] ] },
  dobrze: { p: 4, L: [
    ['C:Pieczątka! Mogę ją polizać?', 'M:Nie wolno lizać dokumentów. Drugi raz.', 'K:Następna! Póki tusz mokry!'],
    ['K:Wiedziałem od początku! To mój nos!', 'M:Twój nos pokazywał piekarnię.', 'C:I miał rację. Trzeba było wejść.'],
    ['M:Zgadza się z notesem. Jestem wzruszony, choć tego nie widać.', 'C:Drgnęła mu brew. Świętujmy!'] ] },
  zle: { p: 4, L: [
    ['M:To nie tutaj. Mówiłem to po cichu, żeby nie robić przykrości.', 'K:Ja mówiłem głośno, że to TU, i stoję przy swoim!', 'C:Udawajcie, że oglądamy rynnę.'],
    ['C:Pani w oknie nam macha. Albo woła policję.', 'M:Zawracamy. Godnie.'] ] },
  czas: { p: 3, L: [
    ['K:CZASU NIE MA! Gaz, trąbka i modlitwa!', 'M:Z tych trzech polecam kolejność odwrotną.', 'C:Ja się modlę od ruszenia.'] ] },
  gadka: { p: 1, L: [
    ['C:Kupiłem kiedyś auto za zegarek. Zegarek chodził lepiej.', 'M:Ja mam jedno auto od trzydziestu lat. Raz nim wyjechałem.', 'K:I co?', 'M:Padało.'],
    ['K:Prawdziwe auto ma palić! Olej, benzynę i mosty!', 'M:Moje pali światło w schowku. Od wtorku. Szukam wyłącznika.', 'C:To dlatego nie śpisz?', 'M:Tak.'],
    ['C:Zagadka: co ma cztery koła i nie jeździ?', 'K:Twoje auto!', 'M:Moje, ale z wyboru.'],
    ['M:Zmierzyłem ciśnienie w oponach przed startem.', 'K:Nuda!', 'M:Zmierzyłem też Twoje. Radzę melisę.'],
    ['C:Mój wujek naprawiał auta śpiewem.', 'K:I działało?', 'C:Nie, ale mechanik obok robił szybciej, żeby przestał.'],
    ['K:Gdybym rządził, każdy wiadukt miałby skocznię!', 'M:Gdybyś rządził, wyemigrowałbym. Pieszo. Prawym poboczem.', 'C:Zostawcie mi termos.'],
    ['C:Co mówi rdza do blachy? „Trzymaj się mnie, bo się rozpadniesz”.', 'M:Zapisałem. Zaśmieję się w domu.'],
    ['M:Kierunkowskaz to mała lampka nadziei.', 'K:Kierunkowskaz to zdradzanie planów wrogowi!', 'C:Ja kiedyś migałem do sąsiadki. Odmigała mandatem.'],
    ['C:Czuję spaleniznę.', 'K:To zapach zwycięstwa!', 'M:To mój rękaw. Leży na wydechu. Kto zrobił tu dziurę?', 'C:Podłoga była dodatkowo płatna.'] ] },
  zima: { p: 1, L: [ ['M:Ślisko. Moja mina się nie zmieniła, ale wiedzcie, że się boję.', 'K:Śnieg to asfalt z poczuciem humoru!', 'C:Zamarzł mi żart. Opowiem w kwietniu.'] ] },
  deszcz: { p: 1, L: [ ['C:Kapie mi na głowę. Tylko mnie. Od środka.', 'M:To szyberdach. Mamy go od piętnastu minut.', 'K:Wentylacja! Za darmo!'] ] },
  /* powtórki kraks: 1 = ktoś i przeszkoda, 2 = dwa auta */
  powtorka1: { p: 1, L: [
    ['K:PATRZCIE NA TO! Czysta poezja! Poezja z betonu!', 'M:Zderzak: czterysta. Lampa: dwieście. Godność: bezcenna.'],
    ['C:Czy to był mój zderzak? Bo mam podobny. Miałem.', 'K:Przewińcie! Chcę zobaczyć, jak odpada nadzieja!'],
    ['M:Zwracam uwagę, że przeszkoda stała tu cały czas.', 'K:I się nie posunęła! Co za brak wychowania!'],
    ['K:W zwolnionym tempie wygląda to jak balet!', 'C:Balet, w którym łabędź trafia w słup.'],
    ['C:Zamknąłem oczy. Teraz otworzyłem. Znowu zamykam.', 'M:Notuję: hamulec. Pedał środkowy. Warto spróbować.'] ] },
  powtorka2: { p: 1, L: [
    ['K:Buzi, buzi! Tak się witają prawdziwe samochody!', 'M:W moich czasach wystarczyło skinąć głową.'],
    ['K:TRAFIONY! Dziesięć punktów! Dwanaście za odgłos!', 'C:Ten odgłos to byłem ja.'],
    ['C:Ojej, przytuliły się. To prawie wzruszające.', 'M:Wzruszy się też rzeczoznawca.', 'K:Rzeczoznawca niech bije brawo!'],
    ['M:Odstęp między pojazdami wynosił zero. Zalecam więcej.', 'K:A ja zalecam POWTÓRKĘ!'],
    ['C:Oba auta mają teraz ten sam lakier. Oszczędność!', 'M:Blacharz pozdrawia. Kupił dziś jacht.'],
    ['K:Widzieliście tę minę? Tego drugiego zderzaka?', 'C:On się uśmiechał, dopóki miał czym.'] ] },
  koniec: { p: 5, L: [ ['K:Zrobiliśmy to! Głównie ja!', 'C:Nogi odzyskają czucie do niedzieli.', 'M:Najlepszy rajd w moim życiu. Następny proponuję spacerem.'] ] },
};
export const wszystkie = () => Object.values(SCENKI).flatMap(s => s.L.flat()).map(t => ({ g: KTO[t[0]][0], t: t.slice(2) }));
const los = a => a[Math.random() * a.length | 0];
export class Rozmowa {
  /* pokaz(kto, tekst, kolor) rysuje napis, mow(glos, tekst) może zwrócić Promise z czasem nagrania */
  constructor(pokaz, mow) { this.pokaz = pokaz; this.mow = mow; this.L = []; this.p = 0; this.cz = 0; this.byly = new Set(); this.ost = {}; this.t = 0; }
  temat(n, co = 14) { const S = SCENKI[n]; if (!S || this.ost[n] !== undefined && this.t - this.ost[n] < co || this.L.length && S.p <= this.p) return false; let w = S.L.filter((_, i) => !this.byly.has(n + i)); if (!w.length) { S.L.forEach((_, i) => this.byly.delete(n + i)); w = S.L; } const s = los(w); this.byly.add(n + S.L.indexOf(s)); const przerwal = this.L.length > 0; this.L = [...s]; this.p = S.p; this.ost[n] = this.t; this.cz = przerwal ? .15 : Math.min(this.cz, .4); return true; }
  krok(dt) { this.t += dt; if ((this.cz -= dt) > 0) return; const q = this.L.shift(); if (!q) { if (this.mowi) { this.mowi = 0; this.pokaz(null); } this.p = 0; return; } const [gl, im, kol] = KTO[q[0]], t = q.slice(2); this.mowi = 1; this.ile = (this.ile || 0) + 1; this.pokaz(im, t, kol); this.mow?.(gl, t); this.cz = 1.15 + t.length * .052; }
  get wolna() { return !this.L.length && this.cz < -5; }
}
