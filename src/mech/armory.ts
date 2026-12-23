import { Euler, Mesh, Object3D, Quaternion, Vector3, type BufferGeometry, type Material } from 'three';
import { clamp, follow, smooth } from '../core/math';
import type { Mount } from '../game/events';
import { repaint, type Swap } from '../geo/repaint';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import type { Line } from '../parts/catalog';
import { AK, BR, DEG, Frame } from './brass';
import { CANNON, GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, podCell, podGrid, POD_TOP, type Swivel } from './mounts';
import { AFTER, FOE, PROTO, REVIVED } from './paints';
import type { Body, BoneName } from './skeleton';

/** 무기 하나. moving은 쏠 때 움직이는 덩어리이고, 제자리에서의 축은 pivot이다. */
interface Shape {
  still: Sink;
  moving: Sink;
}

/** 무기 하나를 칠하는 물감 한 벌. 누가 지었는지는 이것으로 갈린다. */
interface Metal {
  main: Paint;
  under: Paint;
  edge: Paint;
  deep: Paint;
  iron: Paint;
  /** 띠 하나에만 쓰는 색. */
  accent: Paint;
  /** 불구멍으로 새는 빛. */
  fire: Paint;
  /** 힘이 흐르는 새김과, 힘이 모인 자리. */
  vein: Paint;
  core: Paint;
}

/** 여명의 것. 다 지어 닦아 놓은 황동. */
const BRIGHT: Metal = { main: BR.brass, under: BR.bronze, edge: BR.gold, deep: BR.dark, iron: BR.iron, accent: BR.verdigris, fire: BR.amber, vein: BR.vein, core: BR.heart };
/** 묵언의 것. 그을리고 덜 다듬었다. */
const SCORCHED: Metal = { main: AK.shell, under: AK.plate, edge: AK.edge, deep: AK.scorch, iron: AK.iron, accent: AK.bone, fire: AK.ember, vein: AK.ember, core: AK.heart };
/** 묵언에게서 떼어 온 것. 붉은 판이 섞였고, 여명의 힘으로 운다. */
const TAKEN: Metal = { ...SCORCHED, accent: FOE.rust, vein: BR.vein, core: BR.heart };
/** 바다 밑에서 건진 것. 녹청이 뒤덮은 구리와 흰 주석. */
const DROWNED: Metal = { ...BRIGHT, main: AFTER.indigo, under: AFTER.deep, edge: AFTER.silver, accent: AFTER.lemon };

/** 앞(+z)으로 누운 축. 이 자리 안에서는 180도가 위쪽이다. */
const FORE: Vec3 = [90, 0, 0];
/** 팔이 뻗은 쪽(-y)으로 누운 축. */
const DOWN: Vec3 = [180, 0, 0];
/** 옆(+x)으로 누운 원통. */
const ASIDE: Vec3 = [0, 0, -90];

type Cut = [number, number, number, number];
const around = (t: number): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 네모를 반듯한 여덟 모로 만드는 깎기. */
const OCT = around(Math.SQRT1_2);

/** 겉선. [반지름, 축 위의 자리]를 아래에서 위로 적는다. */
type Outline = readonly (readonly [number, number])[];

// ---- 되풀이해 쓰는 조각 ----

/** 조각의 +y가 a에서 b를 보게 하는 회전(도). */
function toward(a: Vec3, b: Vec3): Vec3 {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d), 'YXZ');
  return [e.x / DEG, e.y / DEG, e.z / DEG];
}

const span = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** 톱니가 솟은 둥근 외곽선. from에서 to(도)까지만 두른다. lost에 적은 톱니는 부러져 없다. */
function teeth(r: number, tall: number, count: number, from = 0, to = 360, lost: readonly number[] = []): [number, number][] {
  const out: [number, number][] = [];
  const step = (to - from) / count;
  for (let i = 0; i < count; i++) {
    const up = lost.includes(i) ? 0 : tall;
    for (const [k, h] of [[0, 0], [0.12, up], [0.5, up], [0.62, 0]] as const) {
      const a = (from + step * (i + k)) * DEG;
      out.push([Math.cos(a) * (r + h), Math.sin(a) * (r + h)]);
    }
  }
  return out;
}

/** 톱니 원판. 축이 +y다. */
function cog(f: Frame, y: number, r: number, thick: number, count: number, paint: Paint, edge: Paint, lost: readonly number[] = []): void {
  f.extrude(teeth(r, (r / count) * 2.3, count, 0, 360, lost), thick, [0, y, 0], paint, { rot: FORE, edgePaint: edge, bevel: Math.min(thick * 0.2, 0.04) });
}

/** 층진 고리. 축이 +y이고, 가운데 층이 가장 넓다. */
function collar(f: Frame, y: number, inner: number, outer: number, thick: number, paint: Paint, edge: Paint, seg = 24): void {
  const [t, low] = [thick / 2, outer - Math.min(thick * 0.45, (outer - inner) * 0.4)];
  f.lathe([0, y, 0], [[inner, -t], [low, -t], [low, -t * 0.45], [outer, -t * 0.4], [outer, t * 0.4], [low, t * 0.45], [low, t], [inner, t]], paint, { seg, paints: { 3: edge } });
}

/** 여덟 모 단. 축이 +y이고, 쌓으면 층진 탑이 된다. */
function tier(f: Frame, y: number, wide: number, high: number, paint: Paint, deep = wide): void {
  f.box([wide, high, deep], [0, y, 0], paint, { cut: wide === deep ? OCT : around(0.8), bevel: Math.min(high * 0.24, 0.07) });
}

/** 양 끝에 이음 고리를 끼운 굽은 관. */
function hose(f: Frame, path: readonly Vec3[], r: number, paint: Paint, edge: Paint): void {
  f.tube(path, r, paint, { steps: 9, seg: 8 });
  const last = path.length - 1;
  for (const [a, b] of [[path[0]!, path[1]!], [path[last]!, path[last - 1]!]] as const) f.lathe(a, [[r, -0.02], [r * 1.5, 0], [r * 1.5, r * 0.8], [r, r]], edge, { rot: toward(a, b), seg: 12 });
}

/** 겉선을 살 두께만큼 안으로 들인다. 벌어진 곳에서는 앞으로도 민다. */
function inset(line: Outline, by: number): [number, number][] {
  return line.map(([r, y], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)]!, line[Math.min(i + 1, line.length - 1)]!];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [r - ((b[1] - a[1]) / long) * by, y + ((b[0] - a[0]) / long) * by];
  });
}

interface Stave {
  count: number;
  thick: number;
  /** 한 장이 제 몫의 둘레를 채우는 비율. 자리마다 다르면 끝이 좁아진다. */
  fill: number | ((y: number) => number);
  face: Paint;
  side: Paint;
  bevel?: number;
  /** 세우지 않을 장. 0번이 +z를 보고, +x 쪽으로 센다. */
  skip?: readonly number[];
}

/** 통널. 겉선을 따라 휜 두꺼운 널을 축(+y)에 둘러 세운다. 다 채우면 모난 탑이고, 비우면 꽃잎이다. */
function staves(f: Frame, line: Outline, { count, thick, fill, face, side, bevel = 0.03, skip }: Stave): void {
  const outline = [...line, ...inset(line, thick).reverse()];
  const share = 2 * Math.tan(Math.PI / count);
  const wide = (r: number, y: number): number => r * share * (typeof fill === 'number' ? fill : fill(y));
  for (let i = 0; i < count; i++) if (!skip?.includes(i)) f.s.extrude({ outline, thick: wide, at: f.at([0, 0, 0]), rot: f.rot([0, (i * 360) / count - 90, 0]), paint: side, edgePaint: face, bevel });
}

/** 바닥줄에서 갈고리가 되풀이해 솟는 꺾임무늬 한 줄. 겉이 +z를 본다. */
function meander(f: Frame, long: number, high: number, count: number, at: Vec3, paint: Paint): void {
  const line = 0.055;
  const cell = long / count;
  const h = high - line;
  const put = (u: number, v: number, w: number, tall: number): void => void f.box([w, tall, 0.06], [at[0] + u - long / 2, at[1] + v, at[2]], paint, { bevel: 0, omit: [0, 0, -1] });
  for (let i = 0; i < count; i++) {
    const u = cell * (i + 0.12);
    put(cell * (i + 0.5), -h / 2, cell, line);
    put(u, 0, line, high);
    put(u + cell * 0.34, h / 2, cell * 0.68 + line, line);
    put(u + cell * 0.68, h * 0.14, line, h * 0.72);
    put(u + cell * 0.5, -h * 0.2, cell * 0.36 + line, line);
  }
}

