// 임무 전장을 화면 없이 처음부터 끝까지 돌리는 시험의 도구.
import { rng } from '../src/core/math';
import type { Intent } from '../src/game/battle';
import { Mission } from '../src/game/mission';
import { raider, type Pilot } from '../src/game/pilots';
import type { FoeKind, Tune } from '../src/game/tune';
import { threat, tune } from '../src/parts/part';
import { climbed } from './duels';
import { make } from './ring';

export interface Raid {
  kind?: FoeKind;
  seed: number;
  danger?: number;
  worn?: Tune;
  /** 이미 넘은 문의 수. */
  passed?: number;
  wobble?: number;
  /** 정하지 않으면 raider가 조종한다. */
  pilot?: Pilot;
}

export function raid({ kind = 'mute', seed, danger = 1, worn = tune(climbed(seed, danger)), passed = 0, wobble = 0.08, pilot }: Raid) {
  const g = make(seed, rng(seed), kind);
  const mission = new Mission(g.battle, (e) => g.events.push(e));
  g.battle.fit(worn, threat(danger));
  mission.begin(passed);
  const hands = pilot ?? raider(() => mission, rng(seed + 50), wobble);
  const over = (): boolean => g.battle.foe.hp <= 0 || g.battle.hero.mode === 'down';
  /** 끝나거나 seconds가 지날 때까지 흘린다. 정하면 그 조작만 한다. */
  const go = (seconds: number, until: () => boolean = () => false, intent?: () => Partial<Intent>): number => {
    let t = 0;
    while (t < seconds && !until() && !over()) {
      const want = intent ? { ...hands(g.battle, 1 / 60), ...NONE, ...intent() } : hands(g.battle, 1 / 60);
      const walked = g.battle.play(1 / 60, want, () => g.battle.freeze > 0);
      mission.step(walked);
      t += 1 / 60;
    }
    return t;
  };
  return { ...g, mission, go, over };
}

const NONE: Intent = { mx: 0, mz: 0, dash: false, assault: false, rise: false, slash: false, charge: false, fire: false, pod: false, cannon: false, mend: false, graft: false, look: null, hold: false, swap: 0 };
