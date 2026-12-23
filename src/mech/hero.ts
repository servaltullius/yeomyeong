import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

/** 여명. 층층이 덧댄 황동 판, 가슴에 박힌 새벽빛 보석, 등 뒤의 부서진 톱니 후광. */
export const HERO_BODY: Proportions = {
  hipHeight: 9.63,
  waist: 0.7,
  chest: 1.5,
  neck: [0, 3.05, 0.12],
  shoulder: [2.62, 2.3, 0],
  pauldron: [2.6, 2.6, 0],
  upperArm: 2.75,
  foreArm: 2.95,
  hipHalf: 1.08,
  hipDrop: 0.35,
  thigh: 3.7,
  shin: 4.5,
  pack: [0, 1.75, -1.35],
  wing: [0.95, 0.75, -0.55],
  tail: [0.85, -0.5, -0.6],
};

type Cut = readonly [number, number, number, number];
/** 네 귀를 깎은 팔각 기둥. */
const oct = (t = 0.82): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞의 두 귀만 깎는다. */
const front = (t = 0.8): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t]];

/** 가운데를 기준으로 양쪽에 똑같이 만든다. */
function sym(target: Sink, draw: (f: Frame) => void): void {
  const one = new Sink();
  draw(new Frame(one, [0, 0, 0]));
  target.append(one).append(one.mirrored());
}

/** 위로 갈수록 물러나는 팔각 단. [너비, 높이, 깊이, 물감]을 아래부터 적는다. */
function tiers(f: Frame, at: Vec3, list: readonly (readonly [number, number, number, Paint])[], cut = 0.8): void {
  let y = at[1];
  for (const [w, h, d, paint] of list) {
    f.box([w, h, d], [at[0], y + h / 2, at[2]], paint, { top: [0.95, 0.95], cut: oct(cut), bevel: Math.min(h * 0.16, 0.07) });
    y += h * 0.94;
  }
}

/** 겹겹이 드리운 긴 판. 위가 원점이고 -y로 늘어진다. 겉은 +z다. */
function lame(f: Frame, at: Vec3, rot: Vec3, w: number, h: number, paint: Paint = BR.brass): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  g.box([w, h, 0.26], [0, -h / 2, 0], paint, { top: [0.94, 1], cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.84], ...front(0.86)], bevel: 0.05 });
  g.box([w * 0.62, h * 0.66, 0.12], [0, -h * 0.47, 0.13], BR.bronze, { cut: [[1, -1, 0, 0.82], [-1, -1, 0, 0.82], [1, 1, 0, 0.82], [-1, 1, 0, 0.82]], bevel: 0.03 });
  g.box([w * 0.34, h * 0.46, 0.12], [0, -h * 0.47, 0.19], BR.brass, { cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8], [1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.03 });
  g.box([w * 1.02, 0.2, 0.36], [0, -0.12, 0.01], BR.gold, { bevel: 0.045 });
  g.box([w * 0.74, 0.2, 0.34], [0, -h + 0.09, 0], BR.gold, { top: [1.16, 1], bevel: 0.045 });
}

/** 증기 구멍. 입구가 -y를 본다. */
function vent(f: Frame, at: Vec3, rot: Vec3, r: number, len: number): void {
  f.lathe(at, [[0, -len * 0.2], [r * 0.5, -len * 0.24], [r * 0.74, -len * 0.9], [r * 0.86, -len], [r, -len * 0.94], [r, -len * 0.74], [r * 0.84, -len * 0.68], [r * 0.78, -len * 0.3], [r * 0.95, -len * 0.24], [r * 0.95, 0], [r * 0.5, len * 0.12], [0, len * 0.12]], BR.bronze, {
    rot, seg: 16, paints: { 0: BR.amber, 1: BR.dark, 2: BR.gold, 3: BR.gold, 4: BR.gold, 8: BR.gold },
  });
}

/** 처마 밑으로 길게 난 증기 틈. turn이 0이면 +z를 본다. */
function slot(f: Frame, at: Vec3, turn: number, w: number): void {
  const g = new Frame(f.s, f.at(at), f.rot([0, turn, 0]));
  g.box([w, 0.2, 0.2], [0, 0, 0], BR.dark, { bevel: 0.02 });
  for (let i = 0; i < 6; i++) g.box([0.07, 0.2, 0.26], [(i / 5 - 0.5) * w * 0.94, 0, 0.02], BR.gold, { bevel: 0 });
  g.box([w * 0.94, 0.045, 0.06], [0, 0, 0.09], BR.amber, { bevel: 0 });
}

/** 관절을 감싸는 톱니 축. 축이 x다. */
function axle(f: Frame, at: Vec3, r: number, w: number, teeth = 14): void {
  f.lathe(at, [[0, -w / 2], [r * 0.7, -w / 2], [r * 0.7, w / 2], [0, w / 2]], BR.iron, { rot: [0, 0, 90], seg: 24 });
  for (const k of [-1, 1]) {
    const x = at[0] + k * w * 0.5;
    f.gear([x, at[1], at[2]], r * 0.92, r * 0.5, w * 0.24, BR.bronze, teeth, [0, 90, 0], BR.gold);
    f.lathe([x, at[1], at[2]], [[r * 0.46, -w * 0.16], [r * 0.46, w * 0.12], [r * 0.3, w * 0.17], [r * 0.3, w * 0.24], [0, w * 0.27]], BR.gold, { rot: [0, 0, k * -90], seg: 8 });
  }
}

