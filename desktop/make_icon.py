# -*- coding: utf-8 -*-
"""夜暄应用图标：月夜星河（浪漫版）。

暮紫到玫粉的晚霞夜空，斜贯一条银河星尘带；右上弯月悬在柔光里，
花体（Great Vibes，OFL）yx 由月白渐到玫瑰粉金，带粉金光晕与投影；
左上划过一颗流星，四周散落星点、四芒星、柔焦光斑与几片飘落的花瓣。
"""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 1024
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, 'fonts', 'gv.ttf')

PAD, RAD = 44, 205


# ---------- 基础绘制 ----------
def vgrad_bg(stops):
    t = np.linspace(0, 1, S)
    col = np.zeros((S, 3))
    for c in range(3):
        col[:, c] = np.interp(t, [s[0] for s in stops], [s[1][c] / 255.0 for s in stops])
    return np.repeat(col[:, None, :], S, axis=1)


def screen(arr, layer):
    return 1.0 - (1.0 - arr) * (1.0 - np.clip(layer, 0, 1))


def grid():
    return np.meshgrid(np.arange(S, dtype=np.float32), np.arange(S, dtype=np.float32))


def glow_alpha(cx, cy, r0, r1, power=1.6):
    X, Y = grid()
    d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
    return np.clip((r1 - d) / max(1e-6, (r1 - r0)), 0, 1) ** power


def add_color(arr, alpha, color, strength=1.0):
    col = np.array(color, dtype=np.float32) / 255.0
    layer = alpha[..., None] * col[None, None, :] * strength
    return screen(arr, layer)


def to_img(arr):
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGB').convert('RGBA')


def to_arr(img):
    return np.asarray(img.convert('RGB'), dtype=np.float32) / 255.0


def nebula(arr, cx, cy, angle_deg, w_main, w_core, neb_col, core_col):
    X, Y = grid()
    th = math.radians(angle_deg)
    u = (X - cx) * math.cos(th) + (Y - cy) * math.sin(th)
    v = -(X - cx) * math.sin(th) + (Y - cy) * math.cos(th)
    lump = 0.58 + 0.42 * np.sin(u / 205.0 + 0.6) * np.cos(u / 92.0 - 0.35)
    lump = np.clip(lump, 0.12, 1.0)
    neb = np.exp(-(v / w_main) ** 2) * lump
    core = np.exp(-(v / w_core) ** 2) * (0.5 + 0.5 * np.sin(u / 140.0 + 2.0)) ** 0.8
    arr = add_color(arr, neb.astype(np.float32), neb_col, 0.55)
    arr = add_color(arr, core.astype(np.float32), core_col, 0.38)
    return arr


