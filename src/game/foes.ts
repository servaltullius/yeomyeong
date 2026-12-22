// 상대마다 다른 것을 한자리에 적는다. 전투 규칙(battle.ts)은 이 표만 보고 싸운다.
import { AFTER_ATTACKS, AFTER_DROP, AFTER_FALL, AFTER_IGNITE, AFTER_STAGGER, GLIDE } from '../mech/afterMotions';
import { MAUL } from '../mech/foe';
import { FOE_ATTACKS, FOE_DROP, FOE_FALL, FOE_STAGGER, FOE_STAND, FOE_WALK, type AfterMove, type FoeAttack, type FoeMove, type MuteMove } from '../mech/foeMotions';
import { BLADE } from '../mech/hero';
import type { Clip, Pose } from '../mech/pose';
import type { BoneName } from '../mech/skeleton';
import type { FoeKind } from './tune';

/** 다음 공격을 고를 때 보는 것. */
export interface Sight {
  distance: number;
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
  /** 걸어서 다가오거나, 떠서 둘레를 돈다. */
  roam: { how: 'march'; pose: Partial<Pose> } | { how: 'glide'; keep: number; speed: number };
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
  hull: 2400,
  guard: [100, 45, 235],
  stand: FOE_STAND,
  attacks: FOE_ATTACKS,
  stagger: FOE_STAGGER,
  fall: FOE_FALL,
  entry: { pose: FOE_DROP, from: 90, quakes: true },
  roam: { how: 'march', pose: FOE_WALK },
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
  choose({ distance: d, facing, lost, last, random }) {
    if (!(facing || lost) || (d >= 15 && d <= 19)) return null;
    if (d > 19) return 'rush';
    // 둘레를 빙빙 돌아 정면을 주지 않으면, 겨누면서 넓게 휩쓴다
    if (lost) return 'sweep';
    const move: MuteMove = random() < 0.5 ? 'slam' : 'sweep';
    if (move !== last || random() >= 0.6) return move;
    return move === 'slam' ? 'sweep' : 'slam';
  },
};

const NEAR: readonly (readonly [AfterMove, number])[] = [['twin', 3], ['wheel', 3], ['dive', 2.5], ['lance', 2.5]];
const FAR: readonly (readonly [AfterMove, number])[] = [['lance', 4], ['dive', 3]];

const AFTER: FoeSpec = {
  hull: 2450,
  guard: [90, 30, 180],
  stand: GLIDE,
  attacks: AFTER_ATTACKS,
  stagger: AFTER_STAGGER,
  fall: AFTER_FALL,
  entry: { pose: AFTER_DROP, from: 62, quakes: false },
  roam: { how: 'glide', keep: 17, speed: 15 },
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
  choose({ distance: d, facing, last, raged, since, random }) {
    if (!facing) return null;
    if (raged && since >= 3) return 'storm';
    // 같은 공격을 잇달아 하지 않는다
    return pick((d > 25 ? FAR : NEAR).filter(([m]) => m !== last), random);
  },
};

export const FOE: Readonly<Record<FoeKind, FoeSpec>> = { mute: MUTE, after: AFTER };
