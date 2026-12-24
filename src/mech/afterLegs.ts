// 잔광의 허벅지와 발. 가는 뼈대에 잎날 비늘을 드리우고, 뒤는 현이 힘줄처럼 당긴다.
import { oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { along, ball, CHIME, COPPER, hinge, horn, leaf, piston, wire } from './afterKit';
import { sym } from './plates';
import { AFTER as A } from './paints';
import { bolt, cheek } from './works';

/** 앞과 바깥을 큰 비늘 석 장이 덮고, 뒤는 다섯 현이 당긴 허벅지. */
export function thigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 엉덩이의 공이와 가는 넓적다리뼈
  ball(f, 0.58, -60);
  f.lathe([0, 0, 0], [[0.26, -2.6], [0.26, -1.86], [0.36, -1.8], [0.36, -1.62], [0.27, -1.56], [0.25, -0.98], [0.34, -0.74], [0.3, -0.5]], BR.iron, { seg: 12, paints: { 1: COPPER, 2: COPPER, 3: COPPER } });
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.04, bend: 16, stations: [{ at: [0, -3.1, -0.1], ring: oval(0.7, 0.26, 3.2) }, { at: [0, -2.76, -0.08], ring: oval(0.66, 0.28, 3.2) }, { y: -2.46, ring: oval(0.32, 0.3, 2.4) }] });
  for (const x of [-0.6, 0.6]) cheek(f, [x, -3.7, 0], 0.5, 0.9, 0.17, CHIME, { rot: [180, 0, 0], foot: 0.6, holes: false, paint: A.deep });
  // 바깥 앞을 덮는 비늘. 위의 것이 아래의 것 위로 들려 덮고, 잎맥이 석 장을 지나 무릎까지 흐른다
  const g = f.sub([0.04, 0, 0], [0, 26, 0]);
  // 높이마다 살의 반폭, 배의 깊이, 가장자리의 자리
  const flesh = (y: number): readonly [number, number, number] => {
    const t = (-0.14 - y) / 3.16;
    const full = Math.sin((36 + 126 * t) * DEG);
    return [0.4 + 0.42 * full, 0.26 + 0.58 * full, 0.26 - 0.2 * t];
  };
  const scale = (top: number, tip: number): void => {
    leaf(g, [0, 0.28, 0.54, 0.78, 1].map((t) => {
      const y = tip + (top - tip) * t;
      const [w, d, z] = flesh(y);
      const up = 0.13 - 0.2 * t;
      return { at: [0.02, y, z] as Vec3, w: w + up, d: d + up, k: 0.07 };
    }), { paint: A.silver, trim: COPPER, wrap: 88, lean: 0.12, hem: [0.05, 0.05, 0.075, 0], thick: 0.09, bend: 10, lo: [[0, 0.52, 1], [0.16, 0.36, 0.3], [0.36, 0.13, 0.3], [0.55, 0, 1], [0.74, 0.13, 0.3], [0.9, 0.36, 0.3], [1, 0.52, 1]] });
  };
  scale(-1.94, -3.3);
  scale(-1.02, -2.46);
  scale(-0.14, -1.56);
  // 뒤의 힘줄. 엉덩이 밑의 줄받침에서 무릎 위로 모인다
  f.shell({ closed: true, plain: true, paint: COPPER, bevel: 0.03, bend: 20, stations: [{ y: -0.78, ring: oval(0.6, 0.16, 3) }, { y: -0.6, ring: oval(0.6, 0.16, 3) }], at: [0, 0, -0.42] });
  for (let i = 0; i < 5; i++) {
    const k = (i - 2) / 2;
    wire(f, [k * 0.5, -0.76, -0.46 - 0.1 * (1 - k * k)], [k * 0.36, -2.82, -0.36], 0.034);
  }
  // 무릎을 미는 통이 물린 가로대
  f.lathe([0, -2.1, -0.62], [[0.09, -0.44], [0.13, -0.42], [0.13, -0.2], [0.09, -0.18], [0.09, 0.18], [0.13, 0.2], [0.13, 0.42], [0.09, 0.44]], COPPER, { rot: [0, 0, 90], seg: 9 });
  f.box([0.26, 0.2, 0.5], [0, -2.1, -0.36], BR.iron, { bevel: 0.03 });
  return s;
}

/** 발 갈래의 단면. 등줄기가 서고, 밑창에는 뒤꿈치에서 발끝까지 홈 하나가 팬다. */
const runner = (w: number, d: number): Knot[] => [
  [-w * 0.34, -d * 0.3, 0.012], [-w * 0.44, -d, 0.015], [-w * 0.86, -d, 0.02], [-w, -d * 0.3], [-w * 0.74, d * 0.6], [0, d * 1.2, 0.03], [w * 0.74, d * 0.6], [w, -d * 0.3], [w * 0.86, -d, 0.02], [w * 0.44, -d, 0.015], [w * 0.34, -d * 0.3, 0.012],
];

