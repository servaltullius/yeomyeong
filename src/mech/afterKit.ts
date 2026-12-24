// 잔광의 조형 문법. 길게 휜 잎날, 종의 입술, 소리굽쇠의 갈래, 팽팽한 현. 온몸이 이 네 가지 꼴로 되풀이된다.
import { Euler, Matrix4, Vector3 } from 'three';
import { oval, type Knot, type Mark, type Shell, type Station } from '../geo/shell';
import type { Paint, Vec3 } from '../geo/solid';
import { AK, BR, DEG, Frame } from './brass';
import { AFTER as A, COAL } from './paints';
import type { Kit } from './works';

/** 녹이 벗겨져 드러난 묵은 구리. 겉판 밑의 둘째 층과 테에 쓴다. */
export const COPPER: Paint = AK.bone;
/** 잔광의 속 기계. 검은 쇠에 주석 막대, 구리 테를 두른다. */
export const CHIME: Kit = { iron: BR.iron, rod: A.pale, trim: COPPER, cast: A.deep, dark: BR.dark };

/** 길 위의 단면 하나. turn은 길을 축으로 비튼 각도다. */
export interface Step {
  at: Vec3;
  ring: readonly Knot[];
  turn?: number;
}

/** 길이 휘는 대로 단면을 세운다. 단면의 +z는 될 수 있는 대로 face를 본다. */
export function along(steps: readonly Step[], face: Vec3): Station[] {
  const p = steps.map(({ at }) => new Vector3(...at));
  const last = p.length - 1;
  return steps.map(({ at, ring, turn = 0 }, i) => {
    const y = new Vector3().subVectors(p[Math.min(i + 1, last)]!, p[Math.max(i - 1, 0)]!).normalize();
    const z = new Vector3(...face);
    z.addScaledVector(y, -z.dot(y)).normalize();
    const m = new Matrix4().makeBasis(new Vector3().crossVectors(y, z), y, z).multiply(new Matrix4().makeRotationY(turn * DEG));
    const e = new Euler().setFromRotationMatrix(m, 'YXZ');
    return { at, rot: [e.x / DEG, e.y / DEG, e.z / DEG], ring };
  });
}

/** 잎날의 한 마디. at은 두 가장자리를 이은 선의 가운데, w는 반폭, d는 배가 부른 깊이, k는 잎맥이 솟은 높이다. */
export interface Vein {
  at: Vec3;
  w: number;
  d: number;
  k?: number;
  turn?: number;
}

export interface LeafSpec {
  paint: Paint;
  /** 가장자리에 두른 얇은 테. 없으면 테가 없다. */
  trim?: Paint;
  back?: Paint;
  thick?: number;
  /** 가운데에서 가장자리까지 감싼 각도. 90을 넘으면 뒤로 말린다. */
  wrap?: number;
  /** 잎맥이 치우친 정도. -1에서 1, +면 +x 쪽이다. */
  lean?: number;
  /** 테의 폭. 하나면 두 옆에만 둘러 뾰족한 끝으로 모인다. 여럿이면 -x 가장자리, +x 가장자리, 처음, 끝 차례다. */
  hem?: number | readonly [number, number, number, number];
  face?: Vec3;
  marks?: readonly Mark[];
  lo?: readonly Knot[];
  hi?: readonly Knot[];
  bend?: number;
  bevel?: number;
}

/** 잎날의 단면. 잎맥이 날카롭게 서고, 양옆은 숫돌로 간 것처럼 오목하게 흘러내렸다가 가장자리에서 다시 부푼다. */
export function vein(w: number, d: number, k: number, wrap: number, lean: number): Knot[] {
  const [W, r] = [wrap * DEG, lean * wrap * DEG];
  const flat = Math.sin(Math.min(W, Math.PI / 2));
  const spot = (a: number, u: number): [number, number] => [(w * Math.sin(a)) / flat, (d * (Math.cos(a) - Math.cos(W))) / (1 - Math.cos(W)) + k * 1.5 * (1 - u) ** 3 - d * 0.6 * u * (1 - u) ** 1.6];
  const side = (end: number): Knot[] => [1, 0.76, 0.5, 0.24].map((u) => spot(r + (end - r) * u, u));
  return [...side(-W), [...spot(r, 0), 0.035], ...side(W).reverse()];
}

