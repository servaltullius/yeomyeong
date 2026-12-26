// 잔광의 동작. 줄 끊긴 인형처럼 늘어져 떠다니다가, 벨 때만 줄이 당겨진 듯 튄다.
import { type AfterMove, type FoeAttack } from './foeMotions';
import type { RoundSpec } from '../game/rounds';
import { Clip, STAND, type KeyFrame, type Pose } from './pose';

/** 떠 있는 모습. 고개가 꺾였고 칼끝이 땅에 닿을 듯 늘어진다. */
export const GLIDE: Pose = {
  ...STAND,
  px: 0, py: 0.7, pz: 0, hx: 12, hy: -14, hz: 0, wx: 10, wy: -6, wz: 0, cx: 17, cy: -8, cz: 5, nx: -6, ny: 20, nz: 19,
  gx: -3.3, gy: -4.5, gz: 1.2, az: -44, el: -20, ro: 40, two: 0, re: 12, le: 10,
  af: 10, ao: 8, at: 0, ae: 10,
  lx: 0.95, ly: 1.5, lz: -0.5, lw: 6, lp: 38, rx: -1.05, ry: 2.2, rz: -1.7, rw: -12, rp: 52,
  wo: 0.35, bo: 0.4, air: 1,
};

/** 하늘에서 소리 없이 내려온다. */
export const AFTER_DROP: Pose = { ...GLIDE, hx: 4, wx: 4, cx: 8, nx: 24, nz: 26, af: 4, ao: 26, ae: 6, gx: -4.2, gz: 0.4, az: -70, el: -52, lz: -0.2, rz: -0.9, wo: 1, bo: 0.7 };

const PLANT: Partial<Pose> = { air: 0, ly: 0, ry: 0, lp: 0, rp: 0 };

/** 오른쪽 뒤로 감았다가 왼쪽으로 벤다. */
const coilR: Partial<Pose> = {
  py: -1.6, pz: -0.5, hx: 14, hy: -46, wx: 6, wy: -18, cx: 8, cy: -26, cz: 0, nx: -14, ny: 78, nz: 4,
  gx: -3.9, gy: -0.6, gz: -1.4, az: -150, el: 22, ro: 96, two: 0, re: 60, af: 46, ao: 32, at: 0, ae: 66,
  lx: 1.9, lz: 2.6, lw: 4, rx: -2.0, rz: -2.6, rw: -44, ...PLANT, wo: 0.8, bo: 0.3,
};
const cutR: Partial<Pose> = {
  py: -1.5, pz: 0.9, hx: 12, hy: 10, wx: 6, wy: 10, cx: 4, cy: 14, nx: -10, ny: -20, nz: 0,
  gx: -1.0, gy: -1.5, gz: 4.9, az: -4, el: 0, ro: 98, af: -12, ao: 46, ae: 36,
  lz: -2.8, lp: 26, lw: 26, rz: 3.3, rw: -6, air: 1, wo: 1, bo: 1,
};
const pastR: Partial<Pose> = { hy: 36, wy: 18, cy: 24, ny: -52, gx: 2.0, gy: 0.1, gz: 3.6, az: 110, el: 12, ro: 100, af: -30, ao: 54, ae: 24, lz: -3.2, bo: 0.3 };

/** 왼쪽 뒤로 감았다가 오른쪽으로 벤다. */
const coilL: Partial<Pose> = {
  py: -1.6, pz: -0.3, hx: 12, hy: 46, wx: 6, wy: 20, cx: 6, cy: 28, cz: 0, nx: -10, ny: -74, nz: -4,
  gx: 2.2, gy: 0.8, gz: 2.0, az: 148, el: 20, ro: -94, two: 0.9, re: 60, le: 50,
  lx: 2.2, lz: -2.7, lw: 42, rx: -2.0, rz: 2.5, rw: 4, ...PLANT, wo: 0.8, bo: 0.3,
};
const cutL: Partial<Pose> = {
  py: -1.8, pz: 0.9, hx: 14, hy: -8, wx: 6, wy: -10, cx: 6, cy: -12, nx: -12, ny: 26, nz: 0,
  gx: -0.4, gy: -1.5, gz: 5.0, az: -2, el: -2, ro: -90, two: 0.4,
  lx: 2.1, lz: 3.5, ly: 0.2, lw: 0, rx: -2.2, rz: -2.9, rp: 28, rw: -30, air: 1, wo: 1, bo: 1,
};
const pastL: Partial<Pose> = { hy: -38, wy: -20, cy: -26, ny: 66, gx: -3.8, gy: -1.6, gz: 2.8, az: -118, el: -6, ro: -88, two: 0, af: 30, ao: 64, at: 0, ae: 18, ly: 0, rz: -3.4, bo: 0.3 };

