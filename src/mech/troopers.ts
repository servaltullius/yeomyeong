// 자동인형의 몸. 한 공방에서 나온 형제라 그을린 청동 판과 톱니와 붉은 불은 같고, 멀리서 보이는 꼴은 저마다 다르다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame, RU } from './brass';
import { AFTER, GUARD } from './paints';

/** 한 덩어리로 움직이는 부위들. */
export const LIMBS = [
  'drone',
  'walkerBody', 'walkerGuns', 'walkerThigh', 'walkerShin', 'walkerFoot',
  'turretBase', 'turretHead', 'turretGun',
  'bastionHull', 'bastionGuns', 'bastionThigh', 'bastionShin', 'bastionFoot',
] as const;
export type Limb = (typeof LIMBS)[number];

/** 다리의 틀. hip은 몸 가운데의 바닥에서 잰 엉덩이 자리, foot은 발을 디딜 자리다. 왼쪽 앞다리 기준이고, 나머지는 뒤집는다. */
export interface LegSpec {
  hip: Vec3;
  foot: Vec3;
  thigh: number;
  shin: number;
  /** 바닥에서 발목까지. */
  ankle: number;
}
export const WALKER_LEG: LegSpec = { hip: [1.55, 4.75, -0.1], foot: [1.75, 0, 0.15], thigh: 2.7, shin: 3.1, ankle: 0.75 };
export const BASTION_LEG: LegSpec = { hip: [4.1, 6.3, 3.5], foot: [8.3, 0, 7.1], thigh: 5.2, shin: 7.3, ankle: 1.2 };

type Flat = readonly [number, number];
type Cut = readonly [number, number, number, number];
/** 세로 모서리 넷을 접어 위에서 보면 팔각이 되게 한다. */
const post = (t = 0.8): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞의 두 모서리만 접는다. */
const prow = (t = 0.8): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t]];

/** 왼쪽(+x)만 그려 양쪽에 단다. */
function twin(s: Sink, draw: (f: Frame) => void): void {
  const one = new Sink();
  draw(new Frame(one, [0, 0, 0]));
  s.append(one).append(one.mirrored());
}

/** 네 귀를 접은 네모의 둘레. top은 윗변의 배율이다. */
function octagon(w: number, h: number, corner: number, top = 1): Flat[] {
  const [b, t, y] = [w / 2, (w / 2) * top, h / 2];
  const c = Math.min(corner, t * 0.95, y * 0.95);
  return [[b - c, -y], [b, c - y], [t, y - c], [t - c, y], [c - t, y], [-t, y - c], [-b, c - y], [c - b, -y]];
}

/** 모서리를 살짝 죽인 작은 토막. 상자보다 삼각형이 적고 모서리는 빛난다. */
function brick(f: Frame, [w, h, d]: Vec3, at: Vec3, paint: Paint, rot: Vec3 = [0, 0, 0], edge: Paint = paint): void {
  f.extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, at, paint, { rot, edgePaint: edge, bevel: Math.min(w, h, d) * 0.16 });
}

/** 눕힌 팔각 판. at은 바닥의 가운데다. */
function slab(f: Frame, w: number, h: number, d: number, at: Vec3, paint: Paint, edge: Paint = paint, corner = Math.min(w, d) * 0.24): void {
  f.extrude(octagon(w, d, corner), h, [at[0], at[1] + h / 2, at[2]], paint, { rot: [90, 0, 0], edgePaint: edge, bevel: Math.min(h * 0.3, 0.1) });
}

/** 팔각 판을 아래부터 쌓는다. [너비, 높이, 깊이, 윗면, 옆면]. */
function tiers(f: Frame, at: Vec3, list: readonly (readonly [number, number, number, Paint, Paint?])[], corner = 0.24): void {
  let y = at[1];
  for (const [w, h, d, paint, edge] of list) {
    slab(f, w, h, d, [at[0], y, at[2]], paint, edge, Math.min(w, d) * corner);
    y += h;
  }
}

interface Relief {
  top?: number;
  corner?: number;
  step?: number;
  rise?: number;
  thick?: number;
}
/** 층층이 솟은 돋을판. 겉이 +z를 보고, 첫 장이 바탕이다. */
function plaque(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, paints: readonly Paint[], { top = 1, corner = 0.2, step = 0.14, rise = 0.07, thick = 0.24 }: Relief = {}): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  paints.forEach((paint, i) => {
    const [pw, ph] = [w - step * 2 * i, h - step * 2 * i];
    const deep = i === 0 ? thick : rise * 2;
    g.extrude(octagon(pw, ph, corner * (1 - i * 0.12) * Math.min(pw, ph), top), deep, [0, 0, i === 0 ? 0 : thick / 2 + rise * (i - 1)], paint, { bevel: Math.min(deep * 0.28, 0.06) });
  });
}

/** 네모난 단면의 고리. 축이 +y다. rim은 바깥 옆면이다. */
function hoop(f: Frame, at: Vec3, outer: number, inner: number, h: number, paint: Paint, rim: Paint = paint, rot: Vec3 = [0, 0, 0], seg = 20): void {
  const [y, b] = [h / 2, Math.min(h * 0.2, (outer - inner) * 0.3)];
  f.lathe(at, [[inner, -y], [outer - b, -y], [outer, b - y], [outer, y - b], [outer - b, y], [inner, y], [inner, -y]], paint, { rot, seg, paints: { 1: rim, 2: rim, 3: rim } });
}

/** 통짜 톱니바퀴. 축이 +z다. */
function cog(f: Frame, at: Vec3, r: number, teeth: number, thick: number, paint: Paint, edge: Paint = paint, rot: Vec3 = [0, 0, 0]): void {
  const tall = Math.min(r * 0.2, 0.34);
  const line: Flat[] = [];
  for (let i = 0; i < teeth; i++) {
    for (const [t, k] of [[0.02, r], [0.17, r + tall], [0.43, r + tall], [0.58, r]] as const) {
      const a = ((i + t - 0.3) / teeth) * Math.PI * 2;
      line.push([Math.sin(a) * k, Math.cos(a) * k]);
    }
  }
  f.extrude(line, thick, at, paint, { rot, edgePaint: edge, bevel: Math.min(thick * 0.2, tall * 0.25) });
}

/** 살이 드러난 톱니바퀴. 형제들의 관절마다 달린 공방의 표식이다. 축이 +x이고, at은 안쪽 면의 가운데다. */
function wheel(f: Frame, at: Vec3, r: number, teeth: number, thick: number, spokes: number, paint: Paint = GUARD.under): void {
  const g = new Frame(f.s, f.at(at), f.rot([0, 90, 0]));
  cog(g, [0, 0, thick / 2], r, teeth, thick, paint);
  g.lathe([0, 0, thick], [[r * 0.84, -0.02], [r * 0.84, r * 0.08], [r * 0.68, r * 0.12], [r * 0.64, 0.02], [r * 0.32, 0.02], [r * 0.32, r * 0.22], [r * 0.2, r * 0.3], [0, r * 0.3]], paint, { rot: [90, 0, 0], seg: 14, paints: { 1: GUARD.shell, 2: BR.dark, 3: BR.dark, 5: GUARD.rim, 6: GUARD.rim } });
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * 360;
    brick(g, [r * 0.15, r * 0.4, r * 0.1], [Math.sin(a * DEG) * r * 0.48, Math.cos(a * DEG) * r * 0.48, thick + r * 0.05], GUARD.shell, [0, 0, -a]);
  }
}

/** 고리 둘레에 이를 심는다. 고리의 축은 +y다. */
function cogs(f: Frame, at: Vec3, r: number, teeth: number, w: number, tall: number, h: number, paint: Paint, rot: Vec3 = [0, 0, 0]): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * 360;
    g.extrude([[-w / 2, 0], [w / 2, 0], [w * 0.32, tall], [-w * 0.32, tall]], h, [Math.sin(a * DEG) * r, 0, Math.cos(a * DEG) * r], paint, { rot: [90, a, 0], bevel: Math.min(w, h) * 0.12 });
  }
}

/** 활대 한 장. 뿌리에서 +x로 뻗어 뒤로 휘다가 끝만 앞으로 되휜다. from과 to는 전체 길이에서 차지하는 몫, lift는 겹친 장마다 앞으로 나온 정도다. */
function leaf(f: Frame, [span, sweep, curl]: Vec3, [from, to]: Flat, [deep, thin]: Flat, [tall, low]: Flat, lift: number, paint: Paint, n = 7, edge: Paint = paint): void {
  const line = (k: number): Flat[] => Array.from({ length: n + 1 }, (_, i): Flat => {
    const t = from + ((to - from) * i) / n;
    return [span * t, lift - sweep * t * t + curl * Math.max((t - 0.78) / 0.22, 0) ** 2 + (k * (deep + (thin - deep) * t)) / 2];
  });
  f.s.extrude({ outline: [...line(1), ...line(-1).reverse()], thick: (x) => tall + (low - tall) * (x / span), bevel: Math.min(thin, low) * 0.2, at: f.at([0, 0, 0]), rot: f.rot([90, 0, 0]), paint, edgePaint: edge });
}

/** 공의 옆모습. */
const ball = (r: number, n: number): Flat[] => Array.from({ length: n + 1 }, (_, i): Flat => [Math.sin((i / n) * Math.PI) * r, -Math.cos((i / n) * Math.PI) * r]);

/** 낮게 눌린 팔각 층판 덮개. 아랫장의 테에 녹청이 앉았다. at은 바닥의 가운데다. */
function lid(f: Frame, at: Vec3, w: number, h: number): void {
  tiers(f, at, [[w, h * 0.5, w, GUARD.shell, AFTER.deep], [w * 0.68, h * 0.5, w * 0.68, GUARD.under]]);
}

