// 무기가 함께 쓰는 장치. 굵기가 변하는 대, 톱니 고리, 팔을 문 띠, 태엽처럼 계열이 달라도 쓰임이 같은 것이다.
import { Matrix3, Quaternion, Vector3 } from 'three';
import type { Knot, Shell } from '../geo/shell';
import { Sink, upturn, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { sweep, type Skin } from './plates';
import { bolt, bolts, BRASS_KIT, type Kit } from './works';

/** 팔의 총과 어깨 발사대. moving은 쏠 때 움직이는 덩어리이고, 제자리에서의 축을 원점으로 깎는다. */
export interface Shape {
  still: Sink;
  moving: Sink;
}

/** 어깨 포. 축을 원점으로, 포구가 +z를 보게 깎는다. */
export interface GunSet {
  /** 어깨에 선 포가. 이것만 가슴 좌표로 깎는다. */
  pedestal: Sink;
  /** 축을 따라 도는 포미와, 그 안에서 뒤로 밀리는 포열. */
  breech: Sink;
  barrel: Sink;
}

/** 접는 동안 포열이 포미 속으로 들어가는 길이. */
export const TUCK = 2.6;

/** 앞(+z)으로 누운 축. 이 자리 안에서는 +y가 포구 쪽이고 +z가 아래다. */
export const FORE: Vec3 = [90, 0, 0];
/** 팔이 뻗은 쪽(-y)으로 누운 축. 바깥(+x)은 그대로 바깥이고 +z가 뒤로 간다. */
export const DOWN: Vec3 = [180, 0, 0];

/** 돌려 깎는 옆모습이나 굽은 판의 가운데 줄. [축에서의 거리, 축 위의 자리]를 아래에서 위로 적는다. */
export type Profile = readonly (readonly [number, number])[];

/** +y를 축으로 a(도)쪽에 선 굽은 판. 꽃받침, 꽃잎, 통널처럼 축을 둘러싸는 것에 쓴다. half는 자리마다 감싼 각도의 반이고, keel을 주면 가운데에 능선이 선다. */
export function husk(f: Frame, a: number, line: Profile, half: readonly number[], paint: Paint, keel = 0, more: Skin = {}): Shell {
  return sweep(f.sub([0, 0, 0], [0, a, 0]), line.map(([r, y]): Vec3 => [0, y, r]), (_, i) => [-1, -0.68, -0.34, 0, 0.34, 0.68, 1].map((u): Knot => {
    const r = line[i]![0], h = u * half[i]! * DEG;
    const at: readonly [number, number] = [Math.sin(h) * r, (Math.cos(h) - 1) * r + keel * (1 - Math.abs(u)) ** 1.9];
    return keel && !u ? [...at, 0.05] : at;
  }), paint, [0, 0, 1], { thick: 0.12, ...more });
}

const PLAIN = new Matrix3();

interface Loft {
  /** 줄 하나가 한 바퀴 돌아 만난다. 기본은 그렇다. */
  closed?: boolean;
  /** 겉이 꺾이는 점의 번호와 줄의 번호. */
  hard?: readonly number[];
  folds?: readonly number[];
  /** 줄 사이마다, 또는 점 사이마다 다른 도장. */
  paints?: Readonly<Record<number, Paint>>;
  strips?: Readonly<Record<number, Paint>>;
  /** 처음과 끝을 막는다. */
  caps?: readonly [boolean, boolean];
  /** 겉이 보는 쪽. 주지 않으면 부피가 있는 쪽의 바깥이다. */
  out?: Vec3;
}

/**
 * 점을 줄마다 늘어놓아 겉면을 잇는다. 줄마다 점의 수가 같아야 한다.
 * 삼각형 수가 줄과 점의 수로 정해지므로, 가늘고 많은 것을 싸게 만들 때 쓴다.
 */
export function loft(f: Frame, rows: readonly (readonly Vec3[])[], paint: Paint, { closed = true, hard = [], folds = [], paints = {}, strips = {}, caps = [false, false], out }: Loft = {}): void {
  const { s } = f;
  const [seed, off] = [s.nextSeed(), s.slide()];
  const p = rows.map((row) => row.map((v) => new Vector3(...f.at(v))));
  const n = p[0]!.length, legs = closed ? n : n - 1, last = p.length - 1;
  const heart = p.flat().reduce((sum, v) => sum.add(v), new Vector3()).divideScalar(n * p.length);
  // 칸마다의 법선. 길이가 넓이에 비례하므로, 넓은 칸이 이웃한 점의 법선을 더 많이 정한다
  const cell = p.slice(1).map((row, i) => Array.from({ length: legs }, (_, j) => new Vector3().subVectors(row[(j + 1) % n]!, p[i]![j]!).cross(new Vector3().subVectors(row[j]!, p[i]![(j + 1) % n]!))));
  const side = out && new Vector3(...f.at(out)).sub(new Vector3(...f.at([0, 0, 0])));
  const vote = cell.reduce((sum, row, i) => sum + row.reduce((t, v, j) => t + v.dot(side ?? new Vector3().subVectors(p[i]![j]!, heart)), 0), 0);
  const sign = vote < 0 ? -1 : 1;
  const normal = (i: number, j: number, row: number, k: number): Vector3 => {
    const sum = new Vector3();
    const [a, b] = [row === i ? i - 1 : i + 1, k === j ? j - 1 : j + 1];
    const upDown = folds.includes(row) || a < 0 || a >= last ? [i] : [i, a];
    const around = hard.includes(k % n) || (!closed && (b < 0 || b >= legs)) ? [j] : [j, (b + legs) % legs];
    for (const y of upDown) for (const x of around) sum.add(cell[y]![x]!);
    return (sum.lengthSq() > 1e-14 ? sum : sum.copy(cell[i]![j]!)).normalize().multiplyScalar(sign);
  };
  const mid = p[Math.floor(p.length / 2)]!;
  const us = [0], vs = [0];
  for (let j = 0; j < legs; j++) us.push(us[j]! + mid[j]!.distanceTo(mid[(j + 1) % n]!));
  for (let i = 0; i < last; i++) vs.push(vs[i]! + p[i]![0]!.distanceTo(p[i + 1]![0]!));
  const way = upturn(new Vector3().subVectors(p[last]![0]!, p[0]![0]!).normalize(), PLAIN);
  const put = (v: Vector3, m: Vector3, coat: Paint, u: number, w: number): void => s.heap.put(v.x, v.y, v.z, m.x, m.y, m.z, coat, 0, u * way + off, w * way, 0.05, seed);
  const tri = (list: readonly (readonly [Vector3, Vector3, number, number])[], coat: Paint): void => {
    const [a, b, c] = list as [typeof list[0], typeof list[0], typeof list[0]];
    const face = new Vector3().subVectors(b[0], a[0]).cross(new Vector3().subVectors(c[0], a[0]));
    if (face.lengthSq() < 1e-13) return;
    for (const [v, m, u, w] of face.dot(new Vector3().add(a[1]).add(b[1]).add(c[1])) < 0 ? [a, c, b] : [a, b, c]) put(v, m, coat, u, w);
  };
  for (let i = 0; i < last; i++) for (let j = 0; j < legs; j++) {
    const at = (row: number, k: number) => [p[row]![k % n]!, normal(i, j, row, k), us[k]!, vs[row]!] as const;
    const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
    const coat = paints[i] ?? strips[j] ?? paint;
    tri([a, b, c], coat);
    tri([a, c, d], coat);
  }
  caps.forEach((cap, end) => {
    if (!cap) return;
    const [ring, near] = end ? [p[last]!, p[last - 1]!] : [p[0]!, p[1]!];
    const mean = (list: readonly Vector3[]): Vector3 => list.reduce((sum, v) => sum.add(v), new Vector3()).divideScalar(n);
    const o = mean(ring), m = mean(ring).sub(mean(near)).normalize();
    ring.forEach((v, j) => tri([[o, m, 0, 0], [v, m, us[j]!, 0.1], [ring[(j + 1) % n]!, m, us[j + 1]!, 0.1]], paint));
  });
}

interface Mouth {
  /** 입술의 두께와 구멍의 깊이. */
  wall: number;
  deep: number;
  lip: Paint;
  /** 끝을 비스듬히 자른 만큼(미터)과 긴 쪽이 놓인 각도. */
  slant?: readonly [number, number];
}

interface Limb {
  seg?: number;
  steps?: number;
  /** 단면이 네모에 가까운 정도와, 두 방향의 배율. */
  pow?: number;
  squash?: readonly [number, number];
  caps?: readonly [boolean, boolean];
  /** 끝에 입을 낸다. */
  mouth?: Mouth;
}

const catmull = (list: readonly number[], t: number): number => {
  const last = list.length - 1, x = Math.min(Math.max(t, 0), 1) * last, i = Math.min(Math.floor(x), last - 1), k = x - i;
  const [b, c] = [list[i]!, list[i + 1]!];
  const [a, d] = [list[i - 1] ?? 2 * b - c, list[i + 2] ?? 2 * c - b];
  return 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k ** 3);
};

