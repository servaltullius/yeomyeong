// 잔광에게서 부품이 뜯긴 자리. 원래 덩어리가 떨어져 나가면 그 뼈에 이것이 드러난다.
// 관절과 이음의 자리는 원래 덩어리와 같다. 겉의 녹청은 뿌리만 남고, 속의 검은 쇠와 묵은 구리와 끊긴 관이 보인다.
import { Euler, Quaternion, Vector3 } from 'three';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { COPPER, fork, post, rib, ribbon, smooth, twin } from './lineAfter';
import { AFTER as A, GHOST as G } from './paints';

type Outline = readonly (readonly [number, number])[];

/** 막 끊긴 쇠. 가둔 불의 보랏빛이 남았지만 등불처럼 켜져 있지는 않다. */
const DYING: Paint = { color: 0x5b3bb0, metal: 0.2, rough: 0.5, glow: 1 };
/** 꺼져 가는 불씨. */
const EMBER: Paint = { ...G.line, glow: 1.3 };

/** +y를 a에서 b로 돌리는 각도. */
function aim(a: Vec3, b: Vec3): Vec3 {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d), 'YXZ');
  return [e.x / DEG, e.y / DEG, e.z / DEG];
}

const inside = (f: Frame, at: Vec3, rot: Vec3 = [0, 0, 0]): Frame => new Frame(f.s, f.at(at), f.rot(rot));
const span = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** 꺾인 자리 너머로 남은 판의 꼴. 너비는 -0.5에서 0.5, 길이는 0에서 1이다. 한쪽이 길게 남도록 비스듬히 찢겼다. */
const RAGS: readonly Outline[] = [
  [[-0.5, 0], [0.5, 0], [0.5, 0.26], [0.3, 0.34], [0.36, 0.58], [0.06, 0.52], [-0.1, 0.86], [-0.34, 1], [-0.52, 0.94]],
  [[-0.5, 0], [0.5, 0], [0.54, 0.8], [0.4, 1], [0.24, 0.7], [0.02, 0.76], [-0.1, 0.3], [-0.38, 0.38]],
  [[-0.5, 0], [0.5, 0], [0.46, 0.5], [0.24, 0.42], [0.12, 0.72], [-0.16, 0.64], [-0.24, 0.3], [-0.5, 0.22]],
];

/** 찢긴 겉판의 뿌리. +y로 뻗다가 한 번 꺾여 겉(+z)으로 bend도 젖혀진다. 찢긴 옆면에 묵은 구리가 비친다. w가 음수면 찢긴 꼴이 좌우로 뒤집힌다. */
function flap(f: Frame, at: Vec3, rot: Vec3, w: number, long: number, bend: number, rag: number, paint: Paint = A.indigo, thick = 0.09): void {
  const g = inside(f, at, rot);
  const root = long * 0.24;
  g.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, root], [-w / 2, root]], thick, [0, 0, 0], paint, { bevel: 0, edgePaint: COPPER });
  inside(g, [0, root - thick * 0.3, 0], [bend, 0, 0]).extrude(RAGS[rag % RAGS.length]!.map(([x, y]) => [x * w * 0.98, y * (long - root)] as const), thick * 0.86, [0, 0, 0], paint, { bevel: thick > 0.1 ? thick * 0.2 : 0, edgePaint: COPPER });
}

/** 부러진 굴대. 뿌리가 원점이고 +y로 h만큼 뻗는다. 비스듬히 끊어져 한쪽에 가시가 섰고, 끊긴 면의 속심이 덜 식었다. */
function snapped(f: Frame, at: Vec3, rot: Vec3, r: number, h: number, paint: Paint): void {
  const g = inside(f, at, rot);
  g.lathe([0, 0, 0], [[r, 0], [r, h - r * 0.8]], paint, { seg: 9 });
  const face = (k: number, up: number, torn: Paint, side: Paint): void => {
    const ring = Array.from({ length: 9 }, (_, i): [number, number] => [Math.sin(i * 40 * DEG) * r * k, Math.cos(i * 40 * DEG) * r * k]);
    f.s.extrude({ outline: ring, thick: (x, y) => 2 * (r * (0.7 + up) + x * 0.6 + r * k * 0.16 * Math.sin(Math.atan2(x, y) * 4)), bevel: 0, at: g.at([0, h - r * 0.8, 0]), rot: g.rot([-90, 0, 0]), paint: torn, edgePaint: side });
  };
  face(0.92, 0, COPPER, paint);
  face(0.36, 0.1, DYING, DYING);
  g.extrude([[r * 0.42, h - r], [r * 0.9, h - r], [r * 0.88, h + r * 0.5], [r * 0.7, h + r * 1.3], [r * 0.56, h + r * 0.6]], r * 0.7, [0, 0, 0], paint, { bevel: 0, edgePaint: COPPER });
}

