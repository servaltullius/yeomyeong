// 상대마다 같은 잣대로 재는 대결. duel.<상대>.<갈래>.test.ts가 하나씩 불러 동시에 돌린다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { hunter, reader, type Skills } from '../src/game/pilots';
import type { FoeKind } from '../src/game/tune';
import type { TearSlot } from '../src/parts/catalog';
import { duel, HABITS, mean } from './duels';

const LONG = 60_000;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** 두 가지 싸움이 걸리는 시간의 차이는 판마다 크게 흔들린다. 여덟 판의 평균은 7%에서 17%까지, 스물네 판도 7.6%에서 9.5%까지 오간다. */
const MANY = Array.from({ length: 48 }, (_, i) => i + 1);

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

/** 뜯는 싸움이 헛수고나 벌이 아니라, 고를 만한 싸움인가. */
export function hunting(kind: FoeKind): void {
  describe(`${kind}: 뜯는 싸움`, () => {
    const AIMS: readonly TearSlot[] = ['arms', 'shoulders', 'legs', 'back'];
    /** 0.2초까지 빗나가게 피하는 사람이 씨앗마다 한 판씩 싸운다. 뜯을 때는 무너질 때마다 노린 자리부터 가르고, 뜯은 것은 박는다. */
    const fights = (how: 'clean' | 'break' | 'none', danger: number, seeds: readonly number[]) => seeds.map((seed) => {
      const aim = AIMS[seed % AIMS.length]!;
      const g = duel({ kind, seed, danger, pilot: hunter(rng(seed + 50), 0.2, { aim: how === 'none' ? [] : [aim], how, graft: how !== 'none', react: 0.3 }) });
      const sites = g.events.flatMap((e) => (e.type === 'tear' && e.site !== 'blade' ? [e.site] : []));
      return { won: g.won, seconds: g.seconds, tears: sites.length, first: sites[0] === aim };
    });
    const table = [1, 10].map((danger) => ({ danger, clean: fights('clean', danger, MANY), smash: fights('break', danger, MANY), none: fights('none', danger, MANY.slice(0, 8)) }));
    const wins = (list: readonly { won: boolean }[]): number => list.filter((f) => f.won).length;

    it('온전히 뜯는다고 덜 이기지 않는다', () => {
      for (const { danger, clean, none } of table) expect(wins(clean.slice(0, none.length)), `위험 ${danger}`).toBeGreaterThanOrEqual(wins(none) - 1);
    });

    it('한 판에 서넛에서 다섯을 뜯는다. 하나도 못 뜯거나 다 뜯지는 않는다', () => {
      for (const { danger, clean, smash } of table) for (const list of [clean, smash]) {
        const tears = mean(list.map((f) => f.tears));
        expect(tears, `위험 ${danger}`).toBeGreaterThanOrEqual(3);
        expect(tears, `위험 ${danger}`).toBeLessThanOrEqual(5.3);
      }
    });

    it('열에 여섯은 노린 자리부터 얻는다', () => {
      const all = table.flatMap(({ clean, smash }) => [...clean, ...smash]);
      expect(all.filter((f) => f.first).length / all.length).toBeGreaterThanOrEqual(0.6);
    });

    it('깨뜨리는 판이 온전히 뜯는 판보다 열에 하나쯤에서 넷에 하나까지 빠르다', () => {
      // 진 판은 일찍 끝난 만큼 빨라 보인다. 이긴 판만 견준다
      const time = (pick: 'clean' | 'smash'): number => mean(table.flatMap((t) => t[pick].filter((f) => f.won).map((f) => f.seconds)));
      const saved = 1 - time('smash') / time('clean');
      expect(saved).toBeGreaterThanOrEqual(0.08);
      expect(saved).toBeLessThanOrEqual(0.25);
    });
  });
}
