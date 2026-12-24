import { arc, oval, shape, type Knot } from '../geo/shell';
import { Sink } from '../geo/solid';
import { BR, Frame } from './brass';
import { flank, keeled, vent } from './plates';
import { bolt, boot, cheek, hose, pivot, ram } from './works';

/** 앞과 바깥만 감싼 허벅지. 안쪽과 뒤로 뼈대와 관이 드러난다. */
export function thigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 뼈대: 엉덩이 축에서 내려온 기둥이 무릎의 갈래로 벌어진다
  f.lathe([0, 0, 0], [[0.7, -2.8], [0.7, -2.56], [0.5, -2.4], [0.5, -1.8], [0.58, -1.76], [0.58, -1.54], [0.5, -1.5], [0.5, -1.06], [0.62, -1.0], [0.62, -0.7], [0.5, -0.3], [0, -0.3]], BR.iron, { seg: 22, paints: { 4: BR.trim } });
  f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.05, bend: 14, stations: [{ y: -3.05, ring: oval(0.86, 0.6, 4) }, { y: -2.6, ring: oval(0.8, 0.66, 4) }, { y: -2.3, ring: oval(0.6, 0.56, 3) }] });
  for (const x of [-0.72, 0.72]) cheek(f, [x, -3.7, 0], 0.74, 1.0, 0.28, undefined, { foot: 0.86, holes: false });
  // 앞에서 바깥으로 도는 큰 판
  const plate = (w: number, d: number, k: number): Knot[] => [...arc(-62, -16, w, d, { n: 3, pow: 2.3 }), [0.06, d + k, 0.07], ...arc(24, 78, w, d, { n: 3, pow: 2.3 }), [w * 1.07, -d * 0.05, 0.07], ...arc(112, 152, w, d, { n: 3, pow: 2.3 })];
  const g = f.shell({
    at: [0.04, 0, 0], thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05,
    stations: [{ y: -3.12, ring: plate(0.98, 0.98, 0.1) }, { y: -2.6, ring: plate(1.04, 1.06, 0.14) }, { y: -1.6, ring: plate(1.2, 1.24, 0.16) }, { y: -0.7, ring: plate(1.18, 1.2, 0.14) }, { y: -0.2, ring: plate(1.06, 1.06, 0.1) }],
    lo: [[0, 0.12], [0.16, 0.02], [0.34, 0], [0.6, 0.02], [1, 0.16]], hi: [[0, 0.84], [0.34, 1], [0.68, 0.96], [1, 0.8]],
    hem: { width: [0.13, 0.13, 0.17, 0.12], height: 0.055, paint: BR.trim },
  });
  for (const k of [0.46, 0.5, 0.54, 0.58]) bolt(f.onto(g.stand(k, 0.1)), [0, 0, 0], 0.055);
  // 무릎 위로 겹친 마디. 굽히면 이 밑으로 무릎 덮개가 들어간다. 옆으로는 무릎축의 덮개 앞에서 멈춘다
  const lap = (d: number, k: number): Knot[] => [...arc(-54, -16, 0.92, d, { n: 3, pow: 2.3 }), [0.06, d + k, 0.07], ...arc(24, 50, 0.92, d, { n: 2, pow: 2.3 })];
  f.shell({ at: [0.02, 0, 0], thick: 0.1, paint: BR.bronze, bevel: 0.035, plain: true, stations: [{ y: -3.42, ring: lap(0.96, 0.12) }, { y: -2.86, ring: lap(0.96, 0.1) }], lo: [[0, 0.24], [0.54, 0], [1, 0.24]], hem: { width: [0, 0, 0.09, 0], height: 0.04, paint: BR.trim } });
  // 뒤로 지나는 관과 그것을 문 받침
  for (const [x, r] of [[-0.3, 0.13], [0.02, 0.1], [0.32, 0.13]] as const) hose(f, [[x * 1.2, -0.5, -0.7], [x, -1.1, -0.86], [x, -1.8, -0.84], [x * 0.9, -2.5, -0.62]], r);
  f.box([1.1, 0.2, 0.42], [0, -1.44, -0.72], BR.bronze, { bevel: 0.05, cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8]] });
  for (const x of [-0.42, 0.42]) bolt(f.sub([x, -1.44, -0.93], [-90, 0, 0]), [0, 0, 0], 0.05);
  return s;
}

