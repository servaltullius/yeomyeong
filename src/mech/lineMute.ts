// 묵언 계열. 쓰러진 두 번째 황동 신에게서 뜯어 와 여명의 뼈대에 덧댄 부품이다.
// 그을린 청동은 남의 몸이고, 번쩍이는 황동 고리는 붙들어 매느라 새로 끼운 것이다. 증기 구멍의 자리는 여명 것을 그대로 쓴다.
import { arc, oval, type Knot, type Shell } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { anvil, bastion, bone, boss, bulge, carve, collar, crenel, flange, flue, forge, gearShard, girdle, hoop, rampart, rivet, torn, wheel } from './foeKit';
import { sweep } from './plates';
import { MU, SPOIL, SPOIL_KIT, SPOIL_STUD } from './foePaint';
import { bolts, hose, pivot, ram, slew } from './works';

/** 증기 구멍. 굵은 창살 사이로만 속불이 비친다. 입이 -y를 보고, w와 d는 반너비, pow가 클수록 네모지다. */
function louver(f: Frame, at: Vec3, rot: Vec3, w: number, d: number, bars: number, pow = 5): void {
  const g = f.sub(at, rot), long = Math.max(w, d), thick = 0.05 + 0.08 * Math.min(w, d);
  g.shell({
    closed: true, thick, paint: SPOIL.under, back: MU.pit, bevel: 0.02, bend: 14, plain: true,
    stations: [{ y: -0.26, ring: oval(w * 1.06, d * 1.06, pow, 14) }, { y: 0.2, ring: oval(w, d, pow, 14) }],
    hem: { width: [0, 0, 0.08, 0], height: 0.03, paint: SPOIL.rim },
  });
  g.shell({ closed: true, plain: true, bevel: 0, paint: MU.hot, bend: 20, stations: [{ y: -0.06, ring: oval(w * 0.9, d * 0.9, pow, 12) }, { y: 0.0, ring: oval(w * 0.9, d * 0.9, pow, 12) }] });
  for (let i = 0; i < bars; i++) {
    const u = ((i + 0.5) / bars) * 2 - 1, spot = u * (long - 0.06), reach = 1.9 * (1 - Math.abs(u) ** pow) ** (1 / pow);
    g.box(w > d ? [0.08, 0.1, d * reach] : [w * reach, 0.1, 0.08], w > d ? [spot, -0.19, 0] : [0, -0.19, spot], SPOIL.iron, { bevel: 0.015 });
  }
}

