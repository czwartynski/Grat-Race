// Animowane portrety SVG postaci Grat Race i ikony interfejsu. Wszystko z kodu, zero zasobów.
//
// portret(wyglad, {mina, rozmiar, ziarno, tlo}) -> HTMLElement (span z SVG)
//   wyglad: {wasy, broda, lysy, czapka, okulary, wlosy:'#hex', kobieta, stary, ubranie, imie}
//   ubranie: 'ogrodniczki'|'skora'|'sweter'|'garnitur'|'fartuch' (brak = z ziarna)
//   ziarno: np. imię – ta sama wartość daje zawsze tę samą twarz; tlo: '#hex' rysuje medalion
//   el.mow(poziom 0..1) – usta; el.mina(nazwa); nazwy: MINY
// ikona(nazwa) -> string SVG 24×24

const O = '#2b1a17'; // kolor konturu
export const MINY = ['neutral', 'radosc', 'zlosc', 'szok', 'smutek', 'chytry', 'oszolomiony'];
export const UBRANIA = ['ogrodniczki', 'skora', 'sweter', 'garnitur', 'fartuch'];

// ---------- pomocnicze ----------
function hasz(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function losowanie(z) { let a = z >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const ciemniej = (c, t) => mix(c, '#1a0c10', t), jasniej = (c, t) => mix(c, '#fff6e4', t);
const f = v => Math.round(v * 10) / 10;
const P = (d, fill, sw = 3, ex = '') => `<path d="${d}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ''} stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const E = (cx, cy, rx, ry, fill, sw = 3, ex = '') => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ''} ${ex}/>`;
const L = (d, kolor, sw, ex = '') => `<path d="${d}" fill="none" stroke="${kolor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
// bryła złożona z wielu kształtów ze wspólnym konturem: najpierw gruby obrys, potem same wypełnienia
const zlep = (ksztalty, fill) => `<g stroke="${O}" stroke-width="6" stroke-linejoin="round" fill="${O}">${ksztalty.join('')}</g><g fill="${fill}">${ksztalty.join('')}</g>`;
const kolko = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
const gwiazdka = (x, y, r, fill = '#ffd23f') => P(`M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z`, fill, 2);

// ---------- cechy postaci ----------
// znane twarze (ziarno = imię) mają stały strój i rysy; reszta wynika z ziarna
const ZNANI = {
  Krzysztof: { ubranie: 'ogrodniczki', kolor: '#2f62a8', koszula: '#d9533f', cera: '#f7c39c', ksztalt: 'okragla', nos: 'kartofel', wasT: 'sumiaste', okulT: 'okragle', fryzura: 'zaczes', uszy: 1.15 },
  'Grażyna': { ubranie: 'skora', kolor: '#7a2f26', koszula: '#e8b23a', cera: '#ffd9bd', ksztalt: 'serce', nos: 'zadarty', fryzura: 'kucyk', okulT: 'kocie' },
  Mirek: { ubranie: 'garnitur', kolor: '#6a5136', koszula: '#e8b23a', nos: 'hak', ksztalt: 'gruszka', wasT: 'podkrecone' },
  Seba: { ubranie: 'sweter', kolor: '#d0902c', nos: 'dlugi', ksztalt: 'dluga', czapkaT: 'daszek', czapkaK: '#2e66b8' },
};
function cechy(w, ziarno) {
  const klucz = ziarno ?? w.imie ?? JSON.stringify([w.wasy, w.broda, w.lysy, w.czapka, w.okulary, w.wlosy, w.kobieta, w.stary]);
  const r = losowanie(hasz(klucz)), z = (a, b) => a + r() * (b - a), w1 = t => t[r() * t.length | 0];
  const wlosy = w.wlosy || '#4a3020', [R, G, B] = rgb(wlosy);
  const stary = w.stary ?? (Math.min(R, G, B) > 150 && Math.max(R, G, B) - Math.min(R, G, B) < 40); // siwizna = senior
  const k = { kobieta: !!w.kobieta, stary, wlosy, wasy: !!w.wasy, broda: !!w.broda, lysy: !!w.lysy, czapka: !!w.czapka, okulary: !!w.okulary };
  const ko = k.kobieta;
  k.cera = w1(['#ffd9bd', '#f7c39c', '#eeb08a', '#e59f77', '#d58c63', '#b9744e', '#f9cbb0', '#f2b9a0']);
  k.ksztalt = w1(ko ? ['jajo', 'serce', 'okragla', 'jajo', 'dluga'] : ['jajo', 'kartofel', 'kwadrat', 'gruszka', 'dluga', 'okragla']);
  k.nos = w1(ko ? ['guzik', 'zadarty', 'dlugi', 'guzik', 'kartofel'] : ['kartofel', 'kartofel', 'hak', 'szeroki', 'dlugi', 'zadarty']);
  k.nosS = z(.9, 1.25) * (ko ? .74 : 1.04);
  k.uszy = z(.8, ko ? 1.05 : 1.45);
  k.piegi = r() < (stary ? .1 : .3);
  k.oczy = w1(['#3f6fb0', '#4b7d3a', '#6b4423', '#3a2a20', '#4f7f8a']);
  k.oczyS = z(.9, 1.15) * (ko ? 1.06 : 1); k.rozstaw = z(18, 23);
  k.brwiG = ko ? z(3, 4) : z(5, 9);
  k.ubranie = w.ubranie || w1(UBRANIA);
  k.kolor = w1(k.ubranie === 'skora' ? ['#5a3522', '#2f2b30', '#7a2f26'] : k.ubranie === 'garnitur' ? ['#34415c', '#4a4a52', '#5b3d52', '#6a5136'] :
    k.ubranie === 'ogrodniczki' ? ['#2f62a8', '#3d7a5a', '#b8552e', '#41566b'] : k.ubranie === 'sweter' ? ['#c2453a', '#2f8a82', '#d0902c', '#7a52a0', '#4f7d3c'] : ['#e9edf2', '#cfe0ea', '#8fb3c9']);
  k.koszula = w1(['#f2e6cf', '#d9533f', '#e8b23a', '#8fbcd4', '#eeeeee', '#6c9a5b']);
  k.fryzura = w1(ko ? (stary ? ['loki', 'kok', 'trwala'] : ['bob', 'loki', 'kok', 'kucyk', 'dlugie']) : (stary ? ['zakola', 'zaczes', 'jezyk'] : ['grzywa', 'jezyk', 'loki', 'zaczes', 'czub']));
  k.czapkaT = ko ? w1(['beret', 'welna']) : (stary ? 'kaszkiet' : w1(['kaszkiet', 'daszek', 'welna']));
  k.czapkaK = w1(k.czapkaT === 'kaszkiet' ? ['#6d6a52', '#7b5a3c', '#555f6e', '#8a7a5c'] : ['#c93a34', '#2e66b8', '#2f8a5f', '#e0a12a', '#7a3f8f']);
  k.wasT = w1(['sumiaste', 'szczotka', 'podkrecone']);
  k.okulT = w1(ko ? ['kocie', 'okragle'] : ['okragle', 'kanciaste', 'grube']);
  Object.assign(k, ZNANI[klucz]);
  if (w.ubranie) k.ubranie = w.ubranie;
  return k;
}

function glowa(t) { // ćwierć-krzywe: skronie, policzki, żuchwa, broda
  const [a, b, c, gora, dol] = { jajo: [46, 46, 34, 40, 162], kartofel: [42, 53, 40, 42, 160], kwadrat: [50, 50, 48, 44, 160], gruszka: [39, 52, 48, 40, 163], dluga: [42, 42, 34, 36, 170], okragla: [50, 54, 38, 44, 157], serce: [50, 46, 24, 42, 160] }[t];
  const q = t === 'kwadrat' ? 10 : 0;
  return { a, b, c, gora, dol, d: `M100 ${gora}C${100 + a * .7 + q} ${gora} ${100 + a} ${gora + 20} ${100 + a} 88C${100 + a} 104 ${100 + b} 110 ${100 + b} 122C${100 + b} ${138 + q} ${100 + c} ${dol - 10} ${100 + c * .6} ${dol - 4}Q100 ${dol + 6} ${100 - c * .6} ${dol - 4}C${100 - c} ${dol - 10} ${100 - b} ${138 + q} ${100 - b} 122C${100 - b} 110 ${100 - a} 104 ${100 - a} 88C${100 - a} ${gora + 20} ${100 - a * .7 - q} ${gora} 100 ${gora}Z` };
}

// ---------- ubranie ----------
function ubranie(k, id) {
  const c = k.kolor, cc = ciemniej(c, .3), j = jasniej(c, .25), sz = k.kobieta ? 70 : 84;
  const tors = `M${100 - sz} 222C${100 - sz} 184 ${100 - sz + 24} 166 76 160Q100 174 124 160C${100 + sz - 24} 166 ${100 + sz} 184 ${100 + sz} 222Z`;
  const kosz = { ogrodniczki: k.koszula, skora: k.koszula, sweter: c, garnitur: '#f4f1ea', fartuch: k.koszula }[k.ubranie];
  let s = P(tors, k.ubranie === 'ogrodniczki' || k.ubranie === 'garnitur' || k.ubranie === 'fartuch' || k.ubranie === 'skora' ? (k.ubranie === 'ogrodniczki' ? kosz : c) : kosz);
  if (k.ubranie === 'ogrodniczki') {
    s += P('M62 222V190Q100 184 138 190V222Z', c) + P('M64 192L52 168Q58 163 66 164L78 191Z', c, 2.5) + P('M136 192L148 168Q142 163 134 164L122 191Z', c, 2.5);
    s += E(71, 192, 4, 4, '#e8c35a', 2) + E(129, 192, 4, 4, '#e8c35a', 2) + P('M82 200H118V218Q100 224 82 218Z', cc, 2) + L('M87 204H113', j, 1.5, 'stroke-dasharray="3 3"');
    s += P('M106 204L108 188Q112 184 116 188L113 204Z', '#c9ced6', 2) + L('M80 164Q100 182 120 164', ciemniej(kosz, .3), 4);
  } else if (k.ubranie === 'skora') {
    s += P('M78 162Q100 176 122 162L112 222H88Z', k.koszula, 2.5);
    s += P('M76 160L96 196L74 190L80 182L58 172Z', cc) + P('M124 160L104 196L126 190L120 182L142 172Z', cc);
    s += L('M96 196L90 222', '#cfd4da', 3, 'stroke-dasharray="2 2.5"') + L('M46 190Q40 204 42 218M154 190Q160 204 158 218', j, 3, 'opacity=".6"') + E(66, 180, 2.5, 2.5, '#dfe3e8', 1.5) + E(134, 180, 2.5, 2.5, '#dfe3e8', 1.5);
  } else if (k.ubranie === 'sweter') {
    for (let x = 40; x <= 160; x += 15) s += L(`M${x} 188q6 8 0 16t0 16`, j, 2.5, 'opacity=".45"');
    s += P('M73 160Q100 178 127 160Q132 168 128 172Q100 192 72 172Q68 166 73 160Z', cc);
    for (let x = 80; x <= 120; x += 8) s += L(`M${x} ${f(174 - ((x - 100) ** 2) / 90)}v8`, j, 1.5, 'opacity=".6"');
  } else if (k.ubranie === 'garnitur') {
    s += P('M78 161Q100 172 122 161L100 216Z', '#f4f1ea', 2.5);
    s += P('M95 172L105 172L103 180L110 206L100 216L90 206L97 180Z', k.koszula === '#eeeeee' || k.koszula === '#f2e6cf' ? '#b0303a' : k.koszula, 2.5);
    s += P('M78 160L100 216L70 190L78 184L66 172Z', cc, 2.5) + P('M122 160L100 216L130 190L122 184L134 172Z', cc, 2.5);
    s += P('M80 158L99 171L87 180Z', '#fff', 2) + P('M120 158L101 171L113 180Z', '#fff', 2) + P('M134 196l6 -8 5 7 6 -5 -2 10z', '#e8575f', 1.5);
  } else {
    s += P('M80 161Q100 176 120 161L100 194Z', k.koszula, 2.5) + P('M78 160L100 194L98 222H62Q66 180 78 160Z', c, 2.5) + P('M122 160L100 194L102 222H138Q134 180 122 160Z', c, 2.5);
    s += P('M112 190H134V208H112Z', jasniej(c, .4), 2) + L('M117 190v-9', '#d33', 3.5) + L('M124 190v-11', '#2a58b0', 3.5) + P('M56 184H80V196H56Z', '#fff', 2) + L('M60 188H76M60 192H70', O, 1.2);
    s += E(100, 202, 2.5, 2.5, '#667', 1.5) + E(100, 214, 2.5, 2.5, '#667', 1.5);
  }
  return s + `<path d="${tors}" fill="url(#${id}cien)" stroke="none"/>` + L(`M${100 - sz + 24} 222Q${100 - sz + 24} 204 ${100 - sz + 34} 194M${100 + sz - 24} 222Q${100 + sz - 24} 204 ${100 + sz - 34} 194`, O, 2, 'opacity=".55"');
}

// ---------- włosy, czapki ----------
function wlosy(k, g) { // {tyl, przod}
  const c = k.wlosy, j = jasniej(c, .3), a = g.a, T = g.gora;
  let tyl = '', przod = '';
  const loki = (pkt, r) => zlep(pkt.map(p => kolko(p[0], p[1], r)), c) + pkt.filter((_, i) => i % 2 === 0).map(p => L(`M${f(p[0] - r * .5)} ${f(p[1])}a${f(r * .5)} ${f(r * .5)} 0 0 1 ${f(r * .7)} ${f(-r * .45)}`, j, 2.2)).join('');
  const luk = (n, rx, ry, cy, od, ile) => Array.from({ length: n }, (_, i) => { const t = od + ile * i / (n - 1); return [100 + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
  const skronie = (h) => P(`M${100 - a - 2} 104Q${100 - a - 7} 76 ${100 - a + 10} ${T + h}Q${100 - a + 9} 78 ${100 - a + 7} 86L${100 - a + 3} 106Z`, c, 2.5) + P(`M${100 + a + 2} 104Q${100 + a + 7} 76 ${100 + a - 10} ${T + h}Q${100 + a - 9} 78 ${100 + a - 7} 86L${100 + a - 3} 106Z`, c, 2.5);
  if (k.lysy) {
    przod = skronie(26) + (k.czapka ? '' : L(`M94 ${T + 2}q-2 -12 8 -15M104 ${T + 1}q3 -8 11 -8`, c, 2.5));
    return { tyl, przod };
  }
  if (k.kobieta) {
    const grzywka = P(`M${100 - a - 3} 98C${100 - a - 8} ${T - 8} ${100 + a + 8} ${T - 14} ${100 + a + 3} 98Q${100 + a - 6} 72 ${100 + a - 16} 66Q112 78 ${100 - 26} 74Q108 66 108 ${T + 14}Q92 ${T + 34} ${100 - a + 7} 70Q${100 - a + 4} 82 ${100 - a - 3} 98Z`, c) + L(`M${100 - a + 8} ${T + 22}Q84 ${T + 2} 104 ${T + 3}`, j, 3.5);
    if (k.fryzura === 'bob') { tyl = P(`M100 ${T - 12}C${30} ${T - 12} ${100 - a - 18} 90 ${100 - a - 20} 150Q${100 - a - 2} 164 ${100 - a + 16} 148H${100 + a - 16}Q${100 + a + 2} 164 ${100 + a + 20} 150C${100 + a + 18} 90 170 ${T - 12} 100 ${T - 12}Z`, c); przod = grzywka; }
    else if (k.fryzura === 'dlugie') { tyl = P(`M100 ${T - 12}C36 ${T - 12} 44 100 36 140Q22 176 44 196Q56 204 64 190Q80 196 74 172H126Q120 196 136 190Q144 204 156 196Q178 176 164 140C156 100 164 ${T - 12} 100 ${T - 12}Z`, c) + L('M44 150q-8 24 6 36M156 150q8 24 -6 36', j, 3); przod = grzywka; }
    else if (k.fryzura === 'kok') { tyl = loki([[100, T - 14]], 20) + P(`M100 ${T - 6}C44 ${T - 6} 40 92 ${100 - a - 4} 118H${100 + a + 4}C160 92 156 ${T - 6} 100 ${T - 6}Z`, c); przod = grzywka + L(`M86 ${T - 12}L116 ${T - 30}`, '#e8b23a', 3.5); }
    else if (k.fryzura === 'kucyk') { tyl = P(`M${100 + a - 14} ${T + 6}C190 ${T - 10} 186 96 170 118Q184 124 190 112Q188 152 154 160Q166 132 150 112Q140 80 ${100 + a - 24} ${T + 20}Z`, c) + L(`M${100 + a + 4} ${T + 12}Q176 66 164 108`, j, 3); przod = grzywka + E(100 + a - 8, T + 12, 7, 10, '#e8575f', 2.5, 'transform="rotate(35 ' + (100 + a - 8) + ' ' + (T + 12) + ')"'); }
    else { const du = k.fryzura === 'loki'; tyl = loki(luk(du ? 15 : 13, a + 8, du ? 66 : 50, du ? 100 : 86, Math.PI * (du ? .78 : .9), Math.PI * (du ? 1.44 : 1.2)), du ? 19 : 16); przod = loki(luk(7, a - 4, 30, T + 28, Math.PI * 1.04, Math.PI * .92), 12.5); }
    return { tyl, przod };
  }
  if (k.czapka) return { tyl: k.fryzura === 'loki' ? loki([...luk(4, a + 2, 30, 92, Math.PI * .72, Math.PI * .4), ...luk(4, a + 2, 30, 92, -Math.PI * .12, Math.PI * .4)], 11) : '', przod: skronie(16) + P(`M${100 - a - 4} ${T + 20}Q${100 - a + 22} ${T + 14} ${100 - a + 16} ${T + 36}L${100 - a - 2} 80ZM${100 + a + 4} ${T + 20}Q${100 + a - 22} ${T + 14} ${100 + a - 16} ${T + 36}L${100 + a + 2} 80Z`, c, 2.5) };
  if (k.fryzura === 'loki') przod = skronie(24) + loki([...luk(8, a, 34, T + 28, Math.PI * 1.02, Math.PI * .96), ...luk(4, a * .5, 14, T + 8, Math.PI, Math.PI)], 13);
  else if (k.fryzura === 'jezyk') { let d = `M${100 - a - 1} 96L${100 - a - 3} ${T + 32}`; for (let i = 0; i <= 10; i++) { const t = Math.PI * (1.13 + .74 * i / 10); d += `L${f(100 + Math.cos(t - .06) * (a + 7))} ${f(T + 40 + Math.sin(t - .06) * 46)}L${f(100 + Math.cos(t + .03) * (a + 1))} ${f(T + 40 + Math.sin(t + .03) * 40)}`; } przod = P(d + `L${100 + a + 1} 96Q${100 + a - 6} 62 ${100 + a - 16} ${T + 18}Q100 ${T + 8} ${100 - a + 16} ${T + 18}Q${100 - a + 6} 62 ${100 - a - 1} 96Z`, c, 2.8) + L(`M${100 - a + 16} ${T + 10}Q92 ${T - 1} 112 ${T + 3}`, j, 3); }
  else if (k.fryzura === 'czub') przod = skronie(18) + P(`M${100 - a + 4} ${T + 30}Q${100 - a - 4} ${T - 2} 86 ${T - 4}Q84 ${T - 26} 124 ${T - 28}Q112 ${T - 18} 134 ${T - 14}Q160 ${T - 2} ${100 + a - 4} ${T + 30}Q112 ${T + 6} ${100 - a + 4} ${T + 30}Z`, c) + L(`M84 ${T + 8}Q84 ${T - 16} 112 ${T - 20}M100 ${T + 6}Q104 ${T - 8} 128 ${T - 8}`, j, 3);
  else if (k.fryzura === 'zakola') przod = skronie(22) + P(`M88 ${T + 14}Q84 ${T - 8} 108 ${T - 6}Q102 ${T} 118 ${T}Q112 ${T + 6} 116 ${T + 14}Q102 ${T + 8} 88 ${T + 14}Z`, c, 2.5);
  else przod = P(`M${100 - a - 2} 100C${100 - a - 14} ${T - 6} 80 ${T - 16} 112 ${T - 10}Q${100 + a + 14} ${T - 6} ${100 + a + 2} 100L${100 + a - 6} 84Q${100 + a - 6} 58 ${100 + a - 18} ${T + 20}Q96 ${T + 24} 80 ${T + 8}Q${100 - a + 5} ${T + 28} ${100 - a + 6} 84Z`, c) + L(`M82 ${T}Q108 ${T - 8} ${100 + a - 10} ${T + 16}M${100 - a + 4} ${T + 26}Q${100 - a + 6} ${T + 8} 74 ${T + 2}`, j, 3);
  return { tyl, przod };
}

function czapka(k, g) {
  if (!k.czapka) return '';
  const c = k.czapkaK, cc = ciemniej(c, .3), j = jasniej(c, .3), a = g.a, T = g.gora;
  if (k.czapkaT === 'kaszkiet') {
    let s = P(`M${100 - a - 8} ${T + 26}C${100 - a - 24} ${T - 14} 70 ${T - 26} 116 ${T - 20}C${100 + a + 26} ${T - 14} ${100 + a + 20} ${T + 16} ${100 + a + 4} ${T + 28}Q100 ${T + 12} ${100 - a - 8} ${T + 26}Z`, c);
    for (let i = 0; i < 16; i++) s += L(`M${60 + i * 37 % 84} ${T - 12 + i * 11 % 24}l7 -3`, i % 2 ? cc : j, 1.6, 'opacity=".7"');
    return s + P(`M${100 - a + 2} ${T + 23}Q100 ${T + 6} ${100 + a - 2} ${T + 25}Q${100 + a + 4} ${T + 38} ${100 + a - 12} ${T + 36}Q100 ${T + 23} ${100 - a + 12} ${T + 34}Q${100 - a - 2} ${T + 36} ${100 - a + 2} ${T + 23}Z`, cc) + E(108, T - 19, 6, 3.5, cc, 2.5) + L(`M${100 - a} ${T + 6}Q70 ${T - 16} 108 ${T - 13}`, j, 3.5, 'opacity=".8"');
  }
  if (k.czapkaT === 'daszek') return P(`M${100 - a - 3} ${T + 26}C${100 - a - 4} ${T - 24} ${100 + a + 4} ${T - 24} ${100 + a + 3} ${T + 26}Q100 ${T + 14} ${100 - a - 3} ${T + 26}Z`, c) + P(`M80 ${T + 16}Q80 ${T - 8} 100 ${T - 8}T120 ${T + 16}Q100 ${T + 12} 80 ${T + 16}Z`, '#f4f1ea', 2.5) + gwiazdka(100, T + 4, 9) + P(`M${100 - a - 2} ${T + 25}Q100 ${T + 11} ${100 + a + 2} ${T + 25}Q${100 + a + 26} ${T + 34} ${100 + a + 10} ${T + 40}Q108 ${T + 25} ${100 - a - 2} ${T + 25}Z`, cc) + E(100, T - 11, 5, 3.5, cc, 2.5);
  if (k.czapkaT === 'beret') return P(`M${100 - a - 14} ${T + 20}C${100 - a - 22} ${T - 14} 84 ${T - 26} 120 ${T - 18}C${100 + a + 22} ${T - 10} ${100 + a + 12} ${T + 18} ${100 + a - 4} ${T + 22}Q100 ${T + 6} ${100 - a - 14} ${T + 20}Z`, c) + L(`M108 ${T - 20}q2 -10 10 -10`, O, 4) + L(`M${100 - a - 4} ${T + 4}Q68 ${T - 16} 102 ${T - 14}`, j, 4, 'opacity=".8"');
  let s = P(`M${100 - a - 4} ${T + 28}C${100 - a - 6} ${T - 28} ${100 + a + 6} ${T - 28} ${100 + a + 4} ${T + 28}Z`, c) + zlep([kolko(100, T - 20, 9), kolko(93, T - 16, 6), kolko(108, T - 17, 6), kolko(100, T - 27, 6)], '#f4f1ea');
  s += P(`M${100 - a - 6} ${T + 16}Q100 ${T + 2} ${100 + a + 6} ${T + 16}L${100 + a + 4} ${T + 32}Q100 ${T + 18} ${100 - a - 4} ${T + 32}Z`, cc);
  for (let i = -4; i <= 4; i++) s += L(`M${100 + i * a / 4.4} ${f(T + 11 + i * i * .65)}v10`, j, 2);
  return s;
}

// ---------- nos, zarost, okulary ----------
function nos(k, id) {
  const s = k.nosS, sk = mix(k.cera, '#d9554a', k.stary ? .25 : .14), X = x => f(100 + x * s), Y = y => f(100 + y * s);
  const d = {
    kartofel: `M${X(-5)} ${Y(-6)}C${X(-4)} ${Y(8)} ${X(-22)} ${Y(8)} ${X(-19)} ${Y(23)}C${X(-18)} ${Y(32)} ${X(-7)} ${Y(29)} ${X(-5)} ${Y(29)}Q${X(0)} ${Y(36)} ${X(8)} ${Y(29)}C${X(24)} ${Y(34)} ${X(24)} ${Y(10)} ${X(10)} ${Y(10)}Q${X(6)} ${Y(4)} ${X(6)} ${Y(-6)}`,
    hak: `M${X(-3)} ${Y(-8)}C${X(2)} ${Y(4)} ${X(24)} ${Y(16)} ${X(17)} ${Y(30)}Q${X(9)} ${Y(32)} ${X(6)} ${Y(29)}Q${X(1)} ${Y(42)} ${X(-7)} ${Y(29)}Q${X(-17)} ${Y(30)} ${X(-12)} ${Y(20)}Q${X(-6)} ${Y(14)} ${X(-6)} ${Y(-8)}`,
    szeroki: `M${X(-5)} ${Y(-4)}Q${X(-6)} ${Y(12)} ${X(-17)} ${Y(14)}C${X(-32)} ${Y(20)} ${X(-22)} ${Y(34)} ${X(-10)} ${Y(27)}Q${X(0)} ${Y(34)} ${X(10)} ${Y(27)}C${X(22)} ${Y(34)} ${X(32)} ${Y(20)} ${X(17)} ${Y(14)}Q${X(6)} ${Y(12)} ${X(5)} ${Y(-4)}`,
    dlugi: `M${X(-4)} ${Y(-8)}L${X(-7)} ${Y(20)}C${X(-18)} ${Y(22)} ${X(-12)} ${Y(36)} ${X(0)} ${Y(32)}C${X(14)} ${Y(38)} ${X(20)} ${Y(22)} ${X(8)} ${Y(19)}L${X(5)} ${Y(-8)}`,
    zadarty: `M${X(-3)} ${Y(0)}Q${X(-5)} ${Y(12)} ${X(-13)} ${Y(17)}C${X(-18)} ${Y(27)} ${X(-6)} ${Y(27)} ${X(-4)} ${Y(23)}Q${X(1)} ${Y(29)} ${X(6)} ${Y(23)}C${X(20)} ${Y(29)} ${X(20)} ${Y(11)} ${X(7)} ${Y(10)}Q${X(4)} ${Y(6)} ${X(4)} ${Y(0)}`,
    guzik: `M${X(-6)} ${Y(12)}C${X(-17)} ${Y(19)} ${X(-9)} ${Y(29)} ${X(0)} ${Y(25)}C${X(10)} ${Y(29)} ${X(18)} ${Y(18)} ${X(6)} ${Y(12)}`,
  }[k.nos];
  return `<path d="${d}Z" fill="url(#${id}nos)"/>` + L(d, O, 3) + E(100 + 4 * s, 100 + (k.nos === 'guzik' ? 17 : 18) * s, 4.5 * s, 3 * s, '#fff', 0, 'opacity=".55" transform="rotate(-25 ' + X(4) + ' ' + Y(18) + ')"')
    + (k.nos === 'guzik' ? '' : L(`M${X(-9)} ${Y(25)}q4 -3 6 1M${X(5)} ${Y(26)}q3 -4 7 -1`, ciemniej(sk, .55), 2.5));
}

function wasy(k) { // [lewa połówka, prawa] – osobno, żeby drgały
  const c = k.wlosy, j = jasniej(c, .3), y = 99 + 28 * k.nosS;
  return [-1, 1].map(s => {
    const X = x => f(100 + s * x), Y = v => f(y + v);
    const d = {
      sumiaste: `M${X(0)} ${Y(-2)}C${X(14)} ${Y(-10)} ${X(30)} ${Y(-2)} ${X(34)} ${Y(12)}Q${X(37)} ${Y(22)} ${X(40)} ${Y(26)}Q${X(26)} ${Y(26)} ${X(22)} ${Y(16)}Q${X(12)} ${Y(14)} ${X(0)} ${Y(8)}Z`,
      szczotka: `M${X(0)} ${Y(-4)}C${X(14)} ${Y(-9)} ${X(26)} ${Y(-2)} ${X(28)} ${Y(9)}L${X(23)} ${Y(8)}L${X(21)} ${Y(13)}L${X(16)} ${Y(9)}L${X(12)} ${Y(14)}L${X(8)} ${Y(9)}L${X(3)} ${Y(13)}L${X(0)} ${Y(9)}Z`,
      podkrecone: `M${X(0)} ${Y(-2)}C${X(12)} ${Y(-10)} ${X(22)} ${Y(4)} ${X(32)} ${Y(1)}Q${X(40)} ${Y(-2)} ${X(36)} ${Y(-10)}Q${X(48)} ${Y(-6)} ${X(44)} ${Y(5)}Q${X(34)} ${Y(20)} ${X(16)} ${Y(12)}Q${X(8)} ${Y(8)} ${X(0)} ${Y(8)}Z`,
    }[k.wasT];
    return `<g transform="translate(100 ${f(y)}) scale(.95 .86) translate(-100 ${f(-y)})">` + P(d, c, 2.8) + L(`M${X(5)} ${Y(-1)}Q${X(16)} ${Y(-5)} ${X(25)} ${Y(5)}`, j, 2.2) + L(`M${X(7)} ${Y(5)}Q${X(15)} ${Y(4)} ${X(20)} ${Y(8)}`, j, 1.6, 'opacity=".7"') + '</g>';
  });
}

function broda(k, g) {
  const c = k.wlosy, b = g.b, D = g.dol, j = jasniej(c, .3);
  let d = `M${100 - b - 1} 104Q${100 - b - 8} 140 ${100 - g.c - 4} ${D}`;
  for (let i = 0; i < 4; i++) { const x = 100 - g.c - 4 + i * (g.c + 4) / 2; d += `Q${f(x + 2)} ${D + 24 - Math.abs(i - 1.5) * 4} ${f(x + (g.c + 4) / 2)} ${D + 12 - Math.abs(i - 1) * 2}`; }
  d += `Q${100 + b + 8} 140 ${100 + b + 1} 104Q${100 + b - 10} 108 ${100 + b - 12} 128Q126 124 120 134Q100 126 80 134Q74 124 ${100 - b + 12} 128Q${100 - b + 10} 108 ${100 - b - 1} 104Z`;
  let s = P(d, c);
  for (let i = -3; i <= 3; i++) s += L(`M${100 + i * 12} ${D - 6 - i * i}q${i} 8 ${i * 2} ${11 - Math.abs(i)}`, j, 2, 'opacity=".75"');
  return s;
}

function okulary(k, id) {
  if (!k.okulary) return '';
  const x = k.rozstaw, t = k.okulT, c = k.kobieta ? '#b02a5b' : t === 'grube' ? '#2b1a17' : '#5b4a3a', sw = t === 'grube' ? 4.4 : 3;
  let s = '';
  for (const z of [-1, 1]) {
    const cx = 100 + z * (x + 1);
    const d = t === 'okragle' ? `M${cx - 18} 92a18 17 0 1 0 36 0a18 17 0 1 0 -36 0Z` : t === 'kocie' ? `M${cx - z * 18} 84Q${cx} 74 ${cx + z * 23} 74Q${cx + z * 21} 108 ${cx} 108Q${cx - z * 20} 106 ${cx - z * 18} 84Z` : `M${cx - 18} 80Q${cx} 75 ${cx + 18} 80Q${cx + 20} 108 ${cx + 10} 108H${cx - 10}Q${cx - 20} 108 ${cx - 18} 80Z`;
    s += `<path d="${d}" fill="#cfeaff" fill-opacity=".13" stroke="${O}" stroke-width="${sw + 1.4}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${sw - 1.2}"/>` + L(`M${cx - 11} 89l8 -9M${cx - 9} 95l3 -4`, '#fff', 2, 'opacity=".6"');
  }
  return s + L(`M${100 - x + 17} 87Q100 81 ${100 + x - 17} 87M${100 - x - 18} 88L${f(100 - k.a)} 92M${100 + x + 18} 88L${f(100 + k.a)} 92`, O, 2.4);
}

// ---------- miny ----------
// brwi: y, kąt (dodatni = ściągnięte w dół do środka), asym; oko: powieka górna, dolna, skala, źrenica; usta: szer, łuk, otwarcie
const M = {
  neutral: { by: 0, bk: 0, asym: 0, g: .12, d: 0, sk: 1, zr: 1, sz: 17, luk: 3, otw: 0 },
  radosc: { by: -6, bk: -6, asym: 0, g: .1, d: .62, sk: 1.03, zr: 1.12, sz: 24, luk: 11, otw: .6 },
  zlosc: { by: 6, bk: 22, asym: 0, g: .34, d: .12, sk: .97, zr: .8, sz: 20, luk: -8, otw: .28 },
  szok: { by: -13, bk: -10, asym: 0, g: 0, d: 0, sk: 1.22, zr: .55, sz: 11, luk: 0, otw: 1 },
  smutek: { by: 0, bk: -18, asym: 0, g: .36, d: 0, sk: 1, zr: 1.15, sz: 15, luk: -7, otw: 0 },
  chytry: { by: 1, bk: 12, asym: 7, g: .46, d: .2, sk: 1, zr: .9, sz: 19, luk: 8, otw: .08 },
  oszolomiony: { by: -4, bk: -14, asym: 5, g: .4, d: .1, sk: 1.05, zr: .6, sz: 16, luk: -2, otw: .35 },
};

let licznik = 0;
const SEANS = Math.random().toString(36).slice(2, 6);
const obs = typeof ResizeObserver === 'function' ? new ResizeObserver(wpisy => { for (const w of wpisy) w.target._start?.(); }) : null;

export function portret(wyglad = {}, opcje = {}) {
  const { mina = 'neutral', rozmiar = 200, ziarno, tlo } = opcje;
  const k = cechy(wyglad, ziarno), g = glowa(k.ksztalt), id = `pt${SEANS}${++licznik}_`, cera = k.cera;
  k.a = g.a;
  const skora = ciemniej(cera, .24), w = wlosy(k, g), rx = 12.5 * k.oczyS, ry = 12 * k.oczyS, brwiK = k.lysy && !k.wlosy ? '#4a3020' : ciemniej(k.wlosy, k.stary ? .05 : .2);
  const grad = `<radialGradient id="${id}cera" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${jasniej(cera, .34)}"/><stop offset=".55" stop-color="${cera}"/><stop offset="1" stop-color="${skora}"/></radialGradient>
<radialGradient id="${id}nos" cx=".42" cy=".55" r=".65"><stop offset="0" stop-color="${jasniej(mix(cera, '#e0584a', .2), .25)}"/><stop offset=".6" stop-color="${mix(cera, '#d9554a', k.stary ? .3 : .17)}"/><stop offset="1" stop-color="${mix(skora, '#b0403a', .3)}"/></radialGradient>
<radialGradient id="${id}rum"><stop offset="0" stop-color="#e8433f" stop-opacity=".55"/><stop offset="1" stop-color="#e8433f" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}cien" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#2a0f20" stop-opacity="0"/><stop offset="1" stop-color="#2a0f20" stop-opacity=".38"/></linearGradient>
<clipPath id="${id}gl"><path d="${g.d}"/></clipPath>
<clipPath id="${id}oL"><ellipse cx="${100 - k.rozstaw}" cy="92" rx="${f(rx)}" ry="${f(ry)}"/></clipPath><clipPath id="${id}oP"><ellipse cx="${100 + k.rozstaw}" cy="92" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;

  const ucho = z => { const x = 100 + z * (g.a + 4), s = k.uszy; return `<g transform="translate(${x} 100) scale(${f(z * s)} ${f(s)})">${P('M-6 -10C4 -24 20 -14 16 2C14 12 8 12 6 18C2 24 -8 18 -6 8Z', `url(#${id}cera)`)}${L('M1 -8C10 -12 13 -2 7 3Q3 5 4 10', ciemniej(cera, .4), 2.5)}${k.kobieta ? E(2, 22, 4, 4, '#ffd23f', 2) : ''}</g>`; };

  let twarz = ucho(-1) + ucho(1) + `<path d="${g.d}" fill="url(#${id}cera)"/><g clip-path="url(#${id}gl)">`
    + `<path d="M0 0H200V220H0Z" fill="url(#${id}cien)"/>` + E(100 - g.b + 18, 118, 17, 14, `url(#${id}rum)`, 0) + E(100 + g.b - 18, 118, 17, 14, `url(#${id}rum)`, 0)
    + `<g data-r="rumieniec" opacity="0"><path d="M0 0H200V220H0Z" fill="#e0342c" opacity=".26"/></g>`
    + (!k.broda && !k.kobieta ? E(100, g.dol - 14, g.c * .95, 26, '#4a3a55', 0, 'opacity=".13"') : '') + `</g>` + P(g.d, 'none', 3.4);
  // cienie pod oczami, piegi, zmarszczki
  twarz += E(100 - k.rozstaw, 92, rx + 4, ry + 4, ciemniej(cera, .2), 0, `opacity="${k.stary ? .4 : k.kobieta ? .08 : .2}"`) + E(100 + k.rozstaw, 92, rx + 4, ry + 4, ciemniej(cera, .2), 0, `opacity="${k.stary ? .4 : k.kobieta ? .08 : .2}"`);
  if (k.piegi) { const r = losowanie(hasz(id.length + cera + k.nos)); for (let i = 0; i < 16; i++) twarz += E(100 + (i % 2 ? 1 : -1) * (15 + r() * 22), 106 + r() * 13, 1 + r(), 1 + r() * .8, ciemniej(cera, .35), 0, 'opacity=".75"'); }
  if (k.stary) twarz += L(`M82 ${g.gora + 22}q18 -5 36 0M86 ${g.gora + 29}q14 -4 28 0M${100 - k.rozstaw - 17} 90l-7 -3M${100 - k.rozstaw - 17} 96l-7 2M${100 + k.rozstaw + 17} 90l7 -3M${100 + k.rozstaw + 17} 96l7 2M76 118q-8 10 -5 20M124 118q8 10 5 20`, ciemniej(cera, .34), 2, 'opacity=".8"');
  else if (!k.broda) twarz += L(`M94 ${g.dol - 8}q6 3 12 0`, ciemniej(cera, .28), 2);

  // oczy
  const oko = (z, s) => { const cx = 100 + z * k.rozstaw; return `<g data-r="oko${s}" data-cx="${cx}">${E(cx, 92, rx, ry, '#fdfbf4', 0)}<g clip-path="url(#${id}o${s})">${E(cx, 92 - ry, rx, ry * .55, '#6a6a90', 0, 'opacity=".2"')}<g data-r="teczowka${s}"><g data-r="zrenica${s}">${E(cx, 93, 6.6, 6.8, k.oczy, 1.6)}${E(cx, 93, 3.4, 3.6, '#120a0a', 0)}${E(cx - 2.2, 90.3, 2.1, 2.1, '#fff', 0)}${E(cx + 2.4, 95.5, 1, 1, '#fff', 0)}</g></g><path data-r="gora${s}" fill="${mix(cera, skora, .35)}" stroke="${O}" stroke-width="2.6"/><path data-r="dol${s}" fill="${cera}" stroke="${O}" stroke-width="1.8"/></g>${E(cx, 92, rx, ry, 'none', 2.8)}`
    + (k.kobieta ? L(`M${cx + z * rx * .75} ${f(92 - ry * .7)}l${z * 6} -4M${cx + z * rx * .97} ${f(92 - ry * .25)}l${z * 7} -1M${cx + z * rx * .35} ${f(92 - ry * .95)}l${z * 3} -5`, O, 2.4) : '') + '</g>'; };
  twarz += oko(-1, 'L') + oko(1, 'P');
  const brew = s => { const h = k.brwiG, cx = 100 + (s === 'L' ? -1 : 1) * k.rozstaw; const z = s === 'L' ? 1 : -1; return `<g data-r="brew${s}" data-cx="${cx}">${P(`M${cx - 14 * z} 75Q${cx - 2 * z} ${70 - h} ${cx + 13 * z} ${76 - h * .5}Q${cx + 15 * z} 78 ${cx + 12 * z} ${f(76 + h * .4)}Q${cx} ${f(72 - h * .2)} ${cx - 14 * z} 75Z`, brwiK, 2)}</g>`; };

  // usta (kształt liczony w klatce), zarost, nos
  const usta = `<g><path data-r="usta" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><clipPath id="${id}um"><path data-r="ustaClip"/></clipPath><g clip-path="url(#${id}um)"><path data-r="zeby" fill="#fffdf2" stroke="${O}" stroke-width="1.5"/><path data-r="jezyk" fill="#e2606a"/></g><path data-r="ustaKontur" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path data-r="kaciki" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const [wl, wp] = k.wasy ? wasy(k) : ['', ''];
  const warga = k.kobieta ? `<path data-r="warga" fill="none" stroke="#c23b55" stroke-width="3.6" stroke-linecap="round"/>` : '';
  twarz += (k.broda ? broda(k, g) : '') + usta + warga + `<g data-r="wasL">${wl}</g><g data-r="wasP">${wp}</g>` + nos(k, id);
  twarz += w.przod + (k.czapka && k.czapkaT !== 'kaszkiet' ? `<g transform="translate(0 -5)">${czapka(k, g)}</g>` : czapka(k, g)) + okulary(k, id) + brew('L') + brew('P');

  const efekty = `<g data-r="eRadosc">${gwiazdka(22, 60, 13)}${gwiazdka(178, 44, 10)}${gwiazdka(172, 122, 7)}</g>
<g data-r="eZlosc">${L('M160 40q8 3 9 12M180 34q-7 5 -6 14M186 58q-9 -2 -14 4M164 66q6 -6 4 -13', '#d3232b', 4.5)}${zlep([kolko(24, 52, 9), kolko(36, 46, 8), kolko(15, 44, 6)], '#eef1f6')}</g>
<g data-r="eSzok">${P('M160 62C160 62 148 80 150 87C152 98 170 97 171 86C172 78 160 62 160 62Z', '#86cdf5', 2.8)}${E(156, 85, 3, 5, '#fff', 0)}${P('M34 76C34 76 26 88 28 93C30 100 41 99 42 92C42 86 34 76 34 76Z', '#86cdf5', 2.5)}${L('M22 40L34 50M40 22L46 36M178 40L166 50', O, 4)}</g>
<g data-r="eSmutek">${P('M70 106C70 106 62 118 64 123C66 130 76 129 77 122C77 116 70 106 70 106Z', '#86cdf5', 2.2)}</g>
<g data-r="eOszol">${[0, 1, 2, 3].map(i => `<g data-r="gw${i}">${gwiazdka(0, 0, 10, i % 2 ? '#fff0a0' : '#ffd23f')}</g>`).join('')}</g>`;

  const medal = tlo ? E(100, 110, 98, 106, tlo, 4) + E(84, 86, 70, 70, '#fff', 0, 'opacity=".14"') : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="100%" height="100%" style="overflow:hidden;display:block"><defs>${grad}</defs>${medal}
<g ${tlo ? `clip-path="url(#${id}med)"` : ''}><g data-r="tors">${P('M80 130Q84 160 76 168Q100 184 124 168Q116 160 120 130Z', skora)}${E(100, 160, 22, 10, '#3a1420', 0, 'opacity=".25"')}${ubranie(k, id)}</g></g>
<g transform="translate(100 112) scale(.93) translate(-100 -108)"><g data-r="glowa">${w.tyl}${twarz}</g></g>${efekty}</svg>`;

  const el = document.createElement('span');
  el.className = 'portret';
  el.style.cssText = `display:inline-block;width:${rozmiar}px;height:${rozmiar * 1.1}px;line-height:0;vertical-align:bottom`;
  el.innerHTML = tlo ? svg.replace('<defs>', `<defs><clipPath id="${id}med"><ellipse cx="100" cy="110" rx="96" ry="104"/></clipPath>`) : svg;
  const R = {};
  for (const n of el.querySelectorAll('[data-r]')) R[n.dataset.r] = n;
  const pop = new Map();
  const set = (n, a, v) => { let m = pop.get(n); if (!m) pop.set(n, m = {}); if (m[a] !== v) { m[a] = v; n.setAttribute(a, v); } };

  const los = losowanie(hasz(id));
  const st = { nazwa: 'neutral', m: { ...M.neutral }, t: 0, mowa: 0, mowaCel: 0, mowaT: 0, mrug: 1 + los() * 3, wzrok: [0, 0], cel: [0, 0], wzrokT: 0, drg: 2 + los() * 4, idzie: false, ost: 0 };

  function rysuj(dt) {
    const t = st.t, m = st.m, c = M[st.nazwa], a = dt ? Math.min(1, dt * 12) : 1;
    for (const n in m) m[n] += (c[n] - m[n]) * a;
    if (performance.now() - st.mowaT > 180) st.mowaCel = 0;
    st.mowa += (st.mowaCel - st.mowa) * (dt ? Math.min(1, dt * 25) : 1);
    // oddech i ruch głowy
    const odd = Math.sin(t * 1.9), drz = st.nazwa === 'zlosc' ? Math.sin(t * 38) * .9 : 0;
    set(R.tors, 'transform', `translate(0 ${f(odd * 1.2)})`);
    set(R.glowa, 'transform', `translate(${f(drz)} ${f(odd * 1.6 - st.mowa * 2 - (st.nazwa === 'szok' ? 4 : 0))}) rotate(${f(Math.sin(t * .7) * 1.4 + (st.nazwa === 'oszolomiony' ? Math.sin(t * 3) * 5 : st.nazwa === 'smutek' ? 4 : st.nazwa === 'chytry' ? -4 : 0))} 100 150)`);
    // mruganie i wzrok
    if (dt) {
      st.mrug -= dt; if (st.mrug < -.16) st.mrug = los() < .15 ? .15 : 1.6 + los() * 3.5;
      st.wzrokT -= dt; if (st.wzrokT < 0) { st.wzrokT = .6 + los() * 2.4; st.cel = los() < .4 ? [0, 0] : [los() * 7 - 3.5, los() * 4 - 2]; }
      for (const i of [0, 1]) st.wzrok[i] += (st.cel[i] - st.wzrok[i]) * Math.min(1, dt * 14);
    }
    const mr = st.mrug < 0 ? 1 - Math.abs(st.mrug + .08) / .08 : 0;
    for (const s of ['L', 'P']) {
      const cx = +R['oko' + s].dataset.cx, z = s === 'L' ? -1 : 1, W = rx + 3;
      set(R['oko' + s], 'transform', `translate(${cx} 92) scale(${f(m.sk * 100) / 100}) translate(${-cx} -92)`);
      const wir = st.nazwa === 'oszolomiony' ? [Math.cos(t * 7 * z) * 4, Math.sin(t * 7 * z) * 4] : st.wzrok;
      set(R['teczowka' + s], 'transform', `translate(${f(wir[0])} ${f(wir[1])})`);
      set(R['zrenica' + s], 'transform', `translate(${cx} 93) scale(${Math.round(m.zr * 100) / 100}) translate(${-cx} -93)`);
      const gl = Math.min(1.02, m.g + (s === 'P' && st.nazwa === 'chytry' ? -.14 : 0) + mr), y = 92 - ry + gl * ry * 2 - m.d * mr * 4, sk = Math.max(-5, Math.min(7, m.bk * .28)) * -z;
      set(R['gora' + s], 'd', `M${cx - W} ${f(y - sk - ry * 2 - 8)}H${cx + W}V${f(y + sk)}Q${cx} ${f(y + 4 - gl * 2)} ${cx - W} ${f(y - sk)}Z`);
      const yd = 92 + ry - m.d * ry * 1.5;
      set(R['dol' + s], 'd', `M${cx - W} ${f(yd + 5)}Q${cx} ${f(yd - 6 * m.d - 1)} ${cx + W} ${f(yd + 5)}V${f(92 + ry + 8)}H${cx - W}Z`);
      const bx = +R['brew' + s].dataset.cx, asym = s === 'P' ? m.asym : -m.asym * .3;
      set(R['brew' + s], 'transform', `translate(0 ${f(m.by - asym + (k.okulary ? -5 : 0) - st.mowa * 2.5 + (1 - m.sk) * 8)}) rotate(${f(-z * m.bk)} ${bx} 74)`);
    }
    // usta
    const otw = Math.max(m.otw, st.mowa * (.75 + .25 * Math.sin(t * 23))), sz = m.sz * (1 - st.mowa * .15) * (k.kobieta ? .92 : 1);
    const uy = Math.min(g.dol - (k.wasy ? 13 : 20), 100 + 30 * k.nosS + (k.wasy ? 18 : 8)), xs = f(100 - sz), xe = f(100 + sz), yk = f(uy - m.luk * .5), H = otw * 22;
    const gy = uy + m.luk * .45 - (st.nazwa === 'szok' ? 8 : otw * 2), dy = uy + m.luk * .9 + H;
    const d = st.nazwa === 'szok' && st.mowa < .05 ? `M${xs} ${uy + 4}C${xs} ${uy - 9} ${xe} ${uy - 9} ${xe} ${uy + 4}C${xe} ${uy + 24} ${xs} ${uy + 24} ${xs} ${uy + 4}Z`
      : `M${xs} ${yk}Q100 ${f(gy + (otw > .05 ? 0 : m.luk * .5))} ${xe} ${yk}${otw > .05 ? `C${f(100 + sz * .7)} ${f(dy + 2)} ${f(100 - sz * .7)} ${f(dy + 2)} ${xs} ${yk}Z` : ''}`;
    const otwarte = d.endsWith('Z');
    set(R.usta, 'd', d); set(R.usta, 'fill', otwarte ? '#6a1420' : 'none');
    set(R.ustaClip, 'd', otwarte ? d : 'M0 0'); set(R.ustaKontur, 'd', otwarte ? d : 'M0 0');
    const zg = st.nazwa === 'zlosc' && st.mowa < .1;
    set(R.zeby, 'd', !otwarte ? 'M0 0' : zg ? `M${xs} ${uy - 6}H${xe}V${uy + 16}H${xs}ZM${xs} ${f(uy + 2)}H${xe}M92 ${uy - 6}v22M100 ${uy - 6}v22M108 ${uy - 6}v22` : `M${xs} ${uy - 14}H${xe}V${f(Math.max(yk, gy) + 1)}Q100 ${f(gy + 9)} ${xs} ${f(Math.max(yk, gy) + 1)}ZM100 ${uy - 8}V${f(gy + 4)}`);
    set(R.jezyk, 'd', otwarte && !zg && otw > .25 ? `M${f(100 - sz * .65)} ${f(dy + 4)}Q${f(100 - sz * .3)} ${f(dy - H * .5)} 101 ${f(dy - H * .28)}Q${f(100 + sz * .4)} ${f(dy - H * .55)} ${f(100 + sz * .65)} ${f(dy + 4)}Z` : 'M0 0');
    set(R.kaciki, 'd', `M${f(100 - sz - 3)} ${f(yk - 3 * Math.sign(m.luk))}l5 ${f(5 * Math.sign(m.luk))}M${f(100 + sz + 3)} ${f(yk - 3 * Math.sign(m.luk))}l-5 ${f(5 * Math.sign(m.luk))}`);
    if (R.warga) set(R.warga, 'd', otwarte ? 'M0 0' : `M${f(100 - sz * .6)} ${f(uy + m.luk * .25 + 3.5)}Q100 ${f(uy + m.luk * .7 + 5)} ${f(100 + sz * .6)} ${f(uy + m.luk * .25 + 3.5)}`);
    // wąsy: nerwowe drgnięcia + ruch przy mówieniu
    if (dt) { st.drg -= dt; if (st.drg < -.45) st.drg = 2.5 + los() * 5; }
    const dr = (st.drg < 0 ? Math.sin(st.drg * 42) * 4 : 0) + st.mowa * Math.sin(t * 19) * 4 + (st.nazwa === 'radosc' ? -5 : st.nazwa === 'smutek' ? 6 : 0);
    const wy = f(100 + 30 * k.nosS);
    set(R.wasL, 'transform', `translate(0 ${f(-st.mowa * 2)}) rotate(${f(-dr)} 100 ${wy})`);
    set(R.wasP, 'transform', `translate(0 ${f(-st.mowa * 2)}) rotate(${f(dr)} 100 ${wy})`);
    // efekty min
    set(R.rumieniec, 'opacity', st.nazwa === 'zlosc' ? 1 : 0);
    for (const [n, e] of [['radosc', R.eRadosc], ['zlosc', R.eZlosc], ['szok', R.eSzok], ['smutek', R.eSmutek], ['oszolomiony', R.eOszol]]) set(e, 'display', st.nazwa === n ? 'inline' : 'none');
    if (st.nazwa === 'radosc') set(R.eRadosc, 'opacity', f(.75 + .25 * Math.sin(t * 7)));
    if (st.nazwa === 'szok') set(R.eSzok, 'transform', `translate(0 ${f((t * 9) % 8)})`);
    if (st.nazwa === 'smutek') set(R.eSmutek, 'transform', `translate(0 ${f((t * 14) % 26)})`);
    if (st.nazwa === 'oszolomiony') for (let i = 0; i < 4; i++) { const q = t * 3 + i * Math.PI / 2; set(R['gw' + i], 'transform', `translate(${f(100 + Math.cos(q) * 66)} ${f((k.czapka ? 23 : 30) + Math.sin(q) * 12)})`); }
  }

  // pętla żyje tylko, gdy element jest w dokumencie; ResizeObserver budzi ją po wstawieniu
  function klatka(teraz) {
    if (!el.isConnected) { st.idzie = false; return; }
    const dt = Math.min(.1, (teraz - st.ost) / 1000);
    if (dt >= .03) { st.ost = teraz; st.t += dt; rysuj(dt); }
    requestAnimationFrame(klatka);
  }
  el._start = () => { if (st.idzie || !el.isConnected) return; st.idzie = true; st.ost = performance.now(); requestAnimationFrame(klatka); };
  obs?.observe(el);
  el.mina = nazwa => { st.nazwa = M[nazwa] ? nazwa : 'neutral'; rysuj(st.idzie ? .001 : 0); el._start(); return el; };
  el.mow = (p = 0) => { st.mowaCel = Math.max(0, Math.min(1, +p || 0)); st.mowaT = performance.now(); el._start(); };
  st.t = los() * 10;
  el.mina(mina);
  return el;
}

// ---------- ikony 24×24 ----------
const s = (d, fill = 'none', sw = 1.6) => P(d, fill, sw);
const c = (x, y, r, fill, sw = 1.6) => E(x, y, r, r, fill, sw);
const l = (d, kolor = O, sw = 1.8) => L(d, kolor, sw);
const gruba = (d, kolor, sw) => l(d, O, sw + 2.6) + l(d, kolor, sw); // kreska z obrysem
const [ST, ZL, CZ, NB, ZI, KR, BR] = ['#c6ced8', '#ffc533', '#e5484d', '#4f9be8', '#55b96a', '#fff4dc', '#a9713f'];

const IKONY = {
  klucz: () => s('M14.5 2.5a6 6 0 0 0-5.3 8.3L3 17a2.1 2.1 0 0 0 0 3l1 1a2.1 2.1 0 0 0 3 0l6.2-6.2A6 6 0 0 0 21.4 7l-3.6 3.4-3.3-.9-.9-3.3L17 2.8a6 6 0 0 0-2.5-.3z', ST) + c(5, 19, 1, O, 0),
  kolo: () => c(12, 12, 10, '#3d3a42') + c(12, 12, 6, ST) + l('M12 6.5v11M6.5 12h11M8 8l8 8M16 8l-8 8', O, 1.2) + c(12, 12, 2.2, ZL),
  silnik: () => s('M7 8h8l3 3h1V9h3v10h-3v-2h-1l-3 3H8l-3-3H4v-2H2v-5h2v3h1V8z', '#8fa0b3') + gruba('M8 4.5h6M11 5v3', ST, 1.6) + s('M12.5 9.5L9 14h2.5l-1 4 4-5h-2.5z', ZL, 1.2),
  olej: () => s('M3 10h11v10H3z', CZ) + s('M5 10V6h6v4', 'none', 1.8) + s('M14 12l7-5 1.5 1.5-8.5 9z', CZ) + s('M20.5 12.5s-2 2.6-2 4a2 2 0 0 0 4 0c0-1.4-2-4-2-4z', ZL, 1.4) + l('M6 14h5', KR),
  pompka: () => gruba('M9 8V3M5.5 3h7', ST, 1.6) + s('M6 8h6v12H6z', NB) + s('M3 20h12v2.5H3z', '#3d3a42') + gruba('M12 18q9 3 8-6-1-4 1-6', ZL, 1.4) + l('M8 10v7', KR, 1.4),
  mlotek: () => gruba('M11 10l-7.5 10', BR, 3) + s('M7 5l4-3q6 0 10 6l1 4-2.5 1-2.5-4-2 1.5-2 2z', ST),
  wycieraczka: () => s('M2 11q10-9 20 0l-4 8q-6-4-12 0z', '#bfe3ff') + gruba('M12 20L6 7', ST, 1.2) + l('M3.5 9l6-3', O, 3) + c(12, 20, 2, ZL) + l('M13 9q3 0 5 2', '#fff', 1.6),
  tarcza: () => c(12, 12, 10, ST) + c(12, 12, 4, '#8b95a3') + [0, 1, 2, 3, 4].map(i => c(f(12 + Math.cos(i * 1.257 + .3) * 7), f(12 + Math.sin(i * 1.257 + .3) * 7), .9, O, 0)).join('') + s('M14 2.3a10 10 0 0 1 7.7 7.700l-4.2 1a6 6 0 0 0-4.500-4.500z', CZ),
  amortyzator: () => gruba('M12 3v18', ST, 3) + c(12, 3.5, 2.2, ST) + c(12, 20.5, 2.2, ST) + gruba('M7 7.500l10 2-10 2 10 2-10 2 10 2', CZ, 1.4),
  bateria: () => s('M5 6V3.500h4V6M15 6V3.500h4V6', '#8b95a3') + s('M2.500 6h19v14h-19z', ZI) + l('M5.500 12h4M7.500 10v4M14.500 12h4', KR, 2) + l('M4 17h16', O, 1.2),
  chlodnica: () => s('M3 6h18v13H3z', ST) + s('M7 3.500h4V6H7zM14 19h4v2.500h-4z', '#8b95a3') + l('M6.500 8v9M9.300 8v9M12 8v9M14.800 8v9M17.500 8v9', O, 1.2) + s('M19 2s-2 2.500-2 3.800a2 2 0 0 0 4 0C21 4.500 19 2 19 2z', NB, 1.3),
  lakier: () => s('M7 9h9l1 2v11H6V11z', NB) + s('M8.500 5h6v4h-6z', ST) + s('M10 2.500h3V5h-3z', CZ) + c(19, 4, 1, NB, 1) + c(21.500, 7, 1, NB, 1) + c(21.500, 2, .8, NB, 1) + s('M7 13h9v5H7z', KR, 1.2),
  kasa: () => s('M2 7l16-3 1.500 6', ZI) + s('M2 8h20v12H2z', ZI) + c(12, 14, 3.500, ZL) + l('M5 11v0M19 17v0', O, 2.5) + l('M12 12.500v3', O, 1.4),
  gwiazda: () => s('M12 2l3 6.500 7 .8-5.200 4.800 1.500 7L12 17.500 5.700 21.100l1.500-7L2 9.300l7-.8z', ZL) + l('M9.500 9l1.500-3', '#fff', 1.4),
  kalendarz: () => s('M3 5h18v16H3z', KR) + s('M3 5h18v5H3z', CZ) + gruba('M7.500 3v4M16.500 3v4', ST, 1.2) + l('M7 13.500h2M11 13.500h2M15 13.500h2M7 17.500h2M11 17.500h2', O, 2.2),
  flaga: () => gruba('M4 3v19', ST, 1.2) + s('M5 3.500q4-2 8 0t8 0v11q-4 2-8 0t-8 0z', KR) + [[5, 3.500], [13, 4], [9, 7.200], [17, 7.800], [5, 10.800], [13, 11.200]].map(([x, y]) => `<path d="M${x} ${y}h4v3.600h-4z" fill="${O}"/>`).join(''),
  mapa: () => s('M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z', KR) + s('M8 3l8 3v15l-8-3z', '#bfe0a8') + l('M4 15q4-6 7-2t6-3', CZ, 1.6) + s('M17 5.500a3 3 0 0 1 3 3c0 2-3 5-3 5s-3-3-3-5a3 3 0 0 1 3-3z', CZ, 1.3) + c(17, 8.500, 1, KR, 0),
  sklep: () => s('M4 10h16v11H4z', KR) + s('M2 9l2.500-6h15L22 9z', CZ) + s('M2 9a2.500 2.500 0 0 0 5 0 2.500 2.500 0 0 0 5 0 2.500 2.500 0 0 0 5 0 2.500 2.500 0 0 0 5 0z', CZ) + s('M7 14h4v7H7z', BR) + s('M13.500 14h4v3.500h-4z', NB),
  garaz: () => s('M2 10l10-7 10 7v11H2z', CZ) + s('M5 11h14v10H5z', ST) + l('M5 14h14M5 17.500h14', O, 1.3) + c(12, 8, 1.600, ZL, 1.2),
  ludzie: () => c(16.500, 8, 3.200, '#eeb08a') + s('M12 20q0-8 4.500-8t5.500 8z', ZI) + c(8.500, 8.500, 4, '#f7c39c') + s('M2 21q0-8 6.500-8t6.500 8z', NB) + l('M4.800 7q2-4 7.500-1', BR, 2.4),
  gazeta: () => s('M2 4h16v16H4a2 2 0 0 1-2-2z', KR) + s('M18 8h4v10a2 2 0 0 1-4 0z', ST) + l('M5 7.500h10', O, 2.6) + s('M5 11h5v5H5z', NB, 1.2) + l('M12.500 11.500h3M12.500 15.500h3M5 18h10', O, 1.2),
  bomba: () => c(10.500, 14, 7.500, '#4a4654') + s('M13.500 6l3.500-1.500 2.500 4-3 2z', '#6d6878') + l('M18.500 6q0-4 3-3', BR, 1.8) + s('M21 1l.700 1.800 1.800.700-1.800.700L21 6l-.700-1.800-1.800-.700 1.800-.700z', ZL, 1) + l('M7 11.500q1.500-2 3.500-2', '#fff', 1.8),
  dom: () => s('M5 11h14v10H5z', KR) + s('M2 11.500L12 3l10 8.500z', CZ) + s('M10 15h4v6h-4z', BR) + s('M16 4h3v4.500l-3-2.500z', CZ, 1.3),
  ustawienia: () => `<g transform="translate(12 12) scale(.9) translate(-12 -12)">${s('M10 1.500h4l.6 3 2 .9 2.600-1.700 2.800 2.800-1.700 2.600.9 2 2.800.6v4l-2.800.6-.9 2 1.700 2.600-2.800 2.800-2.600-1.700-2 .9-.6 2.600h-4l-.6-2.600-2-.9-2.600 1.700L2 18.900l1.700-2.600-.9-2-2.300-.6v-4l2.300-.6.9-2L2 4.500l2.800-2.800 2.6 1.700 2-.9z', ST)}</g>` + c(12, 12, 3.600, ZL),
  pelny: () => gruba('M3 8.500V3h5.500M15.500 3H21v5.500M21 15.500V21h-5.500M8.500 21H3v-5.500', ZL, 2) + s('M8.500 8.500h7v7h-7z', NB),
  wstecz: () => s('M11 3L2 11l9 8v-4.500q7-1 10 6.500 1-13-10-13.500z', ZL),
  zamek: () => gruba('M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11', ST, 2.2) + s('M4 10.500h16V22H4z', ZL) + c(12, 15, 1.800, O, 0) + l('M12 15.500v3.500', O, 2),
  trofeum: () => gruba('M6.500 5H3q0 6 5 7M17.500 5H21q0 6-5 7', ZL, 1.2) + s('M6 3h12v6q-1 6-6 6T6 9z', ZL) + s('M10 15h4l.5 3.500h-5z', ZL) + s('M7 18.500h10V22H7z', BR) + l('M9 6v3', '#fff', 1.8),
  policja: () => s('M5 17q0-11 7-11t7 11z', NB) + s('M12 6q7 0 7 11h-7z', CZ) + s('M3 17h18v4H3z', '#3d3a42') + l('M12 1v2.500M3.500 5L5.500 7M20.500 5l-2 2M1.500 12h2.200M22.500 12h-2.200', ZL, 2) + l('M8 14q0-4 2-5', '#fff', 1.6),
  tasma: () => s('M12 20.500h10v-4h-7', '#aab3bf') + c(11, 11.500, 9.500, '#aab3bf') + c(11, 11.500, 4.200, BR) + c(11, 11.500, 2.200, KR, 1.2) + l('M5 8q2-3.500 6-3.800', '#fff', 1.6),
  zegar: () => c(12, 13, 9.500, ZL) + c(12, 13, 7, KR, 1.3) + l('M12 8.500V13l3.500 2') + gruba('M9.500 2h5', ST, 1.2) + l('M19 4.500l1.500 1.500'),
  waga: () => gruba('M12 4v16M7 21h10', ST, 1.6) + gruba('M4 7l16-2', ZL, 1.4) + l('M4 7l-2.500 7M4 7l2.500 7M20 5l-2.500 7M20 5l2.500 7', O, 1.1) + s('M1 14h7q-.500 3.500-3.500 3.500T1 14zM16 12h7q-.500 3.500-3.500 3.500T16 12z', ZL, 1.4) + c(12, 4, 1.600, CZ, 1.2),
  nitro: () => s('M7 8q0-3 3-3h4q3 0 3 3v13q-5 2-10 0z', NB) + s('M10 2h4v3h-4z', ST) + s('M13 8.500L9 14.500h2.700L10.500 19l4.500-6.500h-2.800z', ZL, 1.2) + l('M19 9q3 2 1 5M21 6q3 3 2 7', CZ, 1.6),
  kamera: () => s('M2 7h13v12H2z', '#4a4654') + s('M15 11l7-4v12l-7-4z', ST) + c(6, 5, 2.500, ST, 1.3) + c(12, 5, 2.500, ST, 1.3) + c(8.500, 13, 3.200, NB) + c(5, 9.500, .9, CZ, 0),
  lusterko: () => gruba('M15 14l5 7', '#4a4654', 2.4) + s('M2 7q1-4 9-4t11 4q0 8-9 9-10 0-11-9z', CZ) + s('M4.500 7.500q1-2.500 7-2.500t8 2.500q-1 5.500-7 6.500-7 0-8-6.500z', '#bfe3ff', 1.3) + l('M7 9l3-2.500M8.500 11.500l5-4', '#fff', 1.6),
  gra: () => s('M6 7h12q5 0 5 9 0 4-3 4-2 0-4-4H8q-2 4-4 4-3 0-3-4 0-9 5-9z', '#8a6fd6') + l('M5 11.500h5M7.500 9v5', KR, 2) + c(16, 10, 1.300, ZL, 1) + c(18.500, 13, 1.300, CZ, 1),
  plus: () => c(12, 12, 10, ZI) + gruba('M12 7v10M7 12h10', KR, 2.4),
  minus: () => c(12, 12, 10, ZL) + gruba('M7 12h10', KR, 2.4),
  ok: () => c(12, 12, 10, ZI) + gruba('M7 12.500l3.500 3.500L17 8.500', KR, 2.4),
  nie: () => c(12, 12, 10, CZ) + gruba('M8 8l8 8M16 8l-8 8', KR, 2.4),
};
export const IKONY_NAZWY = Object.keys(IKONY);

export function ikona(nazwa) {
  const rys = IKONY[nazwa] ? IKONY[nazwa]() : c(12, 12, 10, ST) + l('M9 9q0-3 3-3t3 3q0 2-3 3v2M12 17.500v0', O, 2.4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" class="ikona" aria-hidden="true">${rys}</svg>`;
}