/** 터진 관의 입. +y로 벌어진다. 김에 부풀다가 벽이 길이로 갈라져 꽃받침처럼 젖혀졌다. hot이면 목구멍이 덜 식었다. */
function burst(f: Frame, at: Vec3, rot: Vec3, r: number, paint: Paint, hot = false): void {
  const g = inside(f, at, rot);
  g.lathe([0, 0, 0], [[r * 0.97, -r * 1.5], [r * 1.07, -r * 0.7], [r * 1.24, 0], [r * 1.06, r * 0.03], [r * 0.84, -r * 0.6], [r * 0.76, -r * 1.3], [0, -r * 1.3]], paint, { seg: 8, paints: { 2: COPPER, 3: BR.dark, 4: hot ? DYING : BR.dark, 5: BR.dark } });
  [1.05, 0.5, 0.85, 0.36, 1.0, 0.62].forEach((k, i) => {
    const w = r * 1.34;
    const t = r * 0.15;
    const low = r * k * 0.42;
    const high = r * k * 0.7;
    const lip = inside(inside(g, [0, 0, 0], [0, i * 60 + 20, 0]), [0, -r * 0.1, r * 1.12], [16 + (i % 3) * 9, 0, 0]);
    lip.extrude([[-w / 2, 0], [w / 2, 0], [w * 0.5, low], [-w * 0.5, low]], t, [0, 0, 0], paint, { bevel: 0, edgePaint: COPPER });
    inside(lip, [0, low - t * 0.3, 0], [20 + ((i * 17) % 22), 0, 0]).extrude([[-w * 0.49, 0], [w * 0.49, 0], [w * 0.46, high * 0.44], [w * 0.16, high], [-w * 0.3, high * 0.7]], t * 0.9, [0, 0, 0], paint, { bevel: 0, edgePaint: COPPER });
  });
}

/** 둥근 벽에서 떨어지지 않고 남은 널. [반지름, 높이] 의 선을 뿌리부터 따라가다 널마다 cuts의 비율에서 부러졌다. 각도는 앞이 0, +x가 90이고, squash는 앞뒤로 눌린 정도다. */
function staves(f: Frame, wall: Outline, from: number, step: number, cuts: readonly number[], thick: number, paint: Paint, squash = 1): void {
  const runs = wall.map((p, i) => (i ? Math.hypot(p[0] - wall[i - 1]![0], p[1] - wall[i - 1]![1]) : 0));
  const total = runs.reduce((a, b) => a + b, 0);
  /** 뿌리에서 t만큼 간 데까지의 선을, 벽의 안쪽으로 deep만큼 들여 그린다. */
  const keep = (t: number, deep: number): [number, number][] => {
    const out: [number, number][] = [];
    let left = t * total;
    for (let i = 0; i < wall.length; i++) {
      const [a, b] = [wall[Math.max(i - 1, 0)]!, wall[i]!];
      const next = wall[Math.min(i + 1, wall.length - 1)]!;
      const long = Math.hypot(next[0] - a[0], next[1] - a[1]);
      const side = Math.sign(wall[0]![1] - wall[wall.length - 1]![1]);
      const [nx, ny] = [(-(next[1] - a[1]) / long) * side, ((next[0] - a[0]) / long) * side];
      const k = i ? Math.min(left / runs[i]!, 1) : 1;
      out.push([a[0] + (b[0] - a[0]) * k - nx * deep, a[1] + (b[1] - a[1]) * k - ny * deep]);
      left -= runs[i]!;
      if (left <= 1e-6 && i) break;
    }
    return out;
  };
  const wide = 2 * Math.tan((step / 2) * DEG);
  cuts.forEach((cut, i) => {
    const a = from + i * step;
    const k = Math.hypot(Math.sin(a * DEG), Math.cos(a * DEG) * squash);
    const [skin, back] = [keep(cut, 0), keep(cut * 0.93, thick)].map((line) => line.map(([r, y]) => [r * k, y] as [number, number])) as [[number, number][], [number, number][]];
    const ends = [skin[skin.length - 1]![1], back[back.length - 1]![1]];
    // 부러진 끝은 널마다 다르게 뾰족하고, 끝까지 남은 널은 온전하다
    const tip = cut < 1 ? [0.78, 0.42, 0.62][i % 3]! : 1;
    f.s.extrude({ outline: [...skin, ...back.reverse()], thick: (x, y) => x * wide * (ends.includes(y) ? tip : 1), bevel: 0, at: f.at([0, 0, 0]), rot: f.rot([0, a - 90, 0]), paint: COPPER, edgePaint: paint });
  });
}

/** 두 점을 잇는 네모난 쇠. */
const beam = (f: Frame, a: Vec3, b: Vec3, w: number, d: number, paint: Paint = BR.iron, bevel = 0.03): void => void inside(f, a, aim(a, b)).box([w, span(a, b), d], [0, span(a, b) / 2, 0], paint, { bevel });

/** 끊긴 관. 마지막 점에서 터졌다. */
function severed(f: Frame, path: readonly Vec3[], r: number, paint: Paint = BR.iron, hot = false): void {
  f.tube(path, r, paint, { steps: path.length * 2, seg: 8 });
  const [a, b] = [path[path.length - 2]!, path[path.length - 1]!];
  burst(f, b, aim(a, b), r, paint, hot);
}

/** 두 점을 잇는 곧은 굴대. bands는 고리가 끼워진 자리(0에서 1)다. */
function shaft(f: Frame, a: Vec3, b: Vec3, r: number, paint: Paint = BR.iron, bands: readonly number[] = [], band: Paint = BR.gold): void {
  const g = inside(f, a, aim(a, b));
  const long = span(a, b);
  g.lathe([0, 0, 0], [[r, 0], [r, long]], paint, { seg: 9 });
  for (const t of bands) g.lathe([0, long * t, 0], [[r, -r * 0.5], [r * 1.34, -r * 0.4], [r * 1.34, r * 0.4], [r, r * 0.5]], band, { seg: 9 });
}

