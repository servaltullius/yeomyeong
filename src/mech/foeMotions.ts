import type { Vec3 } from '../geo/solid';
import type { RoundSpec } from '../game/rounds';
import { Clip, STAND, type Pose } from './pose';
import type { BoneName } from './skeleton';
import type { TearSlot } from '../parts/catalog';

/** 묵언의 공격과 잔광의 공격. */
export type MuteMove = 'slam' | 'sweep' | 'rush' | 'swarm' | 'leap' | 'hush' | 'hurl' | 'heave' | 'backhand' | 'stomp' | 'flail' | 'verdict';
export type AfterMove = 'twin' | 'wheel' | 'lance' | 'dive' | 'riposte' | 'storm' | 'crescent' | 'feint' | 'spin' | 'needle' | 'requiem';
export type FoeMove = MuteMove | AfterMove;

/** 공격 안의 타격 하나. 시각은 모두 공격을 시작한 때부터 잰다. */
export interface Blow {
  /** 상대를 따라 몸을 돌리는 구간. */
  aim: readonly [number, number];
  /** 몸을 돌리는 빠르기. */
  turn?: number;
  /** 눈이 번쩍이며 곧 때린다고 알리는 시각. */
  tell: number;
  /** [시작, 끝, 거리] */
  lunge: readonly [number, number, number];
  /** 상대 앞에 이만큼 남기고 멈춘다. 없으면 거리를 다 간다. */
  stop?: number;
  hit: readonly [number, number];
  damage: number;
  /** 맞은 쪽이 밀려나는 빠르기. */
  shove: number;
  /** 땅을 찍는 시각과 충격이 닿는 반지름. */
  slam?: { at: number; radius: number };
  /** 무기가 아니라 몸으로 들이받는다. 닿으면 그 자리에서 멈춘다. */
  body?: true;
  /** 상대를 뚫고 지나간다. */
  through?: true;
  /** 멀면 이 거리까지 더 멀리 파고든다. */
  far?: number;
  /** 뛰어오르는 때와 내려앉는 때, 가장 높은 곳. 상대가 떠 있으면 그만큼 더 높이 뛴다. */
  jump?: { from: number; to: number; high: number };
  /** 솟는 힘을 잃은 몸이 떠 있는 상대를 노릴 때만 뛰어오른다. over는 상대보다 얼마나 높이 가나다. */
  vault?: { from: number; to: number; high: number; over: number };
  /** 여명이 떠 있으면 그 높이까지 따라 솟구치며 친다. 지붕 위까지 노리고 자리를 잡지는 않는다. */
  hoist?: { from: number; to: number; high: number; over: number };
}

/** 총구. out이 있으면 겨누지 않고 그쪽(기체 기준)으로 뿜는다. */
export interface Muzzle {
  bone: BoneName;
  at: Vec3;
  out?: Vec3;
}

/** 이어 쏘는 한 묶음. */
export interface Volley {
  /** 시작하고 나서 처음 쏠 때까지. */
  at: number;
  round: RoundSpec;
  count: number;
  gap: number;
  from: readonly Muzzle[];
  /** 흩어지는 정도(라디안). */
  spread: number;
  /** 상대가 갈 자리를 얼마나 내다보고 쏘나(0~1). */
  lead: number;
  /** 이 자리를 뜯기면 공격은 남아도 이것은 쏘지 못한다. */
  needs?: TearSlot;
}

/** 땅을 훑는 파동을 내는 때. */
export interface Pulse {
  at: number;
  speed: number;
  most: number;
  damage: number;
  /** 이 자리를 뜯기면 공격은 남아도 이 파동은 나지 않는다. */
  needs?: TearSlot;
}

/** 적의 공격. 맞는 순간이 분명하도록 타격마다 예고가 있다. */
export interface FoeAttack {
  /** 이 자리를 뜯기면 하지 못한다. 없으면 맨몸이 되어도 남는다. */
  needs?: TearSlot;
  clip: Clip;
  blows: readonly Blow[];
  /** 타격이 없는 공격이 상대를 따라 몸을 돌리고, 예고하는 때. */
  aim?: readonly [number, number];
  tell?: number;
  volleys?: readonly Volley[];
  pulses?: readonly Pulse[];
  /** 자세를 풀지 않고 다음 공격으로 넘어갈 수 있는 때. 없으면 여기서 끝나고 반드시 거둔다. */
  link?: number;
  /** 여명의 둘레를 옆으로 미끄러지는 때. 앞선 것부터 적는다. */
  veers?: readonly Veer[];
}

/** 공격하면서 옆으로 미끄러진다. speed는 옆으로 가는 빠르기, keep은 지키려는 거리(m)다. */
export interface Veer {
  from: number;
  to: number;
  speed: number;
  keep: number;
}

export const FOE_STAND: Pose = {
  ...STAND,
  px: 0, py: -0.95, pz: 0, hx: 10, hy: -12, hz: 0, wx: 9, wy: -4, wz: 0, cx: 11, cy: -6, cz: 0, nx: -22, ny: 20, nz: 0,
  gx: -4.7, gy: -4.1, gz: 1.7, az: -58, el: 58, ro: 20, two: 0, re: 40, le: 40,
  af: 10, ao: 26, at: 14, ae: 40,
  lx: 2.7, ly: 0, lz: 1.5, lw: 16, lp: 0, rx: -2.8, ry: 0, rz: -1.4, rw: -30, rp: 0,
  wo: 0, bo: 0, air: 0,
};

