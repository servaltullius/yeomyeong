// 묵언의 몸에 되풀이되는 꼴. 이가 빠진 톱니 테, 성벽처럼 끊긴 판 끝, 등뼈 마디, 쇠사슬이다.
import { arc, facets, oval, type Knot, type Shell, type ShellSpec } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { MU } from './foePaint';
import { sweep, type Skin } from './plates';
import { bolt, rounds } from './works';

/** 원점에 놓인 새 덩어리를 그린다. */
export function carve(draw: (f: Frame) => void): Sink {
  const s = new Sink();
  draw(new Frame(s, [0, 0, 0]));
  return s;
}

/** 왼쪽 몸의 좌표로 그린 것을 왼쪽이나 오른쪽에 붙인다. */
export function onSide(target: Sink, side: 'L' | 'R', draw: (f: Frame) => void): void {
  const one = carve(draw);
  target.append(side === 'L' ? one : one.mirrored());
}

/** 휘어 뻗는 길. t가 0에서 1까지 가는 동안 마디를 지나는 부드러운 곡선이다. */
export function trace(path: readonly Vec3[], t: number): Vec3 {
  const f = Math.min(Math.max(t, 0), 1) * (path.length - 1);
  const i = Math.min(Math.floor(f), path.length - 2), k = f - i;
  const p = (j: number): Vec3 => path[Math.min(Math.max(j, 0), path.length - 1)]!;
  return [0, 1, 2].map((a) => {
    const [p0, p1, p2, p3] = [p(i - 1)[a]!, p(i)[a]!, p(i + 1)[a]!, p(i + 2)[a]!];
    return 0.5 * (2 * p1 + (p2 - p0) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (3 * p1 - p0 - 3 * p2 + p3) * k * k * k);
  }) as unknown as Vec3;
}

/** 끝으로 갈수록 가늘어지는 뼈. sizes는 마디마다의 [너비, 두께]이고 두께가 out 쪽이다. */
export function bone(f: Frame, path: readonly Vec3[], sizes: readonly (readonly [number, number])[], paint: Paint, out: Vec3 | ((i: number) => Vec3) = [0, 0, 1], { pow = 2.6, n = 10, ...more }: Skin & { pow?: number; n?: number } = {}): Shell {
  return sweep(f, path, (_, i) => oval(sizes[i]![0] / 2, sizes[i]![1] / 2, pow, n), paint, out, { closed: true, plain: true, bevel: Math.min(...sizes.flat()) * 0.18, bend: 20, ...more });
}

/** 망치로 두드려 모를 낸 쇠막대. 등은 편평하고 out 쪽에 능선이 선다. 끝으로 갈수록 가늘어지는 발톱과 이와 갈비에 쓴다. */
export function forge(f: Frame, path: readonly Vec3[], sizes: readonly (readonly [number, number])[], paint: Paint, out: Vec3 | ((i: number) => Vec3) = [0, 0, 1], { side = 0.1, ...more }: Skin & { side?: number } = {}): Shell {
  const thin = Math.min(...sizes.flat());
  return sweep(f, path, (_, i) => {
    const [w, d] = [sizes[i]![0] / 2, sizes[i]![1] / 2];
    return [[-w * 0.8, -d, thin * 0.14], [-w, d * side, thin * 0.14], [0, d, thin * 0.14], [w, d * side, thin * 0.14], [w * 0.8, -d, thin * 0.14]];
  }, paint, out, { closed: true, plain: true, bevel: thin * 0.16, bend: 16, ...more });
}

/**
 * 몸통을 옆으로 감싸는 판. from도에서 to도까지 돌고, 앞이 0도, 바깥(+x)이 90도다.
 * profile은 세로 옆모습 [높이, 밖으로 나온 만큼, 능선]이고 t에 따라 달라질 수 있다. 끝(hi)이 to 쪽이다.
 */
