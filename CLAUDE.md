# TOP GARAGE (podtytuł: Zbuduj swój autobiznes; dawniej Garaż Tycon i Grat Race, repo i klucze zapisu bez zmian) – mapa projektu (czytaj to zamiast całego kodu)
Gra 3D w przeglądarce / PWA: symulator garażu + wyścigi + tycoon z rywalami (duch Airline Tycoon). Humor warsztatowy, pozytywny, bez wulgaryzmów i bez żartów z narodowości. Język gry i komentarzy: polski.
three.js (importmap `three`, `three/addons/`), czyste moduły ES, BEZ bundlera. Wszystkie ścieżki względne. Zero zasobów z sieci: modele, tekstury (canvas) i dźwięki powstają w kodzie; nagrania lektorów w glosy/.

## Pliki i właściciele
| Plik | Co | Agent |
|---|---|---|
| js/dane.js | AUTA, SILNIKI, części, ceny | (główny) |
| js/auto/*.js | model 3D auta: karoseria, panele, koła, wgniecenia | grafika |
| js/fizyka.js, js/kierowca.js | Pojazd (6 DOF), zderzenia, SI rywali i policji | fizyka |
| js/swiat/*.js | miasto, tor, drag, derby, niebo, światło | swiat |
| js/teksty.js, js/teksty2.js | teksty, żarty, usterki, protokoły SKP | pisarz |
| js/scena_garazu.js | wnętrze garażu (wygląd wg poziomu) | swiat |
| js/portrety.js | animowane portrety postaci: rendery 3D na canvasie | grafika |
| js/dzwiek.js, js/glosy.js, narzedzia/glosy.py, glosy/ | silniki, efekty, muzyka, lektorzy | dzwiek |
| js/gra.js | stan, ekonomia, dni, rywale, sabotaż, zapis | (główny) |
| js/garaz.js | scena garażu 3D i minigry | (główny) |
| js/wyscig.js | sesja wyścigu, HUD, policja, odpadanie części | (główny) |
| js/ui.js, css/styl.css, js/main.js | ekrany, menu, pętla | (główny) |
| narzedzia/test_*.mjs | testy | tester |

## Układ współrzędnych
Metry, Y w górę. Auto: przód = +Z lokalnie, LEWA strona = +X. Kurs `yaw` = group.rotation.y; przód w świecie = (sin yaw, 0, cos yaw), lewo = (cos yaw, 0, -sin yaw). Dodatni yaw = skręt w lewo. Koła indeksy: 0 LP (lewe przednie), 1 PP, 2 LT, 3 PT. Punkt odniesienia auta (group.position): środek rozstawu osi, poziom ziemi pod autem.

## Umowy (interfejsy – nie zmieniaj bez wpisu tutaj)
### fizyka.js
`new Pojazd(spec, swiat)`; spec = `{ masa, wb, track, L, W, hCG, przod (udział masy z przodu 0..1), R (promień koła), naped:'FWD'|'RWD'|'AWD', krzywa:[[obr,Nm],...], idle, redline, biegi:[3.5,...], wsteczny, final, cvt:false, tBiegu (s), hamulec (Nm razem), abs:bool, mu (przyczepność opon ~0.9–1.5), zaw:{k,c,arb,skok}, CdA, docisk, szpera 0..1, turbo 0..1, cisnienie:[4 bar], dokrecenie:[4 0..1], automat:true, zapasNitro (s), hydro:bool }`
- `p.wej = {gaz,hamulec,skret (+1 = lewo),reczny,nitro}` 0..1; `p.biegGora()`, `p.biegDol()`, `p.krok(dt)` (podkroki w środku), `p.ustaw(x,z,yaw)`
- stan: `p.x,p.y,p.z,p.yaw,p.pitch,p.roll` (y = wysokość punktu odniesienia nad 0; pitch>0 = nos w górę, roll>0 = lewa strona w górę), `p.vx,p.vz,p.v` (m/s wzdłuż auta), `p.obr,p.bieg` (-1,0,1..), `p.nitro`, `p.kola[i] = {jest, y (położenie środka koła względem nadwozia, już z ugięciem), obrot (kąt toczenia), skret, omega, slip 0..1, flak, dokr, fz, kontakt}`, `p.gLat,p.gLong`
- `p.zdejmijKolo(i)`; `p.wysokosc = -1..1` prześwit w hydro; `p.uszk = {silnik 0..1, chlodnica 0..1, zaw:[4], kier}` 0 = zdrowe; uszkodzenia osłabiają auto
- zdarzenia: `p.na = {uderzenie({lx,ly,lz,nx,nz,sila,kto}), kolo(i), wystrzal(i), bieg(n), lad(sila)}` (nadpisywane funkcje; domyślnie puste). Współrzędne lx,lz lokalne auta, sila = zmiana prędkości m/s w punkcie, kto = drugi Pojazd albo null.
- `zderzenia(pojazdy, swiat)` – auto-auto (OBB, impuls, tarcie) i auto-świat
### kierowca.js
`new Kierowca(pojazd, trasa, {umiejetnosc 0..1, agresja 0..1, gumka: bool})`, `.krok(dt, wszystkie)`; `new Policjant(pojazd, swiat)`, `.krok(dt, cel, wszyscy)`; `new Derbista(pojazd, promien, {agresja})`, `.krok(dt, wszystkie)`.
### swiat/index.js
`await zbudujSwiat(rodzaj, {jakosc:0|1|2, noc:bool, deszcz:bool, trasaNr:0..2})`, rodzaj: 'miasto'|'tor'|'drag'|'derby'. Zwraca
`{ grupa (THREE.Group: wszystko razem ze światłem), tlo(scene, renderer) (ustawia background/fog/environment), slonce (DirectionalLight z cieniem), wys(x,z), tarcie(x,z) (mnożnik: asfalt 1, trawa .55, lód .25), przeszkody(x,z,r) -> [{t:'box',x,z,hx,hz,rot} | {t:'kolo',x,z,r,lamie:bool,id}], zlam(id), trasa, start:[{x,z,yaw}...8], policja:[{x,z,yaw}...], budynki:{gracz,r0,r1,r2,r3,gielda,szrot,tor,ratusz:{x,y,z}} (tylko miasto), krok(dt, kamera), usun(), wymiary:{minX,maxX,minZ,maxZ} }`
`trasa = { petla:bool, dl, szer, pkt(s)->{x,z,yaw,krzyw}, rzut(x,z,sPoprz?)->{s,bok (+ = lewo)}, vmax? }` – `s` w metrach po linii środkowej, pkt interpoluje. Test bez grafiki: trasa i wys nie mogą wymagać DOM, gdy importuje się js/swiat/trasy.js.
### dzwiek.js / glosy.js
`D.start()` (po geście), `D.glosnosc({efekty,muzyka,glosy})`, `D.fx(nazwa, {sila, pan})` nazwy: klik, kasa, klucz, udarowy, mlotek, pompa, spawanie, spray, blacha, szklo, zderzenie, wystrzal, trabka, odpada, sukces, porazka, gwizdek, start3, startGo, pies, bieg, nitro, syk, chlup, drzwi; `D.silnik(typ) -> {ustaw(obr, gaz, glosnosc, pan), stop()}` typy: r4, r4sport, diesel, wankel, maluch, hybryda, v6, v8, moto; `D.syrena() -> {ustaw(gl,pan), stop()}`, `D.pisk(sila 0..1)`, `D.toczenie(v, nawierzchnia)`, `D.muzyka(nazwa|null)` nazwy: garaz, wyscig, noc.
`mow(glos, tekst) -> Promise`, `cisza()`. Brak nagrania nigdy nie blokuje.
### teksty.js – patrz komentarz na górze pliku.

## Zasady
- Budżet w wyścigu: do 250 wywołań rysowania, 700 tys. trójkątów na jakości 2; jakość 0 ma działać na telefonie. Instancjonuj i scalaj.
- Zmieniaj tylko swoje pliki; uwagi do cudzych w raporcie. Raport do 10 zdań.
- Szukaj `grep -n`, czytaj wycinki. Zrzuty 960×540, sklejaj kilka w jeden arkusz.
- Playwright jest zainstalowany globalnie, `require('playwright')` działa, chromium bez opcji (dodaj `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` dla WebGL). Strona przez `node narzedzia/serwer.mjs PORT`.

## Auta specjalne i gadżety (projekty WŁASNE, nie kopie aut z filmów i seriali)
- `zenek` – ZENEK 3000 (Zautomatyzowany Elektroniczny Nadzorca Eksploatacji Kół): gadające klinowe supercoupe, grafitowo-turkusowe, z przodu bursztynowy korektor dźwięku skaczący w rytm mowy (nie czerwony skaner). Zrzędliwy, uprzejmy, zakochany w przeglądach. Gadżet: turbo-skok.
- `karawan` – Krążownik „Baronowa 666": długi czterodrzwiowy krążownik, głęboka śliwka z kremowym dachem, V8. Bagażnik gadżetów na duchy usterek: sól pod koła rywali, detektor duchów (ukryte usterki), kaseciak na doping.
- Gadżety w wyścigu (dowolne auto, kupowane): sol, skok, kaseta, olej, golebie, magnes. W garażu: detektor.
Bez cytatów, imion i rekwizytów z istniejących seriali; żadnych tekstów istniejących piosenek.

## Rywale
r0 Krzysztof Mechanik (najlepszy mechanik w mieście, czerwona Thalia, najpierw rywal nr 1, po zdobyciu szacunku mentor; zawsze pokazany z sympatią), r1 Grażyna „Turbo" (Turbo Grażyna, RX-8), r2 Mirek „Igła" (Auto-Komis Igła, Passat), r3 Seba „Bokiem" (Bokiem Garage, Golf). Miasto: Blachowice. Pomocnik gracza: pan Mietek. Pies: Azor. C5 kombi (hydro) ma w grze szczególne względy.
Głosy (klucze): gracz, mietek, krzysztof, grazyna, mirek, seba, klient, klientka, starszy, babcia, spiker, policja, zenek, radio.

## Oś rozgrywki
Sieć warsztatów w dzielnicach (lokal, wystrój, usługi i ceny, zatrudnieni mechanicy) zarabia na klientach; zyski finansują własne auta wyścigowe. Przy autach wyścigowych ~90% prac gracz robi sam. Naprawy na 3 sposoby: `sztuka` (drogo, trwale), `janusz` (trytytka i taśma: tanio, może puścić), `patent` (z niczego: ryzyko klapy albo genialny efekt). Własny wóz budowany od ramy, komis, przed sprzedażą badanie na SKP (zmyślona instytucja, surowy diagnosta). Rywale rozwijają swoje sieci i robią psikusy.
Sceny są osobne (garaż / miasto / tor / drag / derby): tylko jedna naraz, przy wyjściu `usun()`.
Zanim zmiany trafią na GitHuba: `recenzent`; po zmianie kodu gry: `tester`.
### scena_garazu.js
`zbudujGaraz({poziom:1..5, jakosc:0..2, renderer, podnosnik:0..4}) -> {grupa, tlo(scene), podnosnik:{ustaw(y 0..1.6), y}, miejsca:[{x,z,yaw}] (0 = podnośnik, dalej stanowiska), postacie:{mietek,azor}, brama(t 0..1), iskry(x,y,z), dym(x,y,z), krok(dt,kamera), usun(), granice:{minX,maxX,minZ,maxZ}}`. Podłoga y=0.
### portrety.js
`portret(wyglad, {mina:'neutral'|'radosc'|'zlosc'|'szok', rozmiar}) -> HTMLElement` (canvas z renderem 3D, sam mruga i oddycha); `el.mow(poziom 0..1)` rusza ustami, `el.mina(nazwa)`. wyglad = {wasy,broda,lysy,czapka,okulary,wlosy,kobieta,stary,ubranie}.

## STANDARD GRAFICZNY (życzenie właściciela: nowocześnie, realistycznie, wszystko spójne; nie lata 90., nie Minecraft)
- Obraz: PBR, ACES, światło fizyczne, cienie miękkie, odbicia otoczenia na lakierze i mokrym asfalcie. Barwy naturalne, stonowane; nasycone tylko lakiery, neony i światła. Światło główne neutralne (5000–5600 K), ciepłe tylko lampy akcentowe; żadnego pomarańczowego filtra na całej scenie.
- Bryły: fazowane krawędzie, brak prostych stożków i kostek na widoku; tekstury z normal i roughness, zużycie i brud subtelne.
- Ludzie: proporcje 7,5 głowy, twarze realistyczne, ubrania z fałdami. Portrety w interfejsie to rendery 3D tych samych postaci, nie rysunki.
- Interfejs: ciemne grafitowe, półprzezroczyste panele (rgba(13,16,19,.84) z rozmyciem), biały tekst, akcent #ff7a1a, zieleń #46c37b i czerwień #ef4b45 tylko jako stan. Ikony liniowe jednobarwne (js/ikony.js). Kroje Barlow i Barlow Condensed.

## Dodatkowe umowy
- Auta: `maksSkret(v,wb)` w fizyka.js; `p.przebij(i)`, `p.temp`; fizyka nie nalicza uszkodzeń z uderzeń, robi to wyscig.js w `na.uderzenie`. `Kierowca` ma opcję i pole `gracz`; Derbista pomija `wyeliminowany`. `await wczytajModele(typy)` przed `new Auto3D`.
- Świat: drag ma `choinka(stan)`, `trasa.start/meta`; derby ma `promien`.
- Garaż: `kamera {pos,cel,fov,ekspozycja}`, `gablota.ustaw(lista)`, `gablota.kamera`.
- gra.js nie zna DOM (testy w node): ROBOTY, USLUGI i marże, SEGMENTY klientów, PULAP poziomu, DZ (czynsze), MISJE, AGENCI, koperta, fuszerka, ruch() w ciągu dnia, OSIAG. Kolejka komunikatów dla ui: `zdarz`.
- Pliki: obraz.js (renderer i efekty), czastki.js, sterowanie.js, hud.js, minigry.js, tasma.js, ikony.js, teksty3.js. `node narzedzia/sw.mjs` odświeża sw.js przed publikacją.
- plan.js: projekt serwisu bez DOM (DZIALKA, POKOJE, SPRZETY, `ocena(plan, poziom)` -> stanowiska, parking, tempo, komfort, socjal, prestiż, uwagi; `gotowy(poziom)`). projekt.js: scena 3D projektanta (jak Garaz: start/krok/rysuj/usun, `koniec` = Promise). Każdy lokal w G.siec ma `plan` i `rec`.
- gra.js, dalsze układy: rynek (ZRODLA, OGLEDZINY, WADY, negocjuj), SPRZET i PODNOSNIKI, kadry (oczekiwania, wtyka, kadryNoca), wiedza szefa (DZIEDZINY, intuicja, kurs), DZIUPLE (Gruz Drajwer itd., szkolenia elementu), karta klienta (cechyKl, pogawedka), chwilaCiszy, stowka.
- Testy: `node narzedzia/test_gra.mjs`, `test_plan.mjs`, `test_fizyka.mjs`, a w przeglądarce `node narzedzia/test_przeplyw.cjs PORT a|b|c|d|e` (równolegle, każdy do ok. minuty).
- Gra jest darmowa (decyzja właściciela): żadnych reklam, płatności za prawdziwe pieniądze ani kont.
- odbudowa.js (bez DOM): ETAPY odbudowy (`a.odb = {etap, jak, kon, ocena}`), STYLE projektanta (`a.styl`), `wCzesciach(a)` blokuje wyjazd, SKP i sprzedaż. `klasaAuta(typ)` w dane.js: bieda / zwykle / biznes. Flagi AUTA: luks, duzy (autobus, laweta: tylko ruch miejski), dwoje; KSZT: paka (pickup, laweta), zapas, slupy, zdl, dachY.
- kontrakty.js (bez DOM, stan `G.kon`, sława `G.slawa` 0..100): motyw przewodni „Top Garage” (`ROZDZIALY`, trio `TRIO`: Jeremiasz Klakson, Ryszard Chomik, Jakub Majowy; parodia, własne teksty i wygląd, bez cytatów z istniejących programów), umowy z ubezpieczycielami (`UBEZP`, przetarg, podbieranie), tablica zleceń z karami, casting i odcinki, Złoty Klucz co 48 dni. Haki `rano`, `wDzien`, `wNocy` woła gra.js. Liczniki do misji: `LICZ` w gra.js.
- Tryby na starcie: kampania (`gratrace1`), wolna gra (`gratrace1_wolna`, `g.wolna()`, bez rozdziałów, trio dogląda przez `dogladaj()` i zeszyt), multiplayer (auto własne albo z wypożyczalni, `ui.onAuto()`).
- Online: serwer/online.mjs (pokoje WebSocket + pliki, bez zależności, sam mierzy czas i ustala wyniki), js/siec.js (`Siec`, `odbierzAuto` filtruje cudze dane), w wyscig.js auta `zdalny` (`zdalne`, `zSieci`, `nadaj` 18 razy na s). Każdy liczy fizykę własnego auta; online jedzie kopia auta, bez pieniędzy, gadżetów i pauzy. Testy: `node narzedzia/test_online.mjs`, `node narzedzia/test_online_gra.cjs PORT tor|derby [zrzut.jpg]`.
- wyzwania.js (bez DOM, stan `G.kon.wyz`): szalone projekty trio (`WYZW`: części z efektami `e`, baza = auto gracza przy foodtrucku i karetce), kuchnia i ryzyko pożaru, poprawki, przegląd, `rozlicz`. spec_wyz.js zmienia dane dla fizyki, auto/przerobki.js wygląd (`przerob`, `graffiti`), proby.js zasady próby w wyscig.js (`w.proba`: para, woda, wywrotki, kruche, piłka, pożar; klawisz F).
- niespodzianki.js: psikusy przed startem (`stan.psik`, `zasadzka`, `nalozNaNas`, `zrob`), okno `ui.boks`; działają cały wyścig, nie ma ich online. naprawy.js: codzienne naprawy z minigier. demony.js: diagnosta SKP i demony usterek (własne teksty, bez cytatów i wulgaryzmów). minigry2.js dopisuje gry do `GRY`.
- Rozpoznawalność = `G.slawa` (`g.rozglos` po każdym wyścigu, seria wzmacnia), wpływa na półkę klientów, rachunki i napiwki (`sympatia`).
- Test: `node narzedzia/test_projekty.cjs PORT ui|id,id [katalog zrzutów]` (każde id osobno, równolegle; do 100 s).
- Auta i części rozszerzone: auta2.js (dane), auto/ksztalty2.js (bryły), usterki2.js; minigry3.js, minigry4.js, procedury.js (kroki napraw), diagnostyka.js, pomoc.js (podpowiedzi za 50 zł i na krechę), naczas.js (robota na czas, laweta), relacje.js, start.js (gruz na start), trio.js (sympatia i IQ).
- Jazdy specjalne: tor_przeszkod.js, testy_trio.js (tory testowe, style jazdy), skoki.js, trasa_pom.js (strzałki `gr_strz`, znaki, piasek), stan_auta.js (sylwetka uszkodzeń), wstawka.js (scenki filmowe).
- Wydarzenia: graty.js i graty3d.js (rzeczy ze złomu, sklep, hurtownia, pora roku, zlot, holowanie), zlomowisko.js (scena z wózkiem), rajd.js (zagadki), snieg.js. Wyścig ma opcje `snieg`, `jesien`, `hol`, `wrak`.
- Rozmowy na głos: rozmowy.js (SCENKI trio, klasa `Rozmowa`), odzywki.js (rywale, mechanicy, klienci, Mietek). Nowy tekst: dopisz, potem `python3 narzedzia/glosy.py --modele KATALOG` (lista z narzedzia/kwestie.mjs; tekst z `${` nie jest nagrywany).
- Obraz: odbicia.js (sześcian odbić na lakierze), zakamarki.js (SSAO), kokpit.js (zegary i kierownica w widoku 3).
- powtorka.js: zapis ostatnich sekund, `uderz(a, e)`, do 3 powtórek po mecie z komentarzem (SCENKI `powtorka1/2`); nie ma ich online, w wolnej jeździe i testach (`bezZdarzen`).
- skrzynki.js: kanister i paczki na trasie (`gr_skrz`), prezent wchodzi do `o.gadzety`, niezużyty znika w `oddaj()`. Rywal używa go przez `w.rzuc`. Gadżety na rywali: dym, piana, gwozdzie w wyscig.js. `pomocRyw` stawia na trasie rywala, który utknął.
- PWA: sw.js z narzedzia/sw.mjs, nagrania w osobnej pamięci `grat-glosy`, dobierane po komunikacie 'glosy' przy każdym starcie. Test: `node narzedzia/test_pwa.cjs PORT` (adres z `?sw`).
- Testy nowości: `node narzedzia/test_nowosci.cjs PORT start|tor|ekrany|skoki|wrak|zlomow|rajd|zima|deszcz|hol|powt|gadz|skrz [katalog]`, `test_kabina.cjs PORT katalog auto,auto`. Arkusz zrzutów: `python3 narzedzia/skleij.py wynik.jpg a.jpg ...`.
- Sposób naprawy (ui.js `sposoby`): „Robię sam” (zbliżenie) albo „Szybka naprawa” (`Garaz.szybka`, jakość z `efSzybko`). Brak narzędzia (`brakNarz(co, sposob)`, dane w `NARZ_SP` w gra.js) blokuje tylko „zgodnie ze sztuką” i spawanie; zostaje taśma, zakup albo pożyczka na dziś (`pozycz`). Radzi Mietek: `RADY` w docinki.js. Test: `node narzedzia/test_sprzet.cjs PORT sposob|absurd|zaloga|odb1|odb2|odb3 [KATALOG] [tel]`.
- Szara taśma i trytytki: zawsze w skrzynce (`skrzynka` w narzedzia.js), bez limitu i za darmo. Klei się nimi wszędzie (`wt_*`, `tryt` w fizyka_napraw.js), zastępują śruby (`f_*`) i spaw (`tasmaZ`).
- Czynności: czynnosci3d.js (lataj, zip, proba, lewar, sciez, rozwin, trzask). Fizyka zbliżenia: fizyka_napraw.js (`bryla`, `drgaj`, `wahadlo`; przesunięcia drgań istnieją tylko w obrazie, cofa je `drCof`). Test: `node narzedzia/test_fizyka_napraw.cjs PORT [KATALOG] [390x780]`.
- Docinki trio w trakcie naprawy: docinki.js (`DOC` według czynności). Powierzchnie (rdza, rysy, brud): powierzchnie.js.
- Załoga sama bierze zlecenia (`autoMech`, `sprosta`, `G.sama`), omija złote i odłożone „dla mnie” (`z.moje`). Test: `node narzedzia/test_zaloga.mjs`.
- Numer wersji: js/wersja.js tworzy sw.mjs (1.liczba commitów), widać go tylko na ekranie startowym.
- Kawa dla autora i okno „O autorze” (ustawienia): js/kawa.js (link i QR; treść w `O_AUTORZE` podaje autor, niczego o nim nie zmyślać), pokazana na starcie, w ustawieniach i w pauzie wyścigu. Kod QR jest wpisany na stałe do adresu i schowany pod „QR”. Rzadka wzmianka w gazecie (`G.kawaDz`) i po spocie TV (`REK.kawaTv`). Ma być dyskretnie: żadnych okienek ani przypomnień.
- Załamka Mietka: `nerwy()` w naprawa3d.js liczy wpadki i fuszerkę (stopnie 1–4), `zalamanie(s)` w docinki.js układa scenkę Mietek + trio, akcja `zalamka` w scena_garazu.js sadza go na wiadrze.
- Agenci (`.claude/agents`, wspólne zasady i zgłoszenia: WSPOLPRACA.md): najtańszy, który da radę. `koder` i `tester` (haiku) do drobiazgów, `koder-starszy`, `naprawy`, `pisarz`, `recenzent` (sonnet) do średnich zadań, `ratownik` (opus) tylko przy zastoju. Zlecenie podaje pliki, cel i test. Zmiany agenta przegląda zlecający i to on commituje.
- Odbudowa auta: etap to lista prac (`prace_` w ui.js), każda porządnie, na taśmę albo szybko.
- Naprawy rękami: naprawa3d.js (klasa `Naprawa`: kroki krec, wyjmij, wloz, czysc, lej, pompuj, szukaj, mlotek, owin, ciagnij, odpal, wpadki i niespodzianki), przepisy.js (kroki dla każdej usterki), czesci3d.js (modele części, narzędzi i teł). Start: `Garaz.zblizenie({co}, sposob, {nazwa, gada, szkoda})`. Test: `node narzedzia/test_naprawy.cjs PORT auto 1/2` i `2/2` (autopilot przechodzi wszystkie przepisy) albo `foto usterka:sposob:kroki KATALOG`.
- gadki.js: kwestie dobrane do tematu usterki i rodzaju wpadki (Mietek, trio, klient), `zWorka` losuje bez powtórek. zdarzenia2.js: niespodzianki dnia. samouczek.js: samouczek i ściąga klawiszy (jedno źródło dla ustawień, pauzy i samouczka).
- `swiezy(klucz, lista, n)` w gra.js: losowanie z pamięcią ostatnich n (usterki, auta, klienci). `zlecMech`: auto z kolejki dla mechanika.
- Test: `node narzedzia/test_samouczek.cjs PORT KATALOG sam|dalej|mech`.
- reklama.js: spoty w radiu i TV (bez DOM). zabawa.js (bez DOM, `G.zab`, `G.poj`): zadanie dnia, seria napraw, pojedynki z rywalami (`w.poj`), złote zlecenie. kanapa.js: scenki trio oceniające postępy (`SCENY`, `wybor()`, `kanapa()`), twarze przez `portret().zyj/nastroj`. Każdy moduł z mową ma `wszystkie()` podpięte w kwestie.mjs.
- stacja.js: badanie na SKP w 3D (`ak.stacja`), potem `ui.skp_` pokazuje werdykt i listę bez klikania. Szkody z jazdy próbnej autem klienta: `DG.odcisk`, `szkodyZJazdy`, `rozmowaOSzkodzie`, okno `ui.szkody_`.
- cialo.js: model przechodnia (`tlum`) dla miasta i projektanta, podgląd narzedzia/podglad_ludzi.html. Budynki w miasto.js mają własne ziarno (`osobno()`), żeby jakość grafiki nie zmieniała układu ulic. Znaki i światła przewracają się od prędkości `prog`, latarnie nigdy.
- Ruch w mieście: klasa `Uliczny` w kierowca.js (pas, odstęp, omijanie). Na wyścigach działa `Kierowca`.
- Testy: test_nazwy, test_warsztat (tel|lokale|reklama), test_zabawa.mjs, test_zabawa_gra, test_szkody, test_kanapa (kanapa|skp), test_miasto (jakość 0..2), test_ruch.mjs.
- Dodatki dnia: historie.js (stali klienci, 4 wizyty, `G.losy`, epilog w `G.losyE`), final.js (finał co 16 dni, `G.fin`, wyścig `w.fin`), utrudnienia.js (większe zdarzenia dnia, `G.utr`, `tempo()`), wszystkie trzy bez DOM; ekrany w ui_dodatki.js (dopisane do prototypu `Ui`), minigry w minigry5.js. foto.js: tryb foto (`gra.ak.foto()`; scena udostępnia `foto(o)`), w tym czasie `scena.krok` stoi. Zdarzenia i okna milczą przy `bezZdarzen` (test włącza okna przez `zDodatkami`).
- Testy: `node narzedzia/test_dodatki.mjs`, `node narzedzia/test_dodatki_gra.cjs PORT hist|zdarz|dach|kontrola|final|foto KATALOG [tel]`.
