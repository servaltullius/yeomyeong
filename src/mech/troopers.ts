// 잡졸의 몸. 한 틀로 찍어 낸 무인 병기들이라, 사람을 닮은 두 기체와 달리 눈 하나와 총구만 보인다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { bolts, greeble, nozzle, sym } from './kit';
import { FOE as P } from './paints';

const JUNK: readonly Paint[] = [P.frame, P.dark, P.steel, P.frame, P.brass];
/** 군용으로 칠한 탁한 겉판. 두 상대의 검고 붉은 장갑과 갈린다. */
const HIDE: Paint = { color: 0x4c5148, metal: 0.35, rough: 0.55 };
const HIDE_DARK: Paint = { color: 0x31352f, metal: 0.4, rough: 0.58 };
const STRIPE: Paint = { color: 0xa8521a, metal: 0.2, rough: 0.5 };

/** 한 덩어리로 움직이는 부위들. */
export const LIMBS = [
  'drone',
  'walkerBody', 'walkerGuns', 'walkerThigh', 'walkerShin', 'walkerFoot',
  'turretBase', 'turretHead', 'turretGun',
  'bastionHull', 'bastionGuns', 'bastionThigh', 'bastionShin', 'bastionFoot',
] as const;
export type Limb = (typeof LIMBS)[number];

/** 다리의 틀. hip은 몸 가운데의 바닥에서 잰 엉덩이 자리, foot은 발을 디딜 자리다. 왼쪽 앞다리 기준이고, 나머지는 뒤집는다. */
export interface LegSpec {
  hip: Vec3;
  foot: Vec3;
  thigh: number;
  shin: number;
  /** 바닥에서 발목까지. */
  ankle: number;
}
export const WALKER_LEG: LegSpec = { hip: [1.55, 4.75, -0.1], foot: [1.75, 0, 0.15], thigh: 2.7, shin: 3.1, ankle: 0.75 };
export const BASTION_LEG: LegSpec = { hip: [4.1, 6.3, 3.5], foot: [8.3, 0, 7.1], thigh: 5.2, shin: 7.3, ankle: 1.2 };

/** 드론. 눈을 앞세운 납작한 몸 양옆에 분사통을 달았다. */
function drone(): Sink {
  const s = new Sink();
  s.box({ size: [1.75, 1.0, 3.3], at: [0, 0.12, 0.05], top: [0.6, 0.58], shift: [0, -0.22], cut: [[1, 0, 1, 0.7], [-1, 0, 1, 0.7], [0, -1, 1, 0.76]], bevel: 0.06, paint: HIDE, faces: [{ dir: [0, 1, 0], inset: 0.16, depth: 0.08, paint: P.dark, slats: 5 }] });
  s.box({ size: [1.25, 0.55, 1.7], at: [0, -0.48, 0.35], top: [1.15, 1.1], cut: [[0, -1, 1, 0.68]], bevel: 0.05, paint: P.frame });
  s.drum({ radius: 0.36, height: 0.4, at: [0, -0.06, 1.52], rot: [90, 0, 0], seg: 22, bevel: 0.05, paint: P.steel });
  s.drum({ radius: 0.23, height: 0.46, at: [0, -0.06, 1.55], rot: [90, 0, 0], seg: 20, bevel: 0.04, paint: P.eye });
  s.box({ size: [0.07, 1.0, 0.07], at: [0.35, 1.0, -0.8], rot: [-14, 0, 0], bevel: 0.01, paint: P.steel });
  greeble(s, [0, -0.1, -1.55], [0, 180, 0], 1.1, 0.7, 10, 41, JUNK);
  sym(s, (k) => {
    k.box({ size: [1.5, 0.34, 1.35], at: [1.25, 0.2, -0.25], rot: [0, 0, 7], cut: [[1, 0, 1, 0.76]], bevel: 0.05, paint: HIDE_DARK });
    // 분사통. 아래로 달아오른 고리가 보인다
    k.lathe({ at: [2.5, 0.1, -0.25], seg: 30, paint: HIDE, paints: { 0: P.steel, 4: P.dark }, profile: [[0.92, -0.5], [1.18, -0.5], [1.32, -0.05], [1.2, 0.46], [0.98, 0.46], [0.92, -0.5]] });
    k.lathe({ at: [2.5, 0.0, -0.25], seg: 24, paint: P.heat, profile: [[0.36, -0.2], [0.9, -0.2], [0.9, -0.12], [0.36, -0.12]] });
    k.drum({ radius: 0.36, height: 0.85, at: [2.5, 0.05, -0.25], seg: 18, paint: P.frame, cap: P.steel });
    for (let i = 0; i < 5; i++) k.box({ size: [0.72, 0.07, 0.34], at: [2.5 + Math.cos((i * Math.PI * 2) / 5) * 0.62, 0.2, -0.25 - Math.sin((i * Math.PI * 2) / 5) * 0.62], rot: [32, i * 72, 0], bevel: 0.01, paint: P.steel });
    // 기관포
    k.box({ size: [0.4, 0.46, 1.25], at: [0.7, -0.76, 0.15], bevel: 0.03, paint: P.frame });
    k.drum({ radius: 0.115, height: 1.5, at: [0.7, -0.75, 0.86], rot: [90, 0, 0], seg: 12, paint: P.steel, bevel: 0.02 });
    k.drum({ radius: 0.17, height: 0.3, at: [0.7, -0.75, 1.42], rot: [90, 0, 0], seg: 12, paint: P.dark, bevel: 0.02 });
    k.box({ size: [0.1, 1.15, 0.85], at: [0.66, 0.78, -1.32], rot: [-26, 0, -26], top: [1, 0.56], shift: [0, -0.12], bevel: 0.03, paint: STRIPE });
  });
  return s;
}

