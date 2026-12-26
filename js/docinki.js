// Docinki prowadzących w trakcie naprawy (bez cenzury dobrego smaku, ale bez przekleństw) i rady Mietka o sprzęcie. Bez DOM.
import { zWorka } from './gadki.js';
/* [Klakson[], Chomik[], Majowy[]] według tego, co robią ręce */
export const DOC = {
  krec: [['Kręcisz, jakbyś mieszał herbatę u cioci! Mocniej, ciamajdo!', 'Moja babcia miała silniejszy chwyt! A miała tylko trzy palce!', 'Ta śruba śmieje Ci się w twarz! Pokaż jej, kto tu śmierdzi olejem!'], ['Lewo to ta ręka od zegarka! Ja mam zegarek na obu!', 'Spociłeś się tak, że śruba sama się zaraz wyślizgnie!', 'Widać Ci rowek! Nie, ten drugi! Podciągnij spodnie!'], ['Widziałem lodowce, które odkręcały się szybciej. Były też staranniejsze.', 'Oddychaj nosem. Ustami wydajesz dźwięk jak zepsuta pralka.', 'Policzyłem włosy, które straciłeś przy tej śrubie. Siedem.']],
  wyjmij: [['Ciągnij! Jak ząb u konia! Bez znieczulenia!', 'Szarpnij to, łamago! Ono czuje, że się boisz!', 'Tak delikatnie to się głaszcze jamnika!'], ['Uważaj na plecy! I na portki! O, za późno!', 'Jak puści, polecisz do tyłu! Ustawiłem tam wiadro! Pełne!', 'Stęknąłeś tak, że Azor poszedł się przewietrzyć!'], ['Zapieczone. Zupełnie jak moje kolano. I równie brzydkie.', 'Proszę nie stękać. To program rodzinny.', 'Pociągnij zdecydowanie. Albo zawołaj kogoś, kto je śniadania.']],
  wloz: [['Dopasuj to, zamiast macać jak melona na targu!', 'Większe wejdzie, jak przywalisz! Zawsze wchodzi!', 'Masz dwie lewe ręce! I obie z cudzego auta!'], ['Odwrotnie! Chyba! Ja bym włożył odwrotnie i miał ciekawszy dzień!', 'Trafił! Za czwartym razem! U mnie to rekord życiowy!', 'Przymierzasz to jak spodnie po świętach!'], ['Część ma przód i tył. Podobnie jak Ty, choć u Ciebie trudniej zgadnąć.', 'Strzałka na obudowie nie jest ozdobą. Dodam, że nie jest też żartem.', 'Spokojnie. Jeszcze nikt nie umarł od zaglądania do instrukcji.']],
  czysc: [['Tyle brudu, że można by posadzić ziemniaki! I byłyby lepsze niż Twoja robota!', 'Szoruj! Tak szoruje się auto, a nie kota!'], ['Ten syf ma chyba własny dowód osobisty!', 'Pachnie jak moje buty po maratonie! A nie biegłem!', 'Polizałem! Nie polecam! To jednak był smar!'], ['Tak wyglądała łazienka Klaksona na studiach. Mieszkał sam. Podobno.', 'Pod brudem jest podobno samochód. Podchodzę do tego sceptycznie.']],
  lataj: [['Więcej taśmy! Jeszcze widać auto!', 'Oklej to jak mumię! I zostaw kawałek na gębę Majowego!', 'To nie jest partactwo! To jest rzeźba!'], ['Przykleiłem sobie wąsy taśmą! Odkleiłem razem z wąsami!', 'Mój dziadek trzymał się na taśmie! Dziewięćdziesiąt dwa lata!', 'Krzywo! Ale z uczuciem! Jak mój tatuaż!'], ['Odwracam wzrok. Tam też jest taśma. Odwracam się dalej.', 'Płakałem dwa razy w życiu. To jest trzeci.', 'Dziękuję, że nie zrobiłeś tego przy dzieciach.']],
  zip: [['Trytytka! Śruba dla ludzi z charakterem i bez wykształcenia!', 'Zaciągaj! Aż jej oczy wyjdą na wierzch!'], ['Raz spiąłem sobie nią szlafrok! Trzy dni w nim chodziłem!', 'Ciach! Ogon poleciał mi do kawy! Smaczny!'], ['Trytytka. Nawet mój ogrodnik by się zawstydził. A ma metr czterdzieści i widły.', 'To opaska do kabli. Do kabli. Mówię to do ściany, prawda?']],
  lewar: [['Pompuj! Szybciej! To lewarek, a nie pierś kaczki!', 'Rusz ten tłusty zadek! Auto też ma ruszyć!'], ['W górę! Widzę podwozie! Ktoś tu nie nosi bielizny!', 'Pompujesz jak ja materac nad jeziorem! Też mi pękł!'], ['Kliny podłożone? Pytam, bo lubię swoje stopy.', 'Podnosi się. Powoli. Zupełnie jak ja z fotela, ale ciszej.']],
  sciez: [['Iskry! Dym! Wreszcie coś, co wygląda jak prawdziwa robota!', 'Spawasz, jakbyś kreślił serduszka! Dawaj ogień!'], ['Przypaliłem sobie brew! Drugą dla symetrii!', 'Pachnie boczkiem! To chyba moje spodnie!'], ['Ten spaw wygląda jak coś, co zostawił gołąb. Duży, zmartwiony gołąb.', 'Prosta linia. To jest marzenie wielu mężczyzn w tym wieku.']],
  rozwin: [['Dywan! W podłodze! Jesteś geniuszem albo recydywistą!', 'Rozwijaj! Sułtan by się popłakał! Ze śmiechu!'], ['Znam ten dywan! Spałem na nim! Pod śmietnikiem!', 'Coś w nim żyje! Pomachało mi!'], ['Pod dywanem jest dziura. Na dywanie jest plama. Nie wiem, co gorsze.', 'Moja ciotka miała taki. Pochowaliśmy go razem z nią.']],
  trzask: [['Trzaśnij! Tak, żeby odpadło sąsiadowi!', 'Mocniej! Teściowa też trzaskała i drzwi żyją!'], ['Tylko nie na palce! Na moje też nie! Mam tylko dziewięć i pół!', 'Uwaga! Czapka! Moja czapka jest w środku!'], ['Delikatnie. Drzwi pamiętają. Drzwi zawsze pamiętają.', 'Domykamy z klasą. Klakson, wyjdź.']],
  proba: [['Trząś tym! Jak ja kelnerem, gdy zapomniał o frytkach!', 'Jak odpadnie, to znaczy, że było niepotrzebne!'], ['Trzyma! Nie dmuchaj, nie kichaj, nie patrz na to za długo!', 'Zatrzeszczało! To moje biodro! Auto jest w porządku!'], ['Proszę mnie uprzedzić, zanim odpadnie. Stanę za kimś.', 'Potrząsnąłeś i trzyma. Statystyka jest tym zaskoczona. Ja też.']],
  mlotek: [['Wal, a nie łaskocz! To blacha, nie szwagier!', 'Młotek! Jedyne narzędzie, które rozumie Klaksona!'], ['Celuj w blachę! Tam, gdzie nie ma kciuka!', 'Bam! Azor właśnie zrobił kałużę! Ze szczęścia!'], ['Uderzasz jak człowiek, który nie płaci za części.', 'Ten rytm przypomina mi sąsiada w niedzielę o siódmej. Też go nie lubiłem.']],
  lej: [['Lej, nie żałuj! Silnik też człowiek! Pije, dymi i stęka!'], ['Chlup, chlup! Muszę do toalety! Zawsze tak mam przy oleju!'], ['Celuj w otwór. Wiem, że dla niektórych panów to wyzwanie.']],
  pompuj: [['Pompuj! Dyszysz jak buldog na schodach!'], ['Ja bym tę oponę nadmuchał ustami! Raz tak zrobiłem! Zemdlałem i było pięknie!'], ['Dwa i dwie dziesiąte bara. Nie „aż stwardnieje”, Chomiku.']],
  szukaj: [['Ciemno jak w głowie Chomika! Świeć!'], ['Znalazłem coś miękkiego! To moje! Nie pytajcie co!'], ['Cokolwiek tam leży, ma już prawo do emerytury.']],
  odpal: [['Odpalaj! Jak nie ruszy, kopnij! Jak ruszy, też kopnij!'], ['Trzymam kciuki! Swoje i jeden znaleziony pod fotelem!'], ['Odsunę się o krok. O dwa. Będę w sąsiedniej gminie.']],
  /* absurd: trytytka albo taśma zamiast śruby, złe narzędzie, ociąganie się, dziewiąta warstwa taśmy */
  fusz: [['Trytytka zamiast śruby?! Zatrudniam Cię! Zwalniam Majowego!', 'Tak jest! Śruby są dla mięczaków i inżynierów!', 'To jest tak głupie, że aż mam łzy w oczach! Dawaj drugą!'], ['Piękne! Na zakręcie zadzwonię do mamy, żeby się pożegnać!', 'Lżejsze od śruby! Szybsze auto! Krótsze życie!', 'A śrubę mogę wziąć? Zbieram na rower!'], ['Tam była śruba. Śruba miała jedno zadanie. Teraz ma je plastik za cztery grosze.', 'Zapisuję datę, godzinę i Twoje nazwisko. Prokurator lubi szczegóły.', 'Nie wsiądę. Nie podejdę. Zadzwonię po autobus.']],
  zlenarz: [['Nie tym końcem! I nie tą ręką! I nie tym narzędziem!', 'Próbujesz jeść zupę widelcem, bałwanie!'], ['Ja też tak robiłem! Potem był szpital! Dobry kompot mieli!', 'To chyba do innego auta! Albo do ogródka!'], ['Na rączce jest napisane, do czego to służy. Drukowanymi. Dla Ciebie.', 'Fascynujące. Szympans wziąłby właściwe.']],
  wolno: [['Śpisz?! Auto rdzewieje szybciej, niż Ty myślisz!', 'Halo! Pobudka! Zapuściłem przez Ciebie brodę!'], ['Zdążyłem zjeść kanapkę! Twoją! Była pyszna!', 'Mrugnij, jeśli żyjesz! Azor już Cię obwąchuje!'], ['Nie poganiam. Nie poganiam, ale mam bilet do teatru. Na czerwiec.', 'Nawet ja uważam, że to trwa. Ja. Proszę to przemyśleć.']],
  mumia: [['Dziewięć warstw! Archeolodzy będą Ci wdzięczni!'], ['Tam pod spodem było jakieś auto! Ktoś pamięta jakie?'], ['Taśma waży już więcej niż część. Gratuluję, to nowa część.']],
};
/* rada Mietka przy brakującym narzędziu */
export const RADY = {
  dynamo: 'Szefie, kup klucz dynamometryczny. Teraz dokręcasz na wyczucie, a wyczucie masz jak drwal przy fortepianie.', multimetr: 'Bez multimetru to ja prąd sprawdzam językiem, szefie. Język już mi się prostuje. Kupmy miernik.', przyssawki: 'Szyby bez przyssawek nie ruszam. Ostatnią nieśliśmy na taśmie i na modlitwie. Doszła połowa.', blokady: 'Do rozrządu trzeba blokad, szefie. Bez nich zawory spotkają się z tłokami, a one się nie lubią.', blacharz: 'Porządny zestaw blacharski by się przydał. Teraz klepiemy chochlą, a żona zaczyna pytać o zupę.',
  sciagacz: 'Sprężynę bez ściągacza to rozbieraj sam. Ja mam jeszcze jedną zdrową brew. Kupmy ściągacze, szefie.', migomat: 'Bez migomatu podłogi nie pospawasz, szefie. Zostaje dywan, taśma albo pożyczka od sąsiada.', wtrysk: 'Żarowe bez zestawu urywają się jak guziki od płaszcza. Kup zestaw albo kup zapas głowic.', zuraw: 'Silnika na szwagrze już nie wyjmę, szwagier ma przepuklinę. Szefie, żuraw by się przydał.',
};
/* taśma i trytytki do woli */
/* trio komentuje załamanie Mietka: lekkie, ciężkie i cudowne ozdrowienie */
DOC.zal1 = [
  ['Mietek wzdycha! Czyli robimy to dobrze!', 'Jeszcze jedna taka śruba i Mietek zagwiżdże jak czajnik! Dawaj!', 'Widzieliście tę minę?! Zbliżenie! Dajcie mi zbliżenie na Mietka!'],
  ['Mietek, głowa do góry! Wtedy tego nie zobaczysz.', 'Nie martw się, Mietek. Ja kiedyś założyłem koło na kierownicę. Od środka.', 'Mietek zbladł. Do twarzy mu, pasuje do szpachli.'],
  ['Odnotowuję pierwsze westchnienie. Zwykle bywa ich siedem, potem jest cisza.', 'Panie Mietku, proszę oddychać. Wdech. Wydech. Nie patrzeć w prawo.', 'Mam w teczce chusteczki. Wziąłem dwie paczki, bo znam ten warsztat.'],
];
DOC.zal2 = [
  ['Mietek usiadł na wiadrze! To najlepszy odcinek w historii telewizji!', 'Pęka! Pęka! Stawiam stówę, że zaraz przytuli gaśnicę!', 'Wstawaj, Mietek! Jeszcze nie widziałeś, co zrobi z drugą stroną!'],
  ['Przyniosłem Mietkowi herbatę na uspokojenie. Wypiłem, bo też się zdenerwowałem.', 'Mietek, przytul Azora! Azor, wracaj! Azor też nie chce tu być.', 'Pocieszyłem go, że gorzej być nie może. I wtedy obaj spojrzeliśmy na auto.'],
  ['Podałem panu Mietkowi chusteczkę. Oddał mi rezygnację na piśmie. Bez błędów, bardzo staranna.', 'Wiadro ma udźwig stu kilogramów. Rozpacz pana Mietka waży więcej. Liczyłem dwa razy.', 'Proponuję minutę ciszy. Dla śruby, dla auta i dla pana Mietka.'],
];
DOC.zalOk = [
  ['Mietek zmartwychwstał! Muzyka! Fajerwerki! Gdzie są moje fajerwerki?!', 'I po co było płakać?! Mówiłem, że większy młotek pomoże!'],
  ['Mietek się uśmiechnął! Szybko, zdjęcie, bo zaraz mu przejdzie!', 'Mietek wrócił! A ja już zająłem jego wiadro.'],
  ['Pan Mietek cofnął rezygnację. Oddaję mu ją do segregatora, przyda się jutro.', 'Uśmiech pana Mietka trwał cztery sekundy. To rekord warsztatu.'],
];
DOC.klej = [['Klej, klej! Taśma jest za darmo, wstyd też!', 'Jeszcze tu! I tu! I sąsiadowi na furtkę!'], ['To auto wygląda teraz jak prezent od wujka!', 'Zostaw mi kawałek, spodnie mi pękły!'], ['Rolka się nie kończy. Moja cierpliwość owszem.', 'Producent taśmy właśnie kupił sobie jacht. Dzięki Tobie.']];
const K3 = ['klakson', 'chomik', 'majowy']; let ost = -1;
/* jeden docinek: nie dwa razy z rzędu ta sama osoba; Majowy trochę rzadziej, bo mówi wolniej */
export function docinek(co) { const L = DOC[co]; if (!L) return null; let i; do i = Math.random() < .38 ? 0 : Math.random() < .55 ? 1 : 2; while (i === ost); ost = i; return { i, g: K3[i], t: zWorka(L[i]) }; }
/* scenka przy załamaniu: Mietek, a po nim jeden, dwóch albo cała trójka */
export const zalamanie = s => { const L = DOC[s > 2 ? 'zal2' : 'zal1'], n = s > 3 ? 3 : s > 1 ? 2 : 1; return [{ g: 'mietek', t: zWorka(ZALAMKA[s - 1]), m: s > 2 ? 'smutek' : 'szok' }, ...[0, 1, 2].sort(() => Math.random() - .5).slice(0, n).map(i => ({ i, g: K3[i], t: zWorka(L[i]), m: ['radosc', 'chytry', 'smutek'][i] }))]; };
export const wszystkie = () => [...Object.values(DOC).flatMap(L => L.flatMap((q, i) => q.map(t => ({ g: K3[i], t })))), ...[...Object.values(RADY), ...ZALAMKA.flat(), ...PO_ZALAMCE.zle, ...PO_ZALAMCE.ok, ...POMOC_ZAL].map(t => ({ g: 'mietek', t }))];
/* Mietek się załamuje: cztery stopnie w trakcie naprawy, potem puenta po robocie */
export const ZALAMKA = [
  ['Szefie, ja nic nie mówię. Ja tylko głośno oddycham.', 'Podpowiadałem. Kiwał szef głową. Myślałem, że ze zrozumieniem.', 'Czterdzieści lat w zawodzie i właśnie zobaczyłem coś nowego. Niestety.'],
  ['Idę po kawę. Długą. Taką z noclegiem.', 'Mój świętej pamięci majster właśnie odwrócił się w grobie i prosi o ręcznik na oczy.', 'Ta śruba miała rodzinę, szefie. Małe śrubki.', 'Zdejmuję czapkę. Nie z podziwu. Z żalu.'],
  ['Ja tego już nie widzę, szefie. Siedzę na wiadrze i patrzę w ścianę. Ściana jest prosta. Ładna.', 'Dzwoniłem do żony. Powiedziałem, że ją kocham i że jeszcze dziś zmienię zawód.', 'Azor zakrył oczy łapą. Pies! A on kiedyś zjadł akumulator!'],
  ['Zapiszcie mnie do klasztoru. Byle bez garażu.', 'Szefie, od jutra sprzedaję kwiaty. Kwiatka nie da się skręcić trytytką. A, nie. Szef by dał radę.', 'Nie płaczę. To płyn hamulcowy. Tak, z oka.'],
];
export const PO_ZALAMCE = {
  zle: ['Skończone. Ja też.', 'Oddajmy to klientowi po zmroku, szefie. I bez nazwiska na fakturze.', 'Usiądę sobie. Na dzień, na dwa. Może do emerytury.'],
  ok: ['A jednak działa! Szefie, wycofuję wypowiedzenie. I tamto drugie też.', 'Cofam klasztor! Z takiej mąki jednak bywa chleb!', 'Wzruszyłem się. Tym razem ze szczęścia, proszę zanotować różnicę.'],
};
export const POMOC_ZAL = ['Pokazuję ostatni raz. Tak samo jak poprzednie dziewięć ostatnich razów.', 'Dawaj, szefie. Zrobię sam, zanim komuś stanie się auto.', 'Patrz na ręce. Na moje, nie na swoje. Swoje schowaj do kieszeni.'];
