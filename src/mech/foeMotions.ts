import { Clip, STAND, type Pose } from './pose';

/** 묵언의 공격과 잔광의 공격. */
export type MuteMove = 'slam' | 'sweep' | 'rush';
export type AfterMove = 'twin' | 'wheel' | 'lance' | 'dive' | 'riposte' | 'storm';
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
}

/** 적의 공격. 맞는 순간이 분명하도록 타격마다 예고가 있다. */
export interface FoeAttack {
  clip: Clip;
  blows: readonly Blow[];
}

export const FOE_STAND: Pose = {
  ...STAND,
  py: -0.95, pz: 0, hx: 10, hy: -12, hz: 0, wx: 9, wy: -4, wz: 0, cx: 11, cy: -6, cz: 0, nx: -22, ny: 20, nz: 0,
  gx: -4.7, gy: -4.1, gz: 1.7, az: -58, el: 58, ro: 20, two: 0, re: 40, le: 40,
  af: 10, ao: 26, at: 14, ae: 40,
  lx: 2.7, ly: 0, lz: 1.5, lw: 16, lp: 0, rx: -2.8, ry: 0, rz: -1.4, rw: -30, rp: 0,
  wo: 0, bo: 0, air: 0,
};

export const FOE_WALK: Partial<Pose> = { py: -1.15, hx: 15, wx: 10, nx: -26 };

export const FOE_DROP: Pose = { ...FOE_STAND, py: 0.5, hx: 4, wx: 0, cx: 2, nx: 10, air: 1, lx: 2.4, lz: 1.2, lp: 18, rx: -2.4, rz: -1.6, rp: 26, ly: 1.2, ry: 0.4, gx: -2.2, gy: 3.2, gz: 0.6, az: 0, el: 120, ro: 0, two: 1, bo: 1 };

const F = FOE_STAND;

export const FOE_ATTACKS: Readonly<Record<MuteMove, FoeAttack>> = {
  slam: {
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
  },
  rush: {
    clip: new Clip('foe-rush', [
      { t: 0.55, ease: 'inout', pose: { py: -2.5, pz: -1.0, hx: 34, hy: -36, wx: 14, wy: -14, cx: 12, cy: -18, nx: -48, ny: 58, gx: -4.6, gy: -3.4, gz: -1.6, az: -140, el: 10, af: 64, ao: 36, at: -30, ae: 96, lz: 3.2, rz: -3.4, wo: 0.5, bo: 0.3 } },
      { t: 0.7, ease: 'out', pose: { py: -2.7, hx: 38, bo: 1, wo: 1 } },
      { t: 0.8, ease: 'in', pose: { py: -1.8, pz: 1.8, hx: 42, hy: -50, air: 0.8, lz: 2.6, ly: 0.3, rz: -3.8, rp: 30, ry: 0.3 } },
      { t: 1.3, ease: 'linear', pose: { hx: 40 } },
      { t: 1.5, ease: 'out', pose: { py: -2.4, pz: -0.6, hx: 8, hy: -30, cx: 4, nx: -18, air: 0, ly: 0, ry: 0, rp: 0, bo: 0, wo: 0.2, lz: 3.8, rz: -2.4 } },
      { t: 2.3, pose: { ...F } },
    ], 0.04, FOE_STAND),
    blows: [{ aim: [0, 0.72], tell: 0.42, lunge: [0.74, 1.32, 34], hit: [0.78, 1.34], damage: 20, shove: 50, body: true }],
  },
};

export const FOE_STAGGER = new Clip('foe-stagger', [
  { t: 0.12, ease: 'out', pose: { py: -1.5, pz: -1.6, hx: -20, hy: 16, wx: -14, wy: 12, cx: -18, cy: 14, nx: 22, ny: -20, gx: -5.4, gy: -1.2, gz: -1.4, az: -120, el: 26, af: 30, ao: 78, ae: 24, lz: -0.6, rz: -3.8, wo: 0.5 } },
  { t: 0.5, ease: 'out', pose: { py: -2.6, pz: -0.8, hx: 14, hy: 10, wx: 12, wy: 6, cx: 16, cy: 6, nx: 14, ny: -8, gx: -5.0, gy: -4.4, gz: 0.6, az: -96, el: -14, af: 16, ao: 34, ae: 20, wo: 0.1 } },
  { t: 1.15, ease: 'inout', pose: { py: -2.8, hx: 20, wx: 14, cx: 20, nx: 20 } },
  { t: 1.75, pose: { ...F } },
], 0.03, FOE_STAND);

/** 무릎을 꿇고 고개를 떨군다. */
export const FOE_FALL = new Clip('foe-fall', [
  { t: 0.14, ease: 'out', pose: { py: -1.4, pz: -1.4, hx: -24, wx: -16, cx: -22, nx: 24, hy: 8, gx: -5.6, gy: -0.4, gz: -1.0, az: -110, el: 40, af: 30, ao: 84, ae: 16, wo: 0.8 } },
  { t: 0.75, ease: 'in', pose: { py: -4.6, pz: 0.2, hx: 6, wx: 8, cx: 10, nx: 10, hy: 4, gx: -5.0, gy: -4.6, gz: 1.0, az: -80, el: -16, af: 4, ao: 20, ae: 12, lz: 2.6, rz: -3.2, rp: 30, wo: 0.1 } },
  { t: 0.95, ease: 'out', pose: { py: -5.0, hx: 20, wx: 16, cx: 22, nx: 30 } },
  { t: 2.2, ease: 'inout', pose: { py: -5.2, hx: 24, wx: 19, cx: 27, nx: 38 } },
], 0.03, FOE_STAND);