/** 어깨. 신전만 한 톱니바퀴의 반쪽을 바깥에 방패로 걸었다. 뽑혀 나간 바퀴통 자리가 바깥의 증기 구멍이다. */
export const mutePauldron = (): Sink => carve((f) => {
  collar(f, [-0.16, 0.16, 0], 0.86, [0, 0, 90]);
  // 판을 받치는 바람 상자. 앞뒤와 바깥의 증기 구멍이 여기서 난다
  bone(f, [[-0.3, 0.16, 0], [0.7, 0.3, 0], [1.6, 0.6, 0]], [[1.3, 1.2], [1.7, 1.0], [1.2, 0.9]], SPOIL.frame, [0, 1, 0], { pow: 4 });
  for (const z of [1, -1]) {
    bone(f, [[0.73, 0.26, z * 0.6], [0.73, 0.28, z * 1.2]], [[1.24, 0.66], [1.1, 0.46]], SPOIL.under, [0, 1, 0], { pow: 4 });
    louver(f, [0.73, 0.28, z * 1.26], [z * -90, 0, 0], 0.5, 0.18, 4);
  }
  // 어깨를 덮는 모난 판. 뒤쪽 겹이 목 쪽으로 솟았다
  const roof = (path: readonly Vec3[], w: number, paint: Paint, hi: Knot[]): Shell => sweep(f, path, () => [[-w, -0.62], [-w * 0.96, -0.2, 0.06], [-w * 0.5, 0.1, 0.07], [w * 0.5, 0.1, 0.07], [w * 0.96, -0.2, 0.06], [w, -0.62]], paint, (i) => [[-0.6, 1, 0], [0, 1, 0], [0.5, 1, 0], [0.8, 1, 0]][i] as unknown as Vec3, { thick: 0.2, back: MU.pit, bend: 9, bevel: 0.055, plain: true, hi });
  roof([[0.1, 1.22, 0], [0.7, 1.28, 0], [1.3, 1.1, 0], [1.72, 0.78, 0]], 1.2, SPOIL.under, crenel(1, 4, 0.1, [2]));
  const cap = roof([[-0.42, 0.94, 0], [0.06, 1.38, 0], [0.72, 1.44, 0], [1.16, 1.3, 0]], 1.34, SPOIL.hull, torn(1, [0, 0.1], [0.16, 0], [0.28, 0.12], [0.5, 0.02], [0.64, 0.14], [0.82, 0], [1, 0.12]));
  for (const s of [0.36, 0.64]) boss(f.onto(cap.stand(s, 0.62)), 0.14, SPOIL_STUD);
  const g = f.sub([1.62, 0.62, 0], [-6, 90, 0]);
  const shield = wheel(g, {
    R: 1.84, r: 0.56, from: -118, to: 104, count: 15, dish: 0.3, thick: 0.22, tall: 0.34, lost: [3, 8], paint: SPOIL.hull, edge: SPOIL.rim,
    rip: [[[0, 0.02], [0.26, 0], [0.36, 0.08], [0.56, 0.03], [0.7, 0.12], [1, 0.06]], [[0, 0], [0.22, 0.06], [0.34, 0], [0.5, 0.12], [0.66, 0.06], [0.82, 0.16], [1, 0.1]]],
  });
  for (const [s, t] of [[0.42, 0.24], [0.42, 0.34], [0.42, 0.44], [0.62, 0.3], [0.62, 0.4]] as const) boss(f.onto(shield.stand(s, t)), 0.13, SPOIL_STUD);
  for (const [s, t, w] of [[0.5, 0.72, 0.62], [0.42, 0.77, 0.4]] as const) f.onto(shield.hang(s, t, 0)).box([w, 0.05, 0.04], [0, 0, 0], MU.pit, { rot: [0, 0, 38], bevel: 0.01 });
  // 바퀴통이 뽑힌 자리의 테와 증기 구멍. 구멍이 테보다 작아 둘레가 비므로 테의 바닥을 어둡게 막는다
  g.lathe([0, 0, 0.12], [[0.5, -0.2], [0.72, -0.2], [0.76, 0.08], [0.66, 0.16], [0.5, 0.16], [0.5, -0.2], [0, -0.2]], SPOIL.under, { rot: [90, 0, 0], seg: 24, paints: { 2: SPOIL.rim, 4: MU.pit, 5: MU.pit } });
  louver(f, [1.84, 0.73, 0], [0, 0, 94], 0.44, 0.44, 4, 2.2);
  for (const [i, y] of [-0.5, -0.96].entries()) girdle(f, [0.62, y, 0], [160 - i * 8, 20 + i * 8], 1.28 - i * 0.14, 1.3 - i * 0.16, () => bulge(0.42, 0.14, 0.2), i ? SPOIL.frame : SPOIL.under, { n: 6, thick: 0.13, back: MU.pit, plain: true, bend: 12 });
});

