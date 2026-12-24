// 잔광의 몸통. 가슴은 화로를 안은 리라고, 허리는 속이 비치는 현이고, 골반에는 오르간 관이 발처럼 드리운다.
import { oval } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { comb } from './afterDrive';
import { BR, DEG, Frame } from './brass';
import { CHIME, COPPER, horn, leaf, reed, tine, wire } from './afterKit';
import { sym } from './plates';
import { AFTER as A } from './paints';
import { bolt, cheek } from './works';

/** 구리 활 둘이 어깨에서 허리까지 흘러 가슴의 윤곽이 된다. 그 사이에 화로가 들고, 앞에 현이 걸렸다. */
export function chest(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 속의 쇠. 허리로 갈수록 가늘다
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 20, bevel: 0.04, stations: [
    { y: -0.42, ring: oval(0.4, 0.36, 2.4) }, { y: 0.2, ring: oval(0.56, 0.44, 2.6) }, { y: 1.1, ring: oval(0.96, 0.58, 2.8) }, { y: 2.1, ring: oval(1.3, 0.64, 2.8) }, { y: 2.74, ring: oval(1.1, 0.6, 2.8) }, { y: 3.02, ring: oval(0.5, 0.42, 2.4) },
  ] });
  // 날개뼈 사이로 드러난 등뼈. 마디마다 양옆으로 가시가 뻗고, 힘줄 둘이 위아래로 당긴다
  for (let i = 0; i < 8; i++) {
    const y = -0.2 + i * 0.38;
    const z = -0.46 - 0.3 * Math.sin((i / 7) * Math.PI * 0.8);
    f.lathe([0, y, z], [[0.08, -0.15], [0.19, -0.11], [0.24, 0], [0.19, 0.1], [0.08, 0.15]], BR.iron, { rot: [6 - i * 3, 0, 0], seg: 14, paints: { 1: COPPER } });
    if (i % 2) f.tube([[-0.46, y + 0.1, z + 0.06], [0, y, z - 0.2], [0.46, y + 0.1, z + 0.06]], 0.05, A.pale, { steps: 6, seg: 6 });
  }
  for (const x of [-0.3, 0.3]) f.tube([[x, -0.3, -0.42], [x, 0.9, -0.76], [x, 2.2, -0.8], [x * 0.8, 2.86, -0.52]], 0.035, A.pale, { steps: 10, seg: 5 });
  sym(s, (k) => {
    // 리라의 팔
    tine(k, ([
      [0.1, -0.72, 0.6, 0.13, 0.13], [0.52, -0.52, 0.98, 0.18, 0.17], [1.06, 0.12, 1.34, 0.22, 0.2], [1.38, 1.0, 1.5, 0.23, 0.21], [1.38, 1.86, 1.36, 0.2, 0.2], [1.2, 2.5, 1.04, 0.17, 0.18], [1.24, 3.0, 0.66, 0.15, 0.15],
    ] as const).map(([x, y, z, w, d]) => ({ at: [x, y, z] as Vec3, w, d })), COPPER, { face: [0.25, 0, 1], bend: 9 });
    // 어깨의 받침
    k.lathe([1.24, 2.3, 0], [[0.3, 0], [0.54, 0.04], [0.56, 0.12], [0.5, 0.2], [0.42, 0.2], [0.4, 0.34], [0.3, 0.42], [0.28, 0.6]], BR.iron, { rot: [0, 0, -90], seg: 18, paints: { 1: COPPER, 3: BR.dark, 5: COPPER } });
    // 빗장뼈의 판. 가슴 앞에서 칼끝처럼 모여 어깨 뒤로 길게 흐른다
    leaf(k, [
      { at: [0.22, 2.46, 1.22], w: 0.03, d: 0.05 }, { at: [0.62, 2.84, 1.02], w: 0.28, d: 0.14, k: 0.12 }, { at: [1.16, 3.16, 0.7], w: 0.44, d: 0.2, k: 0.2 },
      { at: [1.66, 3.34, 0.22], w: 0.4, d: 0.18, k: 0.2 }, { at: [1.98, 3.38, -0.3], w: 0.24, d: 0.12, k: 0.12 }, { at: [2.14, 3.3, -0.86], w: 0.02, d: 0.03 },
    ], { paint: A.silver, trim: COPPER, face: [0.1, 0.78, 0.62], wrap: 74, thick: 0.1, hem: 0.06 });
    // 갈비. 등뼈에서 돌아 나와 리라의 팔에 닿는다
    for (const [y, w] of [[0.28, 1.14], [0.84, 1.44], [1.42, 1.62]] as const) k.tube([[w * 0.86, y, 1.16], [w * 1.02, y + 0.06, 0.5], [w, y + 0.14, -0.2], [w * 0.66, y + 0.2, -0.78], [0.2, y + 0.22, -0.98]], 0.07, A.deep, { steps: 6, seg: 5 });
    // 옆구리의 판. 겨드랑이에서 허리로 감아 내려간다
    leaf(k, [
      { at: [0.6, -0.62, -0.12], w: 0.04, d: 0.04 }, { at: [0.98, -0.06, -0.14], w: 0.3, d: 0.2, k: 0.07 }, { at: [1.46, 0.84, -0.14], w: 0.52, d: 0.3, k: 0.11 },
      { at: [1.62, 1.6, -0.1], w: 0.48, d: 0.26, k: 0.09 }, { at: [1.5, 2.3, -0.02], w: 0.18, d: 0.1, k: 0.03 },
    ], { paint: A.indigo, trim: COPPER, face: [1, -0.1, 0.1], wrap: 72, thick: 0.09, hem: 0.06 });
    // 날개뼈의 판
    leaf(k, [
      { at: [0.2, -0.5, -0.62], w: 0.04, d: 0.04 }, { at: [0.56, 0.24, -0.96], w: 0.3, d: 0.22, k: 0.08 }, { at: [1.0, 1.24, -1.2], w: 0.56, d: 0.36, k: 0.14 },
      { at: [1.34, 2.2, -1.16], w: 0.62, d: 0.38, k: 0.14 }, { at: [1.54, 2.98, -0.86], w: 0.36, d: 0.24, k: 0.08 }, { at: [1.6, 3.44, -0.6], w: 0.04, d: 0.04 },
    ], { paint: A.silver, trim: COPPER, face: [0.34, 0.06, -1], wrap: 76, lean: 0.12, thick: 0.1, hem: 0.07 });
    // 허리의 통이 물리는 귀
    cheek(k, [0.8, -0.35, -0.8], 0.17, 0.3, 0.34, CHIME, { rot: [-147, 0, -22], foot: 1.0, holes: false });
  });
  // 현을 건 두 줄받침과 앞의 일곱 현
  tine(f, [[-1.3, 2.36, 1.12], [-0.7, 2.5, 1.5], [0, 2.54, 1.64], [0.7, 2.5, 1.5], [1.3, 2.36, 1.12]].map((at) => ({ at: at as unknown as Vec3, w: 0.1, d: 0.12 })), A.silver, { face: [0, 1, 0], bend: 16 });
  tine(f, [[-0.62, -0.46, 1.02], [0, -0.5, 1.52], [0.62, -0.46, 1.02]].map((at) => ({ at: at as unknown as Vec3, w: 0.09, d: 0.1 })), A.silver, { face: [0, 1, 0], bend: 16 });
  for (let i = -3; i <= 3; i++) wire(f, [i * 0.3, 2.5, 1.62 - 0.03 * i * i], [i * 0.15, -0.46, 1.5 - 0.035 * i * i], 0.032);
  return s;
}

