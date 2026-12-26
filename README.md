# Top Garage

**Zbuduj swój autobiznes.** Gra 3D w przeglądarce i jako aplikacja (PWA): warsztat, tuning, handel autami, wyścigi i rywale z Blachowic.

Gra jest darmowa: bez reklam, bez zakupów i bez zakładania konta. Kto chce, może [postawić autorowi kawę](https://buycoffee.to/marek_czwartynski).

- Naprawy na trzy sposoby: zgodnie ze sztuką, na taśmę i trytytkę albo patentem z niczego.
- Zakładka Warsztat: załoga, rozbudowa, lista Twoich lokali i reklama w radiu oraz telewizji.
- Naprawy własnymi rękami w 3D: checklista, skrzynka narzędzi, lewarek, spawanie, montaż drzwi, dywan w podłodze. Szara taśma i trytytki bez limitu, a trio komentuje każdy ruch.
- Brakuje narzędzia? Kup je, pożycz na dziś albo zrób po januszowemu. Mietek podpowie, co się przyda.
- Zatrudnieni mechanicy sami biorą zlecenia z kolejki, a Ty masz czas na wyścigi, rozwój firmy i własne projekty.
- Zadanie dnia od trio, seria napraw podbijająca napiwki, pojedynki z rywalami o auto albo klienta i złote zlecenia.
- Badanie na SKP jako scena 3D z Diagnostą, który komentuje i wypisuje listę do naprawy.
- Jazda próbna autem klienta: co rozbijesz, naprawiasz na swój koszt.
- Trio na kanapie ocenia Twoje postępy, rozmawia i rusza twarzami.
- Miasto z ruchem ulicznym, który omija, oraz znakami i latarniami, które potrafią zaboleć.
- Sieć serwisów: sam projektujesz pomieszczenia, stanowiska, recepcję i parking.
- Załoga z charakterem, dziuple mistrzów, szkolenia i intuicja szefa.
- Giełda, ogłoszenia, wraki z Niemiec, komisy premium i podejrzane. Ukryte wady trzeba znaleźć.
- Motyw przewodni: program „Top Garage” szuka warsztatu. Sześć rozdziałów od szopy do własnego sezonu, a potem kolejne sezony bez końca.
- Walka z rywalami o umowy z ubezpieczycielami, zlecenia z tablicy na czas, casting i roczną nagrodę klientów.
- Szalone projekty trio: amfibia, auto na trzech kołach, na węgiel, foodtruck, karetka z dowolnego auta i inne. Buduj, testuj, oddaj na SKP i jedź.
- Naprawy rękami w zbliżeniu 3D: odkręcasz, wyciągasz, szorujesz i dolewasz, a trio komentuje na żywo.
- Samouczek z Mietkiem i ściąga klawiszy w ustawieniach oraz w pauzie wyścigu.
- Mechanicy, którym zlecisz auto z kolejki, i niespodzianki w ciągu dnia.
- Naprawy specjalne z minigrami, niespodzianki przed startem (Twoje i rywali), rozpoznawalność i napiwki.
- Trzydzieści nowych aut, odbudowa wraków w sześciu etapach i style projektanta.
- Wyścigi: miasto, tor, ćwierć mili, derby, wrak race, skoki i swobodna jazda, z policją i uszkodzeniami, w deszczu i na śniegu.
- Skrzynki z turbo i prezentami na trasie, gadżety do każdego auta (olej, gwoździe, piana, dym) i psikusy przed startem.
- Po mecie powtórki najlepszych kraks z komentarzem trio na głos.
- Złomowisko do przeszukania, sklep z hurtownią, zlot gruzów, nocne holowanie i rajd na orientację z trio na tylnej kanapie.
- Stali klienci z własnymi historiami: cztery wizyty, Twoje decyzje i różne zakończenia.
- Co szesnaście dni wielki finał sezonu: trzy rundy, czterech rywali i Złota Rura.
- Zdarzenia dnia: awaria prądu, kontrola, cieknący dach, Azor ze skradzionym kluczem, wejście na żywo.
- Tryb foto w garażu, w mieście i na wyścigu: filtry, ramki i ocena trio.
- Ponad 2500 nagranych kwestii. Głosy można wyłączyć i zostawić same napisy.
- Trzy poziomy grafiki, widok z kabiny z działającymi zegarami, joystick na telefonie.
- Instaluje się jak aplikacja i działa bez internetu (poza multiplayerem). Instalacja wymaga adresu HTTPS.

## Uruchomienie u siebie

Gra to zwykłe pliki statyczne, bez budowania. Serwer jest potrzebny tylko do gry online.

```bash
node narzedzia/serwer.mjs 8080
```

Potem otwórz `http://localhost:8080`.

## Własny hosting

1. Skopiuj cały katalog na serwer. Foldery `narzedzia` i `.claude` nie są potrzebne graczom.
2. Włącz HTTPS. Bez niego nie zadziała instalacja aplikacji ani gra offline.
3. Przed każdą publikacją odśwież listę plików aplikacji:

```bash
node narzedzia/sw.mjs
```

Zapis gry leży w przeglądarce gracza (localStorage).

## Gra online ze znajomymi

Solo wystarczą pliki. Do wyścigów na żywo potrzebny jest mały serwer (Node 18 lub nowszy, bez instalowania dodatków), który podaje też samą grę:

```bash
node serwer/online.mjs 8080
```

W grze: Wyścigi, Online ze znajomymi, Załóż nowy pokój, Kopiuj zaproszenie. Do sześciu osób w pokoju: tor, miasto, ćwierć mili (dwie osoby) i derby.

Na publicznym adresie ustaw przed nim HTTPS, na przykład w nginx:

```nginx
location / {
  proxy_pass http://127.0.0.1:8080;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
}
```

Jeśli pliki gry leżą gdzie indziej niż serwer, wpisz jego adres w `index.html` (`<meta name="serwer-online" content="https://adres/online">`), a adres strony podaj serwerowi w zmiennej `ONLINE_ORIGIN`.

Serwer niczego nie zapisuje: pokoje i ksywki znikają, gdy wyjdzie ostatni gracz.

## Sterowanie w wyścigu

Strzałki lub WSAD, spacja: ręczny, C: kamera, M: mapa, E i Q: biegi, H: klakson, R: powrót na tor, Esc: pauza. Na telefonie przyciski są na ekranie.