/** 길을 따라가며 굵기가 변하는 대. 비틀린 총열, 휜 관, 굽쇠의 가지에 쓴다. */
export function limb(f: Frame, path: readonly Vec3[], radii: readonly number[], paint: Paint, { seg = 9, steps = (path.length - 1) * 2, pow = 2, squash = [1, 1], caps = [false, false], mouth }: Limb = {}): void {
  const [xs, ys, zs] = [0, 1, 2].map((k) => path.map((v) => v[k]!)) as [number[], number[], number[]];
  const spot = (t: number): Vector3 => new Vector3(catmull(xs, t), catmull(ys, t), catmull(zs, t));
  const at = Array.from({ length: steps + 1 }, (_, i) => spot(i / steps));
  const bow = (v: number): number => Math.sign(v) * Math.abs(v) ** (2 / pow);
  let front = new Vector3(0, 0, 1);
  let way = new Vector3();
  const frames = at.map((o, i) => {
    const next = new Vector3().subVectors(at[Math.min(i + 1, steps)]!, at[Math.max(i - 1, 0)]!).normalize();
    // 단면이 꼬이지 않게 접선이 꺾인 만큼만 돌린다
    if (i) front.applyQuaternion(new Quaternion().setFromUnitVectors(way, next));
    way = next;
    front = front.addScaledVector(way, -front.dot(way)).normalize();
    return { o, way: way.clone(), z: front.clone(), x: new Vector3().crossVectors(way, front) };
  });
  const row = ({ o, way: y, z, x }: (typeof frames)[number], r: number, push: (a: number) => number = () => 0): Vec3[] => Array.from({ length: seg }, (_, j): Vec3 => {
    const a = (j / seg) * Math.PI * 2;
    const v = o.clone().addScaledVector(x, bow(Math.sin(a)) * r * squash[0]).addScaledVector(z, bow(Math.cos(a)) * r * squash[1]).addScaledVector(y, push(a));
    return [v.x, v.y, v.z];
  });
  const rows = frames.map((k, i) => row(k, catmull(radii, i / steps)));
  if (!mouth) return loft(f, rows, paint, { caps });
  const { wall, deep, lip, slant: [long, toward] = [0, 0] } = mouth;
  const tip = frames[steps]!, r = radii.at(-1)!;
  const push = (d: number) => (a: number): number => (long * (Math.cos(a - toward * DEG) - 1)) / 2 - d;
  rows[steps] = row(tip, r, push(wall * 0.35));
  rows.push(row(tip, r - wall * 0.35, push(0)), row(tip, r - wall, push(wall * 0.2)), row(tip, (r - wall) * 0.94, () => -deep), row(tip, 0, () => -deep));
  loft(f, rows, paint, { caps: [caps[0], false], folds: [steps, steps + 1, steps + 2, steps + 3], paints: { [steps]: lip, [steps + 1]: lip, [steps + 2]: BR.pit, [steps + 3]: BR.pit } });
}

