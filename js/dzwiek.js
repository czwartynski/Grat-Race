// Dźwięk Grat Race: wszystko syntezowane w WebAudio (bez plików i bez AudioWorklet).
// Bez AudioContext albo przed D.start() każda funkcja po prostu nic nie robi.

let C = null;                       // AudioContext
let N = null;                       // węzły: { efekty, muzyka, glosy, przyciszM, przyciszE, wyjscie }
const gl = { efekty: .8, muzyka: .55, glosy: 1 };
const TAU = Math.PI * 2;
const SR = 22050;                   // próbkowanie generowanych buforów

const ogr = (x, a, b) => x < a ? a : x > b ? b : x;
const liczba = (x, d) => Number.isFinite(x) ? x : d;

// ---------- cząstki DSP (liczone w JS, raz na bufor) ----------
function losowe(ziarno) { let s = ziarno >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const los = losowe(20260);
const szumL = () => los() * 2 - 1;

// filtr dwukwadratowy w miejscu; typ: lp, hp, bp
function filtruj(d, typ, f, q = .7, sr = SR, obiegi = 1) {
  const w = TAU * ogr(f, 10, sr * .45) / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (typ === 'lp') { b1 = 1 - cw; b0 = b2 = b1 / 2; }
  else if (typ === 'hp') { b1 = -(1 + cw); b0 = b2 = (1 + cw) / 2; }
  else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let o = 0; o < obiegi; o++) {            // 2 obiegi = stan ustalony dla pętli (bez trzasku na szwie)
    const zapis = o === obiegi - 1;
    for (let i = 0; i < d.length; i++) {
      const x = d[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      if (zapis) d[i] = y;
    }
  }
  return d;
}
function normuj(d, szczyt = .9) {
  let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  if (m > 0) { const k = szczyt / m; for (let i = 0; i < d.length; i++) d[i] *= k; }
  return d;
}
function buforZ(d, sr = SR) { const b = C.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); return b; }

// ---------- silniki ----------
// zaplony: [pozycja w cyklu 720° (0..1), siła]; obr: warstwy obrotów; rez: [Hz, dobroć, waga] wydechu
const rowno = (n, a) => Array.from({ length: n }, (_, i) => [i / n, a[i % a.length]]);
const TYPY = {
  r4:      { z: rowno(4, [1, .86, .95, .82]), obr: [900, 2600, 5000], ton: 92, zan: .34, szum: .35, rez: [[140, 2.5, .9], [420, 3, .5], [1100, 2, .2]], lp: 3200, red: 6200, gl: .85 },
  r4sport: { z: rowno(4, [1, .9, .97, .88]), obr: [950, 3200, 6000], ton: 118, zan: .3, szum: .55, rez: [[180, 3, .8], [620, 4, .75], [1700, 3, .4]], lp: 5000, red: 6800, gl: .9 },
  diesel:  { z: rowno(4, [1, .78, .9, .74]), obr: [850, 2000, 3800], ton: 74, zan: .28, szum: .3, klekot: 1, rez: [[110, 2.5, 1], [330, 3, .55], [900, 2, .25]], lp: 2600, red: 4800, gl: .9 },
  wankel:  { z: rowno(4, [1, .93, .98, .9]), obr: [1100, 3800, 7800], ton: 150, zan: .55, szum: .6, brap: 1, rez: [[220, 2, .7], [760, 4, .8], [2100, 3, .5]], lp: 5600, red: 9200, gl: .85 },
  maluch:  { z: [[0, 1], [.5, .72]], obr: [950, 2400, 4400], ton: 78, zan: .22, szum: .45, klekot: .35, rez: [[95, 3, 1], [300, 4, .7], [1300, 3, .25]], lp: 3400, red: 5200, gl: .85 },
  // dwusuw: zapłon co obrót na cylinder, suche terkotanie i dzwoniący wydech
  dwusuw:  { z: rowno(6, [1, .62, .88, .7, .95, .58]), drz: .02, obr: [900, 2300, 4200], ton: 104, zan: .3, szum: .5, klekot: .3, brap: .5, rez: [[160, 4, 1], [520, 5, .8], [1500, 3, .35]], lp: 3800, red: 4900, gl: .85 },
  hybryda: { z: rowno(4, [.9, .86, .9, .84]), obr: [1100, 2400, 4200], ton: 80, zan: .4, szum: .2, rez: [[130, 2, .8], [380, 2, .3]], lp: 1500, red: 5200, gl: .5, wycie: 1 },
  elektryk: { z: rowno(8, [.5, .5, .5, .5]), obr: [900, 3200, 8000], ton: 190, zan: .7, szum: .12, rez: [[300, 2, .5], [900, 3, .3]], lp: 2400, red: 12000, gl: .32, wycie: 1 },
  v6:      { z: rowno(6, [1, .88, .95, .9, .97, .86]), obr: [800, 2700, 5200], ton: 98, zan: .42, szum: .3, rez: [[125, 2.5, .9], [480, 3.5, .65], [1350, 2.5, .3]], lp: 3800, red: 6500, gl: .9 },
  // płaski wał krzyżowy: nierówny rozkład między bankami daje bulgot
  v8:      { z: [[0, 1], [.125, .5], [.25, .55], [.375, .95], [.5, .6], [.625, 1], [.75, .9], [.875, .45]], drz: .012, obr: [700, 2200, 4600], ton: 62, zan: .5, szum: .35, rez: [[75, 3, 1.1], [190, 3, .8], [650, 2.5, .3]], lp: 2800, red: 6000, gl: 1 },
  moto:    { z: rowno(4, [1, .92, .98, .9]), obr: [1300, 4800, 9200], ton: 160, zan: .3, szum: .5, rez: [[260, 3, .7], [900, 4, .8], [2600, 3, .5]], lp: 6500, red: 10800, gl: .8 }
};
const cacheSil = new Map();
function warstwa(typ, nr) {
  const klucz = typ + nr;
  if (cacheSil.has(klucz)) return cacheSil.get(klucz);
  const T = TYPY[typ], cel = T.obr[nr], rnd = losowe(1000 + nr * 37 + typ.length * 911 + typ.charCodeAt(0));
  const cykle = Math.max(6, Math.round(1.3 * cel / 120));
  const len = Math.round(cykle * 120 / cel * SR), ref = cykle * 120 * SR / len;
  const pob = new Float32Array(len), cyk = len / cykle;
  for (let c = 0; c < cykle; c++) {
    for (let k = 0; k < T.z.length; k++) {
      let [poz, a] = T.z[k];
      let jit = (rnd() - .5) * (T.drz || .004);
      a *= 1 + (rnd() - .5) * .16;
      if (T.brap && nr === 0) {                       // „brap brap": na wolnych obrotach nierówne zapłony
        const faza = (c * 4 + k) % 7;
        a *= faza < 3 ? 1.25 : faza === 3 ? .15 : .55;
        jit += (rnd() - .5) * .03;
      }
      const t0 = Math.round((c + poz + jit) * cyk), odstep = cyk / T.z.length;
      const zan = odstep * T.zan, dl = Math.round(Math.min(zan * 5, len / 2));
      const f = T.ton * (1 + nr * .12) * (1 + (k % 2) * .03);
      for (let i = 0; i < dl; i++) {
        const env = Math.exp(-i / zan) * Math.min(1, i / 8);
        let v = Math.sin(TAU * f * i / SR) * .9 + (rnd() * 2 - 1) * T.szum;
        if (T.klekot && i < SR * .004) v += (rnd() * 2 - 1) * T.klekot * (nr === 2 ? .9 : 1.8) * (1 - i / (SR * .004));
        pob[(t0 + i + len * 2) % len] += v * env * a;
      }
    }
  }
  const wy = new Float32Array(len);
  const baza = filtruj(pob.slice(), 'lp', T.lp * (1 + nr * .2), .7, SR, 2);
  for (let i = 0; i < len; i++) wy[i] = baza[i] * .55;
  for (const [f, q, w] of T.rez) { const r = filtruj(pob.slice(), 'bp', f, q, SR, 2); for (let i = 0; i < len; i++) wy[i] += r[i] * w * 1.6; }
  if (T.klekot) { const s = filtruj(pob.slice(), 'bp', 2600, 1.4, SR, 2); for (let i = 0; i < len; i++) wy[i] += s[i] * T.klekot * .5; }
  filtruj(wy, 'hp', 35, .7, SR, 2);
  // jednakowa głośność skuteczna + miękkie nasycenie
  let e = 0; for (let i = 0; i < len; i++) e += wy[i] * wy[i];
  const k = .34 / (Math.sqrt(e / len) || 1);
  for (let i = 0; i < len; i++) wy[i] = Math.tanh(wy[i] * k * 1.2) * .85;
  const wynik = { buf: buforZ(wy), ref };
  cacheSil.set(klucz, wynik);
  return wynik;
}