/** 보행기의 몸. 가운데(높이 7)를 원점으로 그린다. */
function walkerBody(): Sink {
  const s = new Sink();
  // 골반과 돌림판
  s.box({ size: [3.0, 1.0, 1.7], at: [0, -2.35, -0.1], top: [0.86, 0.9], cut: [[0, -1, 1, 0.8]], bevel: 0.08, paint: P.frame });
  s.drum({ radius: 1.2, height: 0.5, at: [0, -1.7, 0], seg: 26, paint: P.steel });
  // 앞으로 기운 장갑 상자
  s.box({ size: [3.3, 3.1, 3.7], at: [0, 0.1, -0.1], top: [0.74, 0.62], shift: [0, -0.35], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78], [0, -1, 1, 0.74], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.1, paint: HIDE, faces: [{ dir: [0, 0, 1], inset: 0.24, depth: 0.08, paint: HIDE }] });
  s.box({ size: [2.2, 0.62, 0.7], at: [0, 0.35, 1.5], rot: [-14, 0, 0], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78]], bevel: 0.05, paint: P.dark });
  s.box({ size: [1.5, 0.13, 0.12], at: [0, 0.4, 1.87], bevel: 0.02, paint: P.heat });
  s.drum({ radius: 0.24, height: 0.3, at: [0.52, 0.4, 1.84], rot: [90, 0, 0], seg: 18, paint: P.eye, bevel: 0.03 });
  s.box({ size: [2.5, 0.5, 1.4], at: [0, 1.25, 0.75], rot: [16, 0, 0], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.06, paint: HIDE_DARK });
  // 등의 기관부
  s.box({ size: [2.5, 2.2, 1.3], at: [0, 0.1, -2.1], top: [0.8, 0.7], bevel: 0.08, paint: P.frame, faces: [{ dir: [0, 0, -1], inset: 0.18, depth: 0.16, paint: P.dark, slats: 7 }] });
  s.box({ size: [0.09, 2.6, 0.09], at: [-0.9, 2.5, -1.6], rot: [-10, 0, 4], bevel: 0.01, paint: P.steel });
  sym(s, (k) => {
    k.box({ size: [0.6, 1.9, 2.5], at: [1.62, 0.15, -0.1], rot: [0, 0, 8], cut: [[1, 0, 1, 0.76], [1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.07, paint: HIDE_DARK });
    k.box({ size: [0.12, 0.42, 1.6], at: [1.95, 0.35, -0.05], rot: [0, 0, 8], bevel: 0.03, paint: STRIPE });
    k.drum({ radius: 0.62, height: 1.0, at: [2.05, -0.1, 0.1], rot: [0, 0, 90], seg: 22, paint: P.frame, cap: P.steel });
    k.tube({ path: [[0.8, 0.9, -2.6], [0.95, 1.6, -2.9], [0.95, 2.3, -3.0]], radius: 0.19, seg: 12, steps: 10, paint: P.steel });
    greeble(k, [1.0, -1.35, 1.0], [30, 0, 0], 1.0, 0.7, 8, 77, JUNK);
    bolts(k, [[1.15, -0.55, 1.58], [0.75, -0.62, 1.63]], [90, 0, 0], 0.08);
  });
  return s;
}

/** 보행기의 포. 몸과 같은 원점에서 위아래로 든다. */
function walkerGuns(): Sink {
  const s = new Sink();
  sym(s, (k) => {
    k.box({ size: [0.95, 1.25, 2.6], at: [2.5, -0.1, 0.2], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.82], [0, 1, 1, 0.82]], bevel: 0.07, paint: HIDE, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.07, paint: P.dark, slats: 4 }] });
    for (const y of [0.18, -0.32]) {
      k.drum({ radius: 0.16, height: 1.5, at: [2.5, y - 0.05, 1.95], rot: [90, 0, 0], seg: 14, paint: P.steel, bevel: 0.02 });
      k.drum({ radius: 0.24, height: 0.4, at: [2.5, y - 0.05, 2.45], rot: [90, 0, 0], seg: 14, paint: P.dark, bevel: 0.03 });
    }
    k.drum({ radius: 0.62, height: 0.7, at: [2.5, -0.3, -1.25], rot: [0, 0, 90], seg: 22, paint: P.brass });
  });
  // 머리 위의 유탄포
  s.box({ size: [1.35, 1.1, 2.4], at: [0, 2.5, -0.2], top: [0.8, 0.86], cut: [[0, 1, 1, 0.8]], bevel: 0.08, paint: HIDE_DARK });
  s.drum({ radius: 0.36, height: 2.5, at: [0, 2.6, 2.05], rot: [90, 0, 0], seg: 20, paint: P.frame, bevel: 0.04 });
  s.drum({ radius: 0.48, height: 0.62, at: [0, 2.6, 3.1], rot: [90, 0, 0], seg: 20, paint: P.steel, bevel: 0.05, dish: 0.3, cap: P.dark });
  return s;
}

