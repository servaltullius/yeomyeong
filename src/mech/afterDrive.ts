// 잔광 계열의 추진기 「긴 꼬리 깃」과 화로 「가둔 불」. 풀무와 나팔과 소리굽쇠로 짜였고, 가슴과 등에 물린 자리만 새 황동이다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { CORE } from './hero';
import { COPPER, dial, fork, post, ribbon, twin, wire } from './lineAfter';
import { AFTER as A, GHOST as G } from './paints';

/** 불빛이 번진 벽. 불에서 멀수록 짙게 가라앉아, 등이 아니라 깊은 구멍으로 보인다. */
const HAZE: Paint = { ...G.heart, color: 0x8a5cff, glow: 1.5 };
const DUSK: Paint = { ...G.heart, color: 0x5e3ab8, glow: 0.95 };
const MURK: Paint = { ...G.heart, color: 0x35205e, glow: 0.35 };
/** 불꽃의 뿌리에서 끝까지. 배만 희게 타고, 끝으로 갈수록 보랏빛이 짙다. */
const FLAME = [[2.4, 0x7c58fa], [3.9, G.heart.color], [3.9, G.heart.color], [3.2, 0x9470ff], [2.6, 0x8a62ff], [2.0, 0x7c50fa]] as const;

/** 불이 타는 바닥의 높이. 가슴의 황동이 이 아래까지 솟아 있다. */
const FLOOR = 0.12;

/** 곧게 선 불꽃. 뿌리가 원점이고 +y로 탄다. */
const flame = (f: Frame, at: Vec3, r: number, h: number): void => void f.lathe(at, [[0, 0], [r * 0.8, h * 0.1], [r, h * 0.24], [r * 0.86, h * 0.42], [r * 0.6, h * 0.6], [r * 0.32, h * 0.78], [0, h]], G.heart, {
  seg: 6, paints: Object.fromEntries(FLAME.map(([glow, color], i) => [i, { ...G.heart, color, glow }])),
});

/** 불 하나를 가둔 여섯 모 관. 뿌리가 원점이고 입이 +z를 보며, 위아래가 평평하다. fire는 불꽃의 크기고, 0이면 꺼진 칸이다. */
function cell(f: Frame, at: Vec3, r: number, long: number, fire: number): void {
  const here = new Frame(f.s, f.at(at), f.rot());
  const well = Math.max(long - r * 1.2, fire ? FLOOR : -0.14);
  const [far, near] = fire > 0.8 ? [HAZE, DUSK] : fire ? [DUSK, MURK] : [BR.dark, BR.dark];
  new Frame(f.s, f.at(at), f.rot([0, 0, 30])).lathe([0, 0, 0], [
    [r * 0.94, -0.17], [r * 0.94, long - r * 0.42], [r * 1.02, long - r * 0.36], [r * 1.02, long - r * 0.06], [r * 0.96, long], [r * 0.84, long], [r * 0.8, long - r * 0.16], [r * 0.78, (long + well) / 2], [r * 0.76, well], [r * 0.46, well], [0, well],
  ], A.indigo, { rot: [90, 0, 0], seg: 6, paints: { 1: COPPER, 2: COPPER, 3: A.pale, 4: A.pale, 5: BR.dark, 6: fire ? MURK : BR.dark, 7: near, 8: near, 9: far } });
  if (!fire) return;
  // 관 바닥의 화구에 선 불꽃과, 불이 넘치지 못하게 그 양옆에 세운 살
  const z = Math.max(long - r * 0.56, well + r * 0.26);
  here.lathe([0, -r * 0.7, z], [[r * 0.3, 0], [r * 0.3, r * 0.12], [r * 0.2, r * 0.2], [0, r * 0.22]], BR.iron, { seg: 6 });
  flame(here, [0, -r * 0.5, z], r * 0.23, r * 1.12 * fire);
  for (const x of [-0.36, 0.36]) here.box([r * 0.075, r * 1.46, r * 0.09], [r * x, 0, long - r * 0.12], A.silver, { bevel: 0 });
}

