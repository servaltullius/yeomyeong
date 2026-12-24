"""plan.py가 쓰는 전문가 녹음만 무료 묶음에서 꺼내 저장소 밖의 재료 폴더에 넣는다.

사용: python -I sound/titan/unpack.py <묶음.zip>"""
import re
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mix import HOME, Cut  # noqa: E402
from plan import BEDS, SOUNDS  # noqa: E402


def cuts(tree) -> set[str]:
    """겹친 표를 끝까지 따라가 재료의 이름을 모은다."""
    if isinstance(tree, Cut):
        return {tree.file}
    return set().union(*map(cuts, tree)) if isinstance(tree, (list, tuple)) else set()


def short(path: str) -> str:
    """묶음 안의 긴 파일 이름을 표에서 쓰는 이름으로 줄인다."""
    name = re.sub(r'[^A-Za-z0-9]+', '_', path.split('/')[-1][:-4]).strip('_')
    return name.replace('Bluezone_', 'bz_').replace('_DDUMAIS_NONE', '')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    need = {file.removeprefix('pro/') for file in cuts([*SOUNDS.values(), *BEDS.values()]) if file.startswith('pro/')}
    into = HOME / 'pro'
    into.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(sys.argv[1]) as pack:
        found = {short(i.filename): i for i in pack.infolist() if i.filename.lower().endswith('.wav')}
        if need - set(found):
            sys.exit(f'묶음에 없는 녹음: {", ".join(sorted(need - set(found)))}')
        for name in sorted(need):
            (into / f'{name}.wav').write_bytes(pack.read(found[name]))
    print(f'{into}: {len(need)}개')