/** 옛 장인의 얼굴을 본뜬 가면. 깊은 눈, 곧은 코, 다문 입, 네모나게 땋아 내린 수염, 층층이 솟은 관. */
function head(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, -0.05], [[0.62, -0.4], [0.62, -0.2], [0.5, -0.16], [0.5, 0.02], [0.6, 0.06], [0.6, 0.22], [0.48, 0.26], [0.48, 0.5]], BR.bronze, { seg: 20 });
  // 머리통
  f.box([1.5, 1.5, 1.56], [0, 1.2, -0.16], BR.brass, { top: [0.96, 0.96], cut: [...oct(0.84), [0, -1, -1, 0.82]], bevel: 0.05 });
  f.box([1.06, 1.0, 0.4], [0, 1.18, 0.58], BR.dark, { bevel: 0.03 });
  // 눈두덩에서 콧날까지 한 덩어리로 내려온다
  f.box([0.24, 0.74, 0.34], [0, 1.2, 0.88], BR.gold, { top: [0.62, 0.62], shift: [0, -0.05], cut: front(0.74), bevel: 0.03 });
  f.box([0.36, 0.13, 0.26], [0, 0.87, 0.9], BR.gold, { cut: [...front(0.76), [0, -1, 1, 0.8]], bevel: 0.025 });
  sym(s, (k) => {
    k.box([0.74, 0.24, 0.42], [0.39, 1.6, 0.76], BR.gold, { rot: [0, 13, 7], cut: [[1, 0, 1, 0.8], [0, -1, 1, 0.84]], bevel: 0.035 });
    k.box([0.66, 0.1, 0.3], [0.37, 1.45, 0.74], BR.bronze, { rot: [0, 13, 7], bevel: 0.02 });
    // 네모난 눈구멍 속의 빛
    k.box([0.3, 0.13, 0.1], [0.32, 1.29, 0.79], BR.heart, { rot: [0, 12, 5], bevel: 0.02 });
    k.box([0.46, 0.09, 0.26], [0.35, 1.17, 0.8], BR.brass, { rot: [0, 13, -3], bevel: 0.02 });
    // 광대에서 턱으로 접힌 뺨
    k.box([0.42, 0.62, 0.36], [0.4, 0.88, 0.7], BR.brass, { rot: [-4, 20, 0], top: [1.1, 1], cut: [[1, 0, 1, 0.8], [-1, -1, 0, 0.8]], bevel: 0.04 });
    k.box([0.3, 1.24, 1.0], [0.76, 0.98, 0.12], BR.bronze, { top: [0.9, 0.86], cut: [[1, 0, 1, 0.78], [0, -1, 1, 0.74], [1, 0, -1, 0.86]], bevel: 0.045 });
    k.box([0.12, 0.86, 0.6], [0.92, 0.92, 0.14], BR.brass, { cut: [[0, -1, 1, 0.76], [0, 1, 1, 0.84], [0, 1, -1, 0.84], [0, -1, -1, 0.84]], bevel: 0.03 });
    // 콧수염은 바깥으로 층지어 내려앉는다
    k.box([0.4, 0.15, 0.3], [0.22, 0.74, 0.92], BR.gold, { rot: [0, 12, -10], bevel: 0.03 });
    k.box([0.22, 0.34, 0.26], [0.47, 0.6, 0.84], BR.gold, { rot: [0, 16, -4], cut: [[0, -1, 1, 0.8]], bevel: 0.03 });
    // 귀 자리의 톱니와 뒤로 넘어간 관
    k.gear([0.96, 1.42, -0.16], 0.44, 0.2, 0.2, BR.bronze, 12, [0, 90, 0], BR.gold);
    k.lathe([0.98, 1.42, -0.16], [[0.2, 0], [0.2, 0.12], [0.11, 0.2], [0, 0.2]], BR.gold, { rot: [0, 0, -90], seg: 8 });
    k.pipe([[0.78, 1.0, -0.5], [0.94, 0.62, -0.86], [0.7, 0.1, -0.86], [0.42, -0.26, -0.6]], 0.1, BR.bronze);
  });
  f.box([0.4, 0.07, 0.2], [0, 0.6, 0.86], BR.dark, { bevel: 0.01 });
  // 다섯 갈래로 땋은 긴 수염. 가운데가 가장 길고, 금고리로 두 번 묶는다
  const beard: readonly (readonly [number, number, number])[] = [[0, 1.86, 0], [0.225, 1.62, 0.03], [-0.225, 1.62, 0.03], [0.44, 1.26, 0.12], [-0.44, 1.26, 0.12]];
  beard.forEach(([x, long, back], i) => {
    const g = new Frame(s, [x, 0.6, 0.94 - back], [-27, x * 24, -x * 6]);
    const paint = i === 0 ? BR.brass : i < 3 ? BR.bronze : BR.brass;
    g.box([0.2, long, 0.26], [0, -long / 2, 0], paint, { top: [1.1, 1.1], cut: front(0.78), bevel: 0.03 });
    // 엇갈려 땋은 결
    for (let k = 0; k < Math.floor(long / 0.17) - 1; k++) g.box([0.12, 0.06, 0.07], [0, -0.16 - k * 0.17, 0.112], BR.gold, { rot: [0, 0, k % 2 ? 26 : -26], bevel: 0 });
    for (const t of [0.52, 0.95]) g.box([0.245, 0.1, 0.32], [0, -long * t, 0], BR.gold, { bevel: 0.025 });
    g.box([0.2, 0.22, 0.24], [0, -long - 0.08, 0], BR.gold, { top: [1.15, 1.1], cut: [[1, -1, 0, 0.72], [-1, -1, 0, 0.72]], bevel: 0.025 });
  });
  // 관: 금 띠 위로 세 단, 앞에는 층진 이마판
  tiers(f, [0, 1.76, -0.12], [[1.82, 0.3, 1.86, BR.gold], [1.6, 0.34, 1.64, BR.brass], [1.3, 0.3, 1.34, BR.bronze], [1.02, 0.32, 1.06, BR.brass]], 0.82);
  f.lathe([0, 2.86, -0.12], [[0.4, 0], [0.42, 0.12], [0.3, 0.3], [0.12, 0.42], [0.1, 0.62], [0.16, 0.7], [0, 0.9]], BR.gold, { seg: 8 });
  f.box([0.62, 1.3, 0.24], [0, 2.32, 0.78], BR.brass, { rot: [-9, 0, 0], top: [0.72, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.04 });
  f.box([0.4, 1.06, 0.2], [0, 2.32, 0.88], BR.dark, { rot: [-9, 0, 0], top: [0.72, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.03 });
  f.box([0.22, 0.82, 0.2], [0, 2.32, 0.94], BR.gold, { rot: [-9, 0, 0], top: [0.7, 1], cut: [[1, 1, 0, 0.78], [-1, 1, 0, 0.78]], bevel: 0.03 });
  sym(s, (k) => k.box([0.3, 0.86, 0.2], [0.52, 2.14, 0.7], BR.bronze, { rot: [-9, 22, 0], top: [0.8, 1], cut: [[1, 1, 0, 0.76], [-1, 1, 0, 0.86]], bevel: 0.035 }));
  // 뒷목을 덮는 층진 판
  for (let i = 0; i < 4; i++) f.box([1.36 - i * 0.05, 0.36, 0.26], [0, 1.18 - i * 0.3, -0.94 - i * 0.07], i % 2 ? BR.bronze : BR.brass, { rot: [14, 0, 0], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.04 });
  return s;
}

/** 화로가 박히는 자리(가슴뼈 기준)와 기운 각도. 어느 계열의 화로든 여기에 맞춘다. */
export const CORE = { at: [0, 1.38, 1.5] as Vec3, lean: [-3, 0, 0] as Vec3 } as const;

/** 가슴에 박은 화로: 팔각 틀, 톱니 고리, 눈금 고리, 어두운 우물, 네 발톱이 문 보석. */
export function heroCore(): Sink {
  const s = new Sink();
  const core = new Frame(s, CORE.at, CORE.lean);
  core.lathe([0, 0, -0.2], [[1.42, 0], [1.42, 0.24], [1.34, 0.32], [1.2, 0.32], [1.2, 0.44], [1.13, 0.5], [0.98, 0.5], [0.98, 0.1]], BR.bronze, { rot: [90, 22.5, 0], seg: 8, paints: { 1: BR.gold, 3: BR.brass, 4: BR.gold, 6: BR.dark } });
  core.gear([0, 0, 0.36], 0.93, 0.7, 0.24, BR.gold, 0);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    core.box([0.11, 0.2, 0.2], [Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0.44], i % 2 ? BR.bronze : BR.gold, { rot: [0, 0, -a / DEG], bevel: 0 });
  }
  core.lathe([0, 0, 0], [[0.72, 0.4], [0.62, 0.12], [0.3, 0.02], [0, 0.02]].reverse() as [number, number][], BR.dark, { rot: [90, 0, 0], seg: 24, paints: { 1: BR.vein } });
  core.gem([0, 0, 0.36], 0.46, 0.92, BR.heart, [90, 0, 0], 8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    core.box([0.17, 0.5, 0.2], [Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0.5], BR.gold, { rot: [16, 0, -a / DEG], top: [1.3, 1], bevel: 0.03 });
  }
  return s;
}

