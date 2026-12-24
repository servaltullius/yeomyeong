import { facets, oval, type Knot } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, Frame } from './brass';
import { bolt, bolts, cog } from './works';

/** 칼. 손잡이 한가운데가 원점, 날 끝이 +y, 베는 날이 +z다. */
export interface BladeParts {
  body: Sink;
  edge: Sink;
}

export const BLADE = { tip: 14.6, base: 3.2, edge: 0.98, back: -0.85, offGrip: -1.35 } as const;

const mix = (list: readonly (readonly [number, number])[], y: number): number => {
  let i = 0;
  while (i < list.length - 2 && y > list[i + 1]![0]) i++;
  const [[a, u], [b, v]] = [list[i]!, list[i + 1]!];
  return u + (v - u) * Math.min(Math.max((y - a) / (b - a), 0), 1);
};
/** 높이마다 날과 등이 놓이는 자리(z)와 반쪽 두께. */
const EDGE = [[2.7, 0.5], [3.4, 0.74], [4.6, BLADE.edge], [10.6, BLADE.edge], [12.6, 0.86], [BLADE.tip, 0.1]] as const;
const BACK = [[2.7, -0.5], [8, -0.68], [10.6, BLADE.back], [12.2, -0.62], [BLADE.tip, 0.04]] as const;
const HALF = [[2.7, 0.24], [4.6, 0.235], [10, 0.19], [12.8, 0.13], [BLADE.tip, 0.012]] as const;

