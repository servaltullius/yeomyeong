// 상대마다 다른 것을 한자리에 적는다. 전투 규칙(battle.ts)은 이 표만 보고 싸운다.
import { AFTER_ATTACKS, AFTER_DROP, AFTER_FALL, AFTER_IGNITE, AFTER_STAGGER, GLIDE } from '../mech/afterMotions';
import { MAUL } from '../mech/foe';
import { FOE_ATTACKS, FOE_DROP, FOE_FALL, FOE_HOVER, FOE_IGNITE, FOE_STAGGER, FOE_STAND, FOE_WALK, type AfterMove, type FoeAttack, type FoeMove, type MuteMove, type Volley } from '../mech/foeMotions';
import { GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, muzzleOf, podCell } from '../mech/mounts';
import { BLADE } from '../mech/hero';
import type { Clip, Pose } from '../mech/pose';
import type { Line, TearSlot } from '../parts/catalog';
import { SEAM } from './seams';
import type { FoeKind } from './tune';

/** 다음 공격을 고를 때 보는 것. */
export interface Sight {
  distance: number;
  /** 상대가 떠 있는 높이. */
  above: number;
  /** 정면에 두었나. */
  facing: boolean;
  /** 상대가 옆으로 돌아 정면에 두지 못한 지 오래됐나. */
  lost: boolean;
  last: FoeMove | null;
  /** 절반 아래로 깎여 힘을 다 풀었나. */
  raged: boolean;
  /** 가장 큰 공격을 한 뒤로 몇 번 공격했나. */
  since: number;
  random: () => number;
  /** 이 공격에 쓸 것이 아직 몸에 붙어 있나. */
  armed: (move: FoeMove) => boolean;
  /** 뜯긴 자리의 수. */
  torn: number;
  /** 지난 공격을 거두고 다가온 시간(초). */
  waited: number;
  /** 사이가 막혀 돌아가는 중인가. */
  walled: boolean;
  /** 쳐 날린 황동이 벽에 걸리지 않고 여명에게 닿나. */
  open: () => boolean;
  /** 곧장은 막혔어도 하늘로 넘겨 던지면 닿나. */
  loft: () => boolean;
  /** 여명을 맞힐 자리를 잡고 멈춰 섰나. 기다려도 더 다가가지 않는다. */
  held: boolean;
}

interface Slip {
  /** 이 안에서 칼을 휘두르면 흘려 피한다. */
  range: number;
  speed: number;
  seconds: number;
  /** 다시 흘릴 수 있을 때까지. */
  cool: number;
  /** 피한 다음의 되받아치기. */
  then: FoeMove;
}

/** 움직이면서 쏘는 무기. 큰 공격과 따로 식고, 몸을 멈추지 않는다. */
export interface SideArm {
  /** 이 자리를 뜯기면 쏘지 못한다. */
  needs: TearSlot;
  volley: Volley;
  cool: readonly [number, number];
  /** 이 거리 안에서만 쏜다. */
  range: readonly [number, number];
  /** 힘을 다 푼 뒤에만 쓴다. */
  raged?: true;
}

/** 싸우는 동안 몸을 두는 법. march는 걷고 멀면 분사로 미끄러져 온다. glide는 떠서 둘레를 돈다. */
export type Roam =
  | { how: 'march'; pose: Partial<Pose>; walk: number; ride: number }
  | { how: 'glide'; pose: Pose; keep: number; speed: number; /** 상대를 따라 떠오르나. */ soars: boolean };

export interface FoeSpec {
  /** 내구. 버티는 힘은 [처음, 무너질 때마다 느는 양, 끝]이다. */
  hull: number;
  guard: readonly [number, number, number];
  stand: Pose;
  attacks: Readonly<Partial<Record<FoeMove, FoeAttack>>>;
  stagger: Clip;
  fall: Clip;
  /** 하늘에서 내려오는 모습. quakes면 떨어져 땅을 부수고, 아니면 소리 없이 내려선다. */
  entry: { pose: Pose; from: number; quakes: boolean };
  roam: Roam;
  /** 힘을 다 푼 뒤의 움직임. 없으면 그대로다. */
  wild?: Roam;
  arms: readonly SideArm[];
  /** 팔에 다른 계열의 것을 달았으면 그 계열의 포를 쏜다. */
  guns?: Readonly<Partial<Record<Line, SideArm>>>;
  /** 공격한 다음 쉬는 시간의 범위. */
  rest: readonly [number, number];
  /** 파고든 뒤 멈춰 서는 세기. */
  brake: number;
  gait: number;
  /** 무기의 밑동과 끝, 맞은 것으로 치는 굵기, 땅을 찍는 곳. */
  weapon: { base: number; tip: number; reach: number; head: number };
  slip?: Slip;
  /** 내구가 이 비율 아래로 깎이면 한 번 힘을 푼다. */
  ignite?: { below: number; clip: Clip };
  choose(see: Sight): FoeMove | null;
}

/** 여러 가지에서 하나를 뽑는다. */
function pick<T>(from: readonly (readonly [T, number])[], random: () => number): T {
  let left = random() * from.reduce((n, [, w]) => n + w, 0);
  for (const [t, w] of from) {
    left -= w;
    if (left < 0) return t;
  }
  return from[from.length - 1]![0];
}

