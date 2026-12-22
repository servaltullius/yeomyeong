import { Sink, type Vec3 } from '../geo/solid';
import { bolts, greeble, lightLine, nozzle, sym } from './kit';
import { HERO as P } from './paints';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

/** 여명. 탁한 흰 장갑, 넓은 어깨, 긴 다리, 등 뒤의 추진 팔 두 개. */
export const HERO_BODY: Proportions = {
  hipHeight: 9.63,
  waist: 0.7,
  chest: 1.5,
  neck: [0, 3.05, 0.12],
  shoulder: [2.62, 2.3, 0],
  pauldron: [2.6, 2.6, 0],
  upperArm: 2.75,
  foreArm: 2.95,
  hipHalf: 1.08,
  hipDrop: 0.35,
  thigh: 3.7,
  shin: 4.5,
  pack: [0, 1.75, -1.35],
  wing: [0.95, 0.75, -0.55],
  tail: [0.85, -0.5, -0.6],
};

/** 옆 모서리 네 개를 비스듬히 깎는 값. */
const octagon = (t: number): [number, number, number, number][] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];

/** 유압 피스톤. 아래에서 위로 뻗는다. */
function piston(s: Sink, at: Vec3, rot: Vec3, length: number, r = 0.12): void {
  s.lathe({
    at, rot, seg: 14, paint: P.steel, paints: { 0: P.dark, 1: P.frame, 2: P.dark },
    profile: [[0, 0], [r, 0], [r, length * 0.55], [r * 0.7, length * 0.57], [r * 0.55, length * 0.57], [r * 0.55, length * 0.96], [r * 0.9, length * 0.96], [r * 0.9, length], [0, length]],
  });
}

function head(): Sink {
  const s = new Sink();
  s.lathe({ at: [0, 0.05, -0.05], seg: 20, paint: P.dark, profile: [[0.42, -0.35], [0.42, -0.18], [0.36, -0.14], [0.36, -0.04], [0.42, 0], [0.42, 0.12], [0.36, 0.16], [0.36, 0.3], [0.44, 0.34], [0.4, 0.5]] });
  // 투구
  s.box({ size: [1.12, 1.0, 1.42], at: [0, 1.02, -0.14], top: [0.7, 0.66], shift: [0, -0.06], cut: [[0, 1, 1.2, 0.84], [1, 1, 0, 0.87], [-1, 1, 0, 0.87], [0, 0.9, -1, 0.84], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.045, paint: P.white });
  s.box({ size: [0.3, 0.3, 1.2], at: [0, 1.56, -0.18], top: [0.62, 0.72], cut: [[0, 1, 1, 0.8], [0, 1, -1, 0.78]], bevel: 0.03, paint: P.white, faces: [{ dir: [0, 1, 0], inset: 0.05, depth: 0.03, paint: P.navy }] });
  s.box({ size: [0.17, 0.13, 0.14], at: [0, 1.57, 0.4], cut: [[0, 1, 1, 0.8]], bevel: 0.02, paint: P.sensor });
  // 눈두덩과 눈
  s.box({ size: [1.02, 0.2, 0.62], at: [0, 1.17, 0.42], rot: [14, 0, 0], top: [0.94, 0.9], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78], [0, 1, 1, 0.86]], bevel: 0.03, paint: P.white });
  s.box({ size: [0.88, 0.36, 0.5], at: [0, 0.92, 0.36], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.02, paint: P.dark });
  sym(s, (k) => {
    k.extrude({ outline: [[0.055, -0.035], [0.12, -0.085], [0.4, -0.02], [0.47, 0.1], [0.36, 0.085]], thick: 0.07, bevel: 0.012, at: [0, 0.935, 0.645], rot: [0, 24, 0], paint: P.eye });
    // 볼
    k.box({ size: [0.24, 0.82, 0.86], at: [0.52, 0.64, 0.16], rot: [0, 6, -4], top: [0.95, 0.96], cut: [[0, -1, 1, 0.74], [1, -1, 0, 0.84], [0, -1, -1, 0.78], [1, 0, 1, 0.86]], bevel: 0.035, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.12, depth: 0.035, paint: P.bone, slats: 4 }] });
    // 귀의 통신 장치와 뒤로 누운 안테나
    k.drum({ radius: 0.27, height: 0.26, at: [0.66, 1.0, -0.2], rot: [0, 0, 90], seg: 20, paint: P.navy, cap: P.steel, dish: 0.05, bevel: 0.03 });
    k.drum({ radius: 0.12, height: 0.34, at: [0.67, 1.0, -0.2], rot: [0, 0, 90], seg: 14, paint: P.orange, bevel: 0.03 });
    k.extrude({ outline: [[0.1, -0.12], [0.2, 0.12], [-0.42, 1.28], [-0.5, 1.26], [-0.2, 0.0]], thick: 0.07, bevel: 0.018, at: [0.82, 1.08, -0.2], rot: [0, -90, 6], paint: P.white, edgePaint: P.bone });
    // 이마의 갈라진 뿔
    k.extrude({ outline: [[0.02, -0.16], [0.09, 0.0], [0.42, 0.3], [0.98, 1.18], [1.5, 1.92], [0.92, 0.62], [0.52, 0.08], [0.14, -0.2]], thick: (x) => 0.12 - x * 0.055, bevel: 0.02, at: [0, 1.34, 0.6], rot: [-24, 38, 0], paint: P.gold });
    k.extrude({ outline: [[0.08, -0.02], [0.55, 0.12], [1.3, 0.62], [0.72, 0.02], [0.14, -0.15]], thick: 0.08, bevel: 0.018, at: [0, 1.27, 0.62], rot: [-10, 38, 0], paint: P.navy });
    k.box({ size: [0.17, 0.03, 0.06], at: [0.17, 0.58, 0.665], rot: [0, 24, -14], bevel: 0.006, paint: P.dark });
    k.box({ size: [0.13, 0.03, 0.06], at: [0.16, 0.48, 0.645], rot: [0, 24, -14], bevel: 0.006, paint: P.dark });
    k.tube({ path: [[0.3, 0.55, -0.62], [0.36, 0.2, -0.75], [0.3, -0.25, -0.62]], radius: 0.07, rib: 0.05, steps: 20, seg: 8, paint: P.dark });
  });
  // 입마개와 턱
  s.box({ size: [0.5, 0.56, 0.52], at: [0, 0.55, 0.42], top: [1.3, 1.02], cut: [[1, 0, 1, 0.72], [-1, 0, 1, 0.72], [0, -1, 1, 0.84]], bevel: 0.03, paint: P.bone });
  s.box({ size: [0.24, 0.26, 0.3], at: [0, 0.27, 0.6], top: [1.3, 1.1], cut: [[0, -1, 1, 0.72], [1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.025, paint: P.navy });
  s.box({ size: [0.2, 0.36, 0.2], at: [0, 1.32, 0.66], rot: [-10, 0, 0], top: [0.7, 0.8], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.78], [0, -1, 1, 0.8]], bevel: 0.022, paint: P.navy });
  s.box({ size: [0.07, 0.16, 0.06], at: [0, 1.33, 0.765], rot: [-10, 0, 0], bevel: 0.01, paint: P.sensor });
  s.box({ size: [0.62, 0.5, 0.3], at: [0, 0.72, -0.82], cut: [[0, -1, -1, 0.8]], bevel: 0.03, paint: P.navy, faces: [{ dir: [0, 0, -1], inset: 0.07, depth: 0.05, paint: P.dark, slats: 4 }] });
  return s;
}

