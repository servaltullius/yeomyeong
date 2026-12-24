// 묵언의 철퇴. 앞은 뭉개진 민 타면이고, 뒤에는 길이가 다른 배기 관이 모였다. 손잡이가 원점이고 타면이 +z를 본다.
import { oval, type Knot } from '../geo/shell';
import type { Sink } from '../geo/solid';
import { anvil, bone, boss, carve, forge, gearShard, rivet } from './foeKit';
import { sweep } from './plates';
import { MU, MUTE_KIT } from './foePaint';
import { bolts, hose } from './works';

export const MAUL = { tip: 11.6, base: 6.6, radius: 1.9, offGrip: -2.4 } as const;

export const foeMaul = (): Sink => carve((f) => {
  // 자루. 두 손이 쥐는 곳만 가죽을 감았고, 머리 쪽으로 굵어진다
  f.lathe([0, 0, 0], [[0, -4.9], [0.26, -4.9], [0.26, 2.0], [0.32, 5.0], [0.42, 6.9], [0.42, 11.2], [0, 11.2]], MU.iron, { seg: 16 });
  for (const y0 of [-0.86, -3.26]) for (let i = 0; i < 7; i++) f.lathe([0, y0 + i * 0.245, 0], [[0.25, 0], [0.315, 0.05], [0.315, 0.13], [0.25, 0.18]], MU.frame, { seg: 10 });
  for (const [y, r] of [[-1.32, 0.46], [1.24, 0.5], [3.7, 0.56]] as const) {
    f.lathe([0, y, 0], [[0.26, -0.44], [r * 0.8, -0.36], [r * 0.86, -0.16], [r, -0.1], [r, 0.1], [r * 0.86, 0.16], [r * 0.8, 0.36], [0.26, 0.44]], MU.under, { seg: 16, paints: { 3: MU.rim } });
  }
  // 자루 끝의 추. 매달던 고리가 남았다
  f.lathe([0, -4.86, 0], [[0, -0.66], [0.3, -0.54], [0.5, -0.24], [0.5, 0.06], [0.36, 0.26], [0.26, 0.3]], MU.under, { seg: 14, paints: { 2: MU.rim } });
  // 자루를 타고 머리로 가는 힘살 둘
  for (const s of [-1, 1]) forge(f, [[s * 0.4, 4.4, 0], [s * 0.52, 5.6, 0], [s * 0.86, 6.8, 0], [s * 1.02, 7.7, 0]], [[0.3, 0.2], [0.42, 0.28], [0.6, 0.34], [0.7, 0.34]], MU.under, [s, 0, 0]);
  // 목의 고리. 위아래를 자루까지 막아야 사이로 하늘이 비치지 않는다
  f.lathe([0, 6.3, 0], [[0.34, -0.24], [0.6, -0.24], [0.82, -0.2], [0.86, 0.1], [0.7, 0.2], [0.34, 0.2]], MU.iron, { seg: 20, paints: { 2: MU.rim } });
  const h = f.sub([0, 9.2, 0]);
  // 머리. 앞으로 갈수록 굵어지는 모난 통이고 네 창으로 속불이 샌다
  const body = (w: number, k = 0.92): Knot[] => oval(w, w * k, 3.6, 16);
  h.lathe([0, 0, 0], [[1.02, -0.9], [1.1, -0.8], [1.1, 0.6], [1.02, 0.7]], MU.fire, { rot: [90, 0, 0], seg: 18 });
  const drum = h.shell({
    closed: true, thick: 0.26, paint: MU.hull, back: MU.pit, rot: [90, 0, 0], bend: 11, bevel: 0.06, plain: true,
    stations: [{ y: -1.3, ring: body(1.06) }, { y: -1.0, ring: body(1.34) }, { y: 0.2, ring: body(1.52) }, { y: 0.98, ring: body(1.72) }],
    marks: [0.125, 0.375, 0.625, 0.875].map((s) => ({ s: [s - 0.03, s + 0.03] as const, t: [0.3, 0.72] as const, depth: 'open' as const, corner: 0.08, paint: MU.rim })),
  });
  rivet(f, drum, [[0.21, 0.5], [0.25, 0.5], [0.29, 0.5]], 0.09);
  // 앞뒤를 조인 굵은 쇠띠
  for (const [z, w, d] of [[-0.72, 1.48, 0.34], [0.86, 1.8, 0.36]] as const) h.shell({ closed: true, plain: true, paint: MU.rim, rot: [90, 0, 0], bend: 12, bevel: 0.05, stations: [{ y: z - d / 2, ring: body(w) }, { y: z + d / 2, ring: body(w + 0.03) }] });
  // 때리는 면. 두껍고, 둘레는 뭉개졌으며, 한가운데 이빨 박은 원판을 물렸다
  const lump = [1.0, 1.03, 0.98, 1.02, 0.97, 1.0, 1.04, 0.99, 1.0, 0.96, 1.02, 1.0, 1.03, 0.98, 1.01, 0.97];
  const face = (w: number): Knot[] => body(w).map(([x, z], i): Knot => [x * lump[i]!, z * lump[(i + 5) % 16]!, 0.05]);
  const brow = h.shell({ closed: true, plain: true, paint: MU.hull, rot: [90, 0, 0], bend: 60, bevel: 0.1, caps: [true, false], stations: [{ y: 1.02, ring: face(1.7) }, { y: 1.3, ring: face(1.98), crease: 0.06 }, { y: 2.12, ring: face(2.02), crease: 0.08 }, { y: 2.4, ring: face(1.72) }] });
  h.shell({ closed: true, plain: true, paint: MU.under, rot: [90, 0, 0], bend: 60, bevel: 0.04, caps: [false, MU.under], stations: [{ y: 2.3, ring: face(1.76) }, { y: 2.42, ring: face(1.62) }] });
  anvil(h.sub([0, 0, 2.36]), 1.48, MU, [1, 5]);
  // 타면 옆구리에 박은 징과, 이 빠진 톱니 테
  for (const s of [0.656, 0.75, 0.844]) boss(f.onto(brow.stand(s, 0.5)), 0.16);
  gearShard(h, [0, 0, -1.12], [0, 0, 0], { R: 1.72, r: 0.8, thick: 0.3, count: 16, from: -150, to: 150, tall: 0.26, lost: [2, 7, 8], paint: MU.under });
  // 뒤의 배기 관 다섯. 불은 위아래의 굵은 둘에서 나온다
  for (const [x, y, r, len] of [[0, -0.62, 0.42, 1.02], [0, 0.62, 0.42, 1.02], [0.72, 0.1, 0.26, 0.74], [-0.72, -0.16, 0.26, 0.56], [-0.62, 0.62, 0.2, 0.86]] as const) {
    h.lathe([x, y, -1.2], [[r * 1.2, 0], [r * 1.2, 0.16], [r, 0.22], [r * 0.96, len - 0.24], [r * 1.18, len - 0.18], [r * 1.18, len], [r * 0.84, len], [r * 0.76, len - 0.3], [0, len - 0.32]], MU.iron, { rot: [-90, 0, 0], seg: 16, paints: { 0: MU.under, 1: MU.under, 4: MU.rim, 5: MU.rim, 6: MU.pit, 7: MU.hot } });
  }
  // 머리를 꿰뚫고 나온 자루의 쐐기
  f.lathe([0, 10.9, 0], [[0.62, -0.3], [0.74, -0.2], [0.74, 0.14], [0.6, 0.24], [0.46, 0.26], [0.42, 0.6], [0, 0.66]], MU.under, { seg: 16, paints: { 1: MU.rim } });
  bolts(f, [0, 11.12, 0], 0.6, 6, 0.07, MU.rim);
  hose(f, [[0.5, 5.0, -0.2], [0.72, 6.2, -0.7], [0.66, 7.4, -1.3], [0.5, 8.2, -1.24]], 0.14, MUTE_KIT, { steps: 16 });
  bone(f, [[-0.5, 7.0, 0.3], [-0.5, 7.6, 0.66], [-0.5, 8.0, 0.9]], [[0.4, 0.3], [0.44, 0.34], [0.5, 0.36]], MU.frame, [0, -0.6, 1], { pow: 4 });
  sweep(f, [[-0.46, 7.3, -0.5], [-0.5, 7.9, -0.72]], () => [[-0.2, -0.1], [0, 0.12, 0.04], [0.2, -0.1]], MU.under, [0, -0.5, -1], { thick: 0.1, plain: true });
});
