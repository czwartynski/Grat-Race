// Zlep: skleja wiele brył w jedną siatkę; materiał zapisany w wierzchołkach (kolor, chropowatość, metal, lakier, kanał światła).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const c = new THREE.Color();
export const mat = (hex, r = .6, m = 0, o = {}) => { c.set(hex); return { k: [c.r, c.g, c.b], r, m, cc: o.cc || 0, lak: o.lak || 0, sw: o.sw || 0 }; };
export const M = {
  lak: mat('#ffffff', .3, .42, { cc: 1, lak: 1 }), plast: mat('#17191b', .62), polysk: mat('#0a0b0c', .15, 0, { cc: 1 }), nadk: mat('#020202', 1), szpara: mat('#050505', 1), guma: mat('#111213', .92), chrom: mat('#e8ecef', .08, 1), alu: mat('#a9afb3', .34, .9), stal: mat('#5b6063', .45, .85),
  czern: mat('#08090a', .9), wn: mat('#26282b', .88), siatka: mat('#0b0c0d', .5, .4), biel: mat('#f1f1ea', .5), rdza: mat('#6b3a1d', .95), zolty: mat('#e8b321', .5), czerw: mat('#b9231c', .45), pomar: mat('#ff7a10', .4),
  kJL: mat('#6d777e', .1, .9, { cc: 1, sw: 4 }), kJP: mat('#6d777e', .1, .9, { cc: 1, sw: 5 }),
  soczewka: mat('#6d777e', .1, .9, { cc: 1 }), swP: mat('#fff3d6', .1, .3, { cc: 1, sw: 1 }), swT: mat('#c00d0a', .18, .1, { cc: 1, sw: 2 }), swW: mat('#e6e6e6', .15, .3, { cc: 1, sw: 3 }), kierL: mat('#ff8c12', .2, .1, { cc: 1, sw: 4 }), kierP: mat('#ff8c12', .2, .1, { cc: 1, sw: 5 }), kor: mat('#ffa726', .2, 0, { cc: 1, sw: 6 }), kogN: mat('#1446ff', .15, 0, { cc: 1, sw: 7 }),
};
const tM = new THREE.Matrix4(), tN = new THREE.Matrix3(), v = new THREE.Vector3();
export class Zlep {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.s = []; this.i = []; }
  add(geo, m, pos, rot, skala) {
    tM.compose(new THREE.Vector3(...(pos || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), new THREE.Vector3(...(skala || [1, 1, 1]))); tN.getNormalMatrix(tM);
    const b = this.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(tM); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(tN).normalize(); this.n.push(v.x, v.y, v.z); this.mt(m); }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.i.push(b + geo.index.array[i]); else for (let i = 0; i < P.count; i++) this.i.push(b + i);
    return this;
  }
  mt(m) { this.c.push(...m.k); this.a.push(m.r, m.m, m.cc, m.lak); this.s.push(m.sw); }
  box(m, sx, sy, sz, pos, rot) { return this.add(new THREE.BoxGeometry(sx, sy, sz), m, pos, rot); }
  obl(m, sx, sy, sz, pos, rot, r = .04, seg = 4) { return this.add(new RoundedBoxGeometry(sx, sy, sz, seg, Math.min(r, sx * .49, sy * .49, sz * .49)), m, pos, rot); }
  cyl(m, r1, r2, h, pos, rot, seg = 16) { seg = Math.max(5, seg * Zlep.q | 0); return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), m, pos, rot); }
  kula(m, r, pos, skala, seg = 14) { seg = Math.max(6, seg * Zlep.q | 0); return this.add(new THREE.SphereGeometry(r, seg, seg * .7 | 0), m, pos, null, skala); }
  rura(m, pkt, r, seg = 24, rad = 7) { if (Zlep.q < 1) { seg = Math.max(3, seg * Zlep.q | 0); rad = Math.max(4, rad * Zlep.q | 0); } return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt.map(q => new THREE.Vector3(...q))), seg, r, rad), m); }
  geo() {
    if (!this.i.length) return null; const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(this.a, 4)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i); return g;
  }
}
Zlep.q = 1;   // gęstość walców i rur (silnik w niższych LOD)
/* wspólny materiał: jeden shader na całe auto. u – uniformy konkretnego egzemplarza */
export function noweU(o = {}) { return { uLak: { value: new THREE.Color('#888') }, uDach: { value: new THREE.Vector4(1, 1, 1, 0) }, uBrud: { value: 0 }, uPaski: { value: 0 }, uPas: { value: new THREE.Color('#f4f1e6') }, uSw: { value: new Float32Array(8) }, uPol: { value: 0 }, uMat: { value: 0 }, uKor: { value: new Float32Array(8) }, ...o }; }
export function matAuta(u, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide, envMapIntensity: 1.1, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;attribute float aS;attribute float aA;varying float vA;varying vec4 vM;varying float vS;varying vec3 vL;varying vec3 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vS=aS;vA=1.-aA;vL=position;vLn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_PMREM)\nif(vS>7.5)irradiance+=getIBLIrradiance((viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.3;\n#endif').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vA;float aoS=clamp(pow(saturate(dot(normal,normalize(vViewPosition)))+vA,exp2(-16.*material.roughness-1.))-1.+vA,0.,1.);reflectedLight.indirectSpecular*=mix(aoS,vA,.5);clearcoatSpecularIndirect*=mix(vA,1.,.15);')
      .replace('#include <common>', `#include <common>
varying vec4 vM;varying float vS;varying float vA;varying vec3 vL;varying vec3 vLn;uniform vec3 uLak,uPas;uniform vec4 uDach;uniform float uBrud,uPaski,uPol,uMat;uniform float uSw[8];uniform float uKor[8];
float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gBrud;`)
      .replace('#include <color_fragment>', `
vec3 lk=uLak; if(uDach.w>0.&&vL.y>uDach.w)lk=uDach.rgb;
if(uPaski>.5&&uPaski<1.5){float d=abs(abs(vL.x)-.17);if(d<.085&&vLn.y>.12)lk=uPas;}
if(uPaski>1.5&&uPaski<2.5){if(abs(vLn.x)>.6&&vL.y<.62-.05*vL.z&&vL.y>.5-.05*vL.z)lk=uPas;}
if(uPaski>2.5){float f=vL.z-.9+.35*sin(vL.y*17.)+.2*sin(vL.y*31.+1.);if(f>0.&&vLn.y<.8)lk=mix(vec3(.95,.12,.02),vec3(1.,.72,.08),smoothstep(0.,.9,f));}
if(uPol>.5){lk=vec3(.86,.88,.9);if(abs(vLn.x)>.5&&vL.y>.42&&vL.y<.68)lk=mod(floor(vL.z*2.6)+floor((vL.y-.42)*7.7),2.)<.5?vec3(.02,.1,.55):vec3(.75,.85,.05);}
diffuseColor.rgb=mix(vColor.rgb,lk,vM.w);
float gn=n3(vL*vec3(9.,14.,9.))*.6+n3(vL*37.)*.4;gBrud=clamp(uBrud*(1.25-vL.y*.95)+uBrud*uBrud*.5,0.,1.);gBrud=smoothstep(.55-.5*gBrud,1.05-.4*gBrud,gn+gBrud*.55)*step(.01,uBrud)*step(vS,7.5);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.17,.11)*(.7+.5*gn),gBrud*.85);
float ao=mix(.3,1.,smoothstep(.08,.6,vL.y+vLn.y*.25+.12));if(vA<.999)ao=mix(ao,1.,.6)*mix(.35,1.,vA);diffuseColor.rgb*=ao;
{float od=1.-smoothstep(1.5,6.,vViewPosition.z);if(vM.w>.5&&od>0.)diffuseColor.rgb*=1.+od*.08*(h3(floor(vL*1400.))-.5);}
if(!gl_FrontFacing)diffuseColor.rgb=mix(vColor.rgb*.12,vec3(.045,.047,.05),vM.w);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(vM.x,mix(vM.x,.72,uMat),vM.w);roughnessFactor=mix(roughnessFactor,.95,gBrud);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y*(1.-gBrud);')
      .replace('#include <emissivemap_fragment>', `int kn=int(vS+.5);if(kn>0&&kn<8){float mo=uSw[kn];if(kn==6){int s=int(clamp(abs(vL.x)*17.,0.,7.));mo=uKor[s]*step(.012,mod(abs(vL.x),.058));diffuseColor.rgb*=.15;}totalEmissiveRadiance+=(kn==4||kn==5?vec3(.75,.2,.008):vColor.rgb)*mo;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif((vS>1.5&&vS<3.5)||(vS>3.5&&vS<5.5&&vM.y<.3)){float od=1.-smoothstep(4.,12.,vViewPosition.z);normal=normalize(normal+od*(viewMatrix*vec4(0.,.17*sin(vL.y*420.),0.,0.)).xyz);}')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat=gl_FrontFacing?vM.z*(1.-gBrud)*(1.-uMat*vM.w):0.;');
  };
  m.customProgramCacheKey = () => 'auto3'; return m;
}