const aktywne = new Set();
const MAKS_SILNIKOW = 8;

function panorama(cel) {
  if (!C.createStereoPanner) { const g = C.createGain(); g.connect(cel); return { we: g, pan: null }; }
  const p = C.createStereoPanner(); p.connect(cel); return { we: p, pan: p.pan };
}

function silnik(typ) {
  const nazwa = TYPY[typ] ? typ : 'r4', T = TYPY[nazwa];
  let w = null, koniec = false;
  function buduj() {
    if (w || koniec || !C || aktywne.size >= MAKS_SILNIKOW) return;
    const P = panorama(N.przyciszE), wyj = C.createGain(); wyj.gain.value = 0;
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .9; lp.frequency.value = 900;
    lp.connect(wyj); wyj.connect(P.we);
    const war = [0, 1, 2].map(i => {
      const { buf, ref } = warstwa(nazwa, i);
      const src = C.createBufferSource(); src.buffer = buf; src.loop = true;
      const g = C.createGain(); g.gain.value = 0; src.connect(g); g.connect(lp);
      src.start(0, Math.random() * buf.duration);
      return { src, g, ref };
    });
    let wycie = null;
    if (T.wycie) {
      const g = C.createGain(); g.gain.value = 0; g.connect(wyj);
      const o = [1, 2.51].map((m, i) => { const o = C.createOscillator(); o.type = i ? 'sine' : 'triangle'; const gg = C.createGain(); gg.gain.value = i ? .35 : 1; o.connect(gg); gg.connect(g); o.start(); return { o, m }; });
      wycie = { g, o };
    }
    w = { P, wyj, lp, war, wycie };
    aktywne.add(w);
  }
  return {
    ustaw(obr, gaz = 0, glosnosc = 1, pan = 0) {
      if (!C || koniec) return;
      const v = ogr(liczba(glosnosc, 1), 0, 1.2);
      if (!w) { if (v < .01) return; buduj(); if (!w) return; }
      const t = C.currentTime, r = ogr(liczba(obr, T.obr[0]), T.obr[0] * .5, T.red * 1.15), g = ogr(liczba(gaz, 0), 0, 1);
      const [a, b, c] = w.war.map(x => x.ref), lr = Math.log(r);
      const x = lr < Math.log(b) ? ogr((lr - Math.log(a)) / Math.log(b / a), 0, 1) : 1 + ogr((lr - Math.log(b)) / Math.log(c / b), 0, 1);
      w.war.forEach((s, i) => {
        const d = Math.abs(x - i);
        s.g.gain.setTargetAtTime(d < 1 ? Math.cos(d * Math.PI / 2) : 0, t, .04);
        s.src.playbackRate.setTargetAtTime(ogr(r / s.ref, .35, 2.8), t, .03);
      });
      const u = r / T.red;
      w.lp.frequency.setTargetAtTime(450 + g * g * 4200 + u * 2600, t, .06);
      w.wyj.gain.setTargetAtTime(v * T.gl * (.4 + .4 * g + .2 * u), t, .05);
      if (w.P.pan) w.P.pan.setTargetAtTime(ogr(liczba(pan, 0), -1, 1), t, .05);
      if (w.wycie) {
        for (const { o, m } of w.wycie.o) o.frequency.setTargetAtTime((180 + r * .22) * m, t, .05);
        w.wycie.g.gain.setTargetAtTime(.1 + .22 * g, t, .08);
      }
    },
    stop() {
      koniec = true;
      if (!w) return;
      const s = w; w = null; aktywne.delete(s);
      const t = C.currentTime;
      s.wyj.gain.setTargetAtTime(0, t, .04);
      for (const x of s.war) x.src.stop(t + .25);
      if (s.wycie) for (const { o } of s.wycie.o) o.stop(t + .25);
      s.war[0].src.onended = () => { s.wyj.disconnect(); s.P.we.disconnect(); };
    }
  };
}

