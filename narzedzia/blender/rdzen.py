# Rdzeń modelarza aut: krzywe B-sklejane, pole nadwozia (powierzchnia niejawna), siatka, cięcie, zawijanie blach, bryły.
# Układ: x = bok (lewa strona dodatnia), y = góra, X = odległość od przodu auta. Metry. Modelujemy połowę x >= 0, reszta to lustro.
import ctypes
import numpy as np
import meshoptimizer as mo

_u, _f, _z = ctypes.POINTER(ctypes.c_uint), ctypes.POINTER(ctypes.c_float), ctypes.c_size_t      # paczka pip nie podaje typów argumentów
from meshoptimizer._loader import lib as _lib
_lib.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _z, _f, _z, _z, _f, _z, _f, _z, ctypes.POINTER(ctypes.c_ubyte), _z, ctypes.c_float, ctypes.c_uint, _f]; _lib.meshopt_simplifyWithAttributes.restype = _z

A = np.array
def kl(x, a=0., b=1.): return np.minimum(b, np.maximum(a, x))
def gl(x, a, b): t = kl((x - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10)   # gładki próg C2
def garb(x, s, w): t = kl(1 - np.abs(x - s) / w); return t * t * t * (t * (6 * t - 15) + 10)
def smax(a, b, k):                       # zaokrąglenie C2 o szerokości k
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * h * (4 - h) * k / 16
def smin(a, b, k): return -smax(-a, -b, k)

class Kr:
    """y(x): sześcienna krzywa B-sklejana prowadzona punktami; `blisko` = ile kroków dociągania do punktów (0 = najgładsza)."""
    def __init__(s, P, blisko=2, n=1500):
        P = A([p[:2] for p in P], float); Q = P.copy(); k = len(P); s.P = P
        if k < 3: P = Q = A([P[0], (P[0] + P[-1]) / 2, P[-1]]); k = 3
        def krz(C, t):
            E = np.vstack([2 * C[0] - C[1], C, 2 * C[-1] - C[-2]]); i = np.minimum(t.astype(int), k - 2); f = (t - i)[:, None]
            return ((1 - f) ** 3 * E[i] + (3 * f ** 3 - 6 * f ** 2 + 4) * E[i + 1] + (-3 * f ** 3 + 3 * f ** 2 + 3 * f + 1) * E[i + 2] + f ** 3 * E[i + 3]) / 6
        for _ in range(blisko): Q = Q + (P - krz(Q, np.arange(k, dtype=float)))
        C = krz(Q, np.linspace(0, k - 1, n * 3)); C = C[np.concatenate([[True], np.diff(np.maximum.accumulate(C[:, 0])) > 1e-9])]
        s.a, s.b = C[0, 0], C[-1, 0]; s.h = (s.b - s.a) / n; g = s.a + s.h * np.arange(-1, n + 2); s.t = np.interp(g, C[:, 0], C[:, 1]); s.t[0] = 2 * s.t[1] - s.t[2]; s.t[-1] = 2 * s.t[-2] - s.t[-3]; s.n = n
    def __call__(s, x):
        x = np.asarray(x, float); u = (np.clip(x, s.a, s.b) - s.a) / s.h; i = np.minimum(u.astype(int), s.n - 1); f = u - i; a, b, c, d = s.t[i], s.t[i + 1], s.t[i + 2], s.t[i + 3]
        y = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
        k = 12; return y + np.where(x < s.a, (x - s.a) * (s.t[1 + k] - s.t[1]) / (k * s.h), 0) + np.where(x > s.b, (x - s.b) * (s.t[s.n + 1] - s.t[s.n + 1 - k]) / (k * s.h), 0)

def obrys(P, r0=.0, zamk=True, krok=.006):
    """wielokąt z zaokrągleniami: [u, v, r?] -> gęsta łamana"""
    n = len(P); Q = []
    for i, p in enumerate(P):
        q = A(p[:2], float); r = p[2] if len(p) > 2 else r0
        if r <= 0 or (not zamk and i in (0, n - 1)): Q.append(q); continue
        a, b = A(P[i - 1][:2]) - q, A(P[(i + 1) % n][:2]) - q; la, lb = np.linalg.norm(a), np.linalg.norm(b); ra, rb = min(r, la * .495), min(r, lb * .495); a, b = q + a / la * ra, q + b / lb * rb
        for t in np.linspace(0, 1, max(4, int((ra + rb) / krok))): Q.append((1 - t) ** 2 * a + 2 * t * (1 - t) * q + t * t * b)
    return A(Q)

class Wiel:
    """odległość ze znakiem od obrysu (dodatnia w środku), liczona dokładnie do 0.12 m"""
    def __init__(s, P, r0=.0): s.Q = obrys(P, r0); s.lo, s.hi = s.Q.min(0) - .12, s.Q.max(0) + .12
    def __call__(s, u, v):
        w = np.full(len(u), -.12); m = (u > s.lo[0]) & (u < s.hi[0]) & (v > s.lo[1]) & (v < s.hi[1]); p = np.stack([u[m], v[m]], 1)
        if not len(p): return w
        d = np.full(len(p), 1e9); c = np.zeros(len(p), bool)
        for a, b in zip(s.Q, np.roll(s.Q, -1, 0)):
            e = b - a; L = e @ e
            if L < 1e-14: continue
            q = p - a; t = kl((q @ e) / L); z = q - t[:, None] * e; d = np.minimum(d, (z * z).sum(1))
            k = (a[1] > p[:, 1]) != (b[1] > p[:, 1]); c ^= k & (p[:, 0] < (e[0] * (p[:, 1] - a[1]) / (e[1] if e[1] else 1e-12) + a[0]))
        d = np.sqrt(d); w[m] = np.maximum(np.where(c, d, -d), -.12); return w

class Pole:
    """F(P) < 0 w środku; składowe normalizowane długością gradientu, więc zaokrąglenia mają metry"""
    def __init__(s, f): s.f = f
    def __call__(s, P): return s.f(P)
    def grad(s, P, h=.0012):
        G = np.empty_like(P)
        for i in range(3):
            d = np.zeros(3); d[i] = h; G[:, i] = (s.f(P + d) - s.f(P - d)) / (2 * h)
        return G
    def rzut(s, P, n=5):
        for _ in range(n): G = s.grad(P); P = P - G * kl(s.f(P) / np.maximum((G * G).sum(1), .05), -.02, .02)[:, None]
        return P
    def norm(s, P): G = s.grad(P); G[np.abs(P[:, 0]) < 1e-6, 0] = 0; return G / np.linalg.norm(G, axis=1)[:, None]
def nrm(f, P, h=.002):                   # f / |grad f|
    a = f(P); g = 0
    for i in range(3): d = np.zeros(3); d[i] = h; g = g + ((f(P + d) - a) / h) ** 2
    return a / np.sqrt(np.maximum(g, 1e-6))

def siatka(F, lo, hi, h):
    """powierzchnia F = 0 (surface nets), z rzutem wierzchołków na dokładną powierzchnię"""
    H = h * 5; g = [np.arange(l, u + H, H) for l, u in zip(lo, hi)]; n = [len(q) for q in g]
    C = np.stack(np.meshgrid(*[q[:-1] + H / 2 for q in g], indexing='ij'), -1).reshape(-1, 3); ok = np.abs(F(C)) < H * 1.35
    N = [(m - 1) * 5 + 1 for m in n]; val = np.full(N, 9., np.float32); maska = ok.reshape([m - 1 for m in n])
    m2 = np.zeros(N, bool); bl = np.argwhere(maska)
    for d in np.ndindex(6, 6, 6): m2[bl[:, 0] * 5 + d[0], bl[:, 1] * 5 + d[1], bl[:, 2] * 5 + d[2]] = True
    I = np.argwhere(m2); P = I * h + A(lo); v = np.concatenate([F(P[i:i + 400000]) for i in range(0, len(P), 400000)]); val[m2] = v
    s = val < 0; war = m2
    kom = np.full(N, -1, np.int64); K = bl.repeat(125, 0) * 5 + np.tile(A(list(np.ndindex(5, 5, 5))), (len(bl), 1)); K = K[(K < A(N) - 1).all(1)]
    ro = A(list(np.ndindex(2, 2, 2))); S = np.stack([s[tuple((K + r).T)] for r in ro], 1); K = K[(S.any(1)) & (~S.all(1))]
    V = np.zeros((len(K), 3)); ile = np.zeros(len(K))
    for a in range(8):
        for ax in range(3):
            if ro[a][ax]: continue
            b = ro[a].copy(); b[ax] = 1; va, vb = val[tuple((K + ro[a]).T)], val[tuple((K + b).T)]; m = (va < 0) != (vb < 0); t = np.where(m, va / np.where(m, va - vb, 1), 0)
            p = ro[a] + t[:, None] * (b - ro[a]); V[m] += p[m]; ile[m] += 1
    V = (K + V / ile[:, None]) * h + A(lo); kom[tuple(K.T)] = np.arange(len(K)); T = []
    for ax in range(3):
        b, c = (ax + 1) % 3, (ax + 2) % 3; e = np.eye(3, dtype=int); J = I[I[:, ax] < N[ax] - 1]; a = s[tuple(J.T)]; z = s[tuple((J + e[ax]).T)]; m = (a != z) & (J[:, b] > 0) & (J[:, c] > 0) & war[tuple((J + e[ax]).T)]; J, a = J[m], a[m]
        q = [kom[tuple((J - o).T)] for o in (0 * e[b], e[b], e[b] + e[c], e[c])]; q = np.stack(q, 1); m = (q >= 0).all(1); q, a = q[m], a[m]; q = np.where(a[:, None], q[:, :], q[:, ::-1]); T += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    T = np.concatenate(T); V = np.concatenate([F.rzut(V[i:i + 300000]) for i in range(0, len(V), 300000)]); return Skora(V, T, F)

class Skora:
    """kawałek poszycia leżący na polu F"""
    def __init__(s, V, T, F): s.V, s.T, s.F = V, T, F; s.zbij()
    def zbij(s):
        u, i = np.unique(s.T, return_inverse=True); s.V = s.V[u]; s.T = i.reshape(-1, 3); return s
    def __len__(s): return len(s.T)
    def tnij(s, g, *prog):
        """dzieli na część g > prog[0] oraz g < prog[-1]; granice dokładne (dociągane siecznymi)"""
        w = []; G = g(s.V) if len(s.V) else np.zeros(0)
        for c, zn in ((prog[0], 1), (prog[-1], -1)): w.append(s._pol(lambda P: zn * (g(P) - c), zn * (G - c)))
        return w
    def _pol(s, g, G):
        G = np.where(np.abs(G) < 1e-7, 1e-7, G); I = G > 0; k = I[s.T].sum(1); V = s.V; T3 = s.T[k == 3]; T = s.T[(k > 0) & (k < 3)]
        if not len(T): return Skora(V, T3, s.F)
        for _ in range(2): k = I[T].sum(1); j = I[T[:, 0]] != (k == 1); T = np.where(j[:, None], T[:, [1, 2, 0]], T)   # wierzchołek samotny na początek
        k = I[T].sum(1); kr = np.sort(np.concatenate([T[:, [0, 1]], T[:, [0, 2]]]), 1); u, inv = np.unique(kr, axis=0, return_inverse=True); inv = inv.ravel()
        a, b, ga, gb = V[u[:, 0]], V[u[:, 1]], G[u[:, 0]], G[u[:, 1]]; t0, t1, f0, f1 = np.zeros(len(u)), np.ones(len(u)), ga, gb
        for _ in range(4):
            t = np.clip(t0 - f0 * (t1 - t0) / np.where(np.abs(f1 - f0) < 1e-12, 1e-12, f1 - f0), t0 + .02 * (t1 - t0), t1 - .02 * (t1 - t0)); p = a + t[:, None] * (b - a); f = g(p); m = (f > 0) == (f0 > 0); t0, f0, t1, f1 = np.where(m, t, t0), np.where(m, f, f0), np.where(m, t1, t), np.where(m, f1, f)
        p = s.F.rzut(a + t[:, None] * (b - a), 2); x0 = (np.abs(a[:, 0]) < 1e-7) & (np.abs(b[:, 0]) < 1e-7); p[x0, 0] = 0; q, r = inv[:len(T)] + len(V), inv[len(T):] + len(V); V = np.concatenate([V, p])
        o = k == 1; d = ~o; return Skora(V, np.concatenate([T3, np.stack([T[o, 0], q[o], r[o]], 1), np.stack([q[d], T[d, 1], T[d, 2]], 1), np.stack([q[d], T[d, 2], r[d]], 1)]), s.F)
    def rob(s, blad, maxk=.09):
        """upraszcza z zachowaniem kształtu (błąd w metrach), dzieli za długie krawędzie"""
        if not len(s.T): return s
        _, a, b = np.unique(np.round(s.V / .0004).astype(np.int64), axis=0, return_index=True, return_inverse=True); V = s.V[a]; T = b.ravel()[s.T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])].astype(np.uint32)   # spaw: bez tego krawędzie cięcia blokują upraszczanie
        if not len(T): return s
        L = np.ptp(V, axis=0).max(); N = s.F.norm(V); wy = np.empty(T.size, np.uint32)
        n = mo.simplify_with_attributes(wy, T.ravel(), V.astype(np.float32), N.astype(np.float32), A([min(8, .02 / blad) * blad / L] * 3, np.float32), None, target_index_count=6, target_error=float(blad / max(L, 1e-6)))
        if not (n if isinstance(n, int) else n[0]): return s
        q = Skora(V, wy[:n if isinstance(n, int) else n[0]].reshape(-1, 3).astype(int), s.F)
        for _ in range(5):
            if not dziel(q, maxk): break
        return q
    def brzeg(s):
        e = np.concatenate([s.T[:, [0, 1]], s.T[:, [1, 2]], s.T[:, [2, 0]]]); k = np.sort(e, 1); u, i, c = np.unique(k, axis=0, return_inverse=True, return_counts=True); e = e[c[i.ravel()] == 1]
        return e[~((np.abs(s.V[e[:, 0], 0]) < 1e-5) & (np.abs(s.V[e[:, 1], 0]) < 1e-5))]