/** 매끈하게 돌려 깎은 몸. +y가 축이고, folds에 적은 자리에서만 꺾인다. 단지와 종처럼 배가 부른 것에 쓴다. */
export function turned(f: Frame, at: Vec3, profile: Profile, paint: Paint, { seg = 24, folds, paints }: { seg?: number; folds?: readonly number[]; paints?: Loft['paints'] } = {}): void {
  loft(f.sub(at), profile.map(([r, y]) => Array.from({ length: seg }, (_, i): Vec3 => [Math.sin((i / seg) * Math.PI * 2) * r, y, Math.cos((i / seg) * Math.PI * 2) * r])), paint, { folds, paints });
}

/** 모서리를 접은 고리. +y가 축이다. */
export function cuff(f: Frame, y: number, inner: number, outer: number, tall: number, paint: Paint, trim: Paint = paint, seg = 24): void {
  const [h, c] = [tall / 2, Math.min(tall * 0.26, (outer - inner) * 0.5)];
  f.lathe([0, y, 0], [[inner, -h], [outer - c, -h], [outer, -h + c], [outer, h - c], [outer - c, h], [inner, h]], paint, { seg, paints: { 1: trim, 3: trim } });
}

/** 살 없는 톱니 고리. +y가 축이다. lost에 적은 이는 부러져 뿌리만 남았다. */
export function crown(f: Frame, y: number, inner: number, r: number, tall: number, teeth: number, paint: Paint, trim: Paint, lost: readonly number[] = [], seg = 28): void {
  const g = f.sub([0, y, 0]);
  const wide = ((Math.PI * 2 * r) / teeth) * 0.52, long = wide * 0.72;
  g.lathe([0, 0, 0], [[inner, -tall * 0.36], [inner + 0.03, -tall / 2], [r - 0.02, -tall / 2], [r, -tall * 0.4], [r, tall * 0.4], [r - 0.02, tall / 2], [inner + 0.03, tall / 2], [inner, tall * 0.36], [inner, -tall * 0.36]], paint, { seg, paints: { 0: trim, 6: trim } });
  for (let i = 0; i < teeth; i++) {
    const k = lost.includes(i) ? 0.3 : 1;
    // 이의 뿌리는 고리에 묻혀 보이지 않는다
    g.sub([0, 0, 0], [0, (i * 360) / teeth, 0]).box([wide, long * k + 0.06, tall * 0.84], [0, 0, r + (long * k) / 2 - 0.03], trim, { rot: [90, 0, 0], top: k < 1 ? [0.9, 1] : [0.58, 0.88], bevel: 0, omit: [0, -1, 0] });
  }
}

