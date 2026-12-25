// Teksty rozbudowy Grat Race: usterki, naprawy, SKP, komis, pracownicy, dzielnice, konstruktor, gadżety.
// Czyste dane bez zależności. Format kwestii mówionej jak w teksty.js: { g, t }.
// PRACOWNICY mają kwestię jako { g, kwestia } (dołączana do nagrań w teksty.js).
// Pozostałe napisy (teksty, puscilo, udany, klapa, targi, WYMOWKI) są tylko na ekranie.

const W = (o = {}) => ({ wasy: false, broda: false, lysy: false, czapka: false, okulary: false, wlosy: '#4a3020', kobieta: false, stary: false, ubranie: '#3d5a80', ...o });
const k = (g, ...t) => t.map(x => ({ g, t: x }));

const U = (id, n, opis, objaw, stan, ile, t) => ({ id, n, opis, objaw, wplyw: { stan, ile }, komentarz: { g: 'mietek', t } });
export const USTERKI_SMIESZNE = [
  U('luz_kierownicy', 'Luz w kierownicy', 'Kierownicą można zakręcić pół świata, zanim koła się dowiedzą.', 'Auto skręca z namysłem i po namyśle.', 'zawieszenie', .35,
    'Tu się nie kieruje, szefie. Tu się składa wniosek o skręt i czeka na odpowiedź.'),
  U('wydech_puszka', 'Wydech z puszki', 'Dziurę w rurze owinięto puszką po fasolce i drutem od wieszaka.', 'Buczy jak kocioł i pachnie obiadem.', 'silnik', .2,
    'Ktoś tu łatał wydech puszką po fasolce. Etykietę zostawił, żebyśmy znali rocznik.'),
  U('lusterko_tasma', 'Lusterko na taśmie', 'Lusterko trzyma się na szarej taśmie i dobrej woli.', 'Na zakrętach pokazuje niebo.', 'zawieszenie', .1,
    'Lusterko patrzy w chmury. Kierowca wie o pogodzie wszystko, a o sąsiednim pasie nic.'),
  U('pasek_rajstopa', 'Pasek z rajstopy', 'Zamiast paska osprzętu pracuje elegancka rajstopa w oczkach.', 'Ładowanie pojawia się i znika.', 'akumulator', .4,
    'Na kole pasowym rajstopa, szefie. Leci w niej oczko, więc mamy mało czasu.'),
  U('korek_wino', 'Korek od wina zamiast wlewu', 'Olej uszczelnia korek po winie półwytrawnym.', 'Spod maski kapie i pachnie piwnicą.', 'olej', .3,
    'Korek od wina w silniku. Rocznik może i dobry, ale olej ucieka jak z dziurawej konewki.'),
  U('wycieraczka_skarpeta', 'Wycieraczka ze skarpety', 'Guma odpadła, więc ramię ubrano w wełnianą skarpetę.', 'Po deszczu szyba wygląda jak za mgłą.', 'wycieraczki', .5,
    'Skarpeta na wycieraczce, i to jedna. Druga pewnie pilnuje tylnej szyby, której nie ma.'),
  U('chlodnica_musztarda', 'Chłodnica uszczelniona musztardą', 'Ktoś przeczytał o cudownym uszczelniaczu i pomylił słoiki.', 'Para pachnie jak przy kiełbasie z grilla.', 'chlodnica', .4,
    'Czuję musztardę w układzie chłodzenia. Brakuje tylko kiełbasy, bo ogień już blisko.'),
  U('akumulator_cegla', 'Akumulator na cegle', 'Mocowanie zastąpiła cegła dziurawka i sznurek od snopowiązałki.', 'Na wybojach gaśnie radio razem z resztą.', 'akumulator', .25,
    'Akumulator leży na cegle i jeździ luzem. Podskoczy na dziurze i mamy wieczór przy świecach.'),
  U('hamulec_lyzka', 'Łyżka przy zacisku', 'Klocek dociska zagięta łyżka stołowa po babci.', 'Przy hamowaniu dzwoni jak w barze mlecznym.', 'hamulce', .45,
    'Łyżka w hamulcu, szefie. Dzwoni ładnie, ale zatrzymuje się na tym tak sobie.'),
  U('rozrzad_znaki', 'Znaki malowane lakierem', 'Znaki rozrządu namalowano z pamięci lakierem do paznokci.', 'Silnik pracuje, jakby liczył na palcach.', 'rozrzad', .4,
    'Znaki rozrządu zrobione różowym lakierem. Ładny kolor, tylko każdy w innym miejscu.'),
  U('sprezyna_kloc', 'Klocek drewna w sprężynie', 'Pękniętą sprężynę podparto kawałkiem deski z płotu.', 'Tył stuka i skrzypi jak stare schody.', 'zawieszenie', .5,
    'W sprężynie siedzi deska z płotu. Zawieszenie drewniane, więc trzeba uważać na korniki.'),
  U('filtr_skarpeta', 'Filtr powietrza z firanki', 'Wkład filtra zastąpiono koronkową firanką.', 'Silnik kicha przy każdym dodaniu gazu.', 'silnik', .3,
    'Firanka zamiast filtra. Silnik ma teraz widok na ulicę i wszystkie jej pyłki.'),
  U('klema_spinacz', 'Klema na spinaczu', 'Przewód trzyma się klemy dzięki spinaczowi do bielizny.', 'Czasem odpala, a czasem tylko mruga.', 'akumulator', .35,
    'Klema na spinaczu od prania. Jak zawieje, to auto zostaje bez prądu i bez skarpetek.'),
  U('waz_ogrodowy', 'Wąż ogrodowy w chłodzeniu', 'Zielony wąż od podlewania przejął obowiązki przewodu.', 'Temperatura rośnie już po wyjeździe z bramy.', 'chlodnica', .5,
    'To jest wąż ogrodowy, nawet ma końcówkę do zraszania. Pomidory pewnie tęsknią.'),
  U('olej_sito', 'Miska olejowa na gumie do żucia', 'Pęknięcie w misce zaklejono solidną porcją gumy balonowej.', 'Zostawia za sobą ślad jak ślimak.', 'olej', .45,
    'Guma do żucia na misce olejowej. Miętowa, więc przynajmniej kałuża świeżo pachnie.'),
  U('plyn_herbata', 'Herbata w spryskiwaczu', 'W zbiorniczku pływa zaparzona torebka z cytryną.', 'Szyba lepi się i przyciąga osy.', 'wycieraczki', .25,
    'W spryskiwaczu herbata z cytryną i cukrem. Szyba słodka, osy już stoją w kolejce.'),
  U('pedal_drut', 'Pedał na drucie', 'Sprężynę pedału hamulca udaje gumka od słoika i drut.', 'Pedał wraca, kiedy ma na to ochotę.', 'hamulce', .35,
    'Pedał wraca na gumce od słoika. Babcia się ucieszy, że przetwory w końcu do czegoś jadą.'),
  U('lancuch_rozrzad', 'Napinacz z magnesem z lodówki', 'Luźny łańcuch pilnują magnesy z pamiątkami znad morza.', 'Grzechocze na zimno i na ciepło.', 'rozrzad', .3,
    'W silniku magnesy z wakacji. Łańcuch zwiedził już latarnię morską i dwa molo.'),
  U('tlok_mysz', 'Spiżarnia myszy w dolocie', 'Myszy urządziły w przewodach zimowy magazyn orzechów.', 'Dławi się i chrupie przy przyspieszaniu.', 'silnik', .4,
    'Mamy w dolocie mysią spiżarnię. Orzechów na całą zimę, a mocy na pół podwórka.'),
  U('amortyzator_pilka', 'Piłka zamiast odboju', 'Między nadwoziem a wahaczem tkwi gumowa piłka plażowa.', 'Po każdym progu auto kłania się trzy razy.', 'zawieszenie', .4,
    'Odbój z piłki plażowej. Skacze tak wesoło, że aż żal zabierać dzieciom zabawkę.'),
];