/** 꼭대기에 뾰족한 못이 선 둥근 지붕. at은 바닥의 가운데다. */
function dome(f: Frame, at: Vec3, r: number, h: number, paint: Paint, rib: Paint, seg = 8, rot: Vec3 = [0, 0, 0]): void {
  f.lathe(at, [[0, 0], [r * 1.08, 0], [r * 1.08, h * 0.1], [r, h * 0.12], [r * 0.93, h * 0.38], [r * 0.68, h * 0.62], [r * 0.3, h * 0.76], [r * 0.12, h * 0.8], [r * 0.16, h * 0.88], [0, h * 1.06]], paint, { rot, seg, paints: { 0: rib, 1: rib, 2: rib, 7: rib, 8: rib } });
}

/** 휜 관. */
function hose(f: Frame, path: readonly Vec3[], r: number, paint: Paint, steps = 9, seg = 8): void {
  f.tube(path, r, paint, { steps, seg });
}
/** 곧은 막대. */
function rod(f: Frame, a: Vec3, b: Vec3, r: number, paint: Paint, seg = 6): void {
  f.tube([a, b], r, paint, { steps: 1, seg });
}

/** 포구나 관의 입. 검은 구멍의 밑동만 안쪽 벽을 따라 달아 있다. 입구가 +z를 보고, at은 입구의 가운데다. deep은 구멍의 깊이다. */
function mouth(f: Frame, at: Vec3, r: number, long: number, paint: Paint, rim: Paint, seg = 10, rot: Vec3 = [0, 0, 0], deep = Math.min(long * 0.8, r * 1.8)): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const lip = Math.min(long * 0.3, r * 0.9);
  g.lathe([0, 0, 0], [[r * 0.76, -long], [r * 0.76, -lip * 1.3], [r, -lip], [r, 0], [r * 0.62, 0], [r * 0.58, -deep * 0.6], [r * 0.52, -deep], [0, -deep]], paint, { rot: [90, 0, 0], seg, paints: { 2: rim, 3: rim, 4: RU.dark, 5: GUARD.hot, 6: RU.dark } });
}

/** 창살로 막은 팔각 화구. 겉이 +z를 보고, 바닥에 깔린 잔불만 샌다. 창살이 불에 바싹 붙어 비스듬히 봐도 불이 보인다. */
function grate(f: Frame, at: Vec3, r: number): void {
  const g = new Frame(f.s, f.at(at), f.rot());
  new Frame(f.s, f.at(at), f.rot([0, 0, 22.5])).lathe([0, 0, 0], [[r, 0], [r, r * 0.4], [r * 0.88, r * 0.56], [r * 0.68, r * 0.56], [r * 0.64, r * 0.2], [0, r * 0.2]], GUARD.shell, { rot: [90, 0, 0], seg: 8, paints: { 3: RU.dark, 4: RU.dark } });
  g.box([r, r * 0.46, 0.02], [0, -r * 0.3, r * 0.21], GUARD.ember, { bevel: 0, omit: [0, 0, -1] });
  for (const x of [-1, 0, 1]) brick(g, [r * 0.2, r * 1.2, r * 0.12], [x * r * 0.4, 0, r * 0.32], BR.iron);
  brick(g, [r * 1.2, r * 0.2, r * 0.12], [0, r * 0.2, r * 0.4], BR.iron);
}

/** 꺾여 도는 새김 띠. 겉이 +z를 본다. */
function meander(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, n: number, paint: Paint, rise = 0.08): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const [c, t] = [(w / n) * 0.88, 0.17];
  const unit: readonly Flat[] = [[0, 0], [0, 1], [1, 1], [1, 0], [0.38, 0], [0.38, 0.62], [0.38 + t, 0.62], [0.38 + t, t], [1 - t, t], [1 - t, 1 - t], [t, 1 - t], [t, 0]];
  for (let i = 0; i < n; i++) {
    const k = i < n / 2 ? 1 : -1;
    g.extrude(unit.map(([x, y]): Flat => [(x - 0.5) * c * k, (y - 0.5) * h]), rise * 2, [((i + 0.5) / n - 0.5) * w, 0, 0], paint, { bevel: rise * 0.3 });
  }
}

/** 신상의 눈길. 무겁게 내린 두 눈꺼풀 사이로 빛이 새고, 활처럼 휜 눈썹이 얹힌다. 원점은 두 눈 사이의 콧날이고, k는 거상의 가면을 1로 한 크기다. */
function gaze(s: Sink, at: Vec3, rot: Vec3, k: number): void {
  const big = (line: readonly Flat[]): Flat[] => line.map(([x, y]): Flat => [x * k, y * k]);
  twin(s, (g) => {
    const f = new Frame(g.s, at, rot);
    const e = new Frame(g.s, f.at([1.32 * k, 0.56 * k, 0.3 * k]), f.rot([0, 10, -4]));
    e.extrude(big([[-0.72, -0.08], [-0.3, 0.09], [0.3, 0.09], [0.78, -0.06], [0.3, -0.21], [-0.3, -0.21]]), 0.3 * k, [0, 0, 0], GUARD.eye, { bevel: 0.05 * k });
    e.extrude(big([[-0.94, -0.1], [-0.36, 0.0], [0.34, 0.0], [0.98, -0.08], [0.94, 0.3], [0.4, 0.62], [-0.4, 0.62], [-0.92, 0.32]]), 0.56 * k, [0, 0, 0.08 * k], GUARD.shell, { bevel: 0.07 * k });
    e.extrude(big([[-0.94, -0.1], [-0.34, -0.21], [0.34, -0.21], [0.98, -0.08], [0.62, -0.5], [-0.6, -0.5]]), 0.5 * k, [0, 0, 0.06 * k], GUARD.shell, { bevel: 0.05 * k });
    f.extrude(big([[0.36, 0.98], [0.94, 1.3], [1.74, 1.3], [2.46, 0.9], [2.46, 1.24], [1.8, 1.68], [0.8, 1.68], [0.36, 1.42]]), k, [0, 0, 0.4 * k], GUARD.rim, { rot: [0, 6, 0], bevel: 0.1 * k });
  });
}

/** 구의 껍질 한 쪽. 양 끝이 x축에서 만나고, turn은 위(0)에서 앞(90)으로 돈 각도다. */
function gore(f: Frame, r: number, thick: number, wide: number, turn: number, at: Vec3, paint: Paint, edge: Paint, n = 8): void {
  const arc = (k: number): Flat[] => Array.from({ length: n + 1 }, (_, i): Flat => [Math.cos((8 + (164 * i) / n) * DEG) * k, Math.sin((8 + (164 * i) / n) * DEG) * k]);
  const spread = Math.tan((wide / 2) * DEG) * 1.9;
  f.s.extrude({ outline: [...arc(r), ...arc(r - thick).reverse()], thick: (_, y) => y * spread, bevel: 0.035, at: f.at(at), rot: f.rot([turn, 0, 0]), paint, edgePaint: edge });
}

