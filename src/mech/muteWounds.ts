// 묵언에게서 부품이 뜯긴 자리. 원래 덩어리를 치우고 같은 뼈에 단다.
// 겉판은 없고, 힘을 받던 굴대와 끊긴 관과 찢긴 판의 그루터기만 남는다. 찢긴 단면에서만 그을음이 벗겨져 맨 구리가 번쩍인다.
import { Euler, Quaternion, Vector3 } from 'three';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, DEG, Frame } from './brass';
import { FOE_BODY } from './foe';

type Point = readonly [number, number];
type Cut = readonly [number, number, number, number];

/** 막 끊긴 쇠. 겉은 이미 검붉게 식었다. */
const COOLING: Paint = { color: 0x742a15, metal: 0.75, rough: 0.46, glow: 0.3 };
/** 아직 식지 않은 단면. 등불이 아니라 달군 쇠로 보일 만큼만 밝다. */
const HOT: Paint = { ...AK.ember, color: 0xe8431a, glow: 1.1 };

/** 앞뒤로 누운 팔각. */
const dial = (t = 0.72): Cut[] => [[1, 1, 0, t], [-1, 1, 0, t], [1, -1, 0, t], [-1, -1, 0, t]];

/** 원의 호. 각도는 +y가 0, +x가 90이다. */
const arc = (r: number, from: number, to: number, n: number): Point[] => Array.from({ length: n + 1 }, (_, i): Point => {
  const a = (from + ((to - from) * i) / n) * DEG;
  return [Math.sin(a) * r, Math.cos(a) * r];
});

const sub = (f: Frame, at: Vec3, rot: Vec3 = [0, 0, 0]): Frame => new Frame(f.s, f.at(at), f.rot(rot));

/** a에 서서 +y로 b를 보는 자리와, 둘 사이의 거리. */
function toward(f: Frame, a: Vec3, b: Vec3): [Frame, number] {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), 'YXZ');
  return [sub(f, a, [e.x / DEG, e.y / DEG, e.z / DEG]), long];
}

// ---- 찢긴 모양 ----

