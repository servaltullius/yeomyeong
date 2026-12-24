// 잔광에게서 부품이 뜯긴 자리. 원래 덩어리가 떨어져 나가면 그 뼈에 이것이 드러난다.
// 관절과 이음의 자리는 원래 덩어리와 같다. 잎날은 뿌리만 찢겨 남고, 속의 검은 쇠와 묵은 구리와 끊긴 관이 보인다.
import { arc, oval, type Knot, type Shell } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { comb } from './afterDrive';
import { CHIME, COPPER, curl, flange, hexes, hinge, leaf, piston, tine, type LeafSpec, type Vein } from './afterKit';
import { sym } from './plates';
import { BR, DEG, Frame } from './brass';
import { BELL, BOW, calfSkin, calfVeins, FORE_LEAF, FORE_SKIN, foreBone, shards, SHIN_SKIN, shinBone, shinVeins, type Prong } from './lineAfter';
import { AFTER as A } from './paints';
import { cheek } from './works';

/** 막 끊긴 쇠. 가둔 불의 보랏빛이 남았지만 등불처럼 켜져 있지는 않다. */
const DYING: Paint = { color: 0x5b3bb0, metal: 0.2, rough: 0.5, glow: 1 };

/** 찢긴 가장자리. 단면을 따라 간 몫마다 남은 정도다. */
const JAG: readonly Knot[] = [[0, 0.7, 1], [0.16, 0.96, 1], [0.27, 0.66, 1], [0.44, 0.9, 1], [0.55, 0.52, 1], [0.72, 0.84, 1], [0.84, 0.58, 1], [1, 0.76, 1]];

/** 찢겨서 처음이나 끝만 남은 잎날. keep이 양수면 앞쪽을, 음수면 뒤쪽을 그만큼 남긴다. */
function torn(f: Frame, veins: readonly Vein[], spec: LeafSpec, keep: number): Shell {
  const cut = JAG.map(([s, k]): Knot => [s, keep > 0 ? k * keep : 1 + k * keep, 1]);
  const { hem = 0.07 } = spec;
  const h = hem as number;
  return leaf(f, veins, { ...spec, hem: keep > 0 ? [h, h, h, 0] : [h, h, 0, h], ...(keep > 0 ? { hi: cut } : { lo: cut }) });
}

/** 끊긴 관. 마지막 점에서 벽이 갈라져 꽃받침처럼 벌어졌다. hot이면 목구멍이 덜 식었다. */
function severed(f: Frame, path: readonly Vec3[], r: number, { paint = BR.iron, hot = false }: { paint?: Paint; hot?: boolean } = {}): void {
  f.tube(path, r, paint, { steps: path.length * 2, seg: 8 });
  const [a, b] = [path.at(-2)!, path.at(-1)!];
  const g = f.toward(b, [2 * b[0] - a[0], 2 * b[1] - a[1], 2 * b[2] - a[2]]);
  g.shell({
    closed: true, plain: true, thick: r * 0.16, paint, back: COPPER, bend: 26, bevel: 0.008, stations: [{ y: -r * 1.2, ring: oval(r * 1.03, r * 1.03, 2, 8) }, { y: 0, ring: oval(r * 1.16, r * 1.16, 2, 8) }, { y: r * 1.3, ring: oval(r * 1.8, r * 1.8, 2, 8) }],
    hi: [[0, 0.98, 1], [0.12, 0.6, 1], [0.28, 0.9, 1], [0.42, 0.55, 1], [0.6, 1, 1], [0.74, 0.62, 1], [0.88, 0.86, 1], [1, 0.98, 1]],
  });
  g.lathe([0, -r * 0.4, 0], [[r * 1.04, 0], [0, 0]], hot ? DYING : BR.dark, { seg: 8 });
}

/** 비스듬히 부러진 굴대. a에서 b까지 남았고, 끊긴 면에 결정이 섰다. */
function snapped(f: Frame, a: Vec3, b: Vec3, r: number, paint: Paint): void {
  const h = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const g = f.toward(a, b);
  g.shell({ closed: true, plain: true, paint, bend: 26, bevel: 0.015, caps: [true, DYING], stations: [{ y: 0, ring: oval(r, r, 2, 8) }, { at: [0, h, 0], rot: [24, 0, 0], ring: oval(r, r * 1.1, 2, 8) }] });
  shards(g, [0, h, 0, r * 0.8, r * 0.8]);
}

