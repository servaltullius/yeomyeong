// 잔광의 머리. 눈을 감은 갈라진 가면 하나와 그것을 띄워 감싼 두건, 뒤로 누운 리라 뿔이 전부다.
import { oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { COPPER, leaf, peg, piston, tine, wire } from './afterKit';
import { sym } from './plates';
import { AFTER as A } from './paints';
import { boot } from './works';

/** 가면 반쪽의 단면. 틈의 입술에서 볼의 능선까지 평평하게 솟았다가, 능선을 넘으면 귀 뒤로 오목하게 흐른다. */
const cheekbone = (w: number, d: number, gap: number, zc: number): Knot[] => {
  const spot = (a: number, k: number): Knot => [gap + (w - gap) * Math.sin(a * DEG), zc + d * k * Math.cos(a * DEG)];
  const [x, z] = spot(42, 1.16);
  return [spot(0, 1), spot(20, 1.03), [x, z, 0.03], spot(58, 1.0), spot(76, 0.94), spot(92, 1), spot(106, 1)];
};

/** 두건의 단면. from이 앞이 벌어진 각도다. */
const cowl = (from: number, rx: number, rz: number, zc: number): Knot[] => Array.from({ length: 11 }, (_, i): Knot => {
  const a = (from + ((360 - 2 * from) * i) / 10) * DEG;
  return [Math.sin(a) * rx, zc + Math.cos(a) * rz];
});

export function head(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 목: 가는 쇠기둥을 주름관이 감싸고, 두 통이 고개를 든다
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 26, stations: [{ at: [0, -0.62, -0.12], ring: oval(0.34, 0.34) }, { at: [0, 0.3, -0.02], ring: oval(0.24, 0.26) }, { at: [0, 0.9, 0.06], ring: oval(0.4, 0.42) }] });
  boot(f, [0, -0.46, -0.1], [0, 0.34, 0], 0.42, 0.33, 4, BR.dark, 12);
  // 가면 뒤의 검은 머리뼈. 두건과 가면 사이의 어둠을 채운다
  f.shell({ closed: true, plain: true, paint: BR.dark, bend: 24, stations: [{ at: [0, 0.5, 0.3], ring: oval(0.2, 0.3) }, { at: [0, 0.95, 0.22], ring: oval(0.42, 0.44) }, { at: [0, 1.7, 0.06], ring: oval(0.56, 0.52) }, { at: [0, 2.4, -0.06], ring: oval(0.5, 0.46) }, { at: [0, 2.86, -0.22], ring: oval(0.24, 0.26) }] });
  sym(s, (k) => {
    piston(k, [0.36, -0.5, 0.26], [0.3, 0.66, 0.3], 0.1);
    // 가면. 이마에서 벌어진 틈이 아래로 가며 실처럼 좁아지고, 턱 옆에는 숨구멍 셋이 트였다
    const mask = k.shell({
      plain: true, thick: 0.09, paint: A.mask, back: BR.dark, out: [0, 0, 1], bend: 7, bevel: 0.025, hem: { width: [0.05, 0.05, 0, 0], height: 0.022, paint: COPPER },
      marks: [0.2, 0.255, 0.31].map((t, i) => ({ s: [0.34, 0.6 + i * 0.05] as const, t: [t, t + 0.02] as const, depth: 'open' as const, slope: 0 })),
      stations: ([
        [0.2, 1.12, 0.05, 0.04, 0.006], [0.42, 0.98, 0.17, 0.13, 0.007], [0.82, 0.72, 0.36, 0.32, 0.01], [1.3, 0.46, 0.54, 0.5, 0.018], [1.82, 0.28, 0.64, 0.6, 0.036], [2.28, 0.16, 0.61, 0.56, 0.066], [2.62, 0.06, 0.42, 0.42, 0.085], [2.86, -0.02, 0.15, 0.2, 0.06],
      ] as const).map(([y, zc, w, d, gap]) => ({ y, ring: cheekbone(w, d, gap, zc) })),
    });
    // 관자놀이에서 틈으로 내려온 구리 눈썹
    const brow = (t: number, u: number, lift: number): Vec3 => mask.stand(u, t, lift).at;
    // 감은 눈. 부푼 눈꺼풀 밑으로 속눈썹 자리의 틈에서 빛이 샌다
    const lid = [[0.16, 0.592], [0.28, 0.566], [0.42, 0.556], [0.56, 0.57], [0.68, 0.604]] as const;
    leaf(k, lid.map(([u, t], i) => ({ at: mask.stand(u, t + [0.012, 0.034, 0.042, 0.034, 0.01][i]!, -0.01).at, w: [0.02, 0.09, 0.115, 0.09, 0.02][i]!, d: [0.02, 0.07, 0.09, 0.07, 0.02][i]! })), { paint: A.mask, face: [0.4, 0, 1], wrap: 86, thick: 0.05, bend: 9, bevel: 0.012 });
    k.tube(lid.map(([u, t]) => mask.stand(u, t - 0.006, 0.012).at), 0.034, BR.heart, { steps: 12, seg: 6 });
    leaf(k, [{ at: brow(0.66, 0.1, 0), w: 0.02, d: 0.02 }, { at: brow(0.72, 0.3, 0.02), w: 0.07, d: 0.05, k: 0.03 }, { at: brow(0.79, 0.56, 0.03), w: 0.085, d: 0.05, k: 0.03 }, { at: brow(0.85, 0.84, 0), w: 0.02, d: 0.02 }], { paint: COPPER, face: [0.35, 0.3, 1], wrap: 80, thick: 0.05, bend: 9, bevel: 0.012 });
  });
  // 틈 속의 빛. 이마 쪽에만 있다
  f.tube([[0, 1.72, 0.74], [0, 2.1, 0.62], [0, 2.44, 0.47], [0, 2.66, 0.34]], 0.05, BR.heart, { steps: 8, seg: 6 });
  // 두건 한 장. 가면에서 한 뼘 떠 있고, 이마 위에서 모여 뒤로 흐른다
  const hood = f.shell({
    plain: true, thick: 0.09, paint: A.indigo, back: BR.dark, bend: 8, bevel: 0.035, hem: { width: [0.09, 0.09, 0.08, 0], height: 0.035, paint: A.silver },
    stations: [
      { y: 0.1, ring: cowl(112, 0.68, 0.6, -0.04) }, { y: 0.52, ring: cowl(90, 0.84, 0.78, 0.0) }, { y: 1.1, ring: cowl(72, 1.0, 0.92, 0.02) }, { y: 1.9, ring: cowl(54, 1.02, 0.98, -0.06) },
      { y: 2.6, ring: cowl(38, 0.84, 0.92, -0.2) }, { y: 3.08, ring: cowl(22, 0.52, 0.7, -0.4) }, { y: 3.42, ring: cowl(10, 0.16, 0.3, -0.74) }, { y: 3.56, ring: cowl(8, 0.03, 0.06, -0.98) },
    ],
  });
  // 줄감개 셋은 왼쪽 관자놀이 뒤에만 모였다
  for (const [k, t] of [[0.27, 0.5], [0.25, 0.58], [0.23, 0.66]] as const) {
    const { at, rot } = hood.stand(k, t, -0.03);
    peg(f, at, rot, 0.86);
  }
  // 리라의 뿔. 뒤통수에서 갈라져 벌어졌다 모이고, 끝에서 다시 벌어진다
  const horn: Vec3[] = [[0.14, 2.5, -0.98], [0.46, 2.86, -1.1], [0.66, 3.3, -1.32], [0.6, 3.76, -1.6], [0.46, 4.16, -1.88], [0.5, 4.5, -2.16], [0.74, 4.84, -2.46]];
  sym(s, (k) => void tine(k, horn.map((at, i) => ({ at, w: [0.15, 0.15, 0.13, 0.11, 0.09, 0.07, 0.02][i]!, d: [0.17, 0.17, 0.15, 0.13, 0.11, 0.08, 0.025][i]! })), A.steel, { face: [0, 0.6, 1], bend: 7 }));
  f.lathe([0, 4.0, -1.77], [[0.07, -0.62], [0.1, -0.58], [0.1, -0.44], [0.05, -0.4], [0.05, 0.4], [0.1, 0.44], [0.1, 0.58], [0.07, 0.62]], COPPER, { rot: [0, 0, 90], seg: 8 });
  for (const x of [-0.2, 0, 0.2]) wire(f, [x, 3.98, -1.76], [x * 0.5, 2.8, -1.0], 0.016);
  return s;
}
