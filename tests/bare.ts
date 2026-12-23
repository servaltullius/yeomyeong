// 어디를 뜯기든 상대가 멈추지 않는지 보는 시험의 도구. 오래 걸려서 상대마다 파일을 나눈다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { FOE } from '../src/game/foes';
import { floater } from '../src/game/pilots';
import type { FoeKind } from '../src/game/tune';
import type { TearSlot } from '../src/parts/catalog';
import { LOSSES, meet, TEARS, type Hunt } from './hunting';

/** 여명이 서는 거리와 높이. 가까이, 망치가 닿지 않고 돌진하기에는 가까운 곳, 중간, 멀리와 땅, 하늘, 바로 머리 위다. */
const PLACES = [[9, 0], [16.5, 0], [35, 0], [80, 0], [2, 20], [9, 24], [35, 24], [80, 24]] as const;
/** 관문이 정한 시간. */
const AGAIN = 6;

/** 여명을 (0, up, -gap)에 붙들어 두고, 상대가 다시 덤빌 때까지 걸린 시간을 돌려준다. */
function idle(g: Hunt, gap: number, up: number): number {
  const { battle, hero } = g;
  return g.run(AGAIN + 1, () => {
    hero.position.set(0, up, -gap);
    hero.velocity.set(0, 0, 0);
    hero.flying = up > 0;
    return {};
  }, () => battle.foe.mode === 'attack');
}
/** 하던 공격의 끝으로 건너뛰어 거두게 한다. */
function skip(g: Hunt): void {
  g.battle['foeT'] = g.battle['foeAttack']!.clip.duration - 0.3;
  g.run(1, () => ({}), () => g.battle.foe.mode === 'stalk');
}

export function bare(kind: FoeKind): void {
  describe(`뜯긴 ${kind}`, () => {
    it('64가지 어느 상태에서도, 어디에 있든 6초 안에 다시 덤비고, 뜯긴 자리의 공격은 고르지 않는다', () => {
      const g = meet({ kind, over: { hull: 1e6 } });
      const { battle, foe } = g;
      for (const lost of LOSSES) for (const raged of [false, true]) for (const [gap, up] of PLACES) {
        const gone = battle.lost as Set<TearSlot>;
        gone.clear();
        for (const slot of lost) gone.add(slot);
        battle['salvos'].length = 0;
        battle.foe.raged = raged;
        foe.position.set(0, 0, 0);
        foe.velocity.set(0, 0, 0);
        foe.yaw = Math.PI;
        battle['calm'](0.4);
        for (let i = 0; i < 2; i++) {
          const where = `${lost.join('+') || '멀쩡함'} ${raged ? '힘을 푼 뒤 ' : ''}${gap}m 높이 ${up}`;
          expect(idle(g, gap, up), where).toBeLessThan(AGAIN);
          const { needs } = FOE[kind].attacks[battle.foe.move!]!;
          expect(needs && lost.includes(needs), `${where} ${battle.foe.move}`).toBeFalsy();
          expect(battle['salvos'].filter((s) => s.needs && lost.includes(s.needs)), where).toEqual([]);
          skip(g);
        }
      }
    }, 60000);

    it('뜯길수록 공격 사이가 짧아지고, 셋을 뜯기면 훌쩍 짧아진다', () => {
      const pause = [0, 2, 3, 6].map((n) => {
        const g = meet({ kind, seed: 5, over: { hull: 1e6 } });
        g.strip(...TEARS.slice(0, n));
        g.battle['foeCool'] = 0;
        idle(g, 20, 0);
        let sum = 0;
        for (let i = 0; i < 50; i++) {
          skip(g);
          sum += idle(g, 20, 0);
        }
        return sum / 50;
      });
      const [whole, two, three, six] = pause as [number, number, number, number];
      expect(two).toBeLessThan(whole);
      // 하나 더 뜯긴 몫보다 크게 준다
      expect(three / two).toBeLessThan((two / whole) ** 0.5);
      expect(six).toBeLessThan(three);
    });

    it.each([1, 2, 3])('떠서 쏘기만 해서는 여섯을 다 뜯긴 상대도 이기지 못한다: 씨앗 %i', (seed) => {
      const g = meet({ kind, seed });
      g.strip(...TEARS);
      g.battle['foeCool'] = 1;
      g.battle['sideCool'].fill(1);
      const pilot = floater(rng(seed));
      g.run(240, () => pilot(g.battle, 1 / 60), () => !g.battle.foeAlive || g.battle.hero.mode === 'down');
      expect([g.battle.foeAlive, g.battle.hero.mode]).toEqual([true, 'down']);
    });
  });
}
