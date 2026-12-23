import { Euler, Quaternion, Vector3 } from 'three';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, DEG, Frame } from './brass';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

/** 묵언. 화산 밑에서 짓다 만 두 번째 황동 신. 갈비 속은 비었고, 거기에 심장만 매달려 있다. */
export const FOE_BODY: Proportions = {
  hipHeight: 8.63,
  waist: 0.55,
  chest: 1.25,
  neck: [0, 2.55, 1.85],
  shoulder: [3.75, 2.5, 0.15],
  pauldron: [3.55, 2.9, 0.05],
  upperArm: 2.9,
  foreArm: 3.35,
  hipHalf: 1.55,
  hipDrop: 0.35,
  thigh: 3.3,
  shin: 3.9,
  pack: [0, 2.0, -1.9],
  wing: [1.5, 1.3, -0.7],
  tail: [1.6, -1.2, -0.4],
};

/** 심장의 살. 그을린 거죽이 어둡고, 갈라진 틈으로 속불이 샌다. */
const FLESH: Paint = { color: 0x6a120d, metal: 0.25, rough: 0.34, glow: 0.3 };
const CLOT: Paint = { color: 0x360b08, metal: 0.35, rough: 0.38, glow: 0.12 };
/** 겉판. 화산재와 심장의 피에 그을려 검붉은 청동이다. */
const HUSK: Paint = { color: 0x462820, metal: 0.86, rough: 0.5 };
/** 심장의 빛을 받아 붉게 달아 보이는 쇠. */
const LIT: Paint = { color: 0x7a2c16, metal: 0.8, rough: 0.42, glow: 0.3 };
/** 관을 타고 온몸으로 번지는 피. */
const BLOOD: Paint = { ...AK.heart, glow: 4 };

type Cut = readonly [number, number, number, number];
/** 세로 모서리 넷을 깎아 위에서 보면 팔각이 되게 한다. */
const post = (t = 0.78): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞뒤로 누운 팔각. */
const dial = (t = 0.72): Cut[] => [[1, 1, 0, t], [-1, 1, 0, t], [1, -1, 0, t], [-1, -1, 0, t]];

/** 왼쪽만 그려 양쪽에 단다. */
function twin(s: Sink, draw: (f: Frame) => void): void {
  const one = new Sink();
  draw(new Frame(one, [0, 0, 0]));
  s.append(one).append(one.mirrored());
}

/** 위에서 본 타원의 호를 두꺼운 띠로 뜬 갈비. 각도는 앞(+z)이 0, 바깥(+x)이 90이다. 끝으로 갈수록 가늘다. */
function rib(f: Frame, at: Vec3, [rx, rz]: readonly [number, number], [from, to]: readonly [number, number], wide: number, high: number, paint: Paint, tilt: Vec3 = [0, 0, 0], thin = 0.35, seg = 12): void {
  const edge = (t: number, k: number): [number, number] => {
    const a = (from + (to - from) * t) * DEG;
    const w = (wide / 2) * (1 - thin * t) * k;
    const round = (v: number): number => Math.sign(v) * Math.abs(v) ** 0.82;
    return [round(Math.sin(a)) * (rx + w), round(Math.cos(a)) * (rz + w)];
  };
  const line = Array.from({ length: seg + 1 }, (_, i) => i / seg);
  const frame = new Frame(f.s, f.at(at), f.rot(tilt));
  frame.extrude([...line.map((t) => edge(t, 1)), ...line.map((t) => edge(1 - t, -1))], high, [0, 0, 0], paint, { rot: [90, 0, 0], bevel: Math.min(wide, high) * 0.2 });
}

/** 초승달 판. 큰 원에서 위로 d만큼 비낀 작은 원을 덜어 낸 꼴이고, 두 끝이 위에서 마주 본다. 겉이 +z다. */
function crescent(f: Frame, at: Vec3, rot: Vec3, R: number, r: number, d: number, thick: number, paint: Paint, edgePaint: Paint): void {
  // 두 원이 만나는 곳보다 조금 아래에서 끝을 뭉툭하게 자른다
  const top = (R * R - r * r + d * d) / (2 * d) - 0.2;
  const arc = (cy: number, q: number, n: number): [number, number][] => {
    const far = Math.asin(Math.min((top - cy) / q, 1)) + Math.PI / 2;
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = -Math.PI / 2 + far * ((i / n) * 2 - 1);
      return [Math.cos(t) * q, cy + Math.sin(t) * q];
    });
  };
  f.s.extrude({ outline: [...arc(0, R, 26), ...arc(d, r, 22).reverse()], thick: (_, y) => thick * (1 - (0.6 * (y + R)) / (top + R)), bevel: thick * 0.13, at: f.at(at), rot: f.rot(rot), paint, edgePaint });
}

/** 등뼈 마디. 팔각 통 둘을 포개고 뒤로 가시를, 옆으로 짧은 돌기를 낸다. */
function vertebra(f: Frame, r: number, h: number, fin: number, wing = 1.35): void {
  f.box([r * 2, h * 0.56, r * 1.8], [0, 0, 0], AK.shell, { cut: post(0.76), bevel: h * 0.1 });
  f.box([r * 1.5, h, r * 1.35], [0, 0, 0], AK.iron, { cut: post(0.76), bevel: 0.03 });
  if (wing > 0) f.box([r * 2 * wing, h * 0.3, r * 0.6], [0, 0, -r * 0.35], AK.plate, { cut: [[1, 0, -1, 0.86], [-1, 0, -1, 0.86]], bevel: 0.04 });
  if (fin > 0) f.extrude([[-r * 0.6, h * 0.4], [-r * 0.6, -h * 0.42], [-r - fin * 0.5, -h * 0.5], [-r - fin, h * 0.1], [-r - fin * 0.94, h * 0.34], [-r - fin * 0.4, h * 0.2]], r * 0.46, [0, 0, 0], AK.shell, { rot: [0, -90, 0], bevel: 0.06 });
}

/** 심장에서 나온 관. 지나는 점마다 고리를 끼우고, 앞에서 hot개까지는 고리 틈으로 붉은 빛이 샌다. */
function vessel(f: Frame, path: readonly Vec3[], r: number, steps: number, hot: number): void {
  f.tube(path, r, AK.iron, { steps, seg: 12 });
  path.forEach((at, i) => {
    const [a, b] = [path[Math.max(i - 1, 0)]!, path[Math.min(i + 1, path.length - 1)]!];
    const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d), 'YXZ');
    f.lathe(at, [[r, -r * 1.1], [r * 1.36, -r], [r * 1.36, -r * 0.2], [r * 1.12, -r * 0.16], [r * 1.12, r * 0.16], [r * 1.36, r * 0.2], [r * 1.36, r], [r, r * 1.1]], AK.shell, { rot: [e.x / DEG, e.y / DEG, e.z / DEG], seg: 14, paints: { 3: i < hot ? BLOOD : AK.scorch } });
  });
}