/** 밀대. a에 통이 물리고 b에 막대가 물린다. */
function ram(f: Frame, a: Vec3, b: Vec3, r: number, share = 0.56): void {
  const long = span(a, b);
  const k = long * share;
  inside(f, a, aim(a, b)).lathe([0, 0, 0], [[r * 0.7, 0], [r, 0.06], [r, k - 0.14], [r * 1.18, k - 0.12], [r * 1.18, k], [r * 0.52, k + 0.02], [r * 0.52, long]], A.deep, { seg: 10, paints: { 2: BR.gold, 3: BR.gold, 4: BR.gold, 5: A.silver } });
}

/** 끊어져 튄 줄. a에 매인 채 b 쪽으로 뻗다가 느슨하게 휘어 넘어진다. */
function lash(f: Frame, a: Vec3, b: Vec3, coil: number, r = 0.022): void {
  const g = inside(f, a, aim(a, b));
  const long = span(a, b);
  const path: Vec3[] = [[0, 0, 0], [0, long * 0.5, 0]];
  for (let i = 0; i <= 4; i++) {
    const t = i * 27 * DEG;
    path.push([(1 - Math.cos(t)) * coil, long + Math.sin(t) * coil, i * i * r * 0.7]);
  }
  g.tube(path, r, A.pale, { steps: 12, seg: 4 });
}

/** 끊긴 고리. 겉이 +z를 보고, 각도는 위가 0이고 +x가 90이다. 두 끝은 뜯겨서 들쭉날쭉하다. */
function hoop(f: Frame, at: Vec3, rot: Vec3, [r0, r1]: readonly [number, number], [from, to]: readonly [number, number], thick: number, paint: Paint, edge: Paint = paint, seg = 10): void {
  const spot = (a: number, r: number): [number, number] => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];
  const run = (r: number): [number, number][] => Array.from({ length: seg + 1 }, (_, i) => spot(from + ((to - from) * i) / seg, r));
  const mid = (r0 + r1) / 2;
  const jag = ((r1 - r0) / mid / DEG) * 0.55;
  f.extrude([...run(r1), spot(to + jag, mid + (r1 - r0) * 0.16), spot(to + jag * 0.2, mid - (r1 - r0) * 0.12), ...run(r0).reverse(), spot(from - jag * 0.9, mid - (r1 - r0) * 0.2), spot(from + jag * 0.1, mid + (r1 - r0) * 0.14)], thick, at, paint, { rot, bevel: Math.min(thick, r1 - r0) * 0.18, edgePaint: edge });
}

/** 두 끝이 모두 부러진 띠. head는 첫 끝, foot은 마지막 끝의 부러진 꼴이다. */
function broken(line: Outline, wide: (t: number) => number, head: Outline, foot: Outline): [number, number][] {
  const back = ribbon([...line].reverse(), (t) => wide(1 - t), head);
  return [...ribbon(line, wide, foot), ...back.slice(line.length, line.length + head.length)];
}

/** 굳은 쇠가 뚝 부러진 끝. 비스듬히 갈라졌고 이만 조금 빠졌다. */
const CHIP: Outline = [[0.84, 0.26], [0.5, 0.24], [0.3, 0.09], [-0.1, 0.1], [-0.36, -0.04], [-0.8, -0.08]];
const flip = (jag: Outline): Outline => [...jag].reverse().map(([k, out]) => [-k, out] as const);

/** 팔꿈치에서 통째로 뽑힌 자리. 위팔이 문 관절의 윗반쪽과 끊긴 굴대만 남고, 관이 늘어진다. */
export function bareArm(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 관절의 핀은 멀쩡하고, 그것을 싸던 통은 앞과 아래가 뜯겼다
  f.lathe([0, 0, 0], [[0, -0.64], [0.2, -0.64], [0.26, -0.58], [0.26, 0.5], [0.2, 0.56], [0, 0.56]], BR.iron, { rot: [0, 0, 90], seg: 14, paints: { 1: BR.gold, 3: BR.gold } });
  const arc = Array.from({ length: 11 }, (_, i): [number, number] => [Math.sin((i * 16 - 112) * DEG) * 0.52, Math.cos((i * 16 - 112) * DEG) * 0.52]);
  f.extrude([...arc, [0.36, 0.14], [0.38, 0.02], [0.2, 0.1], [0.08, -0.06], [-0.1, -0.02], [-0.2, -0.24], [-0.34, -0.12]], 0.92, [0, 0, 0], BR.iron, { rot: [0, -90, 0], bevel: 0.05, edgePaint: BR.iron });
  f.lathe([0.46, 0, 0], [[0.34, 0], [0.34, 0.07], [0.24, 0.07], [0.24, 0.14], [0, 0.14]], COPPER, { rot: [0, 0, -90], seg: 6 });
  // 아래팔을 물던 마디와, 그 속에서 비틀려 끊어진 굴대
  f.box([0.5, 0.5, 0.52], [0, -0.32, 0], BR.iron, { cut: post(0.8), bevel: 0.04 });
  f.box([0.8, 0.12, 0.84], [0, -0.52, 0], COPPER, { cut: post(0.78), bevel: 0.03 });
  burst(f, [0, -0.78, 0], [180, 0, 0], 0.19, BR.iron);
  snapped(f, [0, -0.7, 0], [180, 40, 0], 0.1, 0.36, A.silver);
  // 겉판의 뿌리
  flap(f, [0.38, -0.5, 0.04], [180, 90, 0], 0.5, 0.46, 34, 0);
  flap(f, [0.04, -0.5, 0.4], [180, 0, 0], -0.42, 0.3, 50, 1);
  flap(f, [-0.06, -0.5, -0.4], [180, 180, 0], 0.46, 0.38, 44, 2, A.deep);
  // 늘어진 관
  severed(f, [[-0.12, 0.12, -0.46], [-0.15, -0.22, -0.72], [-0.2, -0.72, -0.84]], 0.105, BR.iron, true);
  severed(f, [[-0.38, 0.36, 0.26], [-0.39, 0.28, 0.58], [-0.38, -0.2, 0.7], [-0.32, -0.7, 0.56]], 0.055, COPPER);
  lash(f, [0.36, -0.5, -0.3], [0.44, -0.84, -0.34], 0.26);
  return { foreL: s };
}