/** 허벅지. 엉덩이에서 -y로 뻗는다. */
function walkerThigh(): Sink {
  const s = new Sink();
  const len = WALKER_LEG.thigh;
  s.drum({ radius: 0.68, height: 1.1, at: [0, 0, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel });
  s.box({ size: [0.95, len, 1.25], at: [0, -len / 2, 0], top: [1.05, 1.2], cut: [[0, -1, 1, 0.84]], bevel: 0.08, paint: HIDE });
  s.box({ size: [1.1, len * 0.5, 0.5], at: [0, -len * 0.42, 0.62], bevel: 0.06, cut: [[0, 1, 1, 0.8], [0, -1, 1, 0.8]], paint: HIDE_DARK });
  s.drum({ radius: 0.13, height: len * 0.8, at: [0.36, -len * 0.5, -0.72], seg: 12, paint: P.steel });
  s.drum({ radius: 0.13, height: len * 0.8, at: [-0.36, -len * 0.5, -0.72], seg: 12, paint: P.steel });
  s.drum({ radius: 0.5, height: 1.15, at: [0, -len, 0], rot: [0, 0, 90], seg: 22, paint: P.frame, cap: P.steel });
  return s;
}

function walkerShin(): Sink {
  const s = new Sink();
  const len = WALKER_LEG.shin;
  s.box({ size: [0.72, len, 0.8], at: [0, -len / 2, 0], top: [1.1, 1.2], bevel: 0.06, paint: P.frame });
  s.box({ size: [0.95, len * 0.7, 0.42], at: [0, -len * 0.48, 0.42], top: [1.1, 1], cut: [[0, 1, 1, 0.78], [1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.06, paint: HIDE });
  s.box({ size: [0.98, 0.32, 0.46], at: [0, -len * 0.3, 0.43], bevel: 0.05, paint: STRIPE });
  s.drum({ radius: 0.15, height: len * 0.62, at: [0, -len * 0.5, -0.52], seg: 12, paint: P.steel });
  s.drum({ radius: 0.36, height: 0.9, at: [0, -len, 0], rot: [0, 0, 90], seg: 18, paint: P.steel });
  return s;
}

/** 발. 발목이 원점이다. */
function walkerFoot(): Sink {
  const s = new Sink();
  const y = -WALKER_LEG.ankle;
  s.box({ size: [1.35, 0.55, 1.5], at: [0, y + 0.42, 0], top: [0.7, 0.66], bevel: 0.07, paint: HIDE_DARK });
  for (const x of [-0.46, 0.46]) s.box({ size: [0.7, 0.42, 1.35], at: [x, y + 0.21, 1.0], rot: [0, x * 22, 0], top: [0.84, 0.72], shift: [0, -0.16], bevel: 0.06, paint: P.frame });
  s.box({ size: [0.75, 0.4, 0.95], at: [0, y + 0.2, -0.95], top: [0.8, 0.7], shift: [0, 0.12], bevel: 0.06, paint: P.frame });
  return s;
}

/** 저격 포대의 받침. 옥상에 네 발을 박았다. */
function turretBase(): Sink {
  const s = new Sink();
  s.lathe({ seg: 8, paint: P.frame, paints: { 1: HIDE_DARK, 2: HIDE_DARK }, profile: [[0, 0.5], [2.1, 0.5], [2.3, 0.9], [1.85, 1.6], [0, 1.6]] });
  s.drum({ radius: 1.45, height: 0.5, at: [0, 1.8, 0], seg: 28, paint: P.steel });
  for (let i = 0; i < 4; i++) {
    const a = 45 + i * 90;
    const [x, z] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    s.box({ size: [0.85, 0.7, 2.5], at: [x * 2.4, 0.85, z * 2.4], rot: [10, a, 0], bevel: 0.07, paint: HIDE_DARK });
    s.box({ size: [1.5, 0.36, 1.5], at: [x * 3.5, 0.18, z * 3.5], rot: [0, a, 0], top: [0.72, 0.72], bevel: 0.05, paint: P.frame });
    s.drum({ radius: 0.24, height: 1.15, at: [x * 3.4, 0.75, z * 3.4], seg: 14, paint: P.steel });
  }
  return s;
}

/** 포대의 몸. 바닥을 원점으로 그리고 좌우로 돈다. */
function turretHead(): Sink {
  const s = new Sink();
  s.box({ size: [1.7, 1.9, 1.9], at: [0, 2.75, -0.2], top: [0.86, 0.9], bevel: 0.09, paint: P.frame });
  s.box({ size: [3.2, 2.7, 4.4], at: [0, 5.05, -1.0], top: [0.7, 0.68], shift: [0, -0.3], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.76], [0, -1, -1, 0.84]], bevel: 0.1, paint: HIDE, faces: [{ dir: [0, 1, 0], inset: 0.3, depth: 0.1, paint: P.dark, slats: 6 }] });
  s.box({ size: [2.3, 1.7, 1.2], at: [0, 4.9, -3.3], top: [0.85, 0.8], bevel: 0.08, paint: P.frame, faces: [{ dir: [0, 0, -1], inset: 0.2, depth: 0.16, paint: P.dark, slats: 6 }] });
  s.box({ size: [0.9, 0.75, 1.1], at: [-0.9, 6.65, -0.7], cut: [[0, 1, 1, 0.8]], bevel: 0.06, paint: HIDE_DARK });
  s.drum({ radius: 0.27, height: 0.35, at: [-0.9, 6.65, -0.1], rot: [90, 0, 0], seg: 20, paint: P.eye, bevel: 0.03 });
  s.box({ size: [0.08, 2.6, 0.08], at: [1.0, 7.3, -2.0], rot: [-6, 0, -5], bevel: 0.01, paint: P.steel });
  sym(s, (k) => {
    k.box({ size: [0.55, 2.2, 3.0], at: [1.78, 4.95, -0.5], rot: [0, 6, 6], cut: [[1, 0, 1, 0.74], [1, 1, 0, 0.78], [1, -1, 0, 0.8]], bevel: 0.07, paint: HIDE_DARK });
    k.box({ size: [0.12, 0.4, 1.9], at: [2.07, 5.25, -0.6], rot: [0, 6, 6], bevel: 0.03, paint: STRIPE });
    greeble(k, [1.0, 3.3, 0.9], [0, 0, 0], 0.8, 0.8, 8, 23, JUNK);
  });
  return s;
}

/** 저격포. 높이 5를 원점으로 위아래로 든다. */
function turretGun(): Sink {
  const s = new Sink();
  s.box({ size: [1.5, 1.35, 1.5], at: [0, 0.35, 0.9], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.08, paint: P.frame });
  s.box({ size: [0.95, 0.95, 2.6], at: [0, 0.4, 2.5], top: [0.8, 0.9], bevel: 0.07, paint: HIDE_DARK, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.1, paint: P.dark, slats: 7, slatsVertical: true }, { dir: [-1, 0, 0], inset: 0.14, depth: 0.1, paint: P.dark, slats: 7, slatsVertical: true }] });
  s.drum({ radius: 0.27, height: 4.2, at: [0, 0.4, 4.6], rot: [90, 0, 0], seg: 18, paint: P.steel, bevel: 0.03 });
  s.box({ size: [0.95, 0.62, 0.95], at: [0, 0.4, 6.5], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78]], bevel: 0.05, paint: P.dark });
  for (const x of [-0.24, 0.24]) s.box({ size: [0.09, 0.1, 2.0], at: [x, 0.72, 4.9], bevel: 0.01, paint: P.heat });
  return s;
}

