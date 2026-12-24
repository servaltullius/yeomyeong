import { Euler, Matrix3, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';
import { BARE, BORDER, HEM, placementMatrix, upturn, type Paint, type Placement, type Sink, type Vec3 } from './solid';

/**
 * 굽은 장갑판.
 *
 * 단면 몇 개를 길을 따라 이어 붙여 겉면을 만든다. 겉면의 자리는 단면을 따라 간 몫(s)과 길을 따라 간 몫(t)으로 부르고,
 * 둘 다 0에서 1까지다. 파낸 판, 돋은 띠, 뚫린 창은 이 좌표로 새기므로 판이 휘고 좁아지는 대로 따라간다.
 * 판에는 두께가 있어 가장자리와 창틀에서 속이 보인다.
 */

/** 단면의 마디 [x, z, 능선]. 셋째 값이 있으면 그 자리에서 겉면이 꺾이고, 값은 능선을 깎는 폭이다. */
export type Knot = readonly [number, number, number?];

export interface Station {
  /** 단면이 놓이는 높이. at을 주면 쓰지 않는다. */
  y?: number;
  at?: Vec3;
  /** 단면을 기울인다. 도, YXZ 순서. */
  rot?: Vec3;
  /** 마디의 수는 모든 단면이 같아야 한다. 능선은 첫 단면의 것을 따른다. */
  ring: readonly Knot[];
  /** 길을 따라가다 여기서 꺾이면, 능선을 깎는 폭. */
  crease?: number;
}

/** 겉면에 새기는 네모. */
export interface Mark {
  s: readonly [number, number];
  t: readonly [number, number];
  /** 양수면 파내고 음수면 돋운다(미터). 'open'이면 뚫는다. */
  depth: number | 'open';
  /** 벽이 누운 폭(미터). */
  slope?: number;
  /** 네 귀를 접는 폭(미터). */
  corner?: number;
  paint?: Paint;
  /** 이 안의 테두리에 홈과 못을 두르지 않는다. */
  plain?: boolean;
}

/** 가장자리를 따라 돋은 띠. 폭은 단면의 처음, 끝, 길의 처음, 끝 차례다. 0이면 그쪽에는 두르지 않는다. */
export interface Hem {
  width: readonly [number, number, number, number] | number;
  height: number;
  paint?: Paint;
}

export interface ShellSpec extends Placement {
  stations: readonly Station[];
  /** 단면이 한 바퀴 돌아 만난다. */
  closed?: boolean;
  /** 판의 두께(미터). 주지 않으면 뒷면도 없다. 닫힌 몸에 주면 양 끝이 뚫린 통이 된다. */
  thick?: number;
  /** 두께 없는 닫힌 몸의 아래와 위를 막는 뚜껑. false면 막지 않는다. 두께가 있으면 쓰지 않는다. */
  caps?: readonly [Paint | boolean, Paint | boolean];
  paint: Paint;
  /** 판의 안쪽. */
  back?: Paint;
  marks?: readonly Mark[];
  hem?: Hem;
  /** 길의 처음과 끝을 단면을 따라 다르게 자른다. [s, t, 1이면 꺾임]의 목록이다. */
  lo?: readonly Knot[];
  hi?: readonly Knot[];
  bevel?: number;
  /** 겉면이 이만큼(도) 휠 때마다 나눈다. */
  bend?: number;
  /** 테두리에 홈과 못을 두르지 않는 매끈한 판. */
  plain?: boolean;
  /** 겉이 보는 쪽. 주지 않으면 단면의 가운데에서 바깥쪽이다. */
  out?: Vec3;
}

const TINY = 1e-5;
/** 뒷면의 변이 겉의 변에서 이만큼(미터) 넘게 벗어나면 뒷면에 줄을 더 놓는다. */
const SAG = 0.05;
const DEG = Math.PI / 180;

/** 마디를 잇는 곡선. 능선에서는 접선이 끊긴다. */
class Curve {
  private readonly n: number;

  /** at은 마디의 자리(늘어나는 차례), sharp는 능선인 마디다. loop면 처음과 끝이 이어지고 마지막 마디 다음이 1이다. */
  constructor(readonly at: readonly number[], private readonly sharp: readonly boolean[], private readonly loop = false) {
    this.n = at.length;
  }

  /** x에 걸리는 네 마디의 몫을 넷째까지 채운다. k는 마디의 번호, w는 곱하는 값이다. */
  weigh(x: number, k: number[], w: number[]): void {
    const { n, at, loop } = this;
    if (loop) x -= Math.floor(x);
    const last = loop ? n : n - 1;
    let i = 0;
    while (i < last - 1 && x >= at[i + 1]!) i++;
    const spot = (j: number): number => (loop ? at[((j % n) + n) % n]! + Math.floor(j / n) : at[j]!);
    const [a, b] = [spot(i), spot(i + 1)];
    const h = Math.max(b - a, TINY);
    const u = (x - a) / h;
    const [u2, u3] = [u * u, u * u * u];
    const [h0, h1, m0, m1] = [2 * u3 - 3 * u2 + 1, 3 * u2 - 2 * u3, u3 - 2 * u2 + u, u3 - u2];
    const wrap = (j: number): number => (loop ? ((j % n) + n) % n : j);
    k[0] = k[1] = wrap(i);
    k[2] = k[3] = wrap(i + 1);
    w[0] = 0; w[1] = h0; w[2] = h1; w[3] = 0;
    // 처음 접선: 능선이나 끝이면 이 구간의 기울기만 쓴다
    if (this.sharp[wrap(i)] || (!loop && i === 0)) { w[1] -= m0; w[2] += m0; } else {
      const g = (m0 * h) / (b - spot(i - 1));
      k[0] = wrap(i - 1); w[0] -= g; w[2] += g;
    }
    if (this.sharp[wrap(i + 1)] || (!loop && i + 1 === n - 1)) { w[1] -= m1; w[2] += m1; } else {
      const g = (m1 * h) / (spot(i + 2) - a);
      k[3] = wrap(i + 2); w[1] -= g; w[3] += g;
    }
  }
}

/** 자르는 선의 높이. */
function cutline(list: readonly Knot[] | undefined, flat: number): (s: number) => number {
  if (!list) return () => flat;
  const curve = new Curve(list.map(([s]) => s), list.map((k) => !!k[2]));
  const k: number[] = [], w: number[] = [];
  const [first, last] = [list[0]![0], list.at(-1)![0]];
  return (s) => {
    curve.weigh(Math.min(Math.max(s, first), last), k, w);
    return w[0]! * list[k[0]!]![1] + w[1]! * list[k[1]!]![1] + w[2]! * list[k[2]!]![1] + w[3]! * list[k[3]!]![1];
  };
}

/** 겉면 위의 한 점. */
export interface Spot {
  p: Vector3;
  /** 바깥을 보는 쪽, 단면을 따라가는 쪽, 길을 따라가는 쪽. */
  n: Vector3;
  s: Vector3;
  t: Vector3;
}

/** 다 만든 판. 그 위에 다른 것을 얹을 자리를 알려 준다. */
export class Shell {
  /** spot은 겉면의 자리와 방향. 놓인 자리까지 셈한 좌표다. */
  constructor(readonly spot: (s: number, t: number, lift?: number) => Spot) {}

  private place(s: number, t: number, lift: number, axes: (o: Spot) => [Vector3, Vector3, Vector3]): { at: Vec3; rot: Vec3 } {
    const o = this.spot(s, t, lift);
    const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(...axes(o)), 'YXZ');
    return { at: [o.p.x, o.p.y, o.p.z], rot: [e.x / DEG, e.y / DEG, e.z / DEG] };
  }

  /** 겉면에 세울 자리. +y가 바깥, +z가 길을 따라가는 쪽이다. 못, 보석, 마개처럼 돌려 깎은 것을 심는다. */
  stand(s: number, t: number, lift = 0): { at: Vec3; rot: Vec3 } {
    return this.place(s, t, lift, ({ n, t: z }) => [new Vector3().crossVectors(n, z), n, z]);
  }

  /** 겉면에 붙일 자리. +z가 바깥, +y가 길을 따라가는 쪽이다. 납작한 판과 새김을 붙인다. */
  hang(s: number, t: number, lift = 0): { at: Vec3; rot: Vec3 } {
    return this.place(s, t, lift, ({ n, t: y }) => [new Vector3().crossVectors(y, n), y, n]);
  }
}

