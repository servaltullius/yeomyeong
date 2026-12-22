import { Sink, type Paint } from '../geo/solid';
import { bolts, greeble, nozzle, sym } from './kit';
import { FOE as P } from './paints';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

/** 묵언. 통신을 끊으러 온 중장기. 머리를 가슴에 묻고, 팔이 무릎까지 내려온다. */
export const FOE_BODY: Proportions = {
  hipHeight: 8.63,
  waist: 0.55,
  chest: 1.25,
  neck: [0, 2.55, 1.85],
  shoulder: [3.75, 2.5, 0.15],
  pauldron: [3.55, 2.9, 0.05],
  upperArm: 2.9,
  foreArm: 3.35,
  hipHalf: 1.55,
  hipDrop: 0.35,
  thigh: 3.3,
  shin: 3.9,
  pack: [0, 2.0, -1.9],
  wing: [1.5, 1.3, -0.7],
  tail: [1.6, -1.2, -0.4],
};

const JUNK: readonly Paint[] = [P.frame, P.dark, P.steel, P.frame, P.brass];

function head(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.75, height: 0.8, at: [0, -0.1, -0.3], seg: 20, paint: P.frame });
  // 앞으로 내민 투구와 그 밑의 외눈
  s.box({ size: [1.7, 1.15, 2.1], at: [0, 0.75, 0.05], top: [0.62, 0.66], shift: [0, -0.16], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.07, paint: P.shell });
  s.box({ size: [1.9, 0.34, 1.3], at: [0, 0.72, 0.66], rot: [10, 0, 0], top: [0.8, 0.8], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.05, paint: P.rust });
  s.box({ size: [1.5, 0.34, 0.5], at: [0, 0.42, 0.72], bevel: 0.03, paint: P.dark });
  s.box({ size: [1.06, 0.075, 0.1], at: [0, 0.45, 0.965], bevel: 0.02, paint: P.heat });
  s.drum({ radius: 0.2, height: 0.24, at: [0.2, 0.45, 0.93], rot: [90, 0, 0], seg: 20, paint: P.steel, bevel: 0.03 });
  s.drum({ radius: 0.135, height: 0.3, at: [0.2, 0.45, 0.94], rot: [90, 0, 0], seg: 20, paint: P.eye, bevel: 0.03 });
  // 숨구멍이 난 턱
  s.box({ size: [1.15, 0.78, 1.0], at: [0, -0.06, 0.6], top: [1.2, 1.1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.78]], bevel: 0.05, paint: P.plate, faces: [{ dir: [0, 0, 1], inset: 0.1, depth: 0.12, paint: P.dark, slats: 4, slatsVertical: true }] });
  s.extrude({ outline: [[-0.95, 0.1], [0.5, 0.0], [0.7, 0.25], [-0.2, 0.75], [-1.15, 1.35], [-0.85, 0.6]], thick: 0.16, bevel: 0.045, at: [0, 0.98, 0.1], rot: [0, -90, 0], paint: P.rust, edgePaint: P.frame });
  sym(s, (k) => {
    k.box({ size: [0.3, 0.7, 1.0], at: [0.88, 0.32, 0.1], cut: [[1, 0, 1, 0.78], [1, 1, 0, 0.84]], bevel: 0.04, paint: P.shell });
    k.tube({ path: [[0.5, -0.2, 0.9], [0.9, -0.4, 0.7], [1.0, -0.7, 0.1]], radius: 0.11, rib: 0.08, steps: 22, seg: 10, paint: P.frame });
  });
  return s;
}