/** 떠도는 구체. 겹쳐 물린 껍질이 앞에서만 벌어져 태엽과 눈이 보이고, 턱에는 층진 받침이, 배에는 증기관 셋이 매달렸다. 기운 톱니 고리 둘이 감싼다. */
function drone(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, -0.08], ball(1.16, 6), BR.iron, { rot: [0, 0, 90], seg: 12 });
  // 천산갑처럼 뒤로 갈수록 한 겹씩 덮이는 껍질. 뒤의 틈에는 증기 솥이 나와 있다
  for (const [turn, r, paint] of [[26, 1.4, GUARD.shell], [-4, 1.5, GUARD.under], [-34, 1.6, GUARD.shell], [-131, 1.6, GUARD.shell], [-161, 1.5, GUARD.under], [-191, 1.4, GUARD.shell]] as const) gore(f, r, 0.2, 34, turn, [0, 0, 0], paint, paint);
  // 눈 위로 무겁게 내린 눈꺼풀
  gore(f, 1.4, 0.18, 22, 52, [0, 0.02, 0], GUARD.shell, GUARD.rim, 10);
  // 태엽: 눈을 감고 도는 납작한 나선
  f.lathe([0, 0, 0.84], [[0, 0], [1.02, 0], [1.02, 0.06], [0, 0.06]], BR.dark, { rot: [90, 0, 0], seg: 18 });
  f.tube(Array.from({ length: 33 }, (_, i): Vec3 => {
    const [a, r] = [(i / 32) * Math.PI * 6, 0.5 + (i / 32) * 0.44];
    return [Math.sin(a) * r, Math.cos(a) * r, 0.94];
  }), 0.034, BR.iron, { steps: 36, seg: 4 });
  // 눈. 검은 통 속에서 가로로 찢긴 틈만 탄다
  f.lathe([0, 0, 0], [[0.44, 0.8], [0.44, 1.2], [0.54, 1.25], [0.54, 1.4], [0.45, 1.47], [0.36, 1.47], [0.3, 1.14], [0, 1.14]], GUARD.shell, { rot: [90, 0, 0], seg: 18, paints: { 1: GUARD.under, 2: GUARD.under, 3: GUARD.rim, 4: GUARD.rim, 5: RU.dark, 6: RU.dark } });
  f.box([0.5, 0.1, 0.06], [0, 0, 1.17], GUARD.eye, { bevel: 0, omit: [0, 0, -1] });
  // 위아래로 문 조리개 발톱
  for (const a of [0, 60, 120, 180, 240, 300]) f.extrude([[-0.1, 0.5], [0.1, 0.5], [0.035, 0.22], [-0.035, 0.22]], 0.09, [0, 0, 1.47], GUARD.under, { rot: [0, 0, a], bevel: 0.02 });
  // 거꾸로 층진 턱. 살을 쏘는 두 관이 여기에 물려 있다
  const chin = (w: number, h: number, thick: number, z: number, paint: Paint): void => {
    const half: Flat[] = [[w, 0], [w, -h * 0.36], [w * 0.7, -h * 0.36], [w * 0.7, -h * 0.68], [w * 0.38, -h * 0.68], [w * 0.38, -h]];
    f.extrude([...half, ...half.map(([x, y]): Flat => [-x, y]).reverse()], thick, [0, -0.56, z], paint, { rot: [25, 0, 0], bevel: 0.07 });
  };
  chin(1.04, 1.36, 0.6, 1.0, GUARD.shell);
  chin(0.44, 1.1, 0.3, 1.24, GUARD.under);
  // 정수리의 층진 뚜껑
  slab(f, 1.2, 0.2, 1.2, [0, 1.36, -0.12], GUARD.shell);
  slab(f, 0.86, 0.18, 0.86, [0, 1.56, -0.12], GUARD.under);
  lid(f, [0, 1.74, -0.12], 0.62, 0.26);
  twin(s, (k) => {
    // 껍질이 도는 축
    k.lathe([1.0, 0, 0], [[0.36, 0], [0.36, 0.4]], BR.iron, { rot: [0, 0, -90], seg: 8 });
    wheel(k, [1.38, 0, 0], 0.5, 8, 0.2, 0);
    mouth(k, [0.7, -0.75, 1.5], 0.21, 0.6, GUARD.shell, GUARD.shell, 10, [0, 0, 0], 0.2);
    // 배에 매달린 증기관 둘. 가운데 것이 가장 길다
    mouth(k, [0.62, -1.9, -0.2], 0.2, 0.9, GUARD.under, GUARD.shell, 8, [94, 0, 8]);
  });
  mouth(f, [0, -2.24, -0.24], 0.26, 1.2, GUARD.under, GUARD.shell, 10, [94, 0, 0]);
  // 뒤의 틈으로 나온 증기 솥
  f.lathe([0, 0.08, -0.9], [[0.78, 0], [0.78, 0.3], [0.62, 0.42], [0.5, 0.44]], GUARD.shell, { rot: [-83, 0, 0], seg: 12, paints: { 1: GUARD.under } });
  mouth(f, [0, 0.16, -1.66], 0.38, 0.7, GUARD.under, GUARD.shell, 12, [7, 180, 0], 0.36);
  // 자이로 고리. 둘 다 눈 위의 한 점(앞으로 24도 들린 축)을 지난다
  const inner = new Frame(s, [0, 0, 0], [-24, 0, -20]);
  hoop(inner, [0, 0, 0], 2.5, 2.26, 0.24, GUARD.under, GUARD.shell, [0, 0, 0], 30);
  for (let i = 0; i < 8; i++) brick(inner, [0.42, 0.36, 0.36], [Math.sin((i * 45 + 22.5) * DEG) * 2.38, 0, Math.cos((i * 45 + 22.5) * DEG) * 2.38], GUARD.shell, [0, i * 45 + 22.5, 0]);
  for (const x of [-1, 1]) {
    rod(inner, [x * 1.2, 0, 0], [x * 2.36, 0, 0], 0.09, BR.iron, 8);
    inner.lathe([x * 2.0, 0, 0], [[0.09, -0.12], [0.18, -0.08], [0.18, 0.08], [0.09, 0.12]], GUARD.rim, { rot: [0, 0, 90], seg: 8 });
  }
  const outer = new Frame(s, [0, 0, 0], [-24, 0, 27]);
  hoop(outer, [0, 0, 0], 3.12, 2.8, 0.3, GUARD.shell, GUARD.under, [0, 0, 0], 36);
  cogs(outer, [0, 0, 0], 3.08, 18, 0.5, 0.34, 0.26, GUARD.shell);
  for (const z of [-1, 1]) outer.lathe([0, 0, z * 2.66], [[0, -0.34], [0.2, -0.3], [0.2, -0.12], [0.14, -0.08], [0.14, 0.08], [0.2, 0.12], [0.2, 0.3], [0, 0.34]], GUARD.rim, { rot: [90, 0, 0], seg: 8 });
  return s;
}

/** 파수병의 몸. 가운데(높이 7)를 원점으로 그린다. 걷는 화로에 챙 넓은 투구를 묻고, 판을 엮은 치마를 둘렀다. */
function walkerBody(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 보일러 가슴. 검은 속통을 두꺼운 늑골판이 감싼다
  f.lathe([0, 0, -0.15], [[1.3, -1.7], [1.66, -1.1], [1.92, -0.3], [1.9, 0.24], [1.5, 0.7], [1.2, 1.3]], BR.iron, { seg: 14 });
  for (const a of [50, 130, 180, 230, 310]) {
    f.extrude([[1.2, -1.62], [1.62, -1.62], [1.94, -1.06], [2.22, -0.3], [2.38, 0.5], [2.22, 1.12], [1.7, 1.5], [1.2, 1.5]], a === 180 ? 1.5 : 1.04, [0, 0, -0.15], GUARD.shell, { rot: [0, a - 90, 0], bevel: 0.08 });
  }
  // 화구. 처마를 드리운 팔각 틀에 굵은 창살을 박았다
  const door = new Frame(s, [0, -0.62, 1.7], [10, 0, 0]);
  door.extrude(octagon(2.4, 2.16, 0.66), 0.5, [0, 0, 0], GUARD.under, { bevel: 0.1, edgePaint: GUARD.shell });
  grate(door, [0, 0, 0.1], 0.96);
  brick(door, [1.5, 0.3, 0.5], [0, 1.0, 0.42], GUARD.shell, [14, 0, 0]);
  // 골반과 넓은 허리띠
  slab(f, 2.2, 0.8, 1.8, [0, -2.6, -0.1], BR.iron);
  slab(f, 4.5, 0.44, 3.4, [0, -1.92, -0.1], GUARD.shell);
  // 투구를 묻은 목깃. 앞이 트여 있다
  const collar = (w: number, front: number, back: number, y: number, h: number, paint: Paint): void => {
    const [c, t] = [w * 0.4, 0.36];
    const half: Flat[] = [[w - t, front], [w, front - 0.2], [w, back + c], [w - c, back]];
    const inner: Flat[] = [[w - c - t * 0.4, back + t], [w - t, back + c + t * 0.4]];
    const flip = (list: readonly Flat[]): Flat[] => list.map(([x, z]): Flat => [-x, z]).reverse();
    f.extrude([...half, ...flip(half), ...flip(inner), ...inner], h, [0, y + h / 2, 0], paint, { rot: [90, 0, 0], bevel: 0.07 });
  };
  slab(f, 4.3, 0.4, 2.7, [0, 1.06, -0.3], GUARD.under);
  collar(1.6, 1.6, -0.8, 1.3, 0.4, GUARD.shell);
  // 투구. 낮게 눌러쓴 챙과 콧날로 모인 이마 밑의 좁은 틈에서 두 눈만 타고, 그 아래는 입도 숨구멍도 없는 통판이다
  const h = new Frame(s, [0, 1.06, 1.16], [5, 0, 0]);
  h.extrude([[-0.84, -0.6], [-0.84, 0.3], [-0.46, 0.66], [0, 0.82], [0.46, 0.66], [0.84, 0.3], [0.84, -0.6]], 1.2, [0, -0.44, 0], GUARD.shell, { rot: [90, 0, 0], bevel: 0.07 });
  h.extrude([[-0.7, -0.5], [-0.7, 0.26], [-0.36, 0.54], [0, 0.66], [0.36, 0.54], [0.7, 0.26], [0.7, -0.5]], 0.4, [0, 0.3, 0], BR.dark, { rot: [90, 0, 0], bevel: 0 });
  h.extrude([[0, 0.96], [0.94, 0.48], [1.02, -0.6], [0.6, -1.0], [-0.6, -1.0], [-1.02, -0.6], [-0.94, 0.48]], 0.22, [0, 0.53, 0], GUARD.shell, { rot: [90, 0, 0], bevel: 0.06 });
  h.box([1.7, 0.4, 1.7], [0, 0.82, 0], GUARD.under, { top: [0.66, 0.66], cut: post(0.82), bevel: 0.07, omit: [0, -1, 0] });
  h.box([0.17, 1.5, 0.22], [0, -0.26, 0.8], GUARD.rim, { bevel: 0.03 });
  twin(s, (g) => {
    const k = new Frame(g.s, h.at([0.36, 0.28, 0.55]), h.rot([0, 26, 0]));
    k.box([0.56, 0.13, 0.12], [0, 0, 0], GUARD.eye, { rot: [0, 0, 5], bevel: 0 });
    k.extrude([[-0.55, 0.01], [-0.1, 0.07], [0.46, 0.15], [0.46, 0.46], [-0.55, 0.32]], 0.4, [0, 0, 0.1], GUARD.rim, { bevel: 0.06 });
    // 두꺼운 어깨. 목에서 바깥으로 층판 둘이 비늘처럼 겹쳐 내려가고, 그 밑으로 세 폭의 판을 드리웠다
    const p = new Frame(g.s, [2.62, 0.72, -0.2], [0, 0, -5]);
    slab(p, 2.5, 0.24, 2.7, [0, 0, 0], GUARD.under, AFTER.deep);
    p.box([2.34, 0.66, 2.54], [0, 0.55, 0], GUARD.shell, { top: [0.8, 0.8], cut: post(0.82), bevel: 0.08, omit: [0, -1, 0] });
    p.extrude([[1.0, 0.84], [1.0, 0.95], [-0.9, 1.4], [-0.9, 0.84]], 2.1, [0, 0, 0], GUARD.shell, { bevel: 0.05 });
    for (const [x, y] of [[0.56, 1.07], [-0.44, 1.31]] as const) p.extrude([[-0.66, -1.1], [0.2, -1.1], [0.6, -0.68], [0.6, 0.68], [0.2, 1.1], [-0.66, 1.1]], 0.22, [x, y, 0], GUARD.shell, { rot: [90, 0, 0], bevel: 0.05 });
    for (const a of [46, 90, 134]) plaque(p, [Math.sin(a * DEG) * 1.2, -0.42, Math.cos(a * DEG) * 1.24], [-9, a, 0], 0.96, 1.0, [GUARD.under, GUARD.shell], { top: 0.86, step: 0.24, thick: 0.22 });
    // 등에서 바깥으로 벌어진 굵은 굴뚝 둘
    g.lathe([1.0, 0.1, -2.05], [[0, -1.2], [0.34, -1.2], [0.54, -0.8], [0.54, 0.7], [0.4, 0.86], [0.4, 1.6], [0.5, 1.66], [0.5, 1.84], [0.4, 1.9], [0.4, 2.44], [0.48, 2.5], [0.48, 2.8], [0.32, 2.8], [0.3, 2.46], [0.27, 2.2], [0, 2.2]], GUARD.under, { seg: 8, rot: [-8, 0, -13], paints: { 2: GUARD.shell, 6: AFTER.deep, 10: GUARD.shell, 11: GUARD.shell, 12: RU.dark, 13: GUARD.hot, 14: RU.dark } });
    // 허리띠에서 드리운 판들. 뒤로 물러난 무릎까지 가린다
    for (const [a, long] of [[35, 2.4], [70, 2.3], [105, 2.2], [140, 1.8]] as const) {
      const [x, z] = [Math.sin(a * DEG) * 2.34, Math.cos(a * DEG) * 1.72];
      plaque(g, [x * 1.1, -1.86 - long / 2, z * 1.12 - 0.1], [-12, Math.atan2(x / 5.5, z / 2.96) / DEG, 0], 1.44, long, a === 140 ? [GUARD.shell] : [GUARD.under, GUARD.shell], { top: 0.84, step: 0.26, thick: 0.28, rise: 0.09 });
    }
  });
  // 앞치마에는 회문을 세로로 새겼다
  plaque(f, [0, -3.2, 1.86], [-12, 0, 0], 1.4, 2.7, [GUARD.under, GUARD.shell], { top: 0.82, step: 0.2, thick: 0.34, rise: 0.09 });
  meander(f, [0, -3.14, 2.13], [-12, 0, 90], 1.9, 0.5, 4, GUARD.rim, 0.06);
  plaque(f, [0, -2.9, -1.98], [-12, 180, 0], 1.3, 2.1, [GUARD.under, GUARD.shell], { top: 0.8, step: 0.24, thick: 0.28 });
  return s;
}

