// 묵언 계열. 중장기의 철판을 잘라 여명의 뼈대에 덧댄 부품이다. 분사구와 유압 자리는 여명 것을 그대로 쓴다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { bolts, greeble, lightLine, nozzle, sym } from './kit';
import { FOE as F, HERO as P } from './paints';

const JUNK: readonly Paint[] = [F.frame, F.dark, F.steel, F.frame, F.brass];
const around = (t: number): [number, number, number, number][] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];

/** 유압 말뚝. 아래에서 위로 뻗는다. */
function ram(s: Sink, at: Vec3, rot: Vec3, length: number, r: number): void {
  s.lathe({
    at, rot, seg: 16, paint: F.steel, paints: { 0: F.dark, 1: F.frame, 2: F.frame, 3: F.brass },
    profile: [[0, 0], [r, 0], [r, length * 0.55], [r * 1.12, length * 0.56], [r * 1.12, length * 0.63], [r * 0.62, length * 0.65], [r * 0.62, length], [0, length]],
  });
}

export function mutePauldron(): Sink {
  const s = new Sink();
  s.box({ size: [1.6, 1.7, 2.1], at: [0.45, -0.12, 0], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.84]], bevel: 0.05, paint: P.dark });
  greeble(s, [0.55, -0.5, 1.06], [0, 0, 0], 1.2, 0.9, 14, 61, JUNK);
  greeble(s, [0.55, -0.5, -1.06], [0, 180, 0], 1.2, 0.9, 14, 67, JUNK);
  // 통째로 잘라 얹은 철판. 용접한 턱이 위로 드러난다
  s.box({ size: [2.95, 1.15, 3.7], at: [0.95, 0.95, 0], rot: [0, 0, -11], top: [0.74, 0.76], shift: [-0.24, 0], cut: [[1, 1, 0, 0.85], [1, 0, 1, 0.8], [1, 0, -1, 0.8], [0, 1, 1, 0.86], [0, 1, -1, 0.86]], bevel: 0.1, paint: F.shell, faces: [{ dir: [0, 1, 0], inset: 0.28, depth: 0.07, paint: F.shell, then: { inset: 0.24, depth: -0.1, paint: F.plate } }] });
  for (const z of [-1.0, 1.0]) s.box({ size: [2.2, 0.16, 0.2], at: [0.85, 1.58, z], rot: [0, 0, -11], bevel: 0.04, paint: F.steel });
  // 바깥으로 늘어뜨린 방벽
  s.box({ size: [0.62, 3.3, 3.5], at: [2.24, -0.72, 0], rot: [0, 0, 8], top: [1, 0.94], cut: [[0, -1, 1, 0.78], [0, -1, -1, 0.78], [1, 1, 0, 0.86], [1, -1, 0, 0.9], [0, 1, 1, 0.9], [0, 1, -1, 0.9]], bevel: 0.09, paint: F.shell, faces: [{ dir: [1, 0, 0], inset: 0.32, depth: 0.09, paint: F.rust }] });
  s.box({ size: [0.34, 0.42, 2.9], at: [2.62, -0.75, 0], rot: [0, 0, 8], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.055, paint: F.steel });
  s.box({ size: [0.3, 0.9, 1.5], at: [2.5, -1.75, 0], rot: [0, 0, 8], cut: [[1, -1, 0, 0.8], [0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05, paint: F.plate, faces: [{ dir: [1, 0, 0], inset: 0.12, depth: 0.1, paint: F.dark, slats: 5 }] });
  // 박아 넣은 말뚝 세 개
  for (const z of [-1.2, 0, 1.2]) s.lathe({ at: [2.0, 1.25, z], rot: [0, 0, -42], seg: 10, paint: F.steel, paints: { 0: F.frame, 1: F.frame }, profile: [[0.34, -0.1], [0.34, 0.2], [0.25, 0.27], [0.02, 1.15]] });
  for (const z of [1, -1]) {
    s.box({ size: [1.4, 0.8, 0.5], at: [0.74, 0.28, z * 1.3], rot: [0, 0, -7], cut: [[1, 0, z, 0.8], [0, -1, z, 0.8]], bevel: 0.05, paint: F.plate });
    for (const x of [0.44, 1.02]) nozzle(s, [x, 0.28, z * 1.46], [z * -90, 0, 0], 0.24, 0.26);
  }
  s.box({ size: [0.6, 0.66, 1.8], at: [1.8, 0.74, 0], bevel: 0.05, paint: F.frame });
  for (const z of [0.42, -0.42]) nozzle(s, [2.02, 0.74, z], [0, 0, 94], 0.27, 0.66);
  bolts(s, [[2.62, 0.25, 1.3], [2.62, 0.25, -1.3], [2.42, -1.5, 1.2], [2.42, -1.5, -1.2]], [0, 0, -82], 0.11, F.steel);
  return s;
}

export function muteForeArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.62, height: 1.3, rot: [0, 0, 90], seg: 26, paint: P.frame, cap: P.steel, dish: 0.1 });
  s.box({ size: [0.9, 1.0, 1.0], at: [0, -0.62, 0], cut: around(0.84), bevel: 0.05, paint: P.dark });
  greeble(s, [0, -0.72, 0.5], [0, 0, 0], 0.65, 0.6, 9, 15, JUNK);
  // 손목으로 갈수록 굵어지는 말뚝 팔
  s.box({ size: [1.75, 2.15, 1.95], at: [0.02, -1.82, 0], top: [0.68, 0.7], cut: [...around(0.8), [0, -1, 1, 0.9], [0, -1, -1, 0.9]], bevel: 0.08, paint: F.shell, faces: [{ dir: [0, 0, 1], inset: 0.2, depth: 0.07, paint: F.plate }, { dir: [0, 0, -1], inset: 0.2, depth: 0.12, paint: F.dark, slats: 6 }, { dir: [-1, 0, 0], inset: 0.2, depth: 0.07, paint: F.plate }] });
  s.box({ size: [1.86, 0.34, 2.02], at: [0.02, -2.78, 0], cut: around(0.82), bevel: 0.05, paint: F.steel });
  // 바깥의 압쇄기. 굵은 말뚝이 레일을 타고 주먹 앞까지 나온다
  const lean: Vec3 = [0, 0, -3];
  s.box({ size: [0.7, 3.3, 1.75], at: [1.12, -1.45, 0], rot: lean, top: [0.86, 0.8], cut: [[1, 1, 0, 0.82], [1, -1, 0, 0.88], [0, -1, 1, 0.82], [0, -1, -1, 0.82], [1, 0, 1, 0.86], [1, 0, -1, 0.86]], bevel: 0.085, paint: F.rust, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.08, paint: F.shell }] });
  for (const z of [0.42, -0.42]) {
    s.lathe({ at: [1.5, -4.35, z], rot: lean, seg: 16, paint: F.steel, paints: { 0: F.steel, 3: F.brass, 4: F.frame, 5: F.frame }, profile: [[0.02, -0.75], [0.27, -0.1], [0.27, 1.5], [0.33, 1.52], [0.33, 1.72], [0.36, 1.76], [0.36, 3.6], [0.2, 3.72], [0, 3.72]] });
  }
  s.box({ size: [0.5, 0.42, 1.5], at: [1.42, -2.7, 0], rot: lean, cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.05, paint: F.plate });
  s.box({ size: [0.5, 0.42, 1.5], at: [1.36, -1.1, 0], rot: lean, cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.05, paint: F.plate });
  lightLine(s, [1.66, -1.9, 0], [0, 90, -3], 1.0, 0.05);
  // 팔꿈치 뒤로 밀려 나온 반동 장치
  ram(s, [0.1, -1.0, -0.95], [-16, 0, 0], 2.3, 0.3);
  bolts(s, [[-0.45, -1.15, 0.82], [0.5, -1.15, 0.82], [-0.55, -2.35, 1.0], [0.6, -2.35, 1.0]], [83, 0, 0], 0.09, F.steel);
  return s;
}

