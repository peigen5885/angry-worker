#!/usr/bin/env python3
"""Build 3 distinct V2 illustrated stages (Conference, Night Neon, CEO Rooftop) + destructible & weapon props."""

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path("/Users/peigen/ceshi/angry-worker")
ASSETS = ROOT / "public" / "assets"
BG_DIR = ASSETS / "bg"
PROPS_DIR = ASSETS / "props"


def build_stage2_conference() -> None:
    """2560x720 cool teal-blue Glass Conference Room & Pantry."""
    W, H = 2560, 720
    floor_y = 462
    img = Image.new("RGB", (W, H), (218, 228, 236))
    d = ImageDraw.Draw(img)

    # Cool fluorescent ceiling & panels
    d.rectangle([0, 0, W, 94], fill=(168, 184, 198))
    for lx in range(60, W, 380):
        d.rectangle([lx, 18, lx + 210, 62], fill=(228, 248, 255), outline=(45, 58, 72), width=3)
    d.rectangle([0, 92, W, 102], fill=(64, 82, 98), outline=(18, 22, 28), width=2)

    # Cool hazy blue city skyline outside glass wall
    for y in range(102, 392):
        t = (y - 102) / 290.0
        c = (
            int(142 * (1 - t) + 195 * t),
            int(195 * (1 - t) + 225 * t),
            int(232 * (1 - t) + 245 * t),
        )
        d.line([(0, y), (W, y)], fill=c)

    bx = 0
    seed = 41
    while bx < W:
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        bw = 95 + (seed % 58)
        bh = 135 + ((seed >> 8) % 140)
        by0 = 390 - bh
        col = [(118, 152, 182), (104, 138, 168), (132, 165, 194)][(seed >> 16) % 3]
        d.rectangle([bx, by0, bx + bw, 390], fill=col)
        for wy in range(by0 + 18, 376, 22):
            for wx in range(bx + 12, bx + bw - 16, 20):
                if ((wx + wy + seed) % 4) != 0:
                    d.rectangle([wx, wy, wx + 9, wy + 11], fill=(198, 236, 255))
        bx += bw - 8

    # Glass partition mullions + conference wall base
    for mx in range(160, W, 240):
        d.rectangle([mx, 102, mx + 14, 392], fill=(74, 92, 112), outline=(18, 22, 28), width=2)
    d.rectangle([0, 388, W, floor_y], fill=(176, 190, 204), outline=(18, 22, 28), width=3)

    # 1. Left Pantry Coffee Bar (x=70..360)
    d.rectangle([60, 102, 370, floor_y], fill=(194, 206, 218), outline=(18, 22, 28), width=3)
    d.rectangle([85, 326, 345, floor_y], fill=(116, 86, 62), outline=(18, 22, 28), width=3)
    d.rectangle([78, 314, 352, 330], fill=(235, 240, 246), outline=(18, 22, 28), width=3)
    # Espresso machine + stacked mugs
    d.rounded_rectangle([120, 232, 210, 314], radius=8, fill=(58, 66, 78), outline=(18, 22, 28), width=3)
    d.rectangle([136, 248, 194, 278], fill=(36, 210, 255), outline=(18, 22, 28), width=2)
    d.rounded_rectangle([240, 274, 274, 314], radius=5, fill=(255, 248, 240), outline=(18, 22, 28), width=3)
    d.rounded_rectangle([286, 274, 320, 314], radius=5, fill=(255, 204, 51), outline=(18, 22, 28), width=3)

    # 2. Huge Glass Conference Wall + "Q4 KPI / 降本增效 / 画大饼" Whiteboard (x=780..1580)
    d.rectangle([780, 102, 1580, floor_y], fill=(214, 224, 234), outline=(18, 22, 28), width=3)
    d.rounded_rectangle([830, 132, 1290, 326], radius=10, fill=(250, 252, 255), outline=(42, 52, 66), width=5)
    # Red crisis bars + pie chart doodle
    d.line([(870, 290), (1100, 290)], fill=(35, 42, 52), width=4)
    for i, bh in enumerate((45, 78, 110, 34)):
        x0 = 885 + i * 52
        d.rectangle([x0, 290 - bh, x0 + 30, 290], fill=(255, 75, 43) if i == 3 else (36, 175, 235), outline=(18, 22, 28), width=2)
    # Pie chart (画饼)
    d.pieslice([1145, 165, 1255, 275], 0, 260, fill=(255, 204, 51), outline=(18, 22, 28), width=3)
    d.pieslice([1145, 165, 1255, 275], 260, 360, fill=(255, 75, 43), outline=(18, 22, 28), width=3)
    # Conference projector screen on right side of room
    d.rectangle([1335, 138, 1545, 305], fill=(235, 244, 252), outline=(42, 52, 66), width=4)
    d.line([(1365, 185), (1510, 185)], fill=(255, 58, 78), width=6)
    d.line([(1365, 218), (1490, 218)], fill=(45, 115, 210), width=4)
    d.line([(1365, 246), (1470, 246)], fill=(45, 115, 210), width=4)

    # 3. Fire Exit Door + Glowing Green EXIT Sign (x=2180..2480)
    d.rectangle([2160, 102, 2560, floor_y], fill=(184, 196, 208), outline=(18, 22, 28), width=3)
    d.rectangle([2250, 170, 2410, floor_y], fill=(138, 154, 170), outline=(18, 22, 28), width=4)
    d.rectangle([2266, 190, 2394, 296], fill=(182, 226, 245), outline=(18, 22, 28), width=3)
    d.rectangle([2266, 336, 2380, 352], fill=(224, 232, 240), outline=(18, 22, 28), width=2)
    # Glowing EXIT box
    d.rectangle([2278, 124, 2382, 156], fill=(22, 198, 92), outline=(12, 24, 16), width=3)

    # Clean cool slate-stone conference tile floor
    d.rectangle([0, floor_y, W, H], fill=(142, 154, 168))
    for fx in range(0, W, 160):
        d.line([(fx, floor_y), (fx - 70, H)], fill=(116, 128, 142), width=3)
    for fy in (515, 580, 650):
        d.line([(0, fy), (W, fy)], fill=(120, 132, 146), width=2)
    d.line([(0, floor_y), (W, floor_y)], fill=(18, 22, 28), width=4)

    BG_DIR.mkdir(parents=True, exist_ok=True)
    img.save(BG_DIR / "stage2_conference.jpg", quality=92)