/** 감긴 태엽. +y가 축이고, 안에서 밖으로 풀린다. */
export function spiral(f: Frame, r0: number, r1: number, turns: number, wire: number, paint: Paint, steps = 44): void {
  const n = Math.round(turns * 9);
  f.tube(Array.from({ length: n + 1 }, (_, i): Vec3 => {
    const [a, r] = [(i / n) * turns * Math.PI * 2, r0 + ((r1 - r0) * i) / n];
    return [Math.sin(a) * r, 0, Math.cos(a) * r];
  }), wire, paint, { seg: 5, steps });
}

/** 팔뚝을 통째로 감싸 총을 문 띠. at은 팔뚝의 가운데이고 +y가 팔의 축이다. lugs의 각도(도)마다 귀를 굵은 볼트로 조였다. */
export function yoke(f: Frame, at: Vec3, [rx, rz]: readonly [number, number], tall: number, paint: Paint, kit: Kit, { pow = 3, thick = 0.13, lugs = [28, 152] as readonly number[], seg = 20 } = {}): void {
  const g = f.sub(at);
  const [h, c] = [tall / 2, 0.045];
  const bow = (v: number): number => Math.sign(v) * Math.abs(v) ** (2 / pow);
  const row = (y: number, by: number): Vec3[] => Array.from({ length: seg }, (_, i): Vec3 => {
    const a = ((i + 0.5) / seg) * Math.PI * 2;
    return [bow(Math.sin(a)) * (rx + by), y, bow(Math.cos(a)) * (rz + by)];
  });
  loft(g, [row(-h, -thick), row(-h, -c), row(-h + c, 0), row(-h * 0.62, 0), row(-h * 0.58, -0.035), row(h * 0.58, -0.035), row(h * 0.62, 0), row(h - c, 0), row(h, -c), row(h, -thick), row(-h, -thick)], paint, { folds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], paints: { 0: kit.trim, 1: kit.trim, 2: kit.trim, 6: kit.trim, 7: kit.trim, 8: kit.trim, 9: kit.dark } });
  for (const deg of lugs) {
    const e = g.sub([bow(Math.sin(deg * DEG)) * rx, 0, bow(Math.cos(deg * DEG)) * rz], [0, deg, 0]);
    for (const u of [-0.12, 0.12]) e.box([0.14, tall * 1.12, 0.3], [u, 0, 0.1], kit.cast, { bevel: 0, omit: [0, 0, -1] });
    const k = e.sub([0, 0, 0.15], [0, 0, -90]);
    k.lathe([0, 0, 0], [[0.055, -0.26], [0.055, 0.26]], kit.rod, { seg: 8 });
    for (const s of [0, 180]) bolt(k.sub([0, 0, 0], [s, 0, 0]), [0, 0.2, 0], 0.085, kit.trim);
  }
}