export function girdle(f: Frame, at: Vec3, [from, to]: readonly [number, number], rx: number, rz: number, profile: (t: number) => readonly Knot[], paint: Paint, { n = 6, rise = () => 0, ...more }: Skin & { n?: number; rise?: (t: number) => number } = {}): Shell {
  const spot = (i: number): number => (from + ((to - from) * i) / (n - 1)) * DEG;
  const path = Array.from({ length: n }, (_, i): Vec3 => [at[0] + Math.sin(spot(i)) * rx, at[1] + rise(i / (n - 1)), at[2] + Math.cos(spot(i)) * rz]);
  const flip = to > from ? -1 : 1;
  return sweep(f, path, (t) => {
    const ring = profile(t).map((k): Knot => (k[2] ? [k[0] * flip, k[1], k[2]] : [k[0] * flip, k[1]]));
    return flip < 0 ? [...ring].reverse() : ring;
  }, paint, (i) => [Math.sin(spot(i)) * rz, 0, Math.cos(spot(i)) * rx], more);
}

/** 성벽처럼 끊긴 판 끝. end가 1이면 길의 끝을, 0이면 처음을 자른다. lost의 이는 부러져 없다. */
export function crenel(end: 0 | 1, count: number, deep: number, lost: readonly number[] = [], [from, to]: readonly [number, number] = [0, 1], gap = 0.55): Knot[] {
  const cut = (d: number): number => (end ? 1 - d : d);
  const unit = (to - from) / (count + (count - 1) * gap), lean = unit * 0.07;
  const out: Knot[] = from > 0.001 ? [[0, cut(deep), 1], [from - lean, cut(deep), 1]] : [];
  for (let i = 0; i < count; i++) {
    const a = from + i * unit * (1 + gap), b = a + unit;
    if (lost.includes(i)) {
      // 부러진 자리는 비스듬하다
      out.push([a, cut(deep * 1.05), 1], [a + unit * 0.4, cut(deep * 0.62), 1], [a + unit * 0.62, cut(deep * 0.95), 1]);
    } else {
      out.push([a + lean, cut(0), 1], [b - lean, cut(0), 1]);
    }
    if (i + 1 < count) out.push([b + lean, cut(deep), 1], [b + unit * gap - lean, cut(deep), 1]);
  }
  if (to < 0.999) out.push([to + lean, cut(deep), 1], [1, cut(deep), 1]);
  return out;
}

/** 찢긴 판 끝. [단면을 따라 간 몫, 잘린 깊이]를 꺾은 선으로 잇는다. */
export const torn = (end: 0 | 1, ...list: readonly (readonly [number, number])[]): Knot[] => list.map(([s, d]): Knot => [s, end ? 1 - d : d, 1]);

interface Teeth {
  /** 이 끝과 안쪽의 반지름. */
  R: number;
  r: number;
  thick: number | ((x: number, y: number) => number);
  /** 한 바퀴에 드는 이의 수. */
  count: number;
  /** 남아 있는 토막. 위(+y)가 0도이고 +x가 90도다. */
  from: number;
  to: number;
  tall?: number;
  /** 부러진 이의 차례. */
  lost?: readonly number[];
  paint?: Paint;
  edge?: Paint;
  /** 안쪽 둘레를 각도마다 다르게 준다. 초승달을 만들 때 쓴다. */
  inner?: (a: number) => number;
}

/** 깨진 톱니바퀴의 한 토막. +z가 축이다. */
export function gearShard(f: Frame, at: Vec3, rot: Vec3, { R, r, thick, count, from, to, tall = R * 0.16, lost = [], paint = MU.hull, edge = MU.rim, inner = () => r }: Teeth): void {
  const pitch = 360 / count, root = R - tall;
  const polar = (a: number, d: number): [number, number] => [Math.sin(a * DEG) * d, Math.cos(a * DEG) * d];
  const outline: [number, number][] = [polar(from, root)];
  const n = Math.floor((to - from) / pitch);
  const lead = (to - from - n * pitch) / 2;
  for (let i = 0; i < n; i++) {
    const c = from + lead + (i + 0.5) * pitch;
    if (lost.includes(i)) outline.push(polar(c - pitch * 0.26, root), polar(c - pitch * 0.12, root + tall * 0.34), polar(c + pitch * 0.02, root + tall * 0.1), polar(c + pitch * 0.2, root + tall * 0.22), polar(c + pitch * 0.3, root * 0.985));
    else outline.push(polar(c - pitch * 0.31, root), polar(c - pitch * 0.19, R), polar(c + pitch * 0.19, R), polar(c + pitch * 0.31, root));
  }
  const steps = Math.max(3, Math.round((to - from) / 14));
  outline.push(polar(to, root));
  // 부러진 두 끝은 곧지 않다
  const end = inner(to), start = inner(from);
  if (root - end > 0.12) outline.push(polar(to - pitch * 0.18, (root + end) * 0.52), polar(to + pitch * 0.04, (root + end) * 0.47));
  for (let i = 0; i <= steps; i++) {
    const a = to + ((from - to) * i) / steps;
    outline.push(polar(a, inner(a)));
  }
  // 좁은 띠에서는 꺾은 점이 띠 밖으로 나가 외곽선이 저를 가로지른다
  if (root - start > 0.12 && (root + start) * 0.46 > start) outline.push(polar(from - pitch * 0.06, (root + start) * 0.46), polar(from + pitch * 0.14, (root + start) * 0.53));
  const t = typeof thick === 'number' ? thick : thick(0, -R);
  f.s.extrude({ outline, thick, at: f.at(at), rot: f.rot(rot), paint, edgePaint: edge, bevel: Math.min(0.07, t * 0.2) });
}

