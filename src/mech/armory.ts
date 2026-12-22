import { Mesh, Object3D, Quaternion, Vector3, type BufferGeometry, type Material } from 'three';
import { clamp, follow, smooth } from '../core/math';
import type { Mount } from '../game/events';
import { repaint, type Swap } from '../geo/repaint';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import type { Line } from '../parts/catalog';
import { bolts, greeble, lightLine } from './kit';
import { CANNON, GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, podCell, podGrid, POD_TOP, type Swivel } from './mounts';
import { AFTER as A, FOE as F, HERO as P, PROTO, REVIVED } from './paints';
import type { Body, BoneName } from './skeleton';

/** 무기 하나. moving은 쏠 때 움직이는 덩어리이고, 제자리에서의 축은 pivot이다. */
interface Shape {
  still: Sink;
  moving: Sink;
}

const around = (t: number): [number, number, number, number][] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞(+z)으로 누운 원통. */
const FORE: Vec3 = [90, 0, 0];
/** 팔이 뻗은 쪽(-y)으로 누운 원통. */
const DOWN: Vec3 = [180, 0, 0];

// ---- 팔 포. 축은 아래팔의 -y이고, 움직이는 덩어리는 총열의 축을 원점으로 깎는다 ----

/** 연사포. 여섯 총열이 돌며 쏜다. */
function rotary(): Shape {
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  for (const h of [-0.7, -2.6]) s.box({ size: [0.75, 0.62, 0.8], at: [x - 0.5, h, z], bevel: 0.05, paint: P.frame });
  s.box({ size: [0.98, 3.3, 1.3], at: [x, -1.75, z], top: [0.86, 0.8], cut: [...around(0.82), [0, 1, -1, 0.86], [0, 1, 1, 0.86]], bevel: 0.06, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.18, depth: 0.06, paint: P.navy }, { dir: [0, 0, 1], inset: 0.14, depth: 0.08, paint: P.dark, slats: 9 }] });
  s.box({ size: [0.2, 1.5, 0.66], at: [x + 0.5, -1.3, z], cut: [[1, 1, 0, 0.86], [1, -1, 0, 0.86]], bevel: 0.04, paint: P.bone });
  s.box({ size: [0.22, 0.2, 1.36], at: [x + 0.42, -2.9, z], bevel: 0.03, paint: P.orange });
  // 탄창. 팔을 뻗으면 아래로 매달린다
  s.drum({ radius: 0.74, height: 0.82, at: [x, -1.15, z - 1.05], rot: [0, 0, 90], seg: 24, paint: P.navy, cap: P.steel, dish: 0.08 });
  s.box({ size: [0.6, 0.9, 0.7], at: [x, -1.2, z - 0.7], bevel: 0.04, paint: P.frame });
  // 총열을 감싼 목
  s.lathe({ at: [x, -3.3, z], rot: DOWN, seg: 26, paint: P.frame, paints: { 1: P.steel, 3: P.dark, 5: P.steel }, profile: [[0.62, 0], [0.62, 0.24], [0.54, 0.3], [0.54, 0.86], [0.6, 0.9], [0.6, 1.04], [0.36, 1.06], [0.36, 0.7]] });
  lightLine(s, [x + 0.51, -2.35, z], [0, 90, 0], 0.7, 0.045);
  const m = new Sink();
  const long = y + 3.3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    m.lathe({ at: [Math.sin(a) * 0.27, 0, Math.cos(a) * 0.27], rot: DOWN, seg: 10, paint: P.steel, paints: { 2: P.dark, 3: P.dark, 4: P.dark }, profile: [[0.105, 0.2], [0.105, -long - 0.04], [0.11, -long], [0.065, -long], [0.065, -long - 0.35], [0, -long - 0.35]] });
  }
  m.lathe({ at: [0, 0, 0], rot: DOWN, seg: 8, paint: P.dark, profile: [[0.12, 0.2], [0.12, -long - 0.4], [0, -long - 0.35]] });
  for (const [h, r] of [[-1.5, 0.44], [y + 3.3 + 0.32, 0.46]] as const) m.lathe({ at: [0, h, 0], rot: DOWN, seg: 24, paint: P.navy, paints: { 1: P.steel }, profile: [[0.1, -0.1], [r, -0.1], [r, 0.1], [0.1, 0.1]] });
  return { still: s, moving: m };
}

