// 묵언의 머리. 뒤로 젖혀 쓴 종 밑에서 해골이 내다보고, 종 뒤에 깨진 톱니바퀴가 초승달로 선다.
import { arc, oval, type Knot } from '../geo/shell';
import type { Sink, Vec3 } from '../geo/solid';
import { DEG, type Frame } from './brass';
import { bone, boss, carve, chain, forge, gearShard, torn, trace } from './foeKit';
import { MU, MUTE_KIT } from './foePaint';
import { keeled } from './plates';
import { boot, cog, hose, ram } from './works';

/** 종. 입술이 이마에서 목덜미로 비스듬히 돌고, 오른쪽 앞은 깨져 나갔다. */
function bell(f: Frame): void {
  const g = f.sub([0, 0.7, -0.14], [-20, 0, 0]);
  const round = (r: number): Knot[] => oval(r, r, 2, 14);
  const dome = g.shell({
    closed: true, thick: 0.24, paint: MU.hull, back: MU.pit, bevel: 0.07, bend: 10, plain: true,
    stations: [{ y: 0, ring: round(1.44) }, { y: 0.2, ring: round(1.4) }, { y: 0.56, ring: round(1.2) }, { y: 1.1, ring: round(1.07) }, { y: 1.6, ring: round(1.0) }, { y: 1.94, ring: round(0.8) }, { y: 2.1, ring: round(0.44) }],
    lo: torn(0, [0, 0], [0.33, 0], [0.345, 0.05], [0.365, 0.035], [0.385, 0.13], [0.41, 0.17], [0.425, 0.1], [0.445, 0.115], [0.455, 0], [0.7, 0], [0.71, 0.05], [0.73, 0.04], [0.74, 0], [1, 0]),
    hem: { width: [0, 0, 0.2, 0], height: 0.06, paint: MU.rim },
  });
  // 종을 부을 때 거푸집이 남긴 띠 둘
  for (const [y, r] of [[0.74, 1.145], [1.62, 0.985]] as const) g.lathe([0, y, 0], [[r - 0.04, -0.1], [r + 0.05, -0.07], [r + 0.05, 0.07], [r - 0.04, 0.1]], MU.under, { seg: 30 });
  g.lathe([0, 2.04, 0], [[0.52, -0.04], [0.5, 0.1], [0.36, 0.15], [0, 0.16]], MU.under, { seg: 16 });
  // 종을 대들보에 매달던 귀 둘과 굴대. 한쪽은 매달린 무게에 뜯겼다
  for (const [z, h] of [[0.2, 0.62], [-0.2, 0.3]] as const) forge(g, [[0, 2.06, z], [0, 2.1 + h * 0.5, z], [0, 2.1 + h, z]], [[0.66, 0.18], [0.54, 0.17], [h > 0.5 ? 0.36 : 0.2, 0.13]], MU.under, [0, 0, Math.sign(z)], { side: 0.4 });
  g.lathe([0, 2.44, 0.2], [[0, -0.2], [0.1, -0.2], [0.13, -0.16], [0.13, 0.18], [0.1, 0.22], [0, 0.22]], MU.iron, { rot: [90, 0, 0], seg: 12, paints: { 1: MU.rim } });
  // 깨진 자리에서 정수리로 뻗은 금
  for (const [q, r, w] of [[[0.412, 0.18], [0.44, 0.3], 0.06], [[0.44, 0.29], [0.425, 0.42], 0.05], [[0.425, 0.41], [0.45, 0.52], 0.035]] as const) {
    const [a, b] = [dome.spot(q[0], q[1]).p, dome.spot(r[0], r[1]).p];
    const on = f.onto(dome.hang((q[0] + r[0]) / 2, (q[1] + r[1]) / 2));
    const [from, to] = [on.back(a.toArray()), on.back(b.toArray())];
    on.box([w, a.distanceTo(b) + 0.04, 0.03], [0, 0, 0], MU.pit, { rot: [0, 0, -Math.atan2(to[0] - from[0], to[1] - from[1]) / DEG], bevel: 0.008 });
  }
  // 왼쪽 옆구리에 덧대어 못 박은 쇠판
  const patch = f.onto(dome.hang(0.64, 0.5, 0.03)).sub([0, 0, 0], [0, 0, -14]);
  patch.shell({ thick: 0.09, paint: MU.under, back: MU.pit, bevel: 0.03, plain: true, out: [0, 0, 1], stations: [-0.44, 0, 0.4].map((y) => ({ y, ring: [[-0.4, -0.12 - y * y * 0.12], [-0.14, 0.015 - y * y * 0.12], [0.16, 0.015 - y * y * 0.12], [0.42, -0.13 - y * y * 0.12]] as Knot[] })), lo: torn(0, [0, 0], [0.4, 0.1], [0.62, 0], [1, 0.16]) });
  for (const [x, y] of [[-0.28, -0.3], [0.26, -0.3], [-0.28, 0.28], [0.28, 0.26]] as const) boss(patch.sub([x, y, -0.03], [90, 0, 0]), 0.055);
}

