// Ludzkie ciała: gładkie bryły z pól odległości (dla Mietka w scena_garazu.js) i gotowy przechodzień,
// jeden model na wszystkich: cechy, ubranie i ruch siedzą w atrybutach instancji, twarz i ubranie rysuje shader.
import * as THREE from 'three';
export const E = (c, r, b, q = {}) => ({ c, r: Array.isArray(r) ? r : [r, r, r], b, ...q });           // elipsoida
export const S = (a, b_, r1, r2, b, q = {}) => ({ a, z: b_, r1, r2, b, ...q });                         // stożek z zaokrąglonymi końcami
export function odl(p, x, y, z) {
  if (p.c) { const dx = (x - p.c[0]) / p.r[0], dy = (y - p.c[1]) / p.r[1], dz = (z - p.c[2]) / p.r[2], k0 = Math.sqrt(dx * dx + dy * dy + dz * dz), k1 = Math.sqrt(dx * dx / (p.r[0] * p.r[0]) + dy * dy / (p.r[1] * p.r[1]) + dz * dz / (p.r[2] * p.r[2])); return k1 ? k0 * (k0 - 1) / k1 : -Math.min(...p.r); }
  const [ax, ay, az] = p.a, bx = p.z[0] - ax, by = p.z[1] - ay, bz = p.z[2] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz || 1)));
  return Math.hypot(x - ax - bx * t, y - ay - by * t, z - az - bz * t) - (p.r1 + (p.r2 - p.r1) * t);
}
export function powierzchnia(prims, h, k, gest) {
  h *= gest;
  const lo = [9, 9, 9], hi = [-9, -9, -9], ramki = prims.map(p => { const a = [0, 0, 0], b = [0, 0, 0]; for (let i = 0; i < 3; i++) { if (p.c) { a[i] = p.c[i] - p.r[i]; b[i] = p.c[i] + p.r[i]; } else { const r = Math.max(p.r1, p.r2); a[i] = Math.min(p.a[i], p.z[i]) - r; b[i] = Math.max(p.a[i], p.z[i]) + r; } lo[i] = Math.min(lo[i], a[i]); hi[i] = Math.max(hi[i], b[i]); } return [a, b]; });
  const m = k + 2 * h; for (let i = 0; i < 3; i++) { lo[i] -= 2 * h; hi[i] += 2 * h; }
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz).fill(1);
  prims.forEach((p, n) => {
    const [a, b] = ramki[n], od = (v, i) => Math.max(0, Math.floor((v - m - lo[i]) / h)), po = (v, i, N) => Math.min(N - 1, Math.ceil((v + m - lo[i]) / h));
    for (let K_ = od(a[2], 2); K_ <= po(b[2], 2, nz); K_++) for (let J = od(a[1], 1); J <= po(b[1], 1, ny); J++) for (let I = od(a[0], 0); I <= po(b[0], 0, nx); I++) {
      const q = I + nx * (J + ny * K_), d = odl(p, lo[0] + I * h, lo[1] + J * h, lo[2] + K_ * h), f = F[q], u = Math.max(k - Math.abs(f - d), 0) / k; F[q] = Math.min(f, d) - u * u * k * .25;
    }
  });
  const V = [], I_ = [], nr = new Int32Array(nx * ny * nz).fill(-1), krok = [1, nx, nx * ny], rogi = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const krawedzie = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let K_ = 0; K_ < nz - 1; K_++) for (let J = 0; J < ny - 1; J++) for (let I = 0; I < nx - 1; I++) {
    const q = I + nx * (J + ny * K_); let maska = 0; for (let c = 0; c < 8; c++) if (F[q + rogi[c]] < 0) maska |= 1 << c; if (!maska || maska === 255) continue;
    let sx = 0, sy = 0, sz = 0, ile = 0; for (const [a, b] of krawedzie) { const fa = F[q + rogi[a]], fb = F[q + rogi[b]]; if ((fa < 0) === (fb < 0)) continue; const t = fa / (fa - fb); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; ile++; }
    nr[q] = V.length / 3; V.push(lo[0] + (I + sx / ile) * h, lo[1] + (J + sy / ile) * h, lo[2] + (K_ + sz / ile) * h);
  }
  for (let K_ = 1; K_ < nz - 1; K_++) for (let J = 1; J < ny - 1; J++) for (let I = 1; I < nx - 1; I++) {
    const q = I + nx * (J + ny * K_), w = F[q] < 0;
    for (let o = 0; o < 3; o++) {
      if (w === (F[q + krok[o]] < 0)) continue; const u = krok[(o + 1) % 3], v = krok[(o + 2) % 3], a = nr[q - u - v], b = nr[q - v], c = nr[q], d = nr[q - u];
      if (w) I_.push(a, b, c, a, c, d); else I_.push(a, c, b, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I_); g.computeVertexNormals(); return g;
}

/* ---------- przechodzień (pozycja bazowa: stoi prosto, ręce w dół, twarz w +Z) ---------- */
const PAM = new Map();
function bryla(gest) {
  const kon = [], P = [], N = [], W = [], CZ = [], I = [];
  const dodaj = (prims, h, k, cz, waga) => { const g = powierzchnia(prims, h, k, 1), p = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); W.push(...waga(x, y, z)); CZ.push(cz); } for (const v of g.index.array) I.push(b + v); g.dispose(); };
  const gl = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, para = f => [f(-1), f(1)].flat();
  // tułów z rękami i nogami; waga: [ręka ±, łokieć, noga ±, kolano]
  const tulow = [E([0, 1.0, .004], [.148, .13, .102]), E([0, 1.17, .008], [.142, .16, .1]), E([0, 1.33, .004], [.17, .12, .104]), S([-.135, 1.415, -.006], [.135, 1.415, -.006], .053, .053), S([0, 1.42, -.012], [0, 1.57, .004], .056, .049), E([0, .93, -.012], [.158, .1, .112])];
  const rece = para(s => [S([s * .176, 1.392, -.004], [s * .22, 1.15, -.004], .052, .042), S([s * .222, 1.15, -.004], [s * .243, .9, .02], .041, .028), E([s * .247, .835, .03], [.019, .06, .036]), S([s * .24, .865, .05], [s * .232, .815, .068], .0125, .0105)]);
  const nogi = para(s => [S([s * .083, .9, -.002], [s * .094, .52, .006], .086, .06), S([s * .094, .52, .006], [s * .1, .1, -.012], .058, .043), E([s * .097, .37, -.022], [.052, .11, .054]), S([s * .1, .048, -.04], [s * .106, .04, .125], .047, .04)]);
  // ręce osobno: inaczej dłoń zlewa się z udem i przy ruchu ciągnie za sobą spodnie
  dodaj([...tulow, ...nogi], gest, .022, 0, (x, y) => { const s = Math.sign(x) || 1, ax = Math.abs(x); return [0, 0, s * gl(.98, .84, y) * (y > .8 ? gl(-.01, .045, ax) * .5 + .5 : 1), gl(.57, .46, y)]; });
  for (const s of [0, 3]) dodaj(rece.slice(s * 4 / 3, s * 4 / 3 + 4), gest * .85, .014, 4, (x, y) => [Math.sign(x), gl(1.2, 1.1, y), 0, 0]);
  const sztywno = () => [0, 0, 0, 0], h = Math.min(gest * .62, .016);
  dodaj([E([0, 1.662, -.006], [.077, .096, .092]), E([0, 1.605, .016], [.06, .068, .07]), E([0, 1.572, .04], [.03, .024, .03]), S([0, 1.648, .088], [0, 1.617, .104], .009, .0145), ...para(s => [E([s * .08, 1.634, -.006], [.011, .029, .018]), E([s * .04, 1.618, .058], [.024, .022, .022])]), S([0, 1.58, -.004], [0, 1.52, 0], .049, .05)], h, .016, 1, sztywno);
  // włosy: krótkie rosną z czaszki, długie to osobna bryła (chowana u krótkowłosych)
  dodaj([E([0, 1.682, -.022], [.087, .094, .098]), E([0, 1.63, -.05], [.078, .075, .062])], h * 1.2, .02, 2, sztywno);
  dodaj([E([0, 1.665, -.03], [.093, .1, .098]), S([-.045, 1.6, -.05], [-.06, 1.43, -.068], .052, .034), S([.045, 1.6, -.05], [.06, 1.43, -.068], .052, .034), S([0, 1.58, -.075], [0, 1.41, -.092], .055, .036)], h * 1.5, .03, 3, sztywno);
  // dodatki: 5 poła płaszcza lub spódnica, 6 plecak, 7 torba, 8 czapka z daszkiem
  dodaj([S([-.03, .96, 0], [-.04, .58, .004], .128, .17), S([.03, .96, 0], [.04, .58, .004], .128, .17)], gest, .03, 5, (x, y) => [0, 0, Math.sign(x) * gl(0, .12, Math.abs(x)) * .55 * gl(.98, .7, y), 0]);
  dodaj([E([0, 1.25, -.165], [.115, .165, .068]), E([0, 1.16, -.215], [.085, .08, .04])], gest, .03, 6, sztywno);
  dodaj([E([.2, .87, -.03], [.036, .095, .12]), E([.2, .92, -.03], [.03, .06, .125])], gest * .9, .02, 7, sztywno);
  dodaj([E([0, 1.7, -.014], [.088, .072, .1]), E([0, 1.694, .105], [.062, .009, .062])], h * 1.1, .012, 8, sztywno);
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['waga', W, 4], ['czesc', CZ, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); return g;
}
export const cialo = gest => { if (!PAM.has(gest)) PAM.set(gest, bryla(gest)); return PAM.get(gest).clone(); };
/* aRuch: poza (0 stoi, 1 klaszcze, 2 macha, 3 wiwatuje), długość spaceru, faza, tempo; aStan: chód, siedzenie, praca rękami, kobieta */
export const RUCH_C = `
uniform float czas; attribute float czesc; attribute vec4 waga, aRuch, aStan; attribute vec3 aSkora, aGora, aDol, aWlos;
varying vec3 vB, vSk, vGo, vDo, vWl; varying vec4 vInf;
vec3 obrZ(vec3 p, float a){ return vec3(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a), p.z); }
vec3 obrX(vec3 p, float a){ return vec3(p.x, p.y*cos(a)-p.z*sin(a), p.y*sin(a)+p.z*cos(a)); }
vec3 ruchCz(vec3 p, float punkt){
  float poza = aRuch.x, faza = aRuch.z, f = czas*aRuch.w*5.2 + faza, chod = aStan.x, siad = aStan.y, praca = aStan.z;
  if(abs(waga.x) > .001){
    float s = sign(waga.x), w = abs(waga.x);
    vec3 l = vec3(s*.222, 1.15, 0.)*punkt, o = vec3(s*.183, 1.405, 0.)*punkt;
    float lok = .12 + chod*(.32 + .22*max(0., s*sin(f))) + siad*.95 + praca*(.75 + .25*sin(czas*5. + s)), ram = chod*sin(f)*s*.42 - siad*.45 - praca*(.75 + .2*sin(czas*4.3 + s*1.4));
    if(poza == 1.) { ram = -.7; lok = 1.15; }
    p = obrX(p - l, -lok*waga.y) + l;
    vec3 q = obrX(p - o, ram*w);
    if(poza == 1.) q.x -= s*(.09 + .05*sin(czas*9.+faza))*punkt*waga.y;
    if(poza == 2. && s > 0.) q = obrZ(q, (2.5 + sin(czas*6.+faza)*.3)*w);
    if(poza == 3.) q = obrZ(q, s*(2.6 + sin(czas*5.+faza+s)*.18)*w);
    p = q + o;
  }
  if(abs(waga.z) > .001){
    float s = sign(waga.z), w = abs(waga.z);
    vec3 k = vec3(s*.094, .52, 0.)*punkt, o = vec3(0., .92, 0.)*punkt;
    p = obrX(p - k, (chod*(.1 + .85*max(0., s*cos(f))) + siad*1.5)*waga.w) + k;
    p = obrX(p - o, (-s*sin(f)*.46*chod - siad*1.5)*w) + o;
  }
  return p;
}
`;
export const RUCH_CV = `
  vB = position; vSk = aSkora; vGo = aGora; vDo = aDol; vWl = aWlos;
  float los1 = fract(aRuch.z*7.13), los2 = fract(aRuch.z*3.71), los3 = fract(aRuch.z*11.7), ko = aStan.w;
  vInf = vec4(czesc, los1, los2, ko);
  if(czesc == 0.){ float br = smoothstep(.95,1.1,transformed.y)*smoothstep(1.32,1.15,transformed.y)*(1.-abs(waga.x)), ba = smoothstep(1.2,1.42,transformed.y);
    transformed.x *= 1. - ko*(.1*ba + .07*br) + (los2 - .4)*.12*(1.-ba); transformed.z += normal.z*br*(ko > .5 ? 0. : max(0., los2 - .45)*.16)*step(0., normal.z); transformed.z += ko*.03*step(0.,normal.z)*exp(-pow((position.y-1.3)/.07,2.))*(1.-abs(waga.x)); }
  transformed = ruchCz(transformed, 1.);
  float los4 = fract(los1*17.3), los5 = fract(los2*23.1), siedz = step(.5, aStan.y), czap = step(.8, los4);
  bool brak = (czesc == 3. && (ko < .5 || los1 > .7)) || (czesc == 2. && ((ko < .5 && los3 > .86) || czap > .5))
    || (czesc == 5. && (siedz > .5 || (ko > .5 ? los5 > .45 : los5 > .15))) || (czesc == 6. && (siedz > .5 || los4 > .24 || aStan.z > .5))
    || (czesc == 7. && (siedz > .5 || los4 < .24 || los4 > (ko > .5 ? .7 : .38) || aStan.z > .5)) || (czesc == 8. && czap < .5);
  if(brak) transformed = vec3(0., 1.6, 0.);
  transformed.y += sin(czas*1.6+aRuch.z)*.004*step(1.,position.y) + aStan.x*(abs(cos(czas*aRuch.w*5.2+aRuch.z))*.03 - .025);
  if(aRuch.y > 1.5){ float fz = fract(czas*aRuch.w/(2.*aRuch.y) + aRuch.z*.159), kier = fz < .5 ? 1. : -1., u = fz < .5 ? fz*2. : 2.-fz*2.; transformed.xz *= kier; transformed.z += (u-.5)*aRuch.y; }`;