/** 찢긴 단면. 판보다 얇은 속살이 찢긴 선을 따라 조금 솟는다. tear는 x가 한쪽으로만 간다. */
function lip(f: Frame, tear: readonly Point[], thick: number | ((x: number, y: number) => number), paint: Paint, at: Vec3 = [0, 0, 0], rot: Vec3 = [0, 0, 0]): void {
  // 가파르게 찢긴 데서도 판과 나란히 겹치지 않게 선의 바깥쪽으로 밀고, 양 끝은 판의 옆면보다 조금 들인다
  const push = (a: Point, b: Point): number => (-(b[1] - a[1]) * Math.sign(b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  const line = tear.map(([x, y], i): Point => {
    const [a, b] = [tear[i - 1], tear[i + 1]];
    if (!a || !b) return [x + Math.sign((b ?? a)![0] - x) * 0.012, y];
    const room = 0.4 * Math.min(Math.abs(x - a[0]), Math.abs(b[0] - x));
    return [x + Math.max(-room, Math.min(room, (push(a, [x, y]) + push([x, y], b)) * 0.014)), y];
  });
  const outline = [...line.map(([x, y]): Point => [x, y + 0.03]), ...tear.map(([, y], i): Point => [line[i]![0], y - 0.05]).reverse()];
  f.s.extrude({ outline, thick, bevel: 0, at: f.at(at), rot: f.rot(rot), paint });
}

/** 찢긴 판의 그루터기. 밑변이 원점이고 겉이 +z다. tear는 왼쪽(0)에서 오른쪽(1)까지의 [자리, 높이]이고, 찢긴 쪽으로 갈수록 얇다. */
function stub(f: Frame, wide: number, tear: readonly Point[], thick: number, paint: Paint = AK.shell, sink = 0, raw: Paint | null = AK.edge): void {
  const line = tear.map(([x, y]): Point => [(x - 0.5) * wide, y]);
  const high = Math.max(...tear.map(([, y]) => y));
  const thin = (_: number, y: number): number => thick * (1 - (0.4 * Math.max(y, 0)) / high);
  f.s.extrude({ outline: [[-wide / 2, -sink], [wide / 2, -sink], ...[...line].reverse()], thick: thin, bevel: thick > 0.06 ? thick * 0.13 : 0, at: f.at([0, 0, 0]), rot: f.rot(), paint });
  if (raw) lip(f, line, (x, y) => thin(x, y) * 0.62, raw);
}

/** 꺾여 젖혀진 판. +y로 low만큼 곧게 서다가 +z로 bend(도)만큼 꺾이고, 그 끝이 찢겼다. */
function fold(f: Frame, wide: number, low: number, tear: readonly Point[], bend: number, thick: number, paint: Paint = AK.shell, raw: Paint = AK.edge): void {
  const meet = (thick / 2) * Math.tan((Math.abs(bend) / 2) * DEG);
  const w = wide / 2;
  f.extrude([[-w, 0], [w, 0], [w, low + meet], [-w, low + meet]], thick, [0, 0, 0], paint, { bevel: thick * 0.15 });
  // 꺾인 자리에서 두 판의 옆면이 한 면에 겹치지 않게 조금 좁힌다
  stub(sub(f, [0, low, 0], [bend, 0, 0]), wide * 0.96, tear, thick, paint, meet, raw);
}

/** 찢긴 통의 벽. 축이 +y이고 r은 벽의 가운데다. tear는 둘레를 한 바퀴 도는 [각도, 남은 높이]이고, 0도가 +z다. 면이 바뀌어도 찢긴 선은 끊기지 않는다. raw는 면마다 단면에 칠할 물감이다. */
function wall(f: Frame, r: number, n: number, thick: number, tear: readonly Point[], lean: (a: number) => number, paint: Paint, raw: (a: number) => Paint | null = () => AK.edge): void {
  const half = 180 / n;
  const off = (a: number, b: number): number => ((((b - a) % 360) + 540) % 360) - 180;
  const high = (a: number): number => {
    const i = tear.findIndex(([d], k) => off(d, a) >= 0 && off(d, a) <= (((tear[(k + 1) % tear.length]![0] - d) % 360) + 360) % 360);
    const [[d0, h0], [d1, h1]] = [tear[i]!, tear[(i + 1) % tear.length]!];
    return h0 + ((h1 - h0) * off(d0, a)) / Math.max((((d1 - d0) % 360) + 360) % 360, 1);
  };
  const wide = 2 * (r + thick / 2) * Math.tan(half * DEG);
  for (let i = 0; i < n; i++) {
    const a = i * half * 2;
    const own = tear.filter(([d]) => Math.abs(off(a, d)) < half * 0.9).map(([d, h]): Point => [0.5 + Math.tan(off(a, d) * DEG) / (2 * Math.tan(half * DEG)), h]).sort((p, q) => p[0] - q[0]);
    const line: Point[] = [[0, high(a - half)], ...own, [1, high(a + half)]];
    if (Math.max(...line.map(([, h]) => h)) < thick) continue;
    stub(sub(f, [Math.sin(a * DEG) * r, 0, Math.cos(a * DEG) * r], [lean(a), a, 0]), wide, line.map(([x, h]): Point => [x, Math.max(h, 0.04)]), thick, paint, thick * 0.4, raw(a));
  }
}

/** 비틀려 비스듬히 잘린 속 찬 굴대. 가운데가 원점이고 ±y로 half만큼 뻗는다. */
function sheared(f: Frame, r: number, half: number, face: Paint = AK.edge): void {
  f.s.extrude({ outline: arc(r, 0, 320, 8), thick: (x, y) => 2 * (half + x * 0.55 + r * 0.09 * Math.sin(Math.atan2(x, y) * 3)), bevel: 0, at: f.at([0, 0, 0]), rot: f.rot([-90, 0, 0]), paint: face, edgePaint: AK.iron });
}

/** 관이 터질 때 찢기는 선. 0도 쪽에 길게 남고 반대쪽은 뿌리까지 뜯긴다. 높이는 반지름의 배수다. */
const RIP: readonly Point[] = [[-180, 0.3], [-126, 0.6], [-70, 1.0], [-38, 1.02], [-12, 1.85], [32, 1.62], [64, 0.84], [108, 0.9], [140, 0.4]];
/** 마지막까지 버티다 뜯긴 쪽의 단면만 아직 붉다. 가는 관에는 단면을 따로 달지 않는다. */
const torn = (r: number, slant: number, hot: boolean) => (a: number): Paint | null => (hot && Math.cos((a - slant) * DEG) > 0.3 ? HOT : r > 0.25 ? AK.edge : null);

/** 터진 관의 입. +y로 열린다. 벽은 slant 쪽이 길게 남아 밖으로 젖혀졌다. */
function burst(f: Frame, r: number, slant: number, hot: boolean, tall = 1): void {
  f.lathe([0, 0, 0], [[r, -r * 0.95], [r * 1.34, -r * 0.8], [r * 1.34, -r * 0.1], [r * 0.8, r * 0.04], [r * 0.76, -r * 0.34], [0, -r * 0.2]], AK.bone, { seg: r > 0.25 ? 8 : 6, paints: { 2: AK.iron, 3: AK.scorch, 4: AK.scorch } });
  wall(f, r * 0.9, r < 0.2 ? 5 : 6, r * 0.24, RIP.map(([d, h]): Point => [d + slant, h * r * tall]), (a) => 8 + 16 * Math.max(0, Math.cos((a - slant) * DEG)), AK.iron, torn(r, slant, hot));
}

/** 끊긴 관. path의 끝에서 터졌다. */
function cutPipe(f: Frame, path: readonly Vec3[], r: number, slant: number, hot = false, tall = 1): void {
  f.tube(path, r, AK.plate, { seg: r > 0.25 ? 8 : 6, steps: (path.length - 1) * 2 + 1 });
  const [a, b] = [path[path.length - 2]!, path[path.length - 1]!];
  const [g, long] = toward(f, a, b);
  burst(sub(g, [0, long + r * 0.5, 0]), r, slant, hot, tall);
}

// ---- 남은 쇠 ----

/** 위에서 본 팔각 판. */
function slab(f: Frame, at: Vec3, [w, h, d]: Vec3, paint: Paint, edge: Paint = paint): void {
  const [x, z, c] = [w / 2, d / 2, Math.min(w, d) * 0.29];
  f.extrude([[x, c - z], [x, z - c], [x - c, z], [c - x, z], [-x, z - c], [-x, c - z], [c - x, -z], [x - c, -z]], h, at, paint, { rot: [90, 0, 0], bevel: Math.min(h * 0.24, 0.06), edgePaint: edge });
}

/** 이 빠진 톱니바퀴. 축이 +z이고 첫 이가 +y에 선다. count는 온전할 때의 수이고, from부터 to 앞까지만 남았다. 다른 것에 가린 바퀴는 sharp로 모서리를 그대로 둔다. */
function cog(f: Frame, r: number, inner: number, thick: number, count: number, [from, to]: Point, lost: readonly number[] = [], paint: Paint = AK.plate, edge: Paint = AK.shell, sharp = false): void {
  const step = 360 / count;
  const out: Point[] = [];
  const put = (deg: number, k: number): void => void out.push([Math.sin(deg * DEG) * k, Math.cos(deg * DEG) * k]);
  const tall = Math.min(r * 0.2, ((Math.PI * 2 * r) / count) * 0.5);
  for (let i = from; i < to; i++) {
    const a = i * step;
    put(a, r);
    if (!lost.includes(i)) {
      put(a + step * 0.1, r + tall);
      put(a + step * 0.44, r + tall);
    }
    put(a + step * 0.56, r);
  }
  // 온전하면 속이 찬 원판이다. 굴대가 꿰뚫어 속이 보이지 않는다
  if (to - from < count) {
    const [a0, a1] = [from * step, (to - 0.44) * step];
    put(a1 - 5, (r + inner) / 2 + 0.03);
    const n = Math.max(2, Math.round((a1 - a0) / 20));
    for (let i = 0; i <= n; i++) put(a1 + 3 - ((a1 - a0 - 2) * i) / n, inner);
    put(a0 - 5, (r + inner) / 2);
  }
  f.extrude(out, thick, [0, 0, 0], paint, { bevel: sharp ? 0 : Math.min(thick * 0.16, 0.05), edgePaint: edge });
}

/** 밀대. a의 통에서 b로 막대가 나온다. */
function ram(f: Frame, a: Vec3, b: Vec3, r: number, share = 0.55): void {
  const [g, long] = toward(f, a, b);
  const y = long * share;
  g.lathe([0, 0, 0], [[r, 0], [r, y * 0.7], [r * 1.22, y * 0.72], [r * 1.22, y - r * 0.2], [r * 0.6, y], [r * 0.6, long]], AK.iron, { seg: 8, paints: { 0: AK.plate, 1: AK.bone, 2: AK.bone, 3: AK.bone, 4: AK.edge } });
}

/** 볼트가 뽑혀 벌어진 자리. 겉이 +z다. */
function socket(f: Frame, at: Vec3, r: number): void {
  f.lathe(at, [[r * 1.6, -0.03], [r * 1.5, r * 0.5], [r, r * 0.7], [r * 0.72, -r * 0.05], [0, -r * 0.05]], AK.bone, { rot: [90, 0, 0], seg: 6, paints: { 2: AK.scorch, 3: AK.scorch } });
}

/** 굴대를 문 뺨. 둥근 머리가 원점에 있고 아래로 tail을 따라 내려간다. 판의 겉이 ±x다. */
function cheek(f: Frame, x: number, r: number, thick: number, tail: readonly Point[], paint: Paint = AK.shell): void {
  const head = Array.from({ length: 9 }, (_, i): Point => {
    const a = (-105 + (210 * i) / 8) * DEG;
    return [Math.sin(a) * r, Math.cos(a) * r];
  });
  f.extrude([...head, ...tail], thick, [x, 0, 0], paint, { rot: [0, -90, 0], bevel: thick * 0.18, edgePaint: AK.bone });
}

// ---- 자리마다 ----

/** 팔꿈치에서 뽑힌 왼팔. 위팔이 문 축과 깨진 톱니만 남고, 피가 돌던 관이 늘어졌다. */
export function bareArm(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 위팔이 물고 있는 축. 바깥 끝에는 굴대를 막던 마개가 남았다
  f.lathe([0, 0, 0], [[0, -0.72], [0.26, -0.72], [0.32, -0.64], [0.5, -0.6], [0.56, -0.52], [0.56, 0.46], [0.5, 0.54], [0.29, 0.55]], AK.iron, { rot: [0, 0, -90], seg: 16, paints: { 1: AK.bone, 2: AK.plate, 3: AK.bone, 5: AK.bone } });
  f.lathe([0.54, 0, 0], [[0.3, 0], [0.3, 0.14], [0.24, 0.2], [0, 0.17]], AK.iron, { rot: [0, 0, -90], seg: 10, paints: { 1: AK.edge, 2: AK.edge } });
  // 바깥 톱니. 아래팔이 뽑힐 때 앞쪽 아래가 이와 함께 깨져 나갔다
  cog(sub(f, [0.5, 0, 0], [0, 90, 0]), 0.84, 0.44, 0.32, 10, [-2, 5], [1], AK.plate, AK.shell);
  // 아래팔을 물던 안쪽 뺨. 뒤쪽 한 줄기만 길게 찢겨 늘어졌다
  const inner = sub(f, [-0.46, 0, 0], [0, -90, 0]);
  inner.extrude([...arc(0.62, 100, -140, 9), [-0.52, -0.66], [-0.17, -0.66], ...arc(0.4, -150, 90, 7)], 0.2, [0, 0, 0], AK.shell, { bevel: 0.035 });
  stub(sub(inner, [-0.345, -0.62, 0], [0, 180, 180]), 0.35, [[0, 0.16], [0.3, 0.2], [0.44, 0.44], [0.8, 0.52], [1, 0.4]], 0.19, AK.shell, 0.03, HOT);
  // 아래팔의 속 굴대. 축 밑에서 비틀려 끊겼다. 속이 빈 쇠라 벽이 비스듬히 찢겨 남았다
  f.lathe([0.02, -0.76, 0], [[0.3, 0], [0.3, 0.06], [0.4, 0.1], [0.4, 0.24], [0.3, 0.28], [0.3, 0.44]], AK.iron, { seg: 12, paints: { 1: AK.bone, 2: AK.bone, 3: AK.bone } });
  const core = sub(f, [0.02, -0.74, 0], [180, 0, 0]);
  core.lathe([0, 0, 0], [[0.3, 0], [0.18, 0.02], [0.17, -0.12], [0, -0.1]], AK.scorch, { seg: 10 });
  wall(core, 0.25, 7, 0.11, [[-180, 0.34], [-130, 0.4], [-116, 0.2], [-60, 0.16], [-40, 0.08], [30, 0.07], [60, 0.2], [120, 0.24], [140, 0.36]], () => 0, AK.iron, (a) => (Math.cos((a - 60) * DEG) > 0.2 ? HOT : AK.edge));
  // 늘어진 관
  cutPipe(f, [[0.0, 0.0, 0.44], [0.02, -0.16, 0.76], [0.08, -0.46, 0.88], [0.12, -0.74, 0.8]], 0.17, 180);
  cutPipe(f, [[0.1, -0.1, -0.44], [0.08, -0.36, -0.7], [0.14, -0.72, -0.66]], 0.11, 40);
  f.tube([[0.26, -0.3, 0.36], [0.34, -0.56, 0.46], [0.28, -0.84, 0.34], [0.33, -1.14, 0.24]], 0.045, AK.scorch, { seg: 6, steps: 9 });
  return { foreL: s };
}

/** 겉판이 벗겨진 아래팔. 팔꿈치의 갈퀴에서 손목 마구리까지 굴대 둘과 밀대 하나로 버틴다. */
export function bareFore(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const wrist = -FOE_BODY.foreArm;
  // 팔꿈치
  f.lathe([0, 0, 0], [[0, -0.7], [0.34, -0.7], [0.4, -0.6], [0.5, -0.56], [0.5, 0.56], [0.4, 0.6], [0.34, 0.7], [0, 0.7]], AK.iron, { rot: [0, 0, 90], seg: 16, paints: { 1: AK.bone, 5: AK.bone } });
  // 바깥 톱니는 겉판 없이도 남는다. 가로대와 부딪칠 아래의 이는 떨어져 나갔다
  cog(sub(f, [0.52, 0, 0], [0, 90, 0]), 0.78, 0.4, 0.26, 10, [0, 10], [3, 5]);
  cheek(f, -0.46, 0.56, 0.22, [[0.3, -0.66], [0.26, -1.0], [-0.26, -1.0], [-0.3, -0.66]]);
  cheek(f, 0.24, 0.52, 0.2, [[0.3, -0.62], [0.24, -1.0], [-0.24, -1.0], [-0.3, -0.62]], AK.iron);
  // 갈퀴와 굴대를 잇는 가로대
  slab(f, [0, -0.98, -0.02], [1.16, 0.26, 0.98], AK.plate, AK.bone);
  // 굴대 둘
  for (const x of [0.32, -0.32]) {
    f.lathe([x, wrist, 0.18], [[0.21, 0.3], [0.21, 0.74], [0.14, 0.82], [0.14, 1.9], [0.21, 1.98], [0.21, 2.3]], AK.iron, { seg: 10, paints: { 1: AK.edge, 3: AK.edge } });
  }
  ram(f, [0, -0.98, -0.3], [0, wrist + 0.4, -0.3], 0.18);
  // 손목 마구리. 손이 여기에 물린다
  slab(f, [0, wrist + 0.26, 0], [1.16, 0.4, 1.12], AK.shell);
  slab(f, [0, wrist + 0.5, 0], [1.34, 0.12, 1.3], AK.bone);
  f.lathe([0, wrist, 0], [[0.36, -0.1], [0.36, 0.12]], AK.iron, { seg: 12 });
  // 가로대에 물린 겉판의 자투리. 아래로 젖혀졌다
  fold(sub(f, [0.6, -0.94, 0.06], [180, 270, 0]), 0.6, 0.3, [[0, 0.2], [0.26, 0.24], [0.36, 0.44], [0.7, 0.62], [0.82, 0.5], [1, 0.54]], 52, 0.13, AK.shell, HOT);
  fold(sub(f, [-0.38, -0.94, 0.36], [180, 135, 0]), 0.5, 0.42, [[0, 0.52], [0.34, 0.44], [0.46, 0.2], [1, 0.12]], 30, 0.13);
  // 손목에서는 둘레를 따라 뿌리만 섰고, 바깥 한 쪽이 높게 남았다
  wall(sub(f, [0, wrist + 0.54, 0]), 0.56, 8, 0.13, [[-180, 0.22], [-150, 0.36], [-124, 0.32], [-108, 0.14], [-72, 0.1], [-56, 0.34], [-30, 0.3], [-24, 0], [24, 0], [40, 0.16], [58, 0.42], [76, 0.5], [86, 0.92], [100, 1.0], [108, 0.66], [138, 0.56], [150, 0.24]], () => -3, AK.shell);
  // 앞을 지나던 관은 가운데가 끊겼다
  cutPipe(f, [[0.0, -0.9, 0.3], [0.0, -1.1, 0.62], [0.04, -1.42, 0.76]], 0.15, 0, true);
  cutPipe(f, [[0.0, wrist + 0.44, 0.5], [0.0, wrist + 0.76, 0.68], [-0.05, wrist + 0.98, 0.7]], 0.15, 200);
  return { foreL: s };
}

/** 어깨 갑옷이 뜯긴 받침대. 여섯 까치발 가운데 앞의 둘만 큰 톱니의 토막을 물고 있고, 나머지는 부러졌다. */
export function bareShoulder(): { pauldronL: Sink } {
  const s = new Sink();
  // 원래 갑옷이 앉던 자리. +z가 바깥 위를 본다
  const f = new Frame(s, [1.2, 0.3, 0], [-30, 90, 0]);
  f.lathe([0, 0, -1.1], [[0, 0], [0.48, 0], [0.48, 0.42], [0.6, 0.48], [0.6, 0.62], [0.48, 0.68], [0.48, 0.9]], AK.iron, { rot: [90, 0, 0], seg: 14, paints: { 2: AK.bone, 3: AK.bone, 4: AK.bone } });
  // 볼트로 갑옷을 물던 판
  f.box([1.56, 1.56, 0.24], [0, 0, -0.26], AK.plate, { cut: dial(0.74), bevel: 0.05 });
  f.box([0.92, 0.92, 0.2], [0, 0, -0.06], AK.shell, { cut: dial(0.74), bevel: 0.05 });
  for (const a of [30, 90, 150, 210, 270, 330]) socket(f, [Math.sin(a * DEG) * 0.62, Math.cos(a * DEG) * 0.62, -0.14], 0.085);
  // 갑옷을 꿰던 축. 속이 비었고 비스듬히 부러졌다
  burst(sub(f, [0, 0, 0.26], [90, 0, 0]), 0.27, 40, true);
  // 까치발
  for (const [a, long] of [[-60, 1.5], [0, 1.5], [60, 1.02], [120, 0.8], [180, 1.24], [240, 0.92]] as const) {
    const whole = long === 1.5;
    const cut: readonly Point[] = whole ? [[-0.1, long], [-0.36, long]] : [[-0.1, long - 0.18], [-0.22, long - 0.12], [-0.27, long + 0.04], [-0.4, long + 0.08]];
    const k = sub(f, [0, 0, 0], [0, 0, -a]);
    k.extrude([[-0.66, 0.3], [-0.1, 0.4], ...cut, [-0.42, 0.8]], 0.24, [0, 0, 0], AK.iron, { rot: [0, -90, 0], bevel: 0.04, edgePaint: AK.shell });
    if (!whole) lip(k, cut, 0.15, a === 60 ? HOT : AK.edge, [0, 0, 0], [0, -90, 0]);
  }
  // 앞 위에 남은 톱니의 토막
  cog(sub(f, [0, 0, -0.14], [0, 0, 74]), 1.74, 1.36, 0.42, 16, [0, 4], [2], AK.shell, AK.bone);
  // 부러진 까치발에 걸려 늘어진 갑옷 판의 자투리
  fold(sub(f, [0.04, -0.98, -0.02], [0, 0, 180]), 0.96, 0.3, [[0, 0.14], [0.2, 0.2], [0.28, 0.42], [0.56, 0.5], [0.66, 0.78], [0.9, 0.86], [1, 0.7]], 12, 0.16);
  return { pauldronL: s };
}

/** 굴뚝이 부러진 밑동. 뒤로 넘어가며 뜯겨서 앞의 벽이 높게 남고 뒤의 벽은 젖혀졌다. */
export function bareBack(): { wingL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  slab(f, [0.46, 0.06, -0.5], [1.74, 0.28, 1.6], AK.plate, AK.shell);
  const c = sub(f, [0.22, 0.2, -0.66]);
  slab(c, [0, 0.05, 0], [1.42, 0.14, 1.42], AK.bone);
  // 벽. 부러진 자리가 앞에서 뒤로 턱을 지며 내려간다
  wall(c, 0.55, 8, 0.16, [[-180, 0.3], [-150, 0.26], [-138, 0.54], [-106, 0.62], [-94, 1.02], [-60, 1.08], [-50, 1.5], [-6, 1.6], [6, 1.3], [38, 1.22], [50, 1.02], [84, 0.94], [96, 0.7], [112, 0.66], [120, 0.46], [150, 0.4]], () => 0, AK.shell);
  // 뒤의 벽은 넘어가는 굴뚝에 끌려 젖혀졌다
  fold(sub(c, [-0.04, 0.06, -0.62], [0, 180, 0]), 0.62, 0.34, [[0, 0.3], [0.3, 0.36], [0.4, 0.62], [0.72, 0.74], [0.84, 0.58], [1, 0.6]], 66, 0.15, AK.shell, HOT);
  // 층을 넘던 살. 두꺼운 쇠라 찢기지 않고 비스듬히 부러졌다
  for (const [yaw, low, top] of [[0, 0.86, 1.02], [90, 0.52, 0.4], [-90, 0.44, 0.66]] as const) {
    const a = yaw * DEG;
    const k = sub(c, [Math.sin(a) * 0.68, 0.05, Math.cos(a) * 0.68], [0, yaw, 0]);
    k.extrude([[-0.17, 0], [0.17, 0], [0.17, top], [-0.17, low]], 0.24, [0, 0, 0], AK.plate, { bevel: 0.04 });
    lip(k, [[-0.13, low + 0.02], [0.13, top - 0.02]], 0.15, AK.edge);
  }
  // 속의 불길이 오르던 관. 밑에 불기가 남았다
  c.lathe([0, 0, 0], [[0.36, 0], [0.36, 0.5], [0.42, 0.54], [0.42, 0.66], [0.3, 0.7], [0.26, 0.3], [0, 0.26]], AK.iron, { seg: 10, paints: { 1: AK.bone, 2: AK.bone, 3: AK.bone, 4: AK.scorch, 5: HOT } });
  // 곁의 낮은 굴뚝은 목만 남았다
  const d = sub(f, [0.96, 0.2, 0.0]);
  slab(d, [0, 0.03, 0], [0.8, 0.1, 0.72], AK.bone);
  d.lathe([0, 0.07, 0], [[0.3, 0], [0, 0.03]], AK.scorch, { seg: 8 });
  wall(d, 0.27, 8, 0.11, [[-180, 0.16], [-120, 0.2], [-104, 0.36], [-30, 0.42], [-16, 0.62], [40, 0.72], [52, 0.5], [100, 0.44], [116, 0.2]], () => 0, AK.shell);
  return { wingL: s };
}

/** 등짐이 뜯긴 자리. 굴뚝을 받치던 테와 등뼈에 문 가로대만 남고, 증기를 모으던 통에서 관들이 뒤로 터져 나왔다. */
export function bareJets(): { pack: Sink } {
  const s = new Sink();
  // 등뼈에 문 가로대. 두 어깨를 한 줄로 잇는다
  new Frame(s, [0, 0, 0]).extrude([[-2.5, 0.8], [2.5, 0.8], [2.5, 1.08], [-2.5, 1.08]], 0.38, [0, 0, -0.16], AK.iron, { bevel: 0.05 });
  const side = (left: boolean): Sink => {
    const one = new Sink();
    const f = new Frame(one, [0, 0, 0]);
    // 멍에에 건 턱. 가로대가 뒤로 넘어가지 않게 위에서 잡는다
    for (const x of [1.3, 2.36]) f.extrude([[0.5, 1.5], [0.5, 0.76], [-0.44, 0.7], [-0.44, 1.02], [-0.2, 1.16], [0.2, 1.5]], 0.22, [x, 0, 0], AK.shell, { rot: [0, -90, 0], bevel: 0.04, edgePaint: AK.bone });
    // 굴뚝이 앉는 테. 굴뚝의 기운 각도를 따르고, 뒤의 바깥 귀는 뜯겨 나갔다
    const w = new Frame(one, FOE_BODY.wing, [-18, 0, -9]);
    w.extrude([...arc(0.98, -202.5, 112.5, 7), ...arc(0.8, 102, 102, 1).slice(1), ...arc(0.68, 112.5, -202.5, 7), ...arc(0.82, -210, -210, 1).slice(1)], 0.26, [0.46, -0.17, -0.5], AK.shell, { rot: [90, 0, 0], bevel: 0.05, edgePaint: AK.bone });
    // 화로의 살. 앞의 둘은 바닥의 턱까지 이어지고 뒤의 것은 중간에서 끊겼다
    f.extrude([[-0.46, -0.76], [0.46, -0.76], [0.36, -1.02], [-0.36, -1.02]], 0.34, [1.86, 0, -0.72], AK.bone, { bevel: 0.05 });
    for (const [a, b] of [[[1.24, 1.0, -0.62], [1.56, -0.86, -0.72]], [[2.5, 0.8, -0.66], [2.16, -0.86, -0.72]]] as const) f.tube([a, b], 0.11, AK.iron, { seg: 8, steps: 1 });
    const half = left ? 0.84 : 0.5;
    sheared(sub(f, [1.44, 0.8 - half, -1.8], [-6, 0, 4]), 0.1, half);
    // 증기를 모으던 통. 가로대에 매달렸다
    f.lathe([1.84, 0.3, -0.26], [[0, -0.8], [0.22, -0.8], [0.28, -0.7], [0.28, 0.7], [0.22, 0.8], [0, 0.8]], AK.plate, { rot: [0, 0, 90], seg: 8, paints: { 1: AK.bone, 3: AK.bone } });
    for (const x of [1.24, 2.44]) f.extrude([[0.24, 0.9], [0.24, -0.06], [-0.44, -0.06], [-0.52, 0.2], [-0.3, 0.9]], 0.14, [x, 0, -0.1], AK.iron, { rot: [0, -90, 0], bevel: 0.03 });
    // 터진 관
    if (left) {
      cutPipe(f, [[1.6, 0.3, -0.4], [1.58, 0.02, -1.05], [1.36, 0.1, -1.85], [0.98, 0.62, -2.4]], 0.31, 150, true, 1.2);
      cutPipe(f, [[2.24, 0.24, -0.4], [2.36, -0.14, -0.95], [2.62, -0.66, -1.4]], 0.2, 180, false, 1.4);
    } else {
      cutPipe(f, [[1.6, 0.24, -0.4], [1.6, -0.12, -1.1], [1.52, -0.76, -1.74], [1.34, -1.36, -1.94]], 0.31, 180, false, 1.2);
      cutPipe(f, [[2.24, 0.34, -0.4], [2.36, 0.22, -1.0], [2.66, 0.44, -1.6]], 0.2, 60, true, 1.4);
    }
    return one;
  };
  return { pack: s.append(side(true)).append(side(false).mirrored()) };
}

/** 겉판이 벗겨진 정강이. 굵은 기둥 하나가 몸무게를 받고, 곁의 버팀대 둘이 비틀림을 잡는다. */
export function bareLeg(): { shinL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const ankle = -FOE_BODY.shin;
  // 무릎
  f.lathe([0, 0, 0], [[0, -0.92], [0.4, -0.92], [0.48, -0.84], [0.6, -0.5], [0.6, 0.5], [0.48, 0.84], [0.4, 0.92], [0, 0.92]], AK.iron, { rot: [0, 0, 90], seg: 14, paints: { 1: AK.bone, 5: AK.bone } });
  cog(sub(f, [-0.7, 0, 0], [0, 90, 0]), 0.86, 0.5, 0.28, 10, [0, 10], [2], AK.plate, AK.shell, true);
  cog(sub(f, [0.7, 0, 0], [0, 90, 0]), 0.86, 0.5, 0.28, 10, [4, 11], [], AK.shell, AK.bone);
  // 무릎받이를 걸던 턱. 볼트째 뽑혔다
  f.extrude([[0.3, -0.24], [0.62, -0.24], [0.72, -0.34], [0.72, -0.64], [0.3, -0.76]], 0.84, [0, 0, 0], AK.plate, { rot: [0, -90, 0], bevel: 0.05 });
  for (const x of [-0.24, 0.24]) socket(f, [x, -0.48, 0.72], 0.09);
  // 몸무게를 받는 기둥
  f.lathe([0, ankle, 0], [[0.56, 0], [0.56, 0.5], [0.38, 0.72], [0.38, 1.56], [0.48, 1.62], [0.48, 1.86], [0.38, 1.92], [0.38, 2.66], [0.56, 2.9], [0.56, 3.5]], AK.iron, { seg: 10, paints: { 1: AK.plate, 3: AK.edge, 4: AK.shell, 5: AK.edge, 7: AK.plate } });
  // 겉판을 물던 테. 가운데 것은 버팀대를 기둥에 묶는다
  slab(f, [0, -1.0, 0], [1.64, 0.28, 1.5], AK.shell, AK.bone);
  slab(f, [0, -2.16, 0], [1.64, 0.16, 1.1], AK.plate, AK.shell);
  slab(f, [0, -3.52, -0.04], [2.24, 0.26, 2.24], AK.plate, AK.shell);
  slab(f, [0, -3.7, -0.04], [2.4, 0.12, 2.4], AK.bone);
  for (const x of [-1, 1]) f.lathe([x * 0.62, -3.44, 0.06], [[0.22, 0], [0.22, 0.4], [0.13, 0.48], [0.13, 2.0], [0.2, 2.08], [0.2, 2.4]], AK.iron, { seg: 6, paints: { 1: AK.edge, 3: AK.edge } });
  // 허벅지와 발목의 밀대가 물리는 까치발. 둘 사이의 굴대 하나는 끊겼다
  f.extrude([[-0.3, -1.12], [-0.3, -1.6], [-0.8, -1.52], [-1.18, -1.46], [-1.18, -1.2]], 1.16, [0, 0, 0], AK.shell, { rot: [0, -90, 0], bevel: 0.05, edgePaint: AK.shell });
  f.extrude([[-0.3, -2.6], [-0.3, -3.3], [-0.7, -3.1], [-1.58, -3.04], [-1.58, -2.78], [-0.76, -2.7]], 1.16, [0, 0, 0], AK.shell, { rot: [0, -90, 0], bevel: 0.05, edgePaint: AK.shell });
  ram(f, [-0.36, -2.8, -0.98], [-0.36, -1.4, -0.9], 0.17);
  sheared(sub(f, [0.36, -2.66, -0.98]), 0.15, 0.46);
  sheared(sub(f, [0.36, -1.5, -0.9], [0, 60, 0]), 0.13, 0.36);
  // 겉판의 그루터기. 테를 따라 이어지고, 바깥에만 한 층 높이가 남았다
  wall(sub(f, [0, -3.4, -0.04]), 1.02, 8, 0.17, [[-160, 0], [-134, 0.12], [-122, 0.4], [-98, 0.48], [-88, 0.8], [-70, 0.84], [-60, 0.4], [-20, 0.14], [10, 0.12], [20, 0.38], [48, 0.46], [58, 0.8], [74, 0.86], [80, 1.36], [98, 1.46], [105, 1.0], [120, 0.92], [130, 0.3], [140, 0.12], [160, 0]], () => -7, AK.shell);
  // 위의 테에서 젖혀진 자투리
  fold(sub(f, [0.78, -0.98, 0.0], [180, 270, 0]), 0.86, 0.4, [[0, 0.24], [0.24, 0.28], [0.34, 0.56], [0.6, 0.62], [0.68, 0.8], [0.9, 0.84], [1, 0.66]], 44, 0.17, AK.shell, HOT);
  fold(sub(f, [-0.56, -0.98, 0.5], [180, 133, 0]), 0.66, 0.46, [[0, 0.56], [0.3, 0.6], [0.42, 0.3], [0.8, 0.22], [1, 0.1]], 12, 0.17);
  // 앞의 증기 관
  cutPipe(f, [[0.1, -0.95, 0.5], [0.1, -1.26, 0.86], [0.12, -1.62, 0.92]], 0.18, 0, true);
  return { shinL: s };
}

/** 가슴의 불이 뽑힌 뒤. 심장을 붙들던 집게가 빈 채로 벌어졌고, 끊긴 관 밑에 불씨 하나가 꺼져 간다. */
export function bareCore(): { core: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 심장을 담던 테. 뒤가 등뼈에 물렸고, 심장이 뽑혀 나간 왼쪽 앞이 터졌다
  const c = sub(f, [0, 0.2, 0.35]);
  c.extrude([...arc(1.04, 72, 372, 15), ...arc(0.94, 366, 366, 1).slice(1), ...arc(0.84, 374, 80, 15), ...arc(0.95, 70, 70, 1).slice(1)], 0.22, [0, 0, 0], AK.iron, { rot: [90, 0, 0], bevel: 0.04, edgePaint: AK.bone });
  // 재받이. 다 탄 덩어리 둘 밑에 불씨가 꺼져 간다
  c.extrude([...arc(0.9, -75, 6, 5), ...arc(0.44, 6, -75, 4)], 0.1, [0, -0.02, 0], AK.scorch, { rot: [90, 0, 0], bevel: 0.02 });
  c.extrude([...arc(0.27, -80, 100, 6), ...arc(0.15, 80, -60, 5)], 0.1, [-0.34, 0.07, 0.5], { ...AK.ember, glow: 2.4 }, { rot: [90, 0, 0], bevel: 0.02 });
  sheared(sub(c, [-0.36, 0.1, 0.48], [16, 40, 10]), 0.16, 0.14, COOLING);
  sheared(sub(c, [-0.6, 0.08, 0.26], [-12, 200, 8]), 0.12, 0.11, AK.scorch);
  // 집게. 테에 마디로 물려 심장을 감싸던 팔이다. 터진 쪽의 것은 바깥으로 젖혀졌거나 부러졌다
  for (const [a, out, bend] of [[90, 26, 0], [150, 4, -44], [210, 4, -44], [262, 8, -38], [334, 40, -16]] as const) {
    const k = sub(c, [Math.sin(a * DEG) * 0.94, 0, Math.cos(a * DEG) * 0.94], [0, a, 0]);
    k.lathe([0, 0.1, 0], [[0, -0.2], [0.13, -0.2], [0.13, 0.2], [0, 0.2]], AK.bone, { rot: [0, 0, 90], seg: 8 });
    const lower = sub(k, [0, 0.1, 0], [out, 0, 0]);
    if (!bend) {
      stub(lower, 0.26, [[0, 0.24], [0.4, 0.28], [0.56, 0.38], [1, 0.42]], 0.16, AK.iron);
      continue;
    }
    lower.extrude([[-0.14, 0], [0.14, 0], [0.1, 0.62], [-0.1, 0.62]], 0.16, [0, 0, 0], AK.iron, { bevel: 0.03, edgePaint: AK.bone });
    lower.lathe([0, 0.62, 0], [[0, -0.16], [0.11, -0.16], [0.11, 0.16], [0, 0.16]], AK.bone, { rot: [0, 0, 90], seg: 8 });
    const upper = sub(lower, [0, 0.62, 0], [bend, 0, 0]);
    upper.extrude([[-0.09, 0], [0.09, 0], [0.09, 0.4], [0.18, 0.46], [0.15, 0.74], [-0.15, 0.74], [-0.18, 0.46], [-0.09, 0.4]], 0.13, [0, 0, 0], AK.iron, { bevel: 0.03, edgePaint: AK.bone });
  }
  // 가슴에 남은 관의 끊긴 끝. 목으로 가던 굵은 것과 두 팔로 가던 것이다
  for (const [at, d, r, front] of [[[0, 1.1, 0.54], [0.04, -0.58, -0.22], 0.27, [-0.2, 0, 1]], [[0.5, 0.96, 0.62], [-0.36, -0.8, -0.36], 0.24, [0.7, 0, 1]], [[-0.5, 0.96, 0.62], [0.36, -0.8, -0.36], 0.24, [-1, 0, 0.8]]] as const) {
    const [g] = toward(f, at, [at[0] + d[0], at[1] + d[1], at[2] + d[2]]);
    // 앞에서 찢긴 벽이 보이도록 긴 쪽을 앞으로 돌린다
    const [x, , z] = g.back([at[0] + front[0], at[1] + front[1], at[2] + front[2]]);
    const slant = Math.atan2(x, z) / DEG;
    // 고리는 가슴 쪽에 남아 있다. 여기에는 고리 밖으로 찢긴 벽만 단다
    g.lathe([0, r * 0.94, 0], [[r * 0.98, 0], [0, 0.03]], AK.scorch, { seg: 10 });
    wall(sub(g, [0, r, 0]), r * 0.92, 6, r * 0.24, RIP.map(([d, h]): Point => [d + slant, h * r * 1.05]), (a) => 5 + 14 * Math.max(0, Math.cos((a - slant) * DEG)), AK.iron, torn(r, slant, r > 0.25));
  }
  // 테 밑으로 피를 되돌리던 관
  cutPipe(f, [[-0.62, 0.2, -0.34], [-0.86, -0.14, -0.1], [-0.96, -0.36, 0.3]], 0.11, 0);
  return { core: s };
}
