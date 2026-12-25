# Nadwozie z danych sylwetki: pole F, cięcie poszycia na panele, szyby, lampy, wloty. Zwraca listę "płyt" (część, poszycie, materiał, opcje).
import numpy as np
from rdzen import *

MAT = {}   # nazwa -> [indeks, r,g,b, chropowatość, metal, lakier bezb., lak, światło]
def _m(n, hex_, r=.6, m=0, cc=0, lak=0, sw=0):
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]; c = [q / 12.92 if q <= .04045 else ((q + .055) / 1.055) ** 2.4 for q in c]; MAT[n] = [len(MAT)] + [round(q, 4) for q in c] + [r, m, cc, lak, sw]
for q in [('lak', '#ffffff', .3, .42, 1, 1), ('plast', '#1b1d1f', .55), ('polysk', '#0a0b0c', .12, 0, 1), ('nadk', '#0c0c0d', .95), ('guma', '#0e0f10', .8), ('chrom', '#e8ecef', .09, 1), ('alu', '#a9afb3', .34, .9), ('stal', '#5b6063', .45, .85), ('czern', '#08090a', .85),
          ('wn', '#33363a', .85, 0, 0, 0, 8), ('wnj', '#a9aba8', .9, 0, 0, 0, 8), ('tkan', '#3d434c', .95, 0, 0, 0, 8), ('tkan2', '#59616d', .95, 0, 0, 0, 8), ('spod', '#33363a', .8, 0, 0, 0, 8), ('deska', '#23262a', .62, 0, 0, 0, 8), ('siatka', '#0d0e0f', .45, .3), ('biel', '#f1f1ea', .5), ('zolty', '#e8b321', .5), ('czerw', '#b9231c', .45), ('zielony', '#4c8f3a', .35, .2, 1), ('niebieski', '#1d63c9', .4), ('butelka', '#cfd6cc', .35),
          ('odbl', '#d9e0e4', .12, 1), ('odblS', '#c9ced2', .12, 1, 0, 0, 1), ('odbl2', '#8b9196', .38, .55), ('odblC', '#24272a', .42, .3), ('kJL', '#c8743a', .12, .5, 1, 0, 4), ('kJP', '#c8743a', .12, .5, 1, 0, 5), ('swP', '#fff6e2', .06, .2, 1, 0, 1), ('swP2', '#8d9499', .12, .75, 1, 0, 1), ('swT', '#620505', .16, .05, 1, 0, 2), ('swT2', '#5e0504', .1, .1, 1), ('swW', '#b9bdc0', .16, .4, 1, 0, 3), ('kierL', '#b4540a', .16, .1, 1, 0, 4), ('kierP', '#b4540a', .16, .1, 1, 0, 5),
          ('szklo', '#10181a', .04, 0, 1), ('lustro', '#cfd8dc', .02, 1), ('rura', '#7d7468', .5, .8), ('zegary', '#dfe8ff', .5)]: _m(*q)
M = {k: v[0] for k, v in MAT.items()}
ZAM = {M['kierL']: M['kierP'], M['kJL']: M['kJP']}      # po odbiciu lustrzanym

