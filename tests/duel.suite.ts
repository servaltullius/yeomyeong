// 상대마다 같은 잣대로 재는 대결. duel.<상대>.<갈래>.test.ts가 하나씩 불러 동시에 돌린다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { reader, type Skills } from '../src/game/pilots';
import type { FoeKind } from '../src/game/tune';
import { duel, HABITS, mean } from './duels';

const LONG = 60_000;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** 부품이 좋아진 뒤에도 통하지 않아야 한다. 맨몸으로만 재면 맞고 버티는 부품이 붙었을 때를 놓친다. */
export function habits(kind: FoeKind, dangers: readonly number[]): void {
  describe(`${kind} 위험 ${dangers.join(', ')}: 한 가지만 되풀이해서는 이기지 못한다`, () => {
    it.each(Object.keys(HABITS))('%s: 그 단계에서 얻은 부품을 달고도 열 판에 한 판을 이기지 못한다', (name) => {
      const won = dangers.flatMap((danger) => SEEDS.slice(0, 8).filter((seed) => duel({ kind, seed, danger, pilot: HABITS[name]!(rng(seed * 77)) }).won).map((seed) => [danger, seed]));
      expect(won.length, JSON.stringify(won)).toBeLessThan(dangers.length * 0.8);
    }, LONG);
  });
}

export function skill(kind: FoeKind): void {
  describe(`${kind}: 보고 피하면 이긴다`, () => {
    it('정확히 피하면 어느 단계에서도 이기고, 휘두르는 공격에는 한 번도 맞지 않는다', () => {
      for (const seed of SEEDS) {
        const g = duel({ kind, seed, danger: 1 + (seed % 4), pilot: reader(rng(seed + 999), 0) });
        expect([seed, g.won, g.events.filter((e) => e.type === 'hurt' && e.blow).length]).toEqual([seed, true, 0]);
        expect(g.seconds).toBeLessThan(110);
      }
    }, LONG);

    it('0.1초쯤 빗나가게 피해도 이긴다', () => {
      const lost = SEEDS.filter((seed) => !duel({ kind, seed, pilot: reader(rng(seed + 50), 0.1) }).won);
      expect(lost).toEqual([]);
    }, LONG);
  });
}

/** 총과 칼을 섞을 때가 한쪽만 쓸 때보다 빠르다. */
export function mixing(kind: FoeKind): void {
  describe(`${kind}: 섞어 쓰기`, () => {
    it('총만 쏘거나 칼만 휘두를 때보다 빨리 이긴다', () => {
      const time = (skills: Skills): number => mean(SEEDS.slice(0, 6).map((seed) => {
        const g = duel({ kind, seed, pilot: reader(rng(seed + 50), 0.04, skills) });
        expect(g.won).toBe(true);
        return g.seconds;
      }));
      const both = time({ guns: true, blade: true });
      expect(both).toBeLessThan(time({ guns: true, blade: false }) * 0.8);
      expect(both).toBeLessThan(time({ guns: false, blade: true }) * 0.95);
    }, LONG);
  });
}