/** 아직 할 수 있는 공격 가운데 하나를 고른다. 같은 것을 잇달아 하지 않되, 그것밖에 남지 않았으면 또 한다. */
function choice<T extends FoeMove>(from: readonly (readonly [T, number])[], { last, armed, random }: Sight): T | null {
  const left = from.filter(([m, w]) => w > 0 && armed(m));
  const fresh = left.filter(([m]) => m !== last);
  const list = fresh.length > 0 ? fresh : left;
  return list.length > 0 ? pick(list, random) : null;
}

/**
 * 멀리서 덤빈 상대가 멀리서 또 덤비기까지, 벽 너머에서 덤빈 상대가 또 덤비기까지 이만큼(초)은 다가온다.
 * 다가오지 않고 되풀이하면 벽이나 지붕에 기대거나 떨어져서 쏘기만 하는 여명에게 끝내 닿지 못한다.
 */
const APPROACH = 3;
/** 여명이 이보다 높이(m) 있으면 떠 있거나 지붕 위에 선 것으로 본다. */
export const ALOFT = 9;
/** 황동을 쳐 날린 묵언은 이만큼(m)보다 멀면 다가온다. */
const HURL_NEAR = 30;
/** 쳐 낸 황동이 몸을 떠나는 자리(m). 옆, 높이, 앞이다. 몸은 트인 데 있어도 이 자리는 벽 모서리에 가릴 수 있다. */
export const HURL_FROM = [5.4, 9, 2] as const;
/** 뛰지 못하면 이만큼(m) 떨어진 데서부터 달려든다. */
const FAR_RUSH = 84;

const MUTE: FoeSpec = {
  hull: 7600,
  guard: [190, 45, 340],
  stand: FOE_STAND,
  attacks: FOE_ATTACKS,
  stagger: FOE_STAGGER,
  fall: FOE_FALL,
  entry: { pose: FOE_DROP, from: 90, quakes: true },
  roam: { how: 'march', pose: FOE_WALK, walk: 11, ride: 34 },
  wild: { how: 'glide', pose: FOE_HOVER, keep: 30, speed: 24, soars: false },
  arms: [
    // 왼팔의 연발포. 팔이 뜯기면 쏘지 못한다
    { needs: 'arms', volley: { at: 0.4, round: { kind: 'slug', speed: 205, life: 0.8, damage: 1.3, impact: 3.4, girth: 0.4 }, count: 24, gap: 0.06, from: [{ bone: 'foreL', at: MUTE_GUN_MUZZLE }], spread: 0.02, lead: 0.72 }, cool: [2.4, 4], range: [14, 140] },
    { needs: 'back', volley: { at: 0.75, round: { kind: 'shell', speed: 150, life: 1.6, damage: 19, impact: 52, girth: 1, blast: 7 }, count: 1, gap: 0, from: [{ bone: 'chest', at: muzzleOf(MUTE_CANNON) }], spread: 0, lead: 0.8 }, cool: [4.5, 7], range: [14, 170], raged: true },
  ],
  ignite: { below: 0.5, clip: FOE_IGNITE },
  rest: [0.35, 1.1],
  brake: 7,
  gait: 1.75,
  weapon: { base: 3, tip: MAUL.tip, reach: MAUL.radius * 0.8, head: (MAUL.base + MAUL.tip) / 2 },
  choose(see) {
    const { distance: d, above, facing, lost, last, raged, since, random, armed, torn, waited, walled, open, loft, held } = see;
    if (!(facing || lost)) return null;
    if (raged && since >= 4 && d < 95 && armed('hush')) return 'hush';
    const [racks, leaps] = [armed('swarm'), armed('leap')];
    // 뛰지도 쏘지도 못하게 되거나 맨몸이 되면 제 몸에서 떨어진 황동을 쳐 날린다
    // 던진 것이 벽에 걸릴 자리에서는 던지기 전에 먼저 다가온다. 지붕 위의 여명에게는 다가갈수록 더 가리므로 바로 넘겨 던지고,
    // 벽 밑이나 다리 밑이라 넘길 길도 없으면 자리를 옮기는 동안 기다린다. 그래도 APPROACH가 지나면 던진다
    const [blocked, high] = [!open(), above > ALOFT];
    const again = last === 'hurl' && !held && d > HURL_NEAR;
    const nears = waited < APPROACH && (again || (blocked && !(high && loft())));
    const hurl = ((racks || leaps) && torn < SEAM.bare) || nears ? 0 : 1.6;
    // 떠 있는 상대는 뛰어올라 끌어내리거나 유도탄으로 몬다. 뛰어서 닿지 못할 만큼 멀면 쏜 다음에 다가온다
    if (high && d > 62 && last === 'swarm' && waited < APPROACH) return null;
    if (high) return leaps && d < 100 && (last !== 'leap' || random() < 0.35) ? 'leap' : choice<MuteMove>([['swarm', 2], ['hurl', hurl]], see);
    // 벽에 대고 되풀이하지 않는다. 한 번 덤볐으면 돌아서 간다
    if (walled && d >= 15 && waited < APPROACH) return null;
    // 쏠 수 있으면 쏜 다음에, 없으면 뛴 다음에 다가온다
    if (d > 62 && last === (racks ? 'swarm' : 'leap') && waited < APPROACH) return null;
    if (d > 62) return choice<MuteMove>([['swarm', 2], ['leap', racks ? 0.8 : 2], ['rush', leaps || d > FAR_RUSH ? 0 : 4], ['hurl', hurl]], see);
    if (d >= 15) return choice<MuteMove>([['rush', 4], ['swarm', 2.4], ['leap', raged ? 3.4 : 2], ['hurl', hurl]], see);
    // 둘레를 빙빙 돌아 정면을 주지 않으면, 겨누면서 넓게 휩쓴다
    if (lost) return 'sweep';
    if (!armed('slam')) return choice<MuteMove>([['sweep', 3], ['rush', 2], ['hurl', hurl / 2]], see);
    const move: MuteMove = random() < 0.5 ? 'slam' : 'sweep';
    if (move !== last || random() >= 0.6) return move;
    return move === 'slam' ? 'sweep' : 'slam';
  },
};