/** 방벽의 몸. 바닥을 원점으로 그린다. 관문을 통째로 막던 네 발 전차다. */
function bastionHull(): Sink {
  const s = new Sink();
  // 아래 몸통과 배
  s.box({ size: [8.6, 2.6, 10.4], at: [0, 6.0, -0.2], top: [1.06, 1.02], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [1, 0, -1, 0.78], [-1, 0, -1, 0.78], [0, -1, 1, 0.86], [0, -1, -1, 0.88]], bevel: 0.18, paint: HIDE });
  s.box({ size: [5.6, 1.2, 7.4], at: [0, 4.6, 0], top: [1.2, 1.1], bevel: 0.15, paint: P.frame });
  for (let i = 0; i < 5; i++) s.box({ size: [5.0, 0.3, 0.5], at: [0, 3.95, -2.8 + i * 1.4], bevel: 0.05, paint: P.dark });
  // 앞의 경사판과 외눈
  s.box({ size: [6.2, 2.9, 1.3], at: [0, 6.6, 4.9], rot: [-34, 0, 0], top: [0.8, 1], cut: [[1, -1, 0, 0.82], [-1, -1, 0, 0.82], [1, 1, 0, 0.86], [-1, 1, 0, 0.86]], bevel: 0.14, paint: HIDE_DARK, faces: [{ dir: [0, 0, 1], inset: 0.4, depth: 0.12, paint: HIDE_DARK }] });
  s.box({ size: [2.7, 0.8, 0.9], at: [0, 5.3, 5.0], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.08, paint: P.dark });
  s.box({ size: [2.1, 0.17, 0.2], at: [0, 5.38, 5.4], bevel: 0.03, paint: P.heat });
  s.drum({ radius: 0.34, height: 0.4, at: [0.7, 5.36, 5.36], rot: [90, 0, 0], seg: 22, paint: P.eye, bevel: 0.05 });
  // 돌림판과 포탑
  s.drum({ radius: 3.5, height: 0.7, at: [0, 7.6, -0.4], seg: 40, paint: P.steel });
  s.box({ size: [6.0, 3.5, 7.0], at: [0, 9.7, -1.0], top: [0.72, 0.7], shift: [0, -0.4], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [0, -1, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.16, paint: HIDE, faces: [{ dir: [0, 1, 0], inset: 0.5, depth: 0.16, paint: P.dark, slats: 7 }] });
  s.box({ size: [4.2, 2.3, 1.8], at: [0, 9.4, -5.0], top: [0.82, 0.76], bevel: 0.12, paint: P.frame, faces: [{ dir: [0, 0, -1], inset: 0.3, depth: 0.24, paint: P.heat, slats: 8 }] });
  s.box({ size: [0.14, 4.2, 0.14], at: [-2.1, 13, -3.4], rot: [-8, 0, 5], bevel: 0.02, paint: P.steel });
  sym(s, (k) => {
    // 다리가 붙는 어깨
    for (const z of [3.5, -3.5]) k.drum({ radius: 1.65, height: 1.5, at: [4.1, 6.3, z], rot: [0, 0, 90], seg: 30, paint: P.frame, cap: P.steel, dish: 0.12 });
    k.box({ size: [1.1, 2.4, 4.4], at: [4.7, 6.7, 0], rot: [0, 0, 8], cut: [[1, 1, 0, 0.76], [1, -1, 0, 0.8]], bevel: 0.12, paint: HIDE_DARK, faces: [{ dir: [1, 0, 0], inset: 0.3, depth: 0.14, paint: P.dark, slats: 6 }] });
    k.box({ size: [1.2, 0.36, 4.6], at: [4.55, 8.0, 0], bevel: 0.07, paint: STRIPE });
    // 위로 쏘는 발사관
    k.box({ size: [2.7, 1.9, 3.2], at: [3.1, 11.2, -3.0], cut: [[1, -1, 0, 0.82]], bevel: 0.12, paint: HIDE_DARK });
    for (const [x, z] of [[2.45, -2.2], [3.75, -2.2], [2.45, -3.7], [3.75, -3.7]] as const) k.lathe({ at: [x, 12.12, z], seg: 20, paint: P.steel, paints: { 3: P.dark, 4: P.dark }, profile: [[0.62, -0.1], [0.62, 0.12], [0.56, 0.18], [0.48, 0.18], [0.46, -0.3], [0, -0.3]] });
    k.box({ size: [0.5, 2.4, 4.2], at: [3.15, 9.7, -0.2], rot: [0, 7, 8], cut: [[1, 0, 1, 0.74], [1, 1, 0, 0.8], [1, -1, 0, 0.82]], bevel: 0.1, paint: HIDE_DARK });
    k.tube({ path: [[1.4, 10.4, -5.4], [1.7, 11.6, -6.0], [1.7, 13.0, -6.1]], radius: 0.36, seg: 14, steps: 12, paint: P.steel });
    nozzle(k, [1.3, 4.6, -5.0], [58, 0, 0], 0.62, 1.1, P.frame, P.heat);
    greeble(k, [2.6, 5.0, 4.4], [0, 24, 0], 1.7, 1.1, 14, 57, JUNK);
    bolts(k, [[1.0, 7.7, 5.0], [2.0, 7.7, 5.0], [2.7, 6.4, 5.8]], [56, 0, 0], 0.15);
  });
  return s;
}