/** 세로 골이 팬 기둥 묶음. 축이 -y다. */
function rods(f: Frame, n: number, [r0, y0]: readonly [number, number], [r1, y1]: readonly [number, number], r: number, paint: Paint, turn = 0): void {
  for (let i = 0; i < n; i++) {
    const a = ((i + turn) / n) * Math.PI * 2;
    f.tube([[Math.sin(a) * r0, y0, Math.cos(a) * r0], [Math.sin(a) * r1, y1, Math.cos(a) * r1]], r, paint, { steps: 1, seg: 8 });
  }
}

/** 곧은 살 셋을 나란히 세운 돋을새김. 가운데가 가장 길고, 양 끝이 계단처럼 물러난다. 겉이 +z를 본다. */
function flutes(f: Frame, [x, y, z]: Vec3, w: number, h: number, paint: Paint): void {
  for (const i of [-1, 0, 1]) f.box([w * 0.26, h * (i === 0 ? 1 : 0.8), i === 0 ? 0.2 : 0.14], [x + i * w * 0.36, y, z], paint, { cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.03 });
}

/** 층진 팔각 고리. 위에서부터 [너비, 높이, 물감]을 쌓아 내린다. */
function tiers(f: Frame, at: Vec3, list: readonly (readonly [number, number, Paint])[], deep = 1, t = 0.78): void {
  let y = at[1];
  for (const [w, h, paint] of list) {
    f.box([w, h, w * deep], [at[0], y - h / 2, at[2]], paint, { cut: post(t), bevel: Math.min(0.08, h * 0.22) });
    y -= h;
  }
}

/** 배기 관. 입구가 +y를 보고 속이 달아 있다. */
function flue(f: Frame, at: Vec3, r: number, h: number, rot: Vec3 = [0, 0, 0], hot: Paint = AK.ember): void {
  f.lathe(at, [
    [r * 1.25, -0.1], [r * 1.25, 0.2], [r, 0.28], [r * 0.9, h - r * 1.5], [r * 1.12, h - r * 1.2], [r * 1.12, h - r * 0.7], [r * 1.34, h - r * 0.5], [r * 1.34, h], [r * 0.9, h], [r * 0.76, h - r * 0.9], [0, h - r * 0.9],
  ], AK.shell, { rot, seg: 16, paints: { 0: AK.plate, 3: AK.plate, 4: AK.shell, 6: AK.bone, 7: AK.edge, 8: AK.scorch, 9: hot } });
}