/** 벌집의 칸. [열, 반 칸으로 센 줄, 관의 길이, 불꽃의 크기]. 수염이 드리우는 위쪽은 짧고, 아래로 갈수록 길게 내민다. */
const CELLS = [[0, 2, 0.02, 0], [-1, 1, 0.44, 0.92], [1, 1, 0.38, 0.6], [0, 0, 0.35, 1.12], [-1, -1, 0.62, 0.66], [1, -1, 0.76, 1.12], [0, -2, 0.94, 0.96]] as const;

/** 가슴에 박은 화로: 길이가 저마다 다른 여섯 모 관 일곱에 작은 불을 하나씩 가두고, 굽은 소리굽쇠가 다발을 아래에서 안았다. */
export function afterCore(): { core: Sink } {
  const s = new Sink();
  const c = new Frame(s, CORE.at, CORE.lean);
  // 가슴의 둥근 자리에 새로 물린 황동 고리와, 관의 뿌리를 모은 접시
  c.lathe([0, 0, 0], [[1.4, -0.24], [1.46, -0.18], [1.46, -0.04], [1.4, 0.02], [1.32, 0.02], [1.32, 0.12], [1.26, 0.18], [1.12, 0.18], [1.08, -0.16], [0, -0.17]], A.deep, { rot: [90, 0, 0], seg: 36, paints: { 0: BR.gold, 1: BR.gold, 2: BR.gold, 7: BR.dark, 8: BR.dark } });
  // 관이 선 바닥. 수염이 드리우는 위쪽은 터놓았다
  const plate = Array.from({ length: 25 }, (_, i): [number, number] => {
    const a = (34 + (i / 24) * 292) * DEG;
    return [Math.sin(a) * 1.1, Math.cos(a) * 1.1];
  });
  c.extrude([...plate, [-0.62, 0.6], [0.62, 0.6]], 0.26, [0, 0, -0.03], BR.dark, { bevel: 0.02 });
  const pitch = 0.4;
  for (const [col, row, long, fire] of CELLS) cell(c, [col * pitch * 1.5, row * pitch * 0.866, 0], pitch, long, fire);
  // 위가 트인 굽쇠. 녹청이 앉은 바닥판 위로 맨 주석이 솟아, 가슴의 황동과 섞이지 않는다
  const arc = Array.from({ length: 25 }, (_, i): [number, number] => {
    const a = (46 + (i / 24) * 268) * DEG;
    return [Math.sin(a) * 1.25, Math.cos(a) * 1.25];
  });
  const slim = (w: number) => (t: number): number => w * (0.62 + 0.38 * Math.sin(Math.PI * t));
  c.extrude(ribbon(arc, slim(0.42)), 0.18, [0, 0, 0.2], A.indigo, { bevel: 0.04 });
  c.extrude(ribbon(arc, slim(0.28)), 0.42, [0, 0, 0.3], A.silver, { bevel: 0.08, edgePaint: A.pale });
  c.extrude(ribbon(arc.slice(2, -2), slim(0.11)), 0.48, [0, 0, 0.3], A.indigo, { bevel: 0.03 });
  // 굽쇠의 자루를 가슴에 박은 물림쇠
  c.box([0.56, 0.3, 0.74], [0, -1.33, 0.18], BR.gold, { cut: dial(0.8), bevel: 0.05 });
  return { core: s };
}

/** 깃 하나를 이루는 값. 뿌리의 x, 길이, 너비, 뿌리에서 벌어지는 각도, 겹친 순서, 맨살로 드러난 깃대의 길이. */
interface Quill {
  x: number;
  long: number;
  wide: number;
  turn: number;
  over: number;
  bare: number;
  vane: Paint;
}

