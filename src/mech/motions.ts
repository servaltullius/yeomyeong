import { Clip, STAND, type Pose } from './pose';

/** 공격 하나의 뼈대: 동작, 앞으로 파고드는 구간, 맞는 구간, 다음 입력을 받는 때. */
export interface Attack {
  clip: Clip;
  /** [시작, 끝, 거리] */
  lunge: readonly [number, number, number];
  hit: readonly [number, number];
  /** 이 시각부터 다음 동작으로 넘어갈 수 있다. */
  chain: number;
  power: number;
}

export const BOOST: Pose = {
  ...STAND,
  py: -1.5, pz: 0.4, hx: 26, hy: -14, wx: 5, wy: -4, cx: 4, cy: -6, nx: -24, ny: 20,
  gx: -3.9, gy: -3.2, gz: -1.0, az: -158, el: -20, ro: 90, two: 0,
  af: -24, ao: 30, at: 0, ae: 44,
  lx: 1.6, ly: 0.12, lz: 2.4, lw: 8, lp: -4, rx: -1.7, ry: 0.5, rz: -3.0, rw: -14, rp: 24,
  wo: 1, bo: 1, air: 1,
};

/** 역분사하며 발로 땅을 긁는다. 몸을 눕히는 방향은 가던 쪽을 보고 정한다. */
export const SKID: Pose = {
  ...STAND,
  py: -2.2, pz: -0.2, hx: -12, hy: -10, wx: 9, wy: -6, cx: 9, cy: -8, nx: -6, ny: 20,
  gx: -4.1, gy: -3.0, gz: 0.6, az: -126, el: -24, ro: 90, two: 0,
  af: 34, ao: 44, at: 0, ae: 34,
  lx: 2.3, ly: 0, lz: 1.5, lw: 14, lp: -5, rx: -2.4, ry: 0, rz: -1.9, rw: -34, rp: 5,
  wo: 0.9, bo: 0.5, air: 1,
};

export const RUN: Partial<Pose> = { hx: 12, wx: 4, cx: 3, nx: -12, py: -0.75, gy: -3.6, el: -8, wo: 0.25 };

/** 낮게 끌던 칼을 오른쪽 아래에서 왼쪽 위로 걷어 올린다. */
const rise: Attack = {
  clip: new Clip('rise', [
    { t: 0.17, ease: 'out', pose: { py: -1.75, pz: -0.35, hx: 12, hy: -34, wx: 6, wy: -16, cx: 7, cy: -22, nx: -8, ny: 58, gx: -3.5, gy: -3.3, gz: -1.5, az: -152, el: -20, ro: 100, af: 40, ao: 34, ae: 62, lx: 2.0, lz: 2.6, rx: -2.1, rz: -2.6, lw: 6, rw: -46, wo: 0.35, air: 0.2 } },
    { t: 0.285, ease: 'in', pose: { py: -0.95, pz: 0.7, hx: 8, hy: 14, wx: 2, wy: 12, cx: -2, cy: 16, nx: -4, ny: -26, gx: -1.5, gy: -2.0, gz: 4.7, az: -4, el: 2, ro: 118, af: -16, ao: 44, ae: 40, lx: 2.1, lz: -3.0, lp: 26, lw: 30, rx: -1.9, rz: 3.2, ry: 0.2, rw: -8, wo: 0.7, bo: 0.8, air: 1 } },
    { t: 0.375, ease: 'out', pose: { py: -0.45, pz: 0.8, hx: 0, hy: 30, wx: -4, wy: 18, cx: -8, cy: 22, nx: 4, ny: -46, gx: 1.7, gy: 2.7, gz: 3.6, az: 98, el: 50, ro: 128, af: -34, ao: 52, ae: 30, lz: -3.3, ry: 0, wo: 0.9, bo: 0.3 } },
    { t: 0.41, pose: { lp: 0, air: 0 } },
    { t: 0.62, ease: 'out3', pose: { py: -0.6, hy: 34, cy: 25, gx: 2.0, gy: 3.1, gz: 3.0, az: 118, el: 58, wo: 0.5, bo: 0 } },
    { t: 1.05, pose: { ...STAND } },
  ], 0.045),
  lunge: [0.13, 0.36, 7.5],
  hit: [0.225, 0.36],
  chain: 0.42,
  power: 1,
};