function head(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0.42, 0]);
  // 목 고리와, 층이 낮은 머리통. 뒤로 갈수록 좁다
  f.gear([0, -0.46, -0.42], 0.56, 0.2, 0.34, AK.iron, 10, [60, 0, 0], AK.shell);
  f.box([1.26, 1.1, 1.36], [0, 0.66, -0.1], HUSK, { top: [0.9, 0.84], cut: [...post(0.8), [0, 1, -1, 0.86]], bevel: 0.08 });
  f.box([0.9, 0.34, 1.16], [0, 1.3, -0.02], AK.plate, { top: [0.9, 0.9], cut: post(0.82), bevel: 0.06 });
  // 얼굴에 그늘을 내리는 두꺼운 눈두덩
  f.box([1.76, 0.4, 0.8], [0, 0.94, 0.84], HUSK, { top: [0.8, 0.66], shift: [0, -0.12], cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.07 });
  f.box([1.6, 0.1, 0.76], [0, 0.71, 0.84], AK.bone, { cut: [[1, 0, 1, 0.76], [-1, 0, 1, 0.76]], bevel: 0.03 });
  // 가면 뒤의 어둠
  f.box([1.3, 1.0, 0.4], [0, 0.26, 0.46], AK.scorch, { bevel: 0.03 });
  f.box([1.04, 1.1, 0.5], [0, -0.66, 0.54], AK.scorch, { top: [1.2, 1], cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.03 });
  // 악문 이. 코 밑에서 턱 끝까지 내려오는 세로 살이고, 맞물린 자리가 한 줄로 곧다
  for (let i = -4; i <= 4; i++) {
    const n = Math.abs(i);
    const [x, z, turn] = [i * 0.12, 1.0 - n * n * 0.026, i * 11];
    f.box([0.1, 0.32, 0.22], [x, -0.33, z], AK.bone, { rot: [0, turn, 0], top: [1, 1.1], cut: [[1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.022 });
    f.box([0.1, 0.66 - n * 0.07, 0.22], [x * 0.92, -0.86 + n * 0.035, z - 0.03], AK.bone, { rot: [0, turn, i * -1.6], cut: [[1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.022 });
  }
  // 층진 턱 끝
  f.box([0.66, 0.24, 0.56], [0, -1.24, 0.76], HUSK, { cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74]], bevel: 0.05 });
  f.box([0.38, 0.2, 0.44], [0, -1.42, 0.76], AK.bone, { cut: [[1, 0, 1, 0.74], [-1, 0, 1, 0.74]], bevel: 0.05 });
  // 달 관. 여명의 해와 짝이고, 깨진 톱니바퀴이기도 하다. 머리 뒤에서 비스듬히 뒤로 눕는다
  const moon = new Frame(s, f.at([0, 2.42, -1.44]), [-34, 0, 0]);
  crescent(moon, [0, 0, 0], [0, 0, 0], 1.5, 1.05, 0.5, 0.52, HUSK, AK.bone);
  crescent(moon, [0, 0, 0.2], [0, 0, 0], 1.33, 1.03, 0.36, 0.34, AK.plate, AK.edge);
  for (let i = -7; i <= 7; i++) {
    const n = Math.abs(i);
    if (n < 2) continue;
    const k = 1.1 - n * 0.075;
    new Frame(s, moon.at([0, 0, 0]), moon.rot([0, 0, 180 + i * 18])).box([0.3 * k, 0.34 * k, 0.4 * k], [0, 1.54, 0], AK.shell, { top: [0.68, 0.86], bevel: 0.035 });
  }
  for (const a of [-60, -30, 30, 60]) moon.stud([Math.sin(a * DEG) * 1.12, -Math.cos(a * DEG) * 1.12, 0.31], 0.09, AK.edge);
  f.box([0.62, 1.0, 0.72], [0, 1.16, -0.5], AK.shell, { rot: [-34, 0, 0], top: [0.7, 0.8], cut: post(0.8), bevel: 0.06 });
  twin(s, (g) => {
    const k = new Frame(g.s, [0, 0.42, 0]);
    // 눈구멍을 두른 뼈와, 코가 있어야 할 틈을 남긴 콧대
    k.extrude([[0.3, 0.74], [0.84, 0.74], [0.98, 0.36], [0.88, 0.02], [0.56, -0.2], [0.26, -0.16], [0.2, -0.04], [0.32, 0.04], [0.56, 0.02], [0.7, 0.2], [0.68, 0.5], [0.62, 0.62], [0.3, 0.64]], 0.36, [0, 0, 0.98], AK.bone, { rot: [0, 18, 0], bevel: 0.07 });
    k.extrude([[0.03, 0.76], [0.31, 0.76], [0.31, 0.6], [0.2, 0.34], [0.31, 0.04], [0.24, -0.16], [0.13, -0.08], [0.06, 0.3]], 0.42, [0, 0, 1.08], AK.bone, { rot: [0, 8, 0], bevel: 0.05 });
    k.box([0.3, 0.075, 0.08], [0.47, 0.47, 0.7], AK.eye, { rot: [0, 18, 0], cut: [[1, -1, 0, 0.86], [-1, -1, 0, 0.86]], bevel: 0.015 });
    // 귀에서 턱 끝으로 모이는 아래턱뼈
    k.box([0.26, 1.2, 0.7], [0.575, -0.62, 0.62], HUSK, { rot: [0, 16, -9], top: [1.2, 1.2], cut: [[1, 0, 1, 0.78]], bevel: 0.05 });
    k.box([0.12, 0.92, 0.26], [0.7, -0.58, 0.56], AK.bone, { rot: [0, 16, -9], top: [1, 1.2], bevel: 0.03 });
    k.box([0.3, 0.86, 0.72], [0.66, 0.4, 0.24], HUSK, { cut: [[1, 1, 0, 0.84], [1, 0, -1, 0.8]], bevel: 0.06 });
    k.gear([0.76, 0.22, 0.2], 0.28, 0.1, 0.18, AK.bone, 0, [0, 90, 0]);
  });
  return s;
}

/** 새장 한가운데에 매달린 심장. at은 가슴 기준이다. */
const HEART: Vec3 = [0, 0.2, 0.4];

function heart(): Sink {
  const s = new Sink();
  const f = new Frame(s, HEART, [2, 0, 6]);
  // 심장의 겉. t는 위(0)에서 뾰족한 아래(1)까지, a는 둘레의 각도다. 왼쪽 심실이 더 크고 끝이 왼쪽으로 처진다
  const PROFILE = [0.44, 0.8, 0.98, 0.98, 0.86, 0.66, 0.42, 0.12];
  const skin = (t: number, a: number, k = 1): Vec3 => {
    const g = Math.min(t, 0.999) * (PROFILE.length - 1);
    const i = Math.floor(g);
    const r = (PROFILE[i]! + (PROFILE[i + 1]! - PROFILE[i]!) * (g - i)) * k * (1 + 0.13 * Math.cos(a * 2 - 0.5) + 0.1 * Math.sin(a));
    return [Math.sin(a) * r * 1.04 + 0.3 * t * t, 0.98 - 2.05 * t, Math.cos(a) * r * 0.86 + 0.12 * t];
  };
  // 속불. 힘줄 사이의 틈에서만 보인다
  f.lathe([0.05, 0, 0.03], Array.from({ length: 9 }, (_, i): [number, number] => [Math.sin((i / 8) * Math.PI) * 0.74, -0.98 + (i / 8) * 1.86]), AK.heart, { rot: [0, 0, 8], seg: 14 });
  // 속불을 비틀어 감은 힘줄
  const cords = 13;
  for (let c = 0; c < cords; c++) {
    const a = (c / cords) * Math.PI * 2;
    const path = Array.from({ length: 8 }, (_, i) => skin(i / 7, a + (i / 7) * 1.7 + 0.12 * Math.sin(i * 2 + c * 1.9)));
    f.tube(path, c % 3 === 0 ? 0.2 : 0.165, c % 3 === 1 ? CLOT : FLESH, { steps: 14, seg: 7 });
  }
  // 위에 얹힌 심방과 혹
  for (const [x, y, z, r] of [[0.62, 0.72, 0.1, 0.4], [-0.56, 0.8, 0.16, 0.36], [0.1, 0.84, 0.46, 0.3], [-0.2, 0.78, -0.4, 0.4]] as const) {
    f.lathe([x, y, z], Array.from({ length: 9 }, (_, i): [number, number] => [Math.sin((i / 8) * Math.PI) * r, -Math.cos((i / 8) * Math.PI) * r * 1.15]), CLOT, { rot: [20, 0, x * -60], seg: 12 });
  }
  // 거죽 위로 불거진 핏줄
  for (const [a, turn, from, to] of [[0.5, 0.9, 0.12, 0.8], [0.2, -1.1, 0.2, 0.62], [-0.9, 1.3, 0.2, 0.7]] as const) f.tube(Array.from({ length: 5 }, (_, i) => skin(from + ((to - from) * i) / 4, a + (turn * i) / 4, 1.2)), 0.045, AK.heart, { steps: 10, seg: 6 });
  // 박힌 관. 어디에도 잇지 못하고 입을 벌린 것도 있다
  const stubs: readonly (readonly [Vec3, Vec3, number])[] = [
    [[0.98, 0.5, 0.3], [40, 0, -62], 0.21], [[-0.92, 0.56, 0.36], [44, 0, 62], 0.19], [[1.06, -0.2, 0.24], [20, 0, -100], 0.17], [[-0.86, -0.24, 0.44], [60, 0, 78], 0.18], [[-0.06, 0.36, 0.92], [78, 0, 6], 0.2], [[0.36, -0.7, 0.66], [112, 0, 0], 0.15],
  ];
  for (const [at, rot, r] of stubs) {
    f.lathe(at, [[r * 1.7, -0.2], [r * 1.7, 0.02], [r * 1.15, 0.08], [r, 0.3], [r * 1.34, 0.32], [r * 1.34, 0.46], [r * 0.8, 0.46], [r * 0.7, 0.16], [0, 0.16]], AK.shell, { rot, seg: 12, paints: { 1: AK.bone, 4: AK.bone, 5: AK.bone, 7: AK.scorch } });
  }
  return s;
}

/** 등뼈가 지나는 자리: 높이, 앞뒤, 기운 각도, 가시의 길이. 어깨 위로 솟았다가 목으로 굽는다. */
const SPINE: readonly (readonly [number, number, number, number])[] = [
  [0.3, -0.62, 38, 0.5], [0.92, -1.1, 26, 0.7], [1.62, -1.4, 8, 1.3], [2.34, -1.42, -12, 2.0], [3.0, -1.14, -34, 2.2], [3.46, -0.6, -58, 1.6], [3.56, 0.08, -84, 0.7], [3.3, 0.74, -112, 0.4], [2.8, 1.2, -136, 0],
];
/** 갈비 여섯 쌍: 등뼈에 물리는 높이, 너비, 앞뒤 길이, 앞에서 끝나는 각도, 앞으로 처지는 각도. */
const RIBS: readonly (readonly [number, number, number, number, number])[] = [[3.0, 1.94, 1.36, 46, 15], [2.4, 2.42, 1.7, 37, 16], [1.72, 2.66, 1.84, 28, 16], [1.06, 2.62, 1.74, 30, 12], [0.44, 2.3, 1.4, 84, 6], [-0.14, 1.74, 1.0, 116, 2]];
/** 그 높이에서 등뼈가 지나는 앞뒤 자리. */
const spineAt = (y: number): number => {
  const i = Math.max(1, SPINE.findIndex(([h]) => h >= y));
  const [[y0, z0], [y1, z1]] = [SPINE[i - 1]!, SPINE[i]!];
  return z0 + (z1 - z0) * Math.max(0, (y - y0) / (y1 - y0));
};

function chest(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  for (const [y, z, tilt, fin] of SPINE) vertebra(new Frame(s, [0, y, z], [tilt, 0, 0]), z > 0 ? 0.38 : 0.45, 0.68, fin);
  // 심장은 이 굵은 관에 매달려 있다. 목으로 간다
  vessel(f, [[0.0, 1.1, 0.54], [-0.04, 1.68, 0.76], [0.0, 2.24, 1.08]], 0.27, 16, 2);
  twin(s, (g) => {
    for (const [i, [root, rx, rz, end, droop]] of RIBS.entries()) {
      const tilt: Vec3 = [droop, 0, -5];
      const at: Vec3 = [0, root - Math.sin(droop * DEG) * rz, spineAt(root) + Math.cos(droop * DEG) * rz - 0.1];
      rib(g, at, [rx, rz], [175, end], 0.5, 0.36, AK.bone, tilt, 0.24, 14);
      // 심장 쪽을 보는 안쪽 면은 붉게 달았다
      if (i > 0 && i < 5) rib(g, at, [rx - 0.24, rz - 0.24], [140, end + 6], 0.08, 0.24, LIT, tilt, 0, 9);
      // 가슴판을 걸려고 끝마다 끼워 둔 턱. 걸 판이 없다
      if (i > 3) continue;
      const a = end * DEG;
      const k = new Frame(g.s, new Frame(g.s, at, tilt).at([Math.sin(a) ** 0.82 * rx, 0, Math.cos(a) ** 0.82 * rz]), [droop, end - 90, 0]);
      k.box([0.26, 0.5, 0.64], [-0.02, 0, 0], AK.shell, { cut: [[1, 0, 1, 0.84], [1, 0, -1, 0.84]], bevel: 0.07 });
    }
    // 팔로 가는 관
    vessel(g, [[0.5, 0.96, 0.62], [0.86, 1.76, 0.98], [1.72, 2.5, 1.26], [2.7, 2.5, 0.9]], 0.24, 24, 2);
    // 멍에. 등뼈에서 어깨로 뻗은 두꺼운 들보 둘이고, 사이는 가로대로만 이었다
    const beam: readonly (readonly [number, number])[] = [[0.24, 4.0], [0.9, 4.0], [1.7, 3.78], [3.12, 3.35], [3.12, 2.7], [2.9, 2.62], [2.2, 3.02], [1.3, 3.16], [0.7, 2.96], [0.24, 2.6]];
    g.extrude(beam, 0.5, [0, 0, -0.06], HUSK, { bevel: 0.1, edgePaint: AK.bone });
    g.extrude(beam, 0.5, [0, 0, -1.28], HUSK, { bevel: 0.1, edgePaint: AK.bone });
    g.box([2.0, 0.24, 0.2], [2.0, 3.36, 0.22], AK.plate, { rot: [0, 0, -14], bevel: 0.05 });
    for (const [x, y] of [[1.0, 3.6], [1.9, 3.42], [2.8, 3.14]] as const) g.s.drum({ radius: 0.2, height: 1.0, at: [x, y, -0.67], rot: [90, 0, 0], seg: 12, paint: AK.iron });
    // 어깨 관절을 받치는 굴대
    g.s.drum({ radius: 0.96, height: 0.6, at: [2.86, 2.5, 0.15], rot: [0, 0, 90], seg: 24, paint: AK.plate, cap: AK.iron, bevel: 0.09 });
  });
  return s;
}

function waist(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.gear([0, 0.0, -0.05], 0.98, 0.3, 0.3, AK.iron, 12, [90, 0, 0], AK.plate);
  for (const [y, z, r] of [[0.34, -0.1, 0.52], [0.84, -0.12, 0.48]] as const) vertebra(new Frame(s, [0, y, z], [6, 0, 0]), r, 0.58, 0.5);
  f.lathe([0, 1.25, 0], [[0, -0.42], [0.34, -0.36], [0.5, -0.12], [0.5, 0.12], [0.34, 0.36], [0, 0.42]], AK.plate, { seg: 20, rot: [0, 0, 90], paints: { 2: AK.edge } });
  twin(s, (g) => g.pipe([[0.5, -0.2, 0.25], [0.86, 0.3, 0.42], [0.8, 0.8, 0.26], [0.42, 1.2, 0.02]], 0.13, AK.shell, AK.edge));
  return s;
}

function hips(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([1.5, 1.3, 1.6], [0, -0.1, -0.1], AK.plate, { cut: post(0.8), bevel: 0.08 });
  f.gear([0, 0.5, -0.05], 1.22, 0.5, 0.3, AK.shell, 14, [90, 0, 0]);
  // 보석을 끼우지 못한 빈 허리 고리
  f.box([1.5, 1.24, 0.5], [0, 0.06, 1.12], AK.shell, { cut: dial(0.76), bevel: 0.08 });
  f.gear([0, 0.06, 1.42], 0.5, 0.34, 0.24, AK.bone, 0);
  f.lathe([0, 0.06, 1.38], [[0.36, 0.02], [0.3, -0.12], [0.2, -0.14], [0.2, -0.3], [0, -0.3]], AK.scorch, { rot: [90, 0, 0], seg: 18 });
  // 가운데 앞치마
  const k = new Frame(s, [0, -0.62, 1.34], [-5, 0, 0]);
  k.box([1.1, 3.0, 0.32], [0, -1.4, 0], HUSK, { top: [1.06, 1], cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.08 });
  k.box([0.78, 2.5, 0.2], [0, -1.34, 0.16], AK.plate, { cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: 0.05 });
  flutes(k, [0, -1.0, 0.28], 0.56, 1.5, AK.bone);
  k.box([1.04, 0.62, 0.2], [0, -2.24, 0.2], AK.shell, { bevel: 0.05 });
  k.fret(0.9, 0.36, [0, -2.24, 0.31], 3, AK.edge, 0.05, 0.04);
  twin(s, (g) => {
    // 골반 날개와 넓적다리 굴대
    g.extrude([[0.2, 0.3], [0.9, 0.62], [2.1, 1.0], [2.28, 0.72], [1.9, 0.52], [0.9, 0.2], [0.6, -0.5], [0.25, -0.6]], 0.36, [0, 0, -0.95], AK.shell, { bevel: 0.08, edgePaint: AK.bone });
    g.box([1.3, 0.34, 1.7], [1.5, 0.76, -0.1], AK.shell, { rot: [0, 0, 6], cut: post(0.84), bevel: 0.06 });
    g.s.drum({ radius: 0.72, height: 0.5, at: [1.02, -0.35, 0], rot: [0, 0, 90], seg: 22, paint: AK.iron, cap: AK.plate });
  });
  return s;
}

/** 허벅지를 따라 들리는 앞치마 판. 두꺼운 판이 세 겹으로 솟는다. */
function skirtFront(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.72, -0.05, 0.36], [-10, 10, 0]);
  f.box([1.42, 2.7, 0.4], [0, -1.3, 0], HUSK, { top: [0.92, 1], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.88]], bevel: 0.09 });
  f.box([1.04, 2.1, 0.24], [0, -1.26, 0.2], AK.plate, { top: [0.94, 1], cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.88]], bevel: 0.06 });
  f.box([0.66, 1.46, 0.22], [0, -1.2, 0.32], HUSK, { cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.88]], bevel: 0.06 });
  f.box([0.3, 0.94, 0.16], [0, -1.12, 0.44], AK.bone, { cut: dial(0.86), bevel: 0.04 });
  f.box([1.5, 0.3, 0.5], [0, -0.1, 0.06], AK.plate, { cut: [[0, 1, 1, 0.8], [1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.06 });
  f.studs([-0.5, -0.1, 0.32], [0.5, -0.1, 0.32], 3, 0.08, AK.edge);
  f.s.drum({ radius: 0.2, height: 1.5, at: f.at([0, 0.1, -0.14]), rot: f.rot([0, 0, 90]), seg: 14, paint: AK.iron });
  return s;
}

/** 옆구리의 창살. 길이가 층진 굵은 살 셋이 허벅지 굴대를 둘러 매달린다. */
function skirtSide(): Sink {
  const s = new Sink();
  for (const [yaw, h] of [[44, 1.7], [90, 2.4], [136, 1.7]] as const) {
    const k = new Frame(s, [0.32, 0.12, 0], [0, yaw, 0]);
    k.box([0.62, h, 0.4], [0, -h / 2, 1.24], HUSK, { rot: [4, 0, 0], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82]], bevel: 0.07 });
    k.box([0.68, 0.24, 0.46], [0, -h + 0.02, 1.16], AK.bone, { rot: [4, 0, 0], cut: [[1, 0, 1, 0.82], [-1, 0, 1, 0.82]], bevel: 0.05 });
    k.box([0.94, 0.4, 0.6], [0, -0.04, 1.26], AK.plate, { cut: [[1, 0, 1, 0.8], [-1, 0, 1, 0.8]], bevel: 0.07 });
  }
  s.drum({ radius: 0.42, height: 1.1, at: [0.9, 0.12, 0], rot: [0, 0, 90], seg: 18, paint: AK.iron });
  return s;
}

