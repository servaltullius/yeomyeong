"""본고딕(Noto Sans KR 가변 글꼴)에서 쓰는 글자만 남기고 가로로 좁혀 화면의 한글 글꼴을 만든다. 원본은 SIL OFL 1.1이라 고쳐 쓸 수 있고, 고친 글꼴은 이름을 바꿔야 한다.

    python tools/hangul.py NotoSansKR.ttf src/ui/fonts/hangul.woff2

fontTools가 있어야 한다.
"""
import sys

import face  # noqa: F401  압축에 쓸 brotli를 대신 넣어 준다
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

# 가로로 좁히는 몫. 좁히면 세로획이 가늘어지므로 화면에서는 한 단계 굵은 것을 쓴다
SLIM = 0.8
NAME = 'Yeomyeong Hangul'
HANGUL = ''.join(bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF))
SIGNS = ''.join(map(chr, range(0x20, 0x7F))) + '×÷±−–…‘’“”·°％「」『』〈〉←→↑↓ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'


def narrow(font):
    glyf, wide = font['glyf'], font['hmtx'].metrics
    for name in font.getGlyphOrder():
        glyph = glyf[name]
        if glyph.isComposite():
            for part in glyph.components:
                part.x = round(part.x * SLIM)
        elif glyph.numberOfContours > 0:
            glyph.coordinates.scale((SLIM, 1))
            glyph.coordinates.toInt()
        glyph.recalcBounds(glyf)
        wide[name] = (round(wide[name][0] * SLIM), getattr(glyph, 'xMin', 0) or 0)
        for change in font['gvar'].variations.get(name, []):
            change.coordinates = [c and (round(c[0] * SLIM), c[1]) for c in change.coordinates]


def main(source, out):
    font = TTFont(source)
    options = subset.Options()
    options.layout_features, options.hinting, options.notdef_outline = ['ccmp'], False, True
    options.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
    options.drop_tables += ['GPOS', 'HVAR', 'VVAR', 'MVAR', 'vhea', 'vmtx', 'VORG', 'STAT', 'BASE']
    cut = subset.Subsetter(options)
    cut.populate(text=HANGUL + SIGNS)
    cut.subset(font)
    font = instancer.instantiateVariableFont(font, {'wght': (400, 600, 900)})
    narrow(font)
    for record in font['name'].names:
        if record.nameID in (1, 3, 4):
            record.string = NAME
        elif record.nameID == 6:
            record.string = NAME.replace(' ', '')
    font.flavor = 'woff2'
    font.save(out)


if __name__ == '__main__':
    main(*sys.argv[1:])
