// Najwyższa grafika: żywe odbicia otoczenia na lakierze auta gracza. Sześć ścian po jednej na klatkę, żeby nie zarżnąć karty.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
export class Odbicia {
  constructor(R, S, auto) { this.R = R; this.S = S; this.m = auto; const rt = this.rt = new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: false }), K = this.K = new THREE.CubeCamera(.4, 420, rt); this.tmp = new THREE.WebGLRenderTarget(192, 192, { type: THREE.HalfFloatType }); /* pojedynczy zły piksel zepsułby całe odbicie, dlatego kopia z filtrem */ this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: this.tmp.texture } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;float f(float x){return x>=0.&&x<24.?x:x>=24.?24.:0.;}void main(){vec3 c=texture2D(t,v).rgb;gl_FragColor=vec4(f(c.r),f(c.g),f(c.b),1.);}' })); K.coordinateSystem = R.coordinateSystem; K.updateCoordinateSystem(); this.i = 0; this.pel = false; this.n = 0; }
  /* jedna ściana; po komplecie nowe odbicie trafia na lakier */
  krok() {
    if (this.n++ % 2) return; const { R, S, K, rt, m } = this, cel = R.getRenderTarget(), auto = R.shadowMap.autoUpdate; if (this.i === 0) { K.position.copy(m.group.position); K.position.y += .85; K.updateMatrixWorld(true); }
    const v = m.group.visible; m.group.visible = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(this.tmp); R.clear(); R.render(S, K.children[this.i]); R.setRenderTarget(rt, this.i); this.q.render(R); R.setRenderTarget(cel); R.shadowMap.autoUpdate = auto; m.group.visible = v; if (++this.i === 6) { this.i = 0; rt.texture.needsPMREMUpdate = true; if (!this.pel) { this.pel = true; for (const q of [m.mat, m.szklo]) if (q && q === m.mat) { q.envMap = rt.texture; q.envMapIntensity = (q.envMapIntensity || 1) * (S.environmentIntensity || 1) * 1.15; q.needsUpdate = true; } } }
  }
  usun() { if (this.m?.mat) this.m.mat.envMap = null; this.rt.dispose(); this.tmp.dispose(); this.q.material.dispose(); this.q.dispose(); }
}
/* tekstury ostre pod kątem: na Najwyższej pełna anizotropia */
export function ostre(S, R) { const a = R.capabilities.getMaxAnisotropy(), B = new Set(); S.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = m[k]; if (t && !B.has(t) && !t.isRenderTargetTexture && t.image) { B.add(t); if (t.anisotropy < a) { t.anisotropy = a; t.needsUpdate = true; } } } }); }