/** 파수병의 무기. 몸과 같은 원점에서 위아래로 든다. 왼팔은 쇠뇌, 오른팔은 포신이 꿰뚫은 증기 망치, 투구 위는 유탄을 쏘는 굵고 짧은 포다. */
function walkerGuns(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 두 팔과 포를 한 몸으로 드는 축. 보일러 속을 가로지른다
  rod(f, [-2, 0, 0], [2, 0, 0], 0.34, BR.iron, 8);
  twin(s, (k) => {
    k.lathe([1.9, 0, 0], [[0, 0], [0.7, 0], [0.7, 1.14], [0, 1.14]], BR.iron, { rot: [0, 0, -90], seg: 14 });
    // 위팔, 팔꿈치, 아래팔
    k.box([0.96, 1.6, 1.1], [2.52, -0.62, -0.42], GUARD.shell, { rot: [30, 0, 0], cut: post(0.82), bevel: 0.08 });
    k.lathe([2.0, -1.2, -0.76], [[0, 0], [0.56, 0], [0.56, 1.06], [0, 1.06]], BR.iron, { rot: [0, 0, -90], seg: 12 });
    wheel(k, [3.0, -1.2, -0.76], 0.6, 10, 0.2, 0);
    // 투구 위의 포를 무는 멍에 팔
    k.extrude([[-1.25, 0.5], [-0.35, 0.5], [-0.48, 2.7], [-0.62, 2.92], [-1.02, 2.92], [-1.16, 2.7]], 0.26, [0.7, 0, 0], GUARD.under, { rot: [0, -90, 0], bevel: 0.06 });
    k.lathe([0.8, 2.6, -0.82], [[0.2, 0], [0.2, 0.1], [0, 0.1]], GUARD.rim, { rot: [0, 0, -90], seg: 6 });
    k.box([0.9, 0.86, 1.9], [2.5, -0.74, 0.14], GUARD.under, { rot: [-28, 0, 0], cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.07 });
  });
  // 오른팔: 위아래로 때리는 증기 망치. 머리 한가운데를 포신이 꿰뚫었다
  const m = new Frame(s, [-2.5, -0.1, 0]);
  m.extrude(octagon(0.96, 1.0, 0.28), 1.0, [0, 0, 0.7], BR.iron, { bevel: 0.05 });
  m.extrude(octagon(1.34, 1.5, 0.3), 1.0, [0, 0, 1.44], GUARD.shell, { bevel: 0.1 });
  for (const k of [-1, 1]) {
    slab(m, 1.2, 0.2, 1.1, [0, k * 0.84 - 0.1, 1.66], BR.iron);
    m.box([1.66, 0.46, 1.6], [0, k * 1.14, 1.66], GUARD.shell, { rot: [0, 0, k > 0 ? 0 : 180], top: [0.86, 0.86], cut: post(0.84), bevel: 0.09 });
    m.box([1.24, 0.2, 1.18], [0, k * 1.42, 1.66], GUARD.under, { rot: [0, 0, k > 0 ? 0 : 180], top: [0.86, 0.86], cut: post(0.84), bevel: 0.06 });
    for (const x of [-0.38, 0.38]) rod(m, [x, 0.66 * k, 0], [x, 0.66 * k, 1.1], 0.13, BR.iron, 6);
  }
  mouth(m, [0, 0, 2.6], 0.5, 0.9, GUARD.shell, GUARD.shell, 8, [0, 0, 22.5], 0.62);
  // 왼팔: 비스듬히 든 쇠뇌. 겹판 활대 둘이 좌우로 벌어진다
  const b = new Frame(s, [2.5, -0.1, 0], [0, 0, 52]);
  b.box([0.6, 0.6, 2.9], [0, 0, 0.8], GUARD.shell, { cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.07 });
  b.box([0.9, 0.74, 0.56], [0, 0, 2.06], GUARD.under, { cut: post(0.86), bevel: 0.07 });
  for (const k of [-1, 1]) {
    const w = new Frame(s, b.at([k * 0.16, 0, 2.12]), b.rot([0, 0, k > 0 ? 0 : 180]));
    leaf(w, [1.66, 0.8, 0.2], [0, 1], [0.36, 0.17], [0.5, 0.24], 0, GUARD.shell, 7);
    leaf(w, [1.66, 0.8, 0.2], [0, 0.56], [0.24, 0.2], [0.68, 0.42], 0.28, GUARD.under, 3);
    brick(w, [0.16, 0.4, 0.34], [1.54, 0, -0.64], GUARD.rim);
    rod(b, b.back(w.at([1.54, 0, -0.76])), [0, 0, 0.1], 0.05, BR.iron, 4);
  }
  // 살을 물리는 통
  b.lathe([-0.34, 0.52, 0.7], [[0, 0], [0.38, 0], [0.44, 0.08], [0.44, 0.6], [0.38, 0.68], [0, 0.68]], GUARD.shell, { rot: [0, 0, -90], seg: 10, paints: { 1: GUARD.under, 3: GUARD.under } });
  mouth(b, [0, 0, 2.6], 0.26, 0.5, GUARD.under, GUARD.shell, 8, [0, 0, 22.5], 0.24);
  // 투구 위의 굵고 짧은 포. 가슴 속에서 올라온 두 멍에 팔이 약실을 양옆에서 물고, 증기를 먹이는 관은 등 뒤로 휘어 내려간다
  hose(f, [[0, 0, -0.2], [0, -0.1, -1.8], [0, 1.1, -2.4], [0, 2.2, -2.1], [0, 2.56, -1.3]], 0.28, GUARD.under, 9, 8);
  f.extrude(octagon(1.2, 1.1, 0.34), 1.5, [0, 2.6, -0.72], GUARD.shell, { bevel: 0.09 });
  f.extrude(octagon(1.4, 1.26, 0.38), 0.4, [0, 2.6, 0.1], GUARD.under, { bevel: 0.08 });
  f.extrude(octagon(1.08, 1.04, 0.32), 1.5, [0, 2.6, 0.95], GUARD.shell, { bevel: 0.08 });
  f.lathe([0, 2.6, 0], [[0.45, 1.6], [0.43, 2.5], [0.55, 2.62], [0.55, 3.34], [0.5, 3.4], [0.34, 3.4], [0.32, 2.86], [0.29, 2.5], [0, 2.5]], GUARD.under, { rot: [90, 0, 0], seg: 12, paints: { 1: GUARD.shell, 2: GUARD.shell, 3: GUARD.rim, 4: GUARD.shell, 5: RU.dark, 6: GUARD.hot, 7: RU.dark } });
  return s;
}