/** 벼려 낸 이 하나. path는 뿌리, 가운데, 끝이다. 앞에 능선이 서고, 끝으로 휘며 뾰족해진다. snap만큼 부러진 이는 끝이 비스듬하고 뭉툭하다. */
function fang(f: Frame, path: readonly Vec3[], wide: number, deep: number, out: Vec3, snap = 0): void {
  const n = 6, spots = Array.from({ length: n }, (_, i) => trace(path, i / (n - 1)));
  const sizes = spots.map((_, i): [number, number] => {
    const t = i / (n - 1), k = snap ? 1 - t * 0.22 : Math.max((1 + t * 0.25) * (1 - t ** 1.9), 0.1);
    return [wide * k, deep * k];
  });
  forge(f, spots, sizes, MU.skull, out, { side: -0.42, bevel: snap ? 0.03 : 0.008, bend: 20, ...(snap ? { hi: torn(1, [0, 0.04], [0.2, snap], [0.42, snap * 0.3], [0.66, snap * 1.2], [1, 0.04]) } : {}) });
}

/** 해골 얼굴. 이마와 광대와 위턱을 한 장으로 부어 만들었고, 눈과 코는 깊이 뚫렸다. */
function skull(f: Frame): void {
  // 높이마다의 반너비, 옆에서 앞까지의 깊이, 콧날이 솟은 높이, 앞뒤 자리
  const ring = (w: number, d: number, keel: number, dz: number): Knot[] => keeled(w, d, keel, { span: 100, near: 20, n: 5, pow: 2.5, crease: 0.05, dz });
  f.shell({
    thick: 0.18, paint: MU.skull, back: MU.pit, bevel: 0.04, bend: 10, plain: true,
    stations: [{ y: 0.0, ring: ring(0.56, 0.64, 0.12, 0.8) }, { y: 0.2, ring: ring(0.68, 0.68, 0.12, 0.78) }, { y: 0.44, ring: ring(1.12, 0.94, 0.1, 0.42), crease: 0.05 }, { y: 0.56, ring: ring(1.04, 0.86, 0.14, 0.4) }, { y: 0.78, ring: ring(0.94, 0.72, 0.22, 0.4) }, { y: 1.0, ring: ring(1.0, 0.86, 0.16, 0.42), crease: 0.05 }, { y: 1.22, ring: ring(0.96, 0.8, 0.02, 0.36) }],
    marks: [
      { s: [0.565, 0.8], t: [0.46, 0.75], depth: 'open', corner: 0.13, paint: MU.bone }, { s: [0.2, 0.435], t: [0.46, 0.75], depth: 'open', corner: 0.13, paint: MU.bone },
      { s: [0.45, 0.55], t: [0.19, 0.42], depth: 'open', corner: 0.08, paint: MU.bone },
    ],
    lo: torn(0, [0, 0.42], [0.2, 0.26], [0.3, 0.05], [0.5, 0], [0.7, 0.05], [0.8, 0.26], [1, 0.42]),
  });
  f.box([1.8, 1.3, 0.3], [0, 0.5, 0.4], MU.pit, { bevel: 0.03 });
  for (const s of [-1, 1]) {
    // 눈구멍 깊은 데서 타는 눈. 쇠고리에 물린 볼록한 불이라 어느 쪽에서 봐도 두 눈이 함께 보인다
    f.sub([s * 0.44, 0.735, 0.97], [94, s * 12, 0]).lathe([0, 0, 0], [[0.23, -0.3], [0.23, 0.0], [0.19, 0.03], [0.17, 0.0], [0.15, 0.07], [0.055, 0.145], [0, 0.155]], MU.iron, { seg: 26, paints: { 1: MU.under, 2: MU.eye, 3: MU.eye, 4: MU.eye, 5: MU.ember } });
    // 눈을 누르는 이마뼈. 콧등으로 내려오며 날이 선다
    forge(f, [[s * 0.04, 0.8, 1.3], [s * 0.38, 0.94, 1.24], [s * 0.78, 1.04, 1.0], [s * 1.0, 1.04, 0.56]], [[0.2, 0.24], [0.26, 0.24], [0.2, 0.2], [0.1, 0.1]], MU.skull, [s * 0.35, -0.25, 1], { side: -0.1 });
  }
  // 굵은 윗니. 바깥의 송곳니가 턱까지 내려오고, 하나는 빠지고 하나는 부러졌다
  for (const [x, long, wide, snap] of [[-0.42, 0.62, 0.25, 0], [-0.14, 0.24, 0.23, 0.2], [0.13, 0.36, 0.22, 0], [0.43, 0.56, 0.25, 0]] as const) {
    const z = 1.5 - x * x * 0.9;
    fang(f, [[x, 0.14, z - 0.02], [x * 1.04, 0.06 - long * 0.45, z + 0.06], [x * 0.92, 0.06 - long, z - 0.03]], wide, 0.27, [x * 1.4, 0, 1], snap);
  }
}

