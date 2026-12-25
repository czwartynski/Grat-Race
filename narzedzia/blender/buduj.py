# Potok aut: <python z bpy> narzedzia/blender/buduj.py c5 thalia [--szybko] [--bez-ao]  ->  modele/<typ>.bin
# Wymaga: pip install bpy meshoptimizer numpy (Python 3.13). AUTA_CACHE=/katalog przyspiesza kolejne przebiegi; podgląd: narzedzia/blender/podglad.html?a=c5&wid=p,t,b,l (typ dopisz do MODELE w js/auto/modele.js).
# Nowe auto = plik auta/<typ>.py z danymi sylwetki (skopiuj najbliższe i popraw krzywe). Kolejność: pole F -> cięcie -> płyty z rantem -> wnętrze i osprzęt -> AO (BVH Blendera) -> zapis.
import sys, os, re, hashlib, json, gzip, struct, importlib, time, pickle
import numpy as np
KAT = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [KAT]
from rdzen import *
import nadwozie as nw
from nadwozie import M, MAT, ZAM
LICZ = []
LOD = [dict(blad=.003, maxk=.24, pier=1), dict(blad=.009, maxk=.45, pier=0), dict(blad=.012, maxk=.9, pier=0)]

def odbij(d): V, N, m, T, a = d; m = m.copy(); [m.__setitem__(d[2] == k, v) for k, v in ZAM.items()]; return V * [-1, 1, 1], N * [-1, 1, 1], m, T[:, ::-1], a
def zlacz(L): L = [q for q in L if q is not None]; b = np.cumsum([0] + [len(q[0]) for q in L[:-1]]); return tuple(np.concatenate([q[i] + (b[j] if i == 3 else 0) for j, q in enumerate(L)]) for i in range(5)) if L else None

def ramka(sk, D, XO, gl_):
    """X(x, y) tła lampy: wielomian dopasowany do szyby, cofnięty o co najmniej gl_/3, z podejściem do pierścieni reflektorów"""
    V = sk.V; xo, yo = V[:, 0].mean(), V[:, 1].mean(); b = lambda x, y: np.stack([1 + 0 * x, x - xo, y - yo, (x - xo) ** 2, (x - xo) * (y - yo), (y - yo) ** 2, (x - xo) ** 3], 1); k = np.linalg.lstsq(b(V[:, 0], V[:, 1]), V[:, 2], rcond=None)[0]; od = (V[:, 2] - b(V[:, 0], V[:, 1]) @ k).max() + gl_ / 3
    def f(x, y):
        X = b(x, y) @ k + od; q, w = 0, 1e-6
        for a, c, r, _ in D['lampaP']['odb']: d = np.hypot(x - a, y - c); m = 1 - gl(d, r * 1.12, r * 1.6); q = q + m * XO[(a, c)]; w = w + m
        t = np.minimum(w, 1); return X * (1 - t) + q / w * t
    return f

