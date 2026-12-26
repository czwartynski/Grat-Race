// Wnętrze warsztatu (poziomy 1..5). Umowa: zbudujGaraz w CLAUDE.md. Wszystko powstaje w kodzie.
// Dodatkowo zwracane: kamera {pos, cel, fov, ekspozycja} – zalecane ujęcie dla danego poziomu.
import * as THREE from 'three';
import { E, S, odl, powierzchnia } from './cialo.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Zlep, mat } from './auto/zlep.js';
import { Czastki } from './czastki.js';

const PI = Math.PI, P2 = PI / 2;
const POZIOMY = [null,
  { x0: -4.4, x1: 4.4, z0: -4.2, z1: 5, H: 3.7, m: [[0, 0]], kam: [[3.5, 2.05, 4.6], [-.5, 1.1, -.8], 48, 1.05] },
  { x0: -6.5, x1: 6.5, z0: -4.5, z1: 5.6, H: 4.6, m: [[0, 0], [-4.3, -.2]], kam: [[3.9, 2.25, 5.3], [-.55, 1.15, -.8], 46, .92] },
  { x0: -8, x1: 8, z0: -4.8, z1: 6, H: 4.8, m: [[0, 0], [-4.6, -.1], [4.7, -.3]], kam: [[3.6, 2.35, 5.7], [-.8, 1.1, -.8], 48, 1] },
  { x0: -11.4, x1: 7.6, z0: -5, z1: 6.8, H: 5, m: [[0, 0], [-4.5, -.1], [4.6, -.3], [-8.6, -.1]], kam: [[3.6, 2.5, 6.2], [-1, 1.1, -.8], 48, .84] },
  { x0: -12, x1: 12, z0: -5.5, z1: 8.6, H: 5.4, m: [[0, 0], [-4.5, -.1], [4.5, -.1], [-8.8, -.1], [8.8, -.1], [-7.6, 5.2, .75]], kam: [[4.2, 2.6, 6.8], [-1, 1.05, -.6], 50, .95] },
];
/* lżejsze domyślne podziały niż w autach: mniej trójkątów, a obłości zostają */
class Bryly extends Zlep {
  obl(m, sx, sy, sz, pos, rot, r = .04, seg) { return super.obl(m, sx, sy, sz, pos, rot, r, Math.min(seg || 3, Math.max(sx, sy, sz) > .3 && Math.min(r, sx / 2, sy / 2, sz / 2) >= .02 ? 2 : 1)); }
  cyl(m, r1, r2, h, pos, rot, seg = 16) { return super.cyl(m, r1, r2, h, pos, rot, Math.max(6, seg * (Math.max(r1, r2) < .05 ? .6 : .85) | 0)); }
}
const torus = (R, r, a = 8, b = 24, kat) => new THREE.TorusGeometry(R, r, Math.max(5, a * .6 | 0), Math.max(12, b * .65 | 0), kat);
const losuj = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- płótna ---------- */
function plotno(w, h, f, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function fakturaNormalna(seed, sila, powtX, powtY) {
  const N = 256, r = losuj(seed), h = new Float32Array(N * N);
  for (const [ok, a] of [[8, 1], [16, .6], [32, .45], [64, .3], [128, .18]]) { const w = Array.from({ length: ok * ok }, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * ok / N, v = y * ok / N, i = u | 0, j = v | 0, f = u - i, g = v - j, q = (p, t) => w[(t % ok) * ok + p % ok], m = f * f * (3 - 2 * f), n = g * g * (3 - 2 * g); h[y * N + x] += a * ((q(i, j) * (1 - m) + q(i + 1, j) * m) * (1 - n) + (q(i, j + 1) * (1 - m) + q(i + 1, j + 1) * m) * n); } }
  const d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (h[y * N + (x + N - 1) % N] - h[y * N + (x + 1) % N]) * sila, ny = (h[(y + N - 1) % N * N + x] - h[(y + 1) % N * N + x]) * sila, l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4; d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(powtX, powtY); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function plama(g, x, y, rx, ry, kol, a) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, `rgba(${kol},${a})`); gr.addColorStop(.65, `rgba(${kol},${a * .6})`); gr.addColorStop(1, `rgba(${kol},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
}
function ziarno(g, w, h, r, n, a = .06) { for (let i = 0; i < n; i++) { const j = r(); g.fillStyle = j < .5 ? `rgba(0,0,0,${a * r() * 2})` : `rgba(255,255,255,${a * r()})`; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * h, s, s); } }
function rysa(g, r, x, y, dl, kol, gr = 1) { let a = r() * 7; g.strokeStyle = kol; g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < dl; i++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }

/* ściana: dl × H metrów, styl wg poziomu */
function teksturaSciany(dl, H, poziom, r) {
  const k = Math.min(150, 2048 / dl), W = Math.round(dl * k), h = Math.round(H * k);
  return plotno(W, h, g => {
    const yl = y => h - y * k;
    if (poziom === 1) { // blacha ocynkowana z rdzą
      g.fillStyle = '#8d958f'; g.fillRect(0, 0, W, h);
      for (let i = 0; i < 90; i++) plama(g, r() * W, r() * h, 20 + r() * 90, 20 + r() * 120, r() < .5 ? '190,200,196' : '70,78,74', .28);
      for (let i = 0; i < 70; i++) { const x = r() * W, y = r() < .6 ? h - r() * r() * k * 1.4 : r() * h; plama(g, x, y, 6 + r() * 36, 5 + r() * 26, '128,62,24', .75); if (r() < .6) { const gr = g.createLinearGradient(0, y, 0, y + 150); gr.addColorStop(0, 'rgba(120,60,25,.5)'); gr.addColorStop(1, 'rgba(120,60,25,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 9, 150); } }
      for (let x = 0; x < W; x += k * 1.1) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, 0, 2, h); for (let y = 20; y < h; y += k * .6) { g.fillStyle = '#4a3a2c'; g.beginPath(); g.arc(x + 9, y, 3, 0, 7); g.fill(); } }
      ziarno(g, W, h, r, W * h / 90, .08); return;
    }
    if (poziom >= 4) { // mikrocement: szpachlowane smugi i delikatne fugi płyt
      const L = poziom === 4; g.fillStyle = L ? '#b4b4b0' : '#43474c'; g.fillRect(0, 0, W, h);
      for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * h, a = 20 + r() * 110; g.save(); g.translate(x, y); g.rotate((r() - .5) * 1.6); plama(g, 0, 0, a, a * (.18 + r() * .3), r() < .5 ? '255,255,255' : '0,0,0', L ? .035 : .045); g.restore(); }
      ziarno(g, W, h, r, W * h / 120, .035);
      for (let x = k * 2.4; x < W; x += k * 2.4) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 2, 0, 1, h); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, yl(2.6), W, 2);
      return;
    }
    const gora = '#d9d8d0';
    g.fillStyle = gora; g.fillRect(0, 0, W, h);
    for (let i = 0; i < 140; i++) plama(g, r() * W, r() * h, 30 + r() * 120, 25 + r() * 90, r() < .5 ? '255,250,235' : '120,105,75', poziom > 3 ? .04 : .09);
    if (poziom < 4) {
      for (let i = 0; i < 9; i++) { const x = r() * W, sz = 25 + r() * 70; plama(g, x, 0, sz, sz * (1 + r()), '135,100,50', .42); for (let j = 0; j < 4; j++) { const xx = x + (r() - .5) * sz, d = 40 + r() * h * .55, gr = g.createLinearGradient(0, 0, 0, d); gr.addColorStop(0, 'rgba(125,95,50,.4)'); gr.addColorStop(1, 'rgba(125,95,50,0)'); g.fillStyle = gr; g.fillRect(xx, 0, 2 + r() * 6, d); } }
      for (let i = 0; i < 7; i++) rysa(g, r, r() * W, r() * h * .6, 8 + r() * 20, 'rgba(80,65,45,.45)', 1.2);
    }
    if (poziom <= 3) { // lamperia olejna
      const t = yl(1.55), gr = g.createLinearGradient(0, t, 0, h); gr.addColorStop(0, '#1f5a42'); gr.addColorStop(.6, '#184c37'); gr.addColorStop(1, '#10301f'); g.fillStyle = gr; g.fillRect(0, t, W, h - t);
      for (let i = 0; i < 120; i++) plama(g, r() * W, t + r() * (h - t), 20 + r() * 80, 10 + r() * 50, r() < .55 ? '8,25,16' : '80,140,105', .13);
      for (let x = 0; x < W; x += 3 + r() * 9) { g.fillStyle = `rgba(255,255,255,${r() * .022})`; g.fillRect(x, t, 2, h - t); }
      g.fillStyle = '#7d2a1e'; g.fillRect(0, t - k * .045, W, k * .045); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, t - k * .045, W, 1.5);
      for (let i = 0; i < 90; i++) { const x = r() * W, y = t + r() * (h - t); rysa(g, r, x, y, 2 + r() * 5, r() < .5 ? 'rgba(220,225,205,.3)' : 'rgba(0,0,0,.35)', 1); }
      for (let i = 0; i < 25; i++) plama(g, r() * W, t + r() * (h - t), 3 + r() * 10, 3 + r() * 9, '215,205,175', .55);
    }
    const gr = g.createLinearGradient(0, h - k * .5, 0, h); gr.addColorStop(0, 'rgba(25,18,10,0)'); gr.addColorStop(1, 'rgba(25,18,10,.55)'); g.fillStyle = gr; g.fillRect(0, h - k * .5, W, k * .5);
    for (let i = 0; i < 60; i++) plama(g, r() * W, h - r() * k * .5, 4 + r() * 22, 3 + r() * 14, '20,14,8', poziom > 3 ? .08 : .3);
    ziarno(g, W, h, r, W * h / 160, .045);
  });
}

/* posadzka: kolor + mapa chropowatości (olej = gładki) */
function teksturyPodlogi(C, poziom, r) {
  const W = C.x1 - C.x0, D = C.z1 - C.z0, k = 2048 / Math.max(W, D), w = W * k | 0, h = D * k | 0, X = x => (x - C.x0) * k, Z = z => (z - C.z0) * k;
  let rg; const rc = document.createElement('canvas'); rc.width = w >> 1; rc.height = h >> 1; rg = rc.getContext('2d'); rg.scale(.5, .5);
  const bazaR = [0, .85, .5, .46, .2, .14][poziom], sz = v => `rgb(0,${v * 255 | 0},0)`; rg.fillStyle = sz(bazaR); rg.fillRect(0, 0, w, h);
  const mapa = plotno(w, h, g => {
    g.fillStyle = ['', '#74726e', '#848483', '#8a8a87', '#8e908e', '#42464b'][poziom]; g.fillRect(0, 0, w, h);
    if (poziom >= 4) {
      const a = k * 3;
      for (let y = 0; y < h; y += a) for (let x = 0; x < w; x += a) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * .05})`; g.fillRect(x, y, a, a); g.fillStyle = 'rgba(20,20,20,.45)'; g.fillRect(x, y, a, 2); g.fillRect(x, y, 2, a); }
    }
    for (let i = 0; i < 500; i++) { const x = r() * w, y = r() * h, s = 20 + r() * 150, j = r() < .5, q = r() < .5 ? '40,35,28' : '215,210,200'; plama(g, x, y, s, s * (.4 + r() * .8), q, poziom > 3 ? .022 : .11); if (j && poziom < 4) plama(rg, x, y, s * .7, s * .5, '0,100,0', .4); }
    ziarno(g, w, h, r, poziom > 3 ? 20000 : 70000, poziom > 3 ? .05 : .13);
    if (poziom < 4) { for (let i = 0; i < 26; i++) rysa(g, r, r() * w, r() * h, 8 + r() * 30, 'rgba(30,26,20,.5)', 1 + r()); g.fillStyle = 'rgba(30,28,24,.45)'; for (let x = C.x0 + 3.2; x < C.x1; x += 3.6) g.fillRect(X(x), 0, 3, h); g.fillRect(0, Z(1.9), w, 3); }
    // linie stanowisk
    if (poziom > 1) C.m.forEach(([mx, mz, yaw = 0]) => {
      g.save(); g.translate(X(mx), Z(mz)); g.rotate(-yaw); const a = 1.95 * k, b = 2.95 * k; g.strokeStyle = poziom === 5 ? 'rgba(232,236,240,.75)' : poziom === 4 ? 'rgba(245,247,248,.85)' : '#d8a818'; g.lineWidth = (poziom > 3 ? .045 : .09) * k; g.strokeRect(-a, -b, 2 * a, 2 * b);
      g.fillStyle = 'rgba(225,215,180,.6)'; g.font = `bold ${k * .42 | 0}px "Barlow Condensed",sans-serif`; g.textAlign = 'center'; g.fillText(String(C.m.findIndex(q => q[0] === mx && q[1] === mz) + 1), 0, b - .22 * k);
      for (let i = 0; i < (poziom > 3 ? 30 : 260); i++) { const t = r() * 4 * (a + b), [px, py] = t < 2 * a ? [t - a, -b] : t < 4 * a ? [t - 3 * a, b] : t < 4 * a + 2 * b ? [-a, t - 4 * a - b] : [a, t - 4 * a - 3 * b]; g.fillStyle = `rgba(105,103,95,${.3 + r() * .6})`; g.fillRect(px - 4 + r() * 8, py - 4 + r() * 8, 2 + r() * 8, 2 + r() * 8); } g.restore();
    });
    // ślady opon od bramy
    g.lineCap = 'round'; for (const s of [-.75, .75]) { const gr = g.createLinearGradient(0, Z(0), 0, h); gr.addColorStop(0, 'rgba(20,18,16,0)'); gr.addColorStop(1, `rgba(20,18,16,${poziom > 3 ? .1 : .28})`); g.strokeStyle = gr; g.lineWidth = .2 * k; g.beginPath(); g.moveTo(X(s), Z(.5)); g.bezierCurveTo(X(s), Z(3), X(s + .25), Z(4), X(s + .15), h); g.stroke(); }
    // plamy oleju
    const olej = (mx, mz, s, a) => { const x = X(mx), y = Z(mz); plama(g, x, y, s * k, s * k * (.6 + r() * .5), '22,16,8', a); for (let i = 0; i < 9; i++) { const xx = x + (r() - .5) * s * k * 3, yy = y + (r() - .5) * s * k * 3, q = s * k * (.08 + r() * .25); plama(g, xx, yy, q, q * .8, '22,16,8', a * .9); plama(rg, xx, yy, q * 1.2, q, '0,25,0', .9); } plama(rg, x, y, s * k, s * k * .8, '0,20,0', .95); };
    const ile = poziom > 3 ? 0 : 12; C.m.forEach(([mx, mz]) => { if (poziom > 3) return; olej(mx + (r() - .5) * .5, mz + 1.2 + r() * .4, .42, poziom > 3 ? .3 : .75); olej(mx + (r() - .5), mz - .8, .25, poziom > 3 ? .25 : .6); });
    for (let i = 0; i < ile; i++) olej(C.x0 + r() * W, C.z0 + r() * D, .1 + r() * .3, .25 + r() * .4);
    if (poziom === 1) { const x = X(-1.9), y = Z(1.7); plama(g, x, y, k * .75, k * .5, '30,34,38', .7); plama(rg, x, y, k * .85, k * .6, '0,6,0', 1); }
  });
  return { mapa, rough: plotno(w >> 1, h >> 1, g => g.drawImage(rc, 0, 0), false) };
}

