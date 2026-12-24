import { MeshBasicMaterial } from 'three';
import { rng } from '../src/core/math';
import { Battle, IDLE, type BattleEvent, type Intent } from '../src/game/battle';
import { Actor } from '../src/mech/actor';
import type { FoeKind } from '../src/game/tune';
import type { FoeMove } from '../src/mech/foeMotions';
import { AFTER_BODY, AFTER_RIG } from '../src/mech/after';
import { FOE_BODY, FOE_RIG } from '../src/mech/foe';
import { HERO_BODY, HERO_RIG } from '../src/mech/hero';
import { Rig } from '../src/mech/pose';
import { Body } from '../src/mech/skeleton';

export { IDLE };

/** 화면 없이 두 기체와 규칙만 세운다. */
export function make(seed = 1, random: () => number = rng(seed), kind: FoeKind = 'mute') {
  const material = new MeshBasicMaterial();
  const heroBody = new Body(HERO_BODY, {}, material);
  const foeBody = new Body(kind === 'mute' ? FOE_BODY : AFTER_BODY, {}, material);
  const hero = new Actor(heroBody, new Rig(heroBody, HERO_RIG));
  const foe = new Actor(foeBody, new Rig(foeBody, kind === 'mute' ? FOE_RIG : AFTER_RIG));
  const events: BattleEvent[] = [];
  const battle = new Battle(hero, { kind, actor: foe }, (e) => events.push(e), random);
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
  /** 적이 스스로 덤비거나 쏘지 않게 붙잡아 둔다. */
  const hush = (): void => {
    battle['foeCool'] = 1e6;
    battle['sideCool'].fill(1e6);
    battle['salvos'].length = 0;
    battle.rounds.clear();
  };
  /** 여명 앞 gap만큼 떨어진 곳에 적을 세운다. */
  const stand = (gap: number): void => {
    const away = foe.position.clone().sub(hero.position).setY(0).normalize();
    foe.position.copy(hero.position).addScaledVector(away, gap).setY(foe.position.y);
  };
  /** 정한 자리에서 정한 공격 하나만 시킨다. */
  const send = (move: FoeMove, gap: number): void => {
    hush();
    stand(gap);
    battle['assail'](move);
  };
  /** 상대가 보는 방향의 옆. 상대가 둘레를 돌아도 언제나 비켜나는 쪽이다. */
  const aside = (): { mx: number; mz: number } => {
    const x = foe.position.x - hero.position.x;
    const z = foe.position.z - hero.position.z;
    const d = Math.hypot(x, z) || 1;
    return { mx: z / d, mz: -x / d };
  };
  /** 제자리에 서 있다가 타격마다 닿기 직전에 옆으로 한 번 튀는 손. */
  const sidestep = (): (() => Partial<Intent>) => {
    let nth = -1;
    return () => {
      const blow = battle.incoming;
      if (!blow) nth = -1;
      if (!blow || blow.nth === nth || blow.left > 0.11) return {};
      nth = blow.nth;
      return { dash: true, ...aside() };
    };
  };
  return { battle, events, run, count, hero, foe, hush, stand, send, aside, sidestep };
}
export type Ring = ReturnType<typeof make>;