export const NAPRAWY = {
  sztuka: {
    n: 'Zgodnie ze sztuką', opis: 'Nowe części, klucz dynamometryczny i rachunek, który boli tylko raz.',
    teksty: ['Zrobione jak w książce.', 'Nowa część, nowe życie.', 'Dokręcone z wyczuciem.', 'Nic nie zostało na stole.', 'Mietek kiwa z uznaniem.', 'Spokój na długie lata.'],
  },
  janusz: {
    n: 'Na Janusza', opis: 'Tanio i od ręki: trytytka, szara taśma i wiara. Czasem puszcza.',
    teksty: ['Trytytka zaciągnięta do oporu.', 'Trzy trytytki, bo dwie to ryzyko.', 'Szara taśma owinięta z zapasem.', 'Trytytka trzyma trytytkę.', 'Końcówka ucięta, wygląda fabrycznie.',
      'Drut od wieszaka pilnuje porządku.', 'Taśma w kolorze nadwozia, prawie.', 'Czarna trytytka, czyli wersja elegancka.', 'Sznurek po kiełbasie dał radę.', 'Jak się rusza, to dołożyć taśmy.'],
    puscilo: ['Trytytka pękła z głośnym pstryknięciem.', 'Taśma puściła na pierwszym słońcu.', 'Część wysiadła na rondzie i poszła swoją drogą.', 'Drut się rozgiął, bo miał inne plany.',
      'Klej odpuścił, gdy tylko zrobiło się ciepło.', 'Prowizorka odeszła bez pożegnania.', 'Został po naprawie sam zwisający ogonek trytytki.', 'Klient przyniósł twoją naprawę w reklamówce.'],
  },
  patent: {
    n: 'Patent z garażu', opis: 'Z tego, co leży pod ręką. Albo klapa, albo geniusz.',
    udany: ['Rondel z kuchni działa jak nowa osłona pod silnik.', 'Dętka rowerowa pocięta na gumki uciszyła cały wydech.', 'Sprężyna od trampoliny ściąga pedał lepiej niż oryginał.',
      'Nakrętka od słoika okazała się idealną zaślepką.', 'Stara lodówka oddała kratkę na chłodzenie hamulców.', 'Blacha z puszki po farbie załatała próg na medal.',
      'Smycz Azora trzyma osłonę, a Azor chodzi luzem i dumny.', 'Wentylator z biurka chłodzi chłodnicę jak w sanatorium.', 'Szczotka od zmiotki uszczelniła drzwi lepiej niż guma.', 'Zawias od szafki naprawił klapkę wlewu na zawsze.'],
    klapa: ['Patent odpadł, zanim zdążyłeś się pochwalić.', 'Coś zasyczało, a potem zrobiło się bardzo cicho.', 'Rondel dzwoni na każdej dziurze, słychać na rynku.', 'Zostały dwie śruby i jedna wielka niewiadoma.',
      'Azor poznał swoją smycz i odebrał ją w biegu.', 'Konstrukcja zadziałała odwrotnie, ale za to mocno.', 'Mietek patrzy, milczy i idzie po gaśnicę.', 'Garażowy wynalazek wraca do garażu na lawecie.'],
  },
};