export const KOLOR_C = `
{ vec3 b = vB; float ax = abs(b.x), cz = floor(vInf.x + .5), l1 = vInf.y, l2 = vInf.z, ko = vInf.w, l4 = fract(l1*17.3), l5 = fract(l2*23.1), l6 = fract(l1*41.7), przod = step(0., b.z); vec3 c;
  float styl = floor(l6*5.); // 0 koszulka z nadrukiem, 1 w paski, 2 rozpięta kurtka, 3 kurtka na zamek, 4 koszula w kratę
  bool plaszcz = ko > .5 ? l5 < .2 : l5 < .15; if(plaszcz) styl = 2.; float krotki = (styl < 1.5 || styl > 3.5) ? step(.5, l2) : 0.;
  vec3 dod = l5 < .3 ? vec3(.16,.07,.035) : l5 < .55 ? vec3(.03,.035,.045) : l5 < .8 ? vec3(.05,.12,.2) : vec3(.3,.06,.05);
  float fa = sin(b.y*46. + sin(b.x*23. + b.z*17.)*2.2)*sin(b.x*31. + b.y*13. + l1*6.);
  if(cz > 7.5) { c = dod*1.4; if(b.z > .075) c *= .7; c *= 1. - .35*(1.-smoothstep(.0,.003,abs(b.x)))*step(b.z,.07); if(length(b.xy-vec2(0.,1.725)) < .014 && b.z > .0) c = vec3(.7); }
  else if(cz > 6.5) { c = dod; c *= 1. - .45*(1.-smoothstep(.0,.004,abs(b.y-.905))); if(abs(b.z+.03) < .014 && abs(b.y-.9) < .012) c = vec3(.65,.5,.22); }
  else if(cz > 5.5) { c = dod*1.25; float zam = min(abs(b.y-1.33), abs(b.y-1.2)); c *= 1. - .5*(1.-smoothstep(.0,.005,zam)); if(abs(b.y-1.27) < .009 && ax < .06) c = vec3(.6); }
  else if(cz > 4.5) { if(b.y < (plaszcz ? .6 : .64)) discard; c = plaszcz ? vGo : vDo*1.3; c *= 1. - .3*step(.5,sin(atan(b.x,b.z)*(plaszcz ? 6. : 22.)))*(plaszcz ? .3 : .7); if(plaszcz) c *= 1. - .6*przod*(1.-smoothstep(.0,.006,ax)); }
  else if(cz > 3.5) { c = vGo; float man = krotki > .5 ? 1.17 : .905;
    if(styl == 1. && fract(b.y*17.) < .4) c = mix(c, vec3(.75), .7);
    if(styl == 4.) c *= .72 + .28*step(.35,fract(b.y*19.)) + .22*step(.7,fract(b.z*19.+.3));
    c *= 1. + .13*fa; c *= 1. - .3*(1.-smoothstep(.0,.006,abs(b.y-man-.018)));
    if(b.y < man) { c = vSk; if(b.y < .84) c *= 1. - .3*step(b.y,.815)*(1.-smoothstep(.0,.0018,abs(fract((b.z-.036)*62.)-.5)/62.)); if(b.x > 0. && l4 > .45 && abs(b.y-.918) < .014) c = b.x > .262 && abs(b.y-.918) < .011 ? vec3(.75) : vec3(.04); } }
  else if(cz > 1.5) { float pas = sin(b.x*420. + b.z*310. + sin(b.y*34.)*2.6)*.5 + .5; c = vWl*(.62 + .5*pas)*(.85 + 1.2*max(0., b.y - 1.62)); if(cz < 2.5) c *= 1. - .3*(1.-smoothstep(.0,.004,abs(b.x-.028)))*step(.0,b.z); }
  else if(cz > .5) { c = vSk;
    vec2 e = vec2(ax - .031, b.y - 1.648); float d = length(e/vec2(.0145,.0068)), pr = step(.045, b.z);
    c *= 1. - .24*pr*exp(-dot(e/vec2(.024,.016), e/vec2(.024,.016)));
    c = mix(c, vec3(.72,.69,.66), pr*smoothstep(1.05,.85,d)); vec3 tecz = l5 < .4 ? vec3(.1,.19,.26) : l5 < .6 ? vec3(.11,.17,.07) : vec3(.1,.05,.025);
    c = mix(c, tecz, pr*smoothstep(.0072,.006,length(e))*step(d,1.)); c = mix(c, vec3(.012), pr*smoothstep(.0036,.0028,length(e))*step(d,1.)); c = mix(c, vec3(.9), pr*smoothstep(.0018,.001,length(e-vec2(.002,.0022))));
    c = mix(c, vec3(.05,.03,.02), pr*(1.-smoothstep(.0008,.0022+.0008*ko,abs(e.y-.0062+e.x*e.x*18.)))*step(abs(e.x),.0155)*.85);
    float brw = e.y - .019 + (e.x-.004)*(e.x-.004)*10.; c = mix(c, vWl*.6, pr*(1.-smoothstep(.0018,.0042,abs(brw)*(1.+ko)))*step(abs(e.x),.02)*.9);
    vec2 u = vec2(b.x, b.y - 1.583); c = mix(c, vSk*(ko > .5 ? vec3(.8,.32,.32) : vec3(.84,.52,.48)), pr*smoothstep(1.1,.8,length(u/vec2(.023,.0085+.002*ko)))*(.55+.4*ko)); c *= 1. - .5*pr*(1.-smoothstep(.0006,.0018,abs(u.y)))*step(ax,.021);
    c = mix(c, c*vec3(1.08,.8,.76), pr*exp(-pow(length(vec2(ax-.043,b.y-1.612))/.018,2.))*.6); c *= 1. - .55*pr*exp(-pow(length(vec2(ax-.0068,b.y-1.6055))/.0032,2.)); c *= 1. - .2*smoothstep(1.56,1.53,b.y);
    if(ko < .5 && l1 > .45) { float br = smoothstep(1.612,1.59,b.y + ax*-.35)*smoothstep(1.525,1.545,b.y)*pr*step(.0095,abs(u.y)+step(.025,ax)); c = mix(c, vWl*.7, br*(l1 > .75 ? .8 : .28)); }
    if(l2 > .68) { bool ciemne = l2 > .84; float o = length(e/vec2(.0215,.0165)); c = mix(c, vec3(.015), pr*(ciemne ? smoothstep(1.06,.98,o)*.94 : smoothstep(.8,.86,o)*smoothstep(1.06,1.,o))); c = mix(c, vec3(.02), step(abs(b.y-1.653),.0022)*max(pr*step(ax,.011), step(.05,ax)*step(-.01,b.z))); } }
  else { float dek = przod*(1.-smoothstep(0.,.06,ax)), pas = .945; c = vGo;
    if(b.y > 1.472 - (.03+.02*ko)*dek) c = vSk*(1. - .25*smoothstep(.02,.0,abs(b.y-1.472+.03*dek)));
    else if(b.y < pas) { c = vDo; bool jeans = l1 < .6; float bok = abs(b.z)*step(.1,ax);
      if(jeans) c *= 1. + .55*exp(-pow((b.y-.68)/.2,2.))*przod*exp(-pow((ax-.09)/.04,2.));
      c *= 1. - .45*(1.-smoothstep(.0,.004,abs(b.z+.004)))*step(.05,ax)*step(b.y,.9); c *= 1. - .4*przod*(1.-smoothstep(.0,.004,abs(b.y-.905+(ax-.07)*.7)))*step(.06,ax); c *= 1. - .45*(1.-przod)*(1.-smoothstep(.0,.004,max(abs(ax-.08)-.042,abs(b.y-.86)-.04)*step(-.001,max(abs(ax-.08)-.042,abs(b.y-.86)-.04))+step(max(abs(ax-.08)-.042,abs(b.y-.86)-.04),-.004)));
      c *= 1. + .16*fa; c *= 1. - .3*(1.-smoothstep(.0,.007,abs(b.y-.13)));
      if(ko > .5 && l5 > .2 && l5 < .45 && b.y < .8) c = vSk*.8;
      if(b.y < .088) { bool sport = l1 > .4; c = sport ? (l4 > .5 ? vec3(.62) : dod*1.5) : vec3(.035,.022,.016); if(b.y < .024) c = sport ? vec3(.7) : vec3(.015); else if(sport && b.z > .0 && b.z < .085 && abs(ax-.103) < .02 && fract(b.z*60.) < .4) c = vec3(.85); }
      if(b.y > pas - .034) { c = vec3(.045,.028,.018); if(przod > .5 && ax < .02) c = vec3(.5,.45,.34); } }
    else {
      if(styl == 0. && przod > .5 && l4 > .3) { vec2 q = vec2(b.x, b.y-1.3); if(l4 > .65 ? abs(length(q)-.045) < .011 || (abs(q.y) < .008 && ax < .045) : (ax < .075 && abs(q.y) < .032 && fract(q.y*31.) < .62)) c = mix(c, dot(c,vec3(.33)) > .25 ? vec3(.06) : vec3(.72), .85); }
      if(styl == 1. && fract(b.y*17.) < .4) c = mix(c, vec3(.75), .7);
      if(styl == 4.) c *= .72 + .28*step(.35,fract(b.y*19.)) + .22*step(.7,fract(b.x*19.+.3));
      if(styl > 3.5) { c *= 1. - .3*przod*(1.-smoothstep(.0,.003,abs(b.x-.016))); if(przod > .5 && length(vec2(b.x, (fract(b.y*14.)-.5)/14.)) < .0055) c = vec3(.75); }
      if(styl == 2.) { float r = .022 + .055*smoothstep(1.12,1.46,b.y); if(przod > .5 && ax < r) c = l4 > .5 ? vec3(.62)*(1.-.35*(1.-smoothstep(.0,.003,ax))) : dod*1.3; else c *= 1. - .5*przod*(1.-smoothstep(.0,.005,abs(ax-r))) - .25*przod*step(1.24,b.y)*step(ax,r+.034)*(1.-smoothstep(.026,.034,ax-r)); }
      if(styl == 3.) { if(przod > .5 && ax < .0055) c = vec3(.5)*(.6+.4*step(.5,fract(b.y*110.))); else c *= 1. - .4*przod*(1.-smoothstep(.0,.004,abs(ax-.012))); if(b.y > 1.435) c *= .72; }
      if(styl == 2. || styl == 3.) c *= 1. - .55*przod*(1.-smoothstep(.0,.005,abs(b.y-1.07-(ax-.09)*.6)))*step(.06,ax)*step(ax,.125);
      c *= 1. + .13*fa; c *= 1. - .3*(1.-smoothstep(.0,.006,abs(b.y-.968)));
      if(l4 < .24 && abs(ax-.085-.02*smoothstep(1.4,1.2,b.y)) < .014 && b.y > 1.15) c = dod*.8;
      if(l4 >= .24 && l4 < (ko > .5 ? .7 : .38) && abs(b.x*1.0+(b.y-1.2)*.62) < .0125) c = dod*.8;
    }
  } diffuseColor.rgb = c; }`;