interface Wheel {
  /** 이 끝의 반지름과, 뜯겨 나간 안쪽의 반지름. */
  R: number;
  r: number;
  /** 남아 있는 토막. 위(+y)가 0도이고 +x가 90도다. */
  from: number;
  to: number;
  count: number;
  /** 한가운데가 밖으로 솟은 높이. */
  dish: number;
  tall?: number;
  thick?: number;
  lost?: readonly number[];
  /** 토막의 두 끝이 찢긴 모양. [안쪽으로 간 몫, 잘린 깊이]. */
  rip?: readonly [readonly (readonly [number, number])[], readonly (readonly [number, number])[]];
  paint?: Paint;
  edge?: Paint;
  bend?: number;
}

/** 거대한 톱니바퀴의 한 토막으로 만든 방패. +z가 겉이고 가운데로 갈수록 솟는다. 두꺼운 테에 이가 박혀 있다. */
export function wheel(f: Frame, { R, r, from, to, count, dish, tall = R * 0.17, thick = 0.22, lost = [], rip, paint = MU.hull, edge = MU.rim, bend = 9 }: Wheel): Shell {
  const root = R - tall, mid = (root + r) / 2, half = root - mid, n = Math.max(5, Math.round((to - from) / 24) + 1);
  const spot = (i: number): number => (from + ((to - from) * i) / (n - 1)) * DEG;
  const path = Array.from({ length: n }, (_, i): Vec3 => [Math.sin(spot(i)) * mid, Math.cos(spot(i)) * mid, 0]);
  // 단면의 +x는 바퀴의 가운데를 본다
  const band = Math.min(0.42, half * 0.5);
  const web = sweep(f, path, () => [[-half - 0.02, -0.34], [-half - 0.02, 0.1, 0.05], [-half + band, 0.16, 0.05], [-half + band + 0.1, 0.02], [0.1 * half, dish * 0.42], [half * 0.7, dish * 0.86], [half, dish]], paint, () => [0, 0, 1], { thick, back: MU.pit, bend, bevel: 0.05, plain: true, ...(rip ? { lo: torn(0, ...rip[0]), hi: torn(1, ...rip[1]) } : {}) });
  gearShard(f, [0, 0, -0.1], [0, 0, 0], { R, r: root - 0.24, thick: 0.44, count, from: from + 2, to: to - 2, tall, lost, paint, edge });
  return web;
}

/** 널을 둘러 세운 통의 단면. 널과 널 사이마다 모가 선다. */
const staves = (r: number, n = 9): Knot[] => facets(arc(-180, 180 - 360 / n, r, r, { n }).map(([x, z]) => [x, z] as const), 0.045);

/** 널로 엮은 관 한 토막. rows는 [높이, 반지름]이다. */
export const flue = (g: Frame, rows: readonly (readonly [number, number])[], paint: Paint, { n = 9, ...more }: Partial<ShellSpec> & { n?: number } = {}): Shell =>
  g.shell({ closed: true, thick: 0.17, back: MU.pit, bend: 14, bevel: 0.05, plain: true, paint, stations: rows.map(([y, r]) => ({ y, ring: staves(r, n) })), ...more });

