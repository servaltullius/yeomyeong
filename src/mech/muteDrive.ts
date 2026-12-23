// 묵언 계열의 추진기 「그을린 분사통」과 화로 「붉은 가마」. 아궁이에 불을 때서 그 힘으로 미는 화덕이다.
// 그을린 청동은 묵언의 몸에서 뜯어 온 것이고, 새 황동은 여명의 몸에 붙들어 맨 자리에만 있다.
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, BR, DEG, Frame } from './brass';
import { CORE } from './hero';
import { FOE } from './paints';

type Point = readonly [number, number];
type Cut = readonly [number, number, number, number];

/** 세로 모서리 넷을 깎아 위에서 보면 팔각이 되게 한다. */
const post = (t = 0.78): Cut[] => [[1, 0, 1, t], [-1, 0, 1, t], [1, 0, -1, t], [-1, 0, -1, t]];
/** 앞뒤로 누운 팔각. */
const dial = (t = 0.72): Cut[] => [[1, 1, 0, t], [-1, 1, 0, t], [1, -1, 0, t], [-1, -1, 0, t]];

/** 창살 뒤의 불. 바탕을 어두운 쇠로 두고 스스로 타게 해서, 해를 정면으로 받아도 붉은 기가 바래지 않는다. 깊은 데일수록 뜨겁다. */
const LIT: Paint = { color: 0x30100a, metal: 1, rough: 0.9, glow: 2.5 };
const EMBER: Paint = { color: 0x3c0703, metal: 1, rough: 0.9, glow: 7 };
const FIRE: Paint = { ...EMBER, glow: 17 };
const FLARE: Paint = { ...EMBER, color: 0x440903, glow: 21 };
const BLAZE: Paint = { ...EMBER, color: 0x4a0b03, glow: 23 };

/** 네모난 덧쇠를 받치고 박은 굵은 못. 겉이 +z를 본다. */
function spike(f: Frame, at: Vec3, r = 0.13, rot: Vec3 = [0, 0, 0]): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  g.lathe([0, 0, 0], [[r * 1.5, -0.03], [r * 1.5, r * 0.34], [r, r * 0.42], [r, r * 1.05], [r * 0.6, r * 1.4], [0, r * 1.45]], BR.gold, { rot: [90, 0, 0], seg: 6, paints: { 0: BR.bronze, 1: BR.bronze } });
}

/** 타는 숯 한 덩이. 밑은 벌겋고 위는 재가 앉아 검다. */
const coal = (f: Frame, at: Vec3, r: number, turn: number): void => void f.lathe(at, [[0, -r * 0.7], [r * 0.8, -r * 0.45], [r, r * 0.05], [r * 0.66, r * 0.5], [0, r * 0.66]], AK.scorch, { rot: [(turn % 3) * 9 - 9, turn, (turn % 4) * 7 - 10], seg: 6, paints: { 0: BLAZE, 1: BLAZE, 2: LIT } });

/** 위가 둥근 문의 외곽선. 바닥이 y=0이고, r은 반너비이자 홍예의 반지름이다. */
const arch = (r: number, straight: number): Point[] => [[-r, 0], ...Array.from({ length: 9 }, (_, i): Point => {
  const a = (i / 8 - 0.5) * Math.PI;
  return [Math.sin(a) * r, straight + Math.cos(a) * r];
}), [r, 0]];

// ---- 추진기 ----

/** 불꽃이 나가는 자리와 기울기. 계열이 달라도 같다. */
const mouth = (s: Sink, side: 1 | -1): Frame => new Frame(s, [0.72 * side, -1.24, -0.98], [26, 0, 0]);

