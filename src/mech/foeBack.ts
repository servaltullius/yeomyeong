// 묵언의 등. 크기가 다른 화로 둘이 등뼈 양옆에 매달리고, 그 위로 높이가 다른 굴뚝이 선다. 모두 쇠널을 둘러 엮었다. 화로의 몸통과 굴뚝은 그을었고, 굴뚝의 맨 밑 토막에만 구리빛이 남았다.
import type { Knot, Shell } from '../geo/shell';
import { Sink, type Paint } from '../geo/solid';
import { DEG, type Frame } from './brass';
import { bone, boss, carve, flue, forge, gearShard, girdle, onSide, torn } from './foeKit';
import { MU, MUTE_KIT } from './foePaint';
import { hose } from './works';

/** 화로를 등뼈에 붙드는 가로대 둘. */
export function straps(f: Frame): void {
  bone(f, [[0.3, 0.98, -0.2], [0.9, 0.96, -0.4], [1.34, 0.7, -0.66]], [[0.5, 0.42], [0.42, 0.36], [0.52, 0.4]], MU.frame, [0, 1, 0], { pow: 4 });
  bone(f, [[0.3, -0.36, 0.36], [0.8, -0.3, -0.1], [1.3, -0.16, -0.6]], [[0.36, 0.32], [0.32, 0.28], [0.4, 0.32]], MU.frame, [0, 1, 0], { pow: 4 });
}

/** 화로의 모가 서는 각도. 뒤(180도)의 좁은 한 칸이 터지는 자리다. */
const EDGES = [-120, -72, -24, 24, 72, 120] as const;
const spot = (a: number, r: number): [number, number] => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];

/** 화로의 둘레를 두른 두꺼운 통 한 토막. 늘 그을었다. rows는 [높이, 반지름]이다. */
const barrel = (g: Frame, rows: readonly (readonly [number, number])[]): Shell =>
  g.shell({ closed: true, thick: 0.2, back: MU.pit, bend: 14, bevel: 0.06, plain: true, paint: MU.ash, stations: rows.map(([y, r]) => ({ y, ring: [-168, ...EDGES, 168].map((a): Knot => [...spot(a, r), 0.05]) })) });

/** 모난 통을 조이는 굵은 띠. 통의 편평한 면까지 들어가 틈으로 안이 비치지 않는다. */
const band = (g: Frame, y: number, r: number, h: number, paint: Paint): void =>
  void g.lathe([0, y, 0], [[r * 0.8, -h * 0.5], [r + 0.02, -h * 0.5], [r + 0.09, -h * 0.3], [r + 0.09, h * 0.3], [r + 0.02, h * 0.5], [r * 0.8, h * 0.5]], paint, { seg: Math.round(12 + r * 12) });

/** 띠에 두른 굵은 대갈못. */
function studs(g: Frame, y: number, r: number, count: number, from = 0): void {
  for (let i = 0; i < count; i++) {
    const a = from + (i * 360) / count, [x, z] = spot(a, r + 0.08);
    boss(g.sub([x, y, z], [90, a, 0]), 0.095);
  }
}