/** 리라에 안긴 벌집 화로. */
export function core(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 1.02, 0.86], [-4, 0, 0]);
  f.lathe([0, 0, 0], [[0.8, -0.26], [1.16, -0.14], [1.2, 0], [1.12, 0.06], [0, 0.06]], A.deep, { rot: [90, 0, 0], seg: 24, paints: { 1: COPPER, 2: COPPER, 3: BR.dark } });
  comb(f, [0, 0, 0.1], 0.235);
  return s;
}

/** 속이 비치는 허리. 꼬아 건 현이 가운데에서 조이고, 속에는 가는 등뼈 하나만 섰다. */
export function waist(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const collar = (y: number, rx: number, rz: number, turn: number): void => {
    const g = f.sub([0, y, 0], [0, 0, turn]);
    g.shell({ closed: true, plain: true, paint: A.silver, bend: 11, bevel: 0.03, caps: [COPPER, COPPER], stations: [{ y: -0.1, ring: oval(rx * 0.94, rz * 0.94) }, { y: 0, ring: oval(rx, rz) }, { y: 0.09, ring: oval(rx * 0.98, rz * 0.98) }] });
    g.shell({ closed: true, plain: true, paint: COPPER, bend: 14, bevel: 0.02, caps: [false, true], stations: [{ y: 0.06, ring: oval(rx * 0.8, rz * 0.8) }, { y: 0.17, ring: oval(rx * 0.74, rz * 0.74) }] });
  };
  collar(-0.3, 0.98, 0.78, 0);
  collar(1.12, 0.86, 0.72, 180);
  const spot = (a: number, rx: number, rz: number, y: number): Vec3 => [Math.sin(a * DEG) * rx, y, Math.cos(a * DEG) * rz];
  for (let i = 0; i < 12; i++) for (const twist of [-96, 96]) wire(f, spot(i * 30 + (twist > 0 ? 15 : 0), 0.86, 0.68, -0.22), spot(i * 30 + (twist > 0 ? 15 : 0) + twist, 0.76, 0.62, 1.04), 0.024, twist > 0 ? A.pale : COPPER);
  // 가는 등뼈. 마디마다 어긋나 구른다
  f.lathe([0, 0, -0.08], [[0.1, -0.3], [0.1, 1.14]], BR.rod, { seg: 8 });
  for (let i = 0; i < 5; i++) f.lathe([0, -0.02 + i * 0.22, -0.08], [[0.1, -0.09], [0.19, -0.06], [0.22, 0.01], [0.15, 0.06], [0.1, 0.08]], BR.iron, { seg: 12, paints: { 1: COPPER } });
  return s;
}

