// Co mówi Mietek, trio i klient przy KONKRETNEJ naprawie i wpadce. Własne teksty, bez DOM. Nagrania: narzedzia/kwestie.mjs.
const W = new WeakMap(); /* worek: bez powtórki, dopóki nie wyczerpie się cała pula */
export const zWorka = a => { if (!a?.length) return null; let w = W.get(a); if (!w?.length) { const ost = w?.ost; w = a.map((_, i) => i).sort(() => Math.random() - .5); if (a.length > 1 && a[w[w.length - 1]] === ost) w.unshift(w.pop()); W.set(a, w); } const x = a[w.pop()]; w.ost = x; return x; };
const TEMAT = { kola: 'kolo opony cisnienie lozysko geometria abs', hamulce: 'hamulce tarcze_tyl reczny wezyk', zawias: 'zawieszenie poduszki pneumat maglownica', olej: 'olej bak', plyny: 'chlodnica chlodz_bat', prad: 'akumulator alternator gniazdo bateria_hv falownik rekuperacja', szyba: 'wycieraczki szyba', pasek: 'rozrzad pasek sprezarka', silnik: 'silnik uszczelka swiece przepustnica zarowe wtryski egr turbina lambda pompa_paliwa', wydech: 'wydech wydech_z katalizator dpf', blacha: 'blacha drzwi zderzak panel rama', rdza: 'podloga progi', swiatla: 'reflektor kamery', drzwi: 'szyby_el zamek komfort szyberdach', filtr: 'filtr_pow kabinowy klima', wnetrze: 'dywanik', naped: 'sprzeglo skrzynia_b lozyska_ev wspomaganie' };
const NA = Object.fromEntries(Object.entries(TEMAT).flatMap(([t, L]) => L.split(' ').map(c => [c, t]))); export const temat = co => NA[co] || 'silnik';
/* m: Mietek na początku, ok/zle: po robocie, trio: rozmowy [Klakson, Chomik, Majowy], kok/kzle: klient przy odbiorze (bez rodzaju) */
export const G = {
  kola: {
    m: ['Koło to podstawa, szefie. Bez niego auto jest altanką.', 'Śruby na krzyż, nie po kolei. Koło to nie słoik, chociaż też okrągłe.', 'Raz nie dokręciłem koła. Wyprzedziło mnie na rondzie i jeszcze skręciło bez kierunkowskazu.'],
    ok: ['Koło siedzi jak teściowa na imieninach. Nie do ruszenia.', 'Toczy się równo. Aż miło kopnąć w oponę.'], zle: ['To koło ma teraz własne plany na wieczór, szefie.'],
    trio: [['Cztery koła to przesada! Trzy wystarczą, jeśli jedziesz odpowiednio szybko!', 'Raz jechałem na dwóch! Jedno było wtedy w bagażniku, a drugie w rowie!', 'Policzyłem. Cztery. Proszę, żeby tak zostało do końca dnia.'], ['Opona powinna krzyczeć! Jak nie krzyczy, to znaczy, że się nudzi!', 'Moja krzyczała. A potem ja. Taki duet!', 'Moje opony milczą od siedmiu lat. Mamy do siebie szacunek.']],
    kok: ['Jedzie prosto i nic nie bije w kierownicę. Dziwnie tak, bez masażu!', 'Koła się trzymają, a ja trzymam za Was kciuki!'], kzle: ['Koło dalej tańczy! Tylko teraz zna więcej kroków!'],
  },
  hamulce: {
    m: ['Hamulce, szefie. Jedyna część, przy której nie żartuję. No, prawie jedyna.', 'Klocki cienkie jak opłatek. Tym autem hamowało się modlitwą.', 'Tarcza ma taki rant, że można na niej kroić chleb.'],
    ok: ['Hamuje tak, że okulary zostają na szybie. Dobra robota.', 'Staje w miejscu. Azor sprawdził, bo spał akurat przed maską.'], zle: ['Hamuje, szefie. Tylko trzeba zacząć dzień wcześniej.'],
    trio: [['Hamulce! Wynalazek dla ludzi, którzy nie wierzą w siebie!', 'Ja wierzę w siebie i w tę wielką stertę opon na końcu prostej!', 'Ja wierzę w hamulce. Nigdy mnie nie zawiodły, bo zawsze zaczynam wcześniej.'], ['Po co wymieniać? Przecież auto i tak kiedyś się zatrzyma!', 'Moje się zatrzymało! W piekarni! Bułki były pyszne!', 'Zapłaciłem za te bułki. I za ścianę.']],
    kok: ['Hamuje! I nie piszczy! Psy na osiedlu będą tęsknić!', 'Pedał twardy, auto staje. Mogę wreszcie przestać krzyczeć na pieszych!'], kzle: ['Hamulce działają co drugi raz. Które to było teraz, pierwszy czy drugi?'],
  },
  zawias: {
    m: ['Stuka, buja i skrzypi. Jak ja, tylko taniej to naprawić.', 'Amortyzator wylany. Na dziurach to auto odbijało się jak piłka na odpuście.', 'Uważaj na sprężynę, szefie. Ona ma w sobie dużo żalu.'],
    ok: ['Płynie po dziurach jak łabędź. Taki trochę ciężki łabędź.', 'Cisza od spodu. Aż mi czegoś brakuje.'], zle: ['Dalej stuka. Za to teraz w rytmie poloneza.'],
    trio: [['Miękkie zawieszenie jest dla kanap! Auto ma łamać kręgosłup i dawać radość!', 'Mój kręgosłup jest już tak radosny, że sypiam na stojąco!', 'Na moim siedzeniu leży poduszka. Haftowana. Nie wstydzę się.'], ['Wstawmy tam sprężyny od trampoliny! I sprężyny od czołgu! Jednocześnie!', 'Będę pierwszy! Jak wylecę, to pomacham!', 'Zanotuję wysokość. Ktoś musi.']],
    kok: ['Jajka z targu dojechały całe! Pierwszy raz od lat!', 'Dziura na mojej ulicy obraziła się, bo jej nie poczułem!'], kzle: ['Wsiadłem i wysiadło mi pół pleców! To miało być naprawione!'],
  },
  olej: {
    m: ['Ten olej pamięta poprzedniego papieża, szefie. Leje się w kawałkach.', 'Najpierw korek, potem olej. Raz zrobiłem odwrotnie i Azor do dziś jest śliski.', 'Czarny jak kawa w urzędzie. I tak samo smakuje. Nie pytaj.'],
    ok: ['Świeży olej, złoty jak miód. Silnik aż mruczy z wdzięczności.', 'Do kreski, nic nie kapie. Mogę zdjąć kalosze.'], zle: ['Pół w silniku, pół na podłodze. Sprawiedliwie, po równo.'],
    trio: [['Olej się dolewa, dopóki nie zacznie wyglądać na zadowolony!', 'Ja raz dolałem oliwy z oliwek! Pachniało wakacjami, a potem strażą pożarną!', 'Między kreskami, panowie. Kreski narysował ktoś mądry i spokojny.'], ['Kiedyś olej wymieniało się raz na całe życie! Życie auta albo moje!', 'Ja kąpałem się w oleju. Niechcący. Trzy razy!', 'Mam w domu ręcznik podpisany „Chomik, olej”. Jest zawsze gotowy.']],
    kok: ['Silnik chodzi tak cicho, że dwa razy próbowałem go odpalić!', 'Świeży olej i czysty bagnet. Można jeść z tego silnika!'], kzle: ['Zostawiam za sobą ślad jak ślimak! Tylko droższy!'],
  },
  plyny: {
    m: ['Chłodnica dziurawa jak durszlak. Makaron by się dało odcedzić.', 'Gorącego korka nie ruszaj, szefie. Ja ruszyłem i do dziś mam jedną brew na próbę.', 'Płynu ubywa, a pod autem sucho. To znaczy, że auto pije w ukryciu.'],
    ok: ['Temperatura w normie, para tylko z czajnika. Tak ma być.', 'Nic nie kapie, nic nie syczy. Nuda, ale zdrowa.'], zle: ['Kapie, szefie. Podstawiłem miskę i kaczkę, żeby było weselej.'],
    trio: [['Przegrzany silnik to darmowe ogrzewanie! Dlaczego nikt o tym nie mówi?!', 'Mówię o tym od lat! Smażyłem na nim jajka! Były trochę oleiste!', 'Jajka były dobre. Silnik już nie. Zorganizowaliśmy mu skromną uroczystość.'], ['Wlejmy tam lód! Dużo lodu! I sorbet!', 'Malinowy! Zawsze chciałem mieć malinowe auto!', 'Wystarczy płyn chłodniczy. Jest różowy, jeśli komuś to pomoże.']],
    kok: ['Dojechało pod górkę i nie zagotowało zupy! Brawo!', 'Wskazówka stoi w połowie, a ja razem z nią, z wrażenia!'], kzle: ['Paruje tak, że miasto dzwoni z pytaniem, czy to nowa sauna!'],
  },
  prad: {
    m: ['Najpierw minus, szefie. Zawsze minus. Ja raz zacząłem od plusa i miałem fryzurę jak dmuchawiec.', 'Prąd jest jak kot. Niby spokojny, ale lepiej wiedzieć, gdzie ma pazury.', 'Klemy zielone jak trawa na wiosnę. Zaraz tu zakwitnie.'],
    ok: ['Kręci jak młody! Aż radio samo zmieniło stację na weselszą.', 'Napięcie jest, iskier nie ma. Odwrotnie niż w moim małżeństwie.'], zle: ['Kontrolki świecą wszystkie naraz. Ładnie, ale do świąt jeszcze trochę.'],
    trio: [['Więcej woltów! Prąd lubi, kiedy jest go za dużo!', 'Dotknąłem! Widzę dźwięki! Dźwięki są fioletowe!', 'Odłączam bezpiecznik. Chomik niech usiądzie i niczego nie dotyka do środy.'], ['Prąd to po prostu bardzo zdenerwowana benzyna!', 'A ja jestem uziemiony! Tak powiedziała mama!', 'Najpierw minus, potem plus, potem herbata. To cała tajemnica.']],
    kok: ['Zapala od pierwszego! Sąsiad wyszedł na balkon i klaskał!', 'Prąd jest, światła są, ja też jestem. Wszystko się zgadza!'], kzle: ['Rano znowu cyka i cisza! Budzę auto dłużej niż dzieci!'],
  },
  szyba: {
    m: ['Pióra zeszły się na zdrapkę, szefie. Rysują po szybie jak pięciolatek kredką.', 'Szmatkę na szybę połóż. Ramię lubi strzelić, a szyba nie lubi, kiedy strzela.', 'Przez tę szybę widać tyle, co przez denko od słoika.'],
    ok: ['Szyba czysta, że gołąb już dwa razy próbował wejść.', 'Widać wszystko. Nawet to, czego się nie chciało widzieć.'], zle: ['Smuży, szefie. Klient zobaczy świat w wersji impresjonistycznej.'],
    trio: [['Wycieraczki są dla ludzi, którzy boją się deszczu! Wystaw głowę i jedź!', 'Wystawiłem! Zjadłem trzy muchy i jedną bardzo zaskoczoną ważkę!', 'Mam wycieraczki. Mają dwa biegi. Używam wolniejszego.'], ['Czysta szyba odbiera całą przyjemność z niespodzianek!', 'Pamiętam niespodziankę! To był przystanek!', 'Przystanek stał tam od dwudziestu lat. Miał prawo.']],
    kok: ['Widzę drogę! Ona cały czas tam była!', 'Szyba jak ze sklepu! Prawie pomachałem ręką, żeby sprawdzić, czy jest!'], kzle: ['Dalej nic nie widać! Jadę na pamięć i na wyczucie cioci!'],
  },
  pasek: {
    m: ['Piszczy, bo pasek starszy od radia. A radio jest na kasety.', 'Znaki, szefie, znaki. Jak się pomylisz o ząbek, zawory podadzą rękę tłokom.', 'Kiedyś w trasie zastąpiłem pasek rajstopą. Rajstopa dojechała, żona nie wybaczyła.'],
    ok: ['Kręci się równo i cicho. Jak karuzela po sezonie.', 'Napięty w sam raz. Można na nim zagrać walczyka.'], zle: ['Piszczy dalej, szefie. Ale już w innej tonacji.'],
    trio: [['Pasek ma piszczeć! To znaczy, że ma coś do powiedzenia!', 'Mój śpiewał! Potem strzelił! Potem śpiewałem ja!', 'Wymieniam swój co pięć lat. W czwartek. Lubię czwartki.'], ['Zamiast paska dajmy łańcuch od motocykla! I od kotwicy!', 'I od roweru! I mój ulubiony od zegarka!', 'A gdybyśmy użyli paska? Leży na stole. Ma nawet napis „pasek”.']],
    kok: ['Nie piszczy! Mogę wreszcie przyjechać do kogoś niezapowiedzianie!', 'Cisza pod maską. Pierwszy raz słyszę własne myśli!'], kzle: ['Piszczy tak, że nietoperze składają skargi!'],
  },
  silnik: {
    m: ['Silnik kaszle, prycha i udaje chorego. Znam to, też tak robię w poniedziałki.', 'Zapamiętaj, gdzie co leżało. Na końcu zawsze zostaje jedna śrubka i dużo pytań.', 'Posłuchaj go, szefie. Trzy cylindry pracują, a czwarty jest kierownikiem.'],
    ok: ['Chodzi równiutko. Postawiłem na nim monetę i stoi. Moneta moja, nie dotykać.', 'Zagadał od strzała! Aż się Mietkowi oko zaszkliło.'], zle: ['Pracuje, szefie. Tylko nie wiadomo, w jakim zawodzie.'],
    trio: [['Ten silnik potrzebuje dwa razy więcej cylindrów! I ognia z rury!', 'Ogień już był! Pięć minut temu! Zgasiłem go kanapką!', 'Silnik potrzebuje cierpliwości. I kogoś, kto odsunie od niego kolegów.'], ['Słyszycie?! Brzmi jak lew, który połknął kosiarkę!', 'Brzmi jak ja po schodach! Tylko silnik ma lepszą kondycję!', 'Trzeci cylinder spóźnia się o ułamek sekundy. Rozumiem go. Też się nie śpieszę.']],
    kok: ['Ciągnie jak młody! Pod górkę wyprzedziłem rowerzystę!', 'Mruczy jak kot na kaloryferze. Aż szkoda gasić!'], kzle: ['Dalej kicha! Już nawet mówię mu „na zdrowie”!'],
  },
  wydech: {
    m: ['Tłumik ma więcej dziur niż moje skarpety. I podobny zapach.', 'Poczekaj, aż rura ostygnie, szefie. Ja nie poczekałem i mam odcisk tłumika na pamiątkę.', 'Z tej rury kiedyś wyjąłem ziemniaka, dwa kasztany i list miłosny.'],
    ok: ['Mruczy cichutko. Babcia spod trójki przestała rzucać kapciem.', 'Rura drożna, spaliny lecą tam, gdzie powinny. Czyli nie do mnie.'], zle: ['Brzmi jak kombajn na weselu, szefie. Ale jaki kombajn!'],
    trio: [['Zostawcie dziurę! Dziura to najlepszy tłumik sportowy świata!', 'Sąsiedzi mówią, że słyszą mnie w trzech województwach! Jestem sławny!', 'Ja przyjeżdżam po cichu. Raz nikt nie zauważył. Siedziałem w aucie do kolacji.'], ['Rura powinna być tak szeroka, żeby zmieścił się w niej Chomik!', 'Mieszczę się! Sprawdzaliśmy! Jest tu ciemno i pachnie przygodą!', 'Wyciągnę go po herbacie. Nie będzie się śpieszył, nie ma jak.']],
    kok: ['Cicho! Sąsiadka myślała, że się wyprowadzam!', 'Nie warczy, nie dymi. Moje pranie Wam dziękuje!'], kzle: ['Ryczy tak, że stado krów poszło za mną do domu!'],
  },
  blacha: {
    m: ['Blacha pamięta każdy słupek na osiedlu, szefie. Zaraz jej to wyklepiemy z głowy.', 'Klep od brzegu do środka. Jak ciasto na pierogi, tylko głośniej.', 'Ten element trzymał się na lakierze i dobrym słowie.'],
    ok: ['Gładkie jak pupa niemowlaka, szefie. Szczeliny równe, można palcem jechać.', 'Pasuje co do milimetra. Aż się Krzysztof przyjrzał przez płot.'], zle: ['Pasuje, jeśli patrzeć z drugiej strony ulicy. W nocy.'],
    trio: [['Wgniecenia to medale! Każde opowiada o odwadze kierowcy!', 'Moje opowiada o koszu na śmieci! On też był odważny!', 'Moje auto nie ma wgnieceń. Ma jedną rysę. Znam ją po imieniu.'], ['Większy młotek! Każdy problem jest za duży tylko dla za małego młotka!', 'Uderzyłem! W palec! Ale z jaką precyzją!', 'Mały młoteczek, sto uderzeń. Zostały mi jeszcze dziewięćdziesiąt trzy.']],
    kok: ['Wygląda jak nowe! Teraz widać, jak stara jest reszta!', 'Równiutko! Żona nigdy się nie dowie o tym słupku!'], kzle: ['To miało być proste! A wygląda jak mapa Tatr!'],
  },
  rdza: {
    m: ['Tu nie ma podłogi, szefie. Tu jest wspomnienie o podłodze.', 'Nie tupnij, bo wyjdziesz dołem. Mówię z doświadczenia, w jednym kapciu.', 'Rdza trzyma lakier, lakier trzyma rdzę. Piękna przyjaźń, a my ją zaraz zniszczymy.'],
    ok: ['Można tupać! Tupałem dwa razy i dalej jestem w aucie.', 'Solidnie. To już nie sito, to samochód.'], zle: ['Trzyma, szefie. Byle nie padało i byle nikt nie wsiadał.'],
    trio: [['Dziura w podłodze? To jest napęd nożny! Ekologia!', 'Biegłem! Wyprzedził mnie listonosz! Pozdrowił!', 'Przez dziurę w podłodze zgubiłem kiedyś termos. Wracałem po niego dwa dni.'], ['Rdza to po prostu lakier, który dojrzał!', 'Moja dojrzała tak, że odpadła razem z drzwiami!', 'Zabezpieczam progi co jesień. Pędzelkiem. Słucham przy tym deszczu.']],
    kok: ['Mam podłogę! Mogę postawić na niej zakupy!', 'Nic nie chrupie przy wsiadaniu. Prawie mi smutno!'], kzle: ['Dalej widzę asfalt! Tylko teraz przez taśmę!'],
  },
  swiatla: {
    m: ['Jednooki jak pirat, szefie. Zaraz mu oddamy drugie oko.', 'Lampy nie łap paluchami, szkło tego nie lubi. Ja bym też nie lubił.', 'Świeci tak słabo, że ćmy składają zażalenia.'],
    ok: ['Świeci jak stadion! Azor myślał, że już rano.', 'Widzi wszystko i wszyscy widzą jego. O to chodziło.'], zle: ['Świeci prosto w niebo, szefie. Samoloty będą zachwycone.'],
    trio: [['Światła mają być tak mocne, żeby zdejmowały tapetę z domów!', 'Oślepiłem sowę! Przeprosiłem, ale ona do dziś mnie nie widzi!', 'Mijania. Wystarczą światła mijania. Mijam rzadko, ale z klasą.'], ['Jedna lampa wystarczy! Połowa drogi i tak jest cudza!', 'Wjechałem w tę cudzą! Była bardzo ładna!', 'Obie lampy, panowie. Człowiek też ma dwoje oczu, nawet Klakson.']],
    kok: ['Widzę w nocy! Tyle znaków, a ja o żadnym nie wiedziałem!', 'Świeci równo. Jeże na mojej drodze odetchnęły!'], kzle: ['Świeci mi w sypialnię sąsiada, a nie na drogę!'],
  },
  drzwi: {
    m: ['W drzwiach zawsze jest skarb, szefie. Raz znalazłem kanapkę i dowód osobisty.', 'Zatrzaski pstrykną, nie bój się. Bój się, jak pstrykną wszystkie naraz.', 'Szyba spada, zamek zacina. Do tego auta wchodziło się przez bagażnik, z godnością.'],
    ok: ['Zamyka się z takim klikiem, że aż chce się wejść jeszcze raz.', 'W górę, w dół, w górę. Mógłbym tak cały dzień, szefie.'], zle: ['Działa, szefie. Tylko odwrotnie i w swoim czasie.'],
    trio: [['Po co zamki? Kto by ukradł taki wrak?! To byłaby pomoc!', 'Mój ukradli! I oddali! Z listem i dziesięcioma złotymi!', 'Swój zamykam dwa razy. Potem wracam i sprawdzam. To dobry spacer.'], ['Korba! Prawdziwy kierowca otwiera szybę korbą i siłą charakteru!', 'Oderwałem korbę! Mam silny charakter i zimno w ucho!', 'U mnie szyba jedzie w dół jedenaście sekund. Akurat, żeby zebrać myśli.']],
    kok: ['Otwiera się i zamyka! W tej kolejności! Cudownie!', 'Nie muszę już wchodzić od strony pasażera przez hamulec!'], kzle: ['Zamknęło mnie w środku! Dwadzieścia minut machałem do przechodniów!'],
  },
  filtr: {
    m: ['Ten filtr widział więcej kurzu niż mój strych, szefie.', 'Mysz tu mieszkała. Z rodziną. Zostawili po sobie porządek i orzecha.', 'Powąchaj. Albo nie wąchaj. Ja już wąchałem za nas obu.'],
    ok: ['Oddycha pełną piersią! Ja też, bo już nie śmierdzi.', 'Czyściutko. Mysz będzie musiała znaleźć coś na wynajem.'], zle: ['Powietrze leci, szefie. Nie wiem, czy świeże, ale leci.'],
    trio: [['Filtr to dławienie wolności! Silnik powinien wciągać wszystko! Nawet gołębie!', 'Mój wciągnął mój szalik! Ja byłem w środku szalika!', 'Wymieniam filtr dwa razy do roku. Stary odkładam. Mam już ładną kolekcję.'], ['Pachnie w tym aucie jak w szatni po wojnie!', 'To moja kanapka! Szukałem jej od maja!', 'Otworzę okno. Powoli. Żeby nie spłoszyć tego zapachu.']],
    kok: ['Pachnie świeżością! Od razu wsiada się z uśmiechem!', 'Można oddychać! Kto by pomyślał, że to takie przyjemne!'], kzle: ['Dalej śmierdzi! Tylko teraz cytryną i rozpaczą!'],
  },
  wnetrze: {
    m: ['Pod fotelem jest osobny świat, szefie. Weź latarkę i ostrożnie z ręką.', 'Tu coś lata, tu coś szeleści. Oby to pierwsze nie jadło tego drugiego.', 'Raz wyjąłem spod fotela kasztana, pilota i cudzą sztuczną szczękę.'],
    ok: ['Nic nie lata, nic nie stuka. A okruszki dostał Azor.', 'Czysto, że można obiad jeść. Ktoś tu już zresztą jadł.'], zle: ['Dalej coś się turla, szefie. Udawajmy, że to radio.'],
    trio: [['Pod fotelem trzyma się zapasowe kanapki i gaśnicę! Tak ma być!', 'Znalazłem tam siebie! Zasnąłem na testach we wtorek!', 'Ja znalazłem ciszę. Potem Chomik się obudził.'], ['Sprzątanie auta to strata czasu! Brud waży, a masa trzyma na drodze!', 'Zważyłem swój! Osiem kilo i jedna rękawiczka!', 'Mam w aucie małą zmiotkę. Zmiotka ma swoje miejsce. Miejsce jest opisane.']],
    kok: ['Nic nie lata pod nogami! Odzyskałem dwa złote i godność!', 'Cisza pod fotelem. A ja myślałem, że mam pasażera!'], kzle: ['Dalej coś szura! Teraz jeszcze zaczęło pachnieć!'],
  },
  naped: {
    m: ['Skrzynia ciężka jak rachunek za prąd, szefie. Nogi na bok.', 'Zębatki mają się zgadzać co do ząbka. Jak w dobrym małżeństwie albo u dentysty.', 'Tak to wyło, że kot sąsiadki odpowiadał.'],
    ok: ['Biegi wchodzą jak nóż w masło. Ciepłe masło, szefie.', 'Kręci się lekko i cicho. Aż ręka sama szuka następnego biegu.'], zle: ['Trójka wchodzi, ale prosi o hasło, szefie.'],
    trio: [['Biegi zmienia się pięścią! Skrzynia musi wiedzieć, kto tu rządzi!', 'Moja wie! Została mi w ręce! Mam ją na półce!', 'Wrzucam dwójkę i czekam, aż sama będzie gotowa. Szanujemy się.'], ['Sprzęgło jest przereklamowane! Zgrzyt to melodia postępu!', 'Zgrywam tę melodię na dzwonek! Mama nie odbiera!', 'Jedno sprzęgło wystarczyło mi na trzydzieści lat. Mówię do niego „dzień dobry”.']],
    kok: ['Biegi wchodzą bez siłowni! Karnet mogę już oddać!', 'Jedzie gładko, jak po stole! Dziękuję!'], kzle: ['Zgrzyta tak, że ludzie na przystanku łapią się za zęby!'],
  },
};
/* wpadki: [Klakson[], Chomik[], Majowy[], Mietek[]] */
export const WPADKI = {
  iskra: [['FAJERWERKI! Kto powiedział, że mechanika jest nudna?!', 'Tak! Więcej prądu! Prawie widziałem Twój szkielet!'], ['Masz teraz fryzurę jak ja po lotach!', 'Pachnie grzanką! Kto robi grzanki?!'], ['To był plus. Plus jest na końcu. Zapiszę Ci to na kartce.', 'Odliczyłem: jedna iskra, jedna brew. Rachunek się zgadza.'], ['Minus, szefie! Najpierw minus! Azor schował się do wiadra.']],
  gwint: [['MOC! Śruba się poddała! Zwycięstwo!', 'Jeśli się nie urwało, to było za słabo dokręcone!'], ['Leciała jak rakieta! Widział ktoś, gdzie moja czapka?', 'Odbiła się cztery razy! Rekord garażu!'], ['Ta śruba miała rodzinę. Dwie podkładki i nakrętkę.', 'Zielone pole było tam nie dla ozdoby. Tak tylko mówię.'], ['Urwana! Spokojnie, mam wiadro takich. Też urwanych.']],
  przelane: [['Fontanna! Każdy porządny warsztat powinien mieć fontannę!', 'Lej dalej! Podłoga też ma prawo do smarowania!'], ['Umiem pływać! Olej jest cięższy, ale daję radę!', 'Azor przejechał na brzuchu od bramy do kanapy! Bijemy brawo!'], ['Kreska MAX to nie jest propozycja.', 'Litr na podłodze. Cena litra: trzydzieści osiem złotych. Jest mi smutno razy trzydzieści osiem.'], ['Miska! Trociny! Kalosze! W tej kolejności, szefie!']],
  palec: [['Ból to informacja! Informacja brzmi: AŁA!', 'Uderzyłeś się?! Świetnie! Teraz mocniej, ale w blachę!'], ['Znam ten dźwięk! Tak brzmię każdego ranka!', 'Witaj w klubie! Mamy plastry w dinozaury!'], ['Palec nie jest częścią zamienną. Sprawdzałem w katalogu.', 'Młotek ma dwa końce. Trafiłeś trzecim.'], ['Dmuchnij i potrzymaj zimny klucz, szefie. Pomaga. Mnie nie pomogło.']],
  nieto: [['Wciskaj! Wszystko pasuje, jeśli jesteś wystarczająco uparty!', 'Genialne! Fabryka powinna to montować seryjnie!'], ['To moje! Szukałem tego od śniadania!', 'A pasowało do koloru! Szkoda!'], ['Sprawdziłem w instrukcji. Tego naprawdę tam nie ma.', 'Podziwiam odwagę. Części szukałbym jednak na półce z częściami.'], ['To z kuchni, szefie! Żona będzie pytać!']],
  rozlane: [['Podłoga też jest spragniona! Daj jej!', 'Celność jest dla snajperów! Lej, aż trafi!'], ['Pada! W środku! Mam parasol, ale tylko koktajlowy!', 'Kap, kap! To chyba w moim bucie!'], ['Wlew jest troszeczkę w lewo. Albo w prawo. Na pewno nie na podłodze.', 'Azor ma teraz lśniącą sierść. To jedyny plus.'], ['Obok, szefie, obok! Nad korek!']],
  strona: [['Lewo, prawo, co za różnica! Kręć z pasją!', 'W przeciwną stronę też jest postęp! Tylko w tył!'], ['Ja zawsze kręcę w obie! Raz trafiam!', 'Moja babcia mówiła: w lewo jak do sklepu! Ale ona mieszkała gdzie indziej!'], ['W prawo dokręcamy, w lewo odkręcamy. Świat jest prosty, jeśli mu pozwolić.', 'Poczekam, aż znajdziesz właściwy kierunek. Przyniosłem herbatę.'], ['W drugą, szefie. Jak słoik z ogórkami.']],
  wystrzal: [['BUM! Najlepszy dźwięk dzisiejszego dnia! Jeszcze raz!', 'Zawsze mówiłem, że trzy bary to dopiero początek!'], ['Ogłuchłem! Co mówicie?! Kto ma urodziny?!', 'Leżę! Nic mi nie jest! Leżę z wyboru!'], ['Dwa i dwie dziesiąte. Tyle mówiła naklejka. Naklejka też teraz leży.', 'Zanotowano: jeden wystrzał, dwa gołębie i moja herbata.'], ['Azor już jest w drugiej gminie, szefie!']],
};
export const NIESP = {
  azor: ['Azor! Oddaj śrubkę! Ona nie jest z kiełbasy!', 'Łap go, szefie! On to zakopie i zapomni!'], kura: ['Znowu ta kura! Ona lubi ciepłe silniki i nie lubi mnie.', 'Szefie, kura! Delikatnie, bo pani Halina liczy je co wieczór!'],
  lawina: ['Moje śrubki! Sortowałem je od Wielkanocy! Łap, szefie!', 'Pudełko się obraziło i wyszło. Łap, co skacze!'],
  sruba: ['Ucieka! Łap, zanim wpadnie w kanał. Tam jest już ich cały naród!', 'Śrubka na gigancie! Prawy narożnik, szefie!'], plama: ['Oj, psiknęło! Wytrzyj, szefie, bo wyglądasz jak dalmatyńczyk.', 'Olej w oczy to chrzest mechanika. Witamy w zawodzie!'], dziesiatka: ['Dziesiątka! Szukałem jej od osiemdziesiątego dziewiątego! Łap!', 'To ona! Klucz dziesięć! Nie mrugaj, szefie, bo znowu zniknie!'],
};
export const NIESP_ZLE = ['No i po ptakach. Wpiszemy w koszty.', 'Trudno, szefie. Świat jest pełen takich, co uciekli.', 'Była, nie ma. Jak moja młodość.'];
export const ZNALEZIONE = ['A cóż to za znalezisko! Do gabloty albo do lodówki, zależy, czy żyje.', 'Szefie, to tu leżało chyba od nowości. Fabryka przeprasza.', 'Oddamy klientowi. Albo udamy, że nic nie widzieliśmy.', 'O! Moje! To znaczy, nie moje. Skąd to moje w cudzym aucie?'];
/* ogólny wynik i sposób: [Klakson[], Chomik[], Majowy[]] */
export const WYNIK = {
  mistrz: [['Idealnie! Aż mnie to złości! Nie mam na co krzyczeć!', 'Jestem pod wrażeniem! I nienawidzę tego uczucia!'], ['Pięknie! Mogę to przytulić? Już przytuliłem! Mam olej na nosie!', 'Mietek tańczy! Ja też tańczę! Wszyscy tańczą!'], ['Bez jednego błędu. Usiądę na chwilę, bo się wzruszyłem.', 'Tak to się robi. Spokojnie, czysto, jedna śrubka po drugiej.']],
  klapa: [['Katastrofa! Wspaniała, kolorowa katastrofa! Bis!', 'Gorzej się nie dało! To też jest osiągnięcie!'], ['Widziałem gorsze! Zrobiłem gorsze! Dziś rano!', 'Hej, połowa części trafiła na miejsce! Druga połowa zwiedza!'], ['Proponuję nie mówić klientowi. Proponuję też nie patrzeć mu w oczy.', 'Policzyłem straty. Potem policzyłem jeszcze raz, bo nie wierzyłem.']],
  janusz: [['Taśma! Król wszystkich narzędzi! Owiń to jeszcze raz! I mnie też!', 'Inżynierowie na świecie właśnie poczuli zimny dreszcz! Cudownie!'], ['Taśma i trytytka! Mój ulubiony film romantyczny!', 'Przykleiłem się! Nie przerywaj, poczekam!'], ['Widzę szarą taśmę. Udaję, że patrzę na chmury.', 'Trytytka. Odnotowuję ze smutkiem i datą.']],
  patent: [['To jest tak głupie, że musi zadziałać!', 'Nobel! Natychmiast Nobel! Albo policja!'], ['Czekaj, czy to z mojej kuchni?! Jestem zaszczycony!', 'Wynalazek! Mogę być na zdjęciu? Stanę z boku!'], ['Nie ma tego w żadnej książce. Sprawdziłem też w kucharskiej.', 'Fizyka na chwilę wyszła. Wróci i będzie zła.']],
};
const T3 = ['klakson', 'chomik', 'majowy'];
export const trio = (L, i = Math.random() * 3 | 0) => ({ i, g: T3[i], t: zWorka(L[i]) });
export const rozmowa = co => zWorka(G[temat(co)].trio).map((t, i) => ({ i, g: T3[i], t }));
export const naPoczatek = co => ({ g: 'mietek', t: zWorka(G[temat(co)].m) });
export const poRobocie = (co, ok) => ({ g: 'mietek', t: zWorka(G[temat(co)][ok ? 'ok' : 'zle']) });
export const wpadka = k => { const L = WPADKI[k] || WPADKI.nieto, i = Math.random() < .2 ? 3 : Math.random() * 3 | 0; return i === 3 ? { i: 3, g: 'mietek', t: zWorka(L[3]) } : trio(L, i); };
export const odbior = (co, ok) => zWorka(G[temat(co)][ok ? 'kok' : 'kzle']);
/* z czym przyjechał: opis tej usterki dobrany do głosu; „-łem” mówią męskie, „-łam” żeńskie */
const ZEN = { klientka: 1, babcia: 1 }, GL = ['klient', 'klientka', 'starszy', 'babcia']; export const pasujeDo = (t, g) => { const m = /\b\w*[łl](em|bym)\b|żona|powinienem/i.test(t.replace(/[ąćęńóśźż]/gi, 'a').replace(/problem|system|całkiem/gi, '')), z = /łam\b|\bmąż\b/i.test(t); return ZEN[g] ? !m : !z; };
export const objawyDla = (L, g) => { const i = GL.indexOf(g), O = (L || []).filter(t => pasujeDo(t, g)); if (i < 0 || O.length < 3) return O; const w = O.filter((_, n) => n % 2 === i % 2).slice(0, 2); return w.length ? w : O.slice(0, 2); };
export function wszystkie(OBJ) {
  const L = [], d = (g, t) => [].concat(t).flat(3).forEach(x => L.push({ g, t: x })); for (const q of Object.values(G)) { d('mietek', [q.m, q.ok, q.zle]); for (const r of q.trio) r.forEach((t, i) => d(T3[i], t)); for (const g of GL) for (const t of [...q.kok, ...q.kzle]) if (pasujeDo(t, g)) d(g, t); }
  for (const q of Object.values(WPADKI)) { [0, 1, 2].forEach(i => d(T3[i], q[i])); d('mietek', q[3]); } for (const q of Object.values(WYNIK)) q.forEach((t, i) => d(T3[i], t)); d('mietek', [Object.values(NIESP), NIESP_ZLE, ZNALEZIONE]); for (const O of Object.values(OBJ || {})) for (const g of GL) for (const t of objawyDla(O, g)) d(g, t); return L;
}