/** 불을 뿜는 화로. 아래의 입은 y = -1.2에 있다. 큰 것은 등이 세로로 찢겨 속불이 보인다. 뒤에서 본 몸에서 불은 여기 한 곳뿐이다. */
function furnace(f: Frame, big: boolean): void {
  const g = f.sub([1.86, 0, -0.96], [0, big ? 28 : 30, 0]);
  const R = big ? 1.18 : 0.86, top = 0.86;
  if (big) {
    barrel(g, [[-0.78, R * 0.7], [-0.46, R], [-0.3, R]]);
    // 앞에서 돌아온 통의 벽이 등에서 세로로 찢겼다. 벽은 끝까지 서서 굴뚝을 받치고, 찢긴 끝만 바깥으로 젖혀졌다
    girdle(g, [0, 0, 0], [-170, 168], R, R, (q) => {
      const curl = Math.max(0, Math.abs(q - 0.5) * 2 - 0.8);
      return [[-0.38, curl * 0.3], [0.3, curl], [0.98, curl * 0.5, 0.06], [1.3, -0.2]];
    }, MU.ash, {
      n: 13, thick: 0.24, back: MU.hot, bend: 14, plain: true,
      lo: torn(0, [0, 0], [0.12, 0.01], [0.26, 0.055], [0.42, 0.02], [0.56, 0.065], [0.76, 0.015], [1, 0]), hi: torn(1, [0, 0], [0.14, 0.02], [0.3, 0.01], [0.44, 0.06], [0.62, 0.02], [0.74, 0.055], [1, 0]),
    });
    // 터지며 바깥으로 말린 쇠 조각들
    for (const [a, y, long, up] of [[-164, 0.72, 0.5, 0.2], [-166, 0.2, 0.36, -0.12], [163, 0.44, 0.52, 0.06], [165, -0.12, 0.34, -0.16], [161, 0.92, 0.3, 0.2]] as const) {
      const s = Math.sign(a), [px, pz] = spot(a, R - 0.06), [qx, qz] = spot(a - s * 6, R + long * 0.62), [ex, ez] = spot(a - s * 20, R + long * 0.8);
      forge(g, [[px, y, pz], [qx, y + up * 0.5, qz], [ex, y + up, ez]], [[0.4, 0.14], [0.3, 0.11], [0.06, 0.04]], MU.ash, [-s, 0, -0.4], { side: 0.3 });
    }
    // 속은 깊은 데만 타고, 가까운 벽은 벌겋게 달았다. 밑은 막아, 올려다봐도 속불이 새지 않는다
    g.lathe([0, 0, 0], [[0, -0.6], [R * 0.66, -0.6], [R * 0.97, -0.36], [R * 0.62, -0.28], [R * 0.62, 0.02], [R * 0.56, 0.5], [R * 0.6, 0.86], [R * 0.5, 1.14], [0, 1.18]], MU.hot, { seg: 18, paints: { 0: MU.pit, 1: MU.pit, 2: MU.pit, 4: MU.fire, 7: MU.pit } });
    // 틈을 가로지른 굵은 살 둘
    for (const [y, tilt] of [[0.06, 8], [0.62, -6]] as const) g.box([0.96, 0.17, 0.2], [0, y, -R * 0.86], MU.frame, { rot: [0, 0, tilt], bevel: 0.03 });
  } else {
    // 작은 쪽은 문을 닫아걸고 빗장을 질렀다
    barrel(g, [[-0.78, R * 0.74], [-0.4, R], [top - 0.4, R], [top, R * 0.62]]);
    g.lathe([0, 0, 0], [[R * 0.7, top - 0.12], [0, top - 0.12]], MU.pit, { seg: 14 });
    const d = g.sub([0, 0.04, -R * 0.9], [0, 180, 0]);
    d.box([0.86, 0.62, 0.2], [0, 0, 0.02], MU.iron, { bevel: 0.05 });
    d.box([1.2, 0.2, 0.2], [0, 0, 0.14], MU.under, { rot: [0, 0, 7], bevel: 0.05 });
  }
  band(g, -0.38, R, 0.3, MU.iron);
  band(g, big ? 1.02 : top - 0.4, big ? R * 0.98 : R, 0.28, MU.under);
  // 아래로 뿜는 입. 등뼈 쪽으로 조금 기울었고, 굵은 창살 사이로만 속이 보인다. 작은 쪽은 몸을 숙이면 뒤를 보므로 불 없이 달군 바닥만 둔다
  const n = f.sub([1.86, -0.7, -0.96], [14, 0, 0]);
  flue(n, [[-0.66, 0.66], [-0.3, 0.56], [-0.12, 0.74], [0.06, 0.74]], MU.iron, { n: 6, thick: 0.13, bevel: 0.04, lo: big ? torn(0, [0, 0], [0.3, 0], [0.32, 0.12], [0.44, 0.16], [0.46, 0], [1, 0]) : torn(0, [0, 0], [0.62, 0], [0.64, 0.14], [0.72, 0.04], [0.78, 0], [1, 0]) });
  n.lathe([0, 0, 0], [[0, -0.16], [0.52, -0.16]], MU.hot, { seg: 16 });
  if (big) n.lathe([0, 0, 0], [[0, -0.18], [0.2, -0.2], [0.24, -0.17]], MU.fire, { seg: 12 });
  for (const x of [-0.24, 0.24]) n.box([0.15, 0.12, 0.76], big ? [x, -0.44, 0] : [0, -0.44, x], MU.iron, { rot: [0, big ? 0 : 90, 0], bevel: 0.02 });
  straps(f);
  // 화로에서 나와 갈비로 굽어 드는 굵은 관. 큰 쪽은 터진 데를 비켜 등뼈 쪽 벽에서 나온다
  hose(f, [big ? [1.0, 0.34, -1.3] : [1.3, 0.44, -1.6], [0.66, 0.1, -1.8], [0.6, -0.76, -1.36], [0.9, -1.24, -0.2]], 0.16, MUTE_KIT, { steps: 12 });
}

