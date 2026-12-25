// Fizyka pojazdów Grat Race: nadwozie 6 DOF (małe kąty), 4 koła na sprężynach, opony, napęd, zderzenia.
// Czysty JS (bez three i DOM). Układ: przód auta = +Z lokalnie, lewo = +X, dodatni yaw = skręt w lewo.

const G = 9.81, PODKROK = 1 / 240;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const zbliz = (v, cel, krok) => v < cel ? Math.min(cel, v + krok) : Math.max(cel, v - krok);

// --- opona: uproszczona Pacejka na łącznym poślizgu; szczyt przy rho = 1, potem spadek do ~80% ---
const PB = 2.03, PC = 1.41, S_SZCZYT = 0.1, T_SZCZYT = Math.tan(8 * Math.PI / 180), V_MIN = 4;
const krzywaOpony = rho => Math.sin(PC * Math.atan(PB * rho));
// korekty strojenia (sprawdzane w narzedzia/test_fizyka.mjs)
const MU_WZDL = 1.07, MU_BOCZ = 0.97, SPRAWNOSC = 0.81, AERO = 1.0;

/** maksymalny kąt skrętu kół (rad) przy danej prędkości */
export function maksSkret(v, wb = 2.6) {
  const a = Math.abs(v);
  return Math.min(0.6, wb * 9 / Math.max(1, a * a) + 0.1);
}

function moment(krzywa, obr) {
  if (obr <= krzywa[0][0]) return krzywa[0][1];
  for (let i = 1; i < krzywa.length; i++) if (obr <= krzywa[i][0]) {
    const [a, x] = krzywa[i - 1], [b, y] = krzywa[i];
    return x + (y - x) * (obr - a) / (b - a);
  }
  return krzywa[krzywa.length - 1][1];
}

export class Pojazd {
  constructor(spec, swiat) {
    this.spec = spec; this.swiat = swiat;
    const s = spec;
    this.wej = { gaz: 0, hamulec: 0, skret: 0, reczny: 0, nitro: 0 };
    this.na = { uderzenie() {}, kolo() {}, wystrzal() {}, bieg() {}, lad() {} };
    this.uszk = { silnik: 0, chlodnica: 1 - (s.chlodnica ?? 1), zaw: [0, 0, 0, 0], kier: 0 };
    this.wysokosc = 0; this.nitro = s.zapasNitro || 0; this.temp = 0;
    const H = s.H || 1.45, L = s.L || 4.2, W = s.W || 1.7;
    this.m = s.masa;
    this.Iy = s.masa * (L * L + W * W) / 13;
    this.Ip = s.masa * (L * L + H * H) / 14;
    this.Ir = s.masa * (W * W + H * H) / 11;
    this.czg = (s.przod - 0.5) * s.wb;              // środek masy względem środka rozstawu osi
    const fo = s.fo ?? (L - s.wb) / 2;
    this.srodekZ = s.wb / 2 + fo - L / 2;           // środek obrysu (do zderzeń)
    this.hx = W / 2; this.hz = L / 2;
    this.kola = [0, 1, 2, 3].map(i => {
      const przod = i < 2;
      return {
        jest: true, y: s.R, obrot: 0, skret: 0, omega: 0, slip: 0, flak: false, dokr: s.dokrecenie?.[i] ?? 1, fz: 0, kontakt: true,
        lx: (i % 2 ? -1 : 1) * s.track / 2, lz: (przod ? 1 : -1) * s.wb / 2, przod,
        x0: s.masa * G * (przod ? s.przod : 1 - s.przod) / 2 / s.zaw.k,
        h: 0, gx: 0, gz: 0, tar: 1, tar0: 1, cis: s.cisnienie?.[i] ?? 2.2, nowe: true, napedzane: s.naped === 'AWD' || (s.naped === 'FWD') === przod,
      };
    });
    for (const k of this.kola) k.flak = k.cis < 0.8;
    this.ustaw(0, 0, 0);
  }

  ustaw(x, z, yaw) {
    this.yaw = yaw;
    this.cx = x + Math.sin(yaw) * this.czg; this.cz = z + Math.cos(yaw) * this.czg;
    this.vx = this.vz = this.v = this.wy = this.vy = this.wp = this.wr = 0;
    this.gLat = this.gLong = 0; this.bieg = 1; this.obr = this.spec.idle;
    this._lift = 0; this._skret = 0; this._przerwa = 0; this._cool = 0; this._wstT = 0; this._boost = 0; this._powietrze = 0;
    for (const k of this.kola) { k.omega = 0; k.nowe = true; }
    this._teren();
    const h = this.kola.map(k => k.h);
    this.yc = (h[0] + h[1] + h[2] + h[3]) / 4;
    this.pitch = (h[0] + h[1] - h[2] - h[3]) / 2 / this.spec.wb;
    this.roll = (h[0] + h[2] - h[1] - h[3]) / 2 / this.spec.track;
    this._publikuj();
  }

