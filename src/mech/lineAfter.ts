// 잔광 계열. 먼저 쓰러진 고속형 3호기의 부품이다. 얇은 판이 뒤로 누워 겹친다. 분사구와 유압 자리는 여명 것을 그대로 쓴다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { bolts, greeble, lightLine, nozzle, sym } from './kit';
import { AFTER as A, HERO as P } from './paints';

const around = (t: number): [number, number, number, number][] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];

/** 뒤로 누운 날개판. 외곽선은 (앞뒤, 위아래)이고 바깥은 +x를 본다. */
export function fin(s: Sink, outline: readonly (readonly [number, number])[], at: Vec3, rot: Vec3, thick = 0.12, paint: Paint = A.silver): void {
  s.extrude({ outline, thick, bevel: 0.03, at, rot: [rot[0], rot[1] - 90, rot[2]], paint, edgePaint: A.pale });
}

export function afterPauldron(): Sink {
  const s = new Sink();
  s.box({ size: [1.35, 1.4, 1.7], at: [0.42, -0.1, 0], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.84]], bevel: 0.05, paint: P.dark });
  greeble(s, [0.5, -0.4, 0.86], [0, 0, 0], 1.0, 0.7, 12, 83);
  greeble(s, [0.5, -0.4, -0.86], [0, 180, 0], 1.0, 0.7, 12, 89);
  // 앞이 뾰족하고 뒤로 흐르는 덮개
  s.box({ size: [1.9, 0.62, 3.2], at: [0.72, 0.78, -0.15], rot: [-5, 0, -9], top: [0.62, 0.72], shift: [-0.12, -0.3], cut: [[1, 0, 1, 0.7], [-1, 0, 1, 0.76], [0, 1, 1, 0.78], [1, 1, 0, 0.88], [1, 0, -1, 0.84]], bevel: 0.05, paint: A.indigo, faces: [{ dir: [0, 1, 0], inset: 0.16, depth: 0.04, paint: A.deep }] });
  s.box({ size: [0.5, 0.2, 2.5], at: [0.7, 1.16, -0.35], rot: [-5, 0, -9], top: [0.7, 0.8], cut: [[0, 1, 1, 0.8]], bevel: 0.035, paint: A.silver });
  // 깃털처럼 겹쳐 뒤로 뻗는 판 세 장. 아래로 갈수록 길다
  fin(s, [[1.5, 0.35], [0.9, 0.62], [-1.5, 0.75], [-2.5, 1.05], [-1.9, 0.2], [-0.4, -0.35], [1.0, -0.2]], [1.62, 0.12, 0], [0, 0, -5], 0.2, A.indigo);
  fin(s, [[1.35, 0.3], [0.7, 0.5], [-1.6, 0.45], [-3.0, 0.7], [-2.2, -0.15], [-0.5, -0.55], [0.9, -0.35]], [1.86, -0.5, 0], [0, 0, 4], 0.17, A.silver);
  fin(s, [[1.05, 0.3], [0.5, 0.42], [-1.4, 0.3], [-3.3, 0.35], [-2.2, -0.42], [-0.6, -0.8], [0.6, -0.5]], [1.98, -1.12, 0], [0, 0, 11], 0.15, A.silver);
  lightLine(s, [1.98, -0.52, -0.5], [83, 0, 0], 1.7, 0.045);
  s.box({ size: [0.12, 0.12, 1.3], at: [2.06, -1.16, -0.5], rot: [0, 0, 11], bevel: 0.02, paint: A.lemon });
  for (const z of [1, -1]) {
    s.box({ size: [1.15, 0.6, 0.5], at: [0.74, 0.28, z * 1.24], rot: [0, 0, -7], cut: [[1, 0, z, 0.78], [0, -1, z, 0.8], [0, 1, z, 0.84]], bevel: 0.045, paint: A.deep });
    for (const x of [0.44, 1.02]) nozzle(s, [x, 0.28, z * 1.46], [z * -90, 0, 0], 0.22, 0.26);
  }
  s.box({ size: [0.46, 0.5, 1.5], at: [1.78, 0.74, 0], rot: [0, 0, 2], cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.82], [0, 1, -1, 0.86]], bevel: 0.04, paint: P.frame });
  for (const z of [0.42, -0.42]) nozzle(s, [2.02, 0.74, z], [0, 0, 94], 0.25, 0.3);
  return s;
}

