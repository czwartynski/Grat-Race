#!/usr/bin/env python3
"""Nagrani lektorzy: bierze kwestie z js/teksty.js (wszystkieKwestie()), dogrywa brakujące (Piper) do glosy/<skrót>.mp3
i zapisuje glosy/spis.js.
  python3 narzedzia/glosy.py               dogrywa brakujące, usuwa nieaktualne
  --lista  tylko policz   --procesy 4   --modele DIR (albo GLOSY_MODELE, domyślnie tts/)
  --kwestie plik.json  kwestie z pliku [{g,t}] zamiast z gry (próby; nic nie usuwa)
Wymaga: pip install piper-tts numpy, ffmpeg, node. Modele: DIR/{darkman,gosia,mc_speech}/**/*.onnx(+.json) z
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pl_PL-<nazwa>-medium.tar.bz2
Zmiana obsady (GLOSY) wymaga skasowania glosy/."""
import argparse, glob, json, os, re, subprocess, sys, unicodedata, warnings
from multiprocessing import Pool
warnings.filterwarnings('ignore', category=DeprecationWarning)

GRA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WYJ = os.path.join(GRA, 'glosy')
MODELE = os.environ.get('GLOSY_MODELE', os.path.join(GRA, 'tts'))
HZ = 22050

# klucz głosu: (model, tempo = length_scale, wysokość)
GLOSY = {
    'gracz': ('darkman', .98, 1.03),
    'mietek': ('mc_speech', 1.12, .90),
    'krzysztof': ('darkman', 1.04, .88),
    'grazyna': ('gosia', .88, 1.07),
    'mirek': ('mc_speech', .88, 1.10),
    'seba': ('darkman', .85, 1.15),
    'klient': ('mc_speech', 1.0, 1.0),
    'klientka': ('gosia', 1.0, 1.0),
    'starszy': ('mc_speech', 1.26, .82),
    'babcia': ('gosia', 1.24, .84),
    'spiker': ('darkman', .86, .96),
    'policja': ('mc_speech', 1.04, .85),
    'zenek': ('darkman', 1.1, 1.12),
    'radio': ('gosia', .92, .93),
    'diagnosta': ('darkman', 1.3, .80),
}


def norm(t):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', t)).strip()


def skrot(s):
    """FNV-1a 32 bit po jednostkach UTF-16, identycznie jak w js/glosy.js."""
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xffffffff
    return format(h, '08x')


def z_gry():
    kod = "const m = await import(process.argv[1]); process.stdout.write(JSON.stringify(await m.wszystkieKwestie()))"
    url = 'file://' + os.path.join(GRA, 'js', 'teksty.js')
    out = subprocess.run(['node', '--input-type=module', '-e', kod, url], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def wymowa(t):
    """Poprawki tylko dla syntezatora (skrót liczony z oryginału)."""
    t = t.replace('„', '"').replace('”', '"')
    t = re.sub(r'km/h', 'kilometrów na godzinę', t)
    t = re.sub(r'(?<=\d)\s*zł\b', ' złotych', t)
    t = re.sub(r'\bZENEK\b', 'Zenek', t)
    t = re.sub(r'[\U0001F000-\U0001FAFF\u2600-\u27BF*_]', '', t)
    return t


def zapisz_spis(skroty):
    tresc = ('// Tworzy narzedzia/glosy.py. S: skróty(głos|tekst) nagranych kwestii (glosy/<skrót>.mp3).\n'
             f'export const S = new Set({json.dumps(sorted(skroty), separators=(",", ":"))});\n')
    p = os.path.join(WYJ, 'spis.js')
    with open(p + '.tmp', 'w', encoding='utf-8') as f:
        f.write(tresc)
    os.replace(p + '.tmp', p)


def nagrane():
    return {os.path.basename(f)[:-4] for f in glob.glob(os.path.join(WYJ, '*.mp3'))}


# ---------- synteza (w procesach potomnych) ----------
_modele = {}


def model(nazwa, katalog):
    if nazwa not in _modele:
        import onnxruntime
        from piper import PiperVoice
        onnx = glob.glob(os.path.join(katalog, nazwa, '**', '*.onnx'), recursive=True)[0]
        so = onnxruntime.SessionOptions()
        so.intra_op_num_threads = 1
        v = PiperVoice.load(onnx)
        v.session = onnxruntime.InferenceSession(onnx, sess_options=so, providers=['CPUExecutionProvider'])
        _modele[nazwa] = v
    return _modele[nazwa]


def ff(dane, *a):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', '1', '-i', 'pipe:0', *a, 'pipe:1'],
                          input=dane, capture_output=True, check=True).stdout


