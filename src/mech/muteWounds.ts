// 묵언에게서 부품이 뜯긴 자리. 원래 덩어리를 치우고 같은 뼈에 단다.
// 겉판은 없고, 힘을 받던 뼈대와 끊긴 관과 찢긴 판의 그루터기만 남는다. 찢긴 단면만 아직 벌겋다.
import { arc, oval } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { DEG, type Frame } from './brass';
import { socket, ulna } from './foeArms';
import { FOE_BODY } from './foe';
import { seat, straps } from './foeBack';
import { claw, crack, crown, lump } from './foeHeart';
import { bone, carve, chain, flue, forge, gearShard, hoop, onSide, rampart, torn } from './foeKit';
import { shank } from './foeLegs';
import { MU, MUTE_KIT } from './foePaint';
import { bolts, hose, pivot } from './works';

/** 찢긴 선의 두 가지. [단면을 따라 간 몫, 남은 높이에서 잘린 몫]이다. */
const RIPS = [
  [[0, 0.2], [0.1, 0.44], [0.16, 0.12], [0.28, 0], [0.36, 0.3], [0.46, 0.62], [0.54, 0.4], [0.66, 0.56], [0.74, 0.14], [0.88, 0.06], [0.94, 0.36], [1, 0.2]],
  [[0, 0.6], [0.14, 0.5], [0.22, 0.14], [0.4, 0], [0.5, 0.26], [0.56, 0.7], [0.7, 0.56], [0.82, 0.2], [0.9, 0.42], [1, 0.6]],
] as const;

/** 비틀려 끊긴 통의 벽. +y로 열린다. hot이면 속에 불기가 남았다. */
function snag(g: Frame, r: number, tall: number, hot: boolean, kind: 0 | 1 = 0): void {
  g.shell({
    closed: true, thick: r * 0.26, paint: MU.iron, back: MU.pit, bevel: r * 0.05, bend: 18, plain: true,
    stations: [{ y: -r * 0.4, ring: oval(r, r, 2, 10) }, { y: tall * 0.5, ring: oval(r * 1.02, r * 1.02, 2, 10) }, { y: tall, ring: oval(r * 1.16, r * 1.16, 2, 10) }],
    hi: torn(1, ...RIPS[kind]), ...(hot ? { hem: { width: [0, 0, 0, r * 0.22] as const, height: 0.01, paint: MU.hot } } : {}),
  });
  g.lathe([0, 0, 0], [[r * 0.86, 0], [0, r * 0.1]], hot ? MU.fire : MU.pit, { seg: 12 });
}

/** 끊긴 관. path의 처음은 물려 있고 끝에서 터졌다. */
function severed(f: Frame, path: readonly Vec3[], r: number, hot: boolean): void {
  hose(f, path, r, MUTE_KIT, { ends: 1, steps: 12 });
  const [a, b] = [path.at(-2)!, path.at(-1)!];
  const g = f.toward(b, [b[0] * 2 - a[0], b[1] * 2 - a[1], b[2] * 2 - a[2]]);
  hoop(g, -r * 0.7, r * 1.2, r * 0.9, MU.under);
  snag(g, r * 1.12, r * 2.1, hot);
}

/** 테에 남은 겉판의 그루터기. +y로 찢겨 올라가며, 찢긴 끝이 바깥으로 젖혀졌다. */
function stump(f: Frame, at: Vec3, rot: Vec3, [from, to]: readonly [number, number], r: number, tall: number, kind: 0 | 1 = 0): void {
  f.sub(at, rot).shell({
    thick: 0.17, paint: MU.hull, back: MU.pit, bevel: 0.04, bend: 11, plain: true,
    stations: [{ y: 0, ring: arc(from, to, r, r, { n: 7 }) }, { y: tall * 0.6, ring: arc(from, to, r * 1.03, r * 1.03, { n: 7 }) }, { y: tall, ring: arc(from, to, r * 1.16, r * 1.16, { n: 7 }) }],
    hi: torn(1, ...RIPS[kind]), hem: { width: [0, 0, 0, 0.08], height: 0.012, paint: MU.hot },
  });
}