/** 관과 관을 잇는 굵은 목. 볼트로 조였다. */
export function flange(g: Frame, y: number, r: number, h: number, count: number, paint: Paint = MU.iron, stud: Paint = MU.rim): void {
  g.lathe([0, y, 0], [[r - 0.12, -h], [r + 0.06, -h], [r + 0.12, -h * 0.72], [r + 0.12, -0.03], [r + 0.03, 0], [r + 0.12, 0.03], [r + 0.12, h * 0.72], [r + 0.06, h], [r - 0.12, h]], paint, { seg: 24, paints: { 3: MU.pit, 4: MU.pit } });
  for (let i = 0; i < count; i++) boss(g.sub([Math.sin((i * 360) / count * DEG) * (r + 0.1), y, Math.cos((i * 360) / count * DEG) * (r + 0.1)], [90, (i * 360) / count, 0]), 0.075, stud);
}

/** 정강이를 지키는 성벽의 물감과 높이. top에서 low까지 내려온다. */
interface Rampart { top: number; low: number; hull?: Paint; under?: Paint; rim?: Paint; lost?: readonly number[] }

/** 성벽의 가로 단면. 앞이 편평하고 모서리가 꺾였다. w가 반너비, d가 앞까지의 거리다. */
export const rampart = (w: number, d: number, dz: number, out = 0): Knot[] => [[-w - out, d - 0.86 + dz], [-w * 0.86 - out, d - 0.26 + dz + out * 0.5, 0.07], [-w * 0.42, d + 0.04 + dz + out, 0.08], [w * 0.42, d + 0.04 + dz + out, 0.08], [w * 0.86 + out, d - 0.26 + dz + out * 0.5, 0.07], [w + out, d - 0.86 + dz]];

/** 정강이 앞의 성벽. 아래로 갈수록 넓고, 금이 간 밑단을 덧대고 두 모서리를 버팀벽으로 받쳤다. */
export function bastion(f: Frame, { top, low, hull = MU.hull, under = MU.under, rim = MU.rim, lost = [3] }: Rampart): void {
  const at = (k: number): number => top + (low - top) * k;
  const front = f.shell({
    thick: 0.3, paint: hull, back: MU.pit, bevel: 0.07, bend: 9, plain: true,
    stations: [{ y: at(0.93), ring: rampart(1.28, 1.3, 0.08) }, { y: at(0.63), ring: rampart(1.12, 1.22, 0) }, { y: at(0.31), ring: rampart(0.98, 1.12, -0.02) }, { y: top, ring: rampart(0.94, 1.08, 0.02) }],
    marks: [{ s: [0.45, 0.55], t: [0.6, 0.84], depth: 0.14, slope: 0.03, corner: 0.04, paint: MU.pit, plain: true }],
    hi: crenel(1, 5, 0.12, lost),
  });
  const plinth = f.shell({
    thick: 0.2, paint: under, back: MU.pit, bevel: 0.06, plain: true,
    stations: [{ y: low, ring: rampart(1.36, 1.34, 0.12, 0.1) }, { y: at(0.91), ring: rampart(1.31, 1.32, 0.1, 0.12) }, { y: at(0.67), ring: rampart(1.15, 1.22, 0.02, 0.1) }],
    hi: torn(1, [0, 0], [0.13, 0.02], [0.15, 0.3], [0.24, 0.34], [0.26, 0.04], [0.42, 0], [0.47, 0.42], [0.53, 0.5], [0.58, 0.36], [0.72, 0.3], [0.75, 0.02], [0.88, 0.06], [1, 0.3]),
  });
  for (const s of [0.3, 0.42, 0.58, 0.7]) boss(f.onto(plinth.stand(s, 0.24)), 0.1, rim);
  for (const s of [-1, 1]) forge(f, [[s * 0.52, at(0.1), 1.14], [s * 0.56, at(0.41), 1.22], [s * 0.64, at(0.7), 1.36], [s * 0.72, at(0.95), 1.6]], [[0.2, 0.12], [0.26, 0.2], [0.34, 0.26], [0.42, 0.34]], under, [s * 0.4, 0.1, 1], { side: 0.4 });
  rivet(f, front, [[0.14, 0.5], [0.14, 0.62], [0.86, 0.5], [0.86, 0.62]], 0.085, rim);
}

/** 큰 징. 둥근 못 머리가 +y로 솟는다. */
export function boss(f: Frame, r: number, paint: Paint = MU.rim, at: Vec3 = [0, 0, 0]): void {
  f.lathe(at, [[r * 1.24, -r * 0.4], [r * 1.24, r * 0.1], [r, r * 0.16], [r * 0.9, r * 0.44], [r * 0.56, r * 0.72], [0, r * 0.82]], paint, { seg: r < 0.1 ? 9 : 14, paints: { 0: MU.under, 1: MU.under } });
}