function chest(): Sink {
  const s = new Sink();
  s.box({ size: [5.0, 3.7, 3.5], at: [0, 1.75, -0.1], top: [0.94, 0.82], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, -1, 0, 0.78], [-1, -1, 0, 0.78], [0, -1, 1, 0.84]], bevel: 0.1, paint: P.frame });
  // 가슴을 덮은 경사 장갑. 가운데는 달아오른 방열구다.
  s.box({ size: [1.5, 1.5, 0.9], at: [0, 1.15, 1.55], rot: [-4, 0, 0], top: [1.15, 1], cut: [[0, -1, 1, 0.8], [1, 0, 1, 0.82], [-1, 0, 1, 0.82]], bevel: 0.05, paint: P.plate, faces: [{ dir: [0, 0, 1], inset: 0.17, depth: 0.26, paint: P.heat, slats: 5 }] });
  s.box({ size: [1.1, 0.8, 0.8], at: [0, 0.1, 1.35], rot: [12, 0, 0], top: [1.3, 1.1], cut: [[0, -1, 1, 0.7], [1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.05, paint: P.rust });
  sym(s, (k) => {
    k.box({ size: [2.35, 2.1, 1.3], at: [1.72, 1.75, 1.5], rot: [-8, 17, -4], top: [0.92, 0.62], shift: [0, -0.18], cut: [[1, 0, 1, 0.8], [1, -1, 0, 0.8], [0, -1, 1, 0.84], [-1, -1, 0, 0.88]], bevel: 0.09, paint: P.shell, faces: [{ dir: [0, 0, 1], inset: 0.2, depth: 0.06, paint: P.shell }] });
    k.box({ size: [1.75, 1.0, 0.5], at: [1.62, 1.2, 2.12], rot: [-8, 17, -4], cut: [[1, -1, 0, 0.8], [0, -1, 1, 0.8], [1, 0, 1, 0.84]], bevel: 0.06, paint: P.plate });
    bolts(k, [[1.0, 1.52, 2.55], [1.65, 1.48, 2.36], [2.25, 1.44, 2.17]], [82, 17, 0], 0.09);
    k.box({ size: [1.5, 0.46, 2.2], at: [1.45, 3.45, 0.5], rot: [0, 0, -8], cut: [[1, 0, 1, 0.8], [0, 1, 1, 0.8]], bevel: 0.06, paint: P.rust });
    k.box({ size: [1.0, 1.7, 2.2], at: [2.15, 0.45, -0.1], rot: [0, 0, 14], top: [1.2, 1.15], cut: [[1, -1, 0, 0.76], [1, 0, 1, 0.8], [1, 0, -1, 0.8]], bevel: 0.07, paint: P.plate, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.12, paint: P.dark, slats: 5 }] });
    greeble(k, [1.35, 0.15, 1.5], [6, 12, 0], 1.0, 0.8, 12, 91, JUNK);
    k.drum({ radius: 1.0, height: 1.1, at: [3.0, 2.5, 0.15], rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.1 });
    k.tube({ path: [[0.8, -0.2, 1.3], [1.5, -0.5, 1.5], [2.3, 0.1, 1.5], [2.7, 1.3, 1.2]], radius: 0.16, rib: 0.11, steps: 40, seg: 12, paint: P.frame });
    k.tube({ path: [[0.5, -0.3, 1.4], [1.3, -0.75, 1.6], [2.2, -0.3, 1.7], [2.8, 0.9, 1.35]], radius: 0.09, steps: 34, seg: 10, paint: P.brass });
  });
  // 굽은 등
  s.box({ size: [4.2, 2.3, 2.3], at: [0, 2.9, -1.2], rot: [-14, 0, 0], top: [0.7, 0.62], shift: [0, 0.1], cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84], [0, 1, -1, 0.82]], bevel: 0.1, paint: P.shell, faces: [{ dir: [0, 1, 0], inset: 0.25, depth: 0.1, paint: P.dark, slats: 6 }] });
  return s;
}

function waist(): Sink {
  const s = new Sink();
  s.drum({ radius: 1.2, height: 1.5, at: [0, 0.4, 0], seg: 28, paint: P.dark });
  for (let i = 0; i < 4; i++) s.lathe({ at: [0, -0.2 + i * 0.36, 0], seg: 28, paint: P.frame, profile: [[1.2, 0], [1.42, 0.05], [1.42, 0.2], [1.2, 0.26]] });
  sym(s, (k) => k.lathe({ at: [1.15, -0.5, 0.85], rot: [-6, 0, -8], seg: 14, paint: P.steel, paints: { 0: P.frame, 1: P.frame, 2: P.frame }, profile: [[0.24, 0], [0.24, 0.8], [0.18, 0.85], [0.13, 0.85], [0.13, 1.9]] }));
  return s;
}

