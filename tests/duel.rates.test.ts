import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { reader } from '../src/game/pilots';
import { duel } from './duels';

describe('화면 빠르기', () => {
  it.each([30, 144, 240])('1초에 %i번 그려도 구경하는 싸움에서 간파와 승리가 나온다', (fps) => {
    const results = [1, 2, 3, 4, 5, 6].map((seed) => duel({ kind: 'mute', seed, pilot: reader(rng(seed + 50), 0.04), fps }));
    expect(results.filter((g) => !g.won).length).toBeLessThanOrEqual(1);
    expect(results.reduce((n, g) => n + g.count('evade'), 0)).toBeGreaterThanOrEqual(results.length);
  }, 60_000);
});
