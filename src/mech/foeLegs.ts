// 묵언의 다리. 정강이 앞은 두꺼운 성벽이고 뒤는 종아리 판이 덮는다. 피스톤은 오금과 발목에서 드러난다. 오른 허벅지에는 뒤판과 바깥에 매달린 조각 하나만 남았다.
import { oval, type Knot } from '../geo/shell';
import type { Sink, Vec3 } from '../geo/solid';
import { type Frame } from './brass';
import { bastion, bone, boss, carve, crenel, forge, gearShard, girdle, lug, rivet, torn } from './foeKit';
import { sweep } from './plates';
import { DEEP_KIT, MU, MUTE_KIT } from './foePaint';
import { boot, cheek, hose, pivot, ram } from './works';

/** 허벅지의 뼈와 무릎 갈래. 두 다리가 같다. */
function femur(f: Frame): void {
  // 골반의 그릇에 물리는 쇠 구
  f.lathe([0, 0, 0], [[0, -0.8], [0.3, -0.74], [0.54, -0.58], [0.71, -0.34], [0.78, 0], [0.72, 0.32], [0.55, 0.56], [0.3, 0.7], [0, 0.74]], MU.iron, { rot: [0, 0, 90], seg: 24 });
  bone(f, [[0.06, -0.3, 0], [0.12, -0.8, 0], [0.04, -1.6, 0], [0, -2.36, 0]], [[1.1, 1.1], [0.8, 0.86], [0.64, 0.7], [0.96, 0.8]], MU.frame, [0, 0, 1], { pow: 3.2, n: 12 });
  for (const x of [-0.5, 0.5]) {
    cheek(f, [x, -3.3, 0], 0.6, 1.24, 0.26, DEEP_KIT, { rot: [180, 0, 0], holes: false });
    lug(f, [x * 0.84, -1.4, -0.78], [x * 0.84, -1.3, -0.16], 0.17, 0.17);
  }
}

/** 허벅지 뒤를 덮은 판. 무릎을 미는 피스톤이 이 앞에 떠서 지난다. 피스톤의 귀가 난 자리는 비우고 위아래 두 장으로 나눴다. */
function ham(f: Frame, upper: boolean): void {
  const ring = (w: number, d: number): Knot[] => [[-w, 0.12], [-w * 0.88, -d * 0.62, 0.07], [-w * 0.42, -d, 0.07], [w * 0.42, -d, 0.07], [w * 0.88, -d * 0.62, 0.07], [w, 0.12]];
  const skin = { thick: 0.2, paint: MU.ash, back: MU.pit, bend: 10, bevel: 0.06, plain: true, out: [0, 0, -1] as Vec3 };
  f.shell({ ...skin, stations: [{ y: -2.86, ring: ring(0.78, 0.6) }, { y: -2.3, ring: ring(0.88, 0.66) }, { y: -1.72, ring: ring(0.8, 0.58) }], lo: crenel(0, 3, 0.14, [upper ? 2 : 0]), hi: torn(1, [0, 0.2], [0.16, 0.02], [0.4, 0], [0.62, 0.06], [0.86, 0], [1, 0.18]) });
  if (upper) f.shell({ ...skin, paint: MU.under, stations: [{ y: -1.12, ring: ring(0.84, 0.66) }, { y: -0.74, ring: ring(0.94, 0.8) }, { y: -0.34, ring: ring(0.9, 0.86) }], lo: torn(0, [0, 0.3], [0.2, 0], [0.5, 0.06], [0.8, 0], [1, 0.3]), hi: torn(1, [0, 0.3], [0.22, 0.04], [0.5, 0], [0.8, 0.06], [1, 0.34]) });
}

