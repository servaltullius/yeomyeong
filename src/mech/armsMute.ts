// 묵언의 무기. 두꺼운 통널을 이 빠진 톱니 고리로 조였다. 끝은 성벽처럼 끊기고, 벌어진 틈으로 속불이 샌다.
import { arc, type Knot, type ShellSpec } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { bracket, crown, cuff, DOWN, FORE, grip, husk, limb, perch, saddle, TUCK, turned, yoke, type GunSet, type Profile, type Shape } from './armsKit';
import { DEG, Frame } from './brass';
import { bone, boss } from './foeKit';
import { DEEP_KIT, MU, SPOIL } from './foePaint';
import { CANNON, GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, POD_TOP } from './mounts';
import { flank } from './plates';
import { bolt, bolts, BRASS_KIT, hose, ram, type Kit } from './works';

/** 물감 한 벌. 큰 겉판, 한 겹 들어간 판, 닳은 모서리, 그을린 속, 굴대, 속불이다. */
interface Coat {
  hull: Paint;
  under: Paint;
  rim: Paint;
  frame: Paint;
  iron: Paint;
  fire: Paint;
}

/** 여명이 뜯어 와 단 것. 유물의 도장이 갈아 칠하는 색만 쓴다. */
const WORN: Coat = { ...SPOIL, fire: MU.fire };
/** 묵언이 처음부터 단 것의 속 기계. 테까지 어두워, 밝은 끝은 겉판과 총구에만 남는다. */
const SHADE: Coat = { ...MU, rim: MU.iron };
/** 박격포. 뒤에서는 밤하늘에 겹치므로 하늘보다 밝은 갈색 쇠로 칠하고, 나란히 선 굴뚝과 갈리게 황동 테를 둘렀다. */
const ASHEN: Coat = { ...MU, hull: MU.ash, under: MU.iron };
const kit = (c: Coat): Kit => ({ iron: c.iron, rod: c.rim, trim: c.rim, cast: c.under, dark: c.frame });

/** 성벽처럼 끊긴 판 끝. end가 1이면 위 끝, 0이면 아래 끝이다. lost의 이는 비스듬히 부러졌다. */
function merlons(end: 0 | 1, count: number, deep: number, lost: readonly number[] = []): Knot[] {
  const cut = (d: number): number => (end ? 1 - d : d);
  const unit = 1 / (count * 1.6 - 0.6), lean = unit * 0.07;
  return Array.from({ length: count }, (_, i): Knot[] => {
    const a = i * unit * 1.6, b = a + unit, d = lost.includes(i) ? deep * 0.8 : 0, last = i === count - 1;
    return [[i ? a + lean : 0, cut(d), 1], [last ? 1 : b - lean, cut(d * 0.4), 1], ...(last ? [] : [[b + lean, cut(deep), 1], [a + unit * 1.6 - lean, cut(deep), 1]] as Knot[])];
  }).flat();
}

/** 저마다 다르게 부러진 통널의 끝. */
const BROKEN: readonly (readonly Knot[])[] = [
  [[0, 0.9], [0.24, 1, 1], [0.7, 1, 1], [0.78, 0.89, 1], [1, 0.87]],
  [[0, 0.81], [0.2, 0.83, 1], [0.27, 0.92, 1], [1, 0.88]],
  [[0, 0.97], [0.55, 0.95, 1], [0.63, 0.85, 1], [1, 0.82]],
  [[0, 0.75], [0.5, 0.79, 1], [0.57, 0.71, 1], [1, 0.74]],
];

/** 두꺼운 통널을 둘러 세운다. 저마다 길이가 달라 끝이 고르지 않다. */
function staves(f: Frame, line: Profile, count: number, c: Coat, { gap = 7, turn = 0, thick = 0.18, ends = (i: number): readonly Knot[] => BROKEN[i % BROKEN.length]!, ...more }: { gap?: number; turn?: number; ends?: (i: number) => readonly Knot[] } & Partial<Omit<ShellSpec, 'stations' | 'paint'>> = {}): void {
  const half = 180 / count - gap / 2;
  for (let i = 0; i < count; i++) husk(f, turn + (i * 360) / count, line, line.map(() => half), i % 3 === 1 ? c.under : c.hull, 0, { thick, back: c.frame, bevel: 0.05, bend: 14, hi: ends(i), hem: { width: [0.07, 0.07, 0.1, 0], height: 0.045, paint: c.rim }, ...more });
}

