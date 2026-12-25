// Modele silników do komory i na stojak. Środek bryły w (0,0,0), ok. 0.6 m.
import { Zlep, M, mat } from './zlep.js';
import { SILNIKI } from '../dane.js';
export function silnikGeo(id, turbo = 0) {
  const Z = new Zlep(), t = SILNIKI[id].dz, blok = mat('#4a4d4f', .6, .7), alu = M.alu, cz = mat('#a81f18', .4), prz = mat('#e36d11', .5);
  const pasek = x => { Z.cyl(M.stal, .07, .07, .03, [x, -.14, 0], [0, 0, 1.571]); Z.cyl(M.stal, .05, .05, .03, [x, .1, .1], [0, 0, 1.571]); Z.cyl(M.stal, .045, .045, .03, [x, .08, -.12], [0, 0, 1.571]); Z.rura(M.guma, [[x, -.21, 0], [x, .05, .15], [x, .15, .1], [x, .13, -.12], [x, -.1, -.08], [x, -.21, 0]], .009, 30, 5); };
  if (t === 'wankel') { for (let i = 0; i < 3; i++) Z.cyl(i % 2 ? alu : blok, .19, .19, .085, [-.12 + i * .1, 0, 0], [0, 0, 1.571], 28).cyl(blok, .13, .13, .3, [0, .09, .04], [0, 0, 1.571]); Z.box(M.plast, .34, .1, .26, [0, .22, 0]); Z.box(cz, .2, .012, .07, [0, .275, 0]); }
  else if (t === 'v8' || t === 'v6') { const n = t === 'v8' ? 4 : 3; Z.box(blok, .32, .3, n * .14, [0, -.08, 0]); for (const s of [-1, 1]) { Z.box(alu, .15, .13, n * .14, [s * .19, .12, 0], [0, 0, -s * .7]); Z.box(id === 'v8big' ? M.chrom : cz, .13, .05, n * .138, [s * .25, .2, 0], [0, 0, -s * .7]); for (let i = 0; i < n; i++) Z.rura(M.stal, [[s * .24, .06, (i - n / 2 + .5) * .13], [s * .36, 0, (i - n / 2 + .5) * .13], [s * .33, -.16, .1]], .02, 10, 6); } Z.cyl(M.chrom, .17, .17, .07, [0, .3, 0], null, 28); Z.cyl(M.plast, .165, .165, .05, [0, .33, 0], null, 28); Z.cyl(M.chrom, .02, .02, .02, [0, .365, 0]); }
  else if (t === 'dwusuw') { Z.box(alu, .34, .2, .24, [0, -.16, 0]); for (let i = 0; i < 6; i++) Z.box(alu, .32, .01, .18, [0, -.05 + i * .02, 0]); Z.cyl(M.plast, .09, .09, .08, [-.2, .02, 0], [0, 0, 1.571], 20); }
  else if (t === 'maluch') { Z.box(alu, .3, .22, .24, [0, -.08, 0]); for (let i = 0; i < 9; i++) Z.box(blok, .3, .012, .2, [0, .05 + i * .02, 0]); Z.box(alu, .28, .05, .18, [0, .25, 0]); Z.cyl(M.plast, .15, .15, .09, [-.22, .08, 0], [0, 0, 1.571], 24); Z.cyl(mat('#c9a22b', .5), .08, .08, .12, [.12, .32, .02], [0, 0, 1.571]); }
  else if (t === 'hybryda' || t === 'elektryk') { Z.box(alu, .42, .3, .3, [0, -.08, 0]); Z.box(M.plast, .4, .06, .3, [0, .11, 0]); Z.box(mat(id === 'zen' ? '#1fb6a8' : '#cfd3d6', .3, .7), .3, .18, .24, [.36, .06, 0]); for (let i = 0; i < 3; i++) Z.rura(prz, [[.36, .16, -.06 + i * .06], [.2, .26, -.05 + i * .06], [.02, .15, -.08 + i * .06]], .014, 14, 6); }
  else { // rzędowe, poprzecznie
    const dies = t === 'diesel', sport = t === 'r4sport' || t === 'moto'; Z.box(blok, .5, .3, .24, [0, -.1, 0]); Z.box(alu, .5, .1, .22, [0, .1, 0]); Z.box(alu, .26, .24, .26, [-.36, -.12, 0]);
    if (dies) { Z.box(M.plast, .5, .07, .27, [0, .19, 0]); Z.box(M.polysk, .2, .012, .08, [0, .23, .03]); Z.box(alu, .07, .012, .05, [.17, .23, .03]); }
    else { Z.box(sport ? cz : alu, .5, .07, .2, [0, .18, 0]); for (let i = 0; i < 4; i++) { Z.cyl(M.plast, .02, .02, .05, [-.18 + i * .12, .23, 0]); Z.rura(sport ? prz : M.guma, [[-.18 + i * .12, .25, 0], [-.1 + i * .08, .3, -.05], [.26, .2, -.1]], .006, 14, 5); } Z.cyl(M.plast, .03, .03, .03, [.2, .23, .05]); }
    for (let i = 0; i < 4; i++) { Z.rura(M.stal, [[-.18 + i * .12, .08, .11], [-.15 + i * .1, .02, .2], [0, -.16, .18]], .018, 10, 6); Z.rura(alu, [[-.18 + i * .12, .1, -.1], [-.18 + i * .12, .18, -.2], [-.18 + i * .12, .06, -.26]], .02, 10, 6); } Z.box(alu, .48, .07, .07, [0, .06, -.28]);
  }
  if (t !== 'wankel' && t !== 'maluch' && t !== 'dwusuw') pasek(.27);
  if (turbo || SILNIKI[id].turbo) { const r = .06 + turbo * .015; Z.add(kolo(r), alu, [.05, -.02, .26]); Z.cyl(M.stal, r * .8, r * .8, .07, [-.04, -.02, .26], [0, 0, 1.571]); Z.rura(M.chrom, [[.1, -.02, .3], [.3, .05, .3], [.34, .22, .1]], .026, 16, 8); }
  Z.cyl(mat('#e8c21a', .5), .012, .012, .04, [.1, .2, .14]); return Z.geo();
}
import * as THREE from 'three';
function kolo(r) { return new THREE.TorusGeometry(r, r * .5, 10, 22).rotateY(Math.PI / 2); }
