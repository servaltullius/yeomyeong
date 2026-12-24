import { arc, oval, type Knot } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, Frame } from './brass';
import { drape, flank, keeled, sym } from './plates';
import { bolt, boot, cog, hose, pivot, ram } from './works';

/** 수염 한 가닥. 마름모 비늘이 기왓장처럼 겹쳐 내려가고 끝을 금고리가 문다. */
function braid(f: Frame, at: Vec3, rot: Vec3, w: number, long: number, scales: number, paint: Paint): void {
  const g = f.sub(at, rot);
  const pitch = long / scales;
  g.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.02, bend: 30, stations: [{ y: -long, ring: oval(w * 0.24, 0.07, 3, 8) }, { y: 0, ring: oval(w * 0.42, 0.1, 3, 8) }] });
  // 아래 비늘부터 놓아 위의 것이 덮는다
  for (let i = scales - 1; i >= 0; i--) {
    const k = 1 - (i / scales) * 0.42;
    const h = pitch * 1.5;
    g.sub([0, -i * pitch, 0.05], [-9, 0, 0]).shell({
      thick: 0.05, plain: true, paint, back: BR.dark, bevel: 0.022, bend: 26,
      stations: [{ y: -h, ring: keeled(w * 0.5 * k, 0.1, 0.05, { span: 82, near: 20, n: 2, crease: 0.02 }) }, { y: 0, ring: keeled(w * 0.42 * k, 0.09, 0.03, { span: 82, near: 20, n: 2, crease: 0.02 }) }],
      lo: [[0, 0.46], [0.5, 0, 1], [1, 0.46]], hem: { width: [0, 0, 0.045, 0], height: 0.02, paint: BR.trim },
    });
  }
  g.lathe([0, -long * 1.03, 0.04], [[w * 0.22, 0.06], [w * 0.32, 0.03], [w * 0.32, -0.05], [w * 0.24, -0.09], [w * 0.2, -0.2], [0, -0.3]].reverse() as [number, number][], BR.gold, { seg: 12 });
}

/**
 * 옛 왕의 얼굴을 본뜬 투구. 정수리에서 콧등까지 능선 하나로 내려오는 이마 껍질이 뺨판을 덮고, 뺨판이 뒷목의 비늘을 덮는다.
 * 눈은 튀어나온 눈두덩 밑의 깊은 틈이다.
 */
