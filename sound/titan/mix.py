"""완성된 소리 여러 겹을 잘라 겹치는 법. 무엇을 어떻게 겹치는지는 plan.py에 있다."""
import subprocess
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

import numpy as np

RATE = 48000
PEAK = .89
# 섞기 전의 소리는 소리 파일로 나누어 줄 수 없는 것이라 저장소 밖에 둔다
HOME = Path.home() / '.sfx-skill/yeomyeong'
AUDIO = Path(__file__).resolve().parents[2] / 'src/audio'


@dataclass(frozen=True)
class Cut:
    """소리 한 겹. 시간은 초, 크기는 dB, 주파수는 Hz다. 크기 0은 가장 큰 순간이 모두 같다는 뜻이다."""
    file: str
    start: float = 0
    long: float | None = None
    db: float = 0
    at: float = 0
    rate: float = 1
    low: float = 0
    high: float = 0
    hold: float = 0
    fall: float = 0       # hold가 지난 뒤 1초에 이만큼(dB) 작아진다
    rise: float = .002
    out: float = .06
    again: float | None = None  # 끝까지 가면 이 자리로 돌아가 long을 채울 때까지 되풀이한다


@lru_cache(maxsize=None)
def load(file: str) -> np.ndarray:
    folder, name = file.split('/')
    path = {'raw': HOME / f'raw/{name}.mp3', 'pro': HOME / f'pro/{name}.wav', 'rec': AUDIO / f'recorded/{name}.ogg', 'org': AUDIO / f'originals/{name}.ogg'}[folder]
    done = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-'], capture_output=True)
    if done.returncode:
        raise SystemExit(f'{path}: {done.stderr.decode("utf-8", "replace")}')
    return np.frombuffer(done.stdout, '<f4').reshape(-1, 2).T.astype(float)


def sift(x: np.ndarray, low: float = 0, high: float = 0) -> np.ndarray:
    """low 아래와 high 위를 12dB/옥타브로 깎는다. 뒤로만 번지므로 때리는 순간 앞에 헛소리가 생기지 않는다."""
    if not low and not high:
        return x
    n = x.shape[-1]
    size = n + RATE // 2
    s = 1j * np.fft.rfftfreq(size, 1 / RATE)
    h = np.ones(len(s), complex)
    if low:
        h *= (s / low) ** 2 / ((s / low) ** 2 + 2 ** .5 * s / low + 1)
    if high:
        h *= 1 / ((s / high) ** 2 + 2 ** .5 * s / high + 1)
    return np.fft.irfft(np.fft.rfft(x, size) * h, size)[..., :n]