def zloz(D, F, P, l):
    """części -> {nazwa: (Bryly połówki, Bryly całości)}"""
    from osprzet import Sonda, rantOdb; S = Sonda(F, D); XO = {(x, y): rantOdb(S, x, y, r) for x, y, r, _ in D['lampaP']['odb']}
    C = {}; cz = lambda n: C.setdefault(n, (Bryly(), Bryly())); q = dict(LOD[l]); q['blad'] *= D.get('luz', 1); q['maxk'] *= D.get('luz', 1)
    for p in P:
        o = {k: p[k] for k in ('off', 'r', 'glab', 'tyl') if p.get(k) is not None}; s = p['sk'].rob(q['blad'] * (3 if p.get('wreg') or p['m'] in (M['czern'],) else 1), q['maxk']); B = cz(p['cz'])[0]
        if 'jama' in p:                    # ścianki wnęki lampy: od szyby do ramki
            if l == 2: plyta(B, s, M['swP2'], glab=0); continue
            fX = ramka(p['sk'], D, XO, p['jama']); e = s.brzeg(); u, i = np.unique(e, return_inverse=True); i = i.reshape(-1, 2); V = s.V[u]; n = len(u); W = V.copy(); W[:, 2] = np.maximum(fX(V[:, 0], V[:, 1]), V[:, 2] + .002); wstaw(B, np.concatenate([V, W]), np.concatenate([np.stack([i[:, 0], i[:, 1], i[:, 0] + n], 1), np.stack([i[:, 1], i[:, 1] + n, i[:, 0] + n], 1)]), M[D['lampaP'].get('tlo', 'odbl2')], kat=60); continue
        if 'oprawa' in p:                  # tło lampy z dokładnymi normalnymi (bez pofalowań)
            if l == 2: continue
            fX = ramka(p['sk'], D, XO, p['oprawa']); s = p['sk'].rob([.0012, .004][l], .1); x, y = s.V[:, 0], s.V[:, 1]; X = fX(x, y); h = .0015; N = np.stack([(fX(x + h, y) - fX(x - h, y)) / (2 * h), (fX(x, y + h) - fX(x, y - h)) / (2 * h), 0 * x - 1], 1); N /= np.linalg.norm(N, axis=1)[:, None]; B.dodaj(np.stack([x, y, X], 1), N, s.T, p['m']); continue
        if l == 2 and p['cz'] == 'klosz': continue
        t = (o.pop('tyl', None) if not (l and p.get('tyl') and p['tyl'][0] < .015) else o.pop('tyl') and None) or None
        if t and l < 2:
            w = p['sk'].rob(q['blad'] * (4 if t[0] > .015 else 2), q['maxk'] * 2.5 if t[0] > .015 else q['maxk']); N = F.norm(w.V); mt = np.where(w.V[:, 1] < F.pas(w.V[:, 2]) - .01, M['wn'], t[1]).astype(np.uint8) if t[1] == M['wnj'] else t[1]; B.dodaj(w.V - N * t[0], -N, w.T[:, ::-1], mt)
            if t[0] > .02 and not p.get('wreg'):         # tapicerka zachodzi na rant blachy
                e = w.brzeg(); u, i = np.unique(e, return_inverse=True); i = i.reshape(-1, 2); n = len(u); o['glab'] = .013; wstaw(B, np.concatenate([w.V[u] - N[u] * t[0], w.V[u] - N[u] * .012]), np.concatenate([np.stack([i[:, 0], i[:, 1], i[:, 0] + n], 1), np.stack([i[:, 1], i[:, 1] + n, i[:, 0] + n], 1)]), t[1], kat=60)
        if l and o.get('glab'): o['glab'] = min(o['glab'], .014) if l < 2 else 0
        if l > 1 and p.get('wreg'): o['off'] = -.014
        n0 = sum(map(len, B.T)); plyta(B, s, p['m'], pier=min(q['pier'], 1) if (p.get('wreg') or p['m'] not in (M['lak'], M['plast'], M['chrom'])) else q['pier'], **o); LICZ.append((l, sum(map(len, B.T)) - n0, len(s.T), p['cz'], p['m'], bool(p.get('wreg'))))
    import osprzet; C2 = {}; osprzet.dodaj(D, F, lambda n: C2.setdefault(n, (Bryly(), Bryly())), l)
    for k, pc in C2.items():
        for i, B in enumerate(pc):
            d = B.dane()
            if d is not None: d = odchudz(d, [.004, .016, .03][l]); cz(k)[i].dodaj(d[0], d[1], d[3], d[2])
    return C