// ---------- syrena europejska dwutonowa ----------
function syrena() {
  let w = null, koniec = false;
  function buduj() {
    const P = panorama(N.przyciszE), wyj = C.createGain(); wyj.gain.value = 0; wyj.connect(P.we);
    const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = .7; bp.connect(wyj);
    // sygnał sterujący: -1 / +1 z krótkim przejściem (ni-no, ni-no)
    const sr = 8000, d = new Float32Array(sr * 1.3 | 0);
    for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = ogr(Math.min(t - .01, .66 - t) * 80, -1, 1); }
    const ster = C.createBufferSource(); ster.buffer = buforZ(d, sr); ster.loop = true;
    const zakres = C.createGain(); zakres.gain.value = 72; ster.connect(zakres);
    const osc = [['square', 1, .3], ['sawtooth', 1.004, .35]].map(([typ, m, a]) => {
      const o = C.createOscillator(); o.type = typ; o.frequency.value = 508 * m; zakres.connect(o.frequency);
      const g = C.createGain(); g.gain.value = a; o.connect(g); g.connect(bp); o.start(); return o;
    });
    ster.start();
    w = { P, wyj, zr: [ster, ...osc] };
  }
  return {
    ustaw(g = 1, pan = 0) {
      if (!C || koniec) return;
      if (!w) buduj();
      w.wyj.gain.setTargetAtTime(ogr(liczba(g, 1), 0, 1) * .55, C.currentTime, .08);
      if (w.P.pan) w.P.pan.setTargetAtTime(ogr(liczba(pan, 0), -1, 1), C.currentTime, .05);
    },
    stop() {
      koniec = true;
      if (!w) return;
      const t = C.currentTime; w.wyj.gain.setTargetAtTime(0, t, .05);
      for (const z of w.zr) z.stop(t + .3);
      w = null;
    }
  };
}

// ---------- pisk opon i toczenie (ciągłe; gasną same, gdy gra przestaje je odświeżać) ----------
let bialy = null, brazowy = null, piskW = null, toczW = null;
function szumy() {
  if (bialy) return;
  const a = new Float32Array(SR * 2), b = new Float32Array(SR * 2);
  let s = 0;
  for (let i = 0; i < a.length; i++) { a[i] = szumL() * .7; s = (s + szumL() * .06) * .985; b[i] = s; }
  bialy = buforZ(a); brazowy = buforZ(normuj(b, .9));
}
function petla(buf) { const s = C.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * buf.duration); return s; }
function zPodtrzymaniem(param, v) {
  const t = C.currentTime;
  param.cancelScheduledValues(t);
  param.setTargetAtTime(v, t, .04);
  param.setTargetAtTime(0, t + .3, .08);
}
function pisk(sila = 0) {
  if (!C) return;
  const v = ogr(liczba(sila, 0), 0, 1);
  if (!piskW) {
    if (v < .02) return;
    szumy();
    const wyj = C.createGain(); wyj.gain.value = 0; wyj.connect(N.przyciszE);
    const zr = petla(bialy);
    const pasma = [[880, 18, 2.6], [1340, 22, 1.8], [2650, 10, .7]].map(([f, q, a]) => {
      const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      const g = C.createGain(); g.gain.value = a; zr.connect(bp); bp.connect(g); g.connect(wyj); return { bp, f };
    });
    const drg = C.createOscillator(), drgG = C.createGain(); drg.frequency.value = 23; drgG.gain.value = 35;
    drg.connect(drgG); for (const p of pasma) drgG.connect(p.bp.frequency); drg.start();
    piskW = { wyj, pasma };
  }
  zPodtrzymaniem(piskW.wyj.gain, v * v * .5 + v * .4);
  for (const p of piskW.pasma) p.bp.frequency.setTargetAtTime(p.f * (.9 + .2 * v), C.currentTime, .1);
}
// nawierzchnia: 'asfalt'|'trawa'|'szuter'|'lod' albo mnożnik tarcia (1, .55, .25)
function toczenie(v = 0, naw = 'asfalt') {
  if (!C) return;
  const s = ogr(Math.abs(liczba(v, 0)) / 50, 0, 1);
  if (!toczW) {
    if (s < .01) return;
    szumy();
    const wyj = C.createGain(); wyj.gain.value = 0; wyj.connect(N.przyciszE);
    const galaz = (buf, typ, f, q) => { const fl = C.createBiquadFilter(); fl.type = typ; fl.frequency.value = f; fl.Q.value = q; const g = C.createGain(); g.gain.value = 0; petla(buf).connect(fl); fl.connect(g); g.connect(wyj); return { fl, g }; };
    toczW = { wyj, dol: galaz(brazowy, 'lowpass', 300, .6), gora: galaz(bialy, 'bandpass', 1800, .6) };
  }
  if (typeof naw === 'number') naw = naw > .8 ? 'asfalt' : naw > .4 ? 'trawa' : 'lod';
  const [dol, gora, f] = { asfalt: [1, .08, 1800], trawa: [.9, .45, 1100], szuter: [.8, .8, 2400], lod: [.3, .15, 4500] }[naw] || [1, .08, 1800];
  const t = C.currentTime;
  toczW.dol.g.gain.setTargetAtTime(dol * .8, t, .1);
  toczW.gora.g.gain.setTargetAtTime(gora, t, .1);
  toczW.dol.fl.frequency.setTargetAtTime(150 + s * 700, t, .1);
  toczW.gora.fl.frequency.setTargetAtTime(f * (.7 + .5 * s), t, .1);
  zPodtrzymaniem(toczW.wyj.gain, Math.sqrt(s) * s * .55 + s * .2);
}