/** 앞팔. 종처럼 벌어진 쇠 토시의 안쪽이 뜯겨 나가, 속의 화덕과 굵은 피스톤이 드러났다. */
export const muteForeArm = (): Sink => carve((f) => {
  pivot(f, [0, 0, 0], 0.58, 1.72, SPOIL_KIT, { studs: 6, barrel: 0.4 });
  // 뼈대는 손목의 구에 박힌다. 짧으면 손이 고리 안에 떠 있다
  bone(f, [[0, -0.3, 0], [0, -0.9, 0], [0, -2.88, 0]], [[0.86, 0.96], [0.94, 1.0], [0.9, 0.96]], SPOIL.frame, [0, 0, 1], { pow: 3, n: 12 });
  collar(f, [0, -0.72, 0], 0.76);
  // 속의 화덕
  f.lathe([0, 0, 0], [[0.5, -2.3], [0.62, -2.16], [0.62, -1.3], [0.5, -1.16]], MU.fire, { seg: 18 });
  for (const [i, y] of [-2.24, -1.73, -1.22].entries()) hoop(f, y, 0.62, 0.16, i === 1 ? SPOIL.iron : SPOIL.under);
  ram(f, [-0.7, -0.92, 0.18], [-0.74, -2.66, 0.14], 0.24, SPOIL_KIT, 0.6);
  for (const z of [-0.36, 0.62]) f.tube([[-0.56, -0.86, z], [-0.62, -2.66, z * 1.1]], 0.08, SPOIL.rod, { steps: 1, seg: 9 });
  slew(f, [0, -2.72, 0], 0.88, 0.3, SPOIL_KIT, { rollers: 12, studs: 8 });
  // 손목이 고리보다 가늘어 고리의 안쪽이 드러난다
  f.lathe([0, -2.72, 0], [[0.62, 0.13], [0.62, -0.13]], SPOIL.iron, { seg: 32 });
  const ring = (r: number): Knot[] => arc(-62, 206, r, r * 0.98, { n: 9 });
  const cuff = f.shell({
    thick: 0.17, paint: SPOIL.hull, back: MU.pit, bevel: 0.05, bend: 9, plain: true,
    stations: [{ y: -2.98, ring: ring(1.2) }, { y: -2.5, ring: ring(1.02) }, { y: -1.7, ring: ring(0.92) }, { y: -1.0, ring: ring(0.84) }],
    marks: [{ s: [0.36, 0.56], t: [0.34, 0.74], depth: 'open', corner: 0.07, paint: SPOIL.rim }],
    lo: torn(0, [0, 0.12], [0.1, 0.02], [0.24, 0], [0.3, 0.13], [0.38, 0.02], [0.6, 0], [0.66, 0.07], [0.74, 0.22], [0.82, 0.1], [0.92, 0.16], [1, 0.3]),
    hi: torn(1, [0, 0.1], [0.14, 0], [0.3, 0.06], [0.44, 0], [0.7, 0.02], [0.84, 0.2], [1, 0.12]),
  });
  // 터진 토시를 붙들어 맨 굵은 살 셋과, 앞에 덧댄 판
  for (const [a, tilt] of [[42, 4], [59, -5], [76, 3]] as const) f.sub([0, -1.94, 0], [0, a, 0]).box([0.12, 1.0, 0.16], [0, -0.02, 0.92], SPOIL.iron, { rot: [-6, 0, tilt], bevel: 0.025 });
  const ringAt = (r: number): Knot[] => arc(-50, 20, r, r * 0.98, { n: 5 });
  const patch = f.shell({ thick: 0.12, paint: SPOIL.under, back: MU.pit, bevel: 0.04, bend: 10, plain: true, stations: [{ y: -2.44, ring: ringAt(1.1) }, { y: -1.7, ring: ringAt(1.02) }, { y: -1.2, ring: ringAt(0.96) }], hi: crenel(1, 3, 0.14, [1]) });
  for (const [q, t] of [[0.16, 0.16], [0.84, 0.16], [0.16, 0.7], [0.84, 0.7]] as const) boss(f.onto(patch.stand(q, t)), 0.085, SPOIL_STUD);
  rivet(f, cuff, [[0.72, 0.8], [0.72, 0.68], [0.72, 0.56]], 0.075, SPOIL.rim);
  // 팔꿈치 뒤의 톱니 조각
  gearShard(f, [0, 0, 0], [0, -90, 0], { R: 1.12, r: 0.6, thick: 0.38, count: 11, from: -142, to: -24, lost: [2], tall: 0.24, paint: SPOIL.under, edge: SPOIL.rim });
});