export const FOE_WALK: Partial<Pose> = { py: -1.15, hx: 15, wx: 10, nx: -26 };

/** 두 손으로 철퇴를 가슴 앞에 곧게 세우고, 발로 땅을 긁으며 밀고 온다. */
export const FOE_WARD: Pose = {
  ...FOE_STAND,
  py: -1.8, pz: 0.6, hx: 14, hy: 18, wx: 6, wy: -4, cx: 4, cy: -16, nx: -22, ny: 2,
  gx: 1.0, gy: -2.4, gz: 3.3, az: -110, el: 66, ro: 20, two: 1, re: 58, le: 70,
  lx: 2.7, ly: 0.2, lz: 2.0, rx: -2.8, ry: 0.4, rz: -2.6, air: 1, wo: 0.7, bo: 0.8,
};

export const FOE_DROP: Pose = { ...FOE_STAND, py: 0.5, hx: 4, wx: 0, cx: 2, nx: 10, air: 1, lx: 2.4, lz: 1.2, lp: 18, rx: -2.4, rz: -1.6, rp: 26, ly: 1.2, ry: 0.4, gx: -2.2, gy: 3.2, gz: 0.6, az: 0, el: 120, ro: 0, two: 1, bo: 1 };

const F = FOE_STAND;

/** 등의 발사대. 뼈가 뜯기면 그쪽은 쏘지 못한다. */
export const MUTE_RACKS: readonly Muzzle[] = [
  { bone: 'wingL', at: [0.9, 3.6, 0.2], out: [0.55, 1, -0.1] },
  { bone: 'wingR', at: [-0.9, 3.6, 0.2], out: [-0.55, 1, -0.1] },
];
const SWARM: RoundSpec = { kind: 'missile', speed: 40, life: 5.4, damage: 3.2, impact: 7, girth: 0.7, blast: 2.6, home: { wait: 0.42, turn: 2.2, accel: 62, top: 78 } };

export const SCRAP: RoundSpec = { kind: 'scrap', speed: 112, life: 1.5, damage: 3.2, impact: 14, girth: 1.3 };
/**
 * 곧장 던질 길이 막혔을 때 황동을 하늘로 쳐올려 벽과 지붕 끝을 넘긴다. 떨어지는 빠르기(초당 미터 제곱)와,
 * 던지는 이와 여명 가운데 높은 쪽보다 얼마나 더 올리나(m), 흩어지는 반지름(m), 여명이 가는 쪽을 앞질러 보는 시간(초).
 * 올리는 높이는 낮은 것부터 견주어 처음으로 트인 것을 쓴다.
 */
export const LOB = { drop: 60, over: [12, 24, 42, 66, 96], wide: 5, lead: 0.5 } as const;

/** 울부짖으며 억눌린 힘을 푼다. 이때부터 떠서 움직인다. */
export const FOE_IGNITE = new Clip('foe-ignite', [
  { t: 0.35, ease: 'out', pose: { py: -2.6, pz: -0.4, hx: 26, hy: 0, wx: 16, wy: 0, cx: 18, cy: 0, nx: 6, ny: 0, gx: -3.8, gy: -3.6, gz: 2.4, az: -40, el: -8, af: 24, ao: 22, ae: 70, lz: 1.8, rz: -2.0 } },
  { t: 0.62, ease: 'in', pose: { py: -0.6, pz: -0.4, hx: -14, wx: -12, cx: -20, nx: 26, gx: -5.8, gy: -0.6, gz: 0.4, az: -92, el: 34, af: 30, ao: 92, ae: 30, wo: 1, bo: 1 } },
  { t: 1.35, ease: 'linear', pose: { hx: -16, cx: -22, nx: 30 } },
  { t: 1.9, ease: 'inout', pose: { ...F, wo: 0.7, bo: 0.6 } },
], 0.04, FOE_STAND);

/** 억눌린 힘을 푼 뒤의 자세. 발이 땅에서 떨어지고 앞으로 쏠린다. */
export const FOE_HOVER: Pose = { ...FOE_STAND, py: 0.5, hx: 18, wx: 10, cx: 10, nx: -32, lx: 2.2, ly: 1.0, lz: -0.2, lp: 26, rx: -2.3, ry: 1.7, rz: -1.8, rp: 38, wo: 0.7, bo: 0.6, air: 1 };

/** 철퇴를 뒤로 감고 웅크린 몸. 돌진하기 전과, 승부수를 던지기 전에 온 힘을 모을 때 쓴다. 떠 있었어도 두 발로 땅을 딛는다. */
export const FOE_COIL: Partial<Pose> = { py: -2.5, pz: -1.0, hx: 34, hy: -36, wx: 14, wy: -14, cx: 12, cy: -18, nx: -48, ny: 58, gx: -4.6, gy: -3.4, gz: -1.6, az: -140, el: 10, af: 64, ao: 36, at: -30, ae: 96, ly: 0, lz: 3.2, lp: 0, ry: 0, rz: -3.4, rp: 0, wo: 0.5, bo: 0.3, air: 0 };

