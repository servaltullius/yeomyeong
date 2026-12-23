// 묵언 계열. 쓰러진 두 번째 황동 신에게서 뜯어 와 여명의 뼈대에 덧댄 부품이다.
// 그을린 청동은 남의 몸이고, 번쩍이는 황동 고리와 굵은 못은 붙들어 매느라 새로 박은 것이다. 증기 구멍의 자리는 여명 것을 그대로 쓴다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, BR, DEG, Frame } from './brass';
import { FOE } from './paints';

type Point = readonly [number, number];
type Cut = readonly [number, number, number, number];

/** 세로 모서리 넷을 깎아 위에서 보면 팔각이 되게 한다. */
const post = (t = 0.78): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞뒤로 누운 팔각. */
const dial = (t = 0.72): Cut[] => [[1, 1, 0, t], [-1, 1, 0, t], [1, -1, 0, t], [-1, -1, 0, t]];

// ---- 붙들어 맨 자리. 새 황동은 여기에만 쓴다 ----

/** 네모난 덧쇠를 받치고 박은 굵은 못. 겉이 +z를 본다. */
function spike(f: Frame, at: Vec3, r = 0.13, rot: Vec3 = [0, 0, 0]): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  g.lathe([0, 0, 0], [[r * 1.5, -0.03], [r * 1.5, r * 0.34], [r, r * 0.42], [r, r * 1.05], [r * 0.6, r * 1.4], [0, r * 1.45]], BR.gold, { rot: [90, 0, 0], seg: 6, paints: { 0: BR.bronze, 1: BR.bronze } });
}

/** 새로 두른 팔각 고리. 두 쪽을 맞대고, turn(도)이 보는 쪽의 귀를 굵은 못 하나로 조였다. */
function clasp(f: Frame, at: Vec3, [w, h, d]: Vec3, turn = 0): void {
  f.box([w, h, d], at, BR.brass, { cut: post(0.8), bevel: 0.06 });
  for (const k of [-1, 1]) f.box([w * 1.05, h * 0.26, d * 1.05], [at[0], at[1] + k * h * 0.42, at[2]], BR.gold, { cut: post(0.8), bevel: 0.03 });
  const g = new Frame(f.s, f.at(at), f.rot([0, turn, 0]));
  const z = (Math.abs(Math.sin(turn * DEG)) > 0.5 ? w : d) / 2;
  for (const x of [-0.15, 0.15]) g.box([0.17, h * 1.15, 0.4], [x, 0, z + 0.12], BR.brass, { cut: [[0, 1, 1, 0.8], [0, -1, 1, 0.8]], bevel: 0.035 });
  g.lathe([0, 0, z + 0.17], [[0, -0.42], [0.1, -0.4], [0.13, -0.34], [0.13, -0.23], [0.07, -0.22], [0.07, 0.22], [0.13, 0.23], [0.13, 0.34], [0.1, 0.4], [0, 0.42]], BR.gold, { rot: [0, 0, 90], seg: 6 });
}

// ---- 뜯어 온 몸 ----

/** 톱니 원판. 축이 +z다. lost에 적은 톱니는 빠졌고, snapped에 적은 톱니는 반만 남았다. */
function cog(f: Frame, z: number, r: number, thick: number, count: number, tall: number, paint: Paint, edge: Paint, lost: readonly number[] = [], snapped: readonly number[] = []): void {
  const out: Point[] = [];
  const put = (deg: number, k: number): void => void out.push([Math.sin(deg * DEG) * k, Math.cos(deg * DEG) * k]);
  const step = 360 / count;
  for (let i = 0; i < count; i++) {
    const a = i * step;
    put(a, r);
    if (!lost.includes(i)) {
      put(a + step * 0.1, r + (snapped.includes(i) ? tall * 0.6 : tall));
      put(a + step * 0.46, r + (snapped.includes(i) ? tall * 0.2 : tall));
    }
    put(a + step * 0.56, r);
  }
  f.extrude(out, thick, [0, 0, z], paint, { bevel: Math.min(thick * 0.18, 0.07), edgePaint: edge });
}