const P = (n, ok, zle) => ({ n, ok, zle });
export const SKP = {
  nazwa: 'GRZMOT – Główny Rejonowy Zakład Mierzenia, Opukiwania i Trzepania',
  diagnosta: {
    imie: 'Inspektor Hieronim Pieczątka',
    wyglad: W({ wasy: true, lysy: true, okulary: true, stary: true, wlosy: '#8a8580', ubranie: '#5b5f66' }),
    powitanie: k('diagnosta', 'Dzień dobry. Proszę nie uśmiechać się do protokołu, on tego nie uwzględnia.',
      'Pojazd ustawić prosto, silnik zgasić, nadzieję zostawić przy bramie wjazdowej.',
      'Nazywam się Pieczątka i przybijam wyłącznie to, co sam zdołałem opukać.',
      'Proszę podjechać na kanał. Powoli, ja widzę już z daleka i niestety nie zapominam.'),
    zdane: k('diagnosta', 'Wynik pozytywny. Piszę to z niechęcią, ale zgodnie z prawdą urzędową.',
      'Przeszedł pan badanie. Proszę odjechać, zanim znajdę coś pod dywanikiem.',
      'Pieczątka przybita. Pojazd może się poruszać, a ja mogę wrócić do kanapki.',
      'Usterek nie stwierdzam. Sprawdziłem dwukrotnie, bo sam sobie nie dowierzałem.'),
    oblane: k('diagnosta', 'Wynik negatywny. Ten pojazd może się poruszać jedynie w kierunku warsztatu.',
      'Nie przybiję. Pieczątka odmawia współpracy, a ja ją w tym całkowicie popieram.',
      'Protokół ma dwie strony, a usterki nie zmieściły się nawet na marginesie.',
      'Proszę to zabrać i naprawić. Ja tymczasem przewietrzę sobie stanowisko.',
      'Odmowa dopuszczenia. Zapraszam ponownie, najlepiej innym samochodem.'),
    tasma: k('diagnosta', 'Widzę szarą taśmę. Taśma nie figuruje w katalogu części zamiennych.',
      'Ta trytytka trzyma coś ważnego. Proszę mi nie mówić co, bo będę musiał zapisać.',
      'Pod taśmą jest dziura, a pod dziurą druga taśma. Gratuluję konsekwencji.'),
  },
  punkty: {
    hamulce: P('Hamulce', ['Hamuje równo na obu stronach.', 'Pedał twardy jak urzędnik.', 'Zatrzymuje się tam, gdzie kazano.'],
      ['Pojazd hamuje głównie siłą woli kierowcy.', 'Lewe koło hamuje, prawe się zastanawia.', 'Pedał sięga do samej podłogi i jeszcze prosi.', 'Klocki cienkie jak opłatek.']),
    swiatla: P('Światła', ['Świecą tam, gdzie trzeba.', 'Komplet żarówek obecny.', 'Kierunkowskazy mrugają w rytm.'],
      ['Jedno światło mierzy w gniazdo bociana.', 'Kierunkowskaz pokazuje stronę na chybił trafił.', 'Stop świeci tylko w dni parzyste.', 'Klosz zastąpiony słoikiem po ogórkach.']),
    zawieszenie: P('Zawieszenie', ['Bez luzów i bez skrzypienia.', 'Sprężyny trzymają fason.', 'Próg zwalniający pokonany z godnością.'],
      ['Po naciśnięciu błotnika auto buja się do teraz.', 'Luz pozwala wyjąć koło na spacer.', 'Sprężyna pęknięta i obrażona.', 'Stuka w tempie marsza.']),
    spaliny: P('Spaliny', ['Z rury czysto.', 'Pomiar w normie.', 'Azor nawet nie kicha.'],
      ['Po pomiarze stanowisko wymagało mgielnych świateł.', 'Miernik poprosił o przerwę.', 'Dym w kolorze niezgodnym z żadnym przepisem.', 'Wydech kończy się w połowie auta.']),
    nadwozie: P('Nadwozie', ['Blacha cała, mocowania pewne.', 'Rdza nieobecna lub dobrze ukryta.', 'Drzwi otwierają się zgodnie z zamiarem.'],
      ['Przez próg widać asfalt i kawałek przyszłości.', 'Błotnik trzyma się wyłącznie z przyzwyczajenia.', 'Drzwi otwierają się samoczynnie z uprzejmości.', 'Rdza pełni funkcję konstrukcyjną.']),
    zderzeniowy: P('Próba zderzeniowa', ['Kabina zachowała kształt.', 'Manekin wysiadł o własnych siłach.', 'Zderzak przyjął cios z klasą.'],
      ['Manekin złożył pisemną skargę.', 'Przód skrócił się do rozmiaru walizki.', 'Poduszką powietrzną okazała się zwykła poduszka.', 'Ściana wyszła z próby bez zarysowania, pojazd nie.']),
  },
};

