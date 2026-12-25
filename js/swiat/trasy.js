// Czysta geometria świata (bez DOM i bez three): trasy, plan miasta, wysokości terenu.

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const gladko = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Łamana z zaokrąglonymi narożnikami -> próbki co ~1 m. Narożnik: [x, z, promien]
export function zrobTrase(pts, { petla = true, szer = 11, r = 15, start = 0, vmax } = {}) {
  const n = pts.length, P = [];
  const dodaj = (x, z, k) => { const o = P[P.length - 1]; if (!o || Math.hypot(x - o.x, z - o.z) > 0.05) P.push({ x, z, k }); };
  const naroz = [];
  for (let i = 0; i < n; i++) {
    const [x, z, rr = r] = pts[i];
    if (!petla && (i === 0 || i === n - 1)) { naroz.push({ a: { x, z }, b: { x, z } }); continue; }
    const p = pts[(i + n - 1) % n], q = pts[(i + 1) % n];
    let ax = x - p[0], az = z - p[1], bx = q[0] - x, bz = q[1] - z;
    const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); ax /= la; az /= la; bx /= lb; bz /= lb;
    // dodatni kąt = skręt w lewo (yaw rośnie)
    const th = Math.atan2(az * bx - ax * bz, ax * bx + az * bz);
    if (Math.abs(th) < 0.01) { naroz.push({ a: { x, z }, b: { x, z } }); continue; }
    let t = rr * Math.tan(Math.abs(th) / 2), R = rr;
    const max = Math.min(la, lb) * 0.5;
    if (t > max) { R *= max / t; t = max; }
    const a = { x: x - ax * t, z: z - az * t }, b = { x: x + bx * t, z: z + bz * t };
    const sg = Math.sign(th), cx = a.x + az * sg * R, cz = a.z - ax * sg * R;
    naroz.push({ a, b, cx, cz, R, th });
  }
  const M = petla ? n : n - 1;
  for (let i = 0; i < M; i++) {
    const c = naroz[i], d = naroz[(i + 1) % n];
    if (c.R) {
      const a0 = Math.atan2(c.a.x - c.cx, c.a.z - c.cz), m = Math.max(2, Math.ceil(Math.abs(c.th) * c.R));
      for (let j = 0; j <= m; j++) { const u = a0 + c.th * j / m; dodaj(c.cx + Math.sin(u) * c.R, c.cz + Math.cos(u) * c.R, Math.sign(c.th) / c.R); }
    } else dodaj(c.b.x, c.b.z, 0);
    const dx = d.a.x - c.b.x, dz = d.a.z - c.b.z, L = Math.hypot(dx, dz), m = Math.ceil(L);
    for (let j = 1; j < m; j++) dodaj(c.b.x + dx * j / m, c.b.z + dz * j / m, 0);
    dodaj(d.a.x, d.a.z, 0);
  }
  if (petla && Math.hypot(P[0].x - P[P.length - 1].x, P[0].z - P[P.length - 1].z) < 0.06) P.pop();
  // przesunięcie początku (s=0) do punktu najbliższego `start`
  if (petla && start) {
    let bi = 0, bd = 1e9;
    P.forEach((p, i) => { const d = Math.hypot(p.x - start[0], p.z - start[1]); if (d < bd) { bd = d; bi = i; } });
    P.push(...P.splice(0, bi));
  }
  const N = P.length, S = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) {
    if (!petla && i === N) { S[i] = S[i - 1]; break; }
    const a = P[i - 1], b = P[i % N]; S[i] = S[i - 1] + Math.hypot(b.x - a.x, b.z - a.z);
  }
  const dl = S[N], seg = petla ? N : N - 1;
  // siatka przestrzenna odcinków dla szybkiego rzutu
  const K = 16, siatka = new Map(), klucz = (i, j) => (i + 512) * 1024 + j + 512;
  for (let i = 0; i < seg; i++) {
    const a = P[i], k = klucz(Math.floor(a.x / K), Math.floor(a.z / K));
    (siatka.get(k) || siatka.set(k, []).get(k)).push(i);
  }
  let naj = 1e18, ni = 0, nt = 0;
  const sprawdz = (i, x, z) => {
    const a = P[i], b = P[(i + 1) % N], dx = b.x - a.x, dz = b.z - a.z;
    const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d < naj) { naj = d; ni = i; nt = t; }
  };
  function pkt(s) {
    if (petla) { s %= dl; if (s < 0) s += dl; } else s = clamp(s, 0, dl);
    let lo = 0, hi = seg;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    const a = P[lo], b = P[(lo + 1) % N], t = clamp((s - S[lo]) / (S[lo + 1] - S[lo] || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(b.x - a.x, b.z - a.z), krzyw: a.k + (b.k - a.k) * t };
  }
  function rzut(x, z, sPoprz) {
    naj = 1e18;
    if (sPoprz !== undefined && sPoprz !== null) {
      let s = petla ? ((sPoprz % dl) + dl) % dl : clamp(sPoprz, 0, dl);
      let lo = 0, hi = seg;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
      for (let d = -40; d <= 40; d++) { let i = lo + d; if (petla) i = (i + N) % N; else if (i < 0 || i >= seg) continue; sprawdz(i, x, z); }
    }
    if (naj > 900) {
      const ci = Math.floor(x / K), cj = Math.floor(z / K);
      for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { const l = siatka.get(klucz(i, j)); if (l) for (const q of l) sprawdz(q, x, z); }
      if (naj > 900) for (let i = 0; i < seg; i++) sprawdz(i, x, z);
    }
    const a = P[ni], b = P[(ni + 1) % N], yaw = Math.atan2(b.x - a.x, b.z - a.z);
    const px = a.x + (b.x - a.x) * nt, pz = a.z + (b.z - a.z) * nt;
    return { s: S[ni] + (S[ni + 1] - S[ni]) * nt, bok: (x - px) * Math.cos(yaw) - (z - pz) * Math.sin(yaw) };
  }
  // odległość od linii środkowej (szybka, do testów kolizji)
  function odleglosc(x, z) {
    naj = 1e18;
    const ci = Math.floor(x / K), cj = Math.floor(z / K);
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { const l = siatka.get(klucz(i, j)); if (l) for (const q of l) sprawdz(q, x, z); }
    return Math.sqrt(naj);
  }
  const t = { petla, dl, szer, pkt, rzut, odleglosc };
  if (vmax) t.vmax = vmax;
  return t;
}

