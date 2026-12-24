// 상대마다 다른 것을 한자리에 적는다. 전투 규칙(battle.ts)은 이 표만 보고 싸운다.
import { AFTER_ATTACKS, AFTER_COIL, AFTER_DROP, AFTER_FALL, AFTER_IGNITE, AFTER_STAGGER, GLIDE } from '../mech/afterMotions';
import { MAUL } from '../mech/foe';
import { FOE_ATTACKS, FOE_COIL, FOE_DROP, FOE_FALL, FOE_HOVER, FOE_IGNITE, FOE_STAGGER, FOE_STAND, FOE_WALK, FOE_WARD, type AfterMove, type FoeAttack, type FoeMove, type MuteMove, type Volley } from '../mech/foeMotions';
import { GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, muzzleOf, podCell } from '../mech/mounts';
import { BLADE } from '../mech/hero';
import type { Clip, Pose } from '../mech/pose';
import type { Line, TearSlot } from '../parts/catalog';
import { WONT, type Habit, type Habits } from './habits';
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
  /** 여명이 상대의 정면에서 얼마나 돌아가 있나(도). 등 뒤가 180이다. */
  flank: number;
  /** 여명이 되풀이하는 버릇. */
  habits: Readonly<Pick<Habits, Habit>>;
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

/** 앞을 막고 밀고 오는 자세. 쏘는 여명에게 가끔, 쏘기만 하는 여명에게는 늘 쓴다. */
export interface Ward {
  /** 이 자리를 뜯기면 막지 못한다. */
  needs: TearSlot;
  pose: Pose;
  speed: number;
  turn: number;
  /** 가장 오래 막는 시간과, 막기 시작해서 다시 막을 때까지(초). */
  seconds: number;
  cool: number;
  /** 버릇이 들지 않았어도 쏘는 여명 앞에서 막고 나설 확률. */
  odds: number;
  /** 정면에서 이만큼(도) 안에서 온 것만 막는다. */
  arc: number;
  /** 막은 것의 피해와 충격에 곱한다. */
  leak: number;
  /** 막기 시작하는 거리와, 막던 것을 풀고 덤비는 거리(m). */
  from: readonly [number, number];
  until: number;
  /** 무거운 한 발에 걷히면 이만큼(초) 비틀거린다. */
  opened: number;
  /** 막던 것을 풀면서 곧바로 덤비는 공격과, 그것을 고르는 거리(m). */
  then: readonly (readonly [move: FoeMove, near: number, far: number])[];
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
  /** 무너질 때와 쓰러질 때 무릎이 땅을 찍는 때(동작이 시작된 뒤 초). */
  knees: { stagger: number; fall: number };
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
  ward?: Ward;
  /** 힘을 푼 뒤 내구가 이 비율 아래로 깎이면 한 판에 한 번 거는 마지막 승부. */
  gambit: { below: number; move: FoeMove };
  /** 한 번 덤벼서 이어 칠 수 있는 수와 이을 확률. [처음, 힘을 다 푼 뒤] */
  chain: { links: readonly [number, number]; odds: readonly [number, number] };
  /** 때리기 직전에 멈칫하는 확률과 시간. 서둘러 피하는 버릇이 들었으면 rash의 확률을 쓴다. */
  stall?: { odds: number; rash: number; seconds: readonly [number, number] };
  /** 승부수를 던지기 전에 온 힘을 모으는 웅크림. */
  coil: Partial<Pose>;
  choose(see: Sight): FoeMove | null;
  /** 앞의 공격이 빗나간 여명에게 무엇을 이을까. last가 앞의 공격이다. 거두려면 null이다. */
  follow(see: Sight): FoeMove | null;
  /** 온 힘을 실을 공격. 지금 닿을 것이 없으면 null이다. single이면 한 번에 끝나는 것만 고른다. */
  dare(see: Sight, single: boolean): FoeMove | null;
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
function choice<T extends FoeMove>(from: readonly (readonly [T, number])[], { last, armed, random }: Pick<Sight, 'last' | 'armed' | 'random'>): T | null {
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

/** 퍼올리며 따라 솟구칠 수 있는 높이(m). */
const HOIST = 34;
/** 넓게 휩쓰는 쪽. 한쪽으로만 도는 여명은 마주 오는 쪽에서 쓸어 막는다. */
const broad = (whirl: number): 'sweep' | 'backhand' => (whirl > WONT ? 'backhand' : 'sweep');

const MUTE: FoeSpec = {
  hull: 7100,
  guard: [225, 45, 360],
  stand: FOE_STAND,
  attacks: FOE_ATTACKS,
  stagger: FOE_STAGGER,
  fall: FOE_FALL,
  knees: { stagger: 0.44, fall: 0.75 },
  entry: { pose: FOE_DROP, from: 90, quakes: true },
  roam: { how: 'march', pose: FOE_WALK, walk: 11, ride: 34 },
  wild: { how: 'glide', pose: FOE_HOVER, keep: 30, speed: 24, soars: false },
  arms: [
    // 왼팔의 연발포. 팔이 뜯기면 쏘지 못한다
    { needs: 'arms', volley: { at: 0.4, round: { kind: 'slug', speed: 205, life: 0.8, damage: 1.3, impact: 3.4, girth: 0.4 }, count: 24, gap: 0.06, from: [{ bone: 'foreL', at: MUTE_GUN_MUZZLE }], spread: 0.02, lead: 0.72 }, cool: [2.4, 4], range: [14, 140] },
    { needs: 'back', volley: { at: 0.75, round: { kind: 'shell', speed: 150, life: 1.6, damage: 19, impact: 52, girth: 1, blast: 7 }, count: 1, gap: 0, from: [{ bone: 'chest', at: muzzleOf(MUTE_CANNON) }], spread: 0, lead: 0.8 }, cool: [4.5, 7], range: [14, 170], raged: true },
  ],
  ignite: { below: 0.5, clip: FOE_IGNITE },
  coil: FOE_COIL,
  rest: [0.35, 1.1],
  brake: 7,
  gait: 1.75,
  weapon: { base: 3, tip: MAUL.tip, reach: MAUL.radius * 0.8, head: (MAUL.base + MAUL.tip) / 2 },
  ward: {
    needs: 'arms', pose: FOE_WARD, speed: 30, turn: 3, seconds: 2.8, cool: 10, odds: 0.25, arc: 62, leak: 0.25, from: [24, 95], until: 17, opened: 1.1,
    then: [['slam', 0, 15], ['sweep', 0, 15], ['heave', 0, 26], ['rush', 17, 85], ['leap', 24, 95]],
  },
  gambit: { below: 0.3, move: 'verdict' },
  chain: { links: [2, 3], odds: [0.75, 0.9] },
  stall: { odds: 0.16, rash: 0.7, seconds: [0.28, 0.5] },
  choose(see) {
    const { distance: d, above, facing, lost, last, raged, since, random, armed, torn, waited, walled, open, loft, held, habits } = see;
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
    if (high) return choice<MuteMove>([['leap', d < 100 ? 3 : 0], ['heave', d < 32 && above < HOIST ? 4 : 0], ['swarm', leaps && d < 100 ? 1.4 : 2], ['hurl', hurl]], see);
    // 벽에 대고 되풀이하지 않는다. 한 번 덤볐으면 돌아서 간다
    if (walled && d >= 15 && waited < APPROACH) return null;
    // 쏠 수 있으면 쏜 다음에, 없으면 뛴 다음에 다가온다
    if (d > 62 && last === (racks ? 'swarm' : 'leap') && waited < APPROACH) return null;
    // 모은 칼을 쥐고 기다리면 걸어 들어가지 않는다. 발밑을 흔들거나 하늘에서 몬다
    if (habits.coiled > WONT && d < 48 && !walled) {
      const shake = choice<MuteMove>([['stomp', d < 40 ? 3 : 0], ['swarm', d >= 15 ? 2 : 0], ['leap', 1]], see);
      if (shake) return shake;
    }
    if (d > 62) return choice<MuteMove>([['swarm', 2], ['leap', racks ? 0.8 : 2], ['rush', leaps || d > FAR_RUSH ? 0 : 4], ['hurl', hurl]], see);
    // 장갑을 다 잃어 가벼워지면 좌우로 휘두르며 밀고 들어온다
    const wild = torn >= SEAM.bare && d < 30 ? 4 : 0;
    if (d >= 15) return choice<MuteMove>([['rush', 4], ['swarm', 2.4], ['leap', raged ? 3.4 : 2], ['flail', wild], ['hurl', hurl]], see);
    // 둘레를 빙빙 돌아 정면을 주지 않으면, 겨누면서 넓게 휩쓸거나 발밑을 흔든다
    if (lost) return armed('stomp') && last !== 'stomp' && random() < 0.45 ? 'stomp' : broad(habits.whirl);
    return choice<MuteMove>([['slam', 3], [broad(habits.whirl), 3], ['stomp', 0.7], ['flail', wild], ['rush', armed('slam') ? 0 : 2], ['hurl', armed('slam') ? 0 : hurl / 2]], see);
  },
  follow({ distance: d, above, last, flank, torn, armed, walled, random, habits }) {
    const go = (from: readonly (readonly [MuteMove, number])[]): MuteMove | null => choice(from.filter(([move]) => move !== last), { last, armed, random });
    // 높은 데의 여명에게 던지는 것밖에 남지 않았으면 잇달아 던진다
    if (last === 'hurl' && above > ALOFT && !armed('leap')) return 'hurl';
    if (walled) return null;
    // 떠 있으면 퍼올리거나 뛰어올라 끌어내린다
    if (above > ALOFT) return go([['heave', d < 32 && above < HOIST ? 4 : 0], ['leap', d < 70 ? 2 : 0], ['swarm', last === 'leap' ? 1.5 : 0]]);
    if (last === 'swarm' || last === 'hurl') return go([['rush', d > 20 && d < 78 ? 3 : 0], ['leap', d > 20 && d < 78 ? 2 : 0], ['flail', torn >= SEAM.bare && d < 24 ? 3 : 0]]);
    // 멀찍이 달아난 것은 파동과 유도탄을 먼저 보내거나 몸으로 쫓는다
    if (d > 26) return d < 60 ? go([['rush', 3], ['stomp', d < 44 ? 2 : 0], ['swarm', 1.4]]) : null;
    if (flank > 100) return go([['stomp', 3], [broad(habits.whirl), 2]]);
    // 제자리에서 휘두르는 것은 닿을 만큼 가까울 때만 잇는다
    const near = d < 15 ? 1 : 0;
    switch (last) {
      case 'slam': return go([['heave', 3], ['backhand', 1]]);
      case 'sweep': return go([['backhand', 3], ['stomp', 1]]);
      case 'backhand': return go([['slam', 3 * near], ['sweep', near], ['heave', 1.5]]);
      case 'heave': return go([['slam', 4 * near], ['backhand', 1], ['stomp', 1]]);
      case 'rush': return go([['sweep', 2 * near], ['backhand', 2], ['stomp', 1]]);
      case 'leap': return go([['heave', 2], ['backhand', 2]]);
      case 'stomp': return go([['sweep', 2 * near], ['slam', 2 * near], ['heave', 2]]);
      default: return null;
    }
  },
  dare(see) {
    const { distance: d, above, facing, walled } = see;
    if (!facing || walled) return null;
    if (above > ALOFT) return d < 100 ? choice<MuteMove>([['leap', 1]], see) : null;
    if (d < 13) return choice<MuteMove>([['slam', 3], ['sweep', 2]], see);
    return d < FAR_RUSH ? choice<MuteMove>([['rush', 2], ['leap', 3]], see) : null;
  },
};

type Odds = readonly (readonly [AfterMove, number])[];
const NEAR: Odds = [['twin', 3], ['wheel', 3], ['dive', 2.5], ['lance', 2.5]];
const MIDDLE: Odds = [['lance', 3.4], ['dive', 2.4], ['crescent', 3], ['twin', 2]];
/** 떠 있는 상대에게는 땅을 찍는 공격을 하지 않는다. */
const SKY: Odds = [['lance', 3], ['twin', 3], ['crescent', 2.6]];

const AFTER: FoeSpec = {
  hull: 6500,
  guard: [195, 42, 320],
  stand: GLIDE,
  attacks: AFTER_ATTACKS,
  stagger: AFTER_STAGGER,
  fall: AFTER_FALL,
  knees: { stagger: 0.46, fall: 0.85 },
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
  gambit: { below: 0.3, move: 'requiem' },
  chain: { links: [3, 4], odds: [0.82, 0.94] },
  coil: AFTER_COIL,
  choose(see) {
    const { distance: d, above, facing, last, raged, since, armed, waited, walled, torn, habits } = see;
    // 바로 머리 위에 뜬 것은 정면에 둘 수 없다. 겨누지 못해도 솟아 찌른다
    if (!facing && !(above > ALOFT && d < 14)) return null;
    if (raged && since >= 3 && d < 60 && armed('storm')) return 'storm';
    if (walled && waited < APPROACH) return null;
    // 멀면 칼바람을 날리고, 방금 날렸거나 날려 보낼 것이 없으면 꿰뚫으며 다가간다
    if (d > 58) return armed('crescent') && last !== 'crescent' ? 'crescent' : last === 'lance' && waited < APPROACH ? null : 'lance';
    // 솟지 못하게 된 몸으로는 뛰어올라 꿰뚫는 것만 하늘에 닿는다
    const sky = armed('dive') ? SKY : SKY.filter(([m]) => m !== 'twin');
    if (above > ALOFT) return choice(sky, see);
    // 서둘러 피하거나 모은 칼을 쥐고 기다리는 여명은 거짓 베기로 먼저 쓰게 만든다. 칼만 남으면 자리를 옮겨 가며 찌른다
    const lie = 1.6 + (habits.rash > WONT ? 5 : 0) + (habits.coiled > WONT ? 6 : 0);
    return choice<AfterMove>([...(d > 24 ? MIDDLE : NEAR), ['feint', lie], ['needle', torn >= SEAM.bare ? 8 : 0]], see);
  },
  follow({ distance: d, above, last, armed, walled, random }) {
    const go = (from: Odds): AfterMove | null => choice(from.filter(([move]) => move !== last), { last, armed, random });
    if (last === 'feint') return go(above > ALOFT ? [['lance', 3], ['twin', armed('dive') ? 2 : 0]] : d > 26 ? [['lance', 3], ['dive', 2]] : [['twin', 3], ['spin', 2], ['lance', 2], ['dive', 2]]);
    if (walled || d > 62) return null;
    if (above > ALOFT) return go([['lance', 3], ['twin', armed('dive') ? 2 : 0], ['crescent', last === 'lance' ? 2 : 0]]);
    switch (last) {
      // 제 칼바람의 뒤를 따라 들어온다
      case 'crescent': return go([['lance', 3], ['dive', 2]]);
      case 'lance': return go(d < 26 ? [['spin', 4], ['twin', 1]] : [['feint', 2], ['dive', 1]]);
      case 'twin': return go(d < 26 ? [['spin', 3], ['dive', 1.5], ['feint', 1]] : [['lance', 3], ['feint', 1]]);
      case 'spin': return go([['dive', 2], ['lance', 2], ['feint', 1.5]]);
      case 'dive': return go(d < 26 ? [['spin', 3], ['feint', 1]] : [['lance', 2]]);
      default: return null;
    }
  },
  dare(see, single) {
    const { distance: d, above, facing, last, raged, armed, walled } = see;
    if (!facing || walled) return null;
    if (!single && raged && last !== 'storm' && d < 40 && armed('storm')) return 'storm';
    return d < 58 ? choice<AfterMove>([['lance', 3], ['dive', above > ALOFT ? 0 : 2], ['wheel', single || above > ALOFT || d > 24 ? 0 : 2]], see) : null;
  },
};

export const FOE: Readonly<Record<FoeKind, FoeSpec>> = { mute: MUTE, after: AFTER };