function chest(): Sink {
  const s = new Sink();
  s.box({ size: [2.8, 2.7, 1.9], at: [0, 1.55, -0.15], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, -1, 0, 0.76], [-1, -1, 0, 0.76]], bevel: 0.06, paint: P.dark });
  // 용골: 목 아래에서 배까지 내려오는 뾰족한 가운데 판
  s.box({ size: [0.5, 1.75, 1.0], at: [0, 1.18, 1.06], top: [2.1, 0.92], cut: [[0, -1, 1, 0.62], [1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.05, paint: P.navy, faces: [{ dir: [0, 0, 1], inset: 0.09, depth: 0.04, paint: P.navy }] });
  s.box({ size: [1.06, 0.7, 0.95], at: [0, 2.36, 0.98], rot: [-26, 0, 0], top: [0.66, 0.9], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.045, paint: P.white });
  s.drum({ radius: 0.31, height: 0.3, at: [0, 2.36, 1.42], rot: [64, 0, 0], seg: 6, paint: P.steel, bevel: 0.05, dish: 0.02 });
  s.drum({ radius: 0.2, height: 0.37, at: [0, 2.365, 1.43], rot: [64, 0, 0], seg: 6, paint: P.core, bevel: 0.03 });
  lightLine(s, [0, 1.36, 1.575], [0, 0, 0], 0.62, 0.045);
  sym(s, (k) => {
    // 앞으로 뻗은 가슴판과 그 아래 흡입구
    k.box({ size: [2.02, 0.95, 1.95], at: [1.3, 2.32, 0.62], rot: [0, 13, -3], top: [0.86, 0.5], shift: [-0.06, -0.42], cut: [[1, 0, 1, 0.76], [1, -1, 0, 0.86], [-1, 0, 1, 0.9], [0, -1, 1, 0.9]], bevel: 0.06, paint: P.white, faces: [{ dir: [0, 0.9, 0.7], inset: 0.17, depth: 0.05, paint: P.white, then: { inset: 0.15, depth: -0.05, paint: P.white } }] });
    k.box({ size: [1.5, 0.66, 1.2], at: [1.18, 1.52, 0.72], rot: [4, 13, 0], top: [1.12, 1.06], cut: [[1, 0, 1, 0.8], [1, -1, 0, 0.8], [0, -1, 1, 0.82]], bevel: 0.045, paint: P.navy, faces: [{ dir: [0, 0, 1], inset: 0.1, depth: 0.22, paint: P.steel, slats: 4 }] });
    lightLine(k, [1.12, 1.88, 1.52], [4, 13, 88], 1.2, 0.04);
    k.box({ size: [0.9, 0.78, 0.8], at: [0.66, 0.78, 0.78], rot: [0, 18, 6], top: [1.35, 1.1], cut: [[0, -1, 1, 0.7], [1, 0, 1, 0.78], [1, -1, 0, 0.84]], bevel: 0.045, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.11, depth: 0.035, paint: P.bone }] });
    // 높이 선 목깃
    k.box({ size: [0.32, 0.86, 1.6], at: [1.0, 2.98, -0.12], rot: [0, 8, -26], top: [0.8, 0.78], shift: [0, -0.12], cut: [[0, 1, 1, 0.78], [0, 1, -1, 0.86]], bevel: 0.045, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.04, paint: P.bone }, { dir: [-1, 0, 0], inset: 0.13, depth: 0.04, paint: P.navy }] });
    k.box({ size: [0.9, 0.4, 1.3], at: [0.62, 2.84, 0.1], rot: [0, 0, -12], cut: [[1, 0, 1, 0.84], [0, 1, 1, 0.8]], bevel: 0.04, paint: P.navy });
    // 옆구리의 드러난 기계
    k.box({ size: [0.7, 1.7, 1.6], at: [1.3, 0.85, -0.05], rot: [0, 0, 8], top: [1.3, 1.14], cut: [[1, -1, 0, 0.76], [1, 0, 1, 0.8], [1, 0, -1, 0.8], [0, -1, 1, 0.8]], bevel: 0.05, paint: P.navy, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.12, paint: P.dark }] });
    greeble(k, [1.66, 0.95, -0.05], [0, 90, 8], 1.0, 1.1, 16, 77);
    // 어깨 관절
    k.drum({ radius: 0.74, height: 0.8, at: [2.0, 2.3, 0], rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.08 });
    k.drum({ radius: 0.82, height: 0.2, at: [1.78, 2.3, 0], rot: [0, 0, 90], seg: 28, paint: P.steel, bevel: 0.05 });
    k.box({ size: [0.66, 0.42, 1.5], at: [1.72, 3.04, -0.05], rot: [0, 0, -12], cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.84], [0, 1, -1, 0.84]], bevel: 0.04, paint: P.frame });
    k.tube({ path: [[0.95, 0.1, 0.75], [1.4, 0.15, 0.95], [1.72, 0.75, 0.82], [1.7, 1.35, 0.6]], radius: 0.1, rib: 0.07, steps: 34, seg: 10, paint: P.frame });
    k.tube({ path: [[0.8, 0.05, 0.85], [1.2, 0.0, 1.05], [1.55, 0.55, 0.98], [1.6, 1.15, 0.75]], radius: 0.06, steps: 26, seg: 8, paint: P.orange });
  });
  s.box({ size: [2.8, 2.1, 0.9], at: [0, 1.95, -0.98], top: [0.86, 0.8], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82], [0, -1, -1, 0.8]], bevel: 0.06, paint: P.white });
  return s;
}