// ---------- efekty jednorazowe: każdy to funkcja rysująca próbki ----------
const pusty = s => new Float32Array(Math.round(s * SR));
// ton: f -> f2 (wykładniczo), zanik tau, kształt: sin | kwadrat | pila
function ton(d, t, dl, f, a = .5, o = {}) {
  const { f2 = f, tau = dl / 3, atak = .003, fala = 'sin' } = o;
  let faza = 0;
  const i0 = Math.round(t * SR), n = Math.round(dl * SR);
  for (let i = 0; i < n && i0 + i < d.length; i++) {
    const s = i / SR;
    faza += f * Math.pow(f2 / f, i / n) / SR;
    const u = faza % 1;
    const v = fala === 'sin' ? Math.sin(TAU * u) : fala === 'kwadrat' ? (u < .5 ? .7 : -.7) : u * 2 - 1;
    d[i0 + i] += v * a * Math.min(1, s / atak, (n - i) / (SR * .004)) * Math.exp(-s / tau);
  }
}
// szum przefiltrowany z obwiednią
function szum(d, t, dl, a = .5, o = {}) {
  const { typ = 'bp', f = 1000, q = .8, tau = dl / 3, atak = .002 } = o;
  const n = Math.round(dl * SR), p = new Float32Array(n);
  for (let i = 0; i < n; i++) p[i] = szumL();
  filtruj(p, typ, f, q);
  normuj(p, 1);
  const i0 = Math.round(t * SR);
  for (let i = 0; i < n && i0 + i < d.length; i++) d[i0 + i] += p[i] * a * Math.min(1, i / SR / atak, (n - i) / (SR * .005)) * Math.exp(-i / SR / tau);
}
// gięta blacha: głuche łupnięcie + nieharmoniczne drgania + trzaski
function blachaProbki(d, t, moc) {
  ton(d, t, .25, 130, .9 * moc, { f2: 42, tau: .07 });
  szum(d, t, .18, .9 * moc, { typ: 'lp', f: 2400, tau: .04 });
  for (let k = 0; k < 14; k++) {
    const f = 170 * Math.pow(18, los());
    ton(d, t + los() * .03, .12 + los() * .35, f, moc * .22 * (1 - k / 22), { f2: f * (.93 + los() * .1), tau: .025 + los() * .09 });
  }
  for (let k = 0; k < 22; k++) { const s = los(); szum(d, t + .02 + s * s * .35, .008 + los() * .02, moc * .55 * (1 - s), { f: 1200 + los() * 4000, q: 2.5 }); }
}
function szkloProbki(d, t, moc) {
  szum(d, t, .12, .8 * moc, { typ: 'hp', f: 3500, tau: .03 });
  for (let k = 0; k < 45; k++) { const s = los(); ton(d, t + s * s * .7, .03 + los() * .12, 2200 + los() * 6500, moc * .2 * (1 - s * .6), { tau: .012 + los() * .035, atak: .0005 }); }
}
const FX = {
  kierunek: () => { const d = pusty(.05); ton(d, 0, .03, 900, .5, { f2: 500, tau: .008 }); szum(d, 0, .008, .35, { typ: 'hp', f: 2500 }); return [d, .22]; },
  klik: () => { const d = pusty(.07); ton(d, 0, .05, 1700, .6, { f2: 1100, tau: .012 }); szum(d, 0, .012, .4, { typ: 'hp', f: 4000 }); return [d, .5]; },
  kasa: () => {
    const d = pusty(.9);
    for (let k = 0; k < 5; k++) szum(d, k * .028, .025, .45, { f: 2200 + k * 300, q: 3 });
    for (const [t, f] of [[.14, 1568], [.25, 2093]]) for (const [m, a] of [[1, .4], [2.76, .18], [5.4, .08]]) ton(d, t, .6, f * m, a, { tau: .18 / Math.sqrt(m) });
    return [d, .6];
  },
  klucz: () => { // grzechotka
    const d = pusty(.55);
    for (let k = 0; k < 9; k++) { const t = k * .05 + (k > 4 ? .05 : 0); szum(d, t, .02, .7, { f: 2600 + los() * 500, q: 4, tau: .006 }); ton(d, t, .04, 940, .2, { tau: .012 }); }
    return [d, .65];
  },
  udarowy: () => {
    const d = pusty(1.05);
    for (let t = .02; t < .92; t += .034 - Math.min(.006, t * .01)) {
      szum(d, t, .026, .75, { f: 1700 + los() * 600, q: 1.2, tau: .008 });
      ton(d, t, .03, 2350, .22, { tau: .009 }); ton(d, t, .03, 190, .5, { tau: .01 });
    }
    ton(d, 0, .95, 240, .16, { f2: 620, tau: 2, fala: 'pila', atak: .05 });
    szum(d, .9, .14, .35, { typ: 'hp', f: 2500, tau: .05 });
    return [d, .8];
  },
  mlotek: () => { const d = pusty(.5); ton(d, 0, .15, 180, .8, { f2: 90, tau: .035 }); for (const [f, a] of [[640, .5], [1710, .35], [3240, .2]]) ton(d, 0, .45, f, a, { tau: .09 }); szum(d, 0, .03, .6, { f: 2000 }); return [d, .75]; },
  pompa: () => {
    const d = pusty(.8);
    szum(d, 0, .3, .7, { f: 750, q: 1.2, atak: .08, tau: .25 }); ton(d, .29, .08, 130, .5, { tau: .025 });
    szum(d, .36, .34, .6, { f: 1900, q: 1.5, atak: .05, tau: .12 }); ton(d, .36, .3, 210, .2, { f2: 320, tau: .2 });
    return [d, .65];
  },
  spawanie: () => {
    const d = pusty(1.1);
    for (let k = 0; k < 420; k++) szum(d, los() * 1.02, .003 + los() * .012, .2 + los() * .55, { typ: 'hp', f: 1500 + los() * 4000, tau: .004 });
    ton(d, 0, 1.08, 100, .2, { fala: 'pila', tau: 9, atak: .03 });
    szum(d, 0, 1.08, .22, { f: 3200, q: .6, tau: 9, atak: .03 });
    return [d, .6];
  },
  spray: () => { const d = pusty(.85); for (let k = 0; k < 4; k++) szum(d, k * .03, .02, .3, { f: 3000, q: 6 }); szum(d, .16, .65, .8, { typ: 'hp', f: 4200, tau: 1.2, atak: .03 }); return [d, .45]; },
  blacha: () => { const d = pusty(.75); blachaProbki(d, 0, .8); return [d, .75]; },
  szklo: () => { const d = pusty(1); szkloProbki(d, 0, 1); return [d, .7]; },
  zderzenie: () => {
    const d = pusty(1.3);
    blachaProbki(d, 0, 1); blachaProbki(d, .06 + los() * .05, .7); szkloProbki(d, .09, .45);
    ton(d, 0, .6, 75, 1, { f2: 30, tau: .14 }); szum(d, 0, .7, .5, { typ: 'lp', f: 600, tau: .15 });
    for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * 1.4);
    return [d, .95];
  },
  wystrzal: () => { const d = pusty(.8); szum(d, 0, .08, 1.4, { typ: 'lp', f: 5000, tau: .018, atak: .0003 }); ton(d, 0, .35, 150, 1, { f2: 40, tau: .08 }); szum(d, .03, .7, .3, { typ: 'lp', f: 900, tau: .2 }); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * 1.5); return [d, .95]; },
  trabka: () => {
    const d = pusty(.6);
    for (const f of [415, 523]) { ton(d, 0, .55, f, .35, { fala: 'pila', tau: 20, atak: .015 }); ton(d, 0, .55, f * 1.004, .25, { fala: 'kwadrat', tau: 20, atak: .015 }); }
    filtruj(d, 'lp', 2800, 1.2);
    return [d, .65];
  },
  odpada: () => {
    const d = pusty(1.3);
    ton(d, 0, .12, 520, .5, { f2: 180, tau: .05, fala: 'kwadrat' });
    for (const [t, m] of [[.16, 1], [.45, .65], [.66, .45], [.81, .3], [.91, .2]]) { ton(d, t, .2, 120, .6 * m, { f2: 60, tau: .04 }); for (const f of [480, 1130, 2270, 3400]) ton(d, t, .3, f * (.97 + los() * .06), .28 * m, { tau: .06 }); szum(d, t, .04, .5 * m, { f: 2500 }); }
    return [d, .75];
  },
  sukces: () => {
    const d = pusty(1.3);
    for (const [t, f, dl] of [[0, 523, .12], [.11, 659, .12], [.22, 784, .12], [.34, 1047, .8], [.34, 659, .8], [.34, 784, .8]]) { ton(d, t, dl, f, .28, { fala: 'kwadrat', tau: dl * .6 }); ton(d, t, dl, f * 2, .1, { tau: dl * .4 }); }
    filtruj(d, 'lp', 4200);
    return [d, .65];
  },
  porazka: () => { // puzon „łaa-łaa-łaaa"
    const d = pusty(1.6);
    for (const [t, f, dl] of [[0, 311, .3], [.33, 293, .3], [.66, 277, .3], [.99, 247, .55]]) ton(d, t, dl, f * 1.02, .5, { f2: f * .92, fala: 'pila', tau: 2, atak: .05 });
    filtruj(d, 'lp', 1100, 2.5);
    return [d, .6];
  },
  gwizdek: () => { const d = pusty(.65); for (let t = 0; t < .55; t += .045) { ton(d, t, .025, 2900, .5, { tau: 9 }); ton(d, t + .022, .025, 2650, .4, { tau: 9 }); } szum(d, 0, .58, .12, { f: 2800, q: 3, tau: 9 }); return [d, .4]; },
  start3: () => { const d = pusty(.35); ton(d, 0, .3, 440, .7, { tau: 1, fala: 'kwadrat' }); filtruj(d, 'lp', 2500); return [d, .55]; },
  startGo: () => { const d = pusty(.8); ton(d, 0, .7, 880, .6, { tau: .8, fala: 'kwadrat' }); ton(d, 0, .7, 1320, .2, { tau: .6 }); filtruj(d, 'lp', 3800); return [d, .65]; },
  pies: () => { // Azor: hau hau
    const d = pusty(.65);
    for (const t of [0, .28]) {
      const p = pusty(.2);
      ton(p, 0, .18, 430, .9, { f2: 250, fala: 'pila', tau: .08, atak: .012 }); szum(p, 0, .15, .35, { f: 1200, tau: .05, atak: .01 });
      const a = filtruj(p.slice(), 'bp', 750, 3), b = filtruj(p.slice(), 'bp', 1500, 4);
      const i0 = Math.round(t * SR); for (let i = 0; i < p.length; i++) d[i0 + i] += a[i] * 1.6 + b[i] + p[i] * .15;
    }
    return [d, .7];
  },
  bieg: () => { const d = pusty(.2); ton(d, 0, .09, 210, .7, { f2: 120, tau: .025 }); szum(d, 0, .03, .5, { f: 2200, q: 2 }); ton(d, .07, .08, 330, .4, { tau: .018 }); szum(d, .07, .02, .4, { f: 3000, q: 2 }); return [d, .45]; },
  nitro: () => { const d = pusty(1.3); szum(d, 0, 1.25, .8, { f: 1400, q: .5, atak: .12, tau: .7 }); szum(d, 0, 1.25, .5, { typ: 'lp', f: 300, atak: .08, tau: .6 }); ton(d, 0, 1.1, 200, .25, { f2: 900, tau: .9, atak: .2 }); return [d, .7]; },
  syk: () => { const d = pusty(1.1); szum(d, 0, 1.05, .8, { typ: 'hp', f: 3000, tau: .4, atak: .02 }); ton(d, 0, .8, 5200, .06, { f2: 3800, tau: .3 }); return [d, .5]; },
  chlup: () => {
    const d = pusty(.8);
    szum(d, 0, .35, .8, { typ: 'lp', f: 1500, tau: .09, atak: .012 });
    for (let k = 0; k < 14; k++) { const f = 250 + los() * 700; ton(d, .05 + los() * .55, .06, f, .3, { f2: f * 2.2, tau: .02 }); }
    return [d, .65];
  },
  drzwi: () => { const d = pusty(.45); szum(d, 0, .02, .4, { f: 2500, q: 3 }); ton(d, .06, .25, 110, .9, { f2: 55, tau: .05 }); szum(d, .06, .12, .6, { typ: 'lp', f: 900, tau: .03 }); ton(d, .06, .2, 420, .15, { tau: .04 }); return [d, .7]; }
};
const cacheFx = new Map(), ostatnie = new Map();
let grajace = 0;
function fx(nazwa, o = {}) {
  if (!C || !FX[nazwa]) return;
  const t = C.currentTime;
  if (grajace > 24 || (ostatnie.has(nazwa) && t - ostatnie.get(nazwa) < .045)) return;
  ostatnie.set(nazwa, t);
  let lista = cacheFx.get(nazwa);
  if (!lista) cacheFx.set(nazwa, lista = []);
  const zderz = nazwa === 'blacha' || nazwa === 'zderzenie' || nazwa === 'szklo';
  let w;
  if (lista.length < (zderz ? 3 : 1)) { const [d, g] = FX[nazwa](); normuj(d, .95); lista.push(w = { buf: buforZ(d), g }); }
  else w = lista[Math.random() * lista.length | 0];
  const src = C.createBufferSource(); src.buffer = w.buf;
  src.playbackRate.value = zderz || nazwa === 'mlotek' ? .9 + Math.random() * .2 : 1;
  const g = C.createGain(); g.gain.value = w.g * 1.4 * (.2 + .8 * ogr(liczba(o.sila, 1), 0, 1));
  const P = panorama(N.przyciszE); if (P.pan) P.pan.value = ogr(liczba(o.pan, 0), -1, 1);
  src.connect(g); g.connect(P.we);
  grajace++;
  src.onended = () => { grajace--; g.disconnect(); P.we.disconnect(); };
  src.start();
}

