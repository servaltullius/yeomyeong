"""화면의 숫자와 영문, 제목에 쓰는 좁고 키 큰 글꼴을 만든다. 글자마다 가운데 선만 적어 두고 굵기를 입힌다. 모서리는 황동 판에 끌로 새긴 것처럼 비스듬히 쳐 낸다.

    python tools/face.py src/ui/fonts/tall.woff2
    python tools/face.py src/ui/fonts/title.woff2 title

제목의 글자를 따로 적은 파일(GLYPHS)이 있으면 title 대신 그 파일을 준다. 제목은 이름의 글자만 담고, 다른 글에는 쓰지 않는다.

fontTools가 있어야 하고, 압축은 Node.js의 brotli를 빌려 쓴다.
"""
import math
import runpy
import subprocess
import sys
import types


def compress(data, **_):
    code = 'const z=require("zlib"),b=[];process.stdin.on("data",d=>b.push(d)).on("end",()=>process.stdout.write(z.brotliCompressSync(Buffer.concat(b),{params:{[z.constants.BROTLI_PARAM_QUALITY]:11}})))'
    return subprocess.run(['node', '-e', code], input=data, stdout=subprocess.PIPE, check=True).stdout


brotli = types.ModuleType('brotli')
brotli.compress, brotli.MODE_FONT, brotli.MODE_GENERIC, brotli.MODE_TEXT = compress, 2, 0, 1
sys.modules['brotli'] = brotli

from fontTools.fontBuilder import FontBuilder  # noqa: E402
from fontTools.pens.ttGlyphPen import TTGlyphPen  # noqa: E402

EM, CAP, INK = 1000, 760, 84
# 적어 둔 폭을 좁히는 몫. 한글로 쓴 제목은 덜 좁힌다
NARROW, TITLE = 0.46, 0.7
# 가운데 선이 노는 폭과 높이, 가로 중간의 높이, 모서리를 쳐 내는 크기, 옆 글자와의 사이
W, H, R, SIDE = 640, CAP - INK, 78, 36
M = H * 0.51
# 적어 둔 크기 가운데 실제로 쳐 내는 몫
CUT = 1


def way(a, b):
    d = math.hypot(b[0] - a[0], b[1] - a[1])
    return (b[0] - a[0]) / d, (b[1] - a[1]) / d


def cut(points, closed):
    """모서리마다 정해 둔 만큼을 비스듬히 쳐 내, 점 하나를 둘로 나눈다."""
    out = []
    for i, p in enumerate(points):
        x, y, r = p[0], p[1], (p[2] if len(p) > 2 else 0) * CUT
        if not r or not (closed or 0 < i < len(points) - 1):
            out.append((x, y))
            continue
        into, away = way(points[i - 1], p), way(p, points[(i + 1) % len(points)])
        out += [(x - into[0] * r, y - into[1] * r), (x + away[0] * r, y + away[1] * r)]
    return out


def outline(pen, points, closed):
    """선에 굵기를 입혀 테두리로 바꾼다."""
    pts = [(x + INK / 2, y + INK / 2) for x, y in cut(points, closed)]
    n = len(pts)

    def side(s):
        """선의 왼쪽(1)이나 오른쪽(-1) 가장자리. 꺾이는 곳은 두 가장자리가 만나는 점까지 늘인다."""
        out, h = [], s * INK / 2
        for i, (x, y) in enumerate(pts):
            into = way(pts[i - 1], pts[i]) if closed or i else None
            away = way(pts[i], pts[(i + 1) % n]) if closed or i < n - 1 else None
            if into is None or away is None:
                dx, dy = away or into
                out.append((x - dy * h, y + dx * h))
                continue
            nx, ny = -into[1] - away[1], into[0] + away[0]
            long = math.hypot(nx, ny)
            nx, ny = nx / long, ny / long
            reach = h / max(nx * -into[1] + ny * into[0], 0.42)
            out.append((x + nx * reach, y + ny * reach))
        return out

    def draw(dots):
        pen.moveTo(dots[0])
        for dot in dots[1:]:
            pen.lineTo(dot)
        pen.closePath()

    left, right = side(1), side(-1)
    if closed:
        # 두 테두리가 서로 반대로 돌아야 속이 빈다
        draw(left[::-1])
        draw(right)
    else:
        draw(right + left[::-1])


def box(x0, y0, x1, y1, r=R):
    return [(x0, y0, r), (x1, y0, r), (x1, y1, r), (x0, y1, r)], True


def line(*points):
    return list(points), False


def spin(shape, w=W):
    return [([(w - p[0], H - p[1], *p[2:]) for p in pts], closed) for pts, closed in shape]


