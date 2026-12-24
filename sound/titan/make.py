"""거신의 무게를 만들어 src/audio/originals에 넣는다.

사용: python sound/titan/make.py [자리 이름…]     이름을 적으면 그 자리만 다시 만든다"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mix import even, loop, mix, press  # noqa: E402
from plan import BEDS, PUNCH, SOUNDS  # noqa: E402

INTO = Path(__file__).resolve().parents[2] / 'src/audio/originals'


def stem(name: str) -> str:
    """hit_big → hit_titan_big"""
    of, _, size = name.partition('_')
    return f'{of}_titan' + (f'_{size}' if size else '')


def one(name: str) -> str:
    if name in BEDS:
        cuts, start, long, steady = BEDS[name]
        done, quality, mono = even([loop(cuts, start, long, steady)]), 4, False
    else:
        takes, quality, mono = SOUNDS[name]
        done = even([mix(cuts, PUNCH.get(name, 0)) for cuts in takes])
    for old in INTO.glob(f'{stem(name)}_[0-9][0-9].ogg'):
        old.unlink()
    for i, x in enumerate(done, 1):
        press(x, INTO / f'{stem(name)}_{i:02d}.ogg', quality, mono)
    return f'{stem(name)}: {len(done)}개, 가장 긴 것 {max(x.shape[1] for x in done) / 48000:.2f}초'


if __name__ == '__main__':
    every = [*SOUNDS, *BEDS]
    names = sys.argv[1:] or every
    if set(names) - set(every):
        sys.exit(f'없는 자리: {", ".join(set(names) - set(every))}')
    INTO.mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(one, names):
            print(line)