/** 화구. 두꺼운 팔각 틀이 깊이 꺼지고, 굵은 살 뒤로 불빛이 샌다. 겉이 +z를 본다. */
function grate(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, bars: number, deep = 0.4): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const rim = Math.min(w * 0.17, h * 0.17, 0.11);
  g.box([w, h, deep], [0, 0, 0], AK.plate, { cut: dial(0.8), bevel: 0.05, omit: [0, 0, -1], faces: [{ dir: [0, 0, 1], inset: rim, depth: 0.13, paint: AK.scorch, then: { inset: rim * 0.4, depth: 0.03, paint: AK.ember } }] });
  for (let i = 0; i < bars; i++) g.box([0.11, h - rim * 1.6, 0.13], [((i + 1) / (bars + 1) - 0.5) * (w - rim * 2), 0, deep * 0.42], AK.bone, { bevel: 0.025 });
}

/** 부러진 갈비. +y로 from에서 to까지 뻗고 +x 쪽으로 배가 부르다. 끝은 비스듬히 꺾여 나갔고, 등줄기가 한 겹 솟았다. */
function rib(f: Frame, [from, to]: Point, [w0, w1]: Point, belly: number, [t0, t1]: Point): void {
  const long = to - from;
  const at = (t: number, k: number): Point => [4 * t * (1 - t) * belly + (k * (w0 + (w1 - w0) * t)) / 2, from + long * t];
  const line = (a: number, b: number, k: number): Point[] => Array.from({ length: 7 }, (_, i) => at(a + ((b - a) * i) / 6, k));
  const slim = (more: number) => (_: number, y: number): number => t0 + ((t1 - t0) * (y - from)) / long + more;
  const here = { at: f.at([0, 0, 0]), rot: f.rot() };
  const u = w1 / long;
  f.s.extrude({ ...here, outline: [...line(0, 1, 1), at(1 - u * 0.36, 0.3), at(1 - u * 0.3, -0.12), ...line(1 - u * 0.8, 0, -1)], thick: slim(0), paint: AK.shell, bevel: 0.1 });
  f.s.extrude({ ...here, outline: [...line(0.1, 0.84, 0.38), ...line(0.84, 0.1, -0.38)], thick: slim(0.16), paint: AK.bone, bevel: 0.06 });
}

/** 넓은 고리의 한 토막. 겉이 +z이고, 각도는 위가 0, 오른쪽이 90이다. */
function hoop(f: Frame, [r0, r1]: Point, [from, to]: Point, high: number, paint: Paint): void {
  const n = Math.round((to - from) / 12);
  const run = (a: number, b: number, r: number): Point[] => Array.from({ length: n + 1 }, (_, i) => {
    const t = (a + ((b - a) * i) / n) * DEG;
    return [Math.sin(t) * r, Math.cos(t) * r];
  });
  f.extrude([...run(from, to, r1), ...run(to, from, r0)], high, [0, 0, 0], paint, { bevel: 0.07 });
}

/** 분사 관. 입은 -y를 보고, 속이 붉게 달아 있다. */
function vent(f: Frame, at: Vec3, rot: Vec3, r: number, len: number, seg = 16): void {
  f.lathe(at, [[0, -len * 0.3], [r * 0.6, -len * 0.3], [r * 0.84, -len], [r * 1.04, -len], [r * 1.04, -len * 0.78], [r * 0.88, -len * 0.7], [r * 0.88, -len * 0.4], [r * 1.0, -len * 0.34], [r * 1.0, -len * 0.12], [r * 0.7, 0], [r * 0.7, len * 0.3]], AK.shell, {
    rot, seg, paints: { 0: AK.ember, 1: AK.scorch, 2: AK.edge, 3: AK.bone, 4: AK.plate, 5: AK.iron, 6: AK.bone, 7: AK.bone },
  });
}

/** 굴대가 드나드는 통. 통은 a에서 b 쪽으로 share만큼이고, 나머지는 닳아 번들거리는 막대다. */
function ram(f: Frame, at: Vec3, rot: Vec3, long: number, r: number, share = 0.55): void {
  const y = long * share;
  f.lathe(at, [[0, 0], [r * 0.8, 0], [r, r * 0.3], [r, y * 0.62], [r * 1.2, y * 0.64], [r * 1.2, y * 0.74], [r, y * 0.76], [r, y - r * 0.3], [r * 1.16, y - r * 0.2], [r * 1.16, y], [r * 0.56, y], [r * 0.56, long], [0, long]], AK.iron, {
    rot, seg: 14, paints: { 1: AK.plate, 3: AK.bone, 4: AK.bone, 5: AK.bone, 7: AK.bone, 8: AK.bone, 9: AK.scorch, 10: FOE.steel },
  });
}

