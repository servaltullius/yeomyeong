// 잔광 계열. 황동 신을 짓기 전에 만들어 본 첫 시제품의 부품이다. 소리굽쇠와 종과 하프의 꼴을 따르고, 증기 구멍의 자리는 여명 것과 같다.
import { SplineCurve, Vector2 } from 'three';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, BR, DEG, Frame } from './brass';
import { AFTER as A } from './paints';

/** 녹이 벗겨져 드러난 묵은 구리. 겹친 판의 둘째 층과 테에 쓴다. */
export const COPPER: Paint = AK.bone;

type Cut = readonly [number, number, number, number];
type Outline = readonly (readonly [number, number])[];

/** 세로 모서리 넷을 깎는다. */
export const post = (t = 0.78): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞에서 본 네 귀를 깎는다. */
export const dial = (t = 0.78): Cut[] => [[1, 1, 0, t], [-1, 1, 0, t], [1, -1, 0, t], [-1, -1, 0, t]];

/** 왼쪽만 그려 양쪽에 단다. */
export function twin(s: Sink, draw: (f: Frame) => void): void {
  const one = new Sink();
  draw(new Frame(one, [0, 0, 0]));
  s.append(one).append(one.mirrored());
}

/** 옆을 보는 얇은 판. 외곽선은 (앞뒤, 위아래)이고 바깥은 +x를 본다. */
export function fin(s: Sink, outline: Outline, at: Vec3, rot: Vec3, thick = 0.12, paint: Paint = A.silver): void {
  s.extrude({ outline, thick, bevel: thick * 0.26, at, rot: [rot[0], rot[1] - 90, rot[2]], paint, edgePaint: A.pale });
}

/** 팽팽한 줄. */
export const wire = (f: Frame, a: Vec3, b: Vec3, r = 0.026, paint: Paint = A.pale): void => void f.tube([a, b], r, paint, { steps: 1, seg: 5 });

/** 끊어져 말린 줄. */
export const curl = (f: Frame, path: readonly Vec3[], r = 0.026, paint: Paint = A.pale): void => void f.tube(path, r, paint, { steps: path.length * 4, seg: 5 });

/** 줄감개. 축이 +y고, 끝에 납작한 손잡이가 달렸다. */
export function peg(f: Frame, at: Vec3, rot: Vec3, k = 1): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  g.lathe([0, 0, 0], [[0.13 * k, -0.06 * k], [0.13 * k, 0.05 * k], [0.07 * k, 0.09 * k], [0.055 * k, 0.26 * k]], BR.gold, { seg: 8 });
  g.box([0.08 * k, 0.26 * k, 0.3 * k], [0, 0.37 * k, 0], A.lemon, { cut: [[0, 1, 1, 0.74], [0, 1, -1, 0.74], [0, -1, 1, 0.74], [0, -1, -1, 0.74]], bevel: 0.022 * k });
}

/** 나팔 입. 입구가 -y를 보고, 뒤로 back만큼 관이 이어진다. 분사구가 여기로 뿜는다. */
export function trumpet(f: Frame, at: Vec3, rot: Vec3, r: number, back: number, skin: Paint = COPPER): void {
  const t = r * 0.46;
  f.lathe(at, [
    [0, r * 0.7], [t * 0.86, r * 0.7], [t * 1.1, r * 0.25], [r * 0.72, -r * 0.16], [r * 0.98, -r * 0.34], [r * 1.06, -r * 0.3], [r * 1.04, -r * 0.18], [r * 0.78, 0], [t * 1.3, r * 0.44], [t * 1.12, r * 0.9], [t * 1.12, r * 0.9 + back],
  ], skin, { rot, seg: 14, paints: { 0: BR.amber, 1: BR.dark, 2: BR.dark, 3: BR.gold, 4: BR.gold, 5: BR.gold } });
  // 입 안에 걸린 떨림판
  new Frame(f.s, f.at(at), f.rot(rot)).box([t * 0.44, r * 0.3, t * 2.3], [0, r * 0.5, 0], BR.gold, { bevel: 0 });
}

export interface Tines {
  /** 두 갈래 사이의 틈과 갈래 하나의 너비, 두께. */
  gap: number;
  wide: number;
  thick: number;
  /** -x 갈래와 +x 갈래의 길이. */
  long: readonly [number, number];
  /** 끝으로 가면서 남는 너비. */
  taper?: number;
  /** 굽은 바닥에서 갈라지기 시작하는 곳까지의 높이. */
  solid?: number;
}

