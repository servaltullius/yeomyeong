// 문지기 거상. 성문을 막던 요새가 네 다리로 일어섰다. 돌 홍예 속에 황동 문짝 두 장이 닫혀 있고, 부채창에 외눈이 박혔다.
import { arc, facets, oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { DEG, Frame, RU } from './brass';
import { sym } from './plates';
import { axle, band, bow, chunk, EMBER, EYE, flow, gear, HOT, pipe, rivets, strut, swell, tick, TR, type Flat } from './troopersKit';

/** 홍예의 눌린 정도. 나팔이 그 위로 고개를 숙일 틈을 남긴다. */
const FLAT = 0.86;
const vault = (r: number, n: number): Flat[] => bow(90, -90, r, n).map(([x, y]): Flat => [x, y * FLAT]);

/** 문. 겉이 +z를 본다. 홍예의 한가운데(높이 6.5)가 원점이다. */
function gate(s: Sink, at: Vec3): void {
  const f = new Frame(s, at);
  // 돌 홍예. 쐐기돌이 가장 크고 앞으로 나온다
  for (let i = -4; i <= 4; i++) {
    const [a, key] = [i * 20 * DEG, i ? 0 : 1], [x, y] = [Math.sin(a) * 3.1, Math.cos(a) * 3.1 * FLAT];
    const lean = Math.atan2(Math.sin(a) * FLAT, Math.cos(a)) / DEG, wide = Math.hypot(Math.cos(a), Math.sin(a) * FLAT) * 0.95;
    chunk(f, [wide + key * 0.04, 0.8 + key * 0.2, 1.0 + key * 0.34], [x, y + key * 0.08, key * 0.12], i % 2 ? RU.stone : RU.stoneDark, { rot: [0, 0, -lean], top: 1.26, bevel: 0.07 });
  }
  // 부채창: 어두운 속에 살이 눈에서 퍼져 나간다
  f.extrude(vault(2.8, 12), 0.2, [0, 0, -0.3], TR.dark, { bevel: 0 });
  const ey = 1.12;
  for (const a of [-104, -70, -36, 0, 36, 70, 104]) {
    // 눈에서 이쪽으로 나아가 홍예의 안쪽에 닿는 거리
    const [p, q, e] = [Math.sin(a * DEG), Math.cos(a * DEG) / FLAT, ey / FLAT], n = p * p + q * q;
    const far = (Math.sqrt((q * e) ** 2 - n * (e * e - 2.8 ** 2)) - q * e) / n;
    chunk(f, [0.2, far - 0.7, 0.3], [Math.sin(a * DEG) * (far + 0.7) / 2, ey + Math.cos(a * DEG) * (far + 0.7) / 2, 0], TR.cast, { rot: [0, 0, -a], top: 1.5, bevel: 0.05 });
  }
  // 외눈. 두꺼운 테를 두른 깊은 통의 바닥에 렌즈가 있다
  const eye = f.sub([0, ey, 0]);
  eye.lathe([0, 0, 0], [[0.86, -0.3], [0.88, 0.34], [0.98, 0.42], [0.98, 0.62], [0.86, 0.72], [0.68, 0.66], [0.6, 0.12], [0.46, 0.08]], TR.cast, { rot: [90, 0, 0], seg: 24, paints: { 1: TR.trim, 2: TR.trim, 3: TR.trim, 4: TR.trim, 5: TR.dark, 6: TR.dark } });
  eye.lathe([0, 0, 0], [[0.5, 0.08], [0.33, 0.22], [0, 0.28]], EYE, { rot: [90, 0, 0], seg: 16 });
  // 문틀의 위아래 들보
  chunk(f, [5.5, 0.4, 0.62], [0, -0.04, 0.18], TR.cast, { bevel: 0.08 });
  chunk(f, [5.7, 0.44, 0.9], [0, -3.66, 0.16], TR.cast, { edge: TR.trim, bevel: 0.08 });
  sym(s, (k) => {
    const g = k.sub(at);
    for (const y of [-0.62, -1.78, -2.94]) chunk(g, [0.84, 1.1, 0.96], [3.12, y, 0], y === -1.78 ? RU.stone : RU.stoneDark, { bevel: 0.07 });
    const leaf = (bulge: number): Knot[] => [[0.03, 0.56 + bulge], [0.9, 0.52 + bulge], [1.8, 0.38 + bulge * 0.8], [2.66, 0.1]];
    const door = g.shell({ thick: 0.18, plain: true, paint: TR.shell, back: TR.dark, out: [0, 0, 1], bevel: 0.06, bend: 12, stations: [{ y: -3.5, ring: leaf(0) }, { y: -1.9, ring: leaf(0.22) }, { y: -0.24, ring: leaf(0.04) }], hem: { width: [0.13, 0.13, 0.13, 0.13], height: 0.06, paint: TR.trim } });
    // 문짝을 가로지르는 돌쩌귀 띠
    for (const t of [0.2, 0.8]) {
      g.shell({ thick: 0.07, plain: true, paint: TR.cast, back: TR.dark, out: [0, 0, 1], bevel: 0.025, bend: 14, stations: [-0.17, 0.17].map((d) => ({ y: -3.5 + 3.26 * t + d, ring: [[0.5, 0.74], [1.4, 0.68], [2.66, 0.28]] as Knot[] })), lo: [[0, 0.5], [0.16, 0]], hi: [[0, 0.5], [0.16, 1]] });
      for (const x of [0.36, 0.58, 0.8]) g.onto(door.stand(x, t, 0.05)).lathe([0, 0, 0], [[0.085, 0], [0.085, 0.05], [0, 0.09]], TR.trim, { seg: 6 });
    }
    // 빗장을 문 꺾쇠
    chunk(g, [0.34, 0.86, 0.5], [1.3, -1.92, 0.78], TR.iron, { bevel: 0.07 });
  });
  // 두 문짝을 잠근 빗장
  chunk(f, [4.1, 0.42, 0.3], [0, -1.92, 0.94], TR.cast, { edge: TR.trim, bevel: 0.07 });
  // 문 밑으로 내려온 창살. 가운데가 가장 길다
  for (const [x, low] of [[0, -5.5], [-0.76, -5.3], [0.76, -5.3], [-1.52, -5.0], [1.52, -5.0], [-2.28, -4.6], [2.28, -4.6]] as const) f.extrude([[-0.04, low], [0.04, low], [0.16, low + 0.42], [0.16, -3.7], [-0.16, -3.7], [-0.16, low + 0.42]], 0.24, [x, 0, 0.16], TR.iron, { bevel: 0.04, edgePaint: TR.cast });
  chunk(f, [4.9, 0.2, 0.36], [0, -4.2, 0.16], TR.trim, { bevel: 0.05 });
  chunk(f, [3.3, 0.18, 0.36], [0, -4.74, 0.16], TR.trim, { bevel: 0.05 });
}

/** 몸. 바닥이 원점이다. 밑이 벌어진 성벽에 성가퀴를 두르고, 네 귀의 둥근 탑이 다리를 인다. */
export function bastionHull(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const wall = (rx: number, rz: number): Knot[] => oval(rx, rz, 3.6, 8);
  const keep = f.shell({ closed: true, plain: true, paint: TR.shell, caps: [TR.cast, TR.cast], bevel: 0.08, bend: 12, stations: [
    { at: [0, 3.4, -0.6], ring: wall(2.86, 3.6) }, { at: [0, 3.9, -0.6], ring: wall(3.2, 4.0) }, { at: [0, 5.2, -0.6], ring: wall(3.08, 3.88) },
    { at: [0, 6.9, -0.6], ring: wall(2.86, 3.64) }, { at: [0, 8.36, -0.6], ring: wall(2.8, 3.56) },
  ], hem: { width: [0, 0, 0.26, 0], height: 0.1, paint: TR.cast } });
  // 성가퀴. 벽보다 밖으로 나와, 나팔의 뿌리가 그 안으로 내려앉는다
  const top = f.shell({ closed: true, thick: 0.3, plain: true, paint: TR.shell, back: TR.cast, bevel: 0.07, bend: 14, stations: [
    { at: [0, 7.7, -0.6], ring: wall(2.92, 3.68) }, { at: [0, 8.12, -0.6], ring: wall(3.12, 3.92) }, { at: [0, 8.86, -0.6], ring: wall(3.12, 3.92) },
  ], hem: { width: [0, 0, 0.14, 0.12], height: 0.06, paint: TR.trim } });
  for (const a of [0, 0.055, 0.11, 0.165, 0.22, 0.335, 0.39]) for (const t of a ? [a, 1 - a] : [a]) chunk(f.onto(top.stand(t, 0.96, -0.15)), [0.74, 0.32, 0.92], [0, 0, 0.36], TR.shell, { bevel: 0.07 });
  // 문을 품은 앞채. 홍예와 같은 둥근 어깨로 성벽까지 이어진다
  f.extrude([[-2.7, -3.0], [2.7, -3.0], [2.96, -2.5], ...vault(2.96, 14), [-2.96, -2.5]], 1.9, [0, 6.5, 2.95], TR.cast, { edgePaint: TR.shell, bevel: 0.05 });
  gate(s, [0, 6.5, 4.0]);
  // 배 밑: 붉은 불판과 늘어진 사슬
  f.lathe([0, 3.46, -0.6], [[0, -0.04], [0.7, -0.04], [1.16, -0.05], [1.24, -0.22], [1.44, -0.24], [1.56, -0.1], [1.7, 0.1]], TR.cast, { seg: 24, paints: { 0: EMBER, 1: HOT, 2: TR.dark, 3: TR.trim, 4: TR.trim } });
  for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) chunk(f, [0.16, 0.2, 2.5 - Math.abs(x) * 0.9], [x, 3.32, -0.6], TR.iron, { bevel: 0 });
  sym(s, (k) => {
    // 네 귀의 둥근 탑. 성벽에 붙어 서고, 다리가 그 머리에서 돈다. 바깥으로 살 쏘는 틈이 났다
    for (const z of [3.12, -3.36]) {
      const t = k.sub([3.86, 0, z]);
      t.lathe([0, 0, 0], [[0, 3.24], [0.6, 3.3], [1.24, 3.5], [1.36, 3.62], [1.36, 3.84], [1.24, 3.94], [1.1, 5.3], [1.3, 5.56], [1.3, 5.84], [1.18, 5.94], [0.8, 5.96], [0.68, 6.2], [0, 6.24]], TR.cast, { seg: 18, paints: { 2: TR.trim, 3: TR.trim, 4: TR.trim, 5: TR.shell, 6: TR.shell, 7: TR.trim, 8: TR.trim, 10: TR.trim } });
      chunk(k, [1.5, 1.9, 1.5], [2.96, 4.7, z * 0.84], TR.cast, { bevel: 0.08 });
      for (const a of z > 0 ? [30, 100] : [80, 150]) {
        const slit = t.sub([0, 4.72, 0], [0, a, 0]);
        chunk(slit, [0.36, 0.9, 0.2], [0, 0, 1.12], TR.cast, { rot: [-5, 0, 0], bevel: 0.05 });
        tick(slit, [0, 0, 1.23], [-5, 0, 0], 0.11, 0.62, TR.dark);
      }
    }
    // 옆벽: 큰 톱니 하나와 그것을 돌리는 크랭크
    gear(k, [3.5, 5.5, -0.1], 1.62, 0.32, 22, { rot: [0, 90, 0], spokes: 6, hole: 0.8 });
    k.lathe([3.04, 5.5, -0.1], [[1.74, 0], [1.74, 0.22], [1.3, 0.26]], TR.dark, { rot: [0, 0, -90], seg: 20 });
    k.lathe([3.68, 6.12, 0.7], [[0.2, -0.1], [0.2, 0.22], [0, 0.24]], TR.trim, { rot: [0, 0, -90], seg: 8 });
    strut(k, [3.5, 8.0, -1.9], [3.74, 6.12, 0.7], 0.26, { sleeve: 0.52 });
    // 굴뚝 둘. 아가리가 미사일을 쏘아 올린다. 뒤의 것은 화구에서 휘어 나온 연도다
    for (const [x, z, r, low] of [[2.6, -2.4, 0.44, 8.2], [3.6, -3.6, 0.5, 9.4]] as const) {
      k.lathe([x, 0, z], [[r * 0.84, low], [r * 0.84, 10.9], [r, 11.0], [r, 11.3], [r * 0.84, 11.4], [r * 0.9, 11.9], [r * 1.2, 12.2], [r * 0.86, 12.2], [r * 0.66, 11.7], [r * 0.6, 11.1], [0, 11.1]], TR.cast, { seg: 14, paints: { 1: TR.trim, 2: TR.trim, 3: TR.trim, 5: TR.trim, 6: TR.trim, 7: TR.dark, 8: HOT, 9: TR.dark } });
    }
    pipe(k, [[1.7, 7.5, -4.62], [2.7, 7.62, -4.6], [3.45, 8.3, -4.0], [3.6, 9.2, -3.62], [3.6, 9.7, -3.6]], 0.42, TR.cast, 8, 12);
    chunk(k, [1.7, 0.3, 0.26], [3.1, 10.2, -3.0], TR.trim, { rot: [0, 50, 0], bevel: 0.05 });
    // 사슬
    for (let i = 0; i < 6; i++) k.extrude([[-0.1, -0.2], [0.1, -0.2], [0.17, 0], [0.1, 0.2], [-0.1, 0.2], [-0.17, 0]], 0.09, [1.95, 3.4 - i * 0.31, 1.2], TR.rod, { rot: [0, i % 2 ? 90 : 0, 0], bevel: 0 });
  });
  // 등의 화구와, 그 위에 누운 증기통. 연기는 통의 양 끝에서 굴뚝으로 간다
  const back = f.sub([0, 5.5, -4.6], [0, 180, 0]);
  back.lathe([0, 0, 0], [[1.36, -0.5], [1.32, 0.16], [1.2, 0.32], [1.0, 0.34], [0.88, 0.22], [0.82, 0.02], [0.5, 0.02], [0, 0.02]], TR.cast, { rot: [90, 0, 0], seg: 24, paints: { 1: TR.trim, 2: TR.trim, 3: TR.trim, 4: TR.dark, 5: HOT, 6: EMBER } });
  for (const x of [-0.42, 0, 0.42]) chunk(back, [0.18, 1.76 - Math.abs(x) * 0.7, 0.18], [x, 0, 0.18], TR.iron, { bevel: 0.04 });
  f.lathe([0, 7.5, -4.62], [[0.44, -1.86], [0.58, -1.8], [0.58, -1.6], [0.52, -1.56], [0.66, -1.2], [0.7, 0], [0.66, 1.2], [0.52, 1.56], [0.58, 1.6], [0.58, 1.8], [0.44, 1.86]], TR.shell, { rot: [0, 0, 90], seg: 18, paints: { 0: TR.trim, 1: TR.trim, 2: TR.trim, 7: TR.trim, 8: TR.trim, 9: TR.trim } });
  chunk(f, [1.3, 0.7, 0.8], [0, 6.86, -4.5], TR.cast, { bevel: 0.08 });
  rivets(f, keep, [0.8, 0.82, 0.84, 0.16, 0.18, 0.2].map((x) => [x, 0.14]), 0.09);
  return s;
}