/** 수정 칼. 황동 손잡이에 물린, 음조로 벼린 수정 날. 긴 결정 셋이 비스듬한 단층에서 어긋나 물렸다. */
export function heroBlade(): BladeParts {
  const body = new Sink();
  const edge = new Sink();
  const f = new Frame(body, [0, 0, 0]);
  // 자루: 가죽을 비스듬히 감고 그 위를 가는 줄이 돈다
  f.lathe([0, 0, 0], [[0.21, -2.3], [0.25, -2.0], [0.255, -0.6], [0.225, -0.1], [0.25, 0.5], [0.25, 1.72], [0.3, 1.86]], BR.dark, { seg: 18 });
  for (const way of [1, -1]) {
    const turns = 5.5, n = 54;
    f.tube(Array.from({ length: n + 1 }, (_, i): Vec3 => {
      const a = (i / n) * turns * Math.PI * 2 * way, y = -2.05 + (3.76 * i) / n;
      return [Math.sin(a) * 0.25, y, Math.cos(a) * 0.25];
    }), 0.034, way > 0 ? BR.bronze : BR.dark, { seg: 5, steps: n * 2 });
  }
  for (const y of [-2.16, -0.12, 1.82]) f.lathe([0, y, 0], [[0.24, -0.1], [0.32, -0.08], [0.34, 0], [0.32, 0.08], [0.24, 0.1]], BR.trim, { seg: 18 });
  // 추: 무거운 톱니와 그것을 문 마개
  cog(f, [0, -2.56, 0], 0.5, 0.26, 12, undefined, { rot: [90, 0, 0], spokes: 0, hub: 0.62, tooth: BR.bronze });
  f.lathe([0, -2.86, 0], [[0, -0.3], [0.13, -0.26], [0.22, -0.1], [0.36, 0.02], [0.38, 0.12], [0.3, 0.2]], BR.trim, { seg: 18, paints: { 0: BR.vein } });
  f.lathe([0, -2.3, 0], [[0.36, -0.12], [0.38, 0], [0.28, 0.1]], BR.bronze, { seg: 18 });

  // 날밑. 굽은 받침이 날을 물고 양옆의 톱니가 죔쇠를 조인다
  f.shell({ closed: true, paint: BR.brass, plain: true, bevel: 0.05, bend: 14, stations: [{ y: 1.86, ring: oval(0.36, 0.44, 2.6) }, { y: 2.12, ring: oval(0.46, 0.82, 2.8) }, { y: 2.5, ring: oval(0.46, 0.92, 3) }, { y: 2.86, ring: oval(0.4, 0.74, 3) }, { y: 3.1, ring: oval(0.36, 0.7, 3) }] });
  f.shell({ closed: true, paint: BR.gold, plain: true, bevel: 0.03, bend: 16, stations: [{ y: 2.78, ring: oval(0.47, 0.84, 3) }, { y: 2.94, ring: oval(0.45, 0.82, 3) }] });
  for (const x of [1, -1]) {
    const g = f.sub([x * 0.44, 2.34, 0], [0, 0, -x * 90]);
    g.lathe([0, 0, 0], [[0.4, -0.06], [0.42, 0.06], [0.34, 0.12], [0.3, 0.06], [0, 0.06]], BR.bronze, { seg: 24, paints: { 1: BR.trim, 2: BR.trim, 3: BR.dark } });
    cog(g, [0, 0.1, 0], 0.26, 0.1, 10, undefined, { rot: [90, 0, 0], spokes: 0, hub: 0.46, tooth: BR.trim });
    bolts(g, [0, 0.06, 0], 0.36, 6, 0.03);
  }
  // 두 뿔. 날 쪽이 길고, 끝이 앞으로 휜다
  for (const [z, k] of [[1, 1], [-1, 0.7]] as const) {
    const horn = (w: number, d: number): Knot[] => [[0, d, 0.03], [w, 0.02, 0.03], [w * 0.7, -d], [-w * 0.7, -d], [-w, 0.02, 0.03]];
    f.shell({
      closed: true, plain: true, paint: BR.brass, bevel: 0.03, bend: 13,
      stations: [
        { at: [0, 2.3, z * 0.7], rot: [z * 74, 0, 0], ring: horn(0.24, 0.22) }, { at: [0, 2.42, z * 1.16], rot: [z * 52, 0, 0], ring: horn(0.22, 0.2) }, { at: [0, 2.42 + 0.56 * k, z * 1.5], rot: [z * 12, 0, 0], ring: horn(0.18, 0.17) },
        { at: [0, 2.42 + 1.4 * k, z * 1.46], rot: [-z * 10, 0, 0], ring: horn(0.12, 0.12) }, { at: [0, 2.42 + 2.5 * k, z * 1.2 + 0.1], rot: [-z * 14, 0, 0], ring: horn(0.012, 0.012) },
      ],
    });
    f.sub([0, 2.42 + 0.3 * k, z * 1.42], [z * 28, 0, 0]).shell({ closed: true, plain: true, paint: BR.gold, bevel: 0.02, stations: [{ y: -0.09, ring: oval(0.25, 0.23, 3, 12) }, { y: 0.09, ring: oval(0.235, 0.215, 3, 12) }] });
  }

  // 날의 등을 따라 오르는 황동 등뼈. 위로 갈수록 가늘어지고, 집게발 셋이 결정을 문다
  const spine = (y: number, w: number, d: number): { y: number; ring: Knot[] } => ({ y, ring: [[w, 0.3 * d, 0.02], [w * 1.1, -0.2 * d], [w * 0.62, -d, 0.03], [-w * 0.62, -d, 0.03], [-w * 1.1, -0.2 * d], [-w, 0.3 * d, 0.02]].map(([x, z, c]) => (c ? [x!, z! + mix(BACK, y) + 0.1, c] : [x!, z! + mix(BACK, y) + 0.1]) as Knot) });
  f.shell({ closed: true, plain: true, paint: BR.brass, bevel: 0.04, bend: 14, stations: [spine(2.9, 0.33, 0.52), spine(4.4, 0.3, 0.42), spine(6.4, 0.25, 0.34), spine(8.4, 0.19, 0.27), spine(9.7, 0.1, 0.16), spine(10.3, 0.02, 0.04)] });
  for (const [y, k] of [[4.1, 1], [5.9, 0.84], [7.7, 0.68]] as const) {
    const z = mix(BACK, y) + 0.1;
    f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.03, bend: 18, stations: [{ y: y - 0.2 * k, ring: oval(0.36 * k, 0.4 * k, 3).map(([a, b]) => [a, b + z - 0.06] as const) }, { y: y + 0.2 * k, ring: oval(0.34 * k, 0.38 * k, 3).map(([a, b]) => [a, b + z - 0.06] as const) }] });
    for (const x of [1, -1]) {
      const claw = (w: number, d: number): Knot[] => [[w, 0.0], [0, d, 0.02], [-w, 0.0], [0, -d * 0.7]];
      f.shell({
        closed: true, plain: true, paint: BR.gold, bevel: 0.018, bend: 20,
        stations: [{ at: [x * 0.27 * k, y, z + 0.1], rot: [70, x * 6, 0], ring: claw(0.15 * k, 0.09) }, { at: [x * (0.25 * k + 0.05), y + 0.12, z + 0.46 * k], rot: [66, x * 4, 0], ring: claw(0.13 * k, 0.08) }, { at: [x * (0.18 * k + 0.05), y + 0.34 * k, z + 0.86 * k], rot: [58, -x * 12, 0], ring: claw(0.08 * k, 0.05) }, { at: [x * (0.12 * k + 0.05), y + 0.56 * k, z + 1.12 * k], rot: [50, -x * 14, 0], ring: claw(0.012, 0.01) }],
      });
      bolt(f, [x * 0.35 * k, y, z - 0.1], 0.05, BR.trim);
    }
  }

  // 수정. 단면은 능선이 뚜렷한 마름모이고, 앞뒤 능선의 자리가 조금 다르다
  const g = new Frame(edge, [0, 0, 0]);
  const cut = BR.crystal;
  const slab = (y: number, k = 0): [number, number][] => {
    const [a, b, h] = [mix(EDGE, y), mix(BACK, y), mix(HALF, y) + k];
    const span = a - b;
    return [[0, a - 0.004], [h * 0.34, a - span * 0.2], [h, b + span * 0.44], [h * 0.8, b + span * 0.2], [0, b], [-h * 0.72, b + span * 0.24], [-h, b + span * 0.52], [-h * 0.34, a - span * 0.22]];
  };
  /** 결정 하나. 아래위 끝은 기운 단층이고, 옆으로 살짝 어긋나 있다. */
  const shard = (from: number, to: number, tilt: readonly [number, number], slip: readonly [number, number], glow: number, face: Paint): void => {
    const n = Math.max(2, Math.ceil((to - from) / 1.4));
    g.shell({
      closed: true, plain: true, paint: { ...cut, glow }, caps: [face, face], bevel: 0.012, bend: 60,
      stations: Array.from({ length: n + 1 }, (_, i) => {
        const y = from + ((to - from) * i) / n;
        const lean = i === 0 ? tilt[0] : i === n ? tilt[1] : 0;
        return { at: [slip[0], y, slip[1]] as Vec3, rot: [lean, 0, 0] as Vec3, ring: facets(slab(y), 0.006) };
      }),
    });
    // 면마다 품은 빛이 달라 깎인 돌로 보인다
    for (const [i, k] of [[1, 0.4], [2, 2.1], [5, 1.6], [6, 0.5]] as const) g.shell({
      plain: true, paint: { ...cut, glow: glow * k }, bend: 60, out: [i < 4 ? 1 : -1, 0, 0],
      stations: Array.from({ length: n + 1 }, (_, j) => {
        const y = from + 0.03 + ((to - from - 0.06) * j) / n;
        const lean = j === 0 ? tilt[0] : j === n ? tilt[1] : 0;
        return { at: [slip[0], y, slip[1]] as Vec3, rot: [lean, 0, 0] as Vec3, ring: slab(y, 0.012).slice(i, i + 2) };
      }),
    });
  };
  const fault: Paint = { ...cut, glow: 1.5, edge: 1 };
  shard(2.84, 6.5, [0, -26], [0.02, 0.02], 0.32, fault);
  shard(6.62, 10.5, [-26, 30], [-0.035, -0.05], 0.5, fault);
  shard(10.62, BLADE.tip, [30, 0], [0.03, 0.03], 0.75, fault);
  // 베는 날의 끝선과 속에 비치는 심지
  const line = (from: number, to: number, slip: number): void => {
    const n = Math.max(2, Math.ceil((to - from) / 1.2));
    g.shell({ closed: true, plain: true, paint: { ...cut, glow: 1.9, edge: 1 }, bevel: 0.004, bend: 60, stations: Array.from({ length: n + 1 }, (_, i) => {
      const y = from + ((to - from) * i) / n, z = mix(EDGE, y) + slip;
      return { y, ring: facets([[0, z + 0.03], [0.05, z - 0.17], [-0.05, z - 0.17]], 0.004) };
    }) });
  };
  line(3.3, 6.2, 0.02); line(6.95, 10.1, -0.05); line(11.1, 14.4, 0.03);
  // 등에서 갈라져 나온 작은 결정 둘
  for (const [y, z, long, lean] of [[9.9, -0.74, 1.9, -17], [8.9, -0.66, 1.1, -26]] as const) {
    g.sub([0.02, y, z], [lean, 0, 0]).shell({ closed: true, plain: true, paint: { ...cut, glow: 0.7 }, bevel: 0.01, bend: 60, stations: [{ y: 0, ring: facets([[0, 0.16], [0.12, 0], [0, -0.14], [-0.12, 0.02]], 0.01) }, { y: long * 0.62, ring: facets([[0, 0.13], [0.09, 0], [0, -0.11], [-0.09, 0.02]], 0.01) }, { y: long, ring: facets([[0, 0.012], [0.01, 0], [0, -0.012], [-0.01, 0]], 0.003) }] });
  }
  return { body, edge };
}
