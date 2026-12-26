// Skrzynka z narzędziami do napraw w zbliżeniu: które narzędzie do czego, rękawica trzymająca narzędzie i miniatury na pasku.
import * as THREE from 'three';
import { powierzchnia, S, E } from './cialo.js';
import { powloka } from './powierzchnie.js';
import { czesc } from './czesci3d.js';
export const NARZ = { rece: 'Ręce', klucz: 'Grzechotka', dynamo: 'Klucz dynamometryczny', udar: 'Klucz udarowy', mlotek: 'Młotek', szczotka: 'Szczotka druciana', szmata: 'Szmata', spray: 'Puszka z aerozolem', butelka: 'Bańka z płynem', latarka: 'Latarka', tasma: 'Szara taśma', trytytka: 'Trytytki', migomat: 'Migomat', pistolet: 'Pistolet na powietrze', odkurzacz: 'Odkurzacz teściowej', noz: 'Nożyk', szlif: 'Szlifierka', pompka: 'Pompka', drut: 'Drut' };
/* co trzeba mieć w ręce do danego kroku */
export function doKroku(k, o) {
  if (k.t === 'krec') return k.narz === null ? 'rece' : k.kier < 0 ? (o.udar && !k.zost ? 'udar' : 'klucz') : k.mom === false ? 'klucz' : 'dynamo';
  if (k.t === 'czysc') return k.narz || 'rece'; if (k.t === 'sciez') return k.narz; return { lataj: 'tasma', zip: 'trytytka', lej: 'butelka', szukaj: 'latarka', mlotek: k.but ? 'rece' : 'mlotek', owin: k.kolT ? 'drut' : 'tasma', pompuj: 'rece' }[k.t] || 'rece';
}
/* pasek: to, co potrzebne w tej robocie, plus jeden wypełniacz */
export function skrzynka(kroki, o) { const P = [...new Set(kroki.map(k => doKroku(k, o)))].filter(n => n !== 'rece'), Z = ['mlotek', 'szczotka', 'klucz', 'spray', 'szmata'].filter(n => !P.includes(n)); if (P.length && P.length < 6) P.push(...Z.slice(0, Math.max(1, 3 - P.length))); for (const n of ['tasma', 'trytytka']) if (!P.includes(n)) P.push(n); const K = Object.keys(NARZ); return P.sort((a, b) => K.indexOf(a) - K.indexOf(b)); }
const REK = {
  /* zaciśnięta na pionowym uchwycie w (0,0,0) */
  chwyt: [E([.085, .0, .035], [.062, .115, .072]), E([.04, 0, .085], [.075, .11, .04]), ...[.085, .03, -.025, -.078].flatMap((y, i) => { const g = [.03, .032, .031, .027][i], x = -.055 + i * .004; return [S([.05, y, .098], [x + .02, y - .004, .1], g, g * .96), S([x + .02, y - .004, .1], [x - .015, y - .006, .035], g * .96, g * .85), S([x - .015, y - .006, .035], [x + .03, y - .006, -.03], g * .85, g * .75)]; }), S([.08, .06, .02], [.03, .13, .06], .04, .032), S([.03, .13, .06], [-.025, .135, .075], .032, .026)],
  /* otwarta, palce sięgają punktu (0,0,0) */
  otwarta: [E([.17, -.14, .07], [.085, .085, .045]), E([.2, -.18, .06], [.07, .07, .05]), ...[[.035, .012, .0], [.0, -.035, .0], [-.012, -.09, .01], [.005, -.15, .02]].flatMap(([x, y, z], i) => { const g = [.029, .031, .03, .026][i], kx = .125 - i * .012, ky = -.055 - i * .042, mx = (x + kx) / 2 - .008, my = (y + ky) / 2 + .004; return [S([kx, ky, .085], [mx, my, .1], g, g * .95), S([mx, my, .1], [x, y, z + .01], g * .95, g * .75)]; }), S([.19, -.09, .07], [.155, -.0, .085], .04, .033), S([.155, 0, .085], [.105, .05, .03], .033, .025)],
};
const PAM = {}; let RM = null, KM = null;
export function rekawica(poza = 'chwyt') {
  RM ||= powloka(new THREE.MeshStandardMaterial({ color: '#b98d52', roughness: .82 }), { brud: .42, ziarno: .9, kol: '#3a2a1c', sk: 2 }); KM ||= powloka(new THREE.MeshStandardMaterial({ color: '#2f4560', roughness: .95 }), { brud: .3, ziarno: 1.1, sk: 3 });
  const g = PAM[poza] ||= powierzchnia(REK[poza], .0085, .016, 1), r = PAM[poza + 'r'] ||= powierzchnia(poza === 'chwyt' ? [S([.13, -.05, .03], [.55, -.42, .18], .066, .1), E([.17, -.085, .043], [.075, .075, .075])] : [S([.235, -.22, .06], [.62, -.62, .2], .064, .1), E([.265, -.25, .072], [.074, .074, .074])], .012, .014, 1), G = new THREE.Group(); for (const [q, m] of [[g, RM], [r, KM]]) { const w = new THREE.Mesh(q, m); w.castShadow = false; w.receiveShadow = true; w.userData.wsp = 1; G.add(w); } return G;
}
/* gdzie dłoń trzyma narzędzie: x, y, z, obrót, skala */
export const CHWYT = { klucz: [0, .62, .08, 0, 1], dynamo: [0, .78, .08, 0, 1], udar: [.0, -.2, .1, 0, 1.12], mlotek: [.02, -.4, .08, 0, 1], szczotka: [.06, .05, .1, 1.4, 1], szmata: [.02, .02, .1, 0, 1, 'otwarta'], spray: [0, -.14, .1, 0, 1.3], butelka: [.07, -.04, .1, 0, 1.45], latarka: [.13, -.2, .1, .55, 1.05], tasma: [.13, -.02, .1, .4, 1], trytytka: [.02, 0, .08, 0, .9, 'otwarta'], drut: [.13, 0, .1, .4, .9], migomat: [.02, -.2, .1, 0, 1.05], pistolet: [0, -.2, .1, 0, 1], odkurzacz: [0, -.3, .1, 0, 1.15], noz: [.0, -.16, .08, 0, .95], szlif: [0, -.3, .12, 0, 1.1] };
export function wDlon(n, kolor) { const G = czesc(n, kolor), c = CHWYT[n]; if (c) { const r = rekawica(c[5] || 'chwyt'); r.position.set(c[0], c[1], c[2]); r.rotation.z = c[3]; r.scale.setScalar(c[4]); G.add(r); } return G; }
/* miniatury narzędzi na pasku: jeden mały renderer na całą grę */
const OB = new Map(); let R = null;
export function miniatura(n) {
  if (OB.has(n)) return OB.get(n); let u = ''; try {
    R ||= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(144, 144, false); R.setClearColor(0, 0); const S_ = new THREE.Scene(), K = new THREE.PerspectiveCamera(26, 1, .1, 20), g = n === 'rece' ? rekawica('otwarta') : czesc(n); if (n !== 'rece') g.rotation.set(.15, -.4, n === 'klucz' || n === 'dynamo' ? -.8 : .3); S_.add(g, new THREE.HemisphereLight('#ffffff', '#6a6256', 2.6)); const s = new THREE.DirectionalLight('#fff', 3.4); s.position.set(-1, 2, 3); S_.add(s); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), w = b.getSize(new THREE.Vector3()); if (n === 'rece') { c.set(.14, -.14, 0); w.set(.42, .42, .1); } K.position.set(c.x, c.y, c.z + Math.max(w.x, w.y) * 2.35 + w.z / 2); K.lookAt(c); R.render(S_, K); u = R.domElement.toDataURL();
  } catch { } OB.set(n, u); return u;
}
export const koniecMiniatur = () => { R?.dispose(); R?.forceContextLoss?.(); R = null; };
