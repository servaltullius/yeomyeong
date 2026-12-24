// 묵언의 몸통. 오른쪽 가슴만 판을 씌웠고 왼쪽은 갈비가 드러났다. 그 틈에 심장이 매달려 있다.
import { oval, type Knot, type Shell, type ShellSpec } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { DEG, Frame } from './brass';
import { bone, boss, bulge, carve, crenel, forge, girdle, lug, onSide, rivet, torn, trace, vertebra } from './foeKit';
import { sweep } from './plates';
import { DEEP_KIT, MU, MUTE_KIT } from './foePaint';
import { boot, hose, ram, slew } from './works';

/** 등뼈가 지나는 자리: 높이, 앞뒤, 가시가 눕는 각도, 굵기, 가시의 길이. 어깨 위로 솟았다가 목으로 굽는다. */
const SPINE: readonly (readonly [number, number, number, number, number])[] = [
  [0.02, -0.3, 40, 0.44, 0.3], [0.62, -0.84, 32, 0.46, 0.5], [1.28, -1.22, 18, 0.48, 0.7], [2.0, -1.4, 0, 0.56, 1.1], [2.76, -1.3, -20, 0.66, 1.5], [3.38, -0.86, -50, 0.68, 1.4], [3.58, -0.12, -80, 0.52, 0.7], [3.4, 0.6, -108, 0.44, 0.4], [2.94, 1.2, -136, 0.4, 0],
];

/** 갈비 다섯 쌍: 등뼈에 물리는 높이, 너비, 앞뒤 길이, 앞에서 끝나는 각도, 앞으로 처지는 높이. */
const RIBS: readonly (readonly [number, number, number, number, number])[] = [[2.3, 2.3, 1.72, 34, 0.62], [1.62, 2.52, 1.86, 24, 0.78], [0.92, 2.5, 1.8, 26, 0.8], [0.24, 2.2, 1.5, 44, 0.66], [-0.3, 1.7, 1.12, 92, 0.3]];

/** 그 높이에서 등뼈가 지나는 앞뒤 자리. */
function spineAt(y: number): number {
  const i = Math.max(1, SPINE.findIndex(([h]) => h >= y));
  const [[y0, z0], [y1, z1]] = [SPINE[i - 1]!, SPINE[i]!];
  return z0 + (z1 - z0) * Math.max(0, (y - y0) / (y1 - y0));
}

/** 갈비가 지나는 길. 등에서 돌아 앞으로 처진다. */
function ribPath(i: number, end: number, n = 7): { path: Vec3[]; out: (k: number) => Vec3 } {
  const [root, rx, rz, , drop] = RIBS[i]!;
  const zc = spineAt(root) + rz - 0.12;
  const at = (k: number): number => (172 + ((end - 172) * k) / (n - 1)) * DEG;
  return {
    path: Array.from({ length: n }, (_, k): Vec3 => [Math.sin(at(k)) ** 0.86 * rx, root + 0.14 * Math.sin(at(k)) - drop * (0.5 + Math.cos(at(k)) * 0.5), zc + Math.cos(at(k)) * rz]),
    out: (k) => [Math.sin(at(k)) * rz, 0, Math.cos(at(k)) * rx],
  };
}

