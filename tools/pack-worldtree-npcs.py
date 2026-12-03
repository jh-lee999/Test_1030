"""Pack authored four-direction sheets without redrawing or deforming a body.

Each source is 4 facings x 3 poses. One scale per character and one fixed crop
per facing preserve head size and foot placement through a blink or gesture.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'tools/sprite-sources/worldtree-npcs61'
DEST = ROOT / 'assets/worldtree-elias/journey-npcs.webp'
NAMES = ['gabia', 'naia', 'ifrit', 'belita', 'posher', 'maison', 'sari', 'veroo', 'mistletoe', 'eshur']
CELL, FEET = 64, 59


def pack():
    atlas = Image.new('RGBA', (CELL * 4, CELL * 3 * len(NAMES)))
    for person, name in enumerate(NAMES):
        poses = Image.new('RGBA', (CELL * 4, CELL * 3))
        source = Image.open(SOURCE / (name + '.webp')).convert('RGBA')
        frames, boxes = [], []
        for row in range(3):
            line = []
            for col in range(4):
                frame = source.crop((round(col * source.width / 4), round(row * source.height / 3),
                                     round((col + 1) * source.width / 4), round((row + 1) * source.height / 3)))
                # Discard near-transparent generation residue; preserve opaque art.
                frame.putalpha(frame.getchannel('A').point(lambda a: 255 if a >= 160 else 0))
                line.append(frame)
            frames.append(line)
        for col in range(4):
            bounds = [frames[row][col].getbbox() for row in range(3)]
            assert all(bounds), (name, col, 'empty frame')
            boxes.append((min(b[0] for b in bounds), min(b[1] for b in bounds),
                          max(b[2] for b in bounds), max(b[3] for b in bounds)))
        scale = min(54 / max(b[3] - b[1] for b in boxes), 58 / max(b[2] - b[0] for b in boxes))
        for col, box in enumerate(boxes):
            size = (round((box[2] - box[0]) * scale), round((box[3] - box[1]) * scale))
            for row in range(3):
                sprite = frames[row][col].crop(box).resize(size, Image.Resampling.NEAREST)
                poses.alpha_composite(sprite, (col * CELL + (CELL - size[0]) // 2,
                                              row * CELL + FEET - size[1]))
        # One small palette across every facing/pose, matching Butter's flat
        # colour clusters and eliminating high-resolution shading residue.
        packed = poses.convert('RGB').quantize(colors=32, method=Image.Quantize.MEDIANCUT,
                                               dither=Image.Dither.NONE).convert('RGBA')
        packed.putalpha(poses.getchannel('A'))
        atlas.alpha_composite(packed, (0, person * CELL * 3))
    atlas.save(DEST, lossless=True, method=6)
    print(f'{DEST.relative_to(ROOT)}: {atlas.size}, {DEST.stat().st_size} bytes, {len(NAMES) * 12} frames')


if __name__ == '__main__':
    pack()
