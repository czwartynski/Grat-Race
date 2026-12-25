// Niebo (shader), słońce/księżyc z cieniem, mgła, environment z nieba i deszcz.
import * as THREE from 'three';

const FRAG = `
uniform vec3 zenit, horyzont, ziemia, sloncePoz, sloncKol, chmuraKol;
uniform float noc, pochm, czas, lampy;
varying vec3 vD;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
void main(){
  vec3 d=normalize(vD); float y=max(d.y,0.);
  vec3 c=mix(horyzont, zenit, pow(y,.55));
  float sd=max(dot(d,sloncePoz),0.);
  c+=sloncKol*(pow(sd,8.)*.16+pow(sd,90.)*.45)*(1.-pochm)*(1.-noc*.6);
  c+=sloncKol*smoothstep(.99935-noc*.0001,.99965,sd)*mix(14.,2.5,noc)*(1.-pochm);
  if(noc>.5){
    vec3 q=floor(d*260.); float g=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
    c+=vec3(step(.9965,g))*smoothstep(.02,.25,d.y)*(1.-pochm)*(.4+.6*fract(g*91.7));
  }
  if(d.y>0.){
    vec2 uv=d.xz/(d.y+.16)*1.35+vec2(czas*.006,0.);
    float f=fbm(uv), m=smoothstep(mix(.5,.22,pochm), mix(.82,.62,pochm), f);
    vec3 ch=chmuraKol*(.78+.42*smoothstep(.45,.9,fbm(uv*1.9+3.)))+sloncKol*pow(sd,6.)*.22*(1.-noc);
    c=mix(c, ch, m*smoothstep(0.,.14,d.y)*.95);
  }
  c=mix(c, horyzont, 1.-smoothstep(0.,.09,d.y));
  if(d.y<0.) c=mix(horyzont, ziemia, smoothstep(0.,-.12,d.y));
  if(lampy>0.){ // odległe lampy miasta widoczne w odbiciach
    float a=atan(d.x,d.z)*38., g=fract(sin(floor(a)*91.7)*437.5);
    float p=smoothstep(.5,.1,abs(fract(a)-.5))*smoothstep(.035,.0,abs(d.y-.05-g*.14));
    c+=mix(vec3(1.,.55,.2),vec3(.5,.7,1.),step(.82,g))*p*lampy*step(.35,g);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERT = `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }`;

export function niebo({ noc, deszcz, jakosc, miasto = false, stadion = false, cienPol = 70, slonceAz = -.7 }) {
  const C = h => new THREE.Color(h);
  const K = noc
    ? { zenit: C(0x050a1c), horyzont: C(miasto ? 0x352a40 : 0x1c2644), ziemia: C(0x0c0c12), sl: C(0xaebfe8), chm: C(0x252b44) }
    : deszcz ? { zenit: C(0x66727f), horyzont: C(0xa9b2ba), ziemia: C(0x4c4c48), sl: C(0xdfe4ea), chm: C(0x8b959f) }
      : { zenit: C(0x2f6cb8), horyzont: C(0xcfd6d8), ziemia: C(0x7a7060), sl: C(0xffe9d0), chm: C(0xf2f0ee) };
  const el = noc ? .75 : .68;
  const kier = new THREE.Vector3(Math.sin(slonceAz) * Math.cos(el), Math.sin(el), Math.cos(slonceAz) * Math.cos(el));
  const uni = {
    zenit: { value: K.zenit }, horyzont: { value: K.horyzont }, ziemia: { value: K.ziemia }, sloncePoz: { value: kier },
    sloncKol: { value: K.sl }, chmuraKol: { value: K.chm }, noc: { value: noc ? 1 : 0 }, pochm: { value: deszcz ? 1 : 0 }, czas: { value: 0 }, lampy: { value: 0 },
  };
  const grupa = new THREE.Group(); grupa.name = 'niebo';
  const geo = new THREE.SphereGeometry(100, 32, 20);
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false });
  const kopula = new THREE.Mesh(geo, mat); kopula.frustumCulled = false; kopula.renderOrder = 1; grupa.add(kopula);

  // światło: nocą księżyc, na torach nocą reflektory (mocniejsze, neutralne)
  const slonce = new THREE.DirectionalLight(noc ? (stadion ? 0xdfe8ff : 0x8fa6e0) : K.sl, noc ? (stadion ? 1.8 : .8) : deszcz ? 1.1 : 3.2);
  const od = (noc && stadion) ? new THREE.Vector3(.25, .9, -.35).normalize() : kier;
  slonce.position.copy(od).multiplyScalar(150);
  const s = slonce.shadow, rozm = [1024, 2048, 4096][jakosc], pol = jakosc === 2 ? cienPol * .8 : jakosc === 1 ? cienPol * .75 : cienPol * .55;
  slonce.castShadow = true;
  s.mapSize.set(rozm, rozm);
  Object.assign(s.camera, { left: -pol, right: pol, top: pol, bottom: -pol, near: 20, far: 340 });
  s.bias = -.0003; s.normalBias = jakosc === 2 ? .028 : .045; s.radius = [1.5, 2, 2.6][jakosc];
  grupa.add(slonce, slonce.target);
  const polkula = new THREE.HemisphereLight(noc ? (miasto ? 0x6a66a0 : 0x6a7cc0) : deszcz ? 0xc4ced8 : 0xcad6ea, noc ? (miasto ? 0x70482c : 0x4a3c30) : 0x7a7266, noc ? (stadion ? 1.9 : 1.5) : deszcz ? 1.1 : .85);
  grupa.add(polkula);

  // deszcz: krople w pudełku wokół kamery, liczone w shaderze
  let krople = null, uniD = null;
  if (deszcz) {
    const N = [2500, 4500, 7000][jakosc], p = new Float32Array(N * 6), kon = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const x = Math.random() * 50, y = Math.random() * 24, z = Math.random() * 50;
      p.set([x, y, z, x, y, z], i * 6); kon[i * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('koniec', new THREE.BufferAttribute(kon, 1));
    uniD = { czas: { value: 0 }, sr: { value: new THREE.Vector3() }, kol: { value: C(noc ? 0x8a9ac0 : 0xdde6ee) } };
    const m = new THREE.ShaderMaterial({
      uniforms: uniD, transparent: true, depthWrite: false,
      vertexShader: `attribute float koniec; uniform float czas; uniform vec3 sr; varying float a;
      void main(){ vec3 b=vec3(50.,24.,50.); vec3 q=position+vec3(czas*1.5,-czas*19.,0.);
        vec3 w=mod(q-sr+b*.5,b)+sr-b*.5; w+=vec3(-.05,.6,0.)*koniec;
        vec4 mv=viewMatrix*vec4(w,1.); a=(1.-koniec*.8)*smoothstep(.6,3.,-mv.z)*(1.-smoothstep(14.,30.,-mv.z)); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 kol; varying float a; void main(){ gl_FragColor=vec4(kol,a*.5); #include <tonemapping_fragment>
        #include <colorspace_fragment> }`.replace('; #include', ';\n#include'),
    });
    krople = new THREE.LineSegments(g, m); krople.frustumCulled = false; grupa.add(krople);
  }

  const mgla = new THREE.Fog(K.horyzont.clone(), ...(deszcz ? [40, 430] : noc ? [70, 600] : [90, 820]));
  let env = null, scena = null;
  function tlo(scene, renderer) {
    scena = scene;
    if (!env) {
      const pm = new THREE.PMREMGenerator(renderer), tmp = new THREE.Scene(), m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false; tmp.add(m);
      uni.lampy.value = noc ? (miasto ? 6 : 3) : 0;
      env = pm.fromScene(tmp, 0, .5, 500);
      uni.lampy.value = 0;
      pm.dispose();
    }
    scene.environment = env.texture;
    scene.environmentIntensity = noc ? .9 : deszcz ? .8 : .65;
    scene.background = K.horyzont.clone();
    scene.fog = mgla;
  }
  const _f = new THREE.Vector3(), _p = new THREE.Vector3(), prawo = new THREE.Vector3(), gora = new THREE.Vector3();
  prawo.crossVectors(new THREE.Vector3(0, 1, 0), od).normalize(); gora.crossVectors(od, prawo);
  function krok(dt, kamera) {
    uni.czas.value += dt;
    if (!kamera) return;
    kamera.getWorldDirection(_f); _f.y = 0; _f.normalize();
    kamera.getWorldPosition(_p);
    if (uniD) { uniD.czas.value += dt; uniD.sr.value.copy(_p).addScaledVector(_f, 12); }
    // cień podąża za kamerą, przyciągany do siatki teksli (bez migotania)
    _p.addScaledVector(_f, pol * .55); _p.y = 0;
    const tx = 2 * pol / rozm, a = Math.round(_p.dot(prawo) / tx) * tx, b = Math.round(_p.dot(gora) / tx) * tx, c = _p.dot(od);
    slonce.target.position.set(0, 0, 0).addScaledVector(prawo, a).addScaledVector(gora, b).addScaledVector(od, c);
    slonce.position.copy(slonce.target.position).addScaledVector(od, 150);
    slonce.target.updateMatrixWorld();
  }
  function usun() {
    env?.dispose(); slonce.shadow.dispose();
    if (scena) { scena.environment = null; scena.fog = null; scena.background = null; }
  }
  return { grupa, slonce, tlo, krok, usun };
}