function waist(): Sink {
  const s = new Sink();
  const ring: readonly (readonly [number, number, number, number])[] = [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]];
  s.box({ size: [1.62, 0.42, 1.36], at: [0, 0.2, 0], cut: ring, bevel: 0.05, paint: P.frame });
  s.box({ size: [1.42, 0.42, 1.2], at: [0, 0.68, 0], cut: ring, bevel: 0.05, paint: P.dark });
  s.box({ size: [1.58, 0.42, 1.34], at: [0, 1.16, 0], cut: ring, bevel: 0.05, paint: P.frame });
  s.box({ size: [0.7, 0.5, 0.4], at: [0, 0.36, 0.66], top: [1.2, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.8]], bevel: 0.035, paint: P.navy });
  s.box({ size: [0.84, 0.5, 0.4], at: [0, 0.94, 0.7], top: [1.15, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.035, paint: P.navy });
  sym(s, (k) => {
    k.lathe({ at: [0.78, -0.1, 0.42], rot: [4, 0, -6], seg: 14, paint: P.steel, paints: { 0: P.dark, 1: P.dark, 2: P.dark }, profile: [[0.13, 0], [0.13, 0.75], [0.09, 0.78], [0.075, 0.78], [0.075, 1.6]] });
    k.tube({ path: [[0.62, 0.0, -0.6], [0.86, 0.55, -0.72], [0.7, 1.4, -0.66]], radius: 0.09, rib: 0.06, steps: 26, seg: 8, paint: P.dark });
  });
  return s;
}

function hips(): Sink {
  const s = new Sink();
  s.box({ size: [1.7, 1.15, 1.6], at: [0, 0.05, 0], top: [1.05, 1.05], cut: [[1, -1, 0, 0.78], [-1, -1, 0, 0.78], [0, -1, -1, 0.82]], bevel: 0.05, paint: P.frame });
  s.box({ size: [0.42, 1.65, 0.8], at: [0, -0.14, 0.84], top: [1.8, 1.0], cut: [[0, -1, 1, 0.6], [1, 0, 1, 0.74], [-1, 0, 1, 0.74]], bevel: 0.045, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.08, depth: 0.03, paint: P.navy }] });
  lightLine(s, [0, 0.18, 1.235], [0, 0, 0], 0.4, 0.04);
  s.box({ size: [0.9, 0.9, 0.6], at: [0, 0.0, -0.95], cut: [[0, -1, -1, 0.76], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.04, paint: P.navy });
  sym(s, (k) => {
    k.box({ size: [0.9, 0.34, 1.95], at: [0.84, 0.58, 0], rot: [0, 0, -5], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8], [0, 1, 1, 0.86]], bevel: 0.04, paint: P.navy });
    k.drum({ radius: 0.58, height: 0.66, at: [1.0, -0.35, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.06 });
    greeble(k, [0.62, -0.2, 0.86], [0, 18, 0], 0.6, 0.6, 8, 31);
  });
  return s;
}

function skirtFront(): Sink {
  const s = new Sink();
  const rot: Vec3 = [-10, 12, 0];
  s.box({ size: [0.84, 1.3, 0.24], at: [0.1, -0.7, 0.08], rot, bevel: 0.03, paint: P.dark });
  s.box({ size: [1.34, 1.62, 0.32], at: [0.13, -0.72, 0.33], rot, top: [0.94, 1], cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.88], [1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.05, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.17, depth: 0.05, paint: P.navy }] });
  s.box({ size: [0.78, 0.62, 0.16], at: [0.14, -0.46, 0.52], rot, cut: [[1, -1, 0, 0.8], [-1, 1, 0, 0.86]], bevel: 0.03, paint: P.white });
  s.box({ size: [0.7, 0.3, 0.22], at: [0.05, -1.42, 0.33], rot, cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.03, paint: P.frame });
  s.lathe({ at: [0.1, 0.05, 0.16], rot: [0, 0, 90], seg: 12, paint: P.frame, profile: [[0, -0.42], [0.12, -0.42], [0.12, 0.42], [0, 0.42]] });
  return s;
}

/** 골반 옆의 추진 장치. 옆으로 튀어 나갈 때 분사한다. */
function skirtSide(): Sink {
  const s = new Sink();
  const rot: Vec3 = [0, 0, -8];
  s.box({ size: [0.4, 0.5, 1.0], at: [0.4, 0.18, -0.05], rot, cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.8], [0, 1, -1, 0.8]], bevel: 0.035, paint: P.frame });
  s.box({ size: [0.46, 1.5, 1.3], at: [0.3, -0.7, -0.05], rot, bevel: 0.04, paint: P.dark });
  s.box({ size: [0.66, 1.75, 1.95], at: [0.68, -0.6, -0.08], rot, top: [0.86, 0.84], cut: [[1, 0, 1, 0.82], [1, 0, -1, 0.86], [0, -1, 1, 0.78], [1, 1, 0, 0.88], [1, -1, 0, 0.88]], bevel: 0.055, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.22, depth: 0.07, paint: P.navy }] });
  s.box({ size: [0.24, 0.92, 1.0], at: [0.98, -0.5, 0.0], rot, cut: [[0, 1, 1, 0.82], [0, -1, -1, 0.82], [0, 1, -1, 0.82], [0, -1, 1, 0.82]], bevel: 0.03, paint: P.frame });
  nozzle(s, [1.0, -0.5, 0.0], [0, 0, 84], 0.36, 0.3);
  s.box({ size: [0.58, 0.72, 0.4], at: [0.62, -0.95, 0.78], rot: [-14, 0, -8], cut: [[1, 0, 1, 0.84], [0, -1, 1, 0.84]], bevel: 0.035, paint: P.frame, faces: [{ dir: [0, 0, 1], inset: 0.08, depth: 0.14, paint: P.steel, slats: 5 }] });
  for (const y of [-0.42, -1.16]) nozzle(s, [0.6, y, -1.0], [76, 0, 4], 0.32, 0.46);
  piston(s, [0.3, -1.4, 0.5], [4, 0, -6], 1.4, 0.09);
  return s;
}

