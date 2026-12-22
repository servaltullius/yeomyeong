"""효과음 설계도. 실제 녹음을 겹쳐 게임 소리를 만든다. 완성된 소리를 그대로 쓰는 것은 originals.py에 있다. 만드는 법은 README의 '소리 만들기'에 있다.

녹음은 모두 FSD50K에 든 CC0이고, 번호는 Freesound의 소리 번호다. 번호 뒤의 숫자는 녹음에서 그 순간이 시작하는 때(초)다.
길이와 때는 초, gain은 dB, cents는 음높이다. -1200이면 한 옥타브 낮고 두 배 느려, 그만큼 크고 무겁게 들린다.
"""
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / 'src/audio/recorded'
FOUND = sorted((Path.home() / '.claude/plugins/cache/sfx-skill').glob('**/sound-effects/scripts/sfxkit.py'))
if not FOUND:
    sys.exit('sfx-skill이 없다. README의 "소리 만들기"대로 먼저 설치한다.')
TOOLS = FOUND[-1].parent
sys.path.insert(0, str(TOOLS))
from sfxkit import *  # noqa: E402,F403

DEV, EVAL = 'fsd50k-dev', 'fsd50k-eval'


def at(file, peak, when, cents, gain=0.0, library=None):
    """녹음에서 가장 센 순간 peak가 소리의 when초에 오게 자른다."""
    return take(file, max(0.0, round(peak - when * speed(cents), 4)), gain, library=library)


SHEET = [take('340495', 0.79), take('340495', 1.453), take('340495', 0.162, 1.4)]                  # 두꺼운 강판을 두들긴다
FISTS = [take('369073', 0.018), take('369079', 0.02), take('369109', 0.03), take('369120', 0.012), take('369115', 0.008)]  # 콘크리트 벽을 치는 주먹
PIPE = [take('369112', 0.07), take('369111', 0.19), take('369112', 0.07), take('369111', 0.19), take('369110', 0.055)]     # 쇠파이프를 치는 주먹
DENT = [take('322427', 0.705), take('322427', 0.941), take('322427', 1.527)]                      # 캔이 우그러진다
STEEL = [take('340493', t, g) for t, g in ((0.814, 1.3), (1.398, 0.7), (2.022, 3), (2.593, 0), (3.149, 1.9))]  # 쇳덩이끼리 부딪는다
GRIT = [take('401346', t, g) for t, g in ((0.487, 5.7), (0.865, 7.2), (1.228, 6.5), (1.658, 6.8), (2.45, 6))]  # 자갈을 딛는다
RPG = [take('249298', 0.104), take('249298', 3.956, 0.4), take('249298', 7.871, 0.2)]             # 로켓 발사


def hit_fist(big):
    c, g = (-250, 1) if big else (0, 0)
    out = [
        rec(DEV, '71274', 0.0, 0.14, offset=0.088, cents=-300 + c, gain=-1),
        rec(DEV, PIPE, 0.0, 0.46 + 0.2 * big, cents=100 + c, gain=-4 + g, env=decay(0.46 + 0.2 * big), filt=lp(1800)),
        rec(DEV, FISTS, 0.002, 0.32, cents=-100 + c, gain=-3, env=decay(0.32), filt=lp(1600)),
        rec(DEV, SHEET, 0.0, 0.36, cents=-350 + c, gain=3, env=decay(0.36), filt=lp(6000)),
        rec(DEV, DENT, 0.018, 0.22, cents=-1300 + c, gain=-7, env=decay(0.22), filt=lp(5000)),
        thump(0.004, 110, 44, 0.26 + 0.18 * big, gain=-9 + g),
    ]
    return out + (boom(-7) if big else [])


def boom(gain):
    """큰 한 방에 덧대는 폭발과 뒤늦게 떨어지는 판."""
    return [
        rec(DEV, '251759', 0.012, 1.1, offset=0.098, cents=-900, gain=gain + 4, env=decay(1.1), filt=lp(1200)),
        rec(EVAL, '209656', 0.26, 0.4, offset=0.036, cents=-900, gain=gain - 7, env=decay(0.4)),
        rec(DEV, '340495', 0.44, 0.35, offset=1.453, cents=-300, gain=gain - 13, env=decay(0.35)),
    ]


HIT_CHAIN = {'eq': {'low_cut_hz': 40, 'peak': {'hz': 150, 'gain_db': -4, 'q': 0.7}}, 'saturation': {'drive': 0.35, 'mix': 0.45},
             'compressor': {'threshold_db': -20, 'ratio': 3, 'attack_ms': 9, 'release_ms': 90}, 'room': {'size': 1.4, 'decay': 0.5, 'mix': 0.07}}
BODY = {'pitch_cents': 45, 'gain_db': 1.2}


def hits(name, build, note):
    return [
        sound(f'hit_{name}', 'impact', note, build(0), chain=HIT_CHAIN, variants=5, vary=BODY),
        sound(f'hit_{name}_big', 'impact', note + ' 모아 베기와 가장 센 베기에 쓴다.', build(1), chain=HIT_CHAIN, variants=3, vary=BODY),
    ]


