import { MeshBasicMaterial } from 'three';
import { rng } from '../src/core/math';
import { Battle, type BattleEvent, type Intent } from '../src/game/battle';
import { Actor } from '../src/mech/actor';
import { FOE_BODY, MAUL } from '../src/mech/foe';
import { BLADE, HERO_BODY } from '../src/mech/hero';
import { Rig } from '../src/mech/pose';
import { Body } from '../src/mech/skeleton';

export const IDLE: Intent = { mx: 0, mz: 0, dash: false, boost: false, slash: false, charge: false };

/** 화면 없이 두 기체와 규칙만 세운다. */
export function make(seed = 1, random: () => number = rng(seed)) {
  const material = new MeshBasicMaterial();
  const heroBody = new Body(HERO_BODY, {}, material);
  const foeBody = new Body(FOE_BODY, {}, material);
  const hero = new Actor(heroBody, new Rig(heroBody, { offGrip: BLADE.offGrip, wing: [34, 38], tail: [24, 22] }));
  const foe = new Actor(foeBody, new Rig(foeBody, { offGrip: MAUL.offGrip, wing: [18, 9], tail: [20, 10] }));
  const events: BattleEvent[] = [];
  const battle = new Battle(hero, foe, (e) => events.push(e), random);
  /** 실제 시간으로 한 화면씩 흘린다. */
  const run = (seconds: number, intent: (t: number) => Partial<Intent> = () => ({}), until: () => boolean = () => false, fps = 60): number => {
    let t = 0;
    while (t < seconds && !until()) {
      battle.play(1 / fps, { ...IDLE, ...intent(t) }, () => battle.freeze > 0);
      t += 1 / fps;
    }
    return t;
  };
  const count = (type: BattleEvent['type']): number => events.filter((e) => e.type === type).length;
  return { battle, events, run, count, hero, foe };
}
