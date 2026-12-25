// 잔광의 무기. 가늘게 벼린 잎날과 긴 소리굽쇠, 팽팽한 현으로 짜였다. 주석빛 날에 구리 테를 두르고, 속의 울림통만 녹청이다.
import { oval, type Knot, type Shell } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { bracket, crown, cuff, DOWN, FORE, grip, husk, limb, perch, saddle, TUCK, turned, type GunSet, type Shape } from './armsKit';
import { BR, DEG, Frame } from './brass';
import { CANNON, GUN_MUZZLE, podCell, POD_TOP } from './mounts';
import { AFTER } from './paints';
import { flank, sweep } from './plates';
import { BRASS_KIT, ram, type Kit } from './works';

/** 녹이 벗겨져 드러난 구리. 날의 테와 굴대에 쓴다. */
const COPPER = AFTER.copper;
const TIDE: Kit = { iron: AFTER.deep, rod: AFTER.pale, trim: COPPER, cast: AFTER.indigo, dark: BR.dark };

/** 팽팽히 당긴 현. */
const string = (f: Frame, a: Vec3, b: Vec3, r = 0.018, paint: Paint = AFTER.pale): void => {
  f.toward(a, b).lathe([0, 0, 0], [[r, 0], [r, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])]], paint, { seg: 4 });
};

/** 양쪽에 능선이 선 날. 굽쇠의 가지와 뚜껑의 깃에 쓴다. sizes는 자리마다의 [반너비, 반두께]이고 두께가 out 쪽이다. */
const blade = (f: Frame, path: readonly Vec3[], sizes: readonly (readonly [number, number])[], paint: Paint, out: Vec3): Shell => sweep(f, path, (_, i) => {
  const [w, d] = sizes[i]!;
  return [[-w, 0, 0.01], [-w * 0.5, d * 0.72], [0, d, 0.01], [w * 0.5, d * 0.72], [w, 0, 0.01], [w * 0.5, -d * 0.72], [0, -d, 0.01], [-w * 0.5, -d * 0.72]];
}, paint, out, { closed: true, plain: true, bevel: 0.01, bend: 13 });

/** 현의 머리. 조이개로 감은 자리다. */
const peg = (f: Frame, at: Vec3): void => {
  f.lathe(at, [[0.03, -0.1], [0.06, -0.08], [0.06, 0.06], [0.03, 0.1], [0, 0.1]], COPPER, { seg: 7 });
};

// ---- 왼팔 ----

/** 굽쇠가 밀리는 축의 높이(아래팔 기준). */
export const AFTER_GUN_AXIS = -3.0;