/** 등판에 뿌리박고 올라와 어깨 무기를 받치는 기둥. 층마다 좁아지고, 양옆으로 증기관이 따라 오른다. */
function stem(s: Sink, root: Vec3, top: Vec3, wide: number, m: Metal): void {
  const long = span(root, top);
  const f = new Frame(s, root, toward(root, top));
  for (const [t, share, w, paint] of [[0.24, 0.48, 1.3, m.main], [0.6, 0.36, 1.08, m.under], [0.88, 0.3, 0.9, m.main]] as const) tier(f, long * t, wide * w, long * share, paint);
  for (const x of [-1, 1]) hose(f, [[x * wide * 0.7, long * 0.36, 0.1], [x * wide * 0.84, long * 0.66, 0.1], [x * wide * 0.56, long * 1.02, 0.05]], wide * 0.15, m.iron, m.edge);
}

// ---- 팔 포. 축은 아래팔의 -y이고, 움직이는 덩어리는 총열의 축을 원점으로 깎는다 ----

/** 구체 증기 단지. 두꺼운 띠쇠가 위아래로 조이고 허리에 압력 고리를 채웠다. 겉(+x)에는 띠쇠 사이로 불빛이 새는 틈이 나고, 정수리에서 굵은 배기관이 뒤로 넘어간다. */
function kettle(f: Frame, y: number, r: number, m: Metal): void {
  const p = (deg: number, k: number): [number, number] => [Math.cos(deg * DEG) * r * k, y + Math.sin(deg * DEG) * r * k];
  f.lathe([0, 0, 0], [-64, -46, -28, -10, 10, 28, 46, 64].map((deg) => p(deg, 1)), m.main, { seg: 24 });
  staves(f, [-62, -32, 0, 32, 62].map((deg) => p(deg, 1.1)), { count: 6, thick: 0.16, fill: 0.24, face: m.under, side: m.edge, bevel: 0.035 });
  f.lathe([0, 0, 0], [[r * 0.9, y - 0.2], [r * 1.1, y - 0.19], [r * 1.15, y - 0.13], [r * 1.15, y + 0.13], [r * 1.1, y + 0.19], [r * 0.9, y + 0.2]], m.main, { seg: 24, paints: { 1: m.edge, 3: m.edge } });
  // 정수리의 여덟 모 마개와 배기관
  const top = y + r * 0.86;
  tier(f, top + 0.06, r * 1.24, 0.22, m.under);
  const pipe: Vec3[] = [[0, top + 0.06, -0.02], [0, top + 0.36, -0.22], [0, top + 0.24, -0.72], [0, top - 0.14, -1.12]];
  f.tube(pipe, 0.24, m.under, { steps: 8, seg: 10 });
  f.lathe(pipe[3]!, [[0.24, -0.16], [0.32, -0.12], [0.32, 0], [0.26, 0.04], [0.26, 0.16], [0.4, 0.46], [0.36, 0.48], [0.2, 0.18], [0, 0.18]], m.main, { rot: toward(pipe[2]!, pipe[3]!), seg: 14, paints: { 1: m.edge, 5: m.edge, 6: m.deep, 7: m.deep } });
  for (const a of [30, 90, 150]) {
    const c = new Frame(f.s, f.at([0, y, 0]), f.rot([-34, a, 0]));
    c.box([0.26, 0.5, 0.12], [0, 0, r * 0.97], m.under, { cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.03, omit: [0, 0, -1] });
    c.box([0.09, 0.34, 0.04], [0, 0, r * 0.97 + 0.06], m.fire, { bevel: 0, omit: [0, 0, -1] });
  }
}

/** 팔뚝에 포를 붙드는 멍에. 몸 쪽으로 층층이 좁아진다. */
function clamps(f: Frame, reach: number, at: readonly number[], deep: number, m: Metal): void {
  for (const y of at) for (const [x, tall, wide, paint] of [[0.46, 0.7, 1.3, m.under], [0.84, 0.48, 0.96, m.main]] as const) f.box([reach * 0.42, tall, deep * wide], [-reach * x - 0.3, y, 0], paint, { cut: [[0, 1, 1, 0.84], [0, 1, -1, 0.84], [0, -1, 1, 0.84], [0, -1, -1, 0.84]], bevel: 0.05 });
}

/** 옆구리에 드러난 태엽통. 감긴 태엽이 겉(+z)을 본다. */
function mainspring(f: Frame, r: number, m: Metal): void {
  f.extrude(teeth(r, r * 0.12, 20), 0.34, [0, 0, 0], m.main, { edgePaint: m.edge, bevel: 0.045 });
  f.lathe([0, 0, 0], [[r * 0.98, 0.1], [r * 0.98, 0.26], [r * 0.9, 0.33], [r * 0.8, 0.33], [r * 0.78, 0.2], [0, 0.2]], m.under, { rot: FORE, seg: 28, paints: { 1: m.edge, 2: m.main, 3: m.deep, 4: m.deep } });
  const coil: Vec3[] = [];
  for (let i = 0; i <= 26; i++) coil.push([Math.sin(i * 0.72) * r * (0.22 + i * 0.0205), Math.cos(i * 0.72) * r * (0.22 + i * 0.0205), 0.24]);
  f.tube(coil, 0.05, m.edge, { steps: 60, seg: 5 });
  // 되감김을 막는 톱니와 축머리
  f.extrude(teeth(r * 0.24, 0.05, 8), 0.2, [0, 0, 0.3], m.under, { edgePaint: m.edge, bevel: 0.025 });
  f.lathe([0, 0, 0.38], [[r * 0.15, 0], [r * 0.15, 0.1], [r * 0.08, 0.15], [0, 0.15]], m.edge, { rot: FORE, seg: 8 });
}

/** 증기 회전포. 옆구리의 태엽이 풀리면 비틀린 황동 관 다발이 돈다. */
function rotary(): Shape {
  const m = BRIGHT;
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  const f = new Frame(s, [x, 0, z]);
  clamps(f, 1.25, [-0.5, -2.4], 1, m);
  kettle(f, -0.62, 1.02, m);
  // 태엽통을 안은 여덟 모 몸통
  tier(f, -1.52, 1.7, 0.26, m.main);
  tier(f, -2.24, 1.5, 1.3, m.under);
  tier(f, -2.92, 1.7, 0.3, m.main);
  f.lathe([0, 0, 0], [[0.8, 3.02], [0.98, 3.08], [0.98, 3.24], [0.84, 3.3], [0.76, 3.3], [0.76, 3.04]], m.main, { rot: DOWN, seg: 24, paints: { 1: m.edge, 2: m.edge, 4: m.deep } });
  mainspring(new Frame(s, [x + 0.76, -2.2, z], [0, 90, 0]), 0.86, m);
  for (const side of [-1, 1]) hose(f, [[0.0, -1.1, side * 0.86], [0.02, -1.4, side * 1.12], [0.02, -1.96, side * 1.1], [0.0, -2.3, side * 0.76]], 0.17, m.iron, m.edge);

  const g = new Sink();
  const h = new Frame(g, [0, 0, 0], DOWN);
  const long = -(y + 3.3);
  const spin = (i: number, t: number): Vec3 => {
    const a = (i / 6) * Math.PI * 2 + smooth(t) * 2.2;
    return [Math.sin(a) * 0.53, (long + 0.1) * t - 0.3, Math.cos(a) * 0.53];
  };
  for (let i = 0; i < 6; i++) {
    h.tube(Array.from({ length: 9 }, (_, k) => spin(i, k / 8)), 0.245, i % 2 ? m.main : m.under, { steps: 13, seg: 9 });
    const [mx, , mz] = spin(i, 1);
    h.lathe([mx, 0, mz], [[0.27, long - 0.5], [0.33, long - 0.46], [0.33, long - 0.36], [0.27, long - 0.32], [0.38, long - 0.03], [0.37, long], [0.27, long], [0.17, long - 0.24], [0, long - 0.24]], m.edge, { seg: 12, paints: { 1: m.under, 5: m.main, 6: m.deep, 7: m.deep } });
  }
  h.lathe([0, 0, 0], [[0.24, long - 0.5], [0.3, long - 0.36], [0.3, long - 0.24], [0.14, long - 0.18], [0, long - 0.02]], m.edge, { seg: 10 });
  // 몸통 밑에서 태엽과 맞물리는 큰 톱니와, 관 다발의 허리를 묶는 고리
  cog(h, 0.22, 0.98, 0.3, 16, m.main, m.edge);
  cog(h, 1.86, 0.84, 0.32, 14, m.main, m.under);
  return { still: s, moving: g };
}