export function muteShin(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.74, height: 1.45, rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.1 });
  s.lathe({ seg: 18, paint: P.dark, profile: [[0, -4.5], [0.48, -4.5], [0.48, -3.7], [0.6, -3.5], [0.6, -0.4], [0, -0.4]] });
  s.box({ size: [1.5, 1.7, 0.86], at: [0, 0.24, 0.92], rot: [-8, 0, 0], top: [0.74, 0.72], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.8], [0, 1, 1, 0.86]], bevel: 0.08, paint: F.rust, faces: [{ dir: [0, 0, 1], inset: 0.18, depth: 0.05, paint: F.shell }] });
  s.lathe({ at: [0, 0.2, 1.3], rot: [82, 0, 0], seg: 8, paint: F.steel, profile: [[0.3, -0.1], [0.3, 0.12], [0.02, 0.72]] });
  // 나팔처럼 벌어져 땅을 누르는 정강이
  s.box({ size: [2.5, 3.1, 2.7], at: [0, -2.3, -0.02], top: [0.6, 0.62], shift: [0, 0.12], cut: around(0.8), bevel: 0.1, paint: F.shell, faces: [{ dir: [0, 0, 1], inset: 0.28, depth: 0.08, paint: F.plate }, { dir: [1, 0, 0], inset: 0.32, depth: 0.09, paint: F.plate }, { dir: [-1, 0, 0], inset: 0.32, depth: 0.09, paint: F.plate }] });
  s.box({ size: [0.9, 2.2, 0.5], at: [0, -2.2, 1.24], rot: [-11, 0, 0], top: [0.72, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.84]], bevel: 0.07, paint: F.plate });
  lightLine(s, [0, -2.2, 1.5], [-11, 0, 0], 1.1, 0.05);
  s.box({ size: [2.66, 0.36, 2.86], at: [0, -3.72, -0.02], cut: around(0.82), bevel: 0.055, paint: F.steel });
  // 양옆의 고정 말뚝
  sym(s, (k) => {
    k.box({ size: [0.5, 1.5, 1.3], at: [1.18, -1.5, -0.1], rot: [0, 0, 10], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.84], [1, 0, 1, 0.84], [1, 0, -1, 0.84]], bevel: 0.07, paint: F.rust });
    k.lathe({ at: [1.5, -4.15, -0.1], rot: [0, 0, 6], seg: 12, paint: F.steel, paints: { 2: F.brass, 3: F.frame, 4: F.frame }, profile: [[0.02, -0.35], [0.2, 0.2], [0.2, 1.3], [0.28, 1.34], [0.28, 2.7], [0.1, 2.8], [0, 2.8]] });
    k.box({ size: [0.82, 0.95, 0.9], at: [0.5, -2.95, -1.02], rot: [30, 0, 0], cut: [[1, 0, -1, 0.84], [0, 1, -1, 0.84]], bevel: 0.05, paint: F.frame });
    nozzle(k, [0.46, -3.22, -1.18], [36, 0, 0], 0.42, 0.62, F.frame);
    bolts(k, [[0.85, -3.2, 1.22], [0.62, -1.3, 0.92]], [80, 0, 0], 0.1, F.steel);
  });
  return s;
}