// Punkt obok trasy: bok dodatni = w lewo
export function obok(trasa, s, bok) {
  const p = trasa.pkt(s);
  return { x: p.x + Math.cos(p.yaw) * bok, z: p.z - Math.sin(p.yaw) * bok, yaw: p.yaw };
}
export function polaStartowe(trasa, bok = 2.6, odstep = 7.5) {
  return Array.from({ length: 8 }, (_, i) => obok(trasa, -6 - Math.floor(i / 2) * odstep - (i % 2) * 2, i % 2 ? -bok : bok));
}

/* ---------------- MIASTO ---------------- */
export const PW = 6.5, KRAW = 0.12, LINIE = [-180, -90, 0, 90, 180];
export const SKOSY = [[-90, -180, -180, -90], [90, -90, 180, 0], [-90, 90, 0, 180]];
export const DROGI = [
  ...LINIE.map(x => [x, -180, x, 180]), ...LINIE.map(z => [-180, z, 180, z]), ...SKOSY];

// przycięcie wielokąta wypukłego półpłaszczyzną nx*x+nz*z >= c
function tnij(w, nx, nz, c) {
  const o = [];
  for (let i = 0; i < w.length; i++) {
    const a = w[i], b = w[(i + 1) % w.length], da = nx * a[0] + nz * a[1] - c, db = nx * b[0] + nz * b[1] - c;
    if (da >= 0) o.push(a);
    if ((da < 0) !== (db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
}
function zaokraglij(w, r) {
  const o = [], n = w.length;
  for (let i = 0; i < n; i++) {
    const p = w[(i + n - 1) % n], c = w[i], q = w[(i + 1) % n];
    let ax = p[0] - c[0], az = p[1] - c[1], bx = q[0] - c[0], bz = q[1] - c[1];
    const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); ax /= la; az /= la; bx /= lb; bz /= lb;
    const kat = Math.acos(clamp(ax * bx + az * bz, -1, 1));
    const t = Math.min(r / Math.tan(kat / 2), la * .45, lb * .45);
    const A = [c[0] + ax * t, c[1] + az * t], B = [c[0] + bx * t, c[1] + bz * t];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6, v = 1 - u;
      o.push([v * v * A[0] + 2 * u * v * c[0] + u * u * B[0], v * v * A[1] + 2 * u * v * c[1] + u * u * B[1]]);
    }
  }
  return o;
}
const pole = w => w.reduce((s, a, i) => { const b = w[(i + 1) % w.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
export const KONIEC = 232;
// Wyspy (kwartały zabudowy, podniesione o krawężnik): {w:[[x,z]...], rynek?, komorka:[i,j]}
export const WYSPY = (() => {
  const wy = [], prost = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x0 = LINIE[i] + PW, x1 = LINIE[i + 1] - PW, z0 = LINIE[j] + PW, z1 = LINIE[j + 1] - PW;
    let czesci = [prost(x0, z0, x1, z1)];
    for (const [ax, az, bx, bz] of SKOSY) {
      if (Math.min(ax, bx) !== LINIE[i] || Math.min(az, bz) !== LINIE[j]) continue;
      const L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L, c = nx * ax + nz * az;
      czesci = czesci.flatMap(w => [tnij(w, nx, nz, c + PW), tnij(w, -nx, -nz, -c + PW)]);
    }
    for (const w of czesci) if (w.length > 2) wy.push({ w: zaokraglij(w, 8.5), i, j });
  }
  const a = 180 + PW, k = KONIEC;
  for (const [x0, z0, x1, z1] of [[-k, -k, k, -a], [-k, a, k, k], [-k, -a, -a, a], [a, -a, k, a]])
    wy.push({ w: prost(x0, z0, x1, z1), i: -1, j: -1 });
  for (const q of wy) {
    if (pole(q.w) < 0) q.w.reverse(); // zawsze dodatnie pole
    q.minX = Math.min(...q.w.map(p => p[0])); q.maxX = Math.max(...q.w.map(p => p[0]));
    q.minZ = Math.min(...q.w.map(p => p[1])); q.maxZ = Math.max(...q.w.map(p => p[1]));
  }
  return wy;
})();
// odległość w głąb wielokąta (ujemna = na zewnątrz)
export function wGlab(w, x, z) {
  let m = 1e9;
  for (let i = 0; i < w.length; i++) {
    const a = w[i], b = w[(i + 1) % w.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 1e-6) continue;
    const d = (dx * (z - a[1]) - dz * (x - a[0])) / L;
    if (d < m) m = d;
  }
  return m;
}
export function wyspaW(x, z) {
  for (const q of WYSPY) if (x >= q.minX && x <= q.maxX && z >= q.minZ && z <= q.maxZ && wGlab(q.w, x, z) > 0) return q;
  return null;
}
export function wysMiasto(x, z) {
  const q = wyspaW(x, z);
  return q ? KRAW * clamp(wGlab(q.w, x, z) / .2, 0, 1) : 0;
}

const PETLE_M = [
  { s: [20, -180], p: [[-90, -180], [180, -180], [180, 180], [90, 180], [90, 90], [-180, 90], [-180, -90]] },
  { s: [45, 90], p: [[0, -90], [90, -90], [180, 0], [180, 90], [90, 90], [90, 0], [0, 0], [0, 90], [-90, 90], [-90, -90]] },
  { s: [180, 45], p: [[-180, 0], [-90, 0], [-90, -90], [0, -90], [0, -180], [90, -180], [90, -90], [180, -90], [180, 180], [90, 180], [90, 90], [-180, 90]] },
];
export const trasaMiasto = nr => { const d = PETLE_M[((nr % 3) + 3) % 3]; return zrobTrase(d.p, { szer: 11, r: 14, start: d.s }); };

/* ---------------- TOR ---------------- */
export function wysTor(x, z) {
  const plasko = gladko(30, 100, Math.abs(z));
  return plasko * (3.2 * Math.sin(x * 0.0125 + 1) * Math.cos(z * 0.017 - .3) + 1.8 * Math.sin((x + z) * 0.0095));
}
const TORY = [
  [[-370, 0, 36], [315, 0, 55], [380, 115, 45], [280, 185, 35], [195, 115, 30], [75, 195, 35], [15, 195, 18], [-12, 172, 18], [-48, 172, 18],
   [-75, 195, 18], [-225, 205, 25], [-345, 205, 17], [-350, 160, 17], [-195, 118, 30], [-240, 68, 28], [-363, 72, 30]],
  [[-370, 0, 36], [315, 0, 55], [380, 115, 45], [280, 185, 35], [195, 115, 30], [75, 195, 35], [-55, 195, 45], [-100, 95, 30], [-235, 80, 30],
   [-300, 160, 30], [-375, 115, 30]],
];
export const trasaTor = nr => zrobTrase(TORY[((nr % 2) + 2) % 2], { szer: 13, start: [-60, 0] });

/* ---------------- DRAG i DERBY ---------------- */
export const trasaDrag = () => zrobTrase([[0, -30], [0, 660]], { petla: false, szer: 14 });
export const PROMIEN_DERBY = 45;
export const trasaDerby = () => zrobTrase(Array.from({ length: 48 }, (_, i) => {
  const a = i / 48 * Math.PI * 2; return [Math.sin(a) * 28, Math.cos(a) * 28, 40];
}), { szer: 12 });