/** 기울여 얹은 이 빠진 톱니 원반과, 그 위로 솟은 팔각 단. 처마 밑으로 두꺼운 판이 늘어져 팔을 덮는다. */
export function mutePauldron(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 어깨에 씌운 새 안장과, 원반을 받치는 바람 상자
  f.box([1.7, 1.5, 1.9], [0.4, -0.2, 0], AK.scorch, { cut: post(0.8), bevel: 0.05 });
  clasp(f, [0.42, -0.62, 0], [2.0, 0.44, 2.16], 90);
  f.box([2.2, 0.9, 2.5], [0.74, 0.32, 0], AK.plate, { cut: post(0.82), bevel: 0.08 });
  f.box([1.9, 0.6, 2.1], [0.86, 0.98, 0], AK.scorch, { cut: post(0.82), bevel: 0.05 });
  // 앞뒤와 바깥의 분사구는 살을 댄 긴 틈이다
  for (const z of [1, -1]) grate(f, [0.73, 0.28, z * 1.28], [0, z > 0 ? 0 : 180, 0], 1.4, 0.56, 3, 0.36);
  grate(f, [1.86, 0.72, 0], [0, 90, 0], 1.5, 0.54, 3, 0.36);

  // 원반. 바깥으로 기울어 누워, 앞에서도 층진 윗면이 보인다
  const lean = new Frame(s, [0.92, 1.66, 0], [5, 0, -24]);
  const d = new Frame(s, lean.at([0, 0, 0]), lean.rot([-90, 0, 0]));
  lean.box([2.7, 0.5, 2.7], [0, -0.5, 0], AK.plate, { cut: post(0.72), bevel: 0.07 });
  cog(d, 0, 1.94, 0.6, 14, 0.36, AK.plate, AK.bone, [3, 4], [9]);
  // 신전 지붕처럼 물러나는 단. 바깥쪽 앞 귀퉁이가 깨져 나갔다
  lean.box([3.3, 0.16, 3.3], [0, 0.36, 0], AK.bone, { cut: post(0.72), bevel: 0.05 });
  lean.box([3.1, 0.46, 3.1], [0, 0.58, 0], AK.shell, { top: [0.94, 0.94], cut: [...post(0.72), [0.62, 0.5, 1, 0.74]], bevel: 0.09 });
  lean.box([2.2, 0.42, 2.2], [0, 0.96, 0], AK.shell, { top: [0.92, 0.92], cut: post(0.72), bevel: 0.09 });
  // 원반을 꿰뚫어 어깨에 박은 새 축
  lean.box([1.24, 0.3, 1.24], [0, 1.24, 0], BR.brass, { cut: post(0.74), bevel: 0.06 });
  lean.lathe([0, 1.36, 0], [[0.44, 0], [0.44, 0.2], [0.36, 0.28], [0.2, 0.3], [0.2, 0.42], [0, 0.5]], BR.gold, { seg: 6 });

  // 처마 밑의 판. [자리(도), 길이, 너비]. 하나는 부러져 짧다
  for (const [a, long, wide] of [[38, 1.55, 1.16], [90, 2.05, 1.3], [142, 1.0, 1.16]] as const) {
    const [x, z] = [Math.sin(a * DEG), Math.cos(a * DEG)];
    const k = new Frame(s, [0.62 + x * 1.62, 0.42, z * 1.5], [-9, a, 0]);
    const w = wide / 2;
    const snapped = long < 1.2;
    const foot: readonly Point[] = snapped ? [[-w * 0.86, -long * 0.72], [-w * 0.3, -long * 1.02], [w * 0.1, -long * 0.84], [w * 0.88, -long * 1.12]] : [[-w * 0.84, -long + 0.3], [-w * 0.44, -long], [w * 0.44, -long], [w * 0.84, -long + 0.3]];
    k.extrude([[-w, 0], ...foot, [w, 0]], 0.42, [0, 0, 0], AK.shell, { bevel: 0.08 });
    if (!snapped) {
      k.box([wide * 0.6, long * 0.62, 0.2], [0, -long * 0.5, 0.2], FOE.rust, { cut: dial(0.84), bevel: 0.05 });
      k.box([wide * 0.28, long * 0.4, 0.18], [0, -long * 0.5, 0.29], AK.bone, { cut: dial(0.84), bevel: 0.05 });
    }
    // 판을 매단 새 황동 띠
    k.box([wide * 1.06, 0.3, 0.6], [0, -0.1, 0], BR.brass, { cut: [[1, 0, 1, 0.88], [-1, 0, 1, 0.88]], bevel: 0.05 });
    for (const u of [-0.32, 0.32]) spike(k, [u * wide, -0.1, 0.3], 0.11);
  }
  return s;
}