/** 화로를 품은 가슴. 둥근 자리가 한가운데에 열려 있다. */
function chest(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([3.3, 3.0, 2.2], [0, 1.5, -0.2], BR.dark, { bevel: 0.06 });
  f.box([3.1, 1.5, 2.5], [0, 0.72, 0.06], BR.brass, { top: [1.32, 1.24], cut: oct(0.8), bevel: 0.08 });
  f.box([4.5, 1.5, 3.1], [0, 2.02, 0.06], BR.brass, { top: [0.9, 0.7], shift: [0, -0.26], cut: [...oct(0.8), [1, 1, 0, 0.92], [-1, 1, 0, 0.92]], bevel: 0.09 });
  // 배를 두르는 띠
  f.box([3.16, 0.46, 2.6], [0, 0.18, 0.04], BR.bronze, { cut: oct(0.8), bevel: 0.05 });
  new Frame(s, [0, 0.18, 1.35]).fret(1.9, 0.3, [0, 0, 0], 5, BR.gold, 0.045, 0.035);
  // 화로가 박히는 어두운 자리. 화로를 뽑으면 드러난다
  new Frame(s, CORE.at, CORE.lean).lathe([0, 0, -0.24], [[1.24, 0], [1.24, 0.16], [1.1, 0.2], [0.94, 0.06], [0, 0.04]], BR.iron, { rot: [90, 0, 0], seg: 24, paints: { 2: BR.dark, 3: BR.dark } });
  sym(s, (k) => {
    // 심장에서 어깨로 뻗는 층진 가슴판
    const p = new Frame(k.s, [1.44, 2.3, 1.26], [-20, 17, 9]);
    p.box([1.5, 1.05, 0.34], [0, 0, 0], BR.brass, { cut: [[-1, -1, 0, 0.7], [1, 1, 0, 0.84], [1, -1, 0, 0.84]], bevel: 0.07 });
    p.box([1.1, 0.7, 0.26], [0.06, 0.03, 0.12], BR.bronze, { cut: [[-1, -1, 0, 0.7], [1, 1, 0, 0.84], [1, -1, 0, 0.84]], bevel: 0.05 });
    p.box([0.74, 0.4, 0.26], [0.1, 0.05, 0.19], BR.gold, { cut: [[-1, -1, 0, 0.7], [1, 1, 0, 0.84], [1, -1, 0, 0.84]], bevel: 0.05 });
    // 심장의 힘을 나르는 관
    k.pipe([[1.9, 0.3, 0.8], [1.9, 0.8, 1.3], [1.66, 1.12, 1.58], [1.24, 1.26, 1.66]], 0.15, BR.bronze);
    k.pipe([[1.56, 0.16, 1.1], [1.56, 0.52, 1.46], [1.38, 0.78, 1.64], [1.06, 0.88, 1.68]], 0.12, BR.gold, BR.bronze);
    // 옆구리의 아가미
    for (let i = 0; i < 4; i++) k.box([0.34, 0.2, 1.5], [1.98 + i * 0.05, 0.72 + i * 0.3, -0.16], i % 2 ? BR.bronze : BR.brass, { rot: [0, 0, 16], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8]], bevel: 0.04 });
    // 어깨 관절
    k.lathe([1.9, 2.3, 0], [[0.98, 0], [0.98, 0.24], [0.82, 0.3], [0.82, 0.46], [0.66, 0.52], [0.66, 0.8], [0, 0.8]], BR.bronze, { rot: [0, 0, -90], seg: 24, paints: { 1: BR.gold, 3: BR.gold, 5: BR.iron } });
    k.gear([2.0, 2.3, 0], 1.0, 0.8, 0.2, BR.gold, 18, [0, 90, 0], BR.bronze);
    // 층진 목깃
    k.box([0.5, 0.5, 2.3], [1.2, 2.94, -0.2], BR.bronze, { rot: [0, 6, -22], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.84], [0, 1, 1, 0.8]], bevel: 0.05 });
    k.box([0.4, 0.62, 1.8], [0.94, 3.12, -0.26], BR.gold, { rot: [0, 6, -16], top: [0.7, 0.86], cut: [[0, 1, 1, 0.78], [0, 1, -1, 0.86]], bevel: 0.05 });
  });
  f.box([1.7, 0.6, 0.4], [0, 3.06, -1.06], BR.gold, { cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.05 });
  // 등판
  f.box([3.7, 2.3, 0.9], [0, 1.75, -1.32], BR.bronze, { top: [0.92, 0.9], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.07 });
  return s;
}

