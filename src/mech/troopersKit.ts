// 자동 기계 넷이 함께 쓰는 물감과 값싼 기계 조각. 열 대가 한꺼번에 나오므로 조각마다 삼각형을 아낀다.
import { oval, type Shell } from '../geo/shell';
import type { Paint, Vec3 } from '../geo/solid';
import { BR, DEG, type Frame } from './brass';
import { GUARD } from './paints';

/** 한 공방에서 나온 형제의 도장. 겉판, 한 겹 아래, 쇠 뼈대의 밝기를 뚜렷이 가른다. */
export const TR = {
  /** 큰 겉판. 주인공의 황동보다 붉은 기와 광이 죽은 묵은 청동이다. */
  shell: GUARD.shell,
  /** 겉판 밑의 판과 관절 덮개. */
  cast: GUARD.under,
  iron: { color: 0x35312d, metal: 0.88, rough: 0.46 },
  /** 말린 테와 축의 끝, 눈금. */
  trim: GUARD.rim,
  rod: BR.rod,
  dark: { color: 0x1c1713, metal: 0.6, rough: 0.62 },
} as const satisfies Record<string, Paint>;
export const { eye: EYE, ember: EMBER, hot: HOT } = GUARD;

export type Flat = readonly [number, number];
const gap = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** 매끄럽게 부푼 회전체. lathe는 마디마다 면이 꺾이므로, 구와 종과 나팔처럼 배가 부른 것은 이쪽으로 깎는다. profile은 [반지름, 높이]다. */
export function swell(f: Frame, at: Vec3, profile: readonly Flat[], paint: Paint, { rot = [0, 0, 0] as Vec3, bend = 15, crease = {} as Readonly<Record<number, number>> }: { rot?: Vec3; bend?: number; crease?: Readonly<Record<number, number>> } = {}): Shell {
  return f.shell({ at, rot, closed: true, plain: true, paint, caps: [false, false], bevel: 0, bend, stations: profile.map(([r, y], i) => ({ y, ring: oval(r, r, 2, 8), crease: crease[i] })) });
}

/** 두께가 없는 네모 한 장. 겉이 +z를 본다. 눈금과 불 켜진 틈처럼 다른 면에 붙는 것에만 쓴다. */
export function tick(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, paint: Paint): void {
  f.shell({ at, rot, plain: true, paint, out: [0, 0, 1], stations: [-h / 2, h / 2].map((y) => ({ y, ring: [[-w / 2, 0], [w / 2, 0]] as const })) });
}

/** 모서리를 죽인 토막. top은 윗변이 좁아지는 배율이다. */
export function chunk(f: Frame, [w, h, d]: Vec3, at: Vec3, paint: Paint, { rot = [0, 0, 0] as Vec3, top = 1, edge = paint, bevel = Math.min(w, h, d) * 0.16 }: { rot?: Vec3; top?: number; edge?: Paint; bevel?: number } = {}): void {
  f.extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [(w / 2) * top, h / 2], [(-w / 2) * top, h / 2]], d, at, paint, { rot, edgePaint: edge, bevel });
}

/** 자리마다 두께가 다른 판. */
export function taper(f: Frame, outline: readonly Flat[], thick: (x: number, y: number) => number, paint: Paint, edge: Paint, bevel: number, rot: Vec3 = [0, 0, 0]): void {
  f.s.extrude({ outline, thick, at: f.at([0, 0, 0]), rot: f.rot(rot), paint, edgePaint: edge, bevel });
}

/** 판에 박은 못 머리. */
export function rivets(f: Frame, on: Shell, list: readonly Flat[], r = 0.065, paint: Paint = TR.trim): void {
  for (const [s, t] of list) f.onto(on.stand(s, t)).lathe([0, 0, 0], [[r, -0.02], [r, r * 0.5], [0, r * 0.75]], paint, { seg: 6 });
}

/** 관절의 축. x축을 따라 놓인 통의 양 끝에 굴대받이와 핀 머리가 나온다. width는 핀 끝까지의 너비다. */
export function axle(f: Frame, at: Vec3, r: number, width: number, { seg = 16, body = TR.iron, cap = TR.cast }: { seg?: number; body?: Paint; cap?: Paint } = {}): void {
  const w = width / 2;
  const half: Flat[] = [[r * 0.84, w * 0.42], [r, w * 0.46], [r, w * 0.78], [r * 0.86, w * 0.86], [r * 0.5, w * 0.86], [r * 0.44, w], [0, w]];
  f.lathe(at, [...half.map(([x, y]): Flat => [x, -y]).reverse(), ...half], body, { rot: [0, 0, 90], seg, paints: { 0: TR.trim, 1: TR.trim, 2: cap, 3: cap, 4: cap, 5: cap, 7: cap, 8: cap, 9: cap, 10: cap, 11: TR.trim, 12: TR.trim } });
}

/** 유압 통. a에 통의 밑동, b에 막대의 끝이 물린다. */
export function strut(f: Frame, a: Vec3, b: Vec3, r: number, { sleeve = 0.6, seg = 10, paint = TR.iron }: { sleeve?: number; seg?: number; paint?: Paint } = {}): void {
  const [L, g] = [gap(a, b), f.toward(a, b)];
  const s = L * sleeve;
  g.lathe([0, 0, 0], [[r * 0.5, 0], [r, r * 0.3], [r, s - r * 0.9], [r * 1.24, s - r * 0.8], [r * 1.24, s - r * 0.1], [r * 0.56, s]], paint, { seg, paints: { 3: TR.trim, 4: TR.trim } });
  g.lathe([0, 0, 0], [[r * 0.52, s], [r * 0.52, L]], TR.rod, { seg: 8 });
  for (const y of [0, L]) g.lathe([0, y, 0], [[0, -r * 0.8], [r * 0.9, -r * 0.8], [r * 0.9, r * 0.8], [0, r * 0.8]], TR.cast, { rot: [0, 0, 90], seg: 8 });
}