/** 굽쇠 빛포. 팔꿈치 쪽의 작은 울림통에서 긴 굽쇠가 뻗고, 두 갈래 사이에 켜진 현 한 줄이 끝으로 빛을 나른다. */
export function beam(): Shape {
  const s = new Sink();
  const f = new Frame(s, [GUN_MUZZLE[0], AFTER_GUN_AXIS, GUN_MUZZLE[2]]);
  // 울림통. 팔 쪽은 트여 있고, 팔꿈치 쪽이 부르다가 앞에서 목으로 좁아진다
  const ring = (x: number, z: number): Knot[] => flank(-58, 238, x, z, 0.05, { n: 5, near: 14, pow: 2.1 });
  const belly = f.shell({
    thick: 0.1, paint: AFTER.indigo, back: BR.dark, bevel: 0.04, bend: 12,
    stations: [{ y: 0.42, ring: ring(0.38, 0.42) }, { y: 0.8, ring: ring(0.48, 0.54) }, { y: 1.3, ring: ring(0.68, 0.74) }, { y: 1.85, ring: ring(0.78, 0.84) }, { y: 2.4, ring: ring(0.68, 0.74) }, { y: 2.8, ring: ring(0.44, 0.5) }],
    hem: { width: [0.08, 0.08, 0.1, 0.08], height: 0.04, paint: COPPER },
  });
  // 길게 휜 소리 구멍 하나. 검은 골 속에 빛이 고였다
  const bow = (a: number, b: number): readonly (readonly [number, number])[] => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0.56 + 0.06 * Math.sin(t * Math.PI), a + (b - a) * t] as const; });
  for (const [a, b, width, height, paint] of [[0.3, 0.84, 0.18, 0.045, COPPER], [0.33, 0.81, 0.11, 0.05, BR.dark], [0.37, 0.77, 0.04, 0.056, BR.vein]] as const) f.ribbon(belly, { path: bow(a, b), width, height, paint });
  // 속을 막은 통과 앞뒤로 굽쇠를 문 목
  f.lathe([0, 0, 0], [[0.3, 0.4], [0.38, 0.8], [0.58, 1.3], [0.67, 1.85], [0.56, 2.4], [0.34, 2.8]], BR.dark, { seg: 14 });
  const g = f.sub([0, 0, 0], DOWN);
  g.lathe([0, 0, 0], [[0.36, -0.5], [0.48, -0.46], [0.52, -0.38], [0.52, -0.24], [0.44, -0.18], [0.42, -0.06], [0.34, -0.04], [0.32, -0.3]], AFTER.silver, { seg: 22, paints: { 1: COPPER, 3: COPPER, 6: BR.dark } });
  g.lathe([0, 0, 0], [[0, -3.3], [0.06, -3.26], [0.1, -3.14], [0.06, -3.04], [0.3, -2.98], [0.46, -2.9], [0.46, -2.78], [0.36, -2.7]], AFTER.silver, { seg: 18, paints: { 0: COPPER, 1: COPPER, 2: COPPER, 5: COPPER } });
  // 잎날 두 장. 긴 것은 위에서 굽쇠를 따라 뻗고, 짧은 것은 밑을 받친다
  const leaf = (a: number, end: number): void => {
    const y = (t: number): number => -2.5 + (end + 2.5) * t;
    husk(g, a, [[0.66, y(0)], [0.86, y(0.16)], [0.88, y(0.34)], [0.76, y(0.54)], [0.64, y(0.74)], [0.6, y(0.9)], [0.64, y(1)]], [30, 42, 46, 46, 42, 32, 20], AFTER.silver, 0.08, { thick: 0.07, back: AFTER.deep, bevel: 0.03, bend: 11, lo: [[0, 0.1], [0.5, 0, 1], [1, 0.1]], hi: [[0, 0.62], [0.2, 0.8], [0.5, 1, 1], [0.8, 0.8], [1, 0.62]], hem: { width: 0.06, height: 0.035, paint: COPPER } });
  };
  leaf(146, 1.3);
  leaf(30, 0.35);
  // 팔뚝이 가늘어 띠도 좁다. 앞은 잎에, 뒤는 하프의 활에 닿는다
  grip(f.sub([0, -0.3, 0]), -GUN_MUZZLE[0], AFTER.deep, [{ y: 0.8, x: 0.1, z: -0.2, rx: 0.46, rz: 0.74 }, { y: 2.04, x: 0.15, z: -0.42, rx: 0.68, rz: 1.18 }]);

  const m = new Sink();
  tines(new Frame(m, [0, 0, 0], DOWN), -(GUN_MUZZLE[1] - AFTER_GUN_AXIS));
  return { still: s, moving: m };
}

/** 앞으로 뻗은 굽쇠. 갈래는 날처럼 얇고, 허리에서 벌어졌다가 끝에서 모인다. */
function tines(f: Frame, end: number): void {
  f.lathe([0, 0, 0], [[0.2, -1.1], [0.2, -0.3], [0.26, -0.25], [0.26, -0.14], [0.14, -0.08]], AFTER.pale, { seg: 14, paints: { 2: COPPER } });
  for (const k of [-1, 1]) {
    blade(f, [[0, -0.7, 0.12 * k], [0, -0.1, 0.26 * k], [0, 0.7, 0.45 * k], [0, 1.6, 0.52 * k], [0, 2.5, 0.42 * k], [0, end, 0.24 * k]], [[0.1, 0.17], [0.12, 0.2], [0.13, 0.22], [0.12, 0.2], [0.09, 0.16], [0.03, 0.05]], AFTER.silver, [1, 0, 0]);
    // 떨림을 늦추는 추
    f.box([0.3, 0.26, 0.2], [0, 2.62, 0.4 * k], COPPER, { bevel: 0.035 });
  }
  // 켜진 현과 그것을 문 고리 셋. 앞으로 갈수록 작다
  f.lathe([0, 0, 0], [[0.045, -0.1], [0.045, 2.7]], BR.vein, { seg: 6 });
  for (const [y, r, w] of [[0.6, 0.18, 0.42], [1.6, 0.16, 0.5], [2.62, 0.14, 0.38]] as const) {
    f.lathe([0, y, 0], [[0.07, -0.05], [r, -0.05], [r + 0.03, 0], [r, 0.05], [0.07, 0.05]], COPPER, { seg: 12 });
    for (const k of [-1, 1]) f.box([0.06, 0.06, w - 0.12], [0, y, (k * (w + 0.12)) / 2], AFTER.pale, { bevel: 0 });
  }
  f.lathe([0, 0, 0], [[0.06, 2.66], [0.1, 2.8], [0.04, 3.2], [0, 3.24]], BR.heart, { seg: 6 });
}