/** 분사통 하나. 불꽃이 나가는 자리가 원점이고 입이 -y를 본다. 멍에에서 나와 아래로 갈수록 내쌓은 팔각 통이다. */
function pot(s: Sink, side: 1 | -1): void {
  const j = mouth(s, side);
  j.box([1.0, 0.6, 0.9], [0, 1.22, -0.04], AK.plate, { cut: post(0.74), bevel: 0.05, omit: [0, 1, 0] });
  for (const [y, w] of [[0.72, 1.2], [0.2, 1.34]] as const) {
    j.box([w, 0.5, w], [0, y, 0], AK.shell, { top: [0.88, 0.88], cut: post(0.74), bevel: 0.07 });
    j.box([w * 1.03, 0.12, w * 1.03], [0, y - 0.24, 0], AK.bone, { cut: post(0.74), bevel: 0.035 });
  }
  j.box([1.4, 0.56, 1.4], [0, -0.35, 0], AK.shell, { top: [0.93, 0.93], cut: post(0.74), bevel: 0.06, omit: [0, -1, 0] });
  // 두꺼운 입술. 목구멍은 층층이 좁아지고, 안으로 들수록 벌겋게 달았다
  j.box([1.42, 0.22, 1.42], [0, -0.69, 0], AK.bone, {
    cut: post(0.74), bevel: 0.05,
    faces: [{ dir: [0, -1, 0], inset: 0.1, depth: 0.26, paint: AK.scorch, then: { inset: 0.09, depth: 0.22, paint: AK.plate, then: { inset: 0.09, depth: 0.16, paint: LIT, then: { inset: 0.03, depth: 0.03, paint: BLAZE } } } }],
  });
  // 목구멍 한가운데의 불막이 마개. 불길을 벽으로 밀어 고르게 하고, 살 넷이 붙든다
  j.lathe([0, 0, 0], [[0, -0.52], [0.12, -0.48], [0.26, -0.3], [0.26, -0.2], [0.17, -0.12], [0.17, 0]], AK.iron, { rot: [0, 22.5, 0], seg: 8, paints: { 1: AK.bone, 2: AK.bone } });
  for (const a of [45, 135, 225, 315]) new Frame(s, j.at([0, 0, 0]), j.rot([0, a, 0])).box([0.1, 0.2, 0.4], [0, -0.3, 0.38], AK.iron, { bevel: 0 });
  // 층을 넘어 입술까지 내려온 버팀벽. 달아서 벌어지는 통을 밖에서 받친다
  for (const a of [180, 225 * side]) new Frame(s, j.at([0, 0, 0]), j.rot([0, a, 0])).extrude([[0.4, 0.74], [0.57, 0.74], [0.65, 0.5], [0.82, -0.44], [0.82, -0.62], [0.4, -0.62]], 0.24, [0, 0, 0], AK.bone, { rot: [0, -90, 0], bevel: 0.04 });
}