/** 팔꿈치에서 뽑힌 왼팔. 위팔이 문 축과 깨진 톱니만 남고, 피가 돌던 관이 늘어졌다. */
export const bareArm = (): { foreL: Sink } => ({
  foreL: carve((f) => {
    pivot(f, [0, 0, 0], 0.56, 1.7, MUTE_KIT, { studs: 0, barrel: 0.36 });
    gearShard(f, [0, 0, 0], [0, -90, 0], { R: 1.18, r: 0.6, thick: 0.4, count: 11, from: -142, to: -48, lost: [1], tall: 0.26 });
    bone(f, [[0, -0.3, 0], [0.02, -0.66, 0.02], [0.06, -0.98, 0.06]], [[0.8, 1.0], [0.72, 0.82], [0.62, 0.66]], MU.frame, [0, 0, 1], { pow: 3 });
    snag(f.sub([0.06, -0.94, 0.06], [174, 20, 5]), 0.36, 0.52, true);
    f.lathe([-0.44, -0.62, 0.12], [[0, -0.5], [0.2, -0.5], [0.27, -0.42], [0.27, 0.1], [0.2, 0.2]], MU.iron, { rot: [0, 0, -4], seg: 16, paints: { 1: MU.rim } });
    f.tube([[-0.46, -1.0, 0.12], [-0.5, -1.3, 0.14], [-0.66, -1.5, 0.2]], 0.1, MU.rod, { steps: 6, seg: 9 });
    f.toward([-0.66, -1.5, 0.2], [-0.5, -1.3, 0.14]).lathe([0, 0, 0], [[0, 0], [0.1, 0]], MU.rod, { seg: 9 });
    severed(f, [[0.26, -0.3, 0.5], [0.4, -0.7, 0.78], [0.42, -1.2, 0.8], [0.3, -1.62, 0.66]], 0.15, true);
    severed(f, [[0.1, -0.2, -0.5], [0.12, -0.6, -0.8], [0.2, -1.1, -0.74]], 0.11, false);
  }),
});

/** 토시가 벗겨진 아래팔. 뼈와 피스톤과 손목 고리만으로 자루를 쥐고 버틴다. */
export const bareFore = (): { foreL: Sink } => ({
  foreL: carve((f) => {
    ulna(f);
    gearShard(f, [0, 0, 0], [0, -90, 0], { R: 1.18, r: 0.6, thick: 0.4, count: 11, from: -142, to: -78, tall: 0.26 });
    stump(f, [0, -2.62, 0], [0, 0, 0], [30, 150], 0.96, 0.66);
    stump(f, [0, -0.92, 0], [180, 0, 0], [40, 104], 0.78, 0.5, 1);
    severed(f, [[-0.1, -0.7, 0.62], [-0.16, -1.1, 0.92], [0, -1.6, 1.0]], 0.13, true);
  }),
});

/** 어깨 갑옷이 뜯긴 자리. 굴대를 문 통과 방패의 테 한 토막, 부러진 활대만 남았다. */
export const bareShoulder = (): { pauldronL: Sink } => ({
  pauldronL: carve((f) => {
    socket(f);
    // 방패의 테가 한 토막만 걸려 있다
    gearShard(f.sub([0.86, -0.12, 0.3], [-12, 60, 0]), [0, 0, 0], [0, 0, 0], { R: 1.7, r: 1.0, thick: 0.4, count: 14, from: -46, to: 34, tall: 0.32, lost: [1], paint: MU.hull });
    // 판을 받치던 활대 셋. 높이가 다르게 비틀려 끊겼다
    for (const [z, k, long] of [[0.78, 0.94, 3], [0.02, 1.08, 4], [-0.76, 0.96, 2]] as const) {
      const path: Vec3[] = [[-0.6, 0.62 * k, z * 0.86], [0.06, 1.12 * k, z], [0.8, 1.1 * k, z * 1.12], [1.36, 0.7 * k, z * 1.3]];
      const outs: Vec3[] = [[-0.6, 1, 0], [-0.1, 1, 0], [0.5, 1, 0], [0.8, 0.8, 0]];
      forge(f, path.slice(0, long), ([[0.42, 0.3], [0.46, 0.34], [0.42, 0.3], [0.34, 0.26]] as [number, number][]).slice(0, long), MU.bone, (i) => outs[i]!, { side: 0.3 });
      const [p, q] = [path[long - 2]!, path[long - 1]!];
      snag(f.toward(q, [q[0] * 2 - p[0], q[1] * 2 - p[1], q[2] * 2 - p[2]]), 0.19, 0.3, long === 4, 1);
    }
    severed(f, [[-0.1, 0.1, 0.62], [0.3, -0.3, 0.98], [0.5, -0.86, 0.9]], 0.12, false);
  }),
});