SIX = [line((W, H - 95), (W, H, R), (0, H, R), (0, 0, R), (W, 0, R), (W, M, R), (0, M))]
# 이름마다 (폭, 획들)
GLYPHS = {
    '0': (W, [box(0, 0, W, H)]),
    '1': (W * 0.62, [line((0, H * 0.8), (W * 0.62, H), (W * 0.62, -INK / 2))]),
    '2': (W, [line((0, H - 95), (0, H, R), (W, H, R), (W, M, R * 0.9), (0, M, R * 0.9), (0, 0), (W, 0))]),
    '3': (W, [line((0, H - 95), (0, H, R), (W, H, R), (W, M, R * 0.8), (W * 0.26, M)), line((W * 0.6, M), (W, M, R * 0.8), (W, 0, R), (0, 0, R), (0, 95))]),
    '4': (W, [line((W + 34, H * 0.25), (0, H * 0.25), (W * 0.58, H), (W * 0.76, H), (W * 0.76, -INK / 2))]),
    '5': (W, [line((W * 0.97, H), (0, H), (0, M + 6), (W, M + 6, R), (W, 0, R), (0, 0, R), (0, 95))]),
    '6': (W, SIX),
    '7': (W, [line((0, H), (W, H), (W * 0.36, -INK / 2))]),
    '8': (W, [box(18, M, W - 18, H, R * 0.85), box(0, 0, W, M, R * 0.85)]),
    '9': (W, spin(SIX)),
    'A': (700, [line((0, -INK / 2), (700 * 0.42, H), (700 * 0.58, H), (700, -INK / 2)), line((120, H * 0.27), (580, H * 0.27))]),
    'B': (W, [([(0, 0), (W, 0, R * 0.85), (W, M, R * 0.85), (0, M)], True), ([(0, M), (W - 24, M, R * 0.85), (W - 24, H, R * 0.85), (0, H)], True)]),
    'C': (W, [line((W, H - 130), (W, H, R), (0, H, R), (0, 0, R), (W, 0, R), (W, 130))]),
    'D': (W, [([(0, 0), (W, 0, R), (W, H, R), (0, H)], True)]),
    'E': (590, [line((590 + INK / 2, H), (0, H), (0, 0), (590 + INK / 2, 0)), line((0, M), (560, M))]),
    'F': (570, [line((570 + INK / 2, H), (0, H), (0, -INK / 2)), line((0, M), (530, M))]),
    'G': (W, [line((W, H - 120), (W, H, R), (0, H, R), (0, 0, R), (W, 0, R), (W, M - 20), (W * 0.55, M - 20))]),
    'H': (W, [line((0, -INK / 2), (0, H + INK / 2)), line((W, -INK / 2), (W, H + INK / 2)), line((0, M), (W, M))]),
    'I': (0, [line((0, -INK / 2), (0, H + INK / 2))]),
    'J': (560, [line((560, H + INK / 2), (560, 0, R), (0, 0, R), (0, 150))]),
    'K': (610, [line((0, -INK / 2), (0, H + INK / 2)), line((610, H + INK / 2), (150, M), (630, -INK / 2)), line((0, M), (170, M))]),
    'L': (560, [line((0, H + INK / 2), (0, 0), (560 + INK / 2, 0))]),
    'M': (740, [line((0, -INK / 2), (0, H), (70, H), (370, H * 0.24), (670, H), (740, H), (740, -INK / 2))]),
    'N': (W, [line((0, -INK / 2), (0, H), (60, H), (W - 60, 0), (W, 0), (W, H + INK / 2))]),
    'O': (680, [box(0, 0, 680, H)]),
    'P': (W, [line((0, -INK / 2), (0, H), (W, H, R), (W, M - 40, R), (0, M - 40))]),
    'Q': (680, [box(0, 0, 680, H), line((430, 170), (680, -60))]),
    'R': (W, [line((0, -INK / 2), (0, H), (W, H, R), (W, M - 30, R), (0, M - 30)), line((W * 0.5, M - 30), (W * 0.98, -INK / 2))]),
    'S': (W, [line((W, H - 110), (W, H, R), (0, H, R), (0, M, R * 0.85), (W, M, R * 0.85), (W, 0, R), (0, 0, R), (0, 110))]),
    'T': (640, [line((-INK / 2, H), (640 + INK / 2, H)), line((320, H), (320, -INK / 2))]),
    'U': (W, [line((0, H + INK / 2), (0, 0, R), (W, 0, R), (W, H + INK / 2))]),
    'V': (700, [line((0, H + INK / 2), (290, 0), (410, 0), (700, H + INK / 2))]),
    'W': (960, [line((0, H + INK / 2), (190, 0), (270, 0), (430, H), (530, H), (690, 0), (770, 0), (960, H + INK / 2))]),
    'X': (660, [line((0, H + INK / 2), (660, -INK / 2)), line((660, H + INK / 2), (0, -INK / 2))]),
    'Y': (680, [line((0, H + INK / 2), (340, M * 0.86), (680, H + INK / 2)), line((340, M * 0.9), (340, -INK / 2))]),
    'Z': (W, [line((0, H), (W, H), (0, 0), (W, 0))]),
    '-': (330, [line((0, M), (330, M))]),
    '+': (420, [line((0, M), (420, M)), line((210, M - 210), (210, M + 210))]),
    '.': (0, [line((0, -INK / 2), (0, INK * 0.7))]),
    ',': (0, [line((0, INK * 0.7), (0, -INK * 1.3))]),
    ':': (0, [line((0, 60), (0, 60 + INK)), line((0, H - 60 - INK), (0, H - 60))]),
    '/': (380, [line((0, -60), (380, H + 60))]),
    '%': (820, [box(0, H * 0.54, 270, H, 100), box(550, 0, 820, H * 0.46, 100), line((190, -INK / 2), (630, H + INK / 2))]),
    '(': (130, [line((130, H + 60), (0, H + 60 - 130, 60), (0, 70, 60), (130, -60))]),
    ')': (130, [line((0, H + 60), (130, H + 60 - 130, 60), (130, 70, 60), (0, -60))]),
    '×': (380, [line((0, M - 190), (380, M + 190)), line((0, M + 190), (380, M - 190))]),
}
# 제목에 쓰는 한글. 홀소리와 닿소리를 같은 굵기의 네모난 선으로 짠다
TITLE_GLYPHS = {
    '명': (800, [box(0, H * 0.5, 440, H + 70, 0), line((800, H + 130), (800, H * 0.3)), line((440, H * 0.9), (800, H * 0.9)), line((440, H * 0.64), (800, H * 0.64)), box(150, -90, 800, H * 0.22, 130)]),
    '여': (850, [box(0, 30, 490, H + 50, R), line((800, H + 130), (800, -130)), line((490, H * 0.76), (800, H * 0.76)), line((490, H * 0.36), (800, H * 0.36))]),
}
# 숫자는 폭을 맞춰 두어야 셀 때 흔들리지 않는다. 가는 글자는 옆을 조금 더 비운다
WIDE_SIDE = {'I': 42, '.': 34, ',': 40, ':': 42}


