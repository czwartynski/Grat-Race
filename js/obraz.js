// Obraz: renderer, poświata, rozmycie prędkości, winieta, ziarno. Jeden na całą grę.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Zakamarki } from './zakamarki.js';

const FIN = { uniforms: { tDiffuse: { value: null }, uV: { value: 0 }, uT: { value: 0 }, uN: { value: 0 }, uNoc: { value: 0 }, uB: { value: 0 }, uA: { value: 1.7 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float uV,uT,uN,uNoc,uB,uA;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=vec2(.5,.52),d=v-c;float r=length(d*vec2(1.,1./uA*1.5));float m=smoothstep(.16,.75,r)*(uV*.075+uN*.07);
vec3 k=vec3(0.);float j=h(v*917.+uT);for(int i=0;i<9;i++){float t=(float(i)+j)/9.;vec2 q=v-d*m*t;k+=vec3(texture2D(tDiffuse,q-d*uN*.012*t).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q+d*uN*.012*t).b);}k/=9.;
float l=dot(k,vec3(.299,.587,.114));vec3 cien=mix(vec3(.985,1.,1.02),vec3(.86,1.,1.14),uNoc),jas=mix(vec3(1.03,1.005,.96),vec3(1.09,1.,.9),uNoc);k*=mix(cien,jas,smoothstep(.12,.8,l));
k=mix(vec3(l),k,1.12);k=mix(k,k*k*(3.-2.*k),.22);k*=1.-smoothstep(.45,1.05,r)*(.34+.25*uNoc);k=mix(k,vec3(.55,.03,.02),uB*smoothstep(.3,.8,r));k+=(h(v*1231.+uT)-.5)*.022;gl_FragColor=vec4(k,1.);}` };

export const O = { R: null, jakosc: 2, ekspozycja: 1, noc: false };
let C, ao, rp, bloom, fin, W = 0, H = 0;
export function startObrazu(canvas) {
  const R = O.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; addEventListener('resize', rozmiar); return R;
}
export function ustawJakosc(j) { O.jakosc = j; ao?.dispose(); C?.dispose?.(); C = null; rozmiar(); }
function rozmiar() {
  const R = O.R; W = innerWidth; H = innerHeight; const p = Math.min(devicePixelRatio || 1, [1, 1.4, 2][O.jakosc]); R.setPixelRatio(p); R.setSize(W, H, false); R.shadowMap.enabled = O.jakosc > 0 || true;
  if (O.jakosc > 0) {
    if (!C) { const t = new THREE.WebGLRenderTarget(W * p, H * p, { type: THREE.HalfFloatType, samples: O.jakosc > 1 ? 4 : 2 }); t.depthTexture = new THREE.DepthTexture(W * p, H * p, THREE.UnsignedIntType); C = new EffectComposer(R, t); rp = new RenderPass(null, null); bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .55, .95); fin = new ShaderPass(FIN); ao = new Zakamarki(O.jakosc > 1 ? 14 : 8, O.jakosc > 1 ? 1 : .8); C.addPass(rp); C.addPass(ao); C.addPass(bloom); C.addPass(new OutputPass()); C.addPass(fin); }
    C.setPixelRatio(p); C.setSize(W, H); bloom.setSize(W * p / 2, H * p / 2); fin.uniforms.uA.value = W / H;
  }
}
export function rysuj(S, K, o = {}) {
  if (!W) rozmiar(); if (K.aspect !== W / H) { K.aspect = W / H; K.updateProjectionMatrix(); } O.R.toneMappingExposure = O.ekspozycja;
  if (!C) return O.R.render(S, K); rp.scene = S; rp.camera = K; ao.K = K; bloom.strength = O.noc ? .62 : .2; bloom.threshold = O.noc ? .82 : 1.05; const u = fin.uniforms; u.uV.value = o.predkosc || 0; u.uN.value = o.nitro || 0; u.uB.value = o.bol || 0; u.uNoc.value = O.noc ? 1 : 0; u.uT.value = (performance.now() / 1000) % 10; C.render();
}