/** 띠의 마디를 놓을 자리들. 길 위의 고른 간격마다 [자리, 그 앞의 자리]를 돌려준다. */
export function along(path: readonly Vec3[], count: number): readonly (readonly [Vec3, Vec3])[] {
  const p = path.map((v) => new Vector3(...v));
  const len = p.slice(1).map((v, i) => v.distanceTo(p[i]!));
  const all = len.reduce((a, b) => a + b, 0);
  return Array.from({ length: count }, (_, i) => {
    let at = (all * i) / Math.max(count - 1, 1), k = 0;
    while (k < len.length - 1 && at > len[k]!) at -= len[k++]!;
    const way = new Vector3().subVectors(p[k + 1]!, p[k]!).normalize();
    const v = p[k]!.clone().addScaledVector(way, at);
    return [[v.x, v.y, v.z], [v.x + way.x, v.y + way.y, v.z + way.z]] as const;
  });
}

/**
 * 왼어깨 무기가 앉는 받침. 어깨 지붕은 팔을 따라 기울지만 무기는 가슴에 달려 있다.
 * 그래서 지붕마루 위에 살짝 뜬 접시를 두고, 등판에서 휘어 오른 팔 하나가 받친다.
 */
export function perch(s: Sink, kit: Kit): void {
  const f = new Frame(s, [2.94, 4.6, 0]);
  const dish = f.sub([0, 0, 0], [0, 0, -10]);
  dish.lathe([0, 0, 0], [[0, 0.02], [0.3, 0.02], [0.62, -0.06], [0.78, -0.06], [0.84, 0], [0.84, 0.08], [0.76, 0.14], [0.6, 0.14], [0.6, 0.24], [0.46, 0.24], [0.4, 0.17], [0, 0.17]], kit.cast, { seg: 26, paints: { 0: kit.dark, 1: kit.dark, 3: kit.trim, 4: kit.trim, 5: kit.trim, 7: kit.iron, 9: kit.iron, 10: kit.dark } });
  bolts(dish, [0, 0.14, 0], 0.69, 6, 0.06);
  prop(f, [[-1.64, -1.68, -1.0], [-1.5, -1.5, -1.3], [-1.0, -0.72, -1.36], [-0.36, -0.06, -1.02], [0, 0.06, -0.5]], kit);
}