export const FOE_ATTACKS: Readonly<Record<MuteMove, FoeAttack>> = {
  slam: {
    needs: 'shoulders',
    clip: new Clip('foe-slam', [
      { t: 0.32, ease: 'out', pose: { py: -1.9, hx: 18, hy: -20, wx: 12, wy: -8, cx: 14, cy: -10, nx: -34, ny: 36, gx: -2.8, gy: -1.6, gz: 3.2, az: -30, el: 44, two: 1, lz: 2.4, rz: -2.0 } },
      { t: 0.86, ease: 'inout', pose: { py: -0.2, pz: -0.8, hx: -10, hy: -6, wx: -10, wy: 0, cx: -14, cy: 0, nx: 12, ny: 6, gx: -0.8, gy: 4.5, gz: 0.0, az: 0, el: 126, ro: 0, two: 1, re: 80, le: 70, wo: 0.4 } },
      { t: 1.02, ease: 'out', pose: { py: -0.1, hx: -12, cx: -17, el: 134, gy: 4.7, bo: 1 } },
      { t: 1.15, ease: 'in3', pose: { py: -2.6, pz: 1.6, hx: 26, hy: 0, wx: 18, cx: 16, nx: -40, ny: 0, gx: -0.5, gy: -1.6, gz: 4.6, az: 0, el: -17, ro: 0, lz: 4.6, rz: -2.6, air: 0.4, bo: 0.6, wo: 0 } },
      { t: 1.24, ease: 'out', pose: { py: -3.0, hx: 28, air: 0, bo: 0 } },
      { t: 1.85, ease: 'linear', pose: { py: -2.9 } },
      { t: 2.7, pose: { ...F } },
    ], 0.06, FOE_STAND),
    blows: [{ aim: [0, 0.9], tell: 0.68, lunge: [0.95, 1.15, 5], hit: [1.06, 1.16], damage: 31, shove: 34, slam: { at: 1.14, radius: 9.5 } }],
    link: 1.36,
  },
  sweep: {
    clip: new Clip('foe-sweep', [
      { t: 0.62, ease: 'inout', pose: { py: -1.9, pz: -0.4, hx: 12, hy: -48, wx: 8, wy: -18, cx: 8, cy: -26, nx: -20, ny: 78, gx: -4.4, gy: -1.6, gz: -1.0, az: -128, el: 12, ro: 90, two: 0, af: 50, ao: 30, ae: 60, lz: 3.0, rz: -3.0, wo: 0.3 } },
      { t: 0.8, ease: 'out', pose: { hy: -54, cy: -30, az: -138, bo: 1 } },
      { t: 0.93, ease: 'in', pose: { py: -2.1, pz: 0.8, hx: 16, hy: 6, wx: 10, wy: 8, cx: 10, cy: 14, nx: -26, ny: -14, gx: -1.0, gy: -1.8, gz: 4.9, az: -6, el: -4, ro: 90, af: -20, ao: 50, ae: 40, lz: -1.4, rz: 3.6, air: 0.3 } },
      { t: 1.05, ease: 'out', pose: { py: -2.0, hx: 14, hy: 40, wx: 8, wy: 18, cx: 8, cy: 26, ny: -66, gx: 2.6, gy: -1.2, gz: 3.6, az: 108, el: 4, ro: 90, bo: 0.2, air: 0 } },
      { t: 1.5, ease: 'out3', pose: { hy: 46, cy: 30, az: 124, el: 8, bo: 0, wo: 0 } },
      { t: 2.3, pose: { ...F } },
    ], 0.06, FOE_STAND),
    blows: [{ aim: [0, 0.78], tell: 0.5, lunge: [0.78, 1.0, 7], hit: [0.86, 1.03], damage: 25, shove: 42 }],
    link: 1.16,
  },
  rush: {
    needs: 'legs',
    clip: new Clip('foe-rush', [
      { t: 0.55, ease: 'inout', pose: FOE_COIL },
      { t: 0.7, ease: 'out', pose: { py: -2.7, hx: 38, bo: 1, wo: 1 } },
      { t: 0.8, ease: 'in', pose: { py: -1.8, pz: 1.8, hx: 42, hy: -50, air: 0.8, lz: 2.6, ly: 0.3, rz: -3.8, rp: 30, ry: 0.3 } },
      { t: 1.3, ease: 'linear', pose: { hx: 40 } },
      { t: 1.5, ease: 'out', pose: { py: -2.4, pz: -0.6, hx: 8, hy: -30, cx: 4, nx: -18, air: 0, ly: 0, ry: 0, rp: 0, bo: 0, wo: 0.2, lz: 3.8, rz: -2.4 } },
      { t: 2.3, pose: { ...F } },
    ], 0.04, FOE_STAND),
    blows: [{ aim: [0, 0.72], tell: 0.42, lunge: [0.74, 1.32, 34], far: 72, hit: [0.78, 1.34], damage: 20, shove: 50, body: true }],
    link: 1.42,
  },
  /** 허리를 숙이고 등의 발사대를 하늘로 연다. */
  swarm: {
    needs: 'back',
    clip: new Clip('foe-swarm', [
      { t: 0.5, ease: 'inout', pose: { py: -2.5, pz: -0.5, hx: 22, hy: 0, wx: 13, wy: 0, cx: 16, cy: 0, nx: -36, ny: 0, gx: -5.0, gy: -3.4, gz: 1.0, az: -96, el: 6, af: 26, ao: 54, ae: 48, lz: 2.4, rz: -2.6, wo: 1 } },
      { t: 1.4, ease: 'linear', pose: { py: -2.7, hx: 24 } },
      { t: 2.05, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [],
    aim: [0, 1.4],
    tell: 0.3,
    volleys: [{ at: 0.55, round: SWARM, count: 14, gap: 0.055, from: MUTE_RACKS, spread: 0.3, lead: 0 }],
    link: 1.45,
  },
  /** 등의 분사구로 솟아올라 머리 위에서 내리꽂는다. */
  leap: {
    needs: 'jets',
    clip: new Clip('foe-leap', [
      { t: 0.46, ease: 'inout', pose: { py: -3.6, pz: -0.4, hx: 34, hy: -10, wx: 14, wy: -4, cx: 14, cy: -4, nx: -46, ny: 14, gx: -3.6, gy: -2.4, gz: 1.8, az: -70, el: 30, two: 1, re: 60, le: 50, lz: 2.6, rz: -2.6, wo: 0.6, bo: 0.3 } },
      { t: 0.6, ease: 'out', pose: { py: -0.2, pz: 0.6, hx: 16, wx: 4, cx: 0, nx: -26, gx: -1.6, gy: 1.6, gz: 2.4, az: -10, el: 96, ly: 0.6, lz: -1.4, lp: 40, ry: 1.2, rz: -3.0, rp: 56, air: 1, wo: 1, bo: 1 } },
      { t: 1.2, ease: 'inout', pose: { hx: -12, wx: -10, cx: -16, nx: 14, gx: -0.8, gy: 4.6, gz: 0.0, az: 0, el: 138, ro: 0, ly: 3.4, lz: 1.0, lp: 18, ry: 2.4, rz: -2.2, rp: 36 } },
      { t: 1.56, ease: 'linear', pose: { hx: -14, cx: -19, el: 146 } },
      { t: 1.7, ease: 'in', pose: { py: -2.8, pz: 1.4, hx: 28, wx: 18, cx: 16, nx: -40, gx: -0.5, gy: -1.7, gz: 4.6, el: -17, ly: 0, lz: 4.0, lp: 0, ry: 0, rz: -2.8, rp: 0, bo: 0.4, wo: 0 } },
      { t: 1.78, ease: 'out', pose: { py: -3.4, hx: 31, air: 0, bo: 0 } },
      { t: 2.4, ease: 'linear', pose: { py: -3.2 } },
      { t: 3.2, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [{ aim: [0, 1.5], turn: 6, tell: 1.28, lunge: [0.6, 1.62, 60], stop: 6.5, far: 110, hit: [1.6, 1.74], damage: 34, shove: 46, slam: { at: 1.7, radius: 13 }, jump: { from: 0.56, to: 1.7, high: 27 } }],
    pulses: [{ at: 1.72, speed: 62, most: 72, damage: 14 }],
    link: 1.92,
  },
  /** 철퇴를 땅에 박아 신호를 끊는 파동을 잇달아 퍼뜨린다. */
  hush: {
    needs: 'core',
    clip: new Clip('foe-hush', [
      { t: 0.62, ease: 'inout', pose: { py: -0.4, pz: -0.4, hx: -12, hy: 0, wx: -10, wy: 0, cx: -16, cy: 0, nx: 14, ny: 0, gx: -0.7, gy: 4.2, gz: 1.6, az: 0, el: 96, ro: 0, two: 1, re: 80, le: 76, wo: 0.8, bo: 0.4 } },
      { t: 0.84, ease: 'in', pose: { py: -3.4, pz: 0.6, hx: 20, wx: 12, cx: 14, nx: -30, gx: -0.5, gy: 0.4, gz: 4.4, el: -84, lz: 2.6, rz: -2.6 } },
      { t: 2.3, ease: 'linear', pose: { py: -3.6, hx: 22, nx: -34, wo: 1 } },
      { t: 3.1, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [{ aim: [0, 0.6], tell: 0.5, lunge: [0.6, 0.8, 0], hit: [0.76, 0.86], damage: 26, shove: 44, slam: { at: 0.84, radius: 10 } }],
    pulses: [{ at: 0.88, speed: 48, most: 110, damage: 15 }, { at: 1.4, speed: 48, most: 110, damage: 15 }, { at: 2.05, speed: 60, most: 110, damage: 15 }],
  },
  /** 바닥에 떨어진 제 황동을 철퇴로 쳐 날린다. 뛰지도 쏘지도 못하게 되거나 맨몸이 된 묵언이 떠 있거나 먼 상대를 노리는 법이다. */
  hurl: {
    clip: new Clip('foe-hurl', [
      { t: 0.5, ease: 'inout', pose: { py: -2.9, pz: -0.8, hx: 20, hy: -44, wx: 12, wy: -16, cx: 12, cy: -24, nx: -26, ny: 70, gx: -4.6, gy: -3.6, gz: -1.8, az: -146, el: -18, ro: 70, two: 0, af: 40, ao: 34, ae: 50, lz: 3.0, rz: -3.2, wo: 0.3 } },
      { t: 0.68, ease: 'out', pose: { hy: -50, cy: -28, az: -154, bo: 0.7 } },
      { t: 0.84, ease: 'in3', pose: { py: -2.6, pz: 1.0, hx: 14, hy: 10, wx: 6, wy: 10, cx: 2, cy: 16, nx: -18, ny: -20, gx: -0.8, gy: -2.4, gz: 4.9, az: -4, el: -22, af: -24, ao: 54, ae: 36, lz: -1.2, rz: 3.4 } },
      { t: 1.0, ease: 'out', pose: { py: -1.6, hx: -8, hy: 38, wx: -6, wy: 16, cx: -10, cy: 24, nx: 6, ny: -50, gx: 2.2, gy: 3.4, gz: 2.6, az: 70, el: 62, bo: 0 } },
      { t: 1.35, ease: 'out3', pose: { el: 70, wo: 0 } },
      { t: 2.0, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [],
    aim: [0, 0.8],
    tell: 0.36,
    volleys: [{ at: 0.85, round: SCRAP, count: 5, gap: 0.035, from: [{ bone: 'chest', at: [0, -1.5, 5.6] }], spread: 0.085, lead: 0.75 }],
    link: 1.14,
  },
  /** 땅에 박힌 철퇴를 뒤로 끌었다가 하늘까지 퍼올린다. 코앞에 붙은 것과 낮게 떠 있는 것을 함께 걷어 올린다. */
  heave: {
    needs: 'shoulders',
    clip: new Clip('foe-heave', [
      { t: 0.32, ease: 'out', pose: { py: -3.1, pz: -0.7, hx: 26, hy: -30, wx: 14, wy: -12, cx: 14, cy: -16, nx: -38, ny: 44, gx: -3.7, gy: -3.2, gz: 2.0, az: -84, el: -30, ro: 120, two: 0, re: 50, af: 34, ao: 34, ae: 60, lz: 3.4, rz: -2.6, wo: 0.4, bo: 0.3 } },
      { t: 0.54, ease: 'linear', pose: { hy: -36, cy: -20, az: -92, el: -34, bo: 1 } },
      { t: 0.68, ease: 'in3', pose: { py: -1.7, pz: 1.2, hx: 4, hy: 2, wx: -2, wy: 4, cx: -4, cy: 6, nx: -10, ny: -8, gx: -1.0, gy: -0.6, gz: 4.8, az: -8, el: 12, ro: 170, two: 0.6, af: 10, lz: 3.0, rz: -3.2, air: 0.2 } },
      { t: 0.8, ease: 'out', pose: { py: -0.3, hx: -16, hy: 12, wx: -12, wy: 6, cx: -18, cy: 10, nx: 14, ny: -16, gx: -0.8, gy: 4.0, gz: 2.4, az: 8, el: 98, ro: 180, two: 1, re: 76, le: 66, bo: 0.4, air: 0 } },
      { t: 1.25, ease: 'out3', pose: { el: 112, gy: 4.5, bo: 0, wo: 0 } },
      { t: 2.1, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [{ aim: [0, 0.5], turn: 6, tell: 0.26, lunge: [0.44, 0.7, 8], stop: 7, far: 26, hit: [0.61, 0.8], damage: 23, shove: 38, hoist: { from: 0.3, to: 1.0, high: 6, over: 0 } }],
    link: 0.94,
  },
  /** 휘두른 철퇴의 무게에 끌려가지 않고, 허리를 되돌려 반대로 쓸어 온다. */
  backhand: {
    clip: new Clip('foe-backhand', [
      { t: 0.34, ease: 'inout', pose: { py: -2.2, pz: -0.3, hx: 14, hy: 48, wx: 8, wy: 20, cx: 8, cy: 28, nx: -20, ny: -78, gx: 2.3, gy: -0.8, gz: 2.8, az: 140, el: 12, ro: -92, two: 0.8, re: 60, le: 56, lz: -2.4, rz: 3.2, wo: 0.4, bo: 0.3 } },
      { t: 0.52, ease: 'linear', pose: { hy: 53, cy: 32, az: 146, bo: 1 } },
      { t: 0.66, ease: 'in', pose: { py: -2.1, pz: 0.8, hx: 16, hy: -6, wx: 10, wy: -8, cx: 10, cy: -12, nx: -26, ny: 16, gx: -0.8, gy: -1.8, gz: 4.9, az: -4, el: -4, ro: -90, two: 0.3, lz: 3.4, rz: -2.4, air: 0.3 } },
      { t: 0.78, ease: 'out', pose: { py: -2.0, hx: 14, hy: -40, wy: -18, cy: -26, ny: 66, gx: -4.0, gy: -1.6, gz: 1.8, az: -112, el: 4, two: 0, af: 30, ao: 60, ae: 30, bo: 0.2, air: 0 } },
      { t: 1.25, ease: 'out3', pose: { hy: -46, cy: -30, az: -126, el: 8, bo: 0, wo: 0 } },
      { t: 2.05, pose: { ...F } },
    ], 0.06, FOE_STAND),
    blows: [{ aim: [0, 0.48], turn: 6, tell: 0.24, lunge: [0.42, 0.68, 10], stop: 7, far: 26, hit: [0.59, 0.77], damage: 21, shove: 40 }],
    link: 0.92,
  },
  /** 한 발을 높이 들어 땅을 구른다. 등 뒤에 붙거나 모은 칼을 쥐고 기다리는 것을 발밑부터 흔든다. */
  stomp: {
    needs: 'legs',
    clip: new Clip('foe-stomp', [
      { t: 0.36, ease: 'inout', pose: { py: -0.7, pz: -0.4, hx: -4, hy: 4, wx: -6, wy: 0, cx: -8, cy: 0, nx: -8, ny: 0, gx: -4.6, gy: -2.4, gz: 1.4, az: -76, el: 34, af: 20, ao: 56, ae: 40, lx: 2.2, ly: 4.4, lz: 2.4, lp: -14, rx: -1.9, rz: -0.6, air: 1, wo: 0.4, bo: 0.4 } },
      { t: 0.6, ease: 'linear', pose: { ly: 5.2, hx: -7, bo: 0.9 } },
      { t: 0.72, ease: 'in3', pose: { py: -2.9, pz: 0.8, hx: 20, wx: 12, cx: 12, nx: -30, gy: -3.6, el: 12, ly: 0, lz: 3.2, lp: 0, rx: -2.6, rz: -1.8 } },
      { t: 0.8, ease: 'out', pose: { py: -3.3, hx: 23, air: 0, bo: 0 } },
      { t: 1.2, ease: 'linear', pose: { py: -3.1 } },
      { t: 1.9, pose: { ...F } },
    ], 0.04, FOE_STAND),
    blows: [],
    aim: [0, 0.5],
    tell: 0.3,
    pulses: [{ at: 0.73, speed: 42, most: 52, damage: 11 }],
    link: 1.02,
  },
  /** 장갑을 다 잃어 가벼워진 몸으로 좌우를 번갈아 휘두르며 밀고 들어온다. 끝은 두 손으로 내려찍고, 한참 숨을 고른다. */
  flail: {
    clip: new Clip('foe-flail', [
      { t: 0.42, ease: 'inout', pose: { py: -1.9, pz: -0.4, hx: 14, hy: -46, wx: 8, wy: -18, cx: 8, cy: -26, nx: -22, ny: 76, gx: -4.4, gy: -1.6, gz: -1.0, az: -128, el: 12, ro: 90, two: 0, af: 50, ao: 30, ae: 60, lz: 3.0, rz: -3.0, wo: 0.3 } },
      { t: 0.6, ease: 'linear', pose: { hy: -52, az: -136, bo: 1 } },
      { t: 0.72, ease: 'in', pose: { py: -2.1, pz: 0.8, hx: 16, hy: 6, wx: 10, wy: 8, cx: 10, cy: 14, nx: -26, ny: -14, gx: -1.0, gy: -1.8, gz: 4.9, az: -6, el: -4, af: -20, ao: 50, ae: 40, lz: -1.4, rz: 3.6, air: 0.3 } },
      { t: 0.84, ease: 'out', pose: { hx: 14, hy: 40, wy: 18, cy: 26, ny: -66, gx: 2.6, gy: -1.2, gz: 3.6, az: 108, el: 6, bo: 0.2, air: 0 } },
      { t: 1.2, ease: 'out', pose: { hy: 50, cy: 30, gx: 2.3, gy: -0.8, gz: 2.8, az: 142, el: 12, ro: -92, two: 0.8, le: 56, bo: 1 } },
      { t: 1.36, ease: 'in', pose: { hx: 16, hy: -6, wy: -8, cy: -12, nx: -26, ny: 16, gx: -0.8, gy: -1.8, gz: 4.9, az: -4, el: -4, ro: -90, two: 0.3, lz: 3.4, rz: -2.4, air: 0.3 } },
      { t: 1.48, ease: 'out', pose: { hy: -40, wy: -18, cy: -26, ny: 66, gx: -4.0, gy: -1.6, gz: 1.8, az: -112, el: 4, two: 0, bo: 0.2, air: 0 } },
      { t: 1.86, ease: 'out', pose: { hy: -50, az: -136, el: 12, ro: 90, gx: -4.4, gz: -1.0, bo: 1 } },
      { t: 2.0, ease: 'in', pose: { hx: 16, hy: 6, wy: 8, cy: 14, nx: -26, ny: -14, gx: -1.0, gy: -1.8, gz: 4.9, az: -6, el: -4, lz: -1.4, rz: 3.6, air: 0.3 } },
      { t: 2.12, ease: 'out', pose: { hy: 38, wy: 16, cy: 24, ny: -60, gx: 2.4, gy: -1.0, gz: 3.6, az: 100, el: 8, bo: 0.2, air: 0 } },
      { t: 2.62, ease: 'inout', pose: { py: -0.2, pz: -0.8, hx: -11, hy: -4, wx: -10, wy: 0, cx: -15, cy: 0, nx: 12, ny: 4, gx: -0.8, gy: 4.6, gz: 0.0, az: 0, el: 130, ro: 0, two: 1, re: 80, le: 70, lz: 2.4, rz: -2.4, wo: 0.5, bo: 0.6 } },
      { t: 2.86, ease: 'linear', pose: { hx: -13, el: 136, bo: 1 } },
      { t: 3.0, ease: 'in3', pose: { py: -2.6, pz: 1.6, hx: 26, hy: 0, wx: 18, cx: 16, nx: -40, ny: 0, gx: -0.5, gy: -1.6, gz: 4.6, az: 0, el: -17, lz: 4.6, rz: -2.6, air: 0.4, bo: 0.5, wo: 0 } },
      { t: 3.09, ease: 'out', pose: { py: -3.4, hx: 31, air: 0, bo: 0 } },
      { t: 4.3, ease: 'linear', pose: { py: -3.2, hx: 33, cx: 20, nx: -28 } },
      { t: 5.2, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [
      { aim: [0, 0.56], turn: 7, tell: 0.3, lunge: [0.56, 0.8, 14], stop: 9, hit: [0.65, 0.83], damage: 13, shove: 22 },
      { aim: [0.86, 1.2], turn: 8, tell: 0.94, lunge: [1.2, 1.44, 16], stop: 9, hit: [1.29, 1.47], damage: 13, shove: 22 },
      { aim: [1.5, 1.84], turn: 8, tell: 1.58, lunge: [1.84, 2.08, 16], stop: 9, hit: [1.93, 2.11], damage: 13, shove: 22 },
      { aim: [2.14, 2.8], turn: 6, tell: 2.5, lunge: [2.8, 3.0, 14], stop: 8, hit: [2.9, 3.01], damage: 24, shove: 40, slam: { at: 2.98, radius: 11 } },
    ],
  },
  /** 마지막 승부. 세 번 뛰어 찍는다. 두 번은 잇달아 오고, 세 번째는 하늘에 오래 걸려 있다가 떨어진다. 다 쏟고 나면 무릎이 꺾인다. */
  verdict: {
    clip: new Clip('foe-verdict', [
      { t: 0.5, ease: 'inout', pose: { py: -3.6, pz: -0.4, hx: 34, hy: -8, wx: 14, wy: -4, cx: 14, cy: -4, nx: -46, ny: 12, gx: -3.4, gy: -2.4, gz: 1.8, az: -70, el: 30, two: 1, re: 60, le: 50, lz: 2.6, rz: -2.6, wo: 0.8, bo: 0.5 } },
      { t: 0.8, ease: 'linear', pose: { hx: 37, bo: 1, wo: 1 } },
      { t: 1.1, ease: 'out', pose: { py: -0.2, pz: 0.4, hx: -10, wx: -8, cx: -14, nx: 12, gx: -0.8, gy: 4.5, gz: 0.2, az: 0, el: 134, ro: 0, ly: 2.6, lz: 0.6, lp: 20, ry: 2.2, rz: -2.2, rp: 40, air: 1 } },
      { t: 1.55, ease: 'linear', pose: { hx: -13, el: 142 } },
      { t: 1.7, ease: 'in', pose: { py: -2.8, pz: 1.4, hx: 28, wx: 18, cx: 16, nx: -40, gx: -0.5, gy: -1.7, gz: 4.6, el: -17, ly: 0, lz: 4.0, lp: 0, ry: 0, rz: -2.8, rp: 0, bo: 0.5 } },
      { t: 1.8, ease: 'out', pose: { py: -3.4, hx: 31, air: 0, bo: 0.8 } },
      { t: 2.05, ease: 'inout', pose: { py: -3.5, hx: 34, bo: 1 } },
      { t: 2.3, ease: 'out', pose: { py: -0.2, pz: 0.4, hx: -10, wx: -8, cx: -14, nx: 12, gx: -0.8, gy: 4.5, gz: 0.2, el: 134, ly: 2.6, lz: 0.6, lp: 20, ry: 2.2, rz: -2.2, rp: 40, air: 1 } },
      { t: 2.7, ease: 'linear', pose: { hx: -13, el: 142 } },
      { t: 2.85, ease: 'in', pose: { py: -2.8, pz: 1.4, hx: 28, wx: 18, cx: 16, nx: -40, gx: -0.5, gy: -1.7, gz: 4.6, el: -17, ly: 0, lz: 4.0, lp: 0, ry: 0, rz: -2.8, rp: 0, bo: 0.5 } },
      { t: 2.95, ease: 'out', pose: { py: -3.4, hx: 31, air: 0, bo: 0.8 } },
      { t: 3.35, ease: 'inout', pose: { py: -3.8, hx: 38, wx: 16, cx: 18, nx: -48, bo: 1 } },
      { t: 3.7, ease: 'out', pose: { py: -0.2, pz: 0.2, hx: -14, wx: -12, cx: -20, nx: 20, gx: -0.8, gy: 4.7, gz: -0.2, el: 142, ly: 3.4, lz: 1.0, lp: 18, ry: 2.4, rz: -2.2, rp: 36, air: 1 } },
      { t: 4.75, ease: 'linear', pose: { hx: -17, cx: -23, el: 150 } },
      { t: 4.92, ease: 'in3', pose: { py: -2.8, pz: 1.6, hx: 30, wx: 18, cx: 17, nx: -40, gx: -0.5, gy: -1.7, gz: 4.6, el: -17, ly: 0, lz: 4.2, lp: 0, ry: 0, rz: -2.8, rp: 0 } },
      { t: 5.02, ease: 'out', pose: { py: -3.8, hx: 34, air: 0, bo: 0, wo: 0 } },
      { t: 5.7, ease: 'inout', pose: { py: -4.5, pz: 0.4, hx: 26, wx: 16, cx: 22, nx: 26, lz: 2.8, rz: -3.2, rp: 28 } },
      { t: 7.3, ease: 'linear', pose: { cx: 25, nx: 32 } },
      { t: 8.2, pose: { ...F } },
    ], 0.05, FOE_STAND),
    blows: [
      { aim: [0, 1.5], turn: 6, tell: 1.28, lunge: [0.86, 1.62, 60], stop: 6.5, far: 110, hit: [1.6, 1.74], damage: 14, shove: 30, slam: { at: 1.7, radius: 11 }, jump: { from: 0.82, to: 1.7, high: 22 } },
      { aim: [1.95, 2.65], turn: 6, tell: 2.44, lunge: [2.1, 2.77, 60], stop: 6.5, far: 110, hit: [2.75, 2.89], damage: 14, shove: 30, slam: { at: 2.85, radius: 11 }, jump: { from: 2.07, to: 2.85, high: 18 } },
      { aim: [3.1, 4.6], turn: 6, tell: 4.5, lunge: [3.45, 4.84, 60], stop: 6.5, far: 110, hit: [4.82, 4.96], damage: 24, shove: 48, slam: { at: 4.92, radius: 15 }, jump: { from: 3.4, to: 4.92, high: 40 } },
    ],
    pulses: [{ at: 1.72, speed: 62, most: 60, damage: 6, needs: 'legs' }, { at: 2.87, speed: 62, most: 60, damage: 6, needs: 'legs' }, { at: 4.94, speed: 62, most: 90, damage: 6, needs: 'legs' }],
  },
};

/** 뒤로 젖혀졌다가 한쪽 무릎이 땅을 찍고, 윗몸이 뒤늦게 무너져 내린다. */
export const FOE_STAGGER = new Clip('foe-stagger', [
  { t: 0.12, ease: 'out', pose: { py: -1.5, pz: -1.6, hx: -20, hy: 16, wx: -14, wy: 12, cx: -18, cy: 14, nx: 22, ny: -20, gx: -5.4, gy: -1.2, gz: -1.4, az: -120, el: 26, af: 30, ao: 78, ae: 24, lz: -0.6, rz: -3.8, wo: 0.5 } },
  { t: 0.44, ease: 'in', pose: { py: -4, pz: 0, hx: 6, hy: 10, wx: 8, wy: 6, cx: 8, cy: 6, nx: 2, ny: -8, gx: -5.0, gy: -3.4, gz: 0.6, az: -96, el: 0, af: 16, ao: 34, ae: 20, lz: 2.6, rz: -3.2, rp: 30, wo: 0.1 } },
  { t: 0.62, ease: 'out', pose: { py: -4.4, hx: 18, wx: 14, cx: 20, nx: 22, gy: -3, el: 10, af: 6, ao: 20 } },
  { t: 1.45, ease: 'inout', pose: { py: -4.3, hx: 21, wx: 15, cx: 22, nx: 18 } },
  { t: 2.05, pose: { ...F } },
], 0.03, FOE_STAND);

/** 무릎을 꿇고 고개를 떨군다. */
export const FOE_FALL = new Clip('foe-fall', [
  { t: 0.14, ease: 'out', pose: { py: -1.4, pz: -1.4, hx: -24, wx: -16, cx: -22, nx: 24, hy: 8, gx: -5.6, gy: -0.4, gz: -1.0, az: -110, el: 40, af: 30, ao: 84, ae: 16, wo: 0.8 } },
  { t: 0.75, ease: 'in', pose: { py: -4.6, pz: 0.2, hx: 6, wx: 8, cx: 10, nx: 10, hy: 4, gx: -5.0, gy: -4.6, gz: 1.0, az: -80, el: -16, af: 4, ao: 20, ae: 12, lz: 2.6, rz: -3.2, rp: 30, wo: 0.1 } },
  { t: 0.95, ease: 'out', pose: { py: -5.0, hx: 20, wx: 16, cx: 22, nx: 30 } },
  { t: 2.2, ease: 'inout', pose: { py: -5.2, hx: 24, wx: 19, cx: 27, nx: 38 } },
], 0.03, FOE_STAND);
