// Kto jeszcze ma coś do powiedzenia: rywale na trasie i przez telefon, mechanicy przy robocie. Własne teksty, bez DOM. Nagrania: narzedzia/kwestie.mjs.
import { PRACOWNICY } from './teksty2.js';
import { zWorka as los } from './gadki.js'; /* bez powtórek, póki pula się nie skończy */
export const GLOS_R = { Krzysztof: 'krzysztof', Grażyna: 'grazyna', Mirek: 'mirek', Seba: 'seba' };
export const GLOS_T = { 'Jeremiasz Klakson': 'klakson', Klakson: 'klakson', 'Ryszard Chomik': 'chomik', Chomik: 'chomik', 'Jakub Majowy': 'majowy', Majowy: 'majowy', Diagnosta: 'diagnosta', 'Pan Mietek': 'mietek' };
export const RYWAL = {
  krzysztof: {
    start: ['Pasy zapięte? To jedziemy, sąsiedzie. Kulturalnie.', 'Thalia rozgrzana, ja też. Powodzenia, i nie żałuj hamulców.', 'Posłuchałem Twojego silnika. Druga świeca jest smutna.'],
    mija: ['Przepraszam, z lewej! Ładnie Ci pracuje tłumik.', 'Mijam, ale z szacunkiem.', 'Zwolnij przed zakrętem, bo masz miękki tył. Mówię po dobroci.'],
    miniety: ['Oho, uczeń docisnął! Tak trzymać!', 'Ładny manewr. Zapiszę go sobie na imadle.', 'Jedź, jedź. Ktoś musi mi rozwiać kurz.'],
    stluczka: ['Ostrożnie, Thalia ma dziś nowe lusterko!', 'Blachę prostujemy w warsztacie, nie na torze!', 'Nic się nie stało. Wyklepię Ci to potem za kawę.'],
    psikus: ['Ktoś mi tu grzebał. I odłożył klucz krzywo. Wstyd!', 'Oj, sąsiedzie. Takie żarty to w kwietniu.'],
    telefon: ['Dzień dobry, tu Krzysztof. Został mi pół baku rady: zanim wymienisz, posłuchaj. Do usłyszenia.', 'Sąsiedzie, pożyczyłeś ode mnie trzynastkę. Nie poganiam. Ona tęskni.', 'Tu Krzysztof. Klient mówił o Tobie dobrze. Dwa razy pytałem, czy na pewno o Tobie.'],
  },
  grazyna: {
    start: ['Mrugnij, a mnie już nie będzie!', 'Turbina gwiżdże, ja gwiżdżę, Ty płaczesz. Zaczynamy!', 'Masz pięć sekund, żeby zawrócić z godnością!'],
    mija: ['Pa, pa! Zostawiam Ci zapach oleju!', 'Mijam Cię na trzecim biegu, kochany!', 'Szukasz mnie? Z przodu jestem!'],
    miniety: ['Ej! To było moje powietrze!', 'Chwila! Turbina dopiero wstaje!', 'Ciesz się, ciesz. Do następnego zakrętu!'],
    stluczka: ['Uważaj na lakier! Różowy się nie domywa!', 'Parkować to się naucz na parkingu!', 'Trąciłeś damę z turbiną! Będzie rewanż!'],
    psikus: ['Kto mi to zrobił?! Policzę wszystkim śruby!', 'Śmieszne. Bardzo. Zapamiętam ze szczegółami.'],
    telefon: ['Tu Grażyna! Dzwonię szybko, bo wszystko robię szybko. Twój szyld wisi krzywo. Pa!', 'Cześć, wolniejszy! Wymieniłam dziś trzy silniki. A Ty? Obudziłeś się już?', 'Grażyna z tej strony! Oddam Ci klientów, którzy lubią czekać. Mam ich dwóch, śpią.'],
  },
  mirek: {
    start: ['Auto igła, kierowca igła, wynik też się dogada.', 'Jak wygram, to sprzedam Ci to auto. Jak przegram, to tym bardziej.', 'Jeżdżone tylko w niedzielę. Dziś jest wyjątek.'],
    mija: ['Okazja! Tylko dziś! Właśnie Cię minęła!', 'Proszę się nie oglądać, licznik jest prawdziwy!', 'Bezwypadkowy przejazd, szefie! Prawie!'],
    miniety: ['Spokojnie, do negocjacji zostało jeszcze okrążenie!', 'To nie Ty mnie minąłeś. To ja dałem rabat.', 'Niech jedzie, ja mam go w promocji!'],
    stluczka: ['Nie było bite! Teraz też nie jest!', 'To się zapoleruje i nikt nie zauważy!', 'Dopisuję Ci to do ceny!'],
    psikus: ['Kto mi to auto oglądał bez umówienia?!', 'Taki numer to ja robię klientom, a nie klienci mnie!'],
    telefon: ['Dzień dobry, tu Mirek Igła. Mam dla Ciebie okazję. Nie pytaj jaką, bo podrożeje.', 'Mirek z tej strony. Klient oddał mi auto i mówi, że u Ciebie uczciwiej. Co to znaczy?', 'Tu Mirek. Kupię Twój warsztat. Dam dwa Passaty i jeden uśmiech.'],
  },
  seba: {
    start: ['Bokiem wyjadę, bokiem wrócę, bokiem odbiorę puchar!', 'Opony mam nowe. Na jeden zakręt wystarczą!', 'Siema! Patrz na dym, bo reszty nie zobaczysz!'],
    mija: ['Siema i nara, bokiem idę!', 'Widzisz moje drzwi? Bo ja widzę Twoje!', 'Trochę dymu na drogę, gratis!'],
    miniety: ['Ej, prosto to każdy umie!', 'Dobra, dobra, ale stylu za to nie dają!', 'Puściłem Cię! Dla kontentu!'],
    stluczka: ['Uuu, przytulas! Bokiem też umiem!', 'Mordo, zderzak dopiero kleiłem!', 'To był kontrolowany poślizg! Ktoś go kontrolował?'],
    psikus: ['Ej no, kto mi spuścił powietrze? Dopiero wąchałem te gumy!', 'Dobry numer. Szacun. Ale oddam z nawiązką!'],
    telefon: ['Siema, tu Seba! Widziałem Twoje auto. Jedzie prosto. Zgłoś to komuś!', 'Mordo, pożycz dwie tylne opony. Oddam dym.', 'Tu Seba! Zrobiłem bączka pod Twoim warsztatem. Kółko wyszło równe, możesz oprawić!'],
  },
};
/* mechanicy: ten sam charakter, kilka osób z różnymi głosami */
export const MECH = {
  szybki: { robota: ['Gotowe, szefie! Zostały dwie śruby, ale to chyba na zapas!', 'Już! Co dalej? Już! Co dalej?', 'Zrobione, zanim kawa zdążyła ostygnąć!'], fuszerka: ['Szybko było? Było! Dobrze było? Tego nie obiecywałem!'], rada: ['Szefie, ja bym zaczął od koła. Ja zawsze zaczynam od koła!'] },
  dokladny: { robota: ['Dokręcone co do pół newtonometra. Mogę spać spokojnie.', 'Sprawdziłem trzy razy. Czwarty zrobię po obiedzie.', 'Równo. Aż miło popatrzeć. Proszę popatrzeć.'], fuszerka: ['Nie wyszło. Oddam klucz i pójdę przemyśleć swoje życie.'], rada: ['Szefie, najpierw pomiar, potem klucz. Nigdy odwrotnie.'] },
  tani: { robota: ['Zrobione, a uszczelkę wyciąłem ze starego kalosza. Trzyma!', 'Szmatki nie wyrzucać, szefie. Ona jeszcze pożyje.', 'Taniej się nie dało. A próbowałem do jutra.'], fuszerka: ['Oszczędziłem na śrubce. Widać za bardzo.'], rada: ['Szefie, po co kupować? Na złomie leży to samo, tylko mądrzejsze.'] },
  zlotousty: { robota: ['Klient odjechał szczęśliwy. Nie wie z czego, ale szczęśliwy!', 'Powiedziałem, że auto ma teraz duszę. Dopłacił!', 'Szefie, sprzedałem mu zapach do auta i dobry humor.'], fuszerka: ['Klient zły? Zaraz mu powiem, że to wersja limitowana!'], rada: ['Szefie, uśmiech kosztuje zero, a na fakturze wygląda pięknie.'] },
  spioch: { robota: ['Skończyłem. Śniło mi się, że skończyłem, i faktycznie.', 'Pod autem tak cicho. Tak miękko. Co? Tak, zrobione.', 'Dokręciłem na leżąco. Wszystko robię na leżąco.'], fuszerka: ['To przez ziewanie, szefie. Klucz mi się omsknął razem z powieką.'], rada: ['Szefie, najpierw drzemka. Usterki się same przestraszą.'] },
  gadula: { robota: ['Zrobione, a przy okazji wiem, kto się z kim pokłócił pod piekarnią!', 'Gotowe! To jak mówiłem, szwagier miał identyczny gaźnik, tylko w pralce.', 'Skończyłem godzinę temu, ale jeszcze opowiadałem.'], fuszerka: ['Zagadałem się i dokręciłem nie to koło. Ale historia była dobra!'], rada: ['Szefie, sąsiadka mówi, że to łożysko. Sąsiadka się nie myli od osiemdziesiątego trzeciego.'] },
};
export const PROSBA = { podwyzka: 'Szefie, za tę stawkę to nawet Azor by nie szczekał.', szkolenie: 'Szefie, chcę robić to porządnie. Jest szkolenie, dają drożdżówki.' };
/* klienci: bez form rodzajowych, bo każdą kwestię może powiedzieć każdy z czterech głosów */
export const KLIENT = {
  szkodaFuria: ['Miała być jazda próbna, a nie próba charakteru! Gdzie jest mój błotnik?!', 'Miało wrócić auto, a wróciły puzzle! Bez pudełka!', 'Tu było prosto! Proszę mi pokazać palcem, gdzie teraz jest prosto!', 'Tego śladu słupa wcześniej tu nie było! Ja znam wszystkie swoje słupy!'],
  szkodaZgoda: ['Szczerość cenię. Blachę też cenię, więc proszę ją ładnie wyklepać.', 'Mnie też się ten słup kiedyś nie podobał. Napraw, szefie, i ani słowa sąsiadom.', 'No trudno. Przynajmniej wiemy, że poduszki powietrzne są grzeczne.'],
  szkodaUdalo: ['Ładnie wygląda! Jakoś tak bardziej sportowo!', 'Coś się zmieniło. Umyliście je, prawda?'],
  klotnia: ['Za te pieniądze to moja teściowa zrobiłaby lepiej. I ładniej!', 'Proszę mi to wytłumaczyć. Powoli, bo zaraz zacznę krzyczeć!', 'To auto wjechało tu z jednym stukiem, a wyjeżdża z orkiestrą!', 'Czy to jest trytytka? Czy ona jest oryginalna, chociaż?', 'Miała być naprawa, a jest sztuka współczesna!', 'Ja się nie denerwuję! Ja tak oddycham!', 'Kierownica jest teraz z drugiej strony uczuć! Proszę to poprawić!', 'Rachunek był bez usterek, szkoda, że tylko rachunek!'],
  zgoda: ['No dobrze. Ale tylko dlatego, że ta kawa jest lepsza od naprawy.', 'Niech będzie. Pies ma dobre oczy, to i warsztat pewnie niezły.', 'Szanuję. Mało kto dziś kłóci się z taką klasą.', 'Dobra, zgoda. Ale stuk zostaje u Was, nie u mnie!'],
  trzask: ['Wychodzę! I trzasnę drzwiami, jeśli jeszcze są!', 'Opiszę to w internecie! Wielkimi literami!', 'Moja noga tu więcej nie postanie! Druga też nie!', 'Do widzenia! Albo raczej nie!'],
  czasTak: ['Pół minuty. Liczę na głos, a liczę szybko.', 'No dobrze, ale ten czas odliczam od rachunku!'],
  czasNie: ['Nie ma mowy! Autobus mam za trzy minuty, a autobus nie czeka!', 'Czas to pieniądz, a pieniądze już tu zostały!'],
  gadka: ['A wie szef, że to auto ma imię? Nie powiem jakie, bo się wstydzi.', 'Sąsiad ma nowsze, ale moje bardziej lubi deszcz.', 'Kawa pierwsza klasa. Czuć w niej delikatną nutę smaru.', 'Raz to auto zapaliło samo. Do dziś z nim o tym nie rozmawiam.', 'Ja się na autach nie znam, ale mam przeczucia. I one stukają.', 'Szwagier mówi, że to gaźnik. Szwagier jest cukiernikiem.'],
  cenaTak: ['Stoi! Pakujemy, zanim się rozmyślę!', 'Dobra, niech stracę. I tak kocham to auto mniej niż żelazko.'],
  cenaNie: ['Za tyle to ja sprzedam lusterko. Lewe. Pęknięte.', 'Proszę nie żartować, auto wszystko słyszy!'],
};
export const klient = (g, co) => ({ g: ['klient', 'klientka', 'starszy', 'babcia'].includes(g) ? g : 'klient', t: los(KLIENT[co]) });
/* Mietek rzuca radą sam z siebie, gdy długo nic się nie dzieje */
export const MIETEK_R = ['Szefie, zacznij od tego, co najbardziej kapie.', 'Jak nie wiesz, co stuka, zapytaj auto. Ono odpowiada na wybojach.', 'Na złomowisku jest akumulator jak nowy. Prawie. Trochę szczypie.', 'Najpierw koła, potem hamulce, potem filozofia.', 'Pusta kolejka? To dobry moment, żeby zrobić nasze własne auto.', 'Klient mówi, że nic nie robił. Klient zawsze coś robił.', 'Zimą sprawdzaj akumulatory, szefie. One zimą umierają pierwsze, a ja drugi.', 'Trytytka jest dobra na wszystko, oprócz hamulców. Hamulców nie ruszaj.', 'Olej tani jest drogi, tylko później.', 'Azor siedzi przy tym aucie od rana. On czuje wycieki.'];
export const rywal = (imie, co) => { const q = GLOS_R[imie]; return q ? { g: q, t: los(RYWAL[q][co]) } : null; };
export const mechanik = (i, co) => { const p = PRACOWNICY[i], L = MECH[p?.cecha]?.[co]; return L ? { g: p.g, t: los(L), p } : null; };
export function wszystkie() {
  const L = []; for (const q in RYWAL) for (const t of Object.values(RYWAL[q]).flat()) L.push({ g: q, t });
  for (const p of PRACOWNICY) { for (const t of Object.values(MECH[p.cecha] || {}).flat()) L.push({ g: p.g, t }); for (const t of Object.values(PROSBA)) L.push({ g: p.g, t }); }
  for (const t of Object.values(KLIENT).flat()) for (const g of ['klient', 'klientka', 'starszy', 'babcia']) L.push({ g, t }); for (const t of MIETEK_R) L.push({ g: 'mietek', t }); return L;
}