/** 감고, 멈칫하고, 벤다. at은 칼이 맞는 때다. */
const slashAt = (at: number, side: 'R' | 'L', coil = 0.3): KeyFrame[] => {
  const [wind, cut, past] = side === 'R' ? [coilR, cutR, pastR] : [coilL, cutL, pastL];
  return [
    { t: at - coil * 0.4, ease: 'out', pose: wind },
    { t: at - 0.05, ease: 'linear', pose: { bo: 1, wo: 1 } },
    { t: at + 0.03, ease: 'in', pose: cut },
    { t: at + 0.11, ease: 'out', pose: past },
  ];
};

/** 몸을 옆으로 틀어 겨눴다가 찌른다. at은 칼끝이 닿는 때, coil은 겨누는 시간이다. */
const thrustAt = (at: number, coil: number): KeyFrame[] => [
  { t: at - coil, ease: 'out', pose: { ...PLANT, py: -2.6, pz: -1.0, hx: 16, hy: -50, wx: 4, wy: -18, cx: 4, cy: -22, cz: 0, nx: -16, ny: 82, nz: 6, gx: -4.3, gy: 0.5, gz: 1.7, az: 89, el: 3, ro: 0, two: 0, re: 74, af: 8, ao: 82, at: 0, ae: 8, lx: 1.2, lz: 3.3, lw: 4, rx: -1.3, rz: -3.3, rw: -70, wo: 1, bo: 0.3 } },
  { t: at - 0.08, ease: 'linear', pose: { py: -2.9, gx: -4.7, bo: 1 } },
  { t: at + 0.02, ease: 'in', pose: { py: -2.0, pz: 1.2, hx: 22, hy: 8, wx: 6, wy: 8, cx: 4, cy: 12, nx: -26, ny: -22, nz: 0, gx: -0.7, gy: -0.8, gz: 5.3, az: -27, el: 26, re: 40, af: -44, ao: 44, ae: 16, lz: -3.6, lp: 34, rz: 3.8, rw: 0, air: 1 } },
  { t: at + 0.16, ease: 'linear', pose: { el: 27 } },
];

const REST: KeyFrame = { t: 0, ease: 'inout', pose: { ...GLIDE } };
const home = (t: number): KeyFrame => ({ ...REST, t });

/** 승부수를 던지기 전에 온 힘을 모으는 몸. 떠 있던 몸이 땅을 딛고 깊이 웅크려 칼을 뒤로 감는다. */
export const AFTER_COIL: Partial<Pose> = { ...coilR, py: -3.0, hx: 28, cx: 14, nx: -34 };

/** 온 힘을 쏟은 뒤 칼을 짚고 늘어진다. */
const slump: Partial<Pose> = {
  py: -3.9, pz: -0.2, hx: 26, hy: -8, wx: 14, wy: 0, cx: 20, cy: 0, cz: 6, nx: 12, ny: 0, nz: 22,
  gx: -2.4, gy: -2.6, gz: 3.8, az: -10, el: -20, ro: 0, two: 0, af: 8, ao: 10, at: 0, ae: 8,
  lx: 1.8, lz: 2.8, lw: 8, rx: -1.8, rz: -2.6, rw: -12, ...PLANT, rp: 34, wo: 0, bo: 0,
};

/** 칼이 날려 보낸 초승달. 누운 것은 뛰어넘고, 선 것은 옆으로 비킨다. */
const FLAT: RoundSpec = { kind: 'crescent', speed: 118, life: 1.5, damage: 15, impact: 34, girth: 6.5, tall: 1.1 };
const UPRIGHT: RoundSpec = { kind: 'crescent', speed: 138, life: 1.4, damage: 19, impact: 44, girth: 1.0, tall: 8 };
const EDGE = [{ bone: 'chest', at: [0, 1.2, 5.5] }] as const;

