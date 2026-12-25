# Garaż Tycon

**Zbuduj swój autobiznes.** Gra 3D w przeglądarce i jako aplikacja (PWA): warsztat, tuning, handel autami, wyścigi i rywale z Blachowic.

Gra jest darmowa: bez reklam, bez zakupów i bez zakładania konta.

- Naprawy na trzy sposoby: zgodnie ze sztuką, na taśmę i trytytkę albo patentem z niczego.
- Sieć serwisów: sam projektujesz pomieszczenia, stanowiska, recepcję i parking.
- Załoga z charakterem, dziuple mistrzów, szkolenia i intuicja szefa.
- Giełda, ogłoszenia, wraki z Niemiec, komisy premium i podejrzane. Ukryte wady trzeba znaleźć.
- Wyścigi: miasto, tor, ćwierć mili, derby i swobodna jazda, z policją i uszkodzeniami.

## Uruchomienie u siebie

Gra to zwykłe pliki statyczne, bez budowania i bez serwera aplikacji.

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

## Sterowanie w wyścigu

Strzałki lub WSAD, spacja: ręczny, C: kamera, M: mapa, E i Q: biegi, H: klakson, R: powrót na tor, Esc: pauza. Na telefonie przyciski są na ekranie.