/** 허벅지. 엉덩이에서 -y로 뻗는다. 뒤로 물러난 무릎까지 기관차의 연결봉처럼 잇는다. */
function walkerThigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const len = WALKER_LEG.thigh;
  f.lathe([0, 0, 0], [[0, -0.6], [0.6, -0.6], [0.7, -0.5], [0.7, 0.5], [0.6, 0.6], [0, 0.6]], BR.iron, { rot: [0, 0, 90], seg: 14 });
  f.box([0.7, len - 0.7, 0.94], [0, -len / 2, 0], BR.iron, { top: [1.1, 1.15], cut: post(0.82), bevel: 0.07 });
  twin(s, (k) => {
    k.extrude([[-0.36, 0.34], [0.36, 0.34], [0.46, -0.5], [0.28, -1.1], [0.3, -len + 0.5], [0.42, -len + 0.2], [0.3, -len - 0.36], [-0.3, -len - 0.36], [-0.42, -len + 0.2], [-0.3, -len + 0.5], [-0.28, -1.1], [-0.46, -0.5]], 0.22, [0.56, 0, 0], GUARD.shell, { rot: [0, 90, 0], bevel: 0.05 });
    for (const y of [0, -len]) k.lathe([0.66, y, 0], [[0.26, 0], [0.26, 0.08], [0.12, 0.14], [0, 0.14]], GUARD.rim, { rot: [0, 0, -90], seg: 8 });
  });
  return s;
}

/** 정강이. 발목 위로 골 판 기둥을 세우고, 뒤로 나온 무릎의 구동 바퀴와는 굵은 버팀벽으로 잇는다. */
function walkerShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const len = WALKER_LEG.shin;
  f.lathe([0, 0, 0], [[0, -0.44], [0.56, -0.44], [0.56, 0.44], [0, 0.44]], BR.iron, { rot: [0, 0, 90], seg: 12 });
  twin(s, (k) => wheel(k, [0.24, 0, 0], 0.82, 14, 0.24, 6));
  // 서 있을 때 기둥이 곧게 서도록 무릎이 접힌 만큼 돌려 둔다
  const g = new Frame(s, [0, -len, 0], [45.8, 0, 0]);
  g.extrude([[-0.3, 0.3], [0.2, 0.3], [0.2, 2.1], [-0.9, 2.76], [-2.0, 2.6], [-2.5, 2.1], [-1.7, 1.2]], 0.5, [0, 0, 0], GUARD.shell, { rot: [0, -90, 0], bevel: 0.08 });
  g.box([1.36, 1.7, 1.36], [0, 1.1, 0.1], BR.dark, { top: [0.84, 0.84], bevel: 0 });
  // 골 판 기둥
  for (const x of [-0.66, 0, 0.66]) {
    rod(g, [x, 0.3, 0.86], [x * 0.84, 2.0, 0.76], 0.26, GUARD.shell, 6);
    for (const k of [-1, 1]) rod(g, [k * 0.8, 0.3, 0.1 + x], [k * 0.7, 2.0, 0.1 + x * 0.84], 0.26, GUARD.shell, 6);
  }
  slab(g, 2.2, 0.26, 2.2, [0, 0.0, 0.1], GUARD.under);
  slab(g, 1.96, 0.24, 1.96, [0, 0.26, 0.1], GUARD.shell);
  hoop(g, [0, 1.16, 0.1], 1.16, 0.8, 0.22, GUARD.under, GUARD.under, [0, 22.5, 0], 8);
  slab(g, 1.96, 0.3, 1.96, [0, 1.94, 0.1], GUARD.shell);
  slab(g, 1.6, 0.22, 1.6, [0, 2.22, 0.1], GUARD.under);
  return s;
}

/** 발. 발목이 원점이다. 신전의 층계처럼 세 단으로 내려앉는다. */
function walkerFoot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const y = -WALKER_LEG.ankle;
  f.lathe([0, 0, 0], [[0, -0.66], [0.44, -0.66], [0.44, 0.66], [0, 0.66]], BR.iron, { rot: [0, 0, 90], seg: 12 });
  slab(f, 2.4, 0.26, 3.4, [0, y, 0.36], GUARD.shell, AFTER.deep, 0.56);
  f.box([2.0, 0.3, 2.9], [0, y + 0.4, 0.3], GUARD.shell, { top: [0.86, 0.86], cut: post(0.82), bevel: 0.07 });
  f.box([1.5, 0.3, 2.0], [0, y + 0.66, 0.16], GUARD.under, { top: [0.86, 0.8], cut: post(0.82), bevel: 0.06 });
  // 땅을 무는 앞코 셋
  for (const x of [-0.66, 0, 0.66]) f.box([0.5, 0.46, 0.7], [x, y + 0.3, 1.8 - Math.abs(x) * 0.3], GUARD.shell, { rot: [0, x * 24, 0], top: [0.8, 0.5], shift: [0, -0.16], bevel: 0.06 });
  return s;
}

/** 쇠뇌 포대의 받침. 층진 팔각 돌 위에 황동 돌림판을 얹고, 네 귀에 층판을 덮은 낮은 주춧돌을 앉혔다. */
function turretBase(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  tiers(f, [0, 0, 0], [[7.2, 0.5, 7.2, RU.stoneDark], [6.2, 0.5, 6.2, RU.stoneDark], [5.2, 0.22, 5.2, GUARD.under, AFTER.deep], [4.7, 0.5, 4.7, RU.stoneDark]], 0.29);
  // 돌림판의 톱니 테
  f.lathe([0, 1.7, 0], [[0, 0], [1.94, 0], [1.94, 0.4], [1.8, 0.46], [0, 0.46]], BR.iron, { seg: 24 });
  cogs(f, [0, 1.94, 0], 1.9, 20, 0.42, 0.3, 0.3, GUARD.shell);
  for (const a of [45, 135, 225, 315]) {
    const g = new Frame(s, [Math.sin(a * DEG) * 2.9, 0.5, Math.cos(a * DEG) * 2.9], [0, a, 0]);
    g.box([1.36, 0.8, 1.36], [0, 0.4, 0], RU.stoneDark, { top: [0.86, 0.86], bevel: 0.08 });
    slab(g, 1.3, 0.2, 1.3, [0, 0.8, 0], GUARD.under);
    slab(g, 0.96, 0.2, 0.96, [0, 1.0, 0], GUARD.shell);
    lid(g, [0, 1.2, 0], 0.66, 0.24);
  }
  return s;
}

/** 포대의 몸. 바닥을 원점으로 그리고 좌우로 돈다. 쇠뇌의 꼬리가 태엽통 둘 사이의 틈으로 내려간다. */
function turretHead(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  tiers(f, [0, 2.12, -0.4], [[3.8, 0.34, 4.6, GUARD.shell], [3.2, 0.36, 3.9, GUARD.under]]);
  f.box([1.7, 1.2, 2.5], [0, 3.3, 0.1], BR.iron, { top: [0.94, 0.8], bevel: 0.07 });
  twin(s, (k) => {
    // 활을 받치는 두꺼운 층진 기둥 둘
    k.extrude([[-1.4, 2.8], [1.5, 2.8], [1.5, 3.3], [1.14, 3.3], [1.14, 3.8], [0.84, 3.8], [0.66, 5.3], [0.3, 5.64], [-0.3, 5.64], [-0.66, 5.3], [-0.84, 3.8], [-1.4, 3.8]], 0.56, [1.12, 0, 0.1], GUARD.shell, { rot: [0, -90, 0], bevel: 0.09 });
    wheel(k, [1.4, 5.0, 0.1], 0.66, 12, 0.22, 0);
    plaque(k, [1.38, 3.6, 0.1], [0, 90, 0], 1.0, 1.1, [GUARD.under, GUARD.shell], { top: 0.8, step: 0.2, thick: 0.2 });
    // 태엽통. 옆면에 감긴 태엽이 보인다
    k.lathe([1.0, 4.1, -2.3], [[0, 0], [1.2, 0], [1.34, 0.12], [1.34, 0.72], [1.2, 0.84], [1.06, 0.84], [1.0, 0.72], [0, 0.72]], GUARD.shell, { rot: [0, 0, -90], seg: 22, paints: { 4: GUARD.rim, 5: BR.dark, 6: BR.dark } });
    k.tube(Array.from({ length: 25 }, (_, i): Vec3 => {
      const [a, r] = [(i / 24) * Math.PI * 5, 0.24 + (i / 24) * 0.7];
      return [1.78, 4.1 + Math.sin(a) * r, -2.3 + Math.cos(a) * r];
    }), 0.06, BR.iron, { steps: 40, seg: 4 });
    // 태엽통을 받치는 버팀과, 그 곁의 테 두른 압력통
    k.box([0.7, 1.4, 1.2], [1.4, 2.9, -2.3], GUARD.shell, { top: [0.9, 0.6], bevel: 0.07 });
    k.lathe([2.36, 2.34, -1.1], [[0.54, 0], [0.54, 0.2], [0.46, 0.26], [0.46, 0.74], [0.54, 0.8], [0.54, 1.0], [0.46, 1.06], [0.46, 1.5], [0.24, 1.72], [0.24, 1.98], [0, 1.98]], GUARD.shell, { seg: 12, paints: { 1: AFTER.deep, 5: AFTER.deep, 7: GUARD.under, 8: GUARD.under, 9: GUARD.under } });
    k.box([0.9, 0.3, 0.9], [2.1, 2.2, -1.1], GUARD.shell, { bevel: 0.06 });
    hose(k, [[2.36, 4.3, -1.1], [2.34, 4.8, -1.2], [2.0, 4.9, -1.6], [1.6, 4.7, -2.0]], 0.13, GUARD.shell);
  });
  return s;
}