/** 산탄포. 굵고 짧은 두 총열이 한꺼번에 뒤로 밀린다. */
function scatter(): Shape {
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  for (const h of [-0.7, -2.7]) s.box({ size: [0.8, 0.8, 1.1], at: [x - 0.45, h, z], bevel: 0.06, paint: F.frame });
  s.box({ size: [1.25, 3.5, 1.9], at: [x + 0.05, -1.6, z], top: [0.8, 0.84], cut: [...around(0.82), [0, 1, -1, 0.82], [0, 1, 1, 0.86]], bevel: 0.09, paint: F.shell, faces: [{ dir: [1, 0, 0], inset: 0.24, depth: 0.08, paint: F.plate }, { dir: [0, 0, 1], inset: 0.2, depth: 0.12, paint: F.dark, slats: 6 }] });
  s.box({ size: [0.3, 2.0, 1.2], at: [x + 0.66, -1.55, z], cut: [[1, 1, 0, 0.84], [1, -1, 0, 0.84]], bevel: 0.07, paint: F.rust });
  s.box({ size: [1.4, 0.5, 2.05], at: [x + 0.05, -3.35, z], cut: around(0.84), bevel: 0.07, paint: F.steel });
  // 아래로 굽은 탄창
  s.box({ size: [0.7, 1.1, 1.3], at: [x, -1.7, z - 1.35], rot: [12, 0, 0], cut: [[0, 1, -1, 0.86], [0, -1, -1, 0.86]], bevel: 0.06, paint: F.plate, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.05, paint: F.brass }] });
  bolts(s, [[x + 0.72, -0.6, z - 0.6], [x + 0.72, -0.6, z + 0.6], [x + 0.72, -2.7, z - 0.6], [x + 0.72, -2.7, z + 0.6]], [0, 0, -90], 0.09, F.steel);
  const m = new Sink();
  const end = y + 3.3;
  for (const side of [-0.44, 0.44]) {
    m.lathe({ at: [0, 0, side], rot: DOWN, seg: 22, paint: F.steel, paints: { 0: F.frame, 2: F.brass, 5: F.frame, 7: F.dark, 8: F.dark, 9: F.dark }, profile: [[0.42, -0.4], [0.42, 1.1], [0.47, 1.14], [0.47, 1.4], [0.4, 1.44], [0.4, -end - 0.5], [0.48, -end - 0.46], [0.48, -end], [0.33, -end], [0.33, -end - 1.2], [0, -end - 1.2]] });
  }
  m.box({ size: [0.5, 1.7, 1.5], at: [0.18, -1.15, 0], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.06, paint: F.rust, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.08, paint: F.dark, slats: 6 }] });
  return { still: s, moving: m };
}

/** 광선포. 두 레일 사이로 빛이 흐른다. */
function beam(): Shape {
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  for (const h of [-0.6, -2.4]) s.box({ size: [0.7, 0.5, 0.56], at: [x - 0.5, h, z], bevel: 0.04, paint: P.frame });
  s.box({ size: [0.66, 3.6, 1.24], at: [x, -1.35, z], top: [0.7, 0.42], shift: [0, -0.3], cut: [...around(0.78), [0, -1, 1, 0.9]], bevel: 0.05, paint: A.indigo, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.05, paint: A.deep }] });
  s.box({ size: [0.5, 2.0, 0.42], at: [x, -2.0, z + 0.72], rot: [-5, 0, 0], top: [0.6, 0.7], cut: [[0, 1, 1, 0.74], [0, -1, 1, 0.84]], bevel: 0.04, paint: A.silver });
  s.drum({ radius: 0.34, height: 0.9, at: [x, -2.55, z - 0.7], rot: [0, 0, 90], seg: 20, paint: P.frame, cap: P.core, dish: 0.05 });
  lightLine(s, [x + 0.34, -1.6, z + 0.05], [0, 90, 0], 1.5, 0.045);
  s.box({ size: [0.12, 0.55, 0.14], at: [x + 0.32, 0.05, z - 0.2], bevel: 0.02, paint: A.lemon });
  const m = new Sink();
  const long = -(y + 3.0);
  for (const side of [-1, 1]) {
    m.box({ size: [0.36, long, 0.3], at: [0, -long / 2, side * 0.33], top: [1.2, 1.3], cut: [[0, -1, side, 0.94], [1, 0, side, 0.8], [-1, 0, side, 0.8]], bevel: 0.035, paint: A.silver, faces: [{ dir: [0, 0, side], inset: 0.08, depth: 0.03, paint: A.deep }] });
    m.box({ size: [0.16, long * 0.86, 0.06], at: [0, -long * 0.5, side * 0.165], bevel: 0.01, paint: P.line });
  }
  for (const h of [0.25, 0.55]) m.box({ size: [0.5, 0.2, 0.95], at: [0, -long * h, 0], cut: around(0.84), bevel: 0.03, paint: P.frame });
  return { still: s, moving: m };
}

