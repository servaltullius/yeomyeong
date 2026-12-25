/** 듣는 크기. all과 music은 0부터 10까지이고, music의 7이 싸움의 소리에 맞춘 크기다. */
export interface Volume {
  readonly all: number;
  readonly music: number;
  /** 음악을 껐나. 다시 켜면 앞서 고른 크기로 돌아온다. */
  readonly silent: boolean;
}

export const MOST = 10;
const LEVEL = 7;
const FIRST: Volume = { all: MOST, music: LEVEL, silent: false };
const SHELF = 'yeomyeong.volume';

const step = (raw: unknown, or: number): number => (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= MOST ? raw : or);

/** 지난번에 고른 크기. 처음이거나 저장소를 못 쓰면 맞춰 둔 크기다. */
export function recallVolume(): Volume {
  try {
    const raw = JSON.parse(localStorage.getItem(SHELF) ?? '{}') as Record<string, unknown> | null;
    return { all: step(raw?.all, FIRST.all), music: step(raw?.music, FIRST.music), silent: raw?.silent === true };
  } catch {
    return FIRST;
  }
}

export function rememberVolume(volume: Volume): void {
  try {
    localStorage.setItem(SHELF, JSON.stringify(volume));
  } catch {
    // 저장소가 막힌 창에서는 창을 닫을 때까지만 남는다
  }
}

/** 음악을 끄거나 켠다. 크기를 0까지 내려 둔 것도 꺼진 것이라, 켤 때는 맞춰 둔 크기로 돌아온다. */
export const flip = (volume: Volume): Volume =>
  volume.silent || volume.music === 0 ? { ...volume, music: volume.music || LEVEL, silent: false } : { ...volume, silent: true };

/** 고른 크기를 곱할 값으로 바꾼다. 귀에는 제곱으로 줄여야 고르게 작아진다. */
export const gains = ({ all, music, silent }: Volume): { all: number; music: number } => ({ all: (all / MOST) ** 2, music: silent ? 0 : (music / LEVEL) ** 2 });