def uprosc(V, T, blad):                  # zwykłe uproszczenie siatki spoza pola F
    L = np.ptp(V, axis=0).max(); w = np.empty(T.size, np.uint32); n = mo.simplify_with_attributes(w, T.ravel().astype(np.uint32), V.astype(np.float32), V.astype(np.float32), np.zeros(3, np.float32), None, target_index_count=60, target_error=float(blad / L)); T = w[:n].reshape(-1, 3).astype(int); u, i = np.unique(T, return_inverse=True); return V[u], i.reshape(-1, 3)

def odchudz(d, blad):
    """uproszczenie gotowej bryły (V, N, m, T) z zachowaniem normalnych i granic materiałów"""
    V, N, m, T = d; w = []
    for k in np.unique(m):
        t = T[m[T[:, 0]] == k]; u, i = np.unique(t, return_inverse=True); v = V[u].astype(np.float32); L = float(np.ptp(v, axis=0).max()); i = i.ravel().astype(np.uint32); o = np.empty(i.size, np.uint32)
        n = mo.simplify_with_attributes(o, i, v, N[u].astype(np.float32), A([blad * .5 / L] * 3, np.float32), None, target_index_count=12, target_error=float(blad / L)); n = n if isinstance(n, int) else n[0]; w.append(u[o[:n].reshape(-1, 3).astype(int)])
    T = np.concatenate(w); u, i = np.unique(T, return_inverse=True); return V[u], N[u], m[u], i.reshape(-1, 3)

