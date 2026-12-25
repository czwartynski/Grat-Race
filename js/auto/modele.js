// Modele aut z narzedzia/blender (modele/<typ>.bin: gzip, nagłówek JSON + skwantowane siatki, 3 poziomy szczegółów).
import * as THREE from 'three';
import { AUTA } from '../dane.js';
import { KSZT } from './ksztalty.js';
export const MODELE = ['c5', 'thalia', 'infiniti', 'maybach', 'golf', 'passat', 'rx8', 'mazda6'];                       // typy, które mają plik w modele/
const pam = new Map(), wToku = new Map();
/* wczytuje modele podanych typów (bez argumentu: wszystkie). Brak pliku nigdy nie blokuje gry. */
export async function wczytajModele(typy = MODELE) { await Promise.all([...new Set(typy)].filter(t => MODELE.includes(t)).map(t => { if (!wToku.has(t)) wToku.set(t, wczytaj(t)); return wToku.get(t); })); }
export const model = typ => pam.get(typ) || null;
async function wczytaj(typ) {
  try {
    const r = await fetch(new URL(`../../modele/${typ}.bin`, import.meta.url)); if (!r.ok) throw Error(r.status);
    let b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 2)[0] === 0x1f) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const d = new DataView(b), n = d.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); pam.set(typ, { h, b, off: 8 + n, lod: [], opis: opis(typ, h.opis) });
  } catch (e) { console.warn('Model', typ, 'niedostępny, używam wersji z kodu:', e.message); wToku.delete(typ); }
}
function opis(typ, o) {
  const A = AUTA[typ], lin = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1); return P.at(-1)[1]; };
  const k = { ...KSZT[typ], ...o.k }; return { ...o, k, A, z0: A.fo + A.wb / 2, L: A.L, w2: A.W / 2, xh1: k.p.find(q => q[3] === 'h1')[0], S: o.S, pas: x => lin(o.pas, x) };
}
/* geometrie jednego poziomu: { nazwa części: BufferGeometry } – wspólne dla wszystkich egzemplarzy */
export function czesci(typ, lod) {
  const m = pam.get(typ); if (m.lod[lod]) return m.lod[lod]; const w = m.lod[lod] = {}, L = m.h.lod[lod];
  for (const n in L) {
    const q = L[n], N = q.n, u8 = (o, l) => new Uint8Array(m.b, m.off + o, l), z16 = (o, k) => { const b = u8(o, N * k * 2), r = new Uint16Array(N * k), pol = N * k; for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < N; i++) { const j = c * N + i; v = v + (b[j] | b[pol + j] << 8) & 65535; r[i * k + c] = v; } } return r; };
    const P = z16(q.p, 3), O = z16(q.N, 2), mi = u8(q.m, N), ao = u8(q.a, N), p = new Float32Array(N * 3), nn = new Float32Array(N * 3), c = new Uint16Array(N * 3), a = new Uint8Array(N * 4), s = new Float32Array(N), zac = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      for (let d = 0; d < 3; d++) p[i * 3 + d] = q.lo[d] + P[i * 3 + d] / 65535 * q.s[d];
      let x = (O[i * 2] << 16 >> 16) / 32767, y = (O[i * 2 + 1] << 16 >> 16) / 32767, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = 1 / Math.hypot(x, y, z); nn[i * 3] = x * l; nn[i * 3 + 1] = y * l; nn[i * 3 + 2] = z * l;
      const t = m.h.mat[mi[i]]; for (let d = 0; d < 3; d++) c[i * 3 + d] = t[d] * 65535; for (let d = 0; d < 4; d++) a[i * 4 + d] = t[3 + d] * 255; s[i] = t[7]; zac[i] = 255 - ao[i];
    }
    const T = q.t * 3, b = u8(q.i, T * 3), I = N > 65535 ? new Uint32Array(T) : new Uint16Array(T); for (let i = 0, v = 0; i < T; i++) { const z = b[i] | b[T + i] << 8 | b[2 * T + i] << 16; v += z >>> 1 ^ -(z & 1); I[i] = v; }
    const g = w[n] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); g.setAttribute('aM', new THREE.BufferAttribute(a, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1)); g.setAttribute('aA', new THREE.BufferAttribute(zac, 1, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.wspolna = true;
  }
  return w;
}