// ---------- muzyka (utwory własne) ----------
const NUTY = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midi = s => s ? NUTY[s.slice(0, -1)] + 12 * (+s.slice(-1) + 1) : 0;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// takt = 16 szesnastek; "." pauza, "-" przedłużenie
const takt = s => {
  const t = s.trim().split(/\s+/), w = [];
  t.forEach((x, i) => { if (x === '.' || x === '-') return; let dl = 1; while (t[i + dl] === '-') dl++; w[i] = [midi(x), dl]; });
  return w;
};

const UTWORY = {
  garaz: { // leniwy funk-bluesik w A
    bpm: 90, swing: .3, gl: .9,
    akordy: ['A2 G3 C#4 E4', 'A2 G3 C#4 E4', 'D3 F#3 C4 E4', 'A2 G3 C#4 E4', 'E3 G#3 D4 F#4', 'D3 F#3 C4 E4', 'A2 G3 C#4 E4', 'E3 G#3 D4 G4'],
    bas: ['0 . . 0 . . 12 . 10 . . 7 . . 3 4', '0 . 0 . . . 7 . 10 - 12 . . . 10 7'],
    stopa: 'x......x..x.....', werbel: '....x.......x..o', hat: 'x.x.x.x.x.x.x.xo',
    stab: '..x...x....x..x.',
    melodia: [
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .',
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . E4 G4 A4 - C5 .',
      'C#5 - - . A4 . G4 . E4 - - . . . . .', '. . G4 A4 - . C5 . A4 . G4 E4 - . . .', 'F#4 - - . A4 . C5 . B4 - A4 . F#4 . . .', 'E4 - G4 . A4 - - - - . . . . . . .',
      'G#4 . B4 . D5 - - . B4 - . . . . . .', 'A4 . F#4 . D4 - . . F#4 . A4 . C5 - . .', 'C#5 . E5 - - . C#5 . A4 - G4 . E4 . G4 .', 'G#4 - - . E4 . D4 . E4 - - - . . . .']
  },
  wyscig: { // szybki rock z syntezatorem, e-moll
    bpm: 152, swing: 0, gl: .8,
    akordy: ['E2 B2 E3', 'E2 B2 E3', 'C3 G3 C4', 'D3 A3 D4', 'E2 B2 E3', 'G2 D3 G3', 'C3 G3 C4', 'B2 F#3 B3'],
    bas: ['0 . 0 . 0 . 12 . 0 . 0 . 7 . 10 .', '0 . 0 . 12 . 0 . 0 . 7 . 10 . 11 .'],
    stopa: 'x.....x.x.x.....', werbel: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.',
    gitara: 'x.xx..x.x.xx..x.',
    melodia: [
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .',
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . B4 . D5 . E5 . F#5 .',
      'G5 - - - E5 - . . B4 . E5 . G5 . F#5 .', 'E5 - - - - - . . . . B4 . D5 . E5 .', 'E5 - G5 - . . E5 - D5 . C5 . G4 - - .', 'F#5 - - - A5 - - - F#5 . E5 . D5 - - .',
      'E5 . E5 . B4 . E5 . G5 - F#5 - E5 - D5 .', 'B4 - D5 - G5 - - - A5 . G5 . D5 - - .', 'C5 . E5 . G5 . C6 - - - B5 . G5 . E5 .', 'F#5 - - - D#5 - - - B4 - - - D#5 - F#5 -']
  },
  noc: { // synthwave, a-moll
    bpm: 96, swing: 0, gl: .85,
    akordy: ['A3 C4 E4 A4', 'F3 A3 C4 F4', 'C4 E4 G4 C5', 'G3 B3 D4 G4', 'A3 C4 E4 A4', 'F3 A3 C4 F4', 'D3 F3 A3 D4', 'E3 G#3 B3 E4'],
    bas: ['0 . 12 . 0 . 12 . 0 . 12 . 0 . 12 .'],
    stopa: 'x...x...x...x...', werbel: '....x.......x...', hat: '..x...x...x...xx',
    pad: true, arp: [0, 1, 2, 3, 2, 1, 2, 3],
    melodia: [
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .',
      '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .',
      'E5 - - - - - D5 - C5 - - - A4 - - -', 'C5 - - - - - - - . . A4 . C5 . F5 -', 'E5 - - - G5 - - - E5 - D5 - C5 - - -', 'D5 - - - - - - - - - - - . . . .',
      'A5 - - - - - G5 - E5 - - - C5 - D5 -', 'F5 - - - E5 - - - C5 - - - - - - -', 'D5 - - - F5 - - - A5 - - - F5 - - -', 'G#5 - - - - - - - B4 - - - E5 - - -']
  }
};
for (const u of Object.values(UTWORY)) {
  u.akordy = u.akordy.map(a => a.split(' ').map(midi));
  u.bas = u.bas.map(s => s.split(' ').map(x => x === '.' || x === '-' ? null : +x));
  u.melodia = u.melodia.map(takt);
}

