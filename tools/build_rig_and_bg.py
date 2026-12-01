#!/usr/bin/env python3
"""Build articulated 2D skeletal rig parts, distinct NPC heads, and seamless 2560px office panorama."""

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
    r, g, b = arr[:, :, 0].astype(np.int16), arr[:, :, 1].astype(np.int16), arr[:, :, 2].astype(np.int16)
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
    arr[~keep[comp_id], 3] = 0
    return Image.fromarray(arr, mode="RGBA")


def flood_fill_bg_outside_ink(img: Image.Image, dark_lum: int = 85) -> Image.Image:
    """Remove any non-ink background pixels outside the character's dark comic outline (for extracting characters/heads from scene art)."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0].astype(np.int16), arr[:, :, 1].astype(np.int16), arr[:, :, 2].astype(np.int16)
    lum = (r + g + b) / 3.0
    # Stop flood-fill whenever it hits thick dark ink outlines
    not_ink = lum > dark_lum

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        if not_ink[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if not_ink[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if not_ink[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if not_ink[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and not_ink[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    arr[visited, 3] = 0
    return keep_largest_component(Image.fromarray(arr, mode="RGBA"), min_ratio=0.35)


def trim_and_scale(img: Image.Image, target_h: int | None = None, pad: int = 4) -> Image.Image:
    bbox = img.getbbox()
    if bbox:
        l, t, r, b = bbox
        img = img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))
    if target_h and img.height > 0:
        scale = target_h / img.height
        img = img.resize((max(1, round(img.width * scale)), target_h), Image.Resampling.LANCZOS)
    return img


def extract_crop(src: Image.Image, box_pct: tuple[float, float, float, float], target_h: int | None) -> Image.Image:
    w, h = src.size
    crop = src.crop((int(box_pct[0] * w), int(box_pct[1] * h), int(box_pct[2] * w), int(box_pct[3] * h)))
    return trim_and_scale(keep_largest_component(flood_fill_white_to_alpha(crop)), target_h=target_h)


def recolor_torso_and_tie(
    img: Image.Image,
    shirt_rgb: tuple[int, int, int],
    tie_rgb: tuple[int, int, int],
    plaid: bool = False,
) -> Image.Image:
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = (max_c - min_c) / np.maximum(1.0, max_c)
    lum = (r + g + b) / 3.0
    yy, xx = np.mgrid[0:h, 0:w]

    is_shirt = (a > 120) & (sat < 0.24) & (lum > 112)
    is_tie = (a > 120) & (r > g * 1.75) & (g < 80) & (b < 80)

    sr, sg, sb = [c / 255.0 for c in shirt_rgb]
    shade = np.clip(lum / 222.0, 0.42, 1.08)
    plaid_factor = (1.0 - ((yy % 12 < 2) | (xx % 12 < 2)).astype(np.float32) * 0.26) if plaid else np.ones((h, w), dtype=np.float32)

    arr[is_shirt, 0] = np.clip(255.0 * sr * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)
    arr[is_shirt, 1] = np.clip(255.0 * sg * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)
    arr[is_shirt, 2] = np.clip(255.0 * sb * shade[is_shirt] * plaid_factor[is_shirt], 0, 255)

    tr, tg, tb = [c / 255.0 for c in tie_rgb]
    tie_shade = np.clip(r / 155.0, 0.45, 1.1)
    arr[is_tie, 0] = np.clip(255.0 * tr * tie_shade[is_tie], 0, 255)
    arr[is_tie, 1] = np.clip(255.0 * tg * tie_shade[is_tie], 0, 255)
    arr[is_tie, 2] = np.clip(255.0 * tb * tie_shade[is_tie], 0, 255)

    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def recolor_pants(img: Image.Image, pants_rgb: tuple[int, int, int]) -> Image.Image:
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = (max_c - min_c) / np.maximum(1.0, max_c)
    lum = (r + g + b) / 3.0
    is_pants = (a > 120) & (sat < 0.24) & (lum > 38) & (lum < 130)
    pr, pg, pb = [c / 255.0 for c in pants_rgb]
    p_shade = np.clip(lum / 80.0, 0.45, 1.25)
    arr[is_pants, 0] = np.clip(255.0 * pr * p_shade[is_pants], 0, 255)
    arr[is_pants, 1] = np.clip(255.0 * pg * p_shade[is_pants], 0, 255)
    arr[is_pants, 2] = np.clip(255.0 * pb * p_shade[is_pants], 0, 255)
    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def tint_hair(head: Image.Image, hair_rgb: tuple[int, int, int]) -> Image.Image:
    """Shift dark hair highlights/midtones on a head sprite cleanly so NPCs have brown/blonde/ginger hair."""
    arr = np.array(head.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    lum = (r + g + b) / 3.0
    yy, _ = np.mgrid[0:h, 0:w]
    # Hair & sideburns sit in top 60% and are dark-charcoal (lum 24..88), keeping black ink outlines crisp
    is_hair = (yy < int(h * 0.60)) & (a > 160) & (lum > 24) & (lum < 88)
    hr, hg, hb = [c / 255.0 for c in hair_rgb]
    shade = np.clip(lum / 52.0, 0.45, 1.45)
    arr[is_hair, 0] = np.clip(255.0 * hr * shade[is_hair], 0, 255)
    arr[is_hair, 1] = np.clip(255.0 * hg * shade[is_hair], 0, 255)
    arr[is_hair, 2] = np.clip(255.0 * hb * shade[is_hair], 0, 255)
    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def add_sunglasses(head: Image.Image, eye_y_pct: float = 0.56) -> Image.Image:
    out = head.copy()
    d = ImageDraw.Draw(out)
    w, h = out.size
    ey = int(h * eye_y_pct)
    cx = int(w * 0.63)
    d.rounded_rectangle([cx - 21, ey - 7, cx - 2, ey + 7], radius=3, fill=(20, 22, 32, 248), outline=(10, 10, 12, 255), width=3)
    d.rounded_rectangle([cx + 2, ey - 7, cx + 21, ey + 7], radius=3, fill=(20, 22, 32, 248), outline=(10, 10, 12, 255), width=3)
    d.line([(cx - 2, ey - 2), (cx + 2, ey - 2)], fill=(10, 10, 12, 255), width=3)
    d.line([(cx - 17, ey - 3), (cx - 10, ey + 3)], fill=(255, 255, 255, 180), width=2)
    d.line([(cx + 6, ey - 3), (cx + 13, ey + 3)], fill=(255, 255, 255, 180), width=2)
    return out


def extract_head_from_scene(crop: Image.Image) -> Image.Image:
    """Remove office wall & sunset sky from top/side borders only, keeping face/skin/teeth 100% opaque."""
    rgba = crop.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0].astype(np.int16), arr[:, :, 1].astype(np.int16), arr[:, :, 2].astype(np.int16)
    lum = (r + g + b) / 3.0
    is_sky = (r > 165) & (g > 100) & (r - b > 20)
    is_wall = (b >= r - 10) & (lum > 92) & (np.abs(r - g) < 30)
    is_bg = (is_sky | is_wall) & (lum > 82)

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        if is_bg[0, x]:
            visited[0, x] = True
            q.append((0, x))
    for y in range(int(h * 0.72)):
        if is_bg[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    arr[visited, 3] = 0
    return keep_largest_component(Image.fromarray(arr, mode="RGBA"), min_ratio=0.45)


def add_glasses_to_hero(head: Image.Image, gold: bool = False) -> Image.Image:
    out = head.copy()
    d = ImageDraw.Draw(out)
    w, h = out.size
    ey = int(h * 0.50)
    cx = int(w * 0.68)
    col = (232, 178, 32, 255) if gold else (18, 18, 22, 255)
    d.rounded_rectangle([cx - 17, ey - 6, cx - 2, ey + 6], radius=3, outline=col, width=3)
    d.rounded_rectangle([cx + 2, ey - 6, cx + 17, ey + 6], radius=3, outline=col, width=3)
    d.line([(cx - 2, ey - 1), (cx + 2, ey - 1)], fill=col, width=3)
    return out


def build_rig_parts() -> None:
    """Slice xiaowang_idle into articulated Spine-style rig parts for real walk cycles + distinct heads."""
    rig_dir = ASSETS / "rig"
    rig_dir.mkdir(parents=True, exist_ok=True)

    poses_src = Image.open(POSES_SRC)
    idle_full = extract_crop(poses_src, (0.01, 0.02, 0.415, 0.98), 270)  # 198 x 270
    arr = np.array(idle_full, dtype=np.uint8)

    # 1. Head ONLY (clean jawline + zero stray left collar outline!)
    head_arr = arr.copy()
    hy, hx = np.mgrid[0:head_arr.shape[0], 0:head_arr.shape[1]]
    hr_c, hg_c, hb_c = head_arr[:, :, 0].astype(np.int16), head_arr[:, :, 1].astype(np.int16), head_arr[:, :, 2].astype(np.int16)
    is_white_collar = (hy > 50) & (np.minimum(np.minimum(hr_c, hg_c), hb_c) > 155) & ((np.maximum(np.maximum(hr_c, hg_c), hb_c) - np.minimum(np.minimum(hr_c, hg_c), hb_c)) < 36)
    below_jaw = (hy > 70 + (hx - 88) * 0.44) | (hy > 97) | ((hx < 74) & (hy > 50)) | is_white_collar
    head_arr[below_jaw, 3] = 0
    head_xw = trim_and_scale(keep_largest_component(Image.fromarray(head_arr), min_ratio=0.45), target_h=96)
    head_xw.save(rig_dir / "head_xiaowang.png")

    # Programmer Laozhang head (dark-brown hair + properly centered black glasses)
    add_glasses_to_hero(tint_hair(head_xw, (78, 56, 40)), gold=False).save(rig_dir / "head_laozhang.png")

    # 2. Extract distinct heads from character_parts_sheet & gameplay_mockup!
    parts_src = Image.open(PARTS_SRC)
    head_sleepy = extract_crop(parts_src, (0.43, 0.03, 0.62, 0.43), 100)
    head_rage = extract_crop(parts_src, (0.62, 0.03, 0.81, 0.43), 104)
    head_dizzy = extract_crop(parts_src, (0.81, 0.03, 0.99, 0.45), 100)

    head_rage.save(rig_dir / "head_xiaowang_rage.png")
    head_dizzy.save(rig_dir / "head_dizzy.png")

    # Intern head: sleepy deadpan face with warm brown hair
    tint_hair(head_sleepy, (130, 84, 48)).save(rig_dir / "head_intern.png")
    tint_hair(head_dizzy, (130, 84, 48)).save(rig_dir / "head_intern_dizzy.png")

    # Coffee rush head: blonde hair + dark sunglasses
    add_sunglasses(tint_hair(head_sleepy, (212, 166, 62))).save(rig_dir / "head_coffee.png")
    add_sunglasses(tint_hair(head_dizzy, (212, 166, 62))).save(rig_dir / "head_coffee_dizzy.png")

    # Laozhang dizzy head: dark brown hair + glasses
    add_glasses_to_hero(tint_hair(head_dizzy, (78, 56, 40)), gold=False).save(rig_dir / "head_laozhang_dizzy.png")

    # Extract Nerd Glasses Head & Pudgy Manager Head cleanly from gameplay_mockup!
    mockup = Image.open(MOCKUP_SRC).convert("RGB")
    mw, mh = mockup.size
    nerd_crop = mockup.crop((int(0.690 * mw), int(0.220 * mh), int(0.802 * mw), int(0.378 * mh)))
    nerd_clean = extract_head_from_scene(nerd_crop).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    trim_and_scale(nerd_clean, target_h=98).save(rig_dir / "head_ppt.png")

    mgr_crop = mockup.crop((int(0.812 * mw), int(0.312 * mh), int(0.902 * mw), int(0.440 * mh)))
    mgr_clean = extract_head_from_scene(mgr_crop).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    trim_and_scale(mgr_clean, target_h=102).save(rig_dir / "head_manager.png")

    # Boss head: silver-haired angry executive (cleanly uses rage face with silver hair)
    boss_h = tint_hair(head_rage, (125, 128, 145))
    boss_h.save(rig_dir / "head_boss.png")
    tint_hair(head_dizzy, (125, 128, 145)).save(rig_dir / "head_boss_dizzy.png")

    # 3. Clean Chest+Waist Torso ONLY (strip curled back-arm/fist completely + attach downward comic tie!)
    torso_arr = arr.copy()
    torso_arr[:78, :, 3] = 0
    torso_arr[:92, 92:, 3] = 0
    torso_arr[178:, :, 3] = 0
    torso_arr[:, 136:, 3] = 0
    # Strip the entire bent rear bicep/fist on the left AND any vertical stub above shoulder
    hy_t, hx_t = np.mgrid[0:torso_arr.shape[0], 0:torso_arr.shape[1]]
    rear_arm_cut = (hx_t < 82) | ((hx_t < 96) & (hy_t < 118)) | ((hx_t < 104) & (hy_t < 94))
    torso_arr[rear_arm_cut, 3] = 0
    # Replace ALL old diagonal red tie pixels on the shirt with clean shirt light-grey before pasting new tie
    rt, gt, bt, at = torso_arr[:, :, 0], torso_arr[:, :, 1], torso_arr[:, :, 2], torso_arr[:, :, 3]
    is_old_tie = (at > 80) & (rt > gt.astype(np.int16) * 1.45) & (gt < 95) & (bt < 95)
    torso_arr[is_old_tie, 0] = 224
    torso_arr[is_old_tie, 1] = 228
    torso_arr[is_old_tie, 2] = 232

    # Draw broad curved left shoulder + tailored waist fill behind chest (zero vertical knife cut!)
    torso_img = Image.new("RGBA", (torso_arr.shape[1], torso_arr.shape[0]), (0, 0, 0, 0))
    dt = ImageDraw.Draw(torso_img)
    dt.polygon([(74, 162), (64, 130), (66, 98), (88, 86), (110, 86), (110, 162)], fill=(216, 222, 227, 255))
    dt.line([(88, 86), (66, 98), (64, 130), (74, 162)], fill=(17, 17, 20, 255), width=4)
    # Tapered belt extension meeting left back hip cleanly with zero step
    dt.rectangle([73, 160, 88, 170], fill=(74, 54, 42, 255), outline=(17, 17, 20, 255), width=2)
    chest_patch = Image.fromarray(torso_arr, mode="RGBA")
    torso_img.alpha_composite(chest_patch)

    # Trim cleanly below curved leather belt
    torso_img = torso_img.crop((0, 0, torso_img.width, 174))

    # Paste clean vertical necktie from character_parts_sheet (strip top collar wings so zero horn pokes out neck!)
    tie_raw = extract_crop(parts_src, (0.72, 0.72, 0.83, 0.98), 44)
    tie_arr = np.array(tie_raw, dtype=np.float32)
    tie_arr[:11, :, 3] = 0
    ta = tie_arr[:, :, 3]
    tlum = (tie_arr[:, :, 0] + tie_arr[:, :, 1] + tie_arr[:, :, 2]) / 3.0
    t_fill = (ta > 120) & (tlum > 40)
    tie_arr[t_fill, 0] = np.clip(tlum[t_fill] * 2.15, 0, 255)
    tie_arr[t_fill, 1] = np.clip(tlum[t_fill] * 0.34, 0, 255)
    tie_arr[t_fill, 2] = np.clip(tlum[t_fill] * 0.36, 0, 255)
    tie_red = Image.fromarray(tie_arr.astype(np.uint8), mode="RGBA").rotate(-5, resample=Image.Resampling.BICUBIC, expand=True)
    torso_img.alpha_composite(tie_red, dest=(92, 84))

    torso_base = trim_and_scale(torso_img, target_h=None, pad=2)
    torso_base.save(rig_dir / "torso_white.png")

    # 4. Seamless Rolled-Sleeve Front Arm + Darker Back Arm (tight natural shoulder ellipse)
    arm_arr = arr.copy()
    arm_arr[:78, :, 3] = 0
    arm_arr[:102, :156, 3] = 0
    arm_arr[166:, :, 3] = 0
    arm_arr[:, :138, 3] = 0
    arm_crop = trim_and_scale(keep_largest_component(Image.fromarray(arm_arr)), target_h=80)
    ac_arr = np.array(arm_crop)
    ys = np.where(ac_arr[:, 4:10, 3].max(axis=1) > 120)[0]
    y_top = int(ys[0]) if len(ys) else 28
    arm_pad = Image.new("RGBA", (arm_crop.width + 6, arm_crop.height + 6), (0, 0, 0, 0))
    da = ImageDraw.Draw(arm_pad)
    # Paint rounded shoulder dome directly onto the sleeve's actual top edge!
    da.ellipse([3, y_top - 4, 24, y_top + 22], fill=(216, 222, 228, 255), outline=(17, 17, 20, 255), width=3)
    arm_pad.alpha_composite(arm_crop, dest=(4, 4))
    arm_img = trim_and_scale(arm_pad, target_h=80)
    arm_img.save(rig_dir / "arm_white.png")

    def make_back_arm(a_img: Image.Image) -> Image.Image:
        ba = np.array(a_img.copy(), dtype=np.float32)
        ba[:, :, :3] *= 0.80
        return Image.fromarray(ba.astype(np.uint8), mode="RGBA")

    make_back_arm(arm_img).save(rig_dir / "arm_back_white.png")

    # 5. Clean Legs (NO protruding black hip circles; smooth tucked top hidden cleanly under belt/torso!)
    leg_b_arr = arr.copy()
    leg_b_arr[:174, :, 3] = 0
    leg_b_arr[:, 92:, 3] = 0
    leg_b_crop = trim_and_scale(keep_largest_component(Image.fromarray(leg_b_arr, mode="RGBA")), target_h=None)
    leg_b_straight = trim_and_scale(leg_b_crop.rotate(26, resample=Image.Resampling.BICUBIC, expand=True), target_h=108)
    leg_b_straight.save(rig_dir / "leg_back_dark.png")

    leg_f_arr = arr.copy()
    leg_f_arr[:174, :, 3] = 0
    leg_f_arr[:, :88, 3] = 0
    leg_f_crop = trim_and_scale(keep_largest_component(Image.fromarray(leg_f_arr, mode="RGBA")), target_h=None)
    leg_f_straight = trim_and_scale(leg_f_crop.rotate(-8, resample=Image.Resampling.BICUBIC, expand=True), target_h=108)
    leg_f_straight.save(rig_dir / "leg_front_dark.png")

    # 6. Generate recolored Torso / Front Arm / Back Arm / Leg variants for every role!
    variants = [
        ("laozhang", (68, 138, 225), (35, 38, 55), (42, 54, 78), True),
        ("xiaoge", (255, 202, 34), (36, 38, 46), (34, 36, 44), False),
        ("amei", (152, 74, 224), (255, 92, 144), (48, 72, 124), False),
        ("intern", (92, 205, 118), (45, 95, 65), (175, 148, 108), True),
        ("coffee", (70, 215, 195), (255, 110, 40), (50, 58, 72), False),
        ("ppt", (150, 190, 255), (40, 60, 140), (62, 68, 86), False),
        ("elite", (68, 74, 96), (245, 195, 45), (36, 40, 52), False),
        ("boss", (52, 40, 68), (255, 45, 78), (30, 24, 42), False),
    ]
    for name, sh_col, tie_col, pt_col, plaid in variants:
        recolor_torso_and_tie(torso_base, sh_col, tie_col, plaid=plaid).save(rig_dir / f"torso_{name}.png")
        re_arm = recolor_torso_and_tie(arm_img, sh_col, tie_col, plaid=plaid)
        re_arm.save(rig_dir / f"arm_{name}.png")
        make_back_arm(re_arm).save(rig_dir / f"arm_back_{name}.png")
        recolor_pants(leg_b_straight, pt_col).save(rig_dir / f"leg_back_{name}.png")
        recolor_pants(leg_f_straight, pt_col).save(rig_dir / f"leg_front_{name}.png")


def build_seamless_wide_office() -> None:
    """Build a 2560x720 continuous illustrated office corridor with ZERO duplicate clocks or mirror seams."""
    src = Image.open(MOCKUP_SRC).convert("RGB")
    sw, sh = src.size  # 1376 x 768
    W = 2560
    H = 720
    floor_y = 462  # exact 64% floor horizon on 720p

    canvas = Image.new("RGB", (W, H))
    draw = ImageDraw.Draw(canvas)

    # 1. Warm sunset sky gradient (y: 94..388)
    sky_stops = [
        (94, (255, 197, 137)),
        (178, (255, 228, 161)),
        (246, (245, 195, 132)),
        (320, (251, 148, 48)),
        (390, (235, 145, 86)),
    ]
    for y in range(94, 390):
        for idx in range(len(sky_stops) - 1):
            y0, c0 = sky_stops[idx]
            y1, c1 = sky_stops[idx + 1]
            if y0 <= y <= y1:
                t = (y - y0) / max(1, y1 - y0)
                col = tuple(int(c0[i] * (1 - t) + c1[i] * t) for i in range(3))
                draw.line([(0, y), (W, y)], fill=col)
                break

    # Glowing setting sun + varied asymmetric city skyline across 2560px
    draw.ellipse([1050, 118, 1340, 398], fill=(255, 245, 198))
    bx = 0
    seed = 17
    while bx < W:
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        bw = 82 + (seed % 52)
        bh = 130 + ((seed >> 8) % 135)
        by0 = 388 - bh
        bcol = [(228, 136, 94), (214, 120, 86), (206, 112, 82)][(seed >> 16) % 3]
        draw.rectangle([bx, by0, bx + bw, 388], fill=bcol)
        for wy in range(by0 + 16, 372, 24):
            for wx in range(bx + 12, bx + bw - 16, 20):
                if ((wx + wy + seed) % 5) != 0:
                    draw.rectangle([wx, wy, wx + 10, wy + 12], fill=(255, 226, 148))
        bx += bw - 6

    # Continuous glass window mullions + lower baseboard wall
    for mx in range(180, W, 215):
        draw.rectangle([mx, 94, mx + 12, 390], fill=(95, 88, 102), outline=(22, 20, 28), width=2)
    draw.rectangle([0, 386, W, floor_y], fill=(208, 194, 178), outline=(22, 20, 28), width=3)

    # 2. Ceiling strip tiled cleanly across 2560px
    ceil_strip = src.crop((520, 0, 990, 98)).resize((440, 94), Image.Resampling.LANCZOS)
    for cx in range(0, W, ceil_strip.width):
        canvas.paste(ceil_strip, (cx, 0))
    draw.rectangle([0, 92, W, 101], fill=(82, 78, 92), outline=(22, 20, 28), width=2)

    # 3. Clean desk cutout (sky masked out, tight dark outline!)
    desk_raw = src.crop((0, 268, 208, 492))
    # Mask sky above monitor & around plant
    d_arr = np.array(desk_raw.convert("RGBA"), dtype=np.uint8)
    r, g, b = d_arr[:, :, 0].astype(np.int16), d_arr[:, :, 1].astype(np.int16), d_arr[:, :, 2].astype(np.int16)
    is_sky = (r > 165) & (g > 115) & (b > 75)
    vis = np.zeros(is_sky.shape, dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(is_sky.shape[1]):
        if is_sky[0, x]:
            vis[0, x] = True
            q.append((0, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < is_sky.shape[0] and 0 <= nx < is_sky.shape[1] and not vis[ny, nx] and is_sky[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    d_arr[vis, 3] = 0
    desk_cut = Image.fromarray(d_arr, mode="RGBA").resize((194, 210), Image.Resampling.LANCZOS)

    # Place desks spaced across the 2560px corridor (NO abrupt cut edges!)
    canvas.paste(desk_cut, (0, 252), desk_cut)
    canvas.paste(desk_cut, (980, 252), desk_cut)
    canvas.paste(desk_cut, (1910, 252), desk_cut)

    # Poster + filing cabinet pillar ONCE near start (x=180) and meeting whiteboard at x=1380!
    poster_pillar = src.crop((180, 126, 312, 492)).resize((124, 344), Image.Resampling.LANCZOS)
    pcol = poster_pillar.getpixel((40, 10))
    draw.rectangle([176, 101, 304, floor_y], fill=pcol, outline=(22, 20, 28), width=3)
    canvas.paste(poster_pillar, (178, 118))
    draw.rectangle([176, 101, 304, floor_y], outline=(22, 20, 28), width=3)

    # Meeting room whiteboard on wall around x=1420 (gives clear spatial progression!)
    draw.rectangle([1400, 101, 1740, floor_y], fill=(214, 210, 202), outline=(22, 20, 28), width=3)
    draw.rounded_rectangle([1435, 136, 1705, 310], radius=8, fill=(248, 250, 252), outline=(65, 70, 82), width=5)
    d_wb = ImageDraw.Draw(canvas)
    d_wb.line([(1465, 178), (1580, 178)], fill=(230, 65, 65), width=4)
    d_wb.line([(1465, 212), (1665, 212)], fill=(45, 125, 220), width=4)
    d_wb.line([(1465, 246), (1625, 246)], fill=(45, 125, 220), width=4)

    # Single Clock + Water Cooler at the far end (x=2360..2560) — using our clean transparent waterjug!
    wall_col = src.getpixel((1330, 210))
    draw.rectangle([2350, 101, W, floor_y], fill=wall_col, outline=(22, 20, 28), width=3)
    clock_full = src.crop((1238, 118, 1325, 204)).resize((82, 82), Image.Resampling.LANCZOS)
    canvas.paste(clock_full, (2415, 122))
    # Cooler dispenser base (below jug) + clean transparent waterjug on top
    cooler_base = src.crop((1298, 372, 1372, 492)).resize((70, 114), Image.Resampling.LANCZOS)
    canvas.paste(cooler_base, (2428, floor_y - 114))
    jug_clean = Image.open(ASSETS / "props" / "waterjug.png").resize((52, 92), Image.Resampling.LANCZOS)
    canvas.paste(jug_clean, (2437, floor_y - 200), jug_clean)
    draw.rectangle([2400, 420, 2429, floor_y - 1], fill=wall_col)

    # Frame desks cleanly with solid office columns flush on their right cut edge (matches left poster pillar!)
    for cx in (1168, 2098):
        draw.rectangle([cx, 101, cx + 62, floor_y], fill=(196, 193, 188), outline=(22, 20, 28), width=3)
        draw.rectangle([cx + 12, 134, cx + 50, 224], fill=(238, 228, 204), outline=(45, 42, 52), width=2)
        draw.line([(cx + 18, 156), (cx + 44, 156)], fill=(210, 65, 55), width=3)
        draw.line([(cx + 18, 174), (cx + 42, 174)], fill=(65, 70, 82), width=2)
        draw.line([(cx + 18, 190), (cx + 38, 190)], fill=(65, 70, 82), width=2)
    draw.rectangle([975, 101, 986, floor_y], fill=(75, 72, 84), outline=(22, 20, 28), width=2)
    draw.rectangle([1905, 101, 1916, floor_y], fill=(75, 72, 84), outline=(22, 20, 28), width=2)

    # 4. Seamless wooden floor planks across all 2560px
    clean_floor = src.crop((345, 684, 835, 768))
    floor_h = H - floor_y
    floor_patch = clean_floor.resize((clean_floor.width, floor_h), Image.Resampling.LANCZOS)
    fx = 0
    fidx = 0
    while fx < W:
        tile = floor_patch if fidx % 2 == 0 else floor_patch.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        canvas.paste(tile, (fx, floor_y))
        fx += floor_patch.width
        fidx += 1

    draw.line([(0, floor_y), (W, floor_y)], fill=(25, 22, 30), width=4)

    out_dir = ASSETS / "bg"
    out_dir.mkdir(parents=True, exist_ok=True)
    canvas.save(out_dir / "office_panorama.jpg", quality=92)
    print(f"Saved seamless 2560px panorama: {out_dir / 'office_panorama.jpg'}")


def build_v3_kungfu_and_heroes() -> None:
    """Extract new hero portraits/bodies (xiaoge, amei), CEO boss pie, and Stephen Chow props."""
    hero_src = Image.open("/Users/peigen/.gemini/antigravity/brain/80cd146b-921a-484d-a381-f7a507545954/new_heroes_sheet_1796121296985.jpg")
    prop_src = Image.open("/Users/peigen/.gemini/antigravity/brain/80cd146b-921a-484d-a381-f7a507545954/kungfu_boss_props_sheet_1796121349500.jpg")

    heroes_dir = ASSETS / "heroes"
    enemies_dir = ASSETS / "enemies"
    props_dir = ASSETS / "props"
    fx_dir = ASSETS / "fx"
    rig_dir = ASSETS / "rig"
    for d in (heroes_dir, enemies_dir, props_dir, fx_dir, rig_dir):
        d.mkdir(parents=True, exist_ok=True)

    # 1. Full showcase idle portraits for Xiaoge & Amei
    xiaoge_idle = extract_crop(hero_src, (0.02, 0.04, 0.34, 0.96), 270)
    xiaoge_idle.save(heroes_dir / "xiaoge_idle.png")

    amei_idle = extract_crop(hero_src, (0.34, 0.03, 0.72, 0.97), 270)
    amei_idle.save(heroes_dir / "amei_idle.png")

    # 2. Clean isolated heads ONLY for Xiaoge, Amei & Boss Pie (zero shoulders/fists/collars!)
    xg_arr = np.array(xiaoge_idle, dtype=np.uint8)
    xy, xx = np.mgrid[0:xg_arr.shape[0], 0:xg_arr.shape[1]]
    xg_arr[(xy > 64) | (xx < 48) | (xx > 106), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(xg_arr)), target_h=96).save(rig_dir / "head_xiaoge.png")

    extract_crop(hero_src, (0.74, 0.03, 0.98, 0.49), 100).save(rig_dir / "head_xiaoge_dizzy.png")

    # Amei isolated fierce combat head & rage head (bottom-right has zero diagonal stylus crossing!)
    amei_rage_head = extract_crop(hero_src, (0.74, 0.48, 0.98, 0.97), 102)
    amei_rage_head.save(rig_dir / "head_amei_rage.png")
    amei_rage_head.save(rig_dir / "head_amei.png")

    # Hand-drawn comic giant digital stylus weapon prop for Amei
    stylus = Image.new("RGBA", (152, 28), (0, 0, 0, 0))
    ds = ImageDraw.Draw(stylus)
    ds.polygon([(14, 7), (124, 6), (148, 14), (124, 22), (14, 21), (3, 14)], fill=(38, 30, 58, 255), outline=(14, 12, 20, 255))
    ds.line([(16, 10), (122, 9)], fill=(96, 80, 145, 255), width=2)
    ds.rectangle([94, 7, 108, 21], fill=(205, 85, 255, 255), outline=(14, 12, 20, 255), width=2)
    ds.polygon([(3, 14), (15, 8), (15, 20)], fill=(215, 110, 255, 255), outline=(14, 12, 20, 255))
    stylus.save(props_dir / "stylus.png")

    # 3. Pompous CEO Boss ('画饼董事长') + isolated bald smug Head (no cropped shoulder corners!)
    boss_pie_idle = extract_crop(prop_src, (0.04, 0.02, 0.44, 0.56), 278)
    boss_pie_idle.save(enemies_dir / "boss_pie_idle.png")
    # Boss Pie head (keep full chin cleanly at y <= 65)
    bp_arr = np.array(boss_pie_idle, dtype=np.uint8)
    by, bx = np.mgrid[0:bp_arr.shape[0], 0:bp_arr.shape[1]]
    bp_arr[(by > 65) | (bx < 128) | (bx > 196), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(bp_arr)), target_h=96).save(rig_dir / "head_boss_pie.png")

    # 3b. Custom authentic yellow rider jacket/cargo rigs for Xiaoge & purple blazer/ripped-jeans rigs for Amei!
    xg_t = np.array(xiaoge_idle, dtype=np.uint8)
    xy, xx = np.mgrid[0:xg_t.shape[0], 0:xg_t.shape[1]]
    # Strip back fist (left), head, right arm & lower pants -> clean two-arm-ready jacket torso
    xg_t[(xy < 60) | (xy > 164) | (xx > 110) | ((xx < 52) & (xy < 110)) | (xx < 34), 3] = 0
    xg_t[(xy < 74) & (xx > 44) & (xx < 104), 3] = 0
    xg_t_img = Image.fromarray(xg_t, mode="RGBA")
    dxg = ImageDraw.Draw(xg_t_img)
    dxg.polygon([(35, 152), (28, 114), (36, 82), (52, 74), (54, 152)], fill=(238, 175, 16, 255))
    dxg.line([(52, 74), (36, 82), (28, 114), (35, 152), (56, 154)], fill=(17, 17, 20, 255), width=4)
    txg = trim_and_scale(keep_largest_component(xg_t_img), target_h=98)
    txg.save(rig_dir / "torso_xiaoge.png")

    xg_arm_f = np.array(xiaoge_idle, dtype=np.uint8)
    # Include complete intact top knuckles (xy >= 48!)
    xg_arm_f[(xy < 48) | (xy > 148) | (xx < 96), 3] = 0
    axg_crop = trim_and_scale(keep_largest_component(Image.fromarray(xg_arm_f)), target_h=82)
    axg_pad = Image.new("RGBA", (axg_crop.width + 6, axg_crop.height + 6), (0, 0, 0, 0))
    dax = ImageDraw.Draw(axg_pad)
    ac_x = np.array(axg_crop)
    ys_x = np.where(ac_x[:, 3:9, 3].max(axis=1) > 120)[0]
    yt_x = int(ys_x[0]) if len(ys_x) else 26
    dax.ellipse([2, yt_x - 3, 22, yt_x + 21], fill=(255, 202, 34, 255), outline=(17, 17, 20, 255), width=3)
    axg_pad.alpha_composite(axg_crop, dest=(4, 4))
    axg = trim_and_scale(axg_pad, target_h=80)
    axg.save(rig_dir / "arm_xiaoge.png")
    axg_b = np.array(axg, dtype=np.float32)
    axg_b[:, :, :3] *= 0.80
    Image.fromarray(axg_b.astype(np.uint8), mode="RGBA").save(rig_dir / "arm_back_xiaoge.png")

    xg_leg_b = np.array(xiaoge_idle, dtype=np.uint8)
    xg_leg_b[(xy < 156) | (xx > 74), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(xg_leg_b)).rotate(18, resample=Image.Resampling.BICUBIC, expand=True), target_h=108).save(rig_dir / "leg_back_xiaoge.png")
    xg_leg_f = np.array(xiaoge_idle, dtype=np.uint8)
    xg_leg_f[(xy < 156) | (xx < 68), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(xg_leg_f)).rotate(-14, resample=Image.Resampling.BICUBIC, expand=True), target_h=108).save(rig_dir / "leg_front_xiaoge.png")

    # Amei custom blazer torso (preserve coat tail & jeans waist overlap cleanly!) + ripped jeans legs
    am_w, am_h = amei_idle.size
    am_arr_f = np.array(amei_idle, dtype=np.uint8)
    ay, ax = np.mgrid[0:am_h, 0:am_w]
    am_torso_a = am_arr_f.copy()
    am_torso_a[(ay < 74) | (ay > 168) | (ax < 68) | (ax > 134), 3] = 0
    am_torso_a[(ay < 115) & (ax < 80), 3] = 0
    am_torso_img = Image.fromarray(am_torso_a, mode="RGBA")
    da_t = ImageDraw.Draw(am_torso_img)
    da_t.polygon([(66, 156), (62, 118), (68, 92), (82, 82), (84, 156)], fill=(142, 62, 208, 255))
    da_t.line([(82, 82), (68, 92), (62, 118), (66, 156), (86, 156)], fill=(17, 17, 20, 255), width=4)
    trim_and_scale(keep_largest_component(am_torso_img), target_h=96).save(rig_dir / "torso_amei.png")

    am_leg_b = am_arr_f.copy()
    am_leg_b[(ay < 152) | (ax > 106), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(am_leg_b)).rotate(14, resample=Image.Resampling.BICUBIC, expand=True), target_h=108).save(rig_dir / "leg_back_amei.png")
    am_leg_f = am_arr_f.copy()
    am_leg_f[(ay < 152) | (ax < 98), 3] = 0
    trim_and_scale(keep_largest_component(Image.fromarray(am_leg_f)).rotate(-12, resample=Image.Resampling.BICUBIC, expand=True), target_h=108).save(rig_dir / "leg_front_amei.png")

    # Golden Buddha Palm ('如来神掌') — keep crisp golden glow lines cleanly!
    palm_crop = prop_src.crop((int(0.05 * prop_src.width), int(0.56 * prop_src.height), int(0.49 * prop_src.width), int(0.99 * prop_src.height)))
    palm_alpha = keep_largest_component(flood_fill_white_to_alpha(palm_crop, white_thresh=236, soft_thresh=208), min_ratio=0.02)
    trim_and_scale(palm_alpha, target_h=240).save(fx_dir / "buddha_palm.png")

    # Folding Chair ('七大武器之首·折凳')
    extract_crop(prop_src, (0.61, 0.02, 0.89, 0.37), 108).save(props_dir / "chair.png")

    # Delivery Backpack ('外卖保温箱')
    extract_crop(prop_src, (0.57, 0.37, 0.95, 0.67), 104).save(props_dir / "delivery_box.png")

    # Megaphone ('狮吼功大喇叭')
    extract_crop(prop_src, (0.57, 0.67, 0.96, 0.98), 96).save(props_dir / "megaphone.png")


if __name__ == "__main__":
    build_rig_parts()
    build_v3_kungfu_and_heroes()
    build_seamless_wide_office()
    print("Articulated rig parts, v3 Kung-Fu heroes/props & 2560px office panorama ready!")
