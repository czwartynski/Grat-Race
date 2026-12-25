// Sztuczni kierowcy: rywale na trasie, policja i derby. Sterują wyłącznie przez pojazd.wej.
import { maksSkret } from './fizyka.js';

const G = 9.81;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const kat = a => Math.atan2(Math.sin(a), Math.cos(a));

// punkt świata w układzie auta: lx (+ = lewo), lz (+ = przód)
function lokalnie(p, x, z) {
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw), dx = x - p.x, dz = z - p.z;
  const lx = dx * c - dz * s, lz = dx * s + dz * c;
  return { lx, lz, d: Math.hypot(lx, lz), a: Math.atan2(lx, lz) };
}
function skretNa(p, cel) {
  if (Math.abs(cel.a) > 1.5) return Math.sign(cel.a) || 1;
  const d = Math.atan(2 * p.spec.wb * Math.sin(cel.a) / Math.max(3, cel.d));
  return clamp(d / maksSkret(p.v, p.spec.wb) * 1.1, -1, 1);
}
function predkosc(p, cel, gazMax = 1) {
  const w = p.wej, d = cel - p.v;
  w.gaz = 0; w.hamulec = 0;
  if (p.bieg === -1) { w.gaz = 1; return; }              // wyjście ze wstecznego
  if (d > 0) w.gaz = clamp(d * 0.45 + 0.1, 0, gazMax);
  else if (d < -0.8 && p.v > 1.5) w.hamulec = clamp(-d * 0.3, 0, 1);
}

// w poślizgu odpuść gaz i hamulec, niech opony złapią
function ratujPoslizg(p) {
  const bok = p.vx * Math.cos(p.yaw) - p.vz * Math.sin(p.yaw);
  if (Math.abs(bok) > 2.5) { p.wej.gaz = Math.min(p.wej.gaz, 0.12); p.wej.nitro = 0; if (p.bieg > 0) p.wej.hamulec = 0; }
}

// wykrywanie zablokowania i manewr cofania
class Odblokowanie {
  constructor() { this.stoi = 0; this.cofa = 0; this.kier = 0; }
  krok(dt, p, skret, chce) {
    if (this.cofa > 0) {
      this.cofa -= dt;
      p.wej.gaz = 0; p.wej.hamulec = 1; p.wej.skret = this.kier; p.wej.nitro = 0; p.wej.reczny = 0;
      return true;
    }
    this.stoi = chce && Math.abs(p.v) < 1.2 ? this.stoi + dt : Math.max(0, this.stoi - dt * 2);
    if (this.stoi > 1.6) { this.stoi = 0; this.cofa = 1.8; this.kier = -Math.sign(skret || 1) * 0.8; }
    return false;
  }
}