/** 톱니바퀴를 쌓은 허리. */
function waist(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0.8, -0.3], [0.8, 1.7]], BR.iron, { seg: 20 });
  for (const [y, r, paint, teeth] of [[-0.02, 1.28, BR.bronze, 18], [0.42, 1.1, BR.gold, 0], [0.8, 1.2, BR.bronze, 18], [1.22, 1.34, BR.gold, 0]] as const) {
    f.gear([0, y, 0], r, 0.7, 0.3, paint, teeth, [90, 0, 0], BR.brass);
  }
  sym(s, (k) => k.pipe([[0.86, -0.2, -0.9], [1.16, 0.5, -1.06], [0.9, 1.5, -0.98]], 0.13, BR.bronze));
  return s;
}

function hips(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([2.3, 1.2, 1.9], [0, -0.1, 0], BR.dark, { bevel: 0.05 });
  f.box([3.5, 0.62, 2.7], [0, 0.36, 0], BR.brass, { cut: oct(0.8), bevel: 0.07 });
  f.box([3.74, 0.24, 2.9], [0, 0.6, 0], BR.gold, { cut: oct(0.8), bevel: 0.05 });
  f.box([3.6, 0.2, 2.78], [0, 0.1, 0], BR.bronze, { cut: oct(0.8), bevel: 0.045 });
  // 층진 허리띠 쇠
  const b = new Frame(s, [0, 0.34, 1.42]);
  b.steps(1.5, 1.06, [0, 0, 0], [BR.bronze, BR.gold, BR.dark, BR.brass], 0.13, 0.075, 0.76);
  b.gem([0, 0, 0.3], 0.15, 0.3, BR.heart, [90, 0, 0]);
  // 두 다리 사이로 길게 드리운 앞치마. 세 마디가 아래로 갈수록 좁아진다
  for (const [y, w, h, z] of [[-0.86, 1.3, 1.3, 1.36], [-1.98, 1.12, 1.2, 1.4], [-3.0, 0.9, 1.1, 1.38]] as const) {
    f.box([w, h, 0.3], [0, y, z], BR.brass, { top: [1.1, 1], cut: [...front(0.84), [1, -1, 0, 0.86], [-1, -1, 0, 0.86]], bevel: 0.055 });
    f.box([w * 0.64, h * 0.68, 0.14], [0, y, z + 0.15], BR.bronze, { top: [1.08, 1], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8], [1, 1, 0, 0.8], [-1, 1, 0, 0.8]], bevel: 0.03 });
    f.box([w * 0.32, h * 0.44, 0.12], [0, y, z + 0.22], BR.gold, { top: [1.06, 1], cut: [[1, -1, 0, 0.78], [-1, -1, 0, 0.78], [1, 1, 0, 0.78], [-1, 1, 0, 0.78]], bevel: 0.03 });
    f.box([w * 0.98, 0.16, 0.4], [0, y - h * 0.5 + 0.02, z], BR.gold, { bevel: 0.04 });
  }
  sym(s, (k) => axle(k, [1.06, -0.35, 0], 0.78, 0.6));
  return s;
}

function skirtFront(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  lame(f, [-0.18, 0.1, 0.5], [-7, 4, 0], 0.92, 2.3);
  lame(f, [0.62, 0.12, 0.34], [-7, 30, 3], 0.92, 2.5);
  return s;
}

/** 골반 옆에 드리운 세 겹 판. 그 틈으로 옆으로 튀는 증기를 뿜는다. */
function skirtSide(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([0.5, 0.6, 2.2], [0.42, 0.06, -0.05], BR.bronze, { rot: [0, 0, -8], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8]], bevel: 0.05 });
  lame(f, [0.72, 0.1, 0.72], [-4, 74, 6], 0.94, 2.5);
  lame(f, [0.84, 0.14, -0.1], [-6, 90, 0], 0.9, 2.8);
  lame(f, [0.7, 0.1, -0.9], [-4, 108, -6], 0.94, 2.5);
  for (const y of [-0.42, -1.16]) vent(f, [0.42, y, -1.12], [76, 0, 4], 0.28, 0.44);
  return s;
}

function skirtBack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  lame(f, [0, 0.1, -0.6], [-8, 180, 0], 1.1, 2.9);
  sym(s, (k) => lame(k, [0.86, 0.1, -0.5], [-8, 164, 0], 0.94, 2.6));
  return s;
}

function upperArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.5], [0.76, -0.5], [0.76, 0.5], [0, 0.5]], BR.iron, { rot: [0, 0, 90], seg: 24 });
  f.lathe([0, 0, 0], [[0.62, -2.7], [0.62, -2.36], [0.52, -2.3], [0.52, -0.5], [0.4, -0.2]], BR.iron, { seg: 20 });
  // 기둥처럼 세로로 골을 판 위팔
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    f.lathe([Math.sin(a) * 0.6, -1.36, Math.cos(a) * 0.6], [[0.05, -0.86], [0.19, -0.74], [0.19, 0.74], [0.05, 0.86]], i % 2 ? BR.bronze : BR.brass, { seg: 6 });
  }
  for (const [y, r] of [[-0.52, 0.84], [-2.2, 0.86]] as const) f.lathe([0, y, 0], [[r * 0.7, -0.17], [r * 0.94, -0.17], [r, -0.11], [r, 0.11], [r * 0.94, 0.17], [r * 0.7, 0.17]], BR.gold, { seg: 8 });
  return s;
}

/** 층진 토시. 손목으로 갈수록 벌어진다. */
function foreArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  axle(f, [0, 0, 0], 0.82, 1.24, 14);
  f.lathe([0, 0, 0], [[0.5, -3.0], [0.5, -0.4]], BR.iron, { seg: 18 });
  f.box([1.24, 0.9, 1.3], [0, -0.92, 0], BR.bronze, { cut: oct(0.8), bevel: 0.05 });
  f.box([1.56, 1.7, 1.66], [0, -1.86, 0], BR.brass, { top: [0.78, 0.8], cut: oct(0.8), bevel: 0.075 });
  f.box([1.8, 0.26, 1.9], [0, -2.5, 0], BR.gold, { cut: oct(0.8), bevel: 0.05 });
  f.box([1.6, 0.3, 1.7], [0, -2.76, 0], BR.bronze, { cut: oct(0.8), bevel: 0.05 });
  // 바깥의 층진 방패판
  const p = new Frame(s, [0.78, -1.72, 0], [0, 90, 0]);
  p.box([1.26, 2.5, 0.3], [0, 0, 0.06], BR.brass, { rot: [3, 0, 0], top: [0.8, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8], [1, -1, 0, 0.88], [-1, -1, 0, 0.88]], bevel: 0.07 });
  p.box([0.86, 1.9, 0.2], [0, 0, 0.22], BR.bronze, { rot: [3, 0, 0], top: [0.8, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8], [1, -1, 0, 0.86], [-1, -1, 0, 0.86]], bevel: 0.045 });
  p.box([0.46, 1.3, 0.2], [0, 0, 0.31], BR.gold, { rot: [3, 0, 0], top: [0.8, 1], cut: [[1, 1, 0, 0.78], [-1, 1, 0, 0.78], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.045 });
  for (const z of [-0.36, 0.36]) f.pipe([[-0.4, -0.5, z], [-0.86, -1.0, z], [-0.96, -1.8, z], [-0.86, -2.46, z]], 0.12, BR.bronze);
  return s;
}

