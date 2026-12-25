// Druga seria usterek: nowoczesne układy, skargi klientów i demony diagnosty. Bez DOM i bez importów.
// dz: dziedzina, trud 1..4, poz: poziom warsztatu, rocz: najstarszy rocznik, ev: 'ev' | 'hyb' | 'spal', diesel: tylko diesel.

export const ROBOTY2 = {
  // poziom 1
  przepustnica: { n: 'Przepustnica do czyszczenia', gra: 'klucz', h: 0.5, cz: 40, rob: 120, wpl: 'silnik', ikona: 'silnik', dz: 'silnik', trud: 1, poz: 1, rocz: 1995, ev: 'spal', benz: true },
  kabinowy:     { n: 'Filtr kabinowy i odgrzybianie', gra: 'filtr', h: 0.5, cz: 50, rob: 80, ikona: 'chlodnica', dz: 'mechanika', trud: 1, poz: 1, rocz: 1995, filtr: ['przedmuch', 'odkurz', 'umyj'] },
  tarcze_tyl:   { n: 'Tarcze i klocki z tyłu', gra: 'hamulce', h: 0.5, cz: 150, rob: 200, wpl: 'hamulce', ikona: 'tarcza', dz: 'mechanika', trud: 1, poz: 1 },
  reczny:       { n: 'Hamulec ręczny', gra: 'klucz', h: 0.5, cz: 60, rob: 130, wpl: 'hamulce', ikona: 'tarcza', dz: 'mechanika', trud: 1, poz: 1 },
  szyberdach:   { n: 'Szyberdach', gra: 'kable', h: 0.5, cz: 90, rob: 170, ikona: 'lusterko', dz: 'blacharka', trud: 2, poz: 1, rocz: 1988 },
  filtr_pow:    { n: 'Filtr powietrza', gra: 'filtr', h: 0.5, cz: 70, rob: 90, wpl: 'silnik', ikona: 'tasma', dz: 'silnik', trud: 1, poz: 1, ev: 'spal', filtr: ['przedmuch', 'odkurz', 'umyj'] },
  wezyk:        { n: 'Pęknięty przewód hamulcowy', gra: 'wezyk', h: 0.75, cz: 60, rob: 190, wpl: 'hamulce', ikona: 'olej', dz: 'mechanika', trud: 1, poz: 1 },
  wydech_z:     { n: 'Zapchany wydech', gra: 'zatkany', h: 0.5, cz: 0, rob: 170, wpl: 'silnik', ikona: 'tasma', dz: 'mechanika', trud: 1, poz: 1, ev: 'spal' },
  podloga:      { n: 'Przegniła podłoga', gra: 'spawanie', h: 1.5, cz: 130, rob: 420, ikona: 'mlotek', dz: 'blacharka', trud: 2, poz: 1, stary: 2008, filtr: ['pralka', 'dywan'] },
  // poziom 2
  egr:          { n: 'Zawór EGR', gra: 'filtr', h: 0.5, cz: 220, rob: 230, wpl: 'silnik', ikona: 'tasma', dz: 'silnik', trud: 2, poz: 2, rocz: 1998, ev: 'spal', diesel: true },
  zarowe:       { n: 'Świece żarowe', gra: 'bezpieczniki', h: 0.5, cz: 180, rob: 220, wpl: 'silnik', ikona: 'silnik', dz: 'silnik', trud: 2, poz: 2, ev: 'spal', diesel: true },
  lambda:       { n: 'Sonda lambda', gra: 'kable', h: 0.5, cz: 200, rob: 180, wpl: 'silnik', ikona: 'lupa', dz: 'elektryka', trud: 2, poz: 2, rocz: 1992, ev: 'spal', benz: true },
  poduszki:     { n: 'Poduszki silnika', gra: 'sruby', h: 0.75, cz: 170, rob: 260, wpl: 'zawieszenie', ikona: 'amortyzator', dz: 'mechanika', trud: 2, poz: 2, ev: 'spal' },
  abs:          { n: 'Czujnik ABS', gra: 'kable', h: 0.5, cz: 120, rob: 190, wpl: 'hamulce', ikona: 'kolo', dz: 'elektryka', trud: 2, poz: 2, rocz: 1999 },
  // poziom 3
  gniazdo:      { n: 'Gniazdo ładowania', gra: 'bezpieczniki', h: 0.5, cz: 450, rob: 350, wpl: 'akumulator', ikona: 'bateria', dz: 'elektryka', trud: 2, poz: 3, rocz: 2010, ev: 'ev', hv: true },
  rekuperacja:  { n: 'Hamowanie rekuperacyjne', gra: 'kable', h: 0.75, cz: 380, rob: 480, wpl: 'hamulce', ikona: 'nitro', dz: 'elektryka', trud: 3, poz: 3, rocz: 2000, ev: 'hyb', hv: true },
  wtryski:      { n: 'Wtryskiwacze', gra: 'klucz', h: 1, cz: 650, rob: 450, wpl: 'silnik', ikona: 'olej', dz: 'silnik', trud: 3, poz: 3, rocz: 1995, ev: 'spal' },
  wspomaganie:  { n: 'Pompa wspomagania', gra: 'olej', h: 0.75, cz: 420, rob: 380, ikona: 'ustawienia', dz: 'mechanika', trud: 2, poz: 3, rocz: 1990, ev: 'term' },
  progi:        { n: 'Skorodowane progi', gra: 'spawanie', h: 1.5, cz: 260, rob: 700, ikona: 'mlotek', dz: 'blacharka', trud: 3, poz: 3, filtr: ['pianka', 'trzepak', 'pralka'] },
  // poziom 4
  chlodz_bat:   { n: 'Chłodzenie baterii', gra: 'olej', h: 1, cz: 750, rob: 650, wpl: 'chlodnica', ikona: 'chlodnica', dz: 'elektryka', trud: 3, poz: 4, rocz: 2010, ev: 'ev', woda: true, hv: true },
  lozyska_ev:   { n: 'Łożyska silnika elektrycznego', gra: 'sruby', h: 1.5, cz: 900, rob: 900, wpl: 'silnik', ikona: 'ustawienia', dz: 'mechanika', trud: 3, poz: 4, rocz: 2000, ev: 'hyb', hv: true },
  dpf:          { n: 'Zapchany filtr DPF', gra: 'filtr', h: 1, cz: 1200, rob: 600, wpl: 'silnik', ikona: 'tasma', dz: 'silnik', trud: 3, poz: 4, rocz: 2005, ev: 'spal', diesel: true },
  sprezarka:    { n: 'Sprężarka klimatyzacji', gra: 'rozrzad', h: 1, cz: 1100, rob: 550, ikona: 'chlodnica', dz: 'mechanika', trud: 3, poz: 4, rocz: 1995, klim: true },
  maglownica:   { n: 'Maglownica', gra: 'sruby', h: 1.5, cz: 950, rob: 800, wpl: 'zawieszenie', ikona: 'klucz', dz: 'mechanika', trud: 3, poz: 4 },
  pneumat:      { n: 'Zawieszenie pneumatyczne', gra: 'pneumat', h: 1.5, cz: 900, rob: 750, wpl: 'zawieszenie', ikona: 'amortyzator', dz: 'mechanika', trud: 3, poz: 4, tylko: ['phaeton', 'maybach', 'bentley', 'klasas', 'lexus'] },
  komfort:      { n: 'Zalany moduł komfortu', gra: 'bezpieczniki', h: 1, cz: 700, rob: 600, ikona: 'zamek', dz: 'elektryka', trud: 3, poz: 4, tylko: ['phaeton', 'passat', 'bentley', 'klasas', 'maybach'] },
  // poziom 5
  bateria_hv:   { n: 'Bateria trakcyjna', gra: 'bezpieczniki', h: 2.5, cz: 3000, rob: 1500, wpl: 'akumulator', ikona: 'bateria', dz: 'elektryka', trud: 4, poz: 5, rocz: 2000, ev: 'hyb', hv: true },
  falownik:     { n: 'Falownik', gra: 'kable', h: 1.5, cz: 2400, rob: 1200, wpl: 'akumulator', ikona: 'nitro', dz: 'elektryka', trud: 4, poz: 5, rocz: 2000, ev: 'hyb', hv: true },
  skrzynia_b:   { n: 'Remont skrzyni biegów', gra: 'rozrzad', h: 2.5, cz: 1800, rob: 1400, ikona: 'ustawienia', dz: 'mechanika', trud: 4, poz: 5, ev: 'term' },
  kamery:       { n: 'Kamera i czujniki parkowania', gra: 'kable', h: 1, cz: 800, rob: 700, ikona: 'kamera', dz: 'elektryka', trud: 3, poz: 5, rocz: 2015 },
};

