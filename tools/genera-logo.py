"""
Genera i tracciati SVG del logo Cassiopea (scritta in Fraunces, sottotitolo in Jost)
e li salva in src/components/brand/logo-data.ts.
Le lettere diventano tracciati: il logo non dipende dal caricamento dei font.
Uso (dalla cartella del progetto):  pip install fonttools brotli && python3 tools/genera-logo.py
"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
NM = ROOT / "node_modules/@fontsource-variable"
fmt = lambda v: ("%.2f" % v).rstrip("0").rstrip(".")

def load(path, loc):
    return instancer.instantiateVariableFont(TTFont(path), loc)

def run(font, text, x0, y0, size, track=0.0):
    s = size / font["head"].unitsPerEm
    cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
    cmds, x = [], x0
    for ch in text:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs, fmt)
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, y0)))
        if pen.getCommands():
            cmds.append(pen.getCommands())
        x += hmtx[g][0] * s + track
    return " ".join(cmds), x - track

fr = load(NM / "fraunces/files/fraunces-latin-full-normal.woff2", {"opsz": 144, "wght": 560, "SOFT": 0, "WONK": 0})
jo = load(NM / "jost/files/jost-latin-wght-normal.woff2", {"wght": 500})

SIZE, TRACK = 100, 3          # altezza maiuscole = 70 unità, linea di base y = 0
left, x_cassi = run(fr, "CASSI", 0, 0, SIZE, TRACK)
cx = x_cassi + 43             # centro della tartaruga (la "O")
right, x_end = run(fr, "PEA", cx + 44, 0, SIZE, TRACK)
tag, x_tag = run(jo, "INCONTRI, FESTE E LABORATORI", 2, 27, 17, 1.6)

# Tartaruga vista dall'alto, centrata su (cx, -35): guscio ad anello = la "O"
cy = -35
def ellipse(x, y, rx, ry, sweep=1):
    return (f"M{fmt(x - rx)} {fmt(y)}a{fmt(rx)} {fmt(ry)} 0 1 {sweep} {fmt(2 * rx)} 0"
            f"a{fmt(rx)} {fmt(ry)} 0 1 {sweep} {fmt(-2 * rx)} 0Z")
shell = ellipse(cx, cy, 30, 36) + ellipse(cx, cy, 17, 25, 0)
head = ellipse(cx, cy - 50, 9.5, 12.5)
legs = [  # (x, y, rotazione, rx, ry): zampe anteriori più grandi, posteriori più piccole
    (cx - 32, cy - 23, 38, 11, 7.5), (cx + 32, cy - 23, -38, 11, 7.5),
    (cx - 30, cy + 25, -38, 9.5, 6.5), (cx + 30, cy + 25, 38, 9.5, 6.5),
]
# Stacco tra guscio e testa/zampe/coda: ellisse tolta con una maschera
gap = dict(cx=fmt(cx), cy=fmt(cy), rx=fmt(30 + 3), ry=fmt(36 + 3))
legs_d = [dict(cx=fmt(x), cy=fmt(y), rx=fmt(rx), ry=fmt(ry), rot=r) for x, y, r, rx, ry in legs]
tail = f"M{fmt(cx - 5.5)} {fmt(cy + 34)}L{fmt(cx)} {fmt(cy + 49)}L{fmt(cx + 5.5)} {fmt(cy + 34)}Z"

top, bottom_word, bottom_full = cy - 65, 14, 32
data = {
    "left": left, "right": right, "tagline": tag,
    "shell": shell, "head": head, "legs": legs_d, "tail": tail, "gap": gap,
    "center": [round(cx, 2), cy],
    "viewBox": {
        "full": [-3, top, round(x_end + 6, 2), bottom_full - top],
        "compact": [-3, top, round(x_end + 6, 2), bottom_word - top],
        "symbol": [round(cx - 58, 2), top, 116, 116],
    },
}
out = ROOT / "src/components/brand/logo-data.ts"
out.write_text(
    "// File generato da tools/genera-logo.py: non modificarlo a mano.\n"
    f"export const LOGO = {json.dumps(data, indent=2)} as const;\n"
)
print("scritto", out, "larghezza", round(x_end, 1), "fine sottotitolo", round(x_tag, 1))