/** 꼬리뼈. 마디가 가늘어지며 늘어진다. */
function skirtBack(): Sink {
  const s = new Sink();
  const list = [[0.0, -0.16, 12, 0.42], [-0.58, -0.36, 20, 0.37], [-1.12, -0.6, 26, 0.32], [-1.6, -0.86, 32, 0.27], [-2.02, -1.16, 40, 0.22]] as const;
  for (const [y, z, tilt, r] of list) vertebra(new Frame(s, [0, y, z], [tilt, 0, 0]), r, 0.6, r * 1.1);
  new Frame(s, [0, -2.36, -1.48], [48, 0, 0]).gem([0, -0.18, 0], 0.2, 0.9, AK.edge, [0, 0, 0], 8);
  return s;
}

function upperArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  s.drum({ radius: 0.86, height: 1.1, at: [-0.04, 0, 0], rot: [0, 0, 90], seg: 26, paint: AK.iron, cap: AK.plate, dish: 0.08 });
  f.gear([0.34, 0, 0], 0.9, 0.36, 0.4, AK.plate, 0, [0, 90, 0]);
  // 사람 팔뼈처럼 양 끝이 굵은 한 덩이 굴대
  f.lathe([0, -2.62, 0], [[0.42, 0], [0.66, 0.16], [0.66, 0.5], [0.5, 0.74], [0.4, 1.1], [0.4, 1.36], [0.5, 1.7], [0.74, 1.98], [0.74, 2.3], [0.5, 2.5]], AK.iron, { seg: 20, paints: { 1: AK.shell, 7: AK.shell } });
  tiers(f, [0, -1.2, 0], [[1.0, 0.12, AK.bone], [1.24, 0.36, AK.shell], [1.0, 0.12, AK.bone]], 1);
  // 심장의 관이 팔꿈치까지 이어진다
  vessel(f, [[-0.3, 0.1, 0.78], [-0.1, -0.7, 0.96], [0.0, -1.6, 0.92], [0.0, -2.5, 0.74]], 0.2, 26, 0);
  // 어깨 피스톤이 물리는 고리
  f.box([0.44, 0.4, 0.5], [0.1, -1.42, -0.72], AK.plate, { bevel: 0.06 });
  return s;
}

function foreArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 팔꿈치 톱니와 뒤로 솟은 팔꿈치뼈
  s.drum({ radius: 0.6, height: 1.5, rot: [0, 0, 90], seg: 24, paint: AK.iron, cap: AK.shell, dish: 0.1 });
  for (const [x, teeth] of [[0.52, 10], [-0.52, 0]] as const) f.gear([x, 0, 0], 0.84, 0.5, 0.34, AK.plate, teeth, [0, 90, 0], AK.shell);
  f.extrude([[-0.35, -0.7], [-0.62, -0.5], [-1.15, 0.5], [-1.2, 1.05], [-0.85, 0.7], [-0.3, 0.3], [0.1, -0.5]], 0.44, [0, 0, 0], AK.shell, { rot: [0, -90, 0], bevel: 0.09 });
  // 손목으로 갈수록 벌어지는 창살. 겉판이 없어 속의 굴대가 보인다
  tiers(f, [0, -0.66, 0], [[1.24, 0.14, AK.plate], [1.56, 0.34, HUSK], [1.32, 0.12, AK.bone]], 0.96);
  f.lathe([0, -2.6, 0], [[0.46, 0], [0.46, 0.3], [0.36, 0.36], [0.36, 0.7], [0.48, 0.76], [0.48, 1.0], [0.34, 1.06], [0.34, 1.6]], AK.iron, { seg: 18, paints: { 1: AK.edge, 3: AK.edge, 4: AK.shell, 5: AK.edge } });
  rods(f, 8, [0.62, -1.15], [0.84, -2.5], 0.15, AK.iron, 0.5);
  tiers(f, [0, -2.36, 0], [[1.74, 0.16, AK.plate], [2.14, 0.46, HUSK], [1.9, 0.16, AK.bone], [1.5, 0.24, AK.plate]], 1);
  for (const [x, z, yaw] of [[0, 1, 0], [-1, 0, -90], [0, -1, 180]] as const) new Frame(s, [x * 1.07, -2.75, z * 1.07], [0, yaw, 0]).studs([-0.45, 0, 0], [0.45, 0, 0], 3, 0.1, AK.edge);
  f.pipe([[0, -0.5, 0.74], [0, -1.1, 0.98], [0, -1.8, 1.04], [0, -2.36, 0.92]], 0.15, AK.shell, AK.edge);
  return s;
}