/** 묵언의 왼팔 연발포. 두 총열이 번갈아 물러난다. */
function burster(): Shape {
  const [x, y, z] = MUTE_GUN_MUZZLE;
  const s = new Sink();
  for (const h of [-0.7, -2.6]) s.box({ size: [1.0, 0.8, 1.2], at: [x - 0.55, h, z], bevel: 0.07, paint: F.frame });
  s.box({ size: [1.3, 3.8, 1.8], at: [x + 0.05, -1.4, z], top: [0.8, 0.8], cut: [...around(0.8), [0, 1, 1, 0.84]], bevel: 0.09, paint: F.shell, faces: [{ dir: [1, 0, 0], inset: 0.24, depth: 0.1, paint: F.dark, slats: 8 }] });
  s.box({ size: [1.5, 0.36, 2.0], at: [x + 0.05, -3.35, z], cut: around(0.82), bevel: 0.06, paint: F.rust });
  s.tube({ path: [[x + 0.1, -0.2, z - 0.9], [x + 0.2, 0.8, z - 1.7], [x - 0.8, 1.3, z - 2.0], [x - 1.7, 0.7, z - 1.2]], radius: 0.24, rib: 0.16, steps: 34, seg: 12, paint: F.brass });
  greeble(s, [x + 0.05, -2.2, z - 0.92], [0, 180, 0], 0.9, 1.4, 12, 61, [F.frame, F.dark, F.steel]);
  const m = new Sink();
  const end = y + 3.2;
  for (const side of [-0.42, 0.42]) {
    m.lathe({ at: [0, 0, side], rot: DOWN, seg: 16, paint: F.steel, paints: { 0: F.frame, 1: F.frame, 6: F.dark, 7: F.dark }, profile: [[0.34, -0.3], [0.34, 1.2], [0.22, 1.24], [0.22, -end - 0.4], [0.3, -end - 0.36], [0.3, -end], [0.15, -end], [0.15, -end - 0.6], [0, -end - 0.6]] });
  }
  return { still: s, moving: m };
}

// ---- 어깨 유도탄. 움직이는 덩어리는 뒤로 젖혀지는 뚜껑이고, 경첩을 원점으로 깎는다 ----

interface PodStyle {
  count: number;
  shell: Paint;
  trim: Paint;
  inner: Paint;
  nose: Paint;
  accent: Paint;
  frame: Paint;
  /** 통의 높이와 칸의 반지름. */
  high: number;
  bore: number;
}

const POD_STYLES: Readonly<Record<Line, PodStyle>> = {
  dawn: { count: 8, shell: P.white, trim: P.navy, inner: P.dark, nose: P.orange, accent: P.orange, frame: P.frame, high: 1.75, bore: 0.17 },
  mute: { count: 2, shell: F.shell, trim: F.rust, inner: F.dark, nose: F.brass, accent: F.steel, frame: F.frame, high: 2.5, bore: 0.47 },
  after: { count: 16, shell: A.indigo, trim: A.silver, inner: A.deep, nose: P.line, accent: A.lemon, frame: P.frame, high: 1.5, bore: 0.15 },
};

