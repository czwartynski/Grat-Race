// Cząstki (dym, para, iskry, sól, pióra) i ślady opon – po jednym wywołaniu rysowania.
import * as THREE from 'three';
const VS = `attribute vec4 aK;attribute vec2 aR;varying vec4 k;varying float t;void main(){k=aK;t=aR.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aR.x*uH/-p.z,420.);}`;
export class Czastki {
  constructor(scena, n = 900) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ z: 0 })); const g = this.g = new THREE.BufferGeometry(); for (const [a, k] of [['position', 3], ['aK', 4], ['aR', 2]]) { const b = new THREE.BufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, b); }
    const m = this.m = new THREE.ShaderMaterial({ uniforms: { uH: { value: 800 } }, vertexShader: 'uniform float uH;' + VS, fragmentShader: 'varying vec4 k;varying float t;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=t<.5?smoothstep(.5,.05,d)*.9:smoothstep(.5,.2,d);if(a*k.a<.004)discard;gl_FragColor=vec4(k.rgb*(t<.5?1.:3.5),a*k.a);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false });
    this.p = new THREE.Points(g, m); this.p.frustumCulled = false; this.p.renderOrder = 6; scena.add(this.p);
  }
  /* typ: dym|iskra|pylek */
  dodaj(x, y, z, vx, vy, vz, o = {}) { const c = this.d[this.i = (this.i + 1) % this.n]; Object.assign(c, { x, y, z0: z, vx, vy, vz, z: o.zycie || 1, zm: o.zycie || 1, r: o.r || .5, wz: o.wzrost ?? 1.5, c: o.kolor || [.7, .7, .7], a: o.alfa ?? .35, g: o.graw ?? -.4, t: o.iskra ? 1 : 0, op: o.opor ?? 1.5 }); }
  dym(x, y, z, k = .7, a = .3, r = .5, v = [0, 0]) { this.dodaj(x, y, z, v[0] + (Math.random() - .5) * 1.2, .5 + Math.random() * .7, v[1] + (Math.random() - .5) * 1.2, { zycie: .9 + Math.random() * .9, r: r * (.7 + Math.random() * .6), wzrost: 2.4, kolor: [k, k, k * 1.02], alfa: a }); }
  iskry(x, y, z, n = 8, v = [0, 0], s = 4) { for (let i = 0; i < n; i++) this.dodaj(x, y, z, v[0] * .6 + (Math.random() - .5) * s, Math.random() * s * .7, v[1] * .6 + (Math.random() - .5) * s, { zycie: .25 + Math.random() * .5, r: .045 + Math.random() * .04, wzrost: 0, kolor: [1, .55 + Math.random() * .3, .15], alfa: 1, graw: 9, iskra: 1, opor: .4 }); }
  krok(dt) {
    const P = this.g.attributes.position.array, K = this.g.attributes.aK.array, R = this.g.attributes.aR.array; this.m.uniforms.uH.value = innerHeight * 1.1;
    for (let i = 0; i < this.n; i++) { const c = this.d[i]; if (!(c.z > 0)) { R[i * 2] = 0; K[i * 4 + 3] = 0; continue; } c.z -= dt; const o = Math.exp(-c.op * dt); c.vx *= o; c.vz *= o; c.vy -= c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z0 += c.vz * dt; if (c.t && c.y < .03) { c.y = .03; c.vy *= -.4; } const f = Math.max(0, c.z / c.zm); P[i * 3] = c.x; P[i * 3 + 1] = c.y; P[i * 3 + 2] = c.z0; K[i * 4] = c.c[0]; K[i * 4 + 1] = c.c[1]; K[i * 4 + 2] = c.c[2]; K[i * 4 + 3] = c.a * (c.t ? f : f * Math.min(1, (1 - f) * 8)); R[i * 2] = c.r * (1 + c.wz * (1 - f)); R[i * 2 + 1] = c.t; }
    for (const a in this.g.attributes) this.g.attributes[a].needsUpdate = true;
  }
  usun() { this.p.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}
export class Slady {
  constructor(scena, n = 1400) { this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 12); this.A = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aA', new THREE.BufferAttribute(this.A, 1).setUsage(THREE.DynamicDrawUsage)); const I = []; for (let i = 0; i < n; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); g.setIndex(I); this.m = new THREE.ShaderMaterial({ vertexShader: 'attribute float aA;varying float a;void main(){a=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.012,.012,.014,a*.62);}', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide }); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = -2; scena.add(this.o); this.ost = new Map(); }
  dodaj(id, x, y, z, a, w = .1) { const q = this.ost.get(id); if (a <= .03) { this.ost.delete(id); return; } if (q && Math.hypot(q.x - x, q.z - z) < .35) return; if (q && Math.hypot(q.x - x, q.z - z) < 3) { const dx = x - q.x, dz = z - q.z, l = Math.hypot(dx, dz), nx = -dz / l * w, nz = dx / l * w, i = this.i = (this.i + 1) % this.n, r = [q.lx ?? q.x + nx, q.y, q.lz ?? q.z + nz, q.px ?? q.x - nx, q.y, q.pz ?? q.z - nz, x + nx, y, z + nz, x - nx, y, z - nz]; this.P.set(r, i * 12); this.A.set([q.a, q.a, a, a], i * 4); this.g.attributes.position.needsUpdate = this.g.attributes.aA.needsUpdate = true; this.ost.set(id, { x, y, z, a, lx: x + nx, lz: z + nz, px: x - nx, pz: z - nz }); } else this.ost.set(id, { x, y, z, a }); }
  usun() { this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}