/** 등에 진 화덕. 가운데는 아궁이가 뒤로 불거진 좁은 탑이고, 어깨의 멍에가 양쪽 분사통을 물었다. */
function hearth(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([2.2, 1.9, 0.44], [0, -0.05, -0.24], AK.scorch, { cut: post(0.84), bevel: 0.05 });
  // 멍에. 탑의 열기를 양쪽 통으로 나눈다
  f.box([2.8, 0.62, 1.5], [0, 0.46, -1.04], AK.shell, { top: [0.74, 0.8], cut: post(0.82), bevel: 0.09 });
  // 멍에를 등에 붙들어 맨 새 황동 띠
  f.box([2.9, 0.26, 1.58], [0, 0.2, -1.04], BR.brass, { cut: post(0.82), bevel: 0.05 });
  for (const k of [-1, 1]) {
    spike(f, [k * 0.98, 0.2, -1.83], 0.12, [0, 180, 0]);
    spike(f, [k * 1.45, 0.2, -1.05], 0.12, [0, k * 90, 0]);
  }
  // 탑. 지붕이 연통 쪽으로 비탈져 오르고, 아궁이의 연기가 그 밑을 탄다
  f.box([1.18, 1.5, 1.6], [0, -0.04, -1.5], AK.shell, { cut: [[1, 0, -1, 0.88], [-1, 0, -1, 0.88]], bevel: 0.07 });
  f.box([1.16, 0.56, 1.76], [0, 0.94, -1.46], AK.plate, { top: [0.86, 0.5], shift: [0, 0.34], bevel: 0.06 });
  f.box([1.5, 0.42, 1.16], [0, 0.9, -0.98], AK.shell, { top: [0.9, 0.9], cut: post(0.8), bevel: 0.08 });
  // 연통. 곧은 살이 몸통을 붙들고, 입은 위로 벌어졌다
  const c = new Frame(s, [0, 1.06, -0.92]);
  c.box([1.0, 0.8, 0.94], [0, 0.4, 0], AK.shell, { top: [0.84, 0.84], cut: post(0.76), bevel: 0.07 });
  for (const a of [180, 90, 270]) new Frame(s, c.at([0, 0, 0]), [0, a, 0]).box([0.22, 0.86, 0.2], [0, 0.4, a === 180 ? 0.46 : 0.49], AK.bone, { rot: [-5, 0, 0], cut: [[0, 1, 1, 0.92]], bevel: 0.04 });
  c.box([0.98, 0.14, 0.94], [0, 0.82, 0], AK.bone, { cut: post(0.76), bevel: 0.04 });
  c.box([0.8, 0.3, 0.78], [0, 0.98, 0], AK.shell, { top: [1.24, 1.24], cut: post(0.76), bevel: 0.05, faces: [{ dir: [0, 1, 0], inset: 0.12, depth: 0.36, paint: AK.scorch }] });
  // 아궁이. 네 귀를 깎은 두꺼운 틀이 겹으로 물러나고, 이맛돌이 그 위로 나와 불빛을 가린다
  const d = new Frame(s, [0, -0.6, -2.4], [0, 180, 0]);
  const gate = (w: number, h: number): Point[] => [[-w, 0], [-w, h - w * 0.62], [-w * 0.42, h], [w * 0.42, h], [w, h - w * 0.62], [w, 0]];
  d.extrude([...gate(0.6, 1.4), ...[...gate(0.42, 1.22)].reverse()], 0.6, [0, 0, 0], AK.shell, { bevel: 0.05, edgePaint: AK.bone });
  s.extrude({ outline: [...gate(0.44, 1.24), ...[...gate(0.28, 1.06)].reverse()], thick: (x, y) => (Math.abs(x) > 0.36 || y > 1.15 ? 0.44 : 0.14), at: d.at([0, 0, -0.12]), rot: d.rot(), paint: EMBER, bevel: 0 });
  d.extrude(gate(0.3, 1.08), 0.1, [0, 0, -0.11], FIRE, { bevel: 0 });
  for (const [x, r, t] of [[-0.2, 0.2, 10], [0.08, 0.24, 50], [0.28, 0.18, 95]] as const) coal(d, [x, 0.16, 0.06], r, t);
  for (const x of [-0.14, 0.14]) d.box([0.13, 1.24, 0.15], [x, 0.6, 0.17], AK.bone, { bevel: 0.025 });
  d.box([0.94, 0.26, 0.72], [0, 1.34, 0.03], AK.bone, { top: [0.84, 0.9], cut: [[1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.05 });
  // 아궁이의 무게를 받는 턱과, 두 통 사이로 재를 흘리는 재받이
  for (const [w, y, z, paint] of [[1.24, -0.68, -2.3, AK.bone], [1.02, -0.86, -2.16, AK.shell], [0.8, -1.03, -2.02, AK.plate]] as const) f.box([w, 0.2, 0.84], [0, y, z], paint, { cut: [[1, 0, -1, 0.86], [-1, 0, -1, 0.86]], bevel: 0.05 });
  f.box([0.74, 0.66, 0.8], [0, -1.0, -1.5], AK.plate, { top: [1.36, 1.2], bevel: 0.06 });
  for (const side of [1, -1] as const) {
    pot(s, side);
    // 덮개의 굴대를 받치는 귀
    f.box([0.3, 0.52, 0.56], [1.3 * side, -0.48, -0.6], AK.plate, { cut: dial(0.8), bevel: 0.05 });
  }
  return s;
}

/** 선 자세에서 꼬리뼈가 가 있는 자리와 각도(등짐 기준). 덮개는 등짐의 좌표로 그려 이 자리에 맞춰 옮긴다. */
const REST = new Frame(new Sink(), [0.85, -0.5, -0.6], [24, 0, 22]);
/** 분사통을 바깥에서 감싼 불막이 덮개. 세 폭을 띠로 엮어 굴대에 걸었고, 불을 뿜을 때 벌어져 곁바람을 들인다. */
function shroud(): Sink {
  const s = new Sink();
  const p = new Frame(s, REST.back([0, 0, 0]), REST.undo([0, 0, 0]));
  // 통에 꽂힌 굴대
  p.lathe([0.85, -0.5, -0.6], [[0, 0], [0.17, 0], [0.17, 1.02], [0.11, 1.07], [0, 1.07]], AK.iron, { rot: [0, 0, -90], seg: 10 });
  const j = mouth(new Sink(), 1);
  const q = new Frame(s, p.at(j.at([0, 0, 0])), p.rot(j.rot()));
  const flare = 24;
  // 굴대에서 내려와 가운데 폭을 문 팔
  new Frame(s, q.at([0, 0, 0]), q.rot([0, 90, 0])).box([0.42, 1.24, 0.22], [0, 0.48, 0.98], AK.bone, { rot: [-4, 0, 0], cut: [[1, 1, 0, 0.86], [-1, 1, 0, 0.86]], bevel: 0.05 });
  // 폭마다 통을 감싸다가 입술 아래에서 처마처럼 벌어진다. [보는 쪽, 위 끝, 벌어진 길이]. 끝이 층지게 어긋난다
  const half = Math.tan(22.5 * DEG);
  for (const [a, top, long] of [[45, 0.24, 0.86], [90, 0.24, 1.16], [135, -0.22, 1.0]] as const) {
    const k = new Frame(s, q.at([0, 0, 0]), q.rot([0, a, 0]));
    k.box([1.02 * 2 * half, top + 0.52, 0.14], [0, (top - 0.52) / 2, 0.97], AK.plate, { rot: [-4, 0, 0], top: [0.94, 1], bevel: 0.035 });
    const g = new Frame(s, k.at([0, -0.5, 0.99]), k.rot([-flare, 0, 0]));
    const [w0, w1] = [1.06 * half, (1.06 + long * Math.sin(flare * DEG)) * half - 0.01];
    g.extrude([[-w0, 0.06], [-w1, -long + 0.22], [-w1 * 0.5, -long], [w1 * 0.5, -long], [w1, -long + 0.22], [w0, 0.06]], 0.17, [0, 0, 0], AK.shell, { bevel: 0.045, edgePaint: AK.bone });
    g.box([w0 * 1.24, long * 0.56, 0.14], [0, -long * 0.52, 0.07], FOE.rust, { top: [0.8, 1], cut: dial(0.84), bevel: 0.04 });
    // 세 폭을 엮은 띠
    k.box([1.14 * 2 * half, 0.2, 0.22], [0, -0.46, 1.01], AK.bone, { bevel: 0.045 });
  }
  return s;
}

/** 그을린 분사통. */
export const muteJets = (): { pack: Sink; tailL: Sink } => ({ pack: hearth(), tailL: shroud() });

// ---- 화로 ----

/** 붉은 가마. 여명의 보석이 있던 자리에 아궁이가 들어앉았고, 배부른 창살 뒤에서 붉은 불이 탄다. */
export function muteCore(): { core: Sink } {
  const s = new Sink();
  const f = new Frame(s, CORE.at, CORE.lean);
  const [half, ring, spring, base] = [0.74, 1.22, -0.13, -0.95];
  // 앞은 줄마다 물러나며 쌓아 올려 수염 밑으로 들어간다. 문턱이 가장 나와 있다
  const slope = 20;
  const front = (y: number): number => 0.62 - (y - base) * Math.tan(slope * DEG);
  f.box([2.6, 2.6, 0.19], [0, 0, -0.145], AK.plate, { cut: dial(0.74), bevel: 0.05 });
  // 문설주. 가슴의 관이 여기에 꽂힌다
  const row = (spring - base) / 3;
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
    const y = base + row * (i + 0.5);
    const [d, w] = [front(y) + 0.24, [0.49, 0.57, 0.52][i]!];
    f.box([w, row * 0.97, d], [k * (half + w / 2), y, d / 2 - 0.2], AK.plate, { cut: i ? [[k, 0, 1, 0.88]] : [[k, -1, 0, 0.8], [k, 0, 1, 0.88]], bevel: 0.05 });
  }
  // 홍예. 쐐기꼴 토막 일곱을 맞물려 쌓았다. 낯이 조금씩 숙어 있어 그을음이 고인다
  for (let i = -3; i <= 3; i++) {
    const a = (i * 180) / 7;
    const mid = (half + ring) / 2;
    const [x, y] = [Math.sin(a * DEG) * mid, spring + Math.cos(a * DEG) * mid];
    const d = front(y) + (i % 2 ? 0.25 : 0.2);
    f.box([2 * half * Math.tan((90 / 7) * DEG) * 0.98, ring - half, d], [x, y, d / 2 - 0.2], i === 0 ? AK.bone : AK.plate, { rot: [7, 0, -a], top: [ring / half, 1], bevel: 0.05 });
  }
  const h = new Frame(s, f.at([0, base, front(base)]), f.rot([-slope, 0, 0]));
  const rise = (spring - base) / Math.cos(slope * DEG);
  // 가마의 속. 벽 두 겹이 나팔처럼 안으로 좁아들고, 안으로 들수록 뜨겁다. 벽은 비스듬하고 속불은 곧게 서서, 해가 맺혀 허옇게 뜨지 않는다.
  // 가슴의 황동이 바로 뒤까지 솟아 있어 더 깊이는 파지 못한다. [바깥 홍예, 안 홍예, 바깥의 깊이, 안의 깊이]
  const low = rise - 0.15;
  for (const [out, inn, rim, deep, paint] of [[[half + 0.02, rise], [0.59, rise], 0.03, -0.06, EMBER], [[0.6, rise], [0.42, low], -0.06, -0.16, FIRE]] as const) {
    const thick = (x: number, y: number): number => (Math.hypot(x, Math.max(y - rise, 0)) > (out[0] + inn[0]) / 2 ? rim - deep + 0.02 : 0.02) * 2;
    s.extrude({ outline: [...arch(out[0], out[1]), ...[...arch(inn[0], inn[1])].reverse()], thick, at: h.at([0, 0, deep - 0.02]), rot: h.rot(), paint, bevel: 0 });
  }
  f.extrude(arch(0.44, low - 0.05), 0.06, [0, base, 0.1], FLARE, { bevel: 0 });
  // 문턱에서부터 쌓아 올린 숯
  for (const [x, y, z, r, t] of [[-0.56, 0.12, 0.0, 0.2, 10], [-0.2, 0.1, 0.03, 0.21, 50], [0.18, 0.12, 0.01, 0.22, 20], [0.55, 0.1, 0.02, 0.2, 70], [-0.38, 0.38, -0.07, 0.21, 35], [0.02, 0.4, -0.05, 0.23, 80], [0.4, 0.37, -0.07, 0.2, 5], [-0.18, 0.66, -0.12, 0.2, 15], [0.22, 0.64, -0.12, 0.19, 63], [0.03, 0.88, -0.15, 0.17, 42]] as const) coal(h, [x, y, z], r, t);
  // 배부른 창살. 달아서 늘어난 만큼 앞으로 불렀다
  const bow = (t: number): number => 0.1 + 0.26 * Math.sin(Math.PI * t) ** 0.8;
  for (const x of [-0.46, 0, 0.46]) {
    const top = rise + Math.sqrt(half * half - x * x) + 0.06;
    const n = 8;
    const line = (off: number): Point[] => Array.from({ length: n + 1 }, (_, i): Point => [bow(i / n) + off, -0.04 + (top * i) / n]);
    h.extrude([...line(0.09), ...line(-0.09).reverse()], 0.19, [x, 0, 0], AK.plate, { rot: [0, -90, 0], bevel: 0.04 });
  }
  // 창살을 엮은 띠. 왼쪽은 돌쩌귀에 걸렸고, 오른쪽 빗장은 새 황동이다
  for (const y of [0.34, 1.0]) {
    const z = bow(y / 1.55) + 0.13;
    const g = new Frame(s, h.at([0, y, 0]), f.rot([4, 0, 0]));
    g.extrude([[-1.0, 0.08], [-0.66, z], [0.66, z], [1.0, 0.08], [0.9, 0], [0.6, z - 0.1], [-0.6, z - 0.1], [-0.9, 0]], 0.17, [0, 0, 0], AK.bone, { rot: [90, 0, 0], bevel: 0.03 });
    g.lathe([-1.0, 0, 0.08], [[0, -0.2], [0.1, -0.2], [0.13, -0.16], [0.13, 0.16], [0.1, 0.2], [0, 0.2]], AK.iron, { seg: 10 });
    g.box([0.34, 0.34, 0.2], [1.0, 0, 0.06], BR.brass, { cut: dial(0.8), bevel: 0.04 });
    spike(g, [1.0, 0, 0.16], 0.1);
  }
  // 문턱과 받침
  f.box([2.0, 0.18, 1.08], [0, base - 0.07, 0.34], AK.bone, { cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.05 });
  f.box([1.6, 0.2, 0.78], [0, base - 0.24, 0.19], AK.shell, { cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.05 });
  f.box([1.0, 0.16, 0.5], [0, base - 0.38, 0.05], AK.plate, { cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.05 });
  // 새 황동 꺾쇠 넷
  for (const k of [-1, 1]) for (const a of [62, 128]) {
    const c = new Frame(s, f.at([Math.sin(a * DEG) * 1.3 * k, Math.cos(a * DEG) * 1.3, 0.14]), f.rot([0, 0, -a * k]));
    c.box([0.44, 0.36, 0.5], [0, 0, 0], BR.brass, { cut: [[1, 0, 1, 0.86], [-1, 0, 1, 0.86]], bevel: 0.05 });
    spike(c, [0, 0, 0.25], 0.12);
  }
  return { core: s };
}