def dziel(q, maxk):
    V, T = q.V, q.T; e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); u, i = np.unique(np.sort(e, 1), axis=0, return_inverse=True); i = i.reshape(3, -1).T; d = np.linalg.norm(V[u[:, 0]] - V[u[:, 1]], axis=1) > maxk
    if not d.any(): return False
    w = np.full(len(u), -1); w[d] = np.arange(d.sum()) + len(V); p = (V[u[d, 0]] + V[u[d, 1]]) / 2; x0 = (np.abs(V[u[d], 0]) < 1e-5).all(1); p = q.F.rzut(p, 3); p[x0, 0] = 0; V = np.concatenate([V, p]); N = []
    for t, k in zip(T, w[i]):
        m = [j for j in range(3) if k[j] >= 0]
        if not m: N.append(t); continue
        if len(m) == 3: N += [(t[0], k[0], k[2]), (k[0], t[1], k[1]), (k[2], k[1], t[2]), (k[0], k[1], k[2])]; continue
        j = m[0] if len(m) == 1 or (m[1] - m[0]) % 3 == 1 else m[1]; a, b, c = t[j], t[(j + 1) % 3], t[(j + 2) % 3]; x = k[j]
        if len(m) == 1: N += [(a, x, c), (x, b, c)]
        else: y = k[(j + 1) % 3]; N += [(x, b, y), (a, x, y), (a, y, c)]
    q.V, q.T = V, A(N, int); return True