/**
 * 망치의 타면에 물린 두꺼운 원판. 앞이 +z, R은 반지름이다. 속불은 깊은 홈의 바닥에서만 보이고, 쇠 다리 여섯이 홈을 건너 가운데 마개를 붙든다.
 * 둘레에는 부수는 이빨을 박았다. blunt의 이는 닳아 주저앉았고, 그 곁은 찍혀 패었다.
 */
export function anvil(f: Frame, R: number, { hull, under, rim }: { readonly hull: Paint; readonly under: Paint; readonly rim: Paint }, blunt: readonly number[]): void {
  const at = (a: number, r: number, z: number): Vec3 => [Math.sin(a * DEG) * r * R, Math.cos(a * DEG) * r * R, z];
  // 옆면, 깎은 모, 넓은 테, 홈의 두 벽과 바닥, 마개
  f.lathe([0, 0, 0], [[R, 0], [R, 0.2], [R * 0.94, 0.27], [R * 0.6, 0.29], [R * 0.57, 0.25], [R * 0.55, 0.08], [R * 0.43, 0.08], [R * 0.41, 0.28], [R * 0.37, 0.34], [R * 0.16, 0.36], [R * 0.13, 0.28], [0, 0.28]], hull, {
    rot: [90, 0, 0], seg: 28, paints: { 0: under, 1: rim, 3: rim, 4: MU.pit, 5: MU.fire, 6: MU.pit, 7: rim, 9: MU.pit, 10: under },
  });
  for (let i = 0; i < 6; i++) f.box([R * 0.15, R * 0.36, 0.2], at(i * 60 + 14, 0.5, 0.24), under, { rot: [0, 0, -(i * 60 + 14)], bevel: 0.035 });
  for (let i = 0; i < 9; i++) {
    const [a, worn] = [i * 40 + 6, blunt.includes(i)];
    const wide = R * 0.27;
    f.box([wide, wide, worn ? 0.2 : 0.42], at(a, 0.785, worn ? 0.29 : 0.4), worn ? under : rim, { rot: [0, 0, -a], bevel: worn ? 0.05 : wide * 0.33 });
    if (worn) f.box([R * 0.34, 0.05, 0.03], at(a + 19, 0.74, 0.282), MU.pit, { rot: [0, 0, 24 - a], bevel: 0.01 });
  }
}

/** 판 위에 볼트를 줄지어 박는다. */
export function rivet(f: Frame, on: Shell, spots: readonly (readonly [number, number])[], r = 0.06, paint: Paint = MU.rim): void {
  for (const [i, [s, t]] of spots.entries()) bolt(f.onto(on.stand(s, t, 0.005)), [0, 0, 0], r, paint, i * 37);
}