export const OBJAWY2 = {
  przepustnica: ['Obroty na postoju falują, jakby auto ćwiczyło oddychanie.', 'Wciskam gaz, a ono najpierw pyta, czy na pewno.', 'Gaśnie na światłach akurat przy zielonym.', 'Sam sobie dodaje gazu, taki samodzielny.', 'Przy ruszaniu zamyśla się na dwie sekundy.', 'Jedzie jak uczeń na pierwszej jeździe: szarp, pauza, szarp.'],
  kabinowy: ['Po włączeniu nawiewu pachnie jak w starej piwnicy.', 'Kicham od samego wsiadania.', 'Z kratek wyleciał listek z zeszłej jesieni. I drugi.', 'Szyby parują, a nawiew dmucha jak zmęczony chomik.', 'Teściowa mówi, że w aucie mam mokrego psa. Nie mam psa.', 'Dmuchawa wyje na czwórce, a wieje jak na zerówce.'],
  filtr_pow: ['Dyszy pod górkę jak ja po schodach.', 'Pali więcej, a jedzie jakby mniej.', 'Pod maską znalazłem liście, piórko i chyba kanapkę.', 'Gaz w podłogę, a on tylko wzdycha.', 'Wracałem polną drogą, od tej pory jest zmulony.', 'Silnik oddycha jak przez szalik.'],
  wezyk: ['Pedał wpada do podłogi i macha mi stamtąd.', 'Przy kole mokra plama, a wczoraj nie padało.', 'Muszę pompować nogą, zanim zacznie stawać.', 'Płynu w zbiorniczku ubywa, a nikt nie pije.', 'Hamulec miękki jak bułka z marketu.', 'Po wciśnięciu pedału coś kapie na felgę.'],
  wydech_z: ['Odpala i zaraz gaśnie, jakby się rozmyślił.', 'Mocy zero, za to bulgocze.', 'Dzieci sąsiada chichoczą, ilekroć ruszam.', 'Z rury prawie nic nie leci, a silnik się dusi.', 'Stał miesiąc na działce i coś się tam wprowadziło.', 'Na gazie robi pyrk i tyle.'],
  tarcze_tyl: ['Z tyłu coś zgrzyta, ilekroć zwalniam.', 'Tylna felga parzy, jakby wyszła z piekarnika.', 'Pasażerowie z tyłu twierdzą, że ktoś pod nimi ostrzy noże.', 'Przy hamowaniu tył piszczy sopranem.', 'Tylne koła są czyste, za to rysują sobie rowki na tarczkach.', 'Stuk, pisk i zapach żelazka, wszystko za plecami.'],
  reczny: ['Zaciągam wajchę, a auto i tak idzie na spacer.', 'Dźwignia chodzi do sufitu i niczego nie łapie.', 'Na górce podkładam cegłę, wożę ją w bagażniku.', 'Po postoju jedno koło dalej stoi, choć reszta rusza.', 'Rano znalazłem auto pod płotem sąsiada. Nie piliśmy razem.', 'Klika tyle razy, że można liczyć owce.'],
  szyberdach: ['W deszczu mam prysznic prosto na przedziałek.', 'Zamknął się do połowy i dalej nie chce.', 'Coś nad głową bzyczy, a dziura zostaje.', 'Przy setce gwiżdże mi w czapkę.', 'Podsufitka ma plamę w kształcie województwa.', 'Otwiera się sam na myjni, ma poczucie humoru.'],
  egr: ['Dusi się na niskich obrotach, jakby oddychał własnym oddechem.', 'Spod rury leci sadza i ląduje na praniu sąsiadki.', 'Rozpędza się jak po obiedzie u babci.', 'Kontrolka silnika świeci i mówi, że to nic, ale świeci.', 'Na dwójce szarpie, jakby się zapowietrzył.', 'Mocy nie ma, za to dymu pod dostatkiem.'],
  zarowe: ['Zimą rano kręci, kręci i tylko kręci.', 'Po odpaleniu przez minutę dymi na biało i klekocze.', 'Sprężynka na desce mruga, jakby wysyłała alfabetem Morse’a.', 'Latem pali od strzała, przy mrozie udaje posąg.', 'Pierwsze pół kilometra jedzie na trzech nogach.', 'Muszę mu rano robić herbatkę, bo nie wstanie.'],
  lambda: ['Pali tyle, że dystrybutor mówi mi po imieniu.', 'Z rury śmierdzi jak z jajecznicy sprzed tygodnia.', 'Żółta lampka zapaliła się i zamieszkała na stałe.', 'Na przeglądzie spaliny wyszły z oceną niedostateczną.', 'Silnik nie wie, czy jest głodny, czy przejedzony.', 'Świeżo zatankowałem, a wskazówka już tęskni za stacją.'],
  poduszki: ['Na biegu jałowym trzęsie mi się plomba w zębie.', 'Przy ruszaniu coś pod maską robi łup.', 'Lewarek tańczy sam, bez muzyki.', 'Silnik się kłania przy każdym dodaniu gazu.', 'Kubek z kawą przejechał sam całą deskę.', 'Lusterko drży tak, że z tyłu widzę dwa tiry zamiast jednego.'],
  abs: ['Żółta kontrolka z trzema literami świeci jak latarnia.', 'Przy parkowaniu pedał hamulca kopie mnie w stopę.', 'Na suchym asfalcie terkocze jak na lodzie.', 'Prędkościomierz czasem myśli, że stoimy.', 'Przed samym zatrzymaniem coś grzechocze w pedale.', 'Jedno koło chyba nie mówi reszcie auta, jak szybko się kręci.'],
  gniazdo: ['Wtyczka wchodzi, a auto udaje, że jej nie widzi.', 'Zostawiłem na noc na kablu, rano było tyle samo.', 'Klapka od tankowania prądu trzyma się na słowo.', 'Ładuje tylko, gdy trzymam kabel ręką, całą noc trzymałem.', 'Kabel po ładowaniu nie chce wyjść, chyba się zakochał.', 'Ładowarka mruga na czerwono i umywa styki.'],
  rekuperacja: ['Puszczam gaz z górki, a zasięg ani drgnie.', 'Kiedyś zwalniał sam, teraz leci jak sanki.', 'Zielona strzałka od odzyskiwania wzięła urlop.', 'Przejście z prądu na klocki czuję jak schodek w ciemności.', 'Klocki się grzeją, a bateria nic z tego nie ma.', 'Z góry do domu dojeżdżam z mniejszym prądem niż powinienem.'],
  wtryski: ['Klekocze jak bocian na kominie.', 'Jeden cylinder chyba strajkuje, reszta robi nadgodziny.', 'Z rury leci czarna chmura przy każdym wyprzedzaniu.', 'Pod maską pachnie stacją benzynową, choć stoję w domu.', 'Oleju przybywa. Cieszyłem się, dopóki nie powąchałem.', 'Na wolnych obrotach stuka nierówno jak szwagier w bęben.'],
  wspomaganie: ['Kierownica ciężka jak pokrywa od studni.', 'Przy skręcie coś wyje jak pies do księżyca.', 'Parkowanie zastąpiło mi siłownię.', 'Pod autem czerwonawa plamka i pusto w zbiorniczku.', 'Na zimno kręci się łatwo tylko w wyobraźni.', 'Po trzech rondach mam bicepsy jak kowal.'],
  podloga: ['Widzę asfalt, a siedzę w środku.', 'Noga mi wpadła. Została w kaloszu na drodze.', 'Po deszczu wycieram dywanik, a on od spodu kapie.', 'Żona wsiadła i wysiadła jednocześnie. Dołem.', 'Przy hamowaniu mogę pomagać butem.', 'Fotel opada z każdym tygodniem, a ja nie tyję.'],
  progi: ['Lewarek wszedł w auto jak w masło.', 'Przy wsiadaniu coś chrupie jak wafelek.', 'Pod drzwiami zbieram rude płatki.', 'Na progu pojawiły się bąble, a lakier udaje, że nie widzi.', 'Po deszczu w środku mam basen pod dywanikiem.', 'Stanąłem na progu i poznałem, co jest po drugiej stronie.'],
  chlodz_bat: ['Na autostradzie auto robi się żółwiem i pokazuje termometr.', 'Latem ładuje się tak długo, że zdążę zrobić przetwory.', 'Pod tylną kanapą coś szumi jak suszarka i nie przestaje.', 'Z tyłu grzeje jak w saunie, a ogrzewanie wyłączone.', 'Pod autem różowa kałuża, a silnika spalinowego przecież nie mam.', 'Komunikat prosi, żebym dał baterii odpocząć od upału.'],
  lozyska_ev: ['Przy rozpędzaniu wyje jak tramwaj na zakręcie.', 'Auto miało być ciche, a brzmi jak odkurzacz.', 'Gwizd rośnie razem z prędkością i nie zmienia się na luzie.', 'Spod podłogi słyszę młynek do kawy.', 'Buczy tak, że radio gram na całego.', 'Cisza elektryczna zamieniła się w koncert na szlifierkę.'],
  pneumat: ['Rano auto leży na brzuchu jak pies po obiedzie.', 'Jeden róg przysiadł i nie chce wstać.', 'Po zgaszeniu coś pod bagażnikiem mruczy pół nocy.', 'Kierowca klęka przede mną, tylko że to auto.', 'Komunikat prosi, żebym nie jechał. Uprzejmie, ale stanowczo.', 'Na progu zwalniającym szoruje jak szuflada.'],
  komfort: ['Szyby otwierają się same, i to w deszczu.', 'Pod dywanem chlupie, a zamki tańczą.', 'Alarm wita mnie o czwartej rano.', 'Fotel pamięta ustawienia kogoś innego.', 'Pilot otwiera bagażnik, jak chcę zamknąć drzwi.', 'Lampka w środku świeci według własnego kalendarza.'],
  dpf: ['Jeżdżę tylko po bułki i auto ma mi to za złe.', 'Kontrolka w kształcie pudełka z kropkami prosi o trasę.', 'Nagle zrobił się słaby i nie chce przekroczyć trzech tysięcy.', 'Po zgaszeniu wentylator chodzi i pachnie ogniskiem.', 'Spala jak smok, bo ciągle coś w sobie dopala.', 'Komputer każe jechać dwadzieścia minut przed siebie, bez celu.'],
  sprezarka: ['Po włączeniu chłodzenia coś z przodu grzechocze jak kastaniety.', 'Dmucha ciepłym, nabicie pomogło na jeden dzień.', 'Przycisk ze śnieżynką budzi wycie pod maską.', 'W upale czuję się jak pieróg na parze.', 'Kółko przy silniku stoi, choć śnieżynka się świeci.', 'Po wciśnięciu A/C auto przysiada, a chłodu brak.'],
  maglownica: ['Kierownica ma luz jak gumka w starych dresach.', 'Na wybojach stuka mi prosto w dłonie.', 'Kręcę w lewo, koła namyślają się do czwartku.', 'Jadę prosto, a kierownica stoi krzywo i z godnością.', 'Z gumowej harmonijki przy kole coś kapie.', 'Prowadzę jak kapitan statku: ster w prawo, skutek po chwili.'],
  bateria_hv: ['Zasięg skurczył się jak sweter w praniu.', 'Sto procent o ósmej, dwadzieścia o ósmej trzydzieści.', 'Pod górkę włącza tryb żółwia i przeprasza.', 'Procenty na ekranie skaczą jak pchły.', 'Dojeżdżam do sklepu, a z powrotem wracam autobusem.', 'Wielki komunikat na czerwono i żadnej ochoty do jazdy.'],
  falownik: ['Pełna bateria, a auto ani drgnie.', 'W czasie jazdy nagle zrobiło się cicho i bezradnie.', 'Piszczy wysoko, psy z całej ulicy przychodzą posłuchać.', 'Czerwony trójkąt i napis, że układ napędowy ma dość.', 'Przy mocnym gazie prąd się rozmyśla w pół drogi.', 'Rusza szarpnięciem albo wcale, zależnie od humoru.'],
  skrzynia_b: ['Trójka wyskakuje, jakby ją ktoś wołał.', 'Zmiana biegu brzmi jak mielenie orzechów.', 'Na wstecznym trzeba prosić i obiecywać.', 'Pod autem tłusta plama pachnąca starym magazynem.', 'Wyje na każdym biegu, na piątym z uczuciem.', 'Lewarek wchodzi, gdzie chce, ja tylko sugeruję.'],
  kamery: ['Czujnik piszczy, a za mną pusto po horyzont.', 'Na ekranie cofania widzę tylko czarny kwadrat i nadzieję.', 'Obraz z tyłu jest do góry nogami, słupek też.', 'Cofałem w ciszy, donica nie przeżyła.', 'Po wymianie zderzaka linie na ekranie prowadzą w żywopłot.', 'Kamera pokazuje mgłę w samo południe.'],
};

