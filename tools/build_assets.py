#!/usr/bin/env python3
"""Build crisp, artifact-free transparent sprites and seamless sunset office stage from AI artwork."""

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path("/Users/peigen/ceshi/angry-worker")
ASSETS = ROOT / "public" / "assets"

MOCKUP_SRC = Path("/Users/peigen/.gemini/antigravity/brain/80cd146b-921a-484d-a381-f7a507545954/angry_worker_gameplay_mockup_1796110324400.jpg")
PARTS_SRC = Path("/Users/peigen/.gemini/antigravity/brain/80cd146b-921a-484d-a381-f7a507545954/character_parts_sheet_1796110402456.jpg")
POSES_SRC = Path("/Users/peigen/.gemini/antigravity/brain/80cd146b-921a-484d-a381-f7a507545954/xiaowang_pose_sheet_1796111818780.jpg")


def flood_fill_white_to_alpha(img: Image.Image, white_thresh: int = 230, soft_thresh: int = 198) -> Image.Image:
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape

    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    is_near_white = (min_c >= white_thresh) & ((max_c - min_c) <= 28)

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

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

    arr[visited, 3] = 0

    adj = np.zeros((h, w), dtype=bool)
    adj[1:, :] |= visited[:-1, :]
    adj[:-1, :] |= visited[1:, :]
    adj[:, 1:] |= visited[:, :-1]
    adj[:, :-1] |= visited[:, 1:]
    fringe = adj & (~visited) & (min_c >= soft_thresh) & ((max_c - min_c) <= 36)
    if np.any(fringe):
        brightness = min_c[fringe].astype(np.float32)
        factor = np.clip((white_thresh - brightness) / max(1, white_thresh - soft_thresh), 0.12, 1.0)
        arr[fringe, 3] = (arr[fringe, 3].astype(np.float32) * factor).astype(np.uint8)

    return Image.fromarray(arr, mode="RGBA")


def keep_largest_component(img: Image.Image, min_ratio: float = 0.08) -> Image.Image:
    """Remove stray detached fragments from neighboring poses inside a crop box."""
    arr = np.array(img, dtype=np.uint8)
    alpha = arr[:, :, 3] > 20
    h, w = alpha.shape
    comp_id = np.zeros((h, w), dtype=np.int32)
    sizes: list[int] = [0]
    touches_edge: list[bool] = [False]
    cid = 0

    for y in range(h):
        for x in range(w):
            if alpha[y, x] and comp_id[y, x] == 0:
                cid += 1
                q = deque([(y, x)])
                comp_id[y, x] = cid
                cnt = 0
                edge = False
                while q:
                    cy, cx = q.popleft()
                    cnt += 1
                    if cy <= 1 or cy >= h - 2 or cx <= 1 or cx >= w - 2:
                        edge = True
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and alpha[ny, nx] and comp_id[ny, nx] == 0:
                            comp_id[ny, nx] = cid
                            q.append((ny, nx))
                sizes.append(cnt)
                touches_edge.append(edge)

    if cid <= 1:
        return img

    max_size = max(sizes[1:])
    keep = np.zeros(cid + 1, dtype=bool)
    for k in range(1, cid + 1):
        if sizes[k] == max_size or (sizes[k] >= max_size * min_ratio and not touches_edge[k]):
            keep[k] = True

    mask_keep = keep[comp_id]
    arr[~mask_keep, 3] = 0
    return Image.fromarray(arr, mode="RGBA")


def trim_and_scale(img: Image.Image, target_h: int | None = None, pad: int = 4) -> Image.Image:
    bbox = img.getbbox()
    if bbox:
        l, t, r, b = bbox
        img = img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))
    if target_h and img.height > 0:
        scale = target_h / img.height
        img = img.resize((max(1, round(img.width * scale)), target_h), Image.Resampling.LANCZOS)
    return img


