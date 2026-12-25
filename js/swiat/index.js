// zbudujSwiat(rodzaj, {jakosc, noc, deszcz, trasaNr}) – umowa opisana w CLAUDE.md.
// Dodatkowo: drag → choinka(stan), trasa.start/meta; derby → promien.
// Przeszkody 'box': lokalna oś X = (cos rot, -sin rot), Z = (sin rot, cos rot), hx/hz to półwymiary.
import { osniez, jesien, Snieg } from '../snieg.js';
import * as THREE from 'three';
import { Zbior, Kolizje, materialy } from './wspolne.js';
import { niebo } from './niebo.js';
import { los } from './tekstury.js';
import { miasto } from './miasto.js';
import { tor } from './tor.js';
import { drag, derby } from './areny.js';

const SWIATY = { miasto, tor, drag, derby };
const DZIELONE = new Set(['farba', 'drobne', 'blok', 'kolor', 'plyta', 'tynk', 'okna', 'balustrada', 'cien']);

export async function zbudujSwiat(rodzaj = 'miasto', { jakosc = 2, noc = false, deszcz = false, trasaNr = 0, snieg = false, jesien: jes = false } = {}) {
  const buduj = SWIATY[rodzaj];
  if (!buduj) throw new Error('Nieznany świat: ' + rodzaj);
  // szyldy rysowane na canvas – poczekaj na czcionkę, jeśli strona ją ma
  try { await Promise.race([document.fonts.load('800 60px "Barlow Condensed"'), new Promise(r => setTimeout(r, 800))]); } catch { /* zapasowa czcionka */ }

  const grupa = new THREE.Group(); grupa.name = 'swiat_' + rodzaj;
  // miasto dzielone na 9 sektorów, żeby odcinać to, czego nie widać
  const trzy = v => v < -75 ? 0 : v < 75 ? 1 : 2;
  const sektor = rodzaj === 'miasto' ? (x, z) => trzy(x) + 3 * trzy(z) : rodzaj === 'tor' ? (x, z) => (x < -130 ? 0 : x < 150 ? 1 : 2) + (z > 90 ? 3 : 0) : () => 0;
  const S = {
    rodzaj, jakosc, noc, deszcz, trasaNr, grupa, sektor, r: los(2024),
    czas: { value: 0 }, cache: {}, lod: [],
    Z: new Zbior(rodzaj === 'miasto' ? (x, z, k) => DZIELONE.has(k) ? sektor(x, z) : 0 : undefined),
    M: materialy({ noc, deszcz, jakosc, miasto: rodzaj === 'miasto' }), kol: new Kolizje(10), wys: () => 0,
  };
  S.Z.lekki = jakosc === 0;
  const nb = niebo({ noc, deszcz, jakosc, miasto: rodzaj === 'miasto', stadion: rodzaj !== 'miasto', cienPol: rodzaj === 'derby' ? 60 : 55, slonceAz: rodzaj === 'drag' ? -.9 : -.7 });
  grupa.add(nb.grupa);
  const w = buduj(S);
  // drobiazgi (anteny, poręcze, graty) tylko z bliska
  if (rodzaj === 'miasto') for (const m of grupa.children) if (m.name === 'drobne') { const b = m.geometry.boundingSphere; S.lod.push({ blisko: m, daleko: null, c: b.center, r: b.radius, d: 38 }); }
  // słaby sprzęt: świat nie rzuca cieni (tylko auta); latarnie w mieście też bez cieni
  grupa.traverse(o => { if (o.isMesh && (jakosc === 0 || (rodzaj === 'miasto' && (o.name === 'latarnie' || o.name === 'blacha')))) o.castShadow = false; });
  if (snieg) osniez(grupa); if (jes) jesien(grupa); const platki = snieg && jakosc >= 0 ? new Snieg(grupa, [500, 1000, 1700][jakosc]) : null;
  grupa.updateMatrixWorld(true);

  return {
    grupa, slonce: nb.slonce, tlo: nb.tlo, ...w,
    przeszkody: (x, z, r) => S.kol.szukaj(x, z, r),
    zlam: (id, vx, vz) => S.kol.zlam(id, vx, vz),
    krok(dt, kamera) {
      S.czas.value += dt; nb.krok(dt, kamera); if (platki && kamera) platki.krok(dt, kamera); S.kol.krok(dt); if (S.miga) S.miga.color.setScalar(S.czas.value % 1.1 < .6 ? 1 : .12);
      // poziomy szczegółowości według odległości kamery
      if (kamera) for (const l of S.lod) { const b = kamera.position.distanceTo(l.c) - l.r * .6 < l.d; l.blisko.visible = b; if (l.daleko) l.daleko.visible = !b; }
    },
    usun() {
      const geo = new Set(), mat = new Set(), tex = new Set();
      grupa.traverse(o => {
        if (o.geometry) geo.add(o.geometry);
        if (o.material) mat.add(o.material);
        if (o.isInstancedMesh) o.dispose();
      });
      for (const m of mat) {
        for (const v of Object.values(m)) if (v?.isTexture) tex.add(v);
        m.dispose();
      }
      geo.forEach(g => g.dispose()); tex.forEach(t => t.dispose());
      nb.usun(); grupa.removeFromParent(); grupa.clear();
    },
  };
}