  biegGora() { if (this.bieg < this.spec.biegi.length) this._zmien(this.bieg + 1); }
  biegDol() { if (this.bieg > 0 || (this.bieg === 0 && this.v < 2)) this._zmien(this.bieg - 1); }
  _zmien(n) {
    if (n === this.bieg) return;
    this.bieg = n; this._przerwa = this.spec.tBiegu; this._cool = this.spec.tBiegu + 0.5; this.na.bieg(n);
  }

  zdejmijKolo(i) {
    const k = this.kola[i];
    if (!k.jest) return;
    k.jest = false; k.omega = 0; k.dokr = 0;
    this.na.kolo(i);
  }
  przebij(i) {
    const k = this.kola[i];
    if (!k.jest || k.flak) return;
    k.cis = 0; k.flak = true; this.na.wystrzal(i);
  }

  _teren() {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), w = this.swiat;
    for (const k of this.kola) {
      const dz = k.lz - this.czg;
      const x = this.cx + s * dz + c * k.lx, z = this.cz + c * dz - s * k.lx;
      k.wx = x; k.wz = z;
      k.h = w?.wys ? w.wys(x, z) : 0;
      k.gx = w?.wys ? clamp((w.wys(x + 0.3, z) - w.wys(x - 0.3, z)) / 0.6, -0.6, 0.6) : 0;
      k.gz = w?.wys ? clamp((w.wys(x, z + 0.3) - w.wys(x, z - 0.3)) / 0.6, -0.6, 0.6) : 0;
      k.tar0 = w?.tarcie ? w.tarcie(x, z) : 1; const g = this.spec.guma; k.tar = g ? k.tar0 * (k.tar0 < 0.7 ? g.l : w?.snieg ? g.z ?? .7 : w?.mokro ? g.m : g.s) : k.tar0;
    }
  }

  krok(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    const n = Math.ceil(dt / PODKROK - 1e-6), h = dt / n;
    for (let i = 0; i < n; i++) this._podkrok(h);
    this._publikuj();
  }

  _publikuj() {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    this.x = this.cx - s * this.czg; this.z = this.cz - c * this.czg;
    this.y = this.yc - this.czg * this.pitch;
    this.v = this.vx * s + this.vz * c;
  }

  // wejścia z uwzględnieniem automatu i wstecznego
  _sterowanie(dt, vf) {
    const w = this.wej, sp = this.spec;
    let gaz = clamp(w.gaz || 0, 0, 1), ham = clamp(w.hamulec || 0, 0, 1);
    if (sp.automat) {
      if (this.bieg >= 0) {
        if (ham > 0.3 && gaz < 0.1 && vf < 0.5) { this._wstT += dt; if (this._wstT > 0.35) { this._zmien(-1); this._przerwa = 0.05; this._wstT = 0; } }
        else this._wstT = 0;
        if (this.bieg === 0 && gaz > 0.05) this._zmien(1);
      } else if (gaz > 0.1 && vf > -0.8) { this._zmien(1); this._przerwa = 0.05; }
      if (this.bieg === -1) [gaz, ham] = [ham, gaz];
    }
    return [gaz, ham];
  }

  _przelozenie(b) {
    const sp = this.spec;
    return b === 0 ? 0 : b < 0 ? -sp.wsteczny * sp.final : sp.biegi[Math.min(b, sp.biegi.length) - 1] * sp.final;
  }

  // silnik i skrzynia: zwraca łączny moment na kołach napędowych oraz przełożenie
  _naped(dt, gaz, vf) {
    const sp = this.spec, rad = 60 / (2 * Math.PI);
    let sum = 0, ile = 0;
    for (const k of this.kola) if (k.napedzane && k.jest) { sum += k.omega; ile++; }
    const om = ile ? sum / ile : 0, omDroga = vf / sp.R;
    let G_ = this._przelozenie(this.bieg), ciag = 1;
    const czerw = sp.redline;
    if (sp.cvt && this.bieg > 0) {
      // bezstopniowa: trzymaj obroty zależne od gazu
      const cel = sp.idle + gaz * (czerw * 0.94 - sp.idle);
      const r = clamp(cel / Math.max(1, Math.abs(omDroga) * sp.final * rad), 0.55, sp.biegi[0] * 1.15);
      this._cvtR = this._cvtR === undefined ? r : this._cvtR + (r - this._cvtR) * Math.min(1, dt * 5);
      G_ = this._cvtR * sp.final;
    }
    const obrKol = Math.abs(om * G_) * rad;
    const start = sp.idle + gaz * Math.max(0, czerw * 0.48 - sp.idle);   // ślizgające się sprzęgło
    const obr = this.bieg === 0 ? sp.idle + gaz * (czerw - sp.idle) : Math.max(obrKol, start);
    this.obr += (Math.min(obr, czerw * 1.02) - this.obr) * Math.min(1, dt * 18);

    this._cool -= dt; this._przerwa -= dt;
    if (sp.automat && !sp.cvt && this.bieg > 0 && this._cool <= 0 && this._powietrze < 0.1) {
      const obrNa = b => Math.abs(omDroga * this._przelozenie(b)) * rad;
      const ciagNa = b => { const o = obrNa(b); return o > czerw ? 0 : moment(sp.krzywa, Math.max(o, sp.idle)) * this._przelozenie(b); };
      const teraz = obrNa(this.bieg), prog = sp.idle + (czerw - sp.idle) * (0.3 + 0.62 * gaz);
      const n = sp.biegi.length;
      if (this.bieg < n && (teraz > czerw * 0.97 || (gaz > 0.8 ? teraz > czerw * 0.6 && ciagNa(this.bieg + 1) > ciagNa(this.bieg) * 1.01 : teraz > prog && gaz > 0.02)) && obrNa(this.bieg + 1) > sp.idle * 1.15) this._zmien(this.bieg + 1);
      else if (this.bieg > 1) {
        const nizej = obrNa(this.bieg - 1);
        if (teraz < sp.idle * 1.2 || (nizej < czerw * 0.9 && (gaz > 0.8 ? ciagNa(this.bieg - 1) > ciagNa(this.bieg) * 1.12 : nizej < prog * 0.75))) this._zmien(this.bieg - 1);
      }
    }
    if (this._przerwa > 0) ciag = 0;

    // turbodziura
    const celB = gaz * clamp((this.obr - sp.idle) / (czerw * 0.3), 0, 1);
    this._boost += (celB - this._boost) * Math.min(1, dt / 0.45);
    const tb = sp.turbo ? 1 - 0.3 * sp.turbo * (1 - this._boost) : 1;

    const u = this.uszk;
    let T = moment(sp.krzywa, this.obr) * gaz * tb;
    T *= 1 - 0.6 * clamp(u.silnik, 0, 1);
    this.temp += dt * ((gaz * this.obr / czerw) * clamp(u.chlodnica, 0, 1) * 0.08 - 0.015 - Math.abs(vf) * 0.0004);
    this.temp = clamp(this.temp, 0, 1.3);
    if (this.temp > 0.8) T *= 1 - 0.55 * clamp((this.temp - 0.8) / 0.4, 0, 1);
    if (this.wej.nitro > 0.5 && this.nitro > 0 && gaz > 0.3 && this.bieg > 0) { T *= 1.35; this.nitro = Math.max(0, this.nitro - dt); }
    if (obrKol > czerw) T = 0;                                              // odcięcie
    const ogr = sp.vmax || (sp.cvt && !sp.ev ? 46 : 82);                                           // ogranicznik (hybryda i superauta)
    if (vf > ogr) T *= clamp((ogr + 2.5 - vf) / 2.5, 0, 1);
    let na = T * Math.abs(G_) * SPRAWNOSC * Math.sign(G_) * ciag;
    if (this.kola.some(k => !k.jest)) na *= 0.7 * clamp((13 - vf) / 3, 0, 1);   // na piaście nikt nie jedzie szybko
    // hamowanie silnikiem
    let ham = 0;
    if (ciag && G_ && obrKol > sp.idle) {
      const Tmax = sp.krzywa.reduce((a, q) => Math.max(a, q[1]), 0);
      ham = (1 - gaz) * Tmax * 0.18 * clamp((obrKol - sp.idle) / (czerw - sp.idle), 0, 1) * Math.abs(G_);
    }
    return { na, ham, G: G_, ciag };
  }

  _podkrok(dt) {
    const sp = this.spec, R = sp.R, u = this.uszk;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    let vf = this.vx * s + this.vz * c, vl = this.vx * c - this.vz * s;
    const V = Math.hypot(this.vx, this.vz);
    const [gaz, ham] = this._sterowanie(dt, vf);
    this._teren();

    // hydro / prześwit
    const liftCel = sp.hydro ? clamp(this.wysokosc, -1, 1) * 0.09 : 0;
    this._lift = zbliz(this._lift, liftCel, dt * 0.07);

    // układ kierowniczy: zależny od prędkości, wygładzony, z pomocą w kontrze
    const beta = vf > 3 ? Math.atan2(vl, vf) : 0;
    const maks = maksSkret(vf, sp.wb);
    let cel = clamp(this.wej.skret || 0, -1, 1) * maks;
    if (Math.abs(beta) > 0.06) cel += clamp((beta - Math.sign(beta) * 0.06) * 0.8, -0.45, 0.45);
    cel = clamp(cel, -0.6, 0.6);
    this._skret = zbliz(this._skret, cel, dt * (Math.abs(cel) < Math.abs(this._skret) ? 2.6 : 1.8));

    // zawieszenie: ugięcia i siły pionowe
    const k_ = sp.zaw.k, comp = [], Fz = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const k = this.kola[i], dz = k.lz - this.czg;
      const nad = this.yc + dz * this.pitch + k.lx * this.roll;
      const drop = k.jest ? (k.flak ? R * 0.18 : 0) : R * 0.45;
      const cm = k.h + k.x0 + this._lift - drop - nad;
      const hdot = k.nowe ? 0 : clamp((k.h - k.hp) / dt, -4, 4);
      k.hp = k.h; k.nowe = false;
      const rate = hdot - (this.vy + dz * this.wp + k.lx * this.wr);
      comp[i] = cm;
      if (cm > 0) {
        const usz = 1 - 0.5 * clamp(u.zaw[i] || 0, 0, 1);
        let F = k_ * usz * cm + sp.zaw.c * (0.4 + 0.6 * usz) * rate;
        const dobicie = cm - k.x0 - sp.zaw.skok * 0.55;
        if (dobicie > 0) F += k_ * 7 * dobicie + sp.zaw.c * rate;
        if (!k.jest) F += k_ * 2 * cm * 0.5 + sp.zaw.c * rate;
        Fz[i] = Math.max(0, F);
      }
    }
    for (const [a, b] of [[0, 1], [2, 3]]) {
      const f = sp.zaw.arb * clamp(comp[a] - comp[b], -0.15, 0.15);
      if (Fz[a] > 0 && this.kola[a].jest && this.kola[b].jest) Fz[a] = Math.max(0, Fz[a] + f);
      if (Fz[b] > 0 && this.kola[a].jest && this.kola[b].jest) Fz[b] = Math.max(0, Fz[b] - f);
    }

    const nap = this._naped(dt, gaz, vf);

    // otwarty dyfer: moment ograniczony słabszym kołem, szpera przenosi różnicę
    const Tk = [0, 0, 0, 0], osie = sp.naped === 'AWD' ? [[0, 1], [2, 3]] : sp.naped === 'FWD' ? [[0, 1]] : [[2, 3]];
    let nNap = 0;
    for (const k of this.kola) if (k.napedzane && k.jest) nNap++;
    for (const os of osie) {
      const zywe = os.filter(i => this.kola[i].jest);
      if (!zywe.length) continue;
      const Tos = nap.na / osie.length;
      let po = Tos / zywe.length;
      if (zywe.length === 2) {
        const cap = Math.min(...os.map(i => Fz[i] * this.kola[i].tar)) * sp.mu * R;
        const lim = cap * 1.25 + 60;
        if (Math.abs(po) > lim) po = Math.sign(po) * (lim + (Math.abs(po) - lim) * clamp(sp.szpera, 0, 1));
      }
      for (const i of zywe) Tk[i] = po;
      if (zywe.length === 2 && sp.szpera > 0) {
        const [a, b] = os, mx = sp.szpera * (Math.abs(Tos) * 0.5 + 80);
        const tc = clamp((this.kola[a].omega - this.kola[b].omega) * 90 * sp.szpera, -mx, mx);
        Tk[a] -= tc; Tk[b] += tc;
      }
    }

    let Sf = 0, Sl = 0, Mz = 0, Mp = 0, Mr = 0, Fy_ = 0, Wx = 0, Wz = 0;
    const Fz0 = this.m * G / 4;
    const kontakty = Fz.filter(f => f > 0).length;
    this._powietrze = kontakty ? 0 : this._powietrze + dt;
    for (let i = 0; i < 4; i++) {
      const k = this.kola[i], N = Fz[i], dz = k.lz - this.czg;
      k.fz = N; k.kontakt = N > 0;
      // składowa zjazdowa (nacisk po normalnej do terenu)
      Wx -= N * k.gx; Wz -= N * k.gz;
      const toe = (k.przod ? (u.kier || 0) * 0.05 : 0) + (u.zaw[i] || 0) * (i % 2 ? -0.035 : 0.035) + (k.jest && k.dokr < 0.5 ? Math.sin(k.obrot) * (0.5 - k.dokr) * 0.05 : 0);
      const d = (k.przod ? this._skret : 0) + toe;
      k.skret = k.przod ? this._skret : 0;
      const cd = Math.cos(d), sd = Math.sin(d);
      const uf = vf - this.wy * k.lx, ul = vl + this.wy * dz;
      const wx = uf * cd + ul * sd, wl = -uf * sd + ul * cd;
      let Fx = 0, Fy = 0;
      if (!k.jest) {
        // piasta szoruje po asfalcie
        const sp_ = Math.hypot(wx, wl), f = N * 0.35 * Math.min(1, sp_ / 0.6) / Math.max(sp_, 1e-6);
        Fx = -wx * f; Fy = -wl * f; k.slip = sp_ > 1 ? 1 : 0; k.omega = 0;
      } else {
        const cis = k.cis;
        const kc = k.flak ? 0.45 : cis < 2.2 ? 1 - (2.2 - cis) * 0.12 : cis > 2.5 ? 1 - (cis - 2.5) * 0.07 : 1;
        const obc = clamp(1 - 0.09 * (N / Fz0 - 1), 0.75, 1.08);
        const cap = sp.mu * obc * kc * k.tar * N * (k.przod ? 0.985 : 1.035);   // tył trzyma ciut lepiej
        const mian = Math.max(Math.abs(wx), V_MIN);
        const sy = wl / mian / T_SZCZYT;
        const opona = om => {
          const sx = (om * R - wx) / mian / S_SZCZYT, rho = Math.hypot(sx, sy);
          if (rho < 1e-6) return [0, 0, 0];
          const f = cap * krzywaOpony(rho) / rho;
          return [f * sx * MU_WZDL, -f * sy * MU_BOCZ, rho];
        };
        // obrót koła – niejawnie
        const napedzane = k.napedzane;
        let I = (R > 0.3 ? 1.2 : 0.9);
        if (napedzane && nap.ciag && nNap) I += 0.11 * nap.G * nap.G / nNap;
        const kx = cap * MU_WZDL * PB * PC / S_SZCZYT / mian * R;       // dFx/domega (ograniczenie z góry)
        const mian2 = I + dt * R * kx;
        const f0 = opona(k.omega);
        let om = k.omega + dt * ((napedzane ? Tk[i] : 0) - R * f0[0]) / mian2;
        let Tb = ham * sp.hamulec * (k.przod ? 0.32 : 0.18);
        if (napedzane && nNap) Tb += nap.ham / nNap;
        const reczny = !k.przod && this.wej.reczny > 0.3;
        if (reczny) Tb += this.wej.reczny * sp.hamulec * 0.7;
        let zablok = false;
        if (Tb > 0) {
          const dOm = dt * Tb / mian2;
          if (Math.abs(om) <= dOm) { om = 0; zablok = true; } else om -= Math.sign(om) * dOm;
        }
        if (sp.abs && ham > 0 && !reczny && Math.abs(wx) > 2.5) {
          const min = wx * (1 - 0.1 * Math.max(0.5, 1 - Math.abs(sy))) / R;
          if (wx > 0 ? om < min : om > min) { om = min; zablok = true; }
        }
        // kontrola poślizgu (łagodna), żeby na klawiaturze dało się jechać
        if (napedzane && gaz > 0 && this.wej.reczny < 0.3) {
          const lim = (wx + Math.sign(nap.G) * (1.0 + Math.abs(wx) * 0.16)) / R;
          if (nap.G > 0 ? om > lim : nap.G < 0 && om < lim) om += (lim - om) * Math.min(1, dt * 14);
        }
        const dOm = om - k.omega;
        let f1;
        if (zablok || Math.abs(dOm * R) > 0.4) f1 = opona(om);
        else {
          f1 = opona(k.omega);
          const lim = cap * MU_WZDL;
          f1[0] = clamp(f1[0] + kx / R * dOm, -lim, lim);
        }
        Fx = f1[0]; Fy = f1[1];
        k.omega = om;
        k.slip = clamp((f1[2] - 0.9) / 2, 0, 1) * Math.min(1, V / 3 + Math.abs(om * R - wx) / 3) * (N > 0 ? 1 : 0);
        // opór toczenia
        const crr = (k.flak ? 0.07 : 0.0115 + Math.max(0, 2.2 - cis) * 0.006) + (k.tar0 < 0.7 && k.tar0 > 0.4 ? 0.04 : 0);
        Fx -= crr * N * clamp(wx / 0.5, -1, 1);
        k.obrot = (k.obrot + om * dt) % (Math.PI * 2000);
        // luźne koło
        if (k.dokr < 0.6 && N > 0) {
          k.dokr -= dt * (Math.max(0, Math.abs(Fy) / (N + 1) - 0.3) * 0.035 + V * 0.00006);
          if (k.dokr <= 0.02) this.zdejmijKolo(i);
        }
      }
      const ff = Fx * cd - Fy * sd, fl = Fx * sd + Fy * cd;
      Sf += ff; Sl += fl;
      Mz += fl * dz - ff * k.lx;
      Mp += N * dz; Mr += N * k.lx;
      Fy_ += N;
      // środek koła względem nadwozia
      k.y = k.jest ? R + Math.max(0, comp[i]) - k.x0 - this._lift : R - k.x0 - this._lift;
    }

    // opór powietrza i docisk
    const q = 0.6 * sp.CdA * AERO * V;
    let Ax = -q * this.vx + Wx, Az = -q * this.vz + Wz;
    const docisk = (sp.docisk || 0) * 0.6 * vf * vf;
    const Fxw = Sf * s + Sl * c + Ax, Fzw = Sf * c - Sl * s + Az;
    const ax = Fxw / this.m, az = Fzw / this.m;
    this.vx += ax * dt; this.vz += az * dt;
    this.wy += Mz / this.Iy * dt;
    // pomoc przy dużym uślizgu i tłumienie bączków
    if (Math.abs(beta) > 0.25 && this.wej.reczny < 0.3 && kontakty > 2) this.wy *= Math.exp(-dt * 2.2 * Math.min(1, (Math.abs(beta) - 0.25) * 3));
    this.wy *= Math.exp(-dt * 0.05);
    // lekka stabilizacja: gdy auto obraca się szybciej, niż wynika z kierownicy, łagodnie hamuj obrót
    if (vf > 8 && this.wej.reczny < 0.3 && kontakty > 2) {
      const wMax = sp.mu * G / vf, ref = clamp(vf * Math.tan(this._skret) / sp.wb, -wMax, wMax);
      const nad = this.wy - ref, ile = Math.abs(nad) - 0.18;
      if (ile > 0 && Math.abs(this.wy) > Math.abs(ref)) this.wy -= Math.sign(nad) * ile * Math.min(1, dt * 4);
    }

    const aF = ax * s + az * c, aL = ax * c - az * s;
    this.gLong += (aF / G - this.gLong) * Math.min(1, dt * 12);
    this.gLat += (aL / G - this.gLat) * Math.min(1, dt * 12);

    // pion, przechyły
    const h = sp.hCG + this._lift;
    this.vy += ((Fy_ - docisk) / this.m - G) * dt;
    this.wp += (Mp + Sf * h - this.wp * this.Ip * 0.4) / this.Ip * dt;
    this.wr += (Mr + Sl * h - this.wr * this.Ir * 0.4) / this.Ir * dt;
    if (!kontakty) { this.wp *= Math.exp(-dt * 0.5); this.wr *= Math.exp(-dt); }
    const vyPrzed = this.vy;
    this.yc += this.vy * dt; this.pitch += this.wp * dt; this.roll += this.wr * dt;
    if (Math.abs(this.pitch) > 0.5) { this.pitch = clamp(this.pitch, -0.5, 0.5); this.wp = 0; }
    if (Math.abs(this.roll) > 0.4) { this.roll = clamp(this.roll, -0.4, 0.4); this.wr = 0; }
    // nadwozie nie przenika ziemi
    const ziemia = (this.kola[0].h + this.kola[1].h + this.kola[2].h + this.kola[3].h) / 4;
    if (this.yc < ziemia - 0.35) { this.yc = ziemia - 0.35; this.vy = Math.max(0, this.vy); }
    if (this._lot > 0.25 && kontakty) {
      const sila = Math.max(0, -vyPrzed);
      if (sila > 1.5) { this.na.lad(sila); if (sila > 7) for (let i = 0; i < 4; i++) if (this.kola[i].dokr < 0.6) this.kola[i].dokr -= 0.1; }
    }
    this._lot = kontakty ? 0 : (this._lot || 0) + dt;

    // postój: auto stoi, nie pełza i nie drży
    const v2 = Math.hypot(this.vx, this.vz);
    if (gaz < 0.02 && kontakty >= 3 && v2 < 0.3 && Math.abs(this.wy) < 0.2 && Math.hypot(Wx, Wz) < this.m * G * 0.45) {
      const t = v2 < 0.08 ? 0 : Math.exp(-dt * 15);
      this.vx *= t; this.vz *= t; this.wy *= t;
      if (!t) { for (const k of this.kola) k.omega = 0; this.gLat *= 0.9; this.gLong *= 0.9; }
    }

    this.cx += this.vx * dt; this.cz += this.vz * dt;
    this.yaw += this.wy * dt;
  }

  // skutki uderzenia: luzowanie kół, wystrzały
  _obtluczenie(lx, lz, sila) {
    for (let i = 0; i < 4; i++) {
      const k = this.kola[i];
      if (!k.jest) continue;
      const blisko = Math.hypot(k.lx - lx, k.lz - lz) < 1.1;
      if (k.dokr < 0.6) { k.dokr -= sila * (blisko ? 0.06 : 0.015); if (k.dokr <= 0.02) this.zdejmijKolo(i); }
      if (blisko && sila > 11) this.przebij(i);
    }
  }
}

