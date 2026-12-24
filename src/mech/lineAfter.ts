// 잔광 계열의 부품. 어깨는 종, 아래팔은 하프의 활, 정강이는 잎날, 등은 소리굽쇠, 칼은 두 갈래로 떤다.
import { oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { COPPER, curl, flange, hinge, horn, leaf, peg, piston, reed, tine, wire, type Vein } from './afterKit';
import { BR, Frame } from './brass';
import { AFTER as A, COAL } from './paints';
import { bolt } from './works';

/** 종의 벽. [반지름, 높이, 바깥 등줄기가 솟은 높이]를 입술에서 어깨로 적는다. */
export const BELL: readonly (readonly [number, number, number])[] = [[1.78, -1.86, 0.12], [1.53, -1.6, 0.1], [1.3, -1.14, 0.08], [1.19, -0.6, 0.07], [1.18, 0, 0.06], [1.12, 0.4, 0.05], [0.88, 0.8, 0.02], [0.44, 1.03, 0], [0.1, 1.1, 0]];
/** 종의 단면. 바깥(+x)에 등줄기 하나가 선다. */
const round = (r: number, keel: number): Knot[] => oval(r, r * 1.02).map((k, i): Knot => (i === 9 ? [r + keel, 0, 0.035] : k));
/** 입술의 선. 몸 쪽은 들리고 바깥은 꽃잎처럼 뾰족하게 처진다. */
const LIP: readonly Knot[] = [[0, 0.075], [0.25, 0.12], [0.5, 0.075], [0.65, 0.05], [0.75, 0, 1], [0.85, 0.05], [1, 0.075]];

/** 어깨를 덮은 종 하나. 구리 갈고리 넷이 머리를 물고, 바깥 갈고리에서 선 등줄기가 뾰족한 입술까지 흐른다. 갈고리 밑의 울림구멍으로 옆과 앞뒤로 튄다. cracked면 금이 가 빛이 샌다. */
export function afterPauldron(cracked = false): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.55, -0.05, 0], [0, 0, 14]);
  const slits = [0.53, 0.75, 0.944].flatMap((c) => [-0.02, 0.02].map((d) => ({ s: [c + d - 0.009, c + d + 0.009] as const, t: [0.49, 0.62] as const, depth: 'open' as const, slope: 0 })));
  const skin = f.shell({
    closed: true, plain: true, thick: 0.13, paint: A.silver, back: BR.dark, bend: 8, bevel: 0.035, marks: slits, lo: LIP, hem: { width: [0, 0, 0.1, 0], height: 0.05, paint: COPPER },
    stations: BELL.map(([r, y, keel]) => ({ y, ring: round(r, keel) })),
  });
  // 틈 뒤의 불빛
  f.shell({ closed: true, plain: true, paint: COAL, bevel: 0.01, bend: 24, caps: [false, false], stations: [{ y: -0.4, ring: oval(1.02, 1.04, 2, 8) }, { y: 0.3, ring: oval(0.98, 1.0, 2, 8) }] });
  // 안쪽의 구리 종. 한 뼘 삐져나온다
  f.shell({ closed: true, plain: true, thick: 0.08, paint: COPPER, back: BR.dark, bend: 13, bevel: 0.03, lo: LIP, stations: [{ y: -2.16, ring: round(1.44, 0.08) }, { y: -1.86, ring: round(1.26, 0.06) }, { y: -1.3, ring: round(1.1, 0.04) }, { y: -0.4, ring: round(1.03, 0.02) }] });
  // 입술 위에 판 홈 하나
  f.ribbon(skin, { path: Array.from({ length: 48 }, (_, i) => [i / 48, 0.155] as const), width: 0.05, height: 0.03, slope: 0.012, paint: A.deep, loop: true });
  // 종머리를 문 갈고리. 끝이 벽에서 들려 그 밑으로 증기가 빠진다
  const talon = (turn: number, long: number, wide: number, up: number): void => void leaf(f.sub([0, 0, 0], [0, turn, 0]), [
    { at: [0, 0.2 - long, 1.24 + up * 0.8], w: 0.015, d: 0.03 }, { at: [0, 0.3 - long * 0.56, 1.14 + up], w: 0.2 * wide, d: 0.17, k: 0.06 }, { at: [0, 0.5, 1.0 + up * 0.62], w: 0.34 * wide, d: 0.24, k: 0.09 },
    { at: [0, 0.88, 0.72 + up * 0.14], w: 0.36 * wide, d: 0.22, k: 0.08 }, { at: [0, 1.08, 0.36], w: 0.26, d: 0.14, k: 0.05 }, { at: [0, 1.13, 0.02], w: 0.14, d: 0.06, k: 0.02 },
  ], { paint: COPPER, trim: A.silver, face: [0, 0.7, 0.7], wrap: 70, thick: 0.08, hem: 0.035, bend: 9 });
  talon(90, 1.18, 1.15, 0.3);
  talon(11, 0.74, 1, 0.22);
  talon(160, 0.74, 1, 0.22);
  talon(-90, 0.24, 0.8, 0.1);
  // 종을 매단 고리
  for (const turn of [0, 90]) f.sub([0, 1.08, 0], [0, turn, 0]).tube([[-0.17, 0, 0], [-0.16, 0.2, 0], [0, 0.31, 0], [0.16, 0.2, 0], [0.17, 0, 0]], 0.055, BR.iron, { steps: 9, seg: 7 });
  // 몸에 물린 이음 고리
  flange(new Frame(s, [0, 0, 0]), [-0.8, -0.3, 0], [0, 0, 90], 0.64, { bore: 0.3 });
  // 입술에서 비스듬히 기어오른 금
  if (cracked) for (const path of [[[0.6, 0.02], [0.606, 0.12], [0.602, 0.2], [0.617, 0.3], [0.614, 0.37], [0.624, 0.45]], [[0.61, 0.255], [0.598, 0.31], [0.6, 0.36]]] as const) f.ribbon(skin, { path, width: 0.024, height: 0.022, paint: BR.vein });
  return s;
}