/** 바깥에 판을 씌운 왼 허벅지. */
export const foeThighPlated = (): Sink => carve((f) => {
  femur(f);
  ham(f, true);
  ram(f, [-0.42, -0.72, 0.4], [-0.4, -2.5, 0.44], 0.17, MUTE_KIT, 0.6);
  // 모가 난 판 둘이 겹친다. 무릎 쪽 판이 큰 판 밑으로 들어간다
  const face = (k: number, dz: number): Knot[] => [[-0.72 * k, 0.72 * k + dz], [-0.34 * k, 1.12 * k + dz, 0.06], [0.36 * k, 1.16 * k + dz, 0.07], [0.94 * k, 0.72 * k + dz, 0.07], [1.16 * k, -0.02 + dz, 0.06], [0.9 * k, -0.72 * k + dz]];
  f.shell({ thick: 0.15, paint: MU.under, back: MU.pit, bevel: 0.04, plain: true, stations: [{ y: -2.9, ring: face(0.86, 0.02) }, { y: -2.4, ring: face(0.9, 0) }, { y: -1.9, ring: face(0.86, 0) }], lo: torn(0, [0, 0.2], [0.22, 0.04], [0.5, 0], [0.8, 0.06], [1, 0.3]) });
  const plate = f.shell({
    thick: 0.22, paint: MU.ash, back: MU.pit, bend: 9, bevel: 0.06, plain: true,
    stations: [{ y: -2.3, ring: face(0.98, 0) }, { y: -1.7, ring: face(1.07, 0) }, { y: -1.0, ring: face(1.05, 0) }, { y: -0.44, ring: face(0.9, 0) }],
    lo: crenel(0, 5, 0.12, [3]), hi: torn(1, [0, 0.34], [0.2, 0.1], [0.42, 0], [0.7, 0.02], [0.86, 0.1], [1, 0.36]),
  });
  for (const [q, t] of [[0.24, 0.72], [0.5, 0.78], [0.76, 0.72]] as const) boss(f.onto(plate.stand(q, t)), 0.12);
  for (const [q, t, w, a] of [[0.47, 0.42, 0.44, 52], [0.47, 0.54, 0.3, 46]] as const) f.onto(plate.hang(q, t, -0.018)).box([w, 0.05, 0.04], [0, 0, 0], MU.pit, { rot: [0, 0, a], bevel: 0.01 });
});

/** 앞판을 잃은 오른 허벅지. 뒤판 하나와 바깥에 매달린 판 조각, 통, 관, 부러진 톱니 테가 있다. */
export const foeThighBare = (): Sink => carve((f) => {
  femur(f);
  ham(f, false);
  ram(f, [0.5, -0.66, 0.34], [0.44, -2.62, 0.42], 0.25, MUTE_KIT, 0.6);
  ram(f, [-0.46, -0.66, 0.36], [-0.42, -2.62, 0.42], 0.2, MUTE_KIT, 0.6);
  f.tube([[0.74, -0.7, -0.24], [0.66, -2.6, -0.2]], 0.14, MU.iron, { steps: 1, seg: 10 });
  hose(f, [[0.1, -0.5, 0.74], [0.24, -1.2, 0.94], [0.1, -2.0, 0.9], [-0.1, -2.6, 0.6]], 0.12, MUTE_KIT, { steps: 16 });
  // 판을 걸려던 톱니 테. 바깥쪽만 남아 비스듬히 처졌다
  gearShard(f, [0.02, -0.82, 0], [-98, 0, 8], { R: 1.26, r: 0.86, thick: 0.32, count: 11, from: 40, to: 236, tall: 0.24, lost: [2, 5], paint: MU.under, edge: MU.under });
  // 통을 붙든 멍에
  bone(f, [[-0.62, -2.16, 0.36], [0, -2.1, 0.62], [0.66, -2.16, 0.34]], [[0.34, 0.26], [0.4, 0.3], [0.34, 0.26]], MU.bone, [0, 0, 1], { pow: 4, n: 8 });
  // 한 조각만 매달린 판
  girdle(f, [0, -1.24, 0], [128, 62], 1.02, 1.0, () => [[-0.4, 0.06], [0, 0.12, 0.05], [0.42, 0.02]], MU.hull, { n: 4, thick: 0.18, back: MU.pit, plain: true, lo: torn(0, [0, 0.3], [0.4, 0.04], [0.7, 0.2], [1, 0]), hi: torn(1, [0, 0.36], [0.3, 0.1], [0.6, 0.24], [1, 0]) });
});