// --- zderzenia ---
const RESTYTUCJA = 0.15, TARCIE = 0.35;

function obrys(p) {
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw), dz = p.srodekZ - p.czg;
  return pudlo(p.cx + s * dz, p.cz + c * dz, p.hx, p.hz, p.yaw);
}
function pudlo(x, z, hx, hz, rot) {
  const s = Math.sin(rot), c = Math.cos(rot);
  const o = { x, z, hx, hz, ax: [c, -s], az: [s, c] };
  o.rogi = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [x + a * hx * c + b * hz * s, z - a * hx * s + b * hz * c]);
  return o;
}
const wPudle = (o, x, z) => Math.abs((x - o.x) * o.ax[0] + (z - o.z) * o.ax[1]) <= o.hx + 0.02 && Math.abs((x - o.x) * o.az[0] + (z - o.z) * o.az[1]) <= o.hz + 0.02;

// SAT: normalna n skierowana od B do A, głębokość i punkt styku
function kolizja(A, B) {
  let gl = Infinity, nx = 0, nz = 0;
  for (const [ux, uz] of [A.ax, A.az, B.ax, B.az]) {
    const rA = A.hx * Math.abs(A.ax[0] * ux + A.ax[1] * uz) + A.hz * Math.abs(A.az[0] * ux + A.az[1] * uz);
    const rB = B.hx * Math.abs(B.ax[0] * ux + B.ax[1] * uz) + B.hz * Math.abs(B.az[0] * ux + B.az[1] * uz);
    const d = (A.x - B.x) * ux + (A.z - B.z) * uz, o = rA + rB - Math.abs(d);
    if (o <= 0) return null;
    if (o < gl) { gl = o; const zn = d < 0 ? -1 : 1; nx = ux * zn; nz = uz * zn; }
  }
  const pkt = [...A.rogi.filter(r => wPudle(B, r[0], r[1])), ...B.rogi.filter(r => wPudle(A, r[0], r[1]))];
  let px, pz;
  if (pkt.length) { px = pkt.reduce((a, q) => a + q[0], 0) / pkt.length; pz = pkt.reduce((a, q) => a + q[1], 0) / pkt.length; }
  else { px = (A.x + B.x) / 2; pz = (A.z + B.z) / 2; }
  return { nx, nz, gl, px, pz };
}