function hand(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.32], [0.4, -0.32], [0.46, -0.2], [0.46, 0.1], [0.36, 0.22]], BR.iron, { seg: 16 });
  f.box([0.5, 0.76, 1.1], [0.14, -0.54, 0], BR.bronze, { top: [1, 0.86], cut: [[1, 0, 1, 0.84], [1, 0, -1, 0.84]], bevel: 0.05 });
  f.box([0.2, 0.62, 0.92], [0.42, -0.5, 0], BR.brass, { cut: [[1, 1, 0, 0.8], [1, -1, 0, 0.8], [0, -1, 1, 0.84], [0, -1, -1, 0.84]], bevel: 0.045 });
  for (let i = 0; i < 4; i++) {
    const z = 0.4 - i * 0.265;
    f.box([0.3, 0.46, 0.235], [0.22, -1.06, z], BR.brass, { rot: [0, 0, -6], cut: [[1, 1, 0, 0.84]], bevel: 0.04 });
    f.lathe([0.24, -0.84, z], [[0.15, -0.12], [0.15, 0.12]], BR.gold, { rot: [90, 0, 0], seg: 8 });
    f.box([0.5, 0.26, 0.235], [-0.04, -1.28, z], BR.bronze, { rot: [0, 0, 6], cut: [[1, -1, 0, 0.78], [-1, -1, 0, 0.78]], bevel: 0.035 });
    f.box([0.24, 0.4, 0.22], [-0.34, -1.08, z], BR.brass, { rot: [0, 0, 10], cut: [[-1, 1, 0, 0.8]], bevel: 0.035 });
  }
  f.box([0.28, 0.54, 0.3], [-0.2, -0.62, 0.46], BR.bronze, { rot: [18, 0, 30], bevel: 0.04 });
  f.box([0.24, 0.38, 0.26], [-0.38, -0.92, 0.4], BR.brass, { rot: [8, 0, 8], cut: [[-1, -1, 0, 0.8]], bevel: 0.035 });
  return s;
}

/** 지붕처럼 층진 어깨. 아래로 다섯 폭의 판이 둥글게 드리운다. */
function pauldron(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.62, 0, 0], [0, 0, -9]);
  f.box([2.2, 1.3, 2.4], [0, -0.3, 0], BR.dark, { cut: oct(0.8), bevel: 0.05 });
  for (const [w, h, y, paint] of [[3.3, 0.26, 0.12, BR.gold], [3.1, 0.56, 0.48, BR.brass], [2.6, 0.2, 0.84, BR.bronze], [2.4, 0.46, 1.14, BR.brass], [1.8, 0.2, 1.44, BR.bronze]] as const) {
    f.box([w, h, w * 1.08], [0.06, y, 0], paint, { top: h > 0.3 ? [0.86, 0.86] : [0.98, 0.98], cut: oct(0.8), bevel: Math.min(h * 0.2, 0.08) });
  }
  f.lathe([0.06, 1.5, 0], [[0.74, 0], [0.76, 0.1], [0.62, 0.32], [0.34, 0.46], [0.16, 0.5], [0.16, 0.6], [0, 0.72]], BR.gold, { seg: 8 });
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 41 * DEG;
    const [x, z] = [Math.cos(a) * 1.4, Math.sin(a) * 1.52];
    lame(f, [x, 0.06, z], [-7, 90 - a / DEG, 0], 1.04, i % 2 ? 1.72 : 2.0, i % 2 ? BR.bronze : BR.brass);
  }
  // 지붕 처마 밑의 증기 틈. 판과 지붕 사이로 뿜는다
  for (const z of [1, -1]) slot(f, [0.06, -0.1, z * 1.42], z > 0 ? 0 : 180, 1.5);
  slot(f, [1.36, -0.1, 0], 90, 1.6);
  return s;
}

/** 골을 판 돌기둥 같은 허벅지. */
function thigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0.6, -3.7], [0.6, -0.2]], BR.iron, { seg: 20 });
  f.box([1.8, 2.5, 1.86], [0.06, -1.62, 0], BR.brass, { top: [1.1, 1.1], cut: oct(0.8), bevel: 0.08 });
  for (const k of [-0.42, 0, 0.42]) f.box([0.24, 1.86, 0.2], [0.06 + k, -1.6, 0.96], k ? BR.bronze : BR.gold, { rot: [-3, 0, 0], cut: [[1, 1, 0, 0.7], [-1, 1, 0, 0.7], [1, -1, 0, 0.7], [-1, -1, 0, 0.7]], bevel: 0.05 });
  f.box([2.0, 0.26, 2.06], [0.06, -2.78, 0], BR.gold, { cut: oct(0.8), bevel: 0.05 });
  f.box([1.7, 0.3, 1.76], [0.06, -3.04, 0], BR.bronze, { cut: oct(0.8), bevel: 0.05 });
  const p = new Frame(s, [1.0, -1.5, 0], [0, 90, 0]);
  p.steps(1.16, 1.8, [0, 0, 0], [BR.bronze, BR.brass, BR.dark, BR.gold], 0.15, 0.07, 0.8);
  return s;
}

