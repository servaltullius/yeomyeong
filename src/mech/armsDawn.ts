// 여명의 무기. 비틀려 조여드는 총열 다발, 어깨에 묻힌 낮은 오르간, 접으면 꽃받침이 감싼 짧은 포이고 겨누면 나팔인 포.
import { smooth } from '../core/math';
import { oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { along, bracket, crown, cuff, DOWN, FORE, grip, husk, limb, loft, perch, saddle, spiral, TUCK, turned, type GunSet, type Profile, type Shape } from './armsKit';
import { BR, DEG, Frame } from './brass';
import { CANNON, GUN_MUZZLE, podCell, POD_TOP } from './mounts';
import { flank, keeled, sweep } from './plates';
import { bolt, bolts, BRASS_KIT, hose, ram } from './works';

// ---- 왼팔 연발총 ----

/** 총열 다발이 도는 축의 높이(아래팔 기준). */
export const DAWN_GUN_AXIS = -3.3;

/** 증기 연발총. 옆구리의 태엽이 풀리면 비틀린 총열 다발이 돌고, 화약 단지에서 나온 탄띠가 뒤로 물려 들어간다. */
export function rotary(): Shape {
  const s = new Sink();
  // 다발의 축이 원점이다. -y가 총구, +y가 팔꿈치, +x가 바깥이고, 팔뚝의 가운데는 x가 -1.95인 곳이다
  const f = new Frame(s, [GUN_MUZZLE[0], DAWN_GUN_AXIS, GUN_MUZZLE[2]]);
  const g = f.sub([0, 0, 0], DOWN);
  const arm = -GUN_MUZZLE[0];

  // 다발의 뿌리를 무는 통. 앞뒤 두 고리를 비스듬한 살이 이어, 속에서 도는 톱니가 보인다
  g.lathe([0, 0, 0], [[0.3, -0.62], [0.8, -0.66], [0.9, -0.6], [0.98, -0.42], [0.98, -0.3], [0.84, -0.26]], BR.brass, { seg: 30, paints: { 0: BR.iron, 1: BR.trim, 4: BR.trim } });
  g.lathe([0, 0, 0], [[0.84, -0.04], [0.98, 0], [1.03, 0.08], [1.03, 0.26], [0.97, 0.34], [0.86, 0.32], [0.8, 0.1]], BR.brass, { seg: 30, paints: { 0: BR.trim, 1: BR.trim, 3: BR.trim, 4: BR.trim, 5: BR.dark } });
  for (let i = 0; i < 9; i++) g.sub([0, 0, 0], [0, i * 40, 0]).box([0.15, 0.4, 0.1], [0, -0.16, 0.93], BR.bronze, { rot: [0, 0, -28], bevel: 0 });
  // 총몸의 속. 앞뒤 통을 잇는 쇠 상자
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, bend: 24, stations: [{ y: 0.6, ring: oval(0.6, 0.66, 4, 12) }, { y: 2.5, ring: oval(0.56, 0.62, 4, 12) }] });

  // 태엽 바퀴. 살 사이로 감긴 태엽이 들여다보인다
  const w = f.sub([0.62, 1.56, 0], [0, 0, -90]);
  w.lathe([0, 0, 0], [[0, -0.1], [0.84, -0.1], [0.86, 0.02], [0.8, 0.1], [0.74, 0.04], [0, 0.02]], BR.bronze, { seg: 30, paints: { 3: BR.dark, 4: BR.dark } });
  spiral(w.sub([0, 0.13, 0]), 0.2, 0.69, 4, 0.045, BR.rod, 60);
  crown(w, 0.27, 0.7, 0.85, 0.2, 22, BR.brass, BR.trim, [], 28);
  for (let i = 0; i < 3; i++) w.sub([0, 0.27, 0], [0, i * 120 + 20, 0]).box([0.16, 0.1, 0.54], [0, 0, 0.45], BR.brass, { bevel: 0, top: [0.7, 1] });
  w.lathe([0, 0, 0], [[0.24, 0.16], [0.24, 0.36], [0.17, 0.42], [0.09, 0.42], [0.09, 0.5], [0, 0.52]], BR.trim, { seg: 16 });

  // 화약 단지. 껍질 두 장이 살짝 벌어져 그 틈으로 속불이 샌다
  const pot = f.sub([0.06, 3.06, 0]);
  pot.lathe([0, 0, 0], [[0.3, -0.8], [0.56, -0.5], [0.64, 0], [0.56, 0.5], [0.3, 0.78]], BR.amber, { seg: 14 });
  for (const a of [0, 180]) {
    pot.sub([0, 0, 0], [0, a + 90, 0]).shell({
      thick: 0.12, plain: true, paint: BR.brass, back: BR.dark, bevel: 0.045, bend: 12, hem: { width: [0.09, 0.09, 0, 0], height: 0.045, paint: BR.trim },
      stations: ([[0.44, -0.84], [0.7, -0.52], [0.82, 0], [0.71, 0.5], [0.42, 0.82]] as const).map(([r, y]) => ({ y, ring: flank(8, 172, r, r, 0.03, { pow: 2 }) })),
    });
    // 벌어진 두 장을 무는 꺾쇠
    for (const y of [-0.34, 0.34]) pot.sub([0, 0, 0], [0, a, 0]).box([0.12, 0.13, 0.4], [0.8, y, 0], BR.bronze, { bevel: 0, omit: [-1, 0, 0] });
  }
  pot.lathe([0, 0, 0], [[0.52, 0.7], [0.52, 0.84], [0.38, 0.9], [0.38, 1.0], [0.26, 1.0], [0.24, 0.94], [0, 0.94]], BR.bronze, { seg: 22, paints: { 1: BR.trim, 3: BR.trim, 4: BR.dark, 5: BR.dark } });
  hose(f, [[-0.1, 3.7, -0.5], [-0.3, 3.5, -0.86], [-0.42, 2.9, -0.9], [-0.36, 2.4, -0.6]], 0.12, undefined, { paint: BR.bronze, steps: 10 });

  // 총몸 덮개. 앞 통에서 나와 허리가 잘록해졌다가 단지를 감싸 쥐며 뾰족하게 끝난다
  const lid = sweep(f, [[0, 0.5, 1.03], [0, 1.1, 0.94], [0, 1.9, 0.9], [0, 2.6, 0.98], [0, 3.2, 1.02], [0, 3.86, 0.8]], (_, i) => keeled([0.94, 0.8, 0.72, 0.8, 0.74, 0.4][i]!, [0.6, 0.56, 0.54, 0.58, 0.56, 0.42][i]!, 0.08, { span: 76, near: 22, n: 3, pow: 2.2, dz: -[0.6, 0.56, 0.54, 0.58, 0.56, 0.42][i]! }), BR.brass, [0, 0, 1], {
    thick: 0.14, back: BR.dark, bevel: 0.05, bend: 12, lo: [[0, 0.08], [0.5, 0, 1], [1, 0.08]], hi: [[0, 0.68], [0.25, 0.86], [0.5, 1, 1], [0.75, 0.86], [1, 0.68]], hem: { width: [0.1, 0.1, 0.13, 0.1], height: 0.055, paint: BR.trim },
  });
  for (const k of [0.18, 0.82]) bolt(f.onto(lid.stand(k, 0.1)), [0, 0, 0], 0.065);

  // 탄띠. 단지 밑에서 나와 총몸의 아래를 돌아 앞 통의 뒤로 물려 들어간다
  for (const [at, to] of along([[0.1, 2.72, -0.72], [0.16, 2.3, -0.92], [0.16, 1.7, -0.98], [0.12, 1.1, -0.92], [0.06, 0.62, -0.66]], 13)) {
    // 탄은 띠를 가로질러 눕고, 끝은 모두 바깥을 본다
    const k = f.sub(at, [Math.atan2(at[2] - to[2], at[1] - to[1]) / DEG, 0, 0]);
    k.lathe([-0.02, 0, 0], [[0, -0.32], [0.075, -0.3], [0.075, 0.1], [0.045, 0.28], [0, 0.31]], BR.trim, { rot: [0, 0, -90], seg: 6 });
    k.box([0.2, 0.17, 0.13], [0, 0, 0], BR.iron, { bevel: 0 });
  }
  grip(f, arm);
  return { still: s, moving: bundle() };
}

