import type { Side } from './skeleton';
import { STAND, type Clip, type Pose } from './pose';
import { Swing } from './swing';

/** 칼 하나의 몸놀림. from은 이 몸놀림을 꺼낼 때 칼이 있어야 하는 쪽이다. */
export interface Form {
  clip: Clip;
  from: readonly Side[];
}

const { lx, ly, lz, lw, lp, rx, ry, rz, rw, rp } = STAND;
/** 선 자세로 돌아온 두 다리. */
const HOME: Partial<Pose> = { lx, ly, lz, lw, lp, rx, ry, rz, rw, rp, lf: 0, rf: 0 };
/** 떠서 벤 뒤 늘어뜨린 두 다리. */
const TRAIL: Partial<Pose> = { ...HOME, ly: 1.4, lz: -0.3, lp: 30, ry: 2.4, rz: -2.6, rp: 44 };
const REST: Partial<Pose> = { ...STAND };
/** 왼쪽에 가 있던 칼을 거둔다. 몸을 뚫지 않게 앞으로 돌려, 칼끝을 땅에 끌며 오른쪽으로 가져온다. */
const GATHER: Partial<Pose> = { py: -1.7, pz: 0.3, hx: 12, hy: 4, hz: 0, wx: 6, wy: 2, wz: 0, cx: 6, cy: 0, cz: 0, nx: -16, ny: -2, nz: 0, gx: -1.6, gy: -2.6, gz: 4.2, two: 0, af: 6, ao: 34, ae: 46, wo: 0.2, bo: 0 };
/** 땅에 박힌 칼을 오른쪽으로 돌려 뽑는다. */
const WREST: Partial<Pose> = { py: -2.4, pz: 0.4, hx: 18, hy: -14, wx: 8, wy: -6, cx: 6, cy: -8, nx: -20, ny: 26, gx: -4.6, gy: -1.6, gz: 2.6, two: 0, af: 20, ao: 40, at: 0, ae: 44 };

// ── 첫 칼. 0.145초쯤 감고, 내디딘 발이 땅을 밟은 직후인 0.24초쯤에 닿는다 ──

/** 오른쪽 뒤에 끌던 칼을 왼쪽 위로 걷어 올린다. 오른발을 내디디며 웅크린 몸을 끝까지 편다. */
export const scoop: Form = {
  from: ['R'],
  clip: new Swing('scoop', [
    { t: 0.145, ease: 'out', blade: [-126, 20, 4], pose: { px: -0.3, py: -3.0, pz: -0.5, hx: 24, hy: -30, hz: 5, wx: 12, wy: -14, wz: 5, cx: 10, cy: -18, cz: 6, nx: -34, ny: 52, nz: -8, gx: -4.0, gy: -3.2, gz: 0.4, two: 0, re: 34, af: 30, ao: 40, at: 0, ae: 60, wo: 0.3, bo: 0.4 } },
    { t: 0.288, ease: 'in', blade: [0, 34, 1], pose: { px: 0.1, py: -2.3, pz: 1.1, hx: 18, hy: 12, hz: -3, wx: 6, wy: 10, wz: -4, cx: 0, cy: 14, cz: -6, nx: -18, ny: -28, nz: 6, gx: -1.2, gy: -1.4, gz: 4.8, af: -20, ao: 46, ae: 40, wo: 0.8, bo: 0.9 } },
    { t: 0.39, ease: 'out', blade: [100, 42, -8], pose: { px: 0.3, py: -0.7, pz: 1.9, hx: -2, hy: 30, hz: -10, wx: -8, wy: 16, wz: -8, cx: -14, cy: 20, cz: -9, nx: 14, ny: -52, nz: 12, gx: 1.6, gy: 3.2, gz: 3.6, af: -40, ao: 62, ae: 24, wo: 1, bo: 0.4 } },
    { t: 0.62, ease: 'out3', blade: [138, 40, -10], pose: { py: -1.5, pz: 1.5, hx: 2, hy: 26, hz: -7, wx: -4, wz: -6, cx: -9, cz: -6, nx: 6, gx: 2.1, gy: 2.8, gz: 2.4, ae: 34, wo: 0.5, bo: 0 } },
    { t: 0.86, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.06, ease: 'out', pose: { lx: 1.9, lz: 1.6, lw: 16, rx: -1.8, rz: -1.8, rw: -30, rp: 24, rf: 0 } },
      { t: 0.1, ease: 'linear', pose: { rf: 1, rz: -1.2, ry: 0.5, rp: 34 } },
      { t: 0.16, ease: 'inout', pose: { rx: -1.4, ry: 1.1, rz: 1.8, rw: -10, rp: 10, lp: 8 } },
      { t: 0.215, ease: 'in', pose: { rx: -1.7, ry: 0, rz: 4.6, rw: -6, rp: -6, lp: 26, lw: 28 } },
      { t: 0.225, ease: 'linear', pose: { rf: 0, rp: 0 } },
      { t: 0.38, ease: 'out', pose: { lp: 42, lw: 40 } },
      { t: 0.56, pose: {} },
    ],
    aloft: [
      { t: 0.145, ease: 'out', pose: { lx: 1.4, ly: 3.4, lz: 1.6, lw: 6, lp: 10, rx: -1.6, ry: 2.6, rz: -2.6, rw: -16, rp: 50 } },
      { t: 0.3, ease: 'in', pose: { lx: 1.2, ly: 1.0, lz: -1.4, lp: 44, rx: -1.3, ry: 2.4, rz: 1.4, rp: 18 } },
      { t: 0.4, ease: 'out', pose: { lx: 1.1, ly: 0.2, lz: -2.4, lp: 66, rx: -1.2, ry: 0.6, rz: -0.2, rp: 50 } },
      { t: 1.05, pose: TRAIL },
    ],
  }),
};