/** 정강이의 뼈와 피스톤. 겉판이 뜯겨도 이것이 몸무게를 받는다. clad면 종아리 판에 가리는 막대를 뺀다. */
export function shank(f: Frame, clad = false): void {
  pivot(f, [0, 0, 0], 0.62, 2.1, clad ? { ...DEEP_KIT, cast: MU.under } : MUTE_KIT, { barrel: 0.24, studs: clad ? 0 : 6 });
  bone(f, [[0, -0.4, -0.02], [0, -1.0, -0.1], [0, -2.2, -0.14], [0, -3.16, -0.06]], [[0.74, 0.8], [0.72, 0.76], [0.6, 0.64], [0.86, 0.8]], MU.frame, [0, 0, 1], { pow: 3.2, n: 12 });
  for (const x of [-0.52, 0.52]) {
    cheek(f, [x, -3.9, 0], 0.5, 1.0, 0.22, clad ? DEEP_KIT : MUTE_KIT, { rot: [180, 0, 0], holes: false });
    ram(f, [x * 1.1, -0.9, 0.24], [x * 1.1, -3.1, 0.4], 0.18, MUTE_KIT, 0.58);
  }
  for (const x of [-0.42, 0.42]) {
    lug(f, [x, -1.35, -1.08], [x, -1.35, -0.4], 0.17, 0.17);
    lug(f, [x * 0.95, -2.9, -1.5], [x * 0.95, -2.96, -0.9], 0.19, 0.19);
    if (clad) continue;
    f.tube([[x * 1.7, -1.4, -0.5], [x * 2.1, -2.9, -0.66]], 0.1, MU.rod, { steps: 1, seg: 9 });
    // 막대의 위 끝을 귀에 문 마디
    f.lathe([x * 1.7, -1.4, -0.5], [[0, -0.17], [0.16, -0.17], [0.16, 0.17], [0, 0.17]], MU.under, { rot: [0, 0, 90], seg: 10, paints: { 0: MU.rim, 2: MU.rim } });
  }
}

/** 종아리를 막은 두꺼운 판. 위는 무릎 피스톤이 지나는 만큼 깊이 패었고, 발목 피스톤의 귀는 판을 뚫고 나온다. 성벽과 만나는 옆 틈으로 뼈가 보인다. */
function calf(f: Frame): void {
  const rows = [[-3.44, 1.28, 1.02], [-2.9, 1.2, 1.0], [-2.2, 1.24, 1.12], [-1.5, 1.12, 0.94], [-0.96, 0.98, 0.74]] as const;
  // 판 한가운데를 세로로 물린 덧쇠
  const spine = f.shell({
    thick: 0.16, paint: MU.iron, back: MU.pit, bend: 10, bevel: 0.05, plain: true, out: [0, 0, -1],
    stations: rows.slice(1, 4).map(([y, , d], i) => ({ y: y + [0.12, 0, -0.16][i]!, ring: [[-0.34, -0.16 - d], [-0.24, -0.3 - d, 0.05], [0.24, -0.3 - d, 0.05], [0.34, -0.16 - d]] as Knot[] })),
    lo: [[0, 0.1], [0.3, 0, 1], [0.7, 0, 1], [1, 0.1]],
  });
  for (const t of [0.16, 0.5, 0.84]) boss(f.onto(spine.stand(0.5, t)), 0.11);
  f.shell({
    thick: 0.24, paint: MU.hull, back: MU.pit, bend: 10, bevel: 0.07, plain: true, out: [0, 0, -1],
    stations: rows.map(([y, w, d]) => ({ y, ring: [[-w, 0.06], [-w * 0.94, -0.2 - d * 0.42, 0.08], [-w * 0.5, -0.2 - d, 0.08], [w * 0.5, -0.2 - d, 0.08], [w * 0.94, -0.2 - d * 0.42, 0.08], [w, 0.06]] as Knot[] })),
    lo: crenel(0, 3, 0.09, []), hi: torn(1, [0, 0.12], [0.14, 0], [0.24, 0.06], [0.3, 0.3], [0.45, 0.33], [0.56, 0.29], [0.7, 0.32], [0.75, 0.02], [0.9, 0], [1, 0.16]),
  });
}

/** 정강이. 앞은 성벽 한 장, 뒤는 종아리 판 한 장이다. 속 기계는 두 판의 틈과 무릎 뒤에서만 보인다. */
export const foeShin = (): Sink => carve((f) => {
  shank(f, true);
  // 앞으로 솟은 톱니 조각이 무릎을 지킨다
  gearShard(f, [0, -0.02, 0.02], [0, -90, 0], { R: 1.42, r: 0.78, thick: 0.62, count: 13, from: 6, to: 128, tall: 0.32, lost: [2], paint: MU.hull });
  bastion(f, { top: -0.66, low: -3.72 });
  calf(f);
  // 벽을 뼈에 매단 까치발 둘. 끝이 벽 안에서 멎는다
  for (const s of [-1, 1]) bone(f, [[s * 0.2, -1.5, -0.1], [s * 0.52, -1.48, 0.12], [s * 0.74, -1.46, 0.4]], [[0.34, 0.3], [0.3, 0.26], [0.38, 0.3]], MU.frame, [0, 1, 0], { pow: 4, n: 8 });
});

