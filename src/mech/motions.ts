import { Clip, LEVEL, STAND, type Pose } from './pose';

export const BOOST: Pose = {
  ...LEVEL,
  py: -1.5, pz: 0.4, hx: 26, hy: -14, wx: 5, wy: -4, cx: 4, cy: -6, nx: -24, ny: 20,
  gx: -3.9, gy: -3.2, gz: -1.0, az: -158, el: -20, ro: 90, two: 0,
  af: -24, ao: 30, at: 0, ae: 44, re: 48,
  lx: 1.6, ly: 0.12, lz: 2.4, lw: 8, lp: -4, rx: -1.7, ry: 0.5, rz: -3.0, rw: -14, rp: 24,
  wo: 1, bo: 1, air: 1,
};

/** 떠서 달린다. 두 다리가 뒤로 흘러 몸이 한 줄로 눕는다. */
export const AIR: Pose = {
  ...BOOST,
  py: -0.2, hx: 30, nx: -28, gy: -3.5, el: -30,
  lx: 1.35, ly: 1.5, lz: -1.7, lp: 46, rx: -1.4, ry: 2.8, rz: -3.5, rp: 60,
};

/** 곧게 솟는다. 다리를 늘어뜨리고 날개를 편다. */
export const RISE: Pose = {
  ...LEVEL,
  py: 0.1, hx: -5, wx: -3, cx: -3, nx: 8, gx: -4.0, gy: -3.6, gz: -0.4, az: -150, el: -40,
  af: -10, ao: 32, at: 0, ae: 28,
  lx: 1.3, ly: 0.4, lz: -0.5, lw: 6, lp: 42, rx: -1.35, ry: 1.4, rz: -1.7, rw: -12, rp: 54,
  wo: 0.85, bo: 1, air: 1,
};

/** 떠 있다가 가라앉는다. 한 다리를 당겨 디딜 채비를 한다. */
export const SINK: Pose = {
  ...LEVEL,
  py: -0.2, hx: 7, wx: 3, cx: 3, nx: -8, gx: -4.2, gy: -3.2, gz: 0.2, az: -138, el: -28,
  af: 8, ao: 44, at: 0, ae: 40, re: 60,
  lx: 1.6, ly: 1.5, lz: 1.3, lw: 8, lp: 16, rx: -1.7, ry: 2.8, rz: -1.6, rw: -16, rp: 40,
  wo: 1, bo: 0.4, air: 1,
};

/** 돌격 분사를 모은다. 웅크려 날개를 뒤로 모은다. */
export const SPOOL: Pose = {
  ...SINK,
  py: -1.4, pz: -0.6, hx: 34, wx: 10, cx: 8, nx: -42, gx: -3.8, gy: -3.4, gz: -1.4, az: -164, el: -42,
  lx: 1.6, ly: 1.4, lz: 0.6, lp: 30, rx: -1.7, ry: 2.6, rz: -2.2, rp: 50, wo: 0.3, bo: 0.5,
};

/** 돌격 분사. 엎드리듯 눕고 칼은 몸을 따라 뒤로 흐른다. */
export const ASSAULT: Pose = {
  ...SINK,
  py: -0.4, pz: 0.6, hx: 56, wx: 5, cx: 5, nx: -50, gx: -3.8, gy: -3.6, gz: -1.6, az: -172, el: -62,
  af: -34, ao: 28, at: 0, ae: 18,
  lx: 1.2, ly: 4.6, lz: -5.4, lw: 4, lp: 76, rx: -1.25, ry: 5.4, rz: -5.9, rw: -6, rp: 84, wo: 1, bo: 1,
};

/** 위에서 상대에게 내리꽂힌다. 머리 위로 든 칼에 떨어지는 무게를 모두 싣는다. */
export const DIVE: Pose = {
  ...ASSAULT,
  py: 0.6, hx: 26, hy: -10, wx: -6, cx: -12, cy: -8, nx: -14, ny: 12, gx: -1.6, gy: 4.6, gz: -0.2, az: 0, el: 146, ro: 0, re: 70,
  af: -46, ao: 26, ae: 22, lx: 1.4, ly: 5.2, lz: -1.4, lp: 50, rx: -1.4, ry: 3.6, rz: -4.2, rp: 70,
};

/** 어깨 포를 겨누며 버틴다. 두 다리를 벌려 되미는 힘을 받아 낸다. */
export const BRACE: Pose = {
  ...LEVEL,
  py: -2.5, pz: 0.2, hx: 12, hy: 6, wx: 5, cx: 4, cy: 0, nx: -14, ny: 0, gx: -4.4, gy: -3.6, gz: 1.0, az: -112, el: -26,
  af: 22, ao: 40, at: 0, ae: 58,
  lx: 2.5, ly: 0, lz: 2.7, lw: 12, rx: -2.5, ry: 0, rz: -3.1, rw: -40, wo: 0.5, bo: 0.2,
};