/** 땅으로 갈수록 벌어지는 신전 기둥 같은 정강이. */
function shin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  axle(f, [0, 0, 0], 0.94, 1.5, 16);
  f.lathe([0, 0, 0], [[0.62, -4.5], [0.62, -0.4]], BR.iron, { seg: 18 });
  // 무릎: 층진 방패
  const n = new Frame(s, [0, 0.12, 1.0], [-8, 0, 0]);
  n.box([1.42, 1.62, 0.44], [0, 0, 0], BR.brass, { cut: [[1, 1, 0, 0.72], [-1, 1, 0, 0.72], [1, -1, 0, 0.84], [-1, -1, 0, 0.84], ...front(0.88)], bevel: 0.08 });
  n.box([0.98, 1.14, 0.26], [0, 0.0, 0.2], BR.bronze, { cut: [[1, 1, 0, 0.72], [-1, 1, 0, 0.72], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.055 });
  n.box([0.54, 0.7, 0.26], [0, 0.0, 0.3], BR.gold, { cut: [[1, 1, 0, 0.72], [-1, 1, 0, 0.72], [1, -1, 0, 0.82], [-1, -1, 0, 0.82]], bevel: 0.055 });
  // 정강이판과 층진 밑단
  f.box([2.1, 3.0, 2.24], [0, -2.14, 0.04], BR.brass, { top: [0.76, 0.76], cut: oct(0.8), bevel: 0.09 });
  f.box([2.32, 0.24, 2.5], [0, -3.5, 0.06], BR.gold, { cut: oct(0.8), bevel: 0.05 });
  f.box([2.44, 0.5, 2.66], [0, -3.8, 0.08], BR.bronze, { top: [0.9, 0.9], cut: oct(0.8), bevel: 0.07 });
  f.box([2.66, 0.24, 2.92], [0, -4.1, 0.1], BR.gold, { cut: oct(0.8), bevel: 0.05 });
  const p = new Frame(s, [0, -2.2, 1.06], [-6.6, 0, 0]);
  p.box([1.0, 2.3, 0.3], [0, 0, 0], BR.bronze, { top: [0.76, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8], [1, -1, 0, 0.86], [-1, -1, 0, 0.86]], bevel: 0.06 });
  p.box([0.62, 1.8, 0.24], [0, 0, 0.13], BR.brass, { top: [0.76, 1], cut: [[1, 1, 0, 0.78], [-1, 1, 0, 0.78], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.05 });
  p.box([0.16, 1.26, 0.2], [0, 0, 0.2], BR.vein, { bevel: 0.03 });
  sym(s, (k) => {
    const q = new Frame(k.s, [0.97, -2.2, 0], [0, 90, 0]);
    q.box([1.3, 2.1, 0.22], [0, 0, 0], BR.bronze, { rot: [6.4, 0, 0], top: [0.78, 1], cut: [[1, 1, 0, 0.8], [-1, 1, 0, 0.8], [1, -1, 0, 0.86], [-1, -1, 0, 0.86]], bevel: 0.05 });
    q.box([0.8, 1.5, 0.2], [0, 0, 0.1], BR.brass, { rot: [6.4, 0, 0], top: [0.78, 1], cut: [[1, 1, 0, 0.78], [-1, 1, 0, 0.78], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.05 });
    // 종아리의 증기관
    k.pipe([[0.44, -0.9, -0.96], [0.46, -1.5, -1.28], [0.46, -2.3, -1.38], [0.46, -3.0, -1.22]], 0.17, BR.bronze);
    vent(k, [0.46, -3.06, -1.24], [36, 0, 0], 0.34, 0.5);
  });
  return s;
}

/** 신상의 받침 같은 발. */
function foot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.66], [0.6, -0.66], [0.6, 0.66], [0, 0.66]], BR.iron, { rot: [0, 0, 90], seg: 20 });
  f.box([2.3, 0.3, 3.7], [0, -0.93, 0.5], BR.bronze, { cut: oct(0.84), bevel: 0.05 });
  f.box([2.12, 0.42, 3.4], [0, -0.62, 0.46], BR.brass, { top: [0.88, 0.9], cut: oct(0.84), bevel: 0.07 });
  f.box([1.7, 0.7, 2.3], [0, -0.18, 0.62], BR.brass, { top: [0.74, 0.5], shift: [0, -0.42], cut: oct(0.84), bevel: 0.08 });
  f.box([1.94, 0.18, 0.5], [0, -0.34, 1.62], BR.gold, { rot: [20, 0, 0], cut: front(0.86), bevel: 0.045 });
  for (const x of [-0.78, -0.26, 0.26, 0.78]) {
    f.box([0.46, 0.5, 0.92], [x, -0.76, 2.32 - Math.abs(x) * 0.28], BR.brass, { rot: [0, x * 9, 0], top: [0.84, 0.72], shift: [0, -0.1], cut: [...front(0.8), [0, 1, 1, 0.82]], bevel: 0.055 });
    f.box([0.38, 0.32, 0.26], [x * 1.03, -0.86, 2.82 - Math.abs(x) * 0.3], BR.gold, { rot: [0, x * 9, 0], cut: [...front(0.76), [0, 1, 1, 0.78]], bevel: 0.045 });
  }
  f.box([1.5, 0.66, 0.9], [0, -0.42, -1.3], BR.bronze, { top: [0.8, 0.8], shift: [0, 0.12], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8]], bevel: 0.06 });
  return s;
}

/** 등의 증기 솥. 배부른 통에 테를 두르고 굴뚝 둘을 세웠다. */
function pack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([2.6, 2.0, 0.7], [0, 0.1, -0.3], BR.bronze, { cut: [[1, 0, -1, 0.82], [-1, 0, -1, 0.82]], bevel: 0.06 });
  f.lathe([0, 0, -0.96], [[0, -1.62], [0.4, -1.6], [0.86, -1.34], [1.06, -0.94], [1.12, 0], [1.06, 0.94], [0.86, 1.3], [0.5, 1.54], [0.5, 1.7], [0.3, 1.84], [0, 1.9]], BR.brass, { seg: 32, paints: { 7: BR.gold, 8: BR.gold } });
  for (const y of [-0.98, -0.32, 0.34, 1.0]) f.lathe([0, y, -0.96], [[1.0, -0.12], [1.18, -0.1], [1.22, -0.06], [1.22, 0.06], [1.18, 0.1], [1.0, 0.12]], BR.gold, { seg: 32 });
  f.gear([0, 0.02, -2.16], 0.52, 0.34, 0.18, BR.gold, 0);
  f.lathe([0, 0.02, -2.2], [[0.34, 0], [0.34, 0.1], [0, 0.1]], BR.amber, { rot: [-90, 0, 0], seg: 20 });
  sym(s, (k) => {
    k.lathe([1.42, 0.1, -0.7], [[0, -1.1], [0.36, -1.0], [0.5, -0.7], [0.5, 0.7], [0.36, 1.0], [0, 1.1]], BR.bronze, { seg: 20 });
    for (const y of [-0.5, 0.7]) k.lathe([1.42, y, -0.7], [[0.44, -0.09], [0.57, -0.07], [0.57, 0.07], [0.44, 0.09]], BR.gold, { seg: 20 });
    k.pipe([[1.42, 1.1, -0.7], [1.42, 1.5, -0.7], [1.1, 1.8, -0.9], [0.5, 1.66, -0.96]], 0.14, BR.bronze);
    vent(k, [0.72, -1.24, -0.98], [26, 0, 0], 0.6, 0.86);
  });
  return s;
}