class Bryly:
    """zbiór gotowych siatek: wierzchołki, normalne, materiał"""
    def __init__(s): s.V, s.N, s.M, s.T, s.n = [], [], [], [], 0
    def dodaj(s, V, N, T, m):
        if not len(T): return s
        s.V.append(np.asarray(V, float)); s.N.append(np.asarray(N, float)); s.T.append(np.asarray(T, int) + s.n); s.M.append(np.full(len(V), m, np.uint8) if np.isscalar(m) else m); s.n += len(V); return s
    def dane(s): return (np.concatenate(s.V), np.concatenate(s.N), np.concatenate(s.M), np.concatenate(s.T)) if s.n else None

def plyta(B, sk, m, off=0., r=.0025, glab=.014, pier=2, tyl=None):
    """blacha: poszycie (przesunięte o off wzdłuż normalnej) + zaokrąglony rant zawinięty do środka na `glab`; tyl = (grubość, materiał) spodniej strony"""
    if not len(sk): return
    V, T = sk.V, sk.T; N = sk.F.norm(V); W = V + N * off; B.dodaj(W, N, T, m)
    if tyl: B.dodaj(V - N * tyl[0], -N, T[:, ::-1], tyl[1])
    if not glab: return
    e = sk.brzeg()
    if not len(e): return
    d = W[e[:, 1]] - W[e[:, 0]]; d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; b = np.zeros_like(V); w = np.zeros(len(V))
    for k in (0, 1): c = np.cross(d, N[e[:, k]]); np.add.at(b, e[:, k], c); np.add.at(w, e[:, k], 1)
    u, i = np.unique(e, return_inverse=True); i = i.reshape(-1, 2); b, w = b[u], w[u]; l = np.linalg.norm(b, axis=1); b = b / np.maximum(l, 1e-6)[:, None]; mit = np.minimum(1.6, w / np.maximum(l, 1e-6)); x0 = np.abs(V[u, 0]) < 1e-5; b[x0, 0] = 0
    p, n = W[u], N[u]; P, Q = [p], [n]
    for a in (np.arange(1, pier + 1) / pier * np.pi / 2 if pier else []): P.append(p + b * (mit * r * np.sin(a))[:, None] - n * r * (1 - np.cos(a))); Q.append(n * np.cos(a) + b * np.sin(a))
    P.append(P[-1] - n * glab); Q.append(b if pier else b); 
    if not pier: P[0] = p; Q[0] = b
    k = len(u); Z = []
    for j in range(len(P) - 1): a, c = i[:, 0] + j * k, i[:, 1] + j * k; Z += [np.stack([a, a + k, c], 1), np.stack([c, a + k, c + k], 1)]
    B.dodaj(np.concatenate(P), np.concatenate(Q), np.concatenate(Z), m)