function skirtBack(): Sink {
  const s = new Sink();
  s.box({ size: [1.5, 1.55, 0.4], at: [0, -0.72, -0.34], rot: [11, 0, 0], top: [1.1, 1], cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.84], [1, 0, -1, 0.86], [-1, 0, -1, 0.86]], bevel: 0.05, paint: P.white, faces: [{ dir: [0, 0, -1], inset: 0.16, depth: 0.09, paint: P.dark }] });
  sym(s, (k) => nozzle(k, [0.36, -0.9, -0.52], [50, 0, 0], 0.29, 0.46));
  return s;
}

function upperArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.62, height: 0.86, rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.07 });
  s.lathe({ seg: 18, paint: P.dark, profile: [[0, -2.6], [0.4, -2.6], [0.4, -2.2], [0.46, -2.15], [0.46, -0.6], [0.36, -0.5], [0.36, 0], [0, 0]] });
  s.box({ size: [1.08, 1.5, 1.18], at: [0.04, -1.38, 0], top: [1.08, 1.08], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82], [1, -1, 0, 0.9]], bevel: 0.05, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.045, paint: P.bone, then: { inset: 0.12, depth: -0.05, paint: P.white } }, { dir: [0, 0, 1], inset: 0.12, depth: 0.03, paint: P.bone }] });
  s.box({ size: [0.9, 0.22, 0.98], at: [0.03, -2.2, 0], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.03, paint: P.steel });
  return s;
}

function foreArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.55, height: 1.12, rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.09 });
  s.box({ size: [0.78, 1.0, 0.86], at: [0, -0.62, 0], cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.04, paint: P.dark });
  greeble(s, [0, -0.72, 0.43], [0, 0, 0], 0.55, 0.6, 9, 5);
  // 팔뚝: 손목으로 갈수록 굵어지는 어두운 속과 그 위에 덮은 흰 판
  s.box({ size: [1.3, 1.95, 1.42], at: [0.0, -1.78, 0.0], top: [0.72, 0.76], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.05, paint: P.navy, faces: [{ dir: [-1, 0, 0], inset: 0.15, depth: 0.08, paint: P.dark, slats: 7 }] });
  s.box({ size: [1.12, 1.9, 0.46], at: [0.04, -1.72, 0.66], rot: [-6, 0, 0], top: [0.72, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, -1, 1, 0.86], [1, 1, 0, 0.88], [-1, 1, 0, 0.88]], bevel: 0.05, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.12, depth: 0.04, paint: P.white }] });
  s.box({ size: [1.12, 1.9, 0.46], at: [0.04, -1.72, -0.66], rot: [6, 0, 0], top: [0.72, 1], cut: [[1, 0, -1, 0.76], [-1, 0, -1, 0.76], [0, -1, -1, 0.86], [1, 1, 0, 0.88], [-1, 1, 0, 0.88]], bevel: 0.05, paint: P.white, faces: [{ dir: [0, 0, -1], inset: 0.12, depth: 0.05, paint: P.navy }] });
  s.box({ size: [1.16, 0.2, 1.26], at: [0.02, -2.84, 0.0], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82], [1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.03, paint: P.steel });
  // 바깥쪽의 각진 방패. 레일 위에 두꺼운 판이 두 겹 얹힌다
  const lean: Vec3 = [0, 0, -4];
  s.box({ size: [0.36, 0.7, 0.9], at: [0.74, -0.9, 0], rot: lean, bevel: 0.04, paint: P.frame });
  s.box({ size: [0.36, 0.7, 0.9], at: [0.78, -2.5, 0], rot: lean, bevel: 0.04, paint: P.frame });
  s.box({ size: [0.3, 4.7, 1.72], at: [1.02, -1.72, 0.02], rot: lean, top: [1, 0.84], cut: [[0, 1, 1, 0.88], [0, 1, -1, 0.92], [0, -1, 1, 0.84], [0, -1, -1, 0.92], [1, 0, 1, 0.9], [1, 0, -1, 0.9]], bevel: 0.06, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.07, paint: P.navy }] });
  s.box({ size: [0.24, 2.0, 1.24], at: [1.21, -0.72, 0.02], rot: lean, top: [1, 0.86], cut: [[0, -1, 1, 0.82], [0, 1, -1, 0.86], [1, 0, 1, 0.88], [1, 0, -1, 0.88]], bevel: 0.05, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.16, depth: 0.04, paint: P.white }] });
  s.box({ size: [0.2, 1.15, 0.94], at: [1.28, -2.75, -0.05], rot: lean, cut: [[0, -1, 1, 0.8]], bevel: 0.035, paint: P.frame, faces: [{ dir: [1, 0, 0], inset: 0.1, depth: 0.09, paint: P.dark, slats: 7 }] });
  s.box({ size: [0.14, 3.5, 0.2], at: [1.2, -1.95, -0.78], rot: lean, bevel: 0.025, paint: P.steel });
  s.box({ size: [0.24, 0.8, 0.86], at: [1.17, -4.15, 0.1], rot: lean, top: [1, 1.1], cut: [[0, -1, 1, 0.7], [0, -1, -1, 0.9]], bevel: 0.045, paint: P.steel });
  s.box({ size: [0.16, 0.16, 1.1], at: [1.3, -1.86, 0.02], rot: lean, bevel: 0.025, paint: P.orange });
  bolts(s, [[1.28, 0.05, -0.36], [1.28, 0.05, 0.36], [1.42, -1.5, 0.36]], [0, 0, -94], 0.07);
  return s;
}

function hand(): Sink {
  const s = new Sink();
  s.lathe({ at: [0, 0, 0], seg: 16, paint: P.dark, profile: [[0, -0.3], [0.3, -0.3], [0.34, -0.2], [0.34, 0.1], [0.28, 0.2]] });
  s.box({ size: [0.4, 0.72, 0.98], at: [0.12, -0.52, 0], top: [1, 0.86], cut: [[1, 0, 1, 0.84], [1, 0, -1, 0.84]], bevel: 0.04, paint: P.frame });
  s.box({ size: [0.16, 0.62, 0.88], at: [0.36, -0.5, 0], top: [0.9, 0.84], cut: [[1, 1, 0, 0.84], [1, -1, 0, 0.86], [0, -1, 1, 0.84], [0, -1, -1, 0.84]], bevel: 0.03, paint: P.white });
  for (let i = 0; i < 4; i++) {
    const z = 0.36 - i * 0.24;
    s.box({ size: [0.24, 0.44, 0.2], at: [0.2, -1.03, z], rot: [0, 0, -6], cut: [[1, 1, 0, 0.86]], bevel: 0.03, paint: P.steel });
    s.box({ size: [0.46, 0.22, 0.2], at: [-0.04, -1.24, z], rot: [0, 0, 6], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.03, paint: P.frame });
    s.box({ size: [0.2, 0.38, 0.19], at: [-0.32, -1.06, z], rot: [0, 0, 10], cut: [[-1, 1, 0, 0.8]], bevel: 0.03, paint: P.steel });
  }
  s.box({ size: [0.24, 0.52, 0.26], at: [-0.2, -0.62, 0.42], rot: [18, 0, 30], bevel: 0.035, paint: P.frame });
  s.box({ size: [0.2, 0.36, 0.22], at: [-0.36, -0.9, 0.36], rot: [8, 0, 8], cut: [[-1, -1, 0, 0.8]], bevel: 0.03, paint: P.steel });
  return s;
}