/** 도는 총열 여섯. 뿌리에서 굵게 나와 총구로 갈수록 가늘게 조여들고, 두꺼운 고리 하나가 앞을 문다. */
function bundle(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0], DOWN);
  const end = -(GUN_MUZZLE[1] - DAWN_GUN_AXIS);
  const spin = (t: number): number => smooth(t) * 2.5;
  const spot = (i: number, t: number): Vec3 => {
    const [a, r] = [i * 60 * DEG + spin(t), 0.64 - 0.27 * t];
    return [Math.sin(a) * r, -0.3 + (end + 0.3) * t, Math.cos(a) * r];
  };
  const t = Array.from({ length: 11 }, (_, k) => k / 10);
  // 총구는 비스듬히 자르고 입술을 두껍게 말았다. 안은 그을려 검다
  for (let i = 0; i < 6; i++) limb(f, t.map((k) => spot(i, k)), t.map((k) => (k > 0.95 ? 0.22 : 0.28 - 0.095 * k)), i % 2 ? BR.brass : BR.bronze, { seg: 10, steps: 11, mouth: { wall: 0.075, deep: 0.3, lip: BR.trim, slant: [0.16, 0] } });
  // 다발의 앞을 무는 하나뿐인 고리. 총열을 따라 여섯 번 부푼다
  const row = (y: number, by: number): Vec3[] => Array.from({ length: 30 }, (_, i): Vec3 => {
    const a = i * 12 * DEG + spin(0.78), r = 0.67 + 0.05 * Math.cos(i * 72 * DEG) + by;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
  loft(f, [row(end - 1.02, -0.3), row(end - 1.02, -0.09), row(end - 0.94, 0), row(end - 0.86, 0), row(end - 0.82, -0.05), row(end - 0.66, -0.05), row(end - 0.62, 0), row(end - 0.54, 0), row(end - 0.46, -0.09), row(end - 0.46, -0.3)], BR.trim, { folds: [1, 2, 3, 4, 5, 6, 7, 8], paints: { 4: BR.brass } });
  // 가운데 굴대
  f.lathe([0, 0, 0], [[0.3, -0.7], [0.3, 0], [0.16, 0.3], [0.13, end - 0.5], [0.19, end - 0.44], [0.19, end - 0.3], [0.08, end - 0.12], [0, end - 0.1]], BR.iron, { seg: 10, paints: { 4: BR.trim, 5: BR.trim, 6: BR.trim } });
  // 앞 통의 창 안에서 도는 톱니
  crown(f, -0.2, 0.3, 0.7, 0.34, 16, BR.bronze, BR.trim);
  cuff(f, 0.16, 0.3, 0.8, 0.16, BR.iron, BR.trim, 22);
  return s;
}

// ---- 왼어깨 발사대 ----

/** 뚜껑이 도는 굴대(발사대의 윗면 가운데 기준). */
export const DAWN_POD_HINGE: Vec3 = [0, 0.02, -0.61];

/** 관의 입이 맨 윗면에서 내려온 만큼. 머리에 가까운 줄일수록 낮아 오르간의 어깨선이 생긴다. */
const podDrop = (column: number, front: boolean): number => (column - 3) * 0.2 - (front ? 0.22 : 0);
/** 관이 선 바람통의 윗면. */
const CHEST = -1.16;

/** 어깨에 낮게 묻힌 오르간. 관 여덟이 머리 쪽으로 갈수록 짧아져 날개처럼 기울고, 휜 뚜껑 한 장이 그 위를 덮는다. */
export function organ(): Shape {
  const s = new Sink();
  perch(s, BRASS_KIT);
  const f = new Frame(s, POD_TOP);
  // 접시에 선 목과 그 위의 바람통. 머리 쪽으로 갈수록 얇아지고, 내민 끝은 목에서 뻗은 버팀이 받친다
  f.lathe([0.64, 0, 0.4], [[0.6, -1.56], [0.5, -1.42], [0.5, -1.28]], BR.iron, { seg: 18 });
  f.box([0.34, 1.36, 0.44], [-0.14, -1.4, 0.2], BR.iron, { bevel: 0, rot: [0, 12, 81], top: [0.42, 0.6] });
  sweep(f, [[-0.92, CHEST - 0.1, 0.02], [-0.4, CHEST - 0.13, 0.02], [0.2, CHEST - 0.17, 0.03], [0.8, CHEST - 0.18, 0.06], [1.3, CHEST - 0.2, 0.1]], (_, i) => oval([0.36, 0.43, 0.46, 0.48, 0.4][i]!, [0.08, 0.12, 0.17, 0.18, 0.12][i]!, 2.8, 12), BR.bronze, [0, 1, 0], { closed: true, plain: true, bend: 16, hem: { width: [0, 0, 0.1, 0], height: 0.035, paint: BR.trim } });
  for (let i = 0; i < 8; i++) {
    const [cx, , cz] = podCell(8, i).map((v, k) => v - POD_TOP[k]!) as unknown as Vec3;
    pipe(f.sub([cx, CHEST, cz]), podDrop(i % 4, cz > 0) - CHEST, cz > 0);
  }
  // 덮개. 지붕의 경사에서 자라나 앞은 낮고 뒤로 갈수록 솟는다
  const ring = (rx: number, rz: number): Knot[] => flank(8, 210, rx, rz, 0.1, { n: 4, near: 16 });
  const hood = f.shell({
    at: [0.6, 0, 0.2], thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05, bend: 12,
    stations: [{ y: -1.94, ring: ring(1.22, 1.12) }, { y: -1.56, ring: ring(1.06, 1.0) }, { y: -1.0, ring: ring(0.96, 0.9) }, { y: -0.44, ring: ring(0.82, 0.8) }],
    hi: [[0, 0.16], [0.18, 0.26], [0.4, 0.52], [0.6, 0.8], [0.78, 1], [0.9, 1], [1, 0.9]], hem: { width: [0.09, 0.09, 0.13, 0.1], height: 0.055, paint: BR.trim },
    marks: [0.42, 0.46, 0.5].map((k) => ({ s: [k - 0.01, k + 0.01] as const, t: [0.34, 0.6] as const, depth: 'open' as const, corner: 0.04, paint: BR.bronze })),
  });
  for (const k of [0.62, 0.74, 0.86]) bolt(f.onto(hood.stand(k, 0.14)), [0, 0, 0], 0.055);
  // 뚜껑의 굴대를 받친 기둥 둘과 그것을 젖히는 통. 덮개의 등에 붙은 굄목 하나가 셋을 다 문다
  f.box([1.0, 0.26, 0.26], [0.68, -0.96, -0.72], BR.bronze, { bevel: 0.04 });
  for (const x of [0.36, 1.0]) {
    limb(f, [[x, -1.0, -0.76], [x, -0.42, -0.72], [x, 0.02, -0.61]], [0.12, 0.09, 0.085], BR.iron, { seg: 8, steps: 4, pow: 3 });
    f.lathe([x, 0.02, -0.61], [[0.08, -0.07], [0.15, -0.06], [0.15, 0.06], [0.08, 0.07]], BR.bronze, { rot: [0, 0, -90], seg: 14 });
  }
  ram(f, [0.68, -0.9, -0.82], [0.68, -0.2, -0.86], 0.09);
  return { still: s, moving: shutter() };
}

/** 오르간의 관 하나. 바람통에 박힌 받침테에 꽂혀 서고, 배에 난 입이 소리를 가른다. */
function pipe(f: Frame, tall: number, front: boolean): void {
  f.lathe([0, 0, 0], [[0.2, -0.06], [0.175, 0.06], [0.182, 0.17], [0.182, tall - 0.1], [0.205, tall - 0.05], [0.205, tall], [0.15, tall], [0.14, tall - 0.22], [0, tall - 0.22]], front ? BR.brass : BR.bronze, { seg: 12, paints: { 0: BR.trim, 4: BR.trim, 5: BR.trim, 6: BR.pit, 7: BR.pit } });
  if (!front) return;
  f.box([0.17, 0.11, 0.06], [0, 0.25, 0.152], BR.dark, { bevel: 0, top: [0.7, 1] });
  f.box([0.2, 0.035, 0.07], [0, 0.175, 0.155], BR.trim, { bevel: 0 });
}

/** 관을 한꺼번에 덮는 뚜껑. 굴대는 바깥쪽에만 있고, 날개처럼 머리 쪽으로 뻗으며 낮아진다. */
function shutter(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 관의 어깨선을 따라가되 가운데가 살짝 부푼다
  const y = (x: number): number => (x - 0.63) * 0.476 - DAWN_POD_HINGE[1] + 0.09 * Math.max(0, 1 - ((x + 0.05) / 1.1) ** 2);
  const deep = [0.46, 0.54, 0.54, 0.52, 0.48, 0.34];
  // 길이 -x로 가므로 단면의 +x는 뒤쪽이다
  const lid = sweep(f, [1.08, 0.66, 0.22, -0.22, -0.64, -1.04].map((x): Vec3 => [x, y(x) + 0.17, 0.58]), (_, i) => ([[-0.46, -0.17], [-0.36, -0.1], [-0.18, 0], [0.06, 0.09, 0.04], [0.24, 0.07], [0.38, 0.03], [0.5, -0.07]] as const).map(([x, z, k]): Knot => (k ? [(x * deep[i]!) / 0.54, z, k] : [(x * deep[i]!) / 0.54, z])), BR.brass, [0, 1, 0], {
    thick: 0.09, back: BR.brass, bend: 12, lo: [[0, 0.12], [0.4, 0, 1], [1, 0.06]], hi: [[0, 0.95], [0.44, 1, 1], [1, 0.78]], hem: { width: [0.09, 0.09, 0.09, 0.09], height: 0.045, paint: BR.trim },
  });
  for (const k of [0.3, 0.7]) bolt(f.onto(lid.stand(k, 0.1)), [0, 0, 0], 0.05);
  // 관마다 하나씩 물리는 마개
  for (let i = 0; i < 8; i++) {
    const [cx, , cz] = podCell(8, i).map((v, k) => v - POD_TOP[k]!) as unknown as Vec3;
    f.lathe([cx, podDrop(i % 4, cz > 0) - DAWN_POD_HINGE[1], cz - DAWN_POD_HINGE[2]], [[0, -0.04], [0.12, 0.0], [0.17, 0.01], [0.17, 0.14], [0, 0.14]], BR.bronze, { seg: 8, paints: { 0: BR.trim, 1: BR.trim } });
  }
  // 굴대와 뚜껑을 잇는 띠쇠, 통의 막대가 미는 귀
  f.lathe([0, 0, 0], [[0, 0.24], [0.075, 0.24], [0.075, 1.12], [0, 1.12]], BR.iron, { rot: [0, 0, -90], seg: 12 });
  for (const x of [0.52, 0.84]) limb(f, [[x, 0, -0.02], [x, y(x) + 0.14, 0.1], [x, y(x) + 0.23, 0.3], [x, y(x) + 0.24, 0.52]], [0.09, 0.07, 0.05, 0.03], BR.bronze, { seg: 8, steps: 5, pow: 4, squash: [1.3, 0.8] });
  f.box([0.1, 0.36, 0.12], [0.68, -0.1, -0.13], BR.iron, { rot: [54, 0, 0], bevel: 0.02 });
  return s;
}

// ---- 오른어깨 포 ----

/** 접은 포열을 오므리는 비율. 꽃잎이 겨눌 때 벌어지고 접을 때 닫힌다. */
export const DAWN_CANNON_FURL = 0.52;

/** 봉오리 포. 접으면 꽃받침 세 장이 감싼 짧은 포이고, 겨누면 포구에서 목이 뻗어 나와 꽃잎 여덟 장이 나팔처럼 벌어진다. */
export function blossom(): GunSet {
  return { pedestal: stand(), breech: calyx(), barrel: petals() };
}

/** 포를 바깥에서만 무는 포가. 큰 반달 톱니가 뒤에서 올려다보는 각도를 재고, 안쪽은 비워 머리 옆으로 하늘이 비친다. */
function stand(): Sink {
  const s = new Sink();
  saddle(s, BRASS_KIT);
  const f = new Frame(s, CANNON.axis);
  bracket(f, BRASS_KIT);
  // 바깥의 방패. 축에서 불룩하고 아래로 갈수록 좁아져 외다리를 덮는다
  const ring = (w: number, d: number, k: number): Knot[] => keeled(w, d, k, { span: 82, near: 22, n: 3, pow: 2.3 });
  const plate = f.sub([-0.98, 0, 0], [0, -90, 0]).shell({
    thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05, bend: 12,
    stations: [{ at: [0.2, -0.88, 0.12], ring: ring(0.4, 0.34, 0.06) }, { at: [0.08, -0.42, 0.04], ring: ring(0.56, 0.4, 0.09) }, { at: [0, 0.06, 0], ring: ring(0.62, 0.42, 0.1) }, { at: [-0.06, 0.62, 0], ring: ring(0.44, 0.3, 0.06) }, { at: [-0.12, 1.0, -0.06], ring: ring(0.22, 0.2, 0.04) }],
    lo: [[0, 0.06], [0.5, 0, 1], [1, 0.06]], hi: [[0, 0.72], [0.25, 0.88], [0.5, 1, 1], [0.75, 0.88], [1, 0.72]], hem: { width: 0.09, height: 0.05, paint: BR.trim },
  });
  for (const k of [0.24, 0.76]) bolt(f.onto(plate.stand(k, 0.2)), [0, 0, 0], 0.065);
  // 반달 톱니. 아래에서 뒤를 지나 위로 돈다
  const [r, tooth, sweepTo] = [0.98, 0.12, 188];
  const on = (deg: number, k: number): [number, number] => [-Math.sin(deg * DEG) * k, -Math.cos(deg * DEG) * k];
  const rack: [number, number][] = [];
  for (let i = 0; i < 14; i++) for (const [k, h] of [[-0.28, 0], [-0.16, tooth], [0.16, tooth], [0.28, 0]] as const) rack.push(on(-24 + ((i + k) * sweepTo) / 13, r + h));
  for (let i = 0; i <= 12; i++) rack.push(on(sweepTo - 24 - (i * sweepTo) / 12, r - 0.26 + 0.08 * Math.abs(i / 6 - 1)));
  f.extrude(rack, 0.2, [-0.84, 0, 0], BR.brass, { rot: [0, -90, 0], bevel: 0.03, edgePaint: BR.trim });
  return s;
}

/** 도는 포미. 둥근 약실에서 꽃받침 세 장이 자라 속통을 감싸고, 그 위로 두꺼운 포구가 솟는다. 꽃받침이 포구를 덮으면 접었을 때 뒤에서 두 귀로 보인다. 밑의 틈으로 반동 통 둘이 드러난다. */
function calyx(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0], FORE);
  // 약실과 그 뒤를 막은 마개. 마개의 톱니를 돌려 연다
  turned(f, [0, 0, 0], [[0.4, -0.76], [0.56, -0.62], [0.67, -0.34], [0.7, 0], [0.66, 0.34], [0.58, 0.6]], BR.brass, { seg: 26 });
  f.lathe([0, 0, 0], [[0, -1.02], [0.14, -1.02], [0.18, -0.94], [0.3, -0.92], [0.34, -0.86], [0.34, -0.8], [0.44, -0.8], [0.48, -0.75], [0.48, -0.66], [0.4, -0.62]], BR.bronze, { seg: 22, paints: { 0: BR.trim, 1: BR.trim, 2: BR.iron, 6: BR.trim, 7: BR.trim } });
  crown(f, -0.86, 0.2, 0.36, 0.12, 12, BR.bronze, BR.trim, [], 18);
  cuff(f, 0.5, 0.56, 0.72, 0.2, BR.bronze, BR.trim, 26);
  bolts(f, [0, 0.36, 0], 0.655, 6, 0.06, BR.trim, 30);
  // 포열이 드나드는 속통. 바닥은 접힌 꽃잎의 뿌리 바로 뒤다
  f.lathe([0, 0, 0], [[0.56, 0.5], [0.58, 3.4], [0.66, 3.5], [0.66, 3.72], [0.82, 3.82], [0.86, 3.92], [0.86, 4.12], [0.8, 4.2], [0.66, 4.2], [0.6, 4.08], [0.53, 3.1], [0.5, 2.3], [0, 2.2]], BR.iron, { seg: 22, paints: { 1: BR.bronze, 2: BR.bronze, 3: BR.trim, 4: BR.brass, 5: BR.brass, 6: BR.trim, 7: BR.trim, 8: BR.dark, 9: BR.dark, 10: BR.dark, 11: BR.dark } });
  bolts(f, [0, 3.61, 0], 0.66, 6, 0.05, BR.trim, 30);
  // 꽃받침. 이 자리에서는 +z가 아래라, 0도 쪽을 비운다
  const line: Profile = [[0.68, 0.5], [0.82, 1.0], [0.91, 1.6], [0.94, 2.1], [0.92, 2.6], [0.86, 3.1], [0.79, 3.5]];
  for (const a of [180, 64, 296]) {
    const leaf = husk(f, a, line, [52, 50, 49, 49, 49, 48, 46], BR.brass, 0.07, { thick: 0.13, back: BR.dark, bend: 10, lo: [[0, 0.05], [0.5, 0, 1], [1, 0.05]], hi: [[0, 0.88], [0.25, 0.95], [0.5, 1, 1], [0.75, 0.95], [1, 0.88]], hem: { width: [0.1, 0.1, 0.13, 0.1], height: 0.05, paint: BR.trim } });
    for (const k of [0.32, 0.68]) bolt(f.onto(leaf.stand(k, 0.1)), [0, 0, 0], 0.06);
    // 밑동에서 갈라졌다가 끝에서 다시 만나는 잎맥
    for (const k of [-1, 1]) f.ribbon(leaf, { path: ([[0.05, 0.2], [0.17, 0.34], [0.2, 0.52], [0.14, 0.7], [0.04, 0.86]] as const).map(([u, t]) => [0.5 + k * u, t] as const), width: 0.05, height: 0.03, paint: BR.trim });
  }
  // 반동을 받는 통 둘. 막대는 포열에 달려 함께 드나든다
  for (const x of [-0.15, 0.15]) f.lathe([x, 0, 0.78], [[0.06, 0.4], [0.12, 0.46], [0.12, 1.0], [0.145, 1.04], [0.145, 1.18], [0.12, 1.22], [0.12, 3.1], [0.15, 3.14], [0.15, 3.32], [0.08, 3.34], [0, 3.3]], BR.iron, { seg: 12, paints: { 3: BR.trim, 7: BR.trim, 8: BR.trim, 9: BR.dark } });
  for (const y of [0.74, 2.96]) f.box([0.5, 0.14, 0.3], [0, y, 0.7], BR.bronze, { bevel: 0.035 });
  // 뻗어 나가는 막대를 포구 옆에서 잡아 주는 귀
  f.box([0.52, 0.24, 0.34], [0, 4.02, 0.82], BR.bronze, { bevel: 0.04 });
  // 반달 톱니를 타고 도는 작은 톱니
  crown(f.sub([-0.8, 0, 0], [0, 0, 90]), 0, 0.1, 0.3, 0.2, 9, BR.iron, BR.trim, [], 14);
  return s;
}