/** 무기. 높이 8.5가 원점이고 위아래로 든다. 지붕을 건너는 홍예 멍에가 나팔을 이고, 양 끝에 관 다발을 매단다. */
export function bastionGuns(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 2.7, 0]);
  // 나팔. 뿌리의 둥근 울림통에서 나와 꽃처럼 벌어진다
  swell(f, [0, 0, -1.2], [[0.2, -0.96], [0.7, -0.74], [0.98, 0], [0.78, 0.64], [0.48, 1.0]], TR.shell, { rot: [90, 0, 0], bend: 15 });
  f.lathe([0, 0, -1.2], [[0.96, -0.11], [1.06, -0.09], [1.06, 0.09], [0.96, 0.11]], TR.trim, { rot: [90, 0, 0], seg: 24 });
  f.lathe([0, 0, -1.2], [[0, -1.14], [0.22, -1.12], [0.28, -0.86]], TR.trim, { rot: [90, 0, 0], seg: 10 });
  swell(f, [0, 0, 0], [[0.5, -0.4], [0.42, 1.6], [0.44, 4.2], [0.58, 6.6], [0.86, 8.2], [1.52, 9.3]], TR.shell, { rot: [90, 0, 0], bend: 10 });
  f.lathe([0, 0, 0], [[1.5, 9.22], [1.6, 9.3], [1.6, 9.4], [1.48, 9.44], [1.1, 8.9], [0.72, 8.2], [0.5, 7.2], [0, 7.2]], TR.trim, { rot: [90, 0, 0], seg: 28, paints: { 4: TR.cast, 5: HOT, 6: EMBER } });
  for (const [z, r] of [[1.4, 0.43], [4.6, 0.46]] as const) f.lathe([0, 0, z], [[r, -0.16], [r + 0.12, -0.12], [r + 0.12, 0.12], [r, 0.16]], TR.trim, { rot: [90, 0, 0], seg: 18 });
  // 멍에
  const yoke = flow([[3.5, -0.5], [3.5, 0.3], [3.2, 1.2], [2.4, 1.95], [1.3, 2.3], [0, 2.36]], 2);
  const over: Flat[] = [...yoke, ...yoke.slice(0, -1).reverse().map(([x, y]): Flat => [-x, y])];
  new Frame(s, [0, 0, 0]).extrude(band(over, () => 0.62), 0.6, [0, 0, 0], TR.shell, { bevel: 0.09 });
  sym(s, (k) => {
    k.lathe([3.5, 0, 0], [[0, -0.42], [0.6, -0.4], [0.6, 0.16], [0.52, 0.26], [0.3, 0.26], [0.24, 0.36], [0, 0.36]], TR.cast, { rot: [0, 0, -90], seg: 16, paints: { 2: TR.trim, 4: TR.trim, 5: TR.trim } });
    k.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.05, bend: 24, stations: [{ at: [3.5, -0.1, 0.1], rot: [0, 0, 0], ring: oval(0.3, 0.42, 3, 6) }, { at: [3.95, -0.8, 0.4], rot: [0, 0, 35], ring: oval(0.3, 0.44, 3, 6) }, { at: [4.4, -1.2, 0.6], rot: [0, 0, 60], ring: oval(0.3, 0.5, 3, 6) }] });
    // 돌아가는 관 다발
    const g = k.sub([4.4, -1.24, 0]);
    g.lathe([0, 0, 0], [[0, -0.2], [0.3, -0.18], [0.46, 0.04], [0.46, 1.2], [0.38, 1.34], [0.16, 1.4]], TR.cast, { rot: [90, 0, 0], seg: 16, paints: { 0: TR.trim, 2: TR.shell, 3: TR.trim } });
    for (let i = 0; i < 6; i++) g.lathe([Math.sin(i * 60 * DEG) * 0.21, Math.cos(i * 60 * DEG) * 0.21, 0], [[0.09, 1.3], [0.09, 4.58], [0.05, 4.6], [0.05, 4.3], [0, 4.3]], TR.rod, { rot: [90, 0, 0], seg: 7, paints: { 1: TR.trim, 2: TR.dark, 3: HOT } });
    for (const z of [2.5, 4.0]) g.lathe([0, 0, z], [[0, -0.09], [0.31, -0.09], [0.33, 0], [0.31, 0.09], [0, 0.09]], TR.trim, { rot: [90, 0, 0], seg: 14, paints: { 0: TR.cast, 3: TR.cast } });
  });
  strut(f, [0, 0.62, 0.1], [0, 0.6, 4.5], 0.19, { sleeve: 0.5 });
  return s;
}