/** 두 손으로 오른 어깨 위에 메었다가 왼쪽 아래로 내려 벤다. 왼발을 크게 내디디며 온몸이 칼 위로 무너진다. */
export const cleave: Form = {
  from: ['R'],
  clip: new Swing('cleave', [
    { t: 0.15, ease: 'out', blade: [-138, -50, 0], pose: { px: -0.5, py: -0.5, pz: -1.1, hx: -8, hy: -26, hz: 6, wx: -6, wy: -14, wz: 6, cx: -12, cy: -20, cz: 9, nx: 14, ny: 50, nz: -12, gx: -2.5, gy: 2.7, gz: 1.4, two: 1, re: 66, le: 40, wo: 0.6, bo: 0.3 } },
    { t: 0.294, ease: 'in3', blade: [0, -44, 4], pose: { px: 0.2, py: -2.5, pz: 1.3, hx: 22, hy: 8, hz: -5, wx: 12, wy: 10, wz: -5, cx: 10, cy: 10, cz: -6, nx: -26, ny: -20, nz: 6, gx: -0.4, gy: 0.4, gz: 5.0, re: 40, le: 40, wo: 0.8, bo: 0.8 } },
    { t: 0.39, ease: 'out', blade: [88, -14, 6], pose: { px: 0.6, py: -3.5, pz: 1.8, hx: 34, hy: 28, hz: -8, wx: 16, wy: 16, wz: -6, cx: 14, cy: 18, cz: -8, nx: -40, ny: -46, nz: 10, gx: 2.0, gy: -1.8, gz: 3.9, two: 0.6, wo: 0.4, bo: 0.2 } },
    { t: 0.64, ease: 'out3', blade: [112, -8, 4], pose: { py: -3.3, hx: 31, hy: 30, cx: 12, nx: -34, gx: 2.5, gy: -2.1, gz: 3.2, two: 0.2, wo: 0.2, bo: 0 } },
    { t: 0.86, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.07, ease: 'out', pose: { lx: 1.7, lz: 0.8, lp: 16, lw: 8, rx: -2.0, rz: -1.9, rw: -40, lf: 0 } },
      { t: 0.11, ease: 'linear', pose: { lf: 1, ly: 1.0, lz: 1.4, lp: 4 } },
      { t: 0.17, ease: 'linear', pose: { ly: 1.5, lz: 3.4, lp: -10 } },
      { t: 0.225, ease: 'in', pose: { lx: 2.2, ly: 0, lz: 5.0, lw: 4, lp: -4 } },
      { t: 0.235, ease: 'linear', pose: { lf: 0, lp: 0 } },
      { t: 0.37, ease: 'out', pose: { rp: 34, rw: -22 } },
      { t: 0.6, pose: {} },
    ],
    aloft: [
      { t: 0.15, ease: 'out', pose: { lx: 1.5, ly: 2.4, lz: -2.0, lw: 4, lp: 56, rx: -1.5, ry: 2.8, rz: -2.8, rw: -8, rp: 62 } },
      { t: 0.29, ease: 'in', pose: { lx: 1.9, ly: 4.4, lz: 3.0, lp: 0, rx: -1.7, ry: 2.6, rz: -2.4, rp: 50 } },
      { t: 0.4, ease: 'out', pose: { lx: 2.1, ly: 3.8, lz: 3.4, lp: 12, rx: -1.9, ry: 3.6, rz: -3.6, rp: 66 } },
      { t: 1.05, pose: TRAIL },
    ],
  }),
};

/** 몸을 땅에 붙일 듯 낮추고 왼쪽으로 쓸어 다리를 벤다. */
export const reap: Form = {
  from: ['R'],
  clip: new Swing('reap', [
    { t: 0.145, ease: 'out', blade: [-116, -3, 7], pose: { px: -0.4, py: -3.6, pz: -0.4, hx: 30, hy: -38, hz: 8, wx: 12, wy: -18, wz: 4, cx: 8, cy: -20, cz: 4, nx: -40, ny: 66, nz: -6, gx: -4.4, gy: -1.6, gz: 1.8, two: 0, re: 52, af: 20, ao: 58, at: 0, ae: 34, wo: 0.8, bo: 0.6 } },
    { t: 0.288, ease: 'in', blade: [0, 2, 5], pose: { px: 0, py: -4.3, pz: 1.4, hx: 38, hy: 6, hz: 0, wx: 14, wy: 8, wz: 0, cx: 8, cy: 12, cz: 0, nx: -50, ny: -18, nz: 2, gx: -1.0, gy: 0.4, gz: 5.0, af: -26, ao: 66, ae: 24, wo: 1, bo: 1 } },
    { t: 0.39, ease: 'out', blade: [104, 6, 5], pose: { px: 0.4, py: -4.0, pz: 1.7, hx: 30, hy: 36, hz: -6, wx: 10, wy: 20, wz: -4, cx: 6, cy: 24, cz: -4, nx: -36, ny: -64, nz: 8, gx: 2.2, gy: -0.6, gz: 3.7, af: -48, ao: 70, ae: 16, bo: 0.4 } },
    { t: 0.62, ease: 'out3', blade: [132, 8, 4], pose: { py: -3.5, hx: 26, hy: 38, cy: 26, nx: -30, ny: -66, gx: 2.6, gy: -0.8, gz: 2.8, wo: 0.5, bo: 0 } },
    { t: 0.86, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.05, ease: 'out', pose: { lx: 2.1, lz: 1.7, lw: 24, rx: -1.8, rz: -1.8, rw: -30, rp: 20, rf: 0 } },
      { t: 0.09, ease: 'linear', pose: { rf: 1, rz: -1.0, ry: 0.4, rp: 26 } },
      { t: 0.155, ease: 'inout', pose: { rx: -2.4, ry: 0.7, rz: 2.4, rw: -4, rp: 0 } },
      { t: 0.205, ease: 'in', pose: { rx: -2.6, ry: 0, rz: 5.4, rw: -4, rp: -4, lp: 30 } },
      { t: 0.215, ease: 'linear', pose: { rf: 0, rp: 0 } },
      { t: 0.38, ease: 'out', pose: { lp: 48, lw: 44 } },
      { t: 0.56, pose: {} },
    ],
    aloft: [
      { t: 0.145, ease: 'out', pose: { lx: 2.0, ly: 4.6, lz: 1.2, lw: 14, lp: 8, rx: -2.2, ry: 4.0, rz: -3.2, rw: -20, rp: 60 } },
      { t: 0.3, ease: 'in', pose: { lx: 1.8, ly: 4.4, lz: -3.2, lp: 66, rx: -2.4, ry: 4.4, rz: 2.8, rp: 0 } },
      { t: 0.42, ease: 'out', pose: { lx: 1.6, ly: 3.8, lz: -4.4, lp: 78, rx: -2.4, ry: 3.8, rz: 3.0, rp: 6 } },
      { t: 1.05, pose: { ...TRAIL, ly: 2.4, lz: -2.0, lp: 48, ry: 2.0, rz: 0.4, rp: 20 } },
    ],
  }),
};

// ── 잇는 칼. 0.2초쯤 감고 0.265초쯤에 닿는다 ──