/** 겉판만 벗겨진 아래팔. 굴대 둘과 밀대가 손목을 붙들고, 활은 손목 쪽 밑동만 남았다. */
export function bareFore(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.56], [0.36, -0.56], [0.52, -0.46], [0.52, 0.46], [0.36, 0.56], [0, 0.56]], BR.iron, { rot: [0, 0, 90], seg: 18, paints: { 1: BR.gold, 3: BR.gold } });
  for (const k of [1, -1]) f.lathe([k * 0.54, 0, 0], [[0.3, 0], [0.3, 0.06], [0.2, 0.06], [0.2, 0.13], [0, 0.13]], k > 0 ? COPPER : A.deep, { rot: [0, 0, k * -90], seg: 6 });
  // 관절 밑에서 굴대를 무는 머리와 손목의 받침
  f.box([0.7, 0.42, 0.78], [0, -0.56, 0], BR.iron, { cut: post(0.8), bevel: 0 });
  f.box([0.94, 0.14, 1.0], [0, -0.74, 0], COPPER, { cut: post(0.78), bevel: 0.035 });
  f.box([0.78, 0.2, 0.82], [0, -2.74, 0], A.deep, { cut: post(0.78), bevel: 0 });
  f.lathe([0, -2.9, 0], [[0.3, -0.08], [0.46, -0.08], [0.44, 0.04], [0.3, 0.1]], BR.gold, { seg: 14 });
  shaft(f, [0.18, -0.74, 0.16], [0.14, -2.7, 0.1], 0.14, BR.iron, [0.08, 0.92]);
  shaft(f, [-0.22, -0.74, 0.14], [-0.17, -2.7, 0.08], 0.09, COPPER, [0.08, 0.92]);
  ram(f, [0, -0.76, -0.32], [0, -2.7, -0.22], 0.14);
  // 두 굴대가 벌어지지 않게 문 줄받침
  f.box([0.64, 0.14, 0.34], [-0.01, -1.76, 0.12], BR.iron, { bevel: 0.03 });
  // 겉판의 뿌리
  flap(f, [0.13, -0.7, 0.47], [180, 0, 0], 0.42, 0.84, 24, 0);
  flap(f, [0.44, -0.7, 0.04], [180, 90, 0], -0.62, 0.62, 38, 1);
  flap(f, [0.0, -0.7, -0.47], [180, 180, 0], 0.6, 0.7, 30, 2, A.deep);
  flap(f, [-0.44, -0.7, -0.04], [180, -90, 0], 0.56, 0.44, 48, 0, A.deep);
  flap(f, [-0.08, -2.78, 0.38], [0, 0, 0], -0.42, 0.44, 40, 1);
  flap(f, [0.04, -2.78, -0.38], [0, 180, 0], 0.46, 0.5, 34, 0, A.deep);
  // 하프의 밑동. 활과 앞기둥이 손목에서 만나던 선을 그대로 따라가다 둘 다 부러졌다
  f.box([0.5, 0.26, 0.42], [0.5, -2.72, 0], BR.iron, { bevel: 0.04 });
  const h = new Frame(s, [0.74, 0, 0], [0, -90, -3]);
  const bow = smooth([[0.24, -2.92], [-0.5, -2.5], [-1.06, -1.56], [-1.3, -0.4]], 12);
  h.extrude(ribbon(bow.slice(1, 4), () => 0.42, CHIP), 0.11, [0, 0, 0], A.silver, { bevel: 0.03, edgePaint: A.silver });
  h.extrude(ribbon(bow.slice(0, 6), (t) => 0.29 - 0.05 * t, flip(CHIP)), 0.3, [0, 0, 0], COPPER, { bevel: 0.05, edgePaint: COPPER });
  h.extrude(ribbon(smooth([[0.22, -2.9], [0.36, -1.4], [0.3, 0.2]], 8).slice(0, 3), (t) => 0.22 - 0.03 * t, CHIP), 0.22, [0, 0, 0.02], A.deep, { bevel: 0.05, edgePaint: A.deep });
  lash(h, [-0.2, -2.56, 0], [-0.1, -1.9, 0.06], 0.2);
  // 앞의 틈으로 빛을 나르던 관
  severed(f, [[-0.14, -0.78, 0.34], [-0.15, -1.1, 0.42], [-0.2, -1.36, 0.6]], 0.07, BR.iron, true);
  return { foreL: s };
}

