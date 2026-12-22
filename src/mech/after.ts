// 잔광. 먼저 쓰러진 고속형 3호기가 적의 신호로 다시 일어섰다.
// 여명과 뼈대가 같다. 떼어 낼 수 있는 자리는 부품으로 떨어지는 것과 같은 모양이고, 나머지는 새로 깎는다.
import type { BufferGeometry } from 'three';
import { repaint } from '../geo/repaint';
import { Sink, type Vec3 } from '../geo/solid';
import { BLADE, HERO_BODY, heroParts } from './hero';
import { bolts, greeble, lightLine, nozzle, sym } from './kit';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing, fin } from './lineAfter';
import { AFTER as A, GHOST as G, HERO as P, REVIVED } from './paints';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

export const AFTER_BODY: Proportions = { ...HERO_BODY, neck: [0, 3.0, 0.3], tail: [0.62, -0.75, -0.7] };
/** 날개는 뻣뻣하고, 허리 뒤의 긴 판은 옷자락처럼 늦게 따라온다. */
export const AFTER_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [30, 26], tail: [9, 7] };

/** 코가 뾰족하고 뒤로 긴 투구. 가면은 매끈하고, 외눈은 한쪽만 켜져 있다. */
function head(): Sink {
  const s = new Sink();
  s.lathe({ at: [0, 0.05, -0.1], seg: 20, paint: P.dark, profile: [[0.36, -0.4], [0.36, -0.18], [0.3, -0.14], [0.3, -0.04], [0.36, 0], [0.36, 0.12], [0.3, 0.16], [0.3, 0.3], [0.38, 0.34], [0.34, 0.5]] });
  // 투구: 앞이 낮고 뒤로 길게 빠진다
  s.box({ size: [0.98, 0.78, 2.1], at: [0, 1.16, -0.3], rot: [-9, 0, 0], top: [0.5, 0.72], shift: [0, -0.2], cut: [[1, 0, 1, 0.66], [-1, 0, 1, 0.66], [0, 1, 1, 0.66], [1, 0, -1, 0.7], [-1, 0, -1, 0.7], [0, -1, -1, 0.8]], bevel: 0.045, paint: A.indigo });
  s.box({ size: [0.8, 0.5, 1.1], at: [0, 0.72, -0.5], cut: [[0, -1, -1, 0.7], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.04, paint: A.deep });
  // 정수리에서 뒤로 눕는 긴 깃
  fin(s, [[0.95, -0.14], [0.55, 0.2], [-1.1, 0.78], [-3.7, 1.75], [-2.1, 0.52], [-0.9, 0.08]], [0, 1.36, 0], [0, 0, 0], 0.13, A.silver);
  s.box({ size: [0.2, 0.13, 0.9], at: [0, 1.6, 0.0], rot: [14, 0, 0], cut: [[0, 1, 1, 0.7]], bevel: 0.025, paint: A.lemon });
  // 가면: 눈 아래에서 턱으로 모이는 매끈한 쐐기
  s.box({ size: [0.34, 0.84, 0.6], at: [0, 0.38, 0.58], rot: [8, 0, 0], top: [2.1, 1.0], cut: [[1, 0, 1, 0.6], [-1, 0, 1, 0.6], [0, -1, 1, 0.7]], bevel: 0.04, paint: A.pale });
  s.box({ size: [0.05, 0.5, 0.08], at: [0, 0.32, 0.88], rot: [8, 0, 0], bevel: 0.01, paint: P.dark });
  // 눈구멍은 얼굴을 가로지르는 한 줄이다
  s.box({ size: [1.0, 0.24, 0.8], at: [0, 0.93, 0.44], cut: [[1, 0, 1, 0.66], [-1, 0, 1, 0.66]], bevel: 0.02, paint: P.dark });
  s.extrude({ outline: [[0.04, -0.045], [-0.3, -0.045], [-0.62, 0.045], [-0.6, 0.1], [-0.28, 0.045], [0.02, 0.03]], thick: 0.1, bevel: 0.012, at: [0, 0.935, 0.83], rot: [0, -14, 0], paint: G.eye });
  // 꺼진 왼눈에는 가는 불씨만 남았다
  s.box({ size: [0.06, 0.06, 0.06], at: [0.27, 0.94, 0.8], bevel: 0.008, paint: G.core });
  sym(s, (k) => {
    // 뺨에서 뒤로 뻗은 칼귀 두 겹
    fin(k, [[0.62, -0.34], [0.5, 0.0], [-0.7, 0.5], [-2.7, 1.15], [-1.2, 0.02], [-0.3, -0.46]], [0.46, 0.98, 0.0], [0, 12, -30], 0.1, A.indigo);
    fin(k, [[0.3, -0.42], [0.1, -0.12], [-0.8, 0.0], [-1.9, 0.1], [-0.9, -0.42], [-0.2, -0.62]], [0.5, 0.74, 0.0], [0, 16, -52], 0.08, A.silver);
    k.drum({ radius: 0.2, height: 0.2, at: [0.52, 0.86, -0.25], rot: [0, 0, 90], seg: 16, paint: P.frame, cap: P.steel, dish: 0.04 });
    k.tube({ path: [[0.24, 0.4, -0.6], [0.32, 0.05, -0.78], [0.3, -0.35, -0.6]], radius: 0.06, rib: 0.04, steps: 18, seg: 8, paint: P.dark });
  });
  return s;
}

/** 왼쪽 가슴이 뜯겨 나가 뼈대와 심장이 드러나 있다. */
function chest(): Sink {
  const s = new Sink();
  s.box({ size: [2.3, 2.6, 1.6], at: [0, 1.5, -0.2], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8], [1, -1, 0, 0.7], [-1, -1, 0, 0.7]], bevel: 0.05, paint: P.dark });
  // 뱃머리처럼 앞으로 나온 용골
  s.box({ size: [0.44, 2.5, 1.2], at: [-0.12, 1.42, 0.95], rot: [-7, -3, 0], top: [1.7, 1.12], cut: [[0, -1, 1, 0.5], [1, 0, 1, 0.66], [-1, 0, 1, 0.66], [0, 1, 1, 0.8]], bevel: 0.05, paint: A.deep });
  s.box({ size: [0.2, 1.9, 0.3], at: [-0.14, 1.5, 1.52], rot: [-9, -3, 0], top: [1.4, 1], cut: [[1, 0, 1, 0.7], [-1, 0, 1, 0.7]], bevel: 0.03, paint: A.silver });

  // 심장: 뜯긴 자리 안에서 혼자 빛난다
  s.drum({ radius: 0.6, height: 0.5, at: [0.94, 1.98, 0.74], rot: [78, 14, 0], seg: 28, paint: P.frame, bevel: 0.06, dish: 0.14, cap: P.dark });
  s.drum({ radius: 0.36, height: 0.62, at: [0.955, 1.99, 0.78], rot: [78, 14, 0], seg: 6, paint: G.heart, bevel: 0.05 });
  for (let i = 0; i < 5; i++) {
    // 심장을 붙든 갈고리
    const a = (i / 5) * Math.PI * 2 + 0.4;
    s.box({ size: [0.13, 0.42, 0.3], at: [0.96 + Math.cos(a) * 0.5, 1.99 + Math.sin(a) * 0.5, 0.96], rot: [0, 14, (a * 180) / Math.PI - 90], top: [0.6, 0.7], bevel: 0.02, paint: P.steel });
  }
  // 드러난 갈비와 끊긴 관
  for (const [y, w] of [[1.3, 1.0], [0.98, 0.86], [0.68, 0.7]] as const) s.box({ size: [w, 0.15, 1.5], at: [0.72, y, 0.18], rot: [6, 10, 9], cut: [[1, 0, 1, 0.68], [0, 1, 1, 0.84]], bevel: 0.03, paint: P.frame });
  greeble(s, [0.9, 1.5, 0.66], [0, 14, 0], 1.2, 1.3, 20, 131);
  s.tube({ path: [[0.4, 2.55, 0.7], [0.75, 2.75, 1.15], [1.25, 2.6, 1.2], [1.5, 2.2, 1.0]], radius: 0.075, rib: 0.05, steps: 24, seg: 8, paint: P.dark });
  s.tube({ path: [[1.3, 1.6, 0.6], [1.5, 1.2, 1.0], [1.36, 0.75, 1.2], [1.42, 0.5, 1.35]], radius: 0.06, rib: 0.04, steps: 22, seg: 8, paint: P.orange });
  s.tube({ path: [[0.5, 1.2, 1.0], [0.62, 0.8, 1.3], [0.55, 0.4, 1.32]], radius: 0.05, steps: 16, seg: 8, paint: P.dark });
  // 찢기고 남은 판 가장자리
  s.extrude({ outline: [[0.0, 0.5], [0.5, 0.62], [1.5, 0.55], [1.62, 0.1], [1.3, 0.24], [1.12, -0.05], [0.8, 0.28], [0.52, 0.16], [0.26, 0.34]], thick: 0.14, bevel: 0.025, at: [0.4, 2.42, 1.0], rot: [-34, 14, -3], paint: A.indigo, edgePaint: P.steel });
  s.extrude({ outline: [[0, 0], [0.34, 0.12], [0.62, 0.7], [0.4, 0.6], [0.3, 0.95], [0.1, 0.5]], thick: 0.12, bevel: 0.02, at: [1.12, 0.62, 0.95], rot: [6, 26, 0], paint: A.indigo, edgePaint: P.steel });

  // 성한 오른쪽 가슴: 깃처럼 겹친 판 세 장
  const plates: readonly (readonly [Vec3, Vec3, Vec3])[] = [
    [[1.95, 0.72, 2.0], [-1.1, 2.4, 0.55], [2, -15, 5]],
    [[1.6, 0.6, 1.8], [-1.02, 1.82, 0.62], [5, -15, 7]],
    [[1.2, 0.56, 1.5], [-0.86, 1.26, 0.6], [8, -15, 9]],
  ];
  plates.forEach(([size, at, rot], i) => s.box({ size, at, rot, top: [0.92, 0.7], shift: [0.04, -0.26], cut: [[-1, 0, 1, 0.62], [1, 0, 1, 0.9], [0, -1, 1, 0.86], [-1, -1, 0, 0.84]], bevel: 0.05, paint: i === 1 ? A.silver : A.indigo }));
  lightLine(s, [-1.05, 2.1, 1.44], [0, -15, 82], 1.25, 0.045);

  sym(s, (k) => {
    // 목 뒤로 높이 솟은 깃
    fin(k, [[0.8, -0.4], [0.72, 0.1], [-0.2, 0.72], [-1.7, 1.15], [-1.2, 0.3], [-0.8, -0.4]], [0.96, 2.85, -0.1], [0, 14, -40], 0.17, A.indigo);
    k.box({ size: [0.74, 0.4, 1.1], at: [0.62, 2.78, 0.0], rot: [0, 0, -14], cut: [[1, 0, 1, 0.8], [0, 1, 1, 0.8]], bevel: 0.04, paint: A.deep });
    k.box({ size: [0.6, 1.5, 1.3], at: [1.06, 0.85, -0.2], rot: [0, 0, 10], top: [1.4, 1.14], cut: [[1, -1, 0, 0.7], [1, 0, 1, 0.8], [1, 0, -1, 0.8]], bevel: 0.045, paint: A.deep, faces: [{ dir: [1, 0, 0], inset: 0.13, depth: 0.1, paint: P.dark, slats: 5 }] });
    k.drum({ radius: 0.68, height: 0.84, at: [2.0, 2.3, 0], rot: [0, 0, 90], seg: 28, paint: P.frame, cap: P.steel, dish: 0.08 });
    k.box({ size: [0.62, 0.36, 1.2], at: [1.62, 2.98, -0.1], rot: [0, 0, -14], cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.8], [0, 1, -1, 0.84]], bevel: 0.04, paint: P.frame });
  });
  s.box({ size: [2.4, 2.1, 0.8], at: [0, 1.95, -0.98], top: [0.86, 0.8], cut: [[1, 0, -1, 0.78], [-1, 0, -1, 0.78], [0, -1, -1, 0.74]], bevel: 0.055, paint: A.indigo });
  return s;
}