def nagraj(zad):
    import numpy as np
    from piper import SynthesisConfig
    h, g, tekst, katalog = zad
    nazwa, tempo, wys = GLOSY[g]
    v = model(nazwa, katalog)
    # length_scale * wys, bo zmiana wysokości przez przepróbkowanie skraca nagranie
    cfg = SynthesisConfig(length_scale=tempo * wys, normalize_audio=False)
    czesci = [c.audio_float_array for c in v.synthesize(wymowa(tekst), cfg)]
    pauza = np.zeros(int(HZ * .2), np.float32)
    x = np.concatenate([y for c in czesci for y in (c, pauza)][:-1]).astype(np.float32)
    glosne = np.flatnonzero(np.abs(x) > .012 * np.abs(x).max())
    x = x[max(0, glosne[0] - int(HZ * .03)):glosne[-1] + int(HZ * .08)]
    if wys != 1:
        x = np.frombuffer(ff(x.tobytes(), '-af', f'asetrate={int(HZ * wys)},aresample={HZ}', '-f', 'f32le'), np.float32)
    # wyrównanie: RMS części mówionej ok. -18 dBFS, szczyty miękko ograniczone do ok. -2 dBFS
    mowa = x[np.abs(x) > .02 * np.abs(x).max()]
    x = x * (.125 / np.sqrt(np.mean(mowa ** 2)))
    a = np.abs(x)
    x = np.where(a > .5, np.sign(x) * (.5 + .3 * np.tanh((a - .5) / .3)), x).astype(np.float32)
    mp3 = ff(x.tobytes(), '-ar', str(HZ), '-c:a', 'libmp3lame', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3')
    p = os.path.join(WYJ, h + '.mp3')
    with open(p + '.tmp', 'wb') as f:
        f.write(mp3)
    os.replace(p + '.tmp', p)
    return h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lista', action='store_true')
    ap.add_argument('--procesy', type=int, default=min(4, os.cpu_count() or 1))
    ap.add_argument('--modele', default=MODELE)
    ap.add_argument('--kwestie')
    a = ap.parse_args()
    os.makedirs(WYJ, exist_ok=True)
    surowe = json.load(open(a.kwestie, encoding='utf-8')) if a.kwestie else z_gry()
    K, nieznane, szablony = {}, set(), 0
    for w in surowe:
        g, t = w['g'], norm(w['t'])
        if g not in GLOSY:
            nieznane.add(g)
        elif '${' in t:
            szablony += 1
        elif re.search(r'\w', t):
            K.setdefault(skrot(g + '|' + t), (g, t))
    mam = nagrane()
    brak = [(h, g, t, a.modele) for h, (g, t) in K.items() if h not in mam]
    stare = set() if a.kwestie else mam - set(K)
    print(f'kwestie: {len(K)}, nagrane: {len(set(K) & mam)}, do nagrania: {len(brak)}, nieaktualne: {len(stare)}', flush=True)
    if nieznane:
        print('UWAGA, nieznane głosy (pominięte):', ', '.join(sorted(nieznane)))
    if szablony:
        print('UWAGA, kwestie z niewypełnionym ${...} (pominięte):', szablony)
    if a.lista:
        return
    for h in stare:
        os.remove(os.path.join(WYJ, h + '.mp3'))
    bledy = 0
    if brak:
        with Pool(max(1, a.procesy)) as pula:
            try:
                for i, _ in enumerate(pula.imap_unordered(nagraj, brak), 1):
                    if i % 50 == 0 or i == len(brak):
                        zapisz_spis(nagrane())
                        print(f'  {i}/{len(brak)}', flush=True)
            except Exception as e:
                bledy = 1
                print('BŁĄD:', e)
    mam = nagrane()
    zapisz_spis(mam)
    rozmiar = sum(os.path.getsize(f) for f in glob.glob(os.path.join(WYJ, '*')))
    print(f'gotowe: {len(mam)} nagrań, {rozmiar / 1e6:.2f} MB')
    sys.exit(bledy)


if __name__ == '__main__':
    main()