/** 어깨 종이 뜯긴 받침대. 가슴의 굴대를 문 안장에서 까치발 둘이 나와 종의 테를 받쳤다. 앞의 것은 부러졌고, 테에는 종의 뒷벽 한 조각만 매달려 있다. */
export function bareShoulder(): { pauldronL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 가슴에서 나온 굴대를 감싼 안장
  f.lathe([-0.68, -0.3, 0], [[0.5, -0.15], [0.72, -0.15], [0.72, 0.15], [0.5, 0.15]], BR.iron, { rot: [0, 0, 90], seg: 16 });
  f.box([0.34, 0.44, 0.98], [-0.68, 0.5, 0], BR.iron, { cut: [[0, 1, 1, 0.84], [0, 1, -1, 0.84]], bevel: 0.05 });
  // 종을 앉히던 테. 어깨의 굴대를 빙 두르고, 앞의 바깥쪽이 끊겼다
  const b = new Frame(s, [0.42, 0.3, 0], [0, 0, 14]);
  hoop(b, [0, 0.2, 0], [90, 0, 0], [0.9, 1.12], [74, 376], 0.17, COPPER, BR.gold, 16);
  // 뒤의 까치발은 온전하다. 위의 대가 테를 받치고 밑의 버팀대가 안장에서 떠받친다
  beam(f, [-0.7, 0.3, -0.4], [0.56, 0.42, -0.98], 0.2, 0.26);
  shaft(f, [-0.68, -0.62, -0.52], [0.36, 0.38, -0.98], 0.095, COPPER, [0.16, 0.86]);
  // 앞의 까치발은 가다가 부러져 테 밑으로 내려앉았다
  beam(f, [-0.7, 0.3, 0.4], [-0.16, 0.38, 0.68], 0.2, 0.26);
  snapped(f, [-0.2, 0.37, 0.66], aim([-0.2, 0.37, 0.66], [0.08, -0.08, 0.86]), 0.13, 0.5, BR.iron);
  snapped(f, [-0.68, -0.62, 0.52], aim([-0.68, -0.62, 0.52], [-0.3, -0.4, 0.86]), 0.095, 0.42, COPPER);
  // 볼트 자리. 끊긴 양쪽 끝의 둘은 찢겨 벌어졌고 둘은 볼트가 남았다
  for (const [turn, open] of [[6, true], [84, true], [148, false], [-50, false]] as const) {
    const g = inside(b, [0, 0.2, 0], [0, turn, 0]);
    if (open) hoop(g, [0, 0, 1.2], [90, 0, 0], [0.09, 0.21], [36, 316], 0.13, COPPER, A.silver, 7);
    else {
      g.box([0.34, 0.24, 0.34], [0, 0, 1.0], COPPER, { cut: post(0.76), bevel: 0 });
      g.lathe([0, 0.12, 1.0], [[0.12, 0], [0.12, 0.1], [0.07, 0.12], [0.07, 0.26], [0, 0.28]], BR.gold, { seg: 6 });
    }
  }
  // 종머리를 받치던 굽은 살의 뿌리. 테에서 얼마 못 가 부러졌다
  const dome = smooth([[1.0, 0.16], [1.03, 0.56], [0.9, 0.98], [0.56, 1.28], [0.1, 1.42]], 10);
  for (const [turn, n, w] of [[136, 3, 0.26], [250, 4, 0.24]] as const) inside(b, [0, 0, 0], [0, turn - 90, 0]).extrude(ribbon(dome.slice(0, n), () => w, turn > 200 ? CHIP : flip(CHIP)), 0.18, [0, 0, 0], BR.iron, { bevel: 0.03, edgePaint: BR.iron });
  // 테에 매달린 종의 벽. 앞이 터져 나가 뒤쪽 한 조각만 남았고, 앞에서 그 안벽이 보인다
  const wall: Outline = [[1.06, 0.3], [1.19, 0.14], [1.24, -0.22], [1.17, -0.52], [1.14, -0.86], [1.17, -1.06]];
  staves(b, wall, 84, 13, [0.3, 0.62, 0.86, 0.92, 0.98, 0.9, 0.7, 0.34], 0.1, A.indigo);
  staves(b, wall, 262, 13, [0.4, 0.3, 0.42, 0.2], 0.1, A.deep);
  rib(b, [0, -0.44, 0], [0, 0, 0], [1.2, 1.2], [98, 164], 0.1, 0.1, BR.gold, BR.gold, 0, 5);
  // 처마 밑으로 증기를 보내던 관
  severed(f, [[-0.7, 0.5, -0.3], [-0.6, 0.78, -0.62], [-0.3, 0.9, -1.0]], 0.13);
  return { pauldronL: s };
}