/** 발사대의 가로와 세로 크기. */
function podSize(style: PodStyle): [number, number] {
  const [cols, rows] = podGrid(style.count);
  return cols < 4 ? [cols * 1.16 + 0.2, 1.35] : [cols * 0.42 + 0.36, rows * 0.4 + 0.42];
}
/** 뚜껑의 경첩. */
const podHinge = (style: PodStyle): Vec3 => [POD_TOP[0], POD_TOP[1] + 0.02, POD_TOP[2] - podSize(style)[1] / 2];

function launcher(style: PodStyle): Shape {
  const { shell, trim, inner, nose, accent, frame, high, bore, count } = style;
  const [w, d] = podSize(style);
  const [x, top, z] = POD_TOP;
  const s = new Sink();
  const low = top - high;
  // 가슴에서 올라온 받침과 관절
  s.box({ size: [0.7, low - 3.0, 0.9], at: [1.85, (low + 3.0) / 2, z + 0.1], rot: [0, 0, -14], top: [0.8, 0.8], cut: around(0.84), bevel: 0.05, paint: frame });
  s.drum({ radius: 0.42, height: 1.3, at: [x - 0.1, low - 0.02, z], rot: [0, 0, 90], seg: 20, paint: frame, cap: P.steel, dish: 0.06 });
  s.box({ size: [w, high, d], at: [x, low + high / 2, z], cut: [...around(0.88), [1, -1, 0, 0.86], [0, -1, 1, 0.86], [0, -1, -1, 0.86]], bevel: 0.06, paint: shell, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.06, paint: trim }, { dir: [0, 0, 1], inset: 0.16, depth: 0.05, paint: shell }, { dir: [0, 0, -1], inset: 0.16, depth: 0.12, paint: inner, slats: 5 }, { dir: [0, 1, 0], inset: 0.1, depth: 0.16, paint: inner }] });
  s.box({ size: [w + 0.08, 0.16, d + 0.08], at: [x, low + high * 0.3, z], cut: around(0.88), bevel: 0.03, paint: accent });
  for (let i = 0; i < count; i++) {
    const [cx, , cz] = podCell(count, i);
    s.lathe({ at: [cx, top - 0.2, cz], seg: count > 4 ? 12 : 22, paint: frame, paints: { 3: inner }, profile: [[bore + 0.03, 0], [bore + 0.03, 0.17], [bore, 0.17], [bore, 0]] });
    s.lathe({ at: [cx, top - 0.2, cz], seg: count > 4 ? 10 : 20, paint: nose, profile: [[bore * 0.82, -0.05], [bore * 0.8, 0.02], [bore * 0.5, 0.1], [0, 0.15]] });
  }
  const m = new Sink();
  m.box({ size: [w - 0.06, 0.16, d - 0.02], at: [0, 0.1, d / 2], cut: [[1, 1, 0, 0.94], [-1, 1, 0, 0.94], [0, 1, 1, 0.9]], bevel: 0.035, paint: shell, faces: [{ dir: [0, 1, 0], inset: 0.14, depth: 0.03, paint: trim }] });
  m.drum({ radius: 0.12, height: w * 0.7, at: [0, 0.04, 0], rot: [0, 0, 90], seg: 12, paint: frame });
  return { still: s, moving: m };
}

// ---- 어깨 포. 움직이는 덩어리는 축을 원점으로, 포구가 +z를 보게 깎는다. 포열만 뒤로 밀린다 ----

interface GunSet {
  pedestal: Sink;
  /** 축을 따라 도는 몸통과, 그 안에서 뒤로 밀리는 포열. */
  breech: Sink;
  barrel: Sink;
}

function pedestal({ axis: [x, y, z] }: Swivel, foot: Vec3, wide: number, body: Paint, joint: Paint): Sink {
  const s = new Sink();
  const lean = (Math.atan2(foot[0] - x, y - foot[1]) * 180) / Math.PI;
  const tall = Math.hypot(foot[0] - x, y - foot[1]);
  s.box({ size: [wide, tall, wide * 1.3], at: [(foot[0] + x) / 2, (foot[1] + y) / 2, (foot[2] + z) / 2], rot: [0, 0, lean], top: [0.82, 0.8], cut: around(0.84), bevel: 0.06, paint: body });
  s.drum({ radius: wide * 0.72, height: wide * 1.5, at: [x + wide * 0.35, y - wide * 0.35, z], rot: [0, 0, 90], seg: 24, paint: joint, cap: P.steel, dish: 0.08 });
  return s;
}