/** 연밥 나팔총. 여덟 널로 짠 나팔의 바닥에 뚫린 일곱 구멍이 한꺼번에 뿜는다. */
function scatter(): Shape {
  const m = TAKEN;
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  const f = new Frame(s, [x, 0, z]);
  clamps(f, 1.3, [-0.5, -2.4], 1.1, m);
  kettle(f, -0.66, 1.06, m);
  tier(f, -1.62, 1.74, 0.28, m.main);
  tier(f, -2.26, 1.5, 1.1, m.under);
  // 화약 단지를 감은 붉은 판
  for (const a of [45, 90, 135]) new Frame(s, [x + Math.sin(a * DEG) * 0.74, -2.26, z + Math.cos(a * DEG) * 0.74], [0, a, 0]).steps(0.56, 0.86, [0, 0, 0], [m.main, m.accent], 0.1, 0.06);
  tier(f, -2.94, 1.8, 0.34, m.main);
  tier(f, -3.2, 1.5, 0.24, m.edge);
  for (const side of [-1, 1]) hose(f, [[0.0, -1.16, side * 0.88], [0.02, -1.46, side * 1.14], [0.02, -2.0, side * 1.14], [0.0, -2.36, side * 0.78]], 0.18, m.iron, m.edge);

  const g = new Sink();
  const h = new Frame(g, [0, 0, 0], DOWN);
  const long = -(y + 3.3);
  h.lathe([0, 0, 0], [[0.56, -0.9], [0.56, 0.3], [0.7, 0.36], [0.7, 0.62], [0.56, 0.66], [0.56, 0.9]], m.under, { seg: 20, paints: { 1: m.edge, 2: m.main, 3: m.edge } });
  const bell: Outline = [[0.6, 0.78], [0.64, 1.4], [0.8, 2.0], [1.08, 2.5], [1.34, long - 0.24], [1.4, long - 0.06]];
  staves(h, bell, { count: 8, thick: 0.2, fill: (at) => (at < 0.9 ? 0.98 : at > long - 0.2 ? 0.8 : 0.93), face: m.main, side: m.edge, bevel: 0.045 });
  staves(h, inset(bell.slice(1, 5), -0.09), { count: 8, thick: 0.13, fill: 0.44, face: m.under, side: m.edge });
  h.lathe([0, 0, 0], [[1.24, long - 0.02], [1.02, long - 0.3], [0, long - 0.3]], m.deep, { seg: 16, paints: { 0: m.under } });
  for (let i = 0; i < 7; i++) {
    const [a, r] = [(i / 6) * Math.PI * 2, i === 6 ? 0 : 0.64];
    h.lathe([Math.sin(a) * r, 0, Math.cos(a) * r], [[0.3, long - 0.32], [0.3, long - 0.08], [0.25, long], [0.2, long - 0.03], [0.17, long - 0.22], [0, long - 0.22]], m.edge, { seg: 10, paints: { 0: m.main, 3: m.deep, 4: m.fire } });
  }
  cog(h, 1.5, 0.84, 0.3, 14, m.accent, m.edge);
  return { still: s, moving: g };
}

/** 소리굽쇠. 축(+y)의 앞뒤로 갈라진 두꺼운 두 가지가 from에서 tip까지 뻗고, 끝에 층진 추를 물었다. */
function fork(f: Frame, from: number, tip: number, half: number, wide: number, deep: number, m: Metal): void {
  const [out, inn] = [half + wide / 2, half - wide / 2];
  const bend = from + out;
  const arc = (r: number): [number, number][] => Array.from({ length: 9 }, (_, i) => [Math.cos((1 + i / 8) * Math.PI) * r, Math.sin((1 + i / 8) * Math.PI) * r]);
  f.extrude([...arc(out), ...arc(inn).reverse()], deep, [0, bend, 0], m.main, { rot: [0, -90, 0], edgePaint: m.main, bevel: 0.07 });
  for (const side of [-1, 1]) {
    f.box([deep, tip - bend - 0.1, wide], [0, (tip + bend - 0.1) / 2, side * half], m.main, { cut: [[1, 0, side, 0.86], [-1, 0, side, 0.86]], bevel: 0.05, faces: [{ dir: [0, 0, side], inset: 0.1, depth: 0.05, paint: m.edge }, { dir: [1, 0, 0], inset: 0.1, depth: 0.04, paint: m.under }, { dir: [-1, 0, 0], inset: 0.1, depth: 0.04, paint: m.under }] });
    f.box([0.07, tip - bend - 0.7, 0.05], [0, (tip + bend - 0.6) / 2, side * inn], m.vein, { bevel: 0, omit: [0, 0, side] });
    for (const [y, high, grow, paint] of [[tip - 0.09, 0.18, -0.1, m.main], [tip - 0.3, 0.32, 0.2, m.edge], [tip - 0.54, 0.18, 0.1, m.accent], [bend + 0.12, 0.24, 0.12, m.accent]] as const) f.box([deep + grow, high, wide + grow], [0, y, side * half], paint, { cut: [[1, 0, side, 0.86], [-1, 0, side, 0.86]], bevel: 0.05 });
  }
}

/** 울림통에 꽂은 소리굽쇠. 떨리는 두 가지 사이로 빛이 흐른다. */
function beam(): Shape {
  const m = DROWNED;
  const [x, y, z] = GUN_MUZZLE;
  const s = new Sink();
  const f = new Frame(s, [x, 0, z]);
  clamps(f, 1.2, [-0.5, -2.0], 0.9, m);
  // 층층이 쌓은 여덟 모 울림통. 지붕도 단으로 오른다
  tier(f, 0.13, 1.16, 0.22, m.edge);
  tier(f, 0.32, 0.84, 0.2, m.main);
  f.lathe([0, 0, 0], [[0.26, 0.4], [0.26, 0.52], [0.18, 0.56], [0, 0.56]], m.accent, { seg: 12 });
  tier(f, -0.1, 1.46, 0.28, m.under);
  tier(f, -1.18, 1.66, 1.9, m.main);
  tier(f, -2.22, 1.86, 0.3, m.edge);
  tier(f, -2.48, 1.5, 0.26, m.under);
  tier(f, -2.76, 1.2, 0.34, m.main);
  f.lathe([0, 0, 0], [[0.5, 2.9], [0.56, 2.94], [0.56, 3.04], [0.42, 3.06], [0.42, 2.8]], m.edge, { rot: DOWN, seg: 18, paints: { 3: m.deep } });
  // 겉으로 난 소리 구멍. 고리가 안으로 층층이 든다
  const o = new Frame(s, [x + 0.83, -1.14, z], [0, 90, 0]);
  o.lathe([0, 0, 0], [[0.62, -0.05], [0.62, 0.08], [0.54, 0.13], [0.48, 0.13], [0.46, 0.05], [0.4, 0.05], [0.38, -0.02], [0.32, -0.02], [0.3, -0.05]], m.edge, { rot: FORE, seg: 24, paints: { 3: m.deep, 4: m.accent, 5: m.deep, 6: m.accent, 7: m.deep } });
  o.lathe([0, 0, 0], [[0.34, 0.0], [0.17, 0.0], [0.17, 0.05], [0.1, 0.09], [0, 0.1]], m.deep, { rot: FORE, seg: 12, paints: { 1: m.edge, 2: m.core, 3: m.core } });
  for (let i = 0; i < 8; i++) o.box([0.07, 0.34, 0.09], [Math.sin(i * 45 * DEG) * 0.34, Math.cos(i * 45 * DEG) * 0.34, 0.03], m.main, { rot: [0, 0, -i * 45], bevel: 0.015, omit: [0, 0, -1] });

  const g = new Sink();
  const h = new Frame(g, [0, 0, 0], DOWN);
  const long = -(y + 3.0);
  h.lathe([0, 0, 0], [[0.22, -0.9], [0.22, 0.02], [0.32, 0.06], [0.32, 0.22], [0.2, 0.26]], m.iron, { seg: 14, paints: { 1: m.edge, 2: m.edge, 3: m.edge } });
  fork(h, 0.18, long, 0.45, 0.36, 0.56, m);
  for (const t of [0.42, 0.62, 0.82]) h.gem([0, long * t, 0], 0.12, 0.46, m.core);
  return { still: s, moving: g };
}