/** 소리굽쇠. 굽은 바닥이 원점이고, 두 갈래가 +y로 뻗으며, 겉이 ±z를 본다. */
export function fork(f: Frame, at: Vec3, rot: Vec3, { gap, wide, thick, long: [l, r], taper = 0.78, solid = wide * 1.5 }: Tines, paint: Paint, edgePaint: Paint = A.pale, seg = 9): void {
  const [inner, outer] = [gap / 2, gap / 2 + wide];
  const [low, high] = [outer, inner + solid];
  const bow = (radius: number, y: number, from: number, to: number): [number, number][] =>
    Array.from({ length: seg + 1 }, (_, i) => {
      const a = (from + ((to - from) * i) / seg) * DEG;
      return [Math.sin(a) * radius, y - Math.cos(a) * radius];
    });
  const slim = wide * (1 - taper);
  const right: [number, number][] = [[outer - slim, r - wide * 0.34], [outer - slim - wide * 0.24, r], [inner + wide * 0.14, r], [inner, r - wide * 0.2]];
  const left: [number, number][] = [[-inner, l - wide * 0.2], [-inner - wide * 0.14, l], [-outer + slim + wide * 0.24, l], [-outer + slim, l - wide * 0.34]];
  f.extrude([...bow(outer, low, -90, 90), ...right, ...bow(inner, high, 90, -90), ...left], thick, at, paint, { rot, bevel: Math.min(thick, wide) * 0.2, edgePaint });
}

/** 점들을 지나는 매끈한 중심선에 너비를 입힌 띠의 외곽선. jag는 끝이 부러진 자리의 [너비 방향, 길이 방향] 이다. */
export function ribbon(line: Outline, wide: (t: number) => number, jag: Outline = []): [number, number][] {
  const n = line.length - 1;
  const at = (i: number, k: number, out = 0): [number, number] => {
    const [a, b] = [line[Math.max(i - 1, 0)]!, line[Math.min(i + 1, n)]!];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [tx, ty] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    const w = wide(i / n) * 0.5 * k;
    return [line[i]![0] - ty * w + tx * out, line[i]![1] + tx * w + ty * out];
  };
  return [...line.map((_, i) => at(i, 1)), ...jag.map(([k, out]) => at(n, k, out)), ...line.map((_, i) => at(n - i, -1))];
}

/** 몇 점만 찍어 매끈하게 이은 선. */
export const smooth = (points: Outline, n: number): [number, number][] => new SplineCurve(points.map(([x, y]) => new Vector2(x, y))).getPoints(n).map((p) => [p.x, p.y]);

export interface Bow {
  /** 굽은 바닥의 반지름. */
  half: number;
  /** 갈래의 배가 부른 정도와 끝이 밖으로 벌어지는 정도. */
  belly: number;
  flare: number;
  wide: number;
  thick: number;
  /** -x 갈래와 +x 갈래의 길이. */
  long: readonly [number, number];
  /** 끝으로 가며 줄어드는 비율. */
  slim?: number;
  torn?: boolean;
}

/** 수금의 두 팔. 바닥이 원점이고 두 갈래가 +y로 솟으며 배가 불렀다가 다시 모인다. 같은 선에 너비와 두께가 다른 것을 겹치면 층진 단면이 된다. */
export function lyre(f: Frame, at: Vec3, rot: Vec3, { half, belly, flare, wide, thick, long: [l, r], slim = 0.5, torn = false }: Bow, paint: Paint, edgePaint: Paint = A.silver, seg = 9): void {
  const reach = Math.max(l, r);
  const arm = (side: number, long: number, i: number): [number, number] => {
    const y = (long * i) / seg;
    const u = y / reach;
    return [side * (half + belly * Math.sin(Math.PI * u ** 0.8) + flare * u * u), half + y];
  };
  const line = [
    ...Array.from({ length: seg }, (_, i) => arm(-1, l, seg - i)),
    ...Array.from({ length: seg + 1 }, (_, i): [number, number] => {
      const a = (i / seg - 0.5) * Math.PI;
      return [Math.sin(a) * half, half - Math.cos(a) * half];
    }),
    ...Array.from({ length: seg }, (_, i) => arm(1, r, i + 1)),
  ];
  const left = (t: number): number => Math.min(Math.max((Math.abs(t * 3 - 1.5) - 0.5) * (t < 0.5 ? l : r), 0) / reach, 1);
  f.s.extrude({
    outline: ribbon(line, (t) => wide * (1 - slim * left(t)), torn ? [[0.62, 0.5], [0.3, 0.04], [-0.1, 0.34], [-0.42, -0.24], [-0.7, 0.12]] : []),
    thick: (_, y) => thick * (1 - slim * Math.min(Math.max(y - half, 0) / reach, 1)),
    bevel: Math.min(wide, thick) * 0.16, at: f.at(at), rot: f.rot(rot), paint, edgePaint,
  });
}

