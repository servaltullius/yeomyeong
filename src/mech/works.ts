// 기계 장치 모음. 관절의 축과 갈래, 유압 통, 용수철, 주름 덮개, 관의 끝막음처럼 판 사이로 드러나는 속의 부품이다.
import type { Paint, Vec3 } from '../geo/solid';
import { oval, shape, type Knot } from '../geo/shell';
import { BR, type Frame } from './brass';

/** 속 기계의 물감 한 벌. 로봇마다 다르다. */
export interface Kit {
  /** 통과 굴대, 갈래. */
  iron: Paint;
  /** 미끄러지는 막대. 닳아 번들거린다. */
  rod: Paint;
  /** 테와 마개. */
  trim: Paint;
  /** 덮개와 받침. */
  cast: Paint;
  /** 고무와 가죽, 그늘진 속. */
  dark: Paint;
}
export const BRASS_KIT: Kit = { iron: BR.iron, rod: BR.rod, trim: BR.trim, cast: BR.bronze, dark: BR.dark };

const length = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
/** 둥근 것을 몇 조각으로 나눌지. 멀리서 보아도 각이 지지 않을 만큼만 쓴다. */
export const rounds = (r: number): number => Math.max(10, Math.min(44, Math.round(14 + r * 16)));

/** 육각 볼트. +y를 본다. 굵은 것에만 와셔를 깐다. */
export function bolt(f: Frame, at: Vec3, r: number, paint: Paint = BR.trim, turn = 0): void {
  const g = f.sub(at, [0, turn, 0]);
  if (r > 0.065) g.lathe([0, 0, 0], [[r * 1.35, -r * 0.3], [r * 1.35, r * 0.12], [r, r * 0.12]], paint, { seg: 10 });
  g.lathe([0, 0, 0], [[r * 1.12, -r * 0.1], [r, r * 0.6], [r * 0.78, r * 0.82], [0, r * 0.82]], paint, { seg: 6 });
}

/** +y를 축으로 둥글게 늘어선 볼트. */
export function bolts(f: Frame, at: Vec3, radius: number, n: number, r: number, paint: Paint = BR.trim, from = 0, sweep = 360): void {
  for (let i = 0; i < n; i++) {
    const a = from + (sweep * i) / (sweep === 360 ? n : Math.max(n - 1, 1));
    bolt(f, [at[0] + Math.sin((a * Math.PI) / 180) * radius, at[1], at[2] + Math.cos((a * Math.PI) / 180) * radius], r, paint, a);
  }
}

/**
 * 관절의 축. x축을 따라 놓이고, 가운데 몸통과 양 끝의 굴대받이 덮개로 이루어진다.
 * width는 덮개 바깥까지의 너비다. barrel은 가운데 몸통이 차지하는 몫이다.
 */
export function pivot(f: Frame, at: Vec3, r: number, width: number, kit: Kit = BRASS_KIT, { barrel = 0.5, studs = 6, crown = 1.18 }: { barrel?: number; studs?: number; crown?: number } = {}): void {
  const g = f.sub(at, [0, 0, -90]);
  const [w, b] = [width / 2, (width / 2) * barrel];
  const seg = rounds(r);
  // 작은 축에서는 눈에 들어오지 않는 홈과 턱을 뺀다
  const fine = r >= 0.28;
  if (!fine) g.lathe([0, 0, 0], [[r * 0.8, -b], [r * 0.92, -b + 0.03], [r * 0.92, b - 0.03], [r * 0.8, b]], kit.iron, { seg });
  // 가운데 몸통. 기름 홈이 두 줄 돈다
  else g.lathe([0, 0, 0], [[r * 0.8, -b], [r * 0.92, -b + 0.04], [r * 0.92, -b * 0.5], [r * 0.84, -b * 0.46], [r * 0.84, -b * 0.36], [r * 0.92, -b * 0.32], [r * 0.92, b * 0.32], [r * 0.84, b * 0.36], [r * 0.84, b * 0.46], [r * 0.92, b * 0.5], [r * 0.92, b - 0.04], [r * 0.8, b]], kit.iron, { seg });
  // 갈래가 끼는 목
  for (const s of [-1, 1]) {
    const e = g.sub([0, s * b, 0], s > 0 ? [0, 0, 0] : [180, 0, 0]);
    const d = w - b;
    e.lathe([0, 0, 0], [[r * 0.66, -0.02], [r * 0.66, d * 0.5]], kit.rod, { seg });
    if (!fine) e.lathe([0, 0, 0], [[r * 0.7, d * 0.42], [r * crown, d * 0.42], [r * crown, d * 0.8], [r * 0.66, d * 0.88], [r * 0.5, d * 0.74], [0, d * 0.74]], kit.cast, { seg, paints: { 2: kit.trim, 4: kit.dark } });
    else e.lathe([0, 0, 0], [[r * 0.7, d * 0.42], [r * crown, d * 0.42], [r * crown, d * 0.72], [r * (crown - 0.1), d * 0.84], [r * 0.62, d * 0.84], [r * 0.56, d * 0.74], [r * 0.34, d * 0.74], [r * 0.3, d], [0, d * 1.04]], kit.cast, { seg, paints: { 2: kit.trim, 5: kit.dark, 6: kit.dark, 7: kit.trim, 8: kit.trim } });
    if (studs) bolts(e, [0, d * 0.84, 0], r * (crown + 0.52) * 0.5, studs, r * 0.09, kit.trim);
  }
}