# --- bryły pomocnicze ---
def normalne(V, T, kat=38):
    """rozdziela wierzchołki na ostrych krawędziach i liczy normalne"""
    V, T = np.asarray(V, float), np.asarray(T, int); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ok = np.linalg.norm(f, axis=1) > 1e-13; T, f = T[ok], f[ok]; fj = f / np.linalg.norm(f, axis=1)[:, None]
    kl_ = np.unique(np.round(V * 2e4).astype(np.int64), axis=0, return_inverse=True)[1].ravel()[T]; pr = np.cos(np.radians(kat)); N = np.zeros((len(T), 3, 3)); wg = {}
    for i, t in enumerate(kl_):
        for j in range(3): wg.setdefault(t[j], []).append((i, j))
    for l in wg.values():
        i = A([q[0] for q in l]); D = (fj[i] @ fj[i].T > pr) @ f[i]
        for q, d in zip(l, D): N[q] = d
    N = N.reshape(-1, 3); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; W = V[T].reshape(-1, 3); u, a, b = np.unique(np.round(np.hstack([W * 2e4, N * 400])).astype(np.int64), axis=0, return_index=True, return_inverse=True); return W[a], N[a], b.reshape(-1, 3)
def obrot(rx=0, ry=0, rz=0):             # oś X auta = ku tyłowi
    c, s = np.cos, np.sin; X = A([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]]); Y = A([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); Z = A([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]]); return Z @ Y @ X
