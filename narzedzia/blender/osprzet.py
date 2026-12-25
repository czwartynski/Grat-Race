# Osprzęt wspólny dla wszystkich aut: wnętrza lamp, lusterka, klamki, wnętrze, podwozie, komora silnika. Wymiary bierze z danych auta i z pola F.
import numpy as np
from rdzen import *
from nadwozie import M

class Sonda:
    """szuka powierzchni nadwozia wzdłuż osi"""
    def __init__(s, F, D): s.F, s.L, s.W, s.H = F, D['L'], D['W'], D['H']
    def _b(s, f, a, b):
        for _ in range(3): t = np.linspace(a, b, 90); w = s.F(A([f(q) for q in t])) < 0; i = int(np.argmax(w)) if w.any() else 89; a, b = t[max(0, i - 1)], t[i]
        return float(b)
    def Xp(s, x, y): return s._b(lambda t: (x, y, t), -.05, 1.6)
    def Xt(s, x, y): return s._b(lambda t: (x, y, t), s.L + .05, s.L - 1.6)
    def xb(s, y, X): return s._b(lambda t: (t, y, X), s.W / 2 + .1, 0.)
    def yg(s, x, X): return s._b(lambda t: (x, t, X), s.H + .1, .2)
    def n(s, *p): return s.F.norm(A([p], float))[0]

def rantOdb(S, x, y, r): return max(S.Xp(x + r * np.cos(a), y + r * np.sin(a)) for a in np.linspace(0, 6.28, 9)) + .010