/** 막대의 길을 부러진 데까지만 그린다. */
function broken(f: Frame, path: Prong, paint: Paint, face: Vec3): void {
  tine(f, path.map(([x, y, z, w, d]) => ({ at: [x, y, z] as Vec3, w, d })), paint, { face, caps: [true, BR.iron] });
}

/** 팔꿈치에서 통째로 뽑힌 자리. 위팔이 문 관절과 부러진 굴대만 남고, 관과 현이 늘어진다. */
export function bareArm(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  hinge(f, [0, 0, 0], 0.44, 1.1);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.03, stations: [{ y: -0.62, ring: oval(0.3, 0.27, 2.6) }, { y: -0.3, ring: oval(0.38, 0.34, 2.8) }] });
  snapped(f, [0, -0.56, 0], [0.05, -1.02, 0.03], 0.17, BR.iron);
  // 팔꿈치에 걸린 잎의 뿌리와 활의 갈래
  torn(f, FORE_LEAF.slice(2), FORE_SKIN, -0.42);
  cheek(f, [-0.1, -0.02, -0.1], 0.3, 0.8, 0.16, CHIME, { rot: [90, 0, 0], foot: 0.7, holes: false });
  severed(f, [[-0.24, -0.3, 0.12], [-0.4, -0.72, 0.08], [-0.34, -1.12, 0.26]], 0.07, { hot: true });
  severed(f, [[0.16, -0.36, -0.24], [0.26, -0.76, -0.4], [0.2, -1.2, -0.32]], 0.1);
  curl(f, [[0.02, -0.4, -0.3], [0.04, -1.0, -0.4], [0.16, -1.4, -0.2], [0.34, -1.5, 0.06]]);
  curl(f, [[-0.06, -0.4, -0.3], [-0.1, -0.9, -0.52], [-0.28, -1.1, -0.66]]);
  return { foreL: s };
}

/** 겉이 벗겨진 아래팔. 가는 팔뼈와 울림판만 남고, 활은 가운데가 끊겨 양 끝만 붙었다. */
export function bareFore(): { foreL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  foreBone(f);
  piston(f, [0.06, -0.5, -0.28], [0.1, -2.6, -0.3], 0.09);
  // 활의 두 끝
  const low = BOW.slice(0, 3);
  broken(f, low, COPPER, [0, 0, -1]);
  shards(f, low.at(-1)!);
  const high = [[0.23, -0.6, -1.46, 0.16, 0.25], ...BOW.slice(4, 6)] as Prong;
  broken(f, [...high].reverse(), COPPER, [0, 0, -1]);
  // 잎은 손목과 팔꿈치에 조각만 걸렸다
  torn(f, FORE_LEAF.slice(0, 4), FORE_SKIN, 0.36);
  torn(f, FORE_LEAF.slice(2), FORE_SKIN, -0.4);
  // 끊긴 현
  for (const [y, k] of [[-2.2, 1], [-1.7, -0.6], [-0.9, 0.8]] as const) curl(f, [[0.04, y, -0.24], [0.06, y + 0.12, -0.56], [0.06 + 0.2 * k, y + 0.02, -0.78], [0.06 + 0.34 * k, y - 0.24, -0.7]], 0.02);
  severed(f, [[-0.12, -0.5, 0.26], [-0.16, -0.9, 0.42], [-0.12, -1.24, 0.62]], 0.07, { hot: true });
  return { foreL: s };
}

