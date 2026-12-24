// 신상 쇠뇌. 땅에 뿌리박은 종루다. 지붕 밑에 종을 달고, 앞으로 눕힌 종의 아가리에서 화살을 쏜다.
import { facets, oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { DEG, Frame, RU } from './brass';
import { sym } from './plates';
import { band, bow, chunk, EMBER, EYE, flow, gear, HOT, strut, swell, taper, TR, type Flat } from './troopersKit';

/** 받침. 쌓은 돌을 네 갈래 뿌리가 움키고, 그 위에서 큰 톱니 테가 몸을 돌린다. */
export function turretBase(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 돌 두 단. 아랫단은 쐐기꼴 돌 열둘을 둘러 쌓았다
  const wedge = Math.tan(15 * DEG);
  for (let i = 0; i < 12; i++) f.sub([0, 0, 0], [0, i * 30, 0]).extrude([[-2.84 * wedge + 0.02, -2.84], [2.84 * wedge - 0.02, -2.84], [2.0 * wedge, -2.0], [-2.0 * wedge, -2.0]], 0.62, [0, 0.29 - (i % 3 === 1 ? 0.03 : 0), 0], i % 3 === 1 ? RU.stoneDark : RU.stone, { rot: [-90, 0, 0], bevel: 0.07 });
  f.lathe([0, 0, 0], [[0, 0.04], [2.3, 0.04], [2.3, 0.5], [2.26, 0.86], [2.14, 0.98], [1.96, 1.08], [0, 1.08]], RU.stoneDark, { seg: 24, paints: { 3: RU.stone } });
  // 톱니 테
  f.lathe([0, 0, 0], [[1.5, 1.06], [1.98, 1.06], [2.04, 1.12], [2.04, 1.38], [1.98, 1.44], [1.72, 1.44], [1.66, 1.66]], TR.cast, { seg: 28, paints: { 1: TR.trim, 3: TR.trim, 5: TR.dark } });
  for (let i = 0; i < 26; i++) f.sub([0, 1.25, 0], [0, (i * 360) / 26, 0]).extrude([[-0.15, 0], [0.15, 0], [0.09, 0.2], [-0.09, 0.2]], 0.26, [0, 0, 2.02], TR.trim, { rot: [90, 0, 0], bevel: 0 });
  // 뿌리. 등에 능선이 서고, 돌을 넘어 땅속으로 휘어 박힌다
  const root = (w: number, d: number): Knot[] => facets([[-w, -d], [-w, d * 0.2], [0, d], [w, d * 0.2], [w, -d]], 0.035);
  for (const a of [45, 135, 225, 315]) {
    const g = f.sub([0, 0, 0], [0, a, 0]);
    g.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.03, caps: [true, false], bend: 28, stations: [
      { at: [0, 0.88, 1.9], rot: [86, 0, 0], ring: root(0.32, 0.26) }, { at: [0, 0.98, 2.5], rot: [98, 0, 0], ring: root(0.44, 0.34) },
      { at: [0, 0.6, 3.06], rot: [140, 0, 0], ring: root(0.34, 0.32) }, { at: [0, -0.1, 3.36], rot: [172, 0, 0], ring: root(0.14, 0.14) },
    ] });
    g.lathe([0, 1.1, 2.42], [[0, -0.5], [0.13, -0.5], [0.13, 0.5], [0, 0.5]], TR.trim, { rot: [0, 0, 90], seg: 8 });
  }
  return s;
}