/** 묵언의 왼팔 연발포. 뼈대만 두른 화덕에서 달아오른 세 관이 물러나며 뿜는다. */
function burster(): Shape {
  const m = SCORCHED;
  const [x, y, z] = MUTE_GUN_MUZZLE;
  const s = new Sink();
  const f = new Frame(s, [x, 0, z]);
  clamps(f, 1.5, [-0.55, -2.55], 1.3, m);
  // 겉판을 못 씌운 화덕. 갈빗대 사이로 속불이 보인다
  f.lathe([0, 0, 0], [[0.3, -2.2], [0.66, -1.9], [0.76, -1.2], [0.64, -0.5], [0.3, -0.2]], m.deep, { seg: 14 });
  for (let i = 0; i < 7; i++) {
    const a = (i * 360) / 7 + 14;
    const [c, n] = [Math.cos(a * DEG), Math.sin(a * DEG)];
    f.box([0.05, 0.86, 0.1], [n * 0.75, -1.2, c * 0.75], m.fire, { rot: [0, a - 90, 0], bevel: 0.015 });
    f.extrude([[0.42, -2.3], [0.96, -1.98], [1.18, -1.2], [1.0, -0.42], [0.42, -0.02], [0.42, -0.36], [0.78, -0.64], [0.9, -1.2], [0.76, -1.8], [0.42, -2.04]], 0.3, [0, 0, 0], i % 3 ? m.main : m.accent, { rot: [0, a + 25.7 - 90, 0], edgePaint: m.edge, bevel: 0.06 });
  }
  f.lathe([0, 0, 0], [[0.95, -1.4], [1.22, -1.38], [1.28, -1.32], [1.28, -1.08], [1.22, -1.02], [0.95, -1.0]], m.under, { seg: 24, paints: { 1: m.edge, 3: m.edge } });
  f.lathe([0, 0, 0], [[0.66, -0.34], [0.74, -0.2], [0.74, 0.06], [0.44, 0.1], [0.44, 0.4], [0.56, 0.44], [0.56, 0.6], [0.34, 0.62], [0.34, 0.3], [0, 0.3]], m.main, { seg: 18, paints: { 1: m.edge, 4: m.edge, 5: m.edge, 7: m.deep, 8: m.fire } });
  // 세 관을 무는 층진 턱. 아래 톱니는 이가 빠졌다
  tier(f, -2.3, 1.7, 0.34, m.main);
  tier(f, -2.68, 2.04, 0.44, m.under);
  cog(f, -3.02, 1.04, 0.3, 14, m.main, m.edge, [3, 4, 9]);
  hose(f, [[0.0, 0.0, -0.5], [0.3, 0.2, -1.3], [0.36, -1.0, -1.66], [0.2, -2.6, -0.98]], 0.22, m.iron, m.edge);

  const g = new Sink();
  const h = new Frame(g, [0, 0, 0], DOWN);
  const long = -(y + 3.2);
  // 굵기가 저마다 다른 세 관을 이 빠진 톱니로 묶었다
  for (const [i, k, paint] of [[0, 1.12, m.main], [1, 0.96, m.accent], [2, 1.02, m.under]] as const) {
    const a = ((i * 120 + 90) * Math.PI) / 180;
    h.lathe([Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42], [[0.3 * k, -0.6], [0.3 * k, long * 0.34], [0.38 * k, long * 0.37], [0.38 * k, long * 0.48], [0.3 * k, long * 0.51], [0.3 * k, long * 0.82], [0.46 * k, long - 0.06], [0.44 * k, long], [0.31 * k, long], [0.2, long * 0.84], [0, long * 0.84]], paint, { seg: 15, paints: { 1: m.edge, 3: m.edge, 5: m.edge, 6: m.edge, 7: m.edge, 8: m.deep, 9: m.fire } });
  }
  cog(h, long * 0.2, 0.84, 0.3, 13, m.under, m.edge, [2, 3]);
  cog(h, long * 0.64, 0.84, 0.3, 13, m.under, m.edge, [6, 7, 11]);
  return { still: s, moving: g };
}

// ---- 어깨 발사대. 움직이는 덩어리는 뒤로 젖혀지는 뚜껑이고, 경첩을 원점으로 깎는다 ----

interface PodStyle {
  count: number;
  metal: Metal;
  /** 관의 길이와 구멍의 반지름. */
  high: number;
  bore: number;
  /** 옆에 선 기둥 관마다 [좌우, 앞뒤 자리, 반지름, 뚜껑 위로 솟는 높이]. 안쪽 것은 머리가 돌 자리를 비우려고 가늘다. */
  flank: readonly (readonly [number, number, number, number])[];
}

const POD_STYLES: Readonly<Record<Line, PodStyle>> = {
  dawn: { count: 8, metal: BRIGHT, high: 1.7, bore: 0.155, flank: [[-1, -0.34, 0.16, 0.36], [1, -0.12, 0.35, 1.02]] },
  mute: { count: 2, metal: TAKEN, high: 2.1, bore: 0.42, flank: [] },
  after: { count: 16, metal: DROWNED, high: 1.5, bore: 0.15, flank: [[-1, -0.74, 0.16, 0.2], [1, -0.66, 0.33, 0.66]] },
};

/** 발사대의 가로와 세로 크기. */
function podSize(style: PodStyle): [number, number] {
  const [cols, rows] = podGrid(style.count);
  return cols < 4 ? [cols * 1.16 + 0.1, 1.35] : [cols * 0.42 + 0.1, rows * 0.4 + 0.42];
}
/** 뚜껑의 경첩. */
const podHinge = (style: PodStyle): Vec3 => [POD_TOP[0], POD_TOP[1] + 0.02, POD_TOP[2] - podSize(style)[1] / 2];

/** 관의 구멍과, 그 속에 앉은 황동 구체. */
function nest(f: Frame, x: number, z: number, bore: number, rim: number, seg: number, m: Metal): void {
  f.lathe([x, 0, z], [[rim, -0.2], [rim, 0], [bore, 0], [bore, -bore * 2.2], [0, -bore * 2.2]], m.edge, { seg, paints: { 2: m.deep, 3: m.deep } });
  const ball = bore * 0.92;
  f.lathe([x, -ball - 0.02, z], [[ball, -ball * 0.1], [ball, ball * 0.1], [ball * 0.72, ball * 0.7], [0, ball]], m.accent, { seg: seg - 2, paints: { 0: m.vein, 2: m.edge } });
}

/** 오르간 관의 입. 어두운 틈 위로 윗입술이, 아래로 턱이 물린다. 겉이 +z를 본다. */
function mouth(f: Frame, x: number, y: number, z: number, r: number, m: Metal): void {
  const flat = { bevel: 0, omit: [0, 0, -1] } as const;
  f.box([r * 1.24, r * 0.7, 0.1], [x, y, z + r * 0.86], m.deep, flat);
  f.box([r * 1.44, r * 1.2, 0.16], [x, y + r * 0.95, z + r * 0.84], m.edge, { ...flat, top: [0.56, 1] });
  f.box([r * 1.5, r * 0.36, 0.2], [x, y - r * 0.53, z + r * 0.88], m.edge, flat);
}