/** 종꼴 돋을새김. 위가 원점이고 겉이 +z를 본다. 이 계열의 판마다 하나씩 박힌 문장이다. */
function seal(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, rim: Paint = COPPER, field: Paint = A.deep): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const half: Outline = [[0.2, 0], [0.32, -0.1], [0.35, -0.5], [0.41, -0.8], [0.5, -0.93], [0.5, -1]];
  const shape = (k: number, y: number, tall: number): [number, number][] => [...half.map(([x, v]) => [x * w * k, y + v * tall] as [number, number]), ...[...half].reverse().map(([x, v]) => [-x * w * k, y + v * tall] as [number, number])];
  g.extrude(shape(1, 0, h), 0.14, [0, 0, 0.02], rim, { bevel: 0.035, edgePaint: A.silver });
  g.extrude(shape(0.7, -h * 0.13, h * 0.74), 0.14, [0, 0, 0.07], field, { bevel: 0.03 });
  g.box([w * 0.09, h * 0.42, 0.1], [0, -h * 0.5, 0.15], BR.gold, { bevel: 0.02 });
  g.lathe([0, -h * 0.74, 0.13], [[w * 0.12, 0], [w * 0.12, 0.05], [w * 0.05, 0.1], [0, 0.1]], BR.gold, { rot: [90, 0, 0], seg: 6 });
}

/** 겹쳐 내려가는 비늘. 위가 원점이고 -y로 늘어지며 겉이 +z를 본다. 녹슨 판 밑으로 닳은 주석 테두리가 비어져 나온다. */
export function scale(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, paint: Paint, thick = 0.16, point = 0.72): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const cut: Cut[] = [[1, -1, 0, point], [-1, -1, 0, point], [1, 0, 1, 0.82], [-1, 0, 1, 0.82]];
  g.box([w + 0.12, h + 0.09, thick * 0.6], [0, -(h + 0.09) / 2, -thick * 0.34], A.silver, { top: [0.86, 1], cut, bevel: thick * 0.14, omit: [0, 0, -1] });
  g.box([w, h, thick], [0, -h / 2, 0], paint, { top: [0.86, 1], cut, bevel: thick * 0.24, omit: [0, 0, -1] });
}

/** 음조 새김. 둘레를 따라 선 짧은 살의 길이가 소리의 물결을 그린다. */
export function tone(f: Frame, y: number, r: number, high: number, n: number, lean = 0): void {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const h = high * (0.16 + 0.84 * Math.abs(Math.sin(a * 4) * Math.cos(a * 3 + 0.5)));
    new Frame(f.s, f.at([0, y, 0]), f.rot([0, a / DEG, 0])).box([((Math.PI * 2 * r) / n) * 0.4, h, 0.09], [0, 0, r], BR.gold, { rot: [lean, 0, 0], bevel: 0, omit: [0, 0, -1] });
  }
}

/** 위에서 본 타원의 호를 따라 휜 띠. 각도는 앞이 0, 바깥(+x)이 90이고, slim이 크면 끝으로 갈수록 가늘다. */
export function rib(f: Frame, at: Vec3, tilt: Vec3, [rx, rz]: readonly [number, number], [from, to]: readonly [number, number], deep: number, high: number, paint: Paint, top: Paint = A.silver, slim = 0.62, seg = 12): void {
  const edge = (t: number, k: number): [number, number] => {
    const a = (from + (to - from) * t) * DEG;
    return [Math.sin(a) * (rx + deep * k), Math.cos(a) * (rz + deep * k)];
  };
  const line = Array.from({ length: seg + 1 }, (_, i) => i / seg);
  const along = (x: number, y: number): number => (Math.atan2(x / rx, y / rz) / DEG - from) / (to - from);
  const g = new Frame(f.s, f.at(at), f.rot(tilt));
  f.s.extrude({
    outline: [...line.map((t) => edge(t, 0.5)), ...line.map((t) => edge(1 - t, -0.5))],
    thick: slim > 0 ? (x, y) => high * (1 - slim * Math.max(along(x, y), 0) ** 2) : high,
    bevel: Math.min(deep, high) * 0.22, at: g.at([0, 0, 0]), rot: g.rot([90, 0, 0]), paint: top, edgePaint: paint,
  });
}