/** 활처럼 휜 두 갈래 발. 뒤꿈치에서 갈라진 굽쇠가 발허리를 띄우고 땅을 짚는다. */
export function foot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  hinge(f, [0, 0, 0], 0.44, 1.3, { studs: 4 });
  // 발목을 문 갈래가 발허리로 모인다
  for (const x of [-0.42, 0.42]) cheek(f, [x, 0, 0], 0.4, 0.62, 0.2, CHIME, { foot: 1.25, holes: false });
  // 갈래의 길: 뒤꿈치, 솟은 발허리, 앞굽, 치켜든 끝. 안쪽 갈래가 길다. 꼬리는 뒤꿈치의 분사구를 양옆에서 문다
  const arch = (z: number): number => -0.92 + 0.4 * Math.exp(-(((z - 0.04) / 0.76) ** 2)) + (z > 1.4 ? 0.2 * (z - 1.4) ** 2 : 0);
  const prong = (side: number, long: number): void => {
    // 앞굽은 길쭉한 잎처럼 부풀었다가 칼끝으로 모인다
    f.shell({
      closed: true, plain: true, paint: A.silver, bevel: 0.02, bend: 9,
      stations: along([[-1.4, 0.23, 0.11, 0.13], [-1.1, 0.2, 0.2, 0.17], [-0.6, 0.33, 0.21, 0.17], [0, 0.42, 0.2, 0.18], [0.5, 0.48, 0.24, 0.18], [1.0, 0.53, 0.29, 0.18], [1.4, 0.53, 0.27, 0.17], [1.4 + (long - 1.4) * 0.55, 0.47, 0.17, 0.12], [long, 0.36, 0.045, 0.045]].map(([z, x, w, d]) => ({ at: [side * x!, arch(z!), z!] as Vec3, ring: runner(w!, d!) })), [0, 1, 0]),
    });
    // 발등에 얹은 잎날. 발끝까지 등줄기가 선다
    leaf(f, [
      { at: [side * 0.44, arch(0.1) + 0.12, 0.1], w: 0.04, d: 0.05 },
      { at: [side * 0.52, arch(0.6) + 0.12, 0.6], w: 0.25, d: 0.18, k: 0.09 },
      { at: [side * 0.55, arch(1.1) + 0.1, 1.1], w: 0.33, d: 0.22, k: 0.12 },
      { at: [side * 0.52, arch(1.6) + 0.07, 1.6], w: 0.24, d: 0.15, k: 0.1 },
      { at: [side * 0.45, arch(long - 0.36) + 0.05, long - 0.36], w: 0.1, d: 0.08, k: 0.05 },
      { at: [side * 0.38, arch(long - 0.1) + 0.045, long - 0.1], w: 0.012, d: 0.02 },
    ], { paint: COPPER, trim: A.silver, face: [0, 1, 0], wrap: 84, thick: 0.06, hem: 0.04 });
  };
  prong(-1, 2.66);
  prong(1, 2.3);
  // 두 갈래를 잇는 뒤꿈치. 분사구의 목에 닿기 전에 끝난다
  f.shell({ closed: true, plain: true, paint: A.deep, bevel: 0.03, bend: 18, stations: along([[-1.26, 0.25, 0.17], [-0.86, 0.3, 0.15], [-0.6, 0.2, 0.09]].map(([z, w, d]) => ({ at: [0, arch(z!) + 0.02, z!] as Vec3, ring: oval(w!, d!, 3, 10) })), [0, 1, 0]) });
  // 밑창의 가로 살 다섯과 그 위를 흐르는 빛 한 줄
  for (const z of [-0.5, -0.12, 0.26, 0.64, 1.02]) f.tube([[-0.46, arch(z) - 0.02, z], [0, arch(z) - 0.07, z], [0.46, arch(z) - 0.02, z]], 0.06, COPPER, { steps: 4, seg: 7 });
  f.tube([-0.7, -0.3, 0.2, 0.6, 1.1].map((z): Vec3 => [0, arch(z) + 0.03, z]), 0.045, BR.vein, { steps: 12, seg: 6 });
  // 발목에서 갈라지는 자리까지 덮은 잎날 하나
  leaf(f, [
    { at: [0.02, -0.5, 1.5], w: 0.04, d: 0.08 },
    { at: [0.02, -0.46, 1.16], w: 0.26, d: 0.26, k: 0.1 },
    { at: [0.02, -0.3, 0.7], w: 0.46, d: 0.4, k: 0.14 },
    { at: [0.01, -0.02, 0.46], w: 0.42, d: 0.34, k: 0.13 },
    { at: [0, 0.3, 0.38], w: 0.25, d: 0.2, k: 0.1 },
    { at: [0, 0.62, 0.38], w: 0.04, d: 0.05, k: 0.03 },
  ], { paint: A.silver, trim: COPPER, face: [0, 0.75, 0.66], wrap: 80, thick: 0.08, hem: 0.055 });
  // 발등을 미는 통이 물리는 귀
  sym(s, (k) => {
    cheek(k, [0.46, -0.3, 1.25], 0.15, 0.34, 0.2, CHIME, { foot: 1.5, holes: false });
    // 발꿈치를 당기는 현
    wire(k, [0.16, -0.76, -1.3], [0.3, 0.02, -0.4], 0.034);
    bolt(k.sub([0.66, -0.36, -0.1], [0, 0, -90]), [0, 0, 0], 0.05, A.silver);
  });
  // 뒤꿈치의 분사구와 그 위로 솟은 며느리발톱
  horn(f, [0, -0.86, -1.42], [62, 0, 0], 0.2, 0.1);
  leaf(f, [
    { at: [0, -0.82, -1.31], w: 0.2, d: 0.17, k: 0.05 },
    { at: [0, -0.34, -1.12], w: 0.24, d: 0.2, k: 0.06 },
    { at: [0, 0.2, -1.2], w: 0.03, d: 0.04 },
  ], { paint: A.silver, trim: COPPER, face: [0, 0.2, -1], wrap: 80, thick: 0.07, hem: 0.045, bend: 16 });
  piston(f, [0, -0.58, -0.92], [0, 0.0, -0.36], 0.1);
  return s;
}