/** 정강이. 앞은 능선이 선 큰 판, 뒤는 증기통이 박힌 종아리다. */
export function shin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  pivot(f, [0, 0, 0], 0.66, 2.06, undefined, { barrel: 0.52, crown: 1.16 });
  // 무릎축을 문 뼈대가 발목까지 내려간다
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, bend: 14, stations: [{ y: -4.3, ring: oval(0.4, 0.42, 3) }, { y: -3.0, ring: oval(0.42, 0.5, 3) }, { y: -1.2, ring: oval(0.46, 0.6, 3) }, { y: -0.3, ring: oval(0.44, 0.52, 3) }] });
  // 종아리: 뒤로 부푼 몸통에 살을 낸 판. 몸통은 옆판의 뒤쪽 테 안에 든다
  f.shell({
    closed: true, paint: BR.bronze, bevel: 0.07, plain: true,
    stations: [{ y: -3.5, ring: oval(0.6, 0.5, 2.8) }, { y: -2.9, ring: shape(oval(0.76, 0.72, 2.8), 1, 1, 0, -0.32) }, { y: -1.9, ring: shape(oval(0.8, 0.82, 2.8), 1, 1, 0, -0.44) }, { y: -1.1, ring: shape(oval(0.82, 0.66, 2.8), 1, 1, 0, -0.34) }, { y: -0.72, ring: shape(oval(0.54, 0.4, 2.8), 1, 1, 0, -0.2) }],
  });
  for (let i = 0; i < 5; i++) {
    const y = -1.36 - i * 0.26, k = 1 - Math.abs(i - 1.9) * 0.055;
    f.shell({ at: [0, y, -0.42], thick: 0.07, plain: true, bevel: 0.025, paint: i % 2 ? BR.brass : BR.bronze, stations: [{ y: -0.2, ring: arc(118, 242, 1.1 * k, 0.98 * k, { n: 7, pow: 2.6 }) }, { y: 0.09, ring: arc(118, 242, 1.0 * k, 0.86 * k, { n: 7, pow: 2.6 }) }] });
  }
  for (const x of [0.46, -0.46]) {
    vent(f, [x, -3.06, -1.24], [36, 0, 0], 0.36, 0.54);
    hose(f, [[x, -2.96, -1.16], [x * 1.1, -2.6, -1.12], [x * 1.5, -2.2, -0.96]], 0.12, undefined, { ends: 1 });
  }
  // 옆판. 앞판 밑으로 들어가고, 아래 끝이 비스듬히 잘려 발목을 드러낸다
  for (const x of [1, -1]) {
    const side = (w: number, d: number): Knot[] => flank(38, 140, w, d, 0.05, { near: 20, n: 3 }).map(([a, z, c]) => (c ? [a * x, z, c] : [a * x, z]));
    const p = f.shell({
      thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05, out: [x, 0, 0],
      stations: [{ y: -4.0, ring: side(1.1, 1.12) }, { y: -3.2, ring: side(0.98, 1.0) }, { y: -2.1, ring: side(1.08, 1.12) }, { y: -1.2, ring: side(1.12, 1.16) }, { y: -0.66, ring: side(1.02, 1.08) }],
      lo: [[0, 0], [0.5, 0.05], [1, 0.3]], hi: [[0, 1], [0.6, 0.98], [1, 0.8]], hem: { width: [0, 0.14, 0.15, 0.12], height: 0.055, paint: BR.trim },
      marks: [0.42, 0.5, 0.58, 0.66].map((t) => ({ s: [0.62, 0.86] as const, t: [t, t + 0.05] as const, depth: 'open' as const, corner: 0.05, paint: BR.bronze })),
    });
    for (const k of [0.36, 0.48, 0.6]) bolt(f.onto(p.stand(k, 0.14)), [0, 0, 0], 0.055);
    // 앞판과 옆판 사이의 골. 바닥에서 심장의 힘이 흐른다
    f.shell({ plain: true, paint: BR.vein, out: [x, 0, 1], stations: [{ y: -3.3, ring: arc(43 * x, 52 * x, 1.08, 1.09, { n: 3 }) }, { y: -2.1, ring: arc(43 * x, 52 * x, 1.17, 1.21, { n: 3 }) }, { y: -1.3, ring: arc(43 * x, 52 * x, 1.21, 1.25, { n: 3 }) }] });
  }
  // 앞판: 무릎 밑에서 발등까지 내려오는 쟁기날. 능선 하나뿐이다
  const blade = (w: number, d: number, k: number, dz = 0): Knot[] => keeled(w, d, k, { span: 47, near: 14, n: 3, dz });
  const g = f.shell({
    thick: 0.17, paint: BR.brass, back: BR.dark, bevel: 0.07,
    stations: [{ y: -4.42, ring: blade(1.42, 1.46, 0.36, 0.1) }, { y: -3.9, ring: blade(1.26, 1.28, 0.3, 0.06) }, { y: -3.1, ring: blade(1.16, 1.18, 0.3, 0.02) }, { y: -2.1, ring: blade(1.26, 1.3, 0.34) }, { y: -1.2, ring: blade(1.3, 1.34, 0.38) }, { y: -0.36, ring: blade(1.18, 1.26, 0.38) }],
    lo: [[0, 0.16], [0.5, 0, 1], [1, 0.16]], hi: [[0, 0.86], [0.5, 1, 1], [1, 0.86]],
    hem: { width: [0.13, 0.13, 0.17, 0.15], height: 0.06, paint: BR.trim },
  });
  for (const k of [0.3, 0.42, 0.58, 0.7]) bolt(f.onto(g.stand(k, 0.84)), [0, 0, 0], 0.06);
  // 무릎 덮개: 위로 솟은 방패. 두 겹이다
  const knee = f.sub([0, 0.08, 0.36], [-6, 0, 0]);
  knee.shell({
    thick: 0.14, paint: BR.brass, back: BR.dark, bevel: 0.055,
    stations: [{ y: -0.92, ring: keeled(0.7, 0.78, 0.16, { span: 74 }) }, { y: -0.3, ring: keeled(0.98, 0.98, 0.26, { span: 74 }) }, { y: 0.4, ring: keeled(0.96, 0.98, 0.3, { span: 74 }) }, { y: 1.1, ring: keeled(0.62, 0.8, 0.26, { span: 74 }) }],
    lo: [[0, 0.24], [0.5, 0, 1], [1, 0.24]], hi: [[0, 0.62], [0.3, 0.78], [0.5, 1, 1], [0.7, 0.78], [1, 0.62]],
    hem: { width: 0.12, height: 0.06, paint: BR.trim },
  });
  knee.shell({
    at: [0, 0.04, 0.12], thick: 0.16, paint: BR.bronze, bevel: 0.05, plain: true,
    stations: [{ y: -0.5, ring: keeled(0.62, 0.92, 0.2, { span: 36, near: 26, n: 3 }) }, { y: 0.1, ring: keeled(0.8, 1.02, 0.26, { span: 36, near: 26, n: 3 }) }, { y: 0.66, ring: keeled(0.6, 0.94, 0.26, { span: 36, near: 26, n: 3 }) }],
    lo: [[0, 0.3], [0.5, 0, 1], [1, 0.3]], hi: [[0, 0.7], [0.5, 1, 1], [1, 0.7]], hem: { width: 0.07, height: 0.04, paint: BR.trim },
  });
  // 덮개를 무릎축에 매단 팔
  for (const x of [-1, 1]) {
    f.box([0.1, 0.34, 1.0], [x * 0.98, 0.04, 0.5], BR.bronze, { bevel: 0.03, cut: [[0, 1, -1, 0.8], [0, -1, -1, 0.8]] });
    bolt(f.sub([x * 1.03, 0.04, 0.84], [0, 0, -x * 90]), [0, 0, 0], 0.07);
  }
  return s;
}