/** 한쪽으로 길게 휘어 흐르는 잎날 판. 잎맥 하나가 처음부터 끝까지 이어진다. */
export function leaf(f: Frame, veins: readonly Vein[], { paint, trim, back = BR.dark, thick = 0.1, wrap = 72, lean = 0, hem = 0.07, face = [0, 0, 1], bend = 8, bevel = 0.03, ...rest }: LeafSpec): Shell {
  return f.shell({
    stations: along(veins.map(({ at, w, d, k = 0, turn }) => ({ at, turn, ring: vein(Math.max(w, bevel * 1.6), Math.max(d, bevel), k, wrap, lean) })), face),
    paint, back, thick, out: face, bend, bevel, plain: true, ...(trim ? { hem: { width: typeof hem === 'number' ? ([hem, hem, 0, 0] as const) : hem, height: 0.032, paint: trim } } : {}), ...rest,
  });
}

/** 굽쇠 갈래의 단면. 앞뒤로 등줄기가 선 막대다. 손가락만큼 가는 것은 모를 죽여 둥글린다. */
const rod = (w: number, d: number): Knot[] => {
  const c = Math.min(w, d) * 0.4;
  return ([[-w + c, -d], [0, -d * 1.2], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [0, d * 1.2], [-w + c, d], [-w, d - c], [-w, -d + c]] as const).map(([x, z]): Knot => (Math.min(w, d) > 0.1 ? [x, z, Math.min(0.03, c * 0.3)] : [x, z]));
};

export interface Tine {
  at: Vec3;
  /** 반폭과 반두께. */
  w: number;
  d: number;
}

/** 부러진 끝의 들쭉날쭉함. 둘레를 따라 간 몫과 팬 정도다. */
const SPLIT = [[0, 0.5], [0.14, 1], [0.26, 0.2], [0.4, 0.7], [0.52, 0], [0.66, 0.55], [0.8, 0.12], [0.9, 0.8], [1, 0.5]] as const;

/** 갈래 하나를 길을 따라 뽑는다. lining을 주면 -x 쪽 면에 그 색을 물린다. torn은 처음과 끝이 들쭉날쭉하게 부러진 깊이(미터)다. */
export function tine(f: Frame, path: readonly Tine[], paint: Paint, { face = [0, 0, 1] as Vec3, lining, caps = [true, true], bend = 9, torn = [0, 0] }: { face?: Vec3; lining?: Paint; caps?: readonly [boolean | Paint, boolean | Paint]; bend?: number; torn?: readonly [number, number] } = {}): Shell {
  const mean = (k: 'w' | 'd'): number => path.reduce((sum, p) => sum + p[k], 0) / path.length;
  const ring = rod(mean('w'), mean('d'));
  const legs = ring.map((a, i) => Math.hypot(ring[(i + 1) % ring.length]![0] - a[0], ring[(i + 1) % ring.length]![1] - a[1]));
  const all = legs.reduce((a, b) => a + b, 0);
  const from = legs.slice(0, 8).reduce((a, b) => a + b, 0) / all;
  const wide = legs[8]! / all;
  const run = path.slice(1).reduce((sum, { at }, i) => sum + Math.hypot(...at.map((v, k) => v - path[i]!.at[k]!)), 0);
  // 뾰족한 끝에서 모따기가 끝보다 커지면 부스러기가 남는다
  const least = Math.max(0.018, Math.min(path[0]!.w, path[0]!.d, path.at(-1)!.w, path.at(-1)!.d));
  return f.shell({
    closed: true, plain: true, paint, bevel: Math.min(0.03, least * 0.4), bend, caps, stations: along(path.map(({ at, w, d }) => ({ at, ring: rod(Math.max(w, 0.018), Math.max(d, 0.018)) })), face),
    ...(torn[0] ? { lo: SPLIT.map(([s, k]): Knot => [s, (k * torn[0]) / run, 1]) } : {}), ...(torn[1] ? { hi: SPLIT.map(([s, k]): Knot => [s, 1 - (k * torn[1]) / run, 1]) } : {}),
    ...(lining ? { marks: [{ s: [from + wide * 0.12, from + wide * 0.88] as const, t: [0.02, 0.98] as const, depth: 0.03, slope: 0.02, paint: lining, plain: true }] } : {}),
  });
}

/** 관절의 공이. 아래는 from도에서 끊기고 위는 둥글게 닫힌다. */
export function ball(f: Frame, r: number, from: number): void {
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 15, bevel: 0.01, stations: [from, from / 2, 0, 28, 54, 76].map((a) => ({ y: r * Math.sin(a * DEG), ring: oval(r * Math.cos(a * DEG), r * Math.cos(a * DEG)) })) });
}