def main(out, source=None):
    family = 'Yeomyeong Title' if source else 'Yeomyeong Tall'
    chars = GLYPHS if not source else TITLE_GLYPHS if source == 'title' else runpy.run_path(source, {'line': line, 'box': box, 'H': H, 'R': R, 'INK': INK})['GLYPHS']
    names, cmap, glyphs, metrics = ['.notdef', 'space'], {0x20: 'space', 0xA0: 'space'}, {}, {}
    for name, wide in (('.notdef', 400), ('space', 190)):
        glyphs[name], metrics[name] = TTGlyphPen(None).glyph(), (wide, 0)
    for char, (width, strokes) in chars.items():
        name = f'uni{ord(char):04X}'
        side = WIDE_SIDE.get(char, SIDE)
        slim = TITLE if ord(char) >= 0xAC00 else NARROW
        pen = TTGlyphPen(None)
        for points, closed in strokes:
            outline(pen, [(p[0] * slim + side, *p[1:]) for p in points], closed)
        glyphs[name], metrics[name] = pen.glyph(), (round(width * slim + INK + side * 2), 0)
        names.append(name)
        cmap[ord(char)] = name
        if char.isalpha() and char.isascii():
            cmap[ord(char.lower())] = name
    if '-' in chars:
        cmap[0x2212] = cmap[ord('-')]
    build = FontBuilder(EM, isTTF=True)
    build.setupGlyphOrder(names)
    build.setupCharacterMap(cmap)
    build.setupGlyf(glyphs)
    build.setupHorizontalMetrics({n: (w, glyphs[n].xMin if glyphs[n].numberOfContours else 0) for n, (w, _) in metrics.items()})
    build.setupHorizontalHeader(ascent=880, descent=-240)
    plain = family.replace(' ', '')
    build.setupNameTable({'familyName': family, 'styleName': 'Regular', 'uniqueFontIdentifier': f'{plain}-1', 'fullName': family, 'psName': plain, 'version': 'Version 1.0'})
    build.setupOS2(sTypoAscender=880, sTypoDescender=-240, usWinAscent=880, usWinDescent=240, sCapHeight=CAP, sxHeight=CAP)
    build.setupPost()
    build.font.flavor = 'woff2'
    build.save(out)


if __name__ == '__main__':
    main(*sys.argv[1:])