SZYBY = ('szyby', 'klosz', 'drzwiP_s', 'drzwiT_s', 'klapa_s')
def ao(C, D, n=40, zas=.55):
    """przyciemnienie zagłębień: promienie w półkuli z każdego wierzchołka, BVH z Blendera"""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector      # bpy udostępnia mathutils
    def bvh(bez):
        V, T, b = [], [], 0
        for k, (p, c) in C.items():
            if k in bez or k in SZYBY or k.endswith('_x'): continue
            for d, lus in ((p.dane(), 1), (c.dane(), 0)):
                if d is None: continue
                V.append(d[0]); T.append(d[3] + b); b += len(d[0])
                if lus: V.append(d[0] * [-1, 1, 1]); T.append(d[3] + b); b += len(d[0])
        B = Bryly()
        for ax in (D['fo'], D['fo'] + D['wb']):
            for s in (1, -1): walec(B, 0, (s * (D['track'] / 2 - .09), D['R'], ax), (s * (D['track'] / 2 + .09), D['R'], ax), D['R'], 20)
        d = B.dane(); V.append(d[0]); T.append(d[3] + b); return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(T).tolist())
    wlasny = {k: BVHTree.FromPolygons(np.concatenate([d[0], d[0] * [-1, 1, 1]] if k in ('maska', 'klapa') else [d[0]]).tolist(), np.concatenate([d[3], d[3] + len(d[0])] if k in ('maska', 'klapa') else [d[3]]).tolist()) for k in ('maska', 'klapa', 'drzwiP', 'drzwiT') if k in C for d in [C[k][0].dane()]}; spod = [M[q] for q in ('wn', 'spod')]
    peln, bezm, bezd = bvh(()), bvh(('maska',)), bvh(('drzwiP', 'drzwiT', 'blotnik', 'klapa')); g = np.random.default_rng(5); w = {}
    i = np.arange(n) + .5; fi = i * 2.399963; z = np.sqrt(1 - i / n); K = np.stack([np.sqrt(i / n) * np.cos(fi), np.sqrt(i / n) * np.sin(fi), z], 1)
    for k, pc in C.items():
        w[k] = []; tr = bezm if k == 'res' else bezd if k in ('wn', 'pasazer', 'tylna') else peln
        for d in (pc[0].dane(), pc[1].dane()):
            if d is None: w[k].append(None); continue
            if k in SZYBY: w[k].append(np.ones(len(d[0]))); continue
            V, N = d[0], d[1]; a = np.zeros(len(V)); u = np.cross(N, np.where(np.abs(N[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]])); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(N, u); O = V + N * np.where(d[2] == M['lak'], .016, .0025)[:, None]; rc0 = tr.ray_cast; wl = wlasny[k].ray_cast if k in wlasny else rc0; sp = np.isin(d[2], spod)
            for j in range(len(V)):
                rc = wl if sp[j] else rc0; o = Vector(O[j]); R = u[j] * K[:, :1] + v[j] * K[:, 1:2] + N[j] * K[:, 2:]; s = 0.
                for r in R.tolist():
                    h = rc(o, r, zas)[3]
                    if h is not None: s += 1 - (h / zas) ** 1.0 * .75
                    elif r[1] < 0 and o[1] / -r[1] < 1.2: s += .4 * (1 - o[1] / -r[1] / 1.2)
                a[j] = 1 - s / n
            jas = np.isin(d[2], [M[q] for q in ('odbl', 'odbl2', 'odblS', 'kJL', 'swP', 'chrom', 'swT', 'swW', 'kierL')]); w[k].append(np.where(jas, .7 + .3 * kl(a * 1.3, 0, 1), np.where((d[2] == M['lak']), kl(.34 + .7 * a, 0, 1), kl(a * 1.06, .06, 1))))
    return w

