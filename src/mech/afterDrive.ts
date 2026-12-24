// 잔광의 화로와 추진기. 벌집에 가둔 불과 등의 두 나팔, 부챗살로 펼친 꼬리.
import { oval } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { CORE } from './hero';
import { CHIME, COPPER, flange, horn, leaf, tine, wire } from './afterKit';
import { sym } from './plates';
import { AFTER as A, GHOST as G } from './paints';
import { bolt, cheek } from './works';

/** 불빛이 번진 벽과, 옆 칸의 불이 비친 어슴푸레한 바닥. 불에서 멀수록 짙게 가라앉는다. */
const HAZE: Paint = { ...G.heart, color: 0x8a5cff, glow: 1.5 };
const DUSK: Paint = { ...G.heart, color: 0x4a2f8c, glow: 0.5 };

/** 벌집의 칸. [가로, 세로(칸의 축 좌표), 벽이 솟은 높이, 바닥까지의 깊이]. 고르지 않게 솟아 짐승의 집처럼 보인다. */
const CELLS = [
  [0, 0, 0.3, 0.16], [1, 0, 0.42, 0.2], [0, -1, 0.45, 0.21],
  [1, -1, 0.34, 0.3], [-1, 0, 0.24, 0.2], [-1, 1, 0.16, 0.14], [0, 1, 0.22, 0.2],
  [2, 0, 0.26, 0.24], [2, -1, 0.22, 0.22], [2, -2, 0.17, 0.17], [1, -2, 0.17, 0.13], [0, -2, 0.4, 0.28], [-1, -1, 0.17, 0.15], [-2, 0, 0.17, 0.13], [-2, 1, 0.12, 0.1], [-2, 2, 0.2, 0.18], [-1, 2, 0.1, 0.1], [0, 2, 0.16, 0.12], [1, 1, 0.14, 0.12],
] as const;

/** 여섯 모 칸을 붙여 지은 화로. 겉이 +z를 보고, 한가운데 셋에만 불이 산다. r은 칸의 반지름이다. gutted면 가운데가 뽑혀 가장자리 칸만 이가 빠진 채 남는다. */
export function comb(f: Frame, at: Vec3, r: number, gutted = false): void {
  CELLS.forEach(([q, w, high, deep], i) => {
    if (gutted && (i < 7 || i % 5 === 3)) return;
    const g = f.sub([at[0] + r * 1.5 * q, at[1] + r * Math.sqrt(3) * (w + q / 2), at[2]], [90, 0, 0]).sub([0, 0, 0], [0, 30, 0]);
    const lit = i < 3;
    const low = high - deep;
    const floor: Paint = lit ? G.heart : i < 7 ? DUSK : BR.dark;
    g.lathe([0, 0, 0], [[r * 1.02, -0.12], [r * 1.02, high - 0.03], [r * 0.97, high], [r * 0.8, high], [r * 0.75, high - 0.04], [r * 0.7, low], ...(lit ? [[r * 0.5, low + 0.02] as const, [0, low + 0.12] as const] : [[0, low] as const])], COPPER, { seg: 6, paints: { 1: A.pale, 2: A.pale, 3: A.pale, 4: lit ? HAZE : BR.dark, 5: lit ? HAZE : floor, 6: floor } });
  });
}

/** 여명의 가슴에 박는 화로. 벌집을 구리 활 한 쌍이 안고, 앞에 다섯 현이 걸렸다. */
export function afterCore(): { core: Sink } {
  const s = new Sink();
  const f = new Frame(s, CORE.at, CORE.lean);
  flange(f, [0, 0, 0.02], [90, 0, 0], 1.38, { bore: 1.0, turn: 30 });
  f.lathe([0, 0, 0], [[1.14, -0.16], [1.14, 0.1], [1.02, 0.14], [0, 0.14]], A.deep, { rot: [90, 0, 0], seg: 26, paints: { 2: BR.dark } });
  comb(f, [0, 0, 0.2], 0.225);
  const arm: readonly (readonly [number, number, number, number])[] = [[0.06, -1.5, 0.62, 0.11], [0.5, -1.34, 0.6, 0.15], [1.0, -0.78, 0.52, 0.18], [1.2, 0, 0.46, 0.17], [1.1, 0.52, 0.52, 0.14], [1.02, 0.9, 0.58, 0.11], [1.16, 1.26, 0.56, 0.04]];
  sym(s, (k) => void tine(k.sub(CORE.at, CORE.lean), arm.map(([x, y, z, w]) => ({ at: [x, y, z] as Vec3, w, d: w * 1.1 })), COPPER, { face: [0.2, 0, 1], bend: 13 }));
  tine(f, [{ at: [-1.06, 0.56, 0.6], w: 0.07, d: 0.09 }, { at: [0, 0.6, 0.98], w: 0.08, d: 0.1 }, { at: [1.06, 0.56, 0.6], w: 0.07, d: 0.09 }], A.silver, { face: [0, 1, 0], bend: 14 });
  for (let i = -2; i <= 2; i++) wire(f, [i * 0.28, 0.58, 0.97 - 0.05 * i * i], [i * 0.13, -1.38, 0.76 - 0.03 * i * i], 0.03);
  return { core: s };
}

