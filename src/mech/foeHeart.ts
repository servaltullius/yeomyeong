// 묵언의 심장. 식어 굳은 살이 갈라져 속불이 비치고, 고랑을 꺾쇠로 꿰맸다. 갈비 속에 쇠발톱과 사슬로 매달려 있다.
import { oval, ribbon, type Knot, type Shell } from '../geo/shell';
import type { Paint, Sink, Vec3 } from '../geo/solid';
import { DEG, type Frame } from './brass';
import { bone, boss, carve, chain, forge } from './foeKit';
import { MU, MUTE_KIT } from './foePaint';
import { hose } from './works';

type Way = readonly (readonly [number, number])[];

/** 매끈한 살덩이. rows는 [높이, 너비, 두께, 옆으로 밀린 만큼, 앞으로 밀린 만큼]이다. 끝이 뭉툭하게 누운 꼴이라 모서리를 깎으면 뚜껑이 뒤집힌다. */
export const lump = (g: Frame, rows: readonly (readonly [number, number, number, number, number])[], paint: Paint, n = 12): Shell =>
  g.shell({ closed: true, plain: true, paint, bend: 12, bevel: 0, stations: rows.map(([y, rx, rz, dx, dz]) => ({ y, ring: oval(rx, rz, 2.1, n).map(([x, z]): Knot => [x + dx, z + dz]) })) });

/** 겉면 위의 길을 잘게 나눈다. 성기면 둥근 겉면 속으로 잠긴다. */
const fine = (way: Way, cut: number): [number, number][] => way.slice(1).flatMap(([q, t], i): [number, number][] => Array.from({ length: cut }, (_, j) => {
  const k = (j + (i ? 1 : 0)) / (cut - (i ? 0 : 1)), [q0, t0] = way[i]!;
  return [q0 + (q - q0) * k, t0 + (t - t0) * k];
}));

/** 살덩이에 비스듬히 감긴 힘살. root는 덩어리의 원점에 놓인 자리여야 한다. */
export function sinew(root: Frame, on: Shell, way: Way, wide: number, deep: number, paint: Paint): void {
  const spots = fine(way, 2).map(([q, t]) => on.spot(q, t, 0.02));
  const slim = (i: number): number => (i === 0 || i === spots.length - 1 ? 0.4 : 1);
  forge(root, spots.map(({ p }): Vec3 => [p.x, p.y, p.z]), spots.map((_, i): [number, number] => [wide * slim(i), deep * slim(i)]), paint, (i) => { const { n } = spots[i]!; return [n.x, n.y, n.z]; }, { side: 0.5, bend: 18 });
}

/** 살이 갈라진 틈. 속불은 여기로만 보인다. */
export function crack(root: Frame, on: Shell, way: Way, width: number): void {
  const jag = [0, 0.011, -0.004, 0.008, -0.012, 0.003, -0.009];
  ribbon(root.s, on, { path: fine(way, 5).map(([q, t], i): [number, number] => [q + jag[i % 7]!, t]), width, height: 0.022, paint: MU.core, slope: 0.004 });
}

/** 심장을 움켜쥐는 쇠발톱. a는 돌아간 각도이고, short면 부러졌다. wide가 클수록 벌어졌다. */
export function claw(g: Frame, a: number, short: boolean, wide = 1): void {
  const [c, q] = [Math.sin(a * DEG), Math.cos(a * DEG)], n = short ? 3 : 4;
  const path: Vec3[] = [[c * 0.34, 1.12, q * 0.34], [c * 0.92 * wide, 0.84, q * 0.84 * wide], [c * 1.2 * wide, 0.2, q * 1.1 * wide], [c * 1.04 * wide, -0.52, q * 0.98 * wide]];
  const sizes: [number, number][] = [[0.34, 0.2], [0.32, 0.22], [short ? 0.2 : 0.28, 0.18], [0.08, 0.08]];
  forge(g, path.slice(0, n), sizes.slice(0, n), MU.iron, (i) => [c, i ? 0.1 : 1, q], { side: 0.3 });
}

/** 발톱과 사슬이 모이는 고리. */
export function crown(g: Frame): void {
  g.lathe([0, 1.08, 0], [[0.2, -0.16], [0.5, -0.1], [0.54, 0.06], [0.42, 0.14], [0.2, 0.16]], MU.under, { seg: 18, paints: { 2: MU.rim } });
}