/** 옆에 선 기둥 관. 층진 받침을 밟고 서서, 여덟 모 기둥머리에 황동 구체를 이고 있다. */
function pillar(f: Frame, x: number, z: number, r: number, low: number, top: number, m: Metal): void {
  const g = new Frame(f.s, f.at([x, 0, z]));
  tier(g, low + 0.12, r * 2.5, 0.24, m.main);
  tier(g, low + 0.32, r * 2.14, 0.18, m.under);
  g.lathe([0, 0, 0], [[r, low + 0.4], [r, top - 0.42], [r * 1.16, top - 0.38], [r * 1.16, top - 0.28], [r * 0.94, top - 0.24], [r * 0.94, top - 0.1], [r * 1.2, top]], m.main, { seg: 12, paints: { 1: m.edge, 2: m.edge, 3: m.edge, 4: m.under, 5: m.edge } });
  g.lathe([0, 0, 0], [[r * 0.9, low + 1.2], [r * 1.2, low + 1.22], [r * 1.2, low + 1.36], [r * 0.9, low + 1.38]], m.under, { seg: 12, paints: { 1: m.edge } });
  tier(g, top + 0.08, r * 2.7, 0.2, m.main);
  tier(g, top + 0.22, r * 2.1, 0.12, m.under);
  const orb = (deg: number, k = 1): [number, number] => [Math.cos(deg * DEG) * r * 1.06 * k, top + 0.28 + r * 0.84 + Math.sin(deg * DEG) * r * 1.06 * k];
  g.lathe([0, 0, 0], [[r * 0.7, top + 0.27], orb(-46), orb(-28), orb(-9), orb(-8, 1.08), orb(8, 1.08), orb(9), orb(30), orb(52), orb(70), orb(71, 1.06), orb(90, 1.04)], m.main, { seg: 12, paints: { 0: m.vein, 3: m.edge, 4: m.edge, 5: m.edge, 9: m.edge, 10: m.edge } });
  mouth(g, 0, low + 0.7, 0, r, m);
}

/** 바람통 위에 선 오르간. 관마다 황동 구체를 하나씩 물고, 바깥에 큰 기둥 관이, 안쪽에 가는 관이 섰다. */
function launcher(style: PodStyle): Shape {
  const { metal: m, high, bore, count, flank } = style;
  const [w, d] = podSize(style);
  const [x, top, z] = POD_TOP;
  const fat = count < 4;
  const s = new Sink();
  const f = new Frame(s, [x, top, z]);
  const g = new Sink();
  const lid = new Frame(g, [0, 0, 0]);
  const low = -high;
  const front = ((podGrid(count)[1] - 1) / 2) * 0.4;
  for (let i = 0; i < count; i++) {
    const cell = podCell(count, i);
    const [cx, cz] = [cell[0] - x, cell[2] - z];
    const at = new Frame(s, [cell[0], top, cell[2]]);
    const cap = new Frame(g, [cx, 0.06, cz + d / 2]);
    if (fat) {
      // 널로 짠 배부른 항아리. 뚜껑은 갈고리 여섯이 움켜쥔 반구다
      staves(at, [[0.34, low], [0.47, low + 0.34], [0.56, low + 0.8], [0.55, low + 1.12], [0.46, -0.6]], { count: 8, thick: 0.16, fill: 0.97, face: m.main, side: m.edge, bevel: 0.035 });
      at.lathe([0, 0, 0], [[0.44, -0.66], [0.56, -0.62], [0.56, -0.42], [0.5, -0.38], [0.5, -0.2]], m.under, { seg: 20, paints: { 1: m.edge } });
      const dome: Outline = [[0.53, 0], [0.51, 0.16], [0.42, 0.33], [0.26, 0.46], [0.12, 0.5]];
      cap.lathe([0, 0, 0], [[0.47, 0], [0.46, 0.08], [0.4, 0.24], [0.28, 0.36], [0.12, 0.42], [0.12, 0.54], [0.17, 0.58], [0.1, 0.66], [0, 0.68]], m.accent, { seg: 20, paints: { 0: m.vein, 4: m.edge, 5: m.edge, 6: m.edge, 7: m.edge } });
      staves(cap, dome, { count: 6, thick: 0.1, fill: 0.34, face: m.edge, side: m.main, bevel: 0.02 });
      nest(f, cx, cz, bore, 0.54, 20, m);
    } else {
      const r = bore + 0.042;
      at.lathe([0, 0, 0], [[r * 0.4, low + 0.1], [r * 0.94, low + 0.36], [r * 0.94, -0.2]], m.under, { seg: count > 8 ? 8 : 11, paints: { 0: m.edge } });
      // 뚜껑마다 반쯤 솟은 구체
      cap.lathe([0, 0, 0], [[0.2, 0], [0.2, 0.08], [0.165, 0.09], [0.165, 0.13], [0.145, 0.22], [0.085, 0.29], [0, 0.315]], m.edge, { seg: count > 8 ? 7 : 10, paints: { 2: m.vein, 3: m.main, 4: m.main, 5: m.edge } });
      nest(f, cx, cz, bore, r, count > 8 ? 8 : 11, m);
      // 앞줄에는 오르간 관의 입이 난다. 가운데로 갈수록 낮다
      if (cz > front - 0.01) mouth(at, 0, low + (Math.abs(cx) < 0.3 ? 0.56 : 0.72), 0, r, m);
    }
  }
  const slab = (y: number, wide: number, tall: number, deep: number, paint: Paint, off = 0): void => void f.box([wide, tall, deep], [off, y, 0], paint, { cut: around(0.86), bevel: Math.min(tall * 0.22, 0.08) });
  // 관 다발의 허리를 묶는 띠와, 관이 밟고 선 문턱
  if (!fat) slab(-0.42, w + 0.04, 0.26, d - 0.06, m.main);
  slab(low + 0.1, w - 0.04, 0.26, d - 0.1, m.edge);
  // 층층이 좁아지는 바람통. 가장 넓은 층에 꺾임무늬 한 줄을 두른다
  // 기둥은 머리가 젖혀지는 뚜껑에 닿지 않을 만큼 비켜 선다
  const beside = (r: number): number => w / 2 - 0.04 + r * 1.35;
  const reach = (side: number): number => {
    const r = flank.find((p) => p[0] === side)?.[2];
    return r ? beside(r) + r * 1.3 : w / 2 + 0.06;
  };
  const wide = reach(-1) + reach(1);
  const off = (reach(1) - reach(-1)) / 2;
  slab(low - 0.16, wide, 0.46, d + 0.12, m.main, off);
  slab(low - 0.5, wide - 0.5, 0.26, d - 0.22, m.under, off);
  slab(low - 0.74, wide - 1.06, 0.26, d - 0.5, m.main, off);
  for (const turn of [0, 180]) meander(new Frame(s, [x + off, top + low - 0.16, z], [0, turn, 0]), wide - 0.7, 0.28, count === 8 ? 6 : 5, [0, 0, d / 2 + 0.07], m.edge);
  for (const [side, pz, r, up] of flank) pillar(f, side * beside(r), pz, r, low + 0.06, up, m);
  // 경첩을 붙드는 귀
  for (const side of [-1, 1]) f.box([0.16, 0.7, 0.26], [side * w * 0.36, -0.26, -d / 2 + 0.02], m.iron, { bevel: 0.035 });
  stem(s, [1.5, 2.2, -1.75], [x, top + low - 0.84, z], 0.74, m);

  lid.box([w - 0.1, 0.13, d - 0.12], [0, 0.06, d / 2], m.under, { cut: around(0.86), bevel: 0.035, faces: [{ dir: [0, -1, 0], inset: 0.12, depth: 0.04, paint: m.deep, then: { inset: 0.1, depth: -0.03, paint: m.main } }] });
  lid.lathe([-w * 0.42, 0.02, 0], [[0, 0], [0.12, 0], [0.12, w * 0.84], [0, w * 0.84]], m.iron, { rot: ASIDE, seg: 10 });
  return { still: s, moving: g };
}

// ---- 어깨 포. 움직이는 덩어리는 축을 원점으로, 포구가 +z를 보게 깎는다. 포열만 뒤로 밀린다 ----

interface GunSet {
  pedestal: Sink;
  /** 축을 따라 도는 몸통과, 그 안에서 뒤로 밀리는 포열. */
  breech: Sink;
  barrel: Sink;
}