function zglos(p, px, pz, nx, nz, sila, kto, ob) {
  if (sila < 0.4) return;
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw), dx = px - p.cx, dz = pz - p.cz;
  const lx = clamp(dx * c - dz * s, -p.hx, p.hx), lz = dx * s + dz * c + p.czg;
  p._obtluczenie(lx, lz, sila);
  p.na.uderzenie({ lx, ly: 0.55, lz, nx: nx * c - nz * s, nz: nx * s + nz * c, sila, kto, ob });
}

// impuls w punkcie; normalna od B (albo świata) do A
function impuls(a, b, px, pz, nx, nz) {
  const rax = px - a.cx, raz = pz - a.cz, rbx = b ? px - b.cx : 0, rbz = b ? pz - b.cz : 0;
  const vrx = a.vx + a.wy * raz - (b ? b.vx + b.wy * rbz : 0);
  const vrz = a.vz - a.wy * rax - (b ? b.vz - b.wy * rbx : 0);
  const vn = vrx * nx + vrz * nz;
  if (vn >= 0) return 0;
  const masaEf = (ux, uz) => {
    const ca = raz * ux - rax * uz, cb = rbz * ux - rbx * uz;
    return 1 / (1 / a.m + ca * ca / a.Iy + (b ? 1 / b.m + cb * cb / b.Iy : 0));
  };
  const jn = -(1 + RESTYTUCJA) * vn * masaEf(nx, nz);
  const tx = -nz, tz = nx, vt = vrx * tx + vrz * tz;
  const jt = clamp(-vt * masaEf(tx, tz), -TARCIE * jn, TARCIE * jn);
  const jx = jn * nx + jt * tx, jz = jn * nz + jt * tz;
  a.vx += jx / a.m; a.vz += jz / a.m; a.wy += (raz * jx - rax * jz) / a.Iy;
  if (b) { b.vx -= jx / b.m; b.vz -= jz / b.m; b.wy -= (rbz * jx - rbx * jz) / b.Iy; }
  // przechył od uderzenia
  const s = Math.sin(a.yaw), c = Math.cos(a.yaw);
  a.wr += (jx * c - jz * s) / a.m * 0.05; a.wp += (jx * s + jz * c) / a.m * 0.03;
  return jn;
}

