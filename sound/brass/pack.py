"""완성한 WAV를 재고 OGG로 바꿔 src/audio/recorded에 넣고, 무엇으로 만들었는지 made.json에 적는다.

사용: python sound/brass/pack.py <작업 폴더> [이름 앞부분…]
작업 폴더에는 out/<이름>_<번호>.wav와 credits_*.json(파일마다 쓴 녹음)이 있어야 한다.
걸리는 것이 하나라도 있으면 아무것도 바꾸지 않는다. 적은 이름의 WAV가 없거나, 다 넣을 때 게임에 있던 소리의 WAV가 빠졌어도 멈춘다."""
import json, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
INTO = HERE.parent.parent / 'src/audio/recorded'
MADE = HERE / 'made.json'
RATE = 48000
# 누르고 있는 동안 이어지는 소리: 되돌아가는 자리(초). src/audio/beds.ts의 loopStart와 같아야 한다
LOOPS = {'hum_brass': 0, 'charge_brass': .70, 'bore_brass': .70, 'jet_brass': .40, 'wind_brass': 0}
NAME = re.compile(r'^([a-z]+_brass(?:_big|_max)?)_(\d\d)$')

def decode(path):
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,sample_rate', '-of', 'json', str(path)], capture_output=True, text=True, check=True)
    stream = json.loads(probe.stdout)['streams'][0]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, stream['channels']).astype(float), int(stream['sample_rate'])

def press(wav, into):
    """OGG로 바꾸고, 걸리는 것을 돌려준다."""
    name = NAME.match(wav.stem)[1]
    ogg = into / f'{wav.stem}.ogg'
    # 녹음의 꼬리표에 이 PC의 것이 묻어 나가지 않고, 같은 WAV에서 같은 파일이 나온다
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', '6', '-fflags', '+bitexact', '-flags:a', '+bitexact', str(ogg)], check=True)
    (x, rate), (y, _) = decode(wav), decode(ogg)
    bad = []
    if rate != RATE: bad.append(f'{rate}Hz')
    if not np.isfinite(y).all(): bad.append('잘못된 값')
    peak = np.abs(x).max()
    if not 0.01 < peak < .9: bad.append(f'정점 {20 * np.log10(max(peak, 1e-6)):.1f}dB')
    if np.abs(x.mean(0)).max() > .002: bad.append('한쪽으로 치우침')
    late = np.argmax(np.abs(x).max(1) >= peak * .01) / rate
    if late > .005: bad.append(f'{late * 1000:.0f}ms 늦게 시작함')
    if name in LOOPS:
        start = round(LOOPS[name] * rate)
        if len(y) != len(x): bad.append('OGG의 길이가 다름')
        else:
            step = np.abs(y[start] - y[-1]).max()
            usual = np.percentile(np.abs(np.diff(y[start:], axis=0)), 99.9)
            if step > usual * 1.5: bad.append(f'이음매가 {step / usual:.1f}배 튐')
    else:
        # 다 잦아든 끝에서 한 묶음까지 덜거나 더하는 것은 들리지 않는다
        if abs(len(y) - len(x)) > 1024: bad.append('OGG의 길이가 다름')
        if np.abs(x[-48:]).max() > peak * .02: bad.append('끝이 잘림')
    return wav.stem, bad

def main():
    work, only = Path(sys.argv[1]), tuple(sys.argv[2:])
    wavs = sorted(w for w in (work / 'out').glob('*.wav') if w.stem.startswith(only or ''))
    odd = [w.stem for w in wavs if not NAME.match(w.stem)]
    if odd or not wavs: sys.exit(f'이름이 맞지 않거나 파일이 없다: {odd}')
    was = json.loads(MADE.read_text('utf8')) if MADE.exists() else {'files': {}, 'sources': {}}
    kinds = {NAME.match(w.stem)[1] for w in wavs}
    lost = [p for p in only if not any(w.stem.startswith(p) for w in wavs)] if only else sorted({NAME.match(n)[1] for n in was['files']} - kinds)
    if lost: sys.exit(f'작업 폴더에 WAV가 없다: {lost}. 그 갈래를 먼저 만든다. 아주 뺄 소리면 OGG와 made.json의 줄을 직접 지운다')
    credits = {}
    for f in sorted(work.glob('credits_*.json')): credits |= json.loads(f.read_text('utf8'))
    made = was if only else {'files': {}, 'sources': {}}
    # 다시 넣는 것은 목록에서 먼저 지운다. 변형의 수가 줄면 옛 이름이 남기 때문이다
    made['files'] = {n: v for n, v in made['files'].items() if not n.startswith(only or '')}
    wrong = []
    for w in wavs:
        used = credits.get(w.name) or credits.get(w.stem) or []
        wrong += [f'{w.stem}: 출처가 없음'] * (not used) + [f"{w.stem}: {u['id']}이 CC0가 아님" for u in used if not u['licence'].startswith('CC0')]
        made['files'][w.stem] = sorted({u['id'] for u in used})
        made['sources'] |= {str(u['id']): u['title'] for u in used}
    with tempfile.TemporaryDirectory() as tmp:
        with ThreadPoolExecutor(3) as pool: wrong += [f"{n}: {', '.join(bad)}" for n, bad in pool.map(lambda w: press(w, Path(tmp)), wavs) if bad]
        if wrong: sys.exit('\n'.join(wrong))
        for old in INTO.glob('*_brass*.ogg'):
            if old.stem.startswith(only or ''): old.unlink()
        for ogg in Path(tmp).glob('*.ogg'): shutil.copyfile(ogg, INTO / ogg.name)
    live = {str(i) for ids in made['files'].values() for i in ids}
    made = {'loops': LOOPS, 'files': dict(sorted(made['files'].items())), 'sources': {i: made['sources'][i] for i in sorted(live, key=int)}}
    text = json.dumps(made, ensure_ascii=False, indent=1)
    # 번호 목록은 한 줄에 둔다
    MADE.write_text(re.sub(r'\[\s+([\d,\s]+?)\s+\]', lambda m: f"[{re.sub(chr(92) + 's+', ' ', m[1])}]", text) + '\n', 'utf8', newline='\n')
    size = sum(f.stat().st_size for f in INTO.glob('*_brass*.ogg'))
    print(f'{len(wavs)}개를 넣었다. 황동 소리는 모두 {len(made["files"])}개 {size / 1048576:.2f}MB, 녹음 {len(live)}개를 썼다')

main()
