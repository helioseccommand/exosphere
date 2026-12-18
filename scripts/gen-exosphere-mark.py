"""The Exosphere variant of the Heliosphere mark.

The MACHINE emblem (frontend/assets/icon.svg) redrawn on one 8-unit pixel grid: the same core,
three arcs facing the wind, nine rays, dither tail, beacon and corner brackets, with the top
bar's sun as the core and lime as the accent. Writes the asset files and the geometry module the
animated emblem reads, so the files and the component never drift apart.

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools==4.55.3 brotli==1.1.0
    /tmp/fonts/bin/python scripts/gen-exosphere-mark.py
"""
import math
import re
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "fonts" / "woff2"

P = 8  # cell pitch
CX, CY = 132, 128  # the core, where the MACHINE asset has it
SUN = ["0010100", "0000000", "1011101", "0011100", "1011101", "0000000", "0010100"]  # ExoTopMenu's BrandMark
R_OUT, R_MID, R_IN = 12, 9, 6


def ring(r):
    """Midpoint circle, the half facing the wind (a <= 0), ordered from the top round the left."""
    pts = set()
    x, y, d = r, 0, 1 - r
    while x >= y:
        for a, b in ((x, y), (y, x), (-y, x), (-x, y), (-x, -y), (-y, -x), (y, -x), (x, -y)):
            pts.add((a, b))
        y += 1
        if d < 0:
            d += 2 * y + 1
        else:
            x -= 1
            d += 2 * (y - x) + 1
    return sorted((p for p in pts if p[0] <= 0), key=lambda p: math.atan2(p[0], -p[1]))


OUTER = [p for i, p in enumerate(ring(R_OUT)) if i % 4 != 3]  # dashed: 3 on, 1 off
MID = ring(R_MID)
INNER = ring(R_IN)
CORE = [(x - 3, y - 3) for y, row in enumerate(SUN) for x, c in enumerate(row) if c == "1"]

# The nine rays: the grid dots along each of the asset's ray angles, lit.
RAY_ENDS = [(112.9, 19.7), (77.0, 32.7), (47.7, 57.3), (28.6, 90.4), (22.0, 128.0), (28.6, 165.6), (47.7, 198.7), (77.0, 223.3), (112.9, 236.3)]
_taken = set(ring(R_OUT)) | set(MID) | set(INNER) | {(a, b) for a in range(-3, 4) for b in range(-3, 4)}
RAYS = []
for ex, ey in RAY_ENDS:
    th = math.atan2(ey - CY, ex - CX)
    for k in range(19):
        c = (round(math.cos(th) * (4 + k / 2)), round(math.sin(th) * (4 + k / 2)))
        if c not in _taken and c not in RAYS:
            RAYS.append(c)

# The tail: columns widen and fade as the wind runs out, ending at the beacon.
WIND_SPEC = {5: (0, 6, 0.9), 6: (0, 6, 0.82), 7: (1, 5, 0.74), 8: (1, 5, 0.66), 9: (2, 4, 0.57), 10: (2, 4, 0.49), 11: (3, 3, 0.41), 12: (3, 3, 0.33)}
WIND = [(a, b, s, round(max(0.12, o - 0.08 * abs(b)), 2)) for a, (h, s, o) in WIND_SPEC.items() for b in range(-h, h + 1)]
BEACON = (13, 0)

# Sizes of a cell's square in each part.
SIZE = {"outer": 6, "mid": 6, "inner": 3, "core": 8, "ray": 1.6, "beacon": 8}

PALETTES = {
    "dark": dict(plate="#0a0b0d", ink="#f1f0ec", quiet="#8e8c97", accent="#cdf044", sky="#9dc4ff", ray="#8e8c97", grid="#55535c"),
    "light": dict(plate="#f1eff3", ink="#131316", quiet="#5f5d68", accent="#131316", sky="#45607f", ray="#5f5d68", grid="#a5a2ad"),
}
HEAD = 'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Heliosphere Security Command"'


def at(a, b, s):
    return CX + a * P - s / 2, CY + b * P - s / 2


def squares(cells, s):
    return "".join(f'<rect x="{at(a, b, s)[0]:g}" y="{at(a, b, s)[1]:g}" width="{s:g}" height="{s:g}"/>' for a, b in cells)


def icon_body(p, grid_id):
    wind = "".join(f'<rect x="{at(a, b, s)[0]:g}" y="{at(a, b, s)[1]:g}" width="{s}" height="{s}" opacity="{o:g}"/>' for a, b, s, o in WIND)
    bx, by = at(*BEACON, SIZE["beacon"])
    return (
        f'<defs><pattern id="{grid_id}" x="0" y="4" width="8" height="8" patternUnits="userSpaceOnUse"><rect x="3.2" y="3.2" width="1.6" height="1.6" fill="{p["grid"]}"/></pattern></defs>'
        f'<rect x="24" y="24" width="208" height="208" fill="url(#{grid_id})" opacity="0.35"/>'
        f'<g fill="none" stroke="{p["ink"]}" stroke-width="4" stroke-linecap="square"><path d="M20 52V20h32"/><path d="M204 20h32v32"/><path d="M236 204v32h-32"/><path d="M52 236H20v-32"/></g>'
        f'<g fill="{p["ray"]}">{squares(RAYS, SIZE["ray"])}</g>'
        f'<g fill="{p["accent"]}">{squares(OUTER, SIZE["outer"])}</g>'
        f'<g fill="{p["ink"]}">{squares(MID, SIZE["mid"])}</g>'
        f'<g fill="{p["sky"]}">{squares(INNER, SIZE["inner"])}</g>'
        f'<g fill="{p["accent"]}">{squares(CORE, SIZE["core"])}</g>'
        f'<g fill="{p["ink"]}">{wind}</g>'
        f'<rect x="{bx:g}" y="{by:g}" width="8" height="8" fill="{p["accent"]}"/>'
    )


