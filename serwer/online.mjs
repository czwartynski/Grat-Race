// Serwer gry online: pliki gry + pokoje wyścigów przez WebSocket (/online). Bez zależności, wystarczy Node 18+.
// node serwer/online.mjs [port]   Zmienne: PORT, HOST, ONLINE_ORIGIN (dodatkowe dozwolone adresy strony, po przecinku)
// Serwer nie zapisuje niczego na dysku: pokoje i ksywki znikają razem z ostatnim graczem.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createHash, randomInt } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KAT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = +(process.argv[2] || process.env.PORT || 8080), OBCE = (process.env.ONLINE_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const WOLNO = new Set(['index.html', 'manifest.webmanifest', 'sw.js', 'ikona-192.png', 'ikona-512.png', 'js', 'css', 'lib', 'glosy', 'modele', 'fonty']);
const TYP = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const MAX = { gracze: 6, pokoje: 60, lacza: 200, ramka: 8192, naS: 45, zPorzuc: 262144 }, CZAS = { ladowanie: 60000, poMecie: 60000, wyscig: 480000, derby: 240000 };

const serwer = http.createServer((q, r) => {
  let p; try { p = path.posix.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, '') || 'index.html'; } catch { r.writeHead(400); return r.end(); }
  if (p === 'online') { r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return r.end(JSON.stringify({ online: true, pokoje: pokoje.size, gracze: lacza.size })); }
  if (!['GET', 'HEAD'].includes(q.method) || p.includes('\0') || !WOLNO.has(p.split('/')[0])) { r.writeHead(404); return r.end('404'); }
  const f = path.join(KAT, p); fs.stat(f, (e, s) => {
    if (e || !s.isFile()) { r.writeHead(404); return r.end('404'); } const et = `"${s.size.toString(36)}-${(s.mtimeMs | 0).toString(36)}"`, h = { 'content-type': TYP[f.split('.').pop()] || 'application/octet-stream', etag: et, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
    if (q.headers['if-none-match'] === et) { r.writeHead(304, h); return r.end(); } h['content-length'] = s.size; r.writeHead(200, h); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).on('error', () => r.destroy()).pipe(r);
  });
});