def stretch(x: np.ndarray, rate: float) -> np.ndarray:
    """테이프처럼 빠르기와 높이를 함께 바꾼다."""
    n = x.shape[-1]
    m = round(n / rate)
    if m == n:
        return x
    f = np.fft.rfft(x)
    k = min(f.shape[-1], m // 2 + 1)
    g = np.zeros((2, m // 2 + 1), complex)
    g[:, :k] = f[:, :k]
    return np.fft.irfft(g, m) * (m / n)


def strength(x: np.ndarray, seconds: float = .05) -> float:
    """가장 센 순간의 세기."""
    k = max(1, min(round(seconds * RATE), x.shape[-1]))
    c = np.concatenate([[0], np.cumsum((x ** 2).mean(0))])
    return float(np.sqrt((c[k:] - c[:-k]).max() / k)) + 1e-12


def weigh(x: np.ndarray) -> np.ndarray:
    """귀가 듣는 크기에 가깝게 저음을 덜고 고음을 조금 올린다."""
    y = sift(x, low=38)
    return y + .58 * sift(y, low=1700)


def layer(c: Cut) -> np.ndarray:
    a = round(c.start * RATE)
    x, need = load(c.file)[:, a:], round(c.long * RATE * c.rate) if c.long else None
    if c.again is not None:
        turn = x[:, round(c.again * RATE):]
        x = np.concatenate([x] + [turn] * int(np.ceil(max(0, need - x.shape[1]) / turn.shape[1])), axis=1)
    x = x[:, :need]
    if x.shape[1] < RATE // 100:
        raise SystemExit(f'{c.file}: {c.start}초 뒤에 소리가 없다')
    x = sift(stretch(x, c.rate), c.low, c.high)
    n = x.shape[1]
    t = np.arange(n) / RATE
    e = 10 ** (-c.fall * np.maximum(t - c.hold, 0) / 20)
    up, down = max(1, round(c.rise * RATE)), max(1, min(round(c.out * RATE), n))
    e[:up] *= np.linspace(0, 1, up)
    e[-down:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, down))
    x = x * e
    return x * 10 ** (c.db / 20) / strength(x)


def blend(cuts, drive: float) -> np.ndarray:
    parts = [(round(c.at * RATE), layer(c)) for c in cuts]
    out = np.zeros((2, max(at + x.shape[1] for at, x in parts)))
    for at, x in parts:
        # 녹음마다 저음이 미는 쪽이 달라, 그냥 더하면 서로 지운다. 처음 0.2초의 저음이 커지는 쪽으로 뒤집어 더한다
        k = min(x.shape[1], RATE // 5)
        both = sift(np.stack([out[:, at:at + k].mean(0), x[:, :k].mean(0)]), high=120)
        out[:, at:at + x.shape[1]] += -x if (both[0] * both[1]).sum() < 0 else x
    # 저음은 가운데로 모은다. 양쪽으로 벌어진 저음은 힘이 빠진다
    mid, side = out.mean(0), (out[0] - out[1]) / 2
    side = sift(side[None], low=160)[0]
    out = sift(np.stack([mid + side, mid - side]), low=24)
    # 겹친 것이 한 덩어리로 들리게 살짝 녹인다
    out /= strength(out)
    return np.tanh(out * .5 * drive) / (.5 * drive)


def mix(cuts, punch: float = 0) -> np.ndarray:
    """한 번 나고 사라지는 소리. punch는 부딪는 첫 순간(0.1초)보다 그 뒤를 줄이는 폭(dB)이다."""
    out = blend(cuts, 1.3)
    t = np.clip((np.arange(out.shape[1]) / RATE - .09) / .11, 0, 1)
    out *= 10 ** (-punch * t * t * (3 - 2 * t) / 20)
    # 거의 들리지 않는 꼬리는 자른다
    e = np.abs(out).max(0)
    last = np.flatnonzero(e > e.max() * .004)[-1] + 1
    out = out[:, :last].copy()
    tail = min(round(.03 * RATE), last // 3)
    out[:, -tail:] *= np.linspace(1, 0, tail)
    return out


def loop(cuts, start: float, long: float, steady=(), cross: float = .3) -> np.ndarray:
    """이어지는 소리. start초부터 long초를 되풀이해도 이음매가 튀지 않게, 돌아가는 자리를 cross초 동안 겹친다."""
    # 가장 낮은 저음은 때리는 소리의 몫으로 비워 둔다. 늘 깔린 소리가 그 자리를 채우면 타격이 솟지 못한다
    x = sift(blend(cuts, 1), low=80)
    a, b, k = round(start * RATE), round((start + long) * RATE), round(cross * RATE)
    up = np.sin(np.linspace(0, np.pi / 2, k))
    out = x[:, :b].copy()
    if a >= k:
        out[:, b - k:] = x[:, b - k:b] * up[::-1] + x[:, a - k:a] * up
    else:
        out[:, a:a + k] = x[:, a:a + k] * up + x[:, b:b + k] * up[::-1]
    for c in steady:
        x = layer(c)
        out[:, :x.shape[1]] += x[:, :b]
    return out


def even(takes: list[np.ndarray]) -> list[np.ndarray]:
    """번갈아 나는 것끼리 귀에 같은 크기로 맞춘다."""
    same = [x / strength(weigh(x), .1) for x in takes]
    return [x * PEAK / max(np.abs(y).max() for y in same) for x in same]


def press(x: np.ndarray, into: Path, quality: float, mono: bool) -> None:
    done = subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-', '-ac', '1' if mono else '2', '-map_metadata', '-1',
         '-c:a', 'libvorbis', '-q:a', str(quality), '-fflags', '+bitexact', '-flags:a', '+bitexact', str(into)],
        input=x.T.astype('<f4').tobytes(), capture_output=True)
    if done.returncode:
        raise SystemExit(f'{into.name}: {done.stderr.decode("utf-8", "replace")}')