/* ---------- atlas: plakaty, tablica zleceń, kalendarz, zegar, etykiety ---------- */
const ATLAS = { kalendarz: [0, 0, 512, 720], zlecenia: [512, 0, 768, 560], plakat1: [1280, 0, 384, 540], plakat2: [1664, 0, 384, 540], plakat3: [0, 720, 384, 540], zegar: [384, 720, 384, 384], radio: [768, 560, 512, 260], e0: [1280, 560, 256, 256], e1: [1536, 560, 256, 256], e2: [1792, 560, 256, 256], szyld: [768, 832, 1024, 256], cennik: [1280, 1100, 512, 640], paski: [0, 1280, 512, 128] };
const dopasuj = (g, t, px, max, kr = '"Barlow Condensed","Arial Narrow",sans-serif') => { do g.font = `bold ${px}px ${kr}`; while (g.measureText(t).width > max && (px -= 4) > 40); return px; };
function atlas(r, nazwa) {
  return plotno(2048, 2048, g => {
    const F = (px, w = 'bold') => g.font = `${w} ${px}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const kaf = (n, f) => { const [x, y, w, h] = ATLAS[n]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.textAlign = 'center'; f(w, h); g.restore(); };
    const tlo = (k, w, h) => { g.fillStyle = k; g.fillRect(0, 0, w, h); };
    const linie = (t, x, y, d) => t.forEach((s, i) => g.fillText(s, x, y + i * d));
    kaf('kalendarz', (w, h) => {
      tlo('#f3ecd9', w, h); const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#7db8e8'); gr.addColorStop(1, '#e8f0d8'); g.fillStyle = gr; g.fillRect(20, 20, w - 40, 340);
      g.fillStyle = '#d9a93a'; g.fillRect(20, 250, w - 40, 110); g.strokeStyle = '#b8862a'; g.lineWidth = 3; for (let i = -6; i < 22; i++) { g.beginPath(); g.moveTo(256 + i * 14, 250); g.lineTo(256 + i * 70, 360); g.stroke(); }
      g.fillStyle = '#b92c1d'; g.beginPath(); g.roundRect(150, 190, 180, 66, 12); g.fill(); g.beginPath(); g.roundRect(175, 120, 100, 90, 14); g.fill(); g.fillStyle = '#bfe0f0'; g.fillRect(188, 134, 74, 60); g.fillStyle = '#333'; g.fillRect(300, 150, 12, 50);
      for (const [x, y, q] of [[190, 265, 62], [325, 278, 40]]) { g.fillStyle = '#17181a'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = '#e8b321'; g.beginPath(); g.arc(x, y, q * .5, 0, 7); g.fill(); }
      g.fillStyle = '#1c2a1c'; F(52); g.fillText('CIĄGNIKI BLACHOWIC', w / 2, 415); g.fillStyle = '#b92c1d'; F(40); g.fillText('GRUDZIEŃ', w / 2, 465);
      F(32, ''); ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].forEach((d, i) => { g.fillStyle = i === 6 ? '#b92c1d' : '#222'; g.fillText(d, 50 + i * 68, 510); });
      for (let d = 1; d <= 31; d++) { const p = d; g.fillStyle = p % 7 === 6 ? '#b92c1d' : '#222'; g.fillText(d, 50 + (p % 7) * 68, 550 + (p / 7 | 0) * 38); }
    });
    kaf('zlecenia', (w, h) => {
      tlo('#f4f6f4', w, h); g.strokeStyle = '#8b949b'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.fillStyle = '#123a6b'; F(64); g.fillText('TABLICA ZLECEŃ', w / 2, 80);
      g.textAlign = 'left'; F(36); const L = [['Maluch p. Zdzisia', 'gaśnik, znowu', '#1b6b2b'], ['Passat „igła"', 'licznik NIE cofać', '#b4231c'], ['C5 – hydraulika', 'klęka od rana', '#123a6b'], ['Thalia sąsiada', 'puka z tyłu (skrzynka?)', '#222'], ['Karawan', 'sól w bagażniku', '#6b2a6b'], ['Azor', 'oddać klucz 13!', '#b4231c']];
      L.forEach(([a, b, c], i) => { g.fillStyle = c; g.fillText(a, 46, 150 + i * 62); g.fillText(b, 385, 150 + i * 62); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(36, 164 + i * 62, w - 72, 2); });
    });
    const plakat = (n, k, k2, t, maly, rys) => kaf(n, (w, h) => { tlo(k, w, h); g.strokeStyle = k2; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.fillStyle = k2; F(58); linie(t, w / 2, 95, 60); rys(w); g.fillStyle = k2; F(30); linie(maly, w / 2, 455, 34); });
    plakat('plakat1', '#f2d23a', '#17181a', ['CENNIK', 'ROBOCIZNY'], ['Klient patrzy: +50%', 'Klient pomaga: +100%'], w => { F(96); g.fillText('100 zł', w / 2, 300); F(40); g.fillText('za godzinę', w / 2, 360); });
    plakat('plakat2', '#20456e', '#f3ecd9', ['TRYTYTKA', 'WSZYSTKO', 'TRZYMA'], ['oprócz terminu', 'przeglądu'], w => { g.strokeStyle = '#e9eef0'; g.lineWidth = 14; g.beginPath(); g.ellipse(w / 2, 335, 80, 70, 0, -.4, 5.4); g.lineTo(w / 2 + 130, 285); g.stroke(); g.fillRect(w / 2 + 55, 255, 40, 34); });
    plakat('plakat3', '#efe6cf', '#9c261c', ['NIE DOTYKAĆ', 'KLUCZY'], ['Pan Mietek wie,', 'gdzie który leżał'], w => { g.save(); g.translate(w / 2, 310); g.rotate(-.7); g.fillStyle = '#44505a'; g.fillRect(-18, -95, 36, 190); for (const y of [-105, 105]) { g.beginPath(); g.arc(0, y, 48, 0, 7); g.fill(); g.fillStyle = '#efe6cf'; g.fillRect(-16, y < 0 ? y - 55 : y + 5, 32, 50); g.fillStyle = '#44505a'; } g.restore(); });
    kaf('zegar', (w) => { tlo('#f6f2e6', w, w); g.strokeStyle = '#222'; for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * PI, l = i % 5 ? 10 : 28; g.lineWidth = i % 5 ? 2 : 8; g.beginPath(); g.moveTo(192 + Math.sin(a) * 170, 192 - Math.cos(a) * 170); g.lineTo(192 + Math.sin(a) * (170 - l), 192 - Math.cos(a) * (170 - l)); g.stroke(); } g.fillStyle = '#222'; F(44); for (let i = 1; i <= 12; i++) g.fillText(i, 192 + Math.sin(i * PI / 6) * 118, 207 - Math.cos(i * PI / 6) * 118); F(26); g.fillStyle = '#9c261c'; g.fillText('CZASPOL', 192, 260); });
    kaf('radio', (w, h) => { tlo('#20242a', w, h); g.fillStyle = '#0c0e10'; for (let y = 30; y < 230; y += 17) for (let x = 24; x < 220; x += 17) { g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); } g.fillStyle = '#e8c774'; g.fillRect(250, 30, 240, 80); g.fillStyle = '#222'; F(28); g.fillText('88 · 94 · 101 · 108', 370, 80); g.fillStyle = '#c22'; g.fillRect(360, 34, 4, 72); g.fillStyle = '#aab'; for (const x of [295, 445]) { g.beginPath(); g.arc(x, 180, 38, 0, 7); g.fill(); } g.fillStyle = '#fff'; F(22); g.fillText('BLACHOTON', 370, 240); });
    [['OLEX', 'TURBO 10W40', '#c1281d', '#fff'], ['SMAR-POL', 'MINERAŁ 15W', '#e9b51f', '#17181a'], ['BLACHOL', 'płyn do chłodnic', '#1d6fb0', '#fff']].forEach(([a, b, k, t], i) => kaf('e' + i, (w) => { tlo(k, w, w); g.fillStyle = t; g.fillRect(0, 34, w, 8); g.fillRect(0, 214, w, 8); F(a.length > 6 ? 58 : 80); g.fillText(a, 128, 125); F(30); g.fillText(b, 128, 175); }));
    kaf('szyld', (w, h) => { tlo('#e8dfc6', w, h); for (let i = 0; i < 90; i++) plama(g, r() * w, r() * h, 6 + r() * 40, 5 + r() * 20, '130,70,30', .35); g.fillStyle = '#a3231a'; { const px = dopasuj(g, nazwa, 170, w - 60); g.fillText(nazwa, w / 2, 115 + px * .35, w - 60); } g.fillStyle = '#1c3550'; F(46); g.fillText('WARSZTAT · naprawiamy, co się da', w / 2, 232); });
    kaf('cennik', (w, h) => { tlo('#14252b', w, h); g.fillStyle = '#f0c24b'; F(64); g.fillText('USŁUGI', w / 2, 80); g.fillStyle = '#e8eef0'; F(38); g.textAlign = 'left'; [['Wymiana oleju', '120'], ['Hamulce', '260'], ['Rozrząd', '690'], ['Geometria', '150'], ['Klimatyzacja', '180'], ['Przed SKP', '99'], ['Dobra rada', '0']].forEach(([a, c], i) => { g.fillText(a, 40, 160 + i * 66); g.textAlign = 'right'; g.fillText(c + ' zł', w - 40, 160 + i * 66); g.textAlign = 'left'; }); });
    kaf('paski', (w, h) => { tlo('#e8b321', w, h); g.fillStyle = '#17181a'; for (let x = -h; x < w; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 32, h); g.lineTo(x + 32 + h, 0); g.lineTo(x + h, 0); g.fill(); } });
  });
}
function kartka(nazwa, w, h, pos, rot = [0, 0, 0], geo) {
  const g = geo || new THREE.PlaneGeometry(w, h), [x, y, pw, ph] = ATLAS[nazwa], uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * pw) / 2048, 1 - (y + ph - uv.getY(i) * ph) / 2048);
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1))); return g.index ? g.toNonIndexed() : g;
}

/* ---------- materiał sklejanych brył (kolor/chropowatość/metal/lakier/świecenie w wierzchołkach) ---------- */
function materialBryl(uEm, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.uEm = { value: uEm };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;attribute float aS;varying vec4 vM;varying float vS;varying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vS=aS;vQ=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vM;varying float vS;varying vec3 vQ;uniform float uEm[8];
float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gn;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ngn=n3(vQ*7.)*.65+n3(vQ*31.)*.35;diffuseColor.rgb*=.84+.32*gn;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vM.x+(gn-.5)*.3,.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y;')
      .replace('#include <emissivemap_fragment>', 'int kn=int(vS+.5);if(kn>0)totalEmissiveRadiance+=vColor.rgb*uEm[kn];')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat=vM.z;');
  };
  m.customProgramCacheKey = () => 'garaz-bryly'; return m;
}
const K = {
  stal: mat('#7b8288', .38, .85), stalC: mat('#3b4045', .45, .8), chrom: mat('#e6eaec', .14, 1), alu: mat('#b8bec2', .32, .9), guma: mat('#141516', .85), czern: mat('#0d0e10', .6),
  czerw: mat('#b3221b', .32, .25, { cc: .8 }), nieb: mat('#1d4f8f', .34, .3, { cc: .7 }), zolty: mat('#e3ac1c', .4, .2, { cc: .5 }), ziel: mat('#2f6b45', .45, .2, { cc: .4 }), pomar: mat('#e0641a', .4, .2, { cc: .5 }),
  biel: mat('#e9e8e0', .3, 0, { cc: .8 }), drewno: mat('#8a5a30', .62), drewnoJ: mat('#b4854c', .58), karton: mat('#a87f4f', .9), rdza: mat('#7a4320', .85, .4), szary: mat('#8b9096', .55, .3), graf: mat('#2a2e33', .4, .5, { cc: .4 }),
  swietl: mat('#f4f8ff', .4, 0, { sw: 1 }), led: mat('#f0f6ff', .4, 0, { sw: 2 }), neonR: mat('#ff2d78', .3, 0, { sw: 3 }), neonC: mat('#25d7ff', .3, 0, { sw: 7 }), zarowka: mat('#ffc56e', .3, 0, { sw: 4 }), dioda: mat('#40ff60', .3, 0, { sw: 6 }),
};

const kapsula = (Z, m, a, b, r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q); Z.add(new THREE.CapsuleGeometry(r, l, 4, r < .025 ? 8 : 14), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z]); };
const lathe = (pkt, seg = 32, a = 0, d = 2 * PI, g = 3) => new THREE.LatheGeometry(new THREE.SplineCurve(pkt.map(p => new THREE.Vector2(...p))).getPoints(pkt.length * g), Math.max(12, seg * .8 | 0), a, d);

/* ---------- postacie: gładkie powierzchnie z pól odległości (surface nets), jedna siatka skinowana na postać ---------- */
const szum = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

function szkielet(kosci, maluj, material, gest) {
  const Z = new Bryly(), idx = [], wag = [], nr = n => kosci.findIndex(k => k[0] === n);
  const sztywno = (n, f) => { const a = Z.p.length / 3; f(Z); for (let i = a; i < Z.p.length / 3; i++) { idx.push(nr(n), 0, 0, 0); wag.push(1, 0, 0, 0); } };
  /* gładka bryła: kolor może być funkcją punktu */
  sztywno.gladko = (m, prims, h = .012, k = .03, kolor) => {
    const g = powierzchnia(prims, h, k, gest), a = Z.p.length / 3; Z.add(g, m); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = prims.map(p => odl(p, x, y, z)), min = Math.min(...d), w = {};
      d.forEach((v, j) => { const s = Math.exp(-(v - min) / (prims[j].s || .022)); if (s > .02) w[prims[j].b] = (w[prims[j].b] || 0) + s; });
      const top = Object.entries(w).sort((p, q) => q[1] - p[1]).slice(0, 4), suma = top.reduce((s, q) => s + q[1], 0);
      for (let j = 0; j < 4; j++) { idx.push(top[j] ? nr(top[j][0]) : 0); wag.push(top[j] ? top[j][1] / suma : 0); }
      const mj = kolor ? kolor(x, y, z) : prims[d.indexOf(min)].m; if (mj) { const c = (a + i) * 3; Z.c[c] = mj.k[0]; Z.c[c + 1] = mj.k[1]; Z.c[c + 2] = mj.k[2]; const q = (a + i) * 4; Z.a[q] = mj.r; Z.a[q + 1] = mj.m; Z.a[q + 2] = mj.cc; }
    }
  };
  maluj(sztywno);
  const geo = Z.geo();
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wag, 4));
  const B = {}, lista = kosci.map(([n]) => { const b = B[n] = new THREE.Bone(); b.name = n; return b; });
  const s = new THREE.SkinnedMesh(geo, material); s.castShadow = s.receiveShadow = true; s.frustumCulled = false;
  kosci.forEach(([n, rodzic, p], i) => { const o = rodzic ? kosci[nr(rodzic)][2] : [0, 0, 0]; lista[i].position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); (rodzic ? B[rodzic] : s).add(lista[i]); });
  s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(lista)); return { s, B };
}

/* dg = diagnosta SKP: fartuch, krawat, okulary i łysina zamiast ogrodniczek i beretu; w dłoni podkładka z protokołem i latarka */
function mietek(material, gest, dg = false) {
  const skora = mat('#c08262', .72), roz = mat('#bb6a57', .66), usta = mat('#8e4a42', .45), koszula = mat('#8f2f28', .9), krata = mat('#3a1614', .9), krata2 = mat('#b9a58a', .9), dz = dg ? mat('#2b3036', .9) : mat('#2c4566', .88), dzJ = dg ? mat('#343a41', .9) : mat('#3d5a7d', .88), kitel = mat('#dfe4e4', .82), kitelC = mat('#b9c2c4', .85), but = mat('#3a2718', .5, 0, { cc: .25 }), wlos = mat(dg ? '#b9b8b4' : '#77706a', .82), was = mat(dg ? '#c9c7c1' : '#665445', .85), beret = mat('#1e222a', .95), bialko = mat('#e9e4da', .2, 0, { cc: 1 }), tecz = mat('#3b5566', .15, 0, { cc: 1 }), zren = mat('#0d0806', .1, 0, { cc: 1 }), kubek = mat('#e8e4d8', .15, 0, { cc: 1 }), zloto = mat('#c9a44a', .25, .9);
  const flanela = dg ? (x, y, z) => y > 1.2 && z > .05 && Math.abs(x) < .055 - (1.46 - y) * .13 ? mat('#dfe8f2', .85) : kitel : (x, y, z) => { const a = ((y * 22) % 1 + 1) % 1, b = (((x + z * .7) * 22) % 1 + 1) % 1; return a < .24 && b < .24 ? krata : a < .24 || b < .24 ? mat('#66211d', .9) : a > .6 && a < .68 ? krata2 : koszula; };
  const dzins = (x, y, z) => szum(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)) > .9 ? dzJ : dz;
  const kosci = [['biodra', null, [0, .93, 0]], ['tors', 'biodra', [0, 1.04, 0]], ['glowa', 'tors', [0, 1.52, -.005]],
    ['ramL', 'tors', [.2, 1.42, -.01]], ['lokL', 'ramL', [.262, 1.15, -.015]], ['ramP', 'tors', [-.2, 1.42, -.01]], ['lokP', 'ramP', [-.262, 1.15, -.015]],
    ['kubek', 'lokP', [-.3, .84, .02]], [dg ? 'latarka' : 'mlot', 'lokP', [-.3, .84, .02]], ['nogaL', 'biodra', [.1, .93, 0]], ['kolL', 'nogaL', [.112, .51, 0]], ['nogaP', 'biodra', [-.1, .93, 0]], ['kolP', 'nogaP', [-.112, .51, 0]]];
  return szkielet(kosci, d => {
    // spodnie: biodra i nogi
    d.gladko(dz, [E([0, .95, -.005], [.172, .115, .125], 'biodra'), E([.07, .91, -.05], [.09, .095, .085], 'biodra'), E([-.07, .91, -.05], [.09, .095, .085], 'biodra'),
      ...[1, -1].flatMap(s => { const n = s > 0 ? 'nogaL' : 'nogaP', kl = s > 0 ? 'kolL' : 'kolP'; return [S([s * .09, .92, 0], [s * .11, .53, .006], .092, .062, n), E([s * .112, .51, .008], [.064, .07, .066], kl), S([s * .112, .49, .002], [s * .122, .17, -.004], .065, .054, kl), E([s * .112, .38, -.014], [.063, .11, .064], kl), E([s * .122, .175, 0], [.064, .035, .068], kl)]; })], .011, .035, dzins);
    // buty
    for (const [s, kl] of [[1, 'kolL'], [-1, 'kolP']]) d.gladko(but, [S([s * .123, .19, -.008], [s * .124, .08, -.005], .056, .062, kl), S([s * .125, .058, -.02], [s * .134, .048, .13], .058, .048, kl), E([s * .134, .05, .11], [.063, .044, .075], kl)], .009, .03, (x, y) => y < .025 ? K.guma : but);
    // koszula: tułów
    d.gladko(koszula, [E([0, 1.09, .005], [.165, .12, .122], 'tors'), E([0, 1.23, .005], [.172, .14, .125], 'tors'), E([0, 1.35, -.008], [.19, .11, .118], 'tors'), E([0, 1.01, .01], [.162, .08, .12], 'biodra', { s: .04 }),
      S([-.17, 1.425, -.015], [.17, 1.425, -.015], .06, .06, 'tors'), S([0, 1.43, -.015], [0, 1.5, -.008], .072, .056, 'tors')], .011, .05, flanela);
    if (dg) { // poły fartucha, krawat, kieszeń z długopisami, okulary, podkładka z protokołem
      d.gladko(kitel, [E([0, 1.04, 0], [.178, .13, .142], 'biodra', { s: .05 }), E([0, .92, -.012], [.2, .16, .158], 'biodra', { s: .05 }), S([.075, .9, -.008], [.092, .64, 0], .128, .134, 'nogaL', { s: .06 }), S([-.075, .9, -.008], [-.092, .64, 0], .128, .134, 'nogaP', { s: .06 })], .011, .05, (x, y, z) => z > .06 && Math.abs(x) < .008 ? kitelC : kitel);
      d('tors', Z => { const kr = mat('#6d2030', .6); Z.obl(kr, .036, .035, .02, [0, 1.452, .068], [-.35, 0, 0], .008); Z.obl(kr, .044, .19, .012, [0, 1.345, .112], [-.2, 0, 0], .006); for (const s of [-1, 1]) Z.obl(kitelC, .05, .17, .01, [s * .058, 1.37, .108], [-.24, s * .3, -s * .28], .005); Z.obl(kitelC, .085, .09, .01, [.095, 1.27, .121], [0, .35, 0], .004); Z.cyl(K.czerw, .0045, .0045, .07, [.08, 1.315, .129]); Z.cyl(K.nieb, .0045, .0045, .07, [.1, 1.315, .124]); for (const y of [1.18, 1.08, .98]) Z.kula(kitelC, .009, [.012, y, .137], [1, 1, .4]); });
      d('glowa', Z => { for (const s of [-1, 1]) { Z.add(torus(.0215, .0024, 8, 28), K.stalC, [s * .034, 1.644, .1]); Z.rura(K.stalC, [[s * .055, 1.648, .097], [s * .082, 1.652, .05], [s * .094, 1.645, 0]], .002, 10, 6); } Z.rura(K.stalC, [[-.013, 1.647, .101], [0, 1.65, .104], [.013, 1.647, .101]], .002, 6, 6); });
      d('lokL', Z => { Z.obl(K.drewnoJ, .22, .3, .012, [.29, .79, .085], [.12, 0, 0], .005); Z.obl(mat('#f3f3ee', .8), .19, .25, .004, [.29, .785, .094], [.12, 0, 0], .001); Z.obl(K.stal, .08, .03, .014, [.29, .925, .1], [.12, 0, 0], .004); for (let i = 0; i < 7; i++) Z.obl(K.graf, .13 - (i % 3) * .03, .006, .001, [.28, .875 - i * .028, .0985 - i * .0034 * -1], [.12, 0, 0], .0004); });
    } else {
    // ogrodniczki: karczek, szelki, kieszeń
    d.gladko(dz, [E([0, 1.085, .06], [.125, .1, .067], 'tors'), E([0, 1.175, .083], [.096, .082, .047], 'tors'), E([0, 1.015, .028], [.17, .085, .105], 'biodra')], .01, .025, dzins);
    d('tors', Z => {
      Z.obl(mat('#233a57', .9), .11, .075, .012, [0, 1.16, .139], [-.05, 0, 0], .005);
      for (const s of [-1, 1]) { Z.rura(dz, [[s * .083, 1.225, .128], [s * .1, 1.34, .116], [s * .108, 1.44, .07], [s * .1, 1.485, -.012], [s * .08, 1.42, -.112], [s * .05, 1.25, -.128], [s * .02, 1.08, -.125]], .017, 40, 8); Z.kula(zloto, .016, [s * .086, 1.23, .14], [1, 1, .5]); Z.obl(koszula, .075, .02, .055, [s * .04, 1.497, .056], [.5, s * .55, -s * .32], .008); }
      for (const y of [1.3, 1.36, 1.42]) Z.kula(krata2, .0085, [0, y, .124 - (y - 1.3) * .14], [1, 1, .5]);
      Z.cyl(K.stal, .0045, .0045, .075, [.025, 1.195, .145]); Z.cyl(K.czerw, .006, .006, .06, [-.01, 1.19, .146]); Z.obl(K.stalC, .09, .014, .016, [-.09, .99, .128], [0, -.4, 0], .006);
    }); }
    // rękawy i przedramiona
    for (const [s, ra, lo] of [[1, 'ramL', 'lokL'], [-1, 'ramP', 'lokP']]) {
      d.gladko(koszula, [E([s * .208, 1.405, -.012], [.066, .068, .062], ra), S([s * .212, 1.39, -.012], [s * .26, 1.16, -.015], .058, .044, ra), E([s * .262, 1.145, -.016], [.048, .05, .048], lo), S([s * .262, 1.14, -.015], [s * .27, 1.085, -.01], .048, .046, lo)], .01, .025, flanela);
      d.gladko(skora, [S([s * .269, 1.095, -.01], [s * .281, 1.0, -.004], .042, .04, lo), S([s * .281, 1.0, -.004], [s * .297, .89, .006], .04, .025, lo)], .007, .02);
      const x = s * .301; // dłoń: śródręcze, palce, kciuk
      d.gladko(skora, [S([s * .297, .9, .006], [x, .855, .012], .024, .032, lo), E([x, .848, .013], [.022, .044, .04], lo),
        ...[-.026, -.008, .01, .028].flatMap((z, i) => { const l = [.052, .066, .07, .06][3 - i]; return [S([x, .825, .013 + z], [x - s * .006, .825 - l * .6, .016 + z], .0105, .0095, lo), S([x - s * .006, .825 - l * .6, .016 + z], [x - s * .022, .825 - l, .018 + z], .0095, .0083, lo)]; }),
        S([x - s * .008, .866, .04], [x - s * .02, .828, .066], .015, .011, lo), S([x - s * .02, .828, .066], [x - s * .034, .8, .07], .011, .0095, lo)], .0048, .009);
    }
    // głowa i twarz
    const g = 'glowa';
    d.gladko(skora, [E([0, 1.652, -.008], [.09, .104, .1], g), E([0, 1.604, .012], [.08, .072, .085], g), E([0, 1.565, .045], [.045, .032, .042], g), S([0, 1.56, -.01], [0, 1.49, -.012], .052, .058, g),
      ...[-1, 1].flatMap(s => [E([s * .046, 1.612, .068], [.03, .025, .026], g), E([s * .032, 1.668, .082], [.033, .012, .02], g), S([s * .006, 1.648, .091], [s * .012, 1.62, .104], .009, .012, g)]),
      E([0, 1.612, .112], [.019, .02, .021], g, { m: roz }), E([.013, 1.607, .103], [.013, .012, .013], g, { m: roz }), E([-.013, 1.607, .103], [.013, .012, .013], g, { m: roz })], .0058, .018,
    (x, y, z) => y > 1.595 && y < 1.625 && Math.abs(x) < .03 && z > .095 ? roz : y < 1.59 && Math.abs(x) < .07 && z > 0 && szum(x * 900, y * 900, z * 900) > .6 ? mat('#a2745c', .7) : skora);
    for (const s of [-1, 1]) d.gladko(skora, [E([s * .094, 1.63, -.01], [.012, .03, .021], g), E([s * .098, 1.645, -.014], [.011, .018, .022], g)], .0045, .008);
    d(g, Z => {
      for (const s of [-1, 1]) {
        Z.kula(bialko, .0135, [s * .033, 1.646, .08], [1.1, .8, .8], 16); Z.kula(tecz, .0064, [s * .0325, 1.646, .0905], [1, 1, .55], 14); Z.kula(zren, .0033, [s * .0325, 1.646, .0938], [1, 1, .5], 10); Z.kula(K.biel, .0014, [s * .0305, 1.649, .096], null, 8);
        Z.rura(skora, [[s * .017, 1.649, .089], [s * .033, 1.656, .094], [s * .05, 1.649, .087]], .0033, 10, 6); Z.rura(skora, [[s * .019, 1.642, .089], [s * .033, 1.6365, .0915], [s * .048, 1.643, .086]], .0025, 8, 6);
      }
      Z.rura(usta, [[-.022, 1.573, .089], [0, 1.569, .096], [.022, 1.573, .089]], .005, 12, 8);
    });
    d.gladko(was, [-1, 1].flatMap(s => [S([s * .004, 1.592, .104], [s * .03, 1.584, .098], .0105, .012, g), S([s * .03, 1.584, .098], [s * .052, 1.57, .082], .012, .0075, g), S([s * .052, 1.57, .082], [s * .066, 1.566, .068], .0075, .004, g)]), .0042, .006, (x, y, z) => szum(x * 500, y * 90, z * 500) > .65 ? mat('#8d7f70', .85) : was);
    d.gladko(was, [-1, 1].map(s => S([s * .016, 1.67, .1], [s * .055, 1.673, .083], .0068, .0042, g)), .0038, .004);
    d.gladko(wlos, [E([0, dg ? 1.625 : 1.645, -.045], [.095, dg ? .045 : .068, .075], g), ...[-1, 1].flatMap(s => [E([s * .08, 1.662, -.02], [.02, .045, .05], g), S([s * .084, 1.66, .024], [s * .086, 1.615, .018], .012, .007, g)])], .0075, .012, (x, y, z) => szum(x * 300, y * 70, z * 300) > .6 ? mat('#a39c94', .8) : wlos);
    if (dg) { d('latarka', Z => { kapsula(Z, K.czern, [-.3, .84, -.03], [-.3, .84, .11], .015); Z.cyl(K.stalC, .024, .016, .05, [-.3, .84, .14], [PI / 2, 0, 0], 20); Z.cyl(K.biel, .02, .02, .004, [-.3, .84, .167], [PI / 2, 0, 0], 20); }); return; }
    d.gladko(beret, [E([-.008, 1.742, -.012], [.118, .038, .12], g), E([0, 1.722, -.008], [.098, .03, .105], g), E([-.03, 1.75, -.02], [.1, .032, .1], g), S([-.012, 1.77, -.015], [-.015, 1.795, -.018], .009, .006, g)], .0085, .025);
    d('kubek', Z => { Z.cyl(kubek, .043, .04, .1, [-.3, .835, .072], null, 24); Z.cyl(mat('#3a200e', .12, 0, { cc: 1 }), .036, .036, .004, [-.3, .886, .072], null, 24); Z.add(torus(.027, .007, 10, 30), kubek, [-.345, .835, .072]); Z.add(new THREE.CylinderGeometry(.0435, .0425, .028, 24, 1, true), K.czerw, [-.3, .84, .072]); });
    d('mlot', Z => { kapsula(Z, K.drewnoJ, [-.3, .84, -.04], [-.3, .84, .24], .016); Z.obl(K.stalC, .05, .13, .055, [-.3, .84, .26], null, .016); });
  }, material, gest);
}

export function zbudujDiagnoste(gest = 1) { const m = materialBryl([0, 0, 0, 0, 0, 0, 0, 0], { envMapIntensity: .55 }), d = mietek(m, gest, true); return { s: d.s, B: d.B, usun() { d.s.removeFromParent(); d.s.geometry.dispose(); d.s.skeleton.dispose(); m.dispose(); } }; }

function azor(material, gest) {
  const br = mat('#9a6230', .95), jas = mat('#b9854c', .95), ciem = mat('#54341d', .95), bialy = mat('#ddd2bd', .95), nos = mat('#100c0b', .3, 0, { cc: .8 }), jez = mat('#c25560', .4, 0, { cc: .5 });
  const siersc = f => (x, y, z) => { const n = szum(Math.round(x * 140), Math.round(y * 70), Math.round(z * 140)); const m = f(x, y, z); return n > .75 ? mat(m === br ? '#83501f' : m === bialy ? '#cabda4' : m === ciem ? '#412716' : '#a8743c', .95) : m; };
  const kosci = [['cialo', null, [0, .36, 0]], ['glowa', 'cialo', [0, .52, .23]], ['pysk', 'glowa', [0, .565, .33]], ['uchoL', 'glowa', [.06, .665, .27]], ['uchoP', 'glowa', [-.06, .665, .27]], ['ogon', 'cialo', [0, .43, -.27]], ['ogon2', 'ogon', [0, .52, -.37]],
    ['pL', 'cialo', [.075, .32, .15]], ['pP', 'cialo', [-.075, .32, .15]], ['tL', 'cialo', [.08, .32, -.2]], ['tP', 'cialo', [-.08, .32, -.2]]];
  return szkielet(kosci, d => {
    d.gladko(br, [E([0, .37, .11], [.115, .13, .14], 'cialo', { s: .035 }), S([0, .39, .08], [0, .4, -.14], .105, .085, 'cialo', { s: .035 }), E([0, .385, -.18], [.1, .108, .11], 'cialo', { s: .035 }), S([0, .42, .15], [0, .545, .245], .082, .06, 'cialo', { s: .04 }), S([0, .53, .235], [0, .6, .28], .062, .058, 'glowa', { s: .04 })], .0095, .05,
      siersc((x, y, z) => z > .09 && y < .46 - Math.abs(x) * .6 + (z - .1) * .6 ? bialy : y < .29 ? jas : y > .45 && z < .05 && Math.abs(x) < .07 ? ciem : br));
    for (const [n, x, z, tyl] of [['pL', .075, .155, 0], ['pP', -.075, .155, 0], ['tL', .082, -.2, 1], ['tP', -.082, -.2, 1]]) d.gladko(br,
      tyl ? [E([x * .95, .32, z + .01], [.048, .09, .075], n), S([x, .29, z + .02], [x * 1.05, .165, z - .045], .042, .025, n), S([x * 1.05, .165, z - .045], [x * 1.06, .045, z - .015], .025, .022, n), E([x * 1.07, .03, z + .008], [.035, .03, .048], n)]
        : [S([x, .34, z], [x * 1.05, .19, z - .005], .048, .029, n), S([x * 1.05, .19, z - .005], [x * 1.08, .05, z + .012], .029, .024, n), E([x * 1.09, .03, z + .033], [.036, .03, .047], n)], .0075, .025, siersc((x_, y) => y < .12 ? bialy : y < .22 ? jas : br));
    d.gladko(br, [E([0, .615, .29], [.078, .074, .08], 'glowa'), E([.035, .582, .315], [.04, .038, .045], 'glowa'), E([-.035, .582, .315], [.04, .038, .045], 'glowa'), S([0, .592, .33], [0, .578, .43], .043, .029, 'glowa'), E([0, .655, .335], [.052, .024, .035], 'glowa')], .0062, .022,
      siersc((x, y, z) => (z > .35 && y < .612) || (Math.abs(x) < .012 && z > .3) ? bialy : br));
    d.gladko(bialy, [S([0, .552, .32], [0, .545, .41], .027, .019, 'pysk')], .006, .012);
    d('glowa', Z => {
      Z.kula(nos, .021, [0, .592, .458], [1.2, .85, .85], 18); Z.rura(nos, [[0, .583, .468], [0, .566, .455], [0, .557, .435]], .0025, 8, 5);
      for (const s of [-1, 1]) { Z.kula(mat('#3a1f0e', .08, 0, { cc: 1 }), .0135, [s * .036, .632, .357], [1, .95, .7], 16); Z.kula(nos, .0068, [s * .0365, .632, .366], null, 10); Z.kula(K.biel, .0026, [s * .033, .637, .372], null, 8); Z.rura(ciem, [[s * .019, .641, .362], [s * .036, .649, .366], [s * .054, .639, .352]], .0048, 10, 6); Z.kula(nos, .0045, [s * .01, .593, .473], null, 8); }
    });
    d('pysk', Z => { Z.kula(jez, .018, [0, .563, .4], [.85, .25, 1.8], 16); });
    for (const [n, s] of [['uchoL', 1], ['uchoP', -1]]) d.gladko(ciem, [E([s * .07, .665, .268], [.028, .026, .032], n), S([s * .078, .662, .268], [s * .108, .6, .275], .022, .033, n), E([s * .11, .575, .278], [.017, .034, .03], n)], .0062, .02, siersc(() => ciem));
    d.gladko(br, [S([0, .42, -.27], [0, .52, -.37], .034, .025, 'ogon'), S([0, .52, -.37], [0, .625, -.385], .025, .018, 'ogon2'), S([0, .625, -.385], [0, .67, -.365], .018, .009, 'ogon2')], .007, .02, siersc((x, y) => y > .6 ? bialy : br));
    d('cialo', Z => { Z.add(torus(.072, .012, 12, 44), K.czerw, [0, .5, .213], [.93, 0, 0]); Z.cyl(mat('#a88a3c', .5, .8), .022, .022, .008, [0, .428, .274], [P2 - .35, 0, 0]); });
  }, material, gest);
}

/* ---------- główna funkcja ---------- */
export async function zbudujGaraz({ poziom = 2, jakosc = 2, renderer, podnosnik: typPods = 3, nazwa = 'Top Garage' } = {}) {
  nazwa = nazwa.toLocaleUpperCase('pl');
  poziom = Math.max(1, Math.min(5, poziom | 0));
  const pods = Math.max(0, Math.min(4, typPods | 0));
  const C = POZIOMY[poziom], { x0, x1, z0, z1, H } = C, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = losuj(1234 + poziom);
  try { await Promise.race([document.fonts.load('800 60px "Barlow Condensed"'), new Promise(q => setTimeout(q, 600))]); } catch { /* czcionka zapasowa */ }
  const grupa = new THREE.Group(); grupa.name = 'garaz' + poziom;
  const uEm = new Float32Array(8); uEm.set([0, 7, 6, 2.5, 14, 1.2, 2, 2.5]);
  const MB = materialBryl(uEm);
  const Z = new Bryly() /* rzuca cień */, G = new Bryly() /* góra i ściany, bez cienia */;
  const kartki = [], cienie = [], lampy = [];
  const siatka = (geo, m, cien = false, odbiera = true) => { const s = new THREE.Mesh(geo, m); s.castShadow = cien; s.receiveShadow = odbiera; grupa.add(s); return s; };
  const cien = (x, z, sx, sz, rot = 0) => cienie.push(new THREE.PlaneGeometry(sx * 1.35, sz * 1.35).rotateX(-P2).rotateY(rot).translate(x, .006 + cienie.length * 1e-5, z));
  /* przesunięta i obrócona grupa brył: f(P) z metodami jak Zlep, w układzie lokalnym */
  const obiekt = (x, z, yaw, f, cel = Z, y = 0) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), a = cel.p.length; const T = new Bryly(); f(T);
    const b = cel.p.length / 3; for (let i = 0; i < T.p.length; i += 3) { cel.p.push(x + T.p[i] * c + T.p[i + 2] * s, y + T.p[i + 1], z - T.p[i] * s + T.p[i + 2] * c); cel.n.push(T.n[i] * c + T.n[i + 2] * s, T.n[i + 1], -T.n[i] * s + T.n[i + 2] * c); }
    for (const q of ['c', 'a', 's']) for (const v of T[q]) cel[q].push(v); for (const i of T.i) cel.i.push(b + i); return a;
  };

  /* --- powłoka: podłoga, ściany, strop --- */
  const { mapa, rough } = teksturyPodlogi(C, poziom, r);
  const mP = new THREE.MeshStandardMaterial({ map: mapa, roughnessMap: rough, roughness: 1, metalness: .05, envMapIntensity: poziom > 3 ? .5 : .5, normalMap: fakturaNormalna(5, poziom > 3 ? .035 : .7, W / 1.6, D / 1.6) });
  const lustro = poziom >= 4 && jakosc > 1 ? { rt: new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 }), kam: new THREE.PerspectiveCamera(), m: new THREE.Matrix4() } : null;
  const uDol = { value: new THREE.Vector4(C.m[0][0], C.m[0][1], pods === 2 ? .45 : -1, 1.75) };
  const uLamp = { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, uIle = { value: 0 }, uKolL = { value: new THREE.Color(poziom === 1 ? '#ffd9b0' : '#dceaff') };
  mP.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLamp, uIle, uKolL, uH: { value: H - .15 }, uDol });
    if (lustro) { Object.assign(s.uniforms, { tLustro: { value: lustro.rt.texture }, uLustroM: { value: lustro.m } }); s.fragmentShader = '#define LUSTRO\n' + s.fragmentShader; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec4 uLamp[14];uniform int uIle;uniform float uH;uniform vec3 uKolL;uniform vec4 uDol;\n#ifdef LUSTRO\nuniform sampler2D tLustro;uniform mat4 uLustroM;\n#endif')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(abs(vW.x-uDol.x)<uDol.z&&abs(vW.z-uDol.y)<uDol.w)discard;')
      .replace('#include <emissivemap_fragment>', `
#ifdef LUSTRO
{vec4 pr=uLustroM*vec4(vW,1.);vec2 uv=pr.xy/pr.w+normal.xz*.004;float lod=clamp(roughnessFactor*9.-.3,0.,5.);vec2 px=vec2(1./1024.,1./576.)*exp2(lod);
vec3 o=(textureLod(tLustro,uv+px*vec2(.5,.5),lod).rgb+textureLod(tLustro,uv+px*vec2(-.5,.5),lod).rgb+textureLod(tLustro,uv+px*vec2(.5,-.5),lod).rgb+textureLod(tLustro,uv-px*.5,lod).rgb)*.25;
float fr=.04+.96*pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),4.);totalEmissiveRadiance+=min(o,vec3(6.))*mix(.09,.7,fr)*(1.-roughnessFactor);}
#else
{vec3 rd=reflect(normalize(vW-cameraPosition),vec3(0.,1.,0.));if(rd.y>.02){vec2 hit=vW.xz+rd.xz*(uH-vW.y)/rd.y;float g=1.-roughnessFactor;float blur=.04+roughnessFactor*roughnessFactor*1.8;float s=0.;
for(int i=0;i<14;i++){if(i>=uIle)break;vec2 q=max(abs(hit-uLamp[i].xy)-uLamp[i].zw,0.);s+=exp(-dot(q,q)/(blur*blur));}
float fr=.06+.94*pow(1.-rd.y,4.);totalEmissiveRadiance+=uKolL*s*fr*g*g*1.1;}}
#endif`);
  };
  const posadzka = siatka(new THREE.PlaneGeometry(W, D).rotateX(-P2).translate(cx, 0, cz), mP);
  let bezLustra = false;
  if (lustro) { // odbicie planarne: kamera lustrzana pod podłogą, płaszczyzna odcięcia na y = 0
    const oko = new THREE.Vector3(), cel = new THREE.Vector3(), pl = new THREE.Plane(), q4 = new THREE.Vector4(), c4 = new THREE.Vector4(), n = new THREE.Vector3(0, 1, 0), rot = new THREE.Matrix4();
    posadzka.onBeforeRender = (R, scena, kam) => {
      if (bezLustra || !kam.isPerspectiveCamera || kam === lustro.kam) return;
      const k = lustro.kam; oko.setFromMatrixPosition(kam.matrixWorld); if (oko.y <= .02) return;
      rot.extractRotation(kam.matrixWorld); cel.set(0, 0, -1).applyMatrix4(rot).add(oko); k.up.set(0, 1, 0).applyMatrix4(rot); k.up.y *= -1; k.position.set(oko.x, -oko.y, oko.z); k.lookAt(cel.x, -cel.y, cel.z); k.near = kam.near; k.far = kam.far; k.updateMatrixWorld(); k.projectionMatrix.copy(kam.projectionMatrix);
      lustro.m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse);
      pl.setFromNormalAndCoplanarPoint(n, cel.set(0, 0, 0)).applyMatrix4(k.matrixWorldInverse); c4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
      const e = k.projectionMatrix.elements; q4.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c4.multiplyScalar(2 / c4.dot(q4)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1 - .003; e[14] = c4.w;
      const cel0 = R.getRenderTarget(), auto = R.shadowMap.autoUpdate; posadzka.visible = false; R.shadowMap.autoUpdate = false;
      R.setRenderTarget(lustro.rt); R.state.buffers.depth.setMask(true); if (R.autoClear === false) R.clear(); R.render(scena, k);
      posadzka.visible = true; R.shadowMap.autoUpdate = auto; R.setRenderTarget(cel0);
    };
  }
  const sciana = (dl, pos, ry, tex) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: poziom === 1 ? .55 : .82, metalness: poziom === 1 ? .45 : 0, envMapIntensity: poziom === 1 ? .55 : .3 }); if (poziom < 4) m.normalMap = fakturaNormalna(9, poziom === 1 ? .25 : .55, dl / 1.4, H / 1.4); let g;
    if (poziom === 1) { g = new THREE.PlaneGeometry(dl, H, Math.round(dl * 56), 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .022 * Math.sin((p.getX(i) + dl / 2) * 2 * PI / .19)); g.computeVertexNormals(); }
    else g = new THREE.PlaneGeometry(dl, H);
    const s = siatka(g, m); s.position.set(...pos); s.rotation.y = ry; return s; };
  sciana(W, [cx, H / 2, z0 - (poziom === 1 ? .025 : 0)], 0, teksturaSciany(W, H, poziom, r));
  const boczna = teksturaSciany(D, H, poziom, r);
  sciana(D, [x0 - (poziom === 1 ? .025 : 0), H / 2, cz], P2, boczna); sciana(D, [x1, H / 2, cz], -P2, boczna);
  // przód z otworem na bramę
  const bw = poziom === 1 ? 3 : 3.8, bh = Math.min(3.25, H - .5);
  { const tex = teksturaSciany(W, H, Math.max(2, poziom), r), m = new THREE.MeshStandardMaterial({ map: poziom === 1 ? boczna : tex, roughness: .8 }), cz_ = [];
    for (const [a, b, c, d] of [[x0, -bw / 2, 0, H], [bw / 2, x1, 0, H], [-bw / 2, bw / 2, bh, H]]) { const g = new THREE.PlaneGeometry(b - a, d - c), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x1 - (b - uv.getX(i) * (b - a))) / W, (c + uv.getY(i) * (d - c)) / H); g.rotateY(PI).translate((a + b) / 2, (c + d) / 2, z1); cz_.push(g); }
    siatka(mergeGeometries(cz_), m); }
  const mSuf = new THREE.MeshStandardMaterial({ color: ['', '#3c3a36', '#bdb7a4', '#bdb7a4', '#c9cdcc', '#17191c'][poziom], roughness: .95, envMapIntensity: .3 });
  siatka(new THREE.PlaneGeometry(W, D).rotateX(P2).translate(cx, H, cz), mSuf, false, false);
  // belki stropowe i rury (nie rzucają cienia)
  const belka = poziom === 1 ? K.rdza : poziom === 5 ? K.graf : K.szary;
  for (let z = z0 + 1.3; z < z1; z += 2.6) { G.obl(belka, W, .14, .1, [cx, H - .07, z], null, .012, 2); G.box(belka, W, .02, .18, [cx, H - .14, z]); }
  G.rura(K.stalC, [[x0 + .1, H - .35, z0 + .08], [cx, H - .36, z0 + .08], [x1 - .1, H - .35, z0 + .08]], .025, 40, 10);
  G.rura(K.czerw, [[x0 + .12, H - .48, z0 + .06], [x0 + .9, H - .48, z0 + .06], [x0 + .95, H - .55, z0 + .06], [x0 + .95, 1.9, z0 + .06]], .018, 48, 10);
  G.rura(K.czern, [[x0 + .06, H - .25, z1 - .3], [x0 + .06, H - .25, z0 + .2], [x0 + .07, 2.6, z0 + .15], [x0 + .07, 1.3, z0 + .15]], .014, 48, 8);
  G.obl(K.szary, .24, .32, .09, [x0 + .07, 1.35, z0 + .18], [0, P2, 0], .02);
  // cokoły
  for (const [a, b, c, d] of [[W, .05, cx, z0 + .02], [.05, D, x0 + .02, cz], [.05, D, x1 - .02, cz]]) G.obl(poziom === 1 ? K.rdza : K.graf, a, .09, b, [c, .045, d], null, .015, 2);

  /* --- oświetlenie w oprawach --- */
  const rzedy = poziom === 1 ? [] : (() => { const o = [], kx = Math.max(2, Math.round(W / 4.3)); for (let i = 0; i < kx; i++) for (const z of D > 12 ? [z0 + 2.2, cz, z1 - 2.6] : [z0 + 2.2, z0 + 6]) o.push([x0 + W * (i + .5) / kx, z]); return o; })();
  for (const [x, z] of rzedy) {
    const y = H - .42;
    if (poziom < 4) { G.obl(K.biel, 1.56, .09, .3, [x, y + .05, z], null, .03); for (const s of [-1, 1]) { G.cyl(K.swietl, .027, .027, 1.38, [x, y - .012, z + s * .075], [0, 0, P2], 14); for (const e of [-1, 1]) G.obl(K.szary, .06, .08, .07, [x + e * .72, y - .005, z + s * .075], null, .02, 2); } for (const e of [-1, 1]) G.cyl(K.stalC, .006, .006, H - y - .1, [x + e * .55, (H + y) / 2 + .05, z], null, 6); lampy.push([x, z, .69, .1]); }
        else { G.obl(K.czern, .16, .08, 2.6, [x, y + .1, z], null, .03); G.obl(K.led, .11, .03, 2.52, [x, y + .055, z], null, .014, 2); for (const e of [-1, 1]) G.cyl(K.stalC, .006, .006, H - y - .1, [x, (H + y) / 2 + .1, z + e * 1.1], null, 6); lampy.push([x, z, .055, 1.26]); }
  }
  if (poziom === 1) {
    for (const [x, z] of [[-.3, -1.6], [2.4, 1.6]]) { G.rura(K.czern, [[x, H, z], [x + .03, H - .25, z], [x, H - .55, z]], .008, 12, 6); G.cyl(K.czern, .035, .035, .07, [x, H - .58, z]); G.kula(K.zarowka, .06, [x, H - .66, z], [1, 1.15, 1], 20); lampy.push([x, z, .05, .05]); }
  }
  if (poziom >= 4) { // wnęka świetlna pod stropem i pionowe linie LED
    G.box(K.led, W - .3, .022, .02, [cx, H - .72, z0 + .03]); G.obl(K.czern, W - .2, .05, .07, [cx, H - .68, z0 + .04], null, .012, 1);
    for (const x of [x0 + .025, x1 - .025]) { G.box(K.led, .02, .022, D - .3, [x, H - .72, cz]); for (let z = z0 + 2.4; z < z1 - .5; z += 2.4) G.box(K.led, .018, H - 1.1, .028, [x, (H - 1.1) / 2 + .2, z]); }
  }
  uIle.value = Math.min(14, lampy.length); lampy.slice(0, 14).forEach((l, i) => uLamp.value[i].set(...l));

  /* --- okno z luksferów na lewej ścianie + ciepłe światło --- */
  const okZ = Math.min(1, z1 - 3.4), okW = 2.4, okH = 1.3, okY = Math.min(2.55, H - 1.1);
  const luksT = plotno(512, 280, (g, w, h) => {
    g.fillStyle = '#5f6467'; g.fillRect(0, 0, w, h); const a = w / 12;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const x = i * a + 3, y = j * 40 + 3, gr = g.createRadialGradient(x + 18 + r() * 8, y + 10 + r() * 6, 2, x + 18, y + 18, 34); gr.addColorStop(0, '#ffffff'); const v = r() * 30 | 0; gr.addColorStop(.5, `rgb(${196 + v},${210 + v},${220 + v})`); gr.addColorStop(1, '#7d8a92'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, a - 6, 34, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; for (let q = 8; q < a - 8; q += 8) { g.beginPath(); g.moveTo(x + q, y + 5); g.bezierCurveTo(x + q + 5, y + 14, x + q - 4, y + 22, x + q, y + 30); g.stroke(); } }
  });
  siatka(new THREE.PlaneGeometry(okW, okH).rotateY(P2).translate(x0 + (poziom === 1 ? .04 : .012), okY, okZ), new THREE.MeshBasicMaterial({ map: luksT, color: new THREE.Color().setScalar(poziom === 1 ? .78 : .98) }), false, false);
  for (const s of [-1, 1]) { G.obl(K.biel, .1, .07, okW + .14, [x0 + .045, okY + s * (okH / 2 + .03), okZ], null, .02); G.obl(K.biel, .1, okH + .14, .07, [x0 + .045, okY, okZ + s * (okW / 2 + .035)], null, .02); }

  /* --- tablica narzędziowa + stół z imadłem --- */
  const tbx = poziom === 1 ? -1.3 : -1.35;
  const narz = plotno(1024, 640, (g, w, h) => {
    g.fillStyle = '#c79d63'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) plama(g, r() * w, r() * h, 30 + r() * 90, 20 + r() * 60, '80,50,20', .14); g.fillStyle = 'rgba(40,25,10,.65)'; for (let y = 16; y < h; y += 30) for (let x = 16; x < w; x += 30) { g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } ziarno(g, w, h, r, 9000, .07);
  });
  siatka(new THREE.PlaneGeometry(2.4, 1.3).translate(tbx, 1.98, z0 + .035), new THREE.MeshStandardMaterial({ map: narz, roughness: .8, envMapIntensity: .3 }));
  { const zt = z0 + .065, ko = mat('#57402a', .9);
    for (const s of [-1, 1]) { G.obl(K.stalC, 2.48, .045, .05, [tbx, 1.98 + s * .66, z0 + .045], null, .012, 2); G.obl(K.stalC, .045, 1.36, .05, [tbx + s * 1.22, 1.98, z0 + .045], null, .012, 2); }
    // klucze płasko-oczkowe: kontur (cień) i narzędzie
    for (let i = 0; i < 8; i++) { if (i === 4) { G.obl(ko, .05, .34 + i * .025, .006, [tbx - 1.05 + i * .115, 2.25, z0 + .038], null, .003, 1); continue; } const l = .22 + i * .022, x = tbx - 1.05 + i * .115, y = 2.27, s = .7 + i * .05;
      G.obl(ko, .046 * s, l + .1, .006, [x, y, z0 + .038], null, .02, 2); G.obl(K.chrom, .024 * s, l, .012, [x, y, zt], null, .006, 2); G.add(torus(.028 * s, .011 * s, 10, 20), K.chrom, [x, y - l / 2 - .02 * s, zt]); G.add(torus(.03 * s, .012 * s, 10, 20, PI * 1.45), K.chrom, [x, y + l / 2 + .02 * s, zt], [0, 0, P2 + PI * .28]); }
    // młotki, piła, wkrętaki, szczypce, klucz francuski
    for (const [x, gum] of [[.05, false], [.24, true]]) { G.obl(ko, .06, .42, .006, [tbx + x, 2.22, z0 + .038]); kapsula(G, gum ? K.pomar : K.drewnoJ, [tbx + x, 2.02, zt], [tbx + x, 2.38, zt], .019); gum ? G.cyl(K.guma, .05, .05, .14, [tbx + x, 2.4, zt + .02], [0, 0, P2], 24) : G.obl(K.stalC, .15, .06, .055, [tbx + x, 2.41, zt], null, .018); }
    for (let i = 0; i < 6; i++) { const x = tbx + .45 + i * .085, m = [K.czerw, K.zolty, K.nieb][i % 3]; kapsula(G, m, [x, 2.34, zt], [x, 2.44, zt], .022); G.cyl(K.chrom, .007, .007, .2, [x, 2.2, zt], null, 10); G.obl(K.stalC, .14, .025, .03, [x, 2.335, z0 + .045], null, .008, 1); }
    for (const x of [1.0, 1.13]) { for (const s of [-1, 1]) { G.rura(x > 1.05 ? K.czerw : K.nieb, [[tbx + x + s * .03, 2.14, zt], [tbx + x + s * .042, 2.24, zt], [tbx + x + s * .008, 2.31, zt]], .012, 12, 8); G.obl(K.stal, .016, .09, .014, [tbx + x + s * .012, 2.36, zt], [0, 0, -s * .18], .005, 2); } }
    G.obl(K.stal, .5, .15, .006, [tbx - .62, 1.62, zt], [0, 0, .06], .002, 1); G.add(torus(.065, .024, 10, 24), K.drewno, [tbx - .93, 1.6, zt], [0, 0, 0], [1, 1.2, 1]);
    G.add(torus(.13, .012, 10, 40), K.pomar, [tbx + .05, 1.66, zt]); G.add(torus(.11, .012, 10, 40), K.pomar, [tbx + .05, 1.66, zt + .012]);
    for (let i = 0; i < 5; i++) G.add(torus(.04 + i * .008, .009, 8, 24), K.czern, [tbx + .42 + i * .16, 1.65 - i * .006, zt]);
  }
  obiekt(tbx, z0 + .46, 0, P => {
    P.obl(K.drewno, 2.5, .08, .78, [0, .9, 0], null, .018); P.obl(K.stal, 2.52, .012, .8, [0, .944, 0], null, .006, 1);
    for (const x of [-1.18, 1.18]) for (const z of [-.33, .33]) P.obl(K.graf, .07, .88, .07, [x, .44, z], null, .015);
    P.obl(K.graf, 2.36, .035, .62, [0, .2, 0], null, .01, 2);
    P.obl(K.nieb, .72, .56, .66, [.76, .56, 0], null, .025); for (let i = 0; i < 3; i++) { P.obl(K.graf, .66, .15, .012, [.76, .72 - i * .17, .335], null, .005, 1); P.obl(K.chrom, .42, .022, .03, [.76, .76 - i * .17, .355], null, .01, 2); }
    // imadło
    P.cyl(K.stalC, .11, .13, .06, [-.85, .98, .2], null, 28); P.obl(K.nieb, .14, .14, .24, [-.85, 1.07, .2], null, .045); for (const z of [.3, .1]) { P.obl(K.nieb, .24, .11, .06, [-.85, 1.15, z], null, .022); P.obl(K.stalC, .22, .035, .025, [-.85, 1.2, z - .03 * Math.sign(z - .2)], null, .008, 1); }
    P.cyl(K.chrom, .028, .028, .18, [-.85, 1.08, .4], [P2, 0, 0], 16); P.cyl(K.chrom, .009, .009, .26, [-.85, 1.08, .48], [0, 0, .7], 10); for (const s of [-1, 1]) P.kula(K.chrom, .016, [-.85 - s * .0837, 1.08 + s * .0992, .48]);
    // drobiazgi
    P.obl(K.czerw, .42, .17, .22, [.15, 1.035, -.14], null, .035); P.rura(K.chrom, [[0, 1.12, -.14], [.02, 1.19, -.14], [.28, 1.19, -.14], [.3, 1.12, -.14]], .012, 20, 8);
    for (let i = 0; i < 4; i++) P.cyl([K.czerw, K.zolty, K.alu, K.nieb][i], .038, .038, .2 + (i % 2) * .05, [.6 + i * .11, 1.05, -.24], null, 20);
    P.cyl(K.alu, .07, .08, .16, [-.3, 1.03, .1], null, 28); P.add(torus(.05, .012, 8, 24), K.stal, [.45, .965, .18], [P2, 0, 0]);
    P.obl(K.drewnoJ, .3, .02, .025, [-.05, .97, .22], [0, .4, 0], .008, 1);
    P.obl(K.karton, .45, .26, .4, [-.55, .35, 0], null, .02); P.cyl(K.czerw, .15, .15, .3, [-.05, .37, 0], null, 28);
  });
  cien(tbx, z0 + .46, 2.6, .9);

  /* --- regał z częściami i olejami --- */
  const regal = (x, z, yaw, dl = 1.9) => {
    const b = []; obiekt(x, z, yaw, P => {
      for (const s of [-1, 1]) for (const q of [-1, 1]) P.obl(K.nieb, .05, 2.3, .05, [s * dl / 2, 1.15, q * .25], null, .01, 2);
      for (const y of [.12, .68, 1.24, 1.8, 2.28]) { P.obl(K.pomar, dl, .045, .56, [0, y, 0], null, .01, 2); }
    });
    for (const [n, y] of [.12, .68, 1.24, 1.8].entries()) {
      let q = -dl / 2 + .09;
      while (q < dl / 2 - .2) {
        const t = n === 2 ? 0 : n === 1 && r() < .7 ? 1 : 2 + (r() * 3 | 0), yy = y + .023; let sz = .2;
        if (t === 0) { const e = r() * 3 | 0; sz = .2; obiekt(x, z, yaw, P => { const m = [K.czerw, K.zolty, K.nieb][e]; P.obl(m, .18, .28, .13, [q + .09, yy + .14, .08], null, .03); P.cyl(K.czern, .022, .025, .05, [q + .04, yy + .3, .08]); P.rura(m, [[q + .09, yy + .27, .08], [q + .11, yy + .32, .08], [q + .16, yy + .29, .08]], .014, 8, 8); }); const c = Math.cos(yaw), s = Math.sin(yaw), lx = q + .09, lz = .147; kartki.push(kartka('e' + e, .14, .16, [x + lx * c + lz * s, yy + .13, z - lx * s + lz * c], [0, yaw, 0])); }
        else if (t === 1) { sz = .17; obiekt(x, z, yaw, P => { P.cyl(r() < .5 ? K.czern : K.nieb, .065, .065, .16, [q + .075, yy + .08, .1], null, 24); P.cyl(K.stal, .05, .065, .025, [q + .075, yy + .172, .1], null, 24); }); }
        else if (t === 2) { sz = .24 + r() * .2; const h = .16 + r() * .2; obiekt(x, z, yaw, P => { P.obl(K.karton, sz, h, .34, [q + sz / 2, yy + h / 2, 0], null, .012, 2); P.box(mat('#d9d2bd', .9), sz * .5, h * .35, .004, [q + sz / 2, yy + h / 2, .173]); P.box(mat('#8a6a40', .7), .05, .004, .345, [q + sz / 2, yy + h + .001, 0]); }); }
        else if (t === 3) { sz = .34; obiekt(x, z, yaw, P => { const tw = [K.czerw, K.nieb, K.ziel, K.szary][r() * 4 | 0]; P.obl(tw, .32, .19, .36, [q + .16, yy + .095, 0], null, .025); P.obl(K.czern, .26, .02, .3, [q + .16, yy + .19, 0], null, .006, 1); for (let i = 0; i < 4; i++) P.kula(K.stal, .035, [q + .08 + i * .055, yy + .2, .04 + (i % 2) * .05]); }); }
        else { sz = .3; obiekt(x, z, yaw, P => { P.add(torus(.1, .035, 12, 28), K.stal, [q + .15, yy + .137, .05], [0, .2, 0]); P.cyl(K.stalC, .045, .045, .09, [q + .15, yy + .137, .05], [P2, 0, 0], 20); }); }
        q += sz + .035;
      }
    }
    cien(x, z, dl, .6, yaw);
  };

  /* --- opony, felgi --- */
  const oponaG = lathe([[.19, -.09], [.23, -.11], [.29, -.11], [.322, -.085], [.33, -.05], [.326, -.04], [.332, -.03], [.332, -.008], [.323, 0], [.332, .008], [.332, .03], [.326, .04], [.33, .05], [.322, .085], [.29, .11], [.23, .11], [.19, .09], [.198, 0], [.19, -.09]], 40, 0, 2 * PI, 2);
  const stos = (x, z, n) => { for (let i = 0; i < n; i++) obiekt(x + (r() - .5) * .07, z + (r() - .5) * .07, r() * 6, P => P.add(oponaG, mat('#17181a', .78), [0, .112 + i * .224, 0])); cien(x, z, .75, .75); };
  const felga = (P, x, y, m) => {
    P.add(lathe([[.001, .02], [.07, .045], [.09, .02]], 32), m, [x, y, .06], [P2, 0, 0]); for (const [R, t] of [[.215, .022], [.19, .012]]) P.add(torus(R, t, 12, 48), m, [x, y, .07]);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; P.obl(m, .05, .15, .03, [x + Math.sin(a) * .135, y + Math.cos(a) * .135, .065], [0, 0, -a], .014, 2); P.kula(K.stalC, .011, [x + Math.sin(a + .6) * .045, y + Math.cos(a + .6) * .045, .11]); }
    P.cyl(K.stalC, .2, .2, .03, [x, y, .02], [P2, 0, 0], 40); P.cyl(K.czern, .025, .025, .04, [x, y, .1], [P2, 0, 0], 16);
  };

  /* --- urządzenia --- */
  const kompresor = (x, z, yaw) => { obiekt(x, z, yaw, P => {
    kapsula(P, K.czerw, [-.38, .48, 0], [.38, .48, 0], .23); for (const s of [-.3, .3]) { P.add(torus(.232, .012, 8, 40), K.stalC, [s, .48, 0], [0, P2, 0]); P.obl(K.stalC, .09, .18, .34, [s * 1.3, .2, 0], null, .02, 2); }
    for (const s of [-.21, .21]) { P.add(torus(.065, .035, 12, 24), K.guma, [-.39, .11, s]); P.cyl(K.stal, .035, .035, .06, [-.39, .11, s], [P2, 0, 0]); }
    P.obl(K.graf, .62, .04, .28, [0, .73, 0], null, .012); P.cyl(K.stalC, .11, .11, .24, [-.17, .87, 0], [0, 0, P2], 28); P.obl(K.alu, .17, .2, .16, [.18, .86, 0], null, .03); for (let i = 0; i < 6; i++) P.obl(K.alu, .2, .012, .19, [.18, .9 + i * .022, 0], null, .005, 1);
    P.add(torus(.12, .02, 10, 32), K.czern, [.18, .87, .14]); P.cyl(K.stal, .02, .02, .28, [0, .87, .14], [0, 0, P2], 10);
    P.rura(K.alu, [[.2, 1.0, 0], [.3, 1.02, 0], [.44, .9, 0], [.44, .66, 0]], .016, 24, 8); P.cyl(K.biel, .055, .055, .03, [.36, .74, .2], [P2, 0, 0], 28); P.cyl(K.czerw, .004, .004, .045, [.37, .755, .218], [0, 0, -.7]);
    P.rura(K.czern, [[.45, .7, .05], [.62, .5, .2], [.6, .05, .3], [.25, .03, .5], [-.2, .03, .42], [-.05, .03, .65], [.5, .03, .62]], .013, 80, 8);
  }); cien(x, z, 1.2, .55, yaw); };
  const butle = (x, z) => { for (const [dx, m] of [[0, K.nieb], [.3, mat('#8e2a1e', .5, .4)]]) obiekt(x + dx, z, 0, P => { P.add(lathe([[.001, 0], [.11, .005], [.118, .05], [.118, 1.15], [.1, 1.25], [.04, 1.3], [.032, 1.34]], 32), m, [0, 0, 0]); P.cyl(K.stal, .035, .035, .07, [0, 1.37, 0], null, 16); P.add(torus(.045, .01, 8, 24), K.czerw, [0, 1.42, 0], [P2, 0, 0]); P.cyl(K.biel, .034, .034, .025, [0, 1.36, .06], [P2, 0, 0], 20); P.rura(dx ? K.czerw : K.nieb, [[.02, 1.36, .04], [.12, 1.2, .16], [.16, .6, .18], [.02, .1, .2], [-.15, .03, .3]], .011, 40, 8); }); obiekt(x + .15, z, 0, P => P.obl(K.stalC, .56, .02, .02, [0, .85, .125], null, .008, 1)); cien(x + .15, z, .6, .35); };
  const zuraw = (x, z, yaw) => { obiekt(x, z, yaw, P => {
    for (const s of [-1, 1]) { P.obl(K.pomar, .08, .08, 1.3, [s * .36, .13, .25], [0, s * .1, 0], .02); P.cyl(K.guma, .06, .06, .06, [s * .44, .06, .86], [0, 0, P2], 24); P.cyl(K.guma, .06, .06, .06, [s * .29, .06, -.36], [0, 0, P2], 24); }
    P.obl(K.pomar, .82, .09, .09, [0, .13, -.32], null, .02); P.obl(K.pomar, .11, 1.55, .11, [0, .9, -.32], null, .025);
    P.obl(K.pomar, .09, .1, 1.35, [0, 1.79, .2], [-.22, 0, 0], .025); P.cyl(K.stal, .05, .05, .55, [0, 1.25, -.08], [.5, 0, 0], 20); P.cyl(K.chrom, .028, .028, .4, [0, 1.58, .09], [.5, 0, 0], 16);
    P.cyl(K.stalC, .012, .012, .45, [0, 1.71, .84], null, 8); P.add(torus(.045, .014, 10, 24, PI * 1.5), K.stalC, [0, 1.44, .84]); for (let i = 0; i < 4; i++) P.add(torus(.028, .008, 8, 16), K.stal, [0, 1.93 - i * .045, .84], [0, i % 2 ? P2 : 0, 0]);
    P.rura(K.czern, [[.07, 1.1, -.2], [.16, .85, -.32], [.1, .6, -.38]], .009, 16, 6);
  }); cien(x, z, .9, 1.1, yaw); };
  const wozek = (x, z, yaw) => { obiekt(x, z, yaw, P => {
    P.obl(K.czerw, .78, .74, .46, [0, .52, 0], null, .045);
    for (let i = 0; i < 5; i++) { const y = .8 - i * .135; P.obl(mat('#8f1812', .28, .3, { cc: 1 }), .7, .118, .02, [0, y, .235], null, .008, 1); P.obl(K.chrom, .56, .022, .028, [0, y + .035, .254], null, .01, 2); }
    P.obl(K.guma, .76, .025, .44, [0, .9, 0], null, .01, 2); for (const s of [-1, 1]) for (const q of [-1, 1]) { P.cyl(K.guma, .065, .065, .045, [s * .31, .065, q * .17], [0, 0, P2], 28); P.cyl(K.stal, .03, .03, .06, [s * .31, .065, q * .17], [0, 0, P2], 16); P.obl(K.stalC, .05, .07, .06, [s * .31, .13, q * .17], null, .012, 1); }
    P.rura(K.chrom, [[.39, .84, -.18], [.47, .86, -.18], [.47, .86, .18], [.39, .84, .18]], .016, 24, 10);
    for (let i = 0; i < 5; i++) { P.obl(K.chrom, .026, .016, .22 - i * .02, [-.25 + i * .07, .922, .02], [0, .06 * i, 0], .007, 2); P.add(torus(.022, .008, 8, 16), K.chrom, [-.25 + i * .07, .922, .13 - i * .01], [P2, 0, 0]); }
    P.obl(K.graf, .17, .07, .12, [.2, .945, -.08], [0, .4, 0], .025); P.cyl(K.stal, .02, .02, .1, [.2, .945, .02], [P2, 0, 0], 14); P.cyl(K.zolty, .045, .045, .14, [.28, .985, .1], null, 20);
  }); cien(x, z, .9, .55, yaw); };
  const zlew = (x, z, yaw) => { obiekt(x, z, yaw, P => {
    P.add(lathe([[.001, .0], [.17, .01], [.23, .1], [.25, .15], [.228, .158], [.2, .1], [.14, .04], [.001, .03]], 40), K.biel, [0, .78, .28], null, [1.2, 1, .95]); P.obl(K.biel, .5, .16, .1, [0, .87, .05], null, .04); P.cyl(K.biel, .06, .09, .78, [0, .39, .22], null, 28);
    P.rura(K.chrom, [[0, .95, .1], [0, 1.1, .11], [0, 1.12, .2], [0, 1.06, .25]], .018, 20, 10); for (const s of [-1, 1]) { P.cyl(K.chrom, .016, .016, .06, [s * .1, .97, .09]); P.obl(s > 0 ? K.czerw : K.nieb, .07, .018, .018, [s * .1, 1.005, .09], null, .008, 1); }
    P.obl(K.pomar, .11, .18, .09, [.38, 1.12, .06], null, .03); P.cyl(K.czern, .02, .02, .05, [.38, 1.0, .08]); P.obl(K.nieb, .22, .38, .03, [-.42, 1.15, .035], null, .014, 2); P.cyl(K.chrom, .01, .01, .3, [-.42, 1.36, .05], [0, 0, P2]);
  }); cien(x, z, .7, .5, yaw); };
  const kubekG = lathe([[.001, 0], [.042, .002], [.047, .02], [.05, .11], [.044, .112], [.04, .02], [.001, .015]], 28);
  let czajnikP = null, radioP = null;
  const kacik = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), w = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
    obiekt(x, z, yaw, P => {
      P.obl(K.drewnoJ, 1.3, .05, .6, [0, .76, 0], null, .016); for (const a of [-.58, .58]) for (const b of [-.23, .23]) P.cyl(K.stalC, .025, .02, .74, [a, .37, b], null, 14);
      P.add(lathe([[.001, 0], [.09, .003], [.1, .05], [.092, .15], [.062, .205], [.04, .22], [.001, .225]], 36), K.chrom, [-.34, .815, 0]); P.cyl(K.czern, .105, .11, .03, [-.34, .8, 0], null, 36); P.kula(K.czern, .022, [-.34, 1.05, 0]);
      P.rura(K.czern, [[-.42, .96, 0], [-.47, 1.07, 0], [-.34, 1.12, 0], [-.27, 1.04, 0]], .014, 24, 10); P.rura(K.chrom, [[-.26, .92, 0], [-.2, .96, 0], [-.17, 1.02, 0]], .017, 12, 10);
      for (const [a, b, m] of [[-.08, .12, K.biel], [.07, -.05, K.czerw], [.12, .15, K.nieb]]) { P.add(kubekG, m, [a, .785, b]); P.add(torus(.028, .009, 8, 20, PI), m, [a + .048, .845, b], [0, 0, -P2]); }
      P.obl(K.graf, .46, .24, .15, [.39, .905, -.1], null, .045); P.cyl(K.chrom, .004, .004, .5, [.55, 1.24, -.12], [0, 0, -.45], 8); P.rura(K.czern, [[.22, 1.02, -.1], [.27, 1.07, -.1], [.5, 1.07, -.1], [.56, 1.02, -.1]], .012, 16, 8);
      P.cyl(K.biel, .11, .11, .012, [-.1, .792, -.16], null, 32); for (let i = 0; i < 3; i++) P.kula(mat('#b9793a', .7), .045, [-.13 + i * .05, .82, -.16 + (i % 2) * .03], [1.2, .7, 1]);
      // taboret
      P.cyl(K.drewno, .18, .18, .045, [.25, .5, .55], null, 36); for (let i = 0; i < 4; i++) { const a = i * P2 + .8; P.cyl(K.stalC, .018, .018, .5, [.25 + Math.sin(a) * .12, .25, .55 + Math.cos(a) * .12], [-Math.cos(a) * .14, 0, Math.sin(a) * .14], 10); }
    });
    kartki.push(kartka('radio', .42, .2, w(.39, .905, -.022), [0, yaw, 0])); czajnikP = new THREE.Vector3(...w(-.17, 1.04, 0)); radioP = w(.39, .9, 0); cien(x, z, 1.4, .7, yaw); };
  const wentylator = [];
  const wiatrak = (x, z, yaw) => { obiekt(x, z, yaw, P => {
    P.add(lathe([[.001, 0], [.25, .005], [.24, .04], [.06, .06], [.035, .09]], 36), K.graf, [0, 0, 0]); P.cyl(K.chrom, .022, .022, 1.25, [0, .68, 0], null, 16); P.cyl(K.graf, .085, .085, .18, [0, 1.34, -.03], [P2, 0, 0], 28);
    for (const zz of [.04, .17]) for (const R of [.1, .19, .27]) P.add(torus(R, .004, 6, 48), K.chrom, [0, 1.34, zz]); P.add(torus(.28, .012, 8, 48), K.chrom, [0, 1.34, .105]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; for (const zz of [.04, .17]) P.obl(K.chrom, .005, .27, .005, [Math.sin(a) * .137, 1.34 + Math.cos(a) * .137, zz], [0, 0, -a], .002, 1); }
  });
    const L = new Bryly(); for (let i = 0; i < 4; i++) { const a = i * P2; L.add(new THREE.SphereGeometry(.12, 20, 10), mat('#3f7fa8', .25, .3, { cc: 1 }), [Math.sin(a) * .12, Math.cos(a) * .12, 0], [0, .35, -a], [.6, 1.05, .07]); } L.cyl(K.chrom, .045, .045, .06, [0, 0, .015], [P2, 0, 0], 24);
    const s = siatka(L.geo(), MB, true, false); s.position.set(x + Math.sin(yaw) * .1, 1.34, z + Math.cos(yaw) * .1); s.rotation.set(0, yaw, 0, 'YXZ'); wentylator.push(s); cien(x, z, .55, .55); };
  const apteczka = (x, y) => { G.obl(K.biel, .34, .3, .11, [x, y, z0 + .07], null, .03); G.obl(K.czerw, .18, .055, .01, [x, y, z0 + .128], null, .004, 1); G.obl(K.czerw, .055, .18, .01, [x, y, z0 + .128], null, .004, 1); };
  const gasnica = (x, z) => obiekt(x, z, 0, P => { P.add(lathe([[.001, 0], [.085, .005], [.09, .03], [.09, .42], [.07, .49], [.025, .52]], 28), K.czerw, [0, .5, 0]); P.cyl(K.czern, .025, .025, .05, [0, 1.04, 0]); P.obl(K.czern, .11, .02, .025, [.03, 1.08, 0], null, .008, 1); P.rura(K.czern, [[-.02, 1.04, 0], [-.13, 1.0, .03], [-.12, .8, .09], [-.08, .62, .1]], .012, 20, 8); P.box(K.biel, .1, .13, .004, [0, .78, .09]); }, G);
  const zegar = [];
  const zegarek = (x, y) => {
    G.add(torus(.21, .025, 12, 48), K.czerw, [x, y, z0 + .06]); G.cyl(K.czern, .21, .21, .04, [x, y, z0 + .03], [P2, 0, 0], 48);
    kartki.push(kartka('zegar', 0, 0, [x, y, z0 + .054], undefined, new THREE.CircleGeometry(.2, 48)));
    for (const [w, l, v] of [[.016, .11, 1 / 720], [.009, .165, 1 / 60]]) { const L = new Bryly(); L.obl(K.czern, w, l, .004, [0, l / 2 - .02, 0], null, .002, 1); const s = siatka(L.geo(), MB, false, false); s.position.set(x, y, z0 + .06 + v * .1); s.userData.v = v; zegar.push(s); }
  };
  const plak = (n, w, h, x, y, obr = 0) => { kartki.push(kartka(n, w, h, [x, y, z0 + .02], [0, 0, obr])); for (const s of [-1, 1]) G.cyl(K.czerw, .012, .012, .012, [x + s * (w / 2 - .04), y + h / 2 - .04, z0 + .028], [P2, 0, 0], 12); };

  /* --- neon --- */
  let neonSwiatlo = null;
  const neon = (x, y, skala) => {
    const L = { G: [[[.6, .82], [.45, 1], [.15, 1], [0, .8], [0, .2], [.15, 0], [.45, 0], [.6, .18], [.6, .46], [.32, .46]]], R: [[[0, 0], [0, 1], [.44, 1], [.6, .84], [.6, .66], [.44, .5], [0, .5]], [[.24, .5], [.6, 0]]], A: [[[0, 0], [0, .74], [.18, 1], [.42, 1], [.6, .74], [.6, 0]], [[.02, .42], [.58, .42]]], T: [[[0, 1], [.6, 1]], [[.3, .96], [.3, 0]]], C: [[[.6, .82], [.45, 1], [.15, 1], [0, .8], [0, .2], [.15, 0], [.45, 0], [.6, .18]]], Ż: [[[0, 1], [.6, 1], [0, 0], [.6, 0]], [[.27, 1.2], [.33, 1.2]]], Y: [[[0, 1], [.3, .5], [.6, 1]], [[.3, .48], [.3, 0]]], O: [[[.15, 0], [0, .2], [0, .8], [.15, 1], [.45, 1], [.6, .8], [.6, .2], [.45, 0], [.15, 0]]], N: [[[0, 0], [0, 1], [.6, 0], [.6, 1]]] };
    const wlasny = nazwa !== 'TOP GARAGE', N = new Bryly(), napis = wlasny ? '' : nazwa; let px = -(napis.length * .84 - .24) / 2;
    for (const ch of napis) {
      for (const kr of L[ch] || []) {
        const p = kr.map(([a, b]) => new THREE.Vector3((px + a) * .32 * skala, b * .42 * skala, 0)), path = new THREE.CurvePath(); let prev = p[0];
        for (let i = 1; i < p.length - 1; i++) { const a = p[i].clone().lerp(p[i - 1], Math.min(.45, .05 * skala / p[i].distanceTo(p[i - 1]))), b = p[i].clone().lerp(p[i + 1], Math.min(.45, .05 * skala / p[i].distanceTo(p[i + 1]))); path.add(new THREE.LineCurve3(prev, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); prev = b; }
        path.add(new THREE.LineCurve3(prev, p[p.length - 1])); const m = px < 0 ? K.neonR : K.neonC;
        N.add(new THREE.TubeGeometry(path, kr.length * 12, .019 * skala, 8), m); for (const e of [p[0], p[p.length - 1]]) N.kula(m, .019 * skala, [e.x, e.y, 0], null, 8);
      }
      px += .84;
    }
    if (wlasny) { /* własna nazwa: rurki z płótna, w tych samych dwóch kolorach */
      const t = plotno(1024, 176, g => { g.clearRect(0, 0, 1024, 176); const px = dopasuj(g, nazwa, 150, 960), q = g.createLinearGradient(0, 0, 1024, 0); q.addColorStop(.45, '#ff5fa6'); q.addColorStop(.55, '#59d8ff'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = q; g.shadowColor = '#ffffff55'; g.shadowBlur = 12; g.lineWidth = Math.max(4, px * .06); g.strokeText(nazwa, 512, 92); g.shadowBlur = 0; g.strokeStyle = '#ffffffb0'; g.lineWidth = Math.max(1.5, px * .02); g.strokeText(nazwa, 512, 92); });
      const s = siatka(new THREE.PlaneGeometry(3.4 * skala, .585 * skala).translate(x, y + .2 * skala, z0 + .1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), false, false); s.renderOrder = 2;
    } else { const s = siatka(N.geo(), MB, false, false); s.position.set(x, y, z0 + .12); }
    G.obl(mat('#14161b', .35, .2, { cc: .6 }), 3.6 * skala, .62 * skala, .04, [x, y + .2 * skala, z0 + .035], null, .02, 3);
    G.obl(K.czern, 3.4 * skala, .025, .05, [x, y + .04, z0 + .06], null, .008, 1); G.obl(K.czern, 3.4 * skala, .025, .05, [x, y + .36 * skala, z0 + .06], null, .008, 1);
    const pos = plotno(512, 128, g => { plama(g, 135, 64, 150, 62, '255,30,110', .8); plama(g, 370, 64, 160, 62, '20,190,255', .75); });
    const h = siatka(new THREE.PlaneGeometry(4.4 * skala, 1.5 * skala).translate(x, y + .2 * skala, z0 + .065), new THREE.MeshBasicMaterial({ map: pos, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .38 }), false, false); h.renderOrder = 1;
    neonSwiatlo = new THREE.PointLight('#ff4a90', 2.2, 6, 1.6); neonSwiatlo.position.set(x - .6, y, z0 + .8); grupa.add(neonSwiatlo);
  };

  /* --- rozstawienie --- */
  const lx = x0 + .5; // sprzęty przy lewej ścianie
  if (poziom === 1) {
    regal(-3.45, z0 + .34, 0, 1.4); stos(x0 + .48, -1.7, 4); stos(x0 + .5, -.95, 2); kacik(2.55, z0 + .42, 0);
    kartki.push(kartka('szyld', 2.3, .575, [.9, 3.05, z0 + .03], [0, 0, -.025])); plak('kalendarz', .5, .7, 2.2, 1.75, .02); plak('plakat2', .42, .59, 2.85, 1.8, -.04);
    zegarek(3.4, 2.5); wozek(-2.35, -.6, .9); butle(3.6, z0 + .25); kompresor(x0 + .5, -2.9, P2); gasnica(3.95, -1.8);
    // wiadro pod cieknącym dachem
    obiekt(-1.9, 1.7, 0, P => { P.add(lathe([[.001, 0], [.14, .005], [.18, .3], [.19, .31], [.17, .31], [.13, .02], [.001, .015]], 36), K.alu, [0, 0, 0]); P.cyl(mat('#3a4a55', .05, .6, { cc: 1 }), .155, .155, .004, [0, .2, 0], null, 36); P.add(torus(.18, .006, 6, 40, PI), K.stal, [0, .3, 0], [1.2, 0, 0]); });
    cien(-1.9, 1.7, .45, .45);
    G.cyl(K.czern, .06, .09, .02, [-1.9, H - .012, 1.7]); G.rura(K.czern, [[3.6, H, -3], [3.7, 2.8, -3.6], [4.2, 2.6, -3.9]], .02, 16, 8);
    obiekt(4.12, -.3, -P2, P => { P.add(oponaG, mat('#17181a', .8), [0, .34, 0], [0, 0, P2 - .2]); });
  } else {
    regal(x0 + .42, -2.3, P2); regal(tbx - 2.7, z0 + .34, 0, 2.1);
    if (poziom >= 3) regal(x1 - .42, -.2, -P2, 2.4);
    stos(x0 + .45, z0 + .95, 5); stos(x0 + .48, -.75, 3);
    obiekt(x0 + .45, -.05, .3, P => P.add(oponaG, mat('#17181a', .78), [0, .33, 0], [0, 0, P2 - .25]));
    // felgi na lewej ścianie i nad regałem
    obiekt(x0 + .02, 0, P2, P => { for (let i = 0; i < 3; i++) felga(P, -okZ - okW / 2 - .5 - i * .56, 2.35, [K.alu, K.chrom, K.graf][i]); for (let i = 0; i < 2; i++) felga(P, 3.55 + i * .56, 3.0, [K.graf, K.alu][i]); }, G);
    wozek(-2.25, .55, .75);
    kompresor(lx + .1, okZ + 2.35, P2);
    // prawa część tylnej ściany
    plak('zlecenia', 1.3, .95, 2.55, 1.98, 0); plak('kalendarz', .56, .79, 3.95, 1.9, -.015); zegarek(2.3, 2.85); if (poziom < 4) { plak('plakat1', .52, .73, 4.75, 2.3, .03); plak('plakat3', .5, .7, 5.5, 2.15, -.025); } plak('plakat2', .5, .7, tbx - 1.6, 2.65, .025);
    apteczka(3.5, 2.4); gasnica(3.25, z0 + .13);
    zlew(2.45, z0 + .02, 0); kacik(3.95, z0 + .42, 0); if (poziom < 4) butle(Math.min(x1 - .7, 5.3), z0 + .24);
    zuraw(poziom === 3 ? 2.45 : 3.35, -2.3, -.7);
    if (poziom !== 3) wiatrak(poziom >= 4 ? 3.3 : 3.55, poziom >= 4 ? -1.7 : -.5, -.3); else wiatrak(2.3, -3.3, -.15);
    neon(poziom === 5 ? -2.9 : -2.55, Math.min(3.42, H - 1.2), poziom === 5 ? 1.3 : 1);
    kartki.push(kartka('cennik', .9, 1.12, [x1 - .02, 2.1, 1.4], [0, -P2, 0]));
    // drabina i beczki przy prawej ścianie
    for (const [dz, m] of [[2.6, K.nieb], [3.3, K.ziel]]) { obiekt(x1 - .45, dz, 0, P => { P.add(lathe([[.001, 0], [.28, .005], [.29, .03], [.28, .06], [.28, .28], [.292, .3], [.28, .32], [.28, .6], [.292, .62], [.28, .64], [.28, .86], [.29, .89], [.265, .9], [.001, .88]], 40), m, [0, 0, 0]); P.cyl(K.stalC, .035, .035, .025, [.12, .9, .06]); }); cien(x1 - .45, dz, .65, .65); }
    // pachołki i przewód
    Z.rura(K.zolty, [[x0 + .2, 1.2, z0 + 1.2], [x0 + .5, .03, z0 + 1.4], [-2.9, .02, -2.9], [-2.5, .02, -1.7], [-1.75, .02, -1.4], [-1.55, .02, -.5], [-1.6, .25, -.2]], .014, 120, 8);
    // kreeper (leżanka) i miska na olej
    obiekt(1.95, -1.35, .5, P => { P.obl(K.czerw, .42, .05, 1.0, [0, .09, 0], null, .022); P.obl(K.czern, .3, .07, .22, [0, .14, -.35], null, .033); for (const s of [-1, 1]) for (const q of [-1, 1]) P.cyl(K.czern, .032, .032, .03, [s * .17, .034, q * .43], [0, 0, P2], 16); });
    if (pods !== 2) obiekt(.35, .9, 0, P => { P.add(lathe([[.001, .01], [.2, .012], [.24, .09], [.255, .095], [.23, .1], [.2, .025], [.001, .022]], 40), K.graf, [0, 0, 0]); P.cyl(mat('#1c1206', .05, .3, { cc: 1 }), .2, .2, .004, [0, .035, 0], null, 40); });
    cien(1.95, -1.35, .5, 1);
  }
  if (poziom >= 4) { // stanowisko diagnostyczne
    obiekt(3.6, -.5, -.6, P => { P.obl(K.graf, .6, .06, .45, [0, .12, 0], null, .02); P.obl(K.graf, .08, 1.0, .08, [0, .62, 0], null, .02); P.obl(K.graf, .56, .38, .06, [0, 1.25, 0], [-.15, 0, 0], .025); P.box(mat('#2bbbd0', .2, 0, { sw: 6 }), .48, .3, .004, [0, 1.255, .033], [-.15, 0, 0]); P.obl(K.alu, .45, .03, .22, [0, .9, .12], null, .012); });
    cien(3.6, -.5, .6, .5);
  }
  if (poziom === 5) { // salon: drewniane lamele, podest, donice, sofa
    for (let x = x0 + .3; x < x1 - .2; x += .16) if (Math.abs(x - .1) > 2.9 && x < -5.2) G.obl(K.drewno, .07, H - 1.5, .05, [x, (H - 1.5) / 2 + 1.35, z0 + .03], null, .018, 1);
    const [px, pz] = C.m[5];
    Z.add(lathe([[.001, 0], [2.6, .005], [2.62, .04], [2.58, .06], [.001, .062]], 96), mat('#1b1e23', .12, .4, { cc: 1 }), [px, -.05, pz]); G.add(torus(2.62, .014, 8, 128), K.led, [px, .02, pz], [P2, 0, 0]);
    for (const [x, z] of [[x1 - .6, z0 + .6], [x1 - .6, 5], [x0 + .7, 2.9]]) { obiekt(x, z, 0, P => { P.add(lathe([[.001, 0], [.2, .005], [.29, .55], [.3, .58], [.25, .58], [.001, .53]], 36), K.biel, [0, 0, 0]); for (let i = 0; i < 46; i++) { const a = r() * 7, q = r() * .34, y = .7 + r() * .75; P.kula(mat(r() < .5 ? '#2f6b34' : '#43863c', .6, 0, { cc: .3 }), .1, [Math.cos(a) * q, y, Math.sin(a) * q], [1.1, .3, .65], 8); } P.cyl(K.drewno, .022, .035, .9, [0, .9, 0]); }); cien(x, z, .7, .7); }
    obiekt(x1 - .75, 6.6, -P2, P => { const s = mat('#8e5a2c', .45, 0, { cc: .3 }); P.obl(s, 2.2, .3, .85, [0, .3, 0], null, .12); P.obl(s, 2.2, .6, .24, [0, .62, -.33], [-.15, 0, 0], .11); for (const q of [-1, 1]) { P.obl(s, .26, .46, .88, [q * 1.12, .46, 0], null, .12); P.obl(s, .96, .16, .66, [q * .5, .5, .08], null, .075); P.cyl(K.chrom, .03, .02, .15, [q * .95, .075, .3]); P.cyl(K.chrom, .03, .02, .15, [q * .95, .075, -.3]); } });
    cien(x1 - .75, 6.6, .9, 2.3);
  }

  if (poziom >= 4) { // poczekalnia dla klientów za szkłem
    const a = 4.9, b = Math.min(x1, 8.6) - .02, zs = z0 + 2.05, hs = 2.75, alu = mat('#1d2126', .3, .8), skora = mat('#3a3f46', .5, 0, { cc: .25 }), dab = mat('#8a6a48', .45, 0, { cc: .4 });
    const szklo = [];
    const tafla = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax), ile = Math.max(1, Math.round(L / 1.1));
      szklo.push(new THREE.PlaneGeometry(L, hs - .08).rotateY(yaw).translate((ax + bx) / 2, hs / 2, (az + bz) / 2));
      for (let i = 0; i <= ile; i++) Z.box(alu, .035, hs, .05, [ax + (bx - ax) * i / ile, hs / 2, az + (bz - az) * i / ile], [0, yaw, 0]);
      for (const y of [.03, 2.2, hs]) Z.box(alu, L, .05, .055, [(ax + bx) / 2, y, (az + bz) / 2], [0, yaw, 0]); };
    tafla(a, z0 + .03, a, zs - .95); tafla(a, zs, b, zs);
    const ms = new THREE.MeshPhysicalMaterial({ color: '#b9d4de', roughness: .06, metalness: 0, transparent: true, opacity: .1, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide });
    siatka(mergeGeometries(szklo), ms, false, false).renderOrder = 3;
    for (const x of [a + .75, a + 1.75]) obiekt(x, z0 + .65, 0, P => { P.obl(skora, .66, .16, .62, [0, .36, 0], null, .07); P.obl(skora, .66, .55, .14, [0, .68, -.28], [-.14, 0, 0], .065); for (const q of [-1, 1]) { P.obl(skora, .09, .2, .62, [q * .36, .54, 0], null, .04); for (const w of [-.24, .24]) P.cyl(K.chrom, .016, .012, .29, [q * .28, .145, w]); } });
    obiekt(a + 1.25, z0 + 1.45, 0, P => { P.obl(dab, .9, .045, .46, [0, .4, 0], null, .018); for (const q of [-1, 1]) P.obl(alu, .03, .38, .4, [q * .38, .19, 0], null, .008, 1); P.cyl(K.biel, .04, .033, .08, [.2, .465, .03], null, 20); P.box(mat('#c9c3b4', .7), .22, .012, .3, [-.18, .43, 0], [0, .3, 0]); });
    G.obl(alu, 1.25, .74, .05, [a + 1.25, 1.85, z0 + .05], null, .012); G.box(mat('#27506e', .15, 0, { sw: 6 }), 1.17, .66, .004, [a + 1.25, 1.85, z0 + .078]);
    cien(a + .75, z0 + .65, .7, .65); cien(a + 1.75, z0 + .65, .7, .65); cien(a + 1.25, z0 + 1.45, .9, .5);
  }

  /* --- gablota z trofeami: 3 półki po 8 miejsc --- */
  const gx = .78, gz = z0 + .25, POLKI = [1.91, 1.43, .95];
  const drewnoC = mat('#4a2d1a', .38, 0, { cc: .6 }), aksamit = mat('#1d2438', .95), mosiadz = mat('#b8943f', .28, 1);
  obiekt(gx, gz, 0, P => {
    P.obl(drewnoC, 1.96, .09, .48, [0, .045, -.0], null, .02); P.obl(drewnoC, 1.9, .77, .44, [0, .48, -.01], null, .025);
    for (const q of [-1, 1]) { P.obl(drewnoC, .9, .62, .02, [q * .465, .47, .215], null, .009); P.obl(drewnoC, .76, .48, .016, [q * .465, .47, .229], null, .008); P.kula(mosiadz, .022, [q * .075, .5, .25]); }
    P.obl(drewnoC, 1.98, .05, .5, [0, .88, 0], null, .016);
    for (const q of [-1, 1]) { P.obl(drewnoC, .06, 1.52, .42, [q * .93, 1.66, -.02], null, .018); for (const z of [.185]) P.cyl(mosiadz, .008, .008, 1.5, [q * .888, 1.66, z], null, 12); }
    P.box(aksamit, 1.82, 1.5, .02, [0, 1.66, -.215]);
    P.obl(drewnoC, 1.96, .1, .48, [0, 2.45, -.01], null, .025); P.obl(drewnoC, 2.02, .035, .52, [0, 2.515, -.01], null, .014); P.obl(drewnoC, 1.3, .17, .04, [0, 2.62, .17], null, .018); for (const q of [-1, 1]) P.cyl(mosiadz, .014, .018, .09, [q * .7, 2.575, .17], null, 14);
    P.box(K.led, 1.76, .012, .03, [0, 2.395, .16]);
    for (const y of [POLKI[0], POLKI[1]]) { P.obl(mat('#2a333a', .1, .6, { cc: 1 }), 1.82, .022, .37, [0, y - .012, -.02], null, .008); P.box(K.led, 1.76, .007, .008, [0, y - .028, .158]); }
  }, G);
  cien(gx, gz, 2.05, .6);
  const szyldG = plotno(512, 72, (g, w, h) => { g.fillStyle = '#241509'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a44a'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f0d27a'; g.textAlign = 'center'; g.font = 'bold 46px "Barlow Condensed",sans-serif'; g.fillText('GABLOTA CHWAŁY', w / 2, 53); });
  siatka(new THREE.PlaneGeometry(1.2, .14).translate(gx, 2.62, gz + .192), new THREE.MeshStandardMaterial({ map: szyldG, emissive: '#ffffff', emissiveMap: szyldG, emissiveIntensity: .35 }));
  const poswiata = plotno(16, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(.7, '#222'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  siatka(mergeGeometries([[2.39, .46], [1.88, .45], [1.4, .45]].map(([y, h]) => new THREE.PlaneGeometry(1.8, h).translate(gx, y - h / 2, gz - .2))), new THREE.MeshBasicMaterial({ map: poswiata, color: '#ffd9a0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .16 }), false, false);
  const szybaG = new THREE.PlaneGeometry(1.82, 1.52).translate(gx, 1.66, gz + .2);
  { const sz = siatka(szybaG, new THREE.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: .35, metalness: 0, transparent: true, opacity: .06, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: 1.8, depthWrite: false }), false, false); sz.renderOrder = 3; }
  const mTrof = materialBryl(uEm, { envMapIntensity: 2.6, clearcoatRoughness: .05 });
  const METAL = { zloto: mat('#f0bc4c', .2, 1), srebro: mat('#dde2e8', .18, 1), braz: mat('#b4703c', .27, 1) };
  const podpisyC = document.createElement('canvas'); podpisyC.width = 1024; podpisyC.height = 512; const podpisyT = new THREE.CanvasTexture(podpisyC); podpisyT.colorSpace = THREE.SRGBColorSpace; podpisyT.anisotropy = 8;
  const mPod = new THREE.MeshStandardMaterial({ map: podpisyT, roughness: .45, metalness: .2, emissive: '#ffffff', emissiveMap: podpisyT, emissiveIntensity: .22, transparent: true, depthWrite: false });
  const trofea = new THREE.Mesh(new THREE.BufferGeometry(), mTrof), podpisy = new THREE.Mesh(new THREE.BufferGeometry(), mPod); trofea.receiveShadow = true; podpisy.renderOrder = 2; grupa.add(trofea, podpisy);
  const trofeum = (T, rodzaj, m) => { // w układzie lokalnym: podstawa na y = 0
    T.obl(drewnoC, .12, .035, .1, [0, .0175, 0], null, .008); T.obl(mosiadz, .07, .016, .004, [0, .018, .052], null, .002);
    if (rodzaj === 'puchar') {
      T.add(lathe([[.001, .035], [.045, .037], [.038, .05], [.012, .065], [.009, .1], [.018, .112], [.009, .124], [.022, .14], [.052, .17], [.064, .22], [.068, .262], [.072, .268], [.064, .27], [.058, .225], [.046, .18], [.001, .15]], 34), m, [0, 0, 0]);
      for (const q of [-1, 1]) T.rura(m, [[q * .062, .248, 0], [q * .098, .245, 0], [q * .1, .205, 0], [q * .072, .175, 0], [q * .048, .17, 0]], .0065, 18, 8);
    } else if (rodzaj === 'medal') {
      T.rura(K.stal, [[-.045, .035, -.02], [-.045, .2, -.02], [0, .215, -.02], [.045, .2, -.02], [.045, .035, -.02]], .004, 20, 6);
      for (const q of [-1, 1]) T.box(mat(q > 0 ? '#c22a22' : '#e9e6dc', .7), .024, .105, .004, [q * .018, .16, -.008], [0, 0, q * .34]);
      T.cyl(m, .052, .052, .011, [0, .085, .002], [P2, 0, 0], 36); T.add(torus(.044, .006, 10, 40), m, [0, .085, .008]); T.add(torus(.02, .005, 10, 30), m, [0, .085, .009]); T.kula(m, .009, [0, .085, .009], [1, 1, .6]);
    } else if (rodzaj === 'klucz') {
      T.add(lathe([[.001, .035], [.026, .037], [.012, .055], [.001, .057]], 20), m, [0, 0, 0]); T.obl(m, .024, .17, .012, [0, .14, 0], [0, 0, -.12], .005);
      T.add(torus(.028, .011, 12, 34, PI * 1.45), m, [.013, .252, 0], [0, 0, P2 + PI * .28 - .12]); T.add(torus(.022, .009, 12, 30), m, [-.011, .058, 0]);
    } else { // statuetka: mechanik z kołem uniesionym nad głową
      T.cyl(m, .038, .044, .022, [0, .046, 0], null, 28);
      for (const q of [-1, 1]) { kapsula(T, m, [q * .022, .062, 0], [q * .012, .13, 0], .0105); kapsula(T, m, [q * .022, .178, 0], [q * .045, .215, 0], .0075); kapsula(T, m, [q * .045, .215, 0], [q * .032, .255, 0], .007); }
      T.add(lathe([[.001, .122], [.019, .13], [.017, .15], [.027, .178], [.012, .192], [.001, .194]], 20), m, [0, 0, 0]); T.kula(m, .017, [0, .212, 0]); T.add(torus(.033, .011, 12, 34), m, [0, .278, 0]); T.cyl(m, .006, .006, .06, [0, .278, 0], [0, 0, P2], 8);
    }
  };
  const gablota = {
    kamera: { poz: [gx, 1.72, gz + 1.9], cel: [gx, 1.55, gz], fov: 48 },
    ustaw(lista = []) {
      const L = lista.slice(0, 24), T = new Bryly(), g = podpisyC.getContext('2d'), kart = []; g.clearRect(0, 0, 1024, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
      const kafel = (i, w, h, pos, rysuj) => { const x = (i % 4) * 256, y = (i / 4 | 0) * 72; g.save(); g.translate(x, y); rysuj(); g.restore(); const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (x + 2 + uv.getX(k) * 252) / 1024, 1 - (y + 70 - uv.getY(k) * 68) / 512); q.translate(...pos); kart.push(q); };
      L.forEach((t, i) => {
        const x = gx - .77 + (i % 8) * .22, y = POLKI[i / 8 | 0], P = new Bryly(); trofeum(P, t.rodzaj, METAL[t.kolor] || METAL.zloto);
        const b = T.p.length / 3; for (let k = 0; k < P.p.length; k += 3) { T.p.push(P.p[k] * 1.15 + x, P.p[k + 1] * 1.15 + y, P.p[k + 2] * 1.15 + gz - .04); T.n.push(P.n[k], P.n[k + 1], P.n[k + 2]); } for (const q of ['c', 'a', 's']) for (const v of P[q]) T[q].push(v); for (const k of P.i) T.i.push(b + k);
        kafel(i, .205, .058, [x, y + .031, gz + .155], () => { g.fillStyle = '#d8b45a'; g.beginPath(); g.roundRect(4, 4, 248, 64, 8); g.fill(); g.fillStyle = '#20150a'; const s = String(t.n || ''); g.font = 'bold 30px "Barlow Condensed",sans-serif'; const sl = s.split(' '); let a = s, c = ''; if (g.measureText(s).width > 236 && sl.length > 1) { let k = Math.ceil(sl.length / 2); a = sl.slice(0, k).join(' '); c = sl.slice(k).join(' '); } if (c) { g.fillText(a, 128, 22, 236); g.fillText(c, 128, 52, 236); } else g.fillText(a, 128, 37, 236); });
      });
      POLKI.forEach((y, p) => {
        if (L.length > p * 8) return; const i = 24 + p; // pusta półka: kurz i karteczka
        kafel(i, .44, .12, [gx, y + .072, gz + .08], () => { g.fillStyle = '#f2ead2'; g.fillRect(6, 4, 244, 64); g.fillStyle = 'rgba(190,170,110,.6)'; g.fillRect(100, 0, 56, 14); g.fillStyle = '#3b3226'; g.font = 'italic bold 30px "Barlow Condensed",sans-serif'; g.fillText('Tu będą puchary', 128, 40); });
        for (let k = 0; k < 150; k++) { const a = Math.sin(k * 91.7 + p) * .5 + .5, b_ = Math.sin(k * 47.3 + p * 3) * .5 + .5; T.kula(mat('#9d978a', 1), .0025 + (k % 5) * .0008, [gx - .86 + ((k * .618 + a * .1) % 1) * 1.72, y + .001, gz - .18 + b_ * .3], [1.6, .25, 1.3], 5); }
      });
      trofea.geometry.dispose(); trofea.geometry = T.geo() || new THREE.BufferGeometry(); trofea.visible = !!T.i.length;
      podpisy.geometry.dispose(); podpisy.geometry = mergeGeometries(kart) || new THREE.BufferGeometry(); podpisy.visible = kart.length > 0; podpisyT.needsUpdate = true;
    },
  };
  gablota.ustaw([]);

  /* --- kable, przedłużacz, bęben z wężem --- */
  if (poziom > 1) {
    const kz = z0 + .045;
    G.rura(K.czern, [[x0 + .4, H - .18, kz], [-2.4, H - .5, kz], [-1.2, H - .2, kz], [.3, H - .55, kz], [1.4, H - .3, kz], [2.9, 2.75, kz], [3.0, 1.55, kz]], .011, 90, 6);
    G.obl(K.biel, .16, .1, .05, [3.0, 1.5, kz], null, .015); G.rura(K.pomar, [[2.98, 1.46, kz + .02], [2.9, .9, z0 + .2], [3.0, .03, z0 + .9], [2.6, .02, -2.6], [3.0, .02, -1.5], [2.35, .02, -1.0], [2.1, .03, -1.3]], .011, 90, 6);
    obiekt(x1 - .06, -2.4, -P2, P => { for (const q of [.02, .07]) P.add(torus(.24, .018, 10, 44), K.czerw, [0, 1.9, q]); for (let i = 0; i < 6; i++) P.add(torus(.17 - i * .006, .014, 8, 40), K.czern, [0, 1.9, .03 + i * .007]); P.cyl(K.stalC, .05, .05, .11, [0, 1.9, .05], [P2, 0, 0], 20); P.rura(K.czern, [[.16, 1.86, .06], [.24, 1.4, .1], [.12, 1.05, .12], [.14, .85, .12]], .014, 30, 8); P.obl(K.alu, .05, .16, .05, [.14, .8, .12], null, .015); }, G);
  }

  /* --- poświata świetlówek --- */
  { const pts = []; for (const [x, y_, z] of poziom === 1 ? [[-.3, H - .66, -1.6], [2.4, H - .66, 1.6]] : rzedy.flatMap(([x, z]) => poziom >= 4 ? [-.8, 0, .8].map(d => [x, H - .4, z + d]) : [-.45, 0, .45].map(d => [x + d, H - .45, z]))) pts.push(x, y_, z);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const t = plotno(64, 64, c => plama(c, 32, 32, 32, 32, '255,255,255', 1)); const h = new THREE.Points(g, new THREE.PointsMaterial({ map: t, color: poziom === 1 ? '#ffd2a0' : '#dde8ff', size: poziom === 1 ? 1.1 : .75, transparent: true, opacity: poziom === 1 ? .35 : .13, blending: THREE.AdditiveBlending, depthWrite: false })); h.renderOrder = 5; grupa.add(h); }

  /* --- podnośniki dwukolumnowe --- */
  const slup = K[poziom === 1 ? 'nieb' : poziom === 5 ? 'graf' : 'czerw'], PX = 1.46;
  const kolumny = (mx, mz) => {
    obiekt(mx, mz, 0, P => {
      for (const s of [-1, 1]) {
        P.obl(K.stalC, .5, .025, .64, [s * PX, .013, 0], null, .008, 1); for (const a of [-1, 1]) for (const b of [-1, 1]) P.cyl(K.stal, .022, .022, .03, [s * PX + a * .19, .035, b * .26], null, 6);
        P.obl(slup, .2, 2.95, .26, [s * PX, 1.5, 0], null, .045); for (const b of [-1, 1]) P.obl(slup, .045, 2.9, .045, [s * (PX - .11), 1.49, b * .11], null, .012, 2);
        P.box(K.czern, .012, 2.75, .14, [s * (PX - .102), 1.48, 0]); P.cyl(K.chrom, .018, .018, 2.7, [s * (PX - .1), 1.46, 0], null, 12);
        P.obl(K.graf, .25, .13, .31, [s * PX, 3.04, 0], null, .045); P.obl(K.zolty, .205, .24, .265, [s * PX, .17, 0], null, .02, 2);
      }
      P.obl(K.graf, .2, .34, .17, [PX + .02, 1.15, -.22], null, .04); P.cyl(K.stalC, .07, .07, .26, [PX + .02, .82, -.22], null, 20); P.cyl(K.czerw, .025, .025, .03, [PX + .02, 1.24, -.128], [P2, 0, 0], 16); P.kula(K.dioda, .012, [PX + .07, 1.1, -.135]);
      P.obl(K.graf, 2 * PX - .5, .02, .16, [0, .012, 0], null, .008, 1); P.obl(K.zolty, 2 * PX - .5, .022, .03, [0, .014, .075], null, .008, 1);
      P.rura(K.czern, [[PX, .9, -.22], [PX - .05, .2, -.2], [PX - .3, .05, -.09], [0, .04, -.05], [-PX + .3, .05, -.09], [-PX + .05, .2, -.14]], .012, 60, 8);
    });
    for (const s of [-1, 1]) cien(mx + s * PX, mz, .55, .7);
  };
  const ramiona = (P) => {
    for (const s of [-1, 1]) {
      P.obl(K.zolty, .17, .34, .36, [s * (PX - .18), .235, 0], null, .035); P.obl(K.graf, .05, .4, .3, [s * (PX - .1), .26, 0], null, .012, 1);
      for (const q of [-1, 1]) {
        const a = [s * (PX - .22), .085, q * .09], b = [s * .73, .085, q * .87], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
        P.obl(K.zolty, .1, .065, l * .62, [a[0] + dx * .31, .082, a[2] + dz * .31], [0, ry, 0], .016, 2);
        P.obl(K.stalC, .074, .046, l * .5, [a[0] + dx * .74, .082, a[2] + dz * .74], [0, ry, 0], .012, 2);
        P.cyl(K.stalC, .06, .06, .09, [a[0], .085, a[2]], null, 24); P.cyl(K.stal, .055, .065, .04, [b[0], .09, b[2]], null, 24); P.cyl(K.guma, .068, .068, .034, [b[0], .123, b[2]], null, 28);
      }
    }
  };
  if (poziom >= 3) { kolumny(C.m[1][0], C.m[1][1]); obiekt(C.m[1][0], C.m[1][1], 0, ramiona); }

  /* --- pod auto na stanowisku gracza: 0 lewarek, 1 najazdy, 2 kanał, 3 dwukolumnowy, 4 nożycowy --- */
  const [mx, mz] = C.m[0], ruchome = [] /* ukrywane przy zdjęciu otoczenia */;
  const czesc = (f, x = 0, y = 0, z = 0, rodzic = grupa) => { const P = new Bryly(); f(P); const m = new THREE.Mesh(P.geo(), MB); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); rodzic.add(m); return m; };
  const ruchPods = new THREE.Group(); ruchPods.position.set(mx, 0, mz); grupa.add(ruchPods); ruchome.push(ruchPods);
  let ustawPods = () => {};
  const lewarek = (lx, lz) => { // lewarek rombowy: cztery ramiona, śruba i siodło pod progiem
    const ram4 = [0, 1, 2, 3].map(() => czesc(P => { P.obl(K.czerw, .07, .045, .26, [0, 0, 0], null, .014, 2); for (const e of [-1, 1]) P.cyl(K.stalC, .018, .018, .085, [0, 0, e * .12], [0, 0, P2], 12); }, lx, 0, lz, ruchPods));
    const siodlo = czesc(P => { P.obl(K.graf, .14, .04, .1, [0, 0, 0], null, .012, 1); P.obl(K.guma, .11, .018, .07, [0, .028, 0], null, .006, 1); }, lx, .2, lz, ruchPods);
    const sruba = czesc(P => { P.cyl(K.stal, .011, .011, .48, [0, 0, 0], [P2, 0, 0], 10); P.add(torus(.035, .007, 8, 20), K.stalC, [0, 0, .27], [0, P2, 0]); }, lx, .1, lz, ruchPods);
    obiekt(mx + lx, mz + lz, 0, P => P.obl(K.graf, .2, .03, .42, [0, .015, 0], null, .008, 1));
    return y => { const hg = .17 + y, pol = (hg - .05) / 2, dz = Math.sqrt(Math.max(.0025, .0576 - Math.min(.23, pol) ** 2));
      siodlo.position.y = hg; sruba.position.y = .04 + pol; sruba.scale.z = dz / .2;
      ram4.forEach((m, i) => { const gora = i > 1 ? 1 : 0, bok = i % 2 ? 1 : -1; m.position.set(lx, .04 + pol * (gora ? 1.5 : .5), lz + bok * dz / 2); m.rotation.x = Math.atan2(pol * (gora ? -1 : 1) * -bok * -1, dz); m.scale.z = Math.hypot(pol, dz) / .24; }); };
  };
  if (pods === 0) {
    const a = lewarek(.8, .15), b_ = lewarek(-.8, .15); ustawPods = y => { a(y); b_(y); };
    obiekt(mx + 1.3, mz - .35, .18, P => { const t = mat('#96734a', .95); P.box(t, .66, .012, 1.3, [0, .008, 0]); P.box(mat('#7d5f3c', .95), .66, .013, .02, [0, .009, .24]); P.box(mat('#b99a6a', .9), .07, .014, 1.3, [.08, .009, 0]); P.box(t, .3, .01, .5, [-.44, .006, .5], [0, .35, 0]); }, G);
    obiekt(mx + 1.35, mz + .65, .5, P => { P.rura(K.stal, [[-.2, .02, 0], [.18, .02, 0], [.21, .07, 0]], .012, 16, 8); P.cyl(K.stalC, .02, .02, .06, [-.2, .03, 0], null, 6); }, G);
  } else if (pods === 1) {
    const a = lewarek(.8, -.85), b_ = lewarek(-.8, -.85); ustawPods = y => { a(y + .02); b_(y + .02); };
    const stal = mat('#8f2a22', .42, .55, { cc: .4 }), kat = Math.atan2(.2, .55);
    for (const s_ of [-1, 1]) {
      obiekt(mx + s_ * .77, mz, 0, P => {
        P.obl(stal, .36, .035, .6, [0, .1, .78], [-kat, 0, 0], .01, 1); P.obl(stal, .36, .035, .62, [0, .192, 1.34], null, .01, 1); P.obl(stal, .36, .09, .045, [0, .245, 1.66], null, .016, 2);
        for (const q of [-.165, .165]) { P.obl(stal, .03, .05, .58, [q, .12, .78], [-kat, 0, 0], .008, 1); P.obl(stal, .03, .05, .62, [q, .215, 1.34], null, .008, 1); }
        for (const z of [1.12, 1.56]) { P.obl(stal, .32, .17, .03, [0, .095, z], null, .006, 1); P.obl(K.graf, .36, .014, .09, [0, .008, z], null, .004, 1); }
        for (let i = 0; i < 6; i++) P.cyl(K.stal, .008, .008, .3, [0, .03 + i * .034 + .002, .56 + i * .093], [0, 0, P2], 8);
      });
      cien(mx + s_ * .77, mz + 1.2, .45, 1.2);
    }
  } else if (pods === 2) {
    const beton = mat('#63655f', .88), ciemny = mat('#3b3e3e', .9), lampka = mat('#dfe8ee', .3, 0, { sw: 6 }), w = .45, l = 1.75, gl_ = 1.45;
    obiekt(mx, mz, 0, P => {
      for (const s_ of [-1, 1]) {
        P.box(beton, .08, gl_, 2 * l + .16, [s_ * (w + .04), -gl_ / 2, 0]); P.box(beton, 2 * w, gl_, .08, [0, -gl_ / 2, s_ * (l + .04)]);
        P.box(ciemny, .012, .14, .5, [s_ * (w - .004), -.34, -.7]); P.box(ciemny, .012, .14, .5, [s_ * (w - .004), -.34, .7]); // wnęki z lampami
        for (const z of [-.7, .7]) { P.box(lampka, .012, .07, .42, [s_ * (w - .012), -.34, z]); for (const d of [-.1, 0, .1]) P.box(K.stal, .01, .09, .012, [s_ * (w - .02), -.34, z + d]); }
        for (let y = -.55; y > -gl_; y -= .3) P.box(ciemny, .004, .008, 2 * l, [s_ * (w - .001), y, 0]); for (let z = -l + .4; z < l; z += .45) P.box(ciemny, .004, gl_, .008, [s_ * (w - .001), -gl_ / 2, z]); // fugi
        P.obl(K.zolty, .07, .022, 2 * l + .14, [s_ * (w + .035), .006, 0], null, .006, 1); P.obl(K.zolty, 2 * w, .022, .07, [0, .006, s_ * (l + .035)], null, .006, 1);
        for (let z = -l + .1; z < l; z += .26) P.box(K.czern, .072, .002, .11, [s_ * (w + .035), .0185, z], [0, .7, 0]);
        P.cyl(K.stalC, .02, .02, gl_ + .1, [s_ * .19, -gl_ / 2 + .05, -l + .1], null, 10); P.rura(K.stalC, [[s_ * .19, .05, -l + .1], [s_ * .19, .22, -l + .06], [s_ * .19, .03, -l - .06]], .02, 14, 8);
      }
      P.box(ciemny, 2 * w, .06, 2 * l, [0, -gl_ - .03, 0]); for (let z = -l + .08; z < l; z += .13) P.box(K.drewno, 2 * w - .06, .03, .09, [0, -gl_ + .03, z]);
      for (let y = -gl_ + .25; y < -.05; y += .27) P.cyl(K.stalC, .014, .014, .38, [0, y, -l + .1], [0, 0, P2], 8); // drabinka
      for (let i = 0; i < 4; i++) P.obl(mat(i % 2 ? '#7a5a38' : '#8a6842', .85), 2 * w + .22, .045, .17, [(i % 2) * .03, .022, l - .1 - i * .18], [0, (i - 1.5) * .012, 0], .008, 1); // deski
      P.obl(K.nieb, .2, .1, .34, [.28, -gl_ + .1, .9], null, .02, 2); P.cyl(K.graf, .16, .13, .07, [-.18, -gl_ + .08, .35], null, 24);
    });
    const lp = new THREE.PointLight('#fff3e6', .55, 3.4, 1.6); lp.position.set(mx, -.7, mz + .2); grupa.add(lp);
  } else if (pods === 3) {
    kolumny(mx, mz); const P = new Bryly(); ramiona(P); const m = new THREE.Mesh(P.geo(), MB); m.castShadow = m.receiveShadow = true; ruchPods.add(m); ustawPods = y => { m.position.y = y; };
  } else {
    const kol = mat('#c9641a', .38, .4, { cc: .7 }), pl = new THREE.Group(); ruchPods.add(pl); const nozyce = [];
    for (const s_ of [-1, 1]) {
      czesc(P => {
        P.obl(kol, .58, .09, 4.1, [0, -.028, 0], null, .016, 2); P.box(mat('#2a2d31', .6, .5), .46, .006, 3.95, [0, .02, 0]);
        for (let z = -1.85; z < 1.9; z += .16) P.cyl(K.stal, .006, .006, .42, [0, .022, z], [0, 0, P2], 6);
        for (const e of [-1, 1]) { P.obl(mat('#3a3e44', .45, .6), .56, .03, .42, [0, -.012, e * 2.24], [e * .09, 0, 0], .008, 1); P.obl(K.zolty, .585, .03, .06, [0, -.02, e * 2.04], null, .006, 1); }
      }, s_ * .72, 0, 0, pl);
      for (const d of [-1, 1]) { const m = czesc(P => { P.obl(K.graf, .07, .09, 1.85, [0, 0, 0], null, .025, 2); for (const e of [-1, 0, 1]) P.cyl(K.chrom, .03, .03, .11, [0, 0, e * .9], [0, 0, P2], 14); }, s_ * .72 + d * .1, 0, 0, ruchPods); nozyce.push({ m, d }); }
      obiekt(mx + s_ * .72, mz, 0, P => { for (const z of [-.9, .9]) P.obl(K.graf, .46, .02, .3, [0, .01, z], null, .006, 1); });
      cien(mx + s_ * .72, mz, .65, 4.2);
    }
    const tloki = [-1, 1].map(s_ => czesc(P => P.cyl(K.chrom, .045, .045, 1, [0, .5, 0], null, 16), s_ * .72, 0, .15, ruchPods));
    obiekt(mx + 1.5, mz + 1.7, -.4, P => { P.obl(K.graf, .2, .9, .16, [0, .45, 0], null, .03); P.obl(K.szary, .24, .22, .2, [0, 1.0, 0], null, .03); P.cyl(K.czerw, .03, .03, .03, [0, 1.02, .11], [P2, 0, 0], 16); P.kula(K.dioda, .012, [.07, 1.05, .105]); });
    ustawPods = y => { pl.position.y = y; const a = Math.asin(Math.min(1, Math.max(.015, y - .06) / 1.8)); for (const { m, d } of nozyce) { m.position.y = Math.max(.05, (y - .06) / 2); m.rotation.x = d * a; } for (const t of tloki) { t.scale.y = Math.max(.02, y - .09); t.visible = y > .12; } };
    ustawPods(0);
  }
  const maxY = [.35, .28, 0, 1.6, 1.7][pods];
  const kam = [[[1.9, .22, 1.6], [0, .24, 0]], [[1.85, .24, 2.6], [.1, .28, .5]], [[0, -.48, -1.15], [0, .12, .55]], [[2.7, .6, 2.3], [0, 1.6, 0]], [[2.8, .5, 2.4], [0, 1.65, 0]]][pods];
  const przes = ([x, y, z]) => [x + mx, y, z + mz];
  const podnosnik = {
    typ: pods, max: maxY, y: 0, przechyl: pods === 1 ? Math.atan(.2 / 2.65) : 0, wys: pods === 1 ? .1 : 0,
    podSpod: { pos: przes(kam[0]), cel: przes(kam[1]) },
    ustaw(y) { this.y = Math.max(0, Math.min(maxY, y)); ustawPods(this.y); },
  };
  podnosnik.ustaw(0);

  /* --- brama segmentowa --- */
  const N = 6, ph = bh / N, gp = []; { const p0 = new THREE.PlaneGeometry(bw, ph - .012).rotateY(PI); gp.push(p0);
    for (const s of [-.27, 0, .27]) gp.push(new THREE.CylinderGeometry(.025, .025, bw - .14, 10, 1, true, PI / 2, PI).rotateZ(P2).rotateY(0).translate(0, s * ph, .004)); }
  const brG = mergeGeometries(gp), brama_ = new THREE.InstancedMesh(brG, new THREE.MeshStandardMaterial({ color: ['', '#5d6b5a', '#9aa3a8', '#9aa3a8', '#d5d9da', '#2d3137'][poziom], roughness: .42, metalness: .55, side: THREE.DoubleSide, envMapIntensity: .7 }), N); brama_.frustumCulled = false; brama_.receiveShadow = true; grupa.add(brama_);
  brama_.material.side = THREE.FrontSide;
  for (const s of [-1, 1]) G.obl(K.stalC, .09, bh, .07, [s * (bw / 2 + .045), bh / 2, z1 - .035], null, .015, 1);
  const dzien = plotno(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb8e8'); gr.addColorStop(.5, '#dfeaf4'); gr.addColorStop(.62, '#80817c'); gr.addColorStop(1, '#5e5e5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) plama(g, r() * w, h * .56 + r() * 8, 10 + r() * 25, 8 + r() * 20, '60,75,45', .85); });
  const dwor = siatka(new THREE.PlaneGeometry(bw + .6, bh + .2).rotateY(PI).translate(0, bh / 2, z1 + .5), new THREE.MeshBasicMaterial({ map: dzien, color: new THREE.Color(1.45, 1.46, 1.48) }), false, false); dwor.visible = false;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), jed = new THREE.Vector3(1, 1, 1), os = new THREE.Vector3(1, 0, 0);
  let otw = 0;
  const brama = t => {
    otw = Math.max(0, Math.min(1, t)); dwor.visible = otw > .005;
    const R = .28, prosto = bh - R, luk = R * P2;
    for (let i = 0; i < N; i++) {
      const s = (i + .5) * ph + otw * (bh - .15); let y, z, a;
      if (s < prosto) { y = s; z = z1 - .02; a = 0; } else if (s < prosto + luk) { a = (s - prosto) / R; y = prosto + Math.sin(a) * R; z = z1 - .02 - (1 - Math.cos(a)) * R; } else { a = P2; y = bh; z = z1 - .02 - R - (s - prosto - luk); }
      brama_.setMatrixAt(i, M4.compose(V.set(0, y, z), Q.setFromAxisAngle(os, -a), jed));
    }
    brama_.instanceMatrix.needsUpdate = true; if (cieplo) cieplo.intensity = .3 + otw * 1.5;
  };

  /* --- światła --- */
  const hemi = new THREE.HemisphereLight(poziom === 1 ? '#aab8cc' : '#eef3fa', poziom === 1 ? '#2a2724' : '#4c4c4e', [0, .34, .4, .4, .36, .32][poziom]); grupa.add(hemi);
  const slonce = new THREE.DirectionalLight(poziom === 1 ? '#eef2fa' : '#fff6ee', [0, 1.15, 1.9, 1.9, 1.75, 1.6][poziom]); // ok. 5500 K
  slonce.position.set(cx + 2.6, 9, cz + 4); slonce.target.position.set(cx, 0, cz); grupa.add(slonce, slonce.target);
  if (jakosc > 0) {
    slonce.castShadow = true; const s = slonce.shadow, a = Math.max(W, D) * .58; s.mapSize.setScalar(jakosc > 1 ? 2048 : 1024); Object.assign(s.camera, { left: -a, right: a, top: a, bottom: -a, near: 2, far: 22 }); s.bias = -.0004; s.normalBias = .025; s.radius = 5;
  }
  var cieplo = new THREE.DirectionalLight('#dfe8f5', .3); // wypełnienie od bramy cieplo.position.set(cx + 2, 2.6, z1 + 4); cieplo.target.position.set(cx - 2, .5, cz - 2); grupa.add(cieplo, cieplo.target);
  const okno = new THREE.PointLight('#e6eeff', poziom === 1 ? 3.5 : 3, 8, 1.7); okno.position.set(x0 + .7, okY, okZ); grupa.add(okno);
  const zar = []; if (poziom === 1) for (const [x, z] of [[-.3, -1.6], [2.4, 1.6]]) { const p = new THREE.PointLight('#ffe0c0', x < 0 ? 8 : 6, 11, 1.5); p.position.set(x, H - .75, z); grupa.add(p); zar.push(p); }
  const blysk = new THREE.PointLight('#ffa040', 0, 5, 2); grupa.add(blysk);
  brama(0);

  /* --- skleić i dodać --- */
  siatka(Z.geo(), MB, true); siatka(G.geo(), MB, false);
  const atl = atlas(r, nazwa); siatka(mergeGeometries(kartki), new THREE.MeshStandardMaterial({ map: atl, roughness: .65, envMapIntensity: .3, emissive: '#ffffff', emissiveMap: atl, emissiveIntensity: .06, polygonOffset: true, polygonOffsetFactor: -1 }));
  const plamka = plotno(128, 128, g => { g.filter = 'blur(10px)'; g.fillStyle = 'rgba(0,0,0,.85)'; g.beginPath(); g.roundRect(22, 22, 84, 84, 22); g.fill(); });
  const dek = siatka(mergeGeometries(cienie), new THREE.MeshBasicMaterial({ map: plamka, transparent: true, depthWrite: false, opacity: .72, polygonOffset: true, polygonOffsetFactor: -2 }), false, false); dek.renderOrder = -1;

  /* --- smuga światła z okna i kurz --- */
  const smugaT = plotno(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const bok = g.createLinearGradient(0, 0, w, 0); bok.addColorStop(0, 'rgba(0,0,0,0)'); bok.addColorStop(.3, '#000'); bok.addColorStop(.7, '#000'); bok.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bok; g.fillRect(0, 0, w, h); });
  const smugi = [], dl = 3.0;
  for (let i = 0; i < 4; i++) {
    const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position, zz = okZ - okW / 2 + .3 + i * okW / 4, y = okY + (i % 2 ? .35 : -.2);
    const rogi = [[x0 + .05, y + .2, zz], [x0 + .05, y + .2, zz + .5], [x0 + dl, .02, zz + .5], [x0 + dl, .02, zz + 1.3]]; rogi.forEach((q, j) => p.setXYZ(j, ...q)); smugi.push(g);
  }
  const mS = new THREE.MeshBasicMaterial({ map: smugaT, color: '#e8efff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: poziom === 1 ? .1 : .085 });
  const smuga = siatka(mergeGeometries(smugi), mS, false, false); smuga.renderOrder = 4;
  const nk = jakosc > 1 ? 500 : jakosc ? 200 : 0, kp = new Float32Array(nk * 3), kb = [];
  for (let i = 0; i < nk; i++) { const t = r(), x = x0 + .1 + t * (dl - .2), y = (okY + .3) * (1 - t) + (r() - .5) * 1.1, z = okZ - okW / 2 + r() * okW + t * .7; kb.push([x, Math.max(.05, y), z, r() * 7]); kp.set(kb[i].slice(0, 3), i * 3); }
  const kurzG = new THREE.BufferGeometry(); kurzG.setAttribute('position', new THREE.BufferAttribute(kp, 3));
  const kurz = new THREE.Points(kurzG, new THREE.PointsMaterial({ color: '#e9eef5', size: .008, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); grupa.add(kurz);

  /* --- krople (poziom 1) --- */
  let kropla = null; if (poziom === 1) { const g = new THREE.SphereGeometry(.014, 10, 8).scale(1, 2.2, 1); kropla = siatka(g, new THREE.MeshStandardMaterial({ color: '#bcd8e8', roughness: .05, metalness: .6, emissive: '#203040' }), false, false); kropla.position.set(-1.9, H, 1.7); }

  /* --- postacie --- */
  const mPost = materialBryl(uEm, { envMapIntensity: .55 });
  const gest = [2, 1.65, 1.42][jakosc]; // gęstość siatek postaci
  const mt = mietek(mPost, gest), az = azor(mPost, gest);
  const mpos = [2.2, .95], apos = [2.15, 1.95];
  mt.s.position.set(mpos[0], 0, mpos[1]); mt.s.rotation.y = .7; mt.s.scale.setScalar(.93); az.s.position.set(apos[0], 0, apos[1]); az.s.rotation.y = .85; az.s.scale.setScalar(.92);
  grupa.add(mt.s, az.s);
  const plamkaRuch = (x, z, sx, sz) => { const s = siatka(new THREE.PlaneGeometry(sx, sz).rotateX(-P2), dek.material, false, false); s.position.set(x, .008, z); s.renderOrder = -1; };
  plamkaRuch(mpos[0], mpos[1], .7, .6); plamkaRuch(apos[0], apos[1], .5, .85);

  let tM = 0, aM = null, czasM = 0, auto = 7;
  const CZAS = { pije: 3, macha: 2.6, mlotek: 3.2, klaszcze: 2.4, taniec: 3.6, lapie: 2.8, zalamka: 5.5 };
  /* wiadro dnem do góry: siada na nim, gdy straci wiarę w ludzi */
  const wiad = siatka(new THREE.CylinderGeometry(.13, .175, .36, 28).translate(0, .18, 0), new THREE.MeshStandardMaterial({ color: '#8d979d', roughness: .38, metalness: .85 }), true, true); wiad.position.set(mpos[0] - .06, 0, mpos[1] - .07); wiad.visible = false; grupa.add(wiad);
  const mietekO = { obiekt: mt.s, akcja(n) { if (!CZAS[n]) return; aM = n; czasM = 0; } };
  const hau = new THREE.Sprite(new THREE.SpriteMaterial({ map: plotno(256, 128, g => { g.fillStyle = '#fffbe8'; g.strokeStyle = '#2a1c10'; g.lineWidth = 7; g.beginPath(); g.roundRect(8, 8, 240, 96, 40); g.fill(); g.stroke(); g.fillStyle = '#2a1c10'; g.font = 'bold 66px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('HAU!', 128, 80); }), depthWrite: false }));
  hau.scale.set(.42, .21, 1); hau.position.set(apos[0] + .25, 1.0, apos[1] + .3); hau.visible = false; grupa.add(hau);
  let aA = 'merda', czasA = 0, sen = 0;
  const azorO = { obiekt: az.s, akcja(n = 'szczeka') { if (['merda', 'spi', 'szczeka'].includes(n)) { aA = n; czasA = 0; } } };

  const czastki = new Czastki(grupa, jakosc ? 500 : 200); czastki.p.visible = true;

  const mlotekDz = v => 1 - Math.pow(1 - v, 3);
  function animuj(dt) {
    tM += dt; const t = tM, B = mt.B;
    // --- Mietek ---
    if (!aM) { auto -= dt; if (auto < 0) { mietekO.akcja('pije'); auto = 9 + Math.random() * 6; } }
    let w = 0; if (aM) { czasM += dt; const L = CZAS[aM]; if (czasM >= L) aM = null; else { w = Math.min(1, czasM * 2.6, (L - czasM) * 2.6); w = w * w * (3 - 2 * w); } }
    const o = Math.sin(t * 1.9);
    B.tors.scale.set(1 + .012 * o, 1 + .006 * o, 1 + .022 * o); B.tors.rotation.set(0, Math.sin(t * .37) * .05, Math.sin(t * .51) * .012);
    B.glowa.rotation.set(Math.sin(t * .8) * .03, Math.sin(t * .43) * .22, 0); 
    B.ramP.rotation.set(-.12 + .015 * o, 0, -.05); B.lokP.rotation.set(-1.15, 0, .08); B.ramL.rotation.set(.03 * o, 0, .045); B.lokL.rotation.set(-.14, 0, -.03);
    B.nogaL.rotation.set(0, 0, .012); B.nogaP.rotation.set(0, 0, -.012); B.kolL.rotation.x = B.kolP.rotation.x = 0; mt.s.position.y = 0; wiad.visible = aM === 'zalamka' && w > .3;
    let trzyma = 1, mlot = 0;
    const mix = (k, x, y, z) => { const r_ = B[k].rotation; r_.x += (x - r_.x) * w; r_.y += (y - r_.y) * w; r_.z += (z - r_.z) * w; };
    if (aM === 'pije') { mix('ramP', -.55, 0, .12); mix('lokP', -2.4, 0, .52); mix('glowa', -.2, -.05, 0); }
    else if (aM === 'macha') { mix('ramL', -.2, 0, 2.15); mix('lokL', 0, 0, .75 + Math.sin(t * 11) * .45); mix('glowa', 0, .15, -.08); }
    else if (aM === 'mlotek') { const f = (czasM * 1.9) % 1, u = f < .7 ? f / .7 : 1 - mlotekDz((f - .7) / .3); mix('ramP', -.45 - u * .7, 0, -.15); mix('lokP', -.6 - u * 1.25, 0, 0); mix('glowa', .22, -.1, 0); mix('tors', .1, -.08, 0); trzyma = 0; mlot = 1; }
    else if (aM === 'klaszcze') { const k_ = Math.abs(Math.sin(czasM * 10)); mix('ramL', -.85, 0, -.12 - .05 * k_); mix('ramP', -.85, 0, .12 + .05 * k_); mix('lokL', -.75, 0, -.55 - .45 * k_ * 0 - .32 * (1 - k_)); mix('lokP', -.75, 0, .55 + .32 * (1 - k_)); trzyma = w < .4 ? 1 : 0; }
    else if (aM === 'taniec') { const q = czasM * 9, s_ = Math.sin(q), c_ = Math.cos(q); mix('ramP', -2.6 + .3 * s_, 0, -.35); mix('lokP', -.5, 0, .3 * s_); mix('ramL', -1.2 + .5 * c_, 0, .7); mix('lokL', -1.3, 0, -.3); mix('tors', .06 * c_, .45 * Math.sin(q * .5), .16 * s_); mix('glowa', .14 * c_, 0, -.2 * s_); mix('nogaL', -.35 * Math.max(0, s_), 0, .1); mix('nogaP', -.35 * Math.max(0, -s_), 0, -.1); trzyma = 0; mlot = 1; }
    else if (aM === 'lapie') { const q = Math.sin(czasM * 7); mix('ramL', -2.35, 0, .55); mix('ramP', -2.35, 0, -.55); mix('lokL', -1.75, 0, -.75); mix('lokP', -1.75, 0, .75); mix('glowa', .28, .3 * q, 0); mix('tors', .14, .1 * q, 0); trzyma = 0; }
    else if (aM === 'zalamka') { const q = Math.sin(czasM * 2.2); mix('nogaL', -1.5, 0, .16); mix('nogaP', -1.5, 0, -.16); mix('kolL', 1.5, 0, 0); mix('kolP', 1.5, 0, 0); mt.s.position.y = -.43 * w; mix('tors', .42 + .03 * q, 0, 0); mix('glowa', .42, .16 * Math.sin(czasM * 3.4), 0); mix('ramL', -1.25, 0, .1); mix('ramP', -1.25, 0, -.1); mix('lokL', -1.75, 0, -.85); mix('lokP', -1.75, 0, .85); trzyma = 0; if (aA === 'szczeka') { aA = 'merda'; czasA = 0; } }
    B.kubek.scale.setScalar(trzyma || .001); B.mlot.scale.setScalar(mlot || .001);
    // kubek trzymany pionowo
    B.kubek.rotation.x = -(B.ramP.rotation.x + B.lokP.rotation.x) - (aM === 'pije' ? .7 * w : 0);
    // --- Azor ---
    const A = az.B; czasA += dt; if (aA === 'szczeka' && czasA > 2.2) { aA = 'merda'; czasA = 0; } else if (aA === 'merda' && czasA > 22) { aA = 'spi'; czasA = 0; } else if (aA === 'spi' && czasA > 14) { aA = 'merda'; czasA = 0; }
    sen += ((aA === 'spi' ? 1 : 0) - sen) * Math.min(1, dt * 3);
    A.cialo.position.y = .36 - .22 * sen; const od = Math.sin(t * (aA === 'spi' ? 1.8 : 3.2)); A.cialo.scale.set(1 + .02 * od, 1 + .015 * od, 1);
    for (const n of ['pL', 'pP']) A[n].rotation.x = -1.47 * sen; for (const n of ['tL', 'tP']) { A[n].rotation.x = -1.4 * sen; A[n].rotation.z = (n === 'tL' ? .25 : -.25) * sen; }
    const mach = (aA === 'spi' ? .04 : aA === 'szczeka' ? .9 : .65) * (1 - sen * .8), czest = aA === 'szczeka' ? 17 : 9;
    A.ogon.rotation.set(-1.2 * sen, 0, Math.sin(t * czest) * mach); A.ogon2.rotation.z = Math.sin(t * czest - .9) * mach * .7;
    const szc = aA === 'szczeka' ? Math.max(0, Math.sin(czasA * 9)) : 0;
    A.glowa.rotation.set(.62 * sen - .22 * szc, sen * .25 + (1 - sen) * Math.sin(t * .7) * .25, (1 - sen) * Math.sin(t * .31) * .18); 
    A.pysk.rotation.x = .5 * szc + (aA === 'merda' ? .14 + .03 * Math.sin(t * 7) : 0); A.uchoL.rotation.z = .25 * szc; A.uchoP.rotation.z = -.25 * szc;
    hau.visible = szc > .25;
  }

  let zegT = 0, paraT = 0, godz = 10 * 60 + 10;
  function krok(dt) {
    dt = Math.min(dt, .1); animuj(dt); zegT += dt;
    godz += dt; for (const s of zegar) s.rotation.z = -godz * s.userData.v * 2 * PI / 1;
    for (const s of wentylator) s.rotation.z += dt * 13;
    for (let i = 0; i < nk; i++) { const [x, y, z, f] = kb[i]; kp[i * 3] = x + Math.sin(zegT * .23 + f) * .09; kp[i * 3 + 1] = y + Math.sin(zegT * .31 + f * 2) * .11; kp[i * 3 + 2] = z + Math.cos(zegT * .19 + f) * .09; }
    if (nk) kurzG.attributes.position.needsUpdate = true;
    mS.opacity = (poziom === 1 ? .1 : .085) * (1 + .12 * Math.sin(zegT * .4));
    paraT -= dt; if (paraT < 0 && czajnikP) { paraT = .22; czastki.dodaj(czajnikP.x, czajnikP.y, czajnikP.z, (Math.random() - .5) * .08, .22, (Math.random() - .5) * .08, { zycie: 1.6, r: .045, wzrost: 2.5, kolor: [.8, .8, .82], alfa: .22, graw: -.05 }); }
    if (kropla) { const k = kropla.userData; k.v = (k.v || 0) + 9 * dt; if (k.czeka > 0) { k.czeka -= dt; k.v = 0; } else kropla.position.y -= k.v * dt; if (kropla.position.y < .22) { czastki.dodaj(-1.9, .24, 1.7, 0, .1, 0, { zycie: .4, r: .08, wzrost: 2, kolor: [.6, .75, .85], alfa: .5 }); kropla.position.y = H - .05; k.czeka = .8 + Math.random(); } }
    if (zar.length) zar[0].intensity = 8 * (Math.random() < .012 ? .55 : 1);
    if (neonSwiatlo) { const m = Math.sin(zegT * 2.3) * Math.sin(zegT * 17.3) > .96 ? .45 : 1; uEm[3] = 2.5 * m; neonSwiatlo.intensity = 2.2 * m; }
    blysk.intensity = Math.max(0, blysk.intensity - dt * 60);
    czastki.krok(dt);
  }
  animuj(0); for (const s of zegar) s.rotation.z = -godz * s.userData.v * 2 * PI; czastki.krok(.001);

  /* --- środowisko dla odbić: kadr z samej sceny (świetlówki → podłużne refleksy na lakierze) --- */
  let env = null;
  if (renderer) {
    bezLustra = true; const schowane = [mt.s, az.s, kurz, smuga, czastki.p, ...ruchome]; for (const s of schowane) s.visible = false;
    const sc = new THREE.Scene(); sc.add(grupa); sc.background = new THREE.Color('#14110e');
    const pm = new THREE.PMREMGenerator(renderer); env = pm.fromScene(sc, 0, .1, 60, { size: 256, position: new THREE.Vector3(0, 1.25, .2) }); pm.dispose(); sc.remove(grupa);
    for (const s of schowane) s.visible = true;
    bezLustra = false;
  }
  const tlo = scene => { scene.background = new THREE.Color('#0b0a09'); scene.fog = null; if (env) { scene.environment = env.texture; scene.environmentIntensity = poziom === 1 ? .6 : .5; } };

  return {
    grupa, tlo, podnosnik, brama, krok, gablota, postacie: { mietek: mietekO, azor: azorO },
    miejsca: C.m.map(([x, z, yaw = 0]) => ({ x, z, yaw })),
    iskry(x, y, z) { czastki.iskry(x, y, z, 14, [0, 0], 3.5); blysk.position.set(x, y + .1, z); blysk.intensity = 6; },
    dym(x, y, z) { czastki.dym(x, y, z, .55, .28, .22); },
    granice: { minX: x0 + .35, maxX: x1 - .35, minZ: z0 + .35, maxZ: z1 - .35 },
    kamera: { pos: C.kam[0], cel: C.kam[1], fov: C.kam[2], ekspozycja: C.kam[3] },
    usun() {
      grupa.removeFromParent(); const t = new Set();
      grupa.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'roughnessMap', 'emissiveMap', 'normalMap']) if (m[k]) t.add(m[k]); m.dispose(); } o.skeleton?.dispose(); if (o.isInstancedMesh) o.dispose(); });
      for (const x of t) x.dispose(); slonce.shadow.dispose(); czastki.usun(); env?.dispose(); lustro?.rt.dispose();
    },
  };
}