/** 발. 앞으로 벌어진 두꺼운 발톱 둘과 뒤꿈치 쐐기로 땅을 문다. 바닥은 y = -1.08이다. */
export const foeFoot = (): Sink => carve((f) => {
  pivot(f, [0, 0, 0], 0.48, 1.62, DEEP_KIT, { barrel: 0.4, studs: 0 });
  boot(f, [0, -0.06, 0], [0, -0.44, 0.02], 0.7, 0.9, 2, MU.frame);
  // 발등. 두 발톱과 뒤꿈치가 갈라져 나오는 덩어리다
  f.shell({ closed: true, plain: true, paint: MU.frame, bend: 14, stations: [{ y: -0.94, ring: oval(1.1, 1.2, 3.4, 14) }, { y: -0.6, ring: oval(1.02, 1.1, 3, 14) }, { y: -0.3, ring: oval(0.7, 0.8, 2.6, 14) }] });
  for (const s of [-1, 1]) {
    // 속 발톱. 땅을 무는 끝만 닳아 밝다
    forge(f, [[s * 0.46, -0.62, 0.5], [s * 0.72, -0.62, 1.3], [s * 0.96, -0.82, 2.1], [s * 1.02, -1.05, 2.62]], [[1.0, 0.76], [0.96, 0.7], [0.66, 0.42], [0.2, 0.08]], MU.iron, [0, 1, 0], { side: -0.3 });
    // 발톱을 덮은 판
    const cap = sweep(f, [[s * 0.42, -0.2, 0.42], [s * 0.62, -0.18, 1.0], [s * 0.84, -0.42, 1.76], [s * 0.96, -0.72, 2.3]], (t) => { const w = 0.6 - 0.2 * t; return [[-w, -0.46 + 0.2 * t], [-w * 0.74, -0.06], [0, 0.12, 0.06], [w * 0.74, -0.06], [w, -0.46 + 0.2 * t]]; }, MU.under, [0, 1, 0], { thick: 0.16, back: MU.pit, plain: true, bend: 10, hi: torn(1, [0, 0.12], [0.3, 0.02], [0.5, 0.06], [0.72, 0], [1, 0.1]) });
    rivet(f, cap, [[0.34, 0.2], [0.66, 0.2]], 0.075);
    // 앞에서 발톱을 당기는 통
    ram(f, [s * 0.3, -0.24, 0.3], [s * 0.36, -0.22, 1.24], 0.12, MUTE_KIT);
    lug(f, [s * 0.36, -0.5, -1.55], [s * 0.36, -0.72, -1.1], 0.18, 0.18);
  }
  // 뒤꿈치 쐐기
  forge(f, [[0, -0.56, -0.4], [0, -0.62, -1.0], [0, -0.84, -1.6], [0, -1.04, -1.98]], [[1.5, 0.7], [1.36, 0.72], [1.1, 0.42], [0.7, 0.08]], MU.under, [0, 1, 0], { side: -0.2 });
  // 발목을 덮는 성벽 조각. 정강이 판 밑으로 들어간다
  girdle(f, [0, -0.2, 0.16], [66, -66], 1.06, 1.02, () => [[-0.36, 0.14], [-0.04, 0.04, 0.05], [0.4, -0.16]], MU.under, { n: 5, thick: 0.16, back: MU.pit, plain: true, bend: 10 });
  // 바닥. 깊은 가로 홈 넷과 한가운데의 달아오른 창살
  for (const z of [-1.06, -0.54, -0.02, 0.5, 1.02]) f.box([1.84 - Math.abs(z) * 0.3, 0.2, 0.26], [0, -0.98, z], MU.under, { bevel: 0.03 });
  f.box([0.8, 0.06, 1.2], [0, -1.0, -0.02], MU.fire, { bevel: 0.01 });
});