/** 화덕 같은 앞팔. 주물 청동 토막을 어긋나게 네 줄 쌓아 손목으로 갈수록 내쌓았고, 뒤로 굴대 둘이 드러난다. */
export function muteForeArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 팔꿈치는 여명의 축이다
  f.lathe([0, 0, 0], [[0, -0.66], [0.6, -0.66], [0.6, 0.66], [0, 0.66]], BR.iron, { rot: [0, 0, 90], seg: 22 });
  for (const k of [-1, 1]) {
    f.gear([k * 0.62, 0, 0], 0.76, 0.46, 0.28, BR.bronze, 12, [0, 90, 0], BR.gold);
    f.lathe([k * 0.62, 0, 0], [[0.42, 0], [0.42, 0.16], [0.26, 0.22], [0.26, 0.3], [0, 0.32]], BR.gold, { rot: [0, 0, k * -90], seg: 6 });
  }
  f.lathe([0, 0, 0], [[0.5, -3.0], [0.5, -0.4]], BR.iron, { seg: 16 });
  const x = -0.1;
  clasp(f, [x, -0.74, 0], [1.46, 0.4, 1.5], -90);

  // 화덕의 몸. 줄마다 토막 넷이 불거지고, 다음 줄은 반 칸 어긋난다
  const rows: readonly Point[] = [[-1.15, 0.75], [-1.56, 0.82], [-1.97, 0.89], [-2.38, 0.96]];
  rows.forEach(([y, r], row) => {
    f.box([r * 2, 0.4, r * 2], [x, y, 0], AK.plate, { cut: post(Math.SQRT1_2), bevel: 0.05 });
    for (let i = 0; i < 4; i++) {
      const a = i * 90 + (row % 2) * 45;
      new Frame(s, [x, y, 0], [0, a, 0]).box([r * 0.84, 0.42, 0.34], [0, 0, r - 0.1], AK.shell, { bevel: 0.07, omit: [0, 0, -1] });
    }
  });
  // 앞에 난 화구. 층진 이맛돌과 턱이 물고 있다
  const k = new Frame(s, [x, -1.74, 0.92], [-9, 0, 0]);
  grate(k, [0, 0, 0.04], [0, 0, 0], 0.98, 1.0, 3, 0.44);
  k.box([1.16, 0.22, 0.5], [0, 0.54, 0.02], AK.shell, { cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]], bevel: 0.06 });
  k.box([1.24, 0.2, 0.6], [0, -0.54, 0.04], AK.bone, { bevel: 0.05 });

  // 손목을 새로 묶은 고리
  f.box([2.02, 0.22, 2.06], [x, -2.7, 0], AK.bone, { cut: post(0.76), bevel: 0.05 });
  f.box([1.56, 0.3, 1.6], [x, -2.87, 0], BR.gold, { cut: post(0.78), bevel: 0.05 });

  // 뒤로 드러난 굴대 둘. 위는 황동 멍에가, 아래는 손목의 턱이 문다
  for (const u of [-0.47, 0.27]) ram(f, [u, 0.3, -1.2], [180, 0, 0], 2.9, 0.29, 0.54);
  f.box([1.5, 0.36, 0.9], [x, -0.74, -1.02], BR.brass, { cut: [[1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.06 });
  for (const u of [-0.47, 0.27]) spike(f, [u, -0.74, -1.47], 0.12, [0, 180, 0]);
  f.box([1.46, 0.42, 0.8], [x, -2.62, -1.1], AK.shell, { cut: [[1, 0, -1, 0.84], [-1, 0, -1, 0.84]], bevel: 0.07 });
  return s;
}

/** 층층이 벌어지는 지구라트 다리. 바깥의 두 귀퉁이에는 땅에 박는 말뚝이 기대섰다. */
export function muteShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 무릎은 여명의 축이고, 무릎받이만 남의 것이다
  f.lathe([0, 0, 0], [[0, -0.75], [0.7, -0.75], [0.7, 0.75], [0, 0.75]], BR.iron, { rot: [0, 0, 90], seg: 22 });
  for (const k of [-1, 1]) {
    f.gear([k * 0.72, 0, 0], 0.86, 0.5, 0.32, BR.bronze, 14, [0, 90, 0], BR.gold);
    f.lathe([k * 0.72, 0, 0], [[0.46, 0], [0.46, 0.18], [0.3, 0.24], [0.3, 0.34], [0, 0.36]], BR.gold, { rot: [0, 0, k * -90], seg: 6 });
  }
  f.lathe([0, 0, 0], [[0.6, -4.5], [0.6, -0.4]], BR.iron, { seg: 16 });
  const n = new Frame(s, [0, 0.12, 0.96], [-8, 0, 0]);
  n.box([1.36, 1.6, 0.46], [0, 0, 0], AK.shell, { cut: dial(0.76), bevel: 0.09 });
  n.box([0.92, 1.16, 0.24], [0, 0, 0.22], AK.plate, { cut: dial(0.76), bevel: 0.05 });
  n.box([0.5, 0.74, 0.24], [0, 0, 0.32], AK.bone, { cut: dial(0.76), bevel: 0.06 });
  for (const v of [0.6, -0.6]) spike(n, [0, v, 0.25], 0.1);
  clasp(f, [0, -0.98, -0.02], [1.6, 0.42, 1.62], 180);

  // 세 층. 아래로 갈수록 높고 넓다. 넓은 면은 비워 둔다
  for (const [top, h, w] of [[-1.18, 0.78, 1.86], [-1.94, 0.92, 2.3], [-2.84, 1.16, 2.74]] as const) {
    f.box([w, h, w], [0, top - h / 2, 0], AK.shell, { top: [0.86, 0.86], cut: post(0.78), bevel: 0.1 });
    f.box([w * 1.0, 0.13, w * 1.0], [0, top - h + 0.03, 0], AK.bone, { cut: post(0.78), bevel: 0.04 });
  }
  f.box([2.9, 0.26, 2.9], [0, -4.1, 0], AK.plate, { cut: post(0.78), bevel: 0.07 });
  // 앞의 기둥. 층을 꿰뚫고 내려오며, 깊은 홈 속이 달아 있다
  const p = new Frame(s, [0, -2.58, 1.12], [-12, 0, 0]);
  p.box([1.0, 2.7, 0.44], [0, 0, 0], AK.plate, { top: [0.78, 1], cut: [[1, 1, 0, 0.88], [-1, 1, 0, 0.88]], bevel: 0.07 });
  p.box([0.6, 1.9, 0.1], [0, -0.1, 0.2], AK.ember, { top: [0.8, 1], bevel: 0 });
  for (const u of [-1, 0, 1]) p.box([0.23, u ? 1.86 : 2.3, u ? 0.2 : 0.28], [u * 0.275, u ? -0.12 : 0, 0.25], AK.bone, { rot: [0, 0, u * 1.6], cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.035 });
  // 바깥 귀퉁이의 말뚝 둘. 층의 비탈을 따라 기대서고, 새 황동 굴레가 붙든다
  for (const side of [1, -1]) {
    const q = new Frame(s, [1.04, -1.42, side * 0.8], [side * -9, 0, 12]);
    q.box([0.56, 0.24, 0.8], [0, 0.4, 0], AK.bone, { cut: post(0.84), bevel: 0.05 });
    q.box([0.72, 0.5, 1.0], [0, 0.08, 0], AK.shell, { cut: post(0.84), bevel: 0.07 });
    q.box([0.44, 2.3, 0.72], [0, -1.2, 0], AK.iron, { cut: [[1, 0, 1, 0.86], [1, 0, -1, 0.86]], bevel: 0.05 });
    // 끝은 끌처럼 납작하다
    q.box([0.62, 1.16, 0.9], [0, -2.76, 0], AK.plate, { rot: [180, 0, 0], top: [0.3, 0.74], cut: post(0.86), bevel: 0.07 });
    q.box([0.76, 0.46, 1.0], [-0.04, -1.36, 0], BR.brass, { cut: post(0.84), bevel: 0.06 });
    for (const u of [-0.24, 0.24]) spike(q, [0.34, -1.36, u], 0.12, [0, 90, 0]);
  }
  // 종아리의 분사 관
  for (const side of [-1, 1]) {
    vent(f, [side * 0.46, -3.02, -1.04], [36, 0, 0], 0.46, 0.72, 12);
    f.tube([[side * 0.46, -1.1, -0.86], [side * 0.46, -1.7, -1.24], [side * 0.46, -2.5, -1.34], [side * 0.46, -3.0, -1.08]], 0.19, AK.iron, { steps: 7, seg: 8 });
  }
  return s;
}