/** 얇은 판을 비늘처럼 이어 붙인 깃. 위가 원점이고 -y로 늘어지며, 겉이 -z를 본다. 바깥(+x)은 좁고 곧게 바람을 가르고, 안쪽은 넓게 갈라져 바람을 흘린다. */
function plume(f: Frame, { x, long, wide, turn, over, bare, vane }: Quill): void {
  const g = new Frame(f.s, f.at([x, 0, over * -0.13]), f.rot([0, 0, turn]));
  const spot = (y: number): Vec3 => [0.07 * (y / long) ** 2 * long, -y, 0.15 * (y / long) ** 2 * long];
  const width = (y: number): number => {
    const u = (y - bare) / (long - bare);
    return wide * (0.42 + 0.58 * Math.sin(Math.PI * Math.min(u * 0.92 + 0.2, 1)) ** 0.8);
  };
  const n = Math.round((long - bare) / 1.05);
  for (let i = n - 1; i >= 0; i--) {
    const [y0, y1] = [bare + ((long - bare) * i) / n, bare + ((long - bare) * (i + 1)) / n];
    const [a, b] = [spot(y0), spot(y1)];
    const h = y1 - y0;
    const k = new Frame(g.s, g.at(a), g.rot([Math.atan2(a[2] - b[2] + 0.07, h) / DEG, 0, Math.atan2(b[0] - a[0], h) / DEG]));
    const last = i === n - 1;
    const lead = (t: number): number => (last ? 0.03 + (width(y0) * 0.36 - 0.03) * (1 - t) ** 0.7 : width(y0 + h * t) * 0.36);
    const trail = (t: number): number => -(last ? 0.03 + (width(y0) * 0.68 - 0.03) * (1 - t) ** 0.7 : width(y0 + h * t) * 0.68);
    // 안쪽 가장자리에서 깃대 쪽으로 비스듬히 갈라진 틈
    const barbs = [0.36, 0.7].flatMap((t): [number, number][] => [[trail(t), -h * t], [trail(t) * 0.5, -h * t + 0.15], [trail(t) * 0.94, -h * t - 0.06]]);
    const end: [number, number][] = last ? [[-0.03, -h], [0.03, -h]] : [[trail(1), -h - 0.02], [trail(1) * 0.3, -h - 0.2], [lead(1), -h + 0.02]];
    k.extrude([[lead(0), 0.04], [trail(0), 0.04], ...barbs, ...end, [lead(0.5), -h * 0.5]], 0.09, [0, 0, 0], vane, { bevel: 0.022, edgePaint: A.pale });
    // 판의 머리를 깃대에 문 고리
    k.box([0.19, 0.09, 0.18], [0, -0.1, -0.06], COPPER, { cut: dial(0.8), bevel: 0 });
  }
  g.tube(Array.from({ length: 6 }, (_, i) => { const [px, py, pz] = spot((long * 0.94 * i) / 5); return [px, py, pz - 0.07] as Vec3; }), 0.066, A.silver, { steps: 10, seg: 6 });
}

/** 허리 뒤로 드리운 깃 셋. 짧은 것이 긴 것을 덮으며 층지고, 증기가 지나는 높이에서는 깃대만 남는다. */
function plumes(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.7, -0.1, 0], [-8, 0, -8]);
  // 등의 돌쩌귀에서 나온 흔들대와, 깃대 셋을 꿴 가로대
  new Frame(s, [0.42, -0.05, 0], [0, 0, -9]).box([0.62, 0.2, 0.2], [0, 0, 0], COPPER, { cut: [[0, 1, 1, 0.78], [0, 1, -1, 0.78], [0, -1, 1, 0.78], [0, -1, -1, 0.78]], bevel: 0.03 });
  new Frame(s, [0.7, -0.1, 0]).lathe([0, 0, 0], [[0, -0.5], [0.12, -0.5], [0.17, -0.42], [0.17, -0.3], [0.12, -0.26], [0.12, 0.26], [0.17, 0.3], [0.17, 0.42], [0.12, 0.5], [0, 0.5]], BR.iron, { rot: [0, 0, 90], seg: 12, paints: { 1: BR.gold, 2: BR.gold, 3: BR.gold, 5: BR.gold, 6: BR.gold, 7: BR.gold } });
  const list: readonly Quill[] = [
    { x: -0.14, long: 6.3, wide: 0.62, turn: -2, over: 0, bare: 1.3, vane: A.indigo },
    { x: 0.06, long: 5.0, wide: 0.58, turn: 3, over: 1, bare: 1.15, vane: A.silver },
    { x: 0.26, long: 3.7, wide: 0.52, turn: 8, over: 2, bare: 1.0, vane: A.indigo },
  ];
  for (const q of list) plume(f, q);
  return s;
}