let muz = null, zegar = null, chciana = null, przester = null, werbelBuf = null;

function nuta(cel, typ, f, t, dl, a, o = {}) {
  const { atak = .005, pusc = .05, lp = 0, lp2 = 0, q = 1, rozstroj = 0, zanik = 0 } = o;
  const g = C.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(a, t + atak);
  if (zanik) g.gain.setTargetAtTime(0, t + atak, zanik);
  else g.gain.setValueAtTime(a, t + Math.max(atak, dl - pusc));
  g.gain.linearRampToValueAtTime(0, t + dl + pusc);
  let we = g;
  if (lp) {
    const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = q;
    fl.frequency.setValueAtTime(lp, t);
    if (lp2) fl.frequency.setTargetAtTime(lp2, t, dl / 3);
    fl.connect(g); we = fl;
  }
  g.connect(cel);
  for (const c of rozstroj ? [-rozstroj, rozstroj] : [0]) {
    const os = C.createOscillator(); os.type = typ; os.frequency.value = f; os.detune.value = c;
    os.connect(we); os.start(t); os.stop(t + dl + pusc + .02);
  }
}
function uderz(cel, buf, t, a, typ, f, dl, q = .7) {
  const s = C.createBufferSource(); s.buffer = buf;
  const fl = C.createBiquadFilter(); fl.type = typ; fl.frequency.value = f; fl.Q.value = q;
  const g = C.createGain(); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + dl);
  s.connect(fl); fl.connect(g); g.connect(cel); s.start(t, Math.random()); s.stop(t + dl + .02);
}
function stopa(cel, t, a) {
  const o = C.createOscillator(), g = C.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
  g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
  o.connect(g); g.connect(cel); o.start(t); o.stop(t + .27);
}