export const KOMIS = {
  opisy: ['Odpala od pierwszego razu, jeśli pierwszy raz potraktować szeroko.', 'Właściciel rozstaje się z bólem serca i pleców, bo często pchał.',
    'Bezwypadkowy w tej części, którą da się obejrzeć.', 'Klimatyzacja ręczna: korbka do szyby działa bez zarzutu.', 'Silnik pracuje cicho, szczególnie kiedy jest wyłączony.',
    'Do drobnych poprawek: koło, drzwi i ogólne wrażenie.', 'Lakier oryginalny, a dorabiany gratis w trzech odcieniach.', 'Bagażnik pojemny, zmieści zapasowy silnik, który dorzucam.',
    'Garażowany pod chmurką, chmurka bardzo szczelna nie była.', 'Po dziadku, który jeździł ostrożnie, głównie po polu.', 'Idealny dla początkujących, bo nie rozpędza się do głupot.',
    'W zestawie pies z tyłu, kiwający głową. Głowa sprawna.', 'Świeżo po myciu, co całkowicie zmienia jego charakter.', 'Cena do negocjacji, rdza już się nie targuje.'],
  kupcy: [
    { imie: 'Pan Alojzy', g: 'starszy', t: 'Obejrzę, ostukam i powiącham. Za mojej młodości auto pachniało benzyną, a nie choinką.' },
    { imie: 'Pani Bogumiła', g: 'babcia', t: 'Wnusiu, a zmieści się tam dwanaście słoików ogórków i ja z parasolką?' },
    { imie: 'Pani Lidia', g: 'klientka', t: 'Kolor ładny, biorę pod uwagę. A silnik to on ma, czy trzeba dokupić?' },
    { imie: 'Kamil', g: 'klient', t: 'Pierwsze auto w życiu. Proszę powiedzieć, że jest szybkie, a ja udam, że się znam.' },
    { imie: 'Pan Cezary', g: 'klient', t: 'Przyszedłem z miernikiem lakieru, latarką i szwagrem. Szwagier jest najgorszy.' },
    { imie: 'Pani Wioletta', g: 'klientka', t: 'Lusterko w daszku jest? Bez tego nie ma o czym rozmawiać, proszę pana.' },
    { imie: 'Pan Eustachy', g: 'starszy', t: 'Dam połowę i kosz jabłek. Jabłka są w lepszym stanie niż ten błotnik.' },
    { imie: 'Pani Honorata', g: 'babcia', t: 'Ja już nie prowadzę, ale kurom potrzebny porządny, przewiewny domek.' },
    { imie: 'Pani Sylwia', g: 'klientka', t: 'Potrzebuję czegoś, co dojedzie do pracy i z powrotem, najlepiej w ten sam dzień.' },
    { imie: 'Darek', g: 'klient', t: 'Zdjęcie w ogłoszeniu było ładniejsze. To na pewno ten sam samochód, szefie?' },
  ],
  targi: ['Klient ogląda oponę i wzdycha, żeby zbić cenę.', 'Uścisk dłoni wisi w powietrzu, brakuje tylko kwoty.', 'Szwagier klienta znalazł rysę i jest z siebie dumny.',
    'Klient udaje, że odchodzi, i zerka przez ramię.', 'Dorzucasz choinkę zapachową, negocjacje nabierają tempa.', 'Pada propozycja rozłożenia ceny na trzy wypłaty i kurę.'],
};