/** 이가 빠진 두꺼운 톱니판의 한 조각. from에서 to(도)까지이고 +z가 축이다. */
function sector(r: number, inner: number, from: number, to: number, count: number, lost: readonly number[]): [number, number][] {
  const on = (deg: number, k: number): [number, number] => [Math.sin(deg * DEG) * k, Math.cos(deg * DEG) * k];
  const out: [number, number][] = [];
  const step = (to - from) / count, tall = r * step * DEG * 0.42;
  for (let i = 0; i < count; i++) for (const [k, h] of [[0.02, 0], [0.24, 1], [0.7, 1], [0.92, 0]] as const) out.push(on(from + (i + k) * step, r + h * tall * (lost.includes(i) ? 0.12 : 1)));
  for (let i = 0; i <= 8; i++) out.push(on(to - (i / 8) * (to - from), inner));
  return out;
}

/** 화덕 통. 반은 두꺼운 덮개가 덮고, 덮이지 않은 쪽은 창살 사이로 불이 보인다. +y가 앞이고, 0도는 +z다. */
function hearth(f: Frame, r: number, low: number, high: number, [from, to]: readonly [number, number], c: Coat): void {
  const tall = high - low, at = (t: number): number => low + tall * t;
  turned(f, [0, 0, 0], [[0, low], [r * 0.5, low], [r * 0.56, at(0.06)], [r * 0.84, at(0.12)], [r * 0.95, at(0.26)], [r * 0.95, at(0.3)], [r * 0.84, at(0.32)], [r * 0.84, at(0.68)], [r * 0.95, at(0.7)], [r * 0.93, at(0.82)], [r * 0.7, at(1)], [0, at(1)]], c.under, { seg: 20, folds: [1, 2, 3, 5, 6, 7, 8, 10], paints: { 1: c.rim, 2: c.frame, 5: c.frame, 6: c.fire, 7: c.frame } });
  const count = Math.round((to - from) / 19);
  for (let i = 0; i <= count; i++) f.sub([0, 0, 0], [0, from + ((to - from) * i) / count, 0]).box([0.13, tall * 0.44, 0.16], [0, at(0.5), r * 0.92], c.iron, { bevel: 0 });
}

// ---- 왼팔 ----

/** 포열이 밀리는 축의 높이(아래팔 기준). 여명이 단 것과 묵언이 처음부터 단 것이다. */
export const SCATTER_AXIS = -3.3;
export const BURSTER_AXIS = -3.2;

/** 통널 연발총. 화덕에서 달군 쇳조각을 벌어진 통널 넷이 흩뿌린다. 여명의 팔에 황동 띠로 물렸다. */
export function scatter(): Shape {
  const s = new Sink(), c = WORN;
  const f = new Frame(s, [GUN_MUZZLE[0], SCATTER_AXIS, GUN_MUZZLE[2]]);
  const g = f.sub([0, 0, 0], DOWN);
  hearth(g, 0.98, -2.8, -0.28, [-124, 48], c);
  // 덮개. 위와 바깥만 덮고, 앞 끝은 성벽처럼 끊겼다
  const ring = (k: number): Knot[] => flank(-52, 128, k, k, 0.12, { n: 4, near: 16 });
  const hood = f.shell({
    thick: 0.2, paint: c.hull, back: c.frame, bevel: 0.06, bend: 14,
    stations: [{ y: 0.3, ring: ring(1.1) }, { y: 1.5, ring: ring(1.16) }, { y: 2.66, ring: ring(0.92) }],
    lo: merlons(0, 4, 0.13, [2]), hi: [[0, 0.8], [0.5, 1, 1], [1, 0.72]], hem: { width: [0.12, 0.12, 0, 0.12], height: 0.06, paint: c.rim },
  });
  for (const [u, t] of [[0.14, 0.3], [0.14, 0.66], [0.86, 0.3], [0.86, 0.6]] as const) bolt(f.onto(hood.stand(u, t)), [0, 0, 0], 0.09, c.rim);
  // 덮개 바로 앞에 드러난 톱니. 뒤로 밀린 통널이 그 안으로 들어간다
  crown(g, -0.1, 0.66, 0.98, 0.34, 14, c.under, c.rim, [4, 5, 11], 24);
  // 반동을 받는 통
  ram(f, [0.1, 2.2, -1.12], [0.1, 0.3, -1.02], 0.15, kit(c));
  grip(f, -GUN_MUZZLE[0], c.iron);

  const m = new Sink();
  const h = new Frame(m, [0, 0, 0], DOWN);
  h.lathe([0, 0, 0], [[0.52, -1.0], [0.52, 0.5]], c.iron, { seg: 18 });
  // 불심지. 통널의 틈마다 벌겋게 비친다
  h.lathe([0, 0, 0], [[0.3, 0.3], [0.34, 1.5], [0.46, 2.1], [0.4, 2.2], [0.2, 1.9], [0, 1.88]], c.fire, { seg: 12, paints: { 1: c.frame, 2: c.iron, 3: c.frame } });
  staves(h, [[0.6, 0.0], [0.62, 0.8], [0.68, 1.5], [0.8, 2.1], [0.98, 2.7], [1.1, 3.14]], 4, c, { turn: 20, gap: 13, thick: 0.2 });
  crown(h, 1.12, 0.6, 0.84, 0.3, 11, c.under, c.rim, [3, 4, 8], 22);
  cuff(h, 2.06, 0.66, 0.92, 0.24, c.iron, c.rim, 22);
  return { still: s, moving: m };
}