/** 소리굽쇠가 부러진 밑동. 층진 잔의 벽은 터져 벌어지고, 굽쇠는 두 갈래의 밑동만 층마다 다른 높이에서 부러져 남았다. */
export function bareBack(): { wingL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0.4, 0.3, 0], [[0, -0.6], [0.36, -0.6], [0.5, -0.46], [0.5, 0.46], [0.36, 0.6], [0, 0.6]], BR.iron, { rot: [0, 0, 90], seg: 18, paints: { 1: BR.gold, 3: BR.gold } });
  const g = new Frame(s, [0.5, 0.1, -0.1], [3, 26, 17]);
  g.lathe([0, 0, 0], [[0.36, 0.3], [0.46, 0.36], [0.46, 0.62], [0.62, 0.7], [0.62, 0.92], [0.5, 0.98], [0.46, 1.2], [0.3, 1.24], [0.22, 1.1], [0, 1.1]], A.indigo, { rot: [0, 22.5, 0], seg: 8, paints: { 0: A.deep, 1: A.deep, 2: COPPER, 3: COPPER, 4: COPPER, 6: COPPER, 7: BR.dark, 8: BR.dark } });
  // 터진 잔의 벽. 여덟 쪽 가운데 다섯이 남았고, 바깥쪽이 길다
  for (const [i, long, bend, rag] of [[0, 0.62, 30, 2], [1, 0.9, 14, 0], [2, 1.06, 20, 1], [4, 0.5, 46, 0], [5, 0.84, 26, 1]] as const) flap(inside(g, [0, 1.04, 0], [0, i * 45, 0]), [0, 0, 0.4], [30, 0, 0], i % 2 ? 0.46 : -0.46, long, bend, rag, i === 4 ? A.deep : A.indigo, 0.12);
  // 굽쇠의 목과 갈라지는 자리. 목이 뒤로 꺾였고, 안쪽 갈래는 갈라지자마자, 바깥 갈래는 조금 더 올라가 쪼개졌다. 층마다 끊긴 데가 다르다
  const h = inside(g, [0, 1.0, 0], [-7, -6, -5]);
  h.box([0.46, 1.1, 0.48], [0, 0.45, 0], BR.iron, { cut: post(0.8), bevel: 0.04 });
  const bow = (left: number, right: number): [number, number][] => [
    [-0.74, 0.74 + left], [-0.74, 0.74 + left / 2],
    ...Array.from({ length: 9 }, (_, i): [number, number] => {
      const a = (i * 22.5 - 90) * DEG;
      return [Math.sin(a) * 0.74, 0.74 - Math.cos(a) * 0.74];
    }),
    [0.74, 0.74 + right / 2], [0.74, 0.74 + right],
  ];
  h.extrude(broken(bow(0.16, 0.8), () => 0.84, CHIP, CHIP), 0.14, [0, 0.9, 0], A.silver, { bevel: 0.04, edgePaint: A.silver });
  h.extrude(broken(bow(0.4, 1.24), () => 0.64, flip(CHIP), CHIP), 0.54, [0, 0.9, 0], COPPER, { bevel: 0.05, edgePaint: COPPER });
  // 심은 구리 밖으로 길게 뽑혀 나오다가 앞뒤로 얇아지며 끊겼다
  h.s.extrude({ outline: broken(bow(0.3, 1.5), () => 0.24, CHIP, flip(CHIP)), thick: (x, y) => (x > 0 ? 0.74 * Math.min(1, 1.12 - Math.max(y - 2.0, 0) * 1.7) : 0.74), bevel: 0.05, at: h.at([0, 0.9, 0]), rot: h.rot(), paint: A.deep, edgePaint: A.deep });
  h.extrude([[-0.2, -0.3], [0.2, -0.3], [0.19, 0.1], [0.02, 0.14], [-0.07, 0.06], [-0.19, 0.07]], 0.36, [0.74, 2.85, 0], DYING, { bevel: 0 });
  lash(h, [0.1, 1.3, 0], [0.0, 2.0, 0.16], 0.24, 0.026);
  lash(h, [-0.16, 1.3, 0], [-0.3, 1.74, -0.1], 0.18, 0.026);
  // 분사구로 가던 관
  severed(f, [[0.5, 0.6, -0.42], [0.6, 1.1, -0.74], [0.64, 1.56, -0.92]], 0.18, BR.iron, true);
  return { wingL: s };
}

/** 등짐이 뜯긴 자리. 굽쇠를 받치던 틀만 앙상하게 서 있고, 울림통은 테와 널의 뿌리만, 배관은 뒤로 벌어진 채 남았다. */
export function bareJets(): { pack: Sink; tailL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 가슴에 박힌 두 기둥과 가로대
  for (const x of [0.36, -0.36]) f.box([0.18, 2.5, 0.28], [x, -0.12, 0.06], BR.iron, { bevel: 0.035 });
  f.box([1.7, 0.26, 0.3], [0, 0.72, -0.16], BR.iron, { bevel: 0.045 });
  f.box([0.84, 0.2, 0.22], [0, -1.12, 0.0], BR.iron, { bevel: 0 });
  twin(s, (k) => {
    // 굽쇠의 굴대가 앉는 자리와, 그 무게를 기둥으로 보내는 버팀대
    k.box([0.6, 0.58, 0.6], [0.72, 0.72, -0.4], BR.iron, { bevel: 0.05 });
    shaft(k, [0.76, 0.5, -0.46], [0.36, -0.72, 0.0], 0.09, COPPER, [0.22]);
    // 꼬리의 핀과 울림통의 아랫테를 무는 팔
    shaft(k, [0.36, -1.08, 0.0], [0.74, -0.94, -0.66], 0.1);
    k.box([0.3, 0.44, 0.3], [0.74, -0.99, -0.66], BR.iron, { rot: [0, 40, 0], bevel: 0 });
  });
  // 가둔 불을 나누던 통. 앞면이 뜯겨 바닥이 드러났다
  const m = new Frame(s, [0, -0.3, -0.1], [3, 180, 0]);
  m.lathe([0, 0, 0], [[0.42, -0.2], [0.42, 0.22], [0.36, 0.28], [0.32, 0.02], [0, 0.02]], BR.iron, { rot: [90, 0, 0], seg: 12, paints: { 1: BR.gold, 2: BR.dark, 3: BR.dark } });
  // 뒤로 벌어진 배관
  severed(f, [[0.3, -0.36, -0.16], [0.5, -0.4, -0.56], [0.66, -0.36, -1.02]], 0.24, BR.iron, true);
  severed(f, [[-0.3, -0.42, -0.16], [-0.42, -0.62, -0.56], [-0.46, -0.98, -0.96]], 0.24);
  // 울림통의 테와 널의 뿌리. 아랫테는 왼쪽이, 윗테는 오른쪽이 더 남았다
  rib(f, [0, -1.1, -0.3], [0, 0, 0], [0.82, 0.62], [84, 250], 0.12, 0.16, COPPER, COPPER, 0, 7);
  rib(f, [0, 1.1, -0.26], [0, 0, 0], [0.46, 0.42], [72, 288], 0.12, 0.16, COPPER, COPPER, 0, 7);
  for (const x of [0.36, -0.36]) f.box([0.2, 0.18, 0.34], [x, 1.08, -0.06], BR.iron, { bevel: 0 });
  // 배가 부른 벽의 널. 테에 물린 것만 남아, 울림통이 있던 자리의 둘레를 그린다
  const pear = new Frame(s, [0, 0, -0.35], [0, 0, 0]);
  const belly: Outline = [[0.8, -1.2], [0.94, -1.04], [1.1, -0.6], [1.08, -0.05], [0.9, 0.5], [0.68, 0.92]];
  staves(pear, belly, 92, 13, [0.5, 0.86, 0.62, 0.3], 0.09, A.indigo, 0.85);
  staves(pear, belly, 219, 13, [0.24, 0.4, 0.76, 0.54], 0.09, A.indigo, 0.85);
  staves(pear, [[0.42, 1.3], [0.54, 1.16], [0.7, 0.86], [0.92, 0.44], [1.06, 0]], 158, 14, [0.3, 0.52, 0.24, 0.4], 0.09, A.deep, 0.85);

  const t = new Sink();
  const g = new Frame(t, [0.16, 0, 0], [0, 200, 0]);
  g.lathe([0, -0.1, 0], [[0, -0.4], [0.16, -0.4], [0.2, -0.34], [0.2, 0.34], [0.16, 0.4], [0, 0.4]], BR.iron, { rot: [0, 0, 90], seg: 12, paints: { 1: BR.gold, 3: BR.gold } });
  // 깃발을 물던 고리. 아래가 끊겨 벌어졌다
  hoop(g, [0, -0.36, 0], [0, 90, 14], [0.3, 0.46], [-150, 128], 0.2, COPPER, BR.gold, 9);
  return { pack: s, tailL: t };
}