def build_stage3_night_neon() -> None:
    """2560x720 21:30 Late-Night Overtime Neon Office Lobby & Vending Corridor."""
    W, H = 2560, 720
    floor_y = 462
    img = Image.new("RGB", (W, H), (22, 24, 42))
    d = ImageDraw.Draw(img)

    # Dark acoustic ceiling with neon strip tubes
    d.rectangle([0, 0, W, 94], fill=(28, 30, 50))
    for lx in range(80, W, 320):
        d.rectangle([lx, 30, lx + 190, 52], fill=(80, 230, 255), outline=(14, 16, 26), width=3)
    d.rectangle([0, 92, W, 102], fill=(42, 46, 72), outline=(12, 12, 20), width=2)

    # Night sky gradient + crescent moon + lit cyber skyscrapers
    for y in range(102, 392):
        t = (y - 102) / 290.0
        c = (
            int(16 * (1 - t) + 46 * t),
            int(20 * (1 - t) + 34 * t),
            int(52 * (1 - t) + 92 * t),
        )
        d.line([(0, y), (W, y)], fill=c)

    d.ellipse([1840, 124, 1930, 214], fill=(255, 244, 188))
    d.ellipse([1864, 118, 1948, 204], fill=(24, 24, 62))

    bx = 0
    seed = 77
    while bx < W:
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        bw = 88 + (seed % 56)
        bh = 135 + ((seed >> 8) % 150)
        by0 = 390 - bh
        bcol = [(34, 38, 68), (44, 36, 76), (26, 48, 74)][(seed >> 16) % 3]
        d.rectangle([bx, by0, bx + bw, 390], fill=bcol)
        win_col = [(255, 212, 82), (76, 232, 255), (255, 92, 178)][(seed >> 20) % 3]
        for wy in range(by0 + 16, 376, 20):
            for wx in range(bx + 10, bx + bw - 14, 18):
                if ((wx + wy + seed) % 3) != 0:
                    d.rectangle([wx, wy, wx + 8, wy + 10], fill=win_col)
        bx += bw - 6

    for mx in range(190, W, 230):
        d.rectangle([mx, 102, mx + 14, 392], fill=(42, 46, 66), outline=(12, 12, 20), width=2)
    d.rectangle([0, 388, W, floor_y], fill=(56, 60, 88), outline=(12, 12, 20), width=3)

    # Neon Vending Machine bay (x=660..870)
    d.rectangle([620, 102, 910, floor_y], fill=(48, 52, 78), outline=(12, 12, 20), width=3)
    d.rounded_rectangle([670, 185, 810, floor_y], radius=8, fill=(240, 62, 68), outline=(12, 12, 20), width=4)
    d.rectangle([688, 205, 792, 345], fill=(165, 242, 255), outline=(12, 12, 20), width=3)
    for row in (225, 265, 305):
        for col_x in range(696, 782, 20):
            d.rectangle([col_x, row, col_x + 12, row + 22], fill=(255, 204, 51) if (row + col_x) % 40 == 0 else (36, 210, 255))
    d.rectangle([690, 392, 790, 428], fill=(26, 28, 38), outline=(12, 12, 20), width=2)

    # Elevator & Security Gate at x=1620..1920
    d.rectangle([1600, 102, 1960, floor_y], fill=(58, 62, 86), outline=(12, 12, 20), width=3)
    d.rectangle([1680, 185, 1880, floor_y], fill=(92, 102, 124), outline=(12, 12, 20), width=4)
    d.line([(1780, 185), (1780, floor_y)], fill=(12, 12, 20), width=4)
    d.rectangle([1746, 134, 1814, 162], fill=(255, 62, 82), outline=(12, 12, 20), width=3)

    # Polished dark midnight marble floor with cyan/amber reflections
    d.rectangle([0, floor_y, W, H], fill=(42, 46, 68))
    for fx in range(0, W, 180):
        d.line([(fx, floor_y), (fx - 85, H)], fill=(58, 64, 92), width=3)
    d.line([(0, 560), (W, 560)], fill=(54, 60, 88), width=2)
    d.line([(0, floor_y), (W, floor_y)], fill=(12, 12, 20), width=4)

    img.save(BG_DIR / "stage3_night_neon.jpg", quality=92)