/** 묵언이 처음부터 단 연발포. 굵기와 길이가 다른 긴 관 셋을 두꺼운 톱니 둘이 물었다. */
export function burster(): Shape {
  const s = new Sink(), c = MU, dim = SHADE;
  const [x, y, z] = MUTE_GUN_MUZZLE;
  const f = new Frame(s, [x, BURSTER_AXIS, z]);
  const g = f.sub([0, 0, 0], DOWN);
  // 창살은 몸 쪽에만 둘렀다. 바깥은 두꺼운 덮개가 덮고 창 둘만 뚫렸다
  hearth(g, 1.04, -3.5, -1.3, [-122, -50], dim);
  const ring = (k: number): Knot[] => flank(-60, 244, k, k, 0.13, { n: 5, near: 16 });
  const hood = f.shell({
    thick: 0.24, paint: c.hull, back: c.frame, bevel: 0.07, bend: 14, plain: true,
    stations: [{ y: 0.5, ring: ring(1.12) }, { y: 1.9, ring: ring(1.24) }, { y: 3.4, ring: ring(0.94) }],
    lo: merlons(0, 4, 0.13, [1]), hi: [[0, 0.76], [0.2, 0.96, 1], [0.3, 0.84, 1], [0.42, 1, 1], [0.7, 0.9, 1], [1, 0.8]], hem: { width: [0.14, 0, 0, 0.16], height: 0.07, paint: c.rim },
    // 화덕의 불이 비치는 창 둘. 하나는 앞에서, 하나는 바깥에서 보인다
    marks: [{ s: [0.13, 0.31], t: [0.49, 0.69], depth: 'open', corner: 0.07, paint: c.iron }, { s: [0.62, 0.8], t: [0.52, 0.76], depth: 'open', corner: 0.07, paint: c.iron }],
  });
  for (const t of [0.28, 0.6]) bolt(f.onto(hood.stand(0.09, t)), [0, 0, 0], 0.13, c.rim);
  // 창을 가로막은 살
  for (const a of [-7, 9, 25]) f.sub([0, 0, 0], [0, a, 0]).box([0.13, 0.8, 0.14], [0, 2.24, 1.03], c.iron, { bevel: 0.02 });
  // 덮개의 앞쪽 반을 조인 쇠띠. 바깥에 덧댄 판 밑으로 들어간다
  const wrap = (from: number, to: number, k: number): Knot[] => arc(from, to, k, k, { n: 6, pow: 2.3 });
  const hoop = f.shell({ thick: 0.16, paint: c.iron, back: c.frame, bevel: 0.05, bend: 14, plain: true, stations: [{ y: 0.78, ring: flank(-60, 128, 1.23, 1.23, 0.13, { n: 5, near: 16 }) }, { y: 1.3, ring: flank(-60, 128, 1.26, 1.26, 0.13, { n: 5, near: 16 }) }] });
  for (const s of [0.24, 0.5]) boss(f.onto(hoop.stand(s, 0.5)), 0.11);
  // 터진 뒤쪽을 덮은 덧판. 구리판보다 두껍고, 위 끝은 뜯겼고, 굵은 볼트로 박았다
  const patch = f.shell({
    thick: 0.2, paint: c.ash, back: c.frame, bevel: 0.06, bend: 14, plain: true,
    stations: [{ y: 0.16, ring: wrap(112, 172, 1.2) }, { y: 1.0, ring: wrap(110, 176, 1.34) }, { y: 1.86, ring: wrap(114, 170, 1.34) }],
    lo: [[0, 0.16], [0.24, 0, 1], [0.74, 0, 1], [1, 0.12]], hi: [[0, 1], [0.3, 0.94, 1], [0.44, 0.82, 1], [0.62, 0.9, 1], [1, 0.72]], hem: { width: [0, 0, 0.14, 0.14], height: 0.06, paint: c.rim },
  });
  for (const [u, t] of [[0.2, 0.24], [0.8, 0.24], [0.18, 0.62], [0.82, 0.56]] as const) bolt(f.onto(patch.stand(u, t)), [0, 0, 0], 0.13, c.iron, u * 40);
  // 덧판 위로 벌어진 틈을 가로지른 쇠 살
  for (const a of [126, 141, 156]) f.sub([0, 0, 0], [0, a, 0]).box([0.12, 0.96, 0.14], [0, 2.4, 1.08], c.iron, { rot: [-9, 0, 0], bevel: 0.02 });
  // 팔꿈치의 굴대에서 뻗어 나와 총몸을 무는 굵은 축과, 그 앞을 버티는 팔
  f.lathe([-x, -BURSTER_AXIS, -z], [[0.4, 0.78], [0.66, 0.78], [0.7, 0.84], [0.7, 1.0], [0.62, 1.06], [0.46, 1.08], [0.46, 1.34], [0.4, 1.34], [0.4, 0.78]], c.iron, { rot: [0, 0, -90], seg: 20, paints: { 0: c.under, 1: c.under, 2: c.under, 3: c.under } });
  bone(f, [[-x + 1.0, -BURSTER_AXIS - 0.1, 0.42], [-x + 1.04, -BURSTER_AXIS - 0.66, 0.86], [-x + 0.96, -BURSTER_AXIS - 1.36, 1.04]], [[0.34, 0.4], [0.3, 0.32], [0.38, 0.3]], c.iron, [0, 0, 1], { pow: 4, n: 8 });
  // 화덕으로 드는 굵은 관
  hose(f, [[-x + 0.86, 2.3, 0.86], [-x + 1.02, 2.98, 1.06], [-x + 1.5, 3.3, 1.0], [-x + 1.86, 2.96, 0.86]], 0.14, { ...DEEP_KIT, trim: c.rim }, { steps: 16 });
  // 관의 뿌리를 무는 톱니
  crown(g, -0.96, 0.3, 0.92, 0.42, 11, c.under, c.under, [3, 8], 24);
  g.lathe([0, 0, 0], [[0.88, -0.8], [0.8, -0.7], [0, -0.7]], c.iron, { seg: 24 });
  // 팔뚝을 문 띠 둘. 토시의 앞이 열려 있어, 띠와 뼈 사이는 검은 쇠로 메운다
  for (const [up, rx, rz] of [[0.7, 1.26, 1.2], [1.86, 1.14, 1.12]] as const) {
    f.lathe([-x + 0.04, up, 0], [[0, -0.17], [rz - 0.18, -0.17], [rz - 0.12, -0.11], [rz - 0.12, 0.11], [rz - 0.18, 0.17], [0, 0.17]], c.frame, { seg: 24 });
    yoke(f, [-x + 0.04, up, 0], [rx, rz], 0.46, c.hull, { ...DEEP_KIT, trim: c.hull }, { lugs: [24, 156], thick: 0.16 });
    f.box([0.62, 0.5, 1.0], [-0.74, up, 0], c.iron, { bevel: 0.05 });
  }

  const m = new Sink();
  const h = new Frame(m, [0, 0, 0], DOWN);
  const long = BURSTER_AXIS - y;
  // 관 하나가 유난히 굵고 길다. 입은 두껍게 말렸고 안쪽이 벌겋다
  const tubes: readonly (readonly [number, number, number])[] = [[62, 0.4, 1], [188, 0.33, 0.86], [306, 0.29, 0.74]];
  tubes.forEach(([a, r, k], i) => {
    const end = long * k, d = 0.86 - r;
    const profile: Profile = [[r, -0.9], [r, end - 1.0], [r * 1.22, end - 0.92], [r * 1.22, end - 0.62], [r * 1.04, end - 0.56], [r * 1.04, end - 0.34], [r * 1.3, end - 0.26], [r * 1.36, end - 0.04], [r * 1.24, end], [r * 0.84, end], [r * 0.74, end - 0.5], [r * 0.5, end - 0.56], [0, end - 1.0]];
    h.lathe([Math.sin(a * DEG) * d, 0, Math.cos(a * DEG) * d], profile, c.iron, { seg: 14, paints: { 4: c.frame, 7: c.rim, 8: c.rim, 9: c.frame, 10: c.iron, 11: c.fire } });
    // 깊이 물린 불 앞을 가로지른 쇠 살. 민무늬 원판이 빛나는 것처럼 보이지 않게 끊는다
    h.box([r * 1.44, 0.1, r * 0.2], [Math.sin(a * DEG) * d, end - 0.5, Math.cos(a * DEG) * d], c.frame, { rot: [0, 34 + i * 52, 0], bevel: 0 });
  });
  h.lathe([0, 0, 0], [[0.3, -0.7], [0.3, 1.2], [0.16, 1.3], [0, 1.3]], c.iron, { seg: 10 });
  crown(h, 0.72, 0.3, 0.86, 0.38, 9, c.iron, c.iron, [2, 6], 22);
  return { still: s, moving: m };
}

