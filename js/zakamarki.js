// Przyciemnienia w szczelinach, nadkolach i pod autem (SSAO z głębi): liczone w połowie rozdzielczości i wygładzane z poszanowaniem krawędzi.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', GL = `uniform sampler2D tD;uniform vec2 uZ;varying vec2 v;float zz(vec2 q){float d=texture2D(tD,q).x;return uZ.x*uZ.y/(uZ.y-d*(uZ.y-uZ.x));}`;
export class Zakamarki extends Pass {
  constructor(n, sila) {
    super(); const typ = { type: THREE.UnsignedByteType, depthBuffer: false }; this.rt = new THREE.WebGLRenderTarget(4, 4, typ);
    this.a = new THREE.ShaderMaterial({ defines: { N: n }, uniforms: { tD: { value: null }, uZ: { value: new THREE.Vector2() }, uP: { value: new THREE.Vector2() }, uR: { value: new THREE.Vector2() } }, vertexShader: V, depthTest: false, depthWrite: false, fragmentShader: GL + `uniform vec2 uP,uR;
vec3 poz(vec2 q){float z=zz(q);return vec3((q*2.-1.)*uP*z,-z);}
void main(){float d=texture2D(tD,v).x;if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=poz(v);if(p.z<-70.){gl_FragColor=vec4(1.);return;}
vec2 e=uR;vec3 a=poz(v+vec2(e.x,0.))-p,b=p-poz(v-vec2(e.x,0.)),c=poz(v+vec2(0.,e.y))-p,f=p-poz(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(f.z)?c:f));
float s=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,r=.42,o=0.;vec2 sk=.5*r/(uP*-p.z);sk=min(sk,vec2(.12));
for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),k=s+float(i)*2.39996;vec2 q=v+vec2(cos(k),sin(k))*sk*sqrt(t)*2.;vec3 w=poz(q)-p;float l=length(w);o+=max(0.,dot(w,n)/(l+.001)-.09-.004*-p.z)*smoothstep(r*2.2,r*.3,l);}
gl_FragColor=vec4(vec3(clamp(1.-o*2.1/float(N),0.,1.)),1.);}` });
    this.b = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tA: { value: this.rt.texture }, tD: { value: null }, uZ: this.a.uniforms.uZ, uR: this.a.uniforms.uR, uS: { value: sila } }, vertexShader: V, depthTest: false, depthWrite: false, fragmentShader: GL + `uniform sampler2D tDiffuse,tA;uniform vec2 uR;uniform float uS;
void main(){vec4 k=texture2D(tDiffuse,v);float z=zz(v),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=v+(vec2(float(i),float(j))+.5)*uR*2.;float g=max(0.,1.-abs(zz(q)-z)/(.03*z+.05))+.001;s+=texture2D(tA,q).x*g;w+=g;}
float a=mix(1.,s/w,uS*(1.-smoothstep(45.,70.,z)));a=mix(a,1.,smoothstep(1.2,3.,max(k.r,max(k.g,k.b)))*.8);gl_FragColor=vec4(k.rgb*a,k.a);}` });
    this.q = new FullScreenQuad(this.a); this.needsSwap = true;
  }
  setSize(w, h) { this.rt.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.a.uniforms.uR.value.set(1 / w, 1 / h); }
  render(R, w, r) { const K = this.K, u = this.a.uniforms, t = Math.tan(K.fov * Math.PI / 360) / K.zoom; u.tD.value = this.b.uniforms.tD.value = r.depthTexture; u.uZ.value.set(K.near, K.far); u.uP.value.set(t * K.aspect, t); this.q.material = this.a; R.setRenderTarget(this.rt); this.q.render(R); this.b.uniforms.tDiffuse.value = r.texture; this.q.material = this.b; R.setRenderTarget(this.renderToScreen ? null : w); this.q.render(R); }
  dispose() { this.rt.dispose(); this.a.dispose(); this.b.dispose(); this.q.dispose(); }
}