def extract_crop(
    src: Image.Image,
    box_pct: tuple[float, float, float, float],
    target_h: int | None,
    clean_fragments: bool = True,
) -> Image.Image:
    w, h = src.size
    crop = src.crop((int(box_pct[0] * w), int(box_pct[1] * h), int(box_pct[2] * w), int(box_pct[3] * h)))
    alpha_img = flood_fill_white_to_alpha(crop)
    if clean_fragments:
        alpha_img = keep_largest_component(alpha_img)
    return trim_and_scale(alpha_img, target_h=target_h)


def recolor_character(
    img: Image.Image,
    shirt_rgb: tuple[int, int, int],
    tie_rgb: tuple[int, int, int],
    pants_rgb: tuple[int, int, int] | None = None,
    plaid: bool = False,
) -> Image.Image:
    """Recolor entire white shirt (shoulders, collar, cuffs) + tie + pants without touching eyes/face."""
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = (max_c - min_c) / np.maximum(1.0, max_c)
    lum = (r + g + b) / 3.0

    yy, xx = np.mgrid[0:h, 0:w]
    # Include shoulder/collar/sleeve zone (0.25..0.66) and seed broadly across sleeves + chest
    shirt_zone = (yy >= int(h * 0.25)) & (yy <= int(h * 0.66))
    candidate_white = shirt_zone & (a > 120) & (sat < 0.24) & (lum > 112)

    # Multi-seed flood-fill inside torso & sleeves so black seam lines never isolate shoulders/cuffs!
    is_shirt = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for sy in range(int(h * 0.28), int(h * 0.60), 5):
        for sx in range(int(w * 0.12), int(w * 0.85), 5):
            # Avoid the center head eyeball oval (roughly y < 0.31, x in 0.44..0.68)
            in_eye_area = (sy < int(h * 0.31)) and (int(w * 0.42) <= sx <= int(w * 0.72))
            if not in_eye_area and candidate_white[sy, sx] and not is_shirt[sy, sx]:
                is_shirt[sy, sx] = True
                q.append((sy, sx))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not is_shirt[ny, nx] and candidate_white[ny, nx]:
                is_shirt[ny, nx] = True
                q.append((ny, nx))

    is_tie = (yy >= int(h * 0.30)) & (yy <= int(h * 0.64)) & (a > 120) & (r > g * 1.75) & (g < 80) & (b < 80)
    pants_zone = (yy >= int(h * 0.60)) & (yy <= int(h * 0.90))
    is_pants = pants_zone & (a > 120) & (sat < 0.22) & (lum > 38) & (lum < 125)

    sr, sg, sb = [c / 255.0 for c in shirt_rgb]
    shade = np.clip(lum / 222.0, 0.42, 1.08)
    if plaid:
        grid = ((yy % 12 < 2) | (xx % 12 < 2)).astype(np.float32)
        plaid_factor = 1.0 - grid * 0.26
    else:
        plaid_factor = np.ones((h, w), dtype=np.float32)

    arr[is_shirt, 0] = np.clip(255.0 * sr * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)
    arr[is_shirt, 1] = np.clip(255.0 * sg * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)
    arr[is_shirt, 2] = np.clip(255.0 * sb * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)

    tr, tg, tb = [c / 255.0 for c in tie_rgb]
    tie_shade = np.clip(r / 155.0, 0.45, 1.1)
    arr[is_tie, 0] = np.clip(255.0 * tr * tie_shade[is_tie], 0, 255)
    arr[is_tie, 1] = np.clip(255.0 * tg * tie_shade[is_tie], 0, 255)
    arr[is_tie, 2] = np.clip(255.0 * tb * tie_shade[is_tie], 0, 255)

    if pants_rgb is not None:
        pr, pg, pb = [c / 255.0 for c in pants_rgb]
        p_shade = np.clip(lum / 82.0, 0.45, 1.25)
        arr[is_pants, 0] = np.clip(255.0 * pr * p_shade[is_pants], 0, 255)
        arr[is_pants, 1] = np.clip(255.0 * pg * p_shade[is_pants], 0, 255)
        arr[is_pants, 2] = np.clip(255.0 * pb * p_shade[is_pants], 0, 255)

    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def draw_keyboard_prop() -> Image.Image:
    im = Image.new("RGBA", (150, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([4, 6, 146, 50], radius=9, fill=(224, 232, 244, 255), outline=(17, 17, 20, 255), width=4)
    d.rounded_rectangle([10, 12, 140, 44], radius=5, fill=(45, 53, 68, 255))
    for kx in range(15, 132, 13):
        color = (255, 75, 43, 255) if kx == 15 else (238, 244, 252, 255)
        d.rectangle([kx, 15, kx + 9, 24], fill=color, outline=(17, 17, 20, 255), width=1)
        d.rectangle([kx + 2, 27, kx + 11, 36], fill=(215, 224, 238, 255), outline=(17, 17, 20, 255), width=1)
    d.rectangle([42, 37, 102, 43], fill=(240, 245, 255, 255), outline=(17, 17, 20, 255), width=1)
    return im


def mask_desk_sky(patch: Image.Image) -> Image.Image:
    """Turn the sunset window sky behind the desk/monitor/plant transparent so it composites seamlessly."""
    rgba = patch.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    # Any bright sky/glaze pixel above the dark ink outlines of the desk, monitor, and plant
    is_sky = (r > 165) & (g > 115) & (b > 75)
    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        if is_sky[0, x]:
            visited[0, x] = True
            q.append((0, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_sky[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    arr[visited, 3] = 0
    return Image.fromarray(arr, mode="RGBA")


def build_clean_office_bg() -> None:
    """Assemble a spotless, seamless 1280x720 sunset office stage with zero patch edges or shadow blobs."""
    src = Image.open(MOCKUP_SRC).convert("RGB")
    w, h = src.size  # 1376 x 768
    floor_y = 492

    canvas = Image.new("RGB", (w, h))
    draw = ImageDraw.Draw(canvas)

    # 1. Exact sunset sky gradient sampled from mockup (seamless from y=98 down to 415)
    sky_stops = [
        (98, (255, 197, 137)),
        (190, (255, 228, 161)),
        (260, (245, 195, 132)),
        (340, (251, 148, 48)),
        (415, (235, 145, 86)),
    ]
    for y in range(98, 415):
        for idx in range(len(sky_stops) - 1):
            y0, c0 = sky_stops[idx]
            y1, c1 = sky_stops[idx + 1]
            if y0 <= y <= y1:
                t = (y - y0) / max(1, y1 - y0)
                col = tuple(int(c0[i] * (1 - t) + c1[i] * t) for i in range(3))
                draw.line([(0, y), (w, y)], fill=col)
                break

    # Sun glow & distant city skyline
    draw.ellipse([580, 125, 850, 395], fill=(255, 245, 198))
    bldg_specs = [
        (0, 220, 120, (230, 142, 98)),
        (110, 175, 210, (218, 125, 88)),
        (330, 200, 425, (226, 134, 92)),
        (420, 155, 515, (214, 118, 84)),
        (510, 212, 605, (232, 145, 98)),
        (600, 142, 705, (206, 112, 82)),
        (700, 188, 800, (222, 132, 92)),
        (795, 158, 895, (212, 118, 86)),
        (890, 205, 995, (228, 140, 96)),
        (990, 165, 1105, (210, 115, 84)),
        (1100, 195, 1295, (225, 136, 94)),
    ]
    for bx0, by0, bx1, bcol in bldg_specs:
        draw.rectangle([bx0, by0, bx1, 412], fill=bcol)
        for wy in range(by0 + 18, 395, 26):
            for wx in range(bx0 + 14, bx1 - 18, 22):
                draw.rectangle([wx, wy, wx + 11, wy + 13], fill=(255, 226, 148))

    # Window mullions & lower baseboard wall
    for mx in range(180, w, 195):
        draw.rectangle([mx, 98, mx + 12, 415], fill=(95, 88, 102), outline=(22, 20, 28), width=2)
    draw.rectangle([0, 412, w, floor_y], fill=(208, 194, 178), outline=(22, 20, 28), width=3)

    # 2. Ceiling strip from mockup (x: 520..990, y: 0..102 -> crisp window top beam)
    ceil_strip = src.crop((520, 0, 990, 102))
    for cx in range(0, w, ceil_strip.width):
        canvas.paste(ceil_strip, (cx, 0))
    draw.rectangle([0, 98, w, 108], fill=(82, 78, 92), outline=(22, 20, 28), width=2)

    # 3. Clean desk + monstera plant cutouts tucked seamlessly against wall pillars!
    desk_cutout = mask_desk_sky(src.crop((0, 268, 208, 492)))
    canvas.paste(desk_cutout, (0, 268), desk_cutout)
    canvas.paste(desk_cutout, (1040, 268), desk_cutout)

    # Poster + grey filing cabinet pillar (trim right bright reflection strip, frame with dark outline!)
    poster_pillar = src.crop((180, 126, 312, 492))
    pillar_wall_col = poster_pillar.getpixel((40, 10))
    draw.rectangle([186, 106, 318, 492], fill=pillar_wall_col, outline=(22, 20, 28), width=3)
    canvas.paste(poster_pillar, (186, 126))
    draw.line([(186, 106), (186, 492)], fill=(22, 20, 28), width=3)
    draw.line([(318, 106), (318, 492)], fill=(22, 20, 28), width=3)

    # 4. Far-right water cooler pillar + FULL uncropped wall clock centered nicely!
    cooler_cut = mask_desk_sky(src.crop((1296, 262, 1376, 492)))
    wall_col = src.getpixel((1330, 210))
    draw.rectangle([1242, 106, w, 492], fill=wall_col, outline=(22, 20, 28), width=3)
    clock_full = src.crop((1238, 118, 1325, 204))
    canvas.paste(clock_full, (1268, 128))
    canvas.paste(cooler_cut, (1296, 262), cooler_cut)
    # Paint over tiny stray curved white/sleeve pixel at bottom-left of cooler
    draw.rectangle([1270, 450, 1299, 491], fill=wall_col)
    draw.line([(1242, 106), (1242, 492)], fill=(22, 20, 28), width=3)

    # 5. Clean wooden floor planks (x: 345..835, y: 684..768 -> 100% shadow-free!)
    clean_floor = src.crop((345, 684, 835, 768))
    floor_h = h - floor_y
    floor_patch = clean_floor.resize((clean_floor.width, floor_h), Image.Resampling.LANCZOS)
    fx = 0
    fidx = 0
    while fx < w:
        tile = floor_patch if fidx % 2 == 0 else floor_patch.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        canvas.paste(tile, (fx, floor_y))
        fx += floor_patch.width
        fidx += 1

    draw.line([(0, floor_y), (w, floor_y)], fill=(25, 22, 30), width=4)

    out_dir = ASSETS / "bg"
    out_dir.mkdir(parents=True, exist_ok=True)
    final_bg = canvas.resize((1280, 720), Image.Resampling.LANCZOS)
    final_bg.save(out_dir / "office_bg.jpg", quality=92)
    print(f"Saved spotless {out_dir / 'office_bg.jpg'} (1280x720)")


def build_all() -> None:
    build_clean_office_bg()

    poses_src = Image.open(POSES_SRC)
    parts_src = Image.open(PARTS_SRC)

    hero_dir = ASSETS / "heroes"
    hero_dir.mkdir(parents=True, exist_ok=True)

    # Tighter crop on idle (0.41) + connected component cleanup = zero stray foot slivers!
    xw_idle = extract_crop(poses_src, (0.01, 0.02, 0.415, 0.98), 270)
    xw_run = extract_crop(poses_src, (0.55, 0.01, 0.87, 0.56), 255)
    xw_punch = extract_crop(poses_src, (0.36, 0.43, 0.67, 0.98), 250)
    xw_hurt = extract_crop(poses_src, (0.68, 0.45, 0.98, 0.99), 245)

    xw_idle.save(hero_dir / "xiaowang_idle.png")
    xw_run.save(hero_dir / "xiaowang_run.png")
    xw_punch.save(hero_dir / "xiaowang_punch.png")
    xw_hurt.save(hero_dir / "xiaowang_hurt.png")

    fx_dir = ASSETS / "fx"
    props_dir = ASSETS / "props"
    fx_dir.mkdir(parents=True, exist_ok=True)
    props_dir.mkdir(parents=True, exist_ok=True)

    extract_crop(parts_src, (0.415, 0.48, 0.70, 0.93), 150).save(fx_dir / "giant_fist.png")
    extract_crop(parts_src, (0.70, 0.46, 0.85, 0.72), 90).save(props_dir / "coffee.png")
    extract_crop(parts_src, (0.85, 0.43, 0.99, 0.81), 110).save(props_dir / "waterjug.png")
    draw_keyboard_prop().save(props_dir / "keyboard.png")

    # Laozhang (Blue plaid shirt + dark trousers)
    recolor_character(xw_idle, (68, 138, 225), (35, 38, 55), (42, 54, 78), plaid=True).save(hero_dir / "laozhang_idle.png")
    recolor_character(xw_run, (68, 138, 225), (35, 38, 55), (42, 54, 78), plaid=True).save(hero_dir / "laozhang_run.png")
    recolor_character(xw_punch, (68, 138, 225), (35, 38, 55), (42, 54, 78), plaid=True).save(hero_dir / "laozhang_punch.png")
    recolor_character(xw_hurt, (68, 138, 225), (35, 38, 55), (42, 54, 78), plaid=True).save(hero_dir / "laozhang_hurt.png")

    en_dir = ASSETS / "enemies"
    en_dir.mkdir(parents=True, exist_ok=True)

    recolor_character(xw_idle, (92, 205, 118), (45, 95, 65), (175, 148, 108), plaid=True).save(en_dir / "intern_idle.png")
    recolor_character(xw_run, (92, 205, 118), (45, 95, 65), (175, 148, 108), plaid=True).save(en_dir / "intern_run.png")
    recolor_character(xw_hurt, (92, 205, 118), (45, 95, 65), (175, 148, 108), plaid=True).save(en_dir / "intern_hurt.png")

    recolor_character(xw_idle, (70, 215, 195), (255, 110, 40), (50, 58, 72)).save(en_dir / "coffee_idle.png")
    recolor_character(xw_run, (70, 215, 195), (255, 110, 40), (50, 58, 72)).save(en_dir / "coffee_run.png")
    recolor_character(xw_hurt, (70, 215, 195), (255, 110, 40), (50, 58, 72)).save(en_dir / "coffee_hurt.png")

    recolor_character(xw_idle, (150, 190, 255), (40, 60, 140), (62, 68, 86)).save(en_dir / "ppt_idle.png")
    recolor_character(xw_run, (150, 190, 255), (40, 60, 140), (62, 68, 86)).save(en_dir / "ppt_run.png")
    recolor_character(xw_hurt, (150, 190, 255), (40, 60, 140), (62, 68, 86)).save(en_dir / "ppt_hurt.png")

    recolor_character(xw_idle, (68, 74, 96), (245, 195, 45), (36, 40, 52)).save(en_dir / "elite_idle.png")
    recolor_character(xw_run, (68, 74, 96), (245, 195, 45), (36, 40, 52)).save(en_dir / "elite_run.png")
    recolor_character(xw_hurt, (68, 74, 96), (245, 195, 45), (36, 40, 52)).save(en_dir / "elite_hurt.png")

    recolor_character(xw_idle, (52, 40, 68), (255, 45, 78), (30, 24, 42)).save(en_dir / "boss_idle.png")
    recolor_character(xw_punch, (52, 40, 68), (255, 45, 78), (30, 24, 42)).save(en_dir / "boss_punch.png")
    recolor_character(xw_hurt, (52, 40, 68), (255, 45, 78), (30, 24, 42)).save(en_dir / "boss_hurt.png")

    print("Spotless assets rebuilt!")


if __name__ == "__main__":
    build_all()