export class Kierowca {
  constructor(pojazd, trasa, o = {}) {
    this.p = pojazd; this.trasa = trasa;
    this.um = o.umiejetnosc ?? 0.6; this.agr = o.agresja ?? 0.4; this.gumka = !!o.gumka; this.gracz = o.gracz || null;
    this.s = undefined; this.offset = 0; this.odb = new Odblokowanie(); this.t = this.um * 10;
  }
  _rzut(q, s) { return this.trasa.rzut(q.x, q.z, s); }
  _roznica(a, b) {
    let d = a - b; const L = this.trasa.dl;
    if (this.trasa.petla && L) { d = ((d % L) + L) % L; if (d > L / 2) d -= L; }
    return d;
  }
  krok(dt, wszystkie = []) {
    const p = this.p, t = this.trasa, um = this.um;
    this.t += dt;
    const tu = this._rzut(p, this.s); this.s = tu.s;
    const pol = Math.max(1.5, (t.szer || 10) / 2 - 1.3);

    let guma = 1;
    if (this.gumka) {
      const g = this.gracz || wszystkie[0];
      if (g && g !== p) guma = 1 + clamp(this._roznica(this._rzut(g).s, this.s) / 1500, -0.06, 0.06);
    }
    const mu = p.spec.mu * (p.swiat?.tarcie ? clamp(p.swiat.tarcie(p.x, p.z), 0.25, 1) : 1);
    const aBok = G * mu * (0.58 + 0.27 * um + 0.04 * this.agr) * guma, aHam = G * mu * (0.45 + 0.3 * um);

    // prędkość z krzywizny z wyprzedzeniem hamowania
    let cel = Math.min(120, t.vmax || 120);
    const v = Math.max(0, p.v), zasieg = v * v / (2 * aHam) + 25;
    for (let d = 0; d <= zasieg; d += 4) {
      const k = Math.abs(t.pkt(this.s + d).krzyw || 0);
      if (k < 1e-4) continue;
      cel = Math.min(cel, Math.sqrt(aBok / k + 2 * aHam * Math.max(0, d - v * 0.15)));
    }
    if (!t.petla && t.dl && this.s > t.dl - 3) cel = 0;

    // wyprzedzanie i omijanie
    let off = 0, przed = null, odl = 8 + v * 0.9;
    for (const q of wszystkie) {
      if (q === p) continue;
      const r = this._rzut(q), ds = this._roznica(r.s, this.s);
      if (ds > -3 && ds < odl && Math.abs(r.bok - tu.bok) < 3.2) { przed = { q, r, ds }; odl = ds; }
    }
    if (przed && (p.v > przed.q.v - 1 || przed.ds < 8)) {
      const b = przed.r.bok, lewo = pol - b, prawo = b + pol;
      let strona = this._strona && (this._strona > 0 ? lewo : prawo) > 2.3 ? this._strona : lewo > prawo ? 1 : -1;
      this._strona = strona;
      off = clamp(b + strona * 2.8, -pol, pol);
      // nie wjeżdżaj w kuper: hamuj, póki nie ma miejsca obok
      if (Math.abs(tu.bok - b) < 2.1 && przed.ds > 0) cel = Math.min(cel, Math.max(3, Math.sqrt(Math.max(0, przed.q.v) ** 2 + aHam * Math.max(0, przed.ds - 5.5)) + this.agr * 2));
    } else this._strona = 0;
    this.offset += clamp(off - this.offset, -dt * 4, dt * 4);

    const Ld = 5 + v * (0.5 - 0.15 * um);
    const pk = t.pkt(this.s + Ld);
    const boki = this.offset + Math.sin(this.t * 0.7) * (1 - um) * 0.6;
    const cpt = lokalnie(p, pk.x + Math.cos(pk.yaw) * boki, pk.z - Math.sin(pk.yaw) * boki);
    let skret = skretNa(p, cpt);
    if (Math.abs(cpt.a) > 0.9) cel = Math.min(cel, 7);
    if (Math.abs(tu.bok) > pol + 1.5) cel = Math.min(cel, 14);   // powrót na tor bez szarży
    // auto tuż obok: nie zajeżdżaj mu drogi
    for (const q of wszystkie) {
      if (q === p) continue;
      const l = lokalnie(p, q.x, q.z);
      if (Math.abs(l.lz) < 4.5 && Math.abs(l.lx) < 2.8) skret = clamp(skret - Math.sign(l.lx || 1) * (2.8 - Math.abs(l.lx)) * 0.12, -1, 1);
    }
    p.wej.skret = skret; p.wej.reczny = 0;
    predkosc(p, cel);
    p.wej.nitro = p.nitro > 0 && cel - v > 12 && Math.abs(skret) < 0.15 ? 1 : 0;
    ratujPoslizg(p);
    this.odb.krok(dt, p, skret, cel > 3);
  }
}

// ta sama trasa w przeciwnym kierunku (ruch z naprzeciwka)
export const odwrotna = t => ({ ...t, dl: t.dl, szer: t.szer, petla: t.petla, pkt: s => { const q = t.pkt(t.dl - s); return { ...q, yaw: kat(q.yaw + Math.PI), krzyw: -(q.krzyw || 0) }; }, rzut: (x, z, s) => { const q = t.rzut(x, z, s === undefined ? undefined : t.dl - s); return { ...q, s: t.dl - q.s, bok: -q.bok }; } });

/* Zwykły kierowca w mieście: prawy pas, spokojnie, nikogo nie taranuje. Co chwilę sprawdza kilka torów jazdy
   (swój pas, przytulenie do krawężnika, minięcie lewą stroną) i wybiera ten, na którym przez najbliższe sekundy nikogo nie będzie;
   gdy wolnego toru nie ma, hamuje i czeka. */