function zagrajKrok(m, krok, t) {
  const u = m.u, W = m.wyj, s = krok % 16, nrT = Math.floor(krok / 16) % u.melodia.length, ak = u.akordy[nrT % u.akordy.length];
  const szes = 60 / u.bpm / 4;
  if (s % 4 === 2) t += szes * u.swing;
  if (s % 2 === 1) t += szes * u.swing * .5;
  if (u.stopa[s] === 'x') stopa(W, t, .5);
  if (u.werbel[s] !== '.') {
    const a = u.werbel[s] === 'o' ? .09 : .26;
    uderz(W, bialy, t, a, 'bandpass', 1900, u.pad ? .28 : .16);
    nuta(W, 'triangle', 190, t, .07, a * .7, { zanik: .025 });
  }
  if (u.hat[s] !== '.') uderz(W, bialy, t, s % 4 === 0 ? .1 : .065, 'highpass', 7500, u.hat[s] === 'o' ? .2 : .045);
  const b = u.bas[nrT % u.bas.length][s];
  if (b !== null && b !== undefined) {
    let n = ak[0] + b; if (n >= ak[0] + 12 && ak[0] > 47) n -= 12;
    nuta(W, u.pad ? 'sawtooth' : u.gitara ? 'sawtooth' : 'square', hz(n - (ak[0] > 47 ? 12 : 0)), t, szes * 1.6, u.gitara ? .2 : .19, { lp: 1400, lp2: 220, q: 3 });
    nuta(W, 'sine', hz(n - (ak[0] > 47 ? 12 : 0)), t, szes * 1.6, .2);
  }
  if (u.stab && u.stab[s] === 'x') for (const n of ak.slice(1)) nuta(W, 'square', hz(n), t, szes * .8, .045, { lp: 3200, lp2: 600, q: 4 });
  if (u.gitara && u.gitara[s] === 'x') for (const n of ak) nuta(m.drive, 'sawtooth', hz(n), t, szes * (u.gitara[s + 1] === '.' ? 1.7 : .8), .07, { rozstroj: 8 });
  if (u.pad && s === 0) for (const n of ak.slice(0, 3)) nuta(W, 'sawtooth', hz(n), t, szes * 16, .035, { atak: .3, pusc: .4, lp: 1100, rozstroj: 11 });
  if (u.arp) nuta(m.echo, 'square', hz(ak[u.arp[s % u.arp.length]] + 12), t, szes * .7, .025, { lp: 2400, zanik: .07 });
  const n = u.melodia[nrT][s];
  if (n) {
    const dl = szes * n[1] * .92;
    if (u.gitara) nuta(m.echo, 'square', hz(n[0]), t, dl, .065, { lp: 3800, rozstroj: 6 });
    else if (u.pad) nuta(m.echo, 'sawtooth', hz(n[0]), t, dl, .06, { atak: .04, pusc: .15, lp: 2600, rozstroj: 9 });
    else { nuta(W, 'triangle', hz(n[0]), t, dl, .17, { atak: .008, pusc: .08 }); nuta(W, 'sine', hz(n[0] + 12), t, dl, .06, { zanik: .12 }); }
  }
}