/** 쇠뇌. 높이 5를 원점으로 위아래로 든다. 이물에 신상의 얼굴을 달았고, 화살은 그 입에서 나온다. */
function turretGun(): Sink {
  const s = new Sink();
  const at: Vec3 = [0, 0.4, 0];
  const f = new Frame(s, at);
  // 홈이 파인 틀
  f.box([1.0, 0.6, 6.7], [0, -0.5, 1.3], GUARD.shell, { cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.07 });
  f.box([0.5, 0.06, 5.6], [0, -0.2, 1.4], BR.dark, { bevel: 0 });
  // 창만 한 화살. 네 날 사이로 촉의 목만 달아 있다
  rod(f, [0, 0, -1.1], [0, 0, 5.8], 0.17, BR.iron, 8);
  f.lathe([0, 0, 2.2], [[0.17, -0.18], [0.26, -0.1], [0.26, 0.1], [0.17, 0.18]], GUARD.shell, { rot: [90, 0, 0], seg: 8 });
  f.lathe([0, 0, 0], [[0.17, 5.4], [0.29, 5.62], [0.27, 5.84], [0.2, 6.2], [0, 6.9]], BR.iron, { rot: [90, 0, 0], seg: 8, paints: { 1: GUARD.eye } });
  for (const a of [0, 90, 180, 270]) {
    const g = new Frame(s, at, [0, 0, a]);
    g.extrude([[0.1, 5.3], [0.44, 5.5], [0.5, 5.8], [0.18, 6.4], [0.02, 7.0], [0.02, 6.4], [0.14, 5.95], [0.1, 5.6]], 0.13, [0, 0, 0], GUARD.shell, { rot: [90, 0, 0], bevel: 0.03, edgePaint: GUARD.rim });
    g.extrude([[0.14, -1.1], [0.5, -1.3], [0.5, -0.5], [0.14, 0.1]], 0.07, [0, 0, 0], GUARD.shell, { rot: [90, 0, 0], bevel: 0.015 });
  }
  // 이물의 얼굴. 층진 관을 썼고, 벌린 입이 화살을 문다
  const m = new Frame(s, [0, 0.4, 4.86]);
  const crown: Flat[] = [[0.5, -1.0], [1.04, -0.6], [1.26, 0.1], [1.26, 1.5], [0.94, 1.5], [0.94, 1.82], [0.58, 1.82], [0.58, 2.12]];
  const shield = (line: readonly Flat[]): Flat[] => [...line, ...line.map(([x, y]): Flat => [-x, y]).reverse()];
  m.extrude(shield(crown), 0.7, [0, 0, -0.24], GUARD.shell, { bevel: 0.1 });
  m.extrude(shield([[0.9, 1.4], [0.7, 1.4], [0.7, 1.64], [0.34, 1.64], [0.34, 1.92]]), 0.3, [0, 0, 0.1], GUARD.under, { bevel: 0.05 });
  new Frame(s, m.at([0, 0, 0]), [0, 0, 22.5]).lathe([0, 0, 0], [[0.62, 0], [0.62, 0.36], [0.54, 0.46], [0.42, 0.46], [0.34, 0.2], [0, 0.2]], GUARD.under, { rot: [90, 0, 0], seg: 8, paints: { 2: GUARD.rim, 3: BR.dark, 4: BR.dark } });
  m.box([0.36, 0.9, 0.6], [0, 0.94, 0.26], GUARD.shell, { top: [0.62, 0.5], shift: [0, -0.08], cut: prow(0.74), bevel: 0.05 });
  for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) m.box([0.29, 1.0 - Math.abs(x) * 0.8, 0.4], [x, -1.0 + Math.abs(x) * 0.5, 0.12 - Math.abs(x) * 0.1], x % 0.6 ? GUARD.shell : GUARD.under, { cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8]], bevel: 0.05 });
  gaze(s, [0, 1.12, 4.96], [0, 0, 0], 0.46);
  twin(s, (g) => {
    new Frame(g.s, m.at([0, 0, 0])).extrude([[0.42, 0.76], [1.12, 0.8], [1.1, 0.06], [0.82, -0.6], [0.5, -0.56], [0.66, 0.1]], 0.4, [0, 0, 0.14], GUARD.shell, { rot: [0, 10, 0], bevel: 0.07 });
    const k = new Frame(g.s, at);
    // 태엽을 감은 북. 위의 톱니를 돌려 활대를 당긴다
    k.lathe([1.16, 0, 3.9], [[0, -0.8], [0.66, -0.8], [0.66, -0.5], [0.52, -0.42], [0.52, 0.42], [0.66, 0.5], [0.66, 0.8], [0, 0.8]], GUARD.shell, { seg: 12, paints: { 3: BR.iron } });
    cog(k, [1.16, 0.9, 3.9], 0.56, 8, 0.2, GUARD.under, GUARD.under, [90, 0, 0]);
    // 겹판 활대. 어깨에서 굵고 끝에서 가늘며, 날개처럼 들려 있다
    const w = new Frame(g.s, k.at([1.1, 0, 4.24]), [0, 0, 15]);
    leaf(w, [4.7, 2.3, 0.5], [0, 1], [0.6, 0.24], [0.74, 0.3], 0, GUARD.shell, 9);
    leaf(w, [4.7, 2.3, 0.5], [0, 0.66], [0.3, 0.16], [0.94, 0.44], 0.46, GUARD.under, 7);
    leaf(w, [4.7, 2.3, 0.5], [0, 0.36], [0.3, 0.2], [1.12, 0.7], 0.74, GUARD.shell, 4);
    for (const [t, d] of [[0.34, 1.06], [0.64, 0.8]] as const) w.box([0.24, 1.1 - t * 0.7, d], [4.7 * t, 0, 0.24 - 2.3 * t * t], GUARD.rim, { rot: [0, Math.atan(4.6 * t / 4.7) / DEG, 0], bevel: 0.05 });
    // 시위와, 시위를 문 걸쇠
    w.lathe([4.5, 0, -1.92], [[0, -0.44], [0.2, -0.36], [0.2, 0.36], [0, 0.44]], GUARD.rim, { seg: 8 });
    rod(k, k.back(w.at([4.44, 0, -2.0])), [0.16, 0, -1.2], 0.06, BR.iron, 5);
    k.box([0.2, 0.5, 4.0], [0.5, -0.1, 0.9], GUARD.shell, { bevel: 0.05 });
    k.box([0.3, 0.56, 0.5], [0.28, 0.02, -1.36], GUARD.rim, { cut: [[0, 1, 1, 0.8]], bevel: 0.05 });
    // 시위를 감는 바퀴
    wheel(k, [0.5, -0.4, -1.3], 0.62, 10, 0.2, 3);
  });
  return s;
}