/** 어깨 종이 뜯긴 자리. 이음 고리에서 나온 굽은 살 셋과 종머리의 고리, 뒤에 매달린 벽 한 조각만 남았다. */
export function bareShoulder(): { pauldronL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  flange(f, [-0.8, -0.3, 0], [0, 0, 90], 0.64, { bore: 0.3 });
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 18, bevel: 0.03, at: [-0.7, -0.3, 0], rot: [0, 0, -72], stations: [{ y: 0, ring: oval(0.36, 0.4, 2.6) }, { y: 0.4, ring: oval(0.24, 0.3, 2.6) }] });
  // 종머리를 이던 살. 뒤의 것은 온전하고 앞의 둘은 부러졌다
  const b = f.sub([0.55, -0.05, 0], [0, 0, 14]);
  const stave = (turn: number, far: number): void => {
    const path = ([[-1.0, 0.1, 0, 0.1, 0.15], [-0.86, 0.6, 0, 0.09, 0.14], [-0.44, 0.88, 0, 0.09, 0.13], [0.1, 0.94, 0, 0.08, 0.12], [0.62, 0.8, 0, 0.07, 0.11], [1.0, 0.4, 0, 0.06, 0.1]] as Prong).slice(0, far);
    const g = b.sub([0, 0, 0], [0, turn, 0]);
    broken(g, path, turn ? BR.iron : COPPER, [0, 0, 1]);
    if (far < 6) shards(g, path.at(-1)!);
  };
  stave(0, 6);
  stave(38, 3);
  stave(-46, 4);
  b.lathe([0.1, 0.98, 0], [[0.14, -0.02], [0.24, -0.04], [0.32, 0], [0.3, 0.08], [0.14, 0.06]], COPPER, { seg: 14 });
  hexes(b.sub([0.1, 1.0, 0]), 0.06, 0.22, 4, 0.05, A.silver);
  // 뒤에 매달린 종의 벽
  const wall = BELL.slice(0, 6).map(([r, y]) => ({ y, ring: arc(128, 252, r, r * 1.02, { n: 7 }) }));
  b.shell({
    plain: true, thick: 0.13, paint: A.silver, back: BR.dark, bend: 12, bevel: 0.03, stations: wall, hem: { width: [0, 0, 0.1, 0], height: 0.05, paint: COPPER },
    hi: [[0, 0.34, 1], [0.14, 0.62, 1], [0.24, 0.5, 1], [0.42, 0.96, 1], [0.6, 0.98, 1], [0.7, 0.66, 1], [0.86, 0.76, 1], [1, 0.3, 1]],
  });
  // 뒤의 부러진 살에서 나와 벽을 붙든 가지와, 울림구멍으로 증기를 보내던 관
  broken(b, [[-0.64, 0.3, -0.68, 0.08, 0.1], [-0.3, 0.32, -0.94, 0.08, 0.1], [0, 0.44, -1.12, 0.08, 0.1], [0.2, 0.34, -1.2, 0.07, 0.09]], COPPER, [0, 1, 0]);
  severed(f, [[-0.6, 0.0, 0.3], [-0.3, 0.24, 0.72], [0.1, 0.3, 1.06]], 0.13, { hot: true });
  severed(f, [[-0.5, -0.1, -0.3], [-0.3, 0.3, -0.6], [0.0, 0.62, -0.6]], 0.1);
  return { pauldronL: s };
}

/** 소리굽쇠가 부러진 밑동. 자루를 문 잎은 찢겼고, 두 갈래는 갈라지자마자 끊겼다. */
export function bareBack(): { wingL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 16, bevel: 0.03, stations: [{ at: [0, -0.1, 0], ring: oval(0.34, 0.34, 2.4) }, { at: [0.06, 0.5, 0], ring: oval(0.22, 0.24, 2.4) }, { at: [0.16, 1.2, 0], ring: oval(0.26, 0.3, 2.6) }] });
  const stub: Prong = [[-0.3, 1.86, 0, 0.21, 0.31], [-0.22, 1.5, 0, 0.23, 0.33], [0.17, 1.16, 0.02, 0.27, 0.35], [0.56, 1.5, 0, 0.23, 0.33], [0.74, 2.1, -0.04, 0.21, 0.31], [0.8, 2.7, -0.1, 0.19, 0.28]];
  tine(f, stub.map(([x, y, z, w, d]) => ({ at: [x, y, z] as Vec3, w, d })), A.silver, { lining: COPPER, caps: [BR.iron, BR.iron] });
  for (const end of [stub[0]!, stub.at(-1)!]) shards(f, end);
  for (const side of [1, -1]) torn(f, [
    { at: [0.02, -0.2, side * 0.3], w: 0.08, d: 0.06 }, { at: [0.08, 0.36, side * 0.34], w: 0.32, d: 0.2, k: 0.08 }, { at: [0.16, 1.1, side * 0.42], w: 0.46, d: 0.26, k: 0.1 }, { at: [0.18, 1.8, side * 0.42], w: 0.24, d: 0.14, k: 0.05 },
  ], { paint: A.indigo, trim: COPPER, face: [0, 0, side], wrap: 76, thick: 0.09, hem: 0.055 }, side > 0 ? 0.6 : 0.78);
  // 나팔로 가던 관
  severed(f, [[0.3, 0.8, -0.3], [0.5, 1.3, -0.6], [0.6, 1.86, -0.84]], 0.17, { hot: true });
  curl(f, [[0.06, 1.5, 0], [0.1, 2.2, 0.1], [0.3, 2.6, 0.36], [0.2, 2.5, 0.7]]);
  curl(f, [[0.28, 1.5, 0], [0.24, 1.96, 0.14], [0.02, 2.1, 0.4]]);
  return { wingL: s };
}