/** 오목하게 휘어 벌어지는 종. 입이 -y를 보고 y=0이 어깨다. 안쪽도 보인다. top은 어깨, waist는 허리, mouth는 입의 반지름이다. */
function bell(f: Frame, at: Vec3, [top, waist, mouth]: Vec3, h: number, paint: Paint, lip: Paint = A.silver, seg = 28): void {
  const t = Math.min(0.12, h * 0.1);
  const wall = (k: number): [number, number] => {
    const flare = Math.max((k - 0.35) / 0.65, 0) ** 2.4;
    return [waist + (mouth - waist) * flare + (top - waist) * Math.max(1 - k / 0.35, 0) ** 2, -h * k];
  };
  f.lathe(at, [
    [waist - 0.2, -h * 0.1], [waist - 0.12, -h * 0.55], [mouth - t * 1.5, -h + t * 0.4], [mouth - t * 0.5, -h - t * 0.5], [mouth + t * 0.35, -h - t * 0.4], [mouth + t * 0.6, -h + t * 0.3], [mouth + t * 0.3, -h + t * 0.9], [wall(0.92)[0] + 0.02, -h * 0.9],
    wall(0.84), wall(0.72), wall(0.58), wall(0.42), wall(0.24), wall(0.1), [top, 0], [top - 0.14, 0.06], [top * 0.6, 0.09],
  ], paint, { seg, paints: { 0: BR.dark, 1: BR.dark, 2: BR.dark, 3: lip, 4: lip, 5: lip, 6: lip } });
}

/** 종 어깨. 종 셋이 겹쳐 있어 안의 것일수록 좁고 길게 내려온다. 맨 바깥 종의 처마 밑이 분사구고, 바깥쪽이 들린 채 멎은 종의 꼴이다. */
export function afterPauldron(): Sink {
  const s = new Sink();
  const b = new Frame(s, [0.42, 0.3, 0], [0, 0, 14]);
  bell(b, [0, -0.1, 0], [0.92, 0.88, 1.12], 1.92, A.deep, COPPER, 24);
  bell(b, [0, -0.24, 0], [1.24, 1.12, 1.4], 1.16, A.indigo);
  tone(b, -0.78, 1.17, 0.42, 44, -9);
  b.lathe([0, -0.46, 0], [[1.12, -0.05], [1.25, -0.03], [1.25, 0.03], [1.12, 0.05]], BR.gold, { seg: 28 });
  // 처마 밑의 틈: 어두운 벽과 그 앞에 선 리드
  b.lathe([0, 0, 0], [[1.2, -0.34], [1.2, 0.3]], BR.dark, { seg: 28 });
  for (const [turn, half] of [[11, 30], [90, 24], [169, 30]] as const) rib(new Frame(s, b.at([0, -0.03, 0]), b.rot([0, turn, 0])), [0, 0, 0], [0, 0, 0], [1.26, 1.26], [-half, half], 0.06, 0.1, BR.amber, BR.amber, 0, 6);
  for (let i = 0; i < 28; i++) new Frame(s, b.at([0, -0.06, 0]), b.rot([0, (i * 360) / 28, 0])).box([0.09, 0.44, 0.2], [0, 0, 1.32], i % 7 ? COPPER : BR.gold, { bevel: 0, omit: [0, 0, -1] });
  // 처마가 된 바깥 종
  b.lathe([0, 0, 0], [[1.14, 0.34], [1.46, 0.18], [1.54, 0.1], [1.63, 0.12], [1.66, 0.2], [1.61, 0.28], [1.45, 0.36], [1.3, 0.48], [1.2, 0.64], [1.14, 0.84], [1.12, 0.98], [0.9, 1.0]], A.indigo, { seg: 32, paints: { 0: BR.dark, 1: BR.dark, 2: A.silver, 3: A.silver, 4: A.silver, 5: A.silver } });
  // 팔각으로 물러나는 종머리와 매다는 고리
  for (const [y, r, h, paint] of [[0.96, 1.08, 0.2, BR.gold], [1.14, 0.94, 0.26, A.deep], [1.38, 0.7, 0.24, A.deep], [1.6, 0.46, 0.22, COPPER]] as const) b.lathe([0, y, 0], [[r - 0.12, -0.02], [r, 0.02], [r, h - 0.05], [r - 0.05, h], [0, h]], paint, { rot: [0, 22.5, 0], seg: 8 });
  b.gear([0, 1.98, 0], 0.36, 0.17, 0.26, A.silver, 0, [0, 0, 0]);
  b.box([0.3, 0.2, 0.42], [0, 1.82, 0], BR.gold, { cut: post(0.8), bevel: 0.04 });
  return s;
}

