// Sylwetka auta na ekranie jazdy: kolor strefy = stan, podpis = największy kłopot.
import { PANELE } from './dane.js';
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), KOLA = ['Lewe przednie koło', 'Prawe przednie koło', 'Lewe tylne koło', 'Prawe tylne koło'];
export const barwa = v => v > .78 ? '#46c37b' : v > .55 ? '#c9c23a' : v > .3 ? '#ff9a2e' : '#ef4b45';
/* zwraca {strefy: {nazwa: 0..1}, brak: Set, naj: {n, v, t}|null} */
export function stanAuta(a) {
  const p = a.p, S = a.stan.panele, u = p.uszk, z = {}, brak = new Set(), L = [], dod = (n, v, t) => { v = kl(v); z[n] = v; L.push({ n, v, t }); };
  for (const n in S) { if (!S[n].jest) { brak.add(n); z[n] = 0; L.push({ n, v: .42, t: PANELE[n].n + ': brak' }); } else dod(n, S[n].stan * (S[n].luz ? .6 : 1), S[n].luz ? PANELE[n].n + ': zaraz odpadnie' : PANELE[n].n + ': wgnieciona blacha'); }
  p.kola.forEach((k, i) => { if (!k.jest) { brak.add('k' + i); z['k' + i] = 0; L.push({ n: 'k' + i, v: -1, t: KOLA[i] + ': odpadło' }); } else if (k.flak) dod('k' + i, .05, KOLA[i] + ': kapeć'); else { const d = k.dokr < .6 ? k.dokr * .8 : 1, zw = 1 - (u.zaw[i] || 0); dod('k' + i, Math.min(d, zw), d <= zw ? KOLA[i] + ': luźne śruby' : KOLA[i] + ': zawieszenie'); } });
  const cie = kl((p.temp - .75) / .4); dod('silnik', Math.min(1 - u.silnik, 1 - cie), cie > u.silnik ? 'Silnik się gotuje' : 'Silnik słabnie'); dod('chlodnica', 1 - u.chlodnica, 'Chłodnica cieknie'); if (Math.abs(u.kier) > .02) L.push({ n: 'k0', v: 1 - Math.abs(u.kier) * 8, t: 'Kierownica ściąga' });
  L.sort((q, r) => q.v - r.v); return { z, brak, naj: L[0]?.v < .62 ? L[0] : null };
}
export function rysujAuto(c, a, t) {
  const W = 120, H = 210, q = stanAuta(a), mig = t % .7 < .35, x = W / 2, tyl = !!a.m.A.tylny, F = (n, f) => { const n0 = q.naj?.n === n; c.beginPath(); f(); c.closePath(); if (q.brak.has(n)) { c.setLineDash([5, 4]); c.strokeStyle = n0 && mig ? '#fff' : '#ef4b45'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); return; } c.fillStyle = barwa(q.z[n] ?? 1); c.globalAlpha = n0 && mig ? 1 : .8; c.fill(); c.globalAlpha = 1; if (n0) { c.strokeStyle = mig ? '#fff' : '#0000'; c.lineWidth = 2.5; c.stroke(); } };
  c.clearRect(0, 0, W, H); c.lineJoin = 'round'; for (const [i, kx, ky] of [[0, 9, 40], [1, W - 25, 40], [2, 9, 138], [3, W - 25, 138]]) F('k' + i, () => c.roundRect(kx, ky, 16, 34, 5));
  F('zderzakP', () => { c.moveTo(30, 22); c.quadraticCurveTo(x, 2, 90, 22); c.lineTo(90, 30); c.quadraticCurveTo(x, 12, 30, 30); }); F('maska', () => { c.moveTo(40, 32); c.quadraticCurveTo(x, 18, 80, 32); c.lineTo(82, 70); c.quadraticCurveTo(x, 62, 38, 70); }); F('blotnikL', () => { c.moveTo(29, 34); c.lineTo(37, 34); c.lineTo(35, 74); c.lineTo(28, 74); }); F('blotnikP', () => { c.moveTo(91, 34); c.lineTo(83, 34); c.lineTo(85, 74); c.lineTo(92, 74); });
  c.beginPath(); c.moveTo(40, 74); c.quadraticCurveTo(x, 66, 80, 74); c.lineTo(76, 92); c.lineTo(76, 148); c.lineTo(80, 164); c.quadraticCurveTo(x, 170, 40, 164); c.lineTo(44, 148); c.lineTo(44, 92); c.closePath(); c.fillStyle = '#39434a'; c.fill();
  const dw = !('drzwiLT' in a.stan.panele), dr = (n, s, y0, y1) => F(n, () => { const X = v => x + s * v; c.moveTo(X(32), y0); c.lineTo(X(20), y0 + 6); c.lineTo(X(18), y1 - 3); c.lineTo(X(32), y1); }); dr('drzwiLP', -1, 78, dw ? 134 : 116); dr('drzwiPP', 1, 78, dw ? 134 : 116); if (!dw) { dr('drzwiLT', -1, 119, 156); dr('drzwiPT', 1, 119, 156); }
  F('klapa', () => { c.moveTo(38, 170); c.quadraticCurveTo(x, 176, 82, 170); c.lineTo(80, 188); c.quadraticCurveTo(x, 194, 40, 188); }); F('zderzakT', () => { c.moveTo(30, 188); c.quadraticCurveTo(x, 206, 90, 188); c.lineTo(90, 196); c.quadraticCurveTo(x, 214, 30, 196); });
  const sy = tyl ? 156 : 48; c.lineWidth = 2; F('silnik', () => c.roundRect(x - 13, sy - 9, 26, 18, 4)); c.strokeStyle = '#0d1013'; c.beginPath(); c.roundRect(x - 13, sy - 9, 26, 18, 4); c.stroke(); F('chlodnica', () => c.roundRect(x - 16, 28, 32, 5, 2)); return q.naj;
}
/* jazda zużytym autem: coś może puścić bez uderzenia */
export function awaria(w, dt) {
  const a = w.g, s = a.stan.stan, u = a.p.uszk; if (Math.abs(a.p.v) < 12 || w.o.siec || w.t < 8) return; const R = q => Math.random() < q * dt; for (const n in a.stan.panele) { const q = a.stan.panele[n]; if (q.jest && q.luz && R(.012)) return w.odpadnij(a, n); }
  if ((a.stan.podl ?? 1) < .62 && Math.abs(w.g.p.vy) > .6 && R(a.stan.dywan ? .5 : .25)) { a.stan.podl = .15; a.stan.dywan = 0; return w.hud.duzy('Podłoga puściła!', 'Fotel jedzie teraz trochę niżej'); }
  if (s.zawieszenie < .35 && R((.4 - s.zawieszenie) * .05)) { const i = Math.random() * 4 | 0; u.zaw[i] = kl(u.zaw[i] + .4); return w.hud.wpis('Coś stuknęło w zawieszeniu. Teraz stuka częściej.'); }
  if (s.chlodnica < .4 && R((.45 - s.chlodnica) * .05)) { u.chlodnica = kl(u.chlodnica + .35); return w.hud.wpis('Wąż chłodnicy puścił. Para leci, silnik się grzeje.'); }
  if (Math.min(s.silnik, s.olej ?? 1) < .25 && R(.012)) { u.silnik = kl(u.silnik + .2, 0, .85); w.hud.wpis('Silnik zgubił jedną nutę. Ważną.'); }
}