function hips(): Sink {
  const s = new Sink();
  s.box({ size: [2.7, 1.5, 2.3], at: [0, 0, 0], top: [1.1, 1.05], cut: [[1, -1, 0, 0.76], [-1, -1, 0, 0.76]], bevel: 0.08, paint: P.frame });
  s.box({ size: [1.1, 2.1, 0.9], at: [0, -0.35, 1.15], rot: [-5, 0, 0], top: [1.5, 1], cut: [[0, -1, 1, 0.74], [1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.07, paint: P.shell, faces: [{ dir: [0, 0, 1], inset: 0.17, depth: 0.05, paint: P.rust }] });
  sym(s, (k) => {
    k.drum({ radius: 0.82, height: 0.9, at: [1.45, -0.35, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
    k.box({ size: [1.5, 0.5, 2.5], at: [1.2, 0.68, 0], rot: [0, 0, -6], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8]], bevel: 0.06, paint: P.plate });
  });
  return s;
}

function skirtFront(): Sink {
  const s = new Sink();
  s.box({ size: [1.75, 2.3, 0.42], at: [0.45, -0.95, 0.5], rot: [-13, 12, 0], top: [0.86, 1], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.86], [0, -1, 1, 0.92]], bevel: 0.08, paint: P.shell, faces: [{ dir: [0, 0, 1], inset: 0.2, depth: 0.06, paint: P.plate }] });
  s.box({ size: [1.4, 0.5, 0.3], at: [0.45, -0.4, 0.74], rot: [-13, 12, 0], cut: [[0, 1, 1, 0.82], [0, -1, 1, 0.82]], bevel: 0.05, paint: P.rust });
  bolts(s, [[0.0, -1.5, 0.95], [0.85, -1.5, 0.76]], [77, 12, 0], 0.09);
  return s;
}

function skirtSide(): Sink {
  const s = new Sink();
  s.box({ size: [0.6, 3.0, 2.7], at: [1.15, -1.15, 0], rot: [0, 0, 13], top: [0.9, 0.74], cut: [[1, -1, 0, 0.88], [0, -1, 1, 0.82], [0, -1, -1, 0.82], [1, 1, 0, 0.84]], bevel: 0.09, paint: P.shell, faces: [{ dir: [1, 0, 0], inset: 0.28, depth: 0.08, paint: P.plate }] });
  s.box({ size: [0.36, 0.7, 2.2], at: [1.42, -0.45, 0], rot: [0, 0, 13], cut: [[1, 1, 0, 0.84], [1, -1, 0, 0.84]], bevel: 0.05, paint: P.rust });
  s.drum({ radius: 0.4, height: 1.2, at: [0.6, 0.0, 0], rot: [0, 0, 90], seg: 16, paint: P.frame });
  nozzle(s, [0.9, -1.9, -1.2], [48, 0, 6], 0.42, 0.6, P.frame, P.heat);
  return s;
}

function skirtBack(): Sink {
  const s = new Sink();
  s.box({ size: [2.7, 2.4, 0.5], at: [0, -0.95, -0.35], rot: [12, 0, 0], top: [0.86, 1], cut: [[1, -1, 0, 0.82], [-1, -1, 0, 0.82]], bevel: 0.08, paint: P.shell, faces: [{ dir: [0, 0, -1], inset: 0.24, depth: 0.12, paint: P.dark, slats: 6 }] });
  return s;
}

function upperArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.85, height: 1.3, rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [1.3, 2.1, 1.4], at: [0, -1.35, 0], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.07, paint: P.dark });
  s.box({ size: [1.6, 1.3, 0.6], at: [0, -1.3, 0.65], rot: [-3, 0, 0], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [0, -1, 1, 0.84]], bevel: 0.07, paint: P.plate });
  greeble(s, [0, -1.4, -0.72], [0, 180, 0], 1.0, 1.4, 14, 13, JUNK);
  for (const x of [0.55, -0.55]) s.lathe({ at: [x, -2.8, -0.55], rot: [-2, 0, 0], seg: 12, paint: P.steel, paints: { 0: P.frame, 1: P.frame, 2: P.frame }, profile: [[0.18, 0], [0.18, 1.0], [0.13, 1.05], [0.1, 1.05], [0.1, 2.1]] });
  return s;
}

function foreArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.82, height: 1.6, rot: [0, 0, 90], seg: 26, paint: P.frame, cap: P.steel, dish: 0.12 });
  // 손목으로 갈수록 굵어지는 말뚝 같은 팔뚝
  s.box({ size: [2.15, 2.6, 2.3], at: [0.05, -1.75, 0], top: [0.7, 0.72], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8], [0, -1, 1, 0.9], [0, -1, -1, 0.9]], bevel: 0.1, paint: P.shell, faces: [{ dir: [0, 0, 1], inset: 0.24, depth: 0.07, paint: P.plate }, { dir: [0, 0, -1], inset: 0.24, depth: 0.14, paint: P.dark, slats: 6 }] });
  s.box({ size: [0.6, 2.9, 1.75], at: [1.12, -1.55, 0], rot: [0, 0, 6], top: [0.8, 0.7], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.86], [0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.09, paint: P.rust, faces: [{ dir: [1, 0, 0], inset: 0.22, depth: 0.07, paint: P.shell }] });
  s.box({ size: [2.2, 0.42, 2.35], at: [0.05, -2.95, 0], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.05, paint: P.steel });
  bolts(s, [[-0.5, -0.95, 0.97], [0.55, -0.95, 0.97], [-0.65, -2.4, 1.2], [0.75, -2.4, 1.2]], [83, 0, 0], 0.1);
  // 팔꿈치 뒤로 튀어나온 유압 말뚝
  s.lathe({ at: [0, 0.6, -0.95], rot: [-14, 0, 0], seg: 16, paint: P.frame, paints: { 3: P.brass, 4: P.steel }, profile: [[0, -1.6], [0.34, -1.6], [0.34, 0.4], [0.24, 0.46], [0.24, 0.9], [0, 0.9]] });
  return s;
}

function hand(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.42, height: 0.5, at: [0, -0.12, 0], seg: 16, paint: P.frame });
  s.box({ size: [0.8, 1.0, 1.4], at: [0.4, -0.72, 0], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8], [1, -1, 0, 0.84]], bevel: 0.06, paint: P.plate });
  for (let i = 0; i < 4; i++) {
    const z = 0.54 - i * 0.36;
    s.box({ size: [0.86, 0.34, 0.31], at: [0.05, -1.24, z], rot: [0, 0, 8], bevel: 0.05, paint: P.frame });
    s.box({ size: [0.34, 0.74, 0.31], at: [-0.42, -0.94, z], rot: [0, 0, -8], bevel: 0.05, paint: P.shell });
    s.box({ size: [0.4, 0.3, 0.29], at: [-0.2, -0.55, z], bevel: 0.04, paint: P.frame });
  }
  s.box({ size: [0.7, 0.36, 0.4], at: [-0.1, -0.5, 0.82], rot: [0, 0, -18], bevel: 0.05, paint: P.shell });
  return s;
}

