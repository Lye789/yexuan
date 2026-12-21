# -*- coding: utf-8 -*-
"""把「月夜星河」徽标做成内联 SVG（无外部图片/base64），写入 src/index.template.html 的 .seal 容器。
字母 yx 用 Great Vibes 渲染后沿轮廓描摹成矢量多边形（cv2.findContours），与桌面图标同一设计。"""
import os, io, re, math
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TPL = os.path.join(ROOT, 'src', 'index.template.html')
FONT = os.path.join(HERE, 'fonts', 'gv.ttf')

# 与 make_icon.py 对应的位置（512 坐标系）
TXT_W, TXT_CX, TXT_CY = 314, 249, 280
MOON_CX, MOON_CY, MOON_R = 400.0, 110.0, 47.0


def letter_path():
    """在 2048 画布上渲染 yx，裁到字形包围盒后缩放到 2 倍目标尺寸，再描摹并按 1/4 缩回 512 坐标。"""
    BIG = 2048
    f = ImageFont.truetype(FONT, 840)
    tmp = Image.new('L', (BIG, BIG), 0)
    d = ImageDraw.Draw(tmp)
    bb = d.textbbox((0, 0), 'yx', font=f)
    d.text((100, 100), 'yx', font=f, fill=255)
    crop = tmp.crop((bb[0] + 100, bb[1] + 100, bb[2] + 100, bb[3] + 100))
    w, h = crop.size
    tw, th = TXT_W * 4, int(round(h * (TXT_W * 4) / float(w)))
    crop = crop.resize((tw, th), Image.LANCZOS)
    canvas = Image.new('L', (BIG, BIG), 0)
    canvas.paste(crop, (int(round(TXT_CX * 4 - tw / 2.0)), int(round(TXT_CY * 4 - th / 2.0))))
    bw = (np.array(canvas) > 127).astype(np.uint8)
    cnts, hierarchy = cv2.findContours(bw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    paths = []
    npts = 0
    for c in cnts:
        c2 = cv2.approxPolyDP(c, 2.0, True).reshape(-1, 2)
        if len(c2) < 3:
            continue
        npts += len(c2)
        pts = ' '.join(('%.1f,%.1f' % (px / 4.0, py / 4.0)) for px, py in c2)
        paths.append('M' + pts.replace(' ', 'L') + 'Z')
    return ' '.join(paths), npts


def sparkle_pts(cx, cy, r, thin=0.16):
    pts = []
    for i in range(8):
        ang = i * math.pi / 4 - math.pi / 2
        rr = r if i % 2 == 0 else r * thin
        pts.append('%.1f,%.1f' % (cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    return ' '.join(pts)


def build_svg():
    lp, npts = letter_path()
    stars = ''.join('<circle cx="%s" cy="%s" r="%s" fill="#fff0e2" opacity="%s"/>' % s for s in [
        (58, 64, 2.0, '.85'), (96, 118, 1.3, '.6'), (150, 52, 1.5, '.7'), (40, 210, 1.2, '.55'), (452, 104, 1.5, '.7'),
        (470, 196, 1.3, '.6'), (330, 60, 1.2, '.55'), (206, 150, 1.1, '.5'), (300, 470, 1.2, '.6'), (420, 450, 1.3, '.55'),
        (72, 140, 1.1, '.5'), (250, 88, 1.0, '.45'), (478, 320, 1.2, '.5'), (36, 400, 1.2, '.5'), (196, 486, 1.1, '.5'),
        (392, 258, 1.1, '.5'), (310, 196, 1.0, '.45'), (140, 486, 1.0, '.45')])
    # 银河带里细碎星尘（确定性伪随机）
    rnd = np.random.RandomState(11)
    th = math.radians(-26)
    dust = []
    for _ in range(90):
        u = rnd.uniform(-480, 480)
        v = float(rnd.normal(0, 34))
        x = 256 + u * math.cos(th) - v * math.sin(th)
        y = 300 + u * math.sin(th) + v * math.cos(th)
        if 26 < x < 486 and 26 < y < 486:
            dust.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#ffe6f2" opacity="%.2f"/>' % (
                x, y, rnd.uniform(0.5, 1.25), rnd.uniform(.22, .6)))
    dust = ''.join(dust)
    bokeh = ''.join('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % s for s in [
        (75, 380, 23, '#ffb4d6', '.16'), (125, 426, 13, '#c8a0ff', '.14'), (434, 362, 19, '#ffcdaa', '.16'),
        (59, 260, 10, '#ffdcf0', '.12'), (451, 235, 8, '#d2b4ff', '.12'), (350, 446, 11, '#ffaac8', '.13')])
    sp = ''
    for (cx, cy, r) in [(161, 161, 21), (438, 193, 10.5), (71, 212, 7.2), (345, 403, 5.6)]:
        sp += '<polygon points="%s" fill="#fff4e4" opacity=".95"/>' % sparkle_pts(cx, cy, r)
    # 花瓣（旋转椭圆，带一点水滴尖角由两段路径近似）
    petals_far = ('<g opacity=".5"><ellipse cx="57" cy="332" rx="8" ry="13" fill="#ff94b6" transform="rotate(52 57 332)"/>'
                  '<ellipse cx="448" cy="298" rx="7" ry="11" fill="#ff94b6" transform="rotate(-34 448 298)"/></g>')
    petals_near = ('<g opacity=".88"><ellipse cx="93" cy="318" rx="11" ry="17" fill="#ffc2d2" transform="rotate(-28 93 318)"/>'
                   '<ellipse cx="123" cy="440" rx="8" ry="12" fill="#ffb2c8" transform="rotate(42 123 440)"/>'
                   '<ellipse cx="443" cy="320" rx="8.5" ry="13" fill="#ffb8cc" transform="rotate(20 443 320)"/></g>')
    # 弯月缺口：偏置圆（方向 212°，偏移 r*0.5）
    ang = math.radians(212)
    ox = MOON_CX + MOON_R * 0.5 * math.cos(ang)
    oy = MOON_CY + MOON_R * 0.5 * math.sin(ang)
    mask_cut = ('<mask id="yxMoonCut"><rect x="0" y="0" width="512" height="512" fill="#fff"/>'
                '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#000"/></mask>' % (ox, oy, MOON_R * 0.98))
    svg = (
        '<svg class="seal-svg" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="夜暄 yx 徽标">'
        '<defs>'
        '<linearGradient id="yxSky" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#0a0820"/><stop offset=".18" stop-color="#160e3c"/><stop offset=".4" stop-color="#321864"/>'
        '<stop offset=".6" stop-color="#60267a"/><stop offset=".76" stop-color="#9c3a7e"/><stop offset=".9" stop-color="#d46082"/>'
        '<stop offset="1" stop-color="#f69688"/>'
        '</linearGradient>'
        '<radialGradient id="yxNeb" cx="50%" cy="50%" r="50%">'
        '<stop offset="0" stop-color="#ffc2e6" stop-opacity=".5"/><stop offset=".45" stop-color="#a98cff" stop-opacity=".32"/>'
        '<stop offset="1" stop-color="#8a6bff" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="yxNebCore" cx="50%" cy="50%" r="50%">'
        '<stop offset="0" stop-color="#ffd0ec" stop-opacity=".42"/><stop offset=".6" stop-color="#ffd0ec" stop-opacity=".12"/>'
        '<stop offset="1" stop-color="#ffd0ec" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="yxMoonHalo" cx="50%" cy="50%" r="50%">'
        '<stop offset="0" stop-color="#ffd9e2" stop-opacity=".62"/><stop offset=".45" stop-color="#ffb4d0" stop-opacity=".3"/>'
        '<stop offset="1" stop-color="#ffb4d0" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="yxBottom" cx="50%" cy="50%" r="50%">'
        '<stop offset="0" stop-color="#ffa09c" stop-opacity=".4"/><stop offset="1" stop-color="#ffa09c" stop-opacity="0"/>'
        '</radialGradient>'
        '<linearGradient id="yxInk" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#fffaf0"/><stop offset=".42" stop-color="#ffe4cc"/>'
        '<stop offset=".74" stop-color="#ffb0bc"/><stop offset="1" stop-color="#ff8eac"/>'
        '</linearGradient>'
        '<linearGradient id="yxComet" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset="0" stop-color="#fff0e0" stop-opacity="0"/><stop offset="1" stop-color="#fff0e0" stop-opacity=".9"/>'
        '</linearGradient>'
        '<clipPath id="yxClip"><rect x="22" y="22" width="468" height="468" rx="102"/></clipPath>'
        + mask_cut +
        '<filter id="yxSh" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>'
        '<filter id="yxGlow" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="11"/></filter>'
        '<filter id="yxGlow2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter>'
        '</defs>'
        '<g clip-path="url(#yxClip)">'
        '<rect x="0" y="0" width="512" height="512" fill="url(#yxSky)"/>'
        '<ellipse cx="256" cy="300" rx="400" ry="92" fill="url(#yxNeb)" transform="rotate(-26 256 300)"/>'
        '<ellipse cx="256" cy="300" rx="310" ry="28" fill="url(#yxNebCore)" transform="rotate(-26 256 300)"/>'
        '<circle cx="256" cy="480" r="300" fill="url(#yxBottom)"/>'
        + dust + bokeh +
        '<circle cx="%.1f" cy="%.1f" r="108" fill="url(#yxMoonHalo)"/>' % (MOON_CX, MOON_CY) +
        '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff1dc" mask="url(#yxMoonCut)"/>' % (MOON_CX, MOON_CY, MOON_R) +
        stars + petals_far +
        '<g filter="url(#yxGlow)" opacity=".62"><path d="' + lp + '" fill="#ff6aa8"/></g>'
        '<g transform="translate(0 8)" opacity=".6" filter="url(#yxSh)"><path d="' + lp + '" fill="#08041c"/></g>'
        '<g filter="url(#yxGlow2)" opacity=".5"><path d="' + lp + '" fill="#ffd6aa"/></g>'
        '<path d="' + lp + '" fill="url(#yxInk)" fill-rule="evenodd"/>'
        '<path d="M46 69L161 161" stroke="url(#yxComet)" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".85"/>'
        + sp + petals_near +
        '</g></svg>'
    )
    return svg, npts


def inject(svg):
    s = io.open(TPL, encoding='utf-8').read()
    if '<!--SEAL_SVG-->' in s:
        s = s.replace('<!--SEAL_SVG-->', svg)
    else:
        new, n = re.subn(r'<svg class="seal-svg".*?</svg>', lambda m: svg, s, count=1, flags=re.S)
        assert n == 1, 'no seal svg found in template'
        s = new
    io.open(TPL, 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    svg, npts = build_svg()
    inject(svg)
    print('seal svg injected, svg bytes:', len(svg.encode('utf-8')), 'letter points:', npts)