def zapisz(D, F, lody, plik):
    nag = dict(v=1, typ=D['typ'], mat=[v[1:] for v in sorted(MAT.values())], opis=D['opis'] if 'opis' in D else {}, lod=[]); bin_ = []; z0 = D['fo'] + D['wb'] / 2; poz = 0
    def dop(a): nonlocal poz; b = a.tobytes(); b += b'\0' * (-len(b) % 4); bin_.append(b); poz += len(b); return poz - len(b)
    for cz in lody:
        L = {}; ile = 0
        for k, d in cz.items():
            if d is None: continue
            V, N, m, T, a = d; V = np.stack([V[:, 0], V[:, 1], z0 - V[:, 2]], 1); N = N * [1, 1, -1]; T = T[:, ::-1]           # X od przodu -> z gry (przód +Z)
            q = np.hstack([np.round(V * 1e4), np.round(N * 300), m[:, None]]).astype(np.int64); u, i, j = np.unique(q, axis=0, return_index=True, return_inverse=True); T = j.ravel()[T]; V, N, m, a = V[i], N[i], m[i], a[i]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])].astype(np.uint32)
            T = mo.optimize_vertex_cache if False else T; o = np.full(len(V), -1); kol = np.unique(T.ravel(), return_index=True); por = kol[0][np.argsort(kol[1])]; o[por] = np.arange(len(por)); T = o[T]; V, N, m, a = V[por], N[por], m[por], a[por]
            lo, hi = V.min(0), V.max(0); s = np.maximum(hi - lo, 1e-6); p16 = np.round((V - lo) / s * 65535).astype(np.uint16); N = N / np.abs(N).sum(1)[:, None]; e = N[:, :2].copy(); neg = N[:, 2] < 0; e[neg] = ((1 - np.abs(N[:, 1::-1])) * np.where(N[:, :2] >= 0, 1, -1))[neg]; n16 = np.round(e * 32767).astype(np.int16)
            i32 = T.ravel().astype(np.int64); dl = np.diff(i32, prepend=0); zz = ((dl << 1) ^ (dl >> 63)).astype(np.uint32)
            dd = lambda x: np.diff(x.astype(np.int64), axis=0, prepend=0).astype(np.uint16)
            pas = lambda x: np.concatenate([(x.T.ravel() & 255).astype(np.uint8), (x.T.ravel() >> 8).astype(np.uint8)])
            L[k] = dict(n=len(V), t=len(T), lo=np.round(lo, 5).tolist(), s=np.round(s, 5).tolist(), p=dop(pas(dd(p16))), N=dop(pas(dd(n16.view(np.uint16)))), m=dop(m.astype(np.uint8)), a=dop(np.round(a * 255).astype(np.uint8)), i=dop(np.concatenate([((zz >> (8 * b)) & 255).astype(np.uint8) for b in range(3)]))); ile += len(T)
        nag['lod'].append(L); print('  LOD', len(nag['lod']) - 1, 'trójkątów', ile, {k: v['t'] for k, v in L.items()})
    h = json.dumps(nag, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4); dane = struct.pack('<II', 0x54415247, len(h)) + h + b''.join(bin_); z = gzip.compress(dane, 9, mtime=0); open(plik, 'wb').write(z); print('  plik', plik, len(z) // 1024, 'KB (rozpakowany', len(dane) // 1024, ')')

def potnij(typ, D, h):
    """cięcie z pamięcią podręczną (zależną od kodu i danych auta); katalog w AUTA_CACHE"""
    kat = os.environ.get('AUTA_CACHE'); q = b''.join(open(os.path.join(KAT, n), 'rb').read() for n in ('rdzen.py', 'nadwozie.py', f'auta/{typ}.py')); q += open(os.path.join(KAT, 'auta/thalia.py'), 'rb').read() if b'auta.thalia' in q else b''; q = re.sub(rb'(?s)osprzet=dict.*?# koniec osprzetu', b'', q); pl = kat and os.path.join(kat, f'{typ}-{h}-{hashlib.md5(q).hexdigest()}.pkl')
    if pl and os.path.exists(pl): F = nw.zrob_pole(D); P = pickle.load(open(pl, 'rb')); [p.__setitem__('sk', Skora(*p['sk'], F)) for p in P]; return F, P
    F, P = nw.ciecie(D, h)
    if pl: pickle.dump([{**p, 'sk': (p['sk'].V, p['sk'].T)} for p in P], open(pl, 'wb'))
    return F, P

def main():
    a = sys.argv[1:]; szyb = '--szybko' in a; bezao = '--bez-ao' in a
    for typ in [q for q in a if not q.startswith('--')]:
        t0 = time.time(); D = importlib.import_module('auta.' + typ).D; F, P = potnij(typ, D, .016 if szyb else .009); print(typ, 'cięcie', round(time.time() - t0, 1), 's'); tablice(D, F); D['opis'] = opis(D, F); lody = []
        for l in ([0] if szyb else [0, 1, 2]):
            C = zloz(D, F, P, l); w = {k: [None if c.dane() is None else np.ones(len(c.dane()[0])) for c in pc] for k, pc in C.items()} if bezao else ao(C, D, [40, 24, 16][l]); W = {}
            for k, pc in sorted(C.items(), key=lambda q: q[0].endswith('_x')):
                p, c = [None if q.dane() is None else q.dane() + (w[k][i],) for i, q in enumerate(pc)]; baza = k.split('_')[0]
                if baza in ('drzwiP', 'drzwiT', 'blotnik'):
                    s = '_s' if k.endswith('_s') else ''; W[('drzwiL' + baza[5] if baza != 'blotnik' else 'blotnikL') + s] = p; W[('drzwiP' + baza[5] if baza != 'blotnik' else 'blotnikP') + s] = odbij(p) if p else None
                elif k.endswith('_x'): W[baza] = zlacz([W.get(baza), p, odbij(p) if p else None, c])
                else: W[k] = zlacz([p, odbij(p) if p else None, c])
            lody.append(W); print('  lod', l, round(time.time() - t0, 1), 's')
        if '--licz' in a: [print('   ', q) for q in sorted(LICZ, key=lambda q: (q[0], -q[1])) if q[1] > [500, 200, 80][q[0]]]
        zapisz(D, F, lody, os.path.join(KAT, '..', '..', 'modele', typ + '.bin'))

def tablice(D, F):
    from osprzet import Sonda; S = Sonda(F, D)
    for n, f, z in (('tabP', S.Xp, -1), ('tabT', S.Xt, 1)): y = D[n][0]; g = [f(0, y - .05), f(0, y + .05), f(.24, y)]; kat = np.arctan2(g[1] - g[0], .1); D[n] = [y, float((min if z < 0 else max)(g[0], g[1], g[2]) * .5 + (g[0] + g[1]) / 4) + z * .016, float(kat)] + D[n][1:]

def opis(D, F):
    """dane dla gry: linie nadwozia, kamery, zawiasy, tablice, wycieraczki"""
    f = lambda k, a, b, n=24: [[round(float(x), 3), round(float(k(x)), 3)] for x in np.linspace(a, b, n)]
    X = np.linspace(.02, D['L'] - .02, 90); lo, hi = np.full(90, .4), np.full(90, 2.); Z = np.zeros(90)
    for _ in range(30): y = (lo + hi) / 2; w = F(np.stack([Z, y, X], 1)) < 0; lo, hi = np.where(w, y, lo), np.where(w, hi, y)
    S = [[round(float(a), 3), round(float(b), 3)] for a, b in zip(X, lo)]; d = [D['drzwiP'][0][0], D['drzwiP'][-1][0], max(p[0] for p in D['drzwiT']) if 'drzwiT' in D else D['drzwiP'][-1][0]]; w = D['wnetrze']
    return dict(k=dict(p=D['p'], d=d, zd=[D['zderzakP'][0][1], D['zderzakT'][0][1]], klapa='deck' if 'szT' in D else 'hatch'), pas=f(F.pas, 0, D['L']), S=S, srodek=dict(yp=w['yp'], sz=w['sz'], xs=w['xs'], xd=w['xd'], yd=w['yd']), sil=D['sil'], wyc=D['wyc'], tabP=D['tabP'], tabT=D['tabT'], sp=D.get('sp'))
if __name__ == '__main__': main()
