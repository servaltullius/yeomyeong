// 싸우는 동안 화면이 알려야 할 것을 규칙에서 뽑는다. 어디에 어떤 모양으로 보일지는 hud.ts가 정한다.
import type { Vector3 } from 'three';
import { tr } from '../core/tongue';
import { LORE } from '../lore';
import type { FoeMove } from '../mech/foeMotions';
import { ENEMY, LINES, type TearSlot } from '../parts/catalog';
import { name, worth, type Part } from '../parts/part';
import { CANNONS, GUNS, PODS, SEAT } from './arms';
import { BRINK, TIMELY, type Battle } from './battle';
import { GRAFT } from './drops';
import type { Fatal, Fault, Mount } from './events';
import type { RoundKind } from './rounds';
import type { FoeKind } from './tune';

export type Arm = Mount | 'blade';
/** 무기마다 쏘는 손. */
export const HANDS: Readonly<Record<Arm, string>> = { gun: tr('좌클릭', 'L-click'), blade: tr('우클릭', 'R-click'), pod: 'Q', cannon: 'E' };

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
  /** 수리가 듣나. 다 썼거나 심장이 멎어 가는 동안에는 듣지 않는다. */
  readonly heals: boolean;
  readonly energy: number;
  readonly dry: boolean;
  readonly strain: number;
  readonly tense: boolean;
  readonly shaken: boolean;
  /** 심장이 멎을 때까지 남은 몫(0~1). 궁지가 아니면 0이다. */
  readonly brink: number;
}

export function vitals({ hero, energy, heroShaken: shaken }: Battle): Vitals {
  const share = hero.hp / hero.max;
  return {
    left: Math.ceil(hero.hp * AP), share, pale: Math.min(hero.pale / hero.max, 1 - share), low: share < LOW, kits: hero.kits, heals: hero.kits > 0 && hero.brink <= 0,
    energy: energy.left / energy.full, dry: energy.dry,
    strain: shaken ? 1 : Math.min(hero.strain / 100, 1), tense: hero.strain > TENSE, shaken, brink: hero.brink / BRINK.seconds,
  };
}

/** 알릴 만큼 크게 날아오는 것들. 쏟아지는 총알은 알리지 않는다. */
const HEAVY: ReadonlySet<RoundKind> = new Set<RoundKind>(['missile', 'torpedo', 'shell', 'crescent', 'scrap']);
/** 곧 닿을 것. */
export function incoming({ inbound }: Battle): { near: number; close: boolean; at: Vector3 } | null {
  return inbound && inbound.left < SOON && HEAVY.has(inbound.kind) ? { near: 1 - inbound.left / SOON, close: inbound.left < CLOSE, at: inbound.at } : null;
}

/** 온 힘을 실은 한 방. */
export interface Stake {
  /** 닿기까지 남은 시간(초). */
  readonly left: number;
  /** 지금 튀어야 하나. */
  readonly now: boolean;
  /** 참고 있나. 먼저 튀었으면 띠가 사라지고, 비켜도 상대가 무너지지 않는다. */
  readonly poised: boolean;
}
export function stake(battle: Battle): Stake | null {
  const left = battle.stake?.left;
  return left === undefined ? null : { left, now: left < TIMELY, poised: battle.poised };
}

const BLOWS: Readonly<Record<FoeMove, string>> = tr({
  slam: '내려찍기', sweep: '휩쓸기', rush: '돌진', leap: '도약', hush: '침묵', swarm: '떼지어 쏘기', hurl: '황동 던지기', heave: '퍼올리기', backhand: '되돌려 치기', stomp: '발구르기', flail: '마구 휘두르기', verdict: '마지막 승부',
  twin: '두 번 베기', wheel: '돌려 베기', lance: '찌르기', dive: '내리꽂기', riposte: '되받아치기', storm: '폭풍', crescent: '칼바람', feint: '거짓 베기', spin: '휘돌아 베기', needle: '잇달아 찌르기', requiem: '마지막 승부',
}, {
  slam: 'slam', sweep: 'sweep', rush: 'charge', leap: 'leap', hush: 'hush', swarm: 'sphere volley', hurl: 'brass throw', heave: 'upswing', backhand: 'backhand', stomp: 'stomp', flail: 'flailing', verdict: 'last gambit',
  twin: 'twin cut', wheel: 'wheeling cut', lance: 'thrust', dive: 'dive', riposte: 'riposte', storm: 'storm', crescent: 'blade wind', feint: 'feint', spin: 'spinning cut', needle: 'thrust flurry', requiem: 'last gambit',
});
const BITES: Readonly<Record<Exclude<Fatal, FoeMove | 'heart'>, string>> = tr({
  slug: '포탄', pellet: '산탄', bolt: '긴 화살', missile: LORE.seeker, torpedo: `큰 ${LORE.seeker}`, shell: '터지는 포', rail: '꿰뚫는 포', scrap: '쳐 날린 황동', ring: '땅을 타는 파동',
}, {
  slug: 'a shell', pellet: 'buckshot', bolt: 'a great bolt', missile: `a ${LORE.seeker.toLowerCase()}`, torpedo: `a great ${LORE.seeker.toLowerCase()}`, shell: 'a bursting shell', rail: 'a piercing shot', scrap: 'flung brass', ring: 'a shockwave in the ground',
});
/** 이보다 이르게 튄 것만 일렀다고 알린다(초). 그보다 가까우면 방향이 틀린 것이다. */
const HASTY = 0.05;

/** 맞은 까닭을 다음에 고칠 수 있게 한마디로. */
export function slip(fault: Fault): string {
  if (fault === 'dry') return tr('추진이 바닥났다', 'Out of thrust');
  const over = fault === null ? 0 : fault - TIMELY;
  return over > HASTY ? tr(`${over.toFixed(1)}초 일렀다`, `${over.toFixed(1)}s too early`) : tr('원이 닫힐 때 Shift', 'Shift as the ring closes');
}

/** 여명을 쓰러뜨린 것. 너무 일찍 튀었거나 튈 힘이 없어서 맞았으면 그것까지 알린다. */
export function blame(kind: FoeKind, by: Fatal, fault: Fault): string {
  if (by === 'heart') return tr('심장이 멎었다', 'The heart stopped');
  if (!(by in BLOWS)) {
    const bite = BITES[by as keyof typeof BITES];
    return tr(`${bite}에 쓰러졌다`, `Felled by ${bite}`);
  }
  const known = fault === 'dry' || (fault !== null && fault - TIMELY > HASTY);
  const [foe, blow] = [ENEMY[kind].name, BLOWS[by as FoeMove]];
  return `${tr(`${foe}의 ${blow}에 쓰러졌다`, `Felled by ${foe}'s ${blow}`)}${known ? `. ${slip(fault)}` : ''}`;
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