/** 돌격하던 몸으로 오른발을 내지른다. */
export const KICK = new Clip('kick', [
  { t: 0.07, ease: 'out', pose: { ...SINK, py: -0.6, pz: -0.4, hx: -6, hy: 26, wx: -4, cx: -4, nx: 2, ry: 5.4, rz: 1.8, rp: 8, rx: -1.2, lz: -1.6, ly: 0.8, lp: 40, bo: 0.8 } },
  { t: 0.15, ease: 'in', pose: { hx: -26, hy: -16, wx: -10, cx: -8, nx: 22, pz: 0.9, rx: -0.6, ry: 7.2, rz: 6.6, rp: -62, rw: 0, af: -30, ao: 62, gx: -4.6, gz: -0.8, bo: 1 } },
  { t: 0.26, ease: 'out', pose: { hx: -30, ry: 7.4, rz: 6.9 } },
  { t: 0.62, ease: 'inout', pose: { ...SINK } },
], 0.02);

/** 충격이 쌓여 온몸이 멎는다. 허리가 꺾이고 두 팔이 늘어진다. */
export const SHAKEN = new Clip('shaken', [
  { t: 0.1, ease: 'out', pose: { py: -1.4, pz: -1.2, hx: -18, hy: -14, wx: -12, wy: -8, cx: -14, cy: -10, nx: 20, ny: 12, gx: -4.8, gy: -2.4, gz: -0.6, az: -120, el: 8, two: 0, af: 34, ao: 72, ae: 24, lx: 2.1, lz: 2.4, rx: -2.1, rz: -3.0, wo: 0.9, bo: 0 } },
  { t: 0.4, ease: 'out', pose: { py: -3.2, pz: -0.2, hx: 24, hy: -6, wx: 14, wy: 0, cx: 18, cy: 0, nx: 12, ny: 0, gx: -4.2, gy: -4.6, gz: 0.8, az: -104, el: -30, af: 8, ao: 18, ae: 14, wo: 0.1 } },
  { t: 0.95, ease: 'inout', pose: { py: -3.4, hx: 27, cx: 21, nx: 16 } },
  { t: 1.35, pose: { ...STAND } },
], 0.02);

/** 역분사하며 발로 땅을 긁는다. 몸을 눕히는 방향은 가던 쪽을 보고 정한다. */
export const SKID: Pose = {
  ...LEVEL,
  py: -2.2, pz: -0.2, hx: -12, hy: -10, wx: 9, wy: -6, cx: 9, cy: -8, nx: -6, ny: 20,
  gx: -4.1, gy: -3.0, gz: 0.6, az: -126, el: -24, ro: 90, two: 0,
  af: 34, ao: 44, at: 0, ae: 34,
  lx: 2.3, ly: 0, lz: 1.5, lw: 14, lp: -5, rx: -2.4, ry: 0, rz: -1.9, rw: -34, rp: 5,
  wo: 0.9, bo: 0.5, air: 1,
};

export const RUN: Partial<Pose> = { px: 0, pz: 0, hy: -16, wy: -4, wz: 0, cy: -8, cz: 0, ny: 22, af: 14, ao: 17, ae: 38, hx: 12, wx: 4, cx: 3, nx: -12, py: -0.75, gy: -3.6, el: -8, wo: 0.25 };

/** 칼을 왼쪽 허리로 거두고 온몸을 감는다. */
export const COIL: Pose = {
  ...LEVEL,
  py: -2.6, pz: -0.4, hx: 24, hy: 30, wx: 10, wy: 14, cx: 8, cy: 22, nx: -30, ny: -62,
  gx: 1.4, gy: -2.7, gz: 1.4, az: 152, el: -4, ro: -90, two: 0.85, re: 40, le: 56,
  lx: 1.9, lz: -2.6, rx: -1.8, rz: 2.8, lw: 38, rw: -4, wo: 0.55, bo: 0.35,
};