def point_cloud(arr, pts, color, strength=0.9):
    """pts: [(x, y, r, a)] 叠加成高斯光点。"""
    X, Y = grid()
    layer = np.zeros((S, S), dtype=np.float32)
    for (x, y, r, a) in pts:
        x0, x1 = max(0, int(x - r * 4)), min(S, int(x + r * 4) + 1)
        y0, y1 = max(0, int(y - r * 4)), min(S, int(y + r * 4) + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        g = np.exp(-((X[y0:y1, x0:x1] - x) ** 2 + (Y[y0:y1, x0:x1] - y) ** 2) / (r * r))
        layer[y0:y1, x0:x1] = np.maximum(layer[y0:y1, x0:x1], g * a)
    return add_color(arr, layer, color, strength)


def band_stars(arr, cx, cy, angle_deg, w, n, seed):
    rnd = random.Random(seed)
    th = math.radians(angle_deg)
    pts = []
    for _ in range(n):
        u = rnd.uniform(-820, 820)
        v = rnd.gauss(0, w * 0.55)
        x = cx + u * math.cos(th) - v * math.sin(th)
        y = cy + u * math.sin(th) + v * math.cos(th)
        if 0 <= x < S and 0 <= y < S:
            pts.append((x, y, rnd.uniform(1.6, 4.2), rnd.uniform(0.25, 0.85)))
    return point_cloud(arr, pts, (255, 226, 240), 0.9)


def sky_stars(arr, n, seed, big=0.12):
    rnd = random.Random(seed)
    pts = []
    for _ in range(n):
        x = rnd.uniform(0.05, 0.95) * S
        y = rnd.uniform(0.02, 0.86) * S
        if rnd.random() < big:
            pts.append((x, y, rnd.uniform(4.5, 8.0), rnd.uniform(0.5, 1.0)))
        else:
            pts.append((x, y, rnd.uniform(1.0, 2.6), rnd.uniform(0.25, 0.8)))
    return point_cloud(arr, pts, (255, 240, 226), 0.95)


def comet(arr, p0, p1, width, color=(255, 242, 224), power=2.3, strength=1.0):
    X, Y = grid()
    ax, ay = p0
    bx, by = p1
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy
    t = ((X - ax) * dx + (Y - ay) * dy) / L2
    tc = np.clip(t, 0, 1)
    px, py = ax + tc * dx, ay + tc * dy
    d = np.sqrt((X - px) ** 2 + (Y - py) ** 2)
    w = width * (0.22 + 0.78 * tc ** 1.5)
    env = np.exp(-(d / w) ** 2) * (tc ** power)
    env = np.where((t >= 0) & (t <= 1), env, 0.0).astype(np.float32)
    return add_color(arr, env, color, strength)


def crescent(cx, cy, r, color, open_deg=212, cut=0.50):
    ss = 4
    size = int(r * 2 + 16)
    big = Image.new('L', (size * ss, size * ss), 0)
    d = ImageDraw.Draw(big)
    c = size * ss / 2.0
    R = r * ss
    d.ellipse([c - R, c - R, c + R, c + R], fill=255)
    ang = math.radians(open_deg)
    off = R * cut
    ox, oy = c + off * math.cos(ang), c + off * math.sin(ang)
    R2 = R * 0.98
    d.ellipse([ox - R2, oy - R2, ox + R2, oy + R2], fill=0)
    m = big.resize((size, size), Image.LANCZOS)
    lay = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    col = Image.new('RGBA', (size, size), color + (255,))
    col.putalpha(m)
    lay.alpha_composite(col, (int(cx - size / 2), int(cy - size / 2)))
    return lay


def blur_layer(mask_img, radius, color, alpha=1.0, dx=0, dy=0, grow=0):
    m = mask_img
    if grow:
        m = m.filter(ImageFilter.MaxFilter(grow * 2 + 1))
    m = m.filter(ImageFilter.GaussianBlur(radius))
    if dx or dy:
        shifted = Image.new('L', (S, S), 0)
        shifted.paste(m, (dx, dy))
        m = shifted
    rgba = np.zeros((S, S, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = color
    rgba[..., 3] = (np.asarray(m, dtype=np.float32) * alpha).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def grad_fill(mask_img, y0, y1, stops):
    m = np.asarray(mask_img, dtype=np.float32) / 255.0
    ys = np.clip((np.arange(S, dtype=np.float32) - y0) / max(1.0, (y1 - y0)), 0, 1)
    col = np.zeros((S, 3), dtype=np.float32)
    for c in range(3):
        col[:, c] = np.interp(ys, [s[0] for s in stops], [s[1][c] / 255.0 for s in stops])
    rgb = np.repeat(col[:, None, :], S, axis=1)
    rgba = np.dstack([rgb * 255.0, m[..., None] * 255.0]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def text_mask(txt, font_path, target_w, cx, cy):
    f = ImageFont.truetype(font_path, 420)
    tmp = Image.new('L', (S * 2, S * 2), 0)
    d = ImageDraw.Draw(tmp)
    bb = d.textbbox((0, 0), txt, font=f)
    d.text((100, 100), txt, font=f, fill=255)
    crop = tmp.crop((bb[0] + 100, bb[1] + 100, bb[2] + 100, bb[3] + 100))
    w, h = crop.size
    sc = target_w / float(w)
    nw, nh = int(round(w * sc)), int(round(h * sc))
    crop = crop.resize((nw, nh), Image.LANCZOS)
    out = Image.new('L', (S, S), 0)
    out.paste(crop, (int(round(cx - nw / 2.0)), int(round(cy - nh / 2.0))))
    return out


def sparkle(d, cx, cy, r, fill, thin=0.16):
    pts = []
    for i in range(8):
        ang = i * math.pi / 4 - math.pi / 2
        rr = r if i % 2 == 0 else r * thin
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=fill)


def sparkle_layer(items, glow_radius=10):
    """items: [(cx, cy, r, color, alpha)]"""
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    dg = ImageDraw.Draw(glow)
    for cx, cy, r, col, a in items:
        dg.ellipse([cx - r * 0.85, cy - r * 0.85, cx + r * 0.85, cy + r * 0.85], fill=col + (int(a * 0.55),))
    glow = glow.filter(ImageFilter.GaussianBlur(glow_radius))
    body = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    for cx, cy, r, col, a in items:
        d2 = ImageDraw.Draw(body)
        sparkle(d2, cx, cy, r, col + (int(255 * a),))
        core = r * 0.15
        d2.ellipse([cx - core, cy - core, cx + core, cy + core], fill=(255, 255, 255, int(255 * a)))
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.alpha_composite(glow)
    out.alpha_composite(body)
    return out


def bokeh_layer(items, blur=6):
    lay = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for (x, y, r, col, a) in items:
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (int(a * 0.45),),
                  outline=col + (int(a),), width=max(2, int(r * 0.09)))
    return lay.filter(ImageFilter.GaussianBlur(blur))


def petal_layer(items):
    """items: [(cx, cy, size, angle, alpha, blur, top_color, bottom_color)]"""
    lay = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    for (cx, cy, size, ang, alpha, blur, c_top, c_bot) in items:
        ss = 3
        w, h = int(size * 1.5 * ss), int(size * 2.1 * ss)
        arr = np.zeros((h, w, 4), dtype=np.uint8)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        nx = (xx - w / 2.0) / (w * 0.42)
        ny = (yy - h / 2.0) / (h * 0.46)
        # 花瓣：上端一侧收尖的椭圆 + 顶部缺口水滴形
        d_ell = nx * nx + ny * ny
        tip = ((nx + 0.32 * ny) ** 2) / 0.86 + (ny + 0.62) ** 2 / 0.24
        inside = np.clip((1.0 - d_ell) * 26, 0, 1) * np.clip((1.0 - tip) * 26, 0, 1)
        t = np.clip((ny + 1) / 2.0, 0, 1)
        for c in range(3):
            arr[..., c] = (c_top[c] + (c_bot[c] - c_top[c]) * t).astype(np.uint8)
        # 高光靠左上
        hl = np.exp(-(((nx + 0.25) * 2.2) ** 2 + ((ny + 0.1) * 2.6) ** 2)) * 0.35
        for c in range(3):
            arr[..., c] = np.clip(arr[..., c] + (255 - arr[..., c]) * hl, 0, 255).astype(np.uint8)
        arr[..., 3] = (inside * 255 * alpha).astype(np.uint8)
        pim = Image.fromarray(arr, 'RGBA').resize((w // ss, h // ss), Image.LANCZOS)
        pim = pim.rotate(ang, resample=Image.BICUBIC, expand=True)
        if blur > 0:
            pim = pim.filter(ImageFilter.GaussianBlur(blur))
        lay.alpha_composite(pim, (int(cx - pim.width / 2), int(cy - pim.height / 2)))
    return lay


def rounded_mask(pad=PAD, rad=RAD):
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).rounded_rectangle([pad, pad, S - pad, S - pad], radius=rad, fill=255)
    return m


def rim_light():
    m = np.asarray(rounded_mask(), dtype=np.float32)
    inner = np.asarray(rounded_mask(PAD + 3, RAD - 3), dtype=np.float32)
    rim = np.clip(m - inner, 0, 255)
    rgba = np.zeros((S, S, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 255, 230, 224
    rgba[..., 3] = (rim * 0.24).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def finish(img):
    arr = to_arr(img)
    X, Y = grid()
    d = np.sqrt((X - 512) ** 2 + (Y - 512) ** 2) / 720.0
    vig = 1.0 - 0.26 * np.clip(d - 0.35, 0, 1) ** 1.8
    arr = arr * vig[..., None]
    img = to_img(arr)
    img.alpha_composite(rim_light())
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.paste(img, (0, 0), rounded_mask())
    return out


# ---------- 主图 ----------
def build():
    # 1) 暮紫 → 玫粉晚霞渐变
    bg = vgrad_bg([(0.0, (10, 8, 32)), (0.18, (22, 14, 60)), (0.40, (50, 24, 100)), (0.60, (96, 38, 122)),
                   (0.76, (156, 58, 126)), (0.90, (212, 96, 130)), (1.0, (246, 150, 136))])
    # 2) 银河星带
    arr = nebula(bg, 512, 600, -26, 150, 46, (150, 112, 255), (255, 176, 224))
    arr = band_stars(arr, 512, 600, -26, 150, 420, 11)
    arr = sky_stars(arr, 90, 5)
    # 底部暖光
    arr = add_color(arr, glow_alpha(512, 960, 0, 640, 1.8), (255, 160, 156), 0.36)
    # 3) 弯月与月晕（紧贴月亮的暖粉光晕，避免灰圈）
    mx, my, mr = 800, 220, 94
    arr = add_color(arr, glow_alpha(mx, my, mr * 0.5, 260, 2.2), (255, 190, 208), 0.50)
    arr = add_color(arr, glow_alpha(mx, my, 10, 132, 2.2), (255, 235, 216), 0.62)
    img = to_img(arr)
    img.alpha_composite(crescent(mx, my, mr, (255, 241, 220), open_deg=212, cut=0.50))
    # 4) 柔焦光斑
    img.alpha_composite(bokeh_layer([(150, 760, 46, (255, 180, 214), 88), (250, 852, 26, (200, 160, 255), 78),
                                     (868, 724, 38, (255, 205, 170), 82), (118, 520, 20, (255, 220, 240), 68),
                                     (902, 470, 16, (210, 180, 255), 68), (700, 892, 22, (255, 170, 200), 72)], blur=6))
    # 5) 远处小花瓣（略虚）
    img.alpha_composite(petal_layer([
        (114, 664, 20, 52, 0.55, 1.6, (255, 208, 222), (255, 148, 180)),
        (896, 596, 17, -34, 0.5, 1.6, (255, 208, 222), (255, 148, 180)),
    ]))
    # 6) 花体 yx（Great Vibes）：月白 → 蜜桃 → 玫瑰粉金
    m = text_mask('yx', FONT, 628, 498, 560)
    box = m.getbbox()
    y0, y1 = box[1], box[3]
    img.alpha_composite(blur_layer(m, 22, (8, 4, 28), 0.62, 0, 16))
    img.alpha_composite(blur_layer(m, 34, (255, 106, 168), 0.62, grow=4))
    img.alpha_composite(blur_layer(m, 12, (255, 214, 170), 0.55))
    img.alpha_composite(grad_fill(m, y0, y1, [(0.0, (255, 250, 240)), (0.42, (255, 228, 204)),
                                              (0.74, (255, 176, 188)), (1.0, (255, 142, 172))]))
    # 7) 近处花瓣（清晰）
    img.alpha_composite(petal_layer([
        (186, 640, 30, -28, 0.88, 0.5, (255, 220, 228), (255, 142, 178)),
        (246, 880, 22, 42, 0.82, 0.4, (255, 220, 228), (255, 142, 178)),
        (886, 640, 23, 20, 0.82, 0.4, (255, 220, 228), (255, 142, 178)),
    ]))
    # 8) 流星（左上 → 右下）
    arr = to_arr(img)
    arr = comet(arr, (92, 138), (322, 322), 7.5, (255, 240, 224), 2.2, 0.95)
    arr = add_color(arr, glow_alpha(322, 322, 4, 48, 2.4), (255, 236, 214), 0.95)
    img = to_img(arr)
    # 9) 四芒星与字母上的小闪光
    img.alpha_composite(sparkle_layer([
        (322, 322, 46, (255, 244, 228), 1.0),
        (876, 386, 24, (255, 232, 220), 0.92),
        (142, 424, 16, (255, 226, 236), 0.85),
        (690, 806, 13, (255, 234, 236), 0.75),
    ]))
    return finish(img)


if __name__ == '__main__':
    ic = build()
    base = ic.resize((512, 512), Image.LANCZOS)
    base.save(os.path.join(HERE, 'icon.png'), optimize=True)
    base.save(os.path.join(HERE, 'icon.ico'), sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
    ic.resize((192, 192), Image.LANCZOS).save(os.path.join(HERE, 'badge.png'), optimize=True)
    print('icon ok')
