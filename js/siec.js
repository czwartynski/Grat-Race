// Gra online: połączenie z serwerem pokoi (serwer/online.mjs). Bez DOM poza adresem strony.
import { AUTA, SILNIKI, CZESCI, FELGI, noweAuto } from './dane.js';
export const OKRZYKI = ['Cześć!', 'Gotowy, silnik ciepły.', 'Chwila, szukam klucza dziesiątki.', 'To będzie mój wyścig.', 'Fair play, panowie i panie!', 'Dobra jazda!', 'Kto zgubił zderzak?', 'Jeszcze raz?'];
const kol = (s, d) => /^#[0-9a-f]{6}$/i.test(s) ? s : d, li = (n, a, b) => Math.min(b, Math.max(a, Math.round(+n) || 0));
export const adres = () => { const m = globalThis.document?.querySelector('meta[name="serwer-online"]')?.content; const u = new URL(m || 'online', location.href); u.protocol = /^(https|wss):$/.test(u.protocol) ? 'wss:' : 'ws:'; u.hash = u.search = ''; return u.href; };
export const link = kod => { const u = new URL(location.href); u.hash = 'pokoj=' + kod; return u.href; };
/* do sieci idzie tylko wygląd i części auta */
export const wyslijAuto = a => ({ typ: a.typ, kolor: a.kolor, silnik: a.silnik, czesci: a.czesci, felga: a.felga, kolorFelgi: a.kolorFelgi, spoiler: a.spoiler, neon: a.neon, paski: a.paski, szyby: a.szyby, obniz: a.obniz, brak: Object.keys(a.panele).filter(k => !a.panele[k].jest) });
/* cudze dane traktujemy jak obce: przepuszczamy tylko znane pola i zakresy */
export function odbierzAuto(q) {
  q = q && typeof q === 'object' ? q : {}; const typ = Object.hasOwn(AUTA, q.typ) && !AUTA[q.typ].duzy ? q.typ : 'golf', a = noweAuto(typ, { kolor: kol(q.kolor, AUTA[typ].kol), felga: li(q.felga, 0, FELGI.length - 1) }); if (Object.hasOwn(SILNIKI, q.silnik)) a.silnik = q.silnik;
  for (const k in CZESCI) if (q.czesci && Object.hasOwn(q.czesci, k)) a.czesci[k] = li(q.czesci[k], 0, CZESCI[k].ceny.length); a.kolorFelgi = kol(q.kolorFelgi, a.kolorFelgi); a.spoiler = li(q.spoiler, 0, 3); a.neon = q.neon ? kol(q.neon, null) : null; a.paski = li(q.paski, 0, 3); a.szyby = li(q.szyby, 0, 3); a.obniz = Math.min(.12, Math.max(0, +q.obniz || 0));
  if (Array.isArray(q.brak)) for (const k of q.brak) if (Object.hasOwn(a.panele, k)) a.panele[k].jest = false; for (const k in a.stan) a.stan[k] = .95; return a;
}
export class Siec {
  /* na: {zmiana(), blad(t), laduj(m), okrzyk(kto, t)}; w wyścigu `wyscig` dostaje zdarzenia */
  constructor(na) { this.na = na; this.P = null; this.ws = null; this.wyscig = null; this.laczy = false; }
  polacz(imie, auto, kod) {
    this.rozlacz(); this.laczy = true; this.na.zmiana(); let ws; try { ws = new WebSocket(adres()); } catch { this.laczy = false; this.na.zmiana(); return this.na.blad('Nie udało się połączyć z serwerem gry online.'); }
    this.ws = ws; const cz = setTimeout(() => ws.close(), 9000); ws.onopen = () => { clearTimeout(cz); this.otw = true; this.slij({ t: 'wejdz', imie, auto: wyslijAuto(auto), kod }); };
    ws.onmessage = e => { if (this.ws !== ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } this.odbierz(m); }; ws.onclose = () => { clearTimeout(cz); if (this.ws !== ws) return; const byl = this.otw; this.ws = null; this.otw = this.laczy = false; this.P = null; this.wyscig?.siecZerwana(); this.na.zmiana(); this.na.blad(byl ? 'Połączenie z pokojem zostało zerwane.' : 'Ten serwer nie ma włączonej gry online. Solo gra się normalnie.'); };
  }
  rozlacz() { const w = this.ws; this.ws = null; this.otw = this.laczy = false; this.P = null; w?.close(); }
  slij(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  get ja() { return this.P?.ja; } get gosp() { return this.P && this.P.gosp === this.P.ja; } imie(id) { return this.P?.gracze.find(g => g.id === id)?.imie || 'Ktoś'; }
  odbierz(m) {
    if (m.t === 'pokoj') { this.laczy = false; this.P = m; this.na.zmiana(); } else if (m.t === 'blad') { this.laczy = false; this.na.zmiana(); this.na.blad(String(m.co)); } else if (m.t === 'laduj') { this.start = false; this.wyn = null; this.na.laduj(m); } else if (m.t === 'okrzyk') this.na.okrzyk(this.imie(m.id), OKRZYKI[m.n] || '');
    else { if (m.t === 'start') this.start = true; if (m.t === 'wyniki') this.wyn = m; this.wyscig?.zSieci(m); }
  }
}