/** 휜 막대의 길. 자리와 반폭과 반두께다. */
export type Prong = readonly (readonly [number, number, number, number, number])[];

/** 팔뚝을 감싼 얇은 잎의 마디. 손목에서 팔꿈치 위로 오른다. */
export const FORE_LEAF: readonly Vein[] = [
  { at: [0.04, -2.96, 0.1], w: 0.1, d: 0.08, k: 0.02 }, { at: [0.08, -2.5, 0.14], w: 0.26, d: 0.22, k: 0.07 }, { at: [0.12, -1.7, 0.16], w: 0.42, d: 0.34, k: 0.11 },
  { at: [0.12, -0.9, 0.18], w: 0.5, d: 0.4, k: 0.13 }, { at: [0.1, -0.1, 0.28], w: 0.4, d: 0.32, k: 0.1 }, { at: [0.08, 0.62, 0.42], w: 0.03, d: 0.04 },
];
export const FORE_SKIN = { paint: A.silver, trim: COPPER, face: [0.34, 0, 1] as Vec3, wrap: 88, lean: 0.12, thick: 0.09, hem: 0.06 } as const;
/** 하프의 활이 지나는 길. 팔꿈치 쪽이 가장 굵고, 끝은 팔꿈치 위로 솟는다. */
export const BOW: Prong = [
  [0.06, -2.86, -0.24, 0.1, 0.12], [0.1, -2.44, -0.72, 0.12, 0.15], [0.16, -1.76, -1.16, 0.14, 0.19], [0.22, -0.9, -1.44, 0.16, 0.24], [0.28, -0.06, -1.44, 0.17, 0.27], [0.34, 0.66, -1.12, 0.13, 0.2], [0.38, 1.24, -0.64, 0.03, 0.04],
];

