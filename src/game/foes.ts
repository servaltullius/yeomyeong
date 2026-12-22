// 상대마다 다른 것을 한자리에 적는다. 전투 규칙(battle.ts)은 이 표만 보고 싸운다.
import { AFTER_ATTACKS, AFTER_DROP, AFTER_FALL, AFTER_IGNITE, AFTER_STAGGER, GLIDE } from '../mech/afterMotions';
import { MAUL } from '../mech/foe';
import { FOE_ATTACKS, FOE_DROP, FOE_FALL, FOE_HOVER, FOE_IGNITE, FOE_STAGGER, FOE_STAND, FOE_WALK, type AfterMove, type FoeAttack, type FoeMove, type MuteMove, type Volley } from '../mech/foeMotions';
import { GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, muzzleOf, podCell } from '../mech/mounts';
import { BLADE } from '../mech/hero';
import type { Clip, Pose } from '../mech/pose';
import type { BoneName } from '../mech/skeleton';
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
  /** 이 공격에 쓸 무기가 아직 남아 있나. */
  armed: (move: FoeMove) => boolean;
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
  /** 공격한 다음 쉬는 시간의 범위. */
  rest: readonly [number, number];
  /** 파고든 뒤 멈춰 서는 세기. */
  brake: number;
  gait: number;
  /** 무기의 밑동과 끝, 맞은 것으로 치는 굵기, 땅을 찍는 곳. */
  weapon: { base: number; tip: number; reach: number; head: number };
  /** 벗겨지는 순서: 남은 내구 비율이 이보다 낮아지면 그 장갑이 뜯긴다. */
  plates: readonly { below: number; bones: readonly BoneName[] }[];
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
    { volley: { at: 0.4, round: { kind: 'slug', speed: 205, life: 0.8, damage: 1.3, impact: 3.4, girth: 0.4 }, count: 24, gap: 0.06, from: [{ bone: 'foreL', at: MUTE_GUN_MUZZLE }], spread: 0.02, lead: 0.72 }, cool: [2.4, 4], range: [20, 140] },
    { volley: { at: 0.75, round: { kind: 'shell', speed: 150, life: 1.6, damage: 19, impact: 52, girth: 1, blast: 7 }, count: 1, gap: 0, from: [{ bone: 'chest', at: muzzleOf(MUTE_CANNON) }], spread: 0, lead: 0.8 }, cool: [4.5, 7], range: [20, 170], raged: true },
  ],
  ignite: { below: 0.5, clip: FOE_IGNITE },
  rest: [0.35, 1.1],
  brake: 7,
  gait: 1.75,
  weapon: { base: 3, tip: MAUL.tip, reach: MAUL.radius * 0.8, head: (MAUL.base + MAUL.tip) / 2 },
  plates: [
    { below: 0.78, bones: ['pauldronL'] },
    { below: 0.56, bones: ['skirtFR', 'skirtSL'] },
    { below: 0.36, bones: ['pauldronR', 'wingL'] },
    { below: 0.18, bones: ['foreL', 'handL', 'skirtFL', 'skirtB', 'wingR'] },
  ],
  choose({ distance: d, above, facing, lost, last, raged, since, random, armed }) {
    if (!(facing || lost)) return null;
    const racks = armed('swarm');
    if (raged && since >= 4 && d < 95) return 'hush';
    // 떠 있는 상대는 뛰어올라 끌어내리거나 유도탄으로 몬다
    if (above > 9) return d < 100 && (last !== 'leap' || random() < 0.35) ? 'leap' : last === 'swarm' || !racks ? null : 'swarm';
    // 등의 발사대가 다 뜯기면 멀리서는 뛰어드는 수밖에 없다
    if (d > 62) return racks ? (last === 'swarm' ? null : 'swarm') : last === 'leap' ? null : 'leap';
    if (d > 19) {
      const far = [['rush', 4], ['swarm', 2.4], ['leap', raged ? 3.4 : 2]] as const;
      return pick<MuteMove>(far.filter(([m]) => m !== last && (racks || m !== 'swarm')), random);
    }
    if (d >= 15) return null;
    // 둘레를 빙빙 돌아 정면을 주지 않으면, 겨누면서 넓게 휩쓴다
    if (lost) return 'sweep';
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
    { volley: { at: 0.25, round: { kind: 'bolt', speed: 250, life: 0.7, damage: 4, impact: 9, girth: 0.5 }, count: 3, gap: 0.11, from: [{ bone: 'foreL', at: GUN_MUZZLE }], spread: 0.008, lead: 0.8 }, cool: [1.5, 2.7], range: [14, 150] },
    { volley: { at: 0.3, round: { kind: 'missile', speed: 48, life: 4.4, damage: 5, impact: 10, girth: 0.7, blast: 2.4, home: { wait: 0.3, turn: 2.1, accel: 75, top: 84 } }, count: 6, gap: 0.07, from: Array.from({ length: 6 }, (_, i) => ({ bone: 'chest' as const, at: podCell(16, i * 2 + 1), out: [0.35, 1, -0.2] as const })), spread: 0.3, lead: 0 }, cool: [6, 9.5], range: [28, 160] },
  ],
  rest: [0.45, 1.0],
  brake: 15,
  gait: 1,
  weapon: { base: BLADE.base, tip: BLADE.tip, reach: 0.7, head: BLADE.tip * 0.75 },
  plates: [
    { below: 0.8, bones: ['pauldronR'] },
    { below: 0.6, bones: ['skirtSL', 'skirtSR', 'skirtFR'] },
    { below: 0.4, bones: ['wingL', 'tailL'] },
    { below: 0.2, bones: ['foreL', 'handL', 'pauldronL', 'tailR'] },
  ],
  slip: { range: 21, speed: 72, seconds: 0.26, cool: 3.4, then: 'riposte' },
  ignite: { below: 0.5, clip: AFTER_IGNITE },
  choose({ distance: d, above, facing, last, raged, since, random }) {
    if (!facing) return null;
    if (raged && since >= 3 && d < 60) return 'storm';
    if (d > 58) return last === 'crescent' ? null : 'crescent';
    // 같은 공격을 잇달아 하지 않는다
    return pick((above > 9 ? SKY : d > 24 ? MIDDLE : NEAR).filter(([m]) => m !== last), random);
  },
};

export const FOE: Readonly<Record<FoeKind, FoeSpec>> = { mute: MUTE, after: AFTER };