const Pr = (imie, ksywa, cecha, g, wyglad, opis, kwestia) => ({ imie, ksywa, opis, cecha, wyglad: W(wyglad), g, kwestia });
export const PRACOWNICY = [
  Pr('Bartek', 'Błyskawica', 'szybki', 'klient', { czapka: true, wlosy: '#101010', ubranie: '#c0392b' }, 'Zdejmuje koło, zanim klient zdąży wysiąść.', 'Zanim szef skończy mówić, ja już mam koło w ręku. Tylko czasem z cudzego auta.'),
  Pr('Zofia', 'Suwmiarka', 'dokladny', 'klientka', { kobieta: true, okulary: true, wlosy: '#2b2320', ubranie: '#2e6f57' }, 'Mierzy dwa razy, a potem jeszcze raz dla przyjemności.', 'Śruba była dokręcona prawie dobrze. Prawie to u mnie jest słowo nieprzyzwoicie brzydkie.'),
  Pr('Władek', 'Za Słoik', 'tani', 'starszy', { lysy: true, wasy: true, stary: true, wlosy: '#8c8780', ubranie: '#6b5b3e' }, 'Przyjmuje wypłatę częściowo w przetworach.', 'Dużo nie chcę, szefie. Kąt przy piecu, herbata i słoik smalcu na piątek.'),
  Pr('Oliwia', 'Miodousta', 'zlotousty', 'klientka', { kobieta: true, wlosy: '#b5651d', ubranie: '#7b3fa0' }, 'Sprzeda wymianę powietrza w oponach z uśmiechem.', 'Klient przyszedł po żarówkę, a wyjdzie z żarówką, przeglądem i poczuciem szczęścia.'),
  Pr('Leszek', 'Poduszka', 'spioch', 'klient', { broda: true, wlosy: '#5a4632', ubranie: '#34495e' }, 'Śpi w kanale, bo tam chłodno i nikt nie depcze.', 'Ja nie śpię, szefie. Słucham silnika z zamkniętymi oczami, tylko bardzo długo.'),
  Pr('Irmina', 'Audycja', 'gadula', 'klientka', { kobieta: true, czapka: true, wlosy: '#d9a441', ubranie: '#d35400' }, 'Zaczyna od klocków, kończy na weselu kuzynki.', 'Te klocki to mi przypominają wesele kuzynki, bo tam też wszystko piszczało do rana.'),
  Pr('Teodor', 'Profesor', 'dokladny', 'starszy', { okulary: true, stary: true, broda: true, wlosy: '#d8d4cc', ubranie: '#4a4e69' }, 'Każdą naprawę poprzedza krótkim wykładem.', 'Proszę spojrzeć na ten gaźnik. Takich już nie robią i pod wieloma względami słusznie.'),
  Pr('Kuba', 'Turbinka', 'szybki', 'klient', { wlosy: '#e0b15a', ubranie: '#1f7a8c' }, 'Biega po warsztacie, nawet kiedy niesie herbatę.', 'Skończone, szefie! Co skończone, to jeszcze sprawdzimy, ale tempo było piękne.'),
  Pr('Genowefa', 'Śrubka', 'tani', 'starszy', { kobieta: true, stary: true, okulary: true, wlosy: '#c9c5c0', ubranie: '#8d6a9f' }, 'Ma własne klucze i kapcie, nie marnuje ani podkładki.', 'Podkładki się nie wyrzuca, kochany. Podkładkę się myje i odkłada do pudełka po kremie.'),
  Pr('Rafał', 'Uścisk', 'zlotousty', 'klient', { okulary: true, wlosy: '#33251a', ubranie: '#22577a' }, 'Klienci wychodzą biedniejsi i wdzięczni.', 'Droga pani, to nie jest wymiana oleju. To jest spa dla silnika z opieką na miejscu.'),
  Pr('Marlena', 'Drzemka', 'spioch', 'klientka', { kobieta: true, wlosy: '#1c1c1c', ubranie: '#566573' }, 'Po obiedzie przez godzinę jest dostępna tylko duchem.', 'Pięć minutek na oponach i wracam do żywych. Proszę mnie nie budzić udarowym.'),
  Pr('Stefan', 'Gazetka', 'gadula', 'starszy', { wasy: true, czapka: true, stary: true, wlosy: '#9b948c', ubranie: '#7a5c3a' }, 'Wie, kto w Blachowicach wymienił wydech i dlaczego.', 'A słyszał szef, że piekarz kupił nowe felgi? Ja też nie słyszałem, ale już wiem.'),
  Pr('Ignacy', 'Imadło', 'dokladny', 'klient', { lysy: true, broda: true, wlosy: '#3a2c22', ubranie: '#2f3e46' }, 'Mówi mało, dokręca równo, kubek stoi zawsze uchem w prawo.', 'Narzędzia leżą według rozmiaru. Jak ktoś je pomiesza, to będę bardzo cicho zły.'),
  Pr('Nikola', 'Iskierka', 'szybki', 'klientka', { kobieta: true, okulary: true, wlosy: '#a8323e', ubranie: '#e6a817' }, 'Spawa, zanim ktoś zdąży zapytać, czy wolno.', 'Przyspawane, ostudzone i pomalowane. Teraz proszę powiedzieć, co to właściwie było.'),
];

