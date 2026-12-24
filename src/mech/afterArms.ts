// 잔광의 위팔과 손. 위팔은 종의 추고, 손은 갈고리처럼 길다.
import { oval } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, Frame } from './brass';
import { ball, CHIME, COPPER, hinge, leaf, piston, tine, wire } from './afterKit';
import { AFTER as A } from './paints';
import { cheek } from './works';

/** 종 안에서 드리운 위팔. 어깨의 공이가 추의 머리고, 종의 입술 아래로 구리 추가 비친다. */
export function upperArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  ball(f, 0.5, -66);
  f.lathe([0, 0, 0], [[0, -0.18], [0.34, -0.18], [0.4, -0.1], [0.4, 0.1], [0.34, 0.18], [0.24, 0.62]], COPPER, { rot: [0, 0, 90], seg: 16 });
  // 가는 뼈와, 종의 입술에 걸린 추
  f.lathe([0, 0, 0], [[0.24, -2.4], [0.19, -2.1], [0.19, -1.72], [0.33, -1.6], [0.4, -1.36], [0.33, -1.12], [0.19, -0.98], [0.19, -0.4]], BR.iron, { seg: 14, paints: { 2: COPPER, 3: COPPER, 4: COPPER, 5: COPPER } });
  // 팔꿈치를 문 갈래
  for (const x of [-0.42, 0.42]) cheek(f, [x, -2.75, 0], 0.4, 0.72, 0.18, CHIME, { rot: [180, 0, 0], foot: 0.62, holes: false, paint: A.deep });
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.03, stations: [{ y: -2.36, ring: oval(0.48, 0.26, 3.4) }, { y: -2.1, ring: oval(0.5, 0.28, 3.4) }, { y: -1.86, ring: oval(0.22, 0.22, 2.4) }] });
  // 바깥을 덮은 잎
  leaf(f, [
    { at: [0.34, -2.72, 0.14], w: 0.03, d: 0.03 }, { at: [0.34, -2.3, 0.16], w: 0.26, d: 0.2, k: 0.07 }, { at: [0.28, -1.6, 0.14], w: 0.34, d: 0.26, k: 0.09 }, { at: [0.22, -0.9, 0.1], w: 0.24, d: 0.2, k: 0.05 }, { at: [0.2, -0.5, 0.08], w: 0.08, d: 0.06 },
  ], { paint: A.silver, trim: COPPER, face: [0.8, 0, 0.6], wrap: 80, thick: 0.08, hem: 0.055 });
  // 뒤의 힘줄과 팔을 굽히는 통
  for (const x of [-0.14, 0, 0.14]) wire(f, [x, -0.6, -0.36], [x * 1.4, -2.5, -0.3], 0.026);
  piston(f, [-0.2, -0.7, 0.3], [-0.16, -2.3, 0.34], 0.1, 0.5);
  return s;
}

/** 길고 가는 네 손가락과 엄지. 마디마다 축이 보이고 끝마디는 발톱처럼 휜다. */
export function hand(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  hinge(f, [0, 0, 0], 0.2, 0.4, { barrel: 0.66 });
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.03, stations: [{ at: [0.24, -0.7, 0], rot: [0, 0, 12], ring: oval(0.12, 0.44, 3.4) }, { at: [0.16, -0.36, 0], rot: [0, 0, 18], ring: oval(0.15, 0.36, 3) }, { at: [0.02, 0, 0], ring: oval(0.17, 0.19, 2.6) }] });
  // 손등의 잎
  leaf(f, [
    { at: [0.37, -0.9, 0], w: 0.4, d: 0.12, k: 0.06 }, { at: [0.37, -0.6, 0], w: 0.45, d: 0.18, k: 0.09 }, { at: [0.25, -0.2, 0], w: 0.32, d: 0.16, k: 0.08 }, { at: [0.17, 0.14, 0], w: 0.14, d: 0.08, k: 0.03 }, { at: [0.16, 0.36, 0], w: 0.02, d: 0.02 },
  ], { paint: A.silver, trim: COPPER, face: [1, 0.3, 0], wrap: 74, thick: 0.07, hem: 0.045 });
  const knuckle = (at: Vec3, r: number, half: number): void => void f.lathe(at, [[0, -half - 0.012], [r * 0.6, -half - 0.012], [r * 0.9, -half + 0.012], [r * 0.9, half - 0.012], [r * 0.6, half + 0.012], [0, half + 0.012]], COPPER, { rot: [90, 0, 0], seg: 14, paints: { 0: BR.iron, 4: BR.iron } });
  // 마디 하나. 손등 쪽이 부풀고 다음 축으로 갈수록 가늘다
  const phalanx = (a: Vec3, b: Vec3, w: number, out: Vec3, paint = A.silver): void => {
    const at = (t: number, up: number): Vec3 => [a[0] + (b[0] - a[0]) * t + out[0] * up, a[1] + (b[1] - a[1]) * t + out[1] * up, a[2] + (b[2] - a[2]) * t];
    tine(f, [{ at: at(0.06, 0), w: w * 0.8, d: w * 0.8 }, { at: at(0.36, w * 0.5), w, d: w * 1.15 }, { at: at(0.94, 0), w: w * 0.72, d: w * 0.7 }], paint, { face: out, bend: 44 });
  };
  for (let i = 0; i < 4; i++) {
    const z = 0.36 - i * 0.24;
    const reach = [0.94, 1.06, 1.02, 0.86][i]!;
    const [a, b, c]: [Vec3, Vec3, Vec3] = [[0.33, -0.82, z], [0.26, -0.86 - 0.44 * reach, z * 0.96], [-0.22, -0.92 - 0.46 * reach, z * 0.9]];
    knuckle(a, 0.09, 0.09);
    knuckle(b, 0.085, 0.085);
    knuckle(c, 0.07, 0.07);
    phalanx(a, b, 0.095, [1, 0, 0]);
    phalanx(b, c, 0.085, [-0.12, -1, 0]);
    tine(f, [{ at: c, w: 0.07, d: 0.065 }, { at: [c[0] - 0.17, c[1] + 0.16, c[2]], w: 0.066, d: 0.06 }, { at: [c[0] - 0.12, c[1] + 0.48 * reach, c[2] * 0.96], w: 0.01, d: 0.01 }], A.pale, { bend: 44 });
  }
  // 엄지는 맞은편에서 온다
  const [p, q]: [Vec3, Vec3] = [[0.02, -0.42, 0.4], [-0.34, -0.62, 0.46]];
  knuckle(p, 0.095, 0.09);
  knuckle(q, 0.08, 0.08);
  phalanx(p, q, 0.095, [-0.4, 1, 0]);
  tine(f, [{ at: q, w: 0.075, d: 0.07 }, { at: [-0.5, -0.82, 0.42], w: 0.07, d: 0.06 }, { at: [-0.4, -1.14, 0.36], w: 0.01, d: 0.01 }], A.pale, { bend: 44 });
  return s;
}
