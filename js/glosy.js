// Lektorzy: nagrania glosy/<skrót>.mp3 (tworzy narzedzia/glosy.py); zapas: polski speechSynthesis, inaczej cisza.
import { D } from './dzwiek.js';
import { S as SPIS } from '../glosy/spis.js';

const norm = t => String(t).normalize('NFC').replace(/\s+/g, ' ').trim();
// FNV-1a 32 bit po jednostkach UTF-16, identycznie jak w narzedzia/glosy.py
export function skrot(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); }
export const maNagranie = (glos, tekst) => SPIS.has(skrot(glos + '|' + norm(tekst)));
export const STAN = { glos: null, tekst: '', zrodlo: null, czas: 0 };   // ostatnia kwestia (testy)

const bufory = new Map();
let K = null, we = null, analizator = null, probki = null;
let nr = 0, zrodla = [], koniec = null, budzik = 0, mowiSynteza = 0;

function tor() {
  const C = D.kontekst(); if (!C) return null;
  if (C !== K) {
    K = C; bufory.clear();
    analizator = C.createAnalyser(); analizator.fftSize = 512; probki = new Float32Array(analizator.fftSize);
    analizator.connect(D.szynaGlosow());
    we = analizator;
  }
  return C;
}

// poziom głośności mówionej kwestii 0..1 (do ruszania ustami i korektora Zenka)
export function poziomGlosu() {
  if (mowiSynteza) { const t = performance.now() / 1000; return Math.max(0, .45 + .35 * Math.sin(t * 14) + .2 * Math.sin(t * 23.7)); }
  if (!analizator || !zrodla.length) return 0;
  analizator.getFloatTimeDomainData(probki);
  let e = 0; for (const v of probki) e += v * v;
  return Math.min(1, Math.sqrt(e / probki.length) * 3.5);
}

async function bufor(h) {
  if (bufory.has(h)) return bufory.get(h);
  const url = new URL(`../glosy/${h}.mp3`, import.meta.url);
  const r = await fetch(url, { signal: AbortSignal.timeout?.(6000) });
  if (!r.ok) throw new Error('brak nagrania ' + h);
  const b = await K.decodeAudioData(await r.arrayBuffer());
  bufory.set(h, b);
  if (bufory.size > 32) bufory.delete(bufory.keys().next().value);
  return b;
}

// barwa zależna od rozmówcy; zwraca źródła pomocnicze do zatrzymania
function lancuch(src, glos, czas) {
  const C = K, dod = [];
  const filtr = (typ, f, q = .8, db = 0) => { const n = C.createBiquadFilter(); n.type = typ; n.frequency.value = f; n.Q.value = q; n.gain.value = db; return n; };
  const gain = v => { const g = C.createGain(); g.gain.value = v; return g; };
  const szereg = (...n) => n.reduce((a, b) => (a.connect(b), b));
  const wyj = gain(1.25); wyj.connect(we);
  if (glos === 'radio' || glos === 'policja') {          // krótkofalówka: wąskie pasmo, lekki przester, trzaski
    const sh = C.createWaveShaper(), k = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) k[i] = Math.tanh((i / 511.5 - 1) * 3.5) * .8;
    sh.curve = k;
    wyj.gain.value = .75;
    szereg(src, filtr('highpass', 450), filtr('highpass', 450), gain(1.4), sh, filtr('peaking', 1700, 1, 5), filtr('lowpass', 3000), filtr('lowpass', 3400), wyj);
    const n = C.createBuffer(1, Math.ceil(C.sampleRate * (czas + .2)), C.sampleRate), d = n.getChannelData(0), sr = C.sampleRate;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, klik = t < .06 || t > czas + .08;
      d[i] = (Math.random() * 2 - 1) * (klik ? .18 : .012);
    }
    const z = C.createBufferSource(); z.buffer = n; szereg(z, filtr('bandpass', 1900, .7), we); dod.push(z);
  } else if (glos === 'zenek') {                          // lekko robotyczny: metaliczny grzebień i modulacja
    const suche = gain(.75), ring = gain(0), op = C.createDelay(.05), sprz = gain(.45), mix = gain(.45);
    const o = C.createOscillator(); o.frequency.value = 62; o.connect(ring.gain); dod.push(o);
    op.delayTime.value = .0075;
    src.connect(suche); suche.connect(wyj);
    szereg(src, ring); ring.connect(wyj);
    szereg(src, op, mix, wyj); szereg(op, sprz, op);
    wyj.gain.value = 1.05;
  } else {
    szereg(src, filtr('highpass', 80), filtr('peaking', 2800, .9, 2), wyj);
  }
  return dod;
}

function zakoncz() {
  clearTimeout(budzik);
  for (const z of zrodla) { try { z.stop(); } catch { /* już stoi */ } }
  zrodla = []; mowiSynteza = 0;
  D.przycisz(false);
  const k = koniec; koniec = null; k?.();
}

export function cisza() {
  nr++;
  try { globalThis.speechSynthesis?.cancel(); } catch { /* brak syntezy */ }
  zakoncz();
}

// obietnica spełniana po wybrzmieniu lub przerwaniu; nigdy nie rzuca i nie wisi
export async function mow(glos, tekst) {
  cisza();
  const moj = nr, t = norm(tekst ?? '');
  Object.assign(STAN, { glos, tekst: t, zrodlo: 'cisza', czas: 0 });
  const glosn = D.glosnosci().glosy;
  if (!t || !glosn) return;
  const czekaj = maks => new Promise(r => { koniec = r; budzik = setTimeout(() => { if (moj === nr) zakoncz(); }, maks * 1000); });
  const h = skrot(glos + '|' + t);
  try {
    if (SPIS.has(h) && tor()) {
      const b = await bufor(h);
      if (moj !== nr) return;
      const src = K.createBufferSource(); src.buffer = b;
      const dod = lancuch(src, glos, b.duration);
      zrodla = [src, ...dod];
      Object.assign(STAN, { zrodlo: 'nagranie', czas: b.duration });
      D.przycisz(true);
      const c = czekaj(b.duration + 1.5);
      src.onended = () => { if (moj === nr) zakoncz(); };
      const start = K.currentTime + .03;
      for (const z of zrodla) z.start(start);
      return c;
    }
  } catch (e) { console.warn('lektor:', e.message); }
  try {
    const S = globalThis.speechSynthesis;
    const v = S?.getVoices().find(v => /^pl/i.test(v.lang));
    if (moj === nr && v) {
      const u = new SpeechSynthesisUtterance(t);
      u.voice = v; u.lang = v.lang; u.volume = glosn;
      u.pitch = { grazyna: 1.3, klientka: 1.2, babcia: .9, starszy: .7, seba: 1.25, mietek: .8, zenek: .6, diagnosta: .65 }[glos] ?? 1;
      Object.assign(STAN, { zrodlo: 'synteza' });
      D.przycisz(true); mowiSynteza = 1;
      const c = czekaj(2 + t.length * .11);
      u.onend = u.onerror = () => { if (moj === nr) zakoncz(); };
      S.speak(u);
      return c;
    }
  } catch { /* zostaje cisza */ }
}