/** 축을 무는 갈래 한쪽. 겉이 ±x를 보는 두툼한 뺨이고, 축에서 to까지 뻗는다. */
export function cheek(f: Frame, at: Vec3, r: number, reach: number, thick: number, kit: Kit = BRASS_KIT, { foot = 1.1, rot = [0, 0, 0] as Vec3, holes = true, paint = kit.cast }: { foot?: number; rot?: Vec3; holes?: boolean; paint?: Paint } = {}): void {
  // 둥근 머리에서 발치로 좁아졌다 벌어지는 옆모습
  const outline: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const a = (-105 + (210 * i) / 14) * (Math.PI / 180);
    outline.push([Math.sin(a) * r, Math.cos(a) * r]);
  }
  outline.push([r * foot * 0.78, -reach * 0.62], [r * foot, -reach * 0.9], [r * foot, -reach], [-r * foot, -reach], [-r * foot, -reach * 0.9], [-r * foot * 0.78, -reach * 0.62]);
  const g = f.sub(at, rot);
  g.extrude(outline, thick, [0, 0, 0], paint, { rot: [0, 90, 0], bevel: Math.min(0.06, thick * 0.25), edgePaint: kit.trim });
  if (holes && reach > r * 1.9) for (const s of [-1, 1]) g.lathe([s * thick * 0.5, -reach * 0.66, 0], [[r * 0.3, 0.02], [r * 0.42, 0.02], [r * 0.42, 0.05], [r * 0.3, 0.05], [r * 0.24, -0.04], [0, -0.04]], kit.trim, { rot: [0, 0, -s * 90], seg: 14, paints: { 4: kit.dark, 5: kit.dark } });
}

/** 붙박이 유압 통. a에 통의 밑동, b에 막대의 끝이 물린다. */
export function ram(f: Frame, a: Vec3, b: Vec3, r: number, kit: Kit = BRASS_KIT, sleeve = 0.58): void {
  const L = length(a, b), g = f.toward(a, b), s = L * sleeve;
  const seg = rounds(r);
  const fine = r >= 0.13;
  if (!fine) g.lathe([0, 0, 0], [[r * 0.5, -r * 0.2], [r, r * 0.1], [r, s - r * 0.7], [r * 1.2, s - r * 0.62], [r * 1.2, s - r * 0.1], [r * 0.56, s + r * 0.1]], kit.iron, { seg, paints: { 2: kit.trim, 3: kit.trim, 4: kit.trim } });
  else g.lathe([0, 0, 0], [[r * 0.5, -r * 0.2], [r * 0.9, 0], [r, r * 0.16], [r, s * 0.2], [r * 1.12, s * 0.22], [r * 1.12, s * 0.27], [r, s * 0.29], [r, s - r * 0.7], [r * 1.2, s - r * 0.62], [r * 1.2, s - r * 0.1], [r * 1.05, s], [r * 0.6, s], [r * 0.6, s + r * 0.2], [r * 0.46, s + r * 0.2]], kit.iron, { seg, paints: { 3: kit.trim, 4: kit.trim, 5: kit.trim, 7: kit.trim, 8: kit.trim, 9: kit.trim, 11: kit.cast, 12: kit.cast } });
  g.lathe([0, 0, 0], [[r * 0.46, s], [r * 0.46, L]], kit.rod, { seg: Math.max(10, seg - 6) });
  // 기름이 드나드는 꼭지 둘과 그 사이의 가는 관
  if (fine) g.tube([[0, s * 0.12, r * 0.9], [0, s * 0.12, r * 1.36], [0, s * 0.5, r * 1.42], [0, s * 0.86, r * 1.36], [0, s * 0.86, r * 0.9]], r * 0.15, kit.trim, { seg: 6, steps: 12 });
  // 양 끝의 고리
  for (const [y, k] of [[0, 1], [L, 0.86]] as const) g.lathe([0, y, 0], [[r * 0.3, -r * 0.62 * k], [r * 0.78 * k, -r * 0.62 * k], [r * 0.86 * k, -r * 0.5 * k], [r * 0.86 * k, r * 0.5 * k], [r * 0.78 * k, r * 0.62 * k], [r * 0.3, r * 0.62 * k], [0, r * 0.5 * k]], kit.cast, { rot: [0, 0, 90], seg: fine ? 14 : 10, paints: { 5: kit.rod } });
}