// ---- 왼어깨 ----

/** 뚜껑이 도는 굴대(발사대의 윗면 가운데 기준). */
export const MUTE_POD_HINGE: Vec3 = [0, 0.02, -0.675];
/** 도가니 둘. [가로 자리, 굵기, 입의 높이, 바닥] 바깥 것이 크고 높다. */
const KILNS = [[0.58, 0.57, 0, -1.52], [-0.56, 0.46, -0.35, -1.46]] as const;
/** 두 입을 함께 덮는 뚜껑의 기울기(도)와 가운데 높이. */
const LID_LEAN = 17, LID_AT = -0.17;

/** 쌍둥이 도가니. 통널로 짠 항아리 둘이 쇳물을 끓이다가, 톱니 뚜껑이 젖혀지면 덩이째 토해 낸다. */
export function crucibles(): Shape {
  const s = new Sink(), c = WORN;
  perch(s, BRASS_KIT);
  const f = new Frame(s, POD_TOP);
  KILNS.forEach(([x, r, top, low], i) => {
    const g = f.sub([x, 0, 0]), at = (t: number): number => low + (top - low) * t;
    // 통널의 틈으로 속불이 세로로 샌다
    g.lathe([0, 0, 0], [[r * 0.8, low], [r * 0.8, at(0.12)], [r * 0.88, at(0.4)], [r * 0.7, at(0.8)]], c.fire, { seg: 14, paints: { 0: c.frame } });
    staves(g, [[r * 0.72, low], [r * 0.96, at(0.22)], [r * 1.04, at(0.45)], [r * 0.94, at(0.68)], [r * 0.82, at(0.84)]], 3, c, { turn: i ? 40 : 95, gap: 15, thick: 0.13, bend: 18, plain: true, ends: () => [[0, 1], [1, 1]], hem: { width: [0.06, 0.06, 0, 0], height: 0.04, paint: c.rim } });
    // 두껍게 말린 입과 끓는 속
    g.lathe([0, 0, 0], [[r * 0.68, at(0.78)], [r * 1.02, at(0.87)], [r * 1.08, at(0.91)], [r * 1.08, top - 0.05], [r * 1.0, top], [r * 0.78, top], [r * 0.7, at(0.8)], [0, at(0.8)]], c.under, { seg: 20, paints: { 1: c.rim, 3: c.rim, 4: c.rim, 5: c.frame, 6: c.fire } });
  });
  // 작은 것의 배에는 이 빠진 톱니를 끼웠다
  crown(f.sub([KILNS[1][0], 0, 0]), -1.0, 0.4, 0.52, 0.2, 10, c.under, c.rim, [2, 6], 18);
  // 바닥판과 바깥의 덮개
  f.sub([0.34, -1.5, 0.1], [0, 0, -9]).shell({ closed: true, plain: true, paint: c.under, bevel: 0.06, bend: 24, stations: [-0.16, 0.16].map((y) => ({ y, ring: flank(-90, 260, 1.1, 0.7, 0.04, { pow: 3.2, n: 6 }) })) });
  const ring = (k: number): Knot[] => flank(12, 206, k, k * 0.94, 0.12, { n: 4, near: 15 });
  const hood = f.shell({
    thick: 0.18, paint: c.hull, back: c.frame, bevel: 0.055, bend: 14,
    stations: [{ at: [0.62, -1.86, 0.1], rot: [0, 0, -13], ring: ring(1.0) }, { at: [0.58, -1.3, 0.08], rot: [0, 0, -7], ring: ring(1.0) }, { at: [0.52, -0.66, 0], ring: ring(0.9) }],
    hi: [[0, 0.26], [0.16, 0.3, 1], [0.19, 0.46, 1], [0.35, 0.52, 1], [0.38, 0.38, 1], [0.46, 0.4, 1], [0.49, 0.74, 1], [0.65, 0.8, 1], [0.68, 0.66, 1], [0.76, 0.68, 1], [0.79, 1, 1], [1, 0.96]], hem: { width: [0.1, 0.1, 0.14, 0], height: 0.06, paint: c.rim },
  });
  for (const u of [0.26, 0.56, 0.86]) bolt(f.onto(hood.stand(u, 0.2)), [0, 0, 0], 0.08, c.rim);
  // 뚜껑의 굴대를 받친 기둥 둘과 젖히는 통. 덮개의 등에 붙은 굄목 하나가 셋을 다 문다
  f.box([1.34, 0.3, 0.3], [0.51, -1.04, -0.84], c.under, { bevel: 0.05 });
  for (const x of [0.0, 1.02]) limb(f, [[x, -1.06, -0.84], [x, -0.4, -0.8], [x, 0.04, -0.675]], [0.13, 0.1, 0.11], c.iron, { seg: 8, steps: 4, pow: 3, caps: [false, true] });
  ram(f, [0.5, -0.96, -0.94], [0.5, -0.16, -0.92], 0.1, kit(c));
  return { still: s, moving: slab() };
}