export class Uliczny {
  constructor(p, trasa, o = {}) { this.p = p; this.trasa = trasa; this.pas = o.pas ?? -2.7; this.vmax = o.vmax ?? 11; this.s = undefined; this.off = this.pas; this.cel = this.pas; this.odb = new Odblokowanie(); this.tM = Math.random() * .2; this.blok = 0; this.vCel = this.vmax; }
  /* kiedy (s) na torze o danym przesunięciu dojdzie do zbliżenia; Infinity = droga wolna */
  _kiedy(off, wsz, v) {
    const p = this.p, t = this.trasa; let kto = null;
    const blisko = wsz.filter(q => q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 60);
    if (!blisko.length) return { T: Infinity };
    for (let T = .15; T <= 3.6; T += .23) {
      const k = Math.min(1, T * Math.max(.45, v / 9)), bok = this.off + (off - this.off) * k, c = t.pkt(this.s + v * T), x = c.x + Math.cos(c.yaw) * bok, z = c.z - Math.sin(c.yaw) * bok, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw);
      for (const q of blisko) {
        const dx = q.x + (q.vx || 0) * T - x, dz = q.z + (q.vz || 0) * T - z, w = Math.abs(dx * cs - dz * sn), d = dx * sn + dz * cs, obr = Math.abs(Math.sin(kat(q.yaw - c.yaw))), dl = ((p.spec.L || 4.4) + (q.spec?.L || 4.4)) / 2;
        if (Math.abs(d) < dl + .9 && w < 2.25 + obr * 1.4) { kto = q; return { T, kto }; }
      }
    }
    return { T: Infinity };
  }
  krok(dt, wsz = []) {
    const p = this.p, t = this.trasa, r = t.rzut(p.x, p.z, this.s); this.s = r.s; const v = Math.max(0, p.v), pol = (t.szer || 13) / 2 - 1.15;
    this.tM -= dt;
    if (this.tM <= 0) {
      this.tM = .12; const vP = Math.max(4.5, v); let naj = null;
      /* zanim wyjedzie na lewy pas, patrzy daleko: z naprzeciwka nikt, a auto przed nim naprawdę stoi albo się wlecze */
      let zNap = false; if (this.off < this.pas + .9) for (const q of wsz) { if (q === p || Math.cos(q.yaw - p.yaw) > -.3 || q.v < 1) continue; const l = lokalnie(p, q.x, q.z); if (l.lz < 0 || l.lz > 105 || Math.abs(l.lx) > 30) continue; if (t.rzut(q.x, q.z).bok > 0) zNap = true; else { zNap = false; break; } } // ktoś pod prąd naszym pasem: wolno uciekać w lewo
      for (const o of [this.pas, this.pas - 1.3, -pol, this.pas + 1.2, .4, 2.6]) { const k = this._kiedy(o, wsz, vP), koszt = (k.T === Infinity ? 0 : 60 / (k.T + .3)) + Math.abs(o - this.pas) * (o > 0 ? 2.2 : .8) + Math.abs(o - this.cel) * .5 + (zNap && o > this.pas + 1 ? 90 : 0); if (!naj || koszt < naj.koszt) naj = { o, k, koszt }; }
      this.cel = naj.o; this.kto = naj.k.kto || null;
      let c = this.vmax; for (let d = 0; d < 30; d += 4) { const k = Math.abs(t.pkt(this.s + d).krzyw || 0); if (k > 1e-3) c = Math.min(c, Math.sqrt(3.2 / k + 5 * d)); }
      if (this.kto) { // nie ma jak minąć: dopasuj się do tego przed tobą albo stań
        const q = this.kto, l = lokalnie(p, q.x, q.z), vq = Math.max(0, q.vx * Math.sin(p.yaw) + q.vz * Math.cos(p.yaw)), gap = l.lz - ((p.spec.L || 4.4) + (q.spec?.L || 4.4)) / 2 - 1.8;
        if (l.lz > 0) c = Math.min(c, gap <= 0 ? 0 : Math.sqrt(vq * vq + 5 * gap)); else if (naj.k.T < 1.5) c = this.vmax;
      } else if (Math.abs(this.cel - this.pas) > 1) c = Math.min(c, 8);
      for (const q of wsz) { // odstęp od auta przed maską, także gdy jedzie równo: może nagle stanąć
        if (q === p) continue; const l = lokalnie(p, q.x, q.z); if (l.lz < 0 || l.lz > 40 || Math.abs(l.lx) > 1.95) continue; const yq = Math.cos(q.yaw - p.yaw), vq = Math.max(0, q.vx * Math.sin(p.yaw) + q.vz * Math.cos(p.yaw)), gap = l.lz - ((p.spec.L || 4.4) + (q.spec?.L || 4.4)) / 2 - 2; if (yq < .3) continue;
        c = Math.min(c, gap <= 0 ? 0 : Math.sqrt(vq * vq * .55 + 7 * gap));
      }
      this.vCel = c;
    }
    this.off += clamp(this.cel - this.off, -dt * (1.2 + v * .25), dt * (1.2 + v * .25));
    const pk = t.pkt(this.s + 4.5 + v * .55), c = lokalnie(p, pk.x + Math.cos(pk.yaw) * this.off, pk.z - Math.sin(pk.yaw) * this.off), skret = skretNa(p, c);
    p.wej.skret = skret; p.wej.reczny = 0; p.wej.nitro = 0; let cel = this.vCel; if (Math.abs(c.a) > .8) cel = Math.min(cel, 5);
    predkosc(p, cel, .7); if (cel < v - 3) p.wej.hamulec = 1; if (cel < .5 && v < 1.6) { p.wej.gaz = 0; p.wej.hamulec = v > .3 ? .4 : 0; }
    ratujPoslizg(p);
    this.blok = v < .8 && this.kto ? this.blok + dt : 0; // ktoś stoi na drodze: trąbienie obsługuje wyscig.js
    const zaTylu = wsz.some(q => { if (q === p) return false; const l = lokalnie(p, q.x, q.z); return l.lz < 0 && l.d < 9 && Math.abs(l.lx) < 2.4; });
    if (zaTylu) this.odb.cofa = this.odb.stoi = 0; else this.odb.krok(dt, p, skret, cel > 3);
  }
}