/** 유탄포. 회전식 약실에서 굵은 탄을 내보낸다. */
function howitzer(): GunSet {
  const b = new Sink();
  b.box({ size: [1.25, 1.35, 2.7], at: [0, 0.1, -0.7], top: [0.8, 0.9], cut: [[1, 0, -1, 0.84], [-1, 0, -1, 0.84], [0, 1, -1, 0.82], [0, -1, -1, 0.84]], bevel: 0.06, paint: P.white, faces: [{ dir: [-1, 0, 0], inset: 0.18, depth: 0.06, paint: P.navy }, { dir: [0, 1, 0], inset: 0.14, depth: 0.07, paint: P.dark, slats: 7 }] });
  b.drum({ radius: 0.86, height: 1.15, at: [0, 0, 1.15], rot: FORE, seg: 8, paint: P.navy, cap: P.steel, bevel: 0.09, dish: 0.05 });
  for (let i = 0; i < 6; i++) b.drum({ radius: 0.17, height: 1.24, at: [Math.sin((i / 6) * Math.PI * 2) * 0.58, Math.cos((i / 6) * Math.PI * 2) * 0.58, 1.15], rot: FORE, seg: 12, paint: P.steel, bevel: 0.03 });
  b.box({ size: [1.32, 0.22, 0.24], at: [0, 0.5, 0.35], bevel: 0.03, paint: P.orange });
  b.box({ size: [0.4, 0.42, 1.1], at: [0.5, 0.85, -0.1], cut: [[0, 1, 1, 0.8]], bevel: 0.04, paint: P.frame });
  b.drum({ radius: 0.15, height: 0.1, at: [0.5, 0.88, 0.48], rot: FORE, seg: 16, paint: P.sensor, bevel: 0.02 });
  const r = CANNON.reach;
  const g = new Sink();
  g.lathe({ at: [0, 0, 0], rot: FORE, seg: 26, paint: P.frame, paints: { 1: P.steel, 3: P.white, 5: P.steel, 7: P.steel, 9: P.navy, 11: P.dark, 12: P.dark, 13: P.dark }, profile: [[0.5, 1.6], [0.62, 1.7], [0.62, 1.95], [0.52, 2.0], [0.52, 3.5], [0.46, 3.55], [0.46, 3.8], [0.38, 3.84], [0.38, r - 1.1], [0.6, r - 1.05], [0.6, r - 0.05], [0.56, r], [0.36, r], [0.36, r - 1.4], [0, r - 1.4]] });
  for (const z of [r - 0.8, r - 0.42]) g.box({ size: [1.3, 0.36, 0.16], at: [0, 0, z], bevel: 0.02, paint: P.dark });
  return { pedestal: pedestal(CANNON, [-1.75, 3.1, -0.3], 0.72, P.frame, P.frame), breech: b, barrel: g };
}

/** 파성포. 몸집만 한 포신에 뒤로 무게 추를 단다. */
function siege(): GunSet {
  const b = new Sink();
  b.box({ size: [1.75, 1.8, 3.2], at: [0, 0.15, -0.7], top: [0.8, 0.9], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82], [0, 1, -1, 0.8], [0, -1, -1, 0.82], [0, 1, 1, 0.86]], bevel: 0.09, paint: F.shell, faces: [{ dir: [-1, 0, 0], inset: 0.24, depth: 0.08, paint: F.plate }, { dir: [0, 1, 0], inset: 0.2, depth: 0.12, paint: F.dark, slats: 6 }] });
  b.box({ size: [1.9, 1.1, 1.0], at: [0, 0, -2.5], cut: [[0, 1, -1, 0.8], [0, -1, -1, 0.8], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.09, paint: F.steel });
  b.box({ size: [1.9, 0.5, 1.6], at: [0, 0.75, 0.3], cut: [[0, 1, 1, 0.76]], bevel: 0.07, paint: F.rust });
  for (const x of [-0.74, 0.74]) b.lathe({ at: [x, -0.6, -0.4], rot: FORE, seg: 14, paint: F.steel, paints: { 0: F.frame, 1: F.frame }, profile: [[0.24, -1.2], [0.24, 1.4], [0.15, 1.45], [0.15, 3.2], [0, 3.2]] });
  const r = CANNON.reach;
  const g = new Sink();
  g.lathe({ at: [0, 0, 0], rot: FORE, seg: 28, paint: F.shell, paints: { 1: F.steel, 3: F.frame, 5: F.brass, 7: F.frame, 9: F.steel, 11: F.dark, 12: F.dark, 13: F.dark }, profile: [[0.7, 0.9], [0.86, 1.0], [0.86, 1.5], [0.74, 1.55], [0.74, 3.3], [0.82, 3.36], [0.82, 3.6], [0.66, 3.66], [0.66, r - 1.2], [0.92, r - 1.1], [0.92, r - 0.06], [0.86, r], [0.56, r], [0.56, r - 1.8], [0, r - 1.8]] });
  for (let i = 0; i < 4; i++) g.box({ size: [2.0, 0.34, 0.2], at: [0, 0, r - 0.6], rot: [0, 0, i * 45], bevel: 0.03, paint: F.dark });
  return { pedestal: pedestal(CANNON, [-1.75, 3.1, -0.3], 0.95, F.frame, F.frame), breech: b, barrel: g };
}