STEP_CHAIN = {'eq': {'low_cut_hz': 36, 'peak': {'hz': 110, 'gain_db': -4, 'q': 0.7}}, 'saturation': {'drive': 0.25, 'mix': 0.35}, 'room': {'size': 2.0, 'decay': 0.8, 'mix': 0.1}}
AIR_CHAIN = {'eq': {'low_cut_hz': 30}, 'room': {'size': 1.6, 'decay': 0.6, 'mix': 0.08}}
LAND = 0.11  # 휘두르는 소리가 가장 커지는 때

def drop(big):
    out = {
        'slab': [
            rec(DEV, SHEET, 0.0, 0.5, cents=-800, gain=2, env=decay(0.5), filt=lp(5000)),
            rec(DEV, FISTS, 0.0, 0.4, cents=-700, gain=-1, env=decay(0.4), filt=lp(700)),
            rec(DEV, GRIT, 0.01, 0.25, cents=-500, gain=-9, env=decay(0.25)),
            rec(DEV, SHEET, 0.19, 0.3, cents=-500, gain=-12, env=decay(0.3)),
        ],
        'chain': [
            rec(DEV, '104003', 0.0, 0.7, offset=0.24, cents=-900, gain=0, env=decay(0.7)),
            rec(DEV, '340534', 0.06, 0.3, offset=0.13, cents=-700, gain=-6, env=decay(0.3)),
            rec(DEV, FISTS, 0.0, 0.4, cents=-800, gain=1, env=decay(0.4), filt=lp(700)),
        ],
        'crash': [
            rec(DEV, '413274', 0.0, 0.7, offset=0.59, cents=-900, gain=1, env=decay(0.7)),
            rec(DEV, DENT, 0.02, 0.3, cents=-1500, gain=-4, env=decay(0.3), filt=lp(6000)),
            rec(DEV, STEEL, 0.16, 0.24, cents=-1000, gain=-12, env=decay(0.24), filt=lp(6000)),
            thump(0.0, 84, 36, 0.3, gain=-6),
        ],
    }
    if big:
        for layers in out.values():
            layers += [
                rec(DEV, '251759', 0.0, 1.2, offset=0.098, cents=-1000, gain=0, env=decay(1.2), filt=lp(1400)),
                rec(EVAL, '381855', 0.02, 0.9, offset=0.5, cents=500, gain=-8, env=[[0, 0], [0.18, 1, 'cos'], [0.9, 0, 'cos']], filt=hp(300)),
            ]
    return out


NUT = [take('340551', t) for t in (0.95, 1.2, 1.45)]                                              # 임팩트 렌치
CLICKS = [take('386202', 1.45), take('386203', 0.06), take('386206', 0.44)]                       # 래칫이 걸린다
LOCKER = rec(EVAL, '209656', 0.0, 0.5, offset=0.036, cents=-500, gain=1, env=decay(0.5))          # 철제 사물함이 닫힌다
SEAT = [LOCKER, rec(DEV, SHEET, 0.0, 0.3, cents=-600, gain=0, env=decay(0.3), filt=lp(4500)), thump(0.0, 100, 44, 0.2, gain=-10)]
MOUNT_CHAIN = {'eq': {'low_cut_hz': 30, 'peak': {'hz': 150, 'gain_db': -3, 'q': 0.7}}, 'saturation': {'drive': 0.3, 'mix': 0.4}, 'room': {'size': 1.8, 'decay': 0.7, 'mix': 0.12}}
DROPS = (('slab', '두꺼운 강판이 땅에 박혀 한 번 더 튄다.'), ('chain', '쇠사슬 뭉치가 무너져 내린다.'), ('crash', '우그러진 장갑이 처박힌다.'))