/** 정강이. 앞이 두꺼운 성벽이고, 성벽 밑에서 발등까지 덮개가 내려온다. 뒤는 비어 피스톤과 분사구가 드러난다. */
export const muteShin = (): Sink => carve((f) => {
  pivot(f, [0, 0, 0], 0.64, 1.9, SPOIL_KIT, { barrel: 0.3, studs: 6 });
  gearShard(f, [0, 0, 0.02], [0, -90, 0], { R: 1.38, r: 0.8, thick: 0.56, count: 13, from: 8, to: 128, tall: 0.3, lost: [1], paint: SPOIL.under, edge: SPOIL.rim });
  bone(f, [[0, -0.4, 0], [0, -1.3, -0.08], [0, -2.8, -0.12], [0, -4.3, 0]], [[0.94, 0.96], [0.86, 0.9], [0.72, 0.76], [0.9, 0.9]], SPOIL.frame, [0, 0, 1], { pow: 3.2, n: 12 });
  collar(f, [0, -0.94, -0.04], 0.84);
  // 덮개가 먼저 놓이고 성벽이 그 위를 비늘처럼 덮는다
  const guard = f.shell({ thick: 0.18, paint: SPOIL.under, back: MU.pit, bevel: 0.05, bend: 9, plain: true, stations: [{ y: -4.5, ring: rampart(1.2, 1.5, 0.1) }, { y: -4.0, ring: rampart(1.12, 1.24, 0.04) }, { y: -3.5, ring: rampart(1.06, 1.06, 0) }], lo: torn(0, [0, 0.3], [0.14, 0.12], [0.3, 0.2], [0.36, 0], [0.62, 0], [0.7, 0.16], [0.86, 0.08], [1, 0.3]) });
  rivet(f, guard, [[0.34, 0.24], [0.66, 0.24]], 0.075, SPOIL.rim);
  bastion(f, { top: -0.96, low: -4.02, hull: SPOIL.hull, under: SPOIL.under, stud: SPOIL_STUD, lost: [1] });
  // 종아리의 톱니 테가 분사구 둘을 문다
  gearShard(f, [0, -2.72, -0.16], [-90, 0, 0], { R: 1.52, r: 1.04, thick: 0.34, count: 17, from: -122, to: 122, tall: 0.24, lost: [2, 3, 9], paint: SPOIL.under, edge: SPOIL.rim });
  for (const x of [-1, 1]) bone(f, [[x * 0.3, -2.74, -0.2], [x * 1.18, -2.74, -0.4]], [[0.4, 0.3], [0.34, 0.26]], SPOIL.frame, [0, 1, 0], { pow: 4, n: 8 });
  for (const x of [-0.46, 0.46]) {
    ram(f, [x * 1.5, -1.12, -0.4], [x * 1.7, -2.6, -0.5], 0.17, SPOIL_KIT);
    f.lathe([x, -3.0, -1.02], [[0.34, -0.2], [0.42, -0.1], [0.42, 0.3], [0.3, 0.44], [0, 0.44]], SPOIL.under, { rot: [36, 0, 0], seg: 16, paints: { 1: SPOIL.rim } });
    louver(f, [x, -3.08, -1.08], [36, 0, 0], 0.36, 0.36, 4, 2.2);
    hose(f, [[x, -2.7, -0.84], [x * 1.1, -2.3, -1.0], [x, -1.7, -0.86], [x * 0.7, -1.2, -0.5]], 0.13, SPOIL_KIT, { steps: 14 });
  }
});

/** 선 자세에서 날개뼈가 가 있는 자리와 각도(가슴 기준). 등의 부품은 가슴 좌표로 그려 이 자리에 맞춰 옮긴다. */
const REST = new Frame(new Sink(), [0.95, 2.5, -1.9], [-34, 0, -38]);