/** 오른어깨 포가 앉는 받침. 칼 든 팔은 앞으로 기울어 있어, 지붕마루를 뒤와 바깥에서 고리로 두른다. */
export function saddle(s: Sink, kit: Kit): void {
  const f = new Frame(s, [-2.82, 4.24, 0.42], [0, 0, 12]);
  const [n, r] = [12, 0.98];
  const row = (by: number, y: number): Vec3[] => Array.from({ length: n + 1 }, (_, i): Vec3 => {
    const a = (160 + (i / n) * 146) * DEG;
    return [Math.sin(a) * (r + by), y, Math.cos(a) * (r + by)];
  });
  const rows = [row(0, -0.1), row(0.2, -0.13), row(0.26, -0.07), row(0.26, 0.05), row(0.2, 0.11), row(0, 0.11), row(0, -0.1)];
  loft(f, rows[0]!.map((_, i) => rows.slice(0, 6).map((k) => k[i]!)), kit.cast, { hard: [0, 1, 2, 3, 4, 5], caps: [true, true], strips: { 1: kit.trim, 3: kit.trim } });
  for (let i = 0; i < 6; i++) {
    const a = (173 + i * 24) * DEG;
    bolt(f, [Math.sin(a) * (r + 0.1), 0.11, Math.cos(a) * (r + 0.1)], 0.055, kit.trim);
  }
  prop(new Frame(s, [-2.82, 4.24, 0.42]), [[1.52, -1.32, -1.42], [1.38, -1.14, -1.72], [0.9, -0.5, -1.86], [0.2, -0.06, -1.5], [-0.12, 0.0, -1.02]], kit);
}

/** 등판에서 받침까지 휘어 오른 팔. 밑동을 두꺼운 고리가 문다. 등짐이 작으면 밑동이 드러나므로 고리를 등판에 앉히고 두 끝을 막는다. */
function prop(f: Frame, path: readonly Vec3[], kit: Kit): void {
  limb(f, path, [0.26, 0.26, 0.2, 0.18, 0.2], kit.iron, { seg: 10, steps: 8, pow: 3, caps: [true, true] });
  f.toward(path[0]!, path[1]!).lathe([0, 0, 0], [[0.22, 0.02], [0.36, 0.06], [0.36, 0.26], [0.22, 0.32]], kit.cast, { seg: 16, paints: { 1: kit.trim } });
}

/** 팔뚝을 문 띠 하나. y는 총의 축을 따라 잰 높이, x와 z는 팔의 축에서 띠의 가운데까지, rx와 rz는 띠의 반너비와 반깊이다. */
export interface Band { y: number; x: number; z: number; rx: number; rz: number }
/** 토시를 낀 굵은 팔뚝에 맞춘 띠. */
const SLEEVE: readonly Band[] = [{ y: 0.8, x: 0.22, z: -0.1, rx: 1.24, rz: 1.16 }, { y: 2.04, x: 0.22, z: -0.1, rx: 1.2, rz: 1.16 }];

/** 여명의 팔뚝이 어느 계열의 총이든 무는 규격 이음. 황동 띠 둘과 그것을 총몸에 잇는 굄목이다. f의 원점은 총의 축이다. */
export function grip(f: Frame, arm: number, block: Paint = BR.iron, bands = SLEEVE): void {
  for (const { y, x, z, rx, rz } of bands) {
    yoke(f, [arm + x, y, z], [rx, rz], 0.36, BR.bronze, BRASS_KIT, { lugs: [22, 158] });
    // 굄목은 띠의 옆면에서 총몸까지 닿는다
    const [near, far] = [Math.min(x + rx - 0.1, 1.1), 1.6];
    f.box([far - near, 0.42, Math.min(rz, 0.9)], [arm + (near + far) / 2, y, 0], block, { bevel: 0.05 });
  }
}

/** 어깨 고리에서 포의 축까지 휘어 오르는 외다리와 축을 문 집. */
export function bracket(f: Frame, kit: Kit): void {
  // 발은 고리에 묻히게 세우고 밑을 막는다. 기울면 한쪽이 들려 빈 속이 보인다
  limb(f, [[-0.98, -1.06, 0.1], [-1.1, -0.62, 0.02], [-1.0, 0, 0]], [0.34, 0.28, 0.34], kit.iron, { seg: 10, steps: 5, pow: 3, squash: [0.75, 1.15], caps: [true, false] });
  f.lathe([-0.58, 0, 0], [[0.32, 0], [0.44, 0.04], [0.44, 0.24], [0.36, 0.3], [0.36, 0.44]], kit.iron, { rot: [0, 0, 90], seg: 20, paints: { 1: kit.trim } });
}