SOUNDS = [
    *hits('fist', hit_fist, '쇠파이프와 벽을 치는 주먹 녹음에 낮춘 강판을 붙였다.'),

    sound('step_plate', 'foley', '콘크리트를 치는 주먹을 낮추고 강판과 자갈을 붙인 쇳덩이 발.', [
        rec(DEV, FISTS, 0.0, 0.36, cents=-400, gain=-2, env=decay(0.36), filt=lp(1000)),
        rec(DEV, SHEET, 0.0, 0.34, cents=-900, gain=4, env=decay(0.34), filt=lp(4500)),
        rec(DEV, GRIT, 0.012, 0.22, cents=-600, gain=-8, env=decay(0.2)),
        thump(0.0, 78, 38, 0.2, gain=-9),
    ], chain=STEP_CHAIN, variants=5, vary=BODY),

    sound('swing_mass', 'foley', '굵은 것이 공기를 밀어내는 녹음을 한 옥타브 가까이 낮췄다.', [
        rec(DEV, [at('402194', 0.21, LAND, -900), at('402243', 0.39, LAND, -900), at('425704', 0.23, LAND, -900), at('402196', 0.16, LAND, -900, 1)], 0.0, 0.5, cents=-900, gain=0, env=clip(0.5, 0.03, 0.16)),
        rec(EVAL, '398608', 0.0, 0.42, offset=round(1.64 - LAND * speed(-1100), 3), cents=-1100, gain=-7, env=clip(0.42, 0.03, 0.14), filt=lp(1600)),
        rec(EVAL, '381855', 0.0, 0.42, offset=0.5, cents=-700, gain=-7, env=[[0, 0], [LAND, 1, 'cos'], [0.42, 0, 'cos']], filt=lp(420)),
    ], chain=AIR_CHAIN, variants=4, vary={'pitch_cents': 60, 'gain_db': 1.5}),

    sound('dash_rocket', 'scifi', '로켓이 튀어 나가는 녹음에 토치가 펑 붙는 순간을 얹었다.', [
        rec(DEV, '386380', 0.0, 0.3, offset=0.004, cents=-500, gain=-3, env=decay(0.3)),
        rec(EVAL, RPG, 0.0, 0.7, cents=-350, gain=2, env=decay(0.7, 0.004)),
        rec(EVAL, '381856', 0.0, 0.6, offset=0.8, cents=-200, gain=-5, env=decay(0.6, 0.03)),
        thump(0.0, 130, 36, 0.3, gain=-4),
    ], chain={**AIR_CHAIN, 'saturation': {'drive': 0.4, 'mix': 0.45}}, variants=4, vary=BODY),

    *(sound(f'drop_{name}{tail}', 'impact', note + more, drop(big)[name], chain=HIT_CHAIN, variants=4 - big, vary=BODY)
      for name, note in DROPS for big, tail, more in ((0, '', ''), (1, '_big', ' 특제품과 시제품에 쓴다.'))),

    sound('mount_wrench', 'impact', '부품이 맞물리고 임팩트 렌치가 볼트를 조인다.', [
        *SEAT, rec(DEV, NUT, 0.13, 0.34, cents=-350, gain=-5, env=clip(0.34, 0.02, 0.1)),
    ], chain=MOUNT_CHAIN, variants=3, vary=BODY),
    sound('mount_latch', 'impact', '사물함 문이 닫히듯 물리고 래칫이 걸린다.', [
        *SEAT, *(rec(DEV, CLICKS, 0.14 + i * 0.075, 0.09, cents=-700 - i * 100, gain=2, env=decay(0.09)) for i in range(3)),
    ], chain=MOUNT_CHAIN, variants=3, vary=BODY),
    sound('mount_press', 'impact', '단조 망치가 눌러 끼우고 공기를 뱉는다.', [
        rec(DEV, '386356', 0.0, 0.3, offset=0.0, cents=-600, gain=3, env=decay(0.3)),
        rec(DEV, SHEET, 0.0, 0.34, cents=-700, gain=2, env=decay(0.34), filt=lp(5000)),
        thump(0.0, 96, 38, 0.26, gain=-5),
        rec(DEV, '386182', 0.15, 0.3, offset=0.004, cents=-500, gain=-3, env=decay(0.3)),
        rec(DEV, '140036', 0.16, 0.5, offset=0.9, cents=-200, gain=-11, env=[[0, 0], [0.02, 1], [0.5, 0, 'cos']]),
    ], chain=MOUNT_CHAIN, variants=3, vary=BODY),
]


def make(part):
    """한 묶음을 만들어 게임이 읽는 파일로 바꾼다."""
    name, sounds = part
    work = HERE / 'out' / name
    work.mkdir(parents=True)
    # 묶음끼리 크기가 어긋나지 않게 목표를 못 박는다. 게임 안의 크기는 cues.ts의 trim이 다시 맞춘다
    save(work / 'project.json', name, sounds, variants=4, seed=2027, level={'mode': 'match', 'target_lufs': -17, 'ceiling_dbtp': -1, 'limit_db': 6})
    for args in (['render', 'project.json', '--output', 'render', '--no-page'], ['export', 'render', '--target', 'web', '--formats', 'ogg', '--output', 'web']):
        done = subprocess.run([sys.executable, TOOLS / 'sfx.py', *args], cwd=work, env={**os.environ, 'PYTHONUTF8': '1'}, capture_output=True, text=True, encoding='utf-8')
        if done.returncode:
            sys.exit(f'{name}: {args[0]} 실패\n{done.stdout}{done.stderr}')
    return sorted((work / 'web/sfx').glob('*.ogg'))


def main():
    """python sound/build.py [이름의 앞부분 ...]. 적지 않으면 모두 다시 만든다."""
    only = tuple(sys.argv[1:]) or ('',)
    chosen = [s for s in SOUNDS if s['id'].startswith(only)]
    if not chosen:
        sys.exit(f'그런 소리가 없다: {only}')
    shutil.rmtree(HERE / 'out', ignore_errors=True)
    parts = [(f'part{i}', chosen[i::4]) for i in range(4) if chosen[i::4]]
    with ThreadPoolExecutor(4) as pool:
        files = [f for made in pool.map(make, parts) for f in made]
    GAME.mkdir(exist_ok=True)
    for sound_ in chosen:
        for old in GAME.glob(f"{sound_['id']}_[0-9]*.ogg"):
            old.unlink()
    for f in files:
        shutil.copy(f, GAME)
    print(f'{len(files)}개를 {GAME}에 넣었다')


if __name__ == '__main__':
    main()