/** 굴뚝이 부러진 밑동. 뒤로 넘어가며 뜯겨서 앞의 벽이 높게 남았다. */
export const bareBack = (): { wingL: Sink } => ({
  wingL: carve((f) => {
    const g = f.sub([0.24, 0, -0.66]);
    seat(g);
    flue(g, [[0.26, 0.92], [1.0, 0.88], [1.8, 0.96]], MU.hull, {
      n: 10, hi: torn(1, [0, 0.74], [0.045, 0.7], [0.05, 0.84], [0.145, 0.8], [0.15, 0.6], [0.245, 0.54], [0.25, 0.3], [0.345, 0.36], [0.35, 0.06], [0.445, 0.1], [0.45, 0], [0.545, 0.05], [0.55, 0.26], [0.645, 0.2], [0.65, 0.42], [0.745, 0.5], [0.75, 0.66], [0.845, 0.6], [0.85, 0.78], [0.945, 0.82], [0.95, 0.72], [1, 0.74]), hem: { width: [0, 0, 0, 0.09], height: 0.012, paint: MU.hot },
    });
    g.lathe([0, 0, 0], [[0.62, 0.36], [0.36, 0.42], [0, 0.44]], MU.fire, { seg: 18, paints: { 0: MU.pit } });
    // 포를 문 멍에는 뿌리만 남았다
    bone(f, [[0.5, 0.9, -0.56], [0.98, 1.0, -0.4]], [[0.34, 0.24], [0.36, 0.26]], MU.frame, [0, 0, 1], { pow: 4, n: 8 });
    snag(f.toward([0.96, 1.0, -0.4], [1.3, 1.1, -0.3]), 0.17, 0.3, false, 1);
    severed(f, [[-0.4, 0.2, -0.2], [-0.72, 0.7, -0.36], [-0.86, 1.3, -0.5]], 0.12, true);
  }),
});

/** 등짐이 뜯긴 자리. 화로를 붙들던 가로대와 굴뚝을 받치는 테만 남고, 증기관들이 뒤로 터져 나왔다. */
export function bareJets(): { pack: Sink } {
  const s = new Sink();
  for (const side of ['L', 'R'] as const) onSide(s, side, (f) => {
    straps(f);
    // 화로를 안던 톱니 테. 반만 남아 아래로 처졌다
    gearShard(f, [1.86, 0.62, -0.96], [-90, 0, 0], { R: 1.16, r: 0.8, thick: 0.26, count: 15, from: side === 'L' ? 84 : 120, to: 306, tall: 0.18, lost: [2, 5], paint: MU.under });
    gearShard(f, [1.84, -0.36, -0.86], [-84, 0, 8], { R: 1.02, r: 0.78, thick: 0.22, count: 15, from: 150, to: 330, tall: 0.14, lost: [3], paint: MU.hull });
    for (const [x, z] of [[1.06, -0.62], [2.5, -0.5], [2.68, -1.2]] as const) f.toward([x * 0.98 + 0.02, -0.38, z + 0.06], [x, 0.66, z]).lathe([0, 0, 0], [[0, 0], [0.1, 0], [0.1, 1.04]], MU.rod, { seg: 9 });
    // 굴뚝이 앉는 테. 굴뚝의 기운 각도를 따른다
    const w = f.sub(FOE_BODY.wing, [-18, 0, -9]);
    gearShard(w, [0.24, -0.28, -0.66], [-90, 0, 0], { R: 1.14, r: 0.66, thick: 0.26, count: 16, from: 40, to: 330, tall: 0.16, lost: [2, 3, 9], paint: MU.under });
    bone(f, [[0.5, 0.98, -0.3], [0.86, 1.1, -0.7], [1.1, 1.12, -1.1]], [[0.4, 0.36], [0.36, 0.32], [0.44, 0.34]], MU.iron, [0, 1, 0], { pow: 4 });
    // 증기를 모으던 통이 갈비에 매달려 있다
    f.lathe([1.84, 0.3, -0.4], [[0, -0.74], [0.24, -0.74], [0.32, -0.62], [0.32, 0.62], [0.24, 0.74], [0, 0.74]], MU.iron, { rot: [0, 0, 90], seg: 18, paints: { 1: MU.rim, 3: MU.rim } });
    bolts(f.sub([2.58, 0.3, -0.4], [0, 0, -90]), [0, 0, 0], 0.17, 5, 0.05, MU.rim);
    if (side === 'L') {
      severed(f, [[1.5, 0.34, -0.6], [1.5, 0.1, -1.2], [1.34, 0.24, -1.8], [1.0, 0.7, -2.2]], 0.24, true);
      severed(f, [[2.16, 0.24, -0.6], [2.3, -0.2, -1.1], [2.5, -0.8, -1.4]], 0.17, false);
    } else {
      severed(f, [[1.5, 0.24, -0.6], [1.54, -0.2, -1.2], [1.46, -0.8, -1.7]], 0.24, false);
      severed(f, [[2.16, 0.34, -0.6], [2.3, 0.3, -1.2], [2.6, 0.6, -1.66]], 0.17, true);
    }
  });
  return { pack: s };
}