export function head(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 목: 주름 덮개를 고리 둘이 문다
  boot(f, [0, -0.5, -0.06], [0, 0.42, -0.04], 0.6, 0.5, 6);
  f.lathe([0, 0.34, -0.04], [[0.5, 0], [0.66, 0.02], [0.68, 0.1], [0.6, 0.18], [0.46, 0.18]], BR.bronze, { seg: 26, paints: { 1: BR.trim } });
  // 머리통. 판 사이의 그늘이 된다
  f.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.06, bend: 18, stations: [{ y: 0.36, ring: oval(0.52, 0.56, 2.8) }, { y: 0.8, ring: oval(0.68, 0.72, 2.8) }, { y: 1.4, ring: oval(0.74, 0.78, 2.8) }, { y: 2.0, ring: oval(0.6, 0.66, 2.6) }], at: [0, 0, -0.1] });

  // 이마 껍질. 눈두덩에서 앞으로 나왔다가 정수리로 물러난다
  const dome = (w: number, d: number, keel: number, dz: number): Knot[] => keeled(w, d, keel, { span: 128, pow: 2.3, near: 17, n: 4, crease: 0.05, dz });
  const helm = f.shell({
    thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05, bend: 12,
    stations: [{ y: 1.34, ring: dome(0.98, 1.06, 0.2, -0.02) }, { y: 1.62, ring: dome(0.96, 1.02, 0.16, -0.06) }, { y: 2.0, ring: dome(0.84, 0.88, 0.13, -0.12) }, { y: 2.34, ring: dome(0.62, 0.64, 0.1, -0.2) }, { y: 2.58, ring: dome(0.3, 0.32, 0.06, -0.28) }],
    // 눈두덩은 바깥이 높고 안쪽이 낮다
    lo: [[0, 0.02], [0.2, 0.05], [0.36, 0.16], [0.5, 0, 1], [0.64, 0.16], [0.8, 0.05], [1, 0.02]],
    hem: { width: [0, 0, 0.12, 0], height: 0.06, paint: BR.gold },
    marks: [{ s: [0.484, 0.516], t: [0.3, 0.62], depth: 0.05, slope: 0.03, paint: BR.vein, plain: true }],
  });
  // 관. 이마 껍질에 두른 두 단의 띠와, 앞쪽에 선 낮은 톱니
  for (const [y, w, d, dz, paint] of [[1.78, 0.97, 1.02, -0.08, BR.bronze], [1.92, 0.93, 0.97, -0.11, BR.gold]] as const) {
    f.shell({ thick: 0.07, plain: true, paint, back: BR.dark, bevel: 0.025, bend: 16, stations: [{ y, ring: dome(w, d, 0.14, dz) }, { y: y + 0.13, ring: dome(w - 0.04, d - 0.04, 0.13, dz - 0.02) }] });
  }
  // 볏의 뿌리를 문 덮개. 앞뒤 껍질이 정수리에서 만나지 않아 이것이 없으면 위에서 속이 들여다보인다
  f.lathe([0, 2.5, -0.24], [[0.36, -0.06], [0.36, 0.02], [0.24, 0.1], [0, 0.13]], BR.bronze, { seg: 16, paints: { 1: BR.trim } });
  // 볏. 이마에서 솟아 뒤로 눕는 칼날
  const crest: [number, number][] = [[0.86, 1.86], [0.84, 2.3], [0.62, 2.86], [0.18, 3.42], [-0.42, 3.86], [-0.2, 3.3], [-0.3, 2.86], [-0.62, 2.5], [-0.5, 2.3], [0.1, 2.3]];
  f.extrude(crest, 0.13, [0, 0, -0.02], BR.brass, { rot: [0, -90, 0], bevel: 0.045, edgePaint: BR.gold });
  f.extrude([[0.8, 1.9], [0.76, 2.24], [0.54, 2.66], [0.2, 2.96], [0.06, 2.5], [0.3, 2.2]], 0.24, [0, 0, -0.02], BR.bronze, { rot: [0, -90, 0], bevel: 0.05 });
  sym(s, (k) => {
    // 볏 옆으로 낮게 누운 깃. 이마에서 시작해 머리를 타고 뒤로 빠진다
    k.sub([0.57, 1.99, -0.1], [0, -14, -20]).extrude([[0.6, -0.08], [0.5, 0.2], [0.2, 0.46], [-0.26, 0.6], [-0.94, 0.62], [-0.6, 0.36], [-0.5, 0.02], [0, -0.14]], 0.1, [0, 0, 0], BR.brass, { rot: [0, -90, 0], bevel: 0.035, edgePaint: BR.gold });
    // 눈. 눈두덩 밑 깊은 틈에 바깥이 높은 쐐기로 켜진다
    k.sub([0.36, 1.3, 0.75], [4, 14, 0]).extrude([[-0.23, -0.07], [0.02, -0.06], [0.25, 0.06], [0.27, 0.12], [0, 0.06], [-0.2, 0.0]], 0.08, [0, 0, 0], BR.heart, { bevel: 0.012 });
    // 눈 밑을 받치는 얇은 뼈
    k.sub([0.4, 1.16, 0.82], [0, 20, 9]).box([0.56, 0.08, 0.2], [0, 0, 0], BR.bronze, { bevel: 0.03, cut: [[1, 0, 1, 0.8]] });
    // 뺨판. 관자놀이에서 턱까지 한 장으로 내려온다
    const cheekRing = (w: number, d: number, from: number, dz: number): Knot[] => flank(from, 132, w, d, 0.06, { near: 22, n: 3 }).map(([x, z, c]) => (c ? [x, z + dz, c] : [x, z + dz]));
    const p = k.shell({
      thick: 0.1, paint: BR.brass, back: BR.dark, bevel: 0.04, bend: 13, out: [1, 0, 0.4],
      stations: [{ y: 0.12, ring: cheekRing(0.62, 0.86, 30, 0.02) }, { y: 0.56, ring: cheekRing(0.8, 0.9, 28, 0) }, { y: 1.0, ring: cheekRing(0.9, 0.94, 33, -0.03) }, { y: 1.52, ring: cheekRing(0.9, 0.9, 40, -0.06) }],
      lo: [[0, 0], [0.4, 0.1], [0.7, 0.34], [1, 0.5]], hi: [[0, 0.78], [0.22, 0.92], [1, 1]],
      hem: { width: [0.09, 0.08, 0.09, 0], height: 0.045, paint: BR.trim },
    });
    for (const t of [0.56, 0.66, 0.76]) bolt(k.onto(p.stand(0.86, t)), [0, 0, 0], 0.04);
    // 귀 자리의 둥근 창. 고개를 돌리는 톱니가 들여다보인다
    k.lathe([0.86, 1.34, -0.2], [[0.38, 0], [0.4, 0.05], [0.4, 0.14], [0.34, 0.18], [0.3, 0.14], [0.28, 0.02], [0, 0.02]], BR.bronze, { rot: [0, 0, -90], seg: 26, paints: { 2: BR.trim, 3: BR.trim, 5: BR.dark } });
    cog(k, [0.93, 1.34, -0.2], 0.25, 0.09, 10, undefined, { rot: [0, 90, 0], spokes: 0, hub: 0.4, tooth: BR.trim });
    // 콧수염. 코 밑에서 갈라져 뺨판의 앞선을 따라 떨어지는 두 겹의 날
    const blade = (w: number, d: number): Knot[] => [[0, d, 0.02], [w, 0, 0.02], [0, -d * 0.6], [-w, 0, 0.02]];
    for (const [out, long, paint] of [[0.09, 0.82, BR.bronze], [0, 1, BR.gold]] as const) k.shell({
      closed: true, plain: true, paint, bevel: 0.015, bend: 20, at: [out, -out * 0.4, -out * 0.5],
      stations: [{ at: [0.03, 0.86, 0.98], rot: [0, 0, -70], ring: blade(0.1, 0.1) }, { at: [0.24, 0.76 + (1 - long) * 0.1, 0.99], rot: [0, 12, -122], ring: blade(0.15, 0.1) }, { at: [0.45, 0.86 - 0.42 * long, 0.92], rot: [0, 22, -152], ring: blade(0.14, 0.08) }, { at: [0.56, 0.86 - 0.94 * long, 0.94], rot: [-8, 24, -172], ring: blade(0.015, 0.012) }],
    });
    // 고개를 미는 짧은 통과 턱 밑의 관
    ram(k, [0.62, -0.42, -0.66], [0.52, 0.42, -0.62], 0.1);
    hose(k, [[0.44, 0.42, 0.34], [0.6, 0.12, 0.5], [0.66, -0.26, 0.42], [0.52, -0.5, 0.2]], 0.085);
  });
  // 콧날. 이마 능선이 그대로 이어져 내려온다
  f.shell({
    closed: true, plain: true, paint: BR.gold, bevel: 0.03, bend: 16, at: [0, 0, 0.78],
    stations: [{ y: 0.82, ring: [[0, 0.34, 0.03], [0.15, 0.16, 0.03], [0.12, -0.08], [-0.12, -0.08], [-0.15, 0.16, 0.03]] }, { y: 0.94, ring: [[0, 0.4, 0.03], [0.14, 0.16, 0.03], [0.12, -0.08], [-0.12, -0.08], [-0.14, 0.16, 0.03]] }, { y: 1.5, ring: [[0, 0.33, 0.03], [0.09, 0.18, 0.03], [0.1, -0.08], [-0.1, -0.08], [-0.09, 0.18, 0.03]] }],
  });
  // 다문 입의 그늘과 아랫입술
  f.box([0.46, 0.08, 0.16], [0, 0.63, 0.82], BR.dark, { bevel: 0.01 });
  f.box([0.34, 0.12, 0.2], [0, 0.53, 0.86], BR.bronze, { bevel: 0.04, cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74]] });
  // 수염. 가운데가 가장 길고, 화로의 테 바로 위에서 끝난다
  for (const side of [1, -1]) braid(f, [side * 0.31, 0.52, 0.82], [-27, side * 15, side * 4], 0.46, 1.04, 4, BR.bronze);
  braid(f, [0, 0.54, 0.9], [-30, 0, 0], 0.56, 1.32, 4, BR.brass);

  // 볏 밑까지 뒤통수를 다 덮는 판과, 뒷목을 따라 미끄러지는 비늘 석 장
  f.shell({ thick: 0.1, paint: BR.bronze, back: BR.dark, bevel: 0.045, plain: true, stations: [{ y: 0.86, ring: arc(124, 236, 0.88, 0.94, { n: 6 }) }, { y: 1.5, ring: arc(124, 236, 0.9, 0.98, { n: 6 }) }, { y: 2.1, ring: arc(124, 236, 0.78, 0.92, { n: 6 }) }, { y: 2.42, ring: arc(124, 236, 0.58, 0.8, { n: 6 }) }, { y: 2.62, ring: arc(124, 236, 0.3, 0.56, { n: 6 }) }], hem: { width: [0, 0, 0.09, 0], height: 0.045, paint: BR.trim } });
  for (let i = 2; i >= 0; i--) drape(f, [0, 0.98 - i * 0.27, -0.78 - i * 0.09], [-13 - i * 5, 180, 0], 0.7 + i * 0.08, 0.36, 0.42, { span: 78, flare: 1.08, point: 0.16, plain: true, thick: 0.07, paint: i % 2 ? BR.bronze : BR.brass, hem: [0, 0, 0.06, 0] });
  pivot(f, [0, 0.36, -0.52], 0.12, 1.2, undefined, { studs: 0 });
  for (const k of [0.1, 0.16, 0.84, 0.9]) bolt(f.onto(helm.stand(k, 0.22)), [0, 0, 0], 0.045);
  return s;
}