/** 한 줄기로 뚫고 지나가며 벤다. */
export const FLASH_CLIP = new Clip('flash', [
  { t: 0.05, ease: 'out', pose: { ...COIL, py: -2.9, hx: 30, wo: 1, bo: 1, air: 1, ry: 0.2, ly: 0.3, lp: 22 } },
  { t: 0.13, ease: 'in', pose: { py: -2.5, hx: 30, hy: -4, wx: 8, wy: -8, cx: 4, cy: -10, nx: -28, ny: 20, gx: -0.8, gy: -1.6, gz: 5.0, az: 0, el: -2, ro: -90, two: 0, af: -30, ao: 40, ae: 20 } },
  { t: 0.2, ease: 'out', pose: { py: -2.7, hx: 26, hy: -32, wx: 6, wy: -20, cx: 2, cy: -24, nx: -22, ny: 60, gx: -4.2, gy: -1.4, gz: 2.2, az: -118, el: -6, af: 20, ao: 76, ae: 14, lx: 2.0, lz: 3.4, lp: 0, ly: 0, rx: -1.8, rz: -3.4, rp: 26 } },
  { t: 0.34, ease: 'out', pose: { air: 0, rp: 0, bo: 0.2 } },
  { t: 0.85, ease: 'out3', pose: { az: -128, el: -9, py: -2.5, wo: 0.7, bo: 0 } },
  { t: 1.35, pose: { ...STAND } },
], 0.02);

/** 맞아서 밀려나는 시간. 어느 쪽에서 얼마나 세게 맞아도 같다. */
export const REEL = 0.7;

/**
 * 맞아서 밀려난다. force는 힘이 가는 쪽(기체 기준, 길이 1), weight는 0이 스친 것, 1이 가장 무거운 것이다.
 * 밀면 젖혀지고, 옆으로 쓸면 두 발을 벌리며 틀어지고, 위에서 찍으면 무릎이 꺾이며 주저앉는다.
 */
export function reel({ x, y, z }: { x: number; y: number; z: number }, weight: number): Clip {
  const w = 0.6 + weight * 0.4;
  const down = Math.max(-y, 0) * w;
  const [side, push] = [x * w, z * w];
  const wide = Math.min(Math.abs(side), 1);
  return new Clip('reel', [
    { t: 0.08 + weight * 0.05, ease: 'out', pose: { py: -1 - w * 0.5 - down * 2.4, px: side * 1.3, pz: push * 1.2, hx: push * 18 + down * 12, hy: -8 + side * 18, hz: -side * 11, wx: push * 12 + down * 8, wy: side * 14, wz: -side * 9, cx: push * 14 + down * 10, cy: side * 16, cz: -side * 8, nx: -push * 18 - down * 10, ny: -side * 20, nz: side * 12, gx: -4.6, gy: -1.6 - down, gz: -0.6, az: -120, el: 18 * w, two: 0, af: 40 * w, ao: 30 + w * 40, ae: 30, lx: 2 + wide * 1.2, lz: 2.6 - wide * 1.6, rx: -2 - wide * 1.2, rz: -3 + wide * 1.8, wo: 0.8 * w, bo: 0.5 * w } },
    { t: 0.36, ease: 'out', pose: { py: -1.4 - w * 0.8 - down * 1.4, px: side * 0.4, pz: push * 0.4, hx: 10 + w * 10, hy: -10 - side * 6, hz: side * 3, wx: 4 + w * 4, wy: -4 - side * 4, wz: 0, cx: 4 + w * 5, cy: -6 - side * 4, cz: 0, nx: -14 - w * 9, ny: 16, nz: 0, gx: -4.0, gy: -3.6, gz: 0.4, az: -140, el: -10, af: 20, ao: 26 + w * 14, ae: 50, wo: 0.4 * w, bo: 0.2 * w } },
    { t: REEL, pose: { ...STAND } },
  ], 0.02);
}

/** 무릎을 꿇고 칼에 기댄다. */
export const KNEEL = new Clip('kneel', [
  { t: 0.12, ease: 'out', pose: { py: -1.4, pz: -1.2, hx: -20, wx: -12, cx: -16, nx: 20, gx: -4.6, gy: -1.6, gz: 0.4, az: -110, el: 30, af: 40, ao: 70, ae: 20, wo: 0.8 } },
  { t: 0.8, ease: 'in', pose: { py: -4.9, pz: 0.3, hx: 20, hy: -6, wx: 12, wy: 0, cx: 14, cy: 0, nx: -4, ny: 0, gx: -1.6, gy: -2.0, gz: 4.4, az: 0, el: -72, ro: 0, two: 1, re: 40, le: 40, lx: 3.05, lz: 3.2, lw: 38, rx: -1.7, rz: -2.6, rp: 34, wo: 0 } },
  { t: 1.0, ease: 'out', pose: { py: -5.1, hx: 24, cx: 18, nx: 14 } },
  { t: 2.4, ease: 'inout', pose: { nx: 24, cx: 22 } },
], 0.02);