/** 하프 팔뚝. 층진 울림통에서 뒤로 휜 활까지 줄을 맸다. */
export function afterForeArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.56], [0.36, -0.56], [0.52, -0.46], [0.52, 0.46], [0.36, 0.56], [0, 0.56]], BR.iron, { rot: [0, 0, 90], seg: 22, paints: { 1: BR.gold, 3: BR.gold } });
  f.lathe([0, 0, 0], [[0.36, -2.98], [0.36, -0.4]], BR.dark, { seg: 14 });
  for (const k of [1, -1]) f.lathe([k * 0.54, 0, 0], [[0.3, 0], [0.3, 0.06], [0.2, 0.06], [0.2, 0.13], [0, 0.13]], k > 0 ? COPPER : A.deep, { rot: [0, 0, k * -90], seg: 6 });
  // 울림통. 손목으로 갈수록 가늘어지는 팔각 통 위로 테가 두 번 물러난다
  f.box([0.94, 2.2, 1.06], [0, -1.62, 0], A.indigo, { top: [1.2, 1.2], cut: post(0.78), bevel: 0.06 });
  for (const [y, w, h, paint] of [[-0.46, 1.06, 0.16, COPPER], [-0.62, 1.3, 0.2, A.deep], [-2.62, 1.12, 0.2, A.deep], [-2.8, 0.94, 0.18, COPPER]] as const) f.box([w, h, w * 1.1], [0, y, 0], paint, { cut: post(0.78), bevel: 0.04 });
  f.lathe([0, -2.9, 0], [[0.4, -0.08], [0.48, -0.08], [0.46, 0.04]], BR.gold, { seg: 18 });
  // 앞의 갈라진 틈과 등의 문장
  f.box([0.34, 1.62, 0.14], [0, -1.6, 0.56], COPPER, { rot: [-3, 0, 0], cut: dial(0.86), bevel: 0.035 });
  f.box([0.2, 1.42, 0.14], [0, -1.6, 0.6], BR.dark, { rot: [-3, 0, 0], cut: dial(0.86), bevel: 0.02 });
  f.box([0.05, 1.2, 0.1], [0, -1.6, 0.65], BR.vein, { rot: [-3, 0, 0], bevel: 0 });
  seal(f, [0, -0.86, -0.6], [3, 180, 0], 0.72, 1.6);
  seal(f, [-0.55, -0.92, 0], [3, -90, 0], 0.66, 1.4);
  // 활과 앞기둥. 손목에서 만나 팔꿈치 너머로 솟는다
  const h = new Frame(s, [0.74, 0, 0], [0, -90, -3]);
  const bow = smooth([[0.24, -2.92], [-0.5, -2.5], [-1.06, -1.56], [-1.3, -0.4], [-1.18, 0.66], [-0.72, 1.6], [0.02, 2.32]], 14);
  h.extrude(ribbon(bow, (t) => 0.56 - 0.3 * t), 0.14, [0, 0, 0], A.silver, { bevel: 0.06, edgePaint: A.silver });
  h.extrude(ribbon(bow, (t) => 0.34 - 0.2 * t), 0.42, [0, 0, 0], COPPER, { bevel: 0.06, edgePaint: COPPER });
  const pillar = smooth([[0.22, -2.9], [0.36, -1.4], [0.3, 0.2], [0.04, 2.24]], 8);
  h.extrude(ribbon(pillar, (t) => 0.3 - 0.12 * t), 0.3, [0, 0, 0.02], A.deep, { bevel: 0.06, edgePaint: A.deep });
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const y = 1.36 - t * 3.4;
    wire(h, [0.16 + 0.12 * Math.sin(t * 3), y - 0.34, 0], [-1.08 + 0.62 * (2 * t - 0.76) ** 2, y + 0.26, 0], 0.03);
  }
  for (const y of [-0.8, -2.3]) f.box([0.44, 0.3, 0.5], [0.56, y, 0.1], BR.iron, { bevel: 0.05 });
  for (const [z, y] of [[-1.24, 0.86], [-1.42, 0.1], [-1.36, -0.66]] as const) peg(h, [z, y, -0.16], [-90, 0, 0], 0.62);
  // 활의 머리: 층진 마개
  for (const [y, w] of [[2.3, 0.3], [2.44, 0.2]] as const) h.box([w, 0.16, 0.5], [0.03, y, 0], BR.gold, { rot: [0, 0, -38], cut: dial(0.8), bevel: 0.035 });
  return s;
}