def dodaj(D, F, cz, l):
    S = Sonda(F, D); q = [.55, .18, .16][l]; UST['seg'] = [2, 0, 0][l]; sg = lambda n: max(6, int(n * q)); W, L, H, R, ra, aF, aR = D['W'], D['L'], D['H'], D['R'], D['ra'], D['fo'], D['fo'] + D['wb']; w2 = W / 2; wn = D['wnetrze']; o = D.get('osprzet', {}); T = D['track'] / 2
    K, k2 = cz('kad'); rs, rc = cz('res'); wp, wc = cz('wn')
    # --- lampy przednie: reflektory paraboliczne z pierścieniem, żarnikiem i osłoną
    if l < 2:
        for x, y, r, ro in D['lampaP']['odb']:
            X = rantOdb(S, x, y, r); os_ = A([.0, 0, 1.]); po = A([x, y, X]); m = M['odblS'] if ro != 'kier' else M['kJL']
            toczone(K, m, [(r * 1.0, -.002), (r * .97, .004), (r * .86, r * .28), (r * .66, r * .55), (r * .38, r * .74), (r * .14, r * .82), (0, r * .83)][::-1], po, os_, max(10, sg(32)), 60)
            toczone(K, M['chrom'], [(r * .985, -.001), (r * 1.0, -.005), (r * 1.06, -.006), (r * 1.11, -.002), (r * 1.13, .01), (r * 1.13, r * .9)], po, os_, max(10, sg(32)), 50)
            if ro != 'kier': bryla4(K, M['swP'], (r * .3, r * .3, r * .22), po + os_ * r * .42, seg=(sg(16), sg(12)), e1=1, e2=1)
            else: bryla4(K, M['kJL'], (r * .34, r * .34, r * .4), po + os_ * r * .4, seg=(sg(12), sg(8)), e1=1, e2=1)
            if ro == 'soczewka': toczone(K, M['polysk'], [(r * .62, .0), (r * .58, r * .06), (r * .42, r * .0), (0, -r * .16)][::-1], po + os_ * r * .3, os_, max(8, sg(24)), 60)
    # światła przeciwmgielne
    for x, y, r in o.get('mgla', []):
        X = S.Xp(x, y) + .024; po = A([x, y, X]); Z = cz('zderzakP')[0]; toczone(Z, M['chrom'], [(r * 1.0, 0), (r * 1.08, -.006), (r * 1.14, 0), (r * 1.14, .02)], po, (0.12, 0, 1), sg(26)); toczone(Z, M['odbl'], [(0, -.006), (r * .5, -.005), (r, 0)], po, (.12, 0, 1), sg(26), 60)
    # --- lusterko i klamki
    if 'lusterko' in o and l < 3:
        X, y = o['lusterko']; x = S.xb(y - .02, X); m = M[o.get('lusterkoM', 'lak')]; Z = cz('drzwiP')[0]; s = o.get('lusterkoS', (.108, .072, .062)); c = A([x + .035 + s[0], y + .035, X]); Rl = obrot(0, -.12, 0)
        ks = lambda P: P * np.stack([1 - .12 * np.clip(P[..., 0] / s[0], -1, 1), 1 - .10 * np.clip(P[..., 0] / s[0], -1, 1), np.where(P[..., 2] > 0, .42, 1.15) * 1.], -1); bryla4(Z, m, s, c, Rl, .55, .62, (sg(32), sg(20)), ks)
        z = s[2] * .42; bryla4(Z, M['czern'], (s[0] * .9, s[1] * .86, .006), c + A([-.003, 0, z - .004]), Rl, .5, .6, (sg(26), 6)); bryla4(Z, M['lustro'], (s[0] * .85, s[1] * .8, .005), c + A([-.003, 0, z + .0]), Rl, .5, .6, (sg(26), 6))
        rura(Z, M['plast'], [(x - .012, y - .02, X + .005), (x + .03, y - .012, X), (x + .075, y + .0, X)], .021, sg(8), sg(10), True)
    for n, X, y in o.get('klamki', []):
        if l > 1: continue
        x = S.xb(y, X); nn = S.n(x, y, X); Z = cz(n)[0]; m = M[o.get('klamkiM', 'lak')]; dl = .088; P = [(x - .012, y, X - dl), (x + .004, y + .001, X - dl * .82), (x + .017, y + .002, X - dl * .4), (x + .018, y + .002, X + dl * .4), (x + .006, y + .001, X + dl * .86), (x - .012, y, X + dl)]
        E = Bryly(); rura(E, m, P, .0105, sg(18), sg(10)); d = E.dane(); V = d[0].copy(); V[:, 1] = y + (V[:, 1] - y) * 1.35; Z.dodaj(V, d[1], d[3], m); walec(Z, M['stal'], (S.xb(y, X + dl + .022) - .003, y, X + dl + .022), (S.xb(y, X + dl + .022) + .0015, y, X + dl + .022), .008, sg(12))
    # --- relingi, antena, plakietki, wycieraczka tylna, ramki tablic
    if 'relingi' in o:
        x, X0, X1, h = o['relingi']; P = []; 
        for i, t in enumerate(np.linspace(0, 1, 15)): X = X0 + (X1 - X0) * t; P.append((x - .02 * abs(2 * t - 1) ** 3, S.yg(x, X) + h * min(1, (.5 - abs(t - .5)) * 14) ** .5 + .004, X))
        E = Bryly(); rura(E, M['plast'], P, .013, sg(30), sg(9), True); d = E.dane(); K.dodaj(d[0], d[1], d[3], M[o.get('relingiM', 'plast')])
        for t in (.06, .5, .94): X = X0 + (X1 - X0) * t; bryla4(K, M['plast'], (.012, h * .55, .035), (x - .004, S.yg(x, X) + h * .4, X), e1=.4, e2=.6, seg=(sg(14), sg(8)))
    if 'antena' in o and l < 2: X = o['antena']; y = S.yg(0, X); toczone(k2, M['plast'], [(.0, .4), (.0022, .4), (.0032, .05), (.007, .04), (.012, .012), (.018, 0)][::-1], (0, y, X), (0, 1, .55 if X > L / 2 else .35), sg(10))
    if l < 2:
        for n, x, y, st, a, b in o.get('plakietki', []):
            X = S.Xp(x, y) if st < 0 else S.Xt(x, y); nn = S.n(x, y, X); ph = np.arcsin(np.clip(nn[1], -1, 1)); th = np.arctan2(nn[0], nn[2]); Rn = obrot(0, th, 0) @ obrot(-ph, 0, 0); bryla4(cz(n + '_x')[1], M['chrom'], (a, b, .006), A([x, y, X]) + nn * .002, Rn, .35, .7 if a / b < 2 else .25, (sg(28), 7))
        for n, q_ in (('zderzakP', D['tabP']), (D['tabT'][3], D['tabT'])): pudlo(cz((n or 'kad') + '_x')[1], M['plast'], .535, .128, .012, (0, q_[0], q_[1] + (.0085 if n == 'zderzakP' else -.0085)), obrot(q_[2] * (1 if n == 'zderzakP' else 1), 0, 0), .004, 1)
        if 'wycT' in o: X0, y0, dl = o['wycT']; Z = cz('klapa')[1]; walec(Z, M['plast'], (0, y0, X0 - .02), (0, y0, X0 + .035), .021, sg(16), .016); g = lambda x, dy=0: (x, y0 + .03 + dy + .02 * abs(x), S.Xt(x, y0 + .03 + dy + .02 * abs(x)) + .016); rura(Z, M['plast'], [(0, y0, X0 + .03), (dl * .3, y0 + .02, g(dl * .3)[2] + .012), g(dl * .55)], .0065, sg(10), 6, True); rura(Z, M['guma'], [g(x) for x in np.linspace(.02, dl, 6)], .006, sg(12), 5, True)
        if 'stop3' in o: x, y, X = o['stop3']; bryla4(cz(o.get('stop3cz', 'klapa'))[1], M['swT'], (x, .011, .012), (0, y, X), e1=.4, e2=.3, seg=(sg(24), 7))
    # wydech
    wy = o.get('wydech', (-.5, .27)); X = S.Xt(abs(wy[0]), .34); toczone(rc, M['alu'] if l < 1 else M['stal'], [(.022, .1), (.022, -.0), (.025, -.003), (.027, .0), (.027, .12)], (wy[0], wy[1], X - .03 + .0), (0, .06, -1), sg(20)); walec(rc, M['czern'], (wy[0], wy[1], X - .09), (wy[0], wy[1], X - .088), .0225, sg(12))
    if l < 2: walec(rc, M['rura'], (wy[0], wy[1] + .02, X - .62), (wy[0], wy[1] + .015, X - .2), .085, sg(18)); rura(rc, M['rura'], [(wy[0], wy[1] + .01, X - .62), (wy[0] * .3, .2, aR - .5), (0, .19, L * .5), (0, .2, aF + .6), (.05, .28, aF + .2)], .025, sg(26), sg(8)); rura(rc, M['rura'], [(wy[0], wy[1] + .015, X - .22), (wy[0], wy[1], X - .05)], .023, 4, sg(10))
    # --- nadkola: walec wykładziny z wewnętrzną ścianką; belki, wahacze, amortyzatory
    for ax, prz in ((aF, 1), (aR, 0)):
        xi = T - .20; a = np.linspace(-.3, np.pi + .3, sg(34)); X_, Y_ = ax + (ra + .014) * np.cos(a), R + (ra + .014) * np.sin(a); xz = [S.xb(min(max(y, D['dol'][1][1] + .06), S.yg(.5, X) - .1), X) - .012 for X, y in zip(X_, Y_)]
        P = [[(x, y, X) for X, y in zip(X_, Y_)] if np.isscalar(x) else [(c, y, X) for c, X, y in zip(x, X_, Y_)] for x in (xi, (xi + T) / 2, xz)]; V, t = krata(P); wstaw(rs, V, t, M['nadk'], kat=60)
        V = [(xi, R, ax)] + P[0]; t = [(0, i, i + 1) for i in range(1, len(a))]; wstaw(rs, V, t, M['nadk'])
        if l < 2:
            walec(rs, M['czern'], (T - .19, R - .02, ax), (T - .09, R - .02, ax), .045, sg(12)); rura(rs, M['stal'], [(T - .1, R - .07, ax), (.35, R - .09, ax - .02), (.2, R - .06, ax - .06)], .022, 6, 6); walec(rs, M['stal'], (T - .13, R - .03, ax + .01), (T - .17, R + .30, ax + .03), .022, sg(10))
            t = np.linspace(0, 1, 26); l or rura(rs, M['czern'], np.stack([T - .15 - .02 * t + .055 * np.cos(t * 34), R + .08 + .2 * t, ax + .015 + .055 * np.sin(t * 34)], 1), .0065, len(t) - 1, 4)
    # --- spód, progi, belki zderzaków
    yd = D['dol'][2][1]; pudlo(rc, M['czern'], 1.34, .05, aR - aF - 2 * ra - .06, (0, yd + .045, (aF + aR) / 2), None, .01, 1); pudlo(rc, M['czern'], 2 * (T - .21), .05, L - .62, (0, yd + .06, L / 2 + .02), None, .01, 1)
    X0, X1 = aF + ra + .03, aR - ra - .03; pudlo(rs, M['lak'], .13, .12, X1 - X0, (S.xb(yd + .12, 2.) - .105, yd + .085, (X0 + X1) / 2), None, .02, 1); pudlo(wp, M['wn'], .05, .17, X1 - X0 + .1, (S.xb(yd + .12, 2.) - .195, yd + .10, (X0 + X1) / 2), None, .015, 1)
    if l < 2:
        for e, Z in ((1, 'p'), (-1, 't')): f = S.Xp if e > 0 else S.Xt; P = [(x, .5, f(abs(x), .5) + e * .085) for x in np.linspace(-.62, .62, 9)]; rura(rc, M['alu'], P, .04, sg(16), 8, True)
        pudlo(rc, M['czern'], .9, .16, .5, (0, .29, aR - .12), None, .05, 2)
    # --- komora silnika
    Xs = D['p'][1][0]; komora = not D.get('tylny')
    if komora and l < 2:
        ym = lambda x, X: S.yg(x, X) - .055; xi = min(.66, T - .1); n = sg(8); Xa = np.linspace(o.get('Xbl', .62), Xs + .02, n); V, t = krata([[(xi, .3, X), (xi, ym(xi, X) - .06, X), (xi + .03, ym(xi, X) - .015, X), (xi + .09, ym(xi + .09, X) - .01, X)] for X in Xa]); wstaw(rs, V, t, M['lak'], kat=45)
        V, t = krata([[(x, .28, Xs + .03), (x, S.yg(x, Xs - .04) - .05, Xs + .03)] for x in np.linspace(-.68, .68, 9)]); wstaw(rc, V, t, M['lak']); pudlo(rc, M['czern'], 1.1, .34, .02, (0, .66, Xs + .01), None, .008, 1)
        pudlo(rc, M['czern'], .64, .34, .035, (0, .44, .19), None, .01, 1); yp_ = S.yg(0, .30) - .085; pudlo(rc, M['czern'], 2 * D['lampaP']['p'][0][1] - .01, .05, .06, (0, yp_, .28), None, .012, 1)
        for i in range(sg(10)): pudlo(rc, M['alu'], .60, .006, .012, (0, .29 + i * .31 / sg(10), .168), None, .001, 0)
        for s in (-1, 1): toczone(rc, M['czern'], [(0, .03), (.045, .028), (.075, .012), (.08, .0), (.10, -.004)][::-1], (s * (T - .2), min(ym(T - .2, aF) - .035, .84), aF + .03), (0, 1, 0), sg(24)); 
        # akumulator, zbiorniczki, filtr z dolotem, serwo, bezpieczniki, węże
        yb = ym(.42, .55); pudlo(rc, M['czern'], .18, .17, .25, (.47, yb - .13, .60), None, .008, 1); pudlo(rc, M['plast'], .184, .03, .254, (.47, yb - .04, .60), None, .008, 1); walec(rc, M['czerw'], (.42, yb - .03, .52), (.42, yb - .012, .52), .011, 10); walec(rc, M['stal'], (.52, yb - .03, .52), (.52, yb - .012, .52), .011, 10); rura(rc, M['czerw'], [(.42, yb - .015, .52), (.36, yb - .02, .5), (.25, yb - .1, .56)], .008, sg(12), 6)
        bryla4(rc, M['butelka'], (.075, .085, .085), (-.5, ym(.5, .85) - .12, .86), e1=.5, e2=.5, seg=(sg(24), sg(14))); walec(rc, M['niebieski'], (-.5, ym(.5, .85) - .045, .86), (-.5, ym(.5, .85) - .012, .86), .026, sg(16)); rura(rc, M['guma'], [(-.45, ym(.5, .85) - .1, .8), (-.3, ym(.3, .7) - .1, .62), (-.12, ym(.1, .4) - .1, .28)], .017, sg(18), sg(8))
        pudlo(rc, M['plast'], .2, .14, .26, (-.47, ym(.47, .5) - .12, .50), None, .025, 2); rura(rc, M['plast'], [(-.4, ym(.4, .5) - .1, .42), (-.3, ym(.3, .35) - .08, .33), (-.12, ym(.1, .33) - .07, .32)], .03, sg(16), sg(10)); walec(rc, M['czern'], (.36, ym(.36, Xs - .1) - .12, Xs + .02), (.36, ym(.36, Xs - .1) - .12, Xs - .09), .115, sg(24)); walec(rc, M['alu'], (.36, ym(.36, Xs - .1) - .12, Xs - .09), (.36, ym(.36, Xs - .1) - .12, Xs - .2), .025, sg(12)); pudlo(rc, M['butelka'], .1, .05, .07, (.36, ym(.36, Xs - .1) - .07, Xs - .16), None, .015, 2)
        if o.get('kule'):
            for s in (-1, 1): bryla4(rc, M['zielony'], (.058, .058, .058), (s * (T - .2), ym(T - .2, aF) - .055, aF + .03), e1=1, e2=1, seg=(sg(18), sg(11)))
            bryla4(rc, M['zielony'], (.05, .05, .05), (.2, ym(.2, .4) - .13, .36), e1=1, e2=1, seg=(sg(20), sg(12)))
    # --- wnętrze
    yp, xs, xt, xd, yk, sz = wn['yp'], wn['xs'], wn['xt'], wn['xd'], wn['yd'], wn['sz']; hx = sz * .56; Xk = wn.get('Xk', L - .35); f1, f2 = M['tkan'], M['tkan2']
    pudlo(wc, M['wn'], 2 * (w2 - .13), .03, xt + .5 - xd + .25, (0, yp - .02, (xd - .25 + xt + .5) / 2), None, .005, 1); pudlo(wc, M['wn'], .24, .16, xt - xd - .1, (0, yp + .06, (xd + xt) / 2 - .05), None, .04, 2)
    def fotel(B, x, X, s, sw, glowy):
        c = (sg(24), sg(12)); e = dict(e1=.42, e2=.3); po = lambda X, y: (x, yp + y, X); wys = .30
        bryla4(B, f1, (sw, .085, .26 * s), po(X, .19), obrot(-.13), seg=c, **e); bryla4(B, f2, (sw * .62, .07, .23 * s), po(X, .222), obrot(-.13), seg=c, **e)
        b = A([0, .2, X + .3 * s]); Rb = obrot(.27); d = lambda y, z=0: A([x, yp + .22, X + .235 * s]) + A([0, y * np.cos(.27) , y * np.sin(.27) + z])
        prze = lambda P: P * np.stack([1 - .16 * kl(P[..., 1] / wys, -.4, 1) ** 2, 1 + 0 * P[..., 1], 1 + 0 * P[..., 1]], -1)
        bryla4(B, f1, (sw, wys, .07), d(.29), Rb, .4, .35, c, prze); bryla4(B, f2, (sw * .6, wys * .88, .055), d(.29, -.026), Rb, .4, .35, c, prze)
        if glowy == [0]:
            for s_ in (-1, 1): bryla4(B, f1, (.045, wys * .8, .06), d(.25, -.045) + A([s_ * sw * .84, 0, 0]), Rb @ obrot(0, -s_ * .3), .7, .7, (sg(14), sg(12))); bryla4(B, f1, (.045, .05, .22 * s), po(X, .245) + A([s_ * sw * .84, 0, 0]), obrot(-.13), .8, .6, (sg(14), sg(10)))
        for g in glowy:
            bryla4(B, f1, (.125, .082, .046), d(.665, -.012) + A([g, 0, 0]), Rb, .55, .6, (sg(24), sg(14)))
            if l < 1: [walec(B, M['stal'], d(.55) + A([g + e_, 0, 0]), d(.62) + A([g + e_, 0, 0]), .006, 8) for e_ in (-.045, .045)]
    if l < 2: fotel(wc, hx, xs, 1, sz * .43, [0]); fotel(cz('pasazer')[1], -hx, xs, 1, sz * .43, [0]); fotel(cz('tylna')[1], 0, xt, .92, w2 - .27, [-.37, .37])
    # deska rozdzielcza: przekrój ciągnięty w poprzek, daszek zegarów, konsola
    pr = A([(xd - .33, .035), (xd - .16, .045), (xd - .02, .03), (xd + .055, -.005), (xd + .07, -.05), (xd + .05, -.10), (xd + .065, -.17), (xd + .02, -.30), (xd - .15, -.36)]); x_ = np.linspace(-1, 1, sg(44)); G = []
    for u in x_: xx = u * (w2 - .155); b = float(garb(A(xx), hx, .23)); s_ = float(garb(A(xx), 0, .20)); G.append([(xx, yk + y + b * .05 * (1 - abs(X - xd) / .4 if y > -.03 else 0) - .02 * abs(u) ** 6, X + b * .035 * (y > -.12) + s_ * .03 - .05 * u ** 4) for X, y in pr])
    V, t = krata(G); V2_, N2, T2 = normalne(V, t, 70); sgn = np.sign((N2 * [0, 1, .5]).sum()); wc.dodaj(V2_, N2 * sgn, T2 if sgn > 0 else T2[:, ::-1], M['deska'])
    if l < 2:
        for s_ in (-1, 1): bryla4(wc, M['polysk'], (.052, .045, .01), (hx + s_ * .058, yk - .035, xd + .096), obrot(-.25), 1, 1, (sg(22), 7)); toczone(wc, M['zegary'], [(.040, 0), (.043, .001), (.045, .0)], (hx + s_ * .058, yk - .035, xd + .107), (0, .25, 1), sg(24))
        pudlo(wc, M['polysk'], .2, .055, .012, (0, yk - .075, xd + .092), obrot(-.2), .006, 1); pudlo(wc, M['deska'], .21, .2, .16, (0, yk - .24, xd + .0), obrot(.12), .02, 2); [toczone(wc, M['alu'], [(0, .016), (.017, .015), (.02, 0)][::-1], (x, yk - .165, xd + .083), (0, .1, 1), sg(16)) for x in (-.06, 0, .06)]
        for x in (-.09, .09, -w2 + .26, w2 - .26): pudlo(wc, M['czern'], .12 if abs(x) < .2 else .1, .05, .012, (x, yk - .02, xd + (.095 if abs(x) < .2 else .06)), obrot(-.2), .012, 1)
        # kierownica z czterema ramionami, dźwigienki, lewarek, hamulec ręczny, pedały, lusterko, osłony
        Rk = obrot(-.42); c = A([hx, yk + .0, xd + .27]); t = np.linspace(0, 2 * np.pi, 41)[:-1]; P = np.stack([.183 * np.cos(t), .183 * np.sin(t), 0 * t], 1) @ Rk.T + c; rura(wc, M['guma'], np.vstack([P, P[:2]]), .0155, sg(44), sg(10)); bryla4(wc, M['deska'], (.078, .066, .03), c + A([0, -.005, -.01]), Rk, .6, .6, (sg(26), sg(14)))
        for a in (-.35, np.pi + .35, -1.05, np.pi + 1.05): e = A([.178 * np.cos(a), .178 * np.sin(a), 0]); rura(wc, M['deska'], [c + Rk @ (e * .3) + A([0, 0, -.004]), c + Rk @ (e * .65) + A([0, 0, -.006]), c + Rk @ e], .012, 5, 6)
        rura(wc, M['deska'], [c + A([0, -.01, -.02]), (hx, yk - .06, xd + .06)], .032, 3, sg(12)); [rura(wc, M['deska'], [c + A([s_ * .04, -.0, -.05]), c + A([s_ * .15, .025, -.045])], .007, 3, 6, True) for s_ in (-1, 1)]
        rura(wc, M['guma'], [(0, yp + .1, xd + .38), (0, yp + .26, xd + .40)], .012, 4, 7); bryla4(wc, M['deska'], (.025, .032, .025), (0, yp + .28, xd + .40), e1=.9, e2=.9, seg=(sg(14), sg(10))); toczone(wc, M['guma'], [(.022, .1), (.045, .05), (.065, 0)][::-1], (0, yp + .12, xd + .38), (0, 1, 0), 14); rura(wc, M['deska'], [(0, yp + .15, xs + .08), (0, yp + .22, xs - .14)], .014, 4, 8, True)
        yl = S.yg(0, D['p'][2][0] + .1) - .10; bryla4(wc, M['deska'], (.115, .033, .014), (0, yl, D['p'][2][0] - .03), obrot(.1), .5, .5, (sg(24), sg(8))); [pudlo(wc, M['wnj'], .36, .012, .15, (s_ * .33, S.yg(.33, D['p'][2][0] + .1) - .05, D['p'][2][0] + .1), obrot(.12), .005, 1) for s_ in (-1, 1)]
        for n, X0, X1 in (('drzwiP', D['drzwiP'][0][0] + .3, D['drzwiP'][-1][0] - .1), ('drzwiT', D['drzwiP'][-1][0] + .12, D['drzwiP'][-1][0] + .75)):
            if n not in D: continue
            Xm = (X0 + X1) / 2; x = min(S.xb(.75, X0), S.xb(.75, X1)) - .07; bryla4(cz(n)[0], M['deska'], (.04, .035, (X1 - X0) / 2), (x, .73, Xm), e1=.5, e2=.3, seg=(sg(20), sg(10))); bryla4(cz(n)[0], M['tkan'], (.016, .085, (X1 - X0) / 2.1), (min(S.xb(.93, X0), S.xb(.93, X1)) - .05, .84, Xm), e1=.3, e2=.2, seg=(sg(20), sg(8)))
    # bagażnik / tył kabiny
    if 'szT' in D:
        Xr = D['p'][4][0]; V, t = krata([[(x, yk - .01, xt + .30), (x, yk + .02, (xt + .3 + Xr) / 2), (x, S.yg(0, Xr) - .055, Xr - .02)] for x in np.linspace(-w2 + .2, w2 - .2, 7)]); wstaw(wc, V, t[:, ::-1], M['wn']); pudlo(wc, M['wn'], 2 * (T - .16), .03, L - xt - .62, (0, yp + .13, (xt + .36 + L - .26) / 2), None, .005, 1); pudlo(wc, M['wn'], 2 * w2 - .5, yk - yp, .03, (0, (yk + yp) / 2, xt + .36), obrot(.15), .005, 1)
    else: pudlo(wc, M['wn'], 2 * (T - .2), .04, L - xt - .65, (0, yp + .22, (xt + .4 + L - .22) / 2), None, .01, 1); pudlo(wp, M['wn'], .12, .62, 2 * ra + .5, (w2 - .15, yp + .33, aR + .05), None, .05, 2)
    if 'szT' not in D and l < 2: walec(wc, M['wn'], (-w2 + .2, yk - .02, xt + .42), (w2 - .2, yk - .02, xt + .42), .035, sg(12)); pudlo(wc, M['wn'], 2 * w2 - .42, .008, L - xt - 1.0, (0, yk - .02, (xt + .45 + L - .5) / 2), None, .002, 1)
