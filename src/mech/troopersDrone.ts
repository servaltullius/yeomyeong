// 떠도는 구체. 눈금 고리 둘 한가운데에 외눈이 박힌 관측기다.
import { arc } from '../geo/shell';
import { Sink, type Paint } from '../geo/solid';
import { DEG, Frame } from './brass';
import { sym } from './plates';
import { bow, EYE, HOT, mouth, pipe, swell, tick, TR, type Flat } from './troopersKit';

/** 매끈한 고리. 축은 +y다. */
function hoop(f: Frame, r: number, inner: number, thick: number, paint: Paint, edge: Paint): void {
  const h = thick / 2;
  f.lathe([0, 0, 0], [[inner, h], [inner, -h], [r, -h], [r, h], [inner, h]], paint, { seg: 36, paints: { 2: edge } });
}

export function drone(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const on = (r: number, a: number): Flat => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];
  // 판 사이로 보이는 속
  f.lathe([0, 0, 0], [on(1.45, 88), on(1.24, 84), on(1.24, 74), on(1.2, 46), [0, 0.8]], TR.dark, { rot: [90, 0, 0], seg: 24 });
  // 뒤를 감싼 사발. 앞의 두 판을 덮는다
  swell(f, [0, 0, 0], [158, 130, 104, 84].map((a) => on(1.48, a)), TR.shell, { rot: [90, 0, 0] });
  f.lathe([0, 0, 0], [on(1.47, 86), on(1.56, 84), on(1.56, 76), on(1.3, 77)], TR.trim, { rot: [90, 0, 0], seg: 24 });
  // 눈을 위아래로 문 앞판 둘. 위가 크고 깊이 내려온다
  const lid = (from: number, to: number, r: number, near: number): void => void f.shell({
    rot: [90, 0, 0], thick: 0.13, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.045, bend: 17,
    stations: [80, 62, near].map((a) => ({ y: Math.cos(a * DEG) * r, ring: arc(from, to, Math.sin(a * DEG) * r, Math.sin(a * DEG) * r, { n: 7 }) })),
  });
  lid(82, 278, 1.38, 33);
  lid(-70, 70, 1.34, 38);
  // 눈: 두꺼운 테를 두른 깊은 통 속에 날 여섯이 렌즈를 죈다
  f.lathe([0, 0, 0], [[0.62, 0.98], [0.64, 1.34], [0.74, 1.4], [0.76, 1.52], [0.66, 1.6], [0.56, 1.22], [0, 1.18]], TR.cast, { rot: [90, 0, 0], seg: 22, paints: { 1: TR.trim, 2: TR.trim, 3: TR.trim, 4: TR.dark, 5: TR.dark } });
  f.lathe([0, 0, 0], [[0.36, 1.2], [0.24, 1.32], [0, 1.37]], EYE, { rot: [90, 0, 0], seg: 12 });
  for (let i = 0; i < 6; i++) f.extrude([[-0.34, 0.57], [0.26, 0.59], [0.2, 0.3], [-0.12, 0.27]], 0.04, [0, 0, 1.31], i % 2 ? TR.iron : TR.cast, { rot: [0, 0, i * 60], bevel: 0 });
  // 눈통을 아래에서 안은 굽은 포가. 두 총열이 양 끝에 물렸다
  f.extrude([...bow(112, 248, 1.12, 10), ...bow(248, 112, 0.78, 10)], 0.4, [0, 0, 1.12], TR.shell, { edgePaint: TR.shell, bevel: 0.05 });
  sym(s, (k) => {
    mouth(k, [0.7, -0.75, 1.5], 0.17, 0.5, { seg: 10, deep: 0.22, neck: 0.86 });
    // 눈금판이 도는 축
    k.lathe([0, 0, 0], [[0.3, 1.3], [0.3, 1.6], [0.11, 1.64], [0.11, 1.98], [0.2, 2.02], [0.2, 2.32], [0, 2.36]], TR.cast, { rot: [0, 0, -90], seg: 7, paints: { 2: TR.rod } });
  });
  // 뒤: 벌어진 노즐과, 고리의 무게를 맞추는 추
  f.lathe([0, 0, 0], [[0.66, 1.26], [0.46, 1.5], [0.5, 1.72], [0.7, 2.08], [0.64, 2.16], [0.44, 1.7], [0, 1.64]], TR.cast, { rot: [-90, 0, 0], seg: 14, paints: { 1: TR.trim, 2: TR.shell, 3: TR.trim, 4: TR.dark, 5: HOT } });
  pipe(f, [[0, -0.95, -1.05], [0, -1.36, -1.6], [0, -1.42, -2.2]], 0.09, TR.iron, 5, 6);
  f.lathe([0, -1.42, -2.1], [[0.1, 0], [0.28, 0.1], [0.32, 0.4], [0.2, 0.56], [0, 1.0]], TR.cast, { rot: [-92, 0, 0], seg: 10, paints: { 3: TR.trim } });
  // 얼굴을 두른 눈금판. 눈과 나란히 앞을 봐서 정면에서는 둥근 자로 보인다
  const dial = new Frame(s, [0, 0, 0], [-9, 8, 0]);
  hoop(dial.sub([0, 0, 0], [90, 0, 0]), 2.3, 2.02, 0.16, TR.cast, TR.trim);
  for (const face of [1, -1]) for (let i = 0; i < 40; i++) {
    // 뒤에는 긴 눈금만 새긴다
    if (face < 0 && i % 5) continue;
    const [a, long] = [i * 9 * DEG, i % 5 ? 0.09 : 0.2], r = 2.06 + long / 2;
    tick(dial, [Math.sin(a) * r, Math.cos(a) * r, face * 0.085], [0, face > 0 ? 0 : 180, (-face * a) / DEG], i % 5 ? 0.035 : 0.07, long, TR.trim);
  }
  // 바깥 고리. 눈금판의 비스듬한 지름을 축으로 돈다. 앞은 눈보다 높이 들리고, 낮은 뒤쪽은 두꺼워져 무게가 된다
  const axis = dial.sub([0, 0, 0], [0, 0, 22]);
  for (const k of [1, -1]) axis.lathe([0, 0, 0], [[0.14, 2.24], [0.14, 2.44], [0.08, 2.48], [0.08, 2.86]], TR.trim, { rot: [0, 0, -90 * k], seg: 8, paints: { 2: TR.rod } });
  const outer = axis.sub([0, 0, 0], [-26, 0, 0]);
  hoop(outer, 3.0, 2.82, 0.17, TR.shell, TR.trim);
  const moon = (r: number, deep: number): Flat[] => Array.from({ length: 12 }, (_, i) => on(r + deep * Math.sin((i / 11) * Math.PI), 104 + i * 13.9));
  outer.extrude([...moon(2.98, 0.2), ...moon(2.84, -0.16).reverse()], 0.36, [0, 0, 0], TR.shell, { rot: [90, 0, 0], edgePaint: TR.trim, bevel: 0.04 });
  for (const [from, n] of [[-50, 4], [153, 6]] as const) for (let i = 0; i < n; i++) {
    const a = from + i * 11;
    outer.sub([0, 0, 0], [0, a, 0]).extrude([[-0.18, 0], [0.18, 0], [0.1, 0.24], [-0.1, 0.24]], 0.2, [0, 0, from < 0 ? 2.96 : 3.12], TR.shell, { rot: [90, 0, 0], bevel: 0 });
  }
  // 고리를 돌리는 분사구 둘. 서로 반대로 뿜는다
  for (const k of [1, -1]) outer.sub([0, 0, 0], [0, 38, 0]).sub([2.9 * k, 0, 0], [90 * k, 0, 0]).lathe([0, 0, 0], [[0, -0.3], [0.2, -0.2], [0.2, 0.16], [0.28, 0.4], [0.18, 0.4], [0, 0.2]], TR.cast, { seg: 8, paints: { 3: TR.trim, 4: HOT } });
  return s;
}