function heart(root: Frame): void {
  const g = root.sub([0, 0.18, 0.46], [8, 0, 13]);
  const main = lump(g, [[-1.28, 0.1, 0.1, 0.1, 0.16], [-1.06, 0.42, 0.42, 0.08, 0.1], [-0.6, 0.8, 0.74, 0.06, 0.02], [0.0, 1.0, 0.9, 0.02, 0], [0.46, 0.9, 0.82, -0.02, -0.02], [0.8, 0.5, 0.48, -0.04, -0.04], [0.9, 0.14, 0.14, -0.04, -0.04]], MU.flesh, 14);
  lump(g.sub([-0.5, 0.06, 0.3], [-4, 0, -17]), [[-1.0, 0.1, 0.1, 0.22, 0], [-0.78, 0.38, 0.4, 0.14, 0], [-0.24, 0.64, 0.68, 0, 0], [0.3, 0.6, 0.66, -0.02, 0], [0.62, 0.3, 0.34, 0, 0], [0.7, 0.08, 0.1, 0, 0]], MU.clot);
  // 위에 얹힌 방 둘
  for (const [at, r] of [[[0.58, 0.62, 0.22], 0.44], [[-0.34, 0.82, -0.34], 0.4]] as const) lump(g.sub(at, [0, 0, at[0] * -30]), [[-0.46, r * 0.4, r * 0.4, 0, 0], [-0.22, r, r * 0.94, 0, 0], [0.12, r, r * 0.94, 0, 0], [0.38, r * 0.4, r * 0.4, 0, 0]], MU.clot, 10);
  sinew(root, main, [[0.52, 0.82], [0.6, 0.62], [0.66, 0.42], [0.68, 0.22]], 0.46, 0.34, MU.flesh);
  sinew(root, main, [[0.64, 0.84], [0.73, 0.62], [0.79, 0.4], [0.8, 0.2]], 0.44, 0.32, MU.flesh);
  sinew(root, main, [[0.8, 0.8], [0.88, 0.58], [0.93, 0.36]], 0.42, 0.3, MU.clot);
  sinew(root, main, [[0.1, 0.78], [0.17, 0.56], [0.2, 0.3]], 0.46, 0.3, MU.flesh);
  sinew(root, main, [[0.24, 0.74], [0.3, 0.5], [0.36, 0.26]], 0.4, 0.3, MU.flesh);
  for (const [way, width] of [
    [[[0.575, 0.86], [0.63, 0.7], [0.685, 0.5], [0.73, 0.3], [0.745, 0.14]], 0.085], [[[0.685, 0.5], [0.7, 0.4], [0.625, 0.24]], 0.05],
    [[[0.72, 0.82], [0.8, 0.62], [0.86, 0.42], [0.88, 0.2]], 0.065],
    [[[0.49, 0.8], [0.525, 0.6], [0.575, 0.4], [0.59, 0.16]], 0.1], [[[0.525, 0.6], [0.56, 0.54], [0.6, 0.52]], 0.045], [[[0.575, 0.4], [0.54, 0.3], [0.535, 0.2]], 0.045],
    [[[0.02, 0.8], [0.06, 0.6], [0.03, 0.42], [0.08, 0.2]], 0.07], [[[0.06, 0.6], [0.11, 0.5], [0.13, 0.36]], 0.05], [[[0.03, 0.42], [-0.02, 0.36], [-0.05, 0.22]], 0.05],
    [[[0.2, 0.74], [0.24, 0.5], [0.28, 0.26]], 0.06],
  ] as const) crack(root, main, way, width);
  // 고랑을 꿰맨 꺾쇠 셋
  for (const [x, y, z, a] of [[-0.02, 0.42, 1.04, 14], [0.04, -0.02, 1.08, 4], [0.1, -0.48, 0.94, -10]] as const) {
    const c = g.sub([x, y, z], [y * -16, 0, a]);
    bone(c, [[-0.32, 0, -0.14], [-0.24, 0, 0.0], [0.24, 0, 0.0], [0.32, 0, -0.16]], [[0.14, 0.1], [0.15, 0.12], [0.15, 0.12], [0.14, 0.1]], MU.iron, [0, 0, 1], { pow: 4, n: 8 });
    for (const q of [-0.2, 0.2]) boss(c.sub([q, 0, 0.05], [90, 0, 0]), 0.055);
  }
  for (const [a, short] of [[64, false], [150, false], [-122, false], [-62, true]] as const) claw(g, a, short);
  crown(g);
  // 굵은 핏줄의 뿌리. 살이 쇠테로 이어진다
  for (const [x, z, tilt] of [[0.34, 0.3, -20], [-0.4, 0.12, 20]] as const) g.lathe([x, 0.78, z], [[0.4, -0.3], [0.3, 0.0], [0.27, 0.14], [0.36, 0.18], [0.36, 0.36], [0.27, 0.4], [0.2, 0.44]], MU.clot, { rot: [10, 0, tilt], seg: 14, paints: { 2: MU.iron, 3: MU.rim, 4: MU.iron, 5: MU.iron } });
}

export const foeCore = (): Sink => carve((f) => {
  heart(f);
  for (const [x, z, top] of [[0.44, 0.62, 0.5], [-0.62, 0.42, -0.5]] as const) hose(f, [[x, 1.36, z], [x * 1.3, 1.72, z + 0.14], [top * 1.2, 2.16, 0.72], [top, 2.5, 0.52]], 0.2, MUTE_KIT, { paint: MU.iron, steps: 14 });
  // 쇠발톱을 매단 사슬 셋
  chain(f, [[-0.2, 1.36, 0.5], [-0.06, 1.9, 0.62], [0, 2.44, 0.6]], 0.36, 0.06, MU.rim);
  chain(f, [[-1.06, 0.56, 0.4], [-1.5, 1.2, 0.6], [-1.8, 2.0, 0.6]], 0.32, 0.05, MU.iron);
  chain(f, [[0.96, 0.9, 0.5], [1.5, 1.4, 0.4], [2.0, 2.1, 0.1]], 0.32, 0.05, MU.iron);
});
