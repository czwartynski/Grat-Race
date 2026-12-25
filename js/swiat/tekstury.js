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

export function asfalt(mokry, rozm = 1024) {
  const r = los(7), [c, g] = plotno(rozm, rozm), w = rozm, k = rozm / 1024;
  g.fillStyle = mokry ? '#35373b' : '#54565a'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 70; i++) plama(g, w, w, r() * w, r() * w, (40 + r() * 150) * k, r() < .5 ? '20,20,22' : '120,118,112', .12);
  ziarno(g, w, w, 45000 * k, r, [30, 150], .35, 2 * k);
  // łaty
  for (let i = 0; i < 6; i++) {
    const x = r() * (w - 200 * k), y = r() * (w - 250 * k), a = (50 + r() * 110) * k, b = (60 + r() * 170) * k;
    g.fillStyle = r() < .6 ? 'rgba(34,35,39,.35)' : 'rgba(112,110,106,.22)';
    g.beginPath(); g.roundRect(x, y, a, b, 9 * k); g.fill();
    g.strokeStyle = 'rgba(16,16,18,.3)'; g.lineWidth = 2 * k; g.stroke();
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
  q.fillStyle = mokry ? '#454545' : '#e0e0e0'; q.fillRect(0, 0, 512, 512);
  if (mokry) for (let i = 0; i < 26; i++) plama(q, 512, 512, r() * 512, r() * 512, 20 + r() * 75, '4,4,4', .95);
  ziarno(q, 512, 512, 9000, r, mokry ? [20, 130] : [150, 255], .4);
  return { map: tekstura(c), roughnessMap: tekstura(c2, { kolor: false }) };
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
  g.fillStyle = '#58782f'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) plama(g, 512, 512, r() * 512, r() * 512, 25 + r() * 90, ['38,70,22', '120,130,52', '74,108,36', '122,104,60'][i % 4], .42);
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
  'Autodrom Blachowice', 'RATUSZ', 'Ciepłownia Blachowice', 'Przystanek', 'START  /  META', 'BOKSY', 'Parking', 'Wulkanizacja Flak', 'Kino Kurtyna', 'Zoo-sklep Azor', 'Myjnia Bąbel'];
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
    const x = (i % 4) * 512, y = 1024 + (i / 4 | 0) * 256, [tlo, kol] = TLA[(i * 3 + 1) % TLA.length];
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
  const x = (i % 4) * .25, y = 1 - (1024 + ((i / 4 | 0) + 1) * 256) / 2048;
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