/** 관통포. 긴 레일 두 줄이 탄을 끌어당긴다. */
function lance(): GunSet {
  const b = new Sink();
  b.box({ size: [0.95, 1.0, 3.0], at: [0, 0.08, -0.9], top: [0.7, 0.72], shift: [0, -0.3], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8], [0, 1, -1, 0.82]], bevel: 0.05, paint: A.indigo, faces: [{ dir: [-1, 0, 0], inset: 0.16, depth: 0.05, paint: A.deep }] });
  for (const z of [-0.2, 0.5, 1.2]) b.drum({ radius: 0.56, height: 0.42, at: [0, 0, z], rot: FORE, seg: 24, paint: P.frame, cap: A.silver, bevel: 0.05 });
  for (const z of [0.15, 0.85]) b.drum({ radius: 0.47, height: 0.26, at: [0, 0, z], rot: FORE, seg: 24, paint: P.core, bevel: 0.02 });
  b.box({ size: [0.24, 0.7, 2.2], at: [0, 0.8, -1.3], top: [0.8, 0.5], shift: [0, -0.4], cut: [[0, 1, -1, 0.84]], bevel: 0.03, paint: A.silver });
  const r = CANNON.reach;
  const g = new Sink();
  for (const side of [-1, 1]) {
    g.box({ size: [0.62, 0.34, r - 1.2], at: [0, side * 0.36, (r + 1.2) / 2], cut: [[1, side, 0, 0.8], [-1, side, 0, 0.8], [0, side, 1, 0.94]], bevel: 0.04, paint: A.silver, faces: [{ dir: [0, side, 0], inset: 0.12, depth: 0.04, paint: A.deep }] });
    g.box({ size: [0.2, 0.06, r - 1.6], at: [0, side * 0.17, (r + 1.1) / 2], bevel: 0.012, paint: P.line });
  }
  for (const z of [2.3, 3.7, 5.1]) g.box({ size: [0.8, 1.16, 0.26], at: [0, 0, z], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8], [1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.04, paint: z === 3.7 ? A.lemon : P.frame });
  return { pedestal: pedestal(CANNON, [-1.75, 3.1, -0.3], 0.6, P.frame, P.frame), breech: b, barrel: g };
}

/** 묵언의 어깨 포. */
function mortar(): GunSet {
  const { reach: r } = MUTE_CANNON;
  const b = new Sink();
  b.box({ size: [2.0, 2.0, 3.0], at: [0, 0.1, -0.4], top: [0.8, 0.86], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82], [0, 1, -1, 0.8], [0, 1, 1, 0.86]], bevel: 0.1, paint: F.shell, faces: [{ dir: [-1, 0, 0], inset: 0.26, depth: 0.1, paint: F.rust }, { dir: [0, 1, 0], inset: 0.24, depth: 0.14, paint: F.dark, slats: 5 }] });
  const g = new Sink();
  g.lathe({ at: [0, 0, 0], rot: FORE, seg: 26, paint: F.frame, paints: { 1: F.steel, 3: F.shell, 5: F.brass, 9: F.dark, 10: F.heat }, profile: [[0.8, 0.9], [0.98, 1.0], [0.98, 1.4], [0.84, 1.46], [0.84, r - 1.3], [1.04, r - 1.2], [1.04, r - 0.06], [0.98, r], [0.68, r], [0.68, r - 1.2], [0, r - 1.2]] });
  return { pedestal: pedestal(MUTE_CANNON, [-2.0, 3.9, -1.0], 1.15, F.frame, F.frame), breech: b, barrel: g };
}