/** 감긴 용수철. */
export function coil(f: Frame, a: Vec3, b: Vec3, r: number, wire: number, turns: number, paint: Paint = BR.iron): void {
  const L = length(a, b), g = f.toward(a, b);
  const n = Math.round(turns * 8);
  const path = Array.from({ length: n + 1 }, (_, i): Vec3 => {
    const t = (i / n) * turns * Math.PI * 2;
    return [Math.sin(t) * r, wire + ((L - wire * 2) * i) / n, Math.cos(t) * r];
  });
  g.tube(path, wire, paint, { seg: 6, steps: n * 2 });
}

/** 관절을 감싼 주름 덮개. */
export function boot(f: Frame, a: Vec3, b: Vec3, r0: number, r1: number, folds: number, paint: Paint = BR.dark, seg = rounds(r0)): void {
  const L = length(a, b), g = f.toward(a, b);
  const deep = (L / folds) * 0.42;
  const profile: [number, number][] = [];
  for (let i = 0; i <= folds * 2; i++) {
    const t = i / (folds * 2);
    profile.push([r0 + (r1 - r0) * t - (i % 2 ? 0 : deep), L * t]);
  }
  g.lathe([0, 0, 0], profile, paint, { seg });
}

/** 양 끝에 조임 쇠가 물린 관. */
export function hose(f: Frame, path: readonly Vec3[], r: number, kit: Kit = BRASS_KIT, { paint = kit.dark, rib = 0, ends = 2, steps = 15 }: { paint?: Paint; rib?: number; ends?: 0 | 1 | 2; steps?: number } = {}): void {
  f.tube(path, r, paint, { rib, seg: r > 0.16 ? 12 : 9, steps: rib ? 36 : steps });
  const tips: [Vec3, Vec3][] = [[path[0]!, path[1]!], [path.at(-1)!, path.at(-2)!]];
  for (const [at, next] of tips.slice(0, ends)) {
    const g = f.toward(at, next);
    g.lathe([0, 0, 0], [[0, -r * 0.4], [r * 1.5, -r * 0.4], [r * 1.5, r * 0.5], [r * 1.3, r * 0.6]], kit.trim, { seg: 6 });
    g.lathe([0, 0, 0], [[r * 1.3, r * 0.5], [r * 1.3, r * 1.7], [r * 1.12, r * 1.9], [r * 0.9, r * 1.9]], kit.cast, { seg: 12 });
  }
}

/** 두 덩어리가 맞물려 도는 굴림대 고리. +y가 축이다. 틈 사이로 굴림대가 보인다. */
export function slew(f: Frame, at: Vec3, r: number, h: number, kit: Kit = BRASS_KIT, { rollers = 18, studs = 12, deep = 0.26 }: { rollers?: number; studs?: number; deep?: number } = {}): void {
  const g = f.sub(at);
  const seg = Math.max(rounds(r), 32), k = h / 2, w = Math.min(deep, r * 0.4);
  for (const s of [-1, 1]) {
    const e = g.sub([0, 0, 0], s > 0 ? [0, 0, 0] : [180, 0, 0]);
    e.lathe([0, 0, 0], [[r - w, k * 0.28], [r * 0.97, k * 0.28], [r, k * 0.4], [r, k * 0.86], [r * 0.97, k], [r - w * 0.62, k], [r - w * 0.7, k * 0.82], [r - w, k * 0.82]], kit.cast, { seg, paints: { 1: kit.trim, 3: kit.trim } });
    if (studs) bolts(e, [0, k, 0], r - w * 0.3, studs, Math.min(w * 0.17, 0.07), kit.trim, s > 0 ? 0 : 180 / studs);
  }
  for (let i = 0; i < rollers; i++) {
    const a = (i / rollers) * Math.PI * 2;
    g.lathe([Math.sin(a) * (r - w * 0.4), 0, Math.cos(a) * (r - w * 0.4)], [[w * 0.24, -k * 0.3], [w * 0.24, k * 0.3]], kit.rod, { seg: 8 });
  }
}

