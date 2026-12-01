#!/usr/bin/env python3
"""Slice AI-generated white-background sprite sheets into clean transparent PNG assets."""

from collections import deque
from pathlib import Path
import sys
import numpy as np
from PIL import Image


def flood_fill_white_to_alpha(img: Image.Image, white_thresh: int = 232, soft_thresh: int = 205) -> Image.Image:
    """Remove exterior white background via BFS flood-fill from borders, preserving interior whites."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape

    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)

    # Near-white and low-saturation check
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    is_near_white = (min_c >= white_thresh) & ((max_c - min_c) <= 28)

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    # Seed from all 4 borders
    for x in range(w):
        if is_near_white[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_near_white[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_near_white[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_near_white[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_near_white[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Set exterior background alpha = 0
    arr[visited, 3] = 0

    # Soften 1-pixel fringe adjacent to transparent background
    bg = visited
    adj = np.zeros((h, w), dtype=bool)
    adj[1:, :] |= bg[:-1, :]
    adj[:-1, :] |= bg[1:, :]
    adj[:, 1:] |= bg[:, :-1]
    adj[:, :-1] |= bg[:, 1:]

    fringe = adj & (~bg) & (min_c >= soft_thresh) & ((max_c - min_c) <= 35)
    # Scale alpha down gently on bright fringe pixels
    if np.any(fringe):
        brightness = min_c[fringe].astype(np.float32)
        alpha_factor = np.clip((white_thresh - brightness) / max(1, white_thresh - soft_thresh), 0.1, 1.0)
        arr[fringe, 3] = (arr[fringe, 3].astype(np.float32) * alpha_factor).astype(np.uint8)

    return Image.fromarray(arr, mode="RGBA")


def trim_alpha(img: Image.Image, pad: int = 6) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    left, top, right, bottom = bbox
    left = max(0, left - pad)
    top = max(0, top - pad)
    right = min(img.width, right + pad)
    bottom = min(img.height, bottom + pad)
    return img.crop((left, top, right, bottom))


def slice_grid(
    src_path: Path,
    out_dir: Path,
    names: list[str],
    rows: int = 2,
    cols: int = 2,
    target_height: int | None = 360,
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    im = Image.open(src_path)
    cw = im.width // cols
    ch = im.height // rows

    idx = 0
    for r in range(rows):
        for c in range(cols):
            if idx >= len(names):
                return
            name = names[idx]
            idx += 1
            if not name:
                continue
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            clean = trim_alpha(flood_fill_white_to_alpha(cell))
            if target_height and clean.height > 0:
                scale = target_height / clean.height
                new_w = max(1, round(clean.width * scale))
                clean = clean.resize((new_w, target_height), Image.Resampling.LANCZOS)
            out_path = out_dir / f"{name}.png"
            clean.save(out_path)
            print(f"Saved {out_path} ({clean.width}x{clean.height})")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode == "grid":
        # usage: extract_sprites.py grid <src> <out_dir> <rows> <cols> <target_h> <name1,name2,...>
        src = Path(sys.argv[2])
        out_dir = Path(sys.argv[3])
        rows = int(sys.argv[4])
        cols = int(sys.argv[5])
        target_h = int(sys.argv[6]) if int(sys.argv[6]) > 0 else None
        names = sys.argv[7].split(",")
        slice_grid(src, out_dir, names, rows, cols, target_h)
    elif mode == "crop_box":
        # usage: extract_sprites.py crop_box <src> <out_path> <x0_pct> <y0_pct> <x1_pct> <y1_pct> <target_h>
        src = Path(sys.argv[2])
        out_path = Path(sys.argv[3])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src)
        x0 = int(float(sys.argv[4]) * im.width)
        y0 = int(float(sys.argv[5]) * im.height)
        x1 = int(float(sys.argv[6]) * im.width)
        y1 = int(float(sys.argv[7]) * im.height)
        target_h = int(sys.argv[8]) if int(sys.argv[8]) > 0 else None
        cell = im.crop((x0, y0, x1, y1))
        clean = trim_alpha(flood_fill_white_to_alpha(cell))
        if target_h and clean.height > 0:
            scale = target_h / clean.height
            clean = clean.resize((max(1, round(clean.width * scale)), target_h), Image.Resampling.LANCZOS)
        clean.save(out_path)
        print(f"Saved {out_path} ({clean.width}x{clean.height})")