/** 등에 세운 노심 통. 분사구 두 개는 여명의 추진 팔과 같은 자리에 있다. */
export function muteWing(): Sink {
  const s = new Sink();
  s.box({ size: [0.7, 1.1, 0.9], at: [0.25, 0.35, 0], cut: [[1, 1, 0, 0.84], [0, 1, -1, 0.84], [0, 1, 1, 0.84]], bevel: 0.05, paint: F.frame });
  s.drum({ radius: 0.56, height: 1.15, at: [0.55, 0.3, 0], rot: [0, 0, 90], seg: 24, paint: F.frame, cap: F.steel, dish: 0.08 });
  s.lathe({
    at: [0.66, 0.9, 0.05], seg: 28, paint: F.shell,
    paints: { 0: F.frame, 2: F.steel, 4: F.steel, 6: F.steel, 7: F.frame },
    profile: [[0, 0], [0.6, 0], [0.86, 0.3], [0.86, 1.9], [0.94, 1.95], [0.94, 2.2], [0.86, 2.25], [0.86, 3.5], [0.62, 3.85], [0, 3.85]],
  });
  // 통을 움켜쥔 갈빗대와 붉은 방열판
  for (const y of [1.55, 4.0]) s.box({ size: [2.02, 0.34, 1.6], at: [0.66, y, 0.02], cut: around(0.8), bevel: 0.05, paint: F.frame });
  s.box({ size: [0.42, 3.4, 1.5], at: [1.5, 2.75, -0.05], rot: [0, 0, -2], top: [1, 0.8], cut: [[1, 1, 0, 0.84], [1, -1, 0, 0.84], [0, 1, 1, 0.84], [0, -1, 1, 0.84], [0, 1, -1, 0.84], [0, -1, -1, 0.84]], bevel: 0.07, paint: F.rust, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.12, paint: F.dark, slats: 9 }] });
  lightLine(s, [0.66, 2.75, 0.95], [0, 0, 0], 1.7, 0.06);
  for (const [y, r] of [[2.2, 0.5], [4.1, 0.4]] as const) {
    s.box({ size: [r * 2.2, r * 2.4, 0.6], at: [0.62, y, -0.84], cut: [[1, 0, -1, 0.86], [-1, 0, -1, 0.86]], bevel: 0.05, paint: F.plate });
    nozzle(s, [0.62, y, -1.0], [80, 0, 0], r, r * 1.35, F.frame);
  }
  // 위로 솟은 굵은 배기통 두 개
  for (const [x, z, h] of [[0.38, 0.32, 1.7], [0.95, -0.22, 2.3]] as const) {
    s.lathe({
      at: [x, 4.5, z], rot: [-7, 0, 0], seg: 16, paint: F.frame, paints: { 1: F.shell, 4: F.steel, 5: F.steel, 6: F.dark, 7: F.dark },
      profile: [[0.34, -0.3], [0.34, 0.4], [0.28, 0.48], [0.28, h * 0.66], [0.36, h * 0.7], [0.36, h], [0.28, h], [0.28, h - 0.6], [0, h - 0.6]],
    });
  }
  s.tube({ path: [[0.1, 0.8, 0.6], [-0.15, 1.8, 0.85], [0.0, 3.0, 0.9], [0.25, 3.9, 0.7]], radius: 0.11, rib: 0.08, steps: 34, seg: 10, paint: F.brass });
  return s;
}