/** 두꺼운 톱니 반원 둘이 울림통을 양옆에서 무는 받침. 옛 공성포의 포가처럼 층진 단 위에 앉는다. 안쪽 볼은 머리가 돌 자리를 비우려고 얇다. */
function cradle({ axis }: Swivel, root: Vec3, r: number, m: Metal, lost: readonly number[] = []): Sink {
  const s = new Sink();
  const f = new Frame(s, axis);
  const R = r + 0.42;
  const half = (size: number, rise: number, step: number, tooth: boolean): [number, number][] => [...(tooth ? teeth(size, 0.14, 11, -180, 0, lost) : Array.from({ length: 13 }, (_, i): [number, number] => [-Math.cos((i / 13) * Math.PI) * size, -Math.sin((i / 13) * Math.PI) * size])), [size, 0], [size, rise], [size * 0.62, rise], [size * 0.62, rise + step], [-size * 0.62, rise + step], [-size * 0.62, rise], [-size, rise]];
  for (const side of [-1, 1]) {
    const inner = side > 0;
    const c = new Frame(s, [axis[0] + side * (r + (inner ? 0.13 : 0.26)), axis[1], axis[2]], [0, side * 90, 0]);
    c.extrude(half(R, 0.1, 0.3, true), inner ? 0.18 : 0.32, [0, 0, 0], m.under, { edgePaint: m.main, bevel: 0.05 });
    if (inner) {
      c.extrude(half(R * 0.76, 0.02, 0.24, false), 0.09, [0, 0, 0.12], m.main, { edgePaint: m.edge, bevel: 0.03 });
      c.lathe([0, 0, 0.16], [[0.54, 0], [0.54, 0.05], [0.4, 0.06], [0.4, 0.02], [0.2, 0.02], [0.2, 0.06], [0, 0.08]], m.edge, { rot: FORE, seg: 18, paints: { 2: m.deep, 3: m.deep } });
      continue;
    }
    c.extrude(half(R * 0.76, 0.02, 0.24, false), 0.2, [0, 0, 0.2], m.main, { edgePaint: m.edge, bevel: 0.05 });
    c.lathe([0, 0, 0.26], [[0.56, 0], [0.56, 0.16], [0.46, 0.2], [0.46, 0.3], [0.32, 0.34], [0.32, 0.24], [0.16, 0.24], [0.16, 0.38], [0.08, 0.44], [0, 0.44]], m.under, { rot: FORE, seg: 20, paints: { 1: m.edge, 3: m.edge, 4: m.deep, 5: m.deep, 6: m.edge, 7: m.edge, 8: m.edge } });
  }
  const wide = (r + 0.26) * 2;
  f.box([wide + 0.28, 0.36, 1.5], [-0.11, -R - 0.04, 0], m.main, { cut: around(0.84), bevel: 0.07 });
  f.box([wide - 0.1, 0.3, 1.2], [0, -R - 0.34, 0], m.under, { cut: around(0.84), bevel: 0.06 });
  stem(s, root, [axis[0], axis[1] - R - 0.4, axis[2]], 0.92, m);
  return s;
}

/** 포가에 물린 울림통. 어느 쪽으로 돌아도 같은 구체라서 나팔이 하늘까지 눕고 선다. 앞은 여덟 모 단이 층층이 좁아져 나팔목을 문다. */
function chamber(r: number, neck: number, front: number, m: Metal): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0], FORE);
  const p = (deg: number, k = 1): [number, number] => [Math.cos(deg * DEG) * r * k, Math.sin(deg * DEG) * r * k];
  f.lathe([0, 0, 0], [p(-64), p(-48), p(-32), p(-16), p(-15, 1.06), p(15, 1.06), p(16), p(32), p(48), p(66)], m.main, { seg: 24, paints: { 3: m.edge, 4: m.under, 5: m.edge } });
  // 꼬리 마개
  f.lathe([0, 0, 0], [[0, -r - 0.24], [0.16, -r - 0.24], [0.2, -r - 0.1], [0.42, -r - 0.08], [0.46, -r + 0.02], [0.46, -r + 0.12], [0.64, -r + 0.16], [0.64, -r + 0.3]], m.under, { seg: 18, paints: { 0: m.edge, 1: m.edge, 3: m.edge, 5: m.edge } });
  const [a, b] = [r * 0.72, front - 0.1];
  const step = (b - a) / 3;
  [m.main, m.under, m.main].forEach((paint, i) => tier(f, a + step * (i + 0.5), r * 1.62 + (neck * 2 + 0.34 - r * 1.62) * (i / 2), step + 0.04, paint));
  f.lathe([0, 0, 0], [[neck + 0.12, b - 0.04], [neck + 0.12, front - 0.03], [neck + 0.09, front], [neck, front], [neck, b + 0.01], [0, b + 0.01]], m.edge, { seg: 22, paints: { 3: m.deep, 4: m.deep } });
  // 위아래의 층진 눈. 접었을 때는 아래 것이 앞을 본다
  for (const side of [-1, 1]) new Frame(s, [0, 0, 0], [side > 0 ? 0 : 180, 0, 0]).lathe([0, r * 1.06 - 0.1, 0], [[0.4, -0.1], [0.4, 0.12], [0.33, 0.16], [0.29, 0.1], [0.2, 0.1], [0.2, 0.18], [0.13, 0.2], [0.12, 0.15], [0, 0.17]], m.under, { seg: 16, paints: { 1: m.edge, 2: m.deep, 3: m.deep, 5: m.edge, 7: m.vein } });
  return s;
}

interface Horn {
  metal: Metal;
  neck: number;
  /** 여덟 모 몸통의 겉선. 뒤에서 앞으로 가며 굵어진다. */
  body: Outline;
  /** 몸통에 두른 고리마다 [반지름, 자리, 두께]. 앞으로 갈수록 커지고, 첫 고리에만 톱니가 난다. */
  rings: readonly Vec3[];
  lost?: readonly number[];
  /** 매단 울림쇠. long은 장마다의 길이이고 0이면 비었다. 0번이 아래, 가운데 번호가 위다. */
  bars: { out: number; from: number; thick: number; long: readonly number[] };
  /** 벌어진 입. 널 count장을 짜고 두꺼운 테를 두른다. 맨 위 널에는 창이 나서, 접으면 후광의 가시가 그리로 지나간다. lost에 적은 널은 달지 못했다. */
  bell: { line: Outline; rim: Outline; count: number; thick: number; lost?: readonly number[] };
}