/** 나팔. 입이 -y를 보고, 목이 +y로 길게 빠진다. 벌어진 벽에 이음매가 돌아가며 섰다. */
function horn(f: Frame, at: Vec3, rot: Vec3): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const wall = [[0.65, -0.1], [0.5, 0.04], [0.38, 0.22], [0.3, 0.46], [0.23, 0.76]] as const;
  g.lathe([0, 0, 0], [[0, 0.42], [0.2, 0.42], [0.29, 0.16], [0.42, -0.08], [0.6, -0.22], [0.67, -0.2], ...wall, [0.15, 0.84]], COPPER, { seg: 20, paints: { 0: BR.amber, 1: BR.dark, 2: BR.dark, 3: BR.gold, 4: A.pale, 5: A.pale } });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    g.tube(wall.map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r] as Vec3), 0.028, A.silver, { steps: 5, seg: 4 });
  }
  g.lathe([0, 0.62, 0], [[0.24, -0.08], [0.33, -0.05], [0.33, 0.05], [0.24, 0.08]], BR.gold, { seg: 18 });
}

/** 부채처럼 접힌 풀무가 굴대통에 물려 있고, 그 북판에 선 소리굽쇠가 떨면 줄이 풀무의 두 끝판을 당긴다. 밀려난 숨은 끝판의 관을 돌아 나팔로 나간다. */
export function afterJets(): { pack: Sink; tailL: Sink } {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 등판에서 솟은 울림통. 바닥에서 두 번 물러난다
  const lute = (k: number): [number, number][] => {
    const half = [[0.9, -0.95], [1.42, -0.7], [1.5, -0.4], [1.3, -0.1], [1.0, 0.16], [0.98, 0.42], [1.14, 0.74], [1.04, 1.12], [0.6, 1.32]].map(([x, y]): [number, number] => [x! * k, 0.18 + (y! - 0.18) * k]);
    return [...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])];
  };
  f.extrude(lute(1), 0.5, [0, 0, -0.2], A.deep, { bevel: 0.06 });
  f.extrude(lute(0.92), 0.16, [0, 0, -0.48], COPPER, { bevel: 0.04 });
  f.extrude(lute(0.84), 0.2, [0, 0, -0.54], A.indigo, { bevel: 0.05 });

  // 풀무. 주름마다 주석 살을 물렸고, 가운데의 굴대통으로 모인다. 가운데 주름이 가장 길다
  const root: Vec3 = [0, -0.3, -1.54];
  const [near, deep, n, step] = [0.34, 0.72, 11, 11.4];
  const reach = (deg: number): number => 1.36 + 0.34 * Math.cos(deg * 1.45 * DEG);
  for (let i = 0; i < n; i++) {
    const turn = (i - (n - 1) / 2) * step;
    const p = new Frame(s, root, [0, 0, 90 - turn]);
    const long = reach(turn) - near;
    const mid = near + long / 2;
    for (const k of [1, -1]) p.box([long, 0.15, deep], [mid, k * 0.075, 0], i % 2 ? A.indigo : A.deep, { rot: [k > 0 ? 0 : 180, 0, 0], top: [0.78, 0.6], cut: post(0.86), bevel: 0, omit: [0, -1, 0] });
    p.box([long + 0.08, 0.04, deep + 0.08], [mid, 0, 0], A.silver, { cut: post(0.86), bevel: 0 });
  }
  twin(s, (k) => {
    const turn = (n / 2) * step + 2;
    const p = new Frame(k.s, root, [0, 0, 90 - turn]);
    const mid = (near + reach(turn)) / 2;
    p.box([1.28, 0.16, deep + 0.22], [mid, 0, 0], COPPER, { cut: post(0.84), bevel: 0.04 });
    p.box([0.86, 0.1, deep - 0.16], [mid, -0.1, 0], BR.gold, { cut: post(0.84), bevel: 0.03 });
    // 끝판에서 나와 나팔의 목으로 말려 들어가는 관
    k.tube([[0.84, 0.0, -1.54], [1.02, -0.28, -1.5], [1.12, -0.48, -1.18], [1.02, -0.36, -0.82], [0.82, -0.28, -0.68], [0.72, -0.46, -0.6], [0.72, -0.58, -0.66]], 0.15, BR.iron, { steps: 15, seg: 8 });
    horn(k, [0.72, -1.24, -0.98], [26, 0, 0]);
    // 꼬리의 흔들대가 도는 자리
    k.box([0.26, 0.46, 0.5], [1.02, -0.5, -0.56], A.deep, { cut: [[0, 1, -1, 0.76], [0, -1, -1, 0.76]], bevel: 0.05 });
    k.lathe([1.12, -0.5, -0.6], [[0.2, 0], [0.2, 0.09], [0.12, 0.12]], BR.gold, { rot: [0, 0, -90], seg: 12 });
    // 굽쇠와 끝판 사이에 맨 줄
    for (const [y, r] of [[2.0, 1.34], [1.62, 1.06], [1.24, 0.78]] as const) {
      const end: Vec3 = [Math.sin(turn * DEG) * r, root[1] + Math.cos(turn * DEG) * r, root[2] - 0.48];
      wire(k, [0.24, y, -2.27], end, 0.028);
      k.lathe(end, [[0.07, -0.04], [0.07, 0.06], [0.035, 0.09], [0.035, 0.16], [0, 0.17]], BR.gold, { rot: [-90, 0, 0], seg: 6 });
    }
  });
  // 굴대통. 주름의 뿌리를 두 테 사이에 물었고, 뒤로는 울림통에 박혔다
  f.lathe(root, [
    [0.36, -1.0], [0.36, -0.84], [0.54, -0.74], [0.6, -0.68], [0.6, -0.54], [0.5, -0.46], [0.42, -0.4], [0.42, 0.4], [0.5, 0.42], [0.6, 0.46], [0.6, 0.56], [0.54, 0.6], [0.46, 0.58], [0.4, 0.62], [0, 0.62],
  ], A.deep, { rot: [-90, 0, 0], seg: 20, paints: { 0: BR.iron, 1: COPPER, 2: COPPER, 3: BR.gold, 8: COPPER, 9: BR.gold, 10: BR.gold, 11: BR.gold, 13: A.indigo } });
  // 박자를 잡는 굽쇠. 자루를 굴대통의 북판에 세워, 떨림이 풀무로 건너간다
  fork(f, [0, 0.04, -2.27], [0, 0, 0], { gap: 0.32, wide: 0.125, thick: 0.2, long: [2.1, 2.1], taper: 0.76 }, A.silver, A.pale);
  f.lathe([0, 0, -2.27], [[0, -0.82], [0.1, -0.78], [0.13, -0.7], [0.1, -0.62], [0.075, -0.56], [0.085, 0.0], [0.13, 0.1]], A.silver, { seg: 10 });
  f.box([0.36, 0.2, 0.34], [0, -0.3, -2.24], BR.gold, { cut: dial(0.8), bevel: 0.04 });
  // 두 갈래 사이의 화구에서 풀무가 부는 불이 길게 선다
  f.lathe([0, 0.14, -2.27], [[0.12, 0], [0.12, 0.12], [0.075, 0.18], [0.075, 0.26], [0.11, 0.34], [0, 0.36]], COPPER, { seg: 8 });
  flame(f, [0, 0.46, -2.27], 0.096, 1.16);
  return { pack: s, tailL: plumes() };
}
