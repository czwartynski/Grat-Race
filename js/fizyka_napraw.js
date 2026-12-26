// Fizyka w zbliżeniu (mixin klasy Naprawa): bryły z grawitacją i odbiciami, bezwładność niesionych części, drgania, wahadło na ostatniej trytytce oraz taśma i trytytki do klejenia wszędzie, bez limitu.
import * as THREE from 'three';
import { czesc } from './czesci3d.js';
import { D } from './dzwiek.js';
const R = Math.random, rn = (a, b) => a + R() * (b - a), kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), H = Math.PI / 2, los = a => a[R() * a.length | 0];
const G_ = 7.5, RC = new THREE.Raycaster(), Q = new THREE.Quaternion(), PUD = new THREE.Box3(), miekkie = /waz|dywan|skarp|kapec|kanap|ser|kaczka|smycz|rolka/;
export const LIMIT_OZDOB = 60; // tyle pasków naraz widać; najstarszy odkleja się i spada, a rolka się nie kończy
export const FIZYKA = {
  /* bryła: spada, odbija się od blatu lub podłogi, toczy się i kładzie na boku. o: {e: sprężystość, zyje: s, zost: zostaje, m: materiał, kon()} */
  bryla(g, v, w, o = {}) {
    this.lot = this.lot.filter(l => l.g !== g); this.br = (this.br || []).filter(b => b.g !== g); PUD.setFromObject(g); const s = PUD.getSize(V()), mi = Math.min(s.x, s.y, s.z), duzy = Math.max(s.x, s.y, s.z), mk = miekkie.test(o.m || '');
    const b = { g, v: v.clone(), w: w ? w.clone() : V(), h: Math.max(.012, (o.zost ? s.y : mi) / 2), dl: duzy, e: o.e ?? (mk ? .12 : duzy < .2 ? .52 : .3), mk, t: 0, zyje: o.zyje ?? 2.2, zost: o.zost, kon: o.kon, sr: PUD.getCenter(V()).sub(g.position), od: 0 }; this.br.push(b); return b;
  },
  puscBr(g) { if (this.br) this.br = this.br.filter(b => b.g !== g); },
  brKrok(dt) {
    if (!this.br?.length) return; const zi = this.p.ziemia, py = this.pod.position.y;
    for (const b of [...this.br]) {
      b.t += dt; b.v.y -= G_ * dt; b.v.multiplyScalar(1 - dt * (b.mk ? .8 : .25)); const g = b.g; g.position.addScaledVector(b.v, dt); const wl = b.w.length(); if (wl > .01 && !b.zost) { Q.setFromAxisAngle(b.w.clone().divideScalar(wl), wl * dt); g.quaternion.premultiply(Q); }
      const blat = zi || (Math.abs(g.position.x) < 2.3 && g.position.z < 1.06), fl = blat ? py + .005 : -3, pol = b.lezy ? b.h : Math.max(b.h, Math.min(b.dl * .32, b.h + .08));
      if (g.position.y - pol < fl && b.v.y < 0 && (blat && g.position.y > fl - .35)) {
        g.position.y = fl + pol; const u = -b.v.y; b.v.y = u * b.e; b.v.x *= b.mk ? .55 : .78; b.v.z *= b.mk ? .55 : .78; if (u > .5) { D.fx(b.mk ? 'odpada' : b.dl < .2 ? 'klik' : 'blacha', { sila: kl(u / 6, .08, .6) }); if (b.dl > .35) { this.wstrzas = Math.max(this.wstrzas, kl(u / 12, 0, .35)); this.dym(V(g.position.x, fl + .03, g.position.z), '#8a8478', 3, .4); } b.w.set(b.v.z * 4 + rn(-2, 2) * u, rn(-1, 1) * u, -b.v.x * 5 + rn(-2, 2) * u).multiplyScalar(b.mk ? .3 : 1); } else { b.v.y = 0; b.lezy = 1; }
        if (b.zost && b.lezy) { this.br = this.br.filter(q => q !== b); b.kon?.(); continue; }
      }
      if (b.lezy) { b.v.x *= Math.exp(-dt * 3); b.v.z *= Math.exp(-dt * 3); b.w.multiplyScalar(Math.exp(-dt * 7)); if (g.position.y > fl + b.h) g.position.y += (fl + b.h - g.position.y) * Math.min(1, dt * 9); }
      if (b.zost) { const m = innerWidth < innerHeight ? .6 : 1.25; if (Math.abs(g.position.x) > m) { g.position.x = m * Math.sign(g.position.x); b.v.x *= -.4; } } else if (b.t > b.zyje || g.position.y < -2.6 || Math.abs(g.position.x) > 3.2) { g.visible = false; this.br = this.br.filter(q => q !== b); b.kon?.(); }
    }
  },
  /* tłumione drgania części po uderzeniu, dokręceniu, zaciągnięciu trytytki */
  drgaj(g, am = .05, cz = 26, tl = 7, os = 'z') { if (!g) return; const d = this.drg(g); d.am = Math.max(d.am * Math.exp(-d.tl * d.t), am); d.t = 0; d.cz = cz; d.tl = tl; d.os = os; },
  drg(g) { return (this.dr ||= new Map()).get(g) || (this.dr.set(g, { am: 0, t: 9, cz: 20, tl: 7, os: 'z', a: 0, b: 0, va: 0, vb: 0, op: V() }), this.dr.get(g)); },
  /* przesunięcia widać tylko w obrazie: przed logiką wracają na miejsce */
  drCof() { if (this.dr) for (const [g, d] of this.dr) if (d.p1) { if (g.position.equals(d.p1)) g.position.copy(d.p0); if (g.rotation.equals(d.r1)) g.rotation.copy(d.r0); d.p1 = null; } },
  drPoz(dt) {
    const k = this.k, n = k && !k.fin && ['wyjmij', 'wloz'].includes(k.t) && k.akt ? k.akt : null; if (n) { const d = this.drg(n.g), p = n.g.position; d.nies = 1; if (d.lp && dt > 0) { const v = p.clone().sub(d.lp).divideScalar(dt); v.clampLength(0, 9); const m = kl(n.r * 2.4, .25, 1); /* przyspieszenie ręki wychyla część, ciężar ją opóźnia */ d.va -= (v.x - (d.lv?.x || 0)) * .5 * m; d.vb += (v.y - (d.lv?.y || 0)) * .35 * m; d.op.x -= v.x * dt * .5 * m; d.op.y -= v.y * dt * .5 * m; d.op.clampLength(0, .16); d.lv = v; this.reV = v; } d.lp = p.clone(); }
    if (!this.dr) return; for (const [g, d] of this.dr) {
      if (d.nies && g !== n?.g) { d.nies = 0; d.lp = d.lv = null; } d.t += dt; const h = Math.min(dt, .04); d.va += (-d.a * 70 - d.va * 5) * h; d.a = kl(d.a + d.va * h, -.5, .5); d.vb += (-d.b * 70 - d.vb * 5) * h; d.b = kl(d.b + d.vb * h, -.4, .4); d.op.multiplyScalar(Math.exp(-dt * 11)); const s = d.am * Math.exp(-d.tl * d.t) * Math.cos(d.t * d.cz);
      if (!d.nies && d.am * Math.exp(-d.tl * d.t) < .0015 && Math.abs(d.a) + Math.abs(d.b) + Math.abs(d.va) + Math.abs(d.vb) < .01 && d.op.length() < .002) { this.dr.delete(g); continue; }
      d.p0 = g.position.clone(); d.r0 = g.rotation.clone(); g.position.add(d.op); g.rotation.z += d.a + (d.os === 'z' ? s : 0); g.rotation.x += d.b + (d.os === 'x' ? s : 0); if (d.os === 'y') g.position.y += s; d.p1 = g.position.clone(); d.r1 = g.rotation.clone();
    }
  },
  /* krótka animacja sprężysta: f(u) z przestrzeleniem */
  spr(cz, f) { (this.an ||= []).push({ t: 0, cz, f }); f(0); },
  anKrok(dt) { if (this.an) for (const a of [...this.an]) { a.t += dt / a.cz; const u = kl(a.t); a.f(u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 14)); if (u >= 1) this.an = this.an.filter(q => q !== a); } },
  /* wahadło: część wisi na ostatnim zaczepie, buja się i zostaje krzywo */
  wahadlo(o, ms = 1500) { const g = o.g, r = Math.min(.42, Math.max(.12, o.r)), p = g.position.clone().add(V(-r, r * .8, .04)), w = g.position.clone().sub(p), z0 = g.rotation.z; let a = 0, v = 0; const t0 = this.t; (this.wah ||= []).push(dt => { const h = Math.min(dt, .04); v += (-Math.sin(a + .72) * 16 - v * 1.5) * h; a += v * h; g.position.copy(w.clone().applyAxisAngle(V(0, 0, 1), a).add(p)); g.rotation.z = z0 + a; return this.t - t0 < ms / 1000 + 2; }); },
  fizyka(dt) { this.anKrok(dt); this.brKrok(dt); if (this.wah) this.wah = this.wah.filter(f => f(dt)); },
  // --- TAŚMA I TRYTYTKI WSZĘDZIE: kleisz, gdzie chcesz i ile chcesz
  wolna() { const k = this.k, n = this.wr; if (!k || k.fin || k.t === 'nies' || k.t === 'szukaj' || (n !== 'tasma' && n !== 'trytytka') || n === this.trzeba || this.moze(n)) return false; return this.trzeba && this.trzeba !== 'rece' ? true : this.wzT === this.i; },
  /* najbliższa powierzchnia pod punktem (x, y) sceny: część albo nadwozie */
  powW(x, y) { RC.set(V(x, y, 3), V(0, 0, -1)); const C = Object.values(this.cz).filter(o => o.g.visible && o.g.parent && Math.abs(o.g.position.x - x) < 1.4).map(o => o.g); const h = RC.intersectObjects([...C, this.tl_], true)[0]; if (!h) return null; let q = h.object; while (q && !C.includes(q) && q !== this.tl_) q = q.parent; return { z: h.point.z, na: q && q !== this.tl_ ? q : null }; },
  wt_dol(x, y) { this.G.updateMatrixWorld(true); const p = this.swiat(x, y, .2), w = this.powW(p.x, p.y), A = this.swiat(x, y, w?.z ?? .1); this.wt = { A, B: A.clone(), z: w?.z ?? .1, na: w?.na }; if (this.wr === 'trytytka') { this.wt = null; this.tryt(A, w); } },
  wt_ruch(x, y) { const w = this.wt; if (!w) return; this.stoi = 0; w.B = this.swiat(x, y, w.z); const d = w.B.clone().sub(w.A), L = d.length(); if (L > 1.6) w.B.copy(w.A).addScaledVector(d, 1.6 / L); if (L < .05) return; w.pod?.removeFromParent(); w.pod?.geometry.dispose(); this.G.add(w.pod = this.pasekT(w.A, w.B, 9, 1)); w.pod.position.z = .05; if (Math.floor(L / .16) !== w.n) { w.n = Math.floor(L / .16); D.fx('spray', { sila: .16 }); } },
  wt_gora() {
    const w = this.wt; this.wt = null; if (!w) return; w.pod?.removeFromParent(); w.pod?.geometry.dispose(); const L = w.A.distanceTo(w.B); if (L < .09) return this.mow('Przyłóż taśmę i pociągnij. Klej, gdzie chcesz: rolka się nie kończy.'); const n = this.ozd?.length || 0, m = this.pasekT(w.A, w.B, 1 + n % 7, (x, y) => this.powW(x, y)?.z ?? null); this.metry = (this.metry || 0) + L * .6; this.przyklej(m, w.na); D.fx('odpada', { sila: .35 }); this.wstrzas = .12; this.tasmaZ(w.A, w.B);
  },
  tryt(p, w) { const g = this.petelka(p.clone().setZ((w?.z ?? .1) - .01), rn(.07, .1), rn(-3, 3)); this.przyklej(g, w?.na); D.fx('klucz', { sila: .4 }); this.szt = (this.szt || 0) + 1; this.tasmaZ(p, p); },
  przyklej(m, na) { this.G.add(m); if (na) { na.updateMatrixWorld(); na.attach(m); this.drgaj(na, .025); } const z0 = m.position.z, s0 = m.scale.clone(); this.spr(.45, u => { m.position.z = z0 + .1 * (1 - u); m.scale.copy(s0).multiplyScalar(.9 + .1 * u); }); const L = this.ozd ||= []; L.push(m); if (L.length > LIMIT_OZDOB) { const s = L.shift(); if (s.parent) { this.G.attach(s); this.bryla(s, V(rn(-.4, .4), .2, .6), V(3, 0, 2), { m: 'waz', zyje: 1.4 }); } } },
  /* taśma zamiast spawu albo tylko dla fantazji */
  tasmaZ(A, B) {
    const k = this.k, n = this.ozd.length; if (k.t === 'sciez' && k.spaw) { const d = B.clone().sub(A).setZ(0), L2 = d.lengthSq() || 1; let tr = 0; for (const q of k.S) if (q.h < 1) { const u = kl(((q.p.x - A.x) * d.x + (q.p.y - A.y) * d.y) / L2); if (Math.hypot(q.p.x - A.x - d.x * u, q.p.y - A.y - d.y * u) < .1) { q.h = 1; q.tas = 1; tr++; } } if (tr) { k.robi = 1; this.fusz = (this.fusz || 0) + .5; k.j = Math.min(k.j, .5); this.iskry(A.clone().lerp(B, .5), '#c9ced1', 10, 1); if (!k.zt) { k.zt = 1; this.mow('Spawanie na zimno. Migomat właśnie poszedł popłakać w kącie.'); this.gada('fusz', 'tasma'); } if (k.S.every(q => q.h >= 1)) { this.trzyma = .5; this.bum('SPAW NA ZIMNO!'); this.zal(k.j, 700); } return; } }
    if (n === 1) this.mow('Szara taśma i trytytki są bez limitu. Klej, ile dusza zapragnie.'); if (n % 6 === 0) { this.bum(los(['WIĘCEJ TAŚMY!', 'SZTUKA!', 'ARTYSTA!', 'MUMIA!'])); this.gada('klej', this.wr); }
  },
  // --- NIESPODZIANKA: rozsypane śruby, każda skacze po swojemu
  lawina(k) { k.S = []; for (let i = 0; i < 6; i++) { const g = czesc('sruba'); g.scale.setScalar(1.25); g.position.set(rn(-.5, .5), rn(.55, .95), rn(.55, .85)); g.rotation.set(rn(0, 6), rn(0, 6), 0); this.scena.add(g); this.bryla(g, V(rn(-1, 1), rn(0, 1.4), 0), V(rn(-9, 9), 0, rn(-9, 9)), { e: .68, zyje: 99 }); k.S.push(g); } k.zl = 0; D.fx('odpada'); },
  law_dol(k, x, y) { for (const g of k.S) { if (g.mam || !g.visible) continue; const [a, b] = this.ekr(g.position); if (Math.hypot(a - x, b - y) < 66) { g.mam = 1; k.zl++; D.fx('klik'); this.iskry(g.position, '#7dffb0', 8, 1); this.puscBr(g); this.lec(g, V(this.taca.position.x, this.pod.position.y + .08, .7), .3, .4, () => { g.visible = false; }, 9); break; } } if (k.zl >= 5) this.law_kon(k, 1, 'PEŁNA KIESZEŃ!'); },
  law_krok(k) { for (const g of k.S) if (!g.mam && g.visible && this.br.some(b => b.g === g && b.lezy) && R() < .02) { const b = this.br.find(b => b.g === g); b.lezy = 0; b.v.set(rn(-.9, .9), rn(1, 2.2), 0); b.w.set(rn(-8, 8), 0, rn(-8, 8)); } if (k.tm > 9) this.law_kon(k, k.zl >= 3, k.zl >= 3 ? 'WYSTARCZY!' : 'RESZTA ZOSTAJE NA PAMIĄTKĘ'); },
  law_kon(k, ok, t) { if (k.kon) return; for (const g of k.S) setTimeout(() => { this.puscBr(g); g.removeFromParent(); }, 850); this.n_koniec(k, ok, t); },
};