/** 뒤로 밀리는 포열. 살창이 난 목 끝에서 꽃잎 여덟이 벌어진다. */
function petals(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0], FORE);
  const end = CANNON.reach;
  const tail = TUCK - 0.84;
  f.lathe([0, 0, 0], [[0.36, tail], [0.38, 3.5], [0.42, 3.56], [0.42, 3.7]], BR.iron, { seg: 18, paints: { 1: BR.trim, 2: BR.trim } });
  // 목의 살창. 속에서 새벽빛이 차오른다
  f.lathe([0, 0, 0], [[0.22, 3.6], [0.22, 4.8]], BR.vein, { seg: 10 });
  for (let i = 0; i < 8; i++) f.sub([0, 0, 0], [0, i * 45 + 22.5, 0]).box([0.14, 1.2, 0.12], [0, 4.2, 0.34], BR.brass, { bevel: 0 });
  f.lathe([0, 0, 0], [[0.32, 4.12], [0.43, 4.15], [0.43, 4.3], [0.32, 4.33]], BR.trim, { seg: 18 });
  // 꽃잎이 뿌리박은 목걸이와 거기에 물린 반동 막대
  f.lathe([0, 0, 0], [[0.36, 4.62], [0.47, 4.68], [0.5, 4.8], [0.5, 4.98], [0.44, 5.06], [0.3, 5.06]], BR.bronze, { seg: 22, paints: { 0: BR.trim, 3: BR.trim, 4: BR.dark } });
  for (const x of [-0.15, 0.15]) f.lathe([x, 0, 0.78], [[0.08, 2.3], [0.08, 4.8]], BR.rod, { seg: 10 });
  f.box([0.5, 0.22, 0.62], [0, 4.8, 0.62], BR.bronze, { bevel: 0.05, top: [0.8, 1] });
  // 꽃잎. 안쪽 네 장이 바깥 네 장 사이로 비친다
  for (let i = 0; i < 8; i++) {
    const inner = i % 2 === 1, k = inner ? 0.93 : 1, tip = inner ? end - 0.16 : end;
    husk(f, i * 45, ([[0.44, 4.9], [0.49, 5.3], [0.57, 5.7], [0.7, 6.06], [0.87, 6.36], [1.06, tip]] as const).map(([r, y]) => [r * k, y] as const), [21, 23, 24, 25, 24, 22], inner ? BR.bronze : BR.brass, 0.05, { thick: 0.09, back: BR.gold, plain: true, bend: 16, bevel: 0.03, hi: [[0, 0.76], [0.25, 0.88], [0.5, 1, 1], [0.75, 0.88], [1, 0.76]], hem: { width: [0.05, 0.05, 0, 0.05], height: 0.03, paint: BR.trim } });
  }
  // 꽃술. 소리를 때리는 추
  f.lathe([0, 0, 0], [[0.38, 4.6], [0.34, 5.0], [0.12, 5.06], [0.07, 5.2], [0.07, 5.5], [0.11, 5.56], [0.14, 5.7], [0.09, 5.86], [0, 5.92]], BR.trim, { seg: 14, paints: { 0: BR.iron, 1: BR.iron, 5: BR.heart, 6: BR.heart, 7: BR.heart } });
  return s;
}