/** 팽팽한 현. */
export const wire = (f: Frame, a: Vec3, b: Vec3, r = 0.028, paint: Paint = A.pale): void => void f.tube([a, b], r, paint, { steps: 1, seg: 5 });

/** 끊어져 말린 현. */
export const curl = (f: Frame, path: readonly Vec3[], r = 0.026, paint: Paint = A.pale): void => void f.tube(path, r, paint, { steps: path.length * 4, seg: 5 });

/** 줄감개. 축이 +y고, 끝에 납작한 손잡이가 달렸다. */
export function peg(f: Frame, at: Vec3, rot: Vec3, k = 1): void {
  const g = f.sub(at, rot);
  g.lathe([0, 0, 0], [[0.12 * k, -0.04 * k], [0.12 * k, 0.05 * k], [0.06 * k, 0.09 * k], [0.05 * k, 0.24 * k]], COPPER, { seg: 8 });
  g.shell({ closed: true, plain: true, bevel: 0.012, paint: A.pale, bend: 24, stations: [{ y: 0.2 * k, ring: oval(0.05 * k, 0.05 * k, 2, 8) }, { y: 0.32 * k, ring: oval(0.05 * k, 0.15 * k, 2, 8) }, { y: 0.44 * k, ring: oval(0.03 * k, 0.09 * k, 2, 8) }] });
}

/** 나팔. 입구가 -y를 보고 뒤로 back만큼 관이 이어진다. 분사구가 여기로 뿜는다. 목은 깊고 어둡고, 한가운데에 물길을 가르는 마개가 있다. 불빛을 두면 둘씩 늘어선 나팔이 눈으로 읽힌다. */
export function horn(f: Frame, at: Vec3, rot: Vec3, r: number, back: number, skin: Paint = COPPER): void {
  const g = f.sub(at, rot);
  const t = r * 0.4;
  g.lathe([0, 0, 0], [
    [0, r * 0.1], [t * 0.4, r * 0.28], [t * 0.76, r * 0.44], [t * 0.6, r * 0.62], [t * 0.98, r * 0.66], [t * 1.04, r * 0.24], [r * 0.6, -r * 0.1], [r * 0.82, -r * 0.27], [r * 1.0, -r * 0.35], [r * 1.05, -r * 0.31], [r * 1.0, -r * 0.24],
  ], skin, { seg: Math.round(14 + r * 16), paints: { 0: A.silver, 1: COPPER, 2: BR.dark, 3: BR.dark, 4: BR.dark, 5: BR.dark, 6: skin, 7: skin, 8: A.silver, 9: A.silver } });
  g.shell({ closed: true, plain: true, paint: skin, bend: 15, bevel: 0.01, caps: [false, false], stations: ([[1.01, -0.26], [0.78, -0.03], [0.61, 0.24], [0.5, 0.64], [0.456, 0.9 + back / r]] as const).map(([k, y]) => ({ y: r * y, ring: oval(r * k, r * k) })) });
}

/** 피리의 입처럼 납작한 분사구. 나팔이 둘씩 나란해 눈처럼 보이지 않게, 짝의 한쪽에 쓴다. 입구가 -y를 보고 +z 쪽이 길다. */
export function reed(f: Frame, at: Vec3, rot: Vec3, r: number, back: number, skin: Paint = COPPER): void {
  const g = f.sub(at, rot);
  g.shell({
    closed: true, plain: true, thick: r * 0.12, paint: skin, back: BR.dark, bend: 15, bevel: 0.015, hem: { width: [0, 0, r * 0.14, 0], height: 0.02, paint: A.silver }, lo: [[0, 0.16], [0.5, 0], [1, 0.16]],
    stations: [{ y: -r * 0.5, ring: oval(r * 0.5, r * 0.96, 2.4, 8) }, { y: r * 0.1, ring: oval(r * 0.46, r * 0.78, 2.4, 8) }, { y: r * 0.9 + back, ring: oval(r * 0.42, r * 0.46, 2, 8) }],
  });
  g.shell({ closed: true, plain: true, paint: BR.dark, bend: 30, bevel: 0.01, caps: [COAL, false], stations: [{ y: r * 0.5, ring: oval(r * 0.36, r * 0.5, 2, 8) }, { y: r * 0.8, ring: oval(r * 0.36, r * 0.44, 2, 8) }] });
  // 떨림판
  g.box([r * 0.08, r * 0.9, r * 1.1], [0, r * 0.12, 0], A.pale, { bevel: 0, top: [1, 0.7] });
}