/** 등 뒤에 선 부서진 후광의 반쪽. 선 자세에서 두 쪽이 머리를 두르는 고리가 되고, 분사할 때는 좌우로 벌어진다. */
function wing(): Sink {
  const s = new Sink();
  // 뼈 좌표로 옮기기 전, 가슴 기준으로 고리를 그린다. 선 자세에서 날개뼈는 REST만큼 돌아 있다
  const rest = new Frame(new Sink(), HALO.bone, HALO.turn);
  const c = rest.back(HALO.at);
  const f = new Frame(s, c, rest.undo(HALO.lean));
  const on = (deg: number, r: number, z = 0): Vec3 => [Math.sin(deg * DEG) * r, Math.cos(deg * DEG) * r, z];
  const R = HALO.radius;
  for (let deg = 7; deg < 148; deg += 9.4) {
    const long = Math.round((deg - 7) / 9.4) % 3 === 0;
    // 겹친 두 고리와 그 사이의 어두운 틈
    f.box([R * 0.169, 0.5, 0.46], on(deg, R), BR.brass, { rot: [0, 0, -deg], bevel: 0.05 });
    f.box([R * 0.157, 0.2, 0.6], on(deg, R - 0.32), BR.gold, { rot: [0, 0, -deg], bevel: 0.03 });
    f.box([R * 0.15, 0.34, 0.3], on(deg, R - 0.6), BR.bronze, { rot: [0, 0, -deg], bevel: 0 });
    // 밖으로 뻗은 톱니와 빛살
    f.box([0.44, 0.5, 0.36], on(deg + 4.7, R + 0.4), BR.bronze, { rot: [0, 0, -deg - 4.7], top: [0.62, 0.9], bevel: 0 });
    if (long && deg < 130) {
      f.box([0.34, 1.7, 0.24], on(deg, R + 0.95), BR.gold, { rot: [0, 0, -deg], top: [0.3, 0.6], bevel: 0.03 });
      f.box([0.6, 0.6, 0.62], on(deg, R + 0.02), BR.gold, { rot: [0, 0, -deg], cut: [[1, 1, 0, 0.76], [-1, 1, 0, 0.76], [1, -1, 0, 0.76], [-1, -1, 0, 0.76]], bevel: 0.05 });
      f.lathe(on(deg, R + 0.02, 0.28), [[0.17, 0], [0.17, 0.08], [0, 0.12]], BR.heart, { rot: [90, 0, 0], seg: 8 });
    }
  }
  // 등에서 고리로 뻗는 팔
  for (const [deg, r] of [[52, 0.16], [96, 0.18], [134, 0.16]] as const) {
    const root = rest.back([0.95, 2.5 - (deg - 90) * 0.006, -1.95]);
    const end = f.at(on(deg, R - 0.6));
    const mid: Vec3 = [(root[0] + end[0]) / 2, (root[1] + end[1]) / 2, (root[2] + end[2]) / 2 - 0.2];
    new Frame(s, [0, 0, 0]).pipe([root, mid, end], r, BR.bronze);
  }
  const hub = new Frame(s, [0.25, 0.1, 0]);
  hub.lathe([0, 0, 0], [[0, -0.5], [0.5, -0.5], [0.6, -0.4], [0.6, 0.4], [0.5, 0.5], [0, 0.5]], BR.bronze, { rot: [0, 0, 90], seg: 8 });
  // 고리 뒤의 증기 구멍과 그것을 고리에 문 받침
  for (const deg of HALO.vents) f.box([0.62, 0.62, 0.5], on(deg, R, -0.34), BR.bronze, { rot: [0, 0, -deg], cut: [[1, 1, 0, 0.72], [-1, 1, 0, 0.72], [1, -1, 0, 0.72], [-1, -1, 0, 0.72]], bevel: 0.05 });
  for (const j of HALO_JETS) vent(new Frame(s, [0, 0, 0]), j.at, j.rot, 0.36, 0.56);
  return s;
}

/** 허리 뒤로 드리운 사슬 추. */
function tail(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([0.5, 0.6, 0.6], [0.2, -0.2, 0], BR.bronze, { bevel: 0.05 });
  for (let i = 0; i < 5; i++) {
    const w = 0.92 - i * 0.07;
    f.box([w, 0.62, 0.3], [0.4, -0.72 - i * 0.56, -0.1 - i * 0.02], i % 2 ? BR.bronze : BR.brass, { rot: [-6, 0, 0], top: [0.9, 1], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8], [1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.05 });
    f.box([w * 0.4, 0.3, 0.2], [0.4, -0.72 - i * 0.56, -0.24 - i * 0.02], BR.gold, { rot: [-6, 0, 0], bevel: 0.04 });
  }
  f.box([0.5, 0.7, 0.4], [0.4, -3.6, -0.2], BR.gold, { top: [1.2, 1.1], cut: [[1, -1, 0, 0.72], [-1, -1, 0, 0.72]], bevel: 0.05 });
  return s;
}

/** 후광이 서는 자리(가슴 기준)와, 선 자세에서 날개뼈가 가 있는 자리와 각도. */
const HALO = { at: [0, 3.9, -2.75] as Vec3, lean: [-4, 0, 0] as Vec3, radius: 3.7, bone: [0.95, 2.5, -1.9] as Vec3, turn: [-34, 0, -38] as Vec3, vents: [66, 104] as const };

/** 후광에 달린 증기 구멍. 불꽃을 다는 곳과 모델이 함께 읽는다(왼쪽 날개뼈 기준). */
export const HALO_JETS: readonly { at: Vec3; rot: Vec3 }[] = HALO.vents.map((deg) => {
  const rest = new Frame(new Sink(), HALO.bone, HALO.turn);
  const ring = new Frame(new Sink(), HALO.at, HALO.lean);
  return { at: rest.back(ring.at([Math.sin(deg * DEG) * HALO.radius, Math.cos(deg * DEG) * HALO.radius, -0.6])), rot: rest.undo([78, 0, 0]) };
});