/** 포대의 몸. 바닥이 원점이고 좌우로 돈다. 아래가 벌어진 탑이 포를 물고, 기둥 넷이 포 위로 지붕과 종을 인다. */
export function turretHead(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[1.6, 1.58], [1.88, 1.6], [1.94, 1.66], [1.94, 1.86], [1.8, 1.98], [1.3, 2.02]], TR.cast, { seg: 28, paints: { 1: TR.trim, 2: TR.shell, 3: TR.trim } });
  const wall = (x: number, z: number): Knot[] => oval(x, z, 3.2, 8);
  const tower = f.shell({
    closed: true, plain: true, paint: TR.shell, caps: [false, TR.dark], bevel: 0.05, bend: 15,
    stations: [{ at: [0, 1.96, -0.1], ring: wall(1.5, 1.5) }, { at: [0, 2.3, -0.1], ring: wall(1.24, 1.26) }, { at: [0, 2.9, -0.12], ring: wall(1.0, 1.04) }, { at: [0, 3.62, -0.14], rot: [22, 0, 0], ring: wall(0.92, 1.02) }],
    hem: { width: [0, 0, 0.1, 0.14], height: 0.06, paint: TR.trim },
  });
  // 탑의 앞창. 비늘살 사이로 속불이 샌다
  const pane = f.onto(tower.hang(0.5, 0.5, 0.01));
  const arch: Flat[] = [[-0.38, -0.5], ...bow(-90, 90, 0.38, 8, 0, 0.2), [0.38, -0.5]];
  pane.extrude(arch, 0.05, [0, 0, 0], HOT, { bevel: 0 });
  pane.extrude(band(arch, () => 0.12), 0.16, [0, 0, 0.04], TR.trim, { bevel: 0.03 });
  for (const [y, w] of [[-0.4, 0.7], [-0.2, 0.7], [0, 0.7], [0.2, 0.7], [0.4, 0.5]] as const) pane.extrude([[-w / 2, -0.055], [w / 2, -0.055], [w / 2, 0.055], [-w / 2, 0.055]], 0.05, [0, y, 0.06], TR.iron, { rot: [-38, 0, 0], bevel: 0 });
  sym(s, (k) => {
    // 포를 무는 볼. 탑의 어깨에서 올라와 축을 감싼다
    k.extrude([[0.86, 2.7], [0.7, 3.9], ...bow(100, -90, 0.55, 7, 0, 5), [-0.86, 4.2], [-1.06, 3.4], [-1.08, 2.7]].map(([z, y]): Flat => [z!, y!]), 0.24, [1.06, 0, 0], TR.shell, { rot: [0, -90, 0], bevel: 0.05, edgePaint: TR.trim });
    k.lathe([0.9, 5, 0], [[0.46, 0], [0.46, 0.34], [0.38, 0.42], [0.24, 0.42], [0.2, 0.52], [0, 0.52]], TR.cast, { rot: [0, 0, -90], seg: 16, paints: { 1: TR.trim, 3: TR.trim, 4: TR.trim } });
    for (const [z, y] of [[0.5, 3.0], [0.2, 3.0], [-0.1, 3.0]] as const) k.lathe([1.17, y, z], [[0.065, 0], [0.065, 0.04], [0, 0.06]], TR.trim, { rot: [0, 0, -90], seg: 6 });
    // 종루의 기둥. 앞뒤 둘이 볼에서 갈라져 지붕까지 벌어진다
    const post = (line: readonly Flat[], a: number, b: number): void => void k.extrude(band(flow(line, 2), (t) => a + (b - a) * t), 0.22, [1.06, 0, 0], TR.shell, { rot: [0, -90, 0], bevel: 0.05 });
    post([[-0.62, 4.3], [-0.9, 5.2], [-0.94, 6.2], [-0.8, 7.2]], 0.46, 0.26);
    post([[-0.84, 3.7], [-1.7, 4.6], [-2.3, 5.8], [-2.36, 7.2]], 0.5, 0.26);
    // 포를 올리고 내리는 통
    strut(k, [1.34, 2.5, -1.2], [1.34, 4.86, -0.3], 0.16, { sleeve: 0.62, seg: 8 });
  });
  // 지붕. 네 귀가 서고 처마로 갈수록 벌어진다
  const roof = f.sub([0, 7.2, -1.58]);
  const eave = (x: number, z: number): Knot[] => facets([[-x, -z], [-x, z], [x, z], [x, -z]], 0.05);
  chunk(roof, [2.5, 0.2, 2.0], [0, 0, 0], TR.cast, { bevel: 0.04 });
  roof.shell({
    closed: true, plain: true, paint: TR.shell, caps: [TR.dark, true], bevel: 0.05, bend: 14,
    stations: [{ y: 0.08, ring: eave(1.56, 1.3) }, { y: 0.24, ring: eave(1.36, 1.12) }, { y: 0.62, ring: eave(0.8, 0.66) }, { y: 1.1, ring: eave(0.34, 0.28) }, { y: 1.42, ring: eave(0.16, 0.13) }],
    hem: { width: [0, 0, 0.12, 0], height: 0.05, paint: TR.trim },
  });
  roof.lathe([0, 1.38, 0], [[0.2, 0], [0.24, 0.06], [0.1, 0.14], [0.17, 0.28], [0.1, 0.4], [0.03, 0.72], [0, 0.72]], TR.trim, { seg: 10 });
  // 종과 종추
  swell(f, [0, 6.0, -1.58], [[0.72, 0], [0.62, 0.15], [0.5, 0.46], [0.44, 0.78], [0.33, 0.98], [0.08, 1.08]], TR.trim, { bend: 17 });
  f.lathe([0, 6.0, -1.58], [[0, 0.62], [0.5, 0.4], [0.64, 0.06], [0.66, -0.05], [0.75, -0.05], [0.77, 0.02], [0.7, 0.08]], TR.shell, { seg: 20, paints: { 0: TR.dark, 1: TR.dark, 2: TR.dark } });
  f.lathe([0, 5.84, -1.58], [[0, 0], [0.13, 0.05], [0.16, 0.18], [0.05, 0.3], [0.04, 0.8]], TR.iron, { seg: 8 });
  // 뒤로 내민 태엽통. 살 사이로 감긴 태엽이 보이고, 그 무게가 앞의 포와 맞선다
  const drum = f.sub([0, 3.34, -2.3]);
  drum.lathe([0, 0, 0], [[0, -0.86], [0.5, -0.86], [0.56, -0.78], [0.78, -0.7], [0.86, -0.62], [0.86, 0.4], [0.7, 0.46], [0, 0.46]], TR.cast, { rot: [0, 0, -90], seg: 22, paints: { 1: TR.trim, 3: TR.trim, 4: TR.shell, 5: TR.trim, 6: TR.dark } });
  gear(drum, [0.66, 0, 0], 1.02, 0.18, 20, { rot: [0, 90, 0], spokes: 5, hole: 0.84 });
  drum.tube(Array.from({ length: 11 }, (_, i): Vec3 => { const a = i * 1.05, r = 0.26 + i * 0.044; return [0.55, Math.sin(a) * r, Math.cos(a) * r]; }), 0.05, TR.rod, { steps: 22, seg: 4 });
  chunk(f, [0.9, 0.5, 0.7], [0, 3.1, -1.36], TR.iron, { bevel: 0.06 });
  return s;
}

