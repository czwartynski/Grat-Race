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
/* przyciski dotykowe w wyścigu */
export function dotykowe(kontener, ikona) {
  if (!matchMedia('(pointer:coarse)').matches && !/dotyk/.test(location.hash)) return; const d = document.createElement('div'); d.className = 'dotyk'; d.innerHTML = `<div class="galka" data-g><i></i></div><div class="pedaly"><button data-d="reczny">Ręczny</button><button data-d="nitro">${ikona('nitro')}</button><button data-d="hamulec" class="ped">Hamulec</button><button data-d="gaz" class="ped gaz">Gaz</button></div>`; kontener.append(d);
  d.querySelectorAll('[data-d]').forEach(b => { const w = v => e => { e.preventDefault(); DOTYK[b.dataset.d] = v; b.classList.toggle('wl', !!v); }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); w(1)(e); }); b.addEventListener('pointerup', w(0)); b.addEventListener('pointercancel', w(0)); });
  const g = d.querySelector('[data-g]'), i = g.firstChild; let x0 = null; const r = e => { const s = Math.max(-1, Math.min(1, (e.clientX - x0) / 62)); DOTYK.skret = -Math.sign(s) * Math.abs(s) ** 1.35; i.style.transform = `translateX(${s * 52}px)`; }; g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); x0 = g.getBoundingClientRect().left + g.clientWidth / 2; r(e); }); g.addEventListener('pointermove', e => x0 !== null && r(e)); const k = () => { x0 = null; DOTYK.skret = 0; i.style.transform = ''; }; g.addEventListener('pointerup', k); g.addEventListener('pointercancel', k); return d;
}