/** 방벽의 포. 높이 8.5를 원점으로 위아래로 든다. */
function bastionGuns(): Sink {
  const s = new Sink();
  s.box({ size: [2.5, 2.2, 2.4], at: [0, 2.6, 1.9], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [0, 1, 1, 0.84]], bevel: 0.14, paint: HIDE_DARK });
  s.drum({ radius: 0.86, height: 3.0, at: [0, 2.7, 3.9], rot: [90, 0, 0], seg: 28, paint: P.frame, bevel: 0.1 });
  for (let i = 0; i < 4; i++) s.lathe({ at: [0, 2.7, 2.9 + i * 0.6], rot: [90, 0, 0], seg: 28, paint: P.steel, profile: [[0.86, 0], [0.98, 0.05], [0.98, 0.24], [0.86, 0.3]] });
  s.drum({ radius: 0.6, height: 4.4, at: [0, 2.7, 6.8], rot: [90, 0, 0], seg: 26, paint: P.steel, bevel: 0.06 });
  s.box({ size: [2.0, 1.3, 1.5], at: [0, 2.7, 8.6], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.1, paint: P.dark, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.3, paint: P.heat }, { dir: [-1, 0, 0], inset: 0.2, depth: 0.3, paint: P.heat }] });
  s.drum({ radius: 0.44, height: 0.3, at: [0, 2.7, 9.3], rot: [90, 0, 0], seg: 22, paint: P.dark });
  sym(s, (k) => {
    // 양옆의 연발포. 여섯 총열을 묶었다
    k.box({ size: [1.5, 1.7, 3.2], at: [4.4, -1.2, 1.7], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.82], [0, 1, 1, 0.82]], bevel: 0.1, paint: HIDE, faces: [{ dir: [1, 0, 0], inset: 0.22, depth: 0.1, paint: P.dark, slats: 5 }] });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      k.drum({ radius: 0.12, height: 1.7, at: [4.4 + Math.cos(a) * 0.32, -1.3 + Math.sin(a) * 0.32, 3.9], rot: [90, 0, 0], seg: 10, paint: P.steel, bevel: 0.01 });
    }
    k.drum({ radius: 0.52, height: 0.24, at: [4.4, -1.3, 4.35], rot: [90, 0, 0], seg: 20, paint: P.dark });
    k.drum({ radius: 0.85, height: 1.2, at: [4.4, -1.5, -0.4], rot: [0, 0, 90], seg: 24, paint: P.brass });
    k.drum({ radius: 0.24, height: 2.6, at: [0.72, 3.5, 3.4], rot: [90, 0, 0], seg: 14, paint: P.steel });
  });
  return s;
}