/** 두 갈래로 솟은 정강이. 층진 잎날 둘이 뱃머리처럼 모이고, 그 사이의 틈에서 줄이 운다. */
export function afterShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.66], [0.4, -0.66], [0.58, -0.54], [0.58, 0.54], [0.4, 0.66], [0, 0.66]], BR.iron, { rot: [0, 0, 90], seg: 24, paints: { 1: BR.gold, 3: BR.gold } });
  f.lathe([0, 0, 0], [[0.42, -4.4], [0.42, -0.4]], BR.dark, { seg: 14 });
  for (const k of [1, -1]) f.lathe([k * 0.64, 0, 0], [[0.4, -0.04], [0.4, 0.07], [0.27, 0.07], [0.27, 0.15], [0.15, 0.15], [0.12, 0.21], [0, 0.21]], COPPER, { rot: [0, 0, k * -90], seg: 6, paints: { 2: A.silver, 3: A.silver, 4: BR.gold, 5: BR.gold } });
  // 아래로 벌어지는 통
  f.box([1.24, 2.96, 1.4], [0, -2.1, -0.2], A.deep, { top: [0.78, 0.7], cut: post(0.78), bevel: 0.07 });
  // 두 갈래 사이에 맨 줄과 줄받침
  wire(f, [0, -0.5, 0.74], [0, -3.3, 0.94], 0.036, BR.vein);
  for (const [y, z] of [[-0.62, 0.66], [-3.26, 0.84]] as const) f.box([0.5, 0.16, 0.34], [0, y, z], BR.gold, { bevel: 0.035 });
  // 잎날: 안쪽 가장자리는 곧고 바깥이 배가 부르다. k만큼 안으로 물러난 층을 겹친다
  const leaf = (k: number): Outline => {
    const outer = smooth([[-0.1 + k * 0.1, 2.46 - k * 1.9], [0.24 - k * 0.6, 1.72 - k * 0.4], [0.54 - k, 0.7], [0.66 - k, -0.6], [0.7 - k, -2.1 + k]], 8);
    return [[-0.42 + k, -2.1 + k], [-0.42 + k, 1.9 - k], [-0.28 + k * 0.4, 2.42 - k * 1.9], ...outer];
  };
  twin(s, (k) => {
    const q = new Frame(k.s, [0.53, -1.4, 0.72], [-5, 42, 0]);
    q.extrude(leaf(0), 0.14, [0, 0, 0.03], A.silver, { bevel: 0.05, edgePaint: A.silver });
    q.extrude(leaf(0.09), 0.46, [0, 0, 0], A.indigo, { bevel: 0.09, edgePaint: A.indigo });
    q.extrude(leaf(0.3), 0.24, [0, 0, 0.16], A.deep, { bevel: 0.05, edgePaint: COPPER });
    // 옆의 겹친 비늘. 물에 오래 잠긴 아래쪽이 짙다
    for (const [y, h, w, paint] of [[-0.44, 1.2, 0.98, A.indigo], [-1.24, 1.2, 1.12, A.indigo], [-2.04, 1.24, 1.26, A.deep]] as const) scale(k, [0.5 - y * 0.06, y, -0.24], [-6, 90, 0], w, h, paint, 0.22, 0.76);
    seal(k, [0.74, -0.86, -0.24], [-3, 90, 0], 0.66, 1.9);
    // 종아리를 타고 내려와 뒤로 벌어진 나팔
    k.tube([[0.34, -0.7, -0.62], [0.42, -1.2, -0.98], [0.46, -2.0, -1.12], [0.46, -2.7, -0.92]], 0.2, BR.iron, { steps: 12, seg: 9 });
    trumpet(k, [0.46, -3.22, -1.18], [36, 0, 0], 0.42, 0.12);
    for (const y of [-1.3, -2.2]) k.box([0.5, 0.16, 0.52], [0.45, y, -1.06], BR.gold, { bevel: 0.035 });
  });
  // 발목을 덮는 두 겹의 종
  bell(f, [0, -3.3, 0.04], [0.86, 0.84, 1.0], 1.02, A.deep, COPPER, 24);
  bell(f, [0, -3.16, 0.04], [0.92, 0.94, 1.2], 0.76, A.indigo, A.silver, 28);
  f.lathe([0, -3.24, 0.04], [[0.88, -0.06], [1.0, -0.04], [1.0, 0.04], [0.88, 0.06]], BR.gold, { seg: 26 });
  return s;
}