// ---- 왼어깨 ----

/** 뚜껑이 도는 굴대(발사대의 윗면 가운데 기준). */
export const AFTER_POD_HINGE: Vec3 = [0, 0.02, -1.01];
/** 관의 입이 맨 윗면에서 내려온 만큼. 앞과 머리 쪽이 낮아 부채꼴로 퍼진다. */
const chimeDrop = (column: number, row: number): number => (column - 3) * 0.14 - (3 - row) * 0.17;

/** 가는 관 열여섯을 줄지어 세운 피리. 활처럼 휜 울림통에서 부채꼴로 퍼지고, 줄마다 깃 같은 뚜껑이 덮는다. */
export function chimes(): Shape {
  const s = new Sink();
  perch(s, BRASS_KIT);
  const f = new Frame(s, POD_TOP);
  // 접시에 선 목과 활처럼 휜 울림통
  f.lathe([0.64, 0, 0.36], [[0.46, -1.56], [0.34, -1.48], [0.3, -1.3]], AFTER.deep, { seg: 16 });
  sweep(f, [[-0.96, -1.06, 0.02], [-0.5, -1.27, 0.02], [0.1, -1.4, 0.04], [0.7, -1.36, 0.06], [1.24, -1.16, 0.08]], (_, i) => oval([0.3, 0.5, 0.58, 0.56, 0.38][i]!, [0.05, 0.11, 0.15, 0.13, 0.06][i]!, 2.4, 12), AFTER.indigo, [0, 1, 0], { closed: true, plain: true, bend: 16, hem: { width: [0, 0, 0.09, 0.09], height: 0.03, paint: COPPER } });
  for (let i = 0; i < 16; i++) {
    const cell = podCell(16, i), row = Math.floor(i / 4);
    const [cx, cz] = [cell[0] - POD_TOP[0], cell[2] - POD_TOP[2]];
    const root: Vec3 = [0.1 + cx * 0.82, -1.24 + 0.1 * Math.abs(cx - 0.2), 0.04 + cz * 0.66], tip: Vec3 = [cx, chimeDrop(i % 4, row), cz];
    const tall = Math.hypot(tip[0] - root[0], tip[1] - root[1], tip[2] - root[2]);
    f.toward(root, tip).lathe([0, 0, 0], [[0.05, -0.06], [0.1, 0.1], [0.1, tall - 0.12], [0.145, tall - 0.03], [0.145, tall], [0.1, tall], [0.09, tall - 0.2], [0, tall - 0.2]], row % 2 ? AFTER.indigo : AFTER.silver, { seg: 9, paints: { 0: COPPER, 3: COPPER, 4: COPPER, 5: BR.dark, 6: BR.dark } });
  }
  // 바깥을 막은 긴 잎날. 뒤로 갈수록 솟아 굴대를 가린다
  const ring = (x: number, z: number): Knot[] => flank(26, 200, x, z, 0.1, { n: 4, near: 14 });
  const wing = f.shell({
    thick: 0.09, paint: AFTER.silver, back: AFTER.deep, bevel: 0.035, bend: 11,
    stations: [{ at: [0.6, -1.88, 0.12], rot: [0, 0, -14], ring: ring(0.94, 0.94) }, { at: [0.58, -1.3, 0.04], rot: [0, 0, -8], ring: ring(1.0, 1.02) }, { at: [0.52, -0.74, -0.06], ring: ring(0.92, 1.02) }, { at: [0.44, -0.3, -0.12], ring: ring(0.84, 1.0) }],
    hi: [[0, 0.06], [0.24, 0.24], [0.44, 0.5], [0.62, 0.84], [0.74, 1, 1], [0.86, 0.8], [1, 0.62]], hem: { width: [0.07, 0.07, 0.1, 0.07], height: 0.04, paint: COPPER },
  });
  // 날의 등을 타고 건너는 현 셋
  for (const u of [0.44, 0.5, 0.56]) {
    const [a, b] = [f.back(f.onto(wing.stand(u, 0.08)).at([0, 0.05, 0])), f.back(f.onto(wing.stand(u + 0.1, 0.62)).at([0, 0.06, 0]))];
    string(f, a, b);
    for (const at of [a, b]) f.lathe(at, [[0, -0.05], [0.045, -0.02], [0.045, 0.02], [0, 0.05]], COPPER, { seg: 6 });
  }
  // 뚜껑의 굴대를 받친 기둥 둘과 젖히는 통
  for (const x of [0.02, 0.84]) {
    limb(f, [[x, -1.1, -0.5], [x, -0.5, -0.98], [x, 0.02, -1.01]], [0.075, 0.055, 0.055], AFTER.deep, { seg: 7, steps: 5 });
    f.lathe([x, 0.02, -1.01], [[0.06, -0.06], [0.12, -0.05], [0.12, 0.05], [0.06, 0.06]], COPPER, { rot: [0, 0, -90], seg: 10 });
  }
  ram(f, [0.43, -1.1, -0.72], [0.43, -0.2, -1.24], 0.07, TIDE);
  return { still: s, moving: quills() };
}