/* --- WebSocket: tylko krótkie ramki tekstowe --- */
const lacza = new Set(), pokoje = new Map(); let nr = 1;
function ramka(op, d) { const n = d.length, g = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : null; if (!g) { const b = Buffer.alloc(10); b[0] = 128 | op; b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); return Buffer.concat([b, d]); } return Buffer.concat([g, d]); }
const slij = (g, o) => { if (!g.s.destroyed) g.s.write(ramka(1, Buffer.from(JSON.stringify(o)))); };
const doWsz = (P, o, bez) => { const f = ramka(1, Buffer.from(JSON.stringify(o))); for (const g of P.gracze) if (g !== bez && !g.s.destroyed && (o.t !== 'p' || g.s.writableLength < MAX.zPorzuc)) g.s.write(f); };
serwer.on('upgrade', (q, s) => {
  s.on('error', () => s.destroy()); const nie = k => { s.end(`HTTP/1.1 ${k}\r\nConnection: close\r\n\r\n`); }, klucz = q.headers['sec-websocket-key'], or = q.headers.origin;
  if (q.url.split('?')[0].replace(/\/+$/, '') !== '/online' || !klucz || !/websocket/i.test(q.headers.upgrade || '')) return nie('404 Not Found'); if (lacza.size >= MAX.lacza) return nie('503 Service Unavailable');
  let host = ''; try { host = new URL(or).host; } catch { } if (or && host !== q.headers.host && !OBCE.includes(or)) return nie('403 Forbidden');
  s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(klucz + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`); s.setNoDelay(true); s.setTimeout(0);
  const g = { s, id: nr++, P: null, zyw: true, zeton: MAX.naS * 2, czas: Date.now(), pkt: 0 }; lacza.add(g); let b = Buffer.alloc(0);
  s.on('data', d => {
    b = b.length ? Buffer.concat([b, d]) : d;
    while (b.length >= 2) {
      const op = b[0] & 15, fin = b[0] & 128; let n = b[1] & 127, o = 2; if (!(b[1] & 128) || !fin || n === 127) return s.destroy(); if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); o = 4; } if (n > MAX.ramka) return s.destroy(); if (b.length < o + 4 + n) return;
      const m = b.subarray(o, o + 4), t = Buffer.from(b.subarray(o + 4, o + 4 + n)); for (let i = 0; i < n; i++) t[i] ^= m[i & 3]; b = b.subarray(o + 4 + n); g.zyw = true;
      if (op === 8) { s.end(ramka(8, t.subarray(0, 2))); return; } if (op === 9) { s.write(ramka(10, t)); continue; } if (op !== 1) continue;
      const te = Date.now(); g.zeton = Math.min(MAX.naS * 2, g.zeton + (te - g.czas) / 1000 * MAX.naS); g.czas = te; if (--g.zeton < 0) { if (g.zeton < -MAX.naS * 5) return s.destroy(); continue; }
      let w; try { w = JSON.parse(t); } catch { continue; } if (w && typeof w === 'object' && typeof w.t === 'string' && Object.hasOwn(CO, w.t)) try { CO[w.t](g, w); } catch (e) { console.error('Błąd wiadomości', w.t, e.message); }
    }
  });
  s.on('close', () => { lacza.delete(g); wyjdz(g); });
});
setInterval(() => { for (const g of lacza) { if (!g.zyw) { g.s.destroy(); continue; } g.zyw = false; g.s.write(ramka(9, Buffer.alloc(0))); } }, 20000).unref();

/* --- pokoje --- */
const kod = () => { const Z = 'ABCDEFGHJKLMNPRSTUWXYZ23456789'; let k; do k = Array.from({ length: 5 }, () => Z[randomInt(Z.length)]).join(''); while (pokoje.has(k)); return k; };
const ksywa = s => String(s ?? '').replace(/[^\p{L}\p{N} ._\-]/gu, '').trim().slice(0, 16) || 'Kierowca';
const auto = a => a && typeof a === 'object' && !Array.isArray(a) && JSON.stringify(a).length < 1800 ? a : {};
const RODZAJE = { tor: 'okrazenia', miasto: 'okrazenia', drag: 'drag', derby: 'derby' };
const ustaw = u => { const r = Object.hasOwn(RODZAJE, u?.rodzaj) ? u.rodzaj : 'tor'; return { rodzaj: r, tryb: RODZAJE[r], noc: !!u?.noc, deszcz: !!u?.deszcz, trasaNr: Math.min(2, Math.max(0, u?.trasaNr | 0)), okr: Math.min(5, Math.max(1, u?.okr | 0)) }; };
const stan = P => ({ t: 'pokoj', kod: P.kod, gosp: P.gracze[0]?.id, trwa: !!P.w, ust: P.ust, gracze: P.gracze.map(g => ({ id: g.id, imie: g.imie, auto: g.auto, gotowy: g.gotowy, pkt: g.pkt })) }), glos = P => P.gracze.forEach(g => slij(g, { ...stan(P), ja: g.id }));
function wyjdz(g) { const P = g.P; if (!P) return; g.P = null; P.gracze = P.gracze.filter(x => x !== g); if (!P.gracze.length) { clearTimeout(P.w?.zeg); pokoje.delete(P.kod); return; } doWsz(P, { t: 'wyszedl', id: g.id }); if (P.w) { const e = P.w.lista.get(g.id); if (e) e.koniec = true; sprawdz(P); } glos(P); }
function zegar(P, ms, f) { clearTimeout(P.w.zeg); P.w.zeg = setTimeout(f, ms); }
function start(P) { const W = P.w; if (!W || W.t0) return; W.t0 = Date.now() + 4200; doWsz(P, { t: 'start' }); zegar(P, P.ust.tryb === 'derby' ? CZAS.derby : CZAS.wyscig, () => koniec(P)); }
function sprawdz(P) {
  const W = P.w; if (!W) return; const L = [...W.lista.values()], graja = L.filter(e => !e.koniec); if (!W.t0) { if (!graja.length) return koniec(P); if (graja.every(e => e.wczytane)) start(P); return; }
  if (!graja.length || P.ust.tryb === 'derby' && graja.length < 2 && L.length > 1) koniec(P);
}
function koniec(P) {
  const W = P.w; if (!W) return; clearTimeout(W.zeg); P.w = null; const L = [...W.lista.values()], derby = P.ust.tryb === 'derby', w = e => derby ? (e.odpadl ?? (e.koniec ? -1 : 1e9)) : e.czas ?? 1e9; L.sort((a, b) => derby ? w(b) - w(a) : w(a) - w(b));
  L.forEach((e, i) => { e.miejsce = i + 1; if (L.length > 1 && (derby ? e.odpadl != null || !e.koniec : e.czas != null)) e.g.pkt += [5, 3, 2, 1][i] || 0; }); P.gracze.forEach(g => { g.gotowy = false; });
  doWsz(P, { t: 'wyniki', tryb: P.ust.tryb, tabela: L.map(e => ({ id: e.g.id, imie: e.g.imie, typ: String(e.g.auto.typ || '').slice(0, 20), miejsce: e.miejsce, czas: e.czas ?? null })) }); glos(P);
}
const CO = {
  wejdz(g, w) {
    wyjdz(g); let P; if (w.kod) { P = pokoje.get(String(w.kod).toUpperCase().slice(0, 5)); if (!P) return slij(g, { t: 'blad', co: 'Nie ma takiego pokoju. Sprawdź kod albo załóż własny.' }); if (P.gracze.length >= MAX.gracze) return slij(g, { t: 'blad', co: 'Pokój jest pełny.' }); if (P.w) return slij(g, { t: 'blad', co: 'W tym pokoju trwa wyścig. Spróbuj za chwilę.' }); }
    else { if (pokoje.size >= MAX.pokoje) return slij(g, { t: 'blad', co: 'Wszystkie pokoje zajęte. Spróbuj później.' }); P = { kod: kod(), gracze: [], ust: ustaw({ okr: 2 }), w: null }; pokoje.set(P.kod, P); }
    g.P = P; g.imie = ksywa(w.imie); g.auto = auto(w.auto); g.gotowy = false; g.pkt = 0; P.gracze.push(g); glos(P);
  },
  wyjdz(g) { wyjdz(g); },
  auto(g, w) { if (!g.P || g.P.w) return; g.auto = auto(w.auto); g.gotowy = !!w.gotowy; glos(g.P); },
  ust(g, w) { const P = g.P; if (!P || P.w || P.gracze[0] !== g) return; P.ust = ustaw(w.ust); glos(P); },
  okrzyk(g, w) { if (g.P && Number.isInteger(w.n) && w.n >= 0 && w.n < 20) doWsz(g.P, { t: 'okrzyk', id: g.id, n: w.n }); },
  jedziemy(g) {
    const P = g.P; if (!P || P.w || P.gracze[0] !== g) return; if (P.gracze.length < 2) return slij(g, { t: 'blad', co: 'Samemu to trening. Zaproś kogoś linkiem.' }); if (P.gracze.some(x => x !== g && !x.gotowy)) return slij(g, { t: 'blad', co: 'Nie wszyscy są gotowi.' }); if (P.ust.tryb === 'drag' && P.gracze.length > 2) return slij(g, { t: 'blad', co: 'Na ćwierć mili są dwa pasy. Wybierz inną trasę.' });
    P.w = { lista: new Map(P.gracze.map(x => [x.id, { g: x }])), t0: 0 }; doWsz(P, { ...stan(P), t: 'laduj' }); glos(P); zegar(P, CZAS.ladowanie, () => { for (const e of P.w?.lista.values() || []) if (!e.wczytane) e.koniec = true; if (P.w) sprawdz(P); });
  },
  wczytane(g) { const e = g.P?.w?.lista.get(g.id); if (e) { e.wczytane = true; sprawdz(g.P); } },
  p(g, w) { const W = g.P?.w; if (!W?.lista.has(g.id) || !Array.isArray(w.d) || w.d.length > 20 || !w.d.every(Number.isFinite)) return; doWsz(g.P, { t: 'p', id: g.id, d: w.d }, g); },
  z(g, w) { if (!g.P?.w?.lista.has(g.id)) return; const o = { t: 'z', id: g.id }; if (typeof w.panel === 'string') o.panel = w.panel.slice(0, 12); else if (Number.isInteger(w.kolo) && w.kolo >= 0 && w.kolo < 4) o.kolo = w.kolo; else return; doWsz(g.P, o, g); },
  // czas mierzy serwer, więc wolny komputer ani zegar gracza nie pomagają
  meta(g, w) { const W = g.P?.w, e = W?.lista.get(g.id); if (!W?.t0 || !e || e.koniec) return; const t = (Date.now() - W.t0) / 1000; if (t < 5) return; e.koniec = true; if (W.lista.size && g.P.ust.tryb === 'derby') e.odpadl = t; else { e.czas = t + (w.falstart ? 2 : 0); if (!W.pierwszy) { W.pierwszy = true; zegar(g.P, CZAS.poMecie, () => koniec(g.P)); } } doWsz(g.P, { t: 'meta', id: g.id, czas: e.czas ?? null }); sprawdz(g.P); },
  poddaj(g) { const e = g.P?.w?.lista.get(g.id); if (!e || e.koniec) return; e.koniec = true; doWsz(g.P, { t: 'odpadl', id: g.id }, g); sprawdz(g.P); },
};
serwer.listen(PORT, process.env.HOST, () => console.log(`Garaż Tycon online: http://localhost:${PORT}`));