/** 등짐이 뜯긴 자리. 굽쇠를 문 받침과 가슴에 박힌 두 기둥만 서 있고, 나팔로 가던 배관이 뒤로 벌어졌다. */
export function bareJets(): { pack: Sink; tailL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  sym(s, (k) => {
    // 가슴에 박힌 굽은 기둥
    broken(k, [[0.3, -1.16, 0.02, 0.08, 0.12], [0.42, -0.4, -0.1, 0.1, 0.14], [0.46, 0.4, -0.12, 0.1, 0.14], [0.3, 1.14, 0.02, 0.08, 0.12]], BR.iron, [0, 0, 1]);
    // 굽쇠를 문 받침
    k.sub([0.95, 0.75, -0.55], [-30, 0, -26]).lathe([0, -0.3, 0], [[0.3, 0], [0.48, 0.03], [0.5, 0.1], [0.44, 0.16], [0.4, 0.16], [0.4, 0.24], [0.44, 0.28], [0.3, 0.3]], BR.iron, { seg: 18, paints: { 1: COPPER, 4: BR.dark, 5: COPPER } });
    k.shell({ closed: true, plain: true, paint: BR.iron, bend: 18, bevel: 0.03, stations: [{ at: [0.4, 0.3, -0.04], rot: [-30, 0, -40], ring: oval(0.24, 0.22) }, { at: [0.88, 0.62, -0.46], rot: [-30, 0, -26], ring: oval(0.34, 0.32) }] });
    piston(k, [0.4, -0.66, -0.12], [0.84, 0.44, -0.46], 0.08);
    // 꼬리의 경첩이 물리는 귀
    for (const dx of [-0.24, 0.24]) cheek(k, [1.14 + dx, -0.56, -0.66], 0.15, 0.6, 0.1, CHIME, { rot: [-104, 0, 0], foot: 1.4, holes: false });
  });
  f.shell({ closed: true, plain: true, paint: COPPER, bend: 20, bevel: 0.03, rot: [0, 0, 90], at: [0, -0.62, -0.06], stations: [{ y: -0.92, ring: oval(0.12, 0.15, 3) }, { y: 0.92, ring: oval(0.12, 0.15, 3) }] });
  // 불을 나누던 통의 바닥
  f.sub([0, -0.02, -0.1], [-90, 0, 0]).lathe([0, 0, 0], [[0, -0.16], [0.4, -0.16], [0.4, 0.16], [0.34, 0.22], [0.3, 0.02], [0, 0.02]], BR.iron, { seg: 16, paints: { 2: COPPER, 3: BR.dark, 4: BR.dark } });
  severed(f, [[0.2, -0.1, -0.2], [0.42, -0.3, -0.56], [0.62, -0.5, -0.96]], 0.21, { hot: true });
  severed(f, [[-0.2, -0.14, -0.2], [-0.4, -0.5, -0.5], [-0.46, -0.96, -0.8]], 0.21);
  // 등줄기의 잎은 위쪽 뿌리만 남았다. 두 기둥을 이은 가로대가 그것을 받친다
  f.tube([[-0.34, 1.0, -0.02], [0.34, 1.0, -0.02]], 0.1, COPPER, { steps: 1, seg: 8 });
  broken(f, [[0, 0.98, -0.06, 0.1, 0.07], [0, 1.36, -0.3, 0.08, 0.06], [0, 1.72, -0.34, 0.05, 0.05]], BR.iron, [0, 0, 1]);
  torn(f, [{ at: [0, 0.16, -0.7], w: 0.44, d: 0.38, k: 0.16 }, { at: [0, 1.0, -0.62], w: 0.42, d: 0.36, k: 0.14 }, { at: [0, 1.66, -0.4], w: 0.18, d: 0.16, k: 0.05 }, { at: [0, 2.02, -0.26], w: 0.02, d: 0.03 }], { paint: A.silver, trim: COPPER, face: [0, 0.1, -1], wrap: 84, thick: 0.11, hem: 0.07 }, -0.62);
  curl(f, [[0.1, 0.5, -0.24], [0.3, 0.9, -0.7], [0.1, 1.0, -1.0], [-0.1, 0.8, -1.0]], 0.035, BR.iron);

  // 꼬리: 경첩과 부러진 살 둘
  const t = new Sink();
  const g = new Frame(t, [0, 0, 0]);
  g.lathe([0, 0, -0.06], [[0, -0.16], [0.24, -0.16], [0.36, -0.1], [0.36, 0.1], [0.24, 0.16], [0, 0.16]], COPPER, { rot: [90, 0, 0], seg: 18, paints: { 1: A.silver, 3: A.silver } });
  for (const [a, long] of [[4, 1.5], [30, 0.9]] as const) snapped(g, [Math.sin(a * DEG) * 0.3, -Math.cos(a * DEG) * 0.3, -0.06], [Math.sin(a * DEG) * long, -Math.cos(a * DEG) * long, -0.16], 0.06, COPPER);
  return { pack: s, tailL: t };
}