export function afterForeArm(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.5, height: 1.02, rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [0.7, 1.0, 0.78], at: [0, -0.62, 0], cut: around(0.84), bevel: 0.04, paint: P.dark });
  greeble(s, [0, -0.72, 0.39], [0, 0, 0], 0.5, 0.6, 8, 97);
  s.box({ size: [1.04, 2.0, 1.16], at: [0, -1.8, 0], top: [0.74, 0.8], cut: around(0.78), bevel: 0.045, paint: A.deep, faces: [{ dir: [-1, 0, 0], inset: 0.13, depth: 0.07, paint: P.dark, slats: 8 }] });
  s.box({ size: [0.84, 2.1, 0.34], at: [0.02, -1.72, 0.55], rot: [-5, 0, 0], top: [0.6, 1], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [1, 1, 0, 0.84], [-1, 1, 0, 0.84]], bevel: 0.045, paint: A.silver });
  s.box({ size: [0.98, 0.18, 1.1], at: [0, -2.84, 0], cut: around(0.82), bevel: 0.03, paint: P.steel });
  // 팔꿈치 너머로 길게 뻗은 칼날판. 달릴 때 뒤로 흐른다
  fin(s, [[0.5, -2.9], [0.78, -1.6], [0.5, 0.2], [-0.35, 1.7], [-1.5, 3.3], [-1.25, 1.2], [-0.72, -0.6], [-0.5, -2.7]], [0.72, 0, 0], [0, 0, -4], 0.24, A.indigo);
  fin(s, [[0.42, -3.6], [0.56, -2.2], [0.3, -0.4], [-0.45, 0.9], [-0.62, 0.7], [-0.36, -1.2], [-0.2, -3.3]], [0.95, 0, 0.02], [0, 0, -4], 0.16, A.silver);
  s.box({ size: [0.4, 0.5, 0.7], at: [0.62, -0.9, 0], rot: [0, 0, -4], bevel: 0.04, paint: P.frame });
  s.box({ size: [0.4, 0.5, 0.6], at: [0.7, -2.4, 0], rot: [0, 0, -4], bevel: 0.04, paint: P.frame });
  lightLine(s, [1.0, -1.7, 0.1], [0, 90, -4], 1.5, 0.045);
  s.box({ size: [0.1, 0.62, 0.12], at: [0.9, 1.5, -0.62], rot: [34, 0, -4], bevel: 0.02, paint: A.lemon });
  bolts(s, [[1.06, -0.75, 0.0], [1.12, -2.6, 0.1]], [0, 0, -94], 0.06);
  return s;
}