/** 겉이 벗겨져도 남는 아래팔의 뼈대. */
export function foreBone(f: Frame): void {
  hinge(f, [0, 0, 0], 0.44, 1.1);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 16, bevel: 0.03, stations: [{ y: -3.0, ring: oval(0.24, 0.22, 2.6) }, { y: -2.5, ring: oval(0.2, 0.2, 2.4) }, { y: -1.2, ring: oval(0.26, 0.24, 2.4) }, { y: -0.3, ring: oval(0.38, 0.34, 2.8) }] });
  // 울림판에 박은 줄받침
  tine(f, [{ at: [0.04, -2.66, -0.22], w: 0.06, d: 0.05 }, { at: [0.04, -1.4, -0.27], w: 0.07, d: 0.06 }, { at: [0.04, -0.3, -0.36], w: 0.08, d: 0.06 }], A.silver, { face: [0, 0, -1], bend: 40 });
  f.tube([[-0.24, -0.34, 0.12], [-0.36, -1.1, 0.04], [-0.26, -2.0, 0.02], [-0.16, -2.7, 0.04]], 0.07, BR.dark, { steps: 8, seg: 7 });
  // 팔꿈치 뒤에서 활을 문 팔
  tine(f, [{ at: [0, 0, -0.16], w: 0.11, d: 0.22 }, { at: [0.12, -0.02, -0.76], w: 0.08, d: 0.13 }, { at: [0.27, -0.04, -1.34], w: 0.1, d: 0.2 }], A.deep, { face: [0, 1, 0] });
}

/** 하프의 활을 진 아래팔. 팔꿈치 뒤에서 손목까지 구리 활 하나가 휘고, 여덟 현이 팔뚝을 울림판 삼아 걸렸다. */
export function afterForeArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  foreBone(f);
  // 바깥 앞을 덮은 잎. 뒤는 비었다
  leaf(f, FORE_LEAF, FORE_SKIN);
  tine(f, BOW.map(([x, y, z, w, d]) => ({ at: [x, y, z] as Vec3, w, d })), COPPER, { face: [0, 0, -1], bend: 11 });
  // 현과 줄감개. 손목으로 갈수록 짧다
  const line = (y: number): Vec3 => {
    const i = Math.max(BOW.findIndex((b) => b[1] > y) - 1, 0);
    const [a, b] = [BOW[i]!, BOW[i + 1]!];
    const u = (y - a[1]) / (b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u];
  };
  for (let i = 0; i < 8; i++) {
    const y = -2.28 + i * 0.3;
    const [x, , z] = line(y);
    wire(f, [x, y, z + 0.1], [0.04, y - 0.34 + i * 0.02, -0.2], 0.022);
    if (i % 2) peg(f, [x + 0.1, y, z], [0, 0, -90], 0.62);
  }
  // 활을 당기는 통
  piston(f, [0.06, -0.5, -0.28], [0.2, -0.5, -1.36], 0.09);
  flange(f, [0.62, 0, 0], [0, 0, -90], 0.5, { bore: 0.2 });
  return s;
}

/** 정강이를 덮는 잎의 마디. more만큼 넓히고 back만큼 물린다. */
export const shinVeins = (more = 0, back = 0): Vein[] => ([
  [-4.58, 1.7, 0.05, 0.04, 0.02, 0], [-4.05, 1.24, 0.34, 0.24, 0.1, 0], [-3.4, 0.8, 0.46, 0.38, 0.14, 0.01], [-2.4, 0.5, 0.72, 0.56, 0.17, 0.02], [-1.35, 0.42, 0.88, 0.68, 0.2, 0.04],
  [-0.4, 0.54, 0.76, 0.6, 0.2, 0.08], [0.4, 0.78, 0.44, 0.38, 0.16, 0.14], [1.12, 1.04, 0.04, 0.05, 0.03, 0.22],
] as const).map(([y, z, w, d, k, x]) => ({ at: [x, y, z - back], w: w + more * Math.min(w * 3, 1), d, k }));
export const SHIN_SKIN = { paint: A.silver, trim: COPPER, wrap: 82, lean: 0.12, thick: 0.12, hem: 0.08, bend: 9 } as const;