/** 겉판이 벗겨진 정강이. 굵은 기둥 하나가 거꾸로 선 굽쇠로 갈라져 발목을 물고, 뒤의 버팀대와 앞의 밀대가 넘어지지 않게 잡는다. */
export function bareLeg(): { shinL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.66], [0.4, -0.66], [0.58, -0.54], [0.58, 0.54], [0.4, 0.66], [0, 0.66]], BR.iron, { rot: [0, 0, 90], seg: 18, paints: { 1: BR.gold, 3: BR.gold } });
  for (const k of [1, -1]) f.lathe([k * 0.64, 0, 0], [[0.4, 0], [0.4, 0.07], [0.27, 0.07], [0.27, 0.15], [0.15, 0.15], [0.12, 0.21], [0, 0.21]], COPPER, { rot: [0, 0, k * -90], seg: 6, paints: { 2: A.silver, 3: A.silver, 4: BR.gold, 5: BR.gold } });
  // 무릎 밑의 머리
  f.box([1.0, 0.6, 0.96], [0, -0.74, 0], BR.iron, { top: [1.06, 0.9], cut: post(0.8), bevel: 0 });
  f.box([1.18, 0.16, 1.18], [0, -0.98, 0], COPPER, { cut: post(0.78), bevel: 0.04 });
  // 기둥과, 발목을 무는 굽쇠
  f.lathe([0, 0, 0], [[0.33, -3.1], [0.33, -2.76], [0.46, -2.7], [0.46, -2.5], [0.33, -2.44], [0.33, -1.42], [0.46, -1.3], [0.46, -1.0]], BR.iron, { seg: 12, paints: { 1: BR.gold, 2: BR.gold, 3: BR.gold } });
  fork(f, [0, -2.82, 0], [0, 0, 180], { gap: 1.08, wide: 0.27, thick: 0.6, long: [1.86, 1.86], taper: 0.9, solid: 0.42 }, BR.iron, A.deep, 6);
  // 뒤의 버팀대. 허벅지의 유압이 무는 가로대에서 굽쇠의 어깨로 내려온다
  f.box([0.5, 0.26, 0.6], [0, -0.96, -0.6], BR.iron, { bevel: 0 });
  shaft(f, [-0.46, -0.96, -0.9], [0.46, -0.96, -0.9], 0.13);
  shaft(f, [0, -1.0, -0.72], [0, -3.2, -0.3], 0.16, COPPER, [0.86]);
  // 앞의 밀대. 발등의 유압이 무는 가로대를 누른다
  ram(f, [0, -1.0, 0.5], [0, -3.5, 0.64], 0.19, 0.5);
  shaft(f, [-0.7, -3.52, 0.68], [0.7, -3.52, 0.68], 0.13);
  for (const x of [0.62, -0.62]) f.box([0.16, 0.26, 0.5], [x, -3.5, 0.44], BR.iron, { bevel: 0 });
  // 뱃머리처럼 모이던 잎날과 비늘의 뿌리
  for (const [x, y, z, turn, w, long, bend, rag, paint] of [
    [0.42, -0.94, 0.44, 42, 0.56, 1.36, 14, 0, A.indigo], [-0.42, -0.94, 0.44, -42, 0.56, 0.7, 34, 2, A.indigo],
    [0.55, -0.94, -0.1, 90, -0.72, 0.86, 26, 1, A.indigo], [-0.55, -0.94, -0.1, -90, 0.7, 1.1, 20, 1, A.deep],
  ] as const) flap(f, [x, y, z], [180, turn, 0], w, long, bend, rag, paint, 0.14);
  // 발목을 덮던 종의 남은 테와 자락
  rib(f, [0, -3.3, 0], [0, 0, 0], [0.84, 0.84], [64, 292], 0.14, 0.16, COPPER, COPPER, 0, 10);
  for (const [turn, w, long, bend, rag] of [[82, 0.6, 0.7, 26, 0], [200, -0.64, 0.76, 24, 1], [270, 0.6, 0.5, 34, 2]] as const) flap(inside(f, [0, -3.26, 0], [0, turn, 0]), [0, 0, 0.86], [168, 0, 0], w, long, bend, rag, rag === 2 ? A.deep : A.indigo, 0.1);
  // 종아리를 타고 내려가던 증기관. 가운데 토막이 뜯겨 위아래 끝이 서로 벌어졌다
  severed(f, [[0.42, -0.9, -0.44], [0.62, -1.18, -0.74], [0.66, -1.6, -0.9]], 0.18, BR.iron, true);
  severed(f, [[0.46, -3.36, -0.5], [0.6, -3.02, -0.76], [0.62, -2.62, -0.86]], 0.18);
  lash(f, [0.12, -1.04, 0.62], [0.16, -1.7, 0.84], 0.4, 0.03);
  return { shinL: s };
}