/** 앞으로 내민 아래턱. 턱 끝에서 모나고, 엄니 둘이 뺨가리개를 타고 오른다. */
function jaw(f: Frame): void {
  const half: readonly (readonly [number, number, number])[] = [[1.06, 0.16, -0.1], [1.02, -0.3, 0.34], [0.9, -0.52, 0.94], [0.52, -0.6, 1.42]];
  const path: Vec3[] = [...half.map(([x, y, z]): Vec3 => [-x, y, z]), [0, -0.62, 1.56], ...[...half].reverse().map(([x, y, z]): Vec3 => [x, y, z])];
  const deep = [0.5, 0.52, 0.46, 0.42, 0.42, 0.42, 0.46, 0.52, 0.5];
  forge(f, path, deep.map((h) => [h, 0.32]), MU.skull, (i) => [path[i]![0], -0.1, path[i]![2] - 0.4], { side: 0.2, bend: 12 });
  f.box([1.5, 0.16, 1.3], [0, -0.66, 0.66], MU.frame, { bevel: 0.05 });
  // 갈라진 턱을 잡으려고 씌운 쇠
  forge(f, [[0, -0.4, 1.64], [0, -0.66, 1.73], [0, -0.88, 1.5]], [[0.46, 0.2], [0.54, 0.26], [0.28, 0.16]], MU.under, [0, 0, 1]);
  for (const x of [-0.15, 0.15]) boss(f.sub([x, -0.52, 1.77], [78, 0, 0]), 0.05);
  for (const s of [-1, 1]) {
    // 광대에서 턱으로 못 박은 뺨가리개. 입꼬리를 덮어, 입이 앞으로만 열린다. 왼쪽은 밑이 부러졌다
    const cheek = f.sub([0, 0, 0.42]).shell({
      thick: 0.13, paint: MU.under, back: MU.pit, bevel: 0.04, bend: 10, plain: true,
      stations: [[-0.66, 1.1, 1.14], [-0.2, 1.18, 1.14], [0.36, 1.24, 1.06]].map(([y, rx, rz]) => ({ y: y!, ring: arc(30, 88, rx!, rz!, { n: 5, pow: 2.5 }).map(([x, z]): Knot => [x * s, z]) })),
      lo: torn(0, ...(s > 0 ? [[0, 0.3], [0.2, 0.12], [0.34, 0.24], [0.5, 0.04], [0.8, 0.1], [1, 0.36]] as const : [[0, 0.1], [0.3, 0], [0.7, 0.06], [1, 0.34]] as const)),
      hi: torn(1, [0, 0.16], [0.3, 0], [0.8, 0.04], [1, 0.2]),
    });
    for (const [q, t] of [[0.26, 0.82], [0.5, 0.86], [0.42, 0.34]] as const) boss(f.onto(cheek.stand(q, t)), 0.06);
    cog(f, [s * 1.24, 0.16, -0.14], 0.42, 0.2, 11, MUTE_KIT, { rot: [0, 90, 0], spokes: 0, paint: MU.under, tooth: MU.rim });
    ram(f, [s * 0.86, 0.34, -0.5], [s * 0.88, -0.3, 0.3], 0.1, MUTE_KIT);
  }
  // 아랫니. 바깥의 둘은 뺨가리개를 타고 오르는 엄니다
  for (const [x, long, wide, snap] of [[-0.66, 0.68, 0.27, 0], [-0.27, 0.24, 0.21, 0], [0.27, 0.2, 0.21, 0.22], [0.66, 0.5, 0.27, 0]] as const) {
    const z = 1.6 - x * x * 0.52;
    fang(f, [[x, -0.5, z], [x * 1.07, -0.4 + long * 0.45, z + 0.11], [x * 0.97, -0.4 + long, z + 0.03]], wide, 0.25, [x * 1.2, 0, 1], snap);
  }
  // 목구멍 깊은 데의 불
  f.box([0.62, 0.2, 0.06], [0, -0.16, 0.6], MU.fire, { bevel: 0.02 });
}

