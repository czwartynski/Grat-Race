// Ekrany stałych klientów, finału sezonu i większych zdarzeń dnia. Metody dopisywane do klasy Ui (ui.js).
import * as g from './gra.js';
import * as HI from './historie.js';
import * as FI from './final.js';
import * as UT from './utrudnienia.js';
import * as KON from './kontrakty.js';
import * as ST from './start.js';
import { wCzesciach } from './odbudowa.js';
import { GRY } from './minigry.js';
import './minigry5.js';
import { D } from './dzwiek.js';
import { mow, cisza } from './glosy.js';
import { ikona } from './ikony.js';
const { T, zl } = g, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), K3 = ['klakson', 'chomik', 'majowy'], cisz = () => window.bezZdarzen && !window.zDodatkami;
const serca = s => { const n = Math.max(0, Math.min(5, s)); return `<span class="se" aria-label="Sympatia ${n} z 5">${'♥'.repeat(n)}<i>${'♥'.repeat(5 - n)}</i></span>`; };
export const DODATKI = {
  /* --- stali klienci --- */
  hist_(z) { const h = z.hist && HI.karta(z); return h ? `<p class="hi">${ikona('gwiazda')} ${esc(h.n)}, część ${h.nr} z ${h.z}</p>` : ''; },
  async histWst(z) {
    const h = HI.karta(z), K = T.KLIENCI[z.k]; if (!h) return; if (cisz()) return this.mowi({ g: K.g, t: h.W.t }, K.wyglad, K.imie); mow(K.g, h.W.t); const P = !z.hq && h.W.pyt;
    const o = await this.okno(`<div class="karta ry">${this.por(K.wyglad, K.imie, 128, h.s > 1 ? 'radosc' : 'neutral')}<div><small class="hi">${esc(h.n)}, część ${h.nr} z ${h.z}</small><h1>${esc(K.imie)}</h1>${serca(h.s)}<p>„${esc(h.W.t)}”</p></div></div>${h.nr === 1 ? `<p class="us">${esc(h.opis)}</p>` : ''}${P ? `<p>${esc(P.q)}</p><div class="wyb">${P.o.map((q, i) => `<button data-o="${i}">${esc(q.n)}${q.kasa ? `<small>rachunek ${q.kasa > 0 ? '+' : '−'}${zl(Math.abs(q.kasa))}</small>` : ''}</button>`).join('')}</div>` : '<button class="gl" data-o="ok">Bierzemy się do roboty</button>'}`, 'histo'); cisza();
    if (P && o !== 'ok') { const w = HI.wybierz(z, +o); this.mowi({ g: K.g, t: w.odp }, K.wyglad, K.imie, w.s > 0 ? 'radosc' : w.s < 0 ? 'smutek' : 'neutral'); this.info(w.s > 0 ? `${K.imie} to zapamięta` : w.s < 0 ? `${K.imie} też to zapamięta` : 'Życie toczy się dalej'); this.rys(); }
  },
  async epilog(e) {
    const H = HI.HISTORIE[e.id], K = T.KLIENCI.find(k => k.imie === H.k); if (cisz()) return; mow(K.g, e.t); D.fx(e.kon > 0 ? 'sukces' : 'klik');
    await this.okno(`<div class="karta ry">${this.por(K.wyglad, K.imie, 132, e.zad ? 'radosc' : 'smutek')}<div><small class="hi">${esc(H.n)}${e.kon ? ', zakończenie' : `, część ${e.nr} z ${H.W.length}`}</small><h1>${esc(K.imie)}</h1><p>„${esc(e.t)}”</p></div></div>${e.kon ? `<p class="fin">${esc(e.fin)}</p><p class="bil">${e.nag.map((t, i) => esc(i ? t[0].toLowerCase() + t.slice(1) : t)).join(', ')}</p>` : '<p class="us">Ciąg dalszy za kilka dni.</p>'}<button class="gl" data-o="1">${e.kon > 0 ? 'Piękna historia' : 'Do następnego razu'}</button>`, 'histo'); this.rys();
  },
  /* --- wielki finał --- */
  final_() {
    const n = FI.dni(); if (n > 3) return ''; const F = FI.stan(), d = n <= 0; return `<div class="karta fina">${ikona('trofeum')}<div><h3>Wielki finał sezonu nr ${F.nr}</h3><p>${d ? (F.r ? `Za Tobą rundy: ${F.r} z 3. Masz ${F.pkt[0]} pkt.` : 'Dziś! Trio już się kłóci o krzesła. Trzy rundy, pięć warsztatów, jedna Złota Rura.') : `Już za ${n} ${n === 1 ? 'dzień' : 'dni'}. Trzy rundy: ucho, ręce i gaz. Przygotuj auto do wyścigu.`}</p>${d ? `<button class="gl" data-a="final" ${g.G.godz > 19 ? 'disabled' : ''}>${F.r ? 'Gramy dalej' : 'Wchodzimy na scenę'}</button>${g.G.godz > 19 ? '<small>Na dziś za późno, trio już śpi. Jutro też można.</small>' : ''}` : ''}</div></div>`;
  },
  finTab(L, ost) { return `<ol class="tab">${L.map(q => `<li class="${q.i ? '' : 'ja'}"><span>${esc(q.n)}</span><b>${q.p}${ost ? `<small> +${ost[q.i]}</small>` : ''}</b></li>`).join('')}</ol>`; },
  finTrio(k, i, m) { const q = k === 'runda' ? FI.RUNDY[i].kto : i, p = KON.TRIO[q]; mow(K3[q], FI.T[k][i]); return `<div class="karta ry">${this.por(p.wyglad, p.imie, 120, m || 'radosc')}<div><b>${esc(p.imie)}</b><p>„${esc(FI.T[k][i])}”</p></div></div>`; },
  async a_final() {
    if (this.zajete || !FI.dzis() || g.G.godz > 19) return; const F = FI.stan();
    if (!F.r) for (const i of [0, 1, 2]) { await this.okno(`<h1>Wielki finał</h1>${this.finTrio('start', i, ['radosc', 'szok', 'neutral'][i])}<button class="gl" data-o="1">${i < 2 ? 'Dalej' : 'Zaczynamy'}</button>`, 'wyn'); cisza(); }
    while (F.r < 2) {
      const r = F.r, R = FI.RUNDY[r]; await this.okno(`<h1>Runda ${r + 1}: ${R.n}</h1><p>${R.opis}</p>${this.finTrio('runda', r)}<button class="gl" data-o="1">Gotowe, gramy</button>`, 'wyn'); cisza();
      let p; if (r === 0) p = await this.ucho(); else { this.zajete = true; const gr = FI.GRA[Math.random() * FI.GRA.length | 0]; let j = null; try { j = await GRY[gr](this.rod, {}, {}); } finally { this.zajete = false; } p = (j || 0) * 10; }
      const w = FI.runda(p), i = Math.random() * 3 | 0; D.fx(p > 5 ? 'sukces' : 'klik'); await this.okno(`<h1>Po rundzie ${r + 1}</h1>${this.finTab(FI.tabela(), w)}${this.finTrio('po', i)}<button class="gl" data-o="1">${r ? 'Przed nami wyścig' : 'Następna runda'}</button>`, 'wyn'); cisza();
    }
    this.rys(); const a = g.autoG(), zle = ST.milczy(a) ? 'Silnik jeszcze milczy. Uruchom go albo zmień auto.' : wCzesciach(a) ? 'To auto leży w częściach. Wybierz inne.' : a.kola.some(k => !k.jest) ? 'Brakuje koła. Trio to zauważyło.' : null, o = await this.okno(`<h1>Runda 3: ${FI.RUNDY[2].n}</h1><p>${FI.RUNDY[2].opis}</p><p>Jedziesz: <b>${esc(g.nazwaAuta(a))}</b></p>${zle ? `<p class="uw">${zle}</p>` : ''}${this.finTrio('runda', 2)}<div class="rzad"><button class="gl" data-o="1" ${zle ? 'disabled' : ''}>Na start</button><button data-o="">Jeszcze nie</button></div>`, 'wyn'); cisza(); if (!o) return; const w = FI.wyscig(); this.ak.wyscig(w, g.stawka(w));
  },
  /* runda pierwsza: pięć objawów, cztery odpowiedzi, dwanaście sekund */
  async ucho() {
    let p = 0; const Q = FI.pytania(); for (let i = 0; i < Q.length; i++) { const q = Q[i], M = KON.TRIO[2], t0 = performance.now(), MAX = window.szybkieUcho || 14; let zeg; const o = await new Promise(ok => { const w = this.okno(`<h1>Ucho Majowego</h1><p class="us">Pytanie ${i + 1} z ${Q.length}, punkty: ${p}</p><p class="ob">„${esc(q.t)}”</p><div class="wyb">${q.odp.map((x, j) => `<button data-o="${j}">${esc(x.n)}</button>`).join('')}</div><i class="pas ucz"><b style="width:100%"></b></i>`, 'wyn ucho'), d = this.rod.lastElementChild; zeg = setInterval(() => { const v = 1 - (performance.now() - t0) / 1000 / MAX; d.querySelector('.ucz b').style.width = Math.max(0, v) * 100 + '%'; if (v <= 0) { d.remove(); ok(-1); } }, 100); w.then(ok); }); clearInterval(zeg);
      const dob = o !== -1 && q.odp[+o].k === q.co; if (dob) p += 2; D.fx(dob ? 'sukces' : 'porazka', { sila: .5 }); await this.okno(`<h1>${dob ? 'Dobrze!' : o === -1 ? 'Herbata dopita' : 'Pudło'}</h1><p>${dob ? 'Majowy stawia ptaszka w zeszycie.' : 'Majowy wzdycha i pokazuje palcem.'} To była usterka: <b>${esc(q.odp.find(x => x.k === q.co).n.toLowerCase())}</b>.</p><button class="gl" data-o="1">Dalej</button>`, 'wyn'); } return p;
  },
  async finWynik(w, x, o) {
    const f = o.fin, k = f.m === 1 ? 'wygr' : f.m < 4 ? 'podium' : 'slabo'; D.fx(f.m === 1 ? 'sukces' : 'klik'); await this.okno(`<h1>${f.m === 1 ? 'Złota Rura jest Twoja!' : `Wielki finał: ${f.m}. miejsce`}</h1>${this.finTab(f.L)}<p class="bil">Nagroda: <b>${zl(f.nag)}</b></p><button class="gl" data-o="1">Co na to trio?</button>`, 'wyn');
    for (const i of [0, 1, 2]) { await this.okno(`<h1>${f.m === 1 ? 'Dekoracja' : 'Po finale'}</h1>${f.m === 1 ? `<div class="rura">${ikona('trofeum')}</div>` : ''}${this.finTrio(k, i, k === 'slabo' ? 'smutek' : 'radosc')}<button class="gl" data-o="1">${i < 2 ? 'Dalej' : 'Do warsztatu'}</button>`, 'wyn'); cisza(); }
  },
  /* --- większe zdarzenia dnia --- */
  utr_() {
    const G = g.G; if (UT.jest('prad')) return `<div class="karta utr"><div><h3>Nie ma prądu</h3><p>Każda robota trwa o połowę dłużej.</p><div class="rzad"><button data-a="prad:bez">Szukaj bezpiecznika</button><button data-a="prad:agr" ${g.stac(90) ? '' : 'disabled'}>Agregat sąsiada, ${zl(90)}</button></div></div></div>`;
    if (UT.jest('live')) return `<div class="karta utr live"><div><h3><i></i> Na żywo</h3><p>Oddaj jedno auto. Zostało ${String(Math.max(0, Math.round((G.utr.do - G.dzien * 24 - G.godz) * 10) / 10)).replace('.', ',')} h.</p></div></div>`; return '';
  },
  async a_prad(k) { if (this.zajete || !UT.jest('prad')) return; if (k === 'agr') { if (!g.stac(90)) return; g.kasa(-90, 'Agregat od sąsiada'); UT.koniec(); D.fx('sukces'); this.mietek(UT.T.prad_ok); return this.rys(); } this.zajete = true; let j = null; try { j = await GRY.bezpieczniki(this.rod); } finally { this.zajete = false; } if (j === null) return this.rys(); g.czasPracy(.25); if (j > .5) { UT.koniec(); this.mietek(UT.T.prad_ok); } else this.mietek(UT.T.prad_zle); this.rys(); },
  async utrudnienie(id) {
    if (this.zajete || this.rod.querySelector('.okno,.kanapa,.foto')) { setTimeout(() => this.el && this.utrudnienie(id), 4000); return; } const U = UT.UTR[id], G = g.G, tr = K3.indexOf(U.kto), wy = tr >= 0 ? KON.TRIO[tr].wyglad : id === 'kontrola' ? { okulary: true, wasy: true, wlosy: '#6d6a63' } : { wasy: true, czapka: true, stary: true, wlosy: '#9a958c' }, im = tr >= 0 ? KON.TRIO[tr].imie : U.imie || 'Pan Mietek', T_ = UT.T, m = t => this.mietek(t);
    const B = { prad: [['bez', 'Szukaj bezpiecznika', 'minigra'], ['agr', 'Pożycz agregat', '−' + zl(90), !g.stac(90)], ['lat', 'Robimy przy latarce', 'robota dłuższa o połowę']], azor: [['kop', 'Szukaj na podwórku', 'minigra'], ['kup', 'Kup nową dziesiątkę', '−' + zl(60), !g.stac(60)]], kontrola: [['pokaz', 'Pokaż wszystko', 'jak jest, tak jest'], ['kawa', 'Najpierw kawa i sernik', '−' + zl(40), !g.stac(40)], ['schowaj', 'Azor, siad na taśmie!', 'może się uda']], dach: [['wiadro', 'Łap za wiadro', 'minigra'], ['dekarz', 'Wezwij dekarza', '−' + zl(180), !g.stac(180)]], live: [['tak', 'Wchodzimy!', 'jedno auto w trzy godziny'], ['nie', 'Nie dziś, mam smar na nosie', '']], kawa: [['napraw', 'Napraw ekspres', 'minigra'], ['nowy', 'Kup nowy', '−' + zl(240), !g.stac(240)], ['herbata', 'Od dziś pijemy herbatę', 'morale trochę spadnie']] }[id];
    mow(U.kto, U.t); D.fx(id === 'prad' ? 'wystrzal' : 'trabka', { sila: .35 }); if (id === 'prad') this.ak.garaz()?.mrok(true); const o = await this.okno(`<div class="karta ry">${this.por(wy, im, 128, id === 'live' ? 'radosc' : id === 'kontrola' ? 'neutral' : 'szok')}<div><h1>${U.n}</h1><p>${esc(im)}: „${esc(U.t)}”</p></div></div><p>${U.opis}</p><div class="wyb">${B.map(([k, n, s, b]) => `<button data-o="${k}" ${b ? 'disabled' : ''}>${n}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`); cisza(); if (!this.el) return;
    const gra = async n => { this.zajete = true; try { return await GRY[n](this.rod, {}, {}); } finally { this.zajete = false; } };
    if (id === 'prad') { if (o === 'lat') { m(T_.prad_lat); return this.rys(); } return this.a_prad(o); }
    if (id === 'azor') { const j = o === 'kop' ? await gra('dziesiatka') : null; if (j > .4) { m(T_.azor_ok); g.czasPracy(.25); } else { g.kasa(-60, 'Nowa dziesiątka'); m(T_.azor_zle); } }
    if (id === 'dach') { if (o === 'dekarz') { g.kasa(-180, 'Dekarz'); m(T_.dach_ok); } else { const j = await gra('wiadro') || 0; if (j > .6) { m(T_.dach_ok); UT.morale(.05); } else { const c = Math.round((1 - j) * 260 / 10) * 10; g.kasa(-c, 'Zalane narzędzia'); this.info(`Zalane narzędzia: ${zl(-c)}`); m(T_.dach_zle); } } }
    if (id === 'kawa') { if (o === 'nowy') { g.kasa(-240, 'Nowy ekspres'); UT.morale(.1); m(T_.kawa_ok); } else if (o === 'napraw') { const j = await gra('kable') || 0; UT.morale(j > .5 ? .12 : -.06); m(j > .5 ? T_.kawa_ok : T_.kawa_zle); } else { UT.morale(-.05); m(T_.kawa_zle); } }
    if (id === 'live') { if (o === 'tak') { UT.zacznijLive(); this.info('Na żywo! Jedno auto w trzy godziny.'); } }
    if (id === 'kontrola') { if (o === 'kawa') g.kasa(-40, 'Kawa i sernik'); const P = UT.protokol(o); mow('starszy', P.t); D.fx(P.zle ? 'porazka' : 'sukces'); await this.okno(`<div class="karta ry">${this.por(wy, im, 110, P.zle ? 'zlosc' : 'radosc')}<div><h1>${P.zle ? 'Protokół z uwagami' : 'Dyplom porządku'}</h1><p>„${esc(P.t)}”</p></div></div><ul class="prot">${P.P.map(p => `<li class="${p.ok ? 'ok' : 'zle'}"><b>${esc(p.n)}</b> ${esc(p.t)}</li>`).join('')}</ul><p class="bil">${P.zle ? `Kara: <b>${zl(-P.kara)}</b>` : `Nagroda: <b>${zl(P.nag)}</b>`}</p><button class="gl" data-o="1">Do widzenia</button>`); cisza(); }
    g.zapisz(); this.rys();
  },
  /* woła rys(): zaległe epilogi, wynik wejścia na żywo i walkower */
  dodatki_() {
    if (!this.el || this.zajete || this.rod.querySelector('.okno,.kanapa,.foto')) return; const G = g.G, e = G.losyE; if (e) { G.losyE = null; g.zapisz(); return this.epilog(e); }
    if (G.finW) { G.finW = 0; const i = Math.random() * 3 | 0, p = KON.TRIO[i]; this.info('Finał sezonu odbył się bez nas'); return this.mowi({ g: K3[i], t: FI.T.walk[i] }, p.wyglad, p.imie, 'smutek'); }
    const l = UT.sprawdzLive(); if (l) { const i = Math.random() * 3 | 0, p = KON.TRIO[i]; D.fx(l.ok ? 'sukces' : 'porazka'); this.info(l.ok ? `Wejście na żywo udane: ${zl(l.kasa)}` : 'Czas antenowy minął'); this.mowi({ g: K3[i], t: UT.T[l.ok ? 'live_ok' : 'live_zle'][i] }, p.wyglad, p.imie, l.ok ? 'radosc' : 'smutek'); this.rys(); }
  },
  a_foto() { this.ak.foto(); },
};