/** 자루를 쥔 손. 자루는 [0, -0.9, 0]을 z로 지나간다. */
function hand(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, -0.16, 0], [[0.3, -0.2], [0.44, -0.14], [0.44, 0.1], [0.3, 0.18]], AK.iron, { seg: 18, paints: { 1: AK.bone } });
  f.box([0.62, 1.06, 1.34], [0.62, -0.78, 0], HUSK, { rot: [0, 0, 4], cut: [[1, 0, 1, 0.8], [1, 0, -1, 0.8], [1, -1, 0, 0.82], [1, 1, 0, 0.86]], bevel: 0.07 });
  f.box([0.2, 0.66, 0.9], [0.95, -0.74, 0], AK.plate, { rot: [0, 0, 4], cut: [[0, 1, 1, 0.8], [0, 1, -1, 0.8], [0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05 });
  f.box([0.9, 0.3, 1.1], [0.3, -0.36, 0], AK.plate, { bevel: 0.05 });
  for (let i = 0; i < 4; i++) {
    const z = 0.5 - i * 0.335;
    f.box([0.5, 0.36, 0.29], [0.44, -1.36, z], AK.bone, { rot: [0, 0, -18], bevel: 0.06 });
    f.box([0.62, 0.3, 0.27], [-0.04, -1.42, z], AK.shell, { rot: [0, 0, 6], bevel: 0.05 });
    f.box([0.28, 0.56, 0.27], [-0.44, -1.14, z], AK.shell, { rot: [0, 0, -10], bevel: 0.05 });
    f.box([0.24, 0.42, 0.23], [-0.4, -0.72, z], AK.iron, { rot: [0, 0, 24], top: [0.5, 0.7], bevel: 0.04 });
  }
  f.box([0.62, 0.32, 0.32], [0.06, -0.46, 0.76], AK.shell, { rot: [0, 0, 14], bevel: 0.05 });
  f.box([0.28, 0.6, 0.28], [-0.32, -0.76, 0.78], AK.bone, { rot: [0, 0, -12], top: [1, 0.9], bevel: 0.05 });
  return s;
}

/** 어깨. 이 빠진 큰 톱니바퀴 위로 팔각 판이 층층이 솟았다. */
function pauldron(): Sink {
  const s = new Sink();
  const f = new Frame(s, [1.2, 0.3, 0], [-30, 90, 0]);
  f.gear([0, 0, -0.02], 1.8, 0.7, 0.84, AK.plate, 0);
  // 뒤쪽 아래의 이 넷은 끝내 끼우지 못했다
  const [n, r] = [16, 1.8];
  for (let i = 0; i < n; i++) {
    if (i >= 7 && i <= 10) continue;
    const k = new Frame(s, f.at([0, 0, -0.02]), f.rot([0, 0, (-i * 360) / n]));
    k.box([0.42, 0.52, 0.7], [0, r + 0.12, 0], AK.shell, { top: [0.72, 0.86], bevel: 0.06 });
  }
  // 계단 신전 같은 판 셋. 단마다 넓은 면을 비워 두고 바깥 단에만 못을 박는다
  f.gear([0, 0, 0.44], 1.72, 1.2, 0.18, AK.bone, 0);
  for (const [w, z, h, paint] of [[3.0, 0.62, 0.5, HUSK], [2.06, 0.94, 0.42, HUSK], [1.16, 1.22, 0.36, AK.plate]] as const) f.box([w, w, h], [0, 0, z], paint, { cut: dial(0.72), bevel: 0.1 });
  f.box([0.62, 0.62, 0.3], [0, 0, 1.42], AK.bone, { cut: dial(0.72), bevel: 0.07 });
  for (let i = 0; i < 4; i++) new Frame(s, f.at([0, 0, 0]), f.rot([0, 0, i * 90 + 45])).stud([0, 1.26, 0.87], 0.13, AK.edge);
  // 안쪽을 막은 통과 굴대
  f.lathe([0, 0, -1.1], [[0, 0], [0.5, 0], [0.5, 0.5], [1.3, 0.62], [1.3, 0.8]], AK.iron, { rot: [90, 0, 0], seg: 22, paints: { 2: AK.plate, 3: AK.bone } });
  return s;
}

function thigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  s.drum({ radius: 0.86, height: 1.15, at: [0.1, 0, 0], rot: [0, 0, 90], seg: 26, paint: AK.iron, cap: AK.plate, dish: 0.08 });
  f.gear([0.66, 0, 0], 0.86, 0.4, 0.34, AK.plate, 10, [0, 90, 0], AK.shell);
  // 신전 기둥. 골이 팬 몸에 머리와 받침만 층졌다
  f.lathe([0, -3.0, 0], [[0.52, 0], [0.52, 2.6]], AK.iron, { seg: 18 });
  rods(f, 10, [0.6, -0.9], [0.6, -2.4], 0.17, AK.iron, 0.5);
  tiers(f, [0, -0.62, 0], [[1.4, 0.14, AK.bone], [1.74, 0.36, AK.shell], [1.44, 0.16, AK.plate]], 0.96);
  tiers(f, [0, -2.12, 0], [[1.44, 0.16, AK.plate], [1.74, 0.4, AK.shell], [1.4, 0.14, AK.bone]], 0.96);
  return s;
}

/** 층층이 벌어지는 정강이. 아래로 갈수록 넓은 탑의 받침이다. */
function shin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  s.drum({ radius: 0.78, height: 1.5, rot: [0, 0, 90], seg: 26, paint: AK.iron, cap: AK.plate, dish: 0.12 });
  for (const x of [0.7, -0.7]) f.gear([x, 0, 0], 0.9, 0.5, 0.36, AK.plate, 12, [0, 90, 0], AK.shell);
  // 무릎받이
  const k = new Frame(s, [0, 0.16, 0.94], [-8, 0, 0]);
  k.box([1.2, 1.5, 0.5], [0, 0, 0], HUSK, { cut: dial(0.76), bevel: 0.1 });
  k.box([0.84, 1.1, 0.24], [0, 0, 0.26], AK.plate, { cut: dial(0.76), bevel: 0.06 });
  k.box([0.48, 0.7, 0.24], [0, 0, 0.38], AK.bone, { cut: dial(0.76), bevel: 0.06 });
  // 세 층의 겉판
  for (const [y, h, w, top] of [[-1.28, 0.95, 1.86, 0.84], [-2.1, 1.0, 2.36, 0.86], [-3.0, 1.0, 2.86, 0.88]] as const) {
    f.box([w, h, w * 1.04], [0, y, -0.04], HUSK, { top: [top, top], cut: post(0.8), bevel: 0.1 });
    f.box([w * 0.94, 0.14, w * 0.98], [0, y - h / 2 + 0.02, -0.04], AK.edge, { cut: post(0.8), bevel: 0.03 });
  }
  f.box([3.0, 0.3, 3.1], [0, -3.62, -0.04], AK.bone, { cut: post(0.8), bevel: 0.07 });
  // 앞의 곧은 기둥 장식
  const p = new Frame(s, [0, -2.2, 1.2], [-13, 0, 0]);
  p.box([0.86, 2.5, 0.42], [0, 0, 0], AK.plate, { cut: [[1, 1, 0, 0.88], [-1, 1, 0, 0.88]], bevel: 0.07 });
  flutes(p, [0, 0.02, 0.24], 0.66, 2.0, AK.bone);
  twin(s, (g) => {
    g.studs([0.74, -3.62, 1.52], [1.0, -3.62, 1.36], 1, 0.12, AK.edge);
    // 뒤에 드러난 굴대와 배기구
    g.lathe([0.42, -3.5, -1.42], [[0.2, 0], [0.2, 1.5], [0.26, 1.54], [0.26, 1.8], [0.14, 1.84], [0.14, 2.5]], AK.iron, { seg: 14, rot: [9, 0, 0], paints: { 2: AK.edge } });
  });
  return s;
}