/** 육각 못 머리 몇 개를 둥글게 박는다. 축이 +y다. */
export function hexes(f: Frame, y: number, radius: number, n: number, r: number, paint: Paint, turn = 0): void {
  for (let i = 0; i < n; i++) {
    const a = (turn + (i * 360) / n) * DEG;
    f.lathe([Math.sin(a) * radius, y, Math.cos(a) * radius], [[r, -0.03], [r, r * 0.7], [r * 0.6, r * 0.9], [0, r * 0.9]], paint, { seg: 6 });
  }
}

/** 옆으로 누운 관절축. 양 끝의 원반 사이로 가는 굴대와 구리 띠가 보인다. r은 원반의 반지름, width는 전체 폭이다. */
export function hinge(f: Frame, at: Vec3, r: number, width: number, { barrel = 0.5, studs = 0 }: { barrel?: number; studs?: number } = {}): void {
  const g = f.sub(at, [0, 0, 90]);
  const [w, b] = [width / 2, r * barrel];
  const half: readonly (readonly [number, number])[] = [[0, w + 0.05], [r * 0.3, w + 0.05], [r * 0.36, w - 0.02], [r * 0.62, w - 0.02], [r * 0.68, w + 0.02], [r * 0.96, w], [r, w - 0.05], [r * 0.94, w - 0.14], [b, w - 0.15], [b, 0.1], [b * 1.16, 0.07]];
  const skins: readonly Paint[] = [COPPER, COPPER, BR.dark, COPPER, A.deep, COPPER, A.deep, BR.dark, BR.iron, COPPER];
  g.lathe([0, 0, 0], [...half.map(([x, y]) => [x, -y] as const), ...[...half].reverse()], BR.iron, { seg: Math.round(14 + r * 16), paints: Object.fromEntries([...skins, COPPER, ...[...skins].reverse()].map((p, i) => [i, p])) });
  if (studs) for (const side of [1, -1]) hexes(g.sub([0, 0, 0], [side > 0 ? 0 : 180, 0, 0]), w + 0.01, r * 0.82, studs, 0.05, A.silver);
}

/** 가는 유압 통. a 쪽이 통이고 b 쪽이 막대다. */
export function piston(f: Frame, a: Vec3, b: Vec3, r: number, sleeve = 0.55): void {
  const h = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  f.toward(a, b).lathe([0, 0, 0], [[0, -r * 0.7], [r * 0.8, -r * 0.4], [r, 0], [r, h * sleeve - r], [r * 1.2, h * sleeve - r * 0.8], [r * 1.2, h * sleeve], [r * 0.5, h * sleeve + r * 0.1], [r * 0.5, h - r * 0.7], [r * 0.85, h - r * 0.4], [r * 0.85, h + r * 0.4], [0, h + r * 0.7]], A.deep, { seg: 10, paints: { 0: BR.iron, 1: BR.iron, 3: COPPER, 4: COPPER, 5: COPPER, 6: A.pale, 7: BR.iron, 8: BR.iron, 9: BR.iron } });
}

/** 몸에 물리는 이음 고리. 잔광의 부품은 자리가 달라도 이 황동 고리 하나로 물린다. 축이 +y고, 안쪽으로 한 단 물러난 자리에 검은 홈이 돈다. */
export function flange(f: Frame, at: Vec3, rot: Vec3, r: number, { bore = r * 0.6, turn = 0, paint = BR.brass }: { bore?: number; turn?: number; paint?: Paint } = {}): void {
  const g = f.sub(at, rot);
  g.lathe([0, 0, 0], [[bore, -0.125], [r * 0.95, -0.125], [r, -0.08], [r, 0.02], [r * 0.95, 0.06], [r * 0.85, 0.06], [r * 0.84, -0.02], [r * 0.76, -0.02], [r * 0.75, 0.125], [bore, 0.125], [bore, -0.125]], paint, { seg: Math.round(14 + r * 14), paints: { 5: BR.dark, 6: BR.dark, 7: BR.dark, 9: BR.dark } });
  hexes(g, 0.125, (bore + r * 0.75) / 2, 6, 0.055, BR.trim, turn);
}