/** 층진 나팔. 살창 같은 목으로 뻗어 나오고, 울림쇠를 두른 몸통 끝에서 두꺼운 꽃잎으로 벌어진다. 접으면 목이 울림통 속으로 들어간다. */
function horn(front: number, rear: number, spec: Horn): Sink {
  const { metal: m, neck, body, rings, bars, bell } = spec;
  const g = new Sink();
  const f = new Frame(g, [0, 0, 0], FORE);
  const root = body[0]![1];
  const end = body[body.length - 1]!;
  // 목은 여섯 살과 고리 셋뿐이라, 뻗어 나왔을 때 속의 빛이 드러난다
  for (let i = 0; i < 6; i++) f.lathe([Math.sin((i * 60 + 30) * DEG) * (neck - 0.1), 0, Math.cos((i * 60 + 30) * DEG) * (neck - 0.1)], [[0.1, rear], [0.1, root + 0.05]], m.main, { seg: 8 });
  f.lathe([0, 0, 0], [[0, rear], [neck * 0.27, rear], [neck * 0.27, root]], m.core, { seg: 8, paints: { 0: m.iron } });
  for (const t of [0.25, 0.6]) collar(f, front + (root - front) * t, neck - 0.24, neck + 0.07, 0.24, m.under, m.edge, 16);
  // 여덟 모 몸통과 고리
  staves(f, body, { count: 8, thick: 0.14, fill: 0.99, face: m.under, side: m.edge, bevel: 0.035 });
  rings.forEach(([out, y, thick], i) => {
    if (i) collar(f, y, end[0] * 0.8, out, thick, m.main, m.edge);
    else cog(f, y, out, thick, 14, m.main, m.edge, spec.lost);
  });
  // 울림쇠. 큰 고리에 매달려 아래 고리 쪽으로 늘어진다
  bars.long.forEach((long, i) => {
    if (!long) return;
    const a = (i * 360 * DEG) / bars.long.length;
    const b = bars.thick;
    f.lathe([Math.sin(a) * bars.out, 0, Math.cos(a) * bars.out], [[0, bars.from - long], [b * 0.7, bars.from - long], [b, bars.from - long + 0.05], [b, bars.from - 0.22], [b * 0.5, bars.from - 0.16], [b * 0.5, bars.from + 0.04]], i % 2 ? m.main : m.edge, { seg: 8, paints: { 4: m.iron } });
  });
  // 입. 널마다 바깥에 판을 덧대고, 안에 단을 새기고, 끝에 두꺼운 테를 두른다
  const { line, rim, count, thick, lost = [] } = bell;
  const up = count / 2;
  const plank = { count, thick, fill: 0.97, face: m.under, side: m.edge, bevel: 0.045 } as const;
  const top = Array.from({ length: count }, (_, i) => i).filter((i) => i !== up);
  const solid = [up, ...lost];
  staves(f, line, { ...plank, skip: solid });
  staves(f, [line[0]!, [line[0]![0] + 0.01, line[0]![1] + 0.12]], { ...plank, skip: top });
  staves(f, inset(line.slice(1), -0.09), { ...plank, face: m.main, thick: 0.13, fill: 0.62, skip: solid });
  staves(f, rim, { ...plank, thick: thick * 1.4, fill: 0.985, face: m.main, skip: lost });
  staves(f, inset(line.slice(1), thick - 0.02), { ...plank, face: m.main, thick: 0.09, fill: 0.6, bevel: 0.025, skip: solid });
  // 목구멍은 계단처럼 좁아지고 끝에서 빛난다
  const deep = root + 0.3;
  const mouthAt = line[0]![1] + 0.12;
  const throat: [number, number][] = [];
  const paints: Record<number, Paint> = {};
  for (let i = 0; i < 4; i++) {
    const [r, y] = [line[0]![0] - thick + 0.03 - (line[0]![0] - thick - neck * 0.72) * (i / 3), mouthAt + (deep - mouthAt) * (i / 4)];
    paints[throat.length] = m.edge;
    throat.push([r, y], [r - 0.06, y - 0.02]);
  }
  throat.push([neck * 0.72 - 0.08, deep], [0, deep]);
  paints[throat.length - 2] = m.core;
  f.lathe([0, 0, 0], throat, m.deep, { seg: 20, paints });
  f.gem([0, deep + (mouthAt - deep) * 0.6, 0], neck * 0.3, (mouthAt - deep) * 1.4, m.core);
  return g;
}

/** 접힌 포열의 꼬리가 울림통 뒤로 삐져나오지 않는 자리. */
const tail = (r: number, front: number): number => Math.min(front - 0.15, TUCK - r - 0.1);
const SHOULDER: Vec3 = [-1.5, 2.2, -1.75];

/** 음조포. 울림통에서 자란 나팔이 소리로 때린다. */
function howitzer(): GunSet {
  const [r, neck, front] = [0.92, 0.44, 1.45];
  return {
    pedestal: cradle(CANNON, SHOULDER, r, BRIGHT),
    breech: chamber(r, neck, front, BRIGHT),
    barrel: horn(front, tail(r, front), {
      metal: BRIGHT, neck,
      body: [[0.52, 3.48], [0.53, 4.2], [0.58, 4.8], [0.7, 5.3]],
      rings: [[0.84, 3.64, 0.3], [0.88, 5.2, 0.36]],
      bars: { out: 0.74, from: 5.02, thick: 0.1, long: [1.16, 1.04, 0.92, 0.8, 0.68, 0.8, 0.92, 1.04] },
      bell: { line: [[0.8, 5.34], [0.84, 5.72], [1.06, 6.06], [1.5, 6.34]], rim: [[1.56, 6.18], [1.7, 6.26], [1.7, 6.5], [1.62, 6.6]], count: 8, thick: 0.18 },
    }),
  };
}

/** 성벽을 무너뜨리는 음조포. 짧고 굵으며, 울림쇠가 통나무만 하다. */
function siege(): GunSet {
  const [r, neck, front] = [0.98, 0.54, 1.5];
  return {
    pedestal: cradle(CANNON, SHOULDER, r, TAKEN),
    breech: chamber(r, neck, front, TAKEN),
    barrel: horn(front, tail(r, front), {
      metal: TAKEN, neck,
      body: [[0.6, 3.5], [0.6, 4.3], [0.64, 4.9], [0.76, 5.4]],
      rings: [[0.96, 3.72, 0.4], [0.9, 5.2, 0.36]],
      bars: { out: 0.75, from: 5.0, thick: 0.13, long: [1.02, 0.9, 0.7, 0, 0.7, 0.9] },
      bell: { line: [[0.84, 5.36], [0.9, 5.72], [1.1, 6.02], [1.34, 6.24]], rim: [[1.36, 6.0], [1.56, 6.1], [1.56, 6.48], [1.46, 6.6]], count: 6, thick: 0.24 },
    }),
  };
}

/** 꿰뚫는 소리굽쇠. 누운 두 가지 사이에 수정 바늘이 떨린다. */
function lance(): GunSet {
  const m = DROWNED;
  const [r, neck, front] = [0.8, 0.34, 1.3];
  const g = new Sink();
  const f = new Frame(g, [0, 0, 0], FORE);
  f.lathe([0, 0, 0], [[neck - 0.02, tail(r, front)], [neck - 0.02, 3.5], [neck + 0.2, 3.54], [neck + 0.2, 3.72]], m.under, { seg: 16, paints: { 1: m.edge, 2: m.edge } });
  // 앞으로 갈수록 커지는 울림판 셋
  for (const [y, out] of [[2.2, 0.44], [2.75, 0.52], [3.3, 0.62]] as const) collar(f, y, neck - 0.05, out, 0.2, m.main, m.edge, 18);
  fork(new Frame(g, [0, 0, 0], f.rot([0, 90, 0])), 3.6, CANNON.reach, 0.62, 0.42, 0.62, m);
  f.gem([0, 5.4, 0], 0.13, 2.3, m.core);
  return { pedestal: cradle(CANNON, SHOULDER, r, m), breech: chamber(r, neck, front, m), barrel: g };
}

/** 묵언의 어깨 포. 이 빠진 톱니에 짝이 안 맞는 울림쇠와 꽃잎을 단, 짓다 만 큰 나팔. */
function mortar(): GunSet {
  const [r, neck, front] = [1.08, 0.56, 1.3];
  return {
    pedestal: cradle(MUTE_CANNON, [-1.8, 3.0, -1.9], r, SCORCHED, [2, 3, 9]),
    breech: chamber(r, neck, front, SCORCHED),
    barrel: horn(front, tail(r, front), {
      metal: SCORCHED, neck,
      body: [[0.7, 3.12], [0.72, 3.6], [0.86, 4.2]],
      rings: [[1.02, 3.32, 0.36], [1.18, 4.16, 0.34]],
      lost: [4, 5, 12],
      bars: { out: 0.96, from: 3.98, thick: 0.15, long: [0.44, 0.44, 0, 0.44, 0.3, 0.44, 0, 0.36] },
      bell: { line: [[0.98, 4.24], [1.04, 4.46], [1.28, 4.72], [1.72, 4.94]], rim: [[1.76, 4.74], [1.92, 4.84], [1.92, 5.1], [1.84, 5.2]], count: 8, thick: 0.22, lost: [3, 4, 6] },
    }),
  };
}

// ---- 달고, 움직이기 ----

/** 어깨 포를 접어 두는 방향. 거의 곧게 세우고 조금 앞으로 기울인다. 뒤로 눕히면 벌어지는 날개가 포열을 뚫는다. 접는 동안에는 포열도 TUCK만큼 들어간다. */
const STOWED = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(-0.12, 0.98, 0.12).normalize());
const TUCK = 2.3;
/** 뚜껑을 연 각도(라디안). */
const LID = -1.9;
const FORWARD = new Vector3(0, 0, 1);

interface Model {
  /** 뼈에 다는 덩어리. */
  root: Object3D;
  still: Mesh;
  /** 도는 축과 그 안의 덩어리들. */
  pivot: Object3D;
  frame: Mesh | null;
  slider: Mesh;
}