/** 거상의 가면. 겉이 +z를 보고, 원점은 두 눈 사이의 콧날이다. */
function mask(s: Sink, at: Vec3, rot: Vec3): void {
  const f = new Frame(s, at, rot);
  f.extrude([[-2.7, -2.4], [-1.9, -3.2], [1.9, -3.2], [2.7, -2.4], [2.7, 3.0], [-2.7, 3.0]], 1.2, [0, 0, -0.8], GUARD.under, { bevel: 0.12 });
  f.box([4.4, 1.5, 0.4], [0, 0.62, -0.1], BR.dark, { bevel: 0, omit: [0, 0, -1] });
  // 콧날. 이마에서 한 줄로 내려와 입 위에서 넓어진다
  f.box([0.86, 2.6, 1.5], [0, 0.22, 0.5], GUARD.shell, { top: [0.62, 0.5], shift: [0, -0.2], cut: prow(0.74), bevel: 0.08, omit: [0, 0, -1] });
  slab(f, 1.34, 0.4, 1.36, [0, -1.24, 0.64], GUARD.shell, GUARD.shell, 0.36);
  // 입 둘레의 언덕과 굳게 다문 입
  slab(f, 2.5, 1.7, 1.0, [0, -2.75, 0.16], GUARD.under, GUARD.under, 0.46);
  f.box([1.5, 0.1, 0.3], [0, -1.96, 0.62], BR.dark, { bevel: 0, omit: [0, 0, -1] });
  f.extrude([[-0.86, -2.04], [0.86, -2.04], [0.6, -2.4], [-0.6, -2.4]], 0.5, [0, 0, 0.62], GUARD.under, { bevel: 0.08 });
  // 이마띠와, 문루로 이어지는 층진 관
  slab(f, 4.9, 0.76, 1.5, [0, 1.64, 0], GUARD.shell, GUARD.shell, 0.42);
  meander(f, [0, 2.02, 0.74], [0, 0, 0], 3.3, 0.46, 6, GUARD.rim);
  for (const [y, w, h, z, paint, edge] of [[2.38, 5.2, 0.22, 0, GUARD.under, GUARD.under], [2.6, 4.6, 0.5, -0.16, GUARD.shell, GUARD.shell], [3.1, 4.0, 0.2, -0.2, GUARD.under, GUARD.under]] as const) slab(f, w, h, 1.5, [0, y, z], paint, edge, 0.4);
  gaze(s, at, rot, 1);
  twin(s, (g) => {
    const k = new Frame(g.s, at, rot);
    // 광대에서 턱까지 한 장으로 내려오는 고요한 뺨과, 그 위로 한 단 솟은 광대
    k.extrude([[0.62, 0.12], [2.42, 0.16], [2.44, -1.5], [1.86, -2.8], [1.1, -3.0], [0.9, -1.5]], 0.8, [0, 0, 0.5], GUARD.shell, { rot: [0, 17, 0], bevel: 0.14 });
    k.extrude([[0.7, 0.06], [2.3, 0.1], [2.3, -0.56], [1.7, -0.96], [1.06, -0.8]], 0.4, [0, 0, 0.84], GUARD.shell, { rot: [-7, 17, 0], bevel: 0.1 });
    // 두 겹으로 내려앉는 콧수염
    k.extrude([[0.04, -1.24], [0.8, -1.18], [1.5, -1.66], [1.86, -2.7], [1.6, -3.1], [1.26, -2.5], [0.98, -2.0], [0.6, -1.78], [0.04, -1.74]], 0.6, [0, 0, 0.98], GUARD.under, { rot: [0, 15, 0], bevel: 0.08 });
    k.extrude([[0.1, -1.3], [0.76, -1.24], [1.32, -1.64], [1.62, -2.46], [1.5, -2.62], [1.12, -1.96], [0.66, -1.54], [0.1, -1.5]], 0.6, [0, 0, 1.12], GUARD.shell, { rot: [0, 15, 0], bevel: 0.07, edgePaint: GUARD.rim });
    // 세 겹으로 물러나며 드리운 두건과, 귀 자리의 톱니
    k.extrude(octagon(0.72, 5.9, 0.2, 0.9), 1.5, [2.86, -0.3, -0.36], GUARD.shell, { rot: [0, 8, 0], bevel: 0.1 });
    k.extrude(octagon(0.7, 5.0, 0.2, 0.9), 1.3, [3.42, -0.1, -0.76], GUARD.under, { rot: [0, 12, 0], bevel: 0.1 });
    k.extrude(octagon(0.62, 4.0, 0.2, 0.9), 1.1, [3.9, 0.1, -1.16], GUARD.shell, { rot: [0, 16, 0], bevel: 0.1 });
    cog(k, [2.9, 0.62, 0.46], 0.44, 8, 0.24, GUARD.under, GUARD.shell, [0, 8, 0]);
    k.lathe([2.92, 0.62, 0.56], [[0.24, 0], [0.24, 0.14], [0.12, 0.22], [0, 0.22]], GUARD.rim, { rot: [90, 0, 0], seg: 8 });
  });
  // 수염. 성문의 내리닫이 살처럼 늘어서고 금띠 둘이 묶는다
  for (let i = -3; i <= 3; i++) {
    const n = Math.abs(i);
    const long = 3.4 - n * 0.52;
    const g = new Frame(f.s, f.at([i * 0.5, -2.42, 0.6 - n * 0.1]), f.rot([-5, i * 6, 0]));
    g.extrude(octagon(0.46, long, 0.1), 0.5, [0, -long / 2, 0], n % 2 ? GUARD.shell : GUARD.under, { bevel: 0.07 });
    g.extrude([[-0.27, 0.2], [0.27, 0.2], [0.27, -0.1], [0, -0.42], [-0.27, -0.1]], 0.6, [0, -long, 0], GUARD.shell, { bevel: 0.06 });
    for (const y of [0.7, 1.5]) if (long > y + 0.4) brick(g, [0.54, 0.18, 0.62], [0, -y, 0], GUARD.rim);
  }
}

/** 문지기 거상의 몸. 바닥을 원점으로 그린다. 층층이 물러나는 사원을 통째로 등에 졌고, 옆벽의 큰 톱니가 이것이 집이 아니라 기계임을 드러낸다. */
function bastionHull(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 거꾸로 층진 배와, 그 밑의 불구멍
  tiers(f, [0, 3.9, -0.4], [[3.6, 0.4, 4.4, BR.iron], [5.0, 0.44, 6.0, GUARD.shell], [6.2, 0.44, 7.4, GUARD.shell], [7.4, 0.3, 8.6, GUARD.under, AFTER.deep], [7.0, 0.7, 8.2, GUARD.shell]]);
  mouth(f, [0, 3.5, -0.4], 1.0, 0.7, GUARD.shell, GUARD.under, 14, [90, 0, 0], 0.38);
  // 위로 갈수록 좁아지는 성벽과 테라스
  f.box([7.3, 2.7, 8.5], [0, 7.4, -0.5], GUARD.shell, { top: [0.88, 0.9], cut: post(0.86), bevel: 0.12, omit: [0, -1, 0] });
  slab(f, 7.5, 0.34, 8.7, [0, 8.6, -0.5], GUARD.shell);
  slab(f, 6.9, 0.2, 8.1, [0, 8.94, -0.5], GUARD.under, AFTER.deep);
  // 가운데의 높은 채. 벽기둥 사이의 좁은 틈으로 불빛이 샌다
  const c = -0.9;
  f.box([4.4, 1.9, 6.2], [0, 9.95, -0.7], BR.iron, { top: [0.94, 0.95], bevel: 0.08, omit: [0, -1, 0] });
  slab(f, 5.0, 0.3, 6.8, [0, 10.8, -0.7], GUARD.under);
  slab(f, 4.2, 0.4, 5.4, [0, 11.1, -0.8], GUARD.shell);
  f.lathe([0, 11.4, c], [[1.96, 0], [1.96, 0.3], [1.8, 0.4], [1.8, 0.5]], GUARD.under, { seg: 12 });
  dome(f, [0, 11.8, c], 1.7, 1.96, GUARD.under, GUARD.shell, 12);
  for (let i = 0; i < 8; i++) {
    const [x, z] = [Math.sin(i * 45 * DEG), Math.cos(i * 45 * DEG)];
    f.tube([[1.74, 0.2], [1.62, 0.74], [1.18, 1.22], [0.48, 1.52]].map(([r, y]): Vec3 => [x * r!, 11.8 + y!, c + z * r!]), 0.1, GUARD.shell, { steps: 4, seg: 4 });
  }
  mask(s, [0, 7.25, 4.5], [-3, 0, 0]);
  // 뒷벽의 화덕문과, 그 위로 늘어선 음관
  const back = new Frame(s, [0, 7.4, -4.5], [-6, 180, 0]);
  back.extrude(octagon(3.3, 2.7, 0.8), 0.5, [0, 0, 0], GUARD.under, { bevel: 0.12, edgePaint: GUARD.shell });
  grate(back, [0, 0, 0.1], 1.2);
  for (const a of [45, 135, 225, 315]) brick(back, [0.44, 0.56, 0.44], [Math.sin(a * DEG) * 1.2, Math.cos(a * DEG) * 1.2, 0.36], GUARD.shell, [0, 0, -a]);
  slab(f, 4.4, 0.5, 0.8, [0, 9.1, -4.1], GUARD.shell);
  for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) {
    const h = 3.3 - Math.abs(x) * 0.7;
    f.lathe([x, 9.5, -4.1], [[0.14, 0], [0.32, 0.46], [0.24, 0.6], [0.32, 0.86], [0.32, h - 0.2], [0.4, h - 0.12], [0.4, h], [0.1, h]], GUARD.shell, { seg: 6, paints: { 1: BR.dark, 2: BR.dark, 6: BR.dark } });
  }
  twin(s, (k) => {
    for (const z of [2.9, -3.9]) {
      // 다리가 붙는 네 귀의 둥근 망루
      k.lathe([3.3, 5.5, z], [[0, -1.5], [0.2, -1.1], [0.7, -0.6], [0.7, -0.4], [1.14, -0.1], [1.14, 1.7], [1.28, 1.8], [1.28, 2.1], [0.98, 2.2], [0.94, 3.3], [0, 3.3]], GUARD.shell, { seg: 10, paints: { 0: GUARD.rim, 2: GUARD.under, 5: GUARD.under, 6: GUARD.under, 7: GUARD.under } });
    }
    // 나팔을 사이에 둔 문루의 두 기둥. 불은 총안만 한 틈으로 샌다
    tiers(k, [2.5, 9.0, 2.3], [[1.7, 1.1, 1.9, GUARD.shell], [1.86, 0.22, 2.06, GUARD.under], [1.3, 1.1, 1.5, GUARD.shell], [1.5, 0.22, 1.7, GUARD.under]]);
    lid(k, [2.5, 11.64, 2.3], 1.1, 0.44);
    k.box([0.1, 0.6, 0.12], [2.5, 10.86, 3.0], GUARD.ember, { bevel: 0 });
    // 옆벽을 뚫고 나온 큰 톱니와, 그것을 낀 버팀벽
    wheel(k, [3.3, 7.1, -0.7], 1.34, 16, 0.4, 6);
    for (const z of [1.3, -2.7]) k.box([0.8, 2.5, 0.7], [3.4, 7.3, z], GUARD.shell, { top: [0.5, 0.8], shift: [-0.2, 0], bevel: 0.08 });
    // 높은 채의 벽기둥과 불 켜진 틈
    for (const z of [1.5, 0, -1.5, -3.0]) slab(k, 0.6, 1.8, 0.84, [2.12, 9.0, z], GUARD.shell);
    for (const z of [0.75, -0.75, -2.25]) k.box([0.1, 1.0, 0.11], [2.18, 9.86, z], GUARD.ember, { bevel: 0 });
    // 등의 오르간 관 넷. 테라스에서 곧게 선 관의 입으로 유도탄이 솟는다
    for (const [x, z] of [[2.6, -2.4], [3.6, -3.6]] as const) {
      k.lathe([x, 8.9, z], [[0.62, 0], [0.62, 0.3], [0.3, 0.7], [0.5, 1.1], [0.5, 1.3], [0.38, 1.4], [0.4, 1.54], [0.5, 1.72], [0.48, 2.9], [0.6, 3.04], [0.6, 3.3], [0.42, 3.3], [0.4, 2.86], [0.36, 2.5], [0, 2.5]], GUARD.shell, { seg: 10, paints: { 0: GUARD.under, 1: GUARD.under, 4: BR.dark, 5: BR.dark, 8: AFTER.deep, 9: AFTER.deep, 10: GUARD.rim, 11: RU.dark, 12: GUARD.hot, 13: RU.dark } });
    }
  });
  return s;
}