function pauldron(): Sink {
  const s = new Sink();
  s.box({ size: [1.5, 1.6, 1.9], at: [0.45, -0.12, 0], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.84]], bevel: 0.05, paint: P.dark });
  greeble(s, [0.5, -0.45, 0.96], [0, 0, 0], 1.1, 0.8, 14, 19);
  greeble(s, [0.5, -0.45, -0.96], [0, 180, 0], 1.1, 0.8, 14, 23);
  // 위 덮개: 두꺼운 쐐기 위에 한 겹 더
  s.box({ size: [2.35, 0.95, 3.15], at: [0.82, 0.74, -0.05], rot: [0, 0, -7], top: [0.76, 0.8], shift: [-0.2, -0.12], cut: [[1, 1, 0, 0.88], [0, 1, 1, 0.84], [0, 1, -1, 0.9], [1, 0, 1, 0.8], [1, 0, -1, 0.84]], bevel: 0.065, paint: P.white, faces: [{ dir: [0, 1, 0], inset: 0.2, depth: 0.05, paint: P.bone }] });
  s.box({ size: [1.05, 0.34, 1.5], at: [0.5, 1.26, -0.25], rot: [0, 0, -7], top: [0.8, 0.78], cut: [[0, 1, 1, 0.82]], bevel: 0.04, paint: P.navy, faces: [{ dir: [0, 1, 0], inset: 0.1, depth: 0.08, paint: P.dark, slats: 6 }] });
  // 옆: 어긋나게 겹친 판 세 장
  s.box({ size: [0.5, 1.1, 2.8], at: [1.72, 0.05, 0], rot: [0, 0, 5], cut: [[0, -1, 1, 0.86], [0, -1, -1, 0.86]], bevel: 0.05, paint: P.navy });
  s.box({ size: [0.44, 1.5, 3.05], at: [2.06, -0.22, 0], rot: [0, 0, 9], top: [1, 0.92], cut: [[0, 1, 1, 0.86], [0, 1, -1, 0.86], [0, -1, 1, 0.9], [0, -1, -1, 0.9], [1, 1, 0, 0.92]], bevel: 0.06, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.17, depth: 0.045, paint: P.white }] });
  s.box({ size: [0.34, 1.35, 2.3], at: [2.16, -1.42, 0.04], rot: [0, 0, 12], top: [1, 1.14], cut: [[0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05, paint: P.bone, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.05, paint: P.navy }] });
  s.box({ size: [0.14, 0.15, 2.05], at: [2.4, -1.0, 0.02], rot: [0, 0, 10], bevel: 0.025, paint: P.orange });
  for (const z of [0.8, -0.8]) piston(s, [1.72, -1.5, z], [0, 0, -4], 1.35, 0.1);
  // 앞뒤 자세 제어 분사구
  for (const z of [1, -1]) {
    s.box({ size: [1.3, 0.78, 0.5], at: [0.74, 0.28, z * 1.3], rot: [0, 0, -7], cut: [[1, 0, z, 0.8], [0, -1, z, 0.8]], bevel: 0.045, paint: P.navy });
    for (const x of [0.44, 1.02]) nozzle(s, [x, 0.28, z * 1.46], [z * -90, 0, 0], 0.24, 0.26);
  }
  // 옆으로 튀어 나갈 때 쓰는 분사구
  s.box({ size: [0.5, 0.62, 1.75], at: [1.84, 0.74, 0], rot: [0, 0, 2], cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.86], [0, 1, -1, 0.86]], bevel: 0.045, paint: P.frame });
  for (const z of [0.42, -0.42]) nozzle(s, [2.02, 0.74, z], [0, 0, 94], 0.27, 0.26);
  // 뒤로 누운 짧은 안정판
  s.box({ size: [0.2, 0.95, 2.3], at: [1.42, 1.32, -1.0], rot: [-16, 0, -10], top: [0.8, 0.62], shift: [0, -0.42], cut: [[0, 1, -1, 0.86]], bevel: 0.045, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.03, paint: P.navy }] });
  bolts(s, [[2.24, 0.28, 1.18], [2.24, 0.28, -1.18]], [0, 0, -81], 0.08);
  return s;
}

function thigh(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.62, height: 0.84, at: [0.05, 0, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.06 });
  s.lathe({ seg: 18, paint: P.dark, profile: [[0, -3.7], [0.46, -3.7], [0.46, -3.0], [0.54, -2.9], [0.54, -0.7], [0.4, -0.5], [0.4, 0], [0, 0]] });
  s.box({ size: [1.0, 2.3, 1.15], at: [0.06, -1.62, 0], top: [1.36, 1.38], cut: octagon(0.8), bevel: 0.05, paint: P.navy, faces: [{ dir: [0, 0, -1], inset: 0.15, depth: 0.1, paint: P.steel, slats: 8 }, { dir: [-1, 0, 0], inset: 0.15, depth: 0.05, paint: P.dark }] });
  // 앞판은 위가 두껍고, 아래는 잘려 무릎 장치가 보인다
  s.box({ size: [1.14, 2.2, 0.5], at: [0.08, -1.42, 0.72], rot: [-5, 3, 0], top: [1.2, 1], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, -1, 0, 0.88], [-1, -1, 0, 0.88], [0, 1, 1, 0.9]], bevel: 0.06, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.17, depth: 0.06, paint: P.bone, then: { inset: 0.12, depth: -0.06, paint: P.white } }] });
  s.box({ size: [0.44, 2.05, 1.42], at: [0.8, -1.35, 0], rot: [0, 0, 4], top: [1, 1.1], cut: [[1, 0, 1, 0.84], [1, 0, -1, 0.84], [0, -1, 1, 0.86], [0, -1, -1, 0.86]], bevel: 0.055, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.18, depth: 0.07, paint: P.navy }] });
  s.box({ size: [0.2, 0.5, 0.8], at: [1.02, -1.0, 0], rot: [0, 0, 4], bevel: 0.03, paint: P.frame, faces: [{ dir: [1, 0, 0], inset: 0.07, depth: 0.08, paint: P.dark, slats: 4 }] });
  s.box({ size: [0.96, 0.22, 1.1], at: [0.04, -2.86, 0.0], cut: octagon(0.82), bevel: 0.03, paint: P.steel });
  piston(s, [0.42, -3.5, 0.5], [6, 0, 4], 1.0, 0.09);
  return s;
}