function pauldron(): Sink {
  const s = new Sink();
  s.box({ size: [2.3, 2.0, 2.7], at: [0.7, -0.1, 0], cut: [[1, 1, 0, 0.82], [1, -1, 0, 0.84]], bevel: 0.08, paint: P.dark });
  greeble(s, [0.8, -0.5, 1.36], [0, 0, 0], 1.7, 1.0, 14, 53, JUNK);
  // 몇 톤짜리 철판을 그대로 얹은 어깨
  s.box({ size: [3.6, 1.7, 4.3], at: [1.05, 1.0, 0], rot: [0, 0, -13], top: [0.72, 0.74], shift: [-0.3, 0], cut: [[1, 1, 0, 0.84], [1, 0, 1, 0.8], [1, 0, -1, 0.8], [0, 1, 1, 0.86], [0, 1, -1, 0.86]], bevel: 0.13, paint: P.shell, faces: [{ dir: [0, 1, 0], inset: 0.32, depth: 0.08, paint: P.shell, then: { inset: 0.3, depth: -0.12, paint: P.plate } }] });
  s.box({ size: [0.7, 2.6, 4.0], at: [2.55, -0.3, 0], rot: [0, 0, 9], top: [1, 1.02], cut: [[0, -1, 1, 0.8], [0, -1, -1, 0.8], [1, 1, 0, 0.84], [1, -1, 0, 0.88]], bevel: 0.1, paint: P.shell, faces: [{ dir: [1, 0, 0], inset: 0.36, depth: 0.1, paint: P.rust }] });
  s.box({ size: [0.4, 0.5, 3.2], at: [2.98, -0.25, 0], rot: [0, 0, 9], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8]], bevel: 0.06, paint: P.steel });
  for (const z of [-1.35, 0, 1.35]) {
    s.lathe({ at: [2.35, 1.35, z], rot: [0, 0, -40], seg: 10, paint: P.steel, paints: { 0: P.frame, 1: P.frame }, profile: [[0.4, -0.1], [0.4, 0.2], [0.3, 0.28], [0.02, 1.5]] });
  }
  bolts(s, [[2.93, 0.75, 1.55], [2.93, 0.75, -1.55], [2.76, -1.15, 1.1], [2.76, -1.15, -1.1]], [0, 0, -81], 0.13);
  return s;
}

function thigh(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.88, height: 1.2, at: [0.05, 0, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [1.7, 3.0, 1.9], at: [0.05, -1.6, 0], top: [1.12, 1.1], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.08, paint: P.dark });
  s.box({ size: [1.8, 2.0, 0.7], at: [0.08, -1.4, 0.9], rot: [-4, 3, 0], top: [1.04, 1], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78], [0, -1, 1, 0.84]], bevel: 0.09, paint: P.plate, faces: [{ dir: [0, 0, 1], inset: 0.2, depth: 0.05, paint: P.shell }] });
  s.box({ size: [0.6, 2.1, 1.6], at: [0.95, -1.4, 0], cut: [[1, 1, 0, 0.82], [1, -1, 0, 0.82], [1, 0, 1, 0.84], [1, 0, -1, 0.84]], bevel: 0.08, paint: P.shell });
  greeble(s, [0, -1.6, -0.97], [0, 180, 0], 1.3, 2.0, 16, 29, JUNK);
  return s;
}

function shin(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.95, height: 1.75, rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.12 });
  // 무릎받이
  s.box({ size: [1.7, 1.7, 0.9], at: [0, 0.2, 0.98], rot: [-6, 0, 0], top: [0.72, 0.72], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.8], [0, 1, 1, 0.86]], bevel: 0.09, paint: P.rust, faces: [{ dir: [0, 0, 1], inset: 0.2, depth: 0.05, paint: P.shell }] });
  // 나팔처럼 벌어지는 정강이 장갑
  s.box({ size: [2.75, 3.1, 3.0], at: [0, -2.15, -0.05], top: [0.62, 0.62], shift: [0, 0.1], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.11, paint: P.shell, faces: [{ dir: [0, 0, 1], inset: 0.32, depth: 0.08, paint: P.plate }, { dir: [0, 0, -1], inset: 0.34, depth: 0.22, paint: P.steel, slats: 7 }] });
  s.box({ size: [1.0, 2.1, 0.6], at: [0, -2.05, 1.28], rot: [-13, 0, 0], top: [0.7, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.84]], bevel: 0.08, paint: P.plate });
  s.box({ size: [2.9, 0.4, 3.15], at: [0, -3.55, -0.05], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.06, paint: P.steel });
  sym(s, (k) => {
    k.lathe({ at: [1.35, -2.9, -0.5], rot: [0, 0, 9], seg: 12, paint: P.steel, paints: { 0: P.frame, 1: P.frame, 2: P.frame }, profile: [[0.24, 0], [0.24, 1.1], [0.17, 1.15], [0.13, 1.15], [0.13, 2.4]] });
    nozzle(k, [0.62, -3.0, -1.35], [36, 0, 0], 0.44, 0.6, P.frame, P.heat);
  });
  return s;
}

