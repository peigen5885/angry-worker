#!/usr/bin/env python3
"""Generate Zhou Xingchi Kung-Fu Hustle descending Buddha Palm + cracked palm-print crater PNGs."""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

OUT = "/Users/peigen/ceshi/angry-worker/public/assets/fx"
os.makedirs(OUT, exist_ok=True)


def build_true_buddha_palm():
    W, H = 560, 640
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # 1. Heavenly blinding golden aura behind descending palm
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([50, 90, 510, 560], fill=(255, 175, 20, 130))
    gd.ellipse([110, 150, 450, 510], fill=(255, 245, 150, 180))
    glow = glow.filter(ImageFilter.GaussianBlur(26))
    img = Image.alpha_composite(img, glow)

    d = ImageDraw.Draw(img)
    cx, cy = 280, 340

    # Vertical meteoric speed-lines from heaven
    for kx in range(95, 470, 26):
        top_y = 10 + ((kx * 37) % 60)
        bot_y = 260 + ((kx * 19) % 180)
        d.line([kx, top_y, kx, bot_y], fill=(255, 240, 165, 150), width=4)

    # Sacred wheel halo
    d.ellipse([cx - 220, cy - 220, cx + 220, cy + 220], outline=(255, 220, 80, 220), width=6)
    d.ellipse([cx - 188, cy - 188, cx + 188, cy + 188], outline=(255, 248, 190, 200), width=3)

    ink = (52, 22, 4, 255)
    g_dark = (205, 112, 8, 255)
    g_mid = (255, 194, 34, 255)
    g_hi = (255, 246, 165, 255)

    def draw_tapered_finger(x1, y1, r1, x2, y2, r2, fill, ow=0, ocol=None):
        dx, dy = x2 - x1, y2 - y1
        ln = max(1e-5, math.hypot(dx, dy))
        nx, ny = -dy / ln, dx / ln
        if ow > 0 and ocol:
            ro1, ro2 = r1 + ow, r2 + ow
            d.ellipse([x1 - ro1, y1 - ro1, x1 + ro1, y1 + ro1], fill=ocol)
            d.ellipse([x2 - ro2, y2 - ro2, x2 + ro2, y2 + ro2], fill=ocol)
            d.polygon([
                (x1 + nx * ro1, y1 + ny * ro1),
                (x2 + nx * ro2, y2 + ny * ro2),
                (x2 - nx * ro2, y2 - ny * ro2),
                (x1 - nx * ro1, y1 - ny * ro1),
            ], fill=ocol)
        d.ellipse([x1 - r1, y1 - r1, x1 + r1, y1 + r1], fill=fill)
        d.ellipse([x2 - r2, y2 - r2, x2 + r2, y2 + r2], fill=fill)
        d.polygon([
            (x1 + nx * r1, y1 + ny * r1),
            (x2 + nx * r2, y2 + ny * r2),
            (x2 - nx * r2, y2 - ny * r2),
            (x1 - nx * r1, y1 - ny * r1),
        ], fill=fill)

    # Descending divine forearm descending FROM THE TOP!
    draw_tapered_finger(280, 20, 74, 280, 205, 86, g_dark, ow=7, ocol=ink)
    draw_tapered_finger(280, 20, 62, 280, 205, 74, g_mid)
    draw_tapered_finger(268, 28, 34, 268, 195, 42, g_hi)

    # Thick golden palm slab + 5 downward-crushing fingers!
    fingers = [
        (178, 340, 26, 134, 488, 19),   # pinky (left)
        (225, 360, 28, 200, 545, 20),   # ring
        (280, 368, 30, 280, 578, 22),   # middle (longest crushing center!)
        (335, 360, 28, 362, 542, 20),   # index
        (378, 278, 30, 464, 385, 22),   # thumb splayed right
    ]
    for f in fingers:
        draw_tapered_finger(*f, g_dark, ow=7, ocol=ink)
    d.rounded_rectangle([168, 185, 394, 408], radius=72, fill=g_dark, outline=ink, width=7)

    for x1, y1, r1, x2, y2, r2 in fingers:
        draw_tapered_finger(x1, y1, r1 - 5, x2, y2, r2 - 5, g_mid)
    d.rounded_rectangle([178, 195, 384, 398], radius=64, fill=g_mid)

    for x1, y1, r1, x2, y2, r2 in fingers:
        draw_tapered_finger(x1 - 4, y1, max(6, r1 - 14), x2 - 4, y2 - 4, max(5, r2 - 12), g_hi)
    d.ellipse([206, 218, 356, 368], fill=g_hi)

    # Sacred Dharma emblem etched inside palm
    d.ellipse([246, 258, 316, 328], outline=ink, width=5)
    d.ellipse([270, 282, 292, 304], fill=(255, 80, 20, 255), outline=ink, width=3)
    for k in range(8):
        a = k * math.pi / 4
        d.line([281 + math.cos(a) * 11, 293 + math.sin(a) * 11, 281 + math.cos(a) * 33, 293 + math.sin(a) * 33], fill=ink, width=4)

    # Swirl cloud collar around descending wrist
    for cx_c, cy_c, rx, ry in [(190, 145, 58, 32), (370, 145, 58, 32), (280, 118, 84, 38)]:
        d.ellipse([cx_c - rx, cy_c - ry, cx_c + rx, cy_c + ry], fill=(255, 250, 220, 235), outline=(255, 195, 65, 255), width=4)

    out_path = os.path.join(OUT, "buddha_palm_true.png")
    img.save(out_path)


def build_palm_crater():
    """Realistic 2.5D cracked floor handprint crater."""
    W, H = 580, 240
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Soft outer scorch shadow
    scorch = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scorch)
    sd.ellipse([18, 28, 562, 224], fill=(20, 14, 10, 165))
    scorch = scorch.filter(ImageFilter.GaussianBlur(10))
    img = Image.alpha_composite(img, scorch)
    d = ImageDraw.Draw(img)

    # Radiating cracks underneath pits
    cx, cy = 290, 130
    for k in range(16):
        ang = k * (2 * math.pi / 16)
        x1, y1 = cx + math.cos(ang) * 90, cy + math.sin(ang) * 38
        xm, ym = cx + math.cos(ang + 0.08) * 175, cy + math.sin(ang + 0.08) * 65
        x2, y2 = cx + math.cos(ang - 0.05) * 268, cy + math.sin(ang - 0.05) * 92
        d.line([(x1, y1), (xm, ym), (x2, y2)], fill=(30, 20, 14, 215), width=4)
        d.line([(x1, y1 + 2), (xm, ym + 2)], fill=(255, 195, 65, 115), width=2)

    # Deep hand-shaped pit
    pit = (20, 14, 12, 235)
    rim = (240, 180, 55, 185)
    d.ellipse([185, 90, 385, 186], fill=pit, outline=rim, width=4)
    for box in [
        [142, 46, 188, 108],
        [198, 26, 246, 98],
        [262, 18, 314, 96],
        [326, 30, 374, 102],
        [394, 92, 462, 144],
    ]:
        d.ellipse(box, fill=pit, outline=rim, width=3)

    img.save(os.path.join(OUT, "palm_crater.png"))


if __name__ == "__main__":
    build_true_buddha_palm()
    build_palm_crater()
    print("Done!")