/** 종아리의 잎. x가 1이면 바깥쪽이다. */
export const calfVeins = (x: number): Vein[] => [
  { at: [x * 0.3, -4.02, -0.3], w: 0.04, d: 0.05 }, { at: [x * 0.42, -3.4, -0.46], w: 0.2, d: 0.16, k: 0.06 }, { at: [x * 0.58, -2.5, -0.68], w: 0.36, d: 0.26, k: 0.1 },
  { at: [x * 0.66, -1.6, -0.72], w: 0.42, d: 0.3, k: 0.12 }, { at: [x * 0.64, -0.8, -0.54], w: 0.3, d: 0.22, k: 0.08 }, { at: [x * 0.62, -0.1, -0.5], w: 0.03, d: 0.04 },
];
export const calfSkin = (x: number) => ({ paint: A.indigo, trim: COPPER, face: [x * 0.72, 0, -0.7] as Vec3, wrap: 78, thick: 0.09, hem: 0.06 });

/** 겉이 벗겨져도 남는 정강이의 뼈대: 무릎축, 가는 정강뼈, 앞뒤의 통이 물리는 가로대. */
export function shinBone(f: Frame): void {
  hinge(f, [0, 0, 0], 0.54, 1.78, { barrel: 0.56 });
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.04, bend: 16, stations: [{ y: -4.3, ring: oval(0.28, 0.3, 2.6) }, { y: -3.7, ring: oval(0.24, 0.27, 2.4) }, { y: -2.2, ring: oval(0.27, 0.34, 2.4) }, { y: -0.9, ring: oval(0.36, 0.44, 2.8) }, { y: -0.3, ring: oval(0.42, 0.42, 3) }] });
  const bar = (at: Vec3, half: number, r: number): void => void f.lathe(at, [[r * 0.7, -half - 0.06], [r, -half - 0.04], [r, 0.2 - half], [r * 0.7, 0.22 - half], [r * 0.7, half - 0.22], [r, half - 0.2], [r, half + 0.04], [r * 0.7, half + 0.06]], COPPER, { rot: [0, 0, 90], seg: 10 });
  bar([0, -0.95, -0.92], 0.42, 0.13);
  bar([0, -3.55, 0.72], 0.54, 0.11);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 24, bevel: 0.02, at: [0, -0.95, -0.3], rot: [-90, 0, 0], stations: [{ y: 0, ring: oval(0.2, 0.24, 3, 8) }, { y: 0.6, ring: oval(0.12, 0.13, 3, 8) }] });
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 24, bevel: 0.02, at: [0, -3.55, 0.1], rot: [90, 0, 0], stations: [{ y: 0, ring: oval(0.16, 0.2, 3, 8) }, { y: 0.6, ring: oval(0.1, 0.12, 3, 8) }] });
  // 발꿈치로 가는 힘줄
  for (const x of [1, -1]) wire(f, [x * 0.16, -1.1, -0.66], [x * 0.12, -4.2, -0.3], 0.034);
}