/** 등에 세우는 소리굽쇠. 층진 잔에서 두 갈래가 솟고, 멍에에 맨 줄이 울림돌을 붙든다. 뒤쪽 나팔 둘이 분사구다. torn이면 바깥 갈래와 멍에가 부러졌다. */
export function backFork(torn: boolean): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0.4, 0.3, 0], [[0, -0.6], [0.36, -0.6], [0.5, -0.46], [0.5, 0.46], [0.36, 0.6], [0, 0.6]], BR.iron, { rot: [0, 0, 90], seg: 20, paints: { 1: BR.gold, 3: BR.gold } });
  // 몸이 벌려 세우는 만큼 안으로 기울여, 쉴 때는 두 굽쇠가 탑처럼 나란히 선다
  const g = new Frame(s, [0.5, 0.1, -0.1], [3, 26, 17]);
  // 여덟 모로 층진 잔
  g.lathe([0, 0, 0], [[0.36, 0.3], [0.46, 0.36], [0.46, 0.62], [0.62, 0.7], [0.62, 0.92], [0.5, 0.98], [0.44, 1.3], [0.56, 1.56], [0.8, 1.72], [0.8, 1.94], [1.0, 2.02], [1.0, 2.24], [0.86, 2.32], [0, 2.32]], A.indigo, { rot: [0, 22.5, 0], seg: 8, paints: { 0: A.deep, 1: A.deep, 2: COPPER, 3: COPPER, 4: COPPER, 7: A.deep, 8: COPPER, 9: BR.gold, 10: BR.gold, 11: BR.gold, 12: A.deep } });
  const base = 1.92;
  const bow = { half: 0.74, belly: 0.36, flare: 0 } as const;
  const cut = 2.4;
  const over = (n: number, short = 0.4): readonly [number, number] => [n, torn ? Math.min(n, cut) : n - short];
  lyre(g, [0, base, 0], [0, 0, 0], { ...bow, wide: 1.24, thick: 0.44, long: over(3.3, 0), slim: 0.92 }, A.indigo, A.deep);
  lyre(g, [0, base, 0], [0, 0, 0], { ...bow, wide: 0.98, thick: 0.16, long: over(7.7), slim: 0.44, torn }, A.silver, A.silver, 10);
  lyre(g, [0, base, 0], [0, 0, 0], { ...bow, wide: 0.84, thick: 0.7, long: over(7.6), slim: 0.44, torn }, COPPER, COPPER, 10);
  lyre(g, [0, base, 0], [0, 0, 0], { ...bow, wide: 0.3, thick: 0.92, long: over(6.9), slim: 0.44, torn }, A.deep, A.deep, 10);
  // 멍에. 갈래마다 추가 물렸고, 부러진 쪽은 안쪽 추에 매달린 토막만 남았다
  const mid = base + 0.74 + 3.7;
  const spread = bow.half + bow.belly * 0.98;
  for (const x of torn ? [-spread] : [-spread, spread]) {
    g.box([0.86, 0.62, 1.0], [x, mid, 0], A.deep, { cut: dial(0.82), bevel: 0.06 });
    for (const y of [-0.24, 0.24]) g.box([0.98, 0.14, 1.1], [x, mid + y, 0], BR.gold, { cut: dial(0.86), bevel: 0.035 });
  }
  if (torn) g.extrude([[-0.8, 0.16], [0.1, 0.14], [0.34, 0.02], [0.12, -0.02], [0.24, -0.12], [-0.02, -0.1], [-0.8, -0.16]], 0.34, [0, mid, 0], COPPER, { rot: [0, 0, -7], bevel: 0.05, edgePaint: BR.gold });
  else g.box([spread * 2, 0.32, 0.36], [0, mid, 0], COPPER, { bevel: 0.05 });
  // 갈래 사이에 뜬 울림돌과 그것을 붙든 줄
  const heart = base + 0.98;
  g.lathe([0, heart, 0], [[0.24, -0.14], [0.38, -0.14], [0.38, 0.14], [0.24, 0.14], [0.24, -0.14]], BR.gold, { rot: [90, 0, 0], seg: 6 });
  g.gem([0, heart, 0], 0.17, 0.62, torn ? A.deep : BR.heart);
  for (const x of [-0.42, -0.14, 0.14, 0.42]) {
    if (torn && x > 0) curl(g, [[x * 0.6, heart + 0.3, 0], [x * 0.9, heart + 1.0, 0.1], [x * 1.3, heart + 1.5, 0.3], [x * 0.9, heart + 1.8, 0.42], [x * 0.5, heart + 1.55, 0.34]], 0.034);
    else wire(g, [x * 0.6, heart + 0.3, 0], [x, mid - 0.1, 0], 0.034);
  }
  // 분사구로 증기를 나르는 관
  f.tube([[0.5, 0.7, -0.5], [0.6, 1.3, -0.72], [0.62, 2.2, -0.56], [0.62, 3.2, -0.56], [0.62, 3.86, -0.3], [0.62, 4.2, -0.36], [0.62, 4.17, -0.62]], 0.15, BR.iron, { steps: 21, seg: 8 });
  trumpet(f, [0.62, 2.2, -1.0], [80, 0, 0], 0.45, 0.16);
  trumpet(f, [0.62, 4.1, -1.0], [80, 0, 0], 0.36, 0.24);
  return s;
}

