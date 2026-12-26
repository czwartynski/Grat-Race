// Samouczek: Mietek prowadzi za rękę przez pierwsze dni. Światło na przycisku, dymek z głosem, można pominąć i włączyć znowu w ustawieniach. Na dole: ściąga klawiszy.
import { mow, cisza } from './glosy.js';
/* cel: selektor CSS do podświetlenia; gdy: warunek pokazania; do: warunek zaliczenia (bez niego krok kończy przycisk Dalej) */
const E = (ui, n) => ui.ekran === n;
export const KROKI_S = [
  { id: 'hej', t: 'Cześć, szefie! Jestem Mietek. Pokażę Ci, gdzie co leży, a potem udam, że wszystko wymyśliłeś sam.' },
  { id: 'zlec', t: 'Zaczynamy od zarabiania. Kliknij na dole Zlecenia. Tam czekają klienci.', cel: '[data-a="ekran:zlecenia"]', do: u => E(u, 'zlecenia') },
  { id: 'kto', t: 'Wybierz klienta. Czas przy cenie mówi, jak długo jeszcze poczeka. Klienci to nie ser, nie dojrzewają.', cel: '.zl[data-a^="wez"]', gdy: u => E(u, 'zlecenia'), do: u => !!u.zlec },
  { id: 'ust', t: 'To jest lista usterek. Kliknij pierwszą i zaraz się pobrudzimy.', cel: '[data-a^="rob:"]', gdy: u => !!u.zlec, do: u => !!u.robota },
  { id: 'spos', t: 'Zgodnie ze sztuką jest najtrwalej. Taśma jest najtaniej. A patent to loteria z rondlem. Na początek radzę po bożemu.', cel: '[data-a="praca:sztuka"], [data-a="intuicja"], [data-a="pilne"]', gdy: u => !!u.robota, do: (u, s) => u.zajete || s.zrob > 0 },
  { id: 'rece', t: 'Tu wszystko robisz rękami. Weź narzędzie ze skrzynki na dole, śruby kręć kółkami, części łap i przeciągaj. Lista mówi, co dalej, a ja za pięćdziesiąt złotych zrobię krok za Ciebie.', cel: '.n3-l', gdy: u => !!u.rod.querySelector('.n3'), do: (u, s) => s.zrob > 0 || !!u.rod.querySelector('.n3-l .ok'), dalej: 1 },
  { id: 'odd', t: 'Gotowe! Napraw resztę albo oddaj auto klientowi. Zadowolony zapłaci, a czasem sypnie napiwkiem.', cel: '[data-a="oddaj"]', gdy: (u, s) => s.zrob > 0 && !!u.zlec && !u.robota && !u.zajete, do: u => !u.zlec },
  { id: 'siec', t: 'Teraz załoga. Kliknij Warsztat. Nawet do szopy możesz przyjąć dwóch mechaników, i to od pierwszego dnia.', cel: '[data-a="ekran:siec"]', gdy: u => !u.zlec && !u.zajete, do: u => E(u, 'siec') },
  { id: 'zatr', t: 'W swoim warsztacie kliknij Zatrudnij. Każdy bierze trzysta złotych na start i dniówkę, ale można się targować.', cel: '[data-a^="kadry:"]', gdy: u => E(u, 'siec'), do: u => !!u.kadry, dalej: 1 },
  { id: 'mech', t: 'Mechanicy co dzień obsługują własnych klientów, a zysk masz wieczorem. Możesz im też zlecić auto z kolejki: przy zleceniu kliknij Zleć mechanikowi.', gdy: u => !u.zajete },
  { id: 'rozb', t: 'Tu rozbudujesz szopę. Większy warsztat to lepsi klienci, więcej ludzi i mniej wody w butach.', cel: '[data-a^="poziom:"], [data-a^="up:"], [data-a^="moder"]', gdy: u => E(u, 'siec') },
  { id: 'wys', t: 'A w Wyścigach czeka adrenalina. Kliknij i zobacz, co dziś jedzie.', cel: '[data-a="ekran:wyscigi"]', gdy: u => !u.zajete, do: u => E(u, 'wyscigi') },
  { id: 'klaw', t: 'Jeździsz strzałkami albo literami W, S, A, D. Spacja to ręczny, Shift to nitro, a C zmienia kamerę. Całą ściągę masz tutaj, w ustawieniach i w pauzie wyścigu.', sciaga: 1 },
  { id: 'noc', t: 'Jak się zmęczysz, kliknij Koniec dnia. Rano przyjdą nowi klienci, nowe usterki i pewnie jakaś kura. Powodzenia, szefie!', cel: '[data-a="noc"]' },
];
const h = (k, c = '') => { const e = document.createElement('div'); e.className = k; e.innerHTML = c; return e; };
export class Samouczek {
  constructor(ui, g) { this.ui = ui; this.g = g; this.i = g.G.flagi.sam || 0; this.zrob = 0; this.el = null; this.pok = -1; this.t = setInterval(() => this.krok(), 250); }
  static wlaczony(g) { return !window.bezZdarzen && (g.G.flagi.sam ?? 0) < KROKI_S.length; }
  get k() { return KROKI_S[this.i]; }
  dalej() { this.i++; this.g.G.flagi.sam = this.i; this.g.zapisz(); this.zdejmij(); if (!this.k) this.koniec(); }
  zdejmij() { this.el?.remove(); this.el = null; this.pok = -1; }
  koniec(pomin) { clearInterval(this.t); this.zdejmij(); this.g.G.flagi.sam = KROKI_S.length; this.g.zapisz(); if (pomin) cisza(); this.ui.sam = null; }
  usun() { clearInterval(this.t); this.zdejmij(); }
  krok() {
    const k = this.k, u = this.ui; if (!k) return; if (!u.el || !document.body.contains(u.el)) { this.zdejmij(); return; }
    if (k.do?.(u, this)) return this.dalej(); const okno = u.rod.querySelector('.okno, .gazeta'); if (okno && !okno.querySelector('.sciaga') || k.gdy && !k.gdy(u, this)) { this.zdejmij(); return; }
    const c = k.cel && [...u.rod.querySelectorAll(k.cel)].find(e => e.offsetParent && !e.disabled); if (this.pok !== this.i) this.pokaz(k, c); this.ustaw(c);
  }
  pokaz(k, c) {
    this.zdejmij(); this.pok = this.i; const e = this.el = h('sam-w' + (k.id === 'rece' ? ' nis' : ''), `<div class="sam-r" hidden><i></i></div><div class="sam-d"><b>Pan Mietek</b><p>${k.t}</p>${k.sciaga ? sciaga() : ''}<div><button class="sam-x">Pomiń samouczek</button>${!k.do || k.dalej || !c ? `<button class="gl sam-n">${this.i === KROKI_S.length - 1 ? 'Do roboty' : 'Dalej'}</button>` : `<span>${this.i + 1} z ${KROKI_S.length}</span>`}</div></div>`);
    this.ui.rod.append(e); e.querySelector('.sam-x').onclick = () => this.koniec(1); const n = e.querySelector('.sam-n'); if (n) n.onclick = () => { cisza(); this.dalej(); }; if (this.ui.el) this.ui.q('.dymek').hidden = true; mow('mietek', k.t); this.prz = 0;
  }
  ustaw(c) {
    if (!this.el) return; const r = this.el.querySelector('.sam-r'), d = this.el.querySelector('.sam-d'); r.hidden = !c; if (!c || this.k.id === 'rece') { d.style.cssText = ''; if (c) { const b = c.getBoundingClientRect(); r.style.cssText = `left:${b.left - 6}px;top:${b.top - 6}px;width:${b.width + 12}px;height:${b.height + 12}px`; } return; } let b = c.getBoundingClientRect(); if (!this.prz && (b.bottom < 60 || b.top > innerHeight - 40 || b.left < 0 || b.right > innerWidth)) { this.prz = 1; c.scrollIntoView({ block: 'center', inline: 'center' }); b = c.getBoundingClientRect(); }
    r.style.cssText = `left:${b.left - 6}px;top:${b.top - 6}px;width:${b.width + 12}px;height:${b.height + 12}px`; const w = d.offsetWidth, H = d.offsetHeight, pion = innerWidth < 700, lewo = !pion && b.left > w + 36 && b.height < innerHeight * .8 && b.top < innerHeight - 160, x = lewo ? b.left - w - 24 : pion ? (innerWidth - w) / 2 : b.right + w + 34 < innerWidth && b.height < innerHeight * .8 && b.top < innerHeight - 160 ? b.right + 24 : Math.max(12, Math.min(innerWidth - w - 12, b.left + b.width / 2 - w / 2)), obok = lewo || !pion && x > b.right, y = obok ? Math.max(70, Math.min(innerHeight - H - 90, b.top + b.height / 2 - H / 2)) : b.top > H + 90 ? b.top - H - 22 : Math.min(innerHeight - H - 12, b.bottom + 22); d.style.cssText = `left:${x}px;top:${y}px;right:auto;bottom:auto;transform:none`;
  }
}
/* ściąga klawiszy: samouczek, ustawienia, pauza wyścigu */
export const KLAWISZE = [
  ['Jazda', [['↑ ↓ ← →|W S A D', 'gaz, hamulec, skręt'], ['Spacja', 'hamulec ręczny'], ['Shift', 'nitro'], ['Q|E', 'bieg niżej, bieg wyżej'], ['H', 'klakson'], ['R', 'powrót na trasę, 6 s kary']]],
  ['Widok i mapa', [['C', 'kamera, 8 widoków'], ['B', 'spojrzenie w tył'], ['M', 'duża mapa'], ['N', 'strzałki na trasie'], ['Esc', 'pauza, a w niej tryb foto']]],
  ['Psikusy i sztuczki', [['1–9', 'gadżety i prezenty ze skrzynek'], ['F', 'sztuczka w próbie trio'], ['Z|X', 'zawieszenie hydro w C5'], ['E', 'wjazd do lokalu w mieście']]],
  ['Złomowisko', [['W S A D', 'chodzenie'], ['Mysz', 'przeciągnij, żeby się rozejrzeć'], ['E', 'zabierz znalezisko']]],
  ['Naprawy', [['Mysz', 'kręć kółkami, przeciągaj, szoruj, uderzaj'], ['Spacja', 'przytrzymana robi krok za Ciebie, ale niechlujnie']]],
];
export const DOTYK = [['Lewy kciuk', 'joystick albo strzałki, do wyboru w ustawieniach'], ['Prawy kciuk', 'gaz, hamulec, ręczny i nitro'], ['Ikony z prawej', 'gadżety, kamera, pauza, R wraca na trasę'], ['Złomowisko', 'dotknij ziemi, żeby podejść, przeciągnij, żeby się rozejrzeć'], ['Naprawy', 'wszystko palcem: kręć, ciągnij, szoruj, stukaj']];
export const PAD = [['Spusty', 'gaz i hamulec'], ['A', 'ręczny'], ['B', 'nitro'], ['X', 'pierwszy gadżet'], ['Y', 'kamera'], ['LB|RB', 'biegi'], ['Start', 'pauza']];
const kl = s => s.split('|').map(q => q.split(' ').map(x => /^[A-Z↑↓←→0-9–]{1,3}$|^(Spacja|Shift|Esc|Mysz|Start)$/.test(x) ? `<kbd>${x}</kbd>` : x + ' ').join('')).join('<i>lub</i>');
export function sciaga(pelna, dotyk = window.matchMedia?.('(pointer: coarse)').matches) {
  const gr = (n, L, f = kl) => `<section><h3>${n}</h3><dl>${L.map(([a, b]) => `<dt>${f(a)}</dt><dd>${b}</dd>`).join('')}</dl></section>`, T = gr('Dotyk', DOTYK, x => x), K = KLAWISZE.map(([n, L]) => gr(n, L)).join('') + gr('Pad', PAD);
  return `<div class="sciaga">${dotyk ? T + (pelna ? K : '') : K + (pelna ? T : '')}</div>`;
}
