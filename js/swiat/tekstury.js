// Tekstury rysowane na canvas (bez zasobów z sieci). Każdy świat tworzy własne i zwalnia je w usun().
import * as THREE from 'three';

export function los(seed = 1) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function plotno(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function tekstura(c, { kolor = true, powt = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (kolor) t.colorSpace = THREE.SRGBColorSpace;
  if (powt) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
// ziarno: drobne kropki o losowej jasności
function ziarno(g, w, h, n, r, jas, alfa, rozm = 2) {
  for (let i = 0; i < n; i++) {
    const v = jas[0] + r() * (jas[1] - jas[0]) | 0;
    g.fillStyle = `rgba(${v},${v},${v},${alfa})`;
    g.fillRect(r() * w, r() * h, 1 + r() * rozm, 1 + r() * rozm);
  }
}
// plama powtarzana na krawędziach (bezszwowo)
function plama(g, w, h, x, y, rad, kol, alfa) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    if (x + dx + rad < 0 || x + dx - rad > w || y + dy + rad < 0 || y + dy - rad > h) continue;
    const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
    gr.addColorStop(0, `rgba(${kol},${alfa})`); gr.addColorStop(1, `rgba(${kol},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x + dx, y + dy, rad, 0, 7); g.fill();
  }
}

export function asfalt(mokry, rozm = 1024, kaluze = mokry) {
  const r = los(7), [c, g] = plotno(rozm, rozm), w = rozm, k = rozm / 1024;
  g.fillStyle = mokry ? '#35373b' : '#54565a'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 70; i++) plama(g, w, w, r() * w, r() * w, (40 + r() * 150) * k, r() < .5 ? '20,20,22' : '120,118,112', .12);
  ziarno(g, w, w, 45000 * k, r, [30, 150], .35, 2 * k);
  // łaty
  for (let i = 0; i < 4; i++) {
    const x = r() * (w - 200 * k), y = r() * (w - 250 * k), a = (50 + r() * 110) * k, b = (60 + r() * 170) * k;
    g.fillStyle = r() < .6 ? 'rgba(34,35,39,.14)' : 'rgba(112,110,106,.11)';
    // nieregularna, obła łata
    const pk = Array.from({ length: 9 }, (_, j) => { const u = j / 9 * 6.283, q = .2 + r() * .5; return [x + a / 2 + Math.cos(u) * a * q * 1.2, y + b / 2 + Math.sin(u) * b * q * 1.2]; });
    g.beginPath();
    for (let j = 0; j <= 9; j++) { const p = pk[j % 9], n = pk[(j + 1) % 9], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; j ? g.quadraticCurveTo(p[0], p[1], m[0], m[1]) : g.moveTo(m[0], m[1]); }
    g.fill(); g.strokeStyle = 'rgba(16,16,18,.1)'; g.lineWidth = 1.5 * k; g.stroke();
  }
  // pęknięcia
  for (let i = 0; i < 16; i++) {
    let x = r() * w, y = r() * w, a = r() * 7;
    g.strokeStyle = 'rgba(18,18,20,.45)'; g.lineWidth = (.8 + r()) * k; g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 22; j++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 11 * k; y += Math.sin(a) * 11 * k; g.lineTo(x, y); }
    g.stroke();
  }
  // chropowatość: mokry asfalt z kałużami
  const [c2, q] = plotno(512, 512);
  q.fillStyle = mokry ? '#454545' : kaluze ? '#8c8c8c' : '#e0e0e0'; q.fillRect(0, 0, 512, 512);
  if (kaluze) for (let i = 0; i < (mokry ? 26 : 16); i++) plama(q, 512, 512, r() * 512, r() * 512, 20 + r() * 75, '4,4,4', .95);
  ziarno(q, 512, 512, 9000, r, mokry ? [20, 130] : kaluze ? [60, 200] : [150, 255], .4);
  // wypełnione smołą spękania i starte ślady hamowania
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { let x = r() * w, y = r() * w, a = r() * 7; g.strokeStyle = 'rgba(16,15,15,.6)'; g.lineWidth = (5 + r() * 5) * k; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (r() - .5) * .8; x += Math.cos(a) * 22 * k; y += Math.sin(a) * 22 * k; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 4; i++) { const x = r() * w, y = r() * w, d = (r() - .5) * 90 * k; for (const o of [0, 44 * k]) { g.strokeStyle = `rgba(14,14,15,${.12 + r() * .14})`; g.lineWidth = 13 * k; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + d, y + 120 * k, x + o + d * 2.4, y + (200 + r() * 90) * k); g.stroke(); } }
  const [cw, hh] = plotno(512, 512);
  hh.drawImage(c, 0, 0, 512, 512); hh.globalCompositeOperation = 'saturation'; hh.fillStyle = '#000'; hh.fillRect(0, 0, 512, 512);
  return { map: tekstura(c), roughnessMap: tekstura(c2, { kolor: false }), normalMap: normalna(cw, mokry ? .8 : 1.8) };
}

export function chodnik() { // płyty chodnikowe, 4 m
  const r = los(11), [c, g] = plotno(512, 512), n = 8, a = 512 / n;
  g.fillStyle = '#77736b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 150 + r() * 36 | 0;
    g.fillStyle = `rgb(${v},${v - 4},${v - 11})`; g.fillRect(i * a + 2, j * a + 2, a - 3, a - 3);
    if (r() < .07) { g.strokeStyle = 'rgba(50,45,40,.6)'; g.beginPath(); g.moveTo(i * a, j * a + r() * a); g.lineTo(i * a + a, j * a + r() * a); g.stroke(); }
  }
  ziarno(g, 512, 512, 14000, r, [60, 220], .25);
  return tekstura(c);
}
export function bruk() { // kostka na rynku, 4 m
  const r = los(13), [c, g] = plotno(512, 512), a = 32;
  g.fillStyle = '#4f4a45'; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 16; i++) {
    const x = i * a + (j % 2) * a / 2, v = 118 + r() * 60 | 0, cz = r() < .2 ? 18 : 4;
    g.fillStyle = `rgb(${v + cz},${v - 4},${v - 12})`;
    for (const dx of [0, 512]) { g.beginPath(); g.roundRect(x + dx + 2, j * a + 2, a - 4, a - 4, 8); g.fill(); }
  }
  ziarno(g, 512, 512, 12000, r, [40, 220], .25);
  return tekstura(c);
}
export function trawa() { // 8 m
  const r = los(17), [c, g] = plotno(512, 512);
  g.fillStyle = '#5a6b38'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) plama(g, 512, 512, r() * 512, r() * 512, 25 + r() * 90, ['42,60,28', '118,116,66', '76,96,44', '120,100,66'][i % 4], .42);
  for (let i = 0; i < 9000; i++) {
    const x = r() * 512, y = r() * 512, v = r();
    g.strokeStyle = `rgba(${50 + v * 110 | 0},${80 + v * 100 | 0},${25 + v * 40 | 0},.65)`;
    g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y - 3 - r() * 5); g.stroke();
  }
  return tekstura(c);
}
export function ziemia(baza = '#8a6a48', seed = 19) {
  const r = los(seed), [c, g] = plotno(512, 512);
  g.fillStyle = baza; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 80; i++) plama(g, 512, 512, r() * 512, r() * 512, 15 + r() * 80, r() < .5 ? '60,40,25' : '190,160,120', .28);
  ziarno(g, 512, 512, 22000, r, [50, 220], .3, 3);
  return tekstura(c);
}

// Elewacje: map (kolor), emissiveMap (okna nocą), roughnessMap. Kafel = 8 okien x `pietra` pięter.
function elewacja(seed, pietra, rysuj) {
  const r = los(seed), [c, g] = plotno(512, 512), [e, ge] = plotno(512, 512), [s, gs] = plotno(512, 512);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 512);
  gs.fillStyle = '#e8e8e8'; gs.fillRect(0, 0, 512, 512);
  const okno = (x, y, w, h, rama = '#eeeae0', zapal = .38) => {
    g.fillStyle = rama; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    const gr = g.createLinearGradient(x, y, x + w, y + h), v = r() * 30;
    gr.addColorStop(0, `rgb(${92 + v},${122 + v},${148 + v})`); gr.addColorStop(.45, `rgb(${42 + v},${56 + v},${74 + v})`); gr.addColorStop(1, '#222b38');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (r() < .3) { g.fillStyle = ['#d8c9a8', '#c9d6c2', '#e6dfd4', '#c49a86'][r() * 4 | 0]; g.fillRect(x, y, w, h * (.2 + r() * .4)); }
    g.fillStyle = rama; g.fillRect(x + w / 2 - 1, y, 3, h); g.fillRect(x, y + h * .32, w, 2);
    gs.fillStyle = '#262626'; gs.fillRect(x, y, w, h);
    if (r() < zapal) {
      ge.fillStyle = ['#ffd58a', '#ffc46a', '#ffe8b8', '#ffb45e', '#cfe0ff'][r() * r() * 5 | 0];
      ge.globalAlpha = .55 + r() * .45; ge.fillRect(x, y, w, h); ge.globalAlpha = 1;
      if (r() < .5) { ge.fillStyle = 'rgba(0,0,0,.5)'; ge.fillRect(x, y, w * (.2 + r() * .3), h); }
      ge.fillStyle = '#000'; ge.fillRect(x + w / 2 - 1, y, 3, h); ge.fillRect(x, y + h * .32, w, 2);
    }
  };
  rysuj(g, ge, gs, r, okno, 64, 512 / pietra);
  return { map: tekstura(c), emissiveMap: tekstura(e), roughnessMap: tekstura(s, { kolor: false }) };
}
export const blok = () => elewacja(23, 8, (g, ge, gs, r, okno, bw, fh) => {
  g.fillStyle = '#ded9ce'; g.fillRect(0, 0, 512, 512);
  ziarno(g, 512, 512, 16000, r, [90, 255], .22);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,80,70,${r() * .07})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 30 + r() * 90); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x = i * bw, y = j * fh;
    g.strokeStyle = 'rgba(90,85,78,.55)'; g.lineWidth = 2; g.strokeRect(x, y, bw, fh);
    const maly = i % 4 === 3;
    okno(x + (maly ? 20 : 11), y + 14, maly ? 24 : 42, 33);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + (maly ? 17 : 8), y + 50, maly ? 30 : 48, 3);
  }
});
export const kamienica = () => elewacja(29, 4, (g, ge, gs, r, okno, bw, fh) => {
  g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, 512, 512);
  ziarno(g, 512, 512, 14000, r, [100, 255], .25);
  for (let j = 0; j < 4; j++) {
    const y = j * fh;
    g.fillStyle = '#f6f2ea'; g.fillRect(0, y, 512, 9); g.fillStyle = 'rgba(70,55,45,.35)'; g.fillRect(0, y + 9, 512, 4);
    for (let i = 0; i < 8; i++) {
      const x = i * bw;
      g.fillStyle = '#f4efe4';
      if ((i + j) % 2) { g.beginPath(); g.moveTo(x + 10, y + 32); g.lineTo(x + 32, y + 19); g.lineTo(x + 54, y + 32); g.fill(); } else g.fillRect(x + 11, y + 23, 42, 8);
      okno(x + 18, y + 37, 28, 68, '#6d4f3c', .34);
      g.fillStyle = '#f4efe4'; g.fillRect(x + 12, y + 108, 40, 6);
      g.fillStyle = 'rgba(60,45,35,.25)'; g.fillRect(x + 14, y + 114, 36, 4);
    }
  }
});
export const parter = () => elewacja(31, 1, (g, ge, gs, r, okno) => {
  g.fillStyle = '#b9ada0'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(80,70,60,.5)'; g.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let i = 0; i < 8; i++) {
    const x = i * 64;
    if (i % 4 === 1) {
      g.fillStyle = ['#5d3a26', '#27504a', '#6b2b2b'][r() * 3 | 0]; g.fillRect(x + 14, 190, 36, 322);
      g.fillStyle = '#e8c468'; g.fillRect(x + 42, 360, 4, 20);
    } else {
      okno(x + 8, 170, 48, 280, '#3b3f45', .75);
      g.fillStyle = ['#b8453a', '#2f6e5a', '#315f8f', '#c58a2c'][r() * 4 | 0]; g.fillRect(x + 4, 110, 56, 48);
    }
  }
});

export function blacha() { // falista, 4 m
  const r = los(37), [c, g] = plotno(512, 512);
  for (let x = 0; x < 512; x += 2) { const v = 170 + Math.sin(x / 512 * Math.PI * 2 * 26) * 60 | 0; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(x, 0, 2, 512); }
  for (let i = 0; i < 40; i++) plama(g, 512, 512, r() * 512, r() * 512, 10 + r() * 50, '140,78,38', .4);
  ziarno(g, 512, 512, 6000, r, [60, 220], .25);
  return tekstura(c);
}
export function dachowka() { // 4 m
  const r = los(41), [c, g] = plotno(256, 256);
  g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 12; j++) {
    for (let i = 0; i < 16; i++) { const v = 170 + r() * 80 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 16 + (j % 2) * 8, j * 21.33, 15, 20); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, j * 21.33 + 18, 256, 3.5);
  }
  return tekstura(c);
}

// Atlas szyldów: zwykłe 512x128, billboardy 512x256.
export const SZYLDY = ['Ropucha 24h', 'Kebab u Bogdana', 'Lombard Złoty Ząb', 'Apteka Pod Żubrem', 'Piekarnia Chrupek', 'Fryzjer Cięta Riposta',
  'Mięsny Schabik', 'Kwiaciarnia Stokrotka', 'Bar Mleczny Pierożek', 'Totolotek Fart', 'Optyk Sokole Oko', 'Rowery Dętka', 'Lody u Zosi', 'Ksero Kopiuś',
  'Krzysztof Mechanik', 'Turbo Grażyna', 'Auto-Komis Igła', 'Bokiem Garage', 'TWÓJ WARSZTAT', 'Giełda Samochodowa', 'Szrot „Druga Młodość”',
  'Autodrom Blachowice', 'RATUSZ', 'Ciepłownia Blachowice', 'Przystanek', 'START  /  META', 'BOKSY', 'Parking', 'Wulkanizacja Flak', 'Kino Kurtyna', 'Zoo-sklep Azor', 'Myjnia Bąbel', 'SKP nr 7', 'Ćwierć Mili', 'Arena Derbów', 'KOMIS „Jak Nowy”'];
export const BILLBOARDY = [
  ['STUKA? PUKA?', 'Głośniej radio i po kłopocie*', '*nie polecamy – przyjedź do warsztatu'],
  ['OLEJ ZMIENIAMY', 'częściej niż zdanie', 'Krzysztof Mechanik – słowo droższe od turbo'],
  ['RDZA NIE ŚPI', 'my zresztą też nie', 'Blacharnia nocna „Sówka”'],
  ['10 MM', 'Zgubiłeś klucz? Mamy jeden.', 'Wypożyczalnia skarbów narodowego garażu'],
  ['IGŁA, NIE AUTO!', 'Niemiec płakał, jak sprzedawał… ze śmiechu', 'Auto-Komis Igła'],
  ['PASEK ROZRZĄDU', 'Wymień, zanim on wymieni Ciebie', 'Akcja społeczna Rady Mechaników'],
  ['DIAGNOZA GRATIS', 'gdy sam zgadniesz usterkę', 'Turbo Grażyna – szybko i z fasonem'],
  ['OPONY „ŁYSE, ALE WŁASNE”', 'to nie jest plan na zimę', 'Wulkanizacja Flak'],
];
const TLA = [['#1d5c3a', '#ffe680'], ['#b3261e', '#fff6e0'], ['#f2b21b', '#2a1a08'], ['#1f4e8c', '#ffffff'], ['#6a2c70', '#ffe9a8'], ['#f4efe2', '#9b2d20'], ['#20242a', '#ffcc33'], ['#0f7c86', '#ffffff']];
function napis(g, t, x, y, szer, px, kol, waga = 800) {
  g.font = `${waga} ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  g.fillStyle = kol; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, szer);
}
export function szyldy() {
  const [c, g] = plotno(2048, 2048);
  SZYLDY.forEach((t, i) => {
    const x = (i % 4) * 512, y = (i / 4 | 0) * 128, [tlo, kol] = TLA[t === 'Krzysztof Mechanik' ? 1 : t === 'TWÓJ WARSZTAT' ? 7 : i % TLA.length];
    g.fillStyle = tlo; g.fillRect(x, y, 512, 128);
    g.strokeStyle = kol; g.lineWidth = 6; g.strokeRect(x + 8, y + 8, 496, 112);
    napis(g, t, x + 256, y + 68, 470, 70, kol);
  });
  BILLBOARDY.forEach(([a, b, cc], i) => {
    const x = (i % 4) * 512, y = 1280 + (i / 4 | 0) * 256, [tlo, kol] = TLA[(i * 3 + 1) % TLA.length];
    g.fillStyle = tlo; g.fillRect(x, y, 512, 256);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(x + 440, y + 60, 110, 0, 7); g.fill();
    g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip();
    napis(g, a, x + 256, y + 74, 480, 82, kol);
    napis(g, b, x + 256, y + 156, 480, 40, kol, 600);
    napis(g, cc, x + 256, y + 222, 480, 28, kol, 500);
    g.restore();
  });
  return tekstura(c, { powt: false });
}
export const uvSzyldu = nazwa => {
  const i = Math.max(0, SZYLDY.indexOf(nazwa)), x = (i % 4) * .25, y = 1 - ((i / 4 | 0) + 1) / 16;
  return [x + .002, y + .002, x + .248, y + 1 / 16 - .002];
};
export const uvBillboardu = i => {
  i %= BILLBOARDY.length;
  const x = (i % 4) * .25, y = 1 - (1280 + ((i / 4 | 0) + 1) * 256) / 2048;
  return [x + .002, y + .002, x + .248, y + .123];
};

// miękka plama światła (addytywnie)
export function poswiata() {
  const [c, g] = plotno(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(.7, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tekstura(c, { powt: false });
}
export function stozek() { // pionowy gradient dla stożków światła
  const [c, g] = plotno(8, 128), gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, '#444444'); gr.addColorStop(1, '#000000');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 128);
  return tekstura(c, { powt: false });
}

/* ---------- roślinność, tłum, neony, murale ---------- */
// Atlas roślin 1024: lipa (góra-lewo), brzoza (góra-prawo), sosna (dół-lewo), kora (dół-prawo: ciemna | brzozowa)
export function rosliny() {
  const r = los(51), [c, g] = plotno(1024, 1024);
  const lisc = (x, y, a, dl, sz, kol) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = kol;
    g.beginPath(); g.moveTo(-dl / 2, 0); g.quadraticCurveTo(0, -sz, dl / 2, 0); g.quadraticCurveTo(0, sz, -dl / 2, 0); g.fill();
    g.strokeStyle = 'rgba(220,235,170,.2)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-dl / 2, 0); g.lineTo(dl / 2, 0); g.stroke(); g.restore();
  };
  const kepa = (ox, oy, ile, dl, sz, barwa) => {
    g.strokeStyle = '#453223'; g.lineWidth = 5;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + r(); g.beginPath(); g.moveTo(ox + 256, oy + 270); g.quadraticCurveTo(ox + 256 + Math.cos(a) * 80, oy + 256 + Math.sin(a) * 60, ox + 256 + Math.cos(a) * 190, oy + 256 + Math.sin(a) * 190); g.stroke(); }
    for (let i = 0; i < ile; i++) {
      const a = r() * 6.283, d = Math.pow(r(), .6) * 222, x = ox + 256 + Math.cos(a) * d, y = oy + 256 + Math.sin(a) * d * .95;
      lisc(x, y, r() * 6.28, dl * (.7 + r() * .6), sz * (.7 + r() * .6), barwa(r(), 1 - (y - oy) / 512));
    }
  };
  kepa(0, 0, 620, 40, 15, (v, w) => `hsl(${80 + v * 24},${34 + v * 14}%,${18 + w * 17 + v * 9}%)`);
  kepa(512, 0, 720, 24, 9, (v, w) => `hsl(${70 + v * 22},${36 + v * 14}%,${24 + w * 18 + v * 11}%)`);
  for (let i = 0; i < 1900; i++) { // gałąź sosny
    const t = r(), x = 40 + t * 432, szer = 200 * (1 - t * .75), y = 768 + (r() - .5) * szer;
    g.strokeStyle = `hsl(${100 + r() * 40},${22 + r() * 18}%,${13 + r() * 22}%)`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + r() * 24, y + (y > 768 ? 1 : -1) * r() * 26); g.stroke();
  }
  g.strokeStyle = '#3c2a1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(20, 768); g.lineTo(440, 768); g.stroke();
  g.fillStyle = '#54402f'; g.fillRect(512, 512, 256, 512);
  g.fillStyle = '#cfccc2'; g.fillRect(768, 512, 256, 512);
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${22 + r() * 30},16,9,${.25 + r() * .45})`; g.fillRect(512 + r() * 250, 512 + r() * 500, 2 + r() * 4, 10 + r() * 40); }
  for (let i = 0; i < 110; i++) { g.fillStyle = 'rgba(30,28,26,.82)'; g.fillRect(768 + r() * 230, 512 + r() * 505, 8 + r() * 34, 2 + r() * 6); }
  return pelna(c, [[74, 92, 44], [100, 116, 56], [44, 62, 42], [80, 66, 52]]);
}
// canvas z alfą → DataTexture: przezroczyste piksele dostają kolor liści (brak ciemnych i „duchowych” brzegów)
function pelna(c, barwy) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = d[i + 3], k = barwy[(y < h / 2 ? 0 : 2) + (x < w / 2 ? 0 : 1)] || barwy[0];
    const t = Math.min(1, a / 90);
    for (let q = 0; q < 3; q++) o[j + q] = k[q] + (d[i + q] - k[q]) * t;
    o[j + 3] = Math.min(255, a * 1.7);
  }
  const t = new THREE.DataTexture(o, w, h); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
export function kepka() {
  const r = los(53), [c, g] = plotno(256, 128);
  for (let i = 0; i < 150; i++) {
    const x = 30 + r() * 196, h = 35 + r() * 90 * (1 - Math.abs(x - 128) / 150);
    g.strokeStyle = `hsl(${62 + r() * 40},${24 + r() * 24}%,${22 + r() * 28}%)`; g.lineWidth = 1.5 + r() * 2.2;
    g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + (r() - .5) * 20, 128 - h * .6, x + (r() - .5) * 60, 128 - h); g.stroke();
  }
  return tekstura(c, { powt: false });
}
// Dalsza publiczność: 32 postacie 128x256 (8x4) w prawdziwych proporcjach (ok. 7,5 głowy); ostatni rząd z flagami
export function kibice() {
  const r = los(57), [c, g] = plotno(1024, 1024);
  const UB = ['#7c3b36', '#3d5574', '#9a8455', '#4a6553', '#b6b2a8', '#5c4a6a', '#8f5a3a', '#2e333d', '#476a70', '#6a3540', '#565c64', '#83586c', '#1f2430', '#6d6a5c'];
  const SK = ['#d9ac8a', '#c8977a', '#b07c5e', '#e0bba2', '#8f624a'], WL = ['#1d1510', '#3a2816', '#6a4824', '#a08550', '#80807c', '#4c2416'];
  const z = a => a[r() * a.length | 0];
  const ksz = (pts, kol) => { g.fillStyle = kol; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const konczyna = (pts, w0, w1, kol) => { g.strokeStyle = kol; g.lineCap = 'round'; for (let i = 0; i < pts.length - 1; i++) { g.lineWidth = w0 + (w1 - w0) * i / Math.max(1, pts.length - 2); g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); g.stroke(); } };
  for (let n = 0; n < 32; n++) {
    const ox = (n % 8) * 128, oy = (n / 8 | 0) * 256, flaga = n >= 24;
    g.save(); g.translate(ox, oy); g.beginPath(); g.rect(2, 2, 124, 252); g.clip();
    const ub = z(UB), sk = z(SK), wl = z(WL), sp = z(['#232a38', '#3a3630', '#20222a', '#4b5466']), poza = flaga ? 3 : r() * 4 | 0;
    const cx = 64 + (r() - .5) * 6, b = 17 + r() * 4; // połowa szerokości barków
    // sylwetka ok. 230 px = 7,5 głowy po 30 px; czubek głowy na y≈22
    for (const s of [-1, 1]) { konczyna([[cx + s * 8, 140], [cx + s * 10, 196], [cx + s * 11, 248]], 14, 9, sp); g.fillStyle = '#15120f'; g.beginPath(); g.ellipse(cx + s * 12, 251, 8, 4, 0, 0, 7); g.fill(); }
    const ramie = s => [cx + s * (b - 3), 63];
    const reka = (s, l, d) => { konczyna([ramie(s), l, d], 10.5, 7, ub); g.fillStyle = sk; g.beginPath(); g.ellipse(d[0], d[1], 4, 5.5, 0, 0, 7); g.fill(); };
    if (poza === 0) for (const s of [-1, 1]) reka(s, [cx + s * (b + 4), 102], [cx + s * (b + 3), 138]);
    if (poza === 1) for (const s of [-1, 1]) reka(s, [cx + s * (b + 14), 40], [cx + s * (b + 8), 6]);
    if (poza === 2) { reka(-1, [cx - b - 4, 102], [cx - b - 3, 138]); reka(1, [cx + b + 16, 56], [cx + b + 9, 20]); }
    if (poza === 3) { reka(-1, [cx - b - 5, 96], [cx - 5, 96]); reka(1, [cx + b + 5, 96], [cx + 5, 92]); }
    const tul = [[cx - b, 60], [cx - 7, 52], [cx + 7, 52], [cx + b, 60], [cx + b - 3, 100], [cx + b - 5, 146], [cx - b + 5, 146], [cx - b + 3, 100]];
    ksz(tul, ub);
    const gr = g.createLinearGradient(cx - b, 0, cx + b, 0); gr.addColorStop(0, 'rgba(255,245,230,.16)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); ksz(tul, gr);
    for (let k = 0; k < 5; k++) konczyna([[cx - b + 5 + r() * b, 80 + r() * 55], [cx - 4 + r() * b, 88 + r() * 55]], 1.6, 1.6, 'rgba(0,0,0,.22)');
    if (r() < .45) { konczyna([[cx, 56], [cx + 1, 144]], 1.5, 1.5, 'rgba(0,0,0,.45)'); ksz([[cx - 6, 52], [cx, 66], [cx + 6, 52]], z(UB)); }
    // szyja, głowa, włosy
    g.fillStyle = sk; g.fillRect(cx - 4.5, 44, 9, 10);
    const gg = g.createRadialGradient(cx - 4, 33, 2, cx, 36, 18); gg.addColorStop(0, sk); gg.addColorStop(1, '#5e3c2c');
    if (r() < .38) { g.fillStyle = wl; g.beginPath(); g.roundRect(cx - 14, 24, 28, 38, 12); g.fill(); }
    g.fillStyle = gg; g.beginPath(); g.ellipse(cx, 36, 10.5, 14, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,18,12,.8)'; g.fillRect(cx - 6, 34, 3.5, 2); g.fillRect(cx + 2.5, 34, 3.5, 2); g.fillRect(cx - 3.5, 43, 7, 1.6);
    g.fillStyle = 'rgba(80,45,30,.35)'; g.fillRect(cx - .8, 35, 1.8, 6);
    g.fillStyle = r() < .7 ? wl : z(UB); g.beginPath(); g.ellipse(cx, 29, 12, 9, 0, Math.PI, 0); g.fill(); g.fillRect(cx - 12, 28, 3, 10); g.fillRect(cx + 9, 28, 3, 10);
    if (flaga) {
      const x = cx + b + 6;
      konczyna([[x, 100], [x, 4]], 2.5, 2.5, '#b8b8b0');
      const k1 = z(UB), k2 = n % 3 === 0 ? '#181818' : '#d8d4c8', s = x > 70 ? -1 : 1;
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (n % 3 === 0 ? (i + j) % 2 : j > 1) ? k1 : k2; g.fillRect(x + s * i * 9, 6 + j * 9 + Math.sin(i * 1.2) * 4, s * 10, 10); }
    }
    g.restore();
  }
  return tekstura(c, { powt: false });
}
// atlas bliskich postaci: lewa połowa twarz (mnożona przez kolor skóry), prawa fałdy ubrań
export function postac() {
  const r = los(59), [c, g] = plotno(512, 256);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256);
  // twarz: u=.25 to przód głowy
  const cien = (x, y, rx, ry, a) => { g.fillStyle = `rgba(110,55,40,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  for (const s of [-1, 1]) {
    cien(128 + s * 17, 118, 12, 8, .22);
    g.fillStyle = '#f4efe8'; g.beginPath(); g.ellipse(128 + s * 17, 119, 7, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#3a2618'; g.beginPath(); g.arc(128 + s * 17, 119, 3.4, 0, 7); g.fill();
    g.strokeStyle = 'rgba(50,30,18,.85)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(128 + s * 8, 108); g.quadraticCurveTo(128 + s * 18, 102, 128 + s * 28, 108); g.stroke();
    cien(128 + s * 26, 142, 11, 8, .12);
  }
  cien(128, 140, 7, 5, .32); g.strokeStyle = 'rgba(110,55,40,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(132, 118); g.lineTo(134, 138); g.stroke();
  g.strokeStyle = '#8e4a44'; g.lineWidth = 5; g.beginPath(); g.moveTo(114, 157); g.quadraticCurveTo(128, 163, 142, 157); g.stroke();
  // fałdy
  g.fillStyle = '#d8d8d8'; g.fillRect(256, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const x = 256 + r() * 256, y = r() * 256, a = (r() - .5) * 1.6 + 1.57, l = 16 + r() * 60;
    g.lineWidth = 2 + r() * 7; g.lineCap = 'round';
    for (const [dx, k] of [[0, 'rgba(60,60,66,.22)'], [4, 'rgba(255,255,255,.2)']]) { g.strokeStyle = k; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + 8, y + l / 2, x + dx + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }
  ziarno(g, 512, 256, 5000, r, [90, 255], .08);
  return tekstura(c, { powt: false });
}

export const NEONY = ['BAR POD WAHACZEM', 'NOCNE 24H', 'KEBAB U BOGDANA', 'HOTEL BLASK', 'DANCING ROZRZĄD', 'PIEROGI BABCI', 'KINO KURTYNA', 'SERWIS SNÓW',
  'ZŁOTY ZĄB', 'ROPUCHA', 'LODY', 'NEON BISTRO', 'TURBO TOSTY', 'KLUB PÓŁOŚ', 'APTEKA', 'MOTEL ŚWIECA', 'ORANŻADA BĄBEL', 'PIZZA SPRZĘGŁO', 'RADIO GRAT FM', 'MLEKO & MIÓD'];
export const NEONY_PION = ['HOTEL', 'BAR', 'KINO', 'NOCNE', 'OPONY', 'PIZZA', 'KLUB', 'FRYTKI', 'MOTEL', 'SAUNA', 'LOMBARD', 'DANCING', 'KEBAB', 'PĄCZKI', 'SERWIS', '24H'];
export const NEON_KOL = ['#ff2d95', '#22e0ff', '#ffb02e', '#8cff4a', '#b46bff', '#ff4a3a', '#ffe94a', '#3a8cff'];
export function neony() {
  const [c, g] = plotno(2048, 1024);
  const rurka = (kol, f) => { g.shadowColor = kol; g.shadowBlur = 20; g.fillStyle = kol; g.strokeStyle = kol; f(); f(); g.shadowBlur = 5; g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.5)'; f(); g.shadowBlur = 0; };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  NEONY.forEach((t, i) => {
    const x = (i % 4) * 512, y = (i / 4 | 0) * 128;
    g.font = `${i % 3 === 1 ? 'italic ' : ''}800 64px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
    rurka(NEON_KOL[i % 8], () => g.fillText(t, x + 256, y + 66, 440));
    rurka(NEON_KOL[(i + 3) % 8], () => { g.lineWidth = 4; g.beginPath(); g.roundRect(x + 14, y + 14, 484, 100, 30); g.stroke(); });
  });
  NEONY_PION.forEach((t, i) => {
    const x = i * 128, n = t.length, h = Math.min(62, 340 / n);
    g.font = `800 ${h}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
    rurka(NEON_KOL[(i + 2) % 8], () => { for (let j = 0; j < n; j++) g.fillText(t[j], x + 64, 832 + (j - (n - 1) / 2) * h * .95); });
    rurka(NEON_KOL[(i + 5) % 8], () => { g.lineWidth = 4; g.beginPath(); g.roundRect(x + 20, 652, 88, 360, 26); g.stroke(); });
  });
  return tekstura(c, { powt: false });
}
export const uvNeonu = i => { i %= NEONY.length; const x = (i % 4) * .25, y = 1 - ((i / 4 | 0) + 1) / 8; return [x + .001, y + .001, x + .249, y + .124]; };
export const uvPion = i => { i %= NEONY_PION.length; return [i / 16 + .001, .001, (i + 1) / 16 - .001, .374]; };