export const DEKL_CF = 'varying vec3 vB, vSk, vGo, vDo, vWl; varying vec4 vInf;\n';
export const SKORA = [0xd9a98a, 0xc89478, 0xe4bca2, 0xdcae90, 0x8d5f46], GORY = [0x8a3a34, 0x34567e, 0x9a8350, 0x45684a, 0xb4b0a6, 0x5c4a68, 0x9a5a36, 0x2a303a, 0x3f7078, 0x742f3e, 0x565c66, 0x1c222e, 0xc9c5ba, 0xb8862e], DOLY = [0x222a3a, 0x34302a, 0x1a1c22, 0x3c4c70, 0x6a6050, 0x2c3c56], WLOSY = [0x1a120c, 0x33230f, 0x5c3c1c, 0x9a7842, 0x7a7772, 0x5a2814, 0x100c0a];
/* wspólna doklejka do materiału (kolor i cień) */
export function ozyw(mat, czas, glebia = false) {
  mat.onBeforeCompile = sh => { sh.uniforms.czas = czas; sh.vertexShader = RUCH_C + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (glebia ? RUCH_CV.replaceAll('normal.z', '0.') : RUCH_CV)).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = ruchCz(objectNormal, 0.); if(aRuch.y > 1.5 && fract(czas*aRuch.w/(2.*aRuch.y) + aRuch.z*.159) >= .5) objectNormal.xz *= -1.;'); if (!glebia) sh.fragmentShader = DEKL_CF + sh.fragmentShader.replace('#include <map_fragment>', KOLOR_C); };
  mat.customProgramCacheKey = () => 'czlowiek' + glebia; return mat;
}
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/* lista: [{x,y,z,ry,s, poza, dlugosc, tempo, siedzi, idzie, praca, ko, skora, gora, dol, wlosy}]; r = losowanie; zwraca InstancedMesh */
export function tlum(lista, { r = Math.random, gest = .024, czas = { value: 0 }, cien = false, mat } = {}) {
  const g = cialo(gest), A = { aSkora: [], aGora: [], aDol: [], aWlos: [], aRuch: [], aStan: [] }, co = (v, t) => lin(v ?? t[r() * t.length | 0]);
  for (const e of lista) { A.aSkora.push(...co(e.skora, SKORA)); A.aGora.push(...co(e.gora, GORY)); A.aDol.push(...co(e.dol, DOLY)); A.aWlos.push(...co(e.wlosy, WLOSY)); const p = e.poza ?? [0, 0, 0, 1, 1, 2, 3][r() * 7 | 0], f = r() * 6.28, ko = e.ko ?? (r() < .5 ? 1 : 0); A.aRuch.push(p > 3 ? 0 : p, e.dlugosc || 0, f, e.tempo || 1); A.aStan.push(p === 4 ? 1 : 0, e.siedzi ? 1 : 0, e.praca ? 1 : 0, ko); e.s ??= .94 + r() * .1 - ko * .04; }
  for (const n in A) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(A[n]), n === 'aRuch' || n === 'aStan' ? 4 : 3));
  const m = new THREE.InstancedMesh(g, mat || ozyw(new THREE.MeshStandardMaterial({ roughness: .8, envMapIntensity: .5 }), czas), lista.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sk = new THREE.Vector3(), os = new THREE.Vector3(0, 1, 0);
  lista.forEach((e, i) => m.setMatrixAt(i, M.compose(V.set(e.x || 0, e.y || 0, e.z || 0), Q.setFromAxisAngle(os, e.ry || 0), Sk.setScalar(e.s)))); m.computeBoundingSphere(); m.boundingSphere.radius += Math.max(0, ...lista.map(e => e.dlugosc || 0)) / 2 + .3;
  if (cien) { m.castShadow = true; m.customDepthMaterial = ozyw(new THREE.MeshDepthMaterial(), czas, true); } m.receiveShadow = true; return m;
}