export function afterShin(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.62, height: 1.14, rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.09 });
  s.drum({ radius: 0.36, height: 1.26, rot: [0, 0, 90], seg: 20, paint: P.steel, bevel: 0.05, dish: 0.05 });
  s.lathe({ seg: 18, paint: P.dark, profile: [[0, -4.5], [0.4, -4.5], [0.4, -3.7], [0.52, -3.5], [0.52, -0.4], [0, -0.4]] });
  // 위로 길게 솟은 무릎날
  s.box({ size: [0.92, 2.2, 0.62], at: [0, 0.55, 0.84], rot: [-12, 0, 0], top: [0.34, 0.5], shift: [0, -0.02], cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.05, paint: A.silver });
  s.box({ size: [0.34, 0.9, 0.2], at: [0, 0.2, 1.16], rot: [-12, 0, 0], top: [0.6, 1], bevel: 0.03, paint: A.deep });
  // 칼등처럼 선 좁은 정강이
  s.box({ size: [1.16, 3.2, 0.8], at: [0, -2.2, 0.86], rot: [-3, 0, 0], top: [0.8, 0.9], cut: [[1, 0, 1, 0.68], [-1, 0, 1, 0.68], [1, -1, 0, 0.9], [-1, -1, 0, 0.9]], bevel: 0.055, paint: A.indigo });
  s.box({ size: [0.3, 2.7, 0.3], at: [0, -2.2, 1.24], rot: [-3, 0, 0], top: [0.7, 1], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.035, paint: A.silver });
  s.box({ size: [0.96, 3.0, 1.4], at: [0, -2.05, -0.3], top: [0.84, 0.7], shift: [0, 0.2], cut: [[0, 1, -1, 0.82], [0, -1, -1, 0.86]], bevel: 0.045, paint: A.deep, faces: [{ dir: [0, 0, -1], inset: 0.14, depth: 0.15, paint: P.steel, slats: 11 }] });
  sym(s, (k) => {
    k.box({ size: [0.4, 2.7, 1.9], at: [0.74, -1.9, -0.2], rot: [0, 0, 3], top: [0.8, 0.66], shift: [0, 0.2], cut: [[1, 0, 1, 0.78], [1, 0, -1, 0.82], [0, 1, -1, 0.86], [1, -1, 0, 0.9]], bevel: 0.05, paint: A.indigo, faces: [{ dir: [1, 0, 0], inset: 0.18, depth: 0.05, paint: A.deep }] });
    // 종아리 뒤로 누운 날개판 두 장
    fin(k, [[0.6, -0.5], [0.5, 0.5], [-1.2, 1.7], [-2.6, 2.6], [-1.9, 1.0], [-0.9, -0.5]], [1.02, -1.6, -0.3], [0, -7, 3], 0.13, A.silver);
    fin(k, [[0.6, -0.4], [0.4, 0.5], [-1.0, 1.1], [-2.1, 1.5], [-1.5, 0.4], [-0.7, -0.6]], [1.0, -2.75, -0.3], [0, -11, 3], 0.11, A.silver);
    k.box({ size: [0.09, 0.09, 1.1], at: [1.13, -1.18, -0.75], rot: [38, 0, 3], bevel: 0.02, paint: A.lemon });
    k.box({ size: [0.72, 0.95, 0.9], at: [0.48, -2.95, -1.0], rot: [30, 0, 0], cut: [[1, 0, -1, 0.84], [0, 1, -1, 0.84]], bevel: 0.045, paint: P.frame });
    nozzle(k, [0.46, -3.22, -1.18], [36, 0, 0], 0.42, 0.78);
  });
  lightLine(s, [0, -2.3, 1.4], [-3, 0, 0], 1.5, 0.04);
  s.box({ size: [1.56, 0.62, 1.3], at: [0, -3.88, 0.3], rot: [8, 0, 0], top: [0.76, 0.84], cut: [[1, 0, 1, 0.72], [-1, 0, 1, 0.72], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.05, paint: A.silver });
  return s;
}