def build_stage4_rooftop() -> None:
    """2560x720 23:59 Luxury Corporate Rooftop Helipad Final Boss Arena."""
    W, H = 2560, 720
    floor_y = 462
    img = Image.new("RGB", (W, H), (18, 14, 34))
    d = ImageDraw.Draw(img)

    # Midnight purple/crimson dramatic city sky
    for y in range(0, 405):
        t = y / 405.0
        c = (
            int(18 * (1 - t) + 74 * t),
            int(12 * (1 - t) + 28 * t),
            int(44 * (1 - t) + 78 * t),
        )
        d.line([(0, y), (W, y)], fill=c)

    # Glowing super-moon behind rooftop skyline
    d.ellipse([1620, 44, 1840, 264], fill=(255, 240, 190))

    # Distant neon skyscrapers below horizon
    bx = 0
    seed = 99
    while bx < W:
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        bw = 86 + (seed % 58)
        bh = 120 + ((seed >> 8) % 210)
        by0 = 405 - bh
        bcol = [(28, 24, 54), (38, 26, 64), (24, 32, 62)][(seed >> 16) % 3]
        d.rectangle([bx, by0, bx + bw, 405], fill=bcol)
        wcol = [(255, 198, 70), (255, 86, 130), (52, 224, 255)][(seed >> 18) % 3]
        for wy in range(by0 + 18, 392, 20):
            for wx in range(bx + 10, bx + bw - 14, 18):
                if ((wx + wy + seed) % 3) != 0:
                    d.rectangle([wx, wy, wx + 8, wy + 10], fill=wcol)
        bx += bw - 6

    # Parked luxury corporate helicopter tail/cockpit silhouette on left pad (x=40..360)
    d.rounded_rectangle([90, 278, 300, 386], radius=36, fill=(48, 54, 72), outline=(14, 12, 20), width=4)
    d.polygon([(140, 294), (268, 294), (294, 344), (165, 344)], fill=(120, 220, 255), outline=(14, 12, 20))
    d.rectangle([18, 320, 120, 342], fill=(48, 54, 72), outline=(14, 12, 20), width=3)
    # Helicopter rotor mast & skids
    d.rectangle([185, 244, 205, 280], fill=(32, 36, 48), outline=(14, 12, 20), width=3)
    d.rectangle([28, 236, 365, 248], fill=(225, 232, 240), outline=(14, 12, 20), width=3)
    d.line([(125, 384), (112, 412)], fill=(32, 36, 48), width=6)
    d.line([(255, 384), (268, 412)], fill=(32, 36, 48), width=6)
    d.line([(92, 412), (294, 412)], fill=(255, 204, 51), width=6)

    # Rooftop safety guardrail & floodlight towers
    d.rectangle([0, 405, W, floor_y], fill=(64, 66, 84), outline=(14, 12, 20), width=3)
    for rx in range(0, W, 140):
        d.rectangle([rx, 376, rx + 10, 462], fill=(82, 86, 108), outline=(14, 12, 20), width=2)
    d.line([(0, 382), (W, 382)], fill=(138, 146, 168), width=6)
    d.line([(0, 416), (W, 416)], fill=(116, 122, 144), width=4)
    # Yellow floodlights
    for fx in (520, 1280, 2040):
        d.rectangle([fx - 12, 320, fx + 12, 405], fill=(56, 60, 78), outline=(14, 12, 20), width=3)
        d.rounded_rectangle([fx - 26, 294, fx + 26, 324], radius=5, fill=(255, 236, 128), outline=(14, 12, 20), width=3)

    # Dark concrete rooftop combat deck + hazard yellow border + helipad 'H' ring
    d.rectangle([0, floor_y, W, H], fill=(54, 56, 70))
    # Yellow/black hazard stripe bar along edge
    d.rectangle([0, floor_y, W, floor_y + 18], fill=(255, 198, 32))
    for hx in range(-20, W, 44):
        d.polygon([(hx, floor_y), (hx + 20, floor_y), (hx + 10, floor_y + 18), (hx - 10, floor_y + 18)], fill=(22, 20, 26))
    d.line([(0, floor_y), (W, floor_y)], fill=(14, 12, 20), width=4)

    # Center helipad ring around x=1280 & x=1920
    for center_x in (920, 1780):
        d.ellipse([center_x - 240, 504, center_x + 240, 670], outline=(255, 204, 51), width=10)
        d.rectangle([center_x - 62, 540, center_x - 36, 634], fill=(255, 204, 51))
        d.rectangle([center_x + 36, 540, center_x + 62, 634], fill=(255, 204, 51))
        d.rectangle([center_x - 62, 578, center_x + 62, 598], fill=(255, 204, 51))

    img.save(BG_DIR / "stage4_rooftop.jpg", quality=92)