/** 앞으로 볼록한 잎날 하나가 무릎 위에서 발등까지 흐르는 정강이. 뒤는 갈라져 관과 막대가 드러난다. */
export function afterShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  shinBone(f);
  const front = leaf(f, shinVeins(), { ...SHIN_SKIN, marks: [{ s: [0.592, 0.622], t: [0.33, 0.64], depth: 'open', slope: 0 }] });
  // 잎맥 옆 틈의 바닥을 흐르는 빛
  f.tube([0.34, 0.42, 0.5, 0.58, 0.63].map((t) => front.stand(0.607, t, -0.085).at), 0.045, BR.vein, { steps: 12, seg: 6 });
  // 한 겹 아래의 어두운 잎. 가장자리를 따라 구리 현 하나가 S자로 흐른다
  const under = leaf(f, shinVeins(0.15, 0.2).slice(0, 7), { paint: A.indigo, wrap: 90, lean: 0.12, thick: 0.08, bend: 13 });
  for (const s of [0.05, 0.95]) f.tube([0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76].map((t) => under.stand(s, t, 0.045).at), 0.034, COPPER, { steps: 16, seg: 6 });
  for (const k of [0.4, 0.44]) bolt(f.onto(front.stand(k, 0.2)), [0, 0, 0], 0.05, COPPER);
  // 종아리: 뒤로 부푼 잎날 한 쌍. 가운데는 비워 속을 보인다
  for (const x of [1, -1]) {
    leaf(f, calfVeins(x), calfSkin(x));
    // 증기를 내려보내는 관. 바깥은 나팔로, 안쪽은 납작한 피리의 입으로 끝난다
    const r = x > 0 ? 0.42 : 0.34;
    f.tube([[x * 0.26, -0.6, -0.36], [x * 0.34, -1.3, -0.78], [x * 0.4, -2.1, -0.94], [x * 0.46, -2.86, -0.92]], r * 0.36, BR.iron, { steps: 9, seg: 9, rib: 0.09 });
    (x > 0 ? horn : reed)(f, [x * 0.46, -3.22, -1.18], [36, 0, 0], r, 0.08);
  }
  for (const x of [1, -1]) flange(f, [x * 0.94, 0, 0], [0, 0, x * -90], 0.62, { bore: 0.26 });
  return s;
}

/** 소리굽쇠의 두 갈래가 지나는 길. 밑동에서 갈라져 뒤로 젖혔다가 앞으로 휘어 오른다. */
const PRONGS = {
  inner: [[-0.42, 2.3, -0.06, 0.2, 0.3], [-0.5, 3.6, -0.18, 0.18, 0.27], [-0.66, 5.4, -0.12, 0.15, 0.23], [-0.98, 7.2, 0.24, 0.12, 0.18], [-1.4, 8.7, 0.8, 0.08, 0.12], [-1.7, 9.4, 1.14, 0.03, 0.04]],
  outer: [[0.76, 2.3, -0.06, 0.2, 0.3], [0.84, 3.6, -0.18, 0.18, 0.27], [0.76, 5.5, -0.12, 0.15, 0.23], [0.48, 7.4, 0.24, 0.12, 0.18], [0.04, 9.1, 0.86, 0.08, 0.12], [-0.28, 9.9, 1.26, 0.03, 0.04]],
} as const;

/** 갈래를 높이 top에서 끊는다. */
function cutProng(prong: Prong, top: number): Prong {
  const i = prong.findIndex((p) => p[1] > top);
  if (i < 0) return prong;
  const [a, b] = [prong[i - 1]!, prong[i]!];
  const u = (top - a[1]) / (b[1] - a[1]);
  return [...prong.slice(0, i), a.map((v, k) => v + (b[k]! - v) * u) as unknown as Prong[number]];
}

/** 부러진 막대의 끝에 드러난 거친 결정. */
export function shards(f: Frame, [x, y, z, w, d]: Prong[number]): void {
  for (const [dx, dz, h, lean, r] of [[0.36, 0.42, 0.52, 7, 0.5], [-0.4, 0.1, 0.34, -11, 0.44], [0.2, -0.36, 0.7, 4, 0.42], [-0.24, -0.62, 0.24, 14, 0.4]] as const) f.lathe([x + dx * w, y - 0.22, z + dz * d], [[w * r, 0], [w * r * 0.86, 0.1 + h * 0.5], [0, 0.18 + h]], A.pale, { rot: [lean, 20 + dx * 90, -lean], seg: 5 });
}

