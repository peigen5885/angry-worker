#!/usr/bin/env python3
"""Pack all public/assets/rig/*.png into a single Phaser 3 JSON Hash Texture Atlas."""
import glob
import json
import os
from PIL import Image

RIG_DIR = "/Users/peigen/ceshi/angry-worker/public/assets/rig"
OUT_PNG = "/Users/peigen/ceshi/angry-worker/public/assets/rig_atlas.png"
OUT_JSON = "/Users/peigen/ceshi/angry-worker/public/assets/rig_atlas.json"


def main() -> None:
    files = sorted(glob.glob(os.path.join(RIG_DIR, "*.png")))
    images = []
    for path in files:
        key = os.path.splitext(os.path.basename(path))[0]
        im = Image.open(path).convert("RGBA")
        images.append((key, im))

    # Shelf-pack into a clean power-of-2 width sheet
    ATLAS_W = 2048
    PAD = 4
    x, y, row_h = PAD, PAD, 0
    placements = []
    for key, im in images:
        w, h = im.size
        if x + w + PAD > ATLAS_W:
            x = PAD
            y += row_h + PAD
            row_h = 0
        placements.append((key, im, x, y, w, h))
        x += w + PAD
        row_h = max(row_h, h)

    atlas_h = y + row_h + PAD
    sheet = Image.new("RGBA", (ATLAS_W, atlas_h), (0, 0, 0, 0))
    frames = {}
    for key, im, px, py, w, h in placements:
        sheet.paste(im, (px, py))
        frames[key] = {
            "frame": {"x": px, "y": py, "w": w, "h": h},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
            "sourceSize": {"w": w, "h": h},
        }

    sheet.save(OUT_PNG, optimize=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump({"frames": frames, "meta": {"app": "angry-worker-packer", "format": "RGBA8888", "size": {"w": ATLAS_W, "h": atlas_h}, "scale": "1"}}, f)

    print(f"Packed {len(images)} rig sprites into {OUT_PNG} ({ATLAS_W}x{atlas_h}, {os.path.getsize(OUT_PNG)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
