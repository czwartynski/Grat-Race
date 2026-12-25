// Diagnosta kontra demony usterek: teksty własne. Bez DOM. Demon to usterka, diagnosta go tylko namierza i wpisuje na listę.
import { DEMONY2 } from './usterki2.js';
const los = a => a[Math.random() * a.length | 0];
/* co -> [imię demona, gdzie siedzi, pyskówka demona] */
export const D = {
  kolo: ['Luzak Wielośrubny', 'koło: śruby do dokręcenia', 'Ja tylko sprawdzam, czy ono samo dojedzie!'], cisnienie: ['Flakon Syczący', 'koła: ciśnienie do wyrównania', 'Pssss. Nic nie mówię, ja tak oddycham.'], opony: ['Łysol Bezbieżny', 'opony do wymiany', 'Bieżnik jest dla mięczaków!'],
  hamulce: ['Poślizgor Trzeci', 'hamulce do naprawy', 'Po co stawać, skoro tak ładnie jedzie?'], zawieszenie: ['Bujanna, Pani Sprężyn', 'zawieszenie do naprawy', 'Bujam się, bo mi tu dobrze, a Ty idź po kawę!'], olej: ['Smolisław Gęsty', 'olej i filtry do wymiany', 'Mam tu dopiero dwudziestą rocznicę!'],
  chlodnica: ['Parowid Kapiący', 'chłodnica do naprawy', 'To nie wyciek, to moje łzy!'], akumulator: ['Zdechlak Ampersonowicz', 'akumulator do wymiany', 'Kręcę. Kręcę. Dobra, już nie kręcę.'], wycieraczki: ['Smugosław', 'wycieraczki do wymiany', 'Ja rysuję, to się nazywa sztuka!'], rozrzad: ['Przeskoczek Zębaty', 'rozrząd do wymiany', 'Jeszcze jeden ząbek i robimy fajerwerki!'],
  silnik: ['Arcystuk Korbowód', 'silnik do remontu', 'Stukam, więc jestem!'], drzwi: ['Trzaskun', 'drzwi do wymiany', 'Otwarte zapraszam, zamknięte nie umiem.'], zderzak: ['Wiszący Bogdan', 'zderzak do wymiany', 'Trzymam się ostatniego zatrzasku i godności!'], panel: ['Brakoróg', 'brakujący element nadwozia', 'Czego tu nie ma? No właśnie mnie!'], blacha: ['Wgniotek Parkingowy', 'wgniecenia do wyklepania', 'To nie wgniotka, to dołeczek w policzku!'],
  rama: ['Krzywousty Podłużnik', 'rama do prostowania', 'Świat jest krzywy, ja jestem w poziomie!'], bak: ['Mętny Kanister', 'bak do płukania', 'Zgadnij, co wypiłem!'], tasma: ['Taśmogor Szary', 'naprawa na taśmę: do zrobienia porządnie', 'Owijam wszystko, co kocham!'], 'Światła i kable': ['Iskierek Zwarcian', 'instalacja elektryczna', 'Kierunkowskaz to też dyskoteka!'], Hamulce: ['Poślizgor Trzeci', 'hamulce projektu', 'Hamowanie to brak wiary w zakręt!'],
  'Zabezpieczenia': ['Wielki Jakośtobędzie', 'mocowania i zabezpieczenia', 'Dwie śruby na słowo honoru, wystarczy!'], 'Butla i ogień': ['Skwarek Piekielny z Przedmieść', 'butla i kuchnia', 'Kto zamawiał auto dobrze wysmażone?'], 'Gaśnica': ['Ścierkowładca', 'brak gaśnicy', 'Mam ścierkę. Mokrą. Prawie.'],
};
Object.assign(D, DEMONY2);
export const DZIWNE = { trojka: 'Trzy koła! Czwarte uciekło, bo miało rozum!', wegiel: 'Kto wpuścił parowóz między cywilów? Maska dymi, a ja jeszcze nie krzyczałem!', amfibia: 'Auto z wiosłami! Mam na to rubrykę, nazywa się „nie”!', poduszkowiec: 'Szukam kół od kwadransa. Koła szukają kierowcy!', kamper: 'Komin, balkon i pelargonie. Meldunek stały czy tymczasowy?', limuzyna: 'Ten maluch nie ma końca! Wysłałem stażystę na tył, wróci w czwartek!', karetka: 'Pacjent zdrowszy od podwozia! Zamienić ich miejscami!', foodtruck: 'Pachnie cebulką i katastrofą. Jedno poproszę na wynos!', skoki: 'Skrzydła?! Demon wysokości, siedemset metrów nad rozsądkiem!', akwarium: 'Akwarium na dachu! Demon się nie utopi, on pływa żabką!', pilka: 'Czerwona kartka dla zderzaka! I to z podwójną podeszwą!', graty: 'Taśma na taśmie, a pod taśmą demon owinięty taśmą!' };
/* co mówi w trakcie badania: rolki, spód, światła */
export const BADANIE = [
  ['Wjeżdżać powoli. Rolki gryzą, ale tylko tych, co udają hamulce.', 'Hamować! Mocniej! Auto ma stanąć, a nie się zastanawiać!', 'Rolki ruszyły. Lewe koło hamuje, prawe czyta gazetę.', 'Baczność! Od tej chwili auto odpowiada na pytania stukaniem.'],
  ['Zaglądam pod spód. Coś tam zajrzało do mnie.', 'Szarpię! Kto stuka, niech się przedstawi do protokołu!', 'Tu jest luz. Tam jest luz. Jedyne, co tu trzyma, to ja długopis.', 'Świecę latarką, a ciemność prosi, żebym zgasił.'],
  ['Światła. Jedno patrzy w drogę, drugie na sąsiadkę.', 'Spaliny jak z wulkanu, tylko wulkan ma przegląd do lipca.', 'Proszę gazu! Nie tyle! Teraz mam w okularach kominiarza!', 'Lampa świeci w gwiazdy. Ładnie. Romantycznie. Nieprzepisowo.'],
];
export const badanie = () => BADANIE.map(los);
/* werdykt diagnosty: im więcej usterek, tym ostrzej. Indeks = próg z OCENA_OD */
export const OCENA_OD = [0, 1, 3, 5, 8];
export const OCENA = [
  ['Nic. Zero. Sprawdziłem dwa razy, bo nie wierzę ludziom. Demony wyprowadziły się bez wypowiedzenia.', 'Czyste. Podejrzanie czyste. Zapisuję to auto w zeszycie cudów, pod kometą.'],
  ['Drobnica. Demon mały, kieszonkowy, ale pyskaty. Wpisuję i proszę mi nie szurać butami.', 'Jest usterka. Samotna. Patrzy na mnie z podwozia, a ja na nią. Ona pierwsza mrugnęła.'],
  ['Zebranie tu mają! Demony! Z protokolantem! Wszystkich spisałem, po nazwisku i po numerze śruby!', 'Kilku lokatorów na dziko. Żaden nie płaci za ogrzewanie. Lista leży na masce, o ile maska wytrzyma.'],
  ['To jest blok mieszkalny! W wydechu wesele, w hamulcach stypa, a w progach ktoś trzyma kury! Do naprawy!', 'Na orbicie widziałem wraki w lepszym stanie! I one tam SPADAŁY! Lista jest długa, proszę usiąść!'],
  ['Alarm! Wszyscy do schronu! To auto trzyma się na rdzy, a rdza właśnie złożyła wypowiedzenie!', 'Czterdzieści lat walczę z ciemnością i dziś ciemność przyjechała na lawecie! Skończył mi się długopis! DRUGI!'],
];
export const PUENTA = ['Demonów nie wyganiam. Ja je tylko wpisuję. Od wyganiania jest warsztat.', 'Podpis, pieczątka, do widzenia. Następny opętany!', 'Naprawić, wrócić i nie patrzeć im w oczy.'];
export const ocena = n => { let i = 0; while (i < OCENA_OD.length - 1 && n >= OCENA_OD[i + 1]) i++; return { i, t: los(OCENA[i]), p: n ? los(PUENTA) : null }; };
export const demon = (co, n) => { const d = D[co] || ['Bezimienny Zgrzyt', (n || 'usterka').toLowerCase(), 'Nie znajdziesz mnie, ja sam nie wiem, gdzie jestem!']; return { imie: d[0], gdzie: d[1], pysk: d[2] }; };
export const dziwne = id => DZIWNE[id] || null;
/* usterki z diagnozy auta -> pełna lista bez powtórek */
export function zAuta(rob, tasma, n = r => r.co) { const L = rob.map(r => demon(r.co, n(r))); if (tasma) L.push(demon('tasma')); return L.filter((d, i) => L.findIndex(q => q.imie === d.imie && q.gdzie === d.gdzie) === i); }
