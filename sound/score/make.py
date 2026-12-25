"""배경 음악을 마디에 맞춰 잘라, 끝에서 앞으로 티 나지 않게 되돌아가는 곡으로 만든다: python sound/score/make.py [이름…]

원본은 ~/.sfx-skill/yeomyeong/music에 두고 저장소에 넣지 않는다. 무슨 말로 만들었는지는 prompts.json에 있다.
싸움의 곡은 모두 125BPM이라 한 마디가 1.92초다. 되돌아가는 마디는 앞뒤 두 마디의 음색과 화음이 가장 닮은 자리에서 골랐다.
"""
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np

RATE = 48000
OUT_RATE = 32000      # 원본의 높은 소리가 16kHz에서 끝난다. 게임이 푸는 메모리도 3분의 1 준다
BAR = 1.92
LOUD = -21.0          # 모든 곡을 이 크기(LUFS)로 맞춘다. 게임에서 얼마나 크게 낼지는 score.ts가 정한다
PEAK = .8
HOME = Path.home() / '.sfx-skill/yeomyeong/music'
INTO = Path(__file__).resolve().parents[2] / 'src/audio/originals'


@dataclass(frozen=True)
class Song:
    """곡 하나. 마디로 자르는 곡은 first(첫 박의 초)와 마디 번호를, 박자가 없는 곡은 초를 적는다."""
    file: str
    first: float = 0
    start: int = 0            # 여기부터 한 번 틀고
    back: int = 0             # 끝나면 이 마디로 돌아간다
    end: int = 0
    cross: float = .24        # 되돌아가기 앞에서 겹치는 길이(초)
    seconds: tuple[float, float] | None = None
    fade: float = 0           # 박자가 없는 곡의 끝을 잦아들게 하는 길이
    rest: float = 0           # 다시 시작하기 전의 고요
    low: float = 40           # 이 아래는 버린다
    dips: tuple[tuple[float, float, float], ...] = ()   # (Hz, dB, 폭 옥타브)
    calm: float = 0           # 크고 작은 폭을 줄이는 몫. 0이면 그대로, 1이면 늘 같은 크기


# 싸움의 저음은 타격이 써야 하므로, 싸움 곡은 60~150Hz를 덜어 자리를 비운다
ROOM = (95, -5, 1.3)
SONGS = {
    'hearth': Song('hearth_2', seconds=(0, 122), fade=9, rest=3, low=45, dips=((110, -3, 1.2), (900, 4, 2.2)), calm=.5),
    'march': Song('march_2', .020, 0, 9, 53, dips=((90, -3, 1.2), (1100, 5, 2.4)), calm=.45),
    'press': Song('press_1', .035, 0, 17, 49, dips=(ROOM,)),
    'mute': Song('mute_2', 1.125, 0, 25, 57, dips=(ROOM,)),
    'after': Song('after_1', .020, 8, 20, 48, dips=(ROOM,)),
    'second': Song('second_2', .010, 0, 17, 49, dips=(ROOM, (55, -3, .8))),
    'won': Song('won_2', seconds=(0, 11), fade=5),
    'lost': Song('lost_2', seconds=(0, 9.5), fade=4.5),
}


def load(name: str) -> np.ndarray:
    done = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(HOME / f'{name}.mp3'), '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-'], capture_output=True)
    if done.returncode:
        raise SystemExit(done.stderr.decode('utf-8', 'replace'))
    return np.frombuffer(done.stdout, '<f4').reshape(-1, 2).T.astype(float)