function shin(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.68, height: 1.24, rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.1 });
  s.drum({ radius: 0.4, height: 1.36, rot: [0, 0, 90], seg: 20, paint: P.steel, bevel: 0.05, dish: 0.06 });
  s.lathe({ seg: 18, paint: P.dark, profile: [[0, -4.5], [0.44, -4.5], [0.44, -3.7], [0.58, -3.5], [0.58, -0.4], [0, -0.4]] });
  // 무릎 덮개. 위로 조금 솟아 굽힌 자세에서도 관절을 가린다
  s.box({ size: [1.3, 1.5, 0.72], at: [0, 0.28, 0.86], rot: [-9, 0, 0], top: [0.72, 0.7], shift: [0, -0.05], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [0, 1, 1, 0.86], [1, -1, 0, 0.88], [-1, -1, 0, 0.88]], bevel: 0.06, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.13, depth: 0.05, paint: P.navy }] });
  s.box({ size: [0.5, 0.2, 0.2], at: [0, -0.12, 1.24], rot: [-9, 0, 0], bevel: 0.03, paint: P.orange });
  // 정강이판과 그 위의 덧판
  s.box({ size: [1.62, 2.9, 0.78], at: [0, -2.15, 0.98], rot: [-4, 0, 0], top: [0.8, 0.84], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [0, 1, 1, 0.9], [1, -1, 0, 0.92], [-1, -1, 0, 0.92]], bevel: 0.065, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.14, depth: 0.05, paint: P.bone }] });
  s.box({ size: [0.62, 1.7, 0.24], at: [0, -2.5, 1.4], rot: [-4, 0, 0], top: [0.8, 1], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.04, paint: P.navy });
  lightLine(s, [0, -2.5, 1.52], [-4, 0, 0], 1.0, 0.045);
  // 종아리: 가운데 냉각판을 두고 양쪽에 추진 장치 집
  s.box({ size: [1.1, 3.1, 1.6], at: [0, -2.05, -0.35], top: [0.86, 0.7], shift: [0, 0.2], cut: [[0, 1, -1, 0.82], [0, -1, -1, 0.86]], bevel: 0.05, paint: P.navy, faces: [{ dir: [0, 0, -1], inset: 0.16, depth: 0.16, paint: P.steel, slats: 9 }] });
  sym(s, (k) => {
    k.box({ size: [0.62, 3.2, 2.5], at: [0.88, -1.95, -0.32], rot: [0, 0, 4], top: [0.82, 0.68], shift: [0, 0.24], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.84], [0, 1, -1, 0.86], [0, -1, 1, 0.86], [1, -1, 0, 0.9]], bevel: 0.065, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.22, depth: 0.08, paint: P.navy }] });
    k.box({ size: [0.26, 1.1, 1.25], at: [1.17, -1.35, -0.25], rot: [0, 0, 4], cut: [[0, 1, -1, 0.84], [0, -1, 1, 0.84]], bevel: 0.04, paint: P.white });
    k.box({ size: [0.24, 0.8, 1.2], at: [1.22, -2.55, -0.45], rot: [0, 0, 4], bevel: 0.03, paint: P.frame, faces: [{ dir: [1, 0, 0], inset: 0.09, depth: 0.1, paint: P.dark, slats: 5 }] });
    k.box({ size: [0.78, 0.9, 0.9], at: [0.5, -2.95, -1.0], rot: [30, 0, 0], cut: [[1, 0, -1, 0.84], [0, 1, -1, 0.84]], bevel: 0.045, paint: P.frame });
    nozzle(k, [0.46, -3.22, -1.18], [36, 0, 0], 0.42, 0.62);
  });
  // 발목 덮개
  s.box({ size: [1.95, 0.8, 1.5], at: [0, -3.85, 0.3], rot: [8, 0, 0], top: [0.82, 0.84], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [1, 0, -1, 0.84], [-1, 0, -1, 0.84], [0, 1, 1, 0.9]], bevel: 0.055, paint: P.white, faces: [{ dir: [0, 0, 1], inset: 0.13, depth: 0.05, paint: P.navy }] });
  return s;
}

function foot(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.5, height: 1.1, rot: [0, 0, 90], seg: 20, paint: P.frame, cap: P.steel, dish: 0.05 });
  s.box({ size: [1.5, 0.8, 1.7], at: [0, -0.56, 0.0], top: [0.7, 0.76], bevel: 0.05, paint: P.navy });
  // 발등을 덮는 판과 두 갈래 발톱
  s.box({ size: [1.34, 0.86, 1.75], at: [0, -0.42, 0.98], rot: [9, 0, 0], top: [0.62, 0.52], shift: [0, -0.4], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.06, paint: P.white, faces: [{ dir: [0, 0.8, 0.6], inset: 0.13, depth: 0.045, paint: P.white, then: { inset: 0.12, depth: -0.045, paint: P.bone } }] });
  sym(s, (k) => {
    k.box({ size: [0.7, 0.62, 1.9], at: [0.47, -0.74, 1.72], rot: [0, 7, 0], top: [0.76, 0.5], shift: [-0.03, -0.42], cut: [[1, 0, 1, 0.78], [-1, 0, 1, 0.84]], bevel: 0.05, paint: P.navy });
    k.box({ size: [0.5, 0.36, 0.75], at: [0.56, -0.86, 2.55], rot: [0, 7, 0], top: [0.7, 0.4], shift: [0, -0.16], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.04, paint: P.steel });
    k.box({ size: [0.3, 0.82, 1.9], at: [0.8, -0.44, 0.08], rot: [0, 0, 13], top: [1, 0.72], cut: [[0, 1, 1, 0.86], [0, 1, -1, 0.86]], bevel: 0.05, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.15, depth: 0.05, paint: P.navy }] });
  });
  s.box({ size: [1.0, 0.9, 1.0], at: [0, -0.56, -1.0], top: [0.8, 0.7], shift: [0, 0.14], cut: [[1, 0, -1, 0.78], [-1, 0, -1, 0.78]], bevel: 0.05, paint: P.white });
  s.box({ size: [0.6, 0.42, 0.95], at: [0, -0.8, -1.6], rot: [-10, 0, 0], top: [0.8, 0.66], shift: [0, 0.1], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.04, paint: P.steel });
  s.box({ size: [1.5, 0.16, 2.7], at: [0, -1.0, 0.1], cut: [[1, 0, 1, 0.88], [-1, 0, 1, 0.88], [1, 0, -1, 0.88], [-1, 0, -1, 0.88]], bevel: 0.03, paint: P.dark });
  return s;
}