def build_v2_props() -> None:
    """Create crisp comic V2 interactive & destructible props."""
    PROPS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Shiny red comic Fire Extinguisher ('灭火器' foam blaster weapon!)
    ex = Image.new("RGBA", (86, 124), (0, 0, 0, 0))
    d = ImageDraw.Draw(ex)
    d.rounded_rectangle([20, 32, 66, 118], radius=14, fill=(226, 38, 44, 255), outline=(17, 17, 20, 255), width=4)
    # Highlight sheen
    d.rounded_rectangle([28, 44, 36, 102], radius=4, fill=(255, 118, 118, 255))
    # Pressure label
    d.rectangle([24, 62, 62, 90], fill=(252, 245, 228, 255), outline=(17, 17, 20, 255), width=2)
    d.line([(29, 72), (57, 72)], fill=(226, 38, 44, 255), width=4)
    d.line([(29, 82), (49, 82)], fill=(38, 42, 52, 255), width=3)
    # Nozzle handle + black cone horn pointing right
    d.rectangle([34, 18, 52, 34], fill=(78, 84, 96, 255), outline=(17, 17, 20, 255), width=3)
    d.polygon([(34, 14), (62, 10), (62, 18), (34, 22)], fill=(38, 42, 52, 255), outline=(17, 17, 20, 255))
    d.line([(48, 26), (70, 26), (76, 48)], fill=(17, 17, 20, 255), width=5)
    d.polygon([(64, 46), (84, 42), (82, 64), (62, 56)], fill=(28, 30, 38, 255), outline=(17, 17, 20, 255))
    ex.save(PROPS_DIR / "extinguisher.png")

    # 2. Destructible Office File Crate ('第18版急件文件箱' — bursts paper & drops healing/weapons!)
    cr = Image.new("RGBA", (112, 106), (0, 0, 0, 0))
    dc = ImageDraw.Draw(cr)
    # Messy overflowing white papers on top
    dc.polygon([(18, 26), (34, 6), (92, 12), (82, 32)], fill=(246, 248, 252, 255), outline=(17, 17, 20, 255))
    dc.polygon([(26, 30), (48, 14), (102, 24), (88, 42)], fill=(255, 244, 212, 255), outline=(17, 17, 20, 255))
    dc.line([(48, 22), (82, 28)], fill=(255, 45, 72, 255), width=3)
    # Cardboard archive crate
    dc.rounded_rectangle([12, 32, 98, 98], radius=6, fill=(198, 152, 96, 255), outline=(17, 17, 20, 255), width=4)
    dc.rectangle([8, 28, 102, 44], fill=(216, 172, 114, 255), outline=(17, 17, 20, 255), width=3)
    dc.rectangle([28, 56, 82, 82], fill=(255, 252, 240, 255), outline=(17, 17, 20, 255), width=2)
    dc.line([(34, 64), (74, 64)], fill=(235, 52, 58, 255), width=4)
    dc.line([(34, 74), (66, 74)], fill=(45, 52, 64, 255), width=3)
    cr.save(PROPS_DIR / "crate_papers.png")

    # 3. Steaming Hot Drumstick Bento Recovery ('摸鱼大鸡腿便当' +45 HP +20 Rage!)
    bn = Image.new("RGBA", (96, 76), (0, 0, 0, 0))
    db = ImageDraw.Draw(bn)
    db.rounded_rectangle([8, 28, 88, 68], radius=10, fill=(246, 240, 224, 255), outline=(17, 17, 20, 255), width=4)
    # Fried egg (sunny side up)
    db.ellipse([50, 32, 80, 58], fill=(255, 255, 255, 255), outline=(17, 17, 20, 255), width=2)
    db.ellipse([59, 39, 71, 51], fill=(255, 195, 28, 255), outline=(17, 17, 20, 255), width=2)
    # Golden cartoon meat drumstick with white bone sticking out left!
    db.line([(12, 46), (28, 46)], fill=(255, 252, 244, 255), width=7)
    db.ellipse([10, 39, 19, 53], fill=(255, 252, 244, 255), outline=(17, 17, 20, 255), width=2)
    db.ellipse([22, 32, 56, 58], fill=(224, 124, 34, 255), outline=(17, 17, 20, 255), width=3)
    db.arc([28, 36, 48, 48], start=190, end=330, fill=(255, 194, 118, 255), width=3)
    for sx in (32, 52, 70):
        db.arc([sx - 4, 6, sx + 6, 24], start=80, end=270, fill=(255, 248, 220, 235), width=3)
    bn.save(PROPS_DIR / "bento.png")


if __name__ == "__main__":
    build_stage2_conference()
    build_stage3_night_neon()
    build_stage4_rooftop()
    build_v2_props()
    print("Generated 3 new illustrated stages + V2 props!")