export const afterWing = (): Sink => backFork(false);

/** 두 갈래 창검. 앞 갈래가 베는 날이고, 두 날 사이에 줄 하나가 떨린다. */
export function afterBlade(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0.17, -2.3], [0.17, 2.0]], BR.dark, { seg: 12 });
  for (let i = 0; i < 8; i++) f.lathe([0, -1.9 + i * 0.5, 0], [[0.17, -0.23], [0.24, -0.17], [0.27, 0], [0.24, 0.17], [0.17, 0.23]], i % 2 ? A.deep : BR.iron, { seg: 10 });
  // 자루 끝에 거꾸로 물린 작은 종과 그 추
  f.lathe([0, -2.2, 0], [[0, -0.86], [0.12, -0.8], [0.12, -0.6], [0.24, -0.6], [0.34, -0.68], [0.35, -0.58], [0.27, -0.42], [0.24, -0.16], [0.18, -0.04], [0, 0]], A.indigo, { seg: 14, paints: { 0: BR.gold, 1: BR.gold, 2: BR.dark, 3: A.silver, 4: A.silver } });
  // 날을 문 굽쇠의 목
  f.lathe([0, 2.0, 0], [[0.2, 0], [0.42, 0.12], [0.42, 0.3], [0.28, 0.42], [0.34, 0.9]], BR.gold, { seg: 14 });
  const g = new Frame(s, [0, 2.5, 0], [0, -90, 0]);
  fork(g, [0, 0, 0], [0, 0, 0], { gap: 0.44, wide: 0.42, thick: 0.62, long: [4.3, 5.2], taper: 0.6 }, A.indigo, A.silver);
  fork(g, [0, -0.14, 0], [0, 0, 0], { gap: 1.22, wide: 0.18, thick: 0.4, long: [2.2, 2.7], taper: 0.5 }, A.silver);
  // 앞 날: 길고 곧다. 등에서 날로 얇아진다
  s.extrude({ outline: [[0.3, 3.7], [0.62, 4.0], [0.8, 6.0], [0.82, 10.4], [0.62, 13.2], [0.26, 14.6], [0.24, 12.6], [0.26, 8.0]], thick: (x) => (x > 0.6 ? 0.03 : 0.24), rot: [0, -90, 0], bevel: 0.02, paint: A.pale });
  f.extrude([[0.78, 4.4], [0.88, 6.0], [0.9, 10.4], [0.7, 13.2], [0.27, 14.6], [0.6, 13.0], [0.76, 10.4], [0.74, 6.0]], 0.05, [0, 0, 0], BR.amber, { rot: [0, -90, 0], bevel: 0.01 });
  // 뒤 날: 조금 짧고, 끝이 밖으로 벌어진다
  s.extrude({ outline: [[-0.26, 3.7], [-0.24, 8.0], [-0.28, 11.0], [-0.56, 12.9], [-0.66, 11.4], [-0.66, 6.0], [-0.58, 3.9]], thick: (x) => (x < -0.5 ? 0.08 : 0.24), rot: [0, -90, 0], bevel: 0.03, paint: A.silver, edgePaint: A.pale });
  // 가운데 줄과 그것을 버티는 줄받침
  wire(f, [0, 3.2, 0], [0, 11.3, 0], 0.035, BR.vein);
  for (const y of [6.6, 9.0, 11.3]) f.box([0.16, 0.12, 0.7], [0, y, 0], BR.gold, { bevel: 0.03 });
  return s;
}