/** 신상의 발. 층진 받침 위에 네모난 발가락 셋이 돌덩이처럼 놓인다. */
function foot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  s.drum({ radius: 0.56, height: 1.5, rot: [0, 0, 90], seg: 20, paint: AK.iron, cap: AK.edge, dish: 0.06 });
  f.box([1.7, 0.44, 1.9], [0, -0.32, 0], AK.plate, { top: [0.8, 0.8], cut: post(0.82), bevel: 0.07 });
  f.box([2.3, 0.34, 2.7], [0, -0.6, 0.02], HUSK, { top: [0.92, 0.92], cut: post(0.82), bevel: 0.08 });
  f.box([2.8, 0.36, 3.2], [0, -0.9, 0.0], AK.plate, { top: [0.96, 0.96], cut: post(0.82), bevel: 0.08 });
  for (const [x, z] of [[-0.94, 1.46], [0, 1.78], [0.94, 1.46]] as const) {
    f.box([0.88, 0.62, 1.5], [x, -0.77, z], HUSK, { top: [0.88, 0.84], shift: [0, -0.1], cut: [[0, 1, 1, 0.84]], bevel: 0.1 });
    f.box([0.56, 0.3, 1.0], [x, -0.42, z - 0.12], AK.plate, { top: [0.84, 0.8], bevel: 0.06 });
    f.box([0.92, 0.2, 0.3], [x, -0.96, z + 0.66], AK.bone, { cut: [[0, 1, 1, 0.82]], bevel: 0.05 });
  }
  return s;
}

/** 등의 화로 둘. 거꾸로 선 계단 탑이고, 굴뚝이 그 위에 선다. 사이로 등뼈와 빈 가슴이 보인다. */
function pack(): Sink {
  const s = new Sink();
  twin(s, (g) => {
    g.box([1.5, 0.42, 0.62], [0.8, 0.94, -0.24], AK.iron, { bevel: 0.07 });
    const at: Vec3 = [1.86, 1.2, -0.96];
    tiers(g, at, [[2.0, 0.34, HUSK], [1.7, 0.86, HUSK], [1.78, 0.14, AK.bone], [1.36, 0.5, AK.plate], [1.0, 0.36, HUSK]]);
    // 화구. 세로 살 사이로 불빛이 샌다
    const k = new Frame(g.s, [at[0], 0.42, at[2] - 0.86], [0, 180, 0]);
    k.box([0.92, 0.94, 0.24], [0, 0, 0], AK.plate, { cut: [[1, 1, 0, 0.76], [-1, 1, 0, 0.76]], bevel: 0.06 });
    k.box([0.6, 0.66, 0.1], [0, -0.03, 0.1], AK.ember, { cut: [[1, 1, 0, 0.76], [-1, 1, 0, 0.76]], bevel: 0.02 });
    for (const x of [-0.21, 0, 0.21]) k.box([0.12, 0.8, 0.16], [x, -0.03, 0.14], AK.bone, { bevel: 0.03 });
    // 아래로 뿜는 네모난 입
    g.box([0.9, 0.4, 0.9], [at[0], -1.12, at[2]], AK.bone, { top: [0.76, 0.76], cut: post(0.8), bevel: 0.06, faces: [{ dir: [0, -1, 0], inset: 0.12, depth: 0.24, paint: AK.scorch, then: { inset: 0.05, depth: 0.03, paint: AK.ember } }] });
  });
  return s;
}

/** 짓다 만 굴뚝. 층층이 물러나는 탑이고, 꼭대기 층은 기둥만 섰다. 연기는 [0.24, 4.6, -0.66]에서 난다. */
function stack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([1.86, 0.5, 1.7], [0.46, 0.16, -0.5], AK.plate, { cut: post(0.8), bevel: 0.09 });
  f.box([1.66, 0.24, 1.5], [0.46, 0.5, -0.5], AK.bone, { cut: post(0.8), bevel: 0.06 });
  // 아래 두 층은 막힌 몸이다. 네 면의 살이 키를 달리해 층을 넘는다
  const [x, z] = [0.24, -0.66];
  f.box([1.34, 1.9, 1.34], [x, 1.52, z], HUSK, { top: [0.88, 0.88], cut: post(0.78), bevel: 0.08 });
  f.box([1.02, 1.1, 1.02], [x, 2.98, z], HUSK, { top: [0.92, 0.92], cut: post(0.78), bevel: 0.07 });
  for (const yaw of [0, 90, 180, 270]) {
    const k = new Frame(s, [x, 0, z], [0, yaw, 0]);
    k.box([0.36, 2.3, 0.26], [0, 1.7, 0.6], AK.plate, { rot: [-2.4, 0, 0], cut: [[0, 1, 1, 0.94]], bevel: 0.05 });
    k.box([0.16, 2.9, 0.24], [0, 2.02, 0.66], AK.bone, { rot: [-3.6, 0, 0], cut: [[0, 1, 1, 0.95]], bevel: 0.04 });
  }
  f.box([1.12, 0.18, 1.12], [x, 3.56, z], AK.bone, { cut: post(0.78), bevel: 0.05 });
  // 기둥만 선 꼭대기. 살 사이로 속의 불길이 비친다
  for (let i = 0; i < 8; i++) {
    const k = new Frame(s, [x, 4.02, z], [0, i * 45, 0]);
    k.box([0.17, 0.84, 0.17], [0, 0, i % 2 ? 0.46 : 0.42], i % 2 ? HUSK : AK.bone, { bevel: 0.03 });
  }
  f.lathe([x, 3.62, z], [[0.3, 0], [0.3, 0.5], [0, 0.56]], AK.ember, { seg: 8 });
  f.gear([x, 4.5, z], 0.56, 0.34, 0.24, AK.plate, 8, [90, 0, 0], AK.shell);
  // 곁에 선 낮은 굴뚝. 유도탄이 이 입에서 나간다
  f.box([0.8, 2.1, 0.8], [0.86, 1.62, -0.06], HUSK, { top: [0.86, 0.86], cut: post(0.78), bevel: 0.07 });
  f.box([0.86, 0.16, 0.86], [0.86, 2.72, -0.06], AK.bone, { cut: post(0.78), bevel: 0.04 });
  f.box([0.62, 0.78, 0.62], [0.86, 3.16, -0.06], HUSK, { top: [1.34, 1.34], cut: post(0.78), bevel: 0.05, faces: [{ dir: [0, 1, 0], inset: 0.12, depth: 0.4, paint: AK.scorch, then: { inset: 0.05, depth: 0.05, paint: AK.ember } }] });
  return s;
}

/** 묵언의 쇠망치. 손잡이가 원점, 머리는 +y 끝에 달리고 때리는 면이 +z다. */
export const MAUL = { tip: 11.6, base: 6.6, radius: 1.9, offGrip: -2.4 } as const;
export const FOE_RIG: RigSpec = { offGrip: MAUL.offGrip, wing: [18, 9], fore: 0, tail: [20, 10] };

