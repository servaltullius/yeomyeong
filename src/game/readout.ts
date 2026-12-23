// 싸우는 동안 화면이 알려야 할 것을 규칙에서 뽑는다. 어디에 어떤 모양으로 보일지는 hud.ts가 정한다.
import type { Vector3 } from 'three';
import { LORE } from '../lore';
import { LINES, type TearSlot } from '../parts/catalog';
import { name, worth, type Part } from '../parts/part';
import { CANNONS, GUNS, PODS, SEAT } from './arms';
import type { Battle } from './battle';
import { GRAFT } from './drops';
import type { Mount } from './events';

export type Arm = Mount | 'blade';
/** 무기마다 쏘는 손. */
export const HANDS: Readonly<Record<Arm, string>> = { gun: '좌클릭', blade: '우클릭', pod: 'Q', cannon: 'E' };

/** 규칙 속의 내구 1을 화면에서는 AP 100으로 적는다. 스친 것과 크게 맞은 것이 자릿수로 갈린다. */
export const AP = 100;
/** 내구가 이 비율 밑이면 급하다. */
export const LOW = 0.35;
/** 쌓인 충격이 이만큼이면 곧 자세가 무너진다. */
const TENSE = 68;
/** 날아오는 것을 이만큼(초) 남았을 때부터 알리고, 이만큼 남으면 피할 때다. */
const SOON = 2.6;
export const CLOSE = 0.55;

/** 실은 무기의 이름. 무기의 수치는 arms.ts에, 이름은 이름표에 있다. */
const WEAPON: ReadonlyMap<object, string> = new Map(LINES.flatMap((l): [object, string][] => [[GUNS[l], LORE.weapons.gun[l].name], [PODS[l], LORE.weapons.pod[l].name], [CANNONS[l], LORE.weapons.cannon[l].name]]));

export interface ArmState {
  readonly name: string;
  /** 유물이면 제 이름과 빛깔로 적는다. */
  readonly relic: boolean;
  /** 남은 탄과 가득 찬 탄. 탄을 세지 않는 무기는 없다. */
  readonly rounds: readonly [left: number, full: number] | null;
  /** 한 번에 나가는 구체의 수. 구체를 쏘는 무기가 아니면 0이다. */
  readonly volley: number;
  /** 다시 쓸 수 있을 때까지 찬 정도(0~1). */
  readonly ready: number;
  readonly firing: boolean;
}

/** 무기 하나의 지금. 싸우다 부품을 박으면 이름과 탄이 곧바로 바뀐다. */
export function armed(battle: Battle, arm: Arm): ArmState {
  const { rack, worn } = battle;
  const ready = battle.readiness(arm);
  if (arm === 'blade') {
    const { blade } = worn;
    const relic = blade.grade === 'proto';
    return { name: relic ? name(blade) : LORE.blades[blade.line], relic, rounds: null, volley: 0, ready, firing: false };
  }
  const part = worn[SEAT[arm]];
  return {
    name: WEAPON.get(rack[arm])!,
    relic: part.grade === 'proto',
    rounds: arm === 'gun' && !rack.reloading ? [rack.left, rack.gun.mag] : null,
    volley: arm === 'pod' ? rack.pod.count : 0,
    ready,
    firing: arm === 'pod' && rack.queued > 0,
  };
}

export interface Vitals {
  readonly left: number;
  /** 남은 내구와, 하얗게 바래 아직 되찾을 수 있는 내구(0~1). */
  readonly share: number;
  readonly pale: number;
  readonly low: boolean;
  readonly kits: number;
  readonly energy: number;
  readonly dry: boolean;
  readonly strain: number;
  readonly tense: boolean;
  readonly shaken: boolean;
}

export function vitals({ hero, energy, heroShaken: shaken }: Battle): Vitals {
  const share = hero.hp / hero.max;
  return {
    left: Math.ceil(hero.hp * AP), share, pale: Math.min(hero.pale / hero.max, 1 - share), low: share < LOW, kits: hero.kits,
    energy: energy.left / energy.full, dry: energy.dry,
    strain: shaken ? 1 : Math.min(hero.strain / 100, 1), tense: hero.strain > TENSE, shaken,
  };
}

/** 날아오는 것. 이름을 아는 것만 알린다. */
export function incoming({ inbound }: Battle): { name: string; near: number; close: boolean } | null {
  const called = inbound && inbound.left < SOON ? LORE.inbound[inbound.kind] : undefined;
  return inbound && called ? { name: called, near: 1 - inbound.left / SOON, close: inbound.left < CLOSE } : null;
}

/** 지금 선 쪽에서 가를 수 있는 이음매. */
export interface Opening {
  readonly slot: TearSlot;
  /** 가를 수 있나. 아니면 곧 무너질 상대의 그 자리가 어렴풋이 비칠 뿐이다. */
  readonly lit: boolean;
  /** 간 금(0~1). 다 가면 깨진 채로 떨어진다. */
  readonly crack: number;
  /** 뜯기면 상대가 잃는 공격. */
  readonly loses: string;
}

export function opening({ seam, cracks, kind }: Battle): Opening | null {
  const { slot, lit } = seam;
  return slot && { slot, lit, crack: Math.min(cracks[slot], 1), loses: LORE.losses[kind][slot] };
}

/** 땅에 떨어져 있어 지금 박을 수 있는 부품. */
export interface Offer {
  readonly part: Part;
  readonly at: Vector3;
  /** F를 누르면 박히는 거리인가. */
  readonly near: boolean;
  /** 누른 정도(0~1)와, 지금 누르고 있나. */
  readonly full: number;
  readonly on: boolean;
  /** 지금 단 것보다 좋은가. */
  readonly better: boolean;
}

/** 떨어진 것들. 손이 닿는 것 하나만 near다. */
export function offers(battle: Battle): Offer[] {
  const { drops, hero, worn, handy } = battle;
  if (hero.mode === 'down') return [];
  return drops.list.filter((d) => d.age >= d.flight).map((d) => {
    const held = hero.graft?.id === d.part.id ? hero.graft : null;
    return { part: d.part, at: d.at, near: d === handy, full: held ? Math.min(Math.max(held.t, 0) / GRAFT.seconds, 1) : 0, on: held?.on === true, better: worth(d.part) > worth(worn[d.part.slot]) };
  });
}