// omijanie przeszkód: czy odcinek w kierunku kąta a jest wolny
function wolne(p, swiat, a, dl) {
  if (!swiat?.przeszkody) return true;
  for (let d = 4; d <= dl; d += 3) {
    const x = p.x + Math.sin(p.yaw + a) * d, z = p.z + Math.cos(p.yaw + a) * d;
    for (const o of swiat.przeszkody(x, z, 1.5) || []) {
      if (o.lamie) continue;
      if (o.t === 'kolo') { if (Math.hypot(o.x - x, o.z - z) < o.r + 1.1) return false; }
      else {
        const s = Math.sin(o.rot || 0), c = Math.cos(o.rot || 0), dx = x - o.x, dz = z - o.z;
        if (Math.abs(dx * c - dz * s) < o.hx + 1.1 && Math.abs(dx * s + dz * c) < o.hz + 1.1) return false;
      }
    }
  }
  return true;
}

export class Policjant {
  constructor(pojazd, swiat, o = {}) {
    this.p = pojazd; this.swiat = swiat; this.um = o.umiejetnosc ?? 0.8; this.odb = new Odblokowanie();
  }
  krok(dt, cel, wszyscy = []) {
    const p = this.p;
    if (!cel) { p.wej.gaz = 0; p.wej.hamulec = p.v > 1.5 ? 0.6 : 0; return; }
    const d = Math.hypot(cel.x - p.x, cel.z - p.z);
    const tp = d < 10 ? 0.15 : Math.min(1.6, d / Math.max(14, p.v + 6));
    const c = lokalnie(p, cel.x + cel.vx * tp, cel.z + cel.vz * tp);
    // unikaj kolegów po fachu
    let odpych = 0;
    for (const q of wszyscy) {
      if (q === p || q === cel) continue;
      const l = lokalnie(p, q.x, q.z);
      if (l.lz > 0 && l.lz < 10 && Math.abs(l.lx) < 2.5) odpych -= Math.sign(l.lx || 1) * 0.3;
    }
    let skret = skretNa(p, c);
    const patrz = Math.min(d, 7 + Math.abs(p.v) * 0.7);
    if (patrz > 5 && !wolne(p, this.swiat, c.a, patrz)) {
      for (const odch of [0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) {
        if (wolne(p, this.swiat, c.a + odch, patrz)) { const a = c.a + odch; skret = skretNa(p, { a, d: patrz }); break; }
      }
    }
    skret = clamp(skret + odpych, -1, 1);
    const mu = p.spec.mu, a = Math.abs(c.a);
    let v = 80;
    if (a > 0.25) v = Math.max(8, Math.sqrt(G * mu * 0.75 * Math.max(8, c.d) / (2 * Math.sin(Math.min(a, 1.57)))));
    const vc = Math.hypot(cel.vx, cel.vz);
    if (vc < 3) v = Math.min(v, 3 + d * 0.6);
    p.wej.skret = skret; p.wej.nitro = 0;
    p.wej.reczny = 0;
    predkosc(p, v);
    ratujPoslizg(p);
    this.odb.krok(dt, p, skret, d > 6);
  }
}

export class Derbista {
  constructor(pojazd, promien, o = {}) {
    this.p = pojazd; this.R = promien; this.agr = o.agresja ?? 0.6; this.odb = new Odblokowanie();
    this.cel = null; this.tCel = 0; this.tryb = 'gon'; this.tTryb = 0;
  }
  _wybierz(wsz) {
    let best = null, b = Infinity;
    for (const q of wsz) {
      if (q === this.p || q.wyeliminowany) continue;
      const ocena = Math.hypot(q.x - this.p.x, q.z - this.p.z) * (0.6 + Math.random() * 0.8);
      if (ocena < b) { b = ocena; best = q; }
    }
    return best;
  }
  krok(dt, wszystkie = []) {
    const p = this.p;
    this.tCel -= dt; this.tTryb -= dt;
    if (this.tCel <= 0 || !this.cel || this.cel.wyeliminowany) { this.cel = this._wybierz(wszystkie); this.tCel = 4 + Math.random() * 4; }
    const w = p.wej; w.nitro = 0; w.reczny = 0;
    if (!this.cel) { w.gaz = 0; w.hamulec = 0; w.skret = 0; return; }
    const q = this.cel;
    const c = lokalnie(p, q.x + q.vx * 0.5, q.z + q.vz * 0.5);
    const tyl = kat(c.a - Math.PI);                       // kąt celu względem tyłu
    const r = Math.hypot(p.x, p.z), naZew = (p.x * Math.sin(p.yaw) + p.z * Math.cos(p.yaw)) / Math.max(1, r);
    const scianaPrzod = r > this.R - 9 && naZew > 0.2, scianaTyl = r > this.R - 7 && naZew < -0.2;

    if (this.tryb === 'tyl' && (this.tTryb <= 0 || scianaTyl || Math.abs(tyl) > 1.4)) { this.tryb = 'gon'; this.tTryb = 1.2; }
    else if (this.tryb === 'gon') {
      if (Math.abs(tyl) < 1.0 && c.d < 24 && !scianaTyl && this.tTryb <= 0) { this.tryb = 'tyl'; this.tTryb = 3.5; }
      else if (c.d < 12 && Math.abs(c.a) < 1 && this.tTryb <= 0 && Math.random() < dt * (1 - this.agr * 0.7) * 2) { this.tryb = 'ustaw'; this.tTryb = 2.2; }
    } else if (this.tryb === 'ustaw' && (this.tTryb <= 0 || (c.d > 12 && Math.abs(tyl) < 1))) { this.tryb = 'gon'; this.tTryb = 0; }

    if (this.tryb === 'tyl') {
      w.gaz = 0; w.hamulec = 1;
      w.skret = clamp(-tyl * 2, -1, 1);
      return;
    }
    let skret = skretNa(p, c), v = 9 + this.agr * 9;
    if (this.tryb === 'ustaw') { skret = -Math.sign(c.a || 1) * 0.35; v = 10; }
    if (scianaPrzod) { skret = skretNa(p, lokalnie(p, 0, 0)); v = 7; }
    w.skret = skret;
    predkosc(p, v);
    this.odb.krok(dt, p, skret, true);
  }
}