/** 겉판이 벗겨진 정강이. 뼈와 피스톤이 그대로 드러나고, 성벽은 뿌리만 둘렀다. */
export const bareLeg = (): { shinL: Sink } => ({
  shinL: carve((f) => {
    shank(f);
    // 기댈 성벽이 없으니 안쪽이 굴대의 통까지 내려와 문다
    gearShard(f, [0, -0.02, 0.02], [0, -90, 0], { R: 1.42, r: 0.5, thick: 0.62, count: 13, from: 6, to: 66, tall: 0.32, lost: [0], paint: MU.hull });
    // 성벽을 물던 톱니 테와 까치발
    gearShard(f, [0, -2.96, -0.1], [-90, 0, 0], { R: 1.44, r: 0.98, thick: 0.34, count: 16, from: -122, to: 250, tall: 0.24, lost: [3, 4, 11, 12], paint: MU.under });
    for (const a of [40, 140, 218, 320]) bone(f, [[0.3 * Math.sin(a * DEG), -2.98, 0.3 * Math.cos(a * DEG) - 0.1], [1.14 * Math.sin(a * DEG), -2.98, 1.14 * Math.cos(a * DEG) - 0.1]], [[0.4, 0.28], [0.34, 0.24]], MU.frame, [0, 1, 0], { pow: 4, n: 8 });
    for (const x of [-1, 1]) {
      bone(f, [[x * 0.2, -1.5, -0.1], [x * 0.66, -1.48, 0.1], [x * 0.9, -1.46, 0.34]], [[0.34, 0.3], [0.3, 0.26], [0.34, 0.28]], MU.frame, [0, 1, 0], { pow: 4, n: 8 });
      snag(f.toward([x * 0.88, -1.46, 0.32], [x * 1.1, -1.4, 0.7]), 0.17, 0.3, x > 0, 1);
    }
    // 밑단의 뿌리. 비스듬히 뜯겨 한쪽이 높다
    f.shell({
      thick: 0.24, paint: MU.under, back: MU.pit, bevel: 0.05, bend: 10, plain: true,
      stations: [{ y: -3.72, ring: rampart(1.36, 1.34, 0.12) }, { y: -3.2, ring: rampart(1.24, 1.28, 0.06) }, { y: -2.3, ring: rampart(1.12, 1.26, 0.04) }],
      hi: torn(1, [0, 0.66], [0.08, 0.72], [0.14, 0.5], [0.24, 0.62], [0.3, 0.8], [0.4, 0.6], [0.46, 0.68], [0.54, 0.34], [0.62, 0.42], [0.7, 0], [0.76, 0.12], [0.86, 0.06], [0.93, 0.34], [1, 0.26]), hem: { width: [0, 0, 0, 0.09], height: 0.012, paint: MU.hot },
    });
    severed(f, [[0.16, -0.7, 0.5], [0.24, -1.1, 0.86], [0.1, -1.6, 0.98]], 0.16, true);
  }),
});

/** 심장이 뽑힌 뒤. 움킬 것을 잃은 쇠발톱이 사슬에 기울어 매달렸고, 굵은 핏줄 둘이 끊겨 늘어졌다. */
export const bareCore = (): { core: Sink } => ({
  core: carve((f) => {
    const g = f.sub([-0.1, 0.1, 0.5], [12, 0, 24]);
    crown(g);
    for (const [a, short, wide] of [[50, false, 1.06], [118, true, 1.12], [-150, false, 0.96], [-78, false, 1.16], [-14, true, 1]] as const) claw(g, a, short, wide);
    // 발톱에 걸려 남은 살 조각. 찢긴 자리가 아직 탄다
    const rag = lump(g.sub([0.02, 0.62, -0.1], [0, 0, 8]), [[-0.62, 0.1, 0.12, 0.1, 0.1], [-0.4, 0.3, 0.34, 0.06, 0.04], [-0.02, 0.52, 0.5, 0, 0], [0.3, 0.34, 0.34, 0, 0]], MU.clot);
    crack(f, rag, [[0.44, 0.9], [0.5, 0.6], [0.56, 0.3], [0.6, 0.08]], 0.08);
    crack(f, rag, [[0.5, 0.6], [0.42, 0.46], [0.4, 0.3]], 0.05);
    for (const [x, end] of [[0.5, [0.44, 1.5, 1.0]], [-0.5, [-0.8, 1.54, 0.84]]] as const) severed(f, [[x, 2.5, 0.52], [x * 1.3, 2.16, 0.74], [x * 1.2, 1.8, 0.86], end], 0.2, x > 0);
    chain(f, [g.at([-1.02, 0.7, 0.2]), [-1.5, 1.3, 0.64], [-1.8, 2.0, 0.6]], 0.32, 0.05, MU.iron);
    chain(f, [g.at([1.0, 0.66, 0.3]), [1.6, 1.4, 0.3], [2.0, 2.1, 0.1]], 0.32, 0.05, MU.iron);
    chain(f, [g.at([0, 1.2, 0]), [-0.2, 1.9, 0.66], [0, 2.44, 0.6]], 0.36, 0.06, MU.rim);
  }),
});