// ---- 달고, 움직이기 ----

/** 어깨 포를 접어 두는 방향. 뒤로 눕히고 조금 바깥으로 벌린다. 접는 동안에는 포열도 이만큼 들어간다. */
const STOWED = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(-0.2, 0.84, -0.5).normalize());
const TUCK = 2.3;
/** 뚜껑을 연 각도(라디안). */
const LID = -1.9;
const FORWARD = new Vector3(0, 0, 1);

interface Model {
  /** 뼈에 다는 덩어리. */
  root: Object3D;
  still: Mesh;
  /** 도는 축과 그 안의 덩어리들. */
  pivot: Object3D;
  frame: Mesh | null;
  slider: Mesh;
}

/** 무엇을 싣나. foe는 상대만 쓰는 무기다. */
export type Arms = 'mute' | 'after' | null;

const geometries = new Map<string, readonly BufferGeometry[]>();

/** 모양은 처음 쓸 때 한 번만 깎는다. */
function carve(key: string, make: () => readonly Sink[], ...paints: readonly (readonly Swap[])[]): readonly BufferGeometry[] {
  let made = geometries.get(key);
  if (!made) {
    made = make().map((s) => paints.reduce((g, list) => repaint(g, list), s.toGeometry()));
    geometries.set(key, made);
  }
  return made;
}

const list = (s: Shape): readonly Sink[] => [s.still, s.moving];
const guns: Readonly<Record<Line, () => Shape>> = { dawn: rotary, mute: scatter, after: beam };
const cannons: Readonly<Record<Line, () => GunSet>> = { dawn: howitzer, mute: siege, after: lance };
const parts = (g: GunSet): readonly Sink[] => [g.pedestal, g.breech, g.barrel];

/** 총열이 도는 축. 계열이 달라도 총구가 같으니 축도 같다. */
const MUZZLE_AXIS: Readonly<Record<Line, number>> = { dawn: -3.3, mute: -3.3, after: -3.0 };

/** 기체 하나가 실은 무기 셋. 규칙이 쏘았다고 알리면 움직인다. */
export class Armory {
  readonly gun: Model;
  readonly pod: Model | null;
  readonly cannon: Model;
  private readonly recoil: Record<Mount, number> = { gun: 0, pod: 0, cannon: 0 };
  private spin = 0;
  private whirl = 0;
  private lid = 0;
  private podOpen = 0;
  private deploy = 0;
  private rotary = false;
  private readonly aim = new Quaternion();
  private readonly want = new Quaternion();
  private readonly dir = new Vector3();

  constructor(private readonly body: Body, material: Material, arms: Arms = null) {
    const model = (bone: BoneName, mesh = false): Model => {
      const make = (): Mesh => {
        const m = new Mesh(undefined, material);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };
      const root = new Object3D();
      const still = make();
      const pivot = new Object3D();
      const slider = make();
      const frame = mesh ? make() : null;
      root.add(still, pivot);
      if (frame) pivot.add(frame);
      pivot.add(slider);
      body.bones[bone].add(root);
      return { root, still, pivot, frame, slider };
    };
    this.gun = model('foreL');
    this.pod = arms === 'mute' ? null : model('chest');
    this.cannon = model('chest', true);
    if (arms === 'mute') {
      this.fill(this.gun, carve('foe-burster', () => list(burster())), [MUTE_GUN_MUZZLE[0], -3.2, MUTE_GUN_MUZZLE[2]]);
      this.fill(this.cannon, carve('foe-mortar', () => parts(mortar())), MUTE_CANNON.axis);
    } else if (arms === 'after') {
      this.fill(this.gun, carve('foe-beam', () => list(beam()), REVIVED), [GUN_MUZZLE[0], MUZZLE_AXIS.after, GUN_MUZZLE[2]]);
      this.fill(this.pod!, carve('foe-pod', () => list(launcher(POD_STYLES.after)), REVIVED), podHinge(POD_STYLES.after));
      this.cannon.root.visible = false;
    } else for (const mount of ['gun', 'pod', 'cannon'] as const) this.fit(mount, 'dawn', false);
  }