export function foePack(): Sink {
  const s = new Sink();
  onSide(s, 'L', (f) => furnace(f, true));
  onSide(s, 'R', (f) => furnace(f, false));
  return s;
}

/** 유도탄을 쏘는 짧고 굵은 절구포. 입이 [0.9, 3.6, 0.2]에 있고, 굴뚝에 멍에로 물렸다. */
function launcher(f: Frame, tube: number): void {
  const g = f.toward([0.96, 1.75, -0.35], [0.9, 3.6, 0.2]);
  g.lathe([0, 0, 0], [[0, -0.16], [0.22, -0.16], [0.36, 0], [0.36, 0.34], [0.29, 0.42], [0.29, 1.2], [0.37, 1.28], [0.44, 1.6], [0.44, 1.93], [0.33, 1.93], [0.28, 1.5], [0, 1.5]], MU.iron, { seg: 18, paints: { 6: MU.soot, 7: MU.soot, 8: MU.rim, 9: MU.pit, 10: MU.fire } });
  band(g, 0.8, 0.28, 0.34, MU.frame);
  // 포를 문 멍에
  for (const y of [0.18, 1.12]) bone(f, [[0.24 + tube * 0.6, 1.72 + y, -0.62], g.at([-0.1, y, 0])], [[0.34, 0.24], [0.4, 0.28]], MU.frame, [0, 0, 1], { pow: 4, n: 8 });
}

/** 굴뚝이 앉는 굵은 받침. */
export function seat(g: Frame): void {
  // 등짐이 뜯기면 바닥이 드러나므로 밑을 막는다
  g.lathe([0, 0, 0], [[0, -0.3], [0.7, -0.3], [0.98, -0.14], [1.02, 0.14], [0.9, 0.32], [0.6, 0.38]], MU.iron, { seg: 26, paints: { 0: MU.frame, 1: MU.frame, 3: MU.under } });
}