/** 겉이 벗겨진 정강이. 가는 정강뼈와 앞뒤의 통만 서 있고, 잎날은 무릎과 발등에 조각만 걸렸다. */
export function bareLeg(): { shinL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  shinBone(f);
  for (const x of [1, -1]) flange(f, [x * 0.94, 0, 0], [0, 0, x * -90], 0.62, { bore: 0.26 });
  // 앞의 통이 정강이를 곧게 버틴다
  piston(f, [0, -0.7, 0.5], [0, -3.5, 0.7], 0.14, 0.5);
  f.shell({ closed: true, plain: true, paint: COPPER, bend: 20, bevel: 0.03, stations: [{ y: -0.92, ring: oval(0.5, 0.56, 2.6) }, { y: -0.78, ring: oval(0.5, 0.56, 2.6) }] });
  torn(f, shinVeins().slice(4), SHIN_SKIN, -0.72);
  torn(f, shinVeins().slice(0, 5), SHIN_SKIN, 0.6);
  torn(f, shinVeins(0.13, 0.17).slice(3, 7), { ...SHIN_SKIN, trim: undefined, paint: A.indigo, thick: 0.08, bend: 16 }, -0.8);
  // 종아리의 잎은 바깥 것만 반쯤 남았다
  torn(f, calfVeins(1).slice(2), calfSkin(1), -0.62);
  torn(f, calfVeins(-1).slice(0, 4), calfSkin(-1), 0.4);
  // 발목에 남은 조각을 정강뼈에 문 못
  f.tube([[-0.12, -3.72, -0.12], [-0.42, -3.62, -0.46]], 0.06, COPPER, { steps: 1, seg: 6 });
  // 나팔로 가던 관
  severed(f, [[0.26, -0.7, -0.36], [0.36, -1.3, -0.74], [0.5, -1.86, -1.0]], 0.15, { hot: true });
  severed(f, [[-0.26, -0.7, -0.36], [-0.34, -1.2, -0.72], [-0.5, -1.6, -0.96]], 0.11);
  severed(f, [[0.2, -3.9, -0.3], [0.36, -3.6, -0.66], [0.44, -3.2, -0.9]], 0.14);
  curl(f, [[0.14, -1.2, 0.5], [0.3, -1.9, 0.72], [0.56, -2.1, 0.6], [0.6, -1.9, 0.4]], 0.03);
  return { shinL: s };
}

/** 가둔 불이 뽑힌 가슴. 벌집은 가장자리 칸만 이가 빠진 채 둘러섰고, 빈 속에 끊긴 관이 남았다. */
export function bareCore(): { core: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 1.02, 0.86], [-4, 0, 0]);
  f.lathe([0, 0, 0], [[0.8, -0.26], [1.16, -0.14], [1.2, 0], [1.12, 0.06], [0.7, 0.06], [0.62, -0.1], [0, -0.14]], A.deep, { rot: [90, 0, 0], seg: 24, paints: { 1: COPPER, 2: COPPER, 3: BR.dark, 4: COPPER, 5: BR.dark } });
  comb(f, [0, 0, 0.1], 0.235, true);
  severed(f, [[0.12, 0.14, -0.1], [0.16, 0.16, 0.16], [0.28, 0.24, 0.4]], 0.11, { hot: true });
  severed(f, [[-0.16, -0.06, -0.1], [-0.16, -0.12, 0.12], [-0.28, -0.28, 0.32]], 0.09, { paint: COPPER });
  severed(f, [[0.1, -0.24, -0.1], [0.1, -0.26, 0.06], [0.14, -0.38, 0.22]], 0.07);
  curl(f, [[-0.1, 0.26, -0.06], [-0.2, 0.4, 0.3], [0.06, 0.3, 0.54], [0.12, 0, 0.5]], 0.035, BR.iron);
  return { core: s };
}