/** 무엇을 싣나. foe는 상대만 쓰는 무기다. */
export type Arms = 'mute' | 'after' | null;

const geometries = new Map<string, readonly BufferGeometry[]>();

/** 모양은 처음 쓸 때 한 번만 깎는다. */
function carve(key: string, make: () => readonly Sink[], ...paints: readonly (readonly Swap[])[]): readonly BufferGeometry[] {
  let made = geometries.get(key);
  if (!made) {
    made = make().map((s) => paints.reduce((g, list) => repaint(g, list), s.toGeometry()));
    geometries.set(key, made);
  }
  return made;
}

const list = (s: Shape): readonly Sink[] => [s.still, s.moving];
const guns: Readonly<Record<Line, () => Shape>> = { dawn: rotary, mute: scatter, after: beam };
const cannons: Readonly<Record<Line, () => GunSet>> = { dawn: howitzer, mute: siege, after: lance };
const parts = (g: GunSet): readonly Sink[] => [g.pedestal, g.breech, g.barrel];

/** 총열이 도는 축. 계열이 달라도 총구가 같으니 축도 같다. */
const MUZZLE_AXIS: Readonly<Record<Line, number>> = { dawn: -3.3, mute: -3.3, after: -3.0 };

/** 여명이 싣는 무기의 모양. 받침, (포라면 포가,) 움직이는 덩어리의 차례다. */
export function armShapes(mount: Mount, line: Line, relic: boolean): readonly BufferGeometry[] {
  const make = { gun: () => list(guns[line]()), pod: () => list(launcher(POD_STYLES[line])), cannon: () => parts(cannons[line]()) }[mount];
  return carve(`${mount}-${line}${relic ? '-proto' : ''}`, make, ...(relic ? [PROTO] : []));
}

/** 움직이는 덩어리가 도는 축. 뼈를 기준으로 잡는다. */
export const armAxis = (mount: Mount, line: Line): Vec3 => ({ gun: (): Vec3 => [GUN_MUZZLE[0], MUZZLE_AXIS[line], GUN_MUZZLE[2]], pod: () => podHinge(POD_STYLES[line]), cannon: () => CANNON.axis })[mount]();

/** 상대가 처음부터 싣고 있는 무기. 없는 자리는 비어 있다. */
const OWN: Readonly<Record<'mute' | 'after', Readonly<Partial<Record<Mount, () => { shape: readonly BufferGeometry[]; axis: Vec3 }>>>>> = {
  mute: {
    gun: () => ({ shape: carve('foe-burster', () => list(burster())), axis: [MUTE_GUN_MUZZLE[0], -3.2, MUTE_GUN_MUZZLE[2]] }),
    cannon: () => ({ shape: carve('foe-mortar', () => parts(mortar())), axis: MUTE_CANNON.axis }),
  },
  after: {
    gun: () => ({ shape: carve('foe-beam', () => list(beam()), REVIVED), axis: [GUN_MUZZLE[0], MUZZLE_AXIS.after, GUN_MUZZLE[2]] }),
    pod: () => ({ shape: carve('foe-pod', () => list(launcher(POD_STYLES.after)), REVIVED), axis: podHinge(POD_STYLES.after) }),
  },
};
const MOUNTS = ['gun', 'pod', 'cannon'] as const satisfies readonly Mount[];

/** 기체 하나가 실은 무기 셋. 규칙이 쏘았다고 알리면 움직인다. */
export class Armory {
  readonly gun: Model;
  readonly pod: Model;
  readonly cannon: Model;
  private readonly recoil: Record<Mount, number> = { gun: 0, pod: 0, cannon: 0 };
  private spin = 0;
  private whirl = 0;
  private lid = 0;
  private podOpen = 0;
  private deploy = 0;
  private rotary = false;
  private readonly aim = new Quaternion();
  private readonly want = new Quaternion();
  private readonly dir = new Vector3();

  constructor(private readonly body: Body, material: Material, private readonly arms: Arms = null) {
    const model = (bone: BoneName, mesh = false): Model => {
      const make = (): Mesh => {
        const m = new Mesh(undefined, material);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };
      const root = new Object3D();
      const still = make();
      const pivot = new Object3D();
      const slider = make();
      const frame = mesh ? make() : null;
      root.add(still, pivot);
      if (frame) pivot.add(frame);
      pivot.add(slider);
      body.bones[bone].add(root);
      return { root, still, pivot, frame, slider };
    };
    this.gun = model('foreL');
    this.pod = model('chest');
    this.cannon = model('chest', true);
    for (const mount of MOUNTS) this.restore(mount);
  }

  /** 처음부터 싣고 있던 무기로 되돌린다. */
  restore(mount: Mount): void {
    if (!this.arms) return this.fit(mount, 'dawn', false);
    const own = OWN[this.arms][mount]?.();
    this[mount].root.visible = own !== undefined;
    if (own) this.fill(this[mount], own.shape, own.axis);
    if (mount === 'gun') this.rotary = false;
  }

  /** 무기가 뜯겨 나갔다. */
  strip(mount: Mount): void {
    this[mount].root.visible = false;
  }

  private fill(m: Model, shape: readonly BufferGeometry[], axis: Vec3): void {
    m.still.geometry = shape[0]!;
    if (m.frame) m.frame.geometry = shape[1]!;
    m.slider.geometry = shape[m.frame ? 2 : 1]!;
    m.pivot.position.set(...axis);
  }

  /** 이 자리에 이 계열의 무기를 싣는다. */
  fit(mount: Mount, line: Line, proto: boolean): void {
    const shape = armShapes(mount, line, proto);
    this[mount].root.visible = true;
    this.fill(this[mount], shape, armAxis(mount, line));
    if (mount !== 'gun') return;
    this.rotary = line === 'dawn';
    this.whirl = this.spin = 0;
  }

  get meshes(): Mesh[] {
    return MOUNTS.map((mount) => this[mount]).flatMap((m) => (m.root.visible ? [m.still, ...(m.frame ? [m.frame] : []), m.slider] : []));
  }

  reset(): void {
    this.recoil.gun = this.recoil.pod = this.recoil.cannon = 0;
    this.whirl = this.lid = this.podOpen = this.deploy = 0;
    this.aim.copy(STOWED);
    for (const { still, frame, slider } of [this.gun, this.pod, this.cannon]) for (const mesh of [still, frame, slider]) if (mesh) mesh.visible = true;
    this.update(0, null);
  }

  /** 쏘았다. */
  kick(mount: Mount): void {
    this.recoil[mount] = 1;
    if (mount === 'gun') this.whirl = 26;
    if (mount === 'pod') this.podOpen = 0.6;
  }

  /** aim은 어깨 포를 겨눌 세계의 방향. 없으면 접는다. */
  update(dt: number, aim: Vector3 | null): void {
    const { gun, pod, cannon, recoil } = this;
    recoil.gun *= Math.exp(-(this.rotary ? 26 : 11) * dt);
    recoil.cannon *= Math.exp(-5.5 * dt);
    this.whirl *= Math.exp(-2.6 * dt);
    this.spin = (this.spin + this.whirl * dt) % (Math.PI * 2);
    gun.pivot.rotation.y = this.rotary ? this.spin : 0;
    gun.slider.position.y = recoil.gun * (this.rotary ? 0.22 : 0.85);

    this.podOpen -= dt;
    this.lid += ((this.podOpen > 0 ? 1 : 0) - this.lid) * follow(this.podOpen > 0 ? 40 : 6, dt);
    pod.pivot.rotation.x = this.lid * LID;

    this.deploy = clamp(this.deploy + (aim ? dt / 0.13 : -dt / 0.45), 0, 1);
    if (aim) {
      const chest = this.body.bones.chest.getWorldQuaternion(this.want).invert();
      this.dir.copy(aim).applyQuaternion(chest);
      this.want.setFromUnitVectors(FORWARD, this.dir.normalize());
      this.aim.slerp(this.want, follow(24, dt));
    } else this.aim.slerp(STOWED, follow(7, dt));
    cannon.pivot.quaternion.copy(this.aim);
    cannon.slider.position.z = -recoil.cannon * 1.25 - (1 - smooth(this.deploy)) * TUCK;
  }
}