/** 왼쪽 굴뚝. 굵고 높다. 세 토막이 조금씩 어긋나 섰고, 맨 위는 뒤가 무너졌다. 연기는 [0.24, 4.6, -0.66]에서 난다. */
export const foeStackTall = (): Sink => carve((f) => {
  const g = f.sub([0.24, 0, -0.66]);
  seat(g);
  // 앞에 낸 불구멍. 굵은 살 사이로 굴뚝을 채운 불이 앞에서도 보인다. 널의 모서리(여섯 가운데 하나마다)를 비켜 끊는다
  flue(g, [[0.26, 0.94], [1.6, 0.84]], MU.hull, { n: 6, marks: [{ s: [0.38, 0.62], t: [0.24, 0.82], depth: 'open', corner: 0.06, paint: MU.rim }] });
  g.lathe([0, 0, 0], [[0.64, 0.36], [0.68, 0.48], [0.64, 1.42], [0.58, 1.52]], MU.fire, { seg: 16 });
  for (const a of [-20, 20]) g.box([0.13, 0.9, 0.14], [Math.sin(a * DEG) * 0.8, 0.94, Math.cos(a * DEG) * 0.8], MU.iron, { rot: [-4, a, 0], bevel: 0.02 });
  const m = g.sub([0, 1.62, 0], [-2, 12, 2]);
  flue(m, [[0, 0.78], [1.62, 0.72]], MU.ash, { n: 6 });
  // 맨 위 토막. 뒤가 무너져 앞의 널이 이빨처럼 남았다
  const t = g.sub([0.03, 3.28, -0.06], [-5, -10, 3]);
  flue(t, [[0, 0.72], [1.2, 0.7], [1.98, 0.82]], MU.soot, {
    n: 6, hi: torn(1, [0, 0.48], [0.075, 0.46], [0.085, 0.32], [0.24, 0.36], [0.25, 0.56], [0.41, 0.52], [0.42, 0.08], [0.49, 0], [0.575, 0.04], [0.585, 0.16], [0.74, 0.1], [0.75, 0.34], [0.91, 0.28], [0.92, 0.5], [1, 0.48]),
  });
  t.lathe([0, 0, 0], [[0.56, 0.5], [0, 0.54]], MU.hot, { seg: 14 });
  band(g, 1.6, 0.86, 0.4, MU.iron);
  band(g, 3.3, 0.74, 0.4, MU.soot);
  studs(g, 1.6, 0.86, 9, 20);
  studs(g, 3.3, 0.74, 7, 12);
  // 받침에서 나와 가운데 토막으로 굽어 드는 굵은 관
  hose(g, [[-0.5, 0.2, -0.86], [-0.64, 0.8, -1.16], [-0.6, 1.8, -1.2], [-0.36, 2.5, -0.68]], 0.14, MUTE_KIT, { steps: 12 });
  // 무너지는 입을 조인 톱니 테
  gearShard(t, [0, 0.78, 0], [-90, 0, 0], { R: 1.06, r: 0.6, thick: 0.36, count: 11, from: -96, to: 196, tall: 0.24, lost: [2, 6], paint: MU.under, edge: MU.under });
  launcher(f, 0.76);
});

/** 오른쪽 굴뚝. 가늘고 낮고, 입이 비스듬히 부러졌다. 어깨 포가 옆에 서므로 폭을 줄였다. 밑 토막만 붉은 구리라, 같은 갈색 쇠인 포와 뿌리에서 갈린다. */
export const foeStackShort = (): Sink => carve((f) => {
  const g = f.sub([0.24, 0, -0.66]);
  g.lathe([0, 0, 0], [[0, -0.3], [0.56, -0.3], [0.8, -0.14], [0.84, 0.12], [0.72, 0.28], [0.44, 0.32]], MU.iron, { seg: 22, paints: { 0: MU.frame, 1: MU.frame } });
  flue(g, [[0.2, 0.66], [1.9, 0.52]], MU.hull, { n: 6, thick: 0.14, marks: [{ s: [0.38, 0.62], t: [0.56, 0.9], depth: 'open', corner: 0.05, paint: MU.rim }] });
  g.lathe([0, 0, 0], [[0.38, 1.04], [0.41, 1.12], [0.38, 1.76], [0.33, 1.82]], MU.fire, { seg: 12 });
  g.box([0.12, 0.68, 0.1], [0, 1.45, 0.51], MU.iron, { rot: [-5, 0, 0], bevel: 0.015 });
  const t = g.sub([0, 1.9, 0], [3, 20, -2]);
  // 널의 모서리(여섯 가운데 하나마다)에서 끊으면 안쪽 벽이 뒤집힌다. 모서리 조금 앞에서 끊는다
  flue(t, [[0, 0.48], [1.7, 0.46], [2.5, 0.52]], MU.ash, { n: 6, thick: 0.13, hi: torn(1, [0, 0.02], [0.12, 0], [0.13, 0.11], [0.28, 0.08], [0.29, 0.24], [0.45, 0.32], [0.62, 0.28], [0.63, 0.12], [0.79, 0.14], [0.8, 0.02], [1, 0.02]) });
  t.lathe([0, 0, 0], [[0.38, 1.3], [0, 1.33]], MU.hot, { seg: 12 });
  band(g, 1.9, 0.53, 0.36, MU.iron);
  studs(g, 1.9, 0.53, 6, 30);
  band(t, 1.2, 0.46, 0.3, MU.iron);
  launcher(f, 0.5);
});