function bastionThigh(): Sink {
  const s = new Sink();
  const len = BASTION_LEG.thigh;
  s.box({ size: [1.9, len, 2.2], at: [0, -len / 2, 0], top: [1.1, 1.2], cut: [[0, -1, 1, 0.86]], bevel: 0.14, paint: P.frame });
  s.box({ size: [2.6, len * 0.8, 1.0], at: [0, -len * 0.48, 1.05], top: [1.05, 1], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [0, 1, 1, 0.82]], bevel: 0.13, paint: HIDE, faces: [{ dir: [0, 0, 1], inset: 0.3, depth: 0.1, paint: HIDE }] });
  s.box({ size: [2.64, 0.5, 1.06], at: [0, -len * 0.7, 1.05], bevel: 0.08, paint: STRIPE });
  for (const x of [-0.62, 0.62]) {
    s.drum({ radius: 0.32, height: len * 0.55, at: [x, -len * 0.34, -1.25], seg: 16, paint: P.dark });
    s.drum({ radius: 0.2, height: len * 0.8, at: [x, -len * 0.55, -1.25], seg: 14, paint: P.steel });
  }
  s.drum({ radius: 1.2, height: 2.4, at: [0, -len, 0], rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.1 });
  return s;
}

function bastionShin(): Sink {
  const s = new Sink();
  const len = BASTION_LEG.shin;
  s.box({ size: [1.5, len, 1.8], at: [0, -len / 2, 0], top: [1.25, 1.35], bevel: 0.12, paint: P.frame });
  s.box({ size: [2.7, len * 0.66, 1.3], at: [0, -len * 0.42, 0.85], top: [0.86, 1.1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, 1, 1, 0.76], [0, -1, 1, 0.82]], bevel: 0.14, paint: HIDE, faces: [{ dir: [0, 0, 1], inset: 0.36, depth: 0.12, paint: HIDE_DARK, slats: 4 }] });
  s.box({ size: [2.0, len * 0.24, 1.2], at: [0, -len * 0.84, 0.6], top: [1.1, 1], bevel: 0.1, paint: HIDE_DARK });
  for (const x of [-0.5, 0.5]) s.drum({ radius: 0.22, height: len * 0.6, at: [x, -len * 0.52, -1.15], seg: 14, paint: P.steel });
  s.drum({ radius: 0.8, height: 1.9, at: [0, -len, 0], rot: [0, 0, 90], seg: 22, paint: P.steel });
  return s;
}

function bastionFoot(): Sink {
  const s = new Sink();
  const y = -BASTION_LEG.ankle;
  s.lathe({ at: [0, y, 0], seg: 10, paint: P.frame, paints: { 2: HIDE_DARK }, profile: [[0, 0], [1.9, 0], [2.0, 0.34], [1.1, 1.15], [0, 1.15]] });
  for (let i = 0; i < 4; i++) {
    const a = i * 90 + 45;
    const [x, z] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    s.box({ size: [1.0, 0.75, 1.9], at: [x * 1.9, y + 0.36, z * 1.9], rot: [0, a, 0], top: [0.74, 0.6], shift: [0, -0.3], bevel: 0.09, paint: P.steel });
  }
  return s;
}

/** 부위마다의 모양. */
export const buildLimb: Readonly<Record<Limb, () => Sink>> = {
  drone, walkerBody, walkerGuns, walkerThigh, walkerShin, walkerFoot, turretBase, turretHead, turretGun, bastionHull, bastionGuns, bastionThigh, bastionShin, bastionFoot,
};