export const WYMOWKI = [
  'Klucz sam wpadł do kanału i nie chce wyjść.', 'Azor siedział na instrukcji, więc została jedynie intuicja.', 'Ta śruba była zapieczona jeszcze przed powstaniem warsztatu.',
  'Miała być godzina, ale śruby są dzisiaj bardzo uparte.', 'Czekam, aż klej przemyśli swoje zachowanie.', 'To nie spóźnienie, to docieranie do pracy na zimnym silniku.',
  'Budzik działa, tylko nie ma do mnie przekonania.', 'Część przyszła dobra, ale do zupełnie innego auta.', 'Herbata była za gorąca, a bez herbaty ręce nie słuchają.',
  'Ktoś przestawił młotek i straciłem całą orientację.', 'Sąsiad poprosił o pomoc z kosiarką i tak jakoś zeszło.', 'Rower ma flaka, a przecież nie wypada przyjść piechotą.',
  'Nie śpię, tylko sprawdzam podłogę z bardzo bliska.', 'Krzysztof opowiadał o gaźnikach i nie dało się przerwać.',
];

const Dz = (id, n, opis, klientela, zart) => ({ id, n, opis, klientela, zart });
export const DZIELNICE = [
  Dz('blokowisko', 'Osiedle Wielkiej Płyty', 'Bloki, trzepaki i parking, na którym każdy ma swoje święte miejsce.', 'Dużo drobnych napraw, liczą każdy grosz, płacą w terminie.', 'Tu alarm samochodowy zastępuje kukułkę w zegarze.'),
  Dz('rynek', 'Stary Rynek', 'Kocie łby, kamienice i gołębie z wyrobionymi poglądami.', 'Kupcy i urzędnicy, chcą szybko i żeby nie było widać śladów.', 'Po bruku zawieszenie samo zgłasza się na przegląd.'),
  Dz('przemyslowa', 'Dzielnica Przemysłowa', 'Hale, kominy i dostawczaki, które pamiętają jeszcze pierwszą zmianę.', 'Firmy z flotami, dużo roboty, faktury i pośpiech.', 'Tu smar na rękach to strój wyjściowy.'),
  Dz('willowa', 'Wzgórze Willowe', 'Równe żywopłoty, podjazdy z kostki i bramy na pilota.', 'Zamożni i wymagający, płacą dobrze za czyste dywaniki.', 'Rysę na lakierze leczy się tu u psychologa.'),
  Dz('wies', 'Podblachowice', 'Remiza, sklep, pola i droga z dziurami o własnych nazwach.', 'Gospodarze i emeryci, płacą różnie, czasem jajkami.', 'Kura w bagażniku nie jest usterką, tylko pasażerem.'),
];

