# GRAT RACE – mapa projektu (czytaj to zamiast całego kodu)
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
| js/portrety.js | animowane portrety SVG postaci | grafika |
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
- `karawan` – Krążownik „Baronowa '66": długi czterodrzwiowy krążownik, głęboka śliwka z kremowym dachem, V8. Bagażnik gadżetów na duchy usterek: sól pod koła rywali, detektor duchów (ukryte usterki), kaseciak na doping.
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
`zbudujGaraz({poziom:1..5, jakosc:0..2, renderer}) -> {grupa, tlo(scene), podnosnik:{ustaw(y 0..1.6), y}, miejsca:[{x,z,yaw}] (0 = podnośnik, dalej stanowiska), postacie:{mietek,azor}, brama(t 0..1), iskry(x,y,z), dym(x,y,z), krok(dt,kamera), usun(), granice:{minX,maxX,minZ,maxZ}}`. Podłoga y=0.
### portrety.js
`portret(wyglad, {mina:'neutral'|'radosc'|'zlosc'|'szok', rozmiar}) -> HTMLElement` (SVG, sam mruga i oddycha); `el.mow(poziom 0..1)` rusza ustami, `el.mina(nazwa)`. wyglad = {wasy,broda,lysy,czapka,okulary,wlosy,kobieta,stary,ubranie}.