/** 육각 칸의 남은 벽. from번째 모서리에서 sides개만 남았다. 겉이 +z를 본다. */
function cell(f: Frame, r: number, from: number, sides: number, deep: number): void {
  const at = (i: number, k: number): [number, number] => [Math.sin(i * 60 * DEG) * k, Math.cos(i * 60 * DEG) * k];
  const run = (k: number): [number, number][] => Array.from({ length: sides + 1 }, (_, i) => at(from + i, k));
  const mix = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const [r0, r1] = [r * 0.76, r];
  const [last, next] = [from + sides, from + sides + 1];
  f.extrude([mix(at(from, r1), at(from - 1, r1), 0.34), ...run(r1), mix(at(last, r1), at(next, r1), 0.2), mix(at(last, r0), at(next, r0), 0.42), ...run(r0).reverse(), mix(at(from, r0), at(from - 1, r0), 0.12)], deep, [0, 0, 0], COPPER, { bevel: 0.03, edgePaint: A.deep });
}

/** 가둔 불이 뽑힌 가슴. 벌집은 가장자리 칸만 이가 빠진 채 둘러섰고, 빈 속에 끊긴 관이 남았다. */
export function bareCore(): { core: Sink } {
  const s = new Sink();
  const c = new Frame(s, [0, 1.25, 1.02], [-5, 0, 0]);
  const R = 0.32;
  const spot = (x: number, y: number): Frame => inside(c, [x * R * 1.8, y * R * 1.56, -0.24 * (x * R * 1.8) ** 2], [0, x * R * 1.8 * 26, 0]);
  // 남은 칸. 가운데를 보는 벽이 뜯겨 나갔다
  for (const [x, y, from, sides] of [[-1, 2, 3, 4], [1, 2, 5, 4], [-1.5, 1, 3, 3], [1.5, 1, 0, 3], [-1, 0, 2, 4], [1, 0, 0, 3], [-0.5, -1, 2, 3], [0.5, -1, 1, 3], [0, -2, 1, 5]] as const) cell(inside(spot(x, y), [0, 0, -0.1]), R * 1.02, from, sides, 0.5);
  // 불을 앉히던 받침. 불이 뽑히며 물림쇠가 앞으로 젖혀졌고, 바닥의 구멍으로 드나들던 관은 저마다 다른 데서 끊겼다
  c.lathe([0, 0.5, 0], [[0.48, -0.2], [0.48, 0.02], [0.44, 0.07], [0.38, 0.05], [0.34, -0.08], [0, -0.08]], BR.iron, { rot: [90, 0, 0], seg: 14, paints: { 1: BR.gold, 2: BR.gold, 3: BR.dark, 4: BR.dark } });
  for (const [turn, bend, long] of [[52, 34, 0.26], [172, 62, 0.3], [286, 20, 0.16]] as const) {
    const claw = inside(inside(c, [0, 0.5, 0], [0, 0, -turn]), [0, 0.43, 0], [90 - bend, 0, 0]);
    claw.box([0.17, long, 0.08], [0, long / 2, 0], BR.iron, { bevel: 0.015 });
    if (long > 0.2) inside(claw, [0, long - 0.02, 0], [-58, 0, 0]).box([0.17, 0.15, 0.07], [0, 0.06, 0], COPPER, { top: [0.7, 1], bevel: 0.012 });
  }
  severed(c, [[-0.13, 0.6, -0.12], [-0.14, 0.6, 0.08], [-0.2, 0.56, 0.26]], 0.09);
  severed(c, [[0.14, 0.42, -0.12], [0.15, 0.4, 0.06], [0.24, 0.3, 0.2]], 0.11, COPPER, true);
  c.tube([[0.04, 0.72, -0.1], [0.1, 0.78, 0.14], [0.28, 0.6, 0.36], [0.4, 0.16, 0.42], [0.36, -0.22, 0.36]], 0.04, BR.iron, { steps: 12, seg: 6 });
  snapped(c, [0.36, -0.18, 0.365], [186, 0, 0], 0.045, 0.2, COPPER);
  // 칸 바닥에 걸린 마지막 돌. 겉은 이미 꺼졌고 속만 탄다
  c.gem([0.29, -0.61, 0], R * 0.42, 0.2, A.deep, [80, 20, 0]);
  c.gem([0.29, -0.61, 0], R * 0.24, 0.32, EMBER, [80, 20, 0]);
  c.gem([-0.576, -0.08, -0.16], R * 0.54, 0.3, A.deep, [90, 20, 0]);
  return { core: s };
}