export const AFTER_ATTACKS: Readonly<Record<AfterMove, FoeAttack>> = {
  /** 멀리서 칼을 휘둘러 초승달을 잇달아 날린다. */
  crescent: {
    needs: 'back',
    clip: new Clip('after-crescent', [
      ...slashAt(0.7, 'R', 0.9),
      ...slashAt(1.22, 'L', 0.5),
      ...slashAt(1.95, 'R', 0.7),
      home(3.0),
    ], 0.04, GLIDE),
    blows: [],
    aim: [0, 1.95],
    tell: 0.34,
    volleys: [
      { at: 0.72, round: FLAT, count: 1, gap: 0, from: EDGE, spread: 0, lead: 0.35 },
      { at: 1.24, round: FLAT, count: 1, gap: 0, from: EDGE, spread: 0, lead: 0.7 },
      { at: 1.97, round: UPRIGHT, count: 1, gap: 0, from: EDGE, spread: 0, lead: 1 },
    ],
    link: 2.34,
  },
  /** 이연참. 갔다가 되돌아온다. */
  twin: {
    clip: new Clip('after-twin', [
      ...slashAt(0.74, 'R', 0.9),
      ...slashAt(1.36, 'L', 0.5),
      { t: 1.56, pose: { rp: 0, air: 0 } },
      { t: 2.0, ease: 'out3', pose: { hy: -44, az: -136, el: -14, wo: 0.3, bo: 0 } },
      home(2.7),
    ], 0.04, GLIDE),
    blows: [
      { aim: [0, 0.62], turn: 8, tell: 0.34, lunge: [0.6, 0.8, 24], stop: 9.5, hit: [0.7, 0.84], damage: 15, shove: 24 },
      { aim: [0.86, 1.24], turn: 10, tell: 0.96, lunge: [1.2, 1.42, 28], stop: 9, hit: [1.32, 1.46], damage: 18, shove: 36 },
    ],
    link: 1.6,
  },
  /** 삼연참. 마지막 한 번은 한 박자 늦게 내리꽂는다. 서두르면 먼저 피해 버린다. */
  wheel: {
    clip: new Clip('after-wheel', [
      ...slashAt(0.72, 'L', 0.9),
      ...slashAt(1.32, 'R', 0.5),
      { t: 1.72, ease: 'out', pose: { ...PLANT, py: 1.6, pz: -0.6, hx: -12, hy: -6, wx: -10, wy: 0, cx: -14, cy: 0, nx: 18, ny: 4, gx: -0.7, gy: 4.6, gz: 0.4, az: 0, el: 138, ro: 0, two: 1, re: 74, le: 60, lx: 1.5, ly: 1.4, lz: 1.6, lp: 20, rx: -1.5, ry: 0.6, rz: -2.2, rp: 40, air: 1, wo: 1, bo: 0.5 } },
      { t: 2.2, ease: 'linear', pose: { py: 2.2, hx: -15, cx: -18, el: 148, gy: 4.8, bo: 1 } },
      { t: 2.34, ease: 'in3', pose: { py: -2.4, pz: 1.2, hx: 24, hy: 0, wx: 14, cx: 13, nx: -32, ny: 0, gx: -0.6, gy: -1.6, gz: 4.6, az: 0, el: 6, lx: 1.9, ly: 0, lz: 3.2, lp: 0, rx: -1.8, ry: 0, rz: -2.6, rp: 10, air: 0.6, bo: 0.4 } },
      { t: 2.4, ease: 'out', pose: { ...PLANT, py: -3.0, hx: 28, el: 3, wo: 0.2, bo: 0 } },
      { t: 3.1, ease: 'out3', pose: { py: -2.8 } },
      home(3.8),
    ], 0.04, GLIDE),
    blows: [
      { aim: [0, 0.6], turn: 8, tell: 0.32, lunge: [0.58, 0.78, 24], stop: 9.5, hit: [0.68, 0.82], damage: 14, shove: 22 },
      { aim: [0.84, 1.2], turn: 10, tell: 0.92, lunge: [1.16, 1.38, 28], stop: 9.5, hit: [1.28, 1.42], damage: 14, shove: 22 },
      { aim: [1.44, 2.14], turn: 7, tell: 1.9, lunge: [2.16, 2.34, 24], stop: 10, hit: [2.26, 2.36], damage: 28, shove: 42, slam: { at: 2.34, radius: 7 } },
    ],
  },
  /** 몸을 옆으로 틀어 겨눴다가 한 줄로 꿰뚫는다. */
  lance: {
    clip: new Clip('after-lance', [
      { t: 0.42, ease: 'out', pose: { py: -2.6, pz: -1.0, hx: 16, hy: -50, wx: 4, wy: -18, cx: 4, cy: -22, cz: 0, nx: -16, ny: 82, nz: 6, gx: -4.3, gy: 0.5, gz: 1.7, az: 89, el: 3, ro: 0, two: 0, re: 74, af: 8, ao: 82, at: 0, ae: 8, lx: 1.2, lz: 3.3, lw: 4, rx: -1.3, rz: -3.3, rw: -70, ...PLANT, wo: 1, bo: 0.3 } },
      { t: 0.8, ease: 'linear', pose: { py: -2.9, gx: -4.7, bo: 1 } },
      { t: 0.9, ease: 'in', pose: { py: -2.0, pz: 1.2, hx: 22, hy: 8, wx: 6, wy: 8, cx: 4, cy: 12, nx: -26, ny: -22, nz: 0, gx: -0.7, gy: -0.8, gz: 5.3, az: -27, el: 26, re: 40, af: -44, ao: 44, ae: 16, lz: -3.6, lp: 34, rz: 3.8, rw: 0, air: 1 } },
      { t: 1.08, ease: 'linear', pose: { el: 27 } },
      { t: 1.4, ease: 'out', pose: { ...PLANT, py: -2.4, lz: -3.0, bo: 0, wo: 0.4 } },
      { t: 1.8, ease: 'out3', pose: { el: 18, gy: -1.6 } },
      home(2.5),
    ], 0.03, GLIDE),
    // 발이 지붕보다 딛고 오를 수 있는 턱(terrain의 STEP) 넘게 낮으면 지붕 끝의 벽에 막혀 여명에게 닿지 못한다. 가장 높은 지붕에도 내지르기 전에 올라서야 하므로 일찍 뛴다
    blows: [{ aim: [0, 0.76], turn: 9, tell: 0.5, lunge: [0.84, 1.04, 48], stop: 11, hit: [0.88, 1.08], damage: 24, shove: 48, vault: { from: 0.34, to: 1.2, high: 6, over: -0.5 } }],
    link: 1.2,
    veers: [{ from: 0.08, to: 0.5, speed: 34, keep: 20 }],
  },
  /** 솟아올라 머리 위에서 내리꽂힌다. */
  dive: {
    needs: 'jets',
    clip: new Clip('after-dive', [
      { t: 0.28, ease: 'out', pose: { ...PLANT, py: -3.0, hx: 28, hy: -10, wx: 8, cx: 10, cz: 0, nx: -24, nz: 0, gx: -3.6, gy: -3.0, gz: -0.4, az: -130, el: -8, ro: 90, af: -30, ao: 34, ae: 40, lx: 1.9, lz: 1.6, rx: -1.9, rz: -1.8, wo: 0.2, bo: 0.4 } },
      { t: 0.36, ease: 'in', pose: { bo: 1, wo: 1, air: 0.4 } },
      { t: 0.8, ease: 'out3', pose: { py: 13, hx: -8, hy: 0, wx: -8, wy: 0, cx: -12, cy: 0, nx: 34, ny: 0, gx: -0.7, gy: 4.4, gz: 1.4, az: 0, el: 110, ro: 0, two: 1, re: 74, le: 60, lx: 1.3, ly: 13.6, lz: -0.6, lp: 44, rx: -1.3, ry: 15, rz: -2.4, rp: 54, air: 1 } },
      { t: 1.14, ease: 'inout', pose: { py: 13.4, hx: 26, wx: 10, cx: 12, nx: -6, gy: 1.2, gz: 4.4, el: -30, bo: 0.5 } },
      { t: 1.2, ease: 'linear', pose: { bo: 1 } },
      { t: 1.32, ease: 'in', pose: { py: -2.2, pz: 0.4, hx: 26, gx: -0.6, gy: -1.2, gz: 4.3, el: -12, lx: 2.4, ly: 0, lz: 2.4, lp: 0, rx: -2.2, ry: 0, rz: -2.2, rp: 12, bo: 0.6 } },
      { t: 1.4, ease: 'out', pose: { ...PLANT, py: -3.2, hx: 30, wo: 0.3, bo: 0 } },
      { t: 2.2, ease: 'out3', pose: { py: -3.0 } },
      home(2.9),
    ], 0.02, GLIDE),
    blows: [{ aim: [0, 1.08], turn: 9, tell: 0.92, lunge: [0.4, 1.1, 50], stop: 6.5, hit: [1.28, 1.36], damage: 27, shove: 40, slam: { at: 1.31, radius: 9 } }],
    link: 1.56,
  },
  /** 흘려 피한 다음의 되받아치기. */
  riposte: {
    needs: 'legs',
    clip: new Clip('after-riposte', [
      ...slashAt(0.52, 'R', 0.9),
      { t: 1.1, ease: 'out3', pose: { ...PLANT, hy: 40, az: 124, el: 16, wo: 0.3, bo: 0 } },
      home(1.75),
    ], 0.04, GLIDE),
    blows: [{ aim: [0, 0.42], turn: 12, tell: 0.12, lunge: [0.38, 0.58, 26], stop: 9.5, hit: [0.48, 0.62], damage: 24, shove: 26 }],
  },
  /** 네 번 꿰뚫고 지나간다. 마지막은 늦게 온다. 끝나면 힘이 빠져 오래 늘어진다. */
  storm: {
    needs: 'core',
    clip: new Clip('after-storm', [
      { t: 0.45, ease: 'out', pose: { ...GLIDE, py: 1.8, hx: -10, wx: -8, cx: -12, cz: 0, nx: 20, nz: 0, af: 10, ao: 74, ae: 20, gx: -4.6, gy: -1.4, gz: 1.0, az: -80, el: -14, wo: 1, bo: 1 } },
      ...slashAt(1.1, 'R', 0.7),
      ...slashAt(1.86, 'L', 0.6),
      ...slashAt(2.62, 'R', 0.6),
      ...slashAt(3.58, 'L', 0.9),
      { t: 3.9, ease: 'out', pose: { ...PLANT, bo: 0, wo: 0.6 } },
      { t: 4.4, ease: 'inout', pose: slump },
      { t: 5.7, ease: 'inout', pose: { cx: 24, nx: 18 } },
      home(6.4),
    ], 0.03, GLIDE),
    blows: [
      { aim: [0, 1.0], turn: 12, tell: 0.72, lunge: [1.04, 1.22, 34], hit: [1.06, 1.22], damage: 15, shove: 20, through: true },
      { aim: [1.3, 1.76], turn: 16, tell: 1.46, lunge: [1.8, 1.98, 34], hit: [1.82, 1.98], damage: 15, shove: 20, through: true },
      { aim: [2.06, 2.52], turn: 16, tell: 2.22, lunge: [2.56, 2.74, 34], hit: [2.58, 2.74], damage: 15, shove: 20, through: true },
      { aim: [2.82, 3.48], turn: 16, tell: 3.16, lunge: [3.52, 3.7, 34], hit: [3.54, 3.7], damage: 26, shove: 44, through: true },
    ],
  },
  /** 거짓 베기. 감았던 칼을 풀며 옆으로 스며들어 다른 것으로 바꿔 덤빈다. 눈이 번쩍이지 않으면 거짓이다. */
  feint: {
    clip: new Clip('after-feint', [
      { t: 0.26, ease: 'out', pose: coilR },
      { t: 0.4, ease: 'in', pose: { ...coilR, hy: -30, cy: -14, az: -112, el: 10, bo: 0.8 } },
      { t: 0.62, ease: 'out', pose: { ...GLIDE, hz: -16, bo: 1, wo: 1 } },
      home(1.3),
    ], 0.03, GLIDE),
    blows: [],
    aim: [0, 0.62],
    link: 0.56,
    veers: [{ from: 0.26, to: 0.56, speed: 64, keep: 16 }],
  },
  /** 등 뒤로 돌아간 것까지 몸을 돌려 벤다. */
  spin: {
    clip: new Clip('after-spin', [
      ...slashAt(0.66, 'L', 0.8),
      { t: 1.2, ease: 'out3', pose: { ...PLANT, hy: -44, az: -136, el: -14, wo: 0.3, bo: 0 } },
      home(1.95),
    ], 0.04, GLIDE),
    blows: [{ aim: [0, 0.54], turn: 13, tell: 0.27, lunge: [0.52, 0.72, 24], stop: 9.5, hit: [0.62, 0.76], damage: 17, shove: 30 }],
    link: 0.92,
  },
  /** 남은 것이 칼뿐일 때, 자리를 옮겨 가며 세 번 찌른다. 마지막은 한 박자 늦고 깊다. */
  needle: {
    clip: new Clip('after-needle', [
      ...thrustAt(0.86, 0.5),
      ...thrustAt(1.62, 0.42),
      ...thrustAt(2.62, 0.7),
      { t: 3.0, ease: 'out', pose: { ...PLANT, bo: 0, wo: 0.3 } },
      { t: 3.5, ease: 'inout', pose: slump },
      { t: 4.2, ease: 'linear', pose: { cx: 23 } },
      home(5.0),
    ], 0.03, GLIDE),
    blows: [
      { aim: [0, 0.76], turn: 11, tell: 0.5, lunge: [0.82, 1.0, 34], stop: 11, hit: [0.86, 1.02], damage: 15, shove: 22, vault: { from: 0.34, to: 1.14, high: 6, over: -0.5 } },
      { aim: [1.08, 1.52], turn: 14, tell: 1.26, lunge: [1.58, 1.76, 34], stop: 11, hit: [1.62, 1.78], damage: 15, shove: 22 },
      { aim: [1.84, 2.52], turn: 14, tell: 2.26, lunge: [2.58, 2.76, 40], stop: 10.5, hit: [2.62, 2.8], damage: 24, shove: 44 },
    ],
    veers: [{ from: 0.08, to: 0.5, speed: 40, keep: 18 }, { from: 1.1, to: 1.4, speed: 62, keep: 16 }, { from: 1.88, to: 2.3, speed: 58, keep: 18 }],
  },
  /** 마지막 승부. 둘레를 돌며 칼바람을 네 번 뿌리고, 하늘에서 내리꽂힌 다음, 온몸으로 꿰뚫고 지나간다. 다 쏟고 나면 오래 늘어진다. */
  requiem: {
    clip: new Clip('after-requiem', [
      { t: 0.5, ease: 'out', pose: { ...GLIDE, py: 1.8, hx: -10, wx: -8, cx: -12, cz: 0, nx: 20, nz: 0, af: 10, ao: 74, ae: 20, gx: -4.6, gy: -1.4, gz: 1.0, az: -80, el: -14, wo: 1, bo: 1 } },
      ...slashAt(1.16, 'R', 0.7),
      ...slashAt(1.78, 'L', 0.52),
      ...slashAt(2.4, 'R', 0.52),
      ...slashAt(3.02, 'L', 0.52),
      { t: 3.6, ease: 'out3', pose: { ...PLANT, py: 13, hx: -8, hy: 0, wx: -8, wy: 0, cx: -12, cy: 0, cz: 0, nx: 34, ny: 0, nz: 0, gx: -0.7, gy: 4.4, gz: 1.4, az: 0, el: 110, ro: 0, two: 1, re: 74, le: 60, lx: 1.3, ly: 13.6, lz: -0.6, lp: 44, rx: -1.3, ry: 15, rz: -2.4, rp: 54, air: 1, wo: 1, bo: 1 } },
      { t: 4.14, ease: 'inout', pose: { py: 13.4, hx: 26, wx: 10, cx: 12, nx: -6, gy: 1.2, gz: 4.4, el: -30 } },
      { t: 4.28, ease: 'in', pose: { py: -2.2, pz: 0.4, hx: 26, gx: -0.6, gy: -1.2, gz: 4.3, el: -12, lx: 2.4, ly: 0, lz: 2.4, lp: 0, rx: -2.2, ry: 0, rz: -2.2, rp: 12, bo: 0.6 } },
      { t: 4.36, ease: 'out', pose: { ...PLANT, py: -3.2, hx: 30, wo: 0.6, bo: 0.2 } },
      ...slashAt(5.24, 'R', 0.9),
      { t: 5.56, ease: 'out', pose: { ...PLANT, bo: 0, wo: 0.4 } },
      { t: 6.06, ease: 'inout', pose: slump },
      { t: 7.9, ease: 'linear', pose: { cx: 25, nx: 18 } },
      home(8.6),
    ], 0.03, GLIDE),
    blows: [
      { aim: [0, 4.04], turn: 9, tell: 3.88, lunge: [3.3, 4.04, 70], stop: 6.5, far: 70, hit: [4.24, 4.32], damage: 17, shove: 36, slam: { at: 4.27, radius: 10 } },
      { aim: [4.4, 5.14], turn: 14, tell: 4.84, lunge: [5.18, 5.38, 38], hit: [5.2, 5.38], damage: 19, shove: 46, through: true },
    ],
    volleys: [
      { at: 1.18, round: { ...FLAT, damage: 8 }, count: 1, gap: 0, from: EDGE, spread: 0, lead: 0.35, needs: 'back' },
      { at: 1.8, round: { ...UPRIGHT, damage: 8 }, count: 1, gap: 0, from: EDGE, spread: 0, lead: 0.7, needs: 'back' },
      { at: 2.42, round: { ...FLAT, damage: 8 }, count: 1, gap: 0, from: EDGE, spread: 0, lead: 0.35, needs: 'back' },
      { at: 3.04, round: { ...UPRIGHT, damage: 8 }, count: 1, gap: 0, from: EDGE, spread: 0, lead: 1, needs: 'back' },
    ],
    veers: [{ from: 0.4, to: 3.1, speed: 34, keep: 40 }],
  },
};