/** 등에 진 화로와 높은 굴뚝. 후광이 있던 자리에는 깨진 거대한 톱니바퀴의 토막이 걸렸다. */
export const muteWing = (): Sink => carve((f) => {
  const c = f.sub(REST.back([0, 0, 0]), REST.undo([0, 0, 0]));
  f.lathe([0.2, 0.1, 0], [[0, -0.62], [0.42, -0.62], [0.5, -0.52], [0.5, 0.52], [0.42, 0.62], [0, 0.62]], SPOIL.iron, { rot: [0, 0, 90], seg: 18 });
  const b = f.sub([0.62, 0, -0.05]);
  bone(b, [[-0.1, 0.0, 0], [0, 0.5, 0], [0, 1.0, 0]], [[0.9, 0.9], [1.1, 1.1], [1.3, 1.3]], SPOIL.frame, [0, 0, 1], { pow: 2.4 });
  collar(b, [0, 0.64, 0], 0.84);
  // 화로. 바깥 옆구리가 터져 속불이 보인다
  b.lathe([0, 0, 0], [[0.7, 1.2], [0.74, 1.3], [0.7, 3.9], [0.6, 4.0], [0, 3.96]], MU.fire, { seg: 18, paints: { 3: MU.pit } });
  const drum = flue(b, [[0.86, 0.78], [1.24, 1.04], [3.5, 0.98]], SPOIL.hull, { n: 11, thick: 0.15, marks: [{ s: [0.685, 0.8], t: [0.3, 0.72], depth: 'open', corner: 0.05, paint: SPOIL.rim }] });
  flue(b, [[3.5, 0.92], [4.4, 0.76], [5.02, 0.82]], SPOIL.under, { n: 11, thick: 0.15, hi: torn(1, [0, 0.06], [0.18, 0], [0.2, 0.16], [0.36, 0.2], [0.38, 0.04], [0.54, 0.08], [0.56, 0.3], [0.72, 0.26], [0.74, 0.1], [0.9, 0.14], [0.92, 0.02], [1, 0.06]) });
  for (const a of [74, 96, 118]) b.box([0.09, 1.4, 0.13], [Math.sin(a * DEG) * 0.96, 2.42, Math.cos(a * DEG) * 0.96], SPOIL.iron, { rot: [0, a, 0], bevel: 0.02 });
  hoop(b, 1.24, 1.02, 0.24, SPOIL.rim);
  flange(b, 3.5, 0.98, 0.16, 11, SPOIL.iron, SPOIL_STUD);
  rivet(b, drum, [[0.9, 0.3], [0.9, 0.38], [0.9, 0.46]], 0.075, SPOIL.rim);
  // 뒤로 미는 분사구 둘
  for (const [y, r] of [[2.2, 0.44], [4.1, 0.35]] as const) {
    f.lathe([0.62, y, -0.78], [[r * 1.1, 0.16], [r * 1.3, 0.06], [r * 1.3, -0.1], [r * 1.05, -0.16]].map(([x, h]) => [x!, -h!] as const), SPOIL.under, { rot: [80, 0, 0], seg: 18, paints: { 1: SPOIL.rim } });
    louver(f, [0.62, y, -0.84], [80, 0, 0], r, r, 4, 2.2);
  }

  // 굴뚝. 날개뼈가 벌어질 때 오른쪽 굴뚝이 세워 둔 어깨 포를 뚫지 않게 뒤로 물리고 눕혔다
  const g = c.sub([0.98, 2.9, -3.5], [-14, 0, 0]);
  bone(g, [[-0.3, -0.7, 0.9], [-0.06, -0.3, 0.3], [0, 0.4, 0]], [[1.0, 0.9], [1.1, 1.0], [1.2, 1.2]], SPOIL.frame, [0, 0, -1], { pow: 2.6 });
  flue(g, [[0.1, 0.88], [1.5, 0.76]], SPOIL.hull, { n: 9 });
  flue(g, [[1.5, 0.7], [3.4, 0.62]], SPOIL.under, { n: 9, marks: [{ s: [0.018, 0.093], t: [0.14, 0.84], depth: 'open', corner: 0.03, paint: SPOIL.rim }] });
  flue(g, [[3.4, 0.6], [4.6, 0.62], [5.5, 0.76]], SPOIL.under, {
    n: 9, hi: torn(1, [0, 0.3], [0.055, 0.28], [0.06, 0.16], [0.165, 0.2], [0.17, 0.04], [0.275, 0], [0.28, 0.14], [0.385, 0.18], [0.39, 0.42], [0.5, 0.46], [0.505, 0.26], [0.61, 0.3], [0.615, 0.08], [0.72, 0.04], [0.725, 0.2], [0.94, 0.26], [0.945, 0.34], [1, 0.3]),
  });
  g.lathe([0, 0, 0], [[0.44, 1.7], [0.48, 1.8], [0.48, 3.1], [0.44, 3.2]], MU.fire, { seg: 14 });
  g.lathe([0, 0, 0], [[0.5, 4.0], [0, 4.02]], MU.hot, { seg: 14 });
  // 터진 널 하나가 바깥으로 젖혀졌다
  const peel = g.sub([0, 1.5, 0], [0, 200, 0]);
  forge(peel, [[0, 0.24, 0.68], [0, 0.6, 0.82], [0.02, 1.0, 1.1], [0.05, 1.28, 1.46]], [[0.4, 0.12], [0.42, 0.12], [0.38, 0.12], [0.18, 0.08]], SPOIL.under, [0, 0.3, 1], { side: 0.6 });
  flange(g, 1.5, 0.76, 0.15, 9, SPOIL.iron, SPOIL_STUD);
  flange(g, 3.4, 0.63, 0.14, 9, SPOIL.iron, SPOIL_STUD);
  gearShard(g, [0, 4.42, 0], [-90, 0, 0], { R: 0.96, r: 0.54, thick: 0.28, count: 13, from: -80, to: 214, tall: 0.2, lost: [1, 6, 7], paint: SPOIL.under, edge: SPOIL.rim });
  collar(g, [0, 0.24, 0], 0.86);

  // 후광이 있던 자리의 톱니바퀴 토막. 굴뚝에서 뻗은 팔 둘이 붙들고, 바깥 끝은 화로에 기댔다
  const halo = c.sub([0, 3.9, -4.4], [-5, 0, 0]);
  gearShard(halo, [0, 0, 0], [0, 0, 0], { R: 4.24, r: 3.2, thick: 0.42, count: 26, from: 12, to: 82, tall: 0.44, lost: [2], paint: SPOIL.hull, edge: SPOIL.rim });
  for (const [a, y, r] of [[36, 3.36, 0.62], [64, 1.3, 0.76]] as const) {
    const [x, h] = [Math.sin(a * DEG) * 3.5, Math.cos(a * DEG) * 3.5];
    // 팔은 굴뚝을 조인 테에서, 톱니바퀴를 보는 쪽으로 난다
    const [tx, , tz] = g.back(halo.at([x, h, -0.5]));
    const [dx, dz] = [tx / Math.hypot(tx, tz), tz / Math.hypot(tx, tz)];
    g.toward([dx * (r - 0.12), y, dz * (r - 0.12)], [dx * 2, y, dz * 2]).lathe([0, 0, 0], [[0.32, 0], [0.32, 0.16], [0.26, 0.22], [0.2, 0.34], [0, 0.34]], SPOIL.iron, { seg: 14, paints: { 1: SPOIL.rim } });
    const from = halo.back(g.at([dx * r, y, dz * r])), out = halo.back(g.at([dx * (r + 0.5), y + 0.14, dz * (r + 0.5)])), to: Vec3 = [x, h, -0.24];
    forge(halo, [from, out, [(out[0] + to[0]) / 2, (out[1] + to[1]) / 2, (out[2] + to[2]) / 2 - 0.1], to], [[0.36, 0.34], [0.32, 0.3], [0.3, 0.26], [0.36, 0.24]], SPOIL.iron, [0, 0, -1]);
    halo.box([0.62, 0.5, 0.12], [x, h, -0.24], BR.ivory, { rot: [0, 0, -a], bevel: 0.03 });
    bolts(halo.sub([x, h, -0.3], [-90, 0, 0]), [0, 0, 0], 0.2, 4, 0.06, BR.trim);
  }
});