export const KONSTRUKTOR = {
  start: k('mietek', 'Szefie, mamy spawarkę, rury i wolne popołudnie. Z tego zwykle powstają legendy.',
    'Budujemy od ramy. Najpierw prosto, potem ładnie, a na końcu żeby jeszcze skręcało.',
    'Rozłóż rury na podłodze i nie pozwól Azorowi żadnej porwać. To nie są patyki.'),
  ramy: [
    { id: 'kratownica', n: 'Kratownica', opis: 'Trójkąty z rur: lekka i sztywna, a spawania na trzy wieczory.' },
    { id: 'kubelek', n: 'Kubełek', opis: 'Prosta wanna z blachy: tania, odporna i wygodna jak balia.' },
    { id: 'klin', n: 'Klin', opis: 'Niski nos i wysoki ogon: kroi powietrze i haczy o każdy próg.' },
    { id: 'cygaro', n: 'Cygaro', opis: 'Smukła beczułka z dawnych torów: mały opór, ciasno w biodrach.' },
  ],
  ochrzczenie: k('mietek', 'Ochrzcijmy go jak należy. Oranżadą po masce, bo szampana nie ma w budżecie.',
    'Wóz bez imienia nie odpala. To nie przesąd, to doświadczenie z poniedziałków.',
    'No, ma już nazwę. Teraz musi na nią zasłużyć, najlepiej nie gubiąc kół.'),
  nazwy: ['Rurociąg', 'Latająca Balia', 'Szwagrolot', 'Zardzewiała Strzała', 'Pogromca Progów', 'Teściowa Na Gazie', 'Kompot Turbo', 'Blaszany Borsuk',
    'Trytytkowy Grom', 'Wściekła Taczka', 'Słoik Prędkości', 'Cichy Zygmunt', 'Ogórek Bojowy', 'Wielki Zgrzyt', 'Rakieta z Piwnicy', 'Pan Dymek',
    'Krzywy Orzeł', 'Smarowny Ryś', 'Galopująca Wanna', 'Ostatnia Śrubka'],
};

