"""Bake the six field monsters at Butter's native scale and foot anchor."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/worldtree-plush'
SOURCE = ROOT / 'tools/sprite-sources/worldtree-field-profiles.png'
CELL, PAD, FOOT = 64, 8, 59
FRAME = CELL + 2 * PAD

# Keys in the painted master are front, left, back, left anticipation,
# left contact, front contact and back contact. Each action has its own silhouette.
REST, LISTEN, STEP_A, PASSING, STEP_B, BRACE, WIND, RELEASE, STRIKE, SETTLE, FLINCH, STAGGER = range(12)
# Strength of upper-body lean and leg motion for each species.
WEIGHTS = [(1.2, .65), (.85, 1.35), (.50, .90), (.80, .65), (.70, 1.15), (1.10, .55)]
# Lean towards the facing direction, upper-body compression, alternating foot.
MOTION = [(0, 0, 0), (0, -1, 0), (-1, 1, -2), (0, -1, 1), (1, 1, 2),
          (-2, 2, 0), (-3, 3, 0), (-1, 2, 0), (0, 0, 0), (-1, -1, 0),
          (-3, 3, 0), (-2, 4, -1)]


def pose(key, kind, lateral, back, frame):
    if frame in (REST, STRIKE) or (frame == WIND and lateral):
        return key
    lean, squash, step = MOTION[frame]
    flex, gait = WEIGHTS[kind]
    left, top, right, bottom = key.getbbox()
    height = bottom - top
    anchor = FOOT + PAD - 1
    out = Image.new('RGBA', (FRAME, FRAME))
    src, dst = key.load(), out.load()
    # Inverse sampling keeps pixels connected as the torso rocks over planted feet.
    for y in range(max(0, top - 6), min(FRAME, bottom + 5)):
        upper = max(0, min(1, (anchor - y) / height))
        legs = max(0, min(1, (y - (anchor - height * .32)) / (height * .27)))
        for x in range(max(0, left - 6), min(FRAME, right + 6)):
            side = max(-1, min(1, (x - FRAME / 2) / 10))
            if lateral:
                dx = -lean * flex * upper + legs * step * gait
                dy = step * legs * side * gait
            else:
                dx = (step or lean * .35) * upper * flex
                dy = (1 if back else -1) * lean * upper * .55 + step * legs * side * gait
            sx, sy = round(x - dx), round(y - dy - squash * upper)
            if 0 <= sx < FRAME and 0 <= sy < FRAME:
                dst[x, y] = src[sx, sy]
    return out


def soften_corners(cel):
    # Mix in one fifth of a neighbour only where two adjacent pixels agree
    # on a corner. Straight strokes and isolated marks (eyes, teeth) stay crisp.
    # Premultiplication keeps partially covered outlines the color of the ink.
    source = cel.convert('RGBa')
    output = source.copy()
    src, dst = source.load(), output.load()
    left, top, right, bottom = cel.getbbox()
    for y in range(max(1, top), min(cel.height - 1, bottom)):
        for x in range(max(1, left), min(cel.width - 1, right)):
            center = src[x, y]
            n, e, s, w = src[x, y-1], src[x+1, y], src[x, y+1], src[x-1, y]
            if n == s or e == w:
                continue
            corners = [a for a, b in ((n, e), (e, s), (s, w), (w, n)) if a == b and a != center]
            if corners:
                retained = 5 - len(corners)
                dst[x, y] = tuple((retained * c + sum(adjacent) + 2) // 5
                                  for c, *adjacent in zip(center, *corners))
    return output.convert('RGBA')


def build():
    master = Image.open(SOURCE).convert('RGBA')
    assert master.size == (7 * FRAME, 6 * FRAME)
    sheet = Image.new('RGBA', (12 * FRAME, 6 * 4 * FRAME))
    fallback = Image.new('RGBA', (4 * CELL, 6 * CELL))
    for kind in range(6):
        keys = [master.crop((i * FRAME, kind * FRAME, (i + 1) * FRAME, (kind + 1) * FRAME))
                for i in range(7)]
        for face in range(4):  # down, left, right, up, as on Butter's sheet
            lateral = face in (1, 2)
            neutral = keys[(0, 1, 1, 2)[face]]
            contact = keys[(5, 4, 4, 6)[face]]
            for frame in range(12):
                key = neutral
                if frame in (RELEASE, STRIKE):
                    key = contact
                elif frame == WIND and lateral:
                    key = keys[3]
                cel = soften_corners(pose(key, kind, lateral, face == 3, frame))
                if face == 2:
                    cel = ImageOps.mirror(cel)
                x, y, r, b = cel.getbbox()
                assert min(x, y, FRAME - r, FRAME - b) >= 1, (kind, face, frame)
                if frame == REST:
                    assert min(x, y, FRAME - r, FRAME - b) >= PAD, (kind, face)
                    fallback.paste(cel.crop((PAD, PAD, FRAME - PAD, FRAME - PAD)), (face * CELL, kind * CELL))
                sheet.paste(cel, (frame * FRAME, (kind * 4 + face) * FRAME))
    sheet.save(OUT / 'small-foes.webp', lossless=True, method=6)
    fallback.save(OUT / 'field-monster-turns.webp', lossless=True, method=6)


if __name__ == '__main__':
    build()