/** 도가니의 뚜껑. 두 입을 한꺼번에 덮는 두꺼운 톱니판 한 장이고, 띠쇠 둘이 굴대에서 등을 타고 넘는다. */
function slab(): Sink {
  const s = new Sink(), c = WORN;
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.2], [0.09, -0.2], [0.09, 1.14], [0, 1.14]], c.iron, { rot: [0, 0, -90], seg: 10 });
  f.box([0.13, 0.4, 0.14], [0.5, -0.12, -0.14], c.iron, { rot: [54, 0, 0], bevel: 0 });
  // 길쭉한 둘레를 따라 이가 난다. 머리에 가까운 쪽이 좁다
  const spot = (t: number, out: number): [number, number] => {
    const a = t * Math.PI * 2, r = 0.6 - 0.07 * Math.sin(a + Math.PI) + out;
    return [0.01 + Math.sin(a) * (0.58 + r), Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * r];
  };
  const [teeth, lost] = [15, [3, 4, 9]];
  const edge = Array.from({ length: teeth }, (_, i) => ([[0.05, 0], [0.22, 1], [0.62, 1], [0.79, 0]] as const).map(([k, h]) => spot((i + k) / teeth, h * (lost.includes(i) ? 0.03 : 0.13)))).flat();
  const lid = f.sub([0, LID_AT, -MUTE_POD_HINGE[2]], [0, 0, LID_LEAN]);
  lid.extrude(edge, 0.2, [0, 0.13, 0], c.under, { rot: [-90, 0, 0], bevel: 0.05, edgePaint: c.rim });
  // 밑면의 갈비. 가운데의 긴 살을 짧은 살 넷이 가로지른다
  lid.box([1.9, 0.09, 0.14], [0, 0, 0], c.iron, { bevel: 0 });
  for (const x of [-0.66, -0.22, 0.22, 0.66]) lid.box([0.12, 0.07, 0.94], [x, 0.01, 0], c.iron, { bevel: 0 });
  // 등에 얹은 두 번째 판과 띠쇠
  lid.extrude(Array.from({ length: 16 }, (_, i) => spot(i / 16, -0.2)), 0.12, [0, 0.28, 0], c.hull, { rot: [-90, 0, 0], bevel: 0.05, edgePaint: c.rim });
  for (const x of [0.2, 0.84]) {
    const y = LID_AT + x * Math.tan(LID_LEAN * DEG);
    limb(f, [[x, 0, 0], [x, y + 0.42, 0.16], [x, y + 0.42, 0.62], [x, y + 0.37, 1.02]], [0.12, 0.1, 0.085, 0.06], c.iron, { seg: 8, steps: 6, pow: 4, squash: [1.3, 0.8], caps: [false, true] });
  }
  return s;
}