/** 등에 세우는 소리굽쇠. tall은 안쪽과 바깥 갈래가 남은 높이다. */
export function backFork(tall: readonly [number, number] = [99, 99]): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const [inner, outer] = [cutProng(PRONGS.inner, tall[0]), cutProng(PRONGS.outer, tall[1])];
  const whole = tall[0] > 9;
  // 자루
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 16, bevel: 0.03, stations: [{ at: [0, -0.1, 0], ring: oval(0.34, 0.34, 2.4) }, { at: [0.06, 0.5, 0], ring: oval(0.22, 0.24, 2.4) }, { at: [0.16, 1.2, 0], ring: oval(0.26, 0.3, 2.6) }] });
  // 굽쇠 한 몸. 한쪽 끝에서 밑동을 돌아 다른 끝까지 이어지고, 안쪽 면에만 구리가 남았다
  const path = [...[...inner].reverse(), [-0.22, 1.5, 0, 0.23, 0.33], [0.17, 1.16, 0.02, 0.27, 0.35], [0.56, 1.5, 0, 0.23, 0.33], ...outer] as Prong;
  tine(f, path.map(([x, y, z, w, d]) => ({ at: [x, y, z] as Vec3, w, d })), A.steel, { lining: COPPER, bend: 6, ...(whole ? {} : { caps: [BR.iron, BR.iron] as const, torn: [0.42, 0.42] as const }) });
  // 밑동을 앞뒤에서 문 잎
  for (const side of [1, -1]) leaf(f, [
    { at: [0.02, -0.2, side * 0.3], w: 0.08, d: 0.06 }, { at: [0.08, 0.36, side * 0.34], w: 0.32, d: 0.2, k: 0.08 }, { at: [0.16, 1.1, side * 0.42], w: 0.46, d: 0.26, k: 0.1 }, { at: [0.18, 1.8, side * 0.42], w: 0.24, d: 0.14, k: 0.05 }, { at: [0.18, 2.36, side * 0.38], w: 0.02, d: 0.02 },
  ], { paint: A.indigo, trim: COPPER, face: [0, 0, side], wrap: 76, thick: 0.09, hem: 0.055, bend: 16 });
  // 바깥 갈래의 등에 물린 분사구. 밑동의 것만 나팔로 벌어지고, 위의 것은 굽쇠에 붙은 납작한 피리의 입이다
  horn(f, [0.62, 2.2, -1.0], [80, 0, 0], 0.46, 0.08);
  f.tube([[0.64, 2.3, -0.62], [0.72, 2.36, -0.44], [0.8, 2.4, -0.22]], 0.18, COPPER, { steps: 3, seg: 10 });
  reed(f, [0.7, 4.1, -0.82], [80, 0, 0], 0.32, 0.06);
  f.tube([[0.7, 4.16, -0.5], [0.76, 4.2, -0.4], [0.82, 4.2, -0.2]], 0.13, COPPER, { steps: 3, seg: 8 });
  for (const [y, z] of [[2.2, -0.12], [4.12, -0.2]] as const) f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.02, stations: [{ at: [0.81, y, z + 0.01], ring: oval(0.25, 0.38, 3) }, { at: [0.82, y + 0.3, z - 0.02], ring: oval(0.25, 0.37, 3) }] });
  if (whole) {
    // 현을 건 가로대
    f.lathe([0.05, 5.62, -0.1], [[0.08, -0.66], [0.12, -0.62], [0.12, -0.5], [0.06, -0.46], [0.06, 0.46], [0.12, 0.5], [0.12, 0.62], [0.08, 0.66]], COPPER, { rot: [0, 0, 90], seg: 8 });
    for (let i = 0; i < 5; i++) wire(f, [0.13 - 0.38 + i * 0.19, 1.6, 0], [0.05 - 0.38 + i * 0.19, 5.62, -0.1], 0.02 + i * 0.003);
  } else {
    // 부러진 끝. 거친 결정이 드러나고, 끊긴 현이 말렸다
    for (const prong of [inner, outer]) shards(f, prong.at(-1)!);
    curl(f, [[-0.1, 1.6, 0], [-0.06, 2.5, 0.1], [0.1, 3.1, 0.34], [0.02, 3.3, 0.66], [-0.2, 3.1, 0.7]], 0.02);
    curl(f, [[0.32, 1.6, 0], [0.3, 2.2, 0.06], [0.16, 2.6, 0.3], [0.3, 2.74, 0.5]], 0.022);
  }
  return s;
}