function foot(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.7, height: 1.5, rot: [0, 0, 90], seg: 20, paint: P.frame, cap: P.steel, dish: 0.06 });
  s.box({ size: [2.3, 0.95, 2.4], at: [0, -0.55, -0.1], top: [0.74, 0.74], bevel: 0.08, paint: P.frame });
  // 세 갈래 쐐기 발톱
  for (const [x, yaw, len] of [[-0.82, -13, 2.3], [0, 0, 2.6], [0.82, 13, 2.3]] as const) {
    s.box({ size: [0.78, 0.86, len], at: [x, -0.64, 1.35], rot: [0, yaw, 0], top: [0.74, 0.5], shift: [0, -0.5], cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.08, paint: P.shell });
    s.box({ size: [0.6, 0.4, 0.6], at: [x * 1.24, -0.88, 1.35 + len * 0.5], rot: [0, yaw, 0], top: [0.7, 0.4], shift: [0, -0.12], bevel: 0.05, paint: P.steel });
  }
  s.box({ size: [1.5, 0.95, 1.2], at: [0, -0.6, -1.45], top: [0.7, 0.6], shift: [0, 0.2], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.08, paint: P.shell });
  return s;
}

function pack(): Sink {
  const s = new Sink();
  s.box({ size: [3.4, 3.0, 1.5], at: [0, 0, -0.55], top: [0.86, 0.8], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8], [0, -1, -1, 0.8]], bevel: 0.1, paint: P.plate, faces: [{ dir: [0, 0, -1], inset: 0.3, depth: 0.16, paint: P.dark, slats: 7 }] });
  sym(s, (k) => {
    k.drum({ radius: 0.62, height: 2.6, at: [1.15, -0.2, -1.35], seg: 24, paint: P.shell, cap: P.steel, bevel: 0.1 });
    k.lathe({ at: [1.15, -0.6, -1.35], seg: 24, paint: P.rust, profile: [[0.63, 0], [0.68, 0.04], [0.68, 0.5], [0.63, 0.54]] });
    nozzle(k, [1.0, -1.7, -1.1], [22, 0, 0], 0.6, 0.85, P.frame, P.heat);
  });
  return s;
}

/** 등에서 솟은 배기통. */
function stack(): Sink {
  const s = new Sink();
  for (const [x, z, h] of [[0.1, 0.35, 3.6], [0.35, -0.5, 4.5]] as const) {
    s.lathe({
      at: [x, 0, z], seg: 18, paint: P.frame,
      paints: { 1: P.shell, 5: P.steel, 6: P.steel, 7: P.dark, 8: P.heat },
      profile: [[0.42, -0.6], [0.42, 0.7], [0.36, 0.8], [0.36, h * 0.6], [0.44, h * 0.62], [0.44, h], [0.4, h + 0.06], [0.33, h + 0.06], [0.33, h - 0.7], [0, h - 0.7]],
    });
    s.box({ size: [0.95, 0.24, 0.95], at: [x, h * 0.34, z], bevel: 0.05, paint: P.rust });
  }
  s.box({ size: [1.0, 1.0, 1.7], at: [0.2, 0, -0.05], bevel: 0.07, paint: P.plate });
  return s;
}