/** 초승달 관. 한 뿔은 길게 남고 다른 뿔은 부러졌다. */
function moon(f: Frame): void {
  const g = f.sub([0, 2.9, -1.78], [-24, 0, 0]);
  const [R, r, d] = [1.96, 1.5, 0.66];
  // 각은 위가 0도라 아래가 180도다
  const inner = (a: number): number => {
    const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
    // 뿔 끝까지 깎인 모서리 둘이 들어갈 폭을 남긴다. 더 얇으면 두 모서리가 엇갈려 면이 뒤집힌다
    return Math.min(d * c + Math.sqrt(r * r - d * d * s * s), R - 0.46);
  };
  gearShard(g, [0, 0, 0], [0, 0, 0], { R, r, inner, count: 20, from: 42, to: 254, tall: 0.3, lost: [0, 4, 5, 9], thick: (_, y) => 0.32 - y * 0.05 });
  // 뒤에 덧댄 어두운 받침과, 종에 물리는 기둥 둘
  gearShard(g, [0, 0, -0.24], [0, 0, 0], { R: 1.56, r, inner: (a) => inner(a) + 0.14, count: 40, from: 104, to: 246, tall: 0.02, thick: 0.18, paint: MU.frame, edge: MU.iron });
  for (const s of [-1, 1]) bone(f, [[s * 0.5, 1.24, -1.2], [s * 0.56, 1.42, -1.44], [s * 0.6, 1.66, -1.5]], [[0.4, 0.34], [0.34, 0.3], [0.4, 0.26]], MU.frame, [0, 0, -1], { pow: 4, n: 8 });
  for (const a of [150, 180, 210]) boss(g.sub([Math.sin(a * DEG) * 1.34, Math.cos(a * DEG) * 1.34, 0.23], [90, 0, 0]), 0.11);
}

export const foeHead = (): Sink => carve((f) => {
  bell(f);
  skull(f);
  jaw(f);
  moon(f);
  // 종 밑으로 보이는 목의 관절
  f.lathe([0, 0.06, -0.24], [[0, -0.6], [0.36, -0.52], [0.54, -0.24], [0.56, 0.06], [0.94, 0.2], [0.98, 0.5], [0.4, 0.56]], MU.iron, { seg: 22, paints: { 3: MU.under, 4: MU.under } });
  boot(f, [0, 0.0, -0.3], [0, -0.42, -0.66], 0.5, 0.42, 4, MU.frame);
  f.toward([0, -0.42, -0.66], [0, 0, -0.3]).lathe([0, 0.03, 0], [[0, 0], [0.41, 0]], MU.pit, { seg: 20 });
  for (const s of [-1, 1]) hose(f, [[s * 0.52, 0.34, -0.76], [s * 0.7, -0.12, -0.98], [s * 0.4, -0.5, -0.86]], 0.09, MUTE_KIT, { steps: 10 });
  chain(f, [[-1.24, 0.14, -0.5], [-1.26, -0.3, -0.46], [-1.2, -0.72, -0.4]], 0.28, 0.045, MU.iron);
});
