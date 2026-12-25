// Sterowanie: klawiatura, pad, dotyk. S.stan() daje gaz/hamulec/skręt, S.na(klawisz, f) akcje.
const kl = new Set(), akcje = new Map(); export const DOTYK = { gaz: 0, hamulec: 0, skret: 0, reczny: 0, nitro: 0 }; let sk = 0, padP = {};
const uzyj = n => akcje.get(n)?.();
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!e.repeat) { kl.add(e.code); uzyj(e.code); } if (/Arrow|Space/.test(e.code) && akcje.size) e.preventDefault(); });
addEventListener('keyup', e => kl.delete(e.code)); addEventListener('blur', () => kl.clear());
export const S = {
  na(k, f) { for (const q of [].concat(k)) akcje.set(q, f); }, czysc() { akcje.clear(); kl.clear(); Object.keys(DOTYK).forEach(k => DOTYK[k] = 0); sk = 0; }, jest: k => kl.has(k),
  stan(dt) {
    const j = (...k) => k.some(q => kl.has(q)) ? 1 : 0; let gaz = j('ArrowUp', 'KeyW'), hamulec = j('ArrowDown', 'KeyS'), c = j('ArrowLeft', 'KeyA') - j('ArrowRight', 'KeyD'), reczny = j('Space'), nitro = j('ShiftLeft', 'ShiftRight'), analog = 0;
    const p = navigator.getGamepads?.()[0]; if (p) { const b = i => p.buttons[i]?.value || 0; gaz = Math.max(gaz, b(7)); hamulec = Math.max(hamulec, b(6)); reczny = Math.max(reczny, b(0)); nitro = Math.max(nitro, b(1)); if (Math.abs(p.axes[0]) > .12) { analog = -Math.sign(p.axes[0]) * ((Math.abs(p.axes[0]) - .12) / .88) ** 1.5; } [[3, 'KeyC'], [2, 'Digit1'], [5, 'KeyE'], [4, 'KeyQ'], [9, 'Escape']].forEach(([i, k]) => { const w = b(i) > .5; if (w && !padP[i]) uzyj(k); padP[i] = w; }); }
    gaz = Math.max(gaz, DOTYK.gaz); hamulec = Math.max(hamulec, DOTYK.hamulec); reczny = Math.max(reczny, DOTYK.reczny); nitro = Math.max(nitro, DOTYK.nitro); if (Math.abs(DOTYK.skret) > .04) analog = DOTYK.skret;
    if (analog) sk = analog; else { const t = (c && Math.sign(c) !== Math.sign(sk) && sk ? 7 : c ? 3.4 : 5.5) * dt; sk += Math.max(-t, Math.min(t, c - sk)); } return { gaz, hamulec, skret: sk, reczny, nitro };
  },
};
/* dotyk: pełny joystick (góra gaz, dół hamulec, boki skręt) albo sam skręt i pedały po prawej */
export const DOTYKI = ['Joystick', 'Pedały']; export const jakDotyk = () => { try { return +localStorage.getItem('gr_dotyk') || 0; } catch { return 0; } }; export const ustDotyk = i => { try { localStorage.setItem('gr_dotyk', i); } catch { } };
export const maDotyk = () => matchMedia('(pointer:coarse)').matches || /dotyk/.test(location.hash);
export function dotykowe(kontener, ikona) {
  if (!maDotyk()) return; const joy = jakDotyk() === 0, d = document.createElement('div'); d.className = 'dotyk' + (joy ? ' joy' : ''); d.innerHTML = `<div class="galka" data-g><i></i></div><div class="pedaly"><button data-d="reczny">Ręczny</button><button data-d="nitro">${ikona('nitro')}</button>${joy ? '' : '<button data-d="hamulec" class="ped">Hamulec</button><button data-d="gaz" class="ped gaz">Gaz</button>'}</div>`; kontener.append(d);
  d.querySelectorAll('[data-d]').forEach(b => { const w = v => e => { e.preventDefault(); DOTYK[b.dataset.d] = v; b.classList.toggle('wl', !!v); }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); w(1)(e); }); b.addEventListener('pointerup', w(0)); b.addEventListener('pointercancel', w(0)); });
  const g = d.querySelector('[data-g]'), i = g.firstChild; let sr = null; const kr = x => Math.max(-1, Math.min(1, x));
  const r = e => { let x = kr((e.clientX - sr.x) / 62), y = joy ? kr((sr.y - e.clientY) / 62) : 0; const l = Math.hypot(x, y); if (joy && l > 1) { x /= l; y /= l; } DOTYK.skret = -Math.sign(x) * Math.abs(x) ** 1.35; if (joy) { DOTYK.gaz = y > .1 ? Math.min(1, (y - .1) / .5) : 0; DOTYK.hamulec = y < -.18 ? Math.min(1, (-y - .18) / .5) : 0; g.classList.toggle('ha', y < -.18); } i.style.transform = `translate(${x * 52}px,${-y * 52}px)`; };
  g.addEventListener('pointerdown', e => { e.preventDefault(); g.setPointerCapture(e.pointerId); const b = g.getBoundingClientRect(); sr = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; r(e); }); g.addEventListener('pointermove', e => sr && r(e)); const k = () => { sr = null; DOTYK.skret = 0; if (joy) DOTYK.gaz = DOTYK.hamulec = 0; g.classList.remove('ha'); i.style.transform = ''; }; g.addEventListener('pointerup', k); g.addEventListener('pointercancel', k); g.addEventListener('lostpointercapture', k); return d;
}