/** 관의 뚜껑. 굴대에서 뻗은 깃 넷이 줄마다 관 넷을 덮는다. */
function quills(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.8], [0.055, -0.8], [0.055, 0.96], [0, 0.96]], AFTER.deep, { rot: [0, 0, -90], seg: 8 });
  f.box([0.08, 0.32, 0.1], [0.43, -0.1, -0.12], AFTER.deep, { rot: [50, 0, 0], bevel: 0 });
  for (let col = 0; col < 4; col++) {
    const x = (col - 1.5) * 0.42, y = (row: number): number => chimeDrop(col, row) + 0.085 - AFTER_POD_HINGE[1];
    blade(f, [[x, -0.02, -0.04], [x, y(3) + 0.05, 0.2], [x, y(3), 0.45], [x, y(2), 0.81], [x, y(1), 1.21], [x, y(0), 1.61], [x, y(0) - 0.13, 1.9]], [[0.05, 0.05], [0.1, 0.055], [0.18, 0.06], [0.195, 0.065], [0.19, 0.06], [0.16, 0.055], [0.03, 0.025]], AFTER.silver, [0, 1, 0]);
    // 깃의 등뼈
    limb(f, [[x, 0.03, 0.0], [x, y(3) + 0.12, 0.3], [x, y(2) + 0.07, 0.81], [x, y(0) + 0.06, 1.55]], [0.065, 0.045, 0.035, 0.015], COPPER, { seg: 6, steps: 5 });
  }
  return s;
}

// ---- 오른어깨 ----