/** 증속 날개. 좁고 긴 판이 부채처럼 벌어진다. */
export function afterWing(): Sink {
  const s = new Sink();
  s.box({ size: [0.55, 1.1, 0.74], at: [0.25, 0.35, 0], cut: [[1, 1, 0, 0.84], [0, 1, -1, 0.84], [0, 1, 1, 0.84]], bevel: 0.04, paint: P.frame });
  s.drum({ radius: 0.48, height: 1.0, at: [0.55, 0.3, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [0.5, 4.5, 0.66], at: [0.62, 2.7, -0.1], bevel: 0.04, paint: P.dark });
  greeble(s, [0.89, 1.3, -0.05], [0, 90, 0], 0.56, 0.8, 8, 101);
  s.box({ size: [0.78, 3.9, 1.1], at: [0.62, 3.1, -0.02], top: [0.6, 0.5], shift: [0, -0.2], cut: around(0.76), bevel: 0.05, paint: A.indigo, faces: [{ dir: [0, 0, 1], inset: 0.12, depth: 0.07, paint: P.dark, slats: 14 }] });
  // 가운데가 가장 긴 판 세 장
  fin(s, [[0.55, 1.2], [0.62, 3.4], [0.2, 6.2], [-0.75, 8.6], [-0.55, 5.4], [-0.5, 2.6], [-0.2, 1.1]], [1.06, 0, -0.05], [0, 0, -4], 0.15, A.silver);
  fin(s, [[0.3, 1.0], [0.28, 3.0], [-0.4, 5.2], [-1.8, 7.3], [-1.2, 4.4], [-0.8, 2.2], [-0.4, 0.9]], [1.24, 0, -0.35], [0, 0, -8], 0.12, A.indigo);
  fin(s, [[0.1, 0.8], [0.0, 2.4], [-0.9, 4.0], [-2.5, 5.4], [-1.7, 3.2], [-1.0, 1.5], [-0.5, 0.7]], [1.4, 0, -0.5], [0, 0, -12], 0.11, A.silver);
  lightLine(s, [1.3, 4.4, 0.08], [4, 0, -4], 2.6, 0.04);
  s.box({ size: [0.17, 0.9, 0.14], at: [1.54, 7.6, -0.52], rot: [18, 0, -4], bevel: 0.03, paint: A.lemon });
  for (const [y, r] of [[2.2, 0.5], [4.1, 0.4]] as const) {
    s.box({ size: [r * 1.6, r * 2.4, 0.5], at: [0.62, y, -0.84], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.04, paint: P.frame });
    nozzle(s, [0.62, y, -1.0], [80, 0, 0], r, r * 1.6);
  }
  return s;
}

/** 세검. 등이 살짝 휜 좁은 외날이다. */
export function afterBlade(): Sink {
  const s = new Sink();
  s.lathe({ seg: 14, paint: P.dark, profile: [[0, -2.3], [0.18, -2.3], [0.18, 1.9], [0, 1.9]] });
  for (let i = 0; i < 12; i++) s.box({ size: [0.42, 0.2, 0.46], at: [0, -1.95 + i * 0.32, 0], rot: [0, i % 2 ? 45 : 0, 0], cut: around(0.8), bevel: 0.03, paint: i % 2 ? A.deep : P.frame });
  s.box({ size: [0.38, 0.7, 0.52], at: [0, -2.5, 0], top: [0.8, 0.9], cut: [[0, -1, 1, 0.78], [0, -1, -1, 0.78]], bevel: 0.05, paint: A.lemon });
  // 앞뒤로 날카롭게 뻗은 날밑
  s.extrude({ outline: [[-1.9, 1.5], [-0.5, 1.85], [0.6, 1.85], [1.5, 2.6], [0.55, 2.7], [-0.6, 2.7]], thick: (x) => (Math.abs(x) > 1.2 ? 0.1 : 0.5), bevel: 0.05, rot: [0, -90, 0], paint: A.indigo, edgePaint: A.silver });
  s.box({ size: [0.6, 1.1, 0.8], at: [0, 2.9, -0.1], top: [0.7, 0.8], cut: around(0.8), bevel: 0.05, paint: A.deep, faces: [{ dir: [1, 0, 0], inset: 0.12, depth: 0.06, paint: P.dark, slats: 5 }, { dir: [-1, 0, 0], inset: 0.12, depth: 0.06, paint: P.dark, slats: 5 }] });
  s.extrude({ outline: [[-0.42, 3.2], [0.36, 3.2], [0.5, 6.4], [0.5, 9.8], [0.34, 13.0], [-0.3, 14.3], [-0.24, 12.4], [-0.08, 9.6], [-0.12, 6.4]], thick: (x) => (x > 0.25 ? 0.14 : 0.3), bevel: 0.05, rot: [0, -90, 0], paint: P.steel, edgePaint: A.pale });
  s.extrude({ outline: [[-0.3, 3.3], [0.16, 3.3], [0.24, 5.6], [0.1, 7.6], [-0.08, 7.0], [-0.12, 5.0]], thick: 0.42, bevel: 0.05, rot: [0, -90, 0], paint: A.indigo, edgePaint: A.silver });
  for (let i = 0; i < 5; i++) s.box({ size: [0.36, 0.2, 0.18], at: [0, 8.3 + i * 0.62, 0.16 - i * 0.02], bevel: 0.025, paint: A.deep });
  s.extrude({ outline: [[0.34, 3.5], [0.52, 3.8], [0.7, 6.4], [0.7, 9.8], [0.52, 13.2], [-0.34, 14.6], [0.26, 13.0], [0.42, 9.8], [0.42, 6.4]], thick: (x) => (x > 0.5 ? 0.03 : 0.13), bevel: 0.01, rot: [0, -90, 0], paint: P.core });
  return s;
}