/** 나눈 선 하나. */
interface Line {
  x: number;
}

function sorted(list: number[]): Line[] {
  list.sort((a, b) => a - b);
  const out: Line[] = [];
  for (const x of list) if (!out.length || x - out.at(-1)!.x > TINY) out.push({ x });
  return out;
}

/** 단면을 이어 판 하나를 깎는다. */
export function shell(sink: Sink, spec: ShellSpec): Shell {
  const { stations, closed = false, thick = 0, paint, bevel = 0.04 } = spec;
  const m = placementMatrix(spec);
  const nm = new Matrix3().getNormalMatrix(m);
  const seed = sink.nextSeed();
  const off = sink.slide();
  const knots = stations[0]!.ring.length;
  for (const st of stations) if (st.ring.length !== knots) throw new Error(`단면의 마디 수가 다르다: ${st.ring.length}, ${knots}`);

  // 마디를 제자리에 놓는다
  const grid = stations.map((st) => {
    const at = new Vector3(...(st.at ?? [0, st.y ?? 0, 0]));
    const q = st.rot && new Quaternion().setFromEuler(new Euler(st.rot[0] * DEG, st.rot[1] * DEG, st.rot[2] * DEG, 'YXZ'));
    return st.ring.map(([x, z]) => {
      const p = new Vector3(x, 0, z);
      if (q) p.applyQuaternion(q);
      return p.add(at);
    });
  });
  // 마디마다의 몫. 여러 단면의 길이를 함께 셈해, 좁아지는 판에서도 능선이 비뚤어지지 않는다
  const share = (list: readonly (readonly Vector3[])[], loop: boolean): [number[], number] => {
    const n = list[0]!.length, legs = loop ? n : n - 1;
    const len = Array.from({ length: legs }, (_, i) => list.reduce((sum, row) => sum + row[i]!.distanceTo(row[(i + 1) % n]!), 0) / list.length + TINY);
    const all = len.reduce((a, b) => a + b, 0);
    let run = 0;
    const at = len.map((l) => { const x = run / all; run += l; return x; });
    if (!loop) at.push(1);
    return [at, all];
  };
  const [sAt, wide] = share(grid, closed);
  const [tAt, tall] = share(grid[0]!.map((_, i) => grid.map((row) => row[i]!)), false);
  const sSharp = stations[0]!.ring.map((k) => k[2] ?? 0);
  const tSharp = stations.map((st) => st.crease ?? 0);
  const across = new Curve(sAt, sSharp.map((b) => b > 0), closed);
  const along = new Curve(tAt, tSharp.map((b) => b > 0));
  const lo = cutline(spec.lo, 0), hi = cutline(spec.hi, 1);

  // s에서 단면마다의 자리를 먼저 낸 다음 길을 따라 섞는다
  const ks: number[] = [], ws: number[] = [], kt: number[] = [], wt: number[] = [];
  const column = (s: number): Vector3[] => {
    across.weigh(s, ks, ws);
    return grid.map((row) => new Vector3().addScaledVector(row[ks[0]!]!, ws[0]!).addScaledVector(row[ks[1]!]!, ws[1]!).addScaledVector(row[ks[2]!]!, ws[2]!).addScaledVector(row[ks[3]!]!, ws[3]!));
  };
  const down = (col: readonly Vector3[], t: number, out: Vector3): Vector3 => {
    along.weigh(Math.min(Math.max(t, 0), 1), kt, wt);
    return out.set(0, 0, 0).addScaledVector(col[kt[0]!]!, wt[0]!).addScaledVector(col[kt[1]!]!, wt[1]!).addScaledVector(col[kt[2]!]!, wt[2]!).addScaledVector(col[kt[3]!]!, wt[3]!);
  };
  // 능선을 넘어 재지 않게, 양옆으로 재는 폭을 가까운 능선까지로 줄인다
  const reach = (x: number, at: readonly number[], sharp: readonly number[], loop: boolean): [number, number] => {
    let [a, b] = [loop ? x - 1e-3 : Math.max(x - 1e-3, 0), loop ? x + 1e-3 : Math.min(x + 1e-3, 1)];
    at.forEach((k, i) => {
      // 끝에서는 한쪽밖에 없으니 꺾임을 따지지 않는다
      if (!sharp[i] || (!loop && (i === 0 || i === at.length - 1))) return;
      for (const c of loop ? [k - 1, k, k + 1] : [k]) {
        if (c > a && c <= x) a = c;
        if (c < b && c > x) b = c;
      }
    });
    return [a, b];
  };
  interface Rail { s: number; mid: Vector3[]; near: Vector3[]; far: Vector3[]; lo: number; hi: number }
  const rail = (s: number): Rail => {
    const [a, b] = reach(s, sAt, sSharp, closed);
    return { s, mid: column(s), near: column(a), far: column(b - (b < 1 || closed ? 1e-7 : 0)), lo: lo(s), hi: hi(s) };
  };
  let sign = 1;
  const probe = { p: new Vector3(), n: new Vector3(), s: new Vector3(), t: new Vector3() };
  const [va, vb] = [new Vector3(), new Vector3()];
  const read = (r: Rail, t: number, o: Spot = { p: new Vector3(), n: new Vector3(), s: new Vector3(), t: new Vector3() }): Spot => {
    // 자르는 선이 휘어 판의 끝을 넘으면 끝에서 잰다. 넘은 자리에서 재면 방향이 뒤집힌다
    const y = Math.min(Math.max(r.lo + (r.hi - r.lo) * t, 0), 1);
    const [a, b] = reach(y, tAt, tSharp, false);
    down(r.mid, y, o.p);
    o.s.subVectors(down(r.far, y, va), down(r.near, y, vb));
    o.t.subVectors(down(r.mid, b - 1e-7, va), down(r.mid, a, vb));
    o.n.crossVectors(o.t, o.s);
    if (o.n.lengthSq() < 1e-20) o.n.copy(o.p).setY(0);
    o.n.normalize().multiplyScalar(sign);
    o.s.normalize();
    o.t.normalize();
    return o;
  };

  // 겉이 어느 쪽인지 정한다
  {
    const mid = new Vector3();
    grid.forEach((row) => row.forEach((p) => mid.add(p)));
    mid.divideScalar(grid.length * knots);
    let vote = 0;
    for (const s of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const r = rail(s);
      for (const t of [0.2, 0.5, 0.8]) {
        read(r, t, probe);
        const heart = closed ? grid.map((_, j) => grid[j]!.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(knots)) : null;
        vote += spec.out ? probe.n.dot(va.set(...spec.out)) : probe.n.dot(va.subVectors(probe.p, heart ? down(heart, t, vb) : vb.set(0, probe.p.y, 0)));
      }
    }
    if (vote < 0) sign = -1;
  }

  // 새김의 바깥 네모와 안쪽 네모
  const hem = spec.hem && { ...spec.hem, width: typeof spec.hem.width === 'number' ? ([spec.hem.width, spec.hem.width, spec.hem.width, spec.hem.width] as const) : spec.hem.width };
  const marks = (spec.marks ?? []).map((k) => {
    // 작은 새김에서는 마주 보는 벽이 서로 넘어가지 않게 좁힌다
    const least = Math.min((k.s[1] - k.s[0]) * wide, (k.t[1] - k.t[0]) * tall);
    const slope = Math.min(k.slope ?? Math.min(0.05, k.depth === 'open' ? 0.05 : Math.max(Math.abs(k.depth), 0.02)), least * 0.3);
    return { ...k, slope, ds: slope / wide, dt: slope / tall, cs: (k.corner ?? 0) / wide, ct: (k.corner ?? 0) / tall };
  });
  const rim = !spec.plain;
  const roomy = (w: number, h: number): number => (Math.min(w, h) > BORDER * 2.4 ? BORDER : HEM);
  const border = roomy(closed ? Infinity : wide, tall);

  const xs: number[] = closed ? [] : [0, 1], ys: number[] = [0, 1];
  if (!closed && thick > 0) xs.push(bevel / wide, 1 - bevel / wide);
  // 막힌 몸의 끝은 그 단면보다 깊이 깎지 않는다. 뾰족한 끝을 넘겨 깎으면 뚜껑이 뒤집힌다
  const nib = ({ ring }: Station): number => Math.min(...[0, 1].map((k) => {
    const list = ring.map((q) => q[k] as number);
    return (Math.max(...list) - Math.min(...list)) / 2;
  }));
  const [foot, head] = [stations[0]!, stations.at(-1)!].map((st) => (closed ? Math.min(bevel, nib(st) * 0.6) : bevel)) as [number, number];
  if (thick > 0 || closed) ys.push(foot / tall, 1 - head / tall);
  const lipT = Math.max(bevel * 0.7, 0.002);
  if (hem) {
    const [a, b, c, d] = hem.width;
    if (a) xs.push(a / wide, (a + lipT) / wide);
    if (b) xs.push(1 - b / wide, 1 - (b + lipT) / wide);
    if (c) ys.push(c / tall, (c + lipT) / tall);
    if (d) ys.push(1 - d / tall, 1 - (d + lipT) / tall);
  }
  if (rim && border === BORDER) {
    if (!closed) xs.push(border / wide, 1 - border / wide);
    ys.push(border / tall, 1 - border / tall);
  }
  sAt.forEach((x, i) => {
    const b = sSharp[i]!;
    if (!b || (!closed && (i === 0 || i === knots - 1))) return;
    xs.push(x - b / wide, x + b / wide);
  });
  tAt.forEach((x, i) => {
    const b = tSharp[i]!;
    if (b && i > 0 && i < stations.length - 1) ys.push(x - b / tall, x + b / tall);
  });
  // 능선 위에서 꺾이면 능선의 띠가 그 자리를 맡는다
  for (const list of [spec.lo, spec.hi]) for (const k of list ?? []) if (k[2] && !sAt.some((x, i) => sSharp[i]! > 0 && Math.abs(x - k[0]) < sSharp[i]! / wide)) xs.push(k[0]);
  for (const k of marks) {
    xs.push(k.s[0], k.s[0] + k.ds, k.s[1] - k.ds, k.s[1]);
    ys.push(k.t[0], k.t[0] + k.dt, k.t[1] - k.dt, k.t[1]);
    if (k.corner) {
      xs.push(k.s[0] + k.cs, k.s[1] - k.cs);
      ys.push(k.t[0] + k.ct, k.t[1] - k.ct);
    }
    const inner = roomy((k.s[1] - k.s[0]) * wide, (k.t[1] - k.t[0]) * tall);
    if (rim && !k.plain && k.depth !== 'open' && inner === BORDER) {
      xs.push(k.s[0] + inner / wide, k.s[1] - inner / wide);
      ys.push(k.t[0] + inner / tall, k.t[1] - inner / tall);
    }
  }
  if (closed) for (let i = 0; i < xs.length; i++) xs[i]! -= Math.floor(xs[i]!);
  // 닫힌 통은 적어도 셋으로 나눈다. 같은 자리에 줄이 겹치지 않게 함께 거른다
  if (closed && sorted(xs).length < 3) xs.push(0, 1 / 3, 2 / 3);
  const hardS = sorted(xs), hardT = sorted(ys.map((y) => Math.min(Math.max(y, 0), 1)));

  // 휘는 만큼 더 나눈다. 꺾인 능선의 좁은 띠는 나누지 않는다
  const step = (spec.bend ?? 11) * DEG;
  const strip = (a: number, b: number, at: readonly number[], sharp: readonly number[]): boolean => at.some((k, i) => sharp[i]! > 0 && [k - 1, k, k + 1].some((c) => c > a + TINY && c < b - TINY));
  const turning = (path: readonly Vector3[]): number => {
    let sum = 0;
    for (let i = 2; i < path.length; i++) {
      va.subVectors(path[i - 1]!, path[i - 2]!);
      vb.subVectors(path[i]!, path[i - 1]!);
      if (va.lengthSq() > 1e-12 && vb.lengthSq() > 1e-12) sum += va.angleTo(vb);
    }
    return sum;
  };
  const split = (hard: readonly Line[], loop: boolean, at: readonly number[], sharp: readonly number[], path: (a: number, b: number) => readonly Vector3[][]): number[] => {
    const out: number[] = [];
    const n = hard.length;
    for (let i = 0; i < (loop ? n : n - 1); i++) {
      const a = hard[i]!.x, b = i + 1 < n ? hard[i + 1]!.x : hard[0]!.x + 1;
      out.push(a);
      if (strip(a, b, at, sharp)) continue;
      const turn = Math.max(...path(a, b).map(turning));
      const count = Math.max(1, Math.ceil(turn / step - 0.05));
      for (let c = 1; c < count; c++) out.push(a + ((b - a) * c) / count);
    }
    if (!loop) out.push(1);
    return out;
  };
  const span = (a: number, b: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const S = split(hardS, closed, sAt, sSharp, (a, b) => {
    const cols = span(a, b, 8).map((s) => ({ c: column(s), lo: lo(s), hi: hi(s) }));
    return [0, 0.5, 1].map((t) => cols.map(({ c, lo: l, hi: h }) => down(c, l + (h - l) * t, new Vector3())));
  });
  const T = split(hardT, false, tAt, tSharp, (a, b) => span(0, 1, closed ? 5 : 4).map((s) => {
    const [c, l, h] = [column(s), lo(s), hi(s)];
    return span(a, b, 8).map((t) => down(c, l + (h - l) * t, new Vector3()));
  }));

  // 새김이 자리마다 얼마나 들어가고 나오는지. 창이면 뚫린다
  const low = thick > 0 ? -thick : -Infinity;
  const height = (s: number, t: number): number => {
    let h = 0;
    if (hem) {
      const [a, b, c, d] = hem.width;
      const inner = Math.min(a ? (s * wide - a) / lipT : 1, b ? ((1 - s) * wide - b) / lipT : 1, c ? (t * tall - c) / lipT : 1, d ? ((1 - t) * tall - d) / lipT : 1);
      h = hem.height * (1 - Math.min(Math.max(inner, 0), 1));
    }
    for (const k of marks) {
      const f = Math.min((s - k.s[0]) / k.ds, (k.s[1] - s) / k.ds, (t - k.t[0]) / k.dt, (k.t[1] - t) / k.dt, 1);
      if (f > 1e-6) h -= (k.depth === 'open' ? k.slope * 0.8 : k.depth) * f;
    }
    if (thick > 0 || closed) {
      const side = closed ? 0 : bevel - Math.min(s, 1 - s) * wide;
      h -= Math.min(Math.max(side, foot - t * tall, head - (1 - t) * tall, 0), bevel);
    }
    return Math.max(h, low);
  };
  const inside = (k: (typeof marks)[number], s: number, t: number, d = 1): boolean => s > k.s[0] + k.ds * d - TINY && s < k.s[1] - k.ds * d + TINY && t > k.t[0] + k.dt * d - TINY && t < k.t[1] - k.dt * d + TINY;
  /** 귀를 접은 새김에서는 귀퉁이에 걸린 점을 접은 선으로 옮긴다. */
  const nudge = (s: number, t: number): [number, number] => {
    // 겹친 새김에서는 나중에 새긴 안쪽 것이 먼저다. 물감을 고르는 findLast와 같은 차례다
    for (const k of marks.toReversed()) {
      if (!k.corner) continue;
      // 안쪽 네모부터 본다. 바깥 네모의 귀는 그보다 밖에 있다
      for (const d of [1, 0]) {
        const [w, h] = [k.cs - k.ds * d, k.ct - k.dt * d];
        if (w < TINY || h < TINY) continue;
        const right = s > (k.s[0] + k.s[1]) / 2, head = t > (k.t[0] + k.t[1]) / 2;
        const x = (right ? k.s[1] - k.ds * d - s : s - k.s[0] - k.ds * d) / w, y = (head ? k.t[1] - k.dt * d - t : t - k.t[0] - k.dt * d) / h;
        if (x < -1e-4 || y < -1e-4 || x + y >= 1) continue;
        const more = (1 - x - y) / 2;
        return [s + (right ? -1 : 1) * more * w, t + (head ? -1 : 1) * more * h];
      }
    }
    return [s, t];
  };

  interface Node { base: Vector3; p: Vector3; n: Vector3; h: number; u: number; v: number; s: number; t: number }
  const rails = S.map(rail);
  const bent = marks.some((k) => k.corner);
  const nodes: Node[][] = rails.map((r) => T.map((t0) => {
    let [s, t] = [r.s, t0], from = r;
    if (bent) {
      [s, t] = nudge(r.s, t0);
      if (s !== r.s) from = rail(s);
    }
    const o = read(from, t);
    const h = height(r.s, t0);
    return { base: o.p, p: o.p.clone().addScaledVector(o.n, h), n: o.n, h, u: 0, v: 0, s: r.s, t: t0 };
  }));
  // 펼친 좌표. 가운데 줄에서 양쪽으로 잰다
  const half = Math.floor(S.length / 2), waist = Math.floor(T.length / 2);
  for (let j = 0; j < T.length; j++) {
    for (let i = half + 1; i < S.length; i++) nodes[i]![j]!.u = nodes[i - 1]![j]!.u + nodes[i]![j]!.base.distanceTo(nodes[i - 1]![j]!.base);
    for (let i = half - 1; i >= 0; i--) nodes[i]![j]!.u = nodes[i + 1]![j]!.u - nodes[i]![j]!.base.distanceTo(nodes[i + 1]![j]!.base);
  }
  for (const col of nodes) {
    for (let j = waist + 1; j < T.length; j++) col[j]!.v = col[j - 1]!.v + col[j]!.base.distanceTo(col[j - 1]!.base);
    for (let j = waist - 1; j >= 0; j--) col[j]!.v = col[j + 1]!.v - col[j]!.base.distanceTo(col[j + 1]!.base);
  }
  const middle = nodes[half]!;
  const way = upturn(va.subVectors(middle.at(-1)!.base, middle[0]!.base).normalize(), nm);
  // 바깥에서 볼 때 결의 가로가 오른쪽으로 가게 맞춘다
  const hand = sign < 0 ? 1 : -1;

  const world = new Vector3(), facing = new Vector3(), e1 = new Vector3(), e2 = new Vector3();
  const put = (p: Vector3, n: Vector3, tintOf: Paint, edge: number, u: number, v: number, d: number): void => {
    world.copy(p).applyMatrix4(m);
    facing.copy(n).applyMatrix3(nm).normalize();
    sink.heap.put(world.x, world.y, world.z, facing.x, facing.y, facing.z, tintOf, edge, u * way * hand + off, v * way, d, seed);
  };
  type Corner = { p: Vector3; n: Vector3; u: number; v: number; d: number };
  const tri = (a: Corner, b: Corner, c: Corner, coat: Paint, edge: number): void => {
    e1.subVectors(b.p, a.p).cross(e2.subVectors(c.p, a.p));
    if (e1.lengthSq() < 1e-13) return;
    if (e1.dot(e2.copy(a.n).add(b.n).add(c.n)) < 0) [b, c] = [c, b];
    for (const k of [a, b, c]) put(k.p, k.n, coat, edge, k.u, k.v, k.d);
  };
  const quad = (a: Corner, b: Corner, c: Corner, d: Corner, coat: Paint, edge: number, cross: boolean): void => {
    if (cross) { tri(a, b, d, coat, edge); tri(b, c, d, coat, edge); } else { tri(a, b, c, coat, edge); tri(a, c, d, coat, edge); }
  };

  const dark: Paint = spec.back ?? { ...paint, color: 0x241c15, rough: 0.6 };
  const cellsS = closed ? S.length : S.length - 1;
  // 새기지 않는 판의 끝이나 뚫린 창까지의 거리. 점과 점 사이는 곧게 이어지므로 가운데를 지나는 줄이 없는 쪽은 재지 않는다. 재면 판 전체가 끝으로 읽힌다
  const sided = !closed && S.some((s) => s > 0.25 && s < 0.75), ended = T.some((t) => t > 0.25 && t < 0.75);
  const holes = marks.filter((k) => k.depth === 'open');
  const hole = (s: number, t: number): number => Math.min(BARE, ...holes.map((k) => Math.hypot(Math.max(k.s[0] - s, s - k.s[1], 0) * wide, Math.max(k.t[0] - t, t - k.t[1], 0) * tall)));
  const bare = (s: number, t: number): number => BARE + Math.max(0, Math.min(hole(s, t), sided ? Math.min(s, 1 - s) * wide : BARE, ended ? Math.min(t, 1 - t) * tall : BARE));
  const openAt = (s: number, t: number): boolean => marks.some((k) => k.depth === 'open' && inside(k, s, t));
  for (let i = 0; i < cellsS; i++) {
    const left = nodes[i]!, right = nodes[(i + 1) % S.length]!;
    const wrap = closed && i === S.length - 1 ? 1 : 0;
    const sm = (left[0]!.s + right[0]!.s + wrap) / 2 - (left[0]!.s + right[0]!.s + wrap >= 2 ? 1 : 0);
    // 한 바퀴 돌아 만나는 칸은 펼친 폭을 앞에서 이어 간다
    const lap = wrap ? (j: number): number => left[j]!.u + left[j]!.base.distanceTo(right[j]!.base) : null;
    for (let j = 0; j + 1 < T.length; j++) {
      const tm = (T[j]! + T[j + 1]!) / 2;
      if (openAt(sm, tm)) continue;
      const four = [left[j]!, right[j]!, right[j + 1]!, left[j + 1]!] as const;
      const hs = four.map((o) => o.h);
      const mark = marks.findLast((k) => inside(k, sm, tm, 0));
      const inHem = !mark && hem !== undefined && height(sm, tm) > 1e-4;
      const coat = mark?.depth !== 'open' && mark?.paint ? mark.paint : inHem && hem?.paint ? hem.paint : paint;
      const tilted = Math.max(...hs) - Math.min(...hs) > 1e-4;
      const ridge = strip(left[0]!.s, right[0]!.s + wrap, sAt, sSharp) || strip(T[j]!, T[j + 1]!, tAt, tSharp);
      // 테두리까지의 거리. 새김 안에서는 그 새김의 테두리에서 잰다
      const smooth = !rim && !tilted && !ridge && !mark && !inHem;
      const plain = tilted || ridge || !rim || (mark ? mark.plain || mark.depth === 'open' : false);
      const far = mark ? roomy((mark.s[1] - mark.s[0]) * wide, (mark.t[1] - mark.t[0]) * tall) : border;
      const dist = (o: Node, s: number): number => {
        if (smooth) return bare(s, o.t);
        if (plain || far === HEM) return tilted || ridge ? 0 : HEM;
        const [a, b, c, d] = mark ? [s - mark.s[0], mark.s[1] - s, o.t - mark.t[0], mark.t[1] - o.t] : [closed ? 9 : s, closed ? 9 : 1 - s, o.t, 1 - o.t];
        return Math.max(0, Math.min(a * wide, b * wide, c * tall, d * tall, far));
      };
      let slant: Vector3 | null = null;
      if (tilted) {
        // 가파른 비탈은 옆을 보므로 바깥이 어느 쪽인지는 깎기 전의 자리에서 잰다
        slant = new Vector3().subVectors(four[2].p, four[0].p).cross(e2.subVectors(four[3].p, four[1].p)).normalize();
        e1.subVectors(four[2].base, four[0].base).cross(e2.subVectors(four[3].base, four[1].base));
        if (e1.dot(four[0].n) < 0) slant.negate();
        // 끝이 깎는 폭보다 좁으면 칸이 접혀 안을 본다. 겉이 보는 쪽으로 되돌린다
        if (slant.dot(e1.copy(four[0].n).add(four[1].n).add(four[2].n).add(four[3].n).normalize()) < -0.2) slant.negate();
      }
      const top = Math.max(...hs);
      const corners = four.map((o, c): Corner => {
        const s = o.s + (c === 1 || c === 2 ? wrap : 0);
        const n = slant ? (o.h > top - 1e-4 ? slant.clone().addScaledVector(o.n, 0.8).normalize() : slant) : o.n;
        return { p: o.p, n, u: lap && (c === 1 || c === 2) ? lap(c === 1 ? j : j + 1) : o.u, v: o.v, d: dist(o, s) };
      });
      // 새기지 않는 판의 거리는 무늬가 아니라 번짐에만 쓰이므로, 휜 겉이 고르게 이어지는 짧은 대각선으로 나눈다
      const d = corners.map((c) => c.d);
      const skewH = Math.abs(hs[1]! - hs[3]!) - Math.abs(hs[0]! - hs[2]!), skewD = smooth ? 0 : Math.abs(d[1]! - d[3]!) - Math.abs(d[0]! - d[2]!);
      const cross = Math.abs(skewH) > 1e-5 ? skewH > 0 : Math.abs(skewD) > 1e-5 ? skewD > 0 : four[0].p.distanceToSquared(four[2].p) > four[1].p.distanceToSquared(four[3].p);
      quad(corners[0]!, corners[1]!, corners[2]!, corners[3]!, coat, tilted ? (mark && mark.depth !== 'open' && mark.depth > 0 ? 0.6 : 1) : ridge ? 1 : 0, cross);
    }
  }

  // 가장자리와 창틀의 벽. 겉에서 뒷면까지 내려간다. 가파르게 끊긴 끝에서는 벽이 옆을 보므로 바깥은 끝을 따라간 방향에서 잰다
  const flatCorner = (p: Vector3, n: Vector3, u: number, v: number): Corner => ({ p, n, u, v, d: HEM });
  const deep = (o: Node): Vector3 => o.base.clone().addScaledVector(o.n, -thick);
  if (thick > 0) {
    const edgeCoat = hem?.paint ?? paint;
    const [last, end] = [S.length - 1, T.length - 1];
    // 뒷면은 새김을 모른다. 휜 만큼과 창의 자리로만 나눈다
    const needS = new Set<number>([0, last]), needT = new Set<number>([0, end]);
    const hole = marks.filter((k) => k.depth === 'open');
    S.forEach((x, i) => { if (hole.some((k) => Math.abs(x - k.s[0] - k.ds) < TINY || Math.abs(x - k.s[1] + k.ds) < TINY || (k.corner && (Math.abs(x - k.s[0] - k.cs) < TINY || Math.abs(x - k.s[1] + k.cs) < TINY)))) needS.add(i); });
    T.forEach((x, i) => { if (hole.some((k) => Math.abs(x - k.t[0] - k.dt) < TINY || Math.abs(x - k.t[1] + k.dt) < TINY || (k.corner && (Math.abs(x - k.t[0] - k.ct) < TINY || Math.abs(x - k.t[1] + k.ct) < TINY)))) needT.add(i); });
    // 찢기거나 끊긴 끝은 뒷면도 같은 자리에서 꺾여야 한다. 곧게 가로지르면 검은 판이 비어져 나온다.
    // 꺾인 자리에 딱 맞는 줄이 없으면 가장 가까운 줄에서 꺾는다
    for (const [x] of [...(spec.lo ?? []), ...(spec.hi ?? [])]) {
      const at = closed ? x % 1 : x;
      needS.add(S.reduce((best, s, i) => (Math.abs(s - at) < Math.abs(S[best]! - at) ? i : best), 0));
    }
    /** 뒷면의 줄을 from에서 to로 건너뛰면 그 변이 겉의 변에서 너무 벗어나는지. */
    // 얇은 판에서는 뒷면이 겉을 뚫지 않게 더 바짝 따라간다
    const sag = Math.min(SAG, Math.max(thick - bevel, thick * 0.2) * 0.6);
    const strays = (from: number, to: number, rims: readonly ((i: number) => Node)[]): boolean => rims.some((rim) => {
      const a = deep(rim(from)), way = deep(rim(to)).sub(a).normalize();
      for (let i = from + 1; i < to; i++) if (deep(rim(i)).sub(a).cross(way).length() > sag) return true;
      return false;
    });
    const thin = (count: number, need: Set<number>, normal: (i: number) => Vector3, rims: readonly ((i: number) => Node)[]): number[] => {
      const out = [0];
      for (let i = 1; i < count; i++) if (need.has(i) || normal(out.at(-1)!).angleTo(normal(i + 1)) > 0.32 || strays(out.at(-1)!, i + 1, rims)) out.push(i);
      return out;
    };
    const rowS = thin(S.length, needS, (i) => nodes[i]![waist]!.n, [0, end].map((j) => (i) => nodes[i]![j]!));
    const rowT = thin(T.length, needT, (j) => middle[j]!.n, (closed ? [0, 1, 2, 3].map((k) => (k * S.length) >> 2) : [0, last]).map((i) => (j) => nodes[i]![j]!));
    /** 줄이 놓인 앞뒤의 줄과 그 사이의 몫. */
    const between = (rows: readonly number[], x: readonly number[], i: number): [number, number, number] => {
      const k = rows.findLastIndex((r) => r <= i), [a, b] = [rows[k]!, rows[k + 1]];
      return b === undefined ? [a, a, 0] : [a, b, (x[i]! - x[a]!) / (x[b]! - x[a]!)];
    };
    /** 뒷면 위의 자리. 뒷면은 겉보다 성기게 나뉘어 곧으므로, 벽이 겉을 따라 내려오면 둘 사이가 벌어진다. */
    const under = (i: number, j: number): Vector3 => {
      const [a, b, s] = between(rowS, S, i % S.length), [c, d, t] = between(rowT, T, j);
      const at = (x: number, y: number): Vector3 => deep(nodes[x]![y]!);
      return at(a, c).lerp(at(b, c), s).lerp(at(a, d).lerp(at(b, d), s), t);
    };
    /** a와 b를 잇는 변의 벽. 벽은 from에서 to 쪽을 본다. 넷 다 [단면, 길]의 줄 번호다. */
    type Cross = readonly [number, number];
    const wall = (a: Cross, b: Cross, from: Cross, to: Cross, coat: Paint): void => {
      const [p, q, r, o] = [a, b, from, to].map(([i, j]) => nodes[i % S.length]![j]!) as [Node, Node, Node, Node];
      const away = va.subVectors(o.base, r.base);
      const u = b[0] < S.length ? q.u : p.u + p.base.distanceTo(q.base);
      const n = new Vector3().subVectors(q.p, p.p).cross(e2.addVectors(p.n, q.n)).normalize();
      if (n.lengthSq() < 0.5) n.copy(away).addScaledVector(p.n, -away.dot(p.n)).normalize();
      else if (n.dot(away) < 0) n.negate();
      quad(flatCorner(p.p, n, p.u, p.v), flatCorner(q.p, n, u, q.v), flatCorner(under(...b), n, u, q.v - thick), flatCorner(under(...a), n, p.u, p.v - thick), coat, 0, false);
    };
    for (let j = 0; j < end; j++) if (!closed) {
      wall([0, j], [0, j + 1], [1, j], [0, j], edgeCoat);
      wall([last, j], [last, j + 1], [last - 1, j], [last, j], edgeCoat);
    }
    for (let i = 0; i < cellsS; i++) {
      wall([i, 0], [i + 1, 0], [i, 1], [i, 0], edgeCoat);
      wall([i, end], [i + 1, end], [i, end - 1], [i, end], edgeCoat);
    }
    for (const k of hole) {
      const near = (list: readonly number[], x: number): number => list.reduce((best, y, i) => (Math.abs(y - x) < Math.abs(list[best]! - x) ? i : best), 0);
      const [a, b, c, d] = [near(S, k.s[0] + k.ds), near(S, k.s[1] - k.ds), near(T, k.t[0] + k.dt), near(T, k.t[1] - k.dt)];
      const coat = k.paint ?? paint;
      for (let j = c; j < d; j++) {
        wall([a, j], [a, j + 1], [a, j], [b, j], coat);
        wall([b, j], [b, j + 1], [b, j], [a, j], coat);
      }
      for (let i = a; i < b; i++) {
        wall([i, c], [i + 1, c], [i, c], [i, d], coat);
        wall([i, d], [i + 1, d], [i, d], [i, c], coat);
      }
    }
    const inner = (o: Node, u = o.u): Corner => flatCorner(deep(o), o.n.clone().negate(), u, o.v);
    const around = closed ? rowS.length : rowS.length - 1;
    for (let i = 0; i < around; i++) for (let j = 0; j + 1 < rowT.length; j++) {
      const [a, b] = [rowS[i]!, rowS[(i + 1) % rowS.length]!];
      const turn = closed && i === rowS.length - 1 ? 1 : 0;
      if (openAt((S[a]! + S[b]! + turn) / 2 % 1, (T[rowT[j]!]! + T[rowT[j + 1]!]!) / 2)) continue;
      const [p, q, r, o] = [nodes[a]![rowT[j]!]!, nodes[b]![rowT[j]!]!, nodes[b]![rowT[j + 1]!]!, nodes[a]![rowT[j + 1]!]!];
      quad(inner(p), inner(q, turn ? p.u + p.base.distanceTo(q.base) : q.u), inner(r, turn ? o.u + o.base.distanceTo(r.base) : r.u), inner(o), dark, 0, false);
    }
  } else if (closed) {
    (spec.caps ?? [true, true]).forEach((cap, which) => {
      if (cap === false) return;
      const coat = cap === true ? paint : cap;
      const j = which ? T.length - 1 : 0;
      const ring = nodes.map((col) => col[j]!);
      const mid = ring.reduce((sum, o) => sum.add(o.p), new Vector3()).divideScalar(ring.length);
      // 뚜껑이 놓인 평면을 구해 그 위에서 삼각형으로 나눈다
      const n = new Vector3();
      ring.forEach((o, i) => n.add(e1.subVectors(o.p, mid).cross(e2.subVectors(ring[(i + 1) % ring.length]!.p, mid))));
      n.normalize();
      const body = va.subVectors(mid, nodes[half]![waist]!.base);
      // 깎기 전의 자리로 안쪽을 가린다. 깎은 자리로 재면 가파르게 벌어진 끝에서 앞뒤가 바뀐다
      const heart = (k: number): Vector3 => nodes.reduce((sum, col) => sum.add(col[k]!.base), new Vector3()).divideScalar(ring.length);
      const inward = vb.subVectors(heart(which ? j - 1 : 1), heart(j));
      if (inward.lengthSq() > 1e-10 ? n.dot(inward) > 0 : n.dot(body) < 0) n.negate();
      const x = new Vector3().subVectors(ring[0]!.p, mid).normalize(), y = new Vector3().crossVectors(n, x);
      const flat = ring.map((o) => new Vector2(va.subVectors(o.p, mid).dot(x), va.dot(y)));
      for (const [a, b, c] of ShapeUtils.triangulateShape(flat, []) as [number, number, number][]) {
        tri(...([a, b, c].map((i) => flatCorner(ring[i]!.p, n, flat[i]!.x, flat[i]!.y)) as [Corner, Corner, Corner]), coat, 0);
      }
    });
  }

  return new Shell((s, t, lift = 0) => {
    const o = read(rail(s), t);
    o.p.addScaledVector(o.n, height(s, t) + lift).applyMatrix4(m);
    o.n.applyMatrix3(nm).normalize();
    o.s.transformDirection(m);
    // 바깥과 길의 방향이 직각이 되게 다듬는다
    o.t.transformDirection(m).addScaledVector(o.n, -o.n.dot(o.t)).normalize();
    return o;
  });
}

/** 각(도)은 앞(+z)이 0이고 +x 쪽이 90이다. 슈퍼타원의 한 토막을 마디로 낸다. pow가 클수록 네모에 가깝다. */
export function arc(from: number, to: number, rx: number, rz: number, { pow = 2, n = 7, sharp = {} }: { pow?: number; n?: number; sharp?: Readonly<Record<number, number>> } = {}): Knot[] {
  return Array.from({ length: n }, (_, i): Knot => {
    const a = (from + ((to - from) * i) / (n - 1)) * DEG;
    const [x, z] = [Math.sin(a), Math.cos(a)];
    const bow = (v: number): number => Math.sign(v) * Math.abs(v) ** (2 / pow);
    return sharp[i] ? [bow(x) * rx, bow(z) * rz, sharp[i]] : [bow(x) * rx, bow(z) * rz];
  });
}

/** 한 바퀴 도는 슈퍼타원. 이음매는 등(-z) 쪽에 온다. */
export const oval = (rx: number, rz: number, pow = 2, n = 12): Knot[] => arc(-180, 180 - 360 / n, rx, rz, { pow, n });

/** 모든 마디가 꺾인 단면. */
export const facets = (points: readonly (readonly [number, number])[], crease = 0.05): Knot[] => points.map(([x, z]): Knot => [x, z, crease]);

/** 단면을 늘이고 민다. */
export const shape = (ring: readonly Knot[], x: number, z = x, dx = 0, dz = 0): Knot[] => ring.map((k): Knot => (k[2] ? [k[0] * x + dx, k[1] * z + dz, k[2]] : [k[0] * x + dx, k[1] * z + dz]));

export interface RibbonSpec {
  /** 겉면 위의 길 [s, t]. */
  path: readonly (readonly [number, number])[];
  width: number;
  height: number;
  paint: Paint;
  loop?: boolean;
  /** 옆면이 누운 폭. */
  slope?: number;
}

/** 겉면을 따라 돋은 띠. 새김무늬와 빛이 흐르는 홈에 쓴다. */
export function ribbon(sink: Sink, on: Shell, spec: RibbonSpec): void {
  const { path, width, height, paint, loop = false } = spec;
  const slope = Math.min(spec.slope ?? height * 0.8, width * 0.45);
  const seed = sink.nextSeed(), off = sink.slide();
  const spots = path.map(([s, t]) => on.spot(s, t, -0.01));
  const n = spots.length;
  const legs = loop ? n : n - 1;
  const dir = Array.from({ length: legs }, (_, i) => new Vector3().subVectors(spots[(i + 1) % n]!.p, spots[i]!.p).normalize());
  let run = 0;
  const rows = spots.map((o, i) => {
    const before = dir[loop ? (i + legs - 1) % legs : Math.max(i - 1, 0)]!, after = dir[loop ? i % legs : Math.min(i, legs - 1)]!;
    const side = new Vector3().crossVectors(o.n, before.clone().add(after)).normalize();
    // 꺾인 곳에서 띠의 폭이 줄지 않게 늘린다
    const stretch = 1 / Math.max(Math.abs(new Vector3().crossVectors(o.n, after).normalize().dot(side)), 0.4);
    if (i > 0) run += o.p.distanceTo(spots[i - 1]!.p);
    const at = (x: number, h: number): Vector3 => o.p.clone().addScaledVector(side, x * stretch).addScaledVector(o.n, h);
    const w = width / 2;
    return { o, side, run, line: [at(-w, 0), at(-w + slope, height), at(w - slope, height), at(w, 0)] };
  });
  for (let i = 0; i < legs; i++) {
    const [a, b] = [rows[i]!, rows[(i + 1) % n]!];
    const end = i + 1 < n ? b.run : a.run + a.o.p.distanceTo(b.o.p);
    for (let k = 0; k < 3; k++) {
      const tilt = k === 1 ? 0 : k === 0 ? -1 : 1;
      const normal = (r: typeof a, hi: boolean): Vector3 => r.o.n.clone().multiplyScalar(tilt ? (hi ? 1.2 : 0.7) : 1).addScaledVector(r.side, tilt).normalize();
      const quad = [[a, k, tilt === 1], [b, k, tilt === 1], [b, k + 1, tilt === -1], [a, k + 1, tilt === -1]] as const;
      const [p, q, r] = [a.line[k]!, b.line[k]!, b.line[k + 1]!];
      const flip = new Vector3().subVectors(q, p).cross(new Vector3().subVectors(r, p)).dot(a.o.n.clone().addScaledVector(a.side, tilt)) < 0;
      for (const j of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
        const [row, c, hi] = quad[j]!;
        const [v, m] = [row.line[c]!, normal(row, hi)];
        sink.heap.put(v.x, v.y, v.z, m.x, m.y, m.z, paint, tilt ? 1 : 0, (c - 1.5) * width * 0.5 + off, row === a ? a.run : end, HEM, seed);
      }
    }
  }
}