/** 골반. 두 엉덩이를 무는 쇠와, 관이 매달린 활 모양의 띠. */
export function hips(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.shell({ closed: true, plain: true, paint: BR.iron, bend: 15, bevel: 0.04, stations: [{ y: -0.94, ring: oval(0.22, 0.24, 2.4) }, { y: -0.5, ring: oval(0.46, 0.42, 2.8) }, { y: -0.05, ring: oval(0.72, 0.56, 3) }, { y: 0.3, ring: oval(0.86, 0.66, 2.6) }] });
  sym(s, (k) => {
    // 엉덩이뼈를 문 오목한 잔
    k.lathe([0.5, -0.32, 0], [[0.3, 0], [0.62, 0.06], [0.7, 0.2], [0.72, 0.4], [0.64, 0.42], [0.6, 0.26], [0.3, 0.12]], A.deep, { rot: [0, 0, -78], seg: 26, paints: { 3: COPPER, 4: BR.dark, 5: BR.dark } });
    // 허리의 통을 세운 귀
    cheek(k, [0.62, 0.3, -0.72], 0.17, 0.32, 0.34, CHIME, { foot: 1.2, holes: false });
    // 골반의 띠. 앞에서 낮고 옆에서 솟아 뒤로 흐른다
    leaf(k, [
      { at: [0.06, -0.02, 1.12], w: 0.08, d: 0.05, k: 0.02 }, { at: [0.6, 0.12, 1.04], w: 0.22, d: 0.14, k: 0.06 }, { at: [1.18, 0.34, 0.6], w: 0.3, d: 0.18, k: 0.08 },
      { at: [1.42, 0.46, 0], w: 0.32, d: 0.18, k: 0.08 }, { at: [1.16, 0.44, -0.64], w: 0.26, d: 0.16, k: 0.07 }, { at: [0.5, 0.34, -1.0], w: 0.14, d: 0.1, k: 0.03 }, { at: [0.08, 0.3, -1.06], w: 0.06, d: 0.04 },
    ].map((v) => ({ ...v, at: v.at as unknown as Vec3 })), { paint: A.silver, trim: COPPER, face: [0.2, 0.42, 0], wrap: 70, thick: 0.1, hem: 0.055 });
    bolt(k.sub([0.36, 0.06, 1.24], [80, 14, 0]), [0, 0, 0], 0.05, COPPER);
  });
  // 다리 사이로 드리운 긴 잎
  leaf(f, [
    { at: [0, -2.7, 0.7], w: 0.03, d: 0.03 }, { at: [0, -2.05, 0.98], w: 0.24, d: 0.18, k: 0.08 }, { at: [0, -1.1, 1.18], w: 0.34, d: 0.26, k: 0.11 },
    { at: [0, -0.2, 1.16], w: 0.3, d: 0.24, k: 0.1 }, { at: [0, 0.4, 0.98], w: 0.05, d: 0.06 },
  ], { paint: A.indigo, trim: COPPER, wrap: 80, thick: 0.1, hem: 0.06 });
  return s;
}

/** 관 하나: 골반을 도는 각도, 길이, 반지름. */
type Pipe = readonly [number, number, number];