/** 앞으로 드리운 칼 모양의 판. */
function skirtFront(): Sink {
  const s = new Sink();
  s.lathe({ at: [0.1, 0.05, 0.16], rot: [0, 0, 90], seg: 12, paint: P.frame, profile: [[0, -0.42], [0.12, -0.42], [0.12, 0.42], [0, 0.42]] });
  s.box({ size: [0.7, 1.3, 0.22], at: [0.1, -0.7, 0.1], rot: [-10, 12, 0], bevel: 0.03, paint: P.dark });
  s.extrude({ outline: [[-0.5, 0.1], [0.62, 0.16], [0.78, -1.1], [0.42, -2.7], [0.1, -3.3], [-0.2, -2.2], [-0.52, -1.0]], thick: 0.22, bevel: 0.045, at: [0.1, -0.02, 0.36], rot: [-12, 14, 3], paint: A.indigo, edgePaint: A.silver });
  s.extrude({ outline: [[-0.22, -0.1], [0.34, -0.06], [0.4, -0.9], [0.12, -1.9], [-0.2, -0.9]], thick: 0.14, bevel: 0.03, at: [0.12, -0.05, 0.52], rot: [-12, 14, 3], paint: A.silver });
  return s;
}

/** 골반 옆에서 뒤로 흐르는 판. 분사구 자리는 여명과 같다. */
function skirtSide(): Sink {
  const s = new Sink();
  const rot: Vec3 = [0, 0, -8];
  s.box({ size: [0.4, 0.5, 0.9], at: [0.4, 0.18, -0.05], rot, cut: [[1, 1, 0, 0.8], [0, 1, 1, 0.8], [0, 1, -1, 0.8]], bevel: 0.035, paint: P.frame });
  s.box({ size: [0.56, 1.5, 1.5], at: [0.5, -0.6, -0.1], rot, top: [0.9, 0.84], cut: [[1, 0, 1, 0.78], [1, 0, -1, 0.84], [0, -1, 1, 0.76]], bevel: 0.05, paint: A.deep });
  fin(s, [[0.95, 0.5], [0.3, 0.72], [-0.9, 0.3], [-2.1, -1.4], [-3.4, -4.1], [-1.7, -2.7], [-0.1, -1.5], [0.8, -0.5]], [0.86, -0.35, 0], [0, -6, -8], 0.17, A.indigo);
  fin(s, [[0.6, 0.3], [0.0, 0.42], [-0.9, -0.3], [-2.0, -2.2], [-0.9, -1.6], [0.2, -0.8]], [1.02, -0.4, 0], [0, -6, -8], 0.12, A.silver);
  nozzle(s, [1.0, -0.5, 0.0], [0, 0, 84], 0.3, 0.3);
  for (const y of [-0.42, -1.16]) nozzle(s, [0.6, y, -1.0], [76, 0, 4], 0.28, 0.46);
  return s;
}