export function murale() { // 8 murali 256x512 (4x2), stonowane, z zaciekami
  const r = los(61), [c, g] = plotno(1024, 1024);
  const tx = (t, x, y, px, kol, w = 230) => { g.font = `900 ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = kol; g.fillText(t, x, y, w); };
  const kolo = (x, y, rr, kol) => { g.fillStyle = kol; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); };
  const autko = (x, y, s, kol) => { g.fillStyle = kol; g.beginPath(); g.roundRect(x - 95 * s, y - 30 * s, 190 * s, 46 * s, 18 * s); g.fill(); g.beginPath(); g.moveTo(x - 55 * s, y - 28 * s); g.lineTo(x - 30 * s, y - 68 * s); g.lineTo(x + 35 * s, y - 68 * s); g.lineTo(x + 66 * s, y - 28 * s); g.fill(); for (const d of [-55, 55]) { kolo(x + d * s, y + 18 * s, 24 * s, '#15161a'); kolo(x + d * s, y + 18 * s, 10 * s, '#b8bcc2'); } };
  const TLA = ['#2c4a66', '#c9bd9a', '#2d2640', '#a85538', '#2d5c56', '#31353d', '#b89244', '#5e3344'];
  for (let i = 0; i < 8; i++) {
    g.save(); g.translate((i % 4) * 256, (i / 4 | 0) * 512); g.beginPath(); g.rect(0, 0, 256, 512); g.clip();
    g.fillStyle = TLA[i]; g.fillRect(0, 0, 256, 512);
    if (i === 0) { for (let k = 0; k < 9; k++) kolo(128, 330, 220 - k * 24, `hsl(${20 + k * 7},55%,${42 + k * 4}%)`); g.fillStyle = TLA[i]; g.fillRect(0, 330, 256, 182); autko(128, 330, 1.05, '#9a2a26'); tx('BLACHOWICE', 128, 420, 58, '#e8d6a8'); tx('miasto z obrotami', 128, 465, 30, '#ddd'); }
    if (i === 1) { tx('ORANŻADA', 128, 60, 62, '#8a3128'); tx('BĄBEL', 128, 126, 84, '#2a5a44'); g.fillStyle = '#b06030'; g.beginPath(); g.roundRect(78, 190, 100, 250, 34); g.fill(); g.fillRect(108, 165, 40, 40); g.fillStyle = '#e8e0cc'; g.fillRect(78, 280, 100, 70); tx('BĄBEL', 128, 316, 34, '#8a3128'); }
    if (i === 2) { for (let k = 0; k < 90; k++) kolo(r() * 256, r() * 300, 1 + r() * 2, '#ddd'); kolo(190, 90, 46, '#d8cc9a'); autko(120, 300, .9, '#3a8a94'); tx('ŚNIJ', 128, 385, 92, '#c4607c'); tx('O SZÓSTCE', 128, 455, 52, '#d8b468'); }
    if (i === 3) { g.strokeStyle = '#ddd2b8'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 390); g.lineTo(196, 140); g.stroke(); kolo(196, 140, 54, '#ddd2b8'); kolo(214, 108, 30, TLA[i]); kolo(60, 390, 40, '#ddd2b8'); kolo(60, 390, 18, TLA[i]); tx('DOKRĘĆ', 128, 455, 64, '#2a1a14'); tx('I JEDŹ', 128, 52, 64, '#2a1a14'); }
    if (i === 4) { for (let k = 0; k < 14; k++) { g.fillStyle = `hsla(${r() * 360},40%,52%,.85)`; g.beginPath(); g.moveTo(r() * 256, r() * 380); g.lineTo(r() * 256, r() * 380); g.lineTo(r() * 256, r() * 380); g.fill(); } g.fillStyle = 'rgba(10,30,28,.7)'; g.fillRect(0, 400, 256, 112); tx('KOLOR', 128, 432, 56, '#eee'); tx('OSIEDLA', 128, 482, 48, '#d8b468'); }
    if (i === 5) { kolo(128, 200, 92, '#b9844a'); for (const s of [-1, 1]) { g.fillStyle = '#b9844a'; g.beginPath(); g.moveTo(128 + s * 85, 170); g.lineTo(128 + s * 78, 70); g.lineTo(128 + s * 25, 115); g.fill(); kolo(128 + s * 36, 190, 18, '#90b874'); kolo(128 + s * 36, 190, 7, '#111'); } kolo(128, 235, 11, '#5a221c'); tx('KOT WARSZTATOWY', 128, 360, 40, '#ddd'); tx('pilnuje dziesiątki', 128, 405, 32, '#d8b468'); }
    if (i === 6) { g.fillStyle = '#222428'; for (let k = 0; k < 12; k++) { g.save(); g.translate(128, 200); g.rotate(k / 12 * 6.28); g.fillRect(-16, -112, 32, 40); g.restore(); } kolo(128, 200, 86, '#222428'); kolo(128, 200, 36, TLA[i]); tx('RZEMIOSŁO', 128, 380, 62, '#222428'); tx('to brzmi dumnie', 128, 430, 32, '#3a2a10'); }
    if (i === 7) { for (let k = 0; k < 8; k++) { g.strokeStyle = `hsl(${300 + k * 18},45%,${36 + k * 5}%)`; g.lineWidth = 18; g.beginPath(); g.moveTo(-20, 80 + k * 40); g.bezierCurveTo(90, 10 + k * 40, 160, 190 + k * 40, 280, 90 + k * 40); g.stroke(); } tx('GRAJ', 128, 440, 96, '#ddd'); }
    for (let k = 0; k < 60; k++) { const xx = r() * 256, yy = r() < .6 ? 0 : r() * 300, h = 60 + r() * 180, gr = g.createLinearGradient(0, yy, 0, yy + h); gr.addColorStop(0, `rgba(40,32,26,${.14 + r() * .22})`); gr.addColorStop(1, 'rgba(40,32,26,0)'); g.fillStyle = gr; g.fillRect(xx, yy, 2 + r() * 9, h); }
    ziarno(g, 256, 512, 4200, r, [40, 230], .24);
    g.restore();
  }
  return tekstura(c, { powt: false });
}
export const uvMuralu = i => { i %= 8; const x = (i % 4) * .25, y = 1 - ((i / 4 | 0) + 1) * .5; return [x + .002, y + .002, x + .248, y + .498]; };

/* ---------- materiały budowlane: kolor + mapa normalnych + chropowatość ---------- */
export function normalna(wys, sila = 2) { // z płótna wysokości (kanał R), bezszwowo
  const w = wys.width, h = wys.height, d = wys.getContext('2d').getImageData(0, 0, w, h).data, [c, g] = plotno(w, h), o = g.createImageData(w, h);
  const H = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * sila, dy = (H(x, y + 1) - H(x, y - 1)) * sila, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255;
  }
  g.putImageData(o, 0, 0);
  return tekstura(c, { kolor: false });
}
function zacieki(g, r, w, h, n, a = .12) {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, l = 40 + r() * 260, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(58,48,38,${a * (.4 + r())})`); gr.addColorStop(1, 'rgba(58,48,38,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + r() * r() * 18, l); }
}
export function material_(rodzaj, rozm = 1024) { // 'plyta' | 'tynk' | 'cegla'
  const r = los(rodzaj.length * 71), k = rozm / 1024, [c, g] = plotno(rozm, rozm), [cw, q] = plotno(rozm, rozm);
  g.scale(k, k); q.scale(k, k);
  q.fillStyle = '#909090'; q.fillRect(0, 0, 1024, 1024);
  if (rodzaj === 'cegla') { // kafel 2 x 2 m
    g.fillStyle = '#a89c8c'; g.fillRect(0, 0, 1024, 1024); q.fillStyle = '#505050'; q.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < 26; j++) for (let i = -1; i < 9; i++) {
      const x = i * 128 + (j % 2) * 64, y = j * 39.4, v = r();
      g.fillStyle = `hsl(${9 + r() * 14},${30 + r() * 18}%,${28 + v * 18}%)`; q.fillStyle = `rgb(${190 + v * 40},${190 + v * 40},${190 + v * 40})`;
      for (const dx of [0, 1024]) { g.fillRect(x + dx + 3, y + 3, 122, 33); q.fillRect(x + dx + 4, y + 4, 120, 31); }
    }
  } else {
    g.fillStyle = rodzaj === 'plyta' ? '#d6d2c8' : '#e2ddd2'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 90; i++) plama(g, 1024, 1024, r() * 1024, r() * 1024, 30 + r() * 180, r() < .55 ? '96,84,68' : '255,252,244', rodzaj === 'plyta' ? .08 : .045);
    for (let i = 0; i < 26000; i++) { const x = r() * 1024, y = r() * 1024, v = r() * 255 | 0; q.fillStyle = `rgba(${v},${v},${v},.35)`; q.fillRect(x, y, 2 + r() * 3, 2 + r() * 3); }
    if (rodzaj === 'plyta') { // płyty 3,2 x 2,9 m w kaflu 6,4 x 5,8 m, kamyczkowa faktura
      ziarno(g, 1024, 1024, 60000, r, [60, 255], .3, 3);
      for (let i = 0; i <= 2; i++) {
        const p = i * 512;
        g.fillStyle = 'rgba(48,44,40,.7)'; g.fillRect(p - 4, 0, 8, 1024); g.fillRect(0, p - 4, 1024, 8);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(p + 4, 0, 3, 1024); g.fillRect(0, p + 4, 1024, 3);
        q.fillStyle = '#202020'; q.fillRect(p - 5, 0, 10, 1024); q.fillRect(0, p - 5, 1024, 10);
      }
      zacieki(g, r, 1024, 1024, 60, .11);
    } else {
      ziarno(g, 1024, 1024, 30000, r, [110, 255], .2);
      zacieki(g, r, 1024, 1024, 26, .06);
      for (let i = 0; i < 3; i++) { let x = r() * 1024, y = r() * 1024; g.strokeStyle = 'rgba(70,58,46,.35)'; q.strokeStyle = '#404040'; g.lineWidth = 1.5; q.lineWidth = 3; g.beginPath(); q.beginPath(); g.moveTo(x, y); q.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (r() - .5) * 26; y += r() * 22; g.lineTo(x, y); q.lineTo(x, y); } g.stroke(); q.stroke(); }
    }
  }
  const [cr, s] = plotno(256, 256); s.fillStyle = rodzaj === 'cegla' ? '#d8d8d8' : '#e6e6e6'; s.fillRect(0, 0, 256, 256); ziarno(s, 256, 256, 3000, r, [160, 255], .4);
  return { map: tekstura(c), normalMap: normalna(cw, rodzaj === 'cegla' ? 3 : 2.4), roughnessMap: tekstura(cr, { kolor: false }) };
}
// Okna 4x4 po 256 px: rama, firanki, rolety. Alfa 0 = czysta szyba (widać pokój), 1 = rama/tkanina.
// Rzędy od góry: 0-2 mieszkalne, 3 witryny sklepowe.
export function okna() {
  const r = los(73), [c, g] = plotno(1024, 1024);
  for (let n = 0; n < 16; n++) {
    const x = (n % 4) * 256, y = (n / 4 | 0) * 256, sklep = n >= 12;
    g.save(); g.translate(x, y);
    const rama = sklep ? ['#2a2d31', '#43382c', '#5a5e63', '#24342e'][n % 4] : ['#e4e1d8', '#e4e1d8', '#6e5440', '#d6d2c6'][r() * 4 | 0];
    const wersja = n % 6;
    if (!sklep) {
      if (wersja === 1 || wersja === 4) for (const [a, b] of [[0, 60 + r() * 45], [256 - 60 - r() * 45, 256]]) { g.fillStyle = ['rgb(178,160,128)', 'rgb(134,88,74)', 'rgb(98,110,120)', 'rgb(196,188,170)'][r() * 4 | 0]; g.fillRect(a, 0, b - a, 256); for (let i = a; i < b; i += 13) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i, 0, 5, 256); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i + 7, 0, 3, 256); } }
      if (wersja === 2) { const h = 60 + r() * 110; g.fillStyle = 'rgb(190,184,170)'; g.fillRect(0, 0, 256, h); for (let i = 0; i < h; i += 14) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, i, 256, 4); } }
      if (wersja === 3 || wersja === 4) { g.fillStyle = 'rgba(232,230,222,.55)'; g.fillRect(0, 70, 256, 186); for (let i = 0; i < 256; i += 11) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(i, 70, 4, 186); } }
      if (wersja === 5 || n === 0) { g.fillStyle = '#7a4a34'; g.fillRect(40, 212, 70, 34); g.fillStyle = '#4a6a34'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(46 + r() * 60, 190 + r() * 26, 7 + r() * 8, 0, 7); g.fill(); } }
    } else {
      // napisy i plakaty na witrynie
      g.fillStyle = ['#8a2f28', '#2f5a48', '#2c4a70', '#8a6a24'][n % 4]; g.fillRect(16, 18, 224, 34);
      g.fillStyle = '#e8e2d0'; g.font = '800 26px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['OTWARTE', 'PROMOCJA', 'ŚWIEŻE', 'ZAPRASZAMY'][n % 4], 128, 36);
      g.fillStyle = 'rgb(60,48,38)'; g.fillRect(14, 176, 228, 10);
      for (let i = 0; i < 9; i++) { g.fillStyle = `hsl(${r() * 360},35%,42%)`; const w = 14 + r() * 22, h = 18 + r() * 46; g.beginPath(); g.roundRect(22 + i * 24, 176 - h, w, h, 5); g.fill(); }
    }
    // rama i słupki
    g.fillStyle = rama;
    g.fillRect(0, 0, 256, 15); g.fillRect(0, 241, 256, 15); g.fillRect(0, 0, 15, 256); g.fillRect(241, 0, 15, 256);
    if (sklep) { g.fillRect(122, 60, 12, 196); g.fillRect(0, 56, 256, 9); }
    else { g.fillRect(121, 0, 14, 256); if (n % 3 === 0) g.fillRect(0, 78, 256, 11); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(15, 15, 226, 5); g.fillRect(15, 15, 5, 226);
    g.restore();
  }
  const t = tekstura(c, { powt: false });
  t.premultiplyAlpha = false;
  return t;
}
export const uvOkna = n => { const x = (n % 4) * .25, y = 1 - ((n / 4 | 0) + 1) * .25; return [x + .004, y + .004, x + .246, y + .246]; };
export function balustrada() { // pręty z poręczą (kafel 1 m)
  const [c, g] = plotno(256, 256);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 26); g.fillRect(0, 226, 256, 14);
  for (let x = 6; x < 256; x += 32) g.fillRect(x, 0, 9, 256);
  const t = tekstura(c); return t;
}

