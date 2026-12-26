// 무너진 상대의 어디가 갈라지나. 여명이 선 쪽의 이음매 하나가 빛나고, 칼로 그것을 가르면 뜯긴다.
import type { TearSlot } from '../parts/catalog';

export const SEAM = {
  /** 칼과 걷어차기의 기본 피해를 이만큼 쌓으면 갈라진다. 가장 가벼운 첫 칼(58)도 두 번이면 되고, 부품이 세져도 횟수는 같다. */
  need: 112,
  /** 이 안에서만 빛난다. 모아치기도 여기까지 스친다. */
  reach: 58,
  /** 다른 자리가 이만큼(도) 더 가까워야 옮겨 간다. 두 자리의 경계에서 깜박이지 않는다. */
  stick: 8,
  /** 칼을 멈추고 이만큼 지나면 고른 자리가 풀린다(초). */
  release: 0.25,
  /** 버티는 힘이 이 비율 아래로 깎이면 지금 선 쪽이 먼저 어렴풋이 비친다. */
  hint: 0.35,
  /** 잇달아 쳐서 깨뜨릴 때 상대가 더 잃는 내구(최대 내구의 비율). */
  smash: 0.085,
  /** 하나 뜯길 때마다 버티는 힘이 이만큼 는다. */
  brace: 0.3,
  /** 이만큼 뜯기면 맨몸이다. */
  bare: 3,
} as const;

/** 자리마다의 방위(도). 상대가 보는 쪽이 0이고 상대의 왼쪽이 +90이다. */
const WAYS: readonly (readonly [TearSlot, at: number, half: number])[] = [
  ['core', 0, 30],
  ['legs', 0, 30],
  ['arms', 80, 50],
  ['shoulders', -80, 50],
  ['back', 180, 50],
  ['jets', 180, 50],
];
/** 이 자리를 뜯으려면 서야 하는 방위(도). */
export const wayTo = (slot: TearSlot): number => WAYS.find(([s]) => s === slot)![1];
/** 이것이 먼저 뜯겨야 드러나는 자리. */
const BEHIND: Partial<Readonly<Record<TearSlot, TearSlot>>> = { jets: 'back', core: 'legs' };

const off = (azimuth: number, at: number, half: number): number => Math.max(0, Math.abs(((azimuth - at + 540) % 360) - 180) - half);

/** 방위 azimuth(도)에 선 여명에게 빛나 보일 자리. now는 지금 빛나는 자리다. 다 뜯겼으면 null이다. */
export function facing(azimuth: number, lost: ReadonlySet<TearSlot>, raged: boolean, now: TearSlot | null): TearSlot | null {
  const left = WAYS.filter(([slot]) => !lost.has(slot));
  const open = left.filter(([slot]) => {
    const front = BEHIND[slot];
    return !front || (lost.has(front) && (slot !== 'core' || raged));
  });
  // 감춰진 것만 남았으면 그것이 드러난다
  const list = (open.length ? open : left).map(([slot, at, half]) => ({ slot, off: off(azimuth, at, half) }));
  const best = list.reduce<(typeof list)[number] | null>((a, b) => (a && a.off <= b.off ? a : b), null);
  const held = list.find(({ slot }) => slot === now);
  return held && best && best.off > held.off - SEAM.stick ? held.slot : (best?.slot ?? null);
}