/** 하프 창포. 접으면 어깨 위의 작은 하프이고, 겨누면 긴 두 갈래 사이로 수정 바늘이 뻗는다. */
export function lance(): GunSet {
  const pedestal = new Sink();
  saddle(pedestal, BRASS_KIT);
  const p = new Frame(pedestal, CANNON.axis);
  bracket(p, TIDE);
  // 가는 약실은 축을 문 집에 닿지 않는다. 집의 입구를 막고 약실까지 굴대를 낸다
  p.lathe([-0.42, 0, 0], [[0.17, 0], [0.17, 0.15], [0.33, 0.15], [0.33, 0.18]], TIDE.iron, { rot: [0, 0, 90], seg: 16, paints: { 0: AFTER.pale } });
  // 바깥의 초승달. 가늘게 벼린 날이 각도를 잰다
  const arc = (r: number, x: number, y: number, from: number, to: number): [number, number][] => Array.from({ length: 19 }, (_, i) => { const a = (from + ((to - from) * i) / 18) * DEG; return [x + Math.sin(a) * r, y + Math.cos(a) * r]; });
  p.extrude([...arc(1.22, 0, 0, -196, 26), ...arc(1.05, 0.25, 0.06, 8, -178)], 0.12, [-0.98, 0, 0], AFTER.silver, { rot: [0, -90, 0], bevel: 0.035, edgePaint: COPPER });
  p.lathe([-1.0, 0, 0], [[0, -0.02], [0.4, -0.02], [0.4, 0.06], [0.3, 0.12], [0.18, 0.14], [0.12, 0.28], [0, 0.3]], AFTER.indigo, { rot: [0, 0, 90], seg: 18, paints: { 0: AFTER.deep, 2: COPPER, 4: COPPER, 5: COPPER } });
  // 초승달과 축을 잇는 현
  for (const a of [-150, -122, -94, -66]) string(p, [-1.0, Math.cos(a * DEG) * 0.36, -Math.sin(a * DEG) * -0.36], [-1.0, Math.cos(a * DEG) * 0.98, Math.sin(a * DEG) * 0.98], 0.022);

  const breech = new Sink();
  const f = new Frame(breech, [0, 0, 0], FORE);
  // 녹청 울림통. 날 사이로만 드러난다
  turned(f, [0, 0, 0], [[0, -1.12], [0.08, -1.1], [0.12, -0.98], [0.08, -0.88], [0.26, -0.8], [0.42, -0.5], [0.47, -0.06], [0.44, 0.4], [0.35, 0.9], [0.31, 1.3], [0.36, 1.36], [0.36, 1.48], [0.28, 1.52], [0.26, 1.2]], AFTER.indigo, { seg: 20, folds: [3, 9, 10, 11, 12], paints: { 0: COPPER, 1: COPPER, 2: COPPER, 9: COPPER, 11: COPPER, 12: BR.dark } });
  crown(f, -0.7, 0.2, 0.36, 0.1, 14, COPPER, COPPER, [], 18);
  // 하프의 두 날. 약실을 감싸고 올라가 끝에서 바깥으로 휜다
  for (const a of [90, 270]) husk(f, a, [[0.4, -0.86], [0.55, -0.42], [0.56, 0.1], [0.5, 0.8], [0.48, 1.5], [0.56, 2.2], [0.74, 2.8], [1.02, 3.36]], [34, 50, 54, 52, 44, 33, 22, 9], AFTER.silver, 0.07, { thick: 0.07, back: AFTER.deep, bevel: 0.03, bend: 11, lo: [[0, 0.09], [0.5, 0, 1], [1, 0.09]], hi: [[0, 0.8], [0.25, 0.9], [0.5, 1, 1], [0.75, 0.9], [1, 0.8]], hem: { width: 0.06, height: 0.035, paint: COPPER } });
  // 현을 건 가로대. 현 일곱이 울림통까지 팽팽하다
  f.lathe([0, 2.46, -0.2], [[0.04, -0.66], [0.06, -0.62], [0.045, 0], [0.06, 0.62], [0.04, 0.66]], COPPER, { rot: [0, 0, -90], seg: 8 });
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3;
    string(f, [u * 0.2, 0.92 - 0.12 * Math.abs(u), -0.36 + 0.06 * Math.abs(u)], [u * 0.46, 2.46, -0.25]);
    if (i % 2 === 0) peg(f, [u * 0.46, 2.5, -0.27]);
  }
  // 반동을 받는 가는 통
  f.lathe([0, 0, 0.5], [[0.05, -0.3], [0.085, -0.26], [0.085, 1.7], [0.11, 1.72], [0.11, 1.86], [0.05, 1.88]], AFTER.deep, { seg: 10, paints: { 3: COPPER } });
  for (const y of [0.3, 1.36]) f.box([0.14, 0.1, 0.26], [0, y, 0.42], COPPER, { bevel: 0.02 });

  const slide = new Sink();
  const h = new Frame(slide, [0, 0, 0], FORE);
  const [tail, end] = [TUCK - 0.84, CANNON.reach];
  h.lathe([0, 0, 0], [[0.1, tail], [0.19, tail + 0.06], [0.19, 2.5], [0.25, 2.54], [0.25, 2.7], [0.15, 2.78]], AFTER.pale, { seg: 14, paints: { 3: COPPER } });
  h.lathe([0, 0, 0.5], [[0.045, tail], [0.045, 3.1], [0, 3.1]], AFTER.pale, { seg: 7 });
  h.box([0.12, 0.12, 0.5], [0, 3.02, 0.3], COPPER, { bevel: 0.025 });
  // 두 갈래. 허리에서 모였다가 끝에서 살짝 벌어지는 긴 날이다
  for (const k of [-1, 1]) {
    blade(h, [[0.1 * k, 2.56, 0], [0.3 * k, 2.9, 0], [0.4 * k, 3.6, 0], [0.34 * k, 4.6, 0], [0.28 * k, 5.6, 0], [0.42 * k, end, 0]], [[0.09, 0.14], [0.11, 0.19], [0.11, 0.22], [0.09, 0.19], [0.07, 0.14], [0.012, 0.02]], AFTER.silver, [0, 0, 1]);
    h.box([0.18, 0.24, 0.3], [0.315 * k, 5.0, 0], COPPER, { bevel: 0.03 });
  }
  // 수정 바늘. 굽쇠가 떨면 이 끝으로 빛이 모인다
  h.lathe([0, 0, 0], [[0.09, 2.7], [0.13, 3.2], [0.12, 4.4], [0.07, 5.8], [0, 6.36]], BR.crystal, { seg: 6 });
  h.lathe([0, 0, 0], [[0.14, 2.66], [0.18, 2.9], [0.1, 3.2]], BR.heart, { seg: 8 });
  for (const [y, w] of [[3.5, 0.4], [4.4, 0.35]] as const) {
    cuff(h, y, 0.13, 0.2, 0.1, COPPER, COPPER, 12);
    h.box([w * 2, 0.07, 0.07], [0, y, 0], AFTER.pale, { bevel: 0 });
  }
  return { pedestal, breech, barrel: slide };
}