/** 칼. 손잡이 한가운데가 원점, 날 끝이 +y, 베는 날이 +z다. */
export interface BladeParts {
  body: Sink;
  edge: Sink;
}

export const BLADE = { tip: 14.6, base: 3.2, edge: 0.98, back: -0.85, offGrip: -1.35 } as const;
export const HERO_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [34, 38], fore: 6, tail: [24, 22] };

/** 수정 칼. 황동 손잡이에 물린, 음조로 벼린 수정 날. */
export function heroBlade(): BladeParts {
  const body = new Sink();
  const edge = new Sink();
  const f = new Frame(body, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0.2, -2.2], [0.2, 1.9]], BR.dark, { seg: 14 });
  for (let i = 0; i < 9; i++) f.lathe([0, -1.86 + i * 0.41, 0], [[0.2, -0.17], [0.27, -0.13], [0.27, 0.13], [0.2, 0.17]], i % 4 === 0 ? BR.gold : BR.bronze, { seg: 8 });
  tiers(f, [0, -2.86, 0], [[0.5, 0.16, 0.5, BR.bronze], [0.74, 0.3, 0.74, BR.gold], [0.54, 0.24, 0.54, BR.brass]], 0.76);
  f.gem([0, -3.02, 0], 0.18, 0.5, BR.heart);
  // 날밑: 날을 문 층진 소리굽쇠
  f.box([0.94, 0.5, 1.5], [0, 2.02, 0], BR.brass, { cut: oct(0.76), bevel: 0.07 });
  f.box([1.1, 0.22, 1.9], [0, 2.36, 0], BR.gold, { cut: oct(0.76), bevel: 0.05 });
  f.box([0.86, 0.5, 1.6], [0, 2.7, 0], BR.bronze, { top: [0.9, 1.16], cut: oct(0.8), bevel: 0.06 });
  f.gear([0, 2.2, 0], 0.62, 0.34, 1.16, BR.bronze, 12, [0, 90, 0], BR.gold);
  f.lathe([0, 2.2, 0], [[0.3, -0.66], [0.3, 0.66]], BR.vein, { rot: [0, 0, 90], seg: 8, paints: {} });
  for (const k of [1, -1]) {
    // 바깥으로 휘어 오르는 두 가지
    f.extrude([[0.62, 2.4], [1.24, 2.5], [1.56, 3.1], [1.5, 4.3], [1.34, 4.9], [1.26, 4.2], [1.22, 3.3], [0.94, 2.98], [0.6, 2.96]].map(([z, y]) => [z! * k, y!] as const), 0.36, [0, 0, 0], BR.brass, { rot: [0, -90, 0], bevel: 0.07, edgePaint: BR.gold });
  }
  // 날의 등을 따라 오르는 황동 등뼈
  f.extrude([[-0.62, 3.0], [0.24, 3.0], [0.1, 4.6], [-0.2, 6.4], [-0.52, 8.6], [-0.86, 9.2], [-0.94, 6.0], [-0.9, 3.8]], 0.5, [0, 0, 0], BR.brass, { rot: [0, -90, 0], bevel: 0.08, edgePaint: BR.gold });
  f.extrude([[-0.5, 3.3], [0.02, 3.3], [-0.1, 4.6], [-0.36, 6.2], [-0.6, 7.2], [-0.72, 5.6]], 0.62, [0, 0, 0], BR.bronze, { rot: [0, -90, 0], bevel: 0.05 });
  for (const [y, z] of [[4.1, -0.36], [5.3, -0.46], [6.6, -0.58]] as const) f.box([0.7, 0.22, 0.92], [0, y, z], BR.gold, { rot: [8, 0, 0], cut: [[0, 1, 1, 0.8], [0, -1, 1, 0.8]], bevel: 0.05 });
  // 수정: 등줄기에서 날로 얇아지는 비대칭의 결정. 면마다 밝기가 달라 깎인 돌로 보인다
  const ridge = (z: number): number => Math.max(0.03, 0.5 - Math.abs(z + 0.12) * 0.46);
  const shard = (outline: readonly (readonly [number, number])[], paint: Paint): void => void edge.extrude({ outline, thick: (z) => ridge(z), bevel: 0.012, rot: [0, -90, 0], paint });
  const cut = BR.crystal;
  shard([[-0.12, 3.0], [0.62, 3.1], [0.98, 4.4], [0.94, 7.6], [-0.12, 6.4]], { ...cut, glow: 0.55 });
  shard([[-0.12, 6.4], [0.94, 7.6], [0.98, 11.2], [-0.12, 10.2]], { ...cut, glow: 1.1 });
  shard([[-0.12, 10.2], [0.98, 11.2], [0.72, 13.3], [0.2, 14.6], [-0.12, 13.6]], { ...cut, glow: 1.9 });
  shard([[-0.12, 3.0], [-0.12, 8.0], [-0.72, 9.4], [-0.62, 3.2]], { ...cut, glow: 0.3 });
  shard([[-0.12, 8.0], [-0.12, 13.6], [-0.44, 12.6], [-0.85, 10.9], [-0.72, 9.4]], { ...cut, glow: 0.75 });
  // 등에서 갈라져 나온 작은 결정
  edge.extrude({ outline: [[-0.8, 9.3], [-0.6, 9.2], [-0.66, 10.3], [-1.04, 11.6], [-1.02, 10.4]], thick: 0.22, bevel: 0.05, rot: [0, -90, 0], paint: { ...cut, glow: 0.9 } });
  return { body, edge };
}

export function heroParts(): PartSet {
  const pairs: [string, Sink][] = [
    ['arm', upperArm()], ['fore', foreArm()], ['hand', hand()], ['pauldron', pauldron()], ['thigh', thigh()], ['shin', shin()], ['foot', foot()],
    ['skirtF', skirtFront()], ['skirtS', skirtSide()], ['wing', wing()], ['tail', tail()],
  ];
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {
    head: head().toGeometry(),
    chest: chest().toGeometry(),
    core: heroCore().toGeometry(),
    waist: waist().toGeometry(),
    hips: hips().toGeometry(),
    pack: pack().toGeometry(),
    skirtB: skirtBack().toGeometry(),
  };
  for (const [name, sink] of pairs) {
    out[`${name}L`] = sink.toGeometry();
    out[`${name}R`] = sink.mirrored().toGeometry();
  }
  return out as PartSet;
}