def outline(font, text, size, wght, x, baseline):
    """Lettering as one path, so the files need no font."""
    f = TTFont(FONTS / font)
    if "fvar" in f:
        f = instancer.instantiateVariableFont(f, {"wght": wght})
    glyphs, cmap, k = f.getGlyphSet(), f.getBestCmap(), size / f["head"].unitsPerEm
    pen, pen_x = SVGPathPen(glyphs), 0.0
    for ch in text:
        name = cmap[ord(ch)]
        glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, x + pen_x, baseline)))
        pen_x += glyphs[name].width * k
    return re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group()):.2f}".rstrip("0").rstrip("."), pen.getCommands())


WORD_D = outline("pixelify-sans-var-normal-latin.woff2", "command", 92, 600, 198, 108)
TAG_D = outline("instrument-sans-var-normal-latin.woff2", "Heliosphere Security", 30, 500, 222, 140)
TAG_MARK = (200, 128, 12)  # the beacon, again, as the tagline's bullet


def icon(p, plate):
    bg = f'<rect width="256" height="256" fill="{p["plate"]}"/>' if plate else ""
    return f'<svg {HEAD} viewBox="0 0 256 256" width="256" height="256">{bg}{icon_body(p, "exo-grid")}</svg>\n'


def wordmark(p, plate):
    bg = f'<rect width="680" height="200" fill="{p["plate"]}"/>' if plate else ""
    x, y, s = TAG_MARK
    return (
        f'<svg {HEAD} viewBox="0 0 680 200" width="680" height="200">{bg}'
        f'<g transform="translate(20 28) scale(0.5625)">{icon_body(p, "exo-grid")}</g>'
        f'<path fill="{p["ink"]}" d="{WORD_D}"/><rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{p["accent"]}"/>'
        f'<path fill="{p["quiet"]}" d="{TAG_D}"/></svg>\n'
    )


def favicon():
    """The top bar's mark: the sun in ink on a lime plate. The full emblem is noise below 48px."""
    cells = "".join(f'<rect x="{x + 2}" y="{y + 2}" width="1" height="1"/>' for y, row in enumerate(SUN) for x, c in enumerate(row) if c == "1")
    return f'<svg {HEAD} viewBox="0 0 11 11" width="256" height="256" shape-rendering="crispEdges"><rect width="11" height="11" fill="#cdf044"/><g fill="#131316">{cells}</g></svg>\n'


def geometry_module():
    pairs = lambda cells: "[" + ", ".join(f"[{a}, {b}]" for a, b in cells) + "]"
    wind = "[" + ", ".join(f"[{a}, {b}, {s}, {o:g}]" for a, b, s, o in WIND) + "]"
    return f'''/** Generated by scripts/gen-exosphere-mark.py with assets/{icons,wordmarks}/*-exosphere*.svg: edit
 *  the script, not this file. Cells are [a, b] steps of {P} units from the core at ({CX}, {CY}). */

export type Cell = [number, number];
/** [a, b, size, opacity] */
export type WindCell = [number, number, number, number];

export const CELL_PITCH = {P};
export const CORE_X = {CX};
export const CORE_Y = {CY};
/** The square each part draws in its cell. */
export const CELL_SIZE = {{ outer: {SIZE["outer"]}, mid: {SIZE["mid"]}, inner: {SIZE["inner"]}, core: {SIZE["core"]}, ray: {SIZE["ray"]}, beacon: {SIZE["beacon"]} }} as const;

/** Termination shock: dashed, from the top round the windward side. */
export const ARC_OUTER: Cell[] = {pairs(OUTER)};
/** Heliopause: solid. */
export const ARC_MID: Cell[] = {pairs(MID)};
/** Inner arc: small cells. */
export const ARC_INNER: Cell[] = {pairs(INNER)};
/** The top bar's sun. */
export const CORE: Cell[] = {pairs(CORE)};
export const RAYS: Cell[] = {pairs(RAYS)};
export const WIND: WindCell[] = {wind};
export const BEACON: Cell = [{BEACON[0]}, {BEACON[1]}];

/** Lettering on the 680x200 stage: "command" in Pixelify Sans 600, the tagline in Instrument Sans 500. */
export const EXO_WORD_D = "{WORD_D}";
export const EXO_TAG_D = "{TAG_D}";
export const EXO_TAG_MARK = {{ x: {TAG_MARK[0]}, y: {TAG_MARK[1]}, size: {TAG_MARK[2]} }} as const;
'''


if __name__ == "__main__":
    icons = ROOT / "assets" / "icons"
    wordmarks = ROOT / "assets" / "wordmarks"
    dark, light = PALETTES["dark"], PALETTES["light"]
    (icons / "icon-exosphere.svg").write_text(icon(dark, True))
    (icons / "icon-exosphere-transparent.svg").write_text(icon(dark, False))
    (icons / "icon-exosphere-light.svg").write_text(icon(light, True))
    (icons / "favicon-exosphere.svg").write_text(favicon())
    (wordmarks / "wordmark-exosphere.svg").write_text(wordmark(dark, True))
    (wordmarks / "wordmark-exosphere-transparent.svg").write_text(wordmark(dark, False))
    (wordmarks / "wordmark-exosphere-light.svg").write_text(wordmark(light, True))
    (ROOT / "src" / "core" / "emblemGeometry.ts").write_text(geometry_module())