/** 묵언의 철퇴를 본뜬 작은 망치. 남의 머리와 자루를 여명의 손잡이에 꽂아 황동 고리로 조였다. 타면이 +z를 본다. */
export const muteBlade = (): Sink => carve((f) => {
  // 손잡이. 두 손이 쥐는 자리라 여명의 것과 굵기가 같다
  f.lathe([0, 0, 0], [[0, -2.4], [0.2, -2.4], [0.2, 2.1], [0, 2.1]], BR.dark, { seg: 14 });
  for (let i = 0; i < 9; i++) f.lathe([0, -1.86 + i * 0.41, 0], [[0.2, -0.17], [0.265, -0.12], [0.265, 0.12], [0.2, 0.17]], i % 4 === 0 ? BR.trim : BR.dark, { seg: 10 });
  gearShard(f, [0, -2.3, 0], [-90, 0, 0], { R: 0.6, r: 0.18, thick: 0.26, count: 9, from: -150, to: 150, tall: 0.12, lost: [3], paint: SPOIL.under, edge: SPOIL.rim });
  f.lathe([0, -2.5, 0], [[0, -0.56], [0.2, -0.46], [0.34, -0.2], [0.34, 0.04], [0.24, 0.14]], SPOIL.under, { seg: 14, paints: { 2: SPOIL.rim } });
  collar(f, [0, 2.24, 0], 0.5);
  // 뜯어 온 자루. 머리 쪽으로 굵어지고 힘살 둘이 붙든다. 밑동이 고리의 구멍을 막는다
  f.lathe([0, 0, 0], [[0, 1.97], [0.36, 1.97], [0.4, 2.9], [0.32, 3.4], [0.34, 6.6], [0.44, 10.6], [0.44, 14.2], [0, 14.2]], SPOIL.iron, { seg: 16, paints: { 1: SPOIL.under } });
  for (const [y, r] of [[3.6, 0.52], [6.3, 0.56], [8.7, 0.6]] as const) f.lathe([0, y, 0], [[0.3, -0.42], [r * 0.8, -0.34], [r * 0.86, -0.15], [r, -0.1], [r, 0.1], [r * 0.86, 0.15], [r * 0.8, 0.34], [0.3, 0.42]], SPOIL.under, { seg: 16, paints: { 3: SPOIL.rim } });
  for (const s of [-1, 1]) forge(f, [[s * 0.42, 8.9, 0], [s * 0.54, 9.8, 0], [s * 0.86, 10.8, 0], [s * 1.0, 11.6, 0]], [[0.3, 0.2], [0.42, 0.28], [0.58, 0.32], [0.66, 0.32]], SPOIL.under, [s, 0, 0]);
  hose(f, [[0.4, 8.6, -0.2], [0.66, 9.8, -0.62], [0.62, 10.9, -1.1], [0.46, 11.7, -1.06]], 0.12, SPOIL_KIT, { steps: 14 });
  const h = f.sub([0, 12.8, 0]);
  const body = (w: number): Knot[] => oval(w, w * 0.92, 3.6, 16);
  h.lathe([0, 0, 0], [[0.92, -0.8], [1.0, -0.7], [1.0, 0.56], [0.92, 0.64]], MU.fire, { rot: [90, 0, 0], seg: 18 });
  const drum = h.shell({
    closed: true, thick: 0.23, paint: SPOIL.hull, back: MU.pit, rot: [90, 0, 0], bend: 11, bevel: 0.055, plain: true,
    stations: [{ y: -1.16, ring: body(0.94) }, { y: -0.9, ring: body(1.18) }, { y: 0.18, ring: body(1.34) }, { y: 0.86, ring: body(1.5) }],
    marks: [0.125, 0.375, 0.625, 0.875].map((s) => ({ s: [s - 0.032, s + 0.032] as const, t: [0.3, 0.72] as const, depth: 'open' as const, corner: 0.07, paint: SPOIL.rim })),
  });
  rivet(f, drum, [[0.21, 0.5], [0.25, 0.5], [0.29, 0.5]], 0.085, SPOIL.rim);
  for (const [z, w, d] of [[-0.62, 1.3, 0.3], [0.76, 1.57, 0.32]] as const) h.shell({ closed: true, plain: true, paint: SPOIL.rim, rot: [90, 0, 0], bend: 12, bevel: 0.045, stations: [{ y: z - d / 2, ring: body(w) }, { y: z + d / 2, ring: body(w + 0.03) }] });
  // 때리는 면. 앞 귀 하나가 깨져 속불이 보인다
  const lump = [1.0, 1.03, 0.97, 1.02, 0.96, 1.0, 1.04, 0.99, 1.0, 0.95, 1.02, 1.0, 1.03, 0.98, 1.01, 0.97];
  const face = (w: number, k = 1): Knot[] => body(w).map(([x, z], i): Knot => { const bite = i === 10 || i === 11 ? k : 1; return [x * lump[i]! * bite, z * lump[(i + 5) % 16]! * bite, 0.045]; });
  h.shell({ closed: true, plain: true, paint: SPOIL.hull, rot: [90, 0, 0], bend: 60, bevel: 0.09, caps: [true, false], stations: [{ y: 0.9, ring: face(1.5) }, { y: 1.12, ring: face(1.74), crease: 0.05 }, { y: 1.82, ring: face(1.78, 0.9), crease: 0.07 }, { y: 2.08, ring: face(1.52, 0.82) }] });
  h.shell({ closed: true, plain: true, paint: SPOIL.under, rot: [90, 0, 0], bend: 60, bevel: 0.04, caps: [false, SPOIL.under], stations: [{ y: 1.98, ring: face(1.56, 0.82) }, { y: 2.1, ring: face(1.42, 0.82) }] });
  anvil(h.sub([0, 0, 2.04]), 1.28, SPOIL, [3, 7]);
  gearShard(h, [0, 0, -1.0], [0, 0, 0], { R: 1.5, r: 0.7, thick: 0.26, count: 16, from: -150, to: 150, tall: 0.22, lost: [2, 7, 8], paint: SPOIL.under, edge: SPOIL.rim });
  // 뒤의 배기 관. 가운데 굵은 것에서 불을 뿜는다
  for (const [x, y, r, len] of [[0, 0, 0.5, 0.74], [0.68, 0.36, 0.22, 0.58], [-0.66, 0.42, 0.22, 0.44], [0.12, -0.78, 0.2, 0.5]] as const) h.lathe([x, y, -1.08], [[r * 1.2, 0], [r * 1.2, 0.14], [r, 0.2], [r * 0.96, len - 0.2], [r * 1.18, len - 0.15], [r * 1.18, len], [r * 0.84, len], [r * 0.76, len - 0.26], [0, len - 0.28]], SPOIL.iron, { rot: [-90, 0, 0], seg: 16, paints: { 0: SPOIL.under, 1: SPOIL.under, 4: SPOIL.rim, 5: SPOIL.rim, 6: MU.pit, 7: MU.fire } });
  f.lathe([0, 14.1, 0], [[0.6, -0.24], [0.7, -0.16], [0.7, 0.1], [0.58, 0.18], [0.42, 0.2], [0.38, 0.44], [0, 0.48]], SPOIL.under, { seg: 16, paints: { 1: SPOIL.rim } });
  bolts(f, [0, 14.27, 0], 0.55, 6, 0.065, SPOIL.rim);
});