/** 얇은 날개를 늘어놓은 열 식힘판. +y로 쌓인다. */
export function fins(f: Frame, at: Vec3, ring: readonly Knot[], count: number, gap: number, thick: number, paint: Paint, core: Paint, taper = 1): void {
  const g = f.sub(at);
  const tall = (count - 1) * gap + thick;
  g.shell({ closed: true, plain: true, paint: core, caps: [false, false], bevel: 0.02, stations: [{ y: 0, ring: shape(ring, 0.72) }, { y: tall, ring: shape(ring, 0.72 * taper) }], bend: 18 });
  for (let i = 0; i < count; i++) {
    const k = 1 + ((taper - 1) * i) / Math.max(count - 1, 1);
    g.shell({ closed: true, plain: true, paint, bevel: thick * 0.25, stations: [{ y: i * gap, ring: shape(ring, k) }, { y: i * gap + thick, ring: shape(ring, k) }], bend: 14 });
  }
}

/** 이가 사다리꼴인 톱니바퀴. +z가 축이고, 살 사이가 뚫려 있다. */
export function cog(f: Frame, at: Vec3, r: number, thick: number, teeth: number, kit: Kit = BRASS_KIT, { rot = [0, 0, 0] as Vec3, hub = 0.3, spokes = 5, rim = 0.2, paint = kit.cast, tooth = paint }: { rot?: Vec3; hub?: number; spokes?: number; rim?: number; paint?: Paint; tooth?: Paint } = {}): void {
  const g = f.sub(at, rot);
  const t = thick / 2;
  const pitch = (Math.PI * 2) / teeth, tall = Math.min(r * pitch * 0.72, r * 0.2);
  const root = r - tall;
  // 이는 앞뒤까지 막힌 토막이고, 밑동은 테에 묻힌다
  const [low, high] = [root * Math.cos(0.3 * pitch) - tall * 0.1, r * Math.cos(0.17 * pitch)];
  const wide = 2 * root * Math.sin(0.3 * pitch);
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch, y = (low + high) / 2;
    g.box([wide, high - low, thick], [Math.sin(a) * y, Math.cos(a) * y, 0], tooth, { rot: [0, 0, (-a * 180) / Math.PI], top: [(2 * r * Math.sin(0.17 * pitch)) / wide, 1], bevel: 0, omit: [0, -1, 0] });
  }
  const inner = root - r * rim;
  // 바깥 테. 앞뒤 면은 안쪽으로 낮아진다
  const seg = rounds(r);
  for (const s of [1, -1]) g.lathe([0, 0, 0], [[root, 0], [root, t - 0.004], [inner, t - 0.004], [inner, t * 0.4]], paint, { rot: [s * 90, 0, 0], seg, paints: { 0: tooth, 2: kit.trim } });
  if (spokes) {
    g.lathe([0, 0, 0], [[inner, t * 0.4], [inner - 0.02, t * 0.4], [inner - 0.02, -t * 0.4], [inner, -t * 0.4]], paint, { rot: [90, 0, 0], seg });
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 360;
      g.box([r * 0.2, inner - r * hub * 0.6, thick * 0.6], [Math.sin((a * Math.PI) / 180) * (inner + r * hub * 0.6) * 0.5, Math.cos((a * Math.PI) / 180) * (inner + r * hub * 0.6) * 0.5, 0], paint, { rot: [0, 0, -a], top: [1.35, 1], bevel: 0.03 });
    }
  } else for (const s of [1, -1]) g.lathe([0, 0, 0], [[inner, t * 0.4], [r * hub, t * 0.4]], paint, { rot: [s * 90, 0, 0], seg });
  for (const s of [1, -1]) g.lathe([0, 0, 0], [[r * hub, 0], [r * hub, t * 1.05], [r * hub * 0.86, t * 1.25], [r * hub * 0.5, t * 1.25], [r * hub * 0.42, t * 1.05], [0, t * 1.05]], kit.trim, { rot: [s * 90, 0, 0], seg: rounds(r * hub), paints: { 4: kit.dark, 5: kit.iron } });
}

/** 네모난 갈고리 마디를 단면으로 이은 손가락 한 마디나 짧은 팔. a에서 b로 간다. */
export function link(f: Frame, a: Vec3, b: Vec3, w0: number, d0: number, w1: number, d1: number, paint: Paint, { roll = 0, pow = 3.4, marks }: { roll?: number; pow?: number; marks?: Parameters<Frame['shell']>[0]['marks'] } = {}): ReturnType<Frame['shell']> {
  const g = f.toward(a, b, roll), L = length(a, b);
  return g.shell({ closed: true, plain: true, bevel: Math.min(w0, d0, w1, d1) * 0.16, paint, marks, bend: 14, stations: [{ y: 0, ring: oval(w0 / 2, d0 / 2, pow, 12) }, { y: L * 0.5, ring: oval((w0 + w1) * 0.265, (d0 + d1) * 0.265, pow, 12) }, { y: L, ring: oval(w1 / 2, d1 / 2, pow, 12) }] });
}
