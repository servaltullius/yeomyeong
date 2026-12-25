"""화면의 글자를 만든다. 본고딕과 본명조(Noto Sans KR, Noto Serif KR 가변 글꼴)에서 쓰는 글자만 남긴다.
원본은 SIL OFL 1.1이라 고쳐 쓸 수 있고, 고친 글꼴은 이름을 바꿔 함께 나눈다.

    python tools/letters.py NotoSansKR.ttf NotoSerifKR.ttf src/ui/fonts

본고딕(sans.woff2)은 한글, 숫자, 영문을 모두 적는다. 폭을 누르지 않는다. 게임 장면 위의 20픽셀 글자를 휴대폰 크기로
줄이면 글자 인식기가 0.8배로 누른 것은 50%, 그대로 둔 것은 68%를 읽는다. 본명조(serif.woff2)는 가장 굵은 것 하나만 담아 큰 제목에만 쓴다.

fontTools가 있어야 한다.
"""
import sys
from pathlib import Path

import face  # noqa: F401  압축에 쓸 brotli를 대신 넣어 준다
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HANGUL = ''.join(bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF))
SIGNS = ''.join(map(chr, range(0x20, 0x7F))) + '×÷±−–…‘’“”·°←→↑↓'


def main(sans, serif, out):
    for source, name, weight in ((sans, 'Sans', (400, 400, 900)), (serif, 'Serif', 900)):
        font = TTFont(source)
        options = subset.Options()
        options.layout_features, options.hinting, options.notdef_outline = ['ccmp', 'kern'], False, True
        options.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
        options.drop_tables += ['HVAR', 'VVAR', 'MVAR', 'vhea', 'vmtx', 'VORG', 'STAT', 'BASE']
        cut = subset.Subsetter(options)
        cut.populate(text=HANGUL + SIGNS)
        cut.subset(font)
        font = instancer.instantiateVariableFont(font, {'wght': weight})
        family = f'Yeomyeong {name}'
        for record in font['name'].names:
            if record.nameID in (1, 3, 4):
                record.string = family
            elif record.nameID == 6:
                record.string = family.replace(' ', '')
        font.flavor = 'woff2'
        font.save(Path(out) / f'{name.lower()}.woff2')


if __name__ == '__main__':
    main(*sys.argv[1:])