/** 쇠뇌. 높이 5를 원점으로 위아래로 든다. 눕힌 종이 포구이고, 화살이 그 추다. */
export function turretGun(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0.4, 0]);
  // 틀: 등뼈 하나와 그 위의 미끄럼대 둘
  const beam = (w: number, h: number): Knot[] => [[-w, -h * 0.4], [-w * 0.5, -h], [w * 0.5, -h], [w, -h * 0.4], [w, h], [-w, h]].map(([x, z]) => [x!, -z!, 0.05]);
  f.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.04, rot: [90, 0, 0], stations: [{ y: -1.3, ring: beam(0.36, 0.2) }, { y: 0, ring: beam(0.5, 0.34) }, { y: 3.4, ring: beam(0.42, 0.3) }].map((k) => ({ ...k, at: [0, k.y, 0.52] as Vec3 })) });
  sym(s, (k) => {
    chunk(k, [0.16, 4.7, 0.24], [0.33, 0.3, 1.05], TR.trim, { rot: [90, 0, 0], bevel: 0.03 });
    // 축을 문 귀
    k.lathe([0.5, 0, 0], [[0, 0], [0.42, 0], [0.42, 0.38], [0, 0.38]], TR.iron, { rot: [0, 0, -90], seg: 14 });
  });
  // 포구: 앞으로 눕힌 종. 허리에 테 둘을 두르고, 두꺼운 입술에서 끝난다
  const m = f.sub([0, 0, 3.1], [90, 0, 0]);
  swell(m, [0, 0, 0], [[0.4, 0], [0.8, 0.1], [0.97, 0.42], [1.0, 1.0], [1.07, 1.56], [1.22, 1.98], [1.4, 2.22]], TR.shell, { bend: 14 });
  // 종의 뒤를 막은 판. 들보와 화살이 이 판을 뚫고 나온다
  m.lathe([0, 0, 0], [[0, 0.05], [0.5, 0.05]], TR.dark, { seg: 14 });
  m.lathe([0, 0, 0], [[1.34, 2.12], [1.47, 2.18], [1.5, 2.34], [1.4, 2.42], [1.24, 2.36], [1.04, 1.96], [0.92, 1.4], [0.86, 0.92], [0.56, 0.84], [0.1, 0.9]], TR.trim, { seg: 28, paints: { 4: TR.cast, 5: TR.dark, 6: TR.dark, 7: HOT, 8: EMBER } });
  for (const [y, r] of [[0.62, 0.98], [1.48, 1.05]] as const) m.lathe([0, 0, 0], [[r, y - 0.09], [r + 0.08, y - 0.06], [r + 0.08, y + 0.06], [r, y + 0.09]], TR.trim, { seg: 24 });
  // 화살을 붙드는 안쪽 살 넷
  for (const a of [45, 135, 225, 315]) f.sub([0, 0, 0], [0, 0, a]).extrude([[0.26, 4.0], [0.9, 4.0], [1.0, 4.9], [0.26, 5.2]], 0.09, [0, 0, 0], TR.iron, { rot: [90, 0, 0], bevel: 0 });
  // 화살. 촉의 목만 달아 있다
  f.tube([[0, 0, -1.0], [0, 0, 5.5]], 0.15, TR.iron, { steps: 1, seg: 7 });
  f.lathe([0, 0, 0], [[0.15, 5.4], [0.26, 5.54], [0.24, 5.86], [0.19, 6.1], [0, 6.6]], TR.iron, { rot: [90, 0, 0], seg: 8, paints: { 1: EYE } });
  for (const a of [0, 90, 180, 270]) {
    const g = f.sub([0, 0, 0], [0, 0, a]);
    g.extrude([[0.08, 5.36], [0.42, 5.5], [0.48, 5.8], [0.2, 6.42], [0.01, 7.0], [0.01, 6.4], [0.14, 5.9]], 0.12, [0, 0, 0], TR.trim, { rot: [90, 0, 0], bevel: 0.03 });
    g.extrude([[0.12, -1.0], [0.44, -1.24], [0.44, -0.5], [0.12, 0.1]], 0.05, [0, 0, 0], TR.shell, { rot: [90, 0, 0], bevel: 0 });
  }
  // 겨누는 외눈. 종의 어깨에 얹은 짧은 망원경이다
  const eye = f.sub([0, 1.72, 4.7]);
  eye.extrude([[-0.62, -0.72], [0.34, -0.64], [0.3, -0.2], [-0.34, -0.2]], 0.24, [0, 0, 0], TR.cast, { rot: [0, -90, 0], bevel: 0.05 });
  eye.lathe([0, 0, 0], [[0, -0.72], [0.2, -0.7], [0.24, -0.5], [0.3, -0.42], [0.32, 0.36], [0.4, 0.44], [0.4, 0.62], [0.33, 0.66], [0.27, 0.6], [0.24, 0.4]], TR.shell, { rot: [90, 0, 0], seg: 16, paints: { 0: TR.trim, 1: TR.cast, 2: TR.trim, 4: TR.trim, 5: TR.trim, 6: TR.trim, 7: TR.dark, 8: TR.dark } });
  eye.lathe([0, 0, 0], [[0.26, 0.4], [0.17, 0.5], [0, 0.54]], EYE, { rot: [90, 0, 0], seg: 12 });
  // 활대: 겹판 용수철. 뿌리에서 넷, 끝에서 하나고 끝이 앞으로 말린다
  const line: readonly Flat[] = [[0, 0], [0.8, 0.02], [1.6, -0.14], [2.4, -0.45], [3.15, -0.9], [3.7, -1.3], [4.12, -1.52], [4.48, -1.46], [4.72, -1.16]];
  sym(s, (k) => {
    const w = k.sub([0.96, 0.4, 3.9]);
    const leaf = (count: number, lift: number, deep: number, extra: number, i: number): void => {
      const part = line.slice(0, count).map(([x, z]): Flat => [x, z + lift]);
      taper(w, band(part, (t) => deep * (1 - t * 0.3)), (x) => 0.66 - x * 0.082 + extra, TR.trim, i % 2 ? TR.cast : TR.shell, 0.035, [90, 0, 0]);
    };
    leaf(9, 0, 0.2, 0, 0);
    leaf(6, 0.2, 0.18, 0.06, 1);
    leaf(5, 0.38, 0.18, 0.12, 2);
    leaf(3, 0.56, 0.18, 0.18, 3);
    for (const [x, z, a, d] of [[1.3, 0.22, -7, 0.86], [2.7, -0.42, -28, 0.56]] as const) chunk(w, [0.2, 0.86 - x * 0.08, d], [x, 0, z], TR.trim, { rot: [0, -a, 0], bevel: 0.04 });
    // 활의 뿌리를 문 턱
    chunk(w, [0.94, 0.62, 0.8], [0.32, 0, 0.24], TR.cast, { rot: [0, 0, -90], top: 0.8, bevel: 0.12 });
    // 시위
    w.lathe([4.6, 0, -1.36], [[0, -0.28], [0.13, -0.22], [0.13, 0.22], [0, 0.28]], TR.trim, { seg: 8 });
    const tip = f.back(w.at([4.6, 0, -1.42]));
    k.sub([0, 0.4, 0]).tube([tip, [0.16, 0.26, -1.05]], 0.05, TR.rod, { steps: 1, seg: 5 });
  });
  // 시위를 문 걸쇠와, 그것을 당기는 톱니 막대
  chunk(f, [0.74, 0.36, 0.4], [0, 0.24, -1.1], TR.cast, { edge: TR.trim });
  for (let i = 0; i < 9; i++) f.extrude([[-0.12, 0], [0.12, 0], [0.05, 0.14], [-0.05, 0.14]], 0.3, [0, -0.81, 0.3 + i * 0.3], TR.trim, { rot: [180, 90, 0], bevel: 0 });
  return s;
}