const NEAR: readonly (readonly [AfterMove, number])[] = [['twin', 3], ['wheel', 3], ['dive', 2.5], ['lance', 2.5]];
const MIDDLE: readonly (readonly [AfterMove, number])[] = [['lance', 3.4], ['dive', 2.4], ['crescent', 3], ['twin', 2]];
/** 떠 있는 상대에게는 땅을 찍는 공격을 하지 않는다. */
const SKY: readonly (readonly [AfterMove, number])[] = [['lance', 3], ['twin', 3], ['crescent', 2.6]];

const AFTER: FoeSpec = {
  hull: 6900,
  guard: [165, 40, 300],
  stand: GLIDE,
  attacks: AFTER_ATTACKS,
  stagger: AFTER_STAGGER,
  fall: AFTER_FALL,
  entry: { pose: AFTER_DROP, from: 62, quakes: false },
  roam: { how: 'glide', pose: GLIDE, keep: 34, speed: 27, soars: true },
  arms: [
    { needs: 'arms', volley: { at: 0.25, round: { kind: 'bolt', speed: 250, life: 0.7, damage: 4, impact: 9, girth: 0.5 }, count: 3, gap: 0.11, from: [{ bone: 'foreL', at: GUN_MUZZLE }], spread: 0.008, lead: 0.8 }, cool: [1.5, 2.7], range: [14, 150] },
    { needs: 'shoulders', volley: { at: 0.3, round: { kind: 'missile', speed: 48, life: 4.4, damage: 5, impact: 10, girth: 0.7, blast: 2.4, home: { wait: 0.3, turn: 2.1, accel: 75, top: 84 } }, count: 6, gap: 0.07, from: Array.from({ length: 6 }, (_, i) => ({ bone: 'chest' as const, at: podCell(16, i * 2 + 1), out: [0.35, 1, -0.2] as const })), spread: 0.3, lead: 0 }, cool: [6, 9.5], range: [28, 160] },
  ],
  guns: {
    dawn: { needs: 'arms', volley: { at: 0.3, round: { kind: 'slug', speed: 215, life: 0.8, damage: 1.2, impact: 2.8, girth: 0.4 }, count: 10, gap: 0.075, from: [{ bone: 'foreL', at: GUN_MUZZLE }], spread: 0.014, lead: 0.75 }, cool: [1.5, 2.7], range: [14, 150] },
  },
  rest: [0.45, 1.0],
  brake: 15,
  gait: 1,
  weapon: { base: BLADE.base, tip: BLADE.tip, reach: 0.7, head: BLADE.tip * 0.75 },
  slip: { range: 21, speed: 72, seconds: 0.26, cool: 3.4, then: 'riposte' },
  ignite: { below: 0.5, clip: AFTER_IGNITE },
  choose(see) {
    const { distance: d, above, facing, last, raged, since, armed, waited, walled } = see;
    // 바로 머리 위에 뜬 것은 정면에 둘 수 없다. 겨누지 못해도 솟아 찌른다
    if (!facing && !(above > ALOFT && d < 14)) return null;
    if (raged && since >= 3 && d < 60 && armed('storm')) return 'storm';
    if (walled && waited < APPROACH) return null;
    // 멀면 칼바람을 날리고, 날려 보낼 것이 없으면 꿰뚫으며 다가간다
    if (d > 58) return armed('crescent') ? (last === 'crescent' ? null : 'crescent') : last === 'lance' && waited < APPROACH ? null : 'lance';
    // 솟지 못하게 된 몸으로는 뛰어올라 꿰뚫는 것만 하늘에 닿는다
    const sky = armed('dive') ? SKY : SKY.filter(([m]) => m !== 'twin');
    return choice(above > ALOFT ? sky : d > 24 ? MIDDLE : NEAR, see);
  },
};

export const FOE: Readonly<Record<FoeKind, FoeSpec>> = { mute: MUTE, after: AFTER };
