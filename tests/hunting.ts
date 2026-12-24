// 뜯고 박는 시험의 도구. 덤비지 않는 상대와 맞서고, 고른 쪽에 서서 무너뜨리고 가른다.
import { DEG, rng } from '../src/core/math';
import type { Intent } from '../src/game/battle';
import type { BattleEvent } from '../src/game/events';
import { FIRST, type FoeKind, type Threat, type Tune } from '../src/game/tune';
import { SITES, SLOTS, type Grade, type Line, type Slot, type TearSlot } from '../src/parts/catalog';
import { forge, issued, outfit, tune, type Outfit, type Part } from '../src/parts/part';
import type { Rigging } from '../src/parts/rigging';
import { IDLE, make } from './ring';

/** 뜯을 수 있는 여섯 자리. */
export const TEARS = SITES.filter((s): s is TearSlot => s !== 'cargo');
/** 여섯 자리를 뜯거나 남기는 64가지. */
export const LOSSES: readonly (readonly TearSlot[])[] = Array.from({ length: 2 ** TEARS.length }, (_, n) => TEARS.filter((_, i) => n & (1 << i)));

/** 옵션까지 굴린 부품 하나. 번호는 자리마다 다르다. */
export const made = (slot: Slot, line: Line, grade: Grade = 'custom', level = 1, from = 100): Part => {
  const at = SLOTS.indexOf(slot);
  return forge(slot, line, grade, level, from + at, rng(at + 1));
};
/** 기본 차림에서 몇 자리만 바꾼 차림. */
export const wearing = (...parts: readonly Part[]): Outfit => outfit((slot) => parts.find((p) => p.slot === slot) ?? issued(slot));

export interface Meeting {
  kind?: FoeKind;
  seed?: number;
  /** 여명이 단 것. */
  worn?: Outfit;
  /** 상대가 단 것. 정하지 않으면 모두 제 계열의 장인품이다. */
  rig?: Rigging;
  cargo?: Part | null;
  /** 시운전인가. */
  drill?: boolean;
  /** 단 것과 상관없이 정하는 성능. */
  over?: Partial<Tune>;
  threat?: Partial<Threat>;
  gap?: number;
}

/** 스스로 덤비지 않는 상대와 맞선다. */
export function meet({ kind = 'mute', seed = 1, worn = outfit(issued), rig = outfit((s) => made(s, kind)), cargo = null, drill = false, over = {}, threat = {}, gap = 14 }: Meeting = {}) {
  const g = make(seed, undefined, kind);
  const { battle, hero, foe } = g;
  battle.fit({ ...tune(worn), ...over }, { ...FIRST, ...threat }, { worn, rig, cargo, drill });
  battle.reset();
  battle.engage();
  g.run(6, () => ({}), () => battle.foe.mode === 'stalk');
  g.run(0.2);
  g.hush();
  g.stand(gap);
  g.events.length = 0;

  /** 상대의 azimuth도 쪽에 gap만큼 떨어져 상대를 보고 선다. 정면이 0이고 상대의 왼쪽이 90이다. */
  const post = (azimuth: number, away = 11): void => {
    const to = foe.yaw + azimuth * DEG;
    hero.position.set(foe.position.x + Math.sin(to) * away, 0, foe.position.z + Math.cos(to) * away);
    hero.velocity.set(0, 0, 0);
    hero.yaw = Math.atan2(Math.sin(to + Math.PI), Math.cos(to + Math.PI));
  };
  /** 무너지고 뜯기는 순간의 멈춤을 걷는다. 시험이 규칙을 곧바로 불러서 생긴 것이라, 그 뒤의 손이 멈춤에 걸리지 않게 한다. */
  const wake = (): void => {
    battle.freeze = 0;
    battle.slowdown(1, 0);
  };
  /** 상대를 무너뜨리고 고른 쪽에 선다. */
  const fell = (azimuth = 0, away = 11): void => {
    battle['topple']();
    wake();
    post(azimuth, away);
    g.run(1 / 60);
  };
  /** 내구를 바닥내 마지막 숨으로 일어서게 하고, 덤비지 않게 붙잡는다. */
  const gasp = (): void => {
    battle['defy']();
    g.run(6, () => ({}), () => battle.foe.mode === 'stalk');
    g.hush();
  };
  /** 무너진 것이 풀려 다시 맞설 때까지 덤비지 않게 붙잡고 기다린다. */
  const recover = (): void => {
    g.run(6, () => ({}), () => battle.foe.mode === 'stalk' && battle.hero.mode === 'free' && !battle.unsettled);
    g.hush();
  };
  /** 이미 뜯긴 상대로 만든다. */
  const strip = (...slots: readonly TearSlot[]): void => {
    for (const slot of slots) battle['tear'](slot, true, foe.position.clone().setY(8), foe.position.clone().set(0, 0, 1));
    wake();
    battle.drops.clear();
    g.events.length = 0;
  };
  /** 다 모을 때까지 눌렀다가 놓고, 터질 때까지 기다린다. */
  const flash = (): void => {
    const from = g.count('hit');
    g.run(1.2, () => ({ charge: true }), () => battle.hero.ready);
    g.run(1.2, () => ({}), () => g.count('hit') > from);
  };
  const of = <T extends BattleEvent['type']>(type: T): Extract<BattleEvent, { type: T }>[] => g.events.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);
  /** 규칙 안의 시간으로 seconds가 지나거나 until이 참이 될 때까지, 걸음마다 멈춰 본다. 흐른 시간을 돌려준다. */
  const walk = (seconds: number, intent: () => Partial<Intent>, until: () => boolean = () => false, fps = 60): number => {
    const from = battle.time;
    let done = false;
    while (!done && battle.time - from < seconds) battle.play(1 / fps, { ...IDLE, ...intent() }, () => (done = until()));
    return battle.time - from;
  };
  return { ...g, post, fell, gasp, recover, strip, flash, of, walk };
}
export type Hunt = ReturnType<typeof meet>;

/** 1초에 일곱 번쯤 칼만 누르는 손. */
export const mash = (t: number): Partial<Intent> => ({ slash: Math.floor(t * 60) % 8 === 0 });