const G = (n, opis, uzycie, cena) => ({ n, opis, uzycie, cena });
export const GADZETY = {
  sol: G('Sól pod koła', 'Worek gruboziarnistej soli. Rywale za tobą tracą przyczepność i fason.', 'Sól poszła pod koła!', 300),
  skok: G('Turbo-skok', 'Siłowniki, które podrzucają auto nad przeszkodą jak żabę.', 'Hop i nad tym!', 1500),
  kaseta: G('Kaseciak dopingowy', 'Taśma z okrzykami Mietka. Silnik słucha i ciągnie mocniej.', 'Kaseta gra, pedał w podłogę!', 600),
  olej: G('Konewka oleju', 'Rozlewa za tobą śliską niespodziankę dla pościgu.', 'Ślisko za plecami!', 350),
  dym: G('Zasłona dymna', 'Rura od pieca, garść starych szmat i przełącznik. Kto jedzie za Tobą, jedzie na pamięć.', 'Dymu tyle, że straż zadzwoniła z pytaniem!', 320),
  piana: G('Armatka z pianą', 'Myjnia bezdotykowa na kółkach. Trafia w szybę najbliższego rywala.', 'Mycie szyb gratis, bez spłukiwania!', 380),
  gwozdzie: G('Kubeł gwoździ', 'Zostały po remoncie szopy. Rozsypujesz za sobą, a opony rywali sprzątają.', 'Gwoździe na drogę! Smacznego, opony!', 260),
  golebie: G('Klatka gołębi', 'Otwierasz klapkę i rywal ma na szybie pierzastą zasłonę.', 'Ptaki w powietrzu!', 450),
  magnes: G('Magnes ze złomowiska', 'Przyciąga cię do auta przed tobą i oszczędza paliwo.', 'Magnes chwycił!', 900),
  kolce: G('Kolczatka', 'Rzucasz za siebie listwę z kolcami. Kto najedzie, ten łapie gumę. Ty też.', 'Kolce leżą. Nie zawracaj!', 650),
  detektor: G('Detektor usterek', 'Piszczy przy ukrytych wadach, zwłaszcza przy tych zamalowanych.', 'Coś tu piszczy!', 700),
};