/** 발. 발등을 덮은 세 마디와 세 갈래 발톱, 뒤로 뻗은 며느리발톱. */
export function foot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  pivot(f, [0, 0, 0], 0.46, 1.84, undefined, { barrel: 0.5, crown: 1.24, studs: 5 });
  boot(f, [0, 0.16, 0], [0, 0.74, 0], 0.6, 0.5, 4);
  // 발목을 젖히면 주름관의 입이 드러난다
  f.lathe([0, 0.7, 0], [[0.48, 0], [0, 0]], BR.dark, { seg: 24 });
  // 발목축을 문 갈래. 발바닥 틀에서 솟는다
  for (const x of [-0.62, 0.62]) cheek(f, [x, 0, 0], 0.56, 0.84, 0.26, undefined, { foot: 1.5, holes: false });
  // 앞뒤로 누운 자리. 안에서는 +y가 앞, -z가 위다
  const lie = f.sub([0, -1.08, 0], [90, 0, 0]);
  const low = (w: number, h: number, k = 0.62): Knot[] => ([[-w, 0], [-w, -h * 0.5], [-w * k, -h], [w * k, -h], [w, -h * 0.5], [w, 0]] as const).map(([x, z]) => [x, z, 0.05]);
  // 바닥을 띄운 단면. 딛는 굽과 같은 높이에 겹친 바닥은 지글거린다
  const lift = (w: number, h: number, up: number, k?: number): Knot[] => shape(low(w, h - up, k), 1, 1, 0, -up);
  // 발바닥 틀: 뒤꿈치에서 발볼까지 이어진 낮은 쇠틀
  const sole = (w: number, h: number): Knot[] => lift(w, h, 0.09);
  lie.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, stations: [{ y: -1.16, ring: sole(0.5, 0.4) }, { y: -0.7, ring: sole(0.8, 0.52), crease: 0.05 }, { y: 0.6, ring: sole(0.92, 0.56), crease: 0.05 }, { y: 1.6, ring: sole(1.0, 0.4) }] });
  // 발바닥. 날아오르면 보이는 곳이다. 딛는 굽과 가운데의 충격 받이
  for (const [z, w, d] of [[-0.86, 0.98, 0.34], [-0.42, 1.34, 0.26], [0.72, 1.56, 0.26], [1.12, 1.66, 0.26], [1.48, 1.7, 0.22]] as const) lie.box([w, d, 0.13], [0, z, -0.065], BR.bronze, { bevel: 0.03, cut: [[1, 1, 0, 0.88], [-1, 1, 0, 0.88], [1, -1, 0, 0.88], [-1, -1, 0, 0.88]] });
  lie.lathe([0, 0.16, 0], [[0.56, -0.14], [0.56, -0.03], [0.46, 0], [0.4, -0.03], [0.34, -0.08], [0.14, -0.08], [0.1, -0.02], [0, -0.02]], BR.bronze, { rot: [90, 0, 0], seg: 26, paints: { 1: BR.trim, 3: BR.dark, 4: BR.dark, 5: BR.trim, 6: BR.trim } });
  // 틀 옆을 덮은 판
  for (const x of [-1, 1]) {
    f.extrude([[-0.86, -1.0], [1.5, -1.0], [1.44, -0.72], [0.5, -0.5], [0.2, -0.3], [-0.42, -0.3], [-0.8, -0.56]].map(([z, y]) => [-z! * x, y!] as const), 0.16, [x * 0.9, 0, 0], BR.brass, { rot: [0, x * 90, 0], bevel: 0.05, edgePaint: BR.trim });
    for (const z of [-0.5, 0.36]) bolt(f.sub([x * 0.98, -0.78, z], [0, 0, -x * 90]), [0, 0, 0], 0.07);
  }
  // 발등을 덮은 마디 셋. 발목 쪽이 앞쪽을 덮는다
  const lame = (w: number, h: number): Knot[] => [...arc(96, 158, w, h, { n: 4, pow: 2.5 }), [0, -h - 0.1, 0.05], ...arc(202, 264, w, h, { n: 4, pow: 2.5 })];
  for (const [from, to, w0, h0, w1, h1] of [[1.0, 1.72, 0.96, 0.58, 1.1, 0.5], [0.58, 1.22, 0.86, 0.82, 1.03, 0.68], [0.14, 0.8, 0.74, 1.06, 0.94, 0.9]] as const) {
    lie.shell({ thick: 0.1, paint: BR.brass, back: BR.dark, bevel: 0.04, plain: true, stations: [{ y: from, ring: lame(w0, h0) }, { y: (from + to) / 2, ring: lame((w0 + w1) * 0.51, (h0 + h1) * 0.505) }, { y: to, ring: lame(w1, h1) }], hem: { width: [0.07, 0.07, 0, 0.1], height: 0.045, paint: BR.trim } });
  }
  lie.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.02, caps: [false, false], stations: [{ y: 0.1, ring: lift(0.6, 0.86, 0.2) }, { y: 1.66, ring: lift(0.94, 0.4, 0.2) }] });
  // 세 갈래 발톱. 마디마다 굴대로 물리고 끝에 닳은 쇠를 씌웠다
  for (const [x, z, turn, w, long] of [[0, 1.74, 0, 0.36, 1], [0.7, 1.52, 13, 0.32, 0.88], [-0.7, 1.52, -13, 0.32, 0.88]] as const) {
    const g = f.sub([x, -1.08, z], [0, turn, 0]).sub([0, 0, 0], [90, 0, 0]);
    g.shell({ closed: true, plain: true, paint: BR.brass, bevel: 0.04, stations: [{ y: -0.28, ring: lift(w * 0.86, 0.44, 0.03, 0.7) }, { y: 0.02, ring: lift(w, 0.54, 0.03, 0.66), crease: 0.04 }, { y: 0.5 * long, ring: lift(w * 1.02, 0.46, 0.03, 0.6) }] });
    g.shell({ closed: true, plain: true, paint: BR.trim, bevel: 0.035, stations: [{ y: 0.44 * long, ring: low(w * 1.12, 0.52, 0.56) }, { y: 0.66 * long, ring: low(w * 1.06, 0.44, 0.5), crease: 0.04 }, { y: 1.24 * long, ring: low(w * 0.34, 0.1, 0.5) }] });
    g.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.03, stations: [{ y: 0.02, ring: lift(w * 0.44, 0.62, 0.1, 0.6) }, { y: 0.42 * long, ring: lift(w * 0.36, 0.54, 0.1, 0.6) }] });
    pivot(g.sub([0, -0.12, -0.26], [0, 0, 0]), [0, 0, 0], 0.17, w * 2.5, undefined, { studs: 0 });
  }
  // 뒤꿈치의 며느리발톱과 그것을 누르는 통
  pivot(f, [0, -0.7, -1.0], 0.24, 1.0, undefined, { studs: 0 });
  const heel = (w: number, d: number): Knot[] => ([[-w, -d], [-w, d * 0.4], [-w * 0.5, d], [w * 0.5, d], [w, d * 0.4], [w, -d]] as const).map(([x, z]) => [x, z, 0.04]);
  f.shell({ closed: true, plain: true, paint: BR.brass, bevel: 0.045, stations: [{ at: [0, -0.66, -0.96], rot: [-96, 0, 0], ring: heel(0.34, 0.3) }, { at: [0, -0.68, -1.42], rot: [-104, 0, 0], ring: heel(0.36, 0.28) }, { at: [0, -0.84, -1.72], rot: [-138, 0, 0], ring: heel(0.28, 0.2) }, { at: [0, -1.08, -1.86], rot: [-166, 0, 0], ring: heel(0.15, 0.08) }] });
  for (const x of [-0.24, 0.24]) ram(f, [x * 1.3, 0.1, -0.56], [x, -0.42, -1.3], 0.1);
  return s;
}