/** 왼 어깨 위에 넘어가 있던 칼을 두 손으로 되돌려 오른쪽 아래로 내려 벤다. */
export const fold: Form = {
  from: ['L'],
  clip: new Swing('fold', [
    { t: 0.19, ease: 'out', blade: [-132, 228, 0], pose: { px: 0.2, py: -1.0, pz: 0.9, hx: 2, hy: 30, hz: -8, wx: -4, wy: 16, wz: -7, cx: -12, cy: 22, cz: -9, nx: 14, ny: -58, nz: 12, gx: 0.5, gy: 3.0, gz: 2.3, two: 1, re: 70, le: 60, wo: 0.6, bo: 0.3 } },
    { t: 0.314, ease: 'in3', blade: [0, 222, 4], pose: { px: -0.2, py: -2.7, pz: 1.2, hx: 24, hy: -6, hz: 6, wx: 12, wy: -8, wz: 5, cx: 10, cy: -10, cz: 6, nx: -28, ny: 20, nz: -6, gx: -0.6, gy: 0.3, gz: 5.0, re: 40, le: 44, wo: 0.8, bo: 0.8 } },
    { t: 0.41, ease: 'out', blade: [92, 194, 6], pose: { px: -0.6, py: -3.6, pz: 1.5, hx: 32, hy: -34, hz: 9, wx: 14, wy: -18, wz: 6, cx: 12, cy: -22, cz: 8, nx: -36, ny: 62, nz: -10, gx: -4.0, gy: -2.0, gz: 2.8, two: 0, af: 28, ao: 66, at: 0, ae: 22, wo: 0.4, bo: 0.3 } },
    { t: 0.68, ease: 'out3', blade: [120, 188, 4], pose: { py: -3.2, hx: 28, hy: -36, cx: 10, nx: -30, gx: -4.2, gy: -2.4, gz: 1.6, ao: 58, wo: 0.2, bo: 0 } },
    { t: 1.1, pose: REST },
  ], {
    feet: [
      { t: 0.07, ease: 'out', pose: { rx: -1.9, lp: 28, lf: 0 } },
      { t: 0.12, ease: 'linear', pose: { lf: 1, lx: 1.6, ly: 1.0, lz: -0.8, lw: 14, lp: 20, rw: -12 } },
      { t: 0.18, ease: 'linear', pose: { lx: 1.7, ly: 1.4, lz: 2.6, lw: 6, lp: -6 } },
      { t: 0.24, ease: 'in', pose: { lx: 2.2, ly: 0, lz: 4.9, lw: 0, lp: -4, rp: 22, rw: -26 } },
      { t: 0.25, ease: 'linear', pose: { lf: 0, lp: 0 } },
      { t: 0.4, ease: 'out', pose: { rp: 40, rw: -44 } },
      { t: 0.62, pose: {} },
    ],
    aloft: [
      { t: 0.19, ease: 'out', pose: { lx: 1.4, ly: 2.8, lz: -2.6, lw: 14, lp: 60, rx: -1.6, ry: 3.6, rz: 1.4, rw: -6, rp: 8 } },
      { t: 0.31, ease: 'in', pose: { lx: 1.9, ly: 4.2, lz: 2.4, lp: 0, rx: -1.6, ry: 2.4, rz: -2.0, rp: 48 } },
      { t: 0.42, ease: 'out', pose: { lx: 2.1, ly: 3.4, lz: 3.0, lp: 10, rx: -1.8, ry: 3.2, rz: -4.0, rp: 74 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

/** 왼 무릎 옆에 낮게 있던 칼을 오른쪽 위로 휘둘러 올린다. 끝에서는 발끝으로 서서 칼에 딸려 간다. */
export const haul: Form = {
  from: ['L'],
  clip: new Swing('haul', [
    { t: 0.19, ease: 'out', blade: [-122, 170, 4], pose: { px: 0.5, py: -3.3, pz: -0.3, hx: 28, hy: 40, hz: -8, wx: 12, wy: 18, wz: -4, cx: 8, cy: 22, cz: -4, nx: -34, ny: -70, nz: 8, gx: 2.2, gy: -2.0, gz: 2.8, two: 0.5, re: 46, le: 40, wo: 0.4, bo: 0.4 } },
    { t: 0.314, ease: 'in', blade: [0, 146, 0], pose: { px: -0.1, py: -2.2, pz: 1.0, hx: 14, hy: -6, hz: 4, wx: 4, wy: -8, wz: 4, cx: -2, cy: -10, cz: 5, nx: -14, ny: 22, nz: -5, gx: -0.6, gy: -1.0, gz: 5.0, two: 0.2, af: 10, ao: 40, at: 0, ae: 50, wo: 0.9, bo: 1 } },
    { t: 0.41, ease: 'out', blade: [104, 140, -6], pose: { px: -0.5, py: -0.3, pz: 1.4, hx: -8, hy: -32, hz: 11, wx: -9, wy: -18, wz: 9, cx: -14, cy: -24, cz: 10, nx: 16, ny: 62, nz: -14, gx: -4.4, gy: 3.0, gz: 2.4, two: 0, af: 44, ao: 58, ae: 30, wo: 1, bo: 0.5 } },
    { t: 0.68, ease: 'out3', blade: [134, 142, -8], pose: { py: -1.0, pz: 0.8, hx: -3, hy: -34, cx: -10, nx: 8, gx: -4.4, gy: 2.4, gz: 1.0, ae: 40, wo: 0.5, bo: 0 } },
    { t: 1.1, pose: REST },
  ], {
    feet: [
      { t: 0.07, ease: 'out', pose: { rx: -2.0, lp: 24, lf: 0 } },
      { t: 0.12, ease: 'linear', pose: { lf: 1, lx: 1.8, ly: 0.7, lz: -1.4, lw: 20, lp: 26 } },
      { t: 0.19, ease: 'linear', pose: { lx: 2.4, ly: 0.8, lz: 1.6, lw: 12, lp: 0 } },
      { t: 0.24, ease: 'in', pose: { lx: 2.7, ly: 0, lz: 3.8, lw: 10, lp: -4, rw: -20, rp: 14 } },
      { t: 0.25, ease: 'linear', pose: { lf: 0, lp: 0 } },
      { t: 0.41, ease: 'out', pose: { rp: 50, rw: -40, lp: 12 } },
      { t: 0.6, pose: { lp: 0 } },
    ],
    aloft: [
      { t: 0.19, ease: 'out', pose: { lx: 1.8, ly: 4.4, lz: 1.6, lw: 16, lp: 0, rx: -1.9, ry: 4.8, rz: 0.6, rw: -10, rp: 20 } },
      { t: 0.32, ease: 'in', pose: { lx: 1.4, ly: 1.6, lz: 0.6, lp: 34, rx: -1.7, ry: 1.8, rz: -2.8, rp: 60 } },
      { t: 0.43, ease: 'out', pose: { lx: 1.3, ly: 2.6, lz: 1.8, lp: 20, rx: -1.7, ry: 0.4, rz: -2.6, rp: 72 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

/** 왼발을 옆으로 넓게 버티고, 몸을 뒤로 젖힌 채 칼의 무게로 허리 높이를 오른쪽까지 쓸어 낸다. */
export const wipe: Form = {
  from: ['L'],
  clip: new Swing('wipe', [
    { t: 0.19, ease: 'out', blade: [-124, 182, 0], pose: { px: 0.9, py: -2.0, pz: 0.3, hx: 10, hy: 48, hz: -14, wx: 4, wy: 24, wz: -8, cx: 2, cy: 26, cz: -8, nx: -8, ny: -76, nz: 14, gx: 2.0, gy: 0.4, gz: 3.0, two: 1, re: 64, le: 52, wo: 0.5, bo: 0.5 } },
    { t: 0.314, ease: 'in', blade: [0, 178, 3], pose: { px: 0.3, py: -2.9, pz: 0.5, hx: 6, hy: -2, hz: 4, wx: 2, wy: -6, wz: 5, cx: 2, cy: -8, cz: 6, nx: -6, ny: 14, nz: -8, gx: -0.4, gy: -0.8, gz: 5.2, two: 0.9, re: 34, le: 34, wo: 0.9, bo: 0.9 } },
    { t: 0.41, ease: 'out', blade: [100, 174, 2], pose: { px: -0.6, py: -2.8, pz: 0.2, hx: -8, hy: -36, hz: 16, wx: -4, wy: -22, wz: 10, cx: -2, cy: -26, cz: 9, nx: 8, ny: 70, nz: -18, gx: -4.2, gy: -0.4, gz: 3.0, two: 0, af: 54, ao: 78, at: 0, ae: 16, wo: 1, bo: 0.4 } },
    { t: 0.68, ease: 'out3', blade: [130, 172, 0], pose: { py: -2.5, hx: -4, hy: -40, hz: 12, cz: 7, gx: -4.5, gy: -0.8, gz: 1.8, ao: 66, ae: 24, wo: 0.6, bo: 0 } },
    { t: 1.1, pose: REST },
  ], {
    feet: [
      { t: 0.06, ease: 'out', pose: { rx: -1.9, lp: 20, lf: 0 } },
      { t: 0.11, ease: 'linear', pose: { lf: 1, lx: 2.4, ly: 0.7, lz: -1.6, lw: 30, lp: 16 } },
      { t: 0.18, ease: 'linear', pose: { lx: 3.6, ly: 0.8, lz: 0.4, lw: 34, lp: 0 } },
      { t: 0.235, ease: 'in', pose: { lx: 4.4, ly: 0, lz: 1.6, lw: 36, lp: 0, rw: -10 } },
      { t: 0.245, ease: 'linear', pose: { lf: 0 } },
      { t: 0.41, ease: 'out', pose: { rw: -42, rp: 8, lw: 10, lp: 30 } },
      { t: 0.62, pose: {} },
    ],
    aloft: [
      { t: 0.19, ease: 'out', pose: { lx: 2.6, ly: 3.6, lz: -1.8, lw: 30, lp: 40, rx: -1.4, ry: 2.6, rz: 1.8, rw: -10, rp: 10 } },
      { t: 0.31, ease: 'in', pose: { lx: 3.2, ly: 3.8, lz: 1.6, lp: 6, rx: -1.8, ry: 1.8, rz: -0.6, rp: 36 } },
      { t: 0.43, ease: 'out', pose: { lx: 3.0, ly: 3.4, lz: 3.2, lp: 0, rx: -2.4, ry: 1.6, rz: -2.6, rp: 60 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

/** 두 손으로 쥐고 오른쪽 뒤로 끝까지 감았다가, 온몸을 풀며 허리 높이를 왼쪽으로 후려친다. */
export const batter: Form = {
  from: ['R'],
  clip: new Swing('batter', [
    { t: 0.2, ease: 'out', blade: [-150, -10, 0], pose: { px: -0.8, py: -1.8, pz: -1.2, hx: 6, hy: -52, hz: 10, wx: 2, wy: -26, wz: 6, cx: 0, cy: -28, cz: 6, nx: -4, ny: 78, nz: -12, gx: -2.4, gy: 0.8, gz: 2.4, two: 1, re: 70, le: 30, wo: 0.4, bo: 0.4 } },
    { t: 0.32, ease: 'in', blade: [0, -2, 3], pose: { px: 0.4, py: -2.9, pz: 1.3, hx: 20, hy: 14, hz: -4, wx: 8, wy: 12, wz: -4, cx: 6, cy: 12, cz: -4, nx: -20, ny: -30, nz: 6, gx: -0.2, gy: -0.6, gz: 5.2, re: 36, le: 36, wo: 0.9, bo: 0.9 } },
    { t: 0.43, ease: 'out', blade: [118, 6, 0], pose: { px: 0.9, py: -2.6, pz: 1.7, hx: 22, hy: 54, hz: -10, wx: 8, wy: 26, wz: -6, cx: 4, cy: 30, cz: -8, nx: -20, ny: -80, nz: 14, gx: 2.0, gy: 0.8, gz: 3.6, two: 0.9, re: 60, le: 60, wo: 0.8, bo: 0.4 } },
    { t: 0.72, ease: 'out3', blade: [150, 10, 0], pose: { py: -2.2, pz: 1.2, hx: 16, hy: 56, gy: 1.4, gz: 2.8, two: 0.6, wo: 0.4, bo: 0 } },
    { t: 0.86, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.1, ease: 'out', pose: { lx: 1.6, lz: 0.6, lw: -10, lp: 24, lf: 0, rx: -2.2, rz: -2.0, rw: -56 } },
      { t: 0.14, ease: 'linear', pose: { lf: 1, ly: 1.4, lz: 1.6, lp: 0 } },
      { t: 0.2, ease: 'linear', pose: { ly: 1.6, lz: 3.6, lw: 10, lp: -14 } },
      { t: 0.25, ease: 'in', pose: { lx: 2.4, ly: 0, lz: 4.8, lw: 20, lp: -4, rw: -40, rp: 10 } },
      { t: 0.26, ease: 'linear', pose: { lf: 0, lp: 0 } },
      { t: 0.43, ease: 'out', pose: { rp: 46, rw: 4, lw: 34 } },
      { t: 0.64, pose: {} },
    ],
    aloft: [
      { t: 0.2, ease: 'out', pose: { lx: 1.6, ly: 4.6, lz: 2.2, lw: -10, lp: 0, rx: -2.0, ry: 2.6, rz: -2.4, rw: -40, rp: 54 } },
      { t: 0.34, ease: 'in', pose: { lx: 2.0, ly: 3.0, lz: -1.0, lw: 10, lp: 40, rx: -1.8, ry: 3.8, rz: 1.0, rw: -10, rp: 20 } },
      { t: 0.46, ease: 'out', pose: { lx: 2.0, ly: 2.6, lz: -3.2, lp: 70, rx: -1.6, ry: 4.6, rz: 2.6, rp: 6 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

/** 두 손으로 땅을 훑던 칼을 왼쪽 위로 퍼 올린다. 무게를 어깨로 받아 온몸으로 들어 올린다. */
export const hoist: Form = {
  from: ['R'],
  clip: new Swing('hoist', [
    { t: 0.2, ease: 'out', blade: [-112, 34, 8], pose: { px: -0.7, py: -3.8, pz: -0.3, hx: 34, hy: -36, hz: 8, wx: 16, wy: -16, wz: 6, cx: 12, cy: -18, cz: 6, nx: -50, ny: 60, nz: -8, gx: -2.6, gy: -1.4, gz: 3.0, two: 1, re: 30, le: 30, wo: 0.2, bo: 0.4 } },
    { t: 0.32, ease: 'in', blade: [0, 58, 0], pose: { px: 0, py: -2.8, pz: 1.0, hx: 20, hy: 6, hz: -4, wx: 6, wy: 8, wz: -4, cx: 0, cy: 10, cz: -4, nx: -18, ny: -20, nz: 6, gx: -0.4, gy: -1.6, gz: 5.0, re: 30, le: 30, wo: 0.8, bo: 1 } },
    { t: 0.43, ease: 'out', blade: [112, 66, -6], pose: { px: 0.3, py: 0.1, pz: 1.4, hx: -10, hy: 24, hz: -9, wx: -12, wy: 14, wz: -8, cx: -16, cy: 16, cz: -8, nx: 22, ny: -44, nz: 12, gx: 0.8, gy: 4.2, gz: 2.2, two: 0.9, re: 62, le: 62, wo: 1, bo: 0.6 } },
    { t: 0.72, ease: 'out3', blade: [140, 62, -8], pose: { py: -1.4, pz: 0.6, hx: -4, wx: -7, cx: -12, nx: 14, gx: 1.0, gy: 3.8, gz: 1.6, wo: 0.5, bo: 0 } },
    { t: 0.86, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.09, ease: 'out', pose: { lx: 2.4, lz: 1.4, lw: 20, rx: -2.0, rz: -2.0, rw: -40, rp: 14, rf: 0 } },
      { t: 0.14, ease: 'linear', pose: { rf: 1, ry: 0.6, rz: -0.8, rp: 24 } },
      { t: 0.2, ease: 'linear', pose: { rx: -2.0, ry: 0.9, rz: 2.2, rw: -20, rp: 0 } },
      { t: 0.25, ease: 'in', pose: { rx: -2.3, ry: 0, rz: 4.2, rw: -14, rp: -4, lp: 20 } },
      { t: 0.26, ease: 'linear', pose: { rf: 0, rp: 0 } },
      { t: 0.43, ease: 'out', pose: { lp: 54, lw: 30, rp: 14 } },
      { t: 0.62, pose: { rp: 0 } },
    ],
    aloft: [
      { t: 0.2, ease: 'out', pose: { lx: 2.0, ly: 5.0, lz: 1.8, lw: 16, lp: 0, rx: -2.0, ry: 4.8, rz: -0.4, rw: -20, rp: 28 } },
      { t: 0.34, ease: 'in', pose: { lx: 1.5, ly: 1.2, lz: -1.2, lp: 50, rx: -1.5, ry: 1.6, rz: 0.4, rp: 34 } },
      { t: 0.46, ease: 'out', pose: { lx: 1.2, ly: -0.2, lz: -1.4, lp: 74, rx: -1.2, ry: 0.2, rz: -2.4, rp: 78 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

/** 왼쪽으로 빠져나간 칼을 멈추지 않고 머리 위로 돌려, 오른쪽에서 다시 가슴 높이를 쓸어 벤다. 왼발을 축으로 오른발이 바깥을 크게 돈다. */
export const whirl: Form = {
  from: ['L'],
  clip: new Swing('whirl', [
    { t: 0.1, ease: 'linear', blade: [-168, 8, 0], pose: { px: 0.3, py: -0.4, pz: -0.3, hx: 2, hy: 8, hz: -6, wx: -4, wy: 0, wz: -4, cx: -8, cy: -6, cz: -4, nx: 8, ny: -2, nz: 8, gx: -1.6, gy: 4.6, gz: 1.6, two: 0, re: 80, af: 40, ao: 50, at: 0, ae: 40, wo: 0.7, bo: 0.4 } },
    { t: 0.2, ease: 'linear', blade: [-96, -6, 0], pose: { px: 0.5, py: -1.5, pz: 0.2, hx: 12, hy: -30, hz: 8, wx: 4, wy: -20, wz: 6, cx: 2, cy: -26, cz: 5, nx: -10, ny: 64, nz: -12, gx: -4.9, gy: 1.6, gz: 2.0, re: 64, af: 50, ao: 64, ae: 24, wo: 0.9, bo: 0.8 } },
    { t: 0.31, ease: 'in', blade: [0, -8, 0], pose: { px: 0.6, py: -2.3, pz: 1.0, hx: 22, hy: 26, hz: 2, wx: 10, wy: 14, wz: 0, cx: 8, cy: 14, cz: 0, nx: -28, ny: -44, nz: 0, gx: -0.8, gy: 0.4, gz: 5.4, af: -10, ao: 70, ae: 30, wo: 1, bo: 1 } },
    { t: 0.42, ease: 'out', blade: [116, -4, 0], pose: { px: 0.7, py: -2.5, pz: 1.2, hx: 20, hy: 78, hz: -12, wx: 9, wy: 28, wz: -6, cx: 6, cy: 28, cz: -6, nx: -22, ny: -84, nz: 14, gx: 2.0, gy: -0.2, gz: 3.8, af: -50, ao: 74, ae: 18, bo: 0.5 } },
    { t: 0.7, ease: 'out3', blade: [146, 0, 0], pose: { py: -2.2, hx: 10, hy: 84, gx: 2.4, gy: -0.6, gz: 3.0, wo: 0.5, bo: 0 } },
    { t: 0.92, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.25, pose: REST },
  ], {
    feet: [
      { t: 0.1, ease: 'out', pose: { lx: 1.8, lz: 2.2, lw: 10, rf: 0, rx: -2.2, rz: -2.2, rw: -20, rp: 26 } },
      { t: 0.14, ease: 'linear', pose: { rf: 1, ry: 0.4, rp: 34 } },
      { t: 0.24, ease: 'linear', pose: { rx: -5.2, ry: 0.9, rz: 0.6, rw: 10, rp: 6, lw: 30 } },
      { t: 0.33, ease: 'linear', pose: { rx: -3.6, ry: 0.5, rz: 4.6, rw: 56, rp: -4, lw: 60, lp: 14 } },
      { t: 0.37, ease: 'in', pose: { rx: -2.6, ry: 0, rz: 5.4, rw: 74, lw: 72, lp: 20 } },
      { t: 0.38, ease: 'linear', pose: { rf: 0, rp: 0 } },
      { t: 0.66, pose: { lp: 34, lw: 84 } },
    ],
    aloft: [
      { t: 0.2, ease: 'out', pose: { lx: 1.2, ly: 0.4, lz: -0.4, lw: 10, lp: 60, rx: -4.4, ry: 2.8, rz: -2.4, rw: -20, rp: 40 } },
      { t: 0.32, ease: 'linear', pose: { lx: 1.0, ly: 0.2, lz: -0.2, lw: 40, lp: 66, rx: -5.0, ry: 3.4, rz: 2.4, rw: 40, rp: 10 } },
      { t: 0.44, ease: 'out', pose: { lx: 1.4, ly: 0.8, lz: -1.4, lw: 70, lp: 66, rx: -2.4, ry: 3.6, rz: 4.6, rw: 80, rp: 0 } },
      { t: 1.1, pose: TRAIL },
    ],
  }),
};

// ── 끝을 내는 칼. 0.6초쯤에 땅까지 가른다 ──

/** 칼을 뒤로 끌며 웅크렸다가 두 무릎을 차올리며 솟고, 두 발과 칼을 한꺼번에 땅에 꽂는다. */
export const leap: Form = {
  from: ['R', 'L'],
  clip: new Swing('leap', [
    { t: 0.17, ease: 'out', blade: [-206, -90, 0], pose: { px: 0, py: -3.9, pz: -0.4, hx: 38, hy: -16, hz: 0, wx: 14, wy: -8, wz: 0, cx: 10, cy: -10, cz: 0, nx: -50, ny: 32, nz: 0, gx: -3.4, gy: -2.4, gz: 0.2, two: 0.3, re: 40, le: 34, wo: 0.2, bo: 0.4 } },
    { t: 0.4, ease: 'out', blade: [-150, -90, 0], pose: { py: 4.8, pz: 0.6, hx: -14, hy: -6, wx: -12, wy: 0, cx: -18, cy: 0, nx: 22, ny: 6, gx: -0.7, gy: 4.7, gz: 0.2, two: 1, re: 74, le: 60, wo: 1, bo: 1 } },
    { t: 0.5, ease: 'linear', blade: [-158, -90, 0], pose: { py: 5.1, hx: -16, cx: -21, gy: 4.8, gz: 0 } },
    { t: 0.605, ease: 'in', blade: [4, -90, 0], pose: { py: -1.8, pz: 1.0, hx: 28, hy: 0, wx: 14, cx: 12, nx: -40, ny: 0, gx: -0.6, gy: 0.2, gz: 4.8, wo: 0.4, bo: 0.2 } },
    { t: 0.66, ease: 'out', blade: [18, -90, 0], pose: { py: -4.0, pz: 1.0, hx: 34, wx: 15, cx: 12, nx: -46, gy: 1.4, gz: 4.4, wo: 0.1, bo: 0 } },
    { t: 1.04, ease: 'out3', blade: [17, -90, 0], pose: { py: -3.7, hx: 31, wo: 0 } },
    { t: 1.29, ease: 'inout', blade: [-78, 0, 8], pose: WREST },
    { t: 1.5, pose: REST },
  ], {
    feet: [
      { t: 0.13, ease: 'out', pose: { lx: 2.2, lz: 1.2, lw: 14, rx: -2.2, rz: -1.2, rw: -14 } },
      { t: 0.2, ease: 'in', pose: { lp: 30, rp: 34, lf: 0, rf: 0 } },
      { t: 0.215, ease: 'linear', pose: { lf: 1, rf: 1, ly: 0.6, ry: 0.6, lp: 46, rp: 50 } },
      { t: 0.4, ease: 'out', pose: { lx: 1.5, ly: 7.4, lz: 1.9, lp: 14, rx: -1.5, ry: 6.2, rz: -1.6, rp: 40 } },
      { t: 0.5, ease: 'linear', pose: { ly: 7.9, lz: 2.4, ry: 6.8, rz: -0.8 } },
      { t: 0.596, ease: 'in', pose: { lx: 2.8, ly: 0, lz: 3.0, lw: 18, lp: 0, rx: -2.8, ry: 0, rz: -1.4, rw: -24, rp: 0 } },
      { t: 0.606, ease: 'linear', pose: { lf: 0, rf: 0 } },
      { t: 1.0, pose: { rp: 16 } },
    ],
    aloft: [
      { t: 0.17, ease: 'out', pose: { lx: 1.6, ly: 4.6, lz: 0.4, lp: 30, rx: -1.6, ry: 5.0, rz: -1.6, rp: 50 } },
      { t: 0.4, ease: 'out', pose: { lx: 1.4, ly: 4.6, lz: 1.8, lp: 20, rx: -1.4, ry: 2.6, rz: -2.8, rp: 56 } },
      { t: 0.5, ease: 'linear', pose: { ly: 5.0, lz: 2.4, ry: 3.2 } },
      { t: 0.62, ease: 'in', pose: { lx: 2.0, ly: -0.6, lz: 0.6, lp: 44, rx: -1.8, ry: 0, rz: -2.2, rp: 62 } },
      { t: 1.5, pose: TRAIL },
    ],
  }, 0.03),
};

/** 뒷발을 짚어 무게를 싣고 칼을 머리 뒤로 넘겼다가, 앞발로 땅을 짓밟으며 함께 내리찍는다. 칼이 닿아 세상이 붙들리기 전에 앞발이 땅을 밟는다. 그보다 늦으면 온몸을 뻗고 날아가는 자세로 멈춰 보인다. */
export const hammer: Form = {
  from: ['L', 'R'],
  clip: new Swing('hammer', [
    { t: 0.2, ease: 'out', blade: [-196, -78, 0], pose: { px: 0.2, py: -2.5, pz: -0.9, hx: 14, hy: 18, hz: -5, wx: 4, wy: 10, wz: -3, cx: 0, cy: 12, cz: -4, nx: -12, ny: -38, nz: 8, gx: 0.4, gy: 3.6, gz: 1.9, two: 0.6, re: 76, le: 60, wo: 0.4, bo: 0.3 } },
    { t: 0.4, ease: 'inout', blade: [-106, -90, 0], pose: { px: -0.6, py: -2.2, pz: -1.3, hx: -4, hy: 4, hz: 4, wx: -6, wy: 2, wz: 3, cx: -12, cy: 0, cz: 0, nx: 6, ny: -6, nz: -4, gx: -0.6, gy: 4.9, gz: 0.8, two: 1, re: 70, le: 66, wo: 1, bo: 0.6 } },
    { t: 0.47, ease: 'out', blade: [-124, -90, 0], pose: { py: -1.9, pz: -1.3, hx: -7, cx: -15, nx: 10, gy: 5.0, gz: 0.4 } },
    { t: 0.53, ease: 'in', blade: [-99, -90, 0], pose: { px: 0.2, py: -2.7, pz: 0.3, hx: 12, hy: 0, hz: 0, wx: 2, wy: 0, wz: 0, cx: -8, nx: -8, ny: 0, nz: 0, gx: -0.5, gy: 4.2, gz: 1.8 } },
    { t: 0.57, ease: 'linear', blade: [-54, -90, 0], pose: { py: -2.9, pz: 0.8, hx: 19, wx: 9, cx: 2, nx: -22, gy: 2.4, gz: 3.6 } },
    { t: 0.605, ease: 'linear', blade: [3, -90, 0], pose: { py: -3.0, pz: 1.2, hx: 24, wx: 13, cx: 10, nx: -36, gy: 0.8, gz: 4.7, wo: 0.5, bo: 0.4 } },
    { t: 0.66, ease: 'out', blade: [13, -90, 0], pose: { py: -3.3, pz: 1.4, hx: 26, wx: 15, cx: 12, nx: -42, gy: 2.0, gz: 4.2, wo: 0.1, bo: 0 } },
    { t: 1.04, ease: 'out3', blade: [12, -90, 0], pose: { py: -2.9, hx: 23, wo: 0 } },
    { t: 1.29, ease: 'inout', blade: [-78, 0, 8], pose: WREST },
    { t: 1.5, pose: REST },
  ], {
    feet: [
      { t: 0.03, ease: 'linear', pose: { rf: 1, ry: 0.4, lf: 0, lp: 6 } },
      { t: 0.15, ease: 'inout', pose: { rx: -2.0, ry: 0, rz: -1.5, rw: -34, rp: 0 } },
      { t: 0.16, ease: 'linear', pose: { rf: 0, lp: 24 } },
      { t: 0.22, ease: 'linear', pose: { lf: 1, lx: 1.8, ly: 0.7, lz: 1.6, lp: 14 } },
      { t: 0.4, ease: 'inout', pose: { lx: 1.5, ly: 3.4, lz: 2.8, lw: 0, lp: -8 } },
      { t: 0.47, ease: 'out', pose: { ly: 3.9, lz: 3.2, lp: -12, rp: 0 } },
      { t: 0.53, ease: 'in', pose: { lx: 2.4, ly: 0, lz: 4.3, lp: 0, rp: 30 } },
      { t: 0.535, ease: 'linear', pose: { lf: 0 } },
      { t: 0.6, ease: 'out', pose: { rp: 42 } },
      { t: 1.0, pose: {} },
    ],
    aloft: [
      { t: 0.2, ease: 'out', pose: { lx: 1.6, ly: 2.2, lz: 0.6, lp: 26, rx: -1.5, ry: 1.0, rz: -1.8, rp: 60 } },
      { t: 0.42, ease: 'inout', pose: { lx: 1.5, ly: 6.2, lz: 3.4, lp: 6, rx: -1.3, ry: -0.2, rz: -1.6, rp: 74 } },
      { t: 0.51, ease: 'out', pose: { ly: 6.8, lz: 3.8 } },
      { t: 0.62, ease: 'in', pose: { lx: 2.0, ly: 0.8, lz: 4.0, lp: 10, rx: -1.6, ry: 1.8, rz: -3.8, rp: 78 } },
      { t: 1.5, pose: TRAIL },
    ],
  }, 0.045),
};

/** 걷어차고 튕겨 오른 몸을 뒤집어 내리찍는다. 웅크리는 동안이 없어 다른 끝보다 빠르다. */
export const heel: Form = {
  from: ['R', 'L'],
  clip: new Swing('heel', [
    { t: 0.17, ease: 'out', blade: [-150, -90, 0], pose: { px: 0, py: 3.8, pz: 0.2, hx: -18, hy: -8, hz: 0, wx: -12, wy: 0, wz: 0, cx: -18, cy: 0, cz: 0, nx: 24, ny: 6, nz: 0, gx: -0.7, gy: 4.7, gz: 0.2, two: 1, re: 74, le: 60, wo: 1, bo: 1 } },
    { t: 0.23, ease: 'linear', blade: [-158, -90, 0], pose: { py: 4.1, hx: -20, cx: -20, gy: 4.8, gz: 0 } },
    { t: 0.33, ease: 'in', blade: [4, -90, 0], pose: { py: -1.8, pz: 1.0, hx: 30, hy: 0, wx: 14, cx: 12, nx: -40, ny: 0, gx: -0.6, gy: 0.4, gz: 4.8, wo: 0.4, bo: 0.2 } },
    { t: 0.385, ease: 'out', blade: [20, -90, 0], pose: { py: -3.8, hx: 38, wx: 15, cx: 11, nx: -48, gy: 1.6, gz: 4.4, wo: 0.1, bo: 0 } },
    { t: 0.76, ease: 'out3', blade: [19, -90, 0], pose: { py: -3.5, hx: 34, wo: 0 } },
    { t: 1.0, ease: 'inout', blade: [-78, 0, 8], pose: WREST },
    { t: 1.2, pose: REST },
  ], {
    feet: [
      { t: 0.02, ease: 'linear', pose: { lf: 1, rf: 1 } },
      { t: 0.17, ease: 'out', pose: { lx: 1.6, ly: 3.2, lz: -2.8, lp: 62, rx: -1.6, ry: 6.4, rz: 1.8, rp: 10 } },
      { t: 0.23, ease: 'linear', pose: { ly: 3.6, ry: 6.9, rz: 2.2 } },
      { t: 0.322, ease: 'in', pose: { lx: 2.4, ly: 0, lz: -1.8, lw: 24, lp: 0, rx: -2.4, ry: 0, rz: 3.4, rw: -8, rp: 0 } },
      { t: 0.332, ease: 'linear', pose: { lf: 0, rf: 0 } },
      { t: 0.74, pose: { lp: 22 } },
    ],
    aloft: [
      { t: 0.17, ease: 'out', pose: { lx: 1.4, ly: 2.6, lz: -3.4, lp: 66, rx: -1.4, ry: 5.0, rz: 2.0, rp: 10 } },
      { t: 0.23, ease: 'linear', pose: { ly: 3.0, ry: 5.4 } },
      { t: 0.35, ease: 'in', pose: { lx: 1.8, ly: 1.8, lz: -3.4, lp: 74, rx: -1.8, ry: 0.2, rz: 1.6, rp: 40 } },
      { t: 1.2, pose: TRAIL },
    ],
  }, 0.03),
};

/** 내리꽂히던 몸으로 땅까지 가른다. 칼은 떨어지는 동안(DIVE) 이미 들려 있다. */
export const plunge: Form = {
  from: ['R', 'L'],
  clip: new Swing('plunge', [
    { t: 0.09, ease: 'in', blade: [-14, -90, 0], pose: { px: 0, py: -2.0, pz: 1.0, hx: 28, hy: 0, hz: 0, wx: 14, wy: 0, wz: 0, cx: 12, cy: 0, cz: 0, nx: -40, ny: 0, nz: 0, gx: -0.6, gy: 0.2, gz: 4.8, two: 1, re: 74, le: 60, wo: 0.5, bo: 0.2 } },
    { t: 0.14, ease: 'out', blade: [16, -90, 0], pose: { py: -4.6, pz: 1.2, hx: 40, wx: 16, cx: 11, nx: -50, gy: 1.8, gz: 4.3, wo: 0.2, bo: 0 } },
    { t: 0.54, ease: 'out3', blade: [15, -90, 0], pose: { py: -4.2, hx: 36, wo: 0 } },
    { t: 0.82, ease: 'inout', blade: [-78, 0, 8], pose: WREST },
    { t: 1.05, pose: REST },
  ], {
    feet: [
      { t: 0.02, ease: 'linear', pose: { lf: 1, rf: 1 } },
      { t: 0.08, ease: 'in', pose: { lx: 3.0, ly: 0, lz: 2.6, lw: 24, lp: 0, rx: -3.0, ry: 0, rz: -2.0, rw: -30, rp: 0 } },
      { t: 0.09, ease: 'linear', pose: { lf: 0, rf: 0 } },
      { t: 0.5, pose: { rp: 18 } },
    ],
    aloft: [
      { t: 0.12, ease: 'in', pose: { lx: 2.2, ly: 0.2, lz: 1.8, lp: 10, rx: -2.2, ry: 0.6, rz: -2.0, rp: 40 } },
      { t: 1.05, pose: TRAIL },
    ],
  }, 0.03),
};

// ── 여는 칼 ──

/** 왼쪽으로 미끄러져 돌며 벤다. 가는 쪽으로 몸을 던져 눕히고 칼은 어깨 위까지 걷어 올린다. */
export const carve: Form = {
  from: ['R', 'L'],
  clip: new Swing('carve', [
    { t: 0.08, ease: 'out', blade: [-104, 24, 6], pose: { px: -0.4, py: -2.6, pz: -0.2, hx: 16, hy: -32, hz: -18, wx: 8, wy: -14, wz: -7, cx: 6, cy: -18, cz: -5, nx: -20, ny: 54, nz: 18, gx: -4.1, gy: -2.6, gz: 1.8, two: 0, re: 44, af: 36, ao: 44, at: 0, ae: 44, wo: 0.9, bo: 1 } },
    { t: 0.17, ease: 'in', blade: [0, 24, 2], pose: { px: 0, py: -2.4, pz: 0.8, hx: 12, hy: 10, hz: -16, wx: 4, wy: 10, wz: -6, cx: 0, cy: 14, cz: -4, nx: -10, ny: -22, nz: 14, gx: -1.0, gy: -1.2, gz: 5.0, af: -20, ao: 56, ae: 30 } },
    { t: 0.26, ease: 'out', blade: [104, 28, -4], pose: { py: -1.8, pz: 0.8, hx: 4, hy: 44, hz: -10, wx: 0, wy: 20, wz: -3, cx: -6, cy: 26, cz: 0, nx: 0, ny: -66, nz: 8, gx: 2.0, gy: 1.6, gz: 3.6, af: -44, ao: 62, ae: 22, bo: 0.5 } },
    { t: 0.48, ease: 'out3', blade: [134, 28, -6], pose: { py: -1.5, hy: 48, gx: 2.4, gy: 1.6, gz: 2.6, wo: 0.5, bo: 0 } },
    { t: 0.72, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.0, pose: REST },
  ], {
    feet: [
      { t: 0.03, ease: 'linear', pose: { rf: 1, lf: 1 } },
      { t: 0.1, ease: 'out', pose: { lx: 3.4, ly: 0.05, lz: 1.8, lw: 34, lp: 0, rx: -2.4, ry: 0.9, rz: -3.4, rw: -20, rp: 40 } },
      { t: 0.24, ease: 'linear', pose: { lx: 3.0, lz: 2.6, lw: 40, rx: -3.4, ry: 0.5, rz: -2.6, rp: 34 } },
      { t: 0.27, ease: 'linear', pose: { ly: 0, ry: 0, rp: 20 } },
      { t: 0.28, ease: 'linear', pose: { rf: 0, lf: 0 } },
      { t: 0.46, pose: {} },
    ],
    aloft: [
      { t: 0.08, ease: 'out', pose: { lx: 2.8, ly: 3.0, lz: 1.4, lw: 20, lp: 6, rx: -2.6, ry: 1.6, rz: -3.4, rw: -20, rp: 56 } },
      { t: 0.2, ease: 'inout', pose: { lx: 2.6, ly: 1.6, lz: 0.6, lp: 26, rx: -3.6, ry: 1.0, rz: -2.6, rp: 60 } },
      { t: 1.0, pose: TRAIL },
    ],
  }, 0.045),
};

/** 오른쪽으로 미끄러져 돌며 벤다. 오른 다리를 멀리 뻗고 낮게 앉아 무릎 높이까지 깎아 내린다. */
export const skim: Form = {
  from: ['R', 'L'],
  clip: new Swing('skim', [
    { t: 0.08, ease: 'out', blade: [-108, -16, 0], pose: { px: 0.3, py: -3.4, pz: -0.4, hx: 24, hy: -30, hz: 18, wx: 10, wy: -14, wz: 7, cx: 8, cy: -18, cz: 5, nx: -34, ny: 54, nz: -18, gx: -4.6, gy: 0.4, gz: 1.6, two: 0, re: 60, af: 24, ao: 60, at: 0, ae: 34, wo: 0.9, bo: 1 } },
    { t: 0.17, ease: 'in', blade: [0, -16, 2], pose: { px: 0, py: -3.6, pz: 0.8, hx: 30, hy: 12, hz: 16, wx: 12, wy: 10, wz: 6, cx: 8, cy: 14, cz: 5, nx: -42, ny: -26, nz: -14, gx: -0.8, gy: 0.2, gz: 5.2, af: -30, ao: 70, ae: 20 } },
    { t: 0.26, ease: 'out', blade: [106, -4, 2], pose: { py: -3.2, pz: 1.0, hx: 26, hy: 46, hz: 12, wx: 8, wy: 20, cx: 6, cy: 26, nx: -32, ny: -76, gx: 2.0, gy: -0.8, gz: 3.8, af: -50, ao: 72, ae: 16, bo: 0.5 } },
    { t: 0.48, ease: 'out3', blade: [134, 2, 0], pose: { py: -2.7, hx: 22, hy: 50, gx: 2.4, gz: 2.8, wo: 0.5, bo: 0 } },
    { t: 0.72, ease: 'inout', blade: [0, -10, 14], pose: GATHER },
    { t: 1.0, pose: REST },
  ], {
    feet: [
      { t: 0.03, ease: 'linear', pose: { rf: 1, lf: 1 } },
      { t: 0.1, ease: 'out', pose: { lx: 1.8, ly: 0.5, lz: -2.6, lw: 30, lp: 36, rx: -4.4, ry: 0.05, rz: 2.0, rw: -30, rp: 0 } },
      { t: 0.24, ease: 'linear', pose: { lx: 2.2, lz: -3.0, rx: -4.0, rz: 2.6, rw: -10 } },
      { t: 0.27, ease: 'linear', pose: { ly: 0, ry: 0, lp: 30 } },
      { t: 0.28, ease: 'linear', pose: { rf: 0, lf: 0 } },
      { t: 0.46, pose: {} },
    ],
    aloft: [
      { t: 0.08, ease: 'out', pose: { lx: 2.4, ly: 3.4, lz: -3.2, lw: 20, lp: 66, rx: -3.4, ry: 3.4, rz: 2.0, rw: -20, rp: 0 } },
      { t: 0.2, ease: 'inout', pose: { lx: 2.0, ly: 3.0, lz: -3.8, lp: 72, rx: -4.0, ry: 2.6, rz: 2.6, rp: 6 } },
      { t: 1.0, pose: TRAIL },
    ],
  }, 0.045),
};

/** 돌격하던 무게를 칼끝에 모아 꿰뚫고, 꿴 채로 밀고 간다. 발끝부터 칼끝까지 한 줄로 눕는다. */
export const pierce: Form = {
  from: ['R', 'L'],
  clip: new Swing('pierce', [
    { t: 0.09, ease: 'out', blade: [-6, 0, 2], pose: { px: 0, py: -1.8, pz: -0.8, hx: 30, hy: -30, hz: 4, wx: 8, wy: -12, wz: 2, cx: 4, cy: -16, cz: 0, nx: -34, ny: 54, nz: -4, gx: -5.0, gy: -1.2, gz: 0.4, two: 0, re: 60, af: 60, ao: 40, at: 0, ae: 20, wo: 1, bo: 1 } },
    { t: 0.17, ease: 'in', blade: [0, 0, 1], pose: { py: -2.0, pz: 1.6, hx: 40, hy: 24, hz: -4, wx: 8, wy: 14, wz: -2, cx: 2, cy: 22, nx: -40, ny: -52, nz: 4, gx: -2.9, gy: 1.6, gz: 5.6, af: -50, ao: 56, ae: 14 } },
    { t: 0.32, ease: 'out', blade: [0, 0, 1], pose: { pz: 1.8, hy: 28, cy: 24, ny: -58, gz: 5.7, bo: 0.8 } },
    { t: 0.42, blade: [-14, 0, 4], pose: { py: -2.4, hx: 28, bo: 0.2 } },
    { t: 0.64, ease: 'out3', blade: [-46, 0, 6], pose: { py: -1.8, pz: 0.4, hx: 14, hy: 6, hz: 0, wy: 2, wz: 0, cy: 4, nx: -14, ny: -6, nz: 0, gx: -3.6, gy: -1.6, gz: 2.8, wo: 0.5, bo: 0 } },
    { t: 1.0, pose: REST },
  ], {
    feet: [
      { t: 0.02, ease: 'linear', pose: { lf: 1, rf: 1 } },
      { t: 0.09, ease: 'out', pose: { lx: 1.5, ly: 1.6, lz: -2.4, lw: 4, lp: 50, rx: -1.6, ry: 2.6, rz: -1.6, rw: -8, rp: 44 } },
      { t: 0.17, ease: 'in', pose: { lx: 1.6, ly: 1.5, lz: -5.4, lp: 72, rx: -1.8, ry: 0.4, rz: 4.2, rp: -4 } },
      { t: 0.31, ease: 'linear', pose: { ly: 1.0, lz: -5.0, lp: 60, ry: 0.1, rz: 4.6 } },
      { t: 0.35, ease: 'in', pose: { ly: 0, lz: -3.6, lp: 34, ry: 0, rp: 0 } },
      { t: 0.36, ease: 'linear', pose: { lf: 0, rf: 0 } },
      { t: 0.56, pose: {} },
    ],
    aloft: [
      { t: 0.09, ease: 'out', pose: { lx: 1.3, ly: 2.6, lz: -3.2, lp: 66, rx: -1.4, ry: 4.4, rz: -1.0, rp: 40 } },
      { t: 0.17, ease: 'in', pose: { lx: 1.2, ly: 3.2, lz: -6.0, lp: 82, rx: -1.4, ry: 5.0, rz: 1.8, rp: 20 } },
      { t: 0.34, ease: 'linear', pose: { ly: 3.0, lz: -5.8, ry: 4.6, rz: 1.4 } },
      { t: 1.0, pose: TRAIL },
    ],
  }, 0.03),
};