/** 등의 바람통. 두 나팔로 갈라지고, 등줄기를 따라 긴 잎 하나가 덮는다. root는 꼬리가 달리는 자리다. */
export function windchest(root: Vec3): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.05, stations: [{ y: -1.1, ring: oval(0.4, 0.26, 2.6) }, { y: -0.6, ring: oval(0.86, 0.4, 2.8) }, { y: 0.4, ring: oval(0.98, 0.46, 2.8) }, { y: 1.1, ring: oval(0.6, 0.36, 2.6) }] });
  // 등줄기의 잎. 두 굽쇠 사이로 솟아 나팔 위에서 끝난다
  leaf(f, [
    { at: [0, -1.16, -0.86], w: 0.03, d: 0.03 }, { at: [0, -0.66, -1.02], w: 0.24, d: 0.22, k: 0.1 }, { at: [0, 0.16, -1.02], w: 0.44, d: 0.38, k: 0.16 },
    { at: [0, 1.0, -0.78], w: 0.42, d: 0.36, k: 0.14 }, { at: [0, 1.66, -0.44], w: 0.18, d: 0.16, k: 0.05 }, { at: [0, 2.02, -0.26], w: 0.02, d: 0.03 },
  ], { paint: A.silver, trim: COPPER, face: [0, 0.1, -1], wrap: 84, thick: 0.11, hem: 0.07 });
  // 잎을 등줄기에 붙든 굄대 둘
  for (const [y, z] of [[0.06, -1.3], [0.86, -1.06]] as const) f.toward([0, y * 0.9, -0.36], [0, y, z]).lathe([0, 0, 0], [[0.2, 0], [0.2, 0.12], [0.12, 0.2], [0.12, -0.36 - z]], BR.iron, { seg: 12, paints: { 1: COPPER } });
  sym(s, (k) => {
    horn(k, [0.72, -1.24, -0.98], [26, 0, 0], 0.62, 0.1);
    // 바람통에서 나팔로 내려가는 목. 나팔의 열린 입구는 조임 고리가 막는다
    k.tube([[0.5, 0.42, -0.42], [0.66, 0.1, -0.82], [0.7, -0.4, -0.7], [0.72, -0.7, -0.72]], 0.2, BR.iron, { steps: 9, seg: 10, rib: 0.03 });
    k.sub([0.72, -1.24, -0.98], [26, 0, 0]).lathe([0, 0.56, 0], [[0.29, 0], [0.35, 0.03], [0.35, 0.13], [0.29, 0.17], [0, 0.17]], BR.iron, { seg: 18, paints: { 1: COPPER } });
    // 굽쇠를 문 받침
    k.sub([0.95, 0.75, -0.55], [-30, 0, -26]).lathe([0, -0.3, 0], [[0.3, 0], [0.48, 0.03], [0.5, 0.1], [0.44, 0.16], [0.4, 0.16], [0.4, 0.24], [0.44, 0.28], [0.3, 0.3]], BR.iron, { seg: 18, paints: { 1: COPPER, 4: BR.dark, 5: COPPER } });
    k.shell({ closed: true, plain: true, paint: BR.iron, bend: 18, bevel: 0.03, stations: [{ at: [0.6, 0.34, -0.2], rot: [-30, 0, -26], ring: oval(0.34, 0.3) }, { at: [0.88, 0.62, -0.46], rot: [-30, 0, -26], ring: oval(0.36, 0.34) }] });
    // 굽쇠의 받침 밑에서 옆으로 흘러내린 겉잎
    leaf(k, [
      { at: [1.72, -1.16, -0.62], w: 0.03, d: 0.03 }, { at: [1.52, -0.66, -0.76], w: 0.23, d: 0.17, k: 0.07 }, { at: [1.26, -0.14, -0.84], w: 0.32, d: 0.22, k: 0.09 }, { at: [1.02, 0.28, -0.86], w: 0.22, d: 0.15, k: 0.06 }, { at: [0.88, 0.56, -0.92], w: 0.03, d: 0.03 },
    ], { paint: A.indigo, trim: COPPER, face: [0.5, 0.1, -0.86], wrap: 74, thick: 0.09, hem: 0.055 });
    // 꼬리의 경첩이 물리는 귀
    const [x, y, z] = root;
    for (const dx of [-0.24, 0.24]) cheek(k, [x + dx, y, z], 0.15, 0.4, 0.1, CHIME, { rot: [-120, 0, 0], foot: 1.3, holes: false });
  });
  return s;
}