def zrob_pole(D):
    k = D['k']; plan, pas, sek, nos, tyl, gor, szP, dach = [Kr(D[n], D.get('blisko', 2)) for n in ('plan', 'pas', 'sek', 'nos', 'tyl', 'maskaY', 'szybaP', 'dach')]; szT = Kr(D['szybaT']) if D.get('szybaT') else None
    lukP, lukT, lukS, lukB = D['lukP'], D['lukT'], D['lukS'], D.get('lukB', (0, 0)); w2 = D['W'] / 2; zw = Kr(D['zwez']) if 'zwez' in D else (lambda X: 0 * X); kbM, kbD = Kr(D['kMaska']), Kr(D['kDach']); R, aF, aR, ra = D['R'], D['fo'], D['fo'] + D['wb'], D['ra']; det = D.get('detal'); dg = D.get('detalGora'); df = D.get('detalPrzod'); dt = D.get('detalTyl'); fl = D['luki']
    luk = lambda q, a, n1=2, n2=6: a[0] * q ** n1 + a[1] * q ** n2
    def bok(P):
        x, y, X = P[:, 0], P[:, 1], P[:, 2]; v = y - pas(X); w = plan(X) - sek(v) - zw(X) * gl(v, -.05, .4)
        for ax, a in ((aF, fl[0]), (aR, fl[1])): w = w + a * garb(np.hypot(X - ax, y - R), ra - .01, .11) * (1 - gl(y, R + ra + .02, R + ra + .16))
        if det: w = w + det(X, y, v)
        return np.abs(x) - w
    def przod(P): q = np.abs(P[:, 0]) / w2; a = nos(P[:, 1]) + luk(q, lukP) - P[:, 2]; return a - df(np.abs(P[:, 0]), P[:, 1]) if df else a
    def tylf(P): q = np.abs(P[:, 0]) / w2; a = P[:, 2] - tyl(P[:, 1]) + luk(q, lukT); return a - dt(np.abs(P[:, 0]), P[:, 1]) if dt else a
    def gora(P): x = np.abs(P[:, 0]); a = P[:, 1] - gor(P[:, 2]) + luk(x / w2, D['koronaM']); return a - dg(x, P[:, 2]) if dg else a
    def fS(P): return szP(P[:, 1]) + luk(np.abs(P[:, 0]) / w2, lukS, 2, 4) - P[:, 2]
    def fD(P): return P[:, 1] - dach(P[:, 2]) + luk(np.abs(P[:, 0]) / w2, D['koronaD'], 2, 4)
    def fT(P): return P[:, 2] - szT(P[:, 1]) + luk(np.abs(P[:, 0]) / w2, lukB, 2, 4)
    dol = Kr(D['dol'])
    def f(P):
        P = P.copy(); P[:, 0] = np.abs(P[:, 0]); y, X = P[:, 1], P[:, 2]; kab = smax(nrm(fS, P), nrm(fD, P), k['szd'])
        if szT: kab = smax(kab, nrm(fT, P), k['dt'])
        g = smin(nrm(gora, P), kab, k['pod']); v = gl(y - pas(X), .0, .25); kb = kbM(X) * (1 - v) + kbD(X) * v
        F = smax(g, nrm(bok, P), kb); F = smax(F, nrm(przod, P), k['przod']); F = smax(F, nrm(tylf, P), k['tyl']); return smax(F, dol(X) - y, .05)
    F = Pole(f); F.pas = pas; F.plan = plan; F.dach = dach; F.gor = gor; F.szP = szP; F.tylK = tyl; F.nos = nos; return F

class Rozw:
    """rozwinięcie narożnika: s = długość łuku obrysu na wysokości yr, od osi auta przez narożnik na bok"""
    def __init__(s, F, yr, Xc, zn):
        s.Xc, s.zn = Xc, zn; a = np.linspace(0, 2.1, 700); d = np.stack([np.sin(a), 0 * a, -zn * np.cos(a)], 1); lo, hi = np.zeros(700), np.full(700, 1.9); o = A([0, yr, Xc])
        for _ in range(40): t = (lo + hi) / 2; w = F(o + d * t[:, None]) < 0; lo, hi = np.where(w, t, lo), np.where(w, hi, t)
        P = o + d * lo[:, None]; s.P = P; s.a = a; s.s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    def __call__(s, P): return np.interp(np.arctan2(P[:, 0], -s.zn * (P[:, 2] - s.Xc)), s.a, s.s)
    def x(s, x): n = np.argmax(s.P[:, 0] > .97 * s.P[:, 0].max()); return float(np.interp(x, s.P[:n, 0], s.s[:n]))
    def X(s, X): n = np.argmax(s.P[:, 0] > .6); q = s.P[n:, 2] * s.zn; i = np.argsort(q); return float(np.interp(X * s.zn, q[i], s.s[n:][i]))
    def pkt(s, L): return [((s.x(p[1]) if p[0] == 'f' else s.X(p[1])),) + tuple(p[2:]) for p in L]