def wstaw(B, V, T, m, poz=(0, 0, 0), R=None, kat=38):
    V = np.asarray(V, float); V = V if R is None else V @ R.T; V, N, T = normalne(V + A(poz), T, kat); B.dodaj(V, N, T, m)
def krata(P, zu=False, zv=False):        # P[i][j] -> trójkąty siatki parametrycznej
    P = np.asarray(P, float); a, b = P.shape[:2]; i, j = np.meshgrid(np.arange(a - (not zu)), np.arange(b - (not zv)), indexing='ij'); i, j = i.ravel(), j.ravel(); q = lambda i, j: (i % a) * b + j % b; return P.reshape(-1, 3), np.concatenate([np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1)], 1), np.stack([q(i, j), q(i + 1, j + 1), q(i, j + 1)], 1)])
UST = dict(seg=9)                        # ograniczenie zaokrągleń skrzynek przy niższych LOD
def pudlo(B, m, sx, sy, sX, poz, R=None, r=.02, seg=2, wyp=0.):
    """skrzynka z zaokrąglonymi krawędziami; wyp = wypukłość ścian"""
    seg = min(seg, UST['seg']); r = min(r, sx * .49, sy * .49, sX * .49); s = A([sx, sy, sX]) / 2; V, T, n = [], [], 0
    li = [np.concatenate([-(h - r) - r * np.cos(np.linspace(0, np.pi / 2, seg + 1))[0:], (h - r) + r * np.sin(np.linspace(0, np.pi / 2, seg + 1))]) for h in s]
    if not seg: li, r = [A([-h, h]) for h in s], 1e-7
    for ax in range(3):
        b, c = (ax + 1) % 3, (ax + 2) % 3
        for z in (-1, 1):
            u, v = np.meshgrid(li[b], li[c], indexing='ij'); P = np.zeros(u.shape + (3,)); P[..., b], P[..., c], P[..., ax] = u, v, z * s[ax]; Q = np.clip(P, -(s - r), s - r); d = P - Q; l = np.linalg.norm(d, axis=-1, keepdims=True); P = Q + d / np.maximum(l, 1e-9) * r
            if wyp: P[..., ax] += z * wyp * (1 - (u / s[b]) ** 2) * (1 - (v / s[c]) ** 2)
            w, t = krata(P); V.append(w); T.append((t if z < 0 else t[:, ::-1])[:, ::-1] + n); n += len(w)
    wstaw(B, np.concatenate(V), np.concatenate(T), m, poz, R, 50 if seg > 1 else 30)
def toczone(B, m, pr, poz, os=(0, 0, 1), seg=24, kat=38, luk=None):
    """bryła obrotowa: pr = [(promień, wzdłuż osi)]"""
    os = A(os, float) / np.linalg.norm(os); h = A([0, 1, 0.]) if abs(os[1]) < .9 else A([1, 0, 0.]); u = np.cross(h, os); u /= np.linalg.norm(u); v = np.cross(os, u); a = np.arange(seg) / seg * 2 * np.pi if luk is None else np.linspace(luk[0], luk[1], seg)
    P = [[A(poz) + os * z + r * (u * np.cos(q) + v * np.sin(q)) for q in a] for r, z in pr]; V, T = krata(P, zv=luk is None); wstaw(B, V, T[:, ::-1], m, kat=kat)