function pack(): Sink {
  const s = new Sink();
  s.box({ size: [2.1, 2.2, 1.1], at: [0, 0.12, -0.5], top: [0.86, 0.84], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82], [0, 1, -1, 0.84], [0, -1, -1, 0.82]], bevel: 0.06, paint: P.navy });
  s.box({ size: [0.7, 2.5, 0.55], at: [0, 0.2, -1.02], top: [0.8, 0.7], cut: [[1, 0, -1, 0.76], [-1, 0, -1, 0.76], [0, 1, -1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05, paint: P.white, faces: [{ dir: [0, 0, -1], inset: 0.1, depth: 0.05, paint: P.dark, slats: 9 }] });
  sym(s, (k) => {
    k.drum({ radius: 0.46, height: 0.8, at: [0.95, 0.75, -0.6], rot: [0, 0, 78], seg: 20, paint: P.frame, cap: P.steel, dish: 0.06 });
    k.drum({ radius: 0.38, height: 0.7, at: [0.85, -0.5, -0.65], rot: [0, 0, 100], seg: 20, paint: P.frame, cap: P.steel, dish: 0.06 });
    k.box({ size: [0.95, 0.9, 1.0], at: [0.72, -0.86, -0.78], rot: [26, 0, 0], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8], [-1, 0, -1, 0.8], [1, 1, 0, 0.84]], bevel: 0.05, paint: P.white });
    nozzle(k, [0.72, -1.24, -0.98], [26, 0, 0], 0.7, 1.0);
    piston(k, [1.05, -0.9, -0.2], [8, 0, 6], 1.4, 0.1);
    k.tube({ path: [[0.95, 0.9, -0.1], [1.35, 1.25, 0.15], [1.45, 1.3, 0.75]], radius: 0.09, rib: 0.06, steps: 26, seg: 8, paint: P.dark });
  });
  return s;
}

/** 추진 팔. 길이 방향이 y, 앞이 +z다. 뒷면의 분사구 두 개가 몸을 밀어낸다. */
function wing(): Sink {
  const s = new Sink();
  s.box({ size: [0.6, 1.1, 0.8], at: [0.25, 0.35, 0], cut: [[1, 1, 0, 0.84], [0, 1, -1, 0.84], [0, 1, 1, 0.84]], bevel: 0.04, paint: P.frame });
  s.drum({ radius: 0.52, height: 1.05, at: [0.55, 0.3, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [0.62, 4.6, 0.8], at: [0.62, 2.7, -0.05], bevel: 0.04, paint: P.dark });
  greeble(s, [0.95, 1.35, 0], [0, 90, 0], 0.7, 0.8, 8, 41);
  const arm = octagon(0.84);
  s.box({ size: [1.02, 0.5, 1.5], at: [0.62, 1.05, -0.08], cut: arm, bevel: 0.045, paint: P.navy });
  s.box({ size: [1.1, 1.85, 1.62], at: [0.62, 2.28, -0.08], top: [0.94, 0.95], cut: [...arm, [0, 1, 1, 0.92]], bevel: 0.06, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.18, depth: 0.06, paint: P.white }, { dir: [-1, 0, 0], inset: 0.18, depth: 0.08, paint: P.navy }, { dir: [0, 0, 1], inset: 0.14, depth: 0.08, paint: P.dark, slats: 7 }] });
  s.box({ size: [0.9, 0.34, 1.34], at: [0.62, 3.36, -0.08], cut: arm, bevel: 0.035, paint: P.frame });
  s.box({ size: [1.0, 1.7, 1.46], at: [0.62, 4.35, -0.08], top: [0.8, 0.74], shift: [0, -0.1], cut: [...arm, [0, 1, 1, 0.84]], bevel: 0.06, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.18, depth: 0.06, paint: P.navy }, { dir: [-1, 0, 0], inset: 0.18, depth: 0.08, paint: P.navy }] });
  s.box({ size: [0.62, 0.5, 0.9], at: [0.62, 5.36, -0.18], top: [0.8, 0.7], cut: [[0, 1, 1, 0.82]], bevel: 0.04, paint: P.frame });
  s.box({ size: [0.16, 0.2, 1.2], at: [1.12, 3.02, -0.08], bevel: 0.03, paint: P.orange });
  for (const [y, r] of [[2.2, 0.5], [4.1, 0.4]] as const) {
    s.box({ size: [r * 1.9, r * 2.3, 0.5], at: [0.62, y, -0.86], cut: [[1, 0, -1, 0.86], [-1, 0, -1, 0.86]], bevel: 0.04, paint: P.frame });
    nozzle(s, [0.62, y, -1.0], [80, 0, 0], r, r * 1.35);
  }
  // 바깥의 얇은 안정판
  s.box({ size: [0.14, 5.0, 0.95], at: [1.26, 4.3, -0.3], rot: [0, 0, -3], top: [0.8, 0.5], shift: [0, -0.34], cut: [[0, 1, 1, 0.9], [0, -1, 1, 0.92]], bevel: 0.035, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.025, paint: P.navy }] });
  s.box({ size: [0.17, 0.5, 0.56], at: [1.36, 6.45, -0.6], rot: [0, 0, -3], top: [1, 0.86], bevel: 0.03, paint: P.orange });
  for (const y of [2.5, 4.5]) s.box({ size: [0.36, 0.3, 0.5], at: [1.12, y, -0.2], bevel: 0.03, paint: P.frame });
  piston(s, [0.24, 0.7, 0.52], [3, 0, -3], 1.5, 0.1);
  return s;
}

