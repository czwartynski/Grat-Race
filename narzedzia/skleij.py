# Skleja zrzuty w jeden arkusz: python3 narzedzia/skleij.py wynik.jpg a.jpg b.jpg ...
import sys
from PIL import Image
L = [Image.open(f).convert('RGB').resize((640, 360)) for f in sys.argv[2:]]
o = Image.new('RGB', (1920, 360 * ((len(L) + 2) // 3)))
for i, m in enumerate(L): o.paste(m, (i % 3 * 640, i // 3 * 360))
o.save(sys.argv[1])