export function afterWing(): Sink {
  const s = backFork();
  flange(new Frame(s, [0, 0, 0]), [0, -0.02, 0], [0, 0, 0], 0.5, { bore: 0.24 });
  return s;
}

/** 두 갈래로 떠는 칼. 긴 날과 조금 짧은 날 사이에 빛 한 줄이 걸렸다. */
export function afterBlade(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 자루. 구리줄을 세 곳에만 감았다
  f.lathe([0, 0, 0], [[0.15, -2.3], [0.17, -1.4], [0.15, 0], [0.18, 1.6], [0.24, 2.2]], BR.iron, { seg: 14 });
  for (const y of [-1.9, -0.72, 0.72]) f.lathe([0, y, 0], [[0.16, -0.2], [0.23, -0.16], [0.21, 0], [0.23, 0.16], [0.16, 0.2]], COPPER, { seg: 14 });
  // 자루 끝의 작은 종
  f.lathe([0, -2.26, 0], [[0, -0.5], [0.2, -0.5], [0.34, -0.66], [0.36, -0.58], [0.26, -0.36], [0.22, -0.14], [0.12, 0], [0, 0.02]], A.silver, { seg: 16, paints: { 0: BR.dark, 1: BR.dark, 2: COPPER } });
  // 두 갈래가 갈라지는 굵은 밑동
  tine(f, ([[-0.5, 4.7, 0.17], [-0.47, 3.6, 0.21], [-0.34, 2.66, 0.25], [0, 2.3, 0.27], [0.34, 2.66, 0.25], [0.48, 3.6, 0.21], [0.52, 4.7, 0.17]] as const).map(([z, y, w]) => ({ at: [0, y, z] as Vec3, w, d: w * 0.92 })), COPPER, { face: [1, 0, 0], bend: 11 });
  // 날. 등은 두껍고 바깥 가장자리만 얇다
  const edge = (side: number, rows: readonly (readonly [number, number, number])[]): void => void f.shell({
    closed: true, plain: true, paint: A.steel, bend: 2.5, bevel: 0.02,
    stations: rows.map(([y, wide, thick]) => ({ y, ring: ([[-thick, 0], [-thick * 1.1, wide * 0.36], [-0.012, wide], [0.012, wide], [thick * 1.1, wide * 0.36], [thick, 0]] as const).map(([x, z]) => [x * side, (0.3 + z) * side, 0.012] as const) })),
  });
  edge(1, [[3.5, 0.24, 0.14], [4.4, 0.5, 0.17], [6.4, 0.62, 0.15], [9.6, 0.66, 0.13], [12.2, 0.54, 0.1], [13.8, 0.28, 0.06], [14.6, 0.03, 0.012]]);
  edge(-1, [[3.5, 0.22, 0.14], [4.3, 0.4, 0.17], [6.2, 0.5, 0.15], [9.2, 0.52, 0.13], [11.6, 0.42, 0.1], [12.9, 0.22, 0.06], [13.7, 0.03, 0.012]]);
  // 가운데의 빛과 그것을 붙든 줄받침
  wire(f, [0, 2.7, 0], [0, 12.4, 0], 0.045, BR.vein);
  for (const y of [5.0, 5.34]) f.shell({ closed: true, plain: true, paint: COPPER, bend: 24, bevel: 0.015, at: [0, y, 0], rot: [90, 0, 0], stations: [{ y: -0.26, ring: oval(0.09, 0.07, 3, 8) }, { y: 0.26, ring: oval(0.09, 0.07, 3, 8) }] });
  for (const x of [1, -1]) bolt(f.sub([x * 0.24, 2.44, 0], [0, 0, -x * 90]), [0, 0, 0], 0.09, A.pale);
  return s;
}