/** 막의 뒷자락. 뿌리보다 한 층 짙다. */
const SHADE: Paint = { ...A.indigo, color: 0x40574c };

/** 부챗살 하나: 벌어진 각도와 길이. 바깥으로 갈수록 벌어지며 짧아진다. */
const RIBS = [[-8, 4.3], [4, 5.4], [16, 4.8], [28, 3.9], [41, 2.9]] as const;

/** 꼬리의 부채. 큰 경첩에서 다섯 살이 나뭇가지처럼 갈라지고, 그 사이에 얇은 막이 늘어졌다. */
export function fan(at: Vec3 = [0, 0, 0]): Sink {
  const s = new Sink();
  const f = new Frame(s, at);
  // 뒤로 갈수록 활처럼 휜다
  const on = (a: number, d: number, lift = 0): Vec3 => {
    const turn = (a + (a - 4) * 0.075 * d) * DEG;
    return [Math.sin(turn) * d, -Math.cos(turn) * d, -0.034 * d * d - 0.05 + lift];
  };
  f.lathe([0, 0, -0.06], [[0, -0.16], [0.24, -0.16], [0.36, -0.1], [0.36, 0.1], [0.24, 0.16], [0, 0.16]], COPPER, { rot: [90, 0, 0], seg: 18, paints: { 1: A.silver, 3: A.silver } });
  bolt(f.sub([0, 0, -0.22], [-90, 0, 0]), [0, 0, 0], 0.13, BR.iron);
  RIBS.forEach(([a, long], i) => {
    // 살은 뿌리가 굵고, 막 밖으로 나온 끝이 잎처럼 한 번 부풀었다 뾰족해진다
    tine(f, ([[0.1, 0.085], [0.4, 0.06], [0.74, 0.045], [0.86, 0.095], [1, 0.012]] as const).map(([t, w]) => ({ at: on(a, long * t), w, d: t < 0.8 ? 0.09 * (1.1 - t) : 0.03 })), A.silver, { bend: 14 });
    const next = RIBS[i + 1];
    if (!next) return;
    // 막은 두 살 사이에서 앞으로 처지고, 뒷자락은 살과 살 사이에서 오목하게 팬다. 넷째 칸만 찢겼다
    const [b, far] = next;
    const end = Math.min(long, far) * 0.84;
    const sheet = (from: number, to: number, paint: Paint, lift: number, bay: number): void => void f.shell({
      plain: true, thick: 0.035, paint, back: paint, bevel: 0.006, bend: 11, out: [0, 0, -1],
      hem: { width: [0, 0, 0.05, 0], height: 0.014, paint: A.pale }, lo: i === 2 ? [[0, 0], [0.2, bay * 0.7], [0.36, bay * 0.6, 1], [0.46, bay * 2.6, 1], [0.6, bay * 0.8, 1], [0.8, bay * 0.7], [1, 0]] : [[0, 0], [0.22, bay * 0.72], [0.5, bay], [0.78, bay * 0.72], [1, 0]],
      stations: [to, (from + to) / 2, from].map((d) => {
        const wide = d * (b - a) * (1 + 0.075 * d) * DEG;
        return { at: on((a + b) / 2, d, lift), rot: [0, 0, (a + b) / 2 + ((a + b) / 2 - 4) * 0.075 * d] as Vec3, ring: [-0.5, -0.26, 0, 0.26, 0.5].map((u) => [u * wide * 1.02, (0.25 - u * u) * wide * 0.7] as const) };
      }),
    });
    sheet(end * 0.5, end, SHADE, 0.02, 0.2);
    sheet(0.4, end * 0.62, A.indigo, -0.03, 0.14);
  });
  return s;
}

/** 여명의 등에 다는 추진기와 꼬리. */
export function afterJets(): { pack: Sink; tailL: Sink } {
  const pack = windchest([1.14, -0.56, -0.66]);
  flange(new Frame(pack, [0, 0, 0]), [0, 0.1, -0.12], [90, 0, 0], 1.12, { bore: 0.66, turn: 30 });
  // 여명의 꼬리 뼈는 나팔 바로 위에 있다. 선 자세에서 경첩이 귀에 물리는 자리까지 부채를 바깥으로 옮긴다
  return { pack, tailL: fan([0.24, -0.18, -0.03]) };
}