/** 허벅지. 몸에서 무릎까지 치켜 오른다. 다리가 내려앉으면 앞뒤가 뒤집히므로 두 면이 같다. */
export function bastionThigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 뿌리는 옆으로 넓고 위아래로 납작하다. 바로 위로 관 다발이 지나간다
  axle(f, [0, 0, 0], 0.46, 1.8, { seg: 12, body: TR.shell });
  f.shell({ closed: true, plain: true, paint: TR.iron, bevel: 0.05, bend: 20, stations: [
    { y: -4.4, ring: oval(0.56, 0.6, 2.4, 6) }, { y: -2.6, ring: oval(0.7, 0.74, 2.4, 6) }, { y: -1.2, ring: oval(0.82, 0.54, 2.6, 6) }, { y: -0.1, ring: oval(0.62, 0.32, 2.6, 6) },
  ] });
  // 위아래를 덮은 휜 판 두 장. 사이로 유압 통이 보인다
  const cover = (w: number, d: number): Knot[] => arc(-68, 68, w, d, { n: 6, pow: 2.4 });
  for (const a of [0, 180]) f.sub([0, 0, 0], [0, a, 0]).shell({ thick: 0.15, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.06, bend: 12, stations: [{ y: -4.5, ring: cover(0.86, 0.8) }, { y: -3.0, ring: cover(1.18, 1.14) }, { y: -1.2, ring: cover(1.0, 0.76) }], lo: [[0, 0.1], [0.5, 0], [1, 0.1]], hi: [[0, 0.92], [0.5, 1], [1, 0.92]], hem: { width: [0, 0, 0.16, 0.16], height: 0.07, paint: TR.trim } });
  sym(s, (k) => {
    strut(k, [0.9, -1.75, 0], [0.86, -4.3, 0], 0.22, { sleeve: 0.62 });
    // 무릎을 무는 두 볼
    k.extrude([[-0.44, -3.5], [0.44, -3.5], ...bow(70, 290, 0.7, 7, 0, -5.2)], 0.24, [0.98, 0, 0], TR.cast, { rot: [0, -90, 0], bevel: 0.06 });
  });
  return s;
}