export function zderzenia(pojazdy, swiat) {
  for (let i = 0; i < pojazdy.length; i++) for (let j = i + 1; j < pojazdy.length; j++) {
    const a = pojazdy[i], b = pojazdy[j];
    if (Math.hypot(a.cx - b.cx, a.cz - b.cz) > a.hz + b.hz + 2 || Math.abs(a.yc - b.yc) > 1.5) continue;
    const k = kolizja(obrys(a), obrys(b));
    if (!k) continue;
    const jn = impuls(a, b, k.px, k.pz, k.nx, k.nz);
    const wa = b.m / (a.m + b.m), d = k.gl + 0.002;
    a.cx += k.nx * d * wa; a.cz += k.nz * d * wa;
    b.cx -= k.nx * d * (1 - wa); b.cz -= k.nz * d * (1 - wa);
    zglos(a, k.px, k.pz, k.nx, k.nz, jn / a.m, b);
    zglos(b, k.px, k.pz, -k.nx, -k.nz, jn / b.m, a);
    a._publikuj(); b._publikuj();
  }
  if (!swiat?.przeszkody) return;
  for (const p of pojazdy) {
    let A = obrys(p);
    for (const o of swiat.przeszkody(p.cx, p.cz, p.hz + 1.5) || []) {
      let k = null;
      if (o.t === 'box') k = kolizja(A, pudlo(o.x, o.z, o.hx, o.hz, o.rot || 0));
      else {
        const dx = o.x - A.x, dz = o.z - A.z;
        const lx = dx * A.ax[0] + dz * A.ax[1], lz = dx * A.az[0] + dz * A.az[1];
        const qx = clamp(lx, -A.hx, A.hx), qz = clamp(lz, -A.hz, A.hz);
        let ex = qx - lx, ez = qz - lz, d = Math.hypot(ex, ez), gl = o.r - d;
        if (gl > 0) {
          if (d < 1e-6) { // środek przeszkody wewnątrz obrysu
            if (A.hx - Math.abs(lx) < A.hz - Math.abs(lz)) { ex = -Math.sign(lx || 1); ez = 0; gl = o.r + A.hx - Math.abs(lx); }
            else { ex = 0; ez = -Math.sign(lz || 1); gl = o.r + A.hz - Math.abs(lz); }
            d = 1;
          }
          ex /= d; ez /= d;
          k = { nx: ex * A.ax[0] + ez * A.az[0], nz: ex * A.ax[1] + ez * A.az[1], gl, px: A.x + qx * A.ax[0] + qz * A.az[0], pz: A.z + qx * A.ax[1] + qz * A.az[1] };
        }
      }
      if (!k) continue;
      // znak czy sygnalizator przewraca się dopiero od pewnej prędkości; wolniej tylko zatrzymuje auto
      if (o.lamie && Math.hypot(p.vx, p.vz) >= (o.prog || 0)) {
        const v = Math.hypot(p.vx, p.vz), strata = o.strata ? Math.min(0.4, o.strata * 1200 / p.m) : Math.min(0.12, 45 / p.m);
        swiat.zlam?.(o.id, p.vx, p.vz);
        p.vx *= 1 - strata; p.vz *= 1 - strata;
        zglos(p, k.px, k.pz, k.nx, k.nz, Math.max(v * strata, Math.min(9, v * (o.sila || 0))), null, o);
        continue;
      }
      const jn = impuls(p, null, k.px, k.pz, k.nx, k.nz);
      p.cx += k.nx * (k.gl + 0.002); p.cz += k.nz * (k.gl + 0.002);
      zglos(p, k.px, k.pz, k.nx, k.nz, jn / p.m, null, o);
      A = obrys(p);
    }
    p._publikuj();
  }
}