/** 길에 늘어뜨린 쇠사슬. long은 고리 하나의 길이다. */
export function chain(f: Frame, path: readonly Vec3[], long: number, wire: number, paint: Paint = MU.iron): void {
  let run = 0;
  for (let i = 0; i < 24; i++) {
    const [a, b] = [trace(path, i / 24), trace(path, (i + 1) / 24)];
    run += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  const step = long - wire * 2.4, n = Math.max(1, Math.round(run / step));
  const [h, w] = [long / 2 - wire, long * 0.3];
  for (let i = 0; i < n; i++) {
    const g = f.toward(trace(path, i / n), trace(path, (i + 1) / n), i % 2 ? 90 : 0);
    const c = step / 2;
    g.tube([[0, c - h, 0], [w, c - h * 0.5, 0], [w, c + h * 0.5, 0], [0, c + h, 0], [-w, c + h * 0.5, 0], [-w, c - h * 0.5, 0], [0, c - h, 0]], wire, paint, { steps: 12, seg: 6 });
  }
}

/** 등뼈 마디. 잘록한 통에 뒤로 가시가, 옆으로 짧은 돌기가 난다. +y가 다음 마디 쪽이다. */
export function vertebra(f: Frame, r: number, h: number, fin: number, wing = 0.9, paint: Paint = MU.under): void {
  // 마디 사이가 떠 있어 위아래 면이 다 보인다
  f.lathe([0, 0, 0], [[0, -h * 0.5], [r * 0.6, -h * 0.5], [r, -h * 0.44], [r * 1.04, -h * 0.26], [r * 0.74, -h * 0.12], [r * 0.7, h * 0.1], [r * 0.98, h * 0.26], [r * 0.96, h * 0.42], [r * 0.6, h * 0.5], [0, h * 0.5]], MU.iron, { seg: Math.round(10 + r * 12), paints: { 2: paint, 6: paint, 4: MU.frame } });
  if (wing > 0) for (const s of [-1, 1]) forge(f, [[s * r * 0.5, 0, -r * 0.3], [s * r * 1.2, h * 0.05, -r * 0.6], [s * (r + wing * 0.5), h * 0.22, -r * 0.95]], [[h * 0.44, r * 0.52], [h * 0.36, r * 0.38], [h * 0.2, r * 0.18]], MU.frame, [0, 0, -1], { side: 0.3, bend: 24, bevel: 0 });
  if (fin > 0) {
    const L = r + fin;
    f.s.extrude({ outline: [[-r * 0.5, h * 0.34], [-r * 0.6, -h * 0.4], [-L * 0.7, -h * 0.62], [-L, -h * 0.5], [-L * 1.02, -h * 0.12], [-L * 0.62, h * 0.16]], thick: (x) => r * (0.62 + (0.36 * x) / L), at: f.at([0, 0, 0]), rot: f.rot([0, -90, 0]), paint, edgePaint: MU.rim, bevel: Math.min(0.06, r * 0.14) });
  }
}

/** 붙박이 귀. 피스톤의 고리를 양쪽에서 문다. 축이 x이고, 뿌리가 root에 박힌다. */
export function lug(f: Frame, at: Vec3, root: Vec3, r: number, gap: number, paint: Paint = MU.under): void {
  for (const s of [-1, 1]) {
    const x = s * gap;
    bone(f, [[root[0] + x, root[1], root[2]], [at[0] + x, at[1], at[2]]], [[r * 2.3, r * 0.5], [r * 1.7, r * 0.42]], paint, [1, 0, 0], { pow: 4, n: 8, bevel: 0 });
    f.lathe([at[0] + x, at[1], at[2]], [[r * 0.95, -r * 0.3], [r * 0.95, r * 0.3], [r * 0.5, r * 0.4], [0, r * 0.4]], MU.rim, { rot: [0, 0, -s * 90], seg: 12 });
  }
}

/** 바깥으로 불룩한 판의 단면. 위아래로 h, 가운데가 bulge만큼 나오고 능선이 ridge 높이에 선다. */
export const bulge = (h: number, out: number, ridge = 0.1, crease = 0.06): Knot[] => [[-h, -out], [-h * 0.6, -out * 0.36], [h * ridge, 0, crease], [h * 0.62, -out * 0.3], [h, -out]];

/** 통을 조이는 굵은 테. */
export function hoop(f: Frame, y: number, r: number, h: number, paint: Paint = MU.rim): void {
  f.lathe([0, y, 0], [[r * 0.94, -h * 0.6], [r + 0.05, -h * 0.5], [r + 0.08, -h * 0.3], [r + 0.08, h * 0.3], [r + 0.05, h * 0.5], [r * 0.94, h * 0.6]], paint, { seg: rounds(r) });
}

/** 뜯어 온 부품을 여명의 몸에 붙들어 매는 새 황동 고리. 어느 부품이든 규격이 같다. 축이 +y이고 밑에 어두운 홈이 돈다. */
export function collar(f: Frame, at: Vec3, r: number, rot: Vec3 = [0, 0, 0]): void {
  const g = f.sub(at, rot);
  g.lathe([0, 0, 0], [[r * 0.7, -0.24], [r * 0.93, -0.24], [r * 0.93, -0.12], [r - 0.03, -0.12], [r, -0.09], [r, 0.09], [r - 0.03, 0.12], [r * 0.7, 0.12]], BR.brass, { seg: Math.round(20 + r * 8), paints: { 0: BR.dark, 1: BR.dark, 2: BR.trim, 6: BR.trim } });
  for (let i = 0; i < 6; i++) {
    const a = i * 60 + 30;
    bolt(g.sub([Math.sin(a * DEG) * r, 0, Math.cos(a * DEG) * r], [90, a, 0]), [0, 0, 0], 0.07, BR.trim, a);
  }
}