// ---- 오른어깨 ----

/** 부서진 성탑 같은 대포. 두꺼운 통널 여섯을 톱니 고리로 조였고, 입은 저마다 다르게 부러졌다. 여명의 어깨 고리에 얹힌다. */
export function siege(): GunSet {
  const c = WORN;
  const pedestal = new Sink();
  saddle(pedestal, BRASS_KIT);
  const p = new Frame(pedestal, CANNON.axis);
  bracket(p, kit(c));
  // 바깥을 막은 톱니판 조각. 이가 여럿 빠졌다
  p.extrude(sector(1.06, 0.36, -196, 20, 12, [2, 3, 7]), 0.2, [-1.04, -0.04, 0], c.hull, { rot: [0, -90, 0], bevel: 0.045, edgePaint: c.rim });
  p.lathe([-1.1, 0, 0], [[0, -0.02], [0.46, -0.02], [0.46, 0.1], [0.36, 0.18], [0.2, 0.18], [0.16, 0.26], [0, 0.26]], c.under, { rot: [0, 0, 90], seg: 18, paints: { 0: c.frame, 2: c.rim, 4: c.rim, 5: c.rim } });

  const breech = new Sink();
  const f = new Frame(breech, [0, 0, 0], FORE);
  turned(f, [0, 0, 0], [[0, -0.98], [0.24, -0.98], [0.28, -0.82], [0.56, -0.76], [0.68, -0.6], [0.74, -0.2], [0.74, 0.2], [0.68, 0.5]], c.under, { seg: 20, folds: [1, 2, 3, 4], paints: { 0: c.rim, 1: c.rim, 3: c.rim } });
  bolts(f, [0, -0.02, 0], 0.72, 8, 0.075, c.rim);
  // 포열을 문 겉판 셋. 아래의 틈에 반동 통이 앉고, 끝은 성벽처럼 끊겼다
  f.lathe([0, 0, 0], [[0.62, 0.4], [0.62, 2.0], [0.56, 2.04]], c.frame, { seg: 18 });
  for (const a of [180, 64, 296]) husk(f, a, [[0.76, 0.34], [0.84, 0.8], [0.84, 1.5], [0.8, 2.3]], [54, 52, 50, 48], c.hull, 0, { thick: 0.18, back: c.frame, bevel: 0.05, bend: 14, hi: merlons(1, 3, 0.14, a === 64 ? [1] : []), hem: { width: [0.09, 0.09, 0.12, 0], height: 0.05, paint: c.rim } });
  crown(f, 1.76, 0.8, 0.94, 0.3, 15, c.under, c.rim, [1, 2, 8], 26);
  // 반동 통
  f.lathe([0, 1.2, 0.86], [[0.12, -0.9], [0.2, -0.86], [0.2, 0.6], [0.24, 0.64], [0.24, 0.84], [0.14, 0.9]], c.iron, { seg: 12, paints: { 3: c.rim } });
  for (const y of [0.5, 1.76]) f.box([0.46, 0.2, 0.4], [0, y, 0.8], c.under, { bevel: 0.04 });

  const slide = new Sink();
  const h = new Frame(slide, [0, 0, 0], FORE);
  h.lathe([0, 0, 0], [[0.46, TUCK - 0.84], [0.46, 3.1]], c.iron, { seg: 16 });
  h.lathe([0, 0, 0.86], [[0.1, 2.0], [0.1, 3.3], [0, 3.3]], c.rim, { seg: 8 });
  h.box([0.34, 0.24, 0.5], [0, 3.22, 0.66], c.under, { bevel: 0.04 });
  // 달아오른 속통. 통널의 틈마다 불빛이 선다
  h.lathe([0, 0, 0], [[0.4, 3.0], [0.4, 5.7], [0.32, 5.74], [0.2, 5.4], [0, 5.38]], c.fire, { seg: 14, paints: { 1: c.iron, 2: c.frame, 3: c.frame } });
  staves(h, [[0.56, 3.0], [0.57, 4.0], [0.59, 5.0], [0.68, 5.6], [0.8, 6.1], [0.84, CANNON.reach]], 6, c, { gap: 8, turn: 30, thick: 0.16, plain: true, hem: { width: [0.05, 0.05, 0, 0], height: 0.035, paint: c.rim } });
  cuff(h, 4.2, 0.5, 0.66, 0.22, c.iron, c.rim, 20);
  crown(h, 5.36, 0.58, 0.8, 0.34, 12, c.under, c.rim, [0, 5, 6], 22);
  return { pedestal, breech, barrel: slide };
}