/** 갈비 바깥을 out만큼 떨어져 도는 둘레의 한 점. 앞이 0도, 바깥이 90도다. */
function girth(y: number, a: number, out: number): [number, number] {
  const under = RIBS.findIndex(([h]) => h <= y), i = under < 0 ? RIBS.length - 1 : Math.max(1, under);
  const [p, q] = [RIBS[i - 1]!, RIBS[i]!], k = Math.min(Math.max((p[0] - y) / (p[0] - q[0]), 0), 1);
  const [rx, rz] = [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  return [Math.sin(a * DEG) ** 0.86 * (rx + out), spineAt(y) + rz - 0.12 + Math.cos(a * DEG) * (rz + out)];
}

/** 오른쪽 등판. 갈비 뒤를 통째로 덮은 두꺼운 판 한 장이고, 등뼈까지만 씌우다 말았다. 왼쪽은 갈비가 드러난 채다. 밑단은 허리 피스톤이 지나는 만큼 아치로 팠다. */
function backplate(f: Frame): void {
  const plate = f.shell({
    thick: 0.24, paint: MU.hull, back: MU.pit, bend: 9, bevel: 0.07, plain: true, out: [0.5, 0, -1], hem: { width: [0, 0, 0.17, 0.17], height: 0.05, paint: MU.iron },
    stations: ([[-0.66, 0.74], [-0.1, 0.6], [0.6, 0.46], [1.3, 0.42], [1.95, 0.4], [2.5, 0.42]] as const).map(([y, out]) => ({ y, ring: [100, 124, 150, 171].map((a, i): Knot => (i % 3 ? [...girth(y, a, out), 0.08] : girth(y, a, out))).reverse() })),
    lo: torn(0, [0, 0.04], [0.1, 0.0], [0.19, 0.03], [0.23, 0.27], [0.31, 0.37], [0.45, 0.37], [0.53, 0.27], [0.56, 0.02], [0.72, 0], [0.74, 0.1], [0.82, 0.1], [0.84, 0], [1, 0.02]), hi: torn(1, [0, 0], [0.3, 0.05], [0.42, 0.16], [0.6, 0.12], [0.75, 0.24], [1, 0.3]),
  });
  for (const [s, t] of [[0.1, 0.34], [0.1, 0.56], [0.1, 0.78]] as const) boss(f.onto(plate.stand(s, t)), 0.13);
  // 등뼈에서 건너와 판을 문 꺾쇠 둘. 판이 여기에 매달린다
  for (const [y, a] of [[0.28, 132], [1.24, 138]] as const) {
    const on = (deg: number, out: number): Vec3 => { const [px, pz] = girth(y, deg, out); return [px, y, pz]; };
    forge(f, [on(a, 0.56), on(154, 0.62), on(170, 0.54), on(180, 0.24)], [[0.24, 0.12], [0.36, 0.2], [0.36, 0.22], [0.3, 0.2]], MU.iron, [0.3, 0, -1], { side: 0.4 });
    boss(f.sub(on(a + 10, 0.64), [-90, 0, 0]), 0.11);
  }
  // 칼에 긁힌 자국 셋. 나란하지 않고 저마다 길이가 다르다
  for (const [s, t, w, a] of [[0.53, 0.6, 0.56, 34], [0.55, 0.5, 0.42, 30], [0.5, 0.71, 0.3, 38]] as const) f.onto(plate.hang(s, t, -0.018)).box([w, 0.06, 0.04], [0, 0, 0], MU.pit, { rot: [0, 0, a], bevel: 0.012 });
}

/** 왼쪽 갈비. 앞이 뾰족하게 끝나고, 하나는 부러졌고 하나는 쇠테로 이었다. 안쪽 면만 심장 빛에 달았다. */
function bareRibs(f: Frame): void {
  for (const [i, [, , , end]] of RIBS.entries()) {
    const snapped = i === 2;
    const { path, out } = ribPath(i, snapped ? 64 : end);
    const k = 1 - i * 0.06;
    const size = path.map((_, j): [number, number] => { const t = j / 6; const w = snapped && j === 6 ? 0.36 : t > 0.99 ? 0.12 : 0.54 - 0.24 * t; return [w * k, (0.46 - 0.24 * t) * k]; });
    forge(f, path, size, MU.bone, out, { side: 0.3 });
    if (i > 0 && i < 4) forge(f, path.slice(2, 6).map((p, j): Vec3 => { const o = out(j + 2), l = Math.hypot(...o); return [p[0] - (o[0] / l) * 0.19, p[1], p[2] - (o[2] / l) * 0.19]; }), [[0.18, 0.08], [0.2, 0.08], [0.18, 0.08], [0.12, 0.06]], MU.hot, (j) => out(j + 2), { bevel: 0 });
    if (i === 1) for (const t of [0.6, 0.76]) {
      const g = f.toward(trace(path, t - 0.02), trace(path, t + 0.02));
      g.shell({ closed: true, plain: true, paint: MU.iron, bevel: 0.03, stations: [-0.13, 0.13].map((y) => ({ y, ring: oval(0.3, 0.3, 3, 10) })) });
    }
  }
  // 가슴판을 걸려고 세운 쇠기둥. 걸 판이 없어 볼트만 남았다
  const post: Vec3[] = [[2.42, 2.1, 0.7], [2.62, 1.36, 0.8], [2.5, 0.56, 0.66], [2.1, -0.12, 0.42]];
  forge(f, post, [[0.36, 0.2], [0.44, 0.24], [0.44, 0.24], [0.3, 0.2]], MU.iron, [1, 0, 0.35]);
  for (const t of [0.12, 0.3, 0.48]) { const p = trace(post, t); boss(f.sub([p[0] + 0.12, p[1], p[2] + 0.04], [0, 20, -90]), 0.09); }
}

/** 오른쪽 가슴판. 심장 쪽 끝은 성벽처럼 끊겼다. */
function breast(f: Frame): void {
  const chestPlate = girdle(f, [0, 1.42, 0.06], [112, 15], 2.62, 1.92, (t) => {
    const h = 0.86 + 0.34 * t;
    return [[-h, -0.62], [-h * 0.52, -0.1], [h * 0.16, 0.18, 0.07], [h * 0.62, 0.06], [h, -0.34]];
  }, MU.hull, { n: 7, thick: 0.2, back: MU.pit, bend: 8, bevel: 0.05, plain: true, hi: crenel(1, 4, 0.085, [1]), rise: (t) => -0.1 * t, hem: { width: [0.14, 0.14, 0, 0.13], height: 0.05, paint: MU.rim } });
  rivet(f, chestPlate, [[0.14, 0.12], [0.14, 0.2], [0.14, 0.28], [0.26, 0.12]], 0.075);
  // 겉판 밑에서 배를 감싸는 한 겹 아래 판
  girdle(f, [0, 0.12, 0.0], [90, 34], 2.2, 1.6, (t) => bulge(0.5 + 0.06 * t, 0.2), MU.under, { n: 6, thick: 0.15, back: MU.pit, bend: 10, plain: true, hi: torn(1, [0, 0.12], [0.24, 0], [0.4, 0.05], [0.58, 0.16], [0.8, 0.1], [1, 0.22]) });
  backplate(f);
  // 판이 걸린 갈비. 끝이 등판 밑에 숨어 안쪽에서만 보인다
  for (const i of [1, 3]) {
    const { path, out } = ribPath(i, 114, 5);
    forge(f, path, path.map((_, j): [number, number] => [0.52 - j * 0.05, 0.44 - j * 0.05]), MU.bone, out, { side: 0.3, bevel: 0 });
  }
}

/** 어깨를 가로지르는 멍에. 등뼈의 혹 양옆에서 어깨까지 덮는 큰 판이다. bare면 반만 씌우고 들보가 드러난다. */
function yoke(f: Frame, bare: boolean): void {
  // 속 들보
  bone(f, [[0.3, 3.0, -0.5], [1.3, 3.02, -0.4], [2.2, 2.74, -0.14], [2.9, 2.52, 0.12]], [[0.72, 0.7], [0.66, 0.74], [0.8, 0.82], [1.1, 1.1]], MU.frame, [0, 1, 0], { pow: 4 });
  // 등뼈 쪽 겹이 어깨 쪽 겹을 덮는다. 모가 난 판이라 통나무처럼 둥글게 보이지 않는다
  const slab = (path: readonly Vec3[], grow: (t: number) => number, paint: Paint, more: Partial<ShellSpec>): Shell => sweep(f, path, (t) => {
    const k = grow(t);
    return [[-1.3 * k, -0.5], [-1.22 * k, 0.26 * k, 0.06], [-0.66 * k, 0.94 * k, 0.07], [0.52 * k, 1.06 * k, 0.08], [1.12 * k, 0.4 * k, 0.07], [1.26 * k, -0.5]];
  }, paint, [0, 1, 0], { thick: 0.2, back: MU.pit, bend: 9, plain: true, ...more });
  if (!bare) {
    const outer = slab([[1.3, 2.62, -0.28], [2.0, 2.5, -0.18], [2.86, 2.24, -0.06]], (t) => 0.98 + 0.05 * t, MU.hull, { hi: crenel(1, 5, 0.12, [3]) });
    for (const t of [0.44, 0.66]) boss(f.onto(outer.stand(0.3, t)), 0.13);
  }
  const inner = slab([[0.46, 2.72, -0.36], [1.02, 2.74, -0.34], [1.58, 2.66, -0.28]], () => 1.03, bare ? MU.hull : MU.under, { hi: bare ? torn(1, [0, 0.1], [0.14, 0], [0.26, 0.24], [0.36, 0.1], [0.5, 0.3], [0.64, 0.02], [0.78, 0.16], [0.9, 0.04], [1, 0.26]) : torn(1, [0, 0.12], [0.22, 0], [0.5, 0.06], [0.76, 0], [1, 0.14]) });
  if (bare) for (const q of [0.3, 0.64]) boss(f.onto(inner.stand(q, 0.3)), 0.12);
  if (bare) {
    // 판이 없는 쪽은 들보의 갈빗살과 관이 드러난다
    for (const x of [1.86, 2.32]) bone(f, [[x, 3.32, -0.62], [x, 3.4 - (x - 1.86) * 0.4, -0.1], [x, 3.0, 0.5], [x, 2.4, 0.62]], [[0.24, 0.2], [0.3, 0.24], [0.3, 0.24], [0.22, 0.18]], MU.bone, (i) => [0, [1, 1, 0.5, 0][i]!, [-0.4, 0.3, 1, 1][i]!], { pow: 4, n: 8 });
    hose(f, [[0.9, 2.3, 0.95], [1.7, 2.62, 1.0], [2.5, 2.7, 0.86], [3.0, 2.3, 0.9]], 0.13, MUTE_KIT, { steps: 12 });
  }
  // 어깨 굴대를 무는 통
  f.lathe([0, 2.5, 0.15], [[0, 2.3], [0.6, 2.3], [1.0, 2.42], [1.06, 2.62], [1.06, 3.02], [0.96, 3.12], [0.74, 3.12], [0.68, 2.94], [0, 2.94]], MU.iron, { rot: [0, 0, -90], seg: 24, paints: { 2: MU.under, 3: MU.under, 6: MU.pit, 7: MU.frame } });
  // 어깨와 허리의 피스톤이 물리는 귀
  lug(f, [2.3, 3.2, -1.62], [2.2, 2.86, -0.7], 0.2, 0.2);
  lug(f, [1.55, 0.05, -0.62], [1.62, 0.5, -0.92], 0.16, 0.18);
  // 목을 미는 통
  ram(f, [0.86, 2.66, 0.66], [0.42, 2.5, 1.62], 0.12, MUTE_KIT);
}

export function foeChest(): Sink {
  const s = carve((f) => {
    // 마디의 통은 등뼈가 지나는 길을 따라 눕고, 가시는 반대로 누워 등 뒤로 뻗는다
    for (const [y, z, tilt, r, fin] of SPINE) vertebra(f.sub([0, y, z], [-tilt, 0, 0]), r, 0.76, fin, MU.bone, tilt * 2);
    // 목으로 드는 관 다발
    for (const x of [-0.3, 0.3]) hose(f, [[x * 1.6, 2.4, 0.1], [x * 1.9, 2.7, 0.7], [x * 1.4, 2.3, 1.3], [x, 2.2, 1.6]], 0.12, MUTE_KIT, { steps: 9 });
    // 심장을 매단 쇠고리와 가로대
    bone(f, [[-0.9, 2.5, 0.46], [0, 2.62, 0.56], [0.9, 2.5, 0.46]], [[0.3, 0.34], [0.36, 0.4], [0.3, 0.34]], MU.iron, [0, 1, 0], { pow: 4 });
    // 허리와 만나는 밑동의 고리
    f.lathe([0, -0.02, -0.2], [[0.5, -0.12], [0.86, -0.12], [0.94, -0.04], [0.94, 0.14], [0.84, 0.22], [0.5, 0.26]], MU.iron, { seg: 24 });
    for (const side of [-1, 1]) bone(f, [[side * 0.7, 0.06, -0.3], [side * 1.2, 0.1, -0.6], [side * 1.66, 0.4, -0.84]], [[0.36, 0.3], [0.34, 0.28], [0.36, 0.3]], MU.frame, [0, 1, 0], { pow: 4 });
  });
  onSide(s, 'L', (f) => { yoke(f, true); bareRibs(f); });
  onSide(s, 'R', (f) => { yoke(f, false); breast(f); });
  return s;
}

/** 잘록한 허리. 등뼈를 주름 덮개로 감싸고 통 넷이 버틴다. */
export const foeWaist = (): Sink => carve((f) => {
  f.lathe([0, -0.06, -0.06], [[0.4, -0.16], [0.96, -0.16], [1.04, -0.08], [1.04, 0.1], [0.94, 0.18], [0.4, 0.2]], MU.iron, { seg: 28 });
  boot(f, [0, 0.1, -0.04], [0, 1.24, 0.0], 0.56, 0.6, 5, MU.frame);
  for (const [y, z] of [[0.28, -0.42], [0.78, -0.4]] as const) vertebra(f.sub([0, y, z], [6, 0, 0]), 0.34, 0.5, 0.5);
  for (const s of [-1, 1]) {
    ram(f, [s * 0.76, 0.06, 0.42], [s * 0.6, 1.24, 0.52], 0.17, MUTE_KIT, 0.6);
    lug(f, [s * 0.76, 0.06, 0.42], [s * 0.7, -0.12, 0.36], 0.14, 0.17);
  }
});

/** 골반. 두꺼운 쇠 대야에 엉덩관절의 구가 드러나고, 뒤로 쇠 날개가 섰다. */
export function foeHips(): Sink {
  const s = carve((f) => {
    f.shell({ closed: true, plain: true, paint: MU.frame, bend: 14, stations: [{ y: -1.12, ring: oval(0.34, 0.5, 3, 14) }, { y: -0.7, ring: oval(0.74, 0.86, 3, 14) }, { y: 0.0, ring: oval(1.02, 1.02, 3, 14) }, { y: 0.34, ring: oval(1.0, 0.98, 2.4, 14) }] });
    slew(f, [0, 0.42, -0.04], 1.16, 0.3, DEEP_KIT, { rollers: 0, studs: 0 });
    // 엉치뼈. 꼬리뼈가 여기서 나온다
    bone(f, [[0, 0.46, -0.98], [0, 0.0, -1.06], [0, -0.42, -0.84]], [[0.9, 0.4], [0.8, 0.46], [0.5, 0.4]], MU.bone, [0, 0, -1], { pow: 3.4 });
    // 앞치마. 두꺼운 쇠판 하나가 아래로 좁아지다 찢겼고, 위에 짧은 덮개를 겹쳐 걸었다
    const loin = f.sub([0, -0.02, 1.12], [-7, 0, 0]);
    // 좁은 끝에서는 꺾인 깊이도 줄인다. 그대로 두면 두께가 폭을 넘어 뒷면이 제 앞을 뚫고 뒤집힌다
    const strip = (rows: readonly (readonly [number, number, number])[], thick: number, paint: Paint, lo: Knot[]): Shell => loin.shell({ thick, paint, back: MU.pit, bevel: 0.05, plain: true, bend: 10, stations: rows.map(([y, w, z]) => {
      const k = Math.min(w / 0.46, 1) ** 2;
      return { y, ring: [[-w, -0.18 * k + z], [-w * 0.62, 0.0 + z, 0.05], [0, 0.12 * k + z, 0.06], [w * 0.62, 0.0 + z, 0.05], [w, -0.18 * k + z]] as Knot[] };
    }), lo });
    strip([[-3.1, 0.2, 0.06], [-2.2, 0.36, 0], [-1.0, 0.46, -0.04], [0.1, 0.5, -0.06]], 0.18, MU.under, torn(0, [0, 0.26], [0.2, 0.12], [0.3, 0.17], [0.52, 0], [0.66, 0.08], [0.8, 0.05], [1, 0.2]));
    const flap = strip([[-1.1, 0.6, 0.14], [-0.5, 0.64, 0.14], [0.2, 0.56, 0.06]], 0.17, MU.hull, crenel(0, 3, 0.2, [2]));
    for (const q of [0.24, 0.76]) boss(f.onto(flap.stand(q, 0.7)), 0.11);
    loin.lathe([0, 0.18, 0.02], [[0, -0.62], [0.13, -0.62], [0.18, -0.6], [0.18, 0.6], [0.13, 0.62], [0, 0.62]], MU.iron, { rot: [0, 0, 90], seg: 12 });
    // 밑에서 보이는 가로 뼈
    bone(f, [[-1.1, -0.42, 0], [0, -0.98, 0], [1.1, -0.42, 0]], [[0.6, 0.5], [0.56, 0.42], [0.6, 0.5]], MU.under, [0, -1, 0], { pow: 3.6 });
  });
  for (const side of ['L', 'R'] as const) onSide(s, side, (f) => {
    // 관절 구를 무는 그릇
    f.lathe([0, -0.35, 0], [[0.5, 0.62], [0.86, 0.7], [0.92, 0.86], [0.92, 1.0], [0.8, 1.04], [0.7, 0.92], [0, 0.86]], MU.iron, { rot: [0, 0, -90], seg: 26, paints: { 4: MU.pit, 5: MU.pit } });
    // 쇠 날개. 허리 피스톤을 문 귀를 덮도록 뒤로 물렸다. 붉은 등판과 허벅지 사이를 끊는 검은 마디다
    girdle(f, [0, 0.42, -0.28], [158, 44], 1.72, 1.27, (t) => [[-0.42 + 0.08 * t, -0.22], [-0.1, 0.02], [0.24, 0.14, 0.05], [0.6 - 0.12 * t, 0.3]], MU.iron, { n: 6, thick: 0.17, back: MU.pit, plain: true, bend: 10, lo: torn(0, [0, 0], [0.4, 0.06], [0.7, 0], [1, 0.05]), hi: side === 'L' ? crenel(1, 3, 0.1) : torn(1, [0, 0.2], [0.4, 0.06], [0.66, 0.16], [1, 0]) });
    lug(f, [1.15, 0.7, -0.95], [1.1, 0.24, -0.76], 0.17, 0.18);
    f.lathe([1.36, 0.25, 0], [[0, -0.3], [0.2, -0.3], [0.26, -0.26], [0.26, 0.26], [0.2, 0.3], [0, 0.3]], MU.iron, { rot: [0, 0, 90], seg: 14 });
  });
  return s;
}

/** 판이 떨어져 나간 자리의 경첩. */
function hinge(f: Frame, w: number): void {
  f.lathe([0, 0, 0], [[0, -w * 0.56], [0.1, -w * 0.56], [0.19, -w * 0.5], [0.19, -w * 0.2], [0.14, -w * 0.18], [0.14, w * 0.18], [0.19, w * 0.2], [0.19, w * 0.5], [0.1, w * 0.56], [0, w * 0.56]], MU.iron, { rot: [0, 0, 90], seg: 14 });
}

/** 왼쪽 앞의 큰 치마판. 끝이 비스듬히 뜯겼다. 다리를 높이 들면 정강이가 바로 앞까지 오므로 더 길게 하지 않는다. */
export const foeSkirtL = (): Sink => carve((f) => {
  const g = f.sub([0.62, -0.02, 0.3], [-8, 16, 0]);
  hinge(g, 1.2);
  const plate = g.shell({ thick: 0.18, paint: MU.hull, back: MU.pit, bevel: 0.05, bend: 9, plain: true, stations: [[-2.24, 1.0, -0.1], [-1.4, 1.02, 0.12], [-0.64, 0.94, 0.12], [-0.06, 0.74, 0]].map(([y, w, z]) => ({ y: y!, ring: [[-w!, -0.4 + z!], [-w! * 0.56, -0.06 + z!], [0.12, 0.12 + z!, 0.06], [w! * 0.6, -0.08 + z!], [w!, -0.44 + z!]] as Knot[] })), lo: torn(0, [0, 0.34], [0.16, 0.24], [0.24, 0.31], [0.42, 0.14], [0.52, 0.2], [0.7, 0.02], [0.82, 0.08], [1, 0]) });
  rivet(f, plate, [[0.24, 0.84], [0.36, 0.86], [0.24, 0.74]], 0.08);
});

/** 오른쪽 앞. 판은 없고 경첩과 뜯긴 귀만 남았다. */
export const foeSkirtStub = (): Sink => carve((f) => {
  const g = f.sub([0.62, -0.02, 0.3], [-8, 16, 0]);
  hinge(g, 1.2);
  g.shell({ thick: 0.13, paint: MU.under, back: MU.pit, bevel: 0.03, plain: true, stations: [[-0.84, 0.56], [-0.06, 0.62]].map(([y, w]) => ({ y: y!, ring: [[-w!, -0.12], [0, 0.04, 0.05], [w!, -0.12]] as Knot[] })), lo: torn(0, [0, 0.5], [0.2, 0.2], [0.34, 0.44], [0.56, 0], [0.72, 0.3], [0.86, 0.12], [1, 0.4]) });
});

/** 오른쪽 뒤의 큰 치마판. 왼쪽 앞의 판과 엇갈려 균형을 잡는다. */
export const foeSideBig = (): Sink => carve((f) => {
  const g = f.sub([0.2, 0.02, -0.2], [0, 134, 0]);
  const h = g.sub([0, 0, 1.02], [-6, 0, 0]);
  hinge(h, 1.3);
  bone(g, [[0, -0.02, 0.3], [0, 0, 1.0]], [[0.3, 0.24], [0.3, 0.24]], MU.iron, [0, 1, 0]);
  const plate = h.shell({ thick: 0.18, paint: MU.ash, back: MU.pit, bevel: 0.05, bend: 9, plain: true, stations: [[-3.3, 1.0, 0.1], [-1.9, 1.06, 0.18], [-0.8, 0.96, 0.12], [-0.04, 0.78, 0]].map(([y, w, z]) => ({ y: y!, ring: [[-w!, -0.62 + z!], [-w! * 0.72, -0.12 + z!, 0.06], [-0.1, 0.12 + z!, 0.06], [w! * 0.6, -0.06 + z!], [w!, -0.4 + z!]] as Knot[] })), lo: torn(0, [0, 0.06], [0.14, 0], [0.3, 0.1], [0.44, 0.04], [0.6, 0.22], [0.7, 0.16], [0.86, 0.36], [1, 0.3]) });
  rivet(f, plate, [[0.66, 0.88], [0.78, 0.86], [0.78, 0.77]], 0.08);
});

/** 왼쪽 옆. 관절 굴대와 짧은 덮개뿐이다. */
export const foeSideStub = (): Sink => carve((f) => {
  const g = f.sub([0.1, 0.1, 0], [0, 90, 0]);
  bone(g, [[0, -0.05, 0.2], [0, -0.02, 0.9]], [[0.34, 0.28], [0.34, 0.28]], MU.iron, [0, 1, 0]);
  const h = g.sub([0, 0, 0.94], [-4, 0, 0]);
  hinge(h, 1.1);
  const plate = h.shell({ thick: 0.15, paint: MU.under, back: MU.pit, bevel: 0.04, plain: true, stations: [[-1.05, 0.7], [-0.5, 0.72], [0, 0.6]].map(([y, w]) => ({ y: y!, ring: [[-w!, -0.2], [-w! * 0.5, 0], [0, 0.06, 0.05], [w! * 0.5, 0], [w!, -0.2]] as Knot[] })), lo: crenel(0, 3, 0.2, [2]) });
  rivet(f, plate, [[0.3, 0.76], [0.7, 0.76]], 0.07);
});

/** 꼬리뼈. 등뼈와 같은 마디 넷이 가늘어지며 늘어지고, 끝에 가시가 섰다. */
export const foeTail = (): Sink => carve((f) => {
  const list = [[0.0, -0.2, 12, 0.42], [-0.68, -0.44, 22, 0.38], [-1.3, -0.76, 30, 0.33], [-1.86, -1.14, 38, 0.27]] as const;
  for (const [y, z, tilt, r] of list) vertebra(f.sub([0, y, z], [tilt, 0, 0]), r, 0.72, r * 1.7);
  // 가시의 뿌리는 마지막 마디 속에 있다. 겉에서 끝나면 뽑힌 것처럼 보인다
  forge(f, [[0, -1.96, -1.22], [0, -2.46, -1.62], [0, -2.88, -2.2]], [[0.42, 0.38], [0.34, 0.32], [0.05, 0.05]], MU.bone, [0, 0.6, -0.8]);
});