def walec(B, m, a, b, r, seg=14, r2=None): a, b = A(a, float), A(b, float); L = np.linalg.norm(b - a); toczone(B, m, [(0, 0), (r, 0), (r2 or r, L), (0, L)], a, b - a, seg)
def rura(B, m, P, r, seg=24, rad=7, kon=False):
    P = A(P, float); t = np.linspace(0, len(P) - 1, seg + 1); E = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); i = np.minimum(t.astype(int), len(P) - 2); f = (t - i)[:, None]; a, b, c, d = E[i], E[i + 1], E[i + 2], E[i + 3]; C = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; u = np.cross(D[0], [0, 1, 0.] if abs(D[0][1]) < .9 else [1, 0, 0.]); G = []
    for c, d in zip(C, D): u = u - d * (u @ d); u /= np.linalg.norm(u); v = np.cross(d, u); G.append([c + r * (u * np.cos(q) + v * np.sin(q)) for q in np.arange(rad) / rad * 2 * np.pi])
    if kon: G = [[C[0]] * rad] + G + [[C[-1]] * rad]
    V, T = krata(G, zv=True); wstaw(B, V, T[:, ::-1], m, kat=60)
def bryla4(B, m, s, poz, R=None, e1=.5, e2=.5, seg=(20, 12), f=None, kat=70):
    """superelipsoida (e < 1 = kanciasto-obła) z odkształceniem f(P)"""
    w = lambda c, e: np.sign(c) * np.abs(c) ** e; a, b = np.meshgrid(np.linspace(-np.pi / 2, np.pi / 2, seg[1]), np.arange(seg[0]) / seg[0] * 2 * np.pi, indexing='ij')
    P = np.stack([s[0] * w(np.cos(a), e1) * w(np.cos(b), e2), s[1] * w(np.sin(a), e1), s[2] * w(np.cos(a), e1) * w(np.sin(b), e2)], -1); P = P if f is None else f(P); V, T = krata(P, zv=True); wstaw(B, V, T, m, poz, R, kat)

def przerob(D, X, Y, sx, **nowe):
    """nowe auto z danych podobnego: X i Y to pary (stare, nowe) punktów charakterystycznych, sx – skala szerokości; reszta pól zastępuje stare"""
    def m(P): a, b = map(A, zip(*P)); return lambda v: round(float(np.interp(v, a, b) + min(v - a[0], 0) + max(v - a[-1], 0)), 4)
    fx, fy = m(X), m(Y); s = lambda v: round(v * sx, 4); r = lambda P, *f: [tuple(g(v) for g, v in zip(f, q)) + tuple(q[len(f):]) for q in P]; Q = dict(D)
    for n in ('drzwiP', 'drzwiP_przod', 'drzwiT'): Q[n] = r(D[n], fx, fy)
    for n in ('nos', 'tyl'): Q[n] = r(D[n], fy, fx if n == 'tyl' else (lambda v: v))
    for n in ('szP', 'szT'): Q[n] = dict(D[n], p=r(D[n]['p'], s, fy))
    for n in ('zderzakP', 'zderzakT'): Q[n] = r(D[n], s, fy)
    Q['sek'] = r(D['sek'], lambda v: v, s); Q['dol'] = r(D['dol'], fx, fy); Q['kMaska'] = r(D['kMaska'], fx); Q['kDach'] = r(D['kDach'], fx); Q['podszybie'] = r(D['podszybie'], s, fx); Q['okna'] = [dict(o, p=r(o['p'], fx, fy)) for o in D['okna']]
    k = D['klapa']; Q['klapa'] = dict(X0=r(k['X0'], s, fx), y0=fy(k['y0']), szer=r(k['szer'], fy, s), szerX=r(k['szerX'], fx, s)); Q['blotnikY'] = fy(D['blotnikY'])
    Q['lampaT'] = dict(D['lampaT'], p=[(q[0], s(q[1]) if q[0] == 'f' else fx(q[1]), fy(q[2])) + tuple(q[3:]) for q in D['lampaT']['p']]); Q.update(nowe); Q['klapa'].update(nowe.get('klapaX', {})); return Q