/** 휜 관. 양 끝은 다른 것에 묻힌다. */
export function pipe(f: Frame, path: readonly Vec3[], r: number, paint: Paint = TR.dark, steps = (path.length - 1) * 3, seg = 7): void {
  f.tube(path, r, paint, { steps, seg });
}

/** 살이 뚫린 톱니바퀴. +z가 축이다. spokes가 0이면 속이 막힌다. */
export function gear(f: Frame, at: Vec3, r: number, thick: number, teeth: number, { rot = [0, 0, 0] as Vec3, spokes = 5, hole = 0.72, paint = TR.cast, tooth = TR.trim, from = 0, to = teeth }: { rot?: Vec3; spokes?: number; hole?: number; paint?: Paint; tooth?: Paint; from?: number; to?: number } = {}): void {
  const g = f.sub(at, rot);
  const [t, pitch] = [thick / 2, (Math.PI * 2) / teeth];
  const tall = Math.min(r * 0.18, r * pitch * 0.55), root = r - tall;
  const seg = Math.max(teeth, 18), inner = root * hole;
  g.lathe([0, 0, 0], spokes ? [[inner, -t], [root, -t], [root, t], [inner, t], [inner, -t]] : [[0, -t], [root, -t], [root, t], [0, t]], paint, { rot: [90, 0, 0], seg });
  for (let i = from; i < to; i++) {
    const a = i * pitch, [b, c] = [(root * pitch) * 0.3, (r * pitch) * 0.17];
    g.extrude([[-b, -tall * 0.2], [b, -tall * 0.2], [c, tall], [-c, tall]], thick * 0.86, [Math.sin(a) * root, Math.cos(a) * root, 0], tooth, { rot: [0, 0, -a / DEG], bevel: 0 });
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i + 0.5) / spokes * Math.PI * 2, d = inner * 0.62;
    g.extrude([[-r * 0.1, -inner * 0.46], [r * 0.1, -inner * 0.46], [r * 0.07, inner * 0.46], [-r * 0.07, inner * 0.46]], thick * 0.6, [Math.sin(a) * d, Math.cos(a) * d, 0], paint, { rot: [0, 0, -a / DEG], bevel: 0 });
  }
  const hub = r * 0.26;
  g.lathe([0, 0, 0], [[0, -t * 1.7], [hub * 0.7, -t * 1.7], [hub, -t * 1.3], [hub, t * 1.3], [hub * 0.7, t * 1.7], [0, t * 1.7]], TR.trim, { rot: [90, 0, 0], seg: 10 });
}

/** 포구. 검은 구멍의 안벽만 달아 있다. 입구가 +z를 보고, at은 입구의 가운데다. */
export function mouth(f: Frame, at: Vec3, r: number, long: number, { rot = [0, 0, 0] as Vec3, seg = 12, paint = TR.cast, lip = TR.trim, neck = 0.78, deep = Math.min(long * 0.8, r * 1.7) }: { rot?: Vec3; seg?: number; paint?: Paint; lip?: Paint; neck?: number; deep?: number } = {}): void {
  const k = Math.min(long * 0.34, r * 0.8);
  f.lathe(at, [[r * neck, -long], [r * neck, -k * 1.4], [r, -k], [r, 0], [r * 0.64, 0], [r * 0.58, -deep * 0.55], [r * 0.5, -deep], [0, -deep]], paint, { rot: [rot[0] + 90, rot[1], rot[2]], seg, paints: { 2: lip, 3: lip, 4: TR.dark, 5: HOT, 6: TR.dark } });
}

/** 판에 옆으로 누인 휜 띠의 둘레. 가운데 줄(line)의 양쪽으로 폭의 절반씩 벌린다. 활대와 부채꼴에 쓴다. */
export function band(line: readonly Flat[], wide: (t: number) => number): Flat[] {
  const n = line.length - 1;
  const side = (k: number): Flat[] => line.map(([x, y], i): Flat => {
    const [a, b] = [line[Math.max(i - 1, 0)]!, line[Math.min(i + 1, n)]!];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (wide(i / n) / 2) * k;
    return [x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w];
  });
  return [...side(1), ...side(-1).reverse()];
}

/** 점 사이를 per조각으로 나누어 부드럽게 잇는다. 모든 점을 지난다. */
export function flow(line: readonly Flat[], per: number): Flat[] {
  const at = (i: number): Flat => line[Math.min(Math.max(i, 0), line.length - 1)]!;
  const out: Flat[] = [];
  for (let i = 0; i < line.length - 1; i++) for (let k = 0; k < per; k++) {
    const u = k / per, w = [(-u + 2 * u * u - u ** 3) / 2, (2 - 5 * u * u + 3 * u ** 3) / 2, (u + 4 * u * u - 3 * u ** 3) / 2, (u ** 3 - u * u) / 2];
    out.push([0, 1].map((c) => w.reduce((sum, v, j) => sum + v * at(i - 1 + j)[c]!, 0)) as unknown as Flat);
  }
  return [...out, at(line.length)];
}

/** 원호를 n조각으로 나눈 점. 각은 +y가 0이고 +x 쪽이 90이다. */
export const bow = (from: number, to: number, r: number, n: number, x = 0, y = 0): Flat[] => Array.from({ length: n + 1 }, (_, i): Flat => {
  const a = (from + ((to - from) * i) / n) * DEG;
  return [x + Math.sin(a) * r, y + Math.cos(a) * r];
});