/** 깨진 원판의 조각. 양 끝이 [안쪽, 가운데, 바깥]에서 저마다 다른 각도로 부러졌다. 겉이 +z다. */
function shard(f: Frame, z: number, [r0, r1]: readonly [number, number], from: Vec3, to: Vec3, high: number, paint: Paint): void {
  const at = (a: number, r: number): [number, number] => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];
  const run = (a: number, b: number, r: number): [number, number][] => {
    const n = Math.max(1, Math.round(Math.abs(b - a) / 20));
    return Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n, r));
  };
  const mid = (r0 + r1) / 2;
  f.extrude([...run(from[2], to[2], r1), at(to[1], mid), ...run(to[0], from[0], r0), at(from[1], mid)], high, [0, 0, z], paint, { bevel: 0.045 });
}

export function foeMaul(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 자루. 쥐는 두 곳은 가늘고 줄이 감겼고, 나머지는 층진 고리로 두껍다
  f.lathe([0, 0, 0], [[0, -4.8], [0.27, -4.8], [0.27, 7.4], [0, 7.4]], AK.iron, { seg: 14 });
  for (const y0 of [-0.86, -3.26]) for (let i = 0; i < 7; i++) f.lathe([0, y0 + i * 0.245, 0], [[0.26, 0], [0.315, 0.04], [0.315, 0.12], [0.26, 0.16]], AK.scorch, { seg: 10 });
  const ring = (y: number, r: number, h: number, paint: Paint): void => void f.box([r * 2, h, r * 2], [0, y, 0], paint, { cut: post(0.74), bevel: Math.min(0.06, h * 0.25) });
  for (const y of [-1.3, 1.1, 3.4]) {
    ring(y, 0.42, 0.5, AK.shell);
    ring(y, 0.52, 0.2, AK.bone);
  }
  ring(-3.9, 0.46, 0.22, AK.bone);
  // 네 면에 곧은 띠를 새긴 자루의 두꺼운 마디
  for (const [y, h] of [[2.25, 1.7], [4.55, 1.9]] as const) {
    ring(y, 0.36, h, HUSK);
    for (let k = 0; k < 4; k++) new Frame(s, [0, y, 0], [0, k * 90, 0]).box([0.16, h * 0.78, 0.12], [0, 0, 0.34], AK.bone, { bevel: 0.03 });
  }
  // 자루 끝의 추
  ring(-4.7, 0.42, 0.3, AK.shell);
  f.gem([0, -5.05, 0], 0.4, 0.9, AK.bone, [0, 0, 0], 8);
  // 머리를 문 목. 층이 넓어지며 머리로 이어지고, 자루 끝은 머리를 꿰뚫어 쐐기로 박혔다
  ring(5.75, 0.54, 0.36, AK.bone);
  f.box([0.96, 0.7, 1.04], [0, 6.25, 0], AK.plate, { top: [1.2, 1.2], cut: post(0.78), bevel: 0.07 });
  f.box([1.24, 1.36, 1.24], [0, 7.26, 0], HUSK, { top: [1.24, 1.1], cut: post(0.78), bevel: 0.09 });
  ring(10.86, 0.56, 0.5, AK.shell);
  ring(11.18, 0.38, 0.4, AK.bone);
  // 층진 팔각 머리. 축이 z다. 앞은 층층이 벌어지고 뒤는 층층이 좁아진다
  const h = new Frame(s, [0, 9.2, 0]);
  const slab = (w: number, z: number, d: number, paint: Paint): void => void h.box([w, w, d], [0, 0, z], paint, { cut: dial(0.72), bevel: Math.min(0.1, d * 0.3) });
  slab(3.3, 0.86, 0.36, AK.plate);
  slab(3.6, 1.1, 0.2, AK.bone);
  slab(3.88, 1.53, 0.8, HUSK);
  slab(3.2, -0.98, 0.5, HUSK);
  slab(2.5, -1.34, 0.34, AK.plate);
  slab(1.86, -1.58, 0.28, HUSK);
  // 허리는 비었다. 굵은 살 사이로 속의 불이 비친다
  h.lathe([0, 0, 0], [[0.96, -0.8], [0.96, -0.3], [0.9, -0.28], [0.9, 0.24], [0.96, 0.26], [0.96, 0.74]], AK.scorch, { rot: [90, 0, 0], seg: 16, paints: { 2: AK.ember } });
  for (let i = 0; i < 8; i++) if (i !== 4) new Frame(s, [0, 9.2, 0], [0, 0, i * 45]).box([0.62, 0.42, 1.6], [0, 1.24, -0.03], i % 2 ? AK.shell : HUSK, { cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]], bevel: 0.08 });
  // 때리는 면. 겹친 고리가 한 번 크게 쪼개졌고, 그 틈으로 불이 보인다
  h.lathe([0, 0, 1.86], [[1.62, 0], [1.62, 0.1], [0, 0.1]], AK.ember, { rot: [90, 0, 0], seg: 20 });
  h.gear([0, 0, 1.98], 1.84, 1.5, 0.46, AK.bone, 0);
  const outer: readonly (readonly [Vec3, Vec3])[] = [[[42, 36, 44], [98, 101, 96]], [[100, 103, 98], [163, 158, 166]], [[165, 160, 168], [207, 214, 204]], [[223, 226, 219], [296, 291, 294]], [[298, 293, 296], [388, 384, 392]]];
  const inner: readonly (readonly [Vec3, Vec3])[] = [[[62, 54, 47], [146, 150, 142]], [[148, 152, 144], [200, 204, 210]], [[232, 224, 226], [318, 312, 322]], [[320, 314, 324], [398, 402, 394]]];
  for (const [i, [a, b]] of outer.entries()) shard(h, 2.02 - (i % 2) * 0.05, [1.02, 1.49], a, b, 0.4, HUSK);
  for (const [i, [a, b]] of inner.entries()) shard(h, 2.1 - (i % 2) * 0.06, [0.5, 0.99], a, b, 0.5, i === 1 ? AK.shell : AK.bone);
  h.box([0.86, 0.86, 0.6], [0, 0, 2.18], HUSK, { cut: dial(0.72), bevel: 0.09 });
  h.box([0.46, 0.46, 0.4], [0, 0, 2.38], AK.bone, { cut: dial(0.72), bevel: 0.06 });
  // 뒤의 짧은 배기 관. 휘두를 때 불을 뿜는다
  for (const y of [-0.62, 0.62]) flue(h, [0, y, -1.35], 0.42, 0.95, [-90, 0, 0]);
  return s;
}

export function foeParts(): PartSet {
  const pairs: readonly [string, Sink][] = [
    ['arm', upperArm()], ['fore', foreArm()], ['hand', hand()], ['pauldron', pauldron()], ['thigh', thigh()], ['shin', shin()], ['foot', foot()],
    ['skirtF', skirtFront()], ['skirtS', skirtSide()], ['wing', stack()],
  ];
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {
    head: head().toGeometry(), chest: chest().toGeometry(), core: heart().toGeometry(), waist: waist().toGeometry(), hips: hips().toGeometry(), pack: pack().toGeometry(), skirtB: skirtBack().toGeometry(),
  };
  for (const [name, sink] of pairs) {
    out[`${name}L`] = sink.toGeometry();
    out[`${name}R`] = sink.mirrored().toGeometry();
  }
  return out as PartSet;
}