/** 절단기. 넓고 두꺼운 칼몸에 톱니를 박았다. */
export function muteBlade(): Sink {
  const s = new Sink();
  s.lathe({ seg: 14, paint: F.dark, profile: [[0, -2.3], [0.22, -2.3], [0.22, 1.7], [0, 1.7]] });
  for (let i = 0; i < 17; i++) s.lathe({ at: [0, -2.0 + i * 0.22, 0], seg: 14, paint: F.frame, profile: [[0.22, 0], [0.27, 0.03], [0.27, 0.11], [0.22, 0.14]] });
  s.lathe({ at: [0, -2.5, 0], seg: 6, paint: F.steel, profile: [[0, -0.5], [0.2, -0.42], [0.4, 0], [0.4, 0.35], [0.24, 0.45]] });
  s.box({ size: [1.0, 1.5, 1.9], at: [0, 2.3, -0.1], top: [0.9, 1.2], cut: [[0, -1, 1, 0.78], [0, -1, -1, 0.78], ...around(0.84)], bevel: 0.08, paint: F.plate, faces: [{ dir: [1, 0, 0], inset: 0.22, depth: 0.1, paint: F.dark, slats: 5 }, { dir: [-1, 0, 0], inset: 0.22, depth: 0.1, paint: F.dark, slats: 5 }] });
  // 칼몸: 끝이 뭉툭하고, 등 쪽으로 무게가 쏠린다
  s.extrude({ outline: [[-1.25, 2.9], [0.55, 2.9], [0.62, 3.6], [0.62, 13.6], [0.3, 14.35], [-0.95, 14.35], [-1.55, 13.5], [-1.55, 9.2], [-1.2, 8.6], [-1.2, 4.0]], thick: (x) => (x > 0.4 ? 0.26 : x < -1.0 ? 0.34 : 0.58), bevel: 0.08, rot: [0, -90, 0], paint: F.shell, edgePaint: F.steel });
  s.extrude({ outline: [[-0.95, 3.2], [0.1, 3.2], [0.22, 4.2], [0.14, 7.6], [-0.2, 8.3], [-0.95, 8.0]], thick: 0.78, bevel: 0.08, rot: [0, -90, 0], paint: F.rust, edgePaint: F.frame });
  s.extrude({ outline: [[-1.3, 9.7], [-0.15, 9.7], [-0.15, 13.2], [-0.95, 13.7], [-1.3, 13.2]], thick: 0.7, bevel: 0.07, rot: [0, -90, 0], paint: F.plate, edgePaint: F.frame });
  for (let i = 0; i < 4; i++) s.box({ size: [0.76, 0.3, 0.7], at: [0, 10.25 + i * 0.78, -0.72], bevel: 0.04, paint: F.dark });
  for (const x of [1, -1]) bolts(s, [[x * 0.38, 4.2, -0.6], [x * 0.38, 7.2, -0.6]], [0, 0, x * -90], 0.12, F.steel);
  // 톱니. 이 사이로 빛이 새어 나온다
  s.extrude({ outline: [[0.5, 3.6], [0.78, 3.9], [0.78, 13.3], [0.5, 13.7]], thick: 0.12, bevel: 0.02, rot: [0, -90, 0], paint: P.core });
  for (let i = 0; i < 13; i++) s.extrude({ outline: [[0.45, 3.75 + i * 0.75], [0.86, 3.95 + i * 0.75], [1.12, 4.42 + i * 0.75], [0.45, 4.3 + i * 0.75]], thick: (x) => (x > 0.8 ? 0.05 : 0.24), bevel: 0.02, rot: [0, -90, 0], paint: F.steel });
  return s;
}