/** 관을 활꼴로 늘어세운 발. mid가 골반의 가운데고, 관은 아래로 갈수록 바깥으로 벌어진다. */
function curtain(f: Frame, mid: Vec3, pipes: readonly Pipe[]): void {
  const g = f.sub(mid);
  const on = (a: number, y: number, more = 0): Vec3 => [Math.sin(a * DEG) * (1.84 + more), y, Math.cos(a * DEG) * (1.36 + more)];
  for (const [a, long, r] of pipes) {
    const top = on(a, -0.02);
    const low = on(a, -long, long * 0.13);
    const run = Math.hypot(low[0] - top[0], low[1] - top[1], low[2] - top[2]);
    // 끝은 비스듬히 잘려 바깥이 길다. 겉에는 소리가 나는 입이 가로로 트이고, 그 위에 잎 모양 윗입술이 붙는다
    const tube = g.toward(low, top, a);
    const slant = (r * 1.9) / run;
    const skin = tube.shell({
      closed: true, plain: true, thick: 0.04, paint: A.indigo, back: BR.dark, bend: 20, bevel: 0.015, lo: [[0, slant], [0.5, 0], [1, slant]], hem: { width: [0, 0, 0.055, 0], height: 0.022, paint: A.silver },
      marks: [{ s: [0.4, 0.6], t: [0.38, 0.405], depth: 'open', slope: 0 }],
      stations: [{ y: 0, ring: oval(r * 0.94, r * 0.94) }, { y: run * 0.5, ring: oval(r, r) }, { y: run, ring: oval(r * 0.86, r * 0.86) }],
    });
    leaf(tube.onto(skin.hang(0.5, 0.41)), [{ at: [0, 0, -r * 0.2], w: r * 0.7, d: r * 0.36, k: 0.01 }, { at: [0, r * 1.1, -r * 0.14], w: r * 0.52, d: r * 0.28, k: 0.02 }, { at: [0, r * 2.5, 0], w: 0.01, d: 0.02 }], { paint: COPPER, thick: 0.03, bend: 24, bevel: 0.01 });
    tube.lathe([0, run, 0], [[r * 0.8, -0.05], [r * 0.6, 0.04], [0, 0.07]], COPPER, { seg: 12 });
  }
  // 위를 꿴 굵은 띠와 아래를 묶은 가는 띠
  const [first, last] = [pipes[0]![0], pipes.at(-1)![0]];
  const least = Math.min(...pipes.map(([, long]) => long));
  const band = (y: number, more: number, w: number, d: number, paint = COPPER): void => void tine(g, Array.from({ length: 5 }, (_, i) => ({ at: on(first - 7 + ((last - first + 14) * i) / 4, y, more), w, d })), paint, { face: [0, 1, 0], bend: 14 });
  band(-0.16, 0.05, 0.11, 0.09);
  band(-least * 0.86, 0.17 + least * 0.095, 0.045, 0.04);
}

/** 앞치마: 넓적다리를 따라 들리는 짧은 관 둘. */
export function skirtFront(): Sink {
  const s = new Sink();
  curtain(new Frame(s, [0, 0, 0]), [-0.72, -0.2, -0.8], [[23, 1.86, 0.17], [41, 2.36, 0.185]]);
  return s;
}

/** 옆치마: 가장 긴 관 셋과 그 위로 내민 분사구. 앞은 넓적다리가 들릴 자리를 비운다. */
export function skirtSide(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  curtain(f, [-1.25, -0.25, 0], [[83, 3.06, 0.2], [101, 3.36, 0.205], [119, 3.1, 0.2]]);
  // 옆으로 튀는 분사구 하나와 뒤로 미는 둘
  horn(f, [1.0, -0.5, 0], [0, 0, 84], 0.32, 0.16);
  for (const y of [-0.42, -1.16]) {
    (y > -1 ? horn : reed)(f, [0.6, y, -1.0], [76, 0, 4], 0.28, 0.1);
    f.tube([[0.6, y + 0.08, -0.7], [0.5, y + 0.12, -0.42], [0.2, y + 0.2, -0.2]], 0.1, BR.iron, { steps: 4, seg: 8 });
  }
  return s;
}

/** 뒤치마: 꼬리뼈에서 흘러내린 긴 잎과 그 옆의 관. */
export function skirtBack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  leaf(f, [
    { at: [0, -3.5, -0.52], w: 0.03, d: 0.03 }, { at: [0, -2.8, -0.6], w: 0.3, d: 0.22, k: 0.09 }, { at: [0, -1.7, -0.52], w: 0.5, d: 0.36, k: 0.14 },
    { at: [0, -0.6, -0.34], w: 0.44, d: 0.32, k: 0.13 }, { at: [0, 0.3, -0.28], w: 0.05, d: 0.06 },
  ], { paint: A.silver, trim: COPPER, face: [0, 0, -1], wrap: 80, thick: 0.1, hem: 0.065 });
  for (const side of [-1, 1]) curtain(f, [0, -0.1, 0.85], side > 0 ? [[142, 2.56, 0.185]] : [[218, 2.56, 0.185]]);
  // 두 관을 매단 멜대. 잎의 뿌리 밑을 지난다
  tine(f, ([[-1.13, -0.25], [-0.62, -0.08], [0, -0.02], [0.62, -0.08], [1.13, -0.25]] as const).map(([x, y]) => ({ at: [x, y, -0.25] as Vec3, w: 0.1, d: 0.08 })), COPPER, { face: [0, 1, 0], bend: 14 });
  return s;
}