/** 말뚝 망치. 손잡이가 원점, 머리는 +y 끝에 달리고 때리는 면이 +z다. */
export const MAUL = { tip: 11.6, base: 6.6, radius: 1.9, offGrip: -2.4 } as const;
export const FOE_RIG: RigSpec = { offGrip: MAUL.offGrip, wing: [18, 9], tail: [20, 10] };

export function foeMaul(): Sink {
  const s = new Sink();
  s.lathe({ seg: 16, paint: P.frame, profile: [[0, -4.6], [0.26, -4.6], [0.26, 8.4], [0, 8.4]] });
  for (const [y, n] of [[-0.9, 9], [-3.3, 8]] as const) for (let i = 0; i < n; i++) s.lathe({ at: [0, y + i * 0.21, 0], seg: 16, paint: P.dark, profile: [[0.26, 0], [0.31, 0.03], [0.31, 0.12], [0.26, 0.15]] });
  s.lathe({ at: [0, -4.9, 0], seg: 6, paint: P.steel, profile: [[0, -0.6], [0.2, -0.5], [0.42, 0], [0.42, 0.5], [0.26, 0.6]] });
  s.box({ size: [0.9, 2.2, 0.95], at: [0, 6.4, 0], top: [1.5, 1.4], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.07, paint: P.plate });
  // 망치 머리
  s.box({ size: [2.7, 3.7, 3.4], at: [0, 9.2, 0.1], cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84], [1, -1, 0, 0.84], [-1, -1, 0, 0.84], [0, 1, -1, 0.82], [0, -1, -1, 0.82]], bevel: 0.13, paint: P.shell, faces: [{ dir: [1, 0, 0], inset: 0.45, depth: 0.12, paint: P.rust }, { dir: [-1, 0, 0], inset: 0.45, depth: 0.12, paint: P.rust }, { dir: [0, 1, 0], inset: 0.35, depth: 0.2, paint: P.dark, slats: 5 }] });
  s.box({ size: [2.95, 3.9, 0.8], at: [0, 9.2, 1.95], cut: [[1, 1, 0, 0.86], [-1, 1, 0, 0.86], [1, -1, 0, 0.86], [-1, -1, 0, 0.86], [0, 1, 1, 0.92], [0, -1, 1, 0.92]], bevel: 0.1, paint: P.steel, faces: [{ dir: [0, 0, 1], inset: 0.3, depth: 0.14, paint: P.heat, slats: 5 }] });
  for (const x of [-0.8, 0.8]) for (const y of [8.1, 10.3]) s.lathe({ at: [x, y, 2.3], rot: [90, 0, 0], seg: 8, paint: P.steel, profile: [[0.34, 0], [0.34, 0.15], [0.02, 0.85]] });
  // 뒤쪽 추진구. 망치를 휘두를 때 불을 뿜는다.
  for (const y of [8.3, 10.1]) nozzle(s, [0, y, -1.6], [90, 0, 0], 0.62, 0.8, P.frame, P.heat);
  s.tube({ path: [[0.3, 4.6, 0.2], [0.9, 5.6, 0.3], [1.2, 7.0, 0.2], [1.1, 7.8, 0]], radius: 0.12, rib: 0.1, steps: 30, seg: 10, paint: P.brass });
  return s;
}

export function foeParts(): PartSet {
  const pairs: readonly [string, Sink][] = [
    ['arm', upperArm()], ['fore', foreArm()], ['hand', hand()], ['pauldron', pauldron()], ['thigh', thigh()], ['shin', shin()], ['foot', foot()],
    ['skirtF', skirtFront()], ['skirtS', skirtSide()], ['wing', stack()],
  ];
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {
    head: head().toGeometry(), chest: chest().toGeometry(), waist: waist().toGeometry(), hips: hips().toGeometry(), pack: pack().toGeometry(), skirtB: skirtBack().toGeometry(),
  };
  for (const [name, sink] of pairs) {
    out[`${name}L`] = sink.toGeometry();
    out[`${name}R`] = sink.mirrored().toGeometry();
  }
  return out as PartSet;
}