/** 날개를 활짝 펴고 몸을 젖힌다. */
export const AFTER_IGNITE = new Clip('after-ignite', [
  { t: 0.3, ease: 'out', pose: { ...PLANT, py: -3.0, hx: 30, wx: 16, cx: 24, cz: 0, nx: 24, nz: 0, gx: -2.6, gy: -2.8, gz: 2.4, az: -20, el: -10, af: 24, ao: 6, ae: 60, lx: 1.7, lz: 1.8, rx: -1.7, rz: -1.8, wo: 0, bo: 0 } },
  { t: 0.62, ease: 'in3', pose: { air: 1, py: 2.6, hx: -14, wx: -12, cx: -20, nx: 28, gx: -4.9, gy: -0.6, gz: 0.2, az: -96, el: 10, af: -10, ao: 88, ae: 14, lx: 1.0, ly: 3.0, lz: -0.4, lp: 40, rx: -1.1, ry: 3.8, rz: -1.4, rp: 54, wo: 1.25, bo: 1 } },
  { t: 1.25, ease: 'out', pose: { py: 3.2, hx: -16, cx: -23 } },
  home(1.75),
], 0.03, GLIDE);

export const AFTER_STAGGER = new Clip('after-stagger', [
  { t: 0.12, ease: 'out', pose: { ...PLANT, py: -1.2, pz: -1.8, hx: -22, hy: 20, wx: -14, wy: 12, cx: -20, cy: 16, cz: -6, nx: 26, ny: -20, nz: -18, gx: -4.8, gy: -0.6, gz: -0.8, az: -120, el: 30, af: 46, ao: 84, ae: 14, lx: 1.8, lz: -0.8, rx: -2.0, rz: -3.6, wo: 1, bo: 0.2 } },
  { t: 0.46, ease: 'in', pose: { ...slump, hx: 12, wx: 8, cx: 8, nx: -4, nz: 6 } },
  { t: 0.66, ease: 'out', pose: { ...slump, py: -4.4 } },
  { t: 1.4, ease: 'inout', pose: { cx: 25, nx: 18 } },
  home(2.0),
], 0.03, GLIDE);

export const AFTER_FALL = new Clip('after-fall', [
  { t: 0.14, ease: 'out', pose: { ...PLANT, py: -0.8, pz: -1.6, hx: -26, wx: -18, cx: -26, nx: 30, hy: 8, nz: -20, gx: -5.0, gy: 0.2, gz: -0.6, az: -110, el: 44, af: 30, ao: 88, ae: 10, lx: 1.8, lz: 1.6, rx: -1.9, rz: -2.4, wo: 1.1, bo: 0.6 } },
  { t: 0.85, ease: 'in', pose: { ...slump, py: -4.8, nx: 0, nz: 10 } },
  { t: 1.05, ease: 'out', pose: { py: -5.1, cx: 28, nx: 22 } },
  { t: 2.2, ease: 'inout', pose: { py: -5.2, cx: 32, nx: 34, nz: 24 } },
], 0.03, GLIDE);