  private fill(m: Model, shape: readonly BufferGeometry[], axis: Vec3): void {
    m.still.geometry = shape[0]!;
    if (m.frame) m.frame.geometry = shape[1]!;
    m.slider.geometry = shape[m.frame ? 2 : 1]!;
    m.pivot.position.set(...axis);
  }

  /** 이 자리에 이 계열의 무기를 싣는다. */
  fit(mount: Mount, line: Line, proto: boolean): void {
    const key = `${mount}-${line}`;
    const paint = proto ? [PROTO] : [];
    const shape = (make: () => readonly Sink[]): readonly BufferGeometry[] => carve(proto ? `${key}-proto` : key, make, ...paint);
    if (mount === 'gun') {
      this.fill(this.gun, shape(() => list(guns[line]())), [GUN_MUZZLE[0], MUZZLE_AXIS[line], GUN_MUZZLE[2]]);
      this.rotary = line === 'dawn';
      this.whirl = this.spin = 0;
    } else if (mount === 'pod') this.fill(this.pod!, shape(() => list(launcher(POD_STYLES[line]))), podHinge(POD_STYLES[line]));
    else this.fill(this.cannon, shape(() => parts(cannons[line]())), CANNON.axis);
  }

  /** 떨어져 나갈 때 함께 날아갈 덩어리들. */
  on(bone: BoneName): readonly Mesh[] {
    return bone === 'foreL' ? [this.gun.still, this.gun.slider] : [];
  }

  get meshes(): Mesh[] {
    return [this.gun, this.pod, this.cannon].flatMap((m) => (m && m.root.visible ? [m.still, ...(m.frame ? [m.frame] : []), m.slider] : []));
  }

  reset(): void {
    this.recoil.gun = this.recoil.pod = this.recoil.cannon = 0;
    this.whirl = this.lid = this.podOpen = this.deploy = 0;
    this.aim.copy(STOWED);
    for (const mesh of this.meshes) mesh.visible = true;
    this.update(0, null);
  }

  /** 쏘았다. */
  kick(mount: Mount): void {
    this.recoil[mount] = 1;
    if (mount === 'gun') this.whirl = 26;
    if (mount === 'pod') this.podOpen = 0.6;
  }

  /** aim은 어깨 포를 겨눌 세계의 방향. 없으면 접는다. */
  update(dt: number, aim: Vector3 | null): void {
    const { gun, pod, cannon, recoil } = this;
    recoil.gun *= Math.exp(-(this.rotary ? 26 : 11) * dt);
    recoil.cannon *= Math.exp(-5.5 * dt);
    this.whirl *= Math.exp(-2.6 * dt);
    this.spin = (this.spin + this.whirl * dt) % (Math.PI * 2);
    gun.pivot.rotation.y = this.rotary ? this.spin : 0;
    gun.slider.position.y = recoil.gun * (this.rotary ? 0.22 : 0.85);

    this.podOpen -= dt;
    this.lid += ((this.podOpen > 0 ? 1 : 0) - this.lid) * follow(this.podOpen > 0 ? 40 : 6, dt);
    if (pod) pod.pivot.rotation.x = this.lid * LID;

    this.deploy = clamp(this.deploy + (aim ? dt / 0.13 : -dt / 0.45), 0, 1);
    if (aim) {
      const chest = this.body.bones.chest.getWorldQuaternion(this.want).invert();
      this.dir.copy(aim).applyQuaternion(chest);
      this.want.setFromUnitVectors(FORWARD, this.dir.normalize());
      this.aim.slerp(this.want, follow(24, dt));
    } else this.aim.slerp(STOWED, follow(7, dt));
    cannon.pivot.quaternion.copy(this.aim);
    cannon.slider.position.z = -recoil.cannon * 1.25 - (1 - smooth(this.deploy)) * TUCK;
  }
}