export const DEMONY2 = {
  przepustnica: ['Dławik Lepki', 'przepustnica: wyczyścić i adaptować', 'Uchylę się, jak mi się zachce, czyli w przyszłą środę!'],
  kabinowy: ['Pleśniak Nawiewny', 'filtr kabinowy: wymienić i odgrzybić', 'Ja tu hoduję ogródek, a Ty mi z odkurzaczem!'],
  filtr_pow: ['Kłaczek Zaduszny', 'filtr powietrza: wymienić lub wyczyścić', 'Mam tu liście, muszki i widok na kolektor!'],
  wezyk: ['Kapek Ciśnieniowy', 'przewód hamulcowy: wymienić i odpowietrzyć', 'Kap, kap, kap. To mój utwór, tytuł: droga hamowania!'],
  wydech_z: ['Korkociąg Rurowy', 'wydech: udrożnić', 'Rura zajęta, proszę pukać!'],
  tarcze_tyl: ['Zgrzytomir Tylny', 'tylne hamulce: wymienić tarcze i klocki', 'Z tyłu nikt nie patrzy, więc sobie piłuję!'],
  reczny: ['Luzomir Dźwigniowy', 'hamulec ręczny: naciągnąć linkę', 'Stać? Mnie? Ja mam duszę podróżnika!'],
  szyberdach: ['Kapka Sufitowa', 'szyberdach: udrożnić i naprawić napęd', 'Świeże powietrze i świeża woda, w cenie biletu!'],
  egr: ['Sadzik Recyrkulant', 'zawór EGR: wyczyścić lub wymienić', 'Co raz wydmuchane, wciągam jeszcze raz, taki jestem oszczędny!'],
  zarowe: ['Mrozimierz Niedogrzany', 'świece żarowe: wymienić komplet', 'Obudź mnie, jak zakwitną forsycje!'],
  lambda: ['Niuchacz Zakatarzony', 'sonda lambda: wymienić w wydechu', 'Niczego nie czuję, więc zgaduję. Zawsze na bogato!'],
  poduszki: ['Trzęsidupek Gumowy', 'poduszki silnika: wymienić', 'Silnik chce tańczyć, a ja mu nie bronię!'],
  abs: ['Ślepek Impulsowy', 'czujnik ABS: oczyścić lub wymienić', 'Koło się kręci? Pierwsze słyszę!'],
  gniazdo: ['Pstryk Niestykający', 'gniazdo ładowania: naprawić styki', 'Kabel owszem, prąd nie przyjmuje, mam dietę!'],
  rekuperacja: ['Marnotrawek Zjazdowy', 'układ odzyskiwania energii: zdiagnozować i naprawić', 'Prąd z górki? Ja go rozdaję wiatrowi za darmo!'],
  wtryski: ['Pryskał Nierówny', 'wtryskiwacze: sprawdzić i wymienić', 'Jednemu chlusnę, drugiemu kapnę, sprawiedliwość musi być!'],
  wspomaganie: ['Siłacz Obrażony', 'pompa wspomagania: wymienić i odpowietrzyć', 'Kręć sam, mięśniaku, ja mam przerwę!'],
  podloga: ['Dziurosław Podstopny', 'podłoga: wyciąć korozję i wspawać łaty', 'Mam widok na ulicę i przeciąg gratis!'],
  progi: ['Rdzawiec Podprogowy', 'progi: wyciąć korozję i pospawać', 'Ja to nie rdza, ja to patyna z ambicjami!'],
  chlodz_bat: ['Ukrop Akumulatorowy', 'chłodzenie baterii: uszczelnić i odpowietrzyć', 'Cieplutko tu jak pod pierzyną, nie odkrywać!'],
  lozyska_ev: ['Wyjec Kulkowy', 'silnik elektryczny: wymienić łożyska', 'Miało być cicho? Nikt mi nie przysłał zaproszenia na ciszę!'],
  pneumat: ['Klapek Miechowy', 'zawieszenie pneumatyczne: wymienić miech', 'Pssss, a teraz wszyscy siadamy!'],
  komfort: ['Topielec Elektroniczny', 'moduł komfortu: osuszyć i wymienić', 'Woda i prąd? Dobraliśmy się idealnie!'],
  dpf: ['Kopciuch Zatkany', 'filtr DPF: wypalić i wyczyścić', 'Zbieram sadzę od lat, to moja kolekcja!'],
  sprezarka: ['Upalnik Grzechotliwy', 'sprężarka klimatyzacji: wymienić i nabić układ', 'Chłodzić? W grudniu już obiecałem, że w lipcu nie będę!'],
  maglownica: ['Lawirant Zębatkowy', 'maglownica: zregenerować i ustawić zbieżność', 'W lewo, w prawo, a ja i tak po swojemu!'],
  bateria_hv: ['Rozładowiec Wielkoogniwy', 'bateria trakcyjna: wymienić słabe moduły', 'Mam dziewięćdziesiąt sześć pokoi i w żadnym mnie nie znajdziesz!'],
  falownik: ['Zmiennik Trójfazowy', 'falownik: naprawić lub wymienić', 'Raz jestem stały, raz zmienny, zgadnij, jaki dziś!'],
  skrzynia_b: ['Zgrzytobiegacz Piąty', 'skrzynia biegów: rozebrać i zregenerować', 'Wsteczny sprzedałem, czwórkę oddałem w dobre ręce!'],
  kamery: ['Pikacz Widmowy', 'kamera i czujniki parkowania: wymienić i skalibrować', 'Pip pip! Widzę przeszkodę, której nie ma, a tę prawdziwą lubię!'],
};