/** 정강이. 무릎이 원점이다. 굵은 기둥이 아래로 갈수록 가늘어지고, 안쪽에는 발목을 미는 유압 통이 드러난다. */
export function bastionShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  gear(f, [0, 0, 0], 1.1, 0.5, 18, { rot: [0, 90, 0], spokes: 0, from: -7, to: 8 });
  axle(f, [0, 0, 0], 0.5, 2.5, { seg: 14 });
  f.lathe([0, 0, 0], [[0, -7.0], [0.44, -7.0], [0.54, -6.8], [0.54, -6.3], [0.44, -6.1], [0.5, -2.0], [0.66, -1.2], [0.6, -0.6], [0, -0.6]], TR.iron, { seg: 14, paints: { 1: TR.trim, 2: TR.cast, 3: TR.trim } });
  // 바깥을 덮은 큰 판. 끝이 뾰족하게 내려와 아래의 발목판을 덮는다. 뒤는 짧은 판 하나만 둔다
  const plate = (w: number, d: number, k: number, span = 112): Knot[] => [...arc(-span, -16, w, d, { n: 4, pow: 2.3 }), [0, d + k, 0.06], ...arc(16, span, w, d, { n: 4, pow: 2.3 })];
  const greave = f.shell({ thick: 0.17, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.06, bend: 12, stations: [{ y: -5.1, ring: plate(0.86, 0.9, 0.16) }, { y: -3.6, ring: plate(1.0, 1.06, 0.22) }, { y: -2.0, ring: plate(1.2, 1.3, 0.26) }, { y: -0.75, ring: plate(1.24, 1.32, 0.12) }], lo: [[0, 0.2], [0.5, 0, 1], [1, 0.2]], hi: [[0, 0.86], [0.5, 1], [1, 0.86]], hem: { width: [0, 0, 0.17, 0.18], height: 0.08, paint: TR.trim } });
  rivets(f, greave, [0.62, 0.66, 0.7].map((x) => [x, 0.84]), 0.075);
  f.shell({ thick: 0.12, plain: true, paint: TR.cast, back: TR.dark, bevel: 0.05, bend: 18, stations: [{ y: -6.36, ring: plate(0.74, 0.76, 0.06, 126) }, { y: -5.4, ring: plate(0.68, 0.7, 0.1, 126) }, { y: -4.3, ring: plate(0.74, 0.76, 0.12, 126) }], hem: { width: [0, 0, 0.16, 0], height: 0.07, paint: TR.trim } });
  f.shell({ thick: 0.13, plain: true, paint: TR.cast, back: TR.dark, bevel: 0.05, bend: 18, stations: [{ y: -3.3, ring: arc(134, 226, 0.92, 1.0, { n: 4 }) }, { y: -1.3, ring: arc(134, 226, 1.06, 1.14, { n: 4 }) }], hem: { width: [0, 0, 0.14, 0], height: 0.06, paint: TR.trim } });
  strut(f, [0, -3.0, -0.76], [0, -6.5, -0.62], 0.26, { sleeve: 0.5 });
  // 무릎 덮개. 톱니의 앞을 감싼다
  f.shell({ thick: 0.15, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.05, bend: 18, rot: [0, 0, 90], stations: [-0.8, 0, 0.8].map((y) => ({ y, ring: arc(-20, 96, 1.42 - Math.abs(y) * 0.16, 1.42 - Math.abs(y) * 0.16, { n: 5 }).map(([x, z]): Knot => [x, z]) })), hem: { width: [0.12, 0.12, 0, 0], height: 0.06, paint: TR.trim } });
  // 무릎 덮개를 굴대에 매단 까치발. 톱니의 양옆에 선다
  sym(s, (k) => void k.extrude([[0.1, -0.34], [1.12, 0.56], [0.72, 1.06], [-0.3, 0.2]], 0.13, [0.6, 0, 0], TR.cast, { rot: [0, -90, 0], bevel: 0.03 }));
  axle(f, [0, -7.3, 0], 0.46, 1.5, { seg: 10 });
  return s;
}