/** 되돌아오는 힘으로 허리 높이를 오른쪽까지 쓸어 벤다. */
const sweep: Attack = {
  clip: new Clip('sweep', [
    { t: 0.2, ease: 'out', pose: { py: -1.5, pz: -0.2, hx: 8, hy: 42, wx: 4, wy: 20, cx: 4, cy: 26, nx: -4, ny: -66, gx: 2.0, gy: 0.4, gz: 2.4, az: 142, el: 16, ro: -92, two: 1, re: 62, le: 50, lx: 2.2, lz: -2.8, rx: -2.0, rz: 2.4, lw: 44, rw: 6, wo: 0.4, air: 0.2 } },
    { t: 0.315, ease: 'in', pose: { py: -1.7, pz: 0.8, hx: 12, hy: -8, wx: 6, wy: -10, cx: 6, cy: -12, nx: -10, ny: 26, gx: -0.4, gy: -1.4, gz: 4.9, az: -2, el: -3, ro: -90, lx: 2.1, lz: 3.5, ly: 0.2, lw: 0, rx: -2.2, rz: -2.8, rp: 26, rw: -30, bo: 0.9, wo: 0.8, air: 1 } },
    { t: 0.4, ease: 'out', pose: { py: -1.6, pz: 0.7, hx: 10, hy: -34, wx: 4, wy: -20, cx: 4, cy: -24, nx: -8, ny: 62, gx: -3.7, gy: -1.6, gz: 3.0, az: -112, el: -5, ro: -88, two: 0, af: 30, ao: 60, at: 0, ae: 26, ly: 0, rz: -3.3, wo: 1, bo: 0.4 } },
    { t: 0.43, pose: { rp: 0, air: 0 } },
    { t: 0.68, ease: 'out3', pose: { hy: -40, cy: -28, az: -136, el: -10, gx: -4.1, gz: 1.6, ao: 66, wo: 0.6, bo: 0 } },
    { t: 1.1, pose: { ...STAND } },
  ], 0.045),
  lunge: [0.16, 0.38, 8],
  hit: [0.255, 0.385],
  chain: 0.46,
  power: 1.25,
};

/** 떠올라 온 무게로 내리찍는다. */
const crash: Attack = {
  clip: new Clip('crash', [
    { t: 0.16, ease: 'out', pose: { py: -2.3, hx: 16, hy: -20, wx: 8, wy: -8, cx: 8, cy: -10, nx: -22, ny: 34, gx: -2.4, gy: -0.6, gz: 2.0, az: -40, el: 40, ro: -30, two: 1, re: 50, le: 34, lz: 1.8, rz: -1.8, wo: 0.7, bo: 0.5 } },
    { t: 0.4, ease: 'out', pose: { py: 4.6, pz: 0.6, hx: -10, hy: -8, wx: -10, wy: 0, cx: -14, cy: 0, nx: 16, ny: 6, gx: -0.7, gy: 4.7, gz: 0.4, az: 0, el: 142, ro: 0, two: 1, re: 74, le: 60, air: 1, lx: 1.4, ly: 5.6, lz: 1.6, lp: 20, rx: -1.4, ry: 3.4, rz: -2.4, rp: 38, wo: 1, bo: 1 } },
    { t: 0.5, ease: 'linear', pose: { py: 4.9, hx: -12, cx: -17, gy: 4.8, gz: 0.1, el: 154, ly: 6.0, ry: 3.7 } },
    { t: 0.605, ease: 'in', pose: { py: -1.4, pz: 1.0, hx: 22, hy: 0, wx: 13, cx: 12, nx: -30, ny: 0, gx: -0.6, gy: -1.5, gz: 4.6, az: 0, el: 9, ro: 0, air: 0.9, lx: 1.9, ly: 0, lz: 2.8, lp: 0, rx: -1.8, ry: 0, rz: -2.4, rp: 8, bo: 0.2, wo: 0.4 } },
    { t: 0.65, ease: 'out', pose: { py: -2.9, pz: 1.0, hx: 26, wx: 15, cx: 14, gy: -2.2, gz: 4.2, el: 5, air: 0, rp: 0, wo: 0.15, bo: 0 } },
    { t: 1.02, ease: 'out3', pose: { py: -2.7, hx: 24, el: 4, wo: 0 } },
    { t: 1.5, pose: { ...STAND } },
  ], 0.035),
  lunge: [0.2, 0.6, 10],
  hit: [0.55, 0.66],
  chain: 0.98,
  power: 2.1,
};

