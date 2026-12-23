"""황동 거신의 소리를 처음부터 다시 만든다. 같은 설계와 녹음에서는 늘 같은 파일이 나온다.

사용: python sound/brass/make.py <작업 폴더> [core foe rest sign]
작업 폴더에 설계(project_*.json), 렌더(render_*), 완성한 WAV(out)와 쓴 녹음(credits_*.json)을 남긴다.
갈래를 적으면 그것만 만든다. 네 갈래를 모두 만들었을 때만 게임에 넣는다(pack.py)."""
import os, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from kit import TOOLS

PARTS = ('core', 'foe', 'rest', 'sign')

def run(*args): subprocess.run([sys.executable, *map(str, args)], check=True)

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    work, parts = Path(sys.argv[1]).resolve(), sys.argv[2:] or PARTS
    if set(parts) - set(PARTS): sys.exit(f'갈래는 {", ".join(PARTS)} 가운데서 고른다')
    (work / 'out').mkdir(parents=True, exist_ok=True)
    os.chdir(work)
    os.environ['PYTHONIOENCODING'] = 'utf8'
    for part in parts:
        script, render = HERE / f'build_{part}.py', Path(f'render_{part}')
        run(script)
        if render.exists(): shutil.rmtree(render)
        run(TOOLS / 'sfx.py', 'render', f'project_{part}.json', '--output', render)
        run(script, 'export', render)
    if set(parts) == set(PARTS): run(HERE / 'pack.py', work)

main()