/** 선 자세에서 날개뼈가 가 있는 자리와 각도(가슴 기준). 등의 부품은 가슴 좌표로 그려 이 자리에 맞춰 옮긴다. */
const REST = new Frame(new Sink(), [0.95, 2.5, -1.9], [-34, 0, -38]);
/** 등에 진 붉은 증기로. 후광이 있던 자리에 굴뚝이 등뼈처럼 서고, 뜯어 온 갈비가 거기서 부채처럼 뻗는다. */
export function muteWing(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const c = new Frame(s, REST.back([0, 0, 0]), REST.undo([0, 0, 0]));
  // 날개뼈의 쇠 축과, 거기에 새로 물린 황동 고리
  f.lathe([0.2, 0.1, 0], [[0, -0.62], [0.42, -0.62], [0.5, -0.52], [0.5, 0.52], [0.42, 0.62], [0, 0.62]], BR.iron, { rot: [0, 0, 90], seg: 14 });
  clasp(f, [0.6, 0.62, -0.05], [1.6, 0.5, 1.5], 180);

  // 화로. 층층이 좁아지는 팔각 탑이 바깥으로 누웠다. 분사 관이 층마다 하나씩 뒤로 난다
  const b = new Frame(s, [0.62, 0, -0.05]);
  for (const [y0, y1, w] of [[0.9, 3.0, 1.96], [3.12, 4.62, 1.6]] as const) {
    b.box([w, y1 - y0, w], [0, (y0 + y1) / 2, 0], AK.shell, { top: [0.92, 0.92], cut: post(0.74), bevel: 0.1 });
    b.box([w * 1.04, 0.2, w * 1.04], [0, y0 + 0.06, 0], AK.bone, { cut: post(0.74), bevel: 0.05 });
  }
  b.box([1.1, 0.2, 1.1], [0, 4.68, 0], AK.plate, { cut: post(0.74), bevel: 0.04 });
  b.box([1.28, 0.5, 1.28], [0, 4.98, 0], AK.shell, { top: [1.16, 1.16], cut: post(0.74), bevel: 0.08, faces: [{ dir: [0, 1, 0], inset: 0.18, depth: 0.4, paint: AK.scorch, then: { inset: 0.24, depth: 0.04, paint: AK.ember } }] });
  grate(b, [0.96, 1.98, 0], [0, 90, 0], 0.96, 1.2, 3);
  grate(b, [0.8, 3.92, 0], [0, 90, 0], 0.8, 0.86, 2);
  for (const [y, r] of [[2.2, 0.55], [4.1, 0.44]] as const) {
    f.box([r * 2.5, r * 2.5, 0.5], [0.62, y, -0.8], AK.plate, { cut: dial(0.76), bevel: 0.07, omit: [0, 0, 1] });
    vent(f, [0.62, y, -0.86], [80, 0, 0], r, 0.62);
  }

  // 굴뚝. 세 단으로 물러나다가 입이 벌어지고, 입의 한쪽 귀가 떨어져 나갔다.
  // 날개뼈가 벌어질 때 오른쪽 굴뚝이 세워 둔 어깨 포를 뚫지 않게 뒤로 물리고 눕혔다
  const g = new Frame(s, c.at([0.98, 2.9, -3.5]), c.rot([-14, 0, 0]));
  let y = 0;
  for (const [i, [w, h]] of ([[1.5, 1.95], [1.28, 1.56], [1.06, 1.1]] as const).entries()) {
    g.box([w, h, w], [0, y + h / 2, 0], AK.shell, { top: [0.92, 0.92], cut: post(0.76), bevel: 0.09, omit: [0, -1, 0] });
    if (i) g.box([w * 1.04, 0.2, w * 1.04], [0, y + 0.06, 0], AK.bone, { cut: post(0.76), bevel: 0.05 });
    y += h;
  }
  // 층을 넘는 곧은 살
  for (const a of [180, 90, 0]) new Frame(s, g.at([0, 0, 0]), g.rot([0, a, 0])).box([0.24, 2.7, 0.34], [0, 2.98, 0.53], AK.bone, { rot: [-3.6, 0, 0], cut: [[0, 1, 1, 0.94]], bevel: 0.05 });
  g.box([0.94, 0.12, 0.94], [0, y + 0.02, 0], AK.ember, { cut: post(0.76), bevel: 0 });
  g.box([1.12, 0.78, 1.12], [0, y + 0.46, 0], AK.shell, { top: [1.3, 1.3], cut: [...post(0.76), [0.7, 0.8, -1, 0.7]], bevel: 0.08, faces: [{ dir: [0, 1, 0], inset: 0.16, depth: 0.46, paint: AK.scorch, then: { inset: 0.04, depth: 0.06, paint: AK.ember } }] });

  // 굴뚝에 새로 두른 황동 테와, 굴뚝을 등에 세운 기둥
  g.box([1.66, 0.4, 1.66], [0, 1.9, 0], BR.brass, { cut: post(0.76), bevel: 0.06 });
  for (const a of [180, 90]) spike(g, [Math.sin(a * DEG) * 0.83, 1.9, Math.cos(a * DEG) * 0.83], 0.14, [0, a, 0]);
  c.box([0.76, 3.7, 0.7], [1.02, 2.6, -3.42], AK.plate, { cut: post(0.84), bevel: 0.08 });
  // 기둥의 마디마다 갈비가 부챗살로 뻗는다. [뿌리(가슴 기준), 각도, 길이, 너비]
  for (const [root, a, long, wide] of [[[1.24, 5.0, -3.62], 27, 4.0, 1.12], [[1.2, 3.75, -3.72], 47, 4.6, 1.16], [[1.16, 2.1, -3.7], 106, 4.0, 1.1]] as const) {
    const ray = new Frame(s, c.at(root), c.rot([0, 0, -a]));
    const k = new Frame(s, ray.at([0, 0, 0]), ray.rot([-12, 0, 0]));
    k.box([wide * 1.06, 0.9, 0.84], [0, 0.12, 0], AK.shell, { cut: dial(0.8), bevel: 0.1 });
    rib(k, [0.4, long], [wide, wide * 0.78], 0.26, [0.62, 0.42]);
  }
  // 부서진 후광의 토막을 갈비에 가로질러 박았다. 고리의 자리와 굵기는 여명의 후광 그대로다
  const halo = new Frame(s, c.at([0, 3.9, -4.4]), c.rot([-5, 0, 0]));
  for (const [from, to, nails] of [[29, 77, [41, 65]], [108, 142, [126]]] as const) {
    hoop(halo, [3.3, 3.78], [from, to], 0.42, BR.brass);
    hoop(halo, [3.12, 3.34], [from + 2, to - 3], 0.54, BR.gold);
    for (const a of nails) spike(halo, [Math.sin(a * DEG) * 3.54, Math.cos(a * DEG) * 3.54, -0.21], 0.17, [0, 180, 0]);
  }
  return s;
}

