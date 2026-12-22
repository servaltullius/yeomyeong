// 두 기체를 끝까지 싸우게 하는 시험의 도구. 오래 걸려서 duel.*.test.ts로 나눠 동시에 돌린다.
import { rng } from '../src/core/math';
import type { Battle, Intent } from '../src/game/battle';
import { floater, keyed, masher, type Pilot } from '../src/game/pilots';
import type { FoeKind, Tune } from '../src/game/tune';
import { SPOILS } from '../src/parts/catalog';
import { equip, fresh, stow } from '../src/parts/hangar';
import { roll, threat, tune, worth } from '../src/parts/part';
import { IDLE, make } from './ring';

/** 위험 1부터 한 번씩 이기고 올라오며 더 좋은 부품만 골라 단 성능. 위험 1에서는 맨몸이다. */
export function climbed(seed: number, danger: number): Tune {
  const random = rng(1000 + seed);
  let stock = fresh();
  for (let d = 1; d < danger; d++) {
    for (const slot of SPOILS) {
      const part = roll(d % 2 ? 'mute' : 'after', slot, d, random() < 0.5, stock.next, random);
      stock = stow(stock, part)[0];
      if (stock.worn[slot].id === 0 || worth(part) > worth(stock.worn[slot])) stock = equip(stock, slot, part.id);
    }
  }
  return tune(stock.worn);
}

export interface Duel {
  kind: FoeKind;
  seed: number;
  pilot: Pilot;
  danger?: number;
  /** 정하지 않으면 그 단계까지 올라오며 얻은 부품을 단다. */
  worn?: Tune;
  fps?: number;
}

/** 어느 쪽이 쓰러질 때까지 싸운다. */
export function duel({ kind, seed, pilot, danger = 1, worn = climbed(seed, danger), fps = 60 }: Duel) {
  const g = make(seed, rng(seed), kind);
  g.battle.fit(worn, threat(danger));
  g.battle.reset();
  g.battle.engage();
  const seconds = g.run(240, () => pilot(g.battle, 1 / fps), () => !g.battle.foeAlive || g.battle.hero.mode === 'down', fps);
  return { ...g, won: !g.battle.foeAlive, seconds };
}

export const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / of.length;

const ahead = (b: Battle): { x: number; z: number } => {
  const to = b.foeActor.position.clone().sub(b.heroActor.position).setY(0).normalize();
  return { x: to.x, z: to.z };
};

/** 한 박자를 되풀이하는 손. 적이 내려서기 전에는 가만히 있는다. */
function beat(period: number, press: (t: number, b: Battle) => Partial<Intent>): Pilot {
  let t = 0;
  return keyed((b, dt) => {
    t = (t + dt) % period;
    return b.foe.mode === 'drop' || !b.foeAlive ? IDLE : { ...IDLE, ...press(t, b) };
  });
}

/** 피하지 않고 한 가지만 되풀이하는 수들. 어느 것도 통해서는 안 된다. */
export const HABITS: Readonly<Record<string, (random: () => number) => Pilot>> = {
  '쫓아가며 베기만': () => masher(),
  '제자리에서 베기만': () => masher(false),
  '모아 베기만': () => beat(1.1, (t, b) => ({ mx: ahead(b).x, mz: ahead(b).z, charge: t < 1 })),
  '돌격해 걷어차기만': () => beat(1.2, (t, b) => ({ mx: ahead(b).x, mz: ahead(b).z, assault: t < 1.05 })),
  '떠서 쏘기만': (random) => floater(random),
  '물러나며 쏘기만': () => beat(1, (_, b) => {
    const { x, z } = ahead(b);
    return { mx: z - x * 0.6, mz: -x - z * 0.6, fire: true, pod: b.readiness('pod') === 1, cannon: b.readiness('cannon') === 1 };
  }),
};