export function beton() { // brudne bandy i mury (kafel 4 x 1 m)
  const r = los(63), [c, g] = plotno(1024, 512);
  g.fillStyle = '#c9c6be'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) plama(g, 1024, 512, r() * 1024, r() * 512, 16 + r() * 100, '70,58,44', .22);
  const gr = g.createLinearGradient(0, 260, 0, 512); gr.addColorStop(0, 'rgba(70,52,34,0)'); gr.addColorStop(1, 'rgba(70,52,34,.75)'); g.fillStyle = gr; g.fillRect(0, 260, 1024, 252);
  zacieki(g, r, 1024, 200, 90, .24);
  for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(18,18,20,${.2 + r() * .45})`; g.lineWidth = 3 + r() * 20; const x = r() * 1024, y = 140 + r() * 260; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 80, y + (r() - .5) * 60, x + 100 + r() * 200, y + (r() - .3) * 100); g.stroke(); }
  ziarno(g, 1024, 512, 16000, r, [40, 230], .3, 3);
  return tekstura(c);
}
export function bloto(mokre) { // ziemia derbowa: grudy, koleiny, kałuże (9 m)
  const r = los(67), [c, g] = plotno(1024, 1024), [c2, q] = plotno(512, 512), [cw, hh] = plotno(512, 512);
  g.fillStyle = '#5a4030'; g.fillRect(0, 0, 1024, 1024);
  q.fillStyle = mokre ? '#8a8a8a' : '#efefef'; q.fillRect(0, 0, 512, 512);
  hh.fillStyle = '#808080'; hh.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) { const x = r() * 1024, y = r() * 1024, rr = 20 + r() * 120, ciemna = r() < .55; plama(g, 1024, 1024, x, y, rr, ciemna ? '40,26,16' : '132,100,68', .4); plama(hh, 512, 512, x / 2, y / 2, rr / 3, ciemna ? '40,40,40' : '200,200,200', .5); }
  for (let i = 0; i < 6000; i++) {
    const x = r() * 1024, y = r() * 1024, s = 1.5 + r() * r() * 11;
    g.fillStyle = 'rgba(28,16,8,.5)'; g.beginPath(); g.ellipse(x + 2, y + 3, s, s * .7, r() * 3, 0, 7); g.fill();
    g.fillStyle = `hsl(${22 + r() * 12},${22 + r() * 18}%,${20 + r() * 20}%)`; g.beginPath(); g.ellipse(x, y, s, s * .7, r() * 3, 0, 7); g.fill();
    hh.fillStyle = 'rgba(235,235,235,.8)'; hh.beginPath(); hh.arc(x / 2, y / 2, s / 2, 0, 7); hh.fill();
  }
  for (let i = 0; i < 6; i++) { const x = r() * 1024, y = r() * 1024, rr = 50 + r() * 80; plama(g, 1024, 1024, x, y, rr * 1.3, '24,16,10', .95); plama(q, 512, 512, x / 2, y / 2, rr * .6, mokre ? '12,12,12' : '170,170,170', 1); plama(hh, 512, 512, x / 2, y / 2, rr * .6, '60,60,60', 1); }
  return { map: tekstura(c), roughnessMap: tekstura(c2, { kolor: false }), normalMap: normalna(cw, 2.5) };
}

/* ---------- pobocza, ślady, dachy, liście ---------- */
// wstęga krawędzi: v=0 strona nawierzchni, v=1 strona trawy; postrzępiony piach z kamykami
export function pobocze() {
  const r = los(81), [c, g] = plotno(512, 128), o = g.createImageData(512, 128);
  const fala = Array.from({ length: 4 }, (_, i) => ({ f: [2, 5, 11, 23][i], p: r() * 6.28, a: [.13, .1, .07, .05][i] }));
  for (let x = 0; x < 512; x++) {
    let kr = .72; for (const q of fala) kr += Math.sin(x / 512 * 6.2832 * q.f + q.p) * q.a;
    for (let y = 0; y < 128; y++) {
      const v = 1 - y / 127, n = r(), i = (y * 512 + x) * 4;
      const a = Math.max(0, Math.min(1, (kr - v) * 3.2 + (n - .5) * .9)) * Math.min(1, v * 7 + n * .5);
      const j = .8 + n * .35;
      o.data[i] = 128 * j; o.data[i + 1] = 108 * j; o.data[i + 2] = 78 * j; o.data[i + 3] = a * 255;
    }
  }
  g.putImageData(o, 0, 0);
  const t = tekstura(c); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function slad() { // ślad opony: miękki w poprzek, przerywany wzdłuż
  const r = los(83), [c, g] = plotno(256, 64), o = g.createImageData(256, 64);
  for (let x = 0; x < 256; x++) {
    const sila = .55 + .25 * Math.sin(x / 256 * 6.2832 * 2) + .2 * Math.sin(x / 256 * 6.2832 * 7 + 1);
    for (let y = 0; y < 64; y++) {
      const v = y / 63, i = (y * 256 + x) * 4, rowek = .75 + .25 * Math.sin(v * 25);
      o.data[i] = o.data[i + 1] = o.data[i + 2] = 8; o.data[i + 3] = 255 * Math.pow(Math.sin(v * Math.PI), 1.3) * sila * rowek * (.65 + r() * .35);
    }
  }
  g.putImageData(o, 0, 0);
  const t = tekstura(c); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function papa() { // dach płaski z góry: pasy papy, łaty, żwir i kałuże (kafel 8 m)
  const r = los(87), [c, g] = plotno(512, 512), [c2, q] = plotno(256, 256);
  g.fillStyle = '#55565a'; g.fillRect(0, 0, 512, 512); q.fillStyle = '#d8d8d8'; q.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { const x = i * 64; g.fillStyle = `rgba(${r() < .5 ? '20,20,22' : '140,138,132'},.14)`; g.fillRect(x, 0, 62, 512); g.fillStyle = 'rgba(14,14,16,.55)'; g.fillRect(x, 0, 2.5, 512); g.fillStyle = 'rgba(190,186,176,.2)'; g.fillRect(x + 3, 0, 1.5, 512); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < .6 ? '24,24,26' : '126,122,114'},.4)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 36, 6 + r() * 22, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) plama(g, 512, 512, r() * 512, r() * 512, 20 + r() * 80, r() < .5 ? '110,96,70' : '20,20,22', .25);
  ziarno(g, 512, 512, 14000, r, [30, 200], .35);
  for (let i = 0; i < 7; i++) { const x = r() * 512, y = r() * 512, rr = 16 + r() * 40; plama(g, 512, 512, x, y, rr * 1.2, '24,28,34', .8); plama(q, 256, 256, x / 2, y / 2, rr * .6, '14,14,14', 1); }
  return { map: tekstura(c), roughnessMap: tekstura(c2, { kolor: false }) };
}
export function liscie() { // opadłe liście pod drzewem
  const r = los(89), [c, g] = plotno(256, 256);
  for (let i = 0; i < 420; i++) {
    const a = r() * 6.283, d = Math.pow(r(), .8) * 122;
    g.fillStyle = `hsl(${28 + r() * 42},${30 + r() * 30}%,${20 + r() * 24}%)`;
    g.beginPath(); g.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 2.5 + r() * 4, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill();
  }
  return tekstura(c, { powt: false });
}