function zbudujMuzyke(nazwa) {
  const u = UTWORY[nazwa];
  szumy();
  const wyj = C.createGain(); wyj.gain.value = 0; wyj.connect(N.przyciszM);
  wyj.gain.setTargetAtTime(u.gl, C.currentTime, .3);
  const echo = C.createGain(); echo.connect(wyj);
  const op = C.createDelay(1), zw = C.createGain(), mokre = C.createGain();
  op.delayTime.value = 60 / u.bpm * .75; zw.gain.value = .32; mokre.gain.value = .45;
  echo.connect(op); op.connect(zw); zw.connect(op); op.connect(mokre); mokre.connect(wyj);
  if (!przester) { przester = new Float32Array(1024); for (let i = 0; i < 1024; i++) przester[i] = Math.tanh((i / 511.5 - 1) * 5); }
  const drive = C.createGain(); drive.gain.value = 2.5;
  const sh = C.createWaveShaper(); sh.curve = przester;
  const kol = C.createBiquadFilter(); kol.type = 'lowpass'; kol.frequency.value = 3200;
  const po = C.createGain(); po.gain.value = .16;
  drive.connect(sh); sh.connect(kol); kol.connect(po); po.connect(wyj);
  return { nazwa, u, wyj, echo, drive, krok: 0, czas: C.currentTime + .1 };
}
// harmonogram z wyprzedzeniem
function pompuj(doCzasu) {
  if (!muz) return;
  const szes = 60 / muz.u.bpm / 4;
  if (muz.czas < C.currentTime) muz.czas = C.currentTime + .05;   // po uśpieniu karty nie nadrabiamy
  while (muz.czas < doCzasu) { zagrajKrok(muz, muz.krok, muz.czas); muz.krok++; muz.czas += szes; }
}
const wyprzedzenie = () => C.currentTime + (typeof document !== 'undefined' && document.hidden ? 1.5 : .25);
function muzyka(nazwa) {
  chciana = UTWORY[nazwa] ? nazwa : null;
  if (!C || muz?.nazwa === chciana) return;
  if (muz) {
    const stara = muz.wyj;
    stara.gain.setTargetAtTime(0, C.currentTime, .15);
    setTimeout(() => stara.disconnect(), 1500);
    muz = null;
  }
  if (!chciana) { clearInterval(zegar); zegar = null; return; }
  muz = zbudujMuzyke(chciana);
  pompuj(wyprzedzenie());
  if (!zegar) zegar = setInterval(() => { if (C.state === 'running') pompuj(wyprzedzenie()); }, 60);
}

// ---------- start i głośność ----------
function wznow() { if (C && C.state !== 'running' && C.state !== 'closed' && !document.hidden) C.resume?.()?.catch?.(() => {}); }

function start(kontekst) {                       // argument tylko dla testów (OfflineAudioContext)
  try {
    if (C && !kontekst) { wznow(); return true; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!kontekst && !AC) return false;
    const c = kontekst || new AC({ latencyHint: 'interactive' });
    const gain = (v, cel) => { const g = c.createGain(); g.gain.value = v; g.connect(cel); return g; };
    // wyjście: kompresor + miękkie ograniczenie, żeby nic nie przesterowało
    const sh = c.createWaveShaper(), k = new Float32Array(2049);
    for (let i = 0; i < k.length; i++) { const x = i / 1024 - 1, a = Math.abs(x); k[i] = Math.sign(x) * (a < .75 ? a : .75 + .22 * Math.tanh((a - .75) / .22)); }
    sh.curve = k; sh.connect(c.destination);
    const komp = c.createDynamicsCompressor();
    komp.threshold.value = -14; komp.knee.value = 12; komp.ratio.value = 4; komp.attack.value = .004; komp.release.value = .2;
    komp.connect(sh);
    const przed = gain(.8, komp);
    const efekty = gain(gl.efekty, przed), muzykaG = gain(gl.muzyka, przed), glosy = gain(gl.glosy, przed);
    C = c;
    N = { efekty, muzyka: muzykaG, glosy, przyciszE: gain(1, efekty), przyciszM: gain(1, muzykaG), wyjscie: przed };
    bialy = brazowy = piskW = toczW = null; muz = null; aktywne.clear(); cacheFx.clear(); cacheSil.clear(); ostatnie.clear(); grajace = 0;
    szumy();
    if (!kontekst && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { if (document.hidden) C.suspend?.()?.catch?.(() => {}); else wznow(); });
      for (const z of ['pointerdown', 'keydown', 'touchend']) addEventListener(z, wznow, { passive: true });
      addEventListener('pageshow', wznow);
      wznow();
    }
    if (chciana) { const n = chciana; chciana = null; muzyka(n); }
    return true;
  } catch (e) { console.warn('dźwięk:', e.message); C = N = null; return false; }
}

function glosnosc(o = {}) {
  for (const k of ['efekty', 'muzyka', 'glosy']) {
    if (!Number.isFinite(o[k])) continue;
    gl[k] = ogr(o[k], 0, 1);
    if (N) N[k].gain.setTargetAtTime(gl[k], C.currentTime, .03);
  }
  return { ...gl };
}
// przyciszenie muzyki (i lekko efektów) na czas kwestii lektora
function przycisz(tak) {
  if (!N) return;
  N.przyciszM.gain.setTargetAtTime(tak ? .28 : 1, C.currentTime, tak ? .08 : .35);
  N.przyciszE.gain.setTargetAtTime(tak ? .6 : 1, C.currentTime, tak ? .08 : .3);
}
// zabezpieczenie: żadne wywołanie dźwięku nie może wywrócić gry
const bezpiecznie = f => (...a) => { try { return f(...a); } catch (e) { console.warn('dźwięk:', e.message); } };
const uchwyt = f => (...a) => { const u = f(...a); return { ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, bezpiecznie(v)])) }; };

export const D = {
  start, glosnosc,
  fx: bezpiecznie(fx),
  silnik: uchwyt(silnik),
  syrena: uchwyt(syrena),
  pisk: bezpiecznie(pisk),
  toczenie: bezpiecznie(toczenie),
  muzyka: bezpiecznie(muzyka),
  przycisz: bezpiecznie(przycisz),
  // dla glosy.js i testów
  kontekst: () => C,
  szynaGlosow: () => N?.glosy || null,
  glosnosci: () => ({ ...gl }),
  _pompuj: t => pompuj(t),
  SILNIKI: Object.keys(TYPY), FX: Object.keys(FX), MUZYKA: Object.keys(UTWORY)
};
export default D;
