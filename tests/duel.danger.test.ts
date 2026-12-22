import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { reader } from '../src/game/pilots';
import { FOES, type FoeKind } from '../src/game/tune';
import { issued, outfit, tune } from '../src/parts/part';
import { duel } from './duels';

describe('위험 단계', () => {
  /** 같은 부품을 다섯 자리에 달고, 0.3초까지 늦거나 이르게 피하는 사람이 여덟 판을 싸운다. */
  const wins = (kind: FoeKind, level: number, danger: number): number => {
    const worn = tune(outfit((slot) => ({ ...issued(slot), id: 1, level, grade: level ? 'tuned' : 'stock' })));
    return [1, 2, 3, 4, 5, 6, 7, 8].filter((seed) => duel({ kind, seed, danger, worn, pilot: reader(rng(seed + 50), 0.3) }).won).length;
  };

  it.each(FOES)('%s: 바로 아래 단계의 부품을 챙기면 이길 만하고, 처음 부품으로는 버겁다', (kind) => {
    expect(wins(kind, 9, 10)).toBeGreaterThanOrEqual(4);
    expect(wins(kind, 0, 10)).toBeLessThanOrEqual(1);
  }, 60_000);
});