/** 묵언의 박격포. 배부른 화덕에서 굵은 포열이 나오고, 입은 성가퀴를 두른 톱니다. 포가는 등 뒤로 숨는다. */
export function mortar(): GunSet {
  const c = ASHEN;
  const pedestal = new Sink();
  const p = new Frame(pedestal, MUTE_CANNON.axis);
  // 등에서 올라온 굵은 목과 축을 문 갈래
  limb(p, [[1.2, -3.0, -0.5], [0.6, -2.3, -0.9], [0, -1.5, -0.8], [0, -1.25, -0.2]], [0.56, 0.5, 0.5, 0.56], c.under, { seg: 12, steps: 7, pow: 3.2, caps: [false, true] });
  p.toward([1.2, -3.0, -0.5], [0.6, -2.3, -0.9]).lathe([0, 0, 0], [[0, 0], [0.5, 0], [0.74, 0.06], [0.74, 0.34], [0.5, 0.44]], c.iron, { seg: 18, paints: { 0: c.frame } });
  p.box([2.76, 0.42, 0.9], [-0.06, -1.36, -0.1], c.under, { bevel: 0.08 });
  for (const x of [-1, 1]) {
    p.box([0.3, 1.5, 0.8], [x * 1.3, -0.7, -0.05], c.iron, { bevel: 0.07, top: [1, 0.86] });
    p.lathe([x * 1.12, 0, 0], [[0, 0], [0.44, 0], [0.44, 0.34], [0.34, 0.42], [0, 0.42]], c.iron, { rot: [0, 0, -x * 90], seg: 16 });
  }
  // 바깥의 톱니판 방패. 뒤에서 박격포를 알아보게 하는 가장 넓은 면이고, 이의 끝에만 구리빛이 남았다
  p.extrude(sector(1.54, 0.46, -170, 64, 10, [1, 6]), 0.3, [-1.66, -0.1, 0], c.hull, { rot: [0, -90, 0], bevel: 0.06, edgePaint: MU.hull });
  p.lathe([-1.76, -0.1, 0], [[0, -0.02], [0.6, -0.02], [0.6, 0.1], [0.46, 0.2], [0, 0.2]], c.under, { rot: [0, 0, 90], seg: 18, paints: { 0: c.frame } });

  const breech = new Sink();
  const f = new Frame(breech, [0, 0, 0], FORE);
  turned(f, [0, 0, 0], [[0, -1.2], [0.4, -1.2], [0.46, -1.04], [0.76, -0.98], [0.92, -0.7], [0.96, -0.3]], c.under, { seg: 22, folds: [1, 2, 3], paints: { 0: c.iron, 1: c.iron } });
  // 달아오른 화덕과 그것을 싸맨 두꺼운 통널. 틈에는 불이 아니라 달군 쇠만 비친다
  f.lathe([0, 0, 0], [[0.9, -0.4], [0.94, 0.4], [0.94, 1.1], [0.9, 1.5]], MU.hot, { seg: 20 });
  staves(f, [[0.98, -0.62], [1.08, -0.1], [1.12, 0.5], [1.12, 1.1], [1.04, 1.62]], 4, c, { gap: 11, turn: 0, thick: 0.22, hem: { width: 0, height: 0.045, paint: c.rim }, ends: (i) => merlons(1, 2, 0.12, i === 3 ? [0] : []) });
  // 포열이 드나드는 두꺼운 목과 이 빠진 톱니 고리
  f.lathe([0, 0, 0], [[0.98, 1.36], [0.98, 1.9], [0.92, 2.0], [0.78, 2.0], [0.78, 1.3]], c.iron, { seg: 24, paints: { 3: c.frame } });
  crown(f, 0.92, 1.06, 1.24, 0.4, 12, c.under, c.under, [3, 8], 28);

  const slide = new Sink();
  const h = new Frame(slide, [0, 0, 0], FORE);
  const end = MUTE_CANNON.reach;
  h.lathe([0, 0, 0], [[0.74, TUCK - 0.84], [0.74, 2.7], [0.8, 2.74], [0.8, 3.0], [0.72, 3.04], [0.72, 3.9], [0.84, 4.3], [0.98, 4.5], [0.98, end - 0.36], [0.78, end - 0.36], [0.62, 3.9], [0.3, 3.8], [0, 3.8]], c.under, { seg: 22, paints: { 6: c.hull, 8: c.rim, 9: c.frame, 10: c.iron, 11: c.fire } });
  // 입을 두른 성가퀴. 하나는 부러졌다
  for (let i = 0; i < 6; i++) {
    const tall = i === 4 ? 0.62 : i === 2 ? 0.86 : 1.1;
    h.sub([0, 0, 0], [0, i * 60 + 30, 0]).box([0.84, tall, 0.38], [0, end - 1.1 + tall / 2, 0.98], c.hull, { bevel: 0.07, top: [0.8, 0.9] });
  }
  cuff(h, 4.5, 0.9, 1.22, 0.34, c.iron, c.iron, 26);
  cuff(h, 3.44, 0.68, 0.86, 0.3, c.iron, c.iron, 22);
  return { pedestal, breech, barrel: slide };
}