def shade(x: np.ndarray, song: Song) -> np.ndarray:
    """낮은 끝을 버리고 정한 자리를 덜거나 더한다. 앞뒤로 번지지 않게 짧은 필터로 만든다."""
    size = 8192
    f = np.fft.rfftfreq(size, 1 / RATE)
    db = -10 * np.log10(1 + (song.low / np.maximum(f, 1)) ** 8)
    for at, gain, wide in song.dips:
        db += gain * np.exp(-.5 * (np.log2(np.maximum(f, 1) / at) / (wide / 2)) ** 2)
    taps = np.roll(np.fft.irfft(10 ** (np.maximum(db, -90) / 20), size), size // 2) * np.hanning(size)
    n = x.shape[1] + size
    n = 1 << int(np.ceil(np.log2(n)))
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(taps, n), n)
    return y[:, size // 2:size // 2 + x.shape[1]]


def soothe(x: np.ndarray, much: float) -> np.ndarray:
    """몇 초에 걸친 세기의 오르내림을 줄인다. 조용한 대목이 바람과 태엽에 묻히지 않는다. 박자의 튐은 그대로 둔다."""
    hop = RATE // 20
    power = np.add.reduceat((x ** 2).mean(0), np.arange(0, x.shape[1], hop)) / hop
    window = np.hanning(101)
    level = 10 * np.log10(np.convolve(np.pad(power, 50, 'edge'), window / window.sum(), 'valid') + 1e-9)
    goal = np.median(level)
    # 거의 고요한 곳을 끌어 올리면 녹음의 바닥이 들린다
    gain = np.clip((goal - level) * much, -9, 9)
    return x * 10 ** (np.interp(np.arange(x.shape[1]), np.arange(len(gain)) * hop, gain) / 20)


def ring(x: np.ndarray, song: Song) -> np.ndarray:
    """start에서 end까지 자르고, 마지막 cross초를 back 앞의 소리로 넘긴다. 끝과 back이 이어진 소리가 된다."""
    at = lambda bar: round((song.first + bar * BAR) * RATE)
    k = round(song.cross * RATE)
    a, b, e = at(song.start), at(song.back), at(song.end)
    y = x[:, a:e].copy()
    t = np.linspace(0, np.pi / 2, k)
    y[:, -k:] = y[:, -k:] * np.cos(t) + x[:, b - k:b] * np.sin(t)
    # 첫 박이 칼로 자른 것처럼 튀지 않게만 다듬는다
    head = round(.004 * RATE)
    y[:, :head] *= np.linspace(0, 1, head)
    return y


def piece(x: np.ndarray, song: Song) -> np.ndarray:
    a, e = (round(s * RATE) for s in song.seconds)
    y = x[:, a:e].copy()
    k = round(song.fade * RATE)
    y[:, -k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return np.pad(y, ((0, 0), (0, round(song.rest * RATE))))


def lufs(x: np.ndarray) -> float:
    """ITU-R BS.1770의 문턱 있는 크기. 브라우저 밖에서 곡끼리 견주는 데만 쓴다."""
    done = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                          input=x.T.astype('<f4').tobytes(), capture_output=True)
    text = done.stderr.decode('utf-8', 'replace')
    return float(text[text.rindex('Integrated'):].split('I:')[1].split('LUFS')[0])


def one(name: str) -> str:
    song = SONGS[name]
    x = soothe(shade(load(song.file), song), song.calm)
    y = piece(x, song) if song.seconds else ring(x, song)
    y *= 10 ** ((LOUD - lufs(y)) / 20)
    top = np.abs(y).max()
    # 튀는 꼭대기만 둥글게 누른다
    knee = PEAK * .75
    over = np.maximum(np.abs(y) - knee, 0)
    y = np.sign(y) * (np.minimum(np.abs(y), knee) + (PEAK - knee) * np.tanh(over / (PEAK - knee)))
    INTO.mkdir(parents=True, exist_ok=True)
    into = INTO / f'song_{name}_01.ogg'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-ar', str(OUT_RATE), '-c:a', 'libvorbis', '-q:a', '4', str(into)],
                   input=y.T.astype('<f4').tobytes(), check=True)
    back = 0 if song.seconds else (song.back - song.start) * BAR
    return f'{name}: {y.shape[1] / RATE:.2f}초, 되돌아가는 곳 {back:.2f}초, 꼭대기 {top:.2f}, {into.stat().st_size / 1e6:.2f}MB'


if __name__ == '__main__':
    for name in sys.argv[1:] or SONGS:
        print(one(name))