/** 묵언의 쇠망치를 본뜬 작은 망치. 남의 머리와 자루를 여명의 손잡이에 꽂아 굵은 못으로 박았다. 때리는 면이 +z다. */
export function muteBlade(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 손잡이
  f.lathe([0, 0, 0], [[0.2, -2.3], [0.2, 2.0]], BR.dark, { seg: 12 });
  for (let i = 0; i < 9; i++) f.lathe([0, -1.86 + i * 0.41, 0], [[0.2, -0.17], [0.27, -0.13], [0.27, 0.13], [0.2, 0.17]], i % 4 === 0 ? BR.gold : BR.bronze, { seg: 8 });
  cog(new Frame(s, [0, -2.42, 0], [90, 0, 0]), 0, 0.5, 0.3, 9, 0.12, AK.plate, AK.bone, [4], [7]);
  f.gem([0, -2.62, 0], 0.32, 0.8, AK.bone, [0, 0, 0], 8);
  // 자루를 꽂은 황동 소켓
  f.box([0.7, 0.3, 0.7], [0, 2.0, 0], BR.gold, { cut: post(0.76), bevel: 0.05 });
  f.box([1.0, 1.3, 1.0], [0, 2.75, 0], BR.brass, { cut: post(0.76), bevel: 0.07 });
  f.box([1.14, 0.28, 1.14], [0, 3.44, 0], BR.gold, { cut: post(0.76), bevel: 0.05 });
  for (const a of [0, 90, 180, 270]) spike(f, [Math.sin(a * DEG) * 0.5, 2.75, Math.cos(a * DEG) * 0.5], 0.15, [0, a, 0]);

  // 뜯어 온 자루
  const ring = (y: number, w: number, h: number, paint: Paint): void => void f.box([w, h, w], [0, y, 0], paint, { cut: post(0.74), bevel: Math.min(0.08, h * 0.25) });
  f.lathe([0, 0, 0], [[0.32, 3.4], [0.32, 9.0]], AK.iron, { seg: 12 });
  for (const [y, h] of [[4.75, 2.1], [7.4, 2.1]] as const) {
    ring(y, 0.92, h, AK.shell);
    for (let k = 0; k < 4; k++) new Frame(s, [0, y, 0], [0, k * 90, 0]).box([0.2, h * 0.76, 0.14], [0, 0, 0.44], AK.bone, { bevel: 0.03 });
  }
  ring(6.07, 1.04, 0.46, AK.plate);
  ring(6.07, 1.22, 0.2, AK.bone);
  // 머리를 받친 목. 층층이 내쌓아 머리로 벌어진다
  ring(8.62, 1.2, 0.22, AK.bone);
  for (const [y, h, w, paint] of [[9.06, 0.66, 1.14, AK.plate], [9.68, 0.62, 1.5, AK.shell], [10.28, 0.62, 1.86, AK.shell], [10.9, 0.66, 2.16, AK.plate]] as const) f.box([w, h, w * 0.92], [0, y, 0], paint, { rot: [180, 0, 0], top: [0.88, 0.88], cut: post(0.78), bevel: 0.09 });

  // 목과 머리를 잇는 턱
  f.box([1.6, 0.62, 1.7], [0, 11.36, -0.1], AK.shell, { cut: post(0.82), bevel: 0.07 });

  // 층진 팔각 머리. 축이 z다. 앞은 층층이 벌어지고 뒤는 층층이 좁아진다
  const h = new Frame(s, [0, 12.8, 0]);
  const slab = (w: number, z: number, d: number, paint: Paint, more: readonly Cut[] = []): void => void h.box([w, w, d], [0, 0, z], paint, { cut: [...dial(0.72), ...more], bevel: Math.min(0.1, d * 0.3) });
  slab(2.9, 0.62, 0.36, AK.plate);
  // 때리는 쪽의 한 귀가 깨져 나갔고, 그 자리로 속불이 보인다
  slab(3.4, 0.98, 0.42, AK.shell, [[1, 1, 0.3, 0.6]]);
  slab(3.4, 1.42, 0.42, AK.shell, [[1, 0.8, 0.2, 0.52]]);
  new Frame(s, h.at([0, 0, 1.2]), h.rot([0, 0, -45])).box([1.5, 0.5, 0.18], [0, 1.1, 0], AK.ember, { bevel: 0 });
  slab(2.5, 1.74, 0.3, AK.plate);
  slab(1.7, 1.94, 0.3, AK.bone);
  slab(0.86, 2.1, 0.26, AK.shell);
  slab(2.9, -0.8, 0.5, AK.shell);
  slab(2.2, -1.14, 0.34, AK.plate);
  // 허리는 비었다. 굵은 살 사이로 속의 불이 비친다
  h.lathe([0, 0, 0], [[0.98, -0.6], [0.98, -0.14], [0.92, -0.12], [0.92, 0.12], [0.98, 0.14], [0.98, 0.5]], AK.scorch, { rot: [90, 0, 0], seg: 16, paints: { 2: AK.ember } });
  for (const turn of [45, 135, 225, 315]) new Frame(s, [0, 12.8, 0], [0, 0, turn]).box([0.62, 0.4, 1.2], [0, 1.16, -0.06], AK.plate, { cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]], bevel: 0.07 });
  // 옆과 정수리를 앞뒤로 조인 새 황동 덧쇠
  for (const turn of [90, 0, -90]) {
    const q = new Frame(s, [0, 12.8, 0], [0, 0, turn]);
    q.box([0.96, 0.4, 1.7], [0, 1.32, -0.12], BR.brass, { cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]], bevel: 0.06 });
    for (const z of [-0.6, 0.34]) spike(q, [0, 1.51, z], 0.15, [-90, 0, 0]);
  }
  // 뒤의 배기 관. 휘두를 때 불을 뿜는다
  h.lathe([0, 0, -1.2], [[0.66, -0.1], [0.66, 0.2], [0.52, 0.26], [0.5, 0.42], [0.66, 0.46], [0.66, 0.68], [0.46, 0.68], [0.4, 0.3], [0, 0.3]], AK.shell, { rot: [-90, 0, 0], seg: 16, paints: { 1: AK.bone, 4: AK.bone, 5: AK.edge, 6: AK.scorch, 7: AK.ember } });
  return s;
}