/** 옷자락처럼 끌리는 긴 판. 끝이 해졌다. */
function tail(): Sink {
  const s = new Sink();
  s.box({ size: [0.46, 0.7, 0.56], at: [0.1, -0.2, 0], cut: [[1, -1, 0, 0.84]], bevel: 0.04, paint: P.frame });
  fin(s, [[0.3, 0], [0.42, -2.4], [0.2, -5.0], [-0.1, -6.6], [-0.3, -6.1], [-0.52, -8.4], [-0.86, -6.4], [-1.0, -7.3], [-1.02, -4.4], [-0.72, -1.8], [-0.34, 0]], [0.34, -0.2, 0], [0, -16, 5], 0.13, A.indigo);
  fin(s, [[0.18, 0], [0.24, -1.8], [0.02, -3.9], [-0.34, -5.2], [-0.52, -3.4], [-0.4, -1.4], [-0.16, 0]], [0.48, -0.3, 0], [0, -16, 5], 0.1, A.silver);
  lightLine(s, [0.56, -2.3, -0.1], [2, 74, 5], 1.6, 0.04);
  return s;
}

/** 발끝이 칼처럼 모이는 발. 거의 땅을 딛지 않는다. */
function foot(): Sink {
  const s = new Sink();
  s.drum({ radius: 0.44, height: 0.98, rot: [0, 0, 90], seg: 20, paint: P.frame, cap: P.steel, dish: 0.05 });
  s.box({ size: [1.0, 0.8, 1.5], at: [0, -0.52, 0], top: [0.7, 0.76], bevel: 0.05, paint: A.deep });
  s.box({ size: [0.96, 0.8, 2.5], at: [0, -0.5, 1.2], rot: [7, 0, 0], top: [0.5, 0.42], shift: [0, -0.7], cut: [[1, 0, 1, 0.5], [-1, 0, 1, 0.5], [0, -1, 1, 0.8]], bevel: 0.05, paint: A.indigo });
  s.box({ size: [0.34, 0.34, 1.7], at: [0, -0.84, 2.3], rot: [3, 0, 0], top: [0.5, 0.6], shift: [0, -0.2], cut: [[1, 0, 1, 0.4], [-1, 0, 1, 0.4]], bevel: 0.035, paint: A.silver });
  sym(s, (k) => fin(k, [[0.8, -0.3], [0.4, 0.2], [-0.8, 0.8], [-2.0, 1.0], [-1.1, 0.0], [-0.5, -0.4]], [0.56, -0.5, -0.1], [0, -5, 9], 0.12, A.silver));
  s.box({ size: [0.36, 0.5, 1.5], at: [0, -0.68, -1.1], rot: [-14, 0, 0], top: [0.7, 0.6], shift: [0, 0.16], cut: [[1, 0, -1, 0.6], [-1, 0, -1, 0.6]], bevel: 0.04, paint: P.steel });
  s.box({ size: [0.9, 0.14, 2.6], at: [0, -1.0, 0.4], cut: [[1, 0, 1, 0.6], [-1, 0, 1, 0.6], [1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.03, paint: P.dark });
  return s;
}

/** 부러진 왼 날개. 판은 뿌리만 남고 뼈대가 드러났다. */
function brokenWing(): Sink {
  const s = new Sink();
  s.box({ size: [0.55, 1.1, 0.74], at: [0.25, 0.35, 0], cut: [[1, 1, 0, 0.84], [0, 1, -1, 0.84], [0, 1, 1, 0.84]], bevel: 0.04, paint: P.frame });
  s.drum({ radius: 0.48, height: 1.0, at: [0.55, 0.3, 0], rot: [0, 0, 90], seg: 24, paint: P.frame, cap: P.steel, dish: 0.08 });
  s.box({ size: [0.5, 4.3, 0.66], at: [0.62, 2.6, -0.1], bevel: 0.04, paint: P.dark });
  greeble(s, [0.88, 3.2, -0.05], [0, 90, 0], 0.56, 2.4, 20, 149);
  s.box({ size: [0.78, 1.9, 1.1], at: [0.62, 2.1, -0.02], top: [0.86, 0.8], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76], [1, 0, -1, 0.76], [-1, 0, -1, 0.76]], bevel: 0.05, paint: A.indigo });
  fin(s, [[0.55, 1.2], [0.6, 2.9], [0.28, 3.5], [0.12, 2.9], [-0.1, 4.3], [-0.34, 3.2], [-0.52, 3.6], [-0.5, 2.4], [-0.2, 1.1]], [1.06, 0, -0.05], [0, 0, -4], 0.15, A.silver);
  fin(s, [[0.1, 0.8], [0.0, 1.9], [-0.42, 2.7], [-0.7, 2.2], [-1.3, 2.9], [-1.1, 1.6], [-0.5, 0.7]], [1.36, 0, -0.45], [0, 0, -12], 0.11, A.indigo);
  s.tube({ path: [[0.7, 4.6, -0.1], [0.95, 5.0, -0.2], [1.3, 4.9, -0.5], [1.45, 4.3, -0.7]], radius: 0.06, rib: 0.04, steps: 22, seg: 8, paint: P.orange });
  s.tube({ path: [[0.55, 4.6, 0], [0.4, 5.3, 0.1], [0.65, 5.8, -0.1]], radius: 0.045, steps: 16, seg: 8, paint: P.steel });
  bolts(s, [[0.9, 1.5, 0.52], [0.9, 2.7, 0.5]], [90, 0, 0], 0.06);
  for (const [y, r] of [[2.2, 0.5], [4.1, 0.4]] as const) {
    s.box({ size: [r * 1.6, r * 2.4, 0.5], at: [0.62, y, -0.84], cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.04, paint: P.frame });
    nozzle(s, [0.62, y, -1.0], [80, 0, 0], r, r * 1.6);
  }
  return s;
}

const revive = (sink: Sink): BufferGeometry => repaint(sink.toGeometry(), REVIVED);

export function afterParts(): PartSet {
  // 뼈대가 같으니 남의 눈에 띄지 않는 자리는 여명과 같은 틀을 쓴다
  const kin = heroParts();
  const same = (['waist', 'hips', 'pack', 'skirtB', 'armL', 'armR', 'handL', 'handR', 'thighL', 'thighR'] as const).map((bone) => [bone, repaint(kin[bone]!, REVIVED)] as const);
  const out: PartSet = { ...Object.fromEntries(same), head: revive(head()), chest: revive(chest()) };
  const pairs = { fore: afterForeArm(), pauldron: afterPauldron(), shin: afterShin(), foot: foot(), skirtF: skirtFront(), skirtS: skirtSide(), tail: tail() };
  for (const [name, sink] of Object.entries(pairs) as [keyof typeof pairs, Sink][]) {
    out[`${name}L`] = revive(sink);
    out[`${name}R`] = revive(sink.mirrored());
  }
  out.wingL = revive(brokenWing());
  out.wingR = revive(afterWing().mirrored());
  return out;
}

export const afterSword = (): BufferGeometry => revive(afterBlade());