export const COMBO: readonly Attack[] = [rise, sweep, crash];

/** 칼을 왼쪽 허리로 거두고 온몸을 감는다. */
export const COIL: Pose = {
  ...STAND,
  py: -2.6, pz: -0.4, hx: 24, hy: 30, wx: 10, wy: 14, cx: 8, cy: 22, nx: -30, ny: -62,
  gx: 1.4, gy: -2.7, gz: 1.4, az: 152, el: -4, ro: -90, two: 0.85, re: 40, le: 56,
  lx: 1.9, lz: -2.6, rx: -1.8, rz: 2.8, lw: 38, rw: -4, wo: 0.55, bo: 0.35,
};

/** 한 줄기로 뚫고 지나가며 벤다. */
export const FLASH: Attack = {
  clip: new Clip('flash', [
    { t: 0.05, ease: 'out', pose: { ...COIL, py: -2.9, hx: 30, wo: 1, bo: 1, air: 1, ry: 0.2, ly: 0.3, lp: 22 } },
    { t: 0.13, ease: 'in', pose: { py: -2.5, hx: 30, hy: -4, wx: 8, wy: -8, cx: 4, cy: -10, nx: -28, ny: 20, gx: -0.8, gy: -1.6, gz: 5.0, az: 0, el: -2, ro: -90, two: 0, af: -30, ao: 40, ae: 20 } },
    { t: 0.2, ease: 'out', pose: { py: -2.7, hx: 26, hy: -32, wx: 6, wy: -20, cx: 2, cy: -24, nx: -22, ny: 60, gx: -4.2, gy: -1.4, gz: 2.2, az: -118, el: -6, af: 20, ao: 76, ae: 14, lx: 2.0, lz: 3.4, lp: 0, ly: 0, rx: -1.8, rz: -3.4, rp: 26 } },
    { t: 0.34, ease: 'out', pose: { air: 0, rp: 0, bo: 0.2 } },
    { t: 0.85, ease: 'out3', pose: { az: -128, el: -9, py: -2.5, wo: 0.7, bo: 0 } },
    { t: 1.35, pose: { ...STAND } },
  ], 0.02),
  lunge: [0.03, 0.2, 34],
  hit: [0.06, 0.2],
  chain: 0.95,
  power: 3.4,
};

/** 맞아서 밀려난다. */
export const REEL = new Clip('reel', [
  { t: 0.09, ease: 'out', pose: { py: -1.5, pz: -1.2, hx: -18, hy: 14, wx: -12, wy: 10, cx: -14, cy: 12, nx: 18, ny: -10, gx: -4.6, gy: -1.6, gz: -0.6, az: -120, el: 18, two: 0, af: 40, ao: 70, ae: 30, lx: 2.0, lz: 2.6, rx: -2.0, rz: -3.0, wo: 0.8, bo: 0.5 } },
  { t: 0.34, ease: 'out', pose: { py: -2.4, pz: -0.4, hx: 22, hy: -10, wx: 8, wy: -4, cx: 8, cy: -6, nx: -24, ny: 16, gx: -4.0, gy: -3.6, gz: 0.4, az: -140, el: -10, af: 20, ao: 40, ae: 50, wo: 0.4, bo: 0.2 } },
  { t: 0.7, pose: { ...STAND } },
], 0.02);

/** 무릎을 꿇고 칼에 기댄다. */
export const KNEEL = new Clip('kneel', [
  { t: 0.12, ease: 'out', pose: { py: -1.4, pz: -1.2, hx: -20, wx: -12, cx: -16, nx: 20, gx: -4.6, gy: -1.6, gz: 0.4, az: -110, el: 30, af: 40, ao: 70, ae: 20, wo: 0.8 } },
  { t: 0.8, ease: 'in', pose: { py: -4.9, pz: 0.3, hx: 20, hy: -6, wx: 12, wy: 0, cx: 14, cy: 0, nx: -4, ny: 0, gx: -1.6, gy: -2.0, gz: 4.4, az: 0, el: -72, ro: 0, two: 1, re: 40, le: 40, lx: 1.7, lz: 3.0, rx: -1.7, rz: -2.6, rp: 34, wo: 0 } },
  { t: 1.0, ease: 'out', pose: { py: -5.1, hx: 24, cx: 18, nx: 14 } },
  { t: 2.4, ease: 'inout', pose: { nx: 24, cx: 22 } },
], 0.02);