/** 발. 발목이 원점이고 바닥은 1.2 아래다. 둥근 주춧대에서 네 갈고리가 벌어진다. 네 다리가 방향을 함께 쓰므로 네 쪽이 같다. */
export function bastionFoot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -1.02], [0.84, -1.02], [0.94, -1.18], [1.24, -1.18], [1.34, -1.04], [1.7, -1.06], [1.86, -1.2], [2.0, -1.1], [1.94, -0.86], [1.6, -0.66], [1.06, -0.5], [0.8, -0.26], [0.72, 0.16], [0.56, 0.24]], TR.cast, { seg: 24, paints: { 0: TR.dark, 1: TR.iron, 2: TR.iron, 3: TR.iron, 4: TR.dark, 5: TR.iron, 6: TR.iron, 7: TR.trim, 8: TR.shell, 9: TR.shell, 11: TR.trim, 12: TR.trim } });
  const claw = (w: number, d: number): Knot[] => facets([[-w, -d], [-w, d * 0.2], [0, d], [w, d * 0.2], [w, -d]]);
  for (const a of [45, 135, 225, 315]) {
    const g = f.sub([0, 0, 0], [0, a, 0]);
    g.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.05, bend: 24, stations: [
      { at: [0, -0.5, 1.0], rot: [90, 0, 0], ring: claw(0.4, 0.3) }, { at: [0, -0.36, 1.86], rot: [102, 0, 0], ring: claw(0.46, 0.34) },
      { at: [0, -0.7, 2.6], rot: [132, 0, 0], ring: claw(0.34, 0.28) }, { at: [0, -1.18, 2.98], rot: [150, 0, 0], ring: claw(0.12, 0.1) },
    ] });
    g.lathe([0, -0.26, 1.34], [[0, -0.6], [0.2, -0.6], [0.2, 0.6], [0, 0.6]], TR.trim, { rot: [0, 0, 90], seg: 10 });
  }
  return s;
}