def ciecie(D, h=.009):
    F = zrob_pole(D); W, H, L = D['W'], D['H'], D['L']; P = []; R, ra = D['R'], D['ra']; aF, aR = D['fo'], D['fo'] + D['wb']
    T = siatka(F, (-h * 1.5, .1, -.06), (W / 2 + .06, H + .06, L + .06), h); T = T.tnij(lambda p: p[:, 0], 0.)[0]; T.V[np.abs(T.V[:, 0]) < 1e-5, 0] = 0
    rp, rt = Rozw(F, D.get('yrP', .66), 1.1, 1), Rozw(F, D.get('yrT', .7), L - 1.1, -1); F.rp, F.rt = rp, rt
    def norma(f):                         # odległość liczona po powierzchni
        def g(p):
            a = f(p); m = np.abs(a) < .07
            if m.any(): q = p[m]; n = F.norm(q); G = np.stack([(f(q + d) - f(q - d)) / .003 for d in np.eye(3) * .0015], 1); G -= n * (G * n).sum(1)[:, None]; a = a.copy(); a[m] = a[m] / kl(np.linalg.norm(G, axis=1), .25, 3)
            return a
        return g
    pl = lambda cz, sk, m, **o: P.append(dict(cz=cz, sk=sk, m=M[m], **o)) if len(sk) else None
    szew, RR = D.get('szew', .003), .0014; gr = []
    def wyt(T, f, szer=None, rant=RR, pod=True):
        g = norma(f); c = (szer or szew) / 2 + rant; w, r = T.tnij(g, c, -c)
        if pod: gr.append(g)
        return w, r
    bokW = lambda poly, r=0: (lambda w: lambda p: w(p[:, 2], p[:, 1]))(Wiel(poly, r)); przW = lambda poly, r=0: (lambda w: lambda p: w(p[:, 0], p[:, 1]))(Wiel([(q[0] if q[0] > 0 else -.3,) + tuple(q[1:]) for q in poly], r)); goraW = lambda poly, r=0: (lambda w: lambda p: w(p[:, 0], p[:, 2]))(Wiel([(q[0] if q[0] > 0 else -.3,) + tuple(q[1:]) for q in poly], r))
    rozP = lambda poly, r=0: (lambda w: lambda p: np.where(p[:, 2] < aF, w(rp(p), p[:, 1]), -.12))(Wiel(rp.pkt(poly) if isinstance(poly[0][0], str) else [(q[0] if q[0] > 0 else -.3,) + tuple(q[1:]) for q in poly], r)); rozT = lambda poly, r=0: (lambda w: lambda p: np.where(p[:, 2] > aR, w(rt(p), p[:, 1]), -.12))(Wiel(rt.pkt(poly) if isinstance(poly[0][0], str) else [(q[0] if q[0] > 0 else -.3,) + tuple(q[1:]) for q in poly], r))
    F.widok = dict(bok=bokW, przod=przW, gora=goraW, rozP=rozP, rozT=rozT); T0 = T
    # nadkola i spód
    kolo = lambda ax: (lambda p: np.where(p[:, 0] > .3, ra - np.hypot(p[:, 2] - ax, (p[:, 1] - R) * np.where(p[:, 1] < R, .92, 1)), -.12))
    for ax in (aF, aR): T = T.tnij(kolo(ax), -RR, -RR)[1]
    dol = Kr(D['dol']); T = T.tnij(lambda p: p[:, 1] - dol(p[:, 2]) - .012, 0.)[0]
    # szyby czołowa i (sedan) tylna, w widoku z przodu / z tyłu
    def szyba(T, f, cz, czs, ramka=.028, uszcz=.007, m='polysk'):
        g = norma(f); w, r = T.tnij(g, 0.); u, w = [q for q in w.tnij(g, uszcz)][::-1]; pl(cz, u, 'guma', off=.0008, r=.002, glab=.008); fr, w = w.tnij(g, uszcz + ramka)[::-1]; pl(cz, fr, m, off=-.0015, glab=0); pl(czs, w, 'szklo', off=-.0015, glab=0, szyba=1); return r
    zsz = D['szP']; T = szyba(T, lambda p: np.where((p[:, 2] < zsz['X'][1]) & (p[:, 2] > zsz['X'][0]), przW(zsz['p'])(p), -.12), 'kad', 'szyby', .035)
    if 'szT' in D: q = D['szT']; T = szyba(T, lambda p: np.where((p[:, 2] < q['X'][1]) & (p[:, 2] > q['X'][0]), przW(q['p'])(p), -.12), 'kad', 'szyby', .03)
    # lampy: klosz + jama
    F.lampy = {}
    for n, rz in (('lampaP', rozP), ('lampaT', rozT)):
        f = rz(D[n]['p'], D[n].get('r', .02)); w, T = wyt(T, f, .002, .001, False); F.lampy[n] = (f, w)
        if n == 'lampaP':
            pl('klosz', w, 'szklo', off=.0005, r=.002, glab=.006, klosz=1)
            pl('kad', w, 'odbl', jama=D[n].get('jama', .05)); 
            for x, y, r_, _ in D[n]['odb']: w = w.tnij(lambda p: r_ * 1.1 - np.hypot(p[:, 0] - x, p[:, 1] - y), 0.)[1]
            pl('kad', w, D[n].get('tlo', 'odbl2'), oprawa=D[n].get('jama', .05))
        else:
            reszta = w
            for poly, m, _ in D[n]['pola']:
                q, reszta = reszta.tnij(rz(poly, .012) if poly else (lambda p: p[:, 0] * 0 + 1), 0.)
                pl('kad', q, m, off=-.006, glab=0)
            pl('klosz', w, 'szklo', off=.0, r=.002, glab=.012, klosz=1)
    # kratki i wloty
    def kratki(T, cz):
        for o in D['wloty']:
            if o.get('cz', 'zderzakP') != cz: continue
            f = o['widok'](F) if callable(o.get('widok')) else rozP(o['p'], o.get('r', .012)); g = norma(f); w, T = T.tnij(g, .0, -.0); gl_ = o.get('gl', .035)
            if o.get('ramka'): r_, w = w.tnij(g, o['ramka'])[::-1]; pl(cz, r_, o.get('mr', 'chrom'), off=.003, r=.003, glab=gl_)
            else: pl(cz, w.tnij(g, .0035)[1], 'plast', off=.0, r=.0012, glab=gl_); w = w.tnij(g, .0035)[0]
            pl(cz, w, 'czern', off=-gl_, glab=0); per = o.get('zebra', .024)
            if per: z = w.tnij((lambda p: (np.abs(((p[:, 1] - o.get('y0', 0)) / per) % 1 - .5) - (.5 - o.get('gr', .3))) * per) if not o.get('pion') else (lambda p: (np.abs((p[:, 0] / per) % 1 - .5) - (.5 - o.get('gr', .3))) * per), 0.)[0]; pl(cz, z, o.get('m', 'siatka'), off=-o.get('cof', .008), r=.002, glab=.014)
        return T
    def listwy(T, cz):
        for o in D.get('listwy', []):
            if cz not in o['cz']: continue
            f = o['f'](F); w, T = T.tnij(norma(f), .0); pl(cz, w, o.get('m', 'plast'), off=o.get('h', .006), r=o.get('r', .005), glab=.014, pier=3)
        return T
    def pola(T, cz):                      # płaskie pola innego materiału (np. czarne ramki okien)
        for o in D.get('pola', []):
            if cz not in o['cz']: continue
            w, T = T.tnij(norma(o['f'](F)), .0); pl(cz, w, o.get('m', 'plast'), off=o.get('h', 0.), r=.0015, glab=o.get('glab', .01), tyl=None)
        return T
    # zderzaki
    xz = aF - ra * .35; tP, tT = Kr(rp.pkt(D['zderzakP']) if isinstance(D['zderzakP'][0][0], str) else D['zderzakP'], 3), Kr(rt.pkt(D['zderzakT']) if isinstance(D['zderzakT'][0][0], str) else D['zderzakT'], 3)
    c, T = wyt(T, lambda p: np.where(p[:, 2] < aF, tP(rp(p)) - p[:, 1], -.12), D.get('szewZ', .003)); c = kratki(c, 'zderzakP'); c = listwy(c, 'zderzakP'); c = pola(c, 'zderzakP'); pl('zderzakP', c, 'lak', glab=.02, tyl=(.013, M['czern']))
    c, T = wyt(T, lambda p: np.where(p[:, 2] > aR, tT(rt(p)) - p[:, 1], -.12), D.get('szewZ', .003)); c = kratki(c, 'zderzakT'); c = listwy(c, 'zderzakT'); c = pola(c, 'zderzakT'); pl('zderzakT', c, 'lak', glab=.02, tyl=(.013, M['czern']))
    # maska
    c, T = wyt(T, lambda p: np.where((p[:, 2] < D['maska']['X1']) & (p[:, 1] > D['maska'].get('y0', 0)), goraW(D['maska']['p'], .04)(p), -.12)); c = kratki(c, 'maska'); c = listwy(c, 'maska'); pl('maska', c, 'lak', glab=.018, tyl=(.022, M['spod']))
    T = kratki(T, 'kad')
    # klapa
    kp = D['klapa']; sy, sX = Kr(kp['szer']), Kr(kp['szerX']) if 'szerX' in kp else None; X0 = Kr(kp['X0'])
    def fk(p): x, y, X = p.T; a = smin(X - X0(x), y - kp['y0'], .06) if not sX else smin(X - X0(x), y - kp['y0'], .05); return np.where(X > kp['X0'][0][1] - .15, smin(a, (np.minimum(sy(y), sX(X)) if sX else sy(y)) - x, .05), -.12)
    c, T = wyt(T, fk)
    if 'szT' in kp: q = kp['szT']; c = szyba(c, lambda p: np.where(p[:, 2] > q['X'][0], przW(q['p'])(p), -.12), 'klapa', 'klapa_s', .03)
    c = kratki(c, 'klapa'); c = listwy(c, 'klapa'); c = pola(c, 'klapa'); pl('klapa', c, 'lak', glab=.018, tyl=(.03, M['spod']))
    # drzwi i błotnik
    okna = D['okna']
    def oknuj(T, cz, czs):
        for o in okna:
            if o['cz'] == cz: T = szyba(T, bokW(o['p'], o.get('r', .02)), cz, czs, .0, .011) if not o.get('ramka') else szyba(T, bokW(o['p'], o.get('r', .02)), cz, czs, o['ramka'], .006)
        return T
    for n in ('drzwiP', 'drzwiT'):
        if n not in D: continue
        poly = bokW(D[n], .035); c, T = wyt(T, lambda p: np.where(p[:, 0] > .3, poly(p), -.12)); c = oknuj(c, n, n + '_s'); c = pola(c, n); c = listwy(c, n); pl(n, c, 'lak', glab=.03, tyl=(.034, M['wn']))
    Xd = Kr([(q[1], q[0]) for q in D['drzwiP_przod']]); c, T = wyt(T, lambda p: np.where((p[:, 0] > .3) & (p[:, 2] < aF + ra + .8), smin(Xd(p[:, 1]) - p[:, 2], D['blotnikY'] - p[:, 1], .03), -.12)); c = listwy(c, 'blotnik'); c = pola(c, 'blotnik'); pl('blotnik', c, 'lak', glab=.018, tyl=(.013, M['czern']))
    # reszta: słupki, dach, tył, podszybie
    g = goraW(D['podszybie']); w, T = T.tnij(lambda p: np.where(p[:, 2] < zsz['X'][1], g(p), -.12), 0.); pl('kad', w, 'plast', off=-.006, glab=.02)
    T = oknuj(T, 'kad', 'szyby'); T = pola(T, 'kad'); T = listwy(T, 'kad'); pl('kad', T, 'lak', glab=.02, tyl=(.03, M['wnj']))
    # wręgi pod szczelinami (kryją prześwity i robią obramowanie otworów)
    q = T0
    for ax in (aF, aR): q = q.tnij(kolo(ax), -.004, -.004)[1]
    ok = [bokW(o['p'], .02) for o in okna] + [lambda p: np.where(p[:, 2] < zsz['X'][1], przW(zsz['p'])(p), -.12)] + ([lambda p: np.where(p[:, 2] > D['szT']['X'][0], przW(D['szT']['p'])(p), -.12)] if 'szT' in D else []) + ([lambda p: np.where(p[:, 2] > kp['szT']['X'][0], przW(kp['szT']['p'])(p), -.12)] if 'szT' in kp else []) + [F.lampy['lampaP'][0], F.lampy['lampaT'][0]]
    for f in ok: q = q.tnij(f, .0)[1]
    q = q.tnij(lambda p: np.max([.026 - np.abs(g(p)) for g in gr], 0), 0.)[0]; pl('kad', q, 'lak', off=-.007, r=.002, glab=.012, wreg=1)
    return F, P