/** 허리 뒤의 추진제 통. */
function tail(): Sink {
  const s = new Sink();
  s.box({ size: [0.5, 0.8, 0.7], at: [0.2, -0.25, 0], cut: [[1, -1, 0, 0.84]], bevel: 0.04, paint: P.frame });
  s.drum({ radius: 0.52, height: 2.7, at: [0.4, -1.9, 0], seg: 28, bevel: 0.16, paint: P.bone });
  for (const y of [-0.95, -1.9, -2.85]) s.lathe({ at: [0.4, y, 0], seg: 28, paint: P.frame, profile: [[0.5, -0.12], [0.58, -0.1], [0.58, 0.1], [0.5, 0.12]] });
  s.box({ size: [0.3, 2.3, 0.5], at: [0.4, -1.85, 0.52], cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.035, paint: P.navy });
  s.box({ size: [0.16, 2.0, 1.0], at: [0.4, -2.0, -0.95], top: [1, 0.6], shift: [0, 0.16], cut: [[0, -1, -1, 0.88]], bevel: 0.035, paint: P.white, faces: [{ dir: [1, 0, 0], inset: 0.14, depth: 0.025, paint: P.navy }] });
  nozzle(s, [0.4, -3.3, 0], [0, 0, 0], 0.4, 0.62);
  s.tube({ path: [[0.2, -0.4, 0.3], [0.05, -0.9, 0.62], [0.3, -1.5, 0.6]], radius: 0.07, rib: 0.06, steps: 22, seg: 8, paint: P.dark });
  return s;
}

/** 칼. 손잡이 한가운데가 원점, 날 끝이 +y, 베는 날이 +z다. */
export interface BladeParts {
  body: Sink;
  edge: Sink;
}

export const BLADE = { tip: 14.6, base: 3.2, edge: 0.98, back: -0.85, offGrip: -1.35 } as const;
export const HERO_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [34, 38], tail: [24, 22] };

export function heroBlade(): BladeParts {
  const body = new Sink();
  const edge = new Sink();
  body.lathe({ seg: 14, paint: P.dark, profile: [[0, -2.2], [0.2, -2.2], [0.2, 1.7], [0, 1.7]] });
  for (let i = 0; i < 17; i++) body.lathe({ at: [0, -2.0 + i * 0.22, 0], seg: 14, paint: P.frame, profile: [[0.2, 0], [0.245, 0.03], [0.245, 0.11], [0.2, 0.14]] });
  body.box({ size: [0.5, 0.62, 0.66], at: [0, -2.45, 0], top: [0.9, 0.9], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8], [0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05, paint: P.orange });
  // 날밑: 전력 변환 장치
  body.box({ size: [0.86, 1.3, 1.7], at: [0, 2.3, -0.05], top: [0.86, 1.14], cut: [[0, -1, 1, 0.78], [0, -1, -1, 0.78], [1, 0, 1, 0.84], [-1, 0, 1, 0.84], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.06, paint: P.navy, faces: [{ dir: [1, 0, 0], inset: 0.2, depth: 0.08, paint: P.dark, slats: 5 }, { dir: [-1, 0, 0], inset: 0.2, depth: 0.08, paint: P.dark, slats: 5 }] });
  body.box({ size: [0.6, 0.7, 0.9], at: [0, 2.35, 1.05], rot: [-18, 0, 0], top: [0.8, 0.6], cut: [[0, 1, 1, 0.8]], bevel: 0.045, paint: P.white });
  body.box({ size: [0.6, 0.9, 0.7], at: [0, 2.2, -1.05], rot: [24, 0, 0], top: [0.8, 0.7], cut: [[0, 1, -1, 0.8]], bevel: 0.045, paint: P.white });
  // 칼몸
  body.extrude({ outline: [[-0.82, 2.9], [0.5, 2.9], [0.56, 3.6], [0.56, 13.1], [0.5, 14.05], [-0.1, 13.4], [-0.72, 12.3], [-0.85, 10.6], [-0.85, 4.2]], thick: (x) => (x > 0.4 ? 0.2 : x < -0.7 ? 0.22 : 0.42), bevel: 0.06, rot: [0, -90, 0], paint: P.steel, edgePaint: P.frame });
  body.extrude({ outline: [[-0.6, 3.1], [0.16, 3.1], [0.28, 3.9], [0.2, 8.2], [-0.02, 9.0], [-0.5, 9.4], [-0.68, 8.6], [-0.68, 3.9]], thick: 0.6, bevel: 0.07, rot: [0, -90, 0], paint: P.white, edgePaint: P.bone });
  body.extrude({ outline: [[-0.42, 3.6], [-0.02, 3.6], [0.02, 6.9], [-0.18, 7.6], [-0.46, 7.0]], thick: 0.7, bevel: 0.04, rot: [0, -90, 0], paint: P.navy });
  body.extrude({ outline: [[-0.5, 8.0], [0.14, 7.55], [0.12, 7.95], [-0.52, 8.45]], thick: 0.66, bevel: 0.03, rot: [0, -90, 0], paint: P.orange });
  for (let i = 0; i < 4; i++) body.box({ size: [0.5, 0.42, 0.34], at: [0, 9.9 + i * 0.66, -0.68 + i * 0.015], cut: [[0, 1, -1, 0.8], [0, -1, -1, 0.8]], bevel: 0.04, paint: P.frame });
  // 빛이 흐르는 날
  edge.extrude({ outline: [[0.52, 3.3], [0.72, 3.42], [0.98, 4.1], [0.98, 13.3], [0.78, 14.6], [0.44, 14.0], [0.54, 13.0]], thick: (x) => (x > 0.7 ? 0.03 : 0.16), bevel: 0.012, rot: [0, -90, 0], paint: P.core });
  return { body, edge };
}

export function heroParts(): PartSet {
  const pairs: [string, Sink][] = [
    ['arm', upperArm()], ['fore', foreArm()], ['hand', hand()], ['pauldron', pauldron()], ['thigh', thigh()], ['shin', shin()], ['foot', foot()],
    ['skirtF', skirtFront()], ['skirtS', skirtSide()], ['wing', wing()], ['tail', tail()],
  ];
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {
    head: head().toGeometry(),
    chest: chest().toGeometry(),
    waist: waist().toGeometry(),
    hips: hips().toGeometry(),
    pack: pack().toGeometry(),
    skirtB: skirtBack().toGeometry(),
  };
  for (const [name, sink] of pairs) {
    out[`${name}L`] = sink.toGeometry();
    out[`${name}R`] = sink.mirrored().toGeometry();
  }
  return out as PartSet;
}