/** 거상의 무기. 높이 8.5를 원점으로 위아래로 든다. 이마 위의 큰 나팔과, 가면 양옆의 관 다발이다. */
function bastionGuns(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 2.7, 0]);
  // 목에서 입까지 끊김 없이 벌어지는 나팔. 곧은 대롱에 테만 두르면 대포로 보인다
  f.lathe([0, 0, 0], [[0, 0.4], [0.46, 0.4], [0.5, 2.9], [0.66, 3.0], [0.66, 3.3], [0.52, 3.4], [0.58, 5.2], [0.72, 5.3], [0.72, 5.54], [0.62, 5.64], [0.74, 6.8], [0.94, 7.8], [1.2, 8.6], [1.5, 9.2], [1.62, 9.4], [1.42, 9.4], [1.02, 8.7], [0.68, 7.8], [0.44, 7.1], [0.42, 6.66], [0, 6.66]], GUARD.shell, { rot: [90, 0, 0], seg: 18, paints: { 0: GUARD.under, 1: GUARD.under, 2: AFTER.deep, 3: AFTER.deep, 4: GUARD.under, 6: AFTER.deep, 7: AFTER.deep, 13: GUARD.rim, 14: GUARD.rim, 15: RU.dark, 16: RU.dark, 17: RU.dark, 18: GUARD.hot, 19: RU.dark } });
  // 나팔과 두 연발포를 함께 드는 축. 본채 속에 숨어 있다
  rod(f, [-3.2, -4, 1.6], [3.2, -4, 1.6], 0.34, BR.iron, 8);
  f.box([0.7, 4, 0.7], [0, -2, 1.6], BR.iron, { bevel: 0.06 });
  // 꽃잎처럼 입을 가르는 살
  for (let i = 0; i < 8; i++) {
    const g = new Frame(s, [0, 2.7, 0], [0, 0, i * 45 + 22.5]);
    g.extrude([[0.6, 6.0], [0.8, 6.9], [1.0, 7.8], [1.28, 8.6], [1.58, 9.12], [1.72, 9.38], [1.4, 9.2], [1.1, 8.6], [0.84, 7.8], [0.6, 6.8]], 0.12, [0, 0, 0], GUARD.under, { rot: [90, 0, 0], bevel: 0.03 });
  }
  twin(s, (k) => {
    hose(k, [[0.4, 2.4, 2.0], [0.86, 2.0, 2.8], [0.86, 2.0, 4.6], [0.44, 2.4, 5.4]], 0.15, GUARD.shell, 8, 8);
    // 연발포. 길이가 다른 음관 일곱을 팔각 테 둘로 묶었다
    const g = new Frame(k.s, [4.4, -1.3, 0]);
    for (let i = 0; i < 7; i++) {
      const [x, y] = i === 6 ? [0, 0] : [Math.sin((i * 60 + 30) * DEG) * 0.4, Math.cos((i * 60 + 30) * DEG) * 0.4];
      mouth(g, [x, y, 4.6 - (i === 6 ? 0 : 0.16 * (i % 3))], 0.2, 2.6, GUARD.under, GUARD.rim, 8);
    }
    for (const [z, r] of [[3.7, 0.7], [2.8, 0.76]] as const) g.extrude(octagon(r * 2, r * 2, r * 0.58), 0.3, [0, 0, z], GUARD.shell, { bevel: 0.07 });
    g.extrude(octagon(1.7, 1.7, 0.5), 1.5, [0, 0, 1.6], GUARD.shell, { bevel: 0.12 });
    g.extrude(octagon(1.2, 1.2, 0.34), 0.4, [0, 0, 0.7], GUARD.under, { bevel: 0.1 });
    g.box([1.4, 0.7, 1.0], [-0.7, 0, 1.6], BR.iron, { bevel: 0.08 });
  });
  return s;
}

/** 허벅지. 몸에서 무릎까지 버팀벽처럼 치켜 오른다. 다리가 내려앉으면 앞뒤가 뒤집히므로 두 면이 같다. */
function bastionThigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const len = BASTION_LEG.thigh;
  f.lathe([0, 0, 0], [[0, -0.84], [0.76, -0.84], [0.9, -0.7], [0.9, 0.7], [0.76, 0.84], [0, 0.84]], GUARD.shell, { rot: [0, 0, 90], seg: 16, paints: { 1: GUARD.under, 3: GUARD.under } });
  twin(s, (k) => void k.lathe([0.84, 0, 0], [[0.4, 0], [0.4, 0.1], [0.2, 0.18], [0, 0.18]], GUARD.rim, { rot: [0, 0, -90], seg: 8 }));
  f.box([0.9, len, 1.0], [0, -len / 2, 0], BR.iron, { bevel: 0.06 });
  // 무릎으로 갈수록 굵어지는 층
  tiers(f, [0, -len + 0.6, 0], [[2.2, 1.0, 2.4, GUARD.shell], [1.9, 0.9, 2.1, GUARD.shell], [2.0, 0.24, 2.2, GUARD.under], [1.5, 0.9, 1.7, GUARD.shell]]);
  for (const k of [-1, 1]) {
    plaque(f, [0, -len + 1.1, k * 1.2], [0, k > 0 ? 0 : 180, 0], 1.3, 0.7, [GUARD.under, GUARD.shell], { step: 0.16, thick: 0.16 });
    for (const x of [-0.42, 0.42]) rod(f, [x, -0.4, k * 0.46], [x, -2.2, k * 0.64], 0.16, BR.iron, 8);
  }
  return s;
}

/** 정강이. 무릎 톱니와 소리굽쇠를 머리에 인 사원 기둥이다. */
function bastionShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const len = BASTION_LEG.shin;
  f.lathe([0, 0, 0], [[0, -1.1], [1.2, -1.1], [1.2, 1.1], [0, 1.1]], BR.iron, { rot: [0, 0, 90], seg: 18 });
  twin(s, (k) => wheel(k, [0.82, 0, 0], 1.42, 18, 0.44, 6));
  // 바깥을 보는 무릎 방패
  plaque(f, [0, -0.1, 1.28], [-3, 0, 0], 1.5, 2.1, [GUARD.under, GUARD.shell, GUARD.under], { step: 0.2, thick: 0.36, rise: 0.1, corner: 0.28 });
  // 무릎 위의 소리굽쇠. 걸음마다 음이 운다
  tiers(f, [0, 0.96, 0], [[2.3, 0.34, 2.3, GUARD.shell], [1.8, 0.34, 1.8, GUARD.under], [1.2, 0.3, 1.2, GUARD.shell]]);
  f.extrude([[-0.22, 1.8], [0.22, 1.8], [0.22, 2.2], [0.5, 2.34], [0.62, 2.6], [0.58, 4.5], [0.24, 4.5], [0.22, 2.84], [0.12, 2.7], [-0.12, 2.7], [-0.22, 2.84], [-0.24, 4.5], [-0.58, 4.5], [-0.62, 2.6], [-0.5, 2.34], [-0.22, 2.2]], 0.46, [0, 0, 0], GUARD.shell, { bevel: 0.08 });
  // 기둥머리, 골 판 기둥, 주춧돌
  tiers(f, [0, -2.5, 0], [[2.2, 0.5, 2.2, GUARD.shell], [2.7, 0.3, 2.7, GUARD.under], [2.4, 0.66, 2.4, GUARD.shell]]);
  f.lathe([0, 0, 0], [[1.0, -len + 1.0], [0.88, -2.4]], BR.dark, { seg: 16 });
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * DEG;
    rod(f, [Math.sin(a), -len + 1.0, Math.cos(a)], [Math.sin(a) * 0.88, -2.4, Math.cos(a) * 0.88], 0.22, GUARD.shell, 6);
  }
  hoop(f, [0, -4.4, 0], 1.34, 1.0, 0.34, GUARD.under, GUARD.under, [0, 0, 0], 16);
  slab(f, 3.2, 0.3, 3.2, [0, -len + 0.06, 0], GUARD.under);
  f.box([2.96, 1.1, 2.96], [0, -len + 0.9, 0], GUARD.shell, { top: [0.9, 0.9], cut: post(0.8), bevel: 0.1 });
  return s;
}

/** 발. 신전의 주춧돌처럼 네 단으로 퍼지고, 여덟 갈고리가 땅을 문다. */
function bastionFoot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const y = -BASTION_LEG.ankle;
  tiers(f, [0, y, 0], [[4.5, 0.36, 4.5, GUARD.shell, AFTER.deep], [3.9, 0.36, 3.9, GUARD.shell], [3.3, 0.22, 3.3, GUARD.under], [2.5, 0.36, 2.5, BR.iron]]);
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    f.box([0.7, 0.62, 1.0], [Math.sin(a * DEG) * 2.1, y + 0.31, Math.cos(a * DEG) * 2.1], GUARD.shell, { rot: [0, a, 0], top: [0.7, 0.5], shift: [0, -0.24], bevel: 0.07 });
  }
  return s;
}

/** 부위마다의 모양. */
export const buildLimb: Readonly<Record<Limb, () => Sink>> = {
  drone, walkerBody, walkerGuns, walkerThigh, walkerShin, walkerFoot, turretBase, turretHead, turretGun, bastionHull, bastionGuns, bastionThigh, bastionShin, bastionFoot,
};