/* ograniczenia starszych usterek (ROBOTY w gra.js): ev 'spal' ma silnik spalinowy, 'term' tylko spalinowy, benz benzyna, woda chłodzenie cieczą */
export const DOPISZ = {
  hamulce: { gra: 'hamulce' }, olej: { ev: 'spal' }, rozrzad: { ev: 'spal' }, silnik: { ev: 'spal' }, bak: { ev: 'spal' }, pompa_paliwa: { ev: 'spal' }, wydech: { ev: 'spal' }, uszczelka: { ev: 'spal', poz: 2 }, swiece: { ev: 'spal', benz: true },
  sprzeglo: { ev: 'term' }, alternator: { ev: 'term' }, pasek: { ev: 'term' }, turbina: { ev: 'spal', turbo: true, poz: 3 }, katalizator: { ev: 'spal', rocz: 1993, poz: 2 }, chlodnica: { woda: true },
  klima: { rocz: 1996, poz: 2, klim: true, gra: 'klima', dz: 'silnik' }, szyby_el: { rocz: 1994 }, geometria: { poz: 2 }
};
/* nowe roboty w dziuplach mistrzów */
export const MISTRZ = { gruz: ['sprezarka', 'maglownica', 'wspomaganie'], halina: ['wezyk', 'skrzynia_b', 'poduszki', 'reczny', 'tarcze_tyl'], dmuch: ['egr', 'dpf', 'wtryski', 'zarowe'], kabel: ['lambda', 'abs', 'kamery', 'gniazdo', 'falownik', 'bateria_hv', 'rekuperacja'], lakier: ['progi', 'podloga', 'szyberdach'], gienek: ['przepustnica', 'filtr_pow', 'wydech_z'] };
