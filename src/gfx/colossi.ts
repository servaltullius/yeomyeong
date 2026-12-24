// 유적의 두 거상. 부서진 황동 신의 겉몸에서 떨어진 머리와 손, 그리고 하늘에 선 톱니 원형 문.
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix3, Matrix4, Object3D, Quaternion, Vector3, type Material } from 'three';
import { carve } from '../geo/carve';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../core/math';
import { Sink, upturn, type Paint, type Vec3 } from '../geo/solid';
import { DEG, Frame, RU } from '../mech/brass';
import { quarried } from './quarry';
import { Quilt, sews, type Sewn } from './quilt';

/** 오래 만져 닳은 높은 곳. 테두리와 못에만 쓴다. */
const WORN: Paint = { color: 0xc49a55, metal: 0.95, rough: 0.3 };
/** 빛이 들지 않는 안쪽. 그을음이 앉았다. */
const SOOT: Paint = { color: 0x33261a, metal: 0.8, rough: 0.62 };
/** 꺼져 가는 눈. */
const EMBER: Paint = { color: 0xff9630, metal: 0, rough: 0.4, glow: 5 };
const EMBER_DIM: Paint = { color: 0x9a4a12, metal: 0, rough: 0.5, glow: 1.2 };

interface ShellSpec {
  paint: Paint;
  /** 겉이 바라보는 쪽. */
  out?: Vec3;
  thick?: number;
  bevel?: number;
  /** 테두리를 안쪽으로 내린 깊이. 틈으로 속이 비어 보이지 않게 한다. */
  skirt?: number;
  /** 깎인 모서리의 물감. */
  edge?: Paint;
  /** 가로, 세로로 둥글게 잇는가. 아니면 조절점마다 꺾는다. */
  round?: readonly [boolean, boolean];
  /** 조절점 사이를 나누는 수. */
  fine?: readonly [number, number];
}

interface ArcSpec {
  /** 안팎 반지름. */
  r: readonly [number, number];
  /** 앞뒤 자리. 겉은 +z다. */
  z: readonly [number, number];
  /** 도. 위에서 시작해 +x 쪽으로 돈다. */
  a?: readonly [number, number];
  paint: Paint;
  edge?: Paint;
  bevel?: number;
  /** 한 토막의 각도. */
  step?: number;
}

interface BlockSpec {
  bevel?: number;
  /** 윗면의 x, z 배율. */
  top?: readonly [number, number];
  rot?: Vec3;
  /** 이쪽을 보는 면은 만들지 않는다. */
  omit?: Vec3;
}

interface Knot {
  p: Vector3;
  n: Vector3;
  du: Vector3;
  dv: Vector3;
  u: number;
  v: number;
  level: number;
}

type Uv = readonly [number, number];

/** 조절점의 줄을 t(0~1)에서 읽는다. */
function along(line: readonly Vector3[], t: number, round: boolean): Vector3 {
  const f = Math.min(Math.max(t, 0), 1) * (line.length - 1);
  const i = Math.min(Math.floor(f), line.length - 2);
  const k = f - i;
  const [b, c] = [line[i]!, line[i + 1]!];
  if (!round) return b.clone().lerp(c, k);
  const a = line[i - 1] ?? b.clone().multiplyScalar(2).sub(c);
  const d = line[i + 2] ?? c.clone().multiplyScalar(2).sub(b);
  const mix = (p: number, q: number, r: number, s: number): number =>
    0.5 * (2 * q + (r - p) * k + (2 * p - 5 * q + 4 * r - s) * k * k + (3 * q - p - 3 * r + s) * k * k * k);
  return new Vector3(mix(a.x, b.x, c.x, d.x), mix(a.y, b.y, c.y, d.y), mix(a.z, b.z, c.z, d.z));
}

/** 휜 판과 끊긴 고리를 모으는 정점 배열. 값의 뜻은 Sink와 같다. */
class Cast {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly col: number[] = [];
  private readonly surf: number[] = [];
  private readonly face: number[] = [];
  private readonly seed: number[] = [];
  private pieces = 0;
  private held: number | undefined;

  /** 이 안에서 만드는 조각은 난수 하나를 나눠 갖는다. 재질의 얼룩이 조각마다 끊기지 않고 한 덩어리로 이어진다. */
  together(make: () => void): void {
    this.held = this.begin();
    make();
    this.held = undefined;
  }

  private begin(): number {
    if (this.held !== undefined) return this.held;
    const s = Math.sin(++this.pieces * 91.7 + 4.3) * 24634.6345;
    return s - Math.floor(s);
  }

  private tri(m: Matrix4, p: readonly Vector3[], n: readonly Vector3[], uv: readonly Uv[], d: readonly number[], paint: Paint, edge: number, seed: number): void {
    const fn = new Vector3().subVectors(p[1]!, p[0]!).cross(new Vector3().subVectors(p[2]!, p[0]!));
    if (fn.lengthSq() < 1e-10) return;
    const mean = new Vector3().add(n[0]!).add(n[1]!).add(n[2]!);
    const c = new Vector3();
    const tint = tintOf(paint.color);
    for (const i of fn.dot(mean) < 0 ? [0, 2, 1] : [0, 1, 2]) {
      c.copy(p[i]!).applyMatrix4(m);
      this.pos.push(c.x, c.y, c.z);
      c.copy(n[i]!).transformDirection(m);
      this.nor.push(c.x, c.y, c.z);
      this.col.push(...tint);
      this.surf.push(paint.metal, paint.rough, paint.glow ?? 0, edge);
      this.face.push(uv[i]![0], uv[i]![1], d[i]!);
      this.seed.push(seed);
    }
  }

  /** 조절점의 그물을 두꺼운 판으로 뜬다. 줄은 위아래로, 한 줄 안의 점은 좌우로 놓는다. */
  shell(m: Matrix4, net: readonly (readonly Vec3[])[], spec: ShellSpec): void {
    const { paint, thick = 0.9, bevel = 0.3, skirt = 1.6, edge = paint } = spec;
    const [ru, rv] = spec.round ?? [true, true];
    const rows = net.map((row) => row.map((p) => new Vector3(...p)));
    const point = (u: number, v: number): Vector3 => along(rows.map((row) => along(row, u, ru)), v, rv);
    const slope = (u: number, v: number): { du: Vector3; dv: Vector3; n: Vector3 } => {
      const e = 0.004;
      const du = point(Math.min(u + e, 1), v).sub(point(Math.max(u - e, 0), v)).normalize();
      const dv = point(u, Math.min(v + e, 1)).sub(point(u, Math.max(v - e, 0))).normalize();
      return { du, dv, n: new Vector3().crossVectors(du, dv).normalize() };
    };
    const sign = slope(0.5, 0.5).n.dot(new Vector3(...(spec.out ?? [0, 0, 1]))) < 0 ? -1 : 1;
    const seed = this.begin();

    // 테두리의 단면. 바깥에서 안으로 [들어간 거리, 높이]와 그 사이 구간의 물감. 그 안쪽은 모두 평평하다
    const lip: [number, number][] = [[0, -skirt], [0, thick - bevel], [bevel, thick]];
    const skin: readonly { use: Paint; kind: 'wall' | 'bevel' | 'flat' }[] = [{ use: paint, kind: 'wall' }, { use: edge, kind: 'bevel' }];
    const span = (f: (t: number) => Vector3): number => {
      let sum = 0;
      for (let i = 0; i < 8; i++) sum += f(i / 8).distanceTo(f((i + 1) / 8));
      return sum;
    };
    // 넓은 판은 안쪽에도 줄을 둔다. 재질이 테두리까지의 거리를 읽어 못과 새김을 넣는다
    const least = Math.min(span((x) => point(x, 0)), span((x) => point(x, 0.5)), span((x) => point(x, 1)), span((x) => point(0, x)), span((x) => point(0.5, x)), span((x) => point(1, x)));
    for (const deep of [bevel + 1.3, bevel + 3.8, least * 0.46]) {
      if (deep <= lip.at(-1)![0] + 0.2 || deep > least * 0.47) continue;
      lip.push([deep, thick]);
    }
    const top = lip.length - 1;
    interface Line { level: number; end: -1 | 0 | 1; t: number }
    const lines = (count: number): Line[] => [
      ...lip.map((_, level): Line => ({ level, end: -1, t: 0 })),
      ...Array.from({ length: count - 1 }, (_, i): Line => ({ level: top, end: 0, t: (i + 1) / count })),
      ...lip.map((_, i): Line => ({ level: top - i, end: 1, t: 1 })),
    ];
    const [fu, fv] = spec.fine ?? [ru ? 3 : 1, rv ? 3 : 1];
    const cols = lines((rows[0]!.length - 1) * fu);
    const ends = lines((rows.length - 1) * fv);
    const wide = ends.map((l) => span((t) => point(t, l.t)));
    const tall = cols.map((l) => span((t) => point(l.t, t)));
    const place = (l: Line, len: number): number => {
      const inset = Math.min(lip[l.level]![0] / len, 0.48);
      const most = Math.min(lip[top]![0] / len, 0.48);
      return l.end < 0 ? inset : l.end > 0 ? 1 - inset : Math.min(Math.max(l.t, most), 1 - most);
    };
    const knots = ends.map((row, j) =>
      cols.map((col, i): Knot => {
        const u = place(col, wide[j]!);
        const v = place(row, tall[i]!);
        const { du, dv, n } = slope(u, v);
        n.multiplyScalar(sign);
        const level = Math.min(col.level, row.level);
        return { p: point(u, v).addScaledVector(n, lip[level]![1]), n, du, dv, u, v, level };
      }),
    );
    const rise = slope(0.5, 0.5).dv.y < 0 ? -1 : 1;
    const uv = (k: Knot, j: number, i: number): Uv => [k.u * wide[j]! * sign * rise, k.v * tall[i]! * rise];
    const rim = (k: Knot, j: number, i: number): number => Math.min(k.u * wide[j]!, (1 - k.u) * wide[j]!, k.v * tall[i]!, (1 - k.v) * tall[i]!);
    for (let j = 0; j + 1 < ends.length; j++) {
      for (let i = 0; i + 1 < cols.length; i++) {
        const quad = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]] as const;
        const at = quad.map(([a, b]) => knots[a]![b]!);
        const segU = cols[i]!.level === cols[i + 1]!.level ? top : Math.min(cols[i]!.level, cols[i + 1]!.level);
        const segV = ends[j]!.level === ends[j + 1]!.level ? top : Math.min(ends[j]!.level, ends[j + 1]!.level);
        const low = at.reduce((best, k, x) => (k.level < at[best]!.level ? x : best), 0);
        const [uc, vc] = [(at[0]!.u + at[2]!.u) / 2, (at[0]!.v + at[2]!.v) / 2];
        // 꺾인 그물은 칸 안쪽으로 살짝 옮겨 읽어야 꺾인 자리가 번지지 않는다
        const flat = (k: Knot): Vector3 => (ru && rv ? k.n : slope(k.u + (uc - k.u) * 0.04, k.v + (vc - k.v) * 0.04).n.multiplyScalar(sign));
        const emit = (order: readonly number[], side: 'u' | 'v'): void => {
          const seg = side === 'u' ? segU : segV;
          const { use, kind } = skin[seg] ?? { use: paint, kind: 'flat' };
          const end = side === 'u' ? (cols[i]!.level < cols[i + 1]!.level ? -1 : 1) : ends[j]!.level < ends[j + 1]!.level ? -1 : 1;
          const normals = order.map((x) => {
            const k = at[x]!;
            if (kind === 'flat') return flat(k);
            const w = (side === 'u' ? k.du : k.dv).clone().multiplyScalar(end);
            w.addScaledVector(k.n, -w.dot(k.n)).normalize();
            if (kind === 'wall') return w;
            return k.level > seg ? flat(k) : w.multiplyScalar(0.75).addScaledVector(k.n, 0.65).normalize();
          });
          this.tri(m, order.map((x) => at[x]!.p), normals, order.map((x) => uv(at[x]!, quad[x]![0], quad[x]![1])), order.map((x) => rim(at[x]!, quad[x]![0], quad[x]![1])), use, kind === 'bevel' ? 1 : 0, seed);
        };
        // 0-1, 2-3은 가로 변이고 1-2, 3-0은 세로 변이다
        const beside = low ^ 1;
        const above = 3 - low;
        const across = (low + 2) % 4;
        if (segU === segV && segU < top) {
          emit([low, beside, across], 'v');
          emit([low, above, across], 'u');
        } else {
          const side = segU < segV ? 'u' : 'v';
          emit([low, beside, across], side);
          emit([low, across, above], side);
        }
      }
    }
  }

  /** 모서리를 깎은 네모 단면을 둥글게 돌린 고리 토막. 축은 +z다. */
  arc(m: Matrix4, spec: ArcSpec): void {
    const [r0, r1] = spec.r;
    const [z0, z1] = spec.z;
    const [a0, a1] = spec.a ?? [0, 360];
    const { paint, edge = paint, step = 6 } = spec;
    const b = spec.bevel ?? Math.min(r1 - r0, z1 - z0) * 0.14;
    const seed = this.begin();
    const ring: [number, number][] = [[r0 + b, z1], [r1 - b, z1], [r1, z1 - b], [r1, z0 + b], [r1 - b, z0], [r0 + b, z0], [r0, z0 + b], [r0, z1 - b]];
    const sides: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / step));
    const spot = (r: number, z: number, a: number): Vector3 => new Vector3(Math.sin(a * DEG) * r, Math.cos(a * DEG) * r, z);
    const nm = new Matrix3().getNormalMatrix(m);
    let run = 0;
    for (let k = 0; k < 8; k++) {
      const [p, q] = [ring[k]!, ring[(k + 1) % 8]!];
      const wide = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const bevel = k % 2 === 1;
      const s0 = sides[k >> 1]!;
      const s1 = bevel ? sides[((k >> 1) + 1) % 4]! : s0;
      const lean = (s: readonly [number, number], a: number): Vector3 => new Vector3(Math.sin(a * DEG) * s[0], Math.cos(a * DEG) * s[0], s[1]);
      // 넓은 면은 가운데 줄에서 접어 테두리까지의 거리가 맞게 한다
      const halves = !bevel && wide > 2.4 ? [0, 0.5, 1] : [0, 1];
      for (let h = 0; h + 1 < halves.length; h++) {
        const [t0, t1] = [halves[h]!, halves[h + 1]!];
        const rz = (x: number): [number, number] => [p[0] + (q[0] - p[0]) * x, p[1] + (q[1] - p[1]) * x];
        const off = (x: number): number => (bevel ? 0 : halves.length > 2 ? wide * Math.min(x, 1 - x) : wide * 0.3);
        for (let i = 0; i < n; i++) {
          const [aa, ab] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n];
          const pts = [spot(...rz(t0), aa), spot(...rz(t0), ab), spot(...rz(t1), ab), spot(...rz(t1), aa)];
          const nor = [lean(s0, aa), lean(s0, ab), lean(s1, ab), lean(s1, aa)];
          // 녹물이 아래로 흐르게 뒤집는다. 짧은 토막은 통째로 정해 이음매가 없고, 빙 도는 고리는 옆을 보는 두 자리에서만 바뀐다
          const mid = (Math.abs(a1 - a0) < 120 ? (a0 + a1) / 2 : (aa + ab) / 2) * DEG;
          const way = upturn(new Vector3(Math.sin(mid) * (q[0] - p[0]), Math.cos(mid) * (q[0] - p[0]), q[1] - p[1]), nm);
          const uv = ([[aa, t0], [ab, t0], [ab, t1], [aa, t1]] as const).map(([a, t]): Uv => [a * DEG * r1 * way, (run + wide * t) * way]);
          const far = [off(t0), off(t0), off(t1), off(t1)];
          for (const o of [[0, 1, 2], [0, 2, 3]]) this.tri(m, o.map((x) => pts[x]!), o.map((x) => nor[x]!), o.map((x) => uv[x]!), o.map((x) => far[x]!), bevel ? edge : paint, bevel ? 1 : 0, seed);
        }
      }
      run += wide;
    }
    if (Math.abs(a1 - a0) > 359.9) return;
    for (const [a, turn] of [[a0, -1], [a1, 1]] as const) {
      const out = new Vector3(Math.cos(a * DEG), -Math.sin(a * DEG), 0).multiplyScalar(turn * Math.sign(a1 - a0));
      const pts = ring.map(([r, z]) => spot(r, z, a));
      for (let k = 1; k < 7; k++) this.tri(m, [pts[0]!, pts[k]!, pts[k + 1]!], [out, out, out], [ring[0]!, ring[k]!, ring[k + 1]!], [0.3, 0.3, 0.3], paint, 0, seed);
    }
  }

  /** 모서리를 깎은 네모 토막. 수백 개씩 되풀이하는 벽돌과 이와 난간에 쓴다. */
  block(m: Matrix4, size: Vec3, paint: Paint, spec: BlockSpec): void {
    const bevel = spec.bevel ?? Math.min(...size) * 0.12;
    const [tx, tz] = spec.top ?? [1, 1];
    const seed = this.begin();
    const e = size.map((s) => 1 - (2 * bevel) / s);
    const flat = Math.min(...size) * 0.35;
    // 면 a에 놓인 귀퉁이. 그 축으로는 끝까지, 나머지 두 축으로는 깎은 만큼 들어온다
    const corner = (a: number, s: Vec3): Vector3 => {
      const [x, y, z] = s.map((k, i) => (i === a ? k : k * e[i]!)) as [number, number, number];
      const up = (y + 1) / 2;
      return new Vector3((x * size[0] * (1 + (tx - 1) * up)) / 2, (y * size[1]) / 2, (z * size[2] * (1 + (tz - 1) * up)) / 2);
    };
    const signs = (a: number, sa: number, sb: number, sc: number): Vec3 => {
      const s: [number, number, number] = [0, 0, 0];
      [s[a], s[(a + 1) % 3], s[(a + 2) % 3]] = [sa, sb, sc];
      return s;
    };
    const normal = (a: number, sa: number): Vector3 => {
      const [p, q, r] = [corner(a, signs(a, sa, -1, -1)), corner(a, signs(a, sa, 1, -1)), corner(a, signs(a, sa, -1, 1))];
      return q.sub(p).cross(r.sub(p)).normalize().multiplyScalar(sa);
    };
    const normals = [0, 1, 2].map((a) => [normal(a, -1), normal(a, 1)] as const);
    const of = (a: number, s: Vec3): Vector3 => normals[a]![s[a]! > 0 ? 1 : 0];
    const nm = new Matrix3().getNormalMatrix(m);
    const [rise, deep] = [upturn(new Vector3(0, 1, 0), nm), upturn(new Vector3(0, 0, 1), nm)];
    const put = (list: readonly (readonly [number, Vec3])[], edge: number): void => {
      const pts = list.map(([a, s]) => corner(a, s));
      const nor = list.map(([a, s]) => of(a, s));
      const wall = Math.abs(nor[0]!.y) > 0.7;
      const uv = pts.map((q, i): Uv => (wall ? [q.x * deep, q.z * deep] : Math.abs(nor[i]!.x) > 0.7 ? [q.z * rise, q.y * rise] : [q.x * rise, q.y * rise]));
      for (let k = 1; k + 1 < list.length; k++) this.tri(m, [pts[0]!, pts[k]!, pts[k + 1]!], [nor[0]!, nor[k]!, nor[k + 1]!], [uv[0]!, uv[k]!, uv[k + 1]!], [flat, flat, flat], paint, edge, seed);
    };
    const hidden = spec.omit && new Vector3(...spec.omit).normalize();
    for (let a = 0; a < 3; a++) for (const sa of [-1, 1]) {
      if (hidden && normals[a]![sa > 0 ? 1 : 0].dot(hidden) > 0.9) continue;
      put([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([b, c]) => [a, signs(a, sa, b!, c!)] as const), 0);
    }
    if (bevel <= 0) return;
    for (let a = 0; a < 3; a++) for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
      const [b, c] = [(a + 1) % 3, (a + 2) % 3];
      const [s0, s1] = [signs(a, -1, sb, sc), signs(a, 1, sb, sc)];
      put([[b, s0], [b, s1], [c, s1], [c, s0]], 1);
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) put([[0, [x, y, z]], [1, [x, y, z]], [2, [x, y, z]]], 1);
  }

  toGeometry(): BufferGeometry {
    const g = new BufferGeometry();
    for (const [name, list, size] of [['position', this.pos, 3], ['normal', this.nor, 3], ['color', this.col, 3], ['aSurf', this.surf, 4], ['aFace', this.face, 3], ['aSeed', this.seed, 1]] as const) {
      g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
    }
    return g;
  }
}

/** 자리와 각도(도, YXZ 순서)를 행렬로. */
function pose(at: Vec3, rot: Vec3 = [0, 0, 0]): Matrix4 {
  return new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG, 'YXZ')), new Vector3(1, 1, 1));
}

const tints = new Map<number, readonly [number, number, number]>();
/** 눈에 보이는 색을 빛의 세기로 바꾼 값. */
function tintOf(color: number): readonly [number, number, number] {
  let t = tints.get(color);
  if (!t) {
    const c = new Color(color);
    t = [c.r, c.g, c.b];
    tints.set(color, t);
  }
  return t;
}

/** 한 자리에서 판과 고리와 낱개 부속을 함께 놓는 작업대. 안에 다시 자리를 낼 수 있다. */
class Bench {
  readonly f: Frame;
  private readonly m: Matrix4;

  constructor(private readonly cast = new Cast(), private readonly sink = new Sink(), spot: Vec3 = [0, 0, 0], turn: Vec3 = [0, 0, 0]) {
    this.f = new Frame(sink, spot, turn);
    this.m = pose(spot, turn);
  }

  on(at: Vec3, rot: Vec3 = [0, 0, 0]): Bench {
    return new Bench(this.cast, this.sink, this.f.at(at), this.f.rot(rot));
  }

  shell(net: readonly (readonly Vec3[])[], spec: ShellSpec): this {
    this.cast.shell(this.m, net, spec);
    return this;
  }

  arc(spec: ArcSpec): this {
    this.cast.arc(this.m, spec);
    return this;
  }

  together(make: () => void): this {
    this.cast.together(make);
    return this;
  }

  block(size: Vec3, at: Vec3, paint: Paint, spec: BlockSpec = {}): this {
    this.cast.block(this.m.clone().multiply(pose(at, spec.rot)), size, paint, spec);
    return this;
  }

  /** 톱니바퀴. 축이 +z다. */
  cog(at: Vec3, outer: number, inner: number, thick: number, paint: Paint, teeth: number, rot: Vec3 = [0, 0, 0], tooth: Paint = paint): this {
    const g = this.on(at, rot);
    g.arc({ r: [inner, outer], z: [-thick / 2, thick / 2], paint, step: 360 / Math.min(Math.max(teeth, 18), 40) });
    const wide = ((Math.PI * 2 * outer) / Math.max(teeth, 1)) * 0.52;
    const tall = Math.min(wide * 0.95, outer * 0.2);
    for (let i = 0; i < teeth; i++) onRing(g, (i * 360) / teeth, outer).block([wide, tall * 1.3, thick * 0.86], [0, tall * 0.35, 0], tooth, { top: [0.66, 0.9], bevel: Math.min(wide, tall) * 0.12, omit: [0, -1, 0] });
    return this;
  }

  bake(): BufferGeometry {
    return fuse([this.cast.toGeometry(), this.sink.toGeometry()]);
  }
}

function fuse(parts: BufferGeometry[]): BufferGeometry {
  return mergeGeometries(parts.filter((g) => g.getAttribute('position').count > 0));
}

/** x에 대해 뒤집은 사본. 난수의 부호로 재질에게 거울상이라고 알린다. */
function flipped(src: BufferGeometry): BufferGeometry {
  const g = src.clone();
  for (const [name, attr] of Object.entries(g.attributes)) {
    const { array: a, itemSize: n, count } = attr as BufferAttribute;
    if (name === 'position' || name === 'normal' || name === 'aFace') for (let i = 0; i < count; i++) a[i * n]! *= -1;
    if (name === 'aSeed') for (let i = 0; i < count; i++) a[i]! *= -1;
    for (let t = 0; t < count; t += 3) for (let k = 0; k < n; k++) {
      const [p, q] = [(t + 1) * n + k, (t + 2) * n + k];
      [a[p], a[q]] = [a[q]!, a[p]!];
    }
  }
  return g;
}

/* ───────────── 사람 크기의 눈금 ───────────── */

/** 두 점을 잇는 각재. */
function beam(bench: Bench, a: Vec3, b: Vec3, w: number, paint: Paint, bevel = 0): void {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  bench.block([w, long, w], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], paint, { rot: [Math.acos(d.y / long) / DEG, Math.atan2(d.x, d.z) / DEG, 0], bevel });
}

/** 허리 높이의 난간. */
function rail(b: Bench, from: Vec3, to: Vec3, gap = 3): void {
  const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / gap));
  const at = (t: number, up: number): Vec3 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + up, from[2] + (to[2] - from[2]) * t];
  for (let i = 0; i <= n; i++) beam(b, at(i / n, 0), at(i / n, 1.15), 0.16, RU.bronze);
  for (const up of [0.6, 1.15]) beam(b, at(0, up), at(1, up), up > 1 ? 0.18 : 0.12, RU.brass);
}

/** 앞(+z)에서 뒤로 오르는 계단. at은 첫 단의 앞 가운데 바닥이다. */
function stairs(b: Bench, [x, y, z]: Vec3, wide: number, n: number, rise: number, run: number, paint: Paint): void {
  for (let i = 0; i < n; i++) b.block([wide, rise * (i + 1), run], [x, y + (rise * (i + 1)) / 2, z - run * (i + 0.5)], paint, { bevel: 0, omit: [0, -1, 0] });
}

/** 겉이 +z를 보는 문. 사람이 드나드는 크기다. at은 문턱이다. */
function door(b: Bench, [x, y, z]: Vec3, lit: boolean, scale = 1): void {
  const [w, h] = [1.3 * scale, 2.4 * scale];
  const back: Vec3 = [0, 0, -1];
  b.block([w * 1.7, h * 1.22, 0.5], [x, y + h * 0.61, z], RU.bronze, { bevel: 0.1, omit: back });
  b.block([w * 1.25, h * 1.08, 0.8], [x, y + h * 0.54, z], RU.brass, { bevel: 0.1, omit: back });
  b.block([w, h, 0.9], [x, y + h * 0.5, z], lit ? RU.window : RU.dark, { bevel: 0, omit: back });
}

/** 팔각 돌기둥을 감고 오르는 바깥 계단. 원점은 기둥의 바닥 가운데, turns는 감는 바퀴 수. */
function winder(b: Bench, h: number, turns: number, start: number): void {
  const [r, wide, rise] = [3.1, 2.2, 0.42];
  b.f.lathe([0, 0, 0], [[r + 0.9, -1], [r + 0.9, 1.4], [r, 2], [r * 0.94, h - 1.2], [r + 0.7, h - 0.7], [r + 0.7, h + 0.2], [0, h + 0.2]], RU.stoneWarm, { seg: 8, rot: [0, 22.5, 0], paints: { 1: RU.stoneDark, 4: RU.stoneDark } });
  for (let y = 7; y < h - 3; y += 7) b.f.lathe([0, y, 0], [[r * 0.9, 0], [r + 0.3, 0], [r + 0.3, 0.8], [r * 0.9, 0.8]], RU.bronze, { seg: 8, rot: [0, 22.5, 0] });
  const n = Math.round(h / rise);
  const spot = (i: number, far: number, up: number): Vec3 => {
    const a = (start + (i / n) * turns * 360) * DEG;
    return [Math.sin(a) * far, (i / n) * h + up, Math.cos(a) * far];
  };
  for (let i = 0; i < n; i++) b.block([(turns * Math.PI * 2 * (r + wide)) / n + 0.25, rise * 1.7, wide], spot(i, r + wide * 0.45, -rise * 0.3), RU.stone, { rot: [0, start + (i / n) * turns * 360, 0], bevel: 0 });
  for (let i = 0; i + 4 <= n; i += 4) {
    beam(b, spot(i, r + wide * 0.9, 0), spot(i, r + wide * 0.9, 1.3), 0.16, RU.bronze);
    beam(b, spot(i, r + wide * 0.9, 1.3), spot(i + 4, r + wide * 0.9, 1.3), 0.2, RU.brass);
  }
}

/** 솟구쳐 갈라진 포석. 한가운데서 밀려 올라와 바깥으로 기운다. */
function upheaval(b: Bench, rx: number, rz: number, n: number, rnd: () => number): void {
  for (let i = 0; i < n; i++) {
    const a = ((i + rnd() * 0.5) / n) * 360;
    const far = 0.92 + rnd() * 0.34;
    const size = 0.7 + rnd() * 0.7;
    const slab = b.on([Math.sin(a * DEG) * rx * far, 0.4 + rnd() * 1.2, Math.cos(a * DEG) * rz * far], [10 + rnd() * 34, a + (rnd() - 0.5) * 40, (rnd() - 0.5) * 24]);
    slab.f.box([7.5 * size, 1.5, 6 * size], [0, 0, 0], i % 3 ? RU.stone : RU.stoneDark, { bevel: 0.16, cut: [[1, 0, rnd() - 0.5, 0.86], [rnd() - 0.5, 0, 1, 0.84]] });
    if (i % 2) slab.f.box([2.6 * size, 1.7 * size, 2.2 * size], [3 * size, 1, 4.4 * size], RU.stoneDark, { bevel: 0.14, rot: [rnd() * 60, rnd() * 90, 20], cut: [[1, 1, 0.3, 0.7]] });
  }
}

/* ───────────── 거신의 머리 ───────────── */

/** 머리를 위에서 본 둘레의 왼쪽 절반. 앞 가운데에서 뒤 가운데로 돈다. */
const PLAN: readonly (readonly [number, number])[] = [[0, 14.6], [4.8, 14.2], [9.2, 11.6], [12.2, 6.4], [13.4, -1], [12.8, -8.6], [10, -15], [5.2, -18.8], [0, -19.8]];

/** 둘레의 i번째 모서리. k는 바깥으로 부푼 비율, y는 높이. */
const hoop = (i: number, k: number, y: number): Vec3 => {
  const [x, z] = PLAN[i]!;
  return [x * k, y, (z + 2.5) * k - 2.5];
};
const facing = (i: number): Vec3 => [PLAN[i]![0] + PLAN[i + 1]![0] + 0.1, 0, PLAN[i]![1] + PLAN[i + 1]![1] + 5];

/** 둘레의 한 칸에 두르는 판. 아래와 위의 높이와 부푼 비율을 따로 준다. */
function wrap(both: Bench, i: number, [y0, k0]: Uv, [y1, k1]: Uv, spec: ShellSpec): void {
  both.shell([[hoop(i, k1, y1), hoop(i + 1, k1, y1)], [hoop(i, k0, y0), hoop(i + 1, k0, y0)]], { round: [false, false], out: facing(i), ...spec });
}

/** 땅에 묻히는 깊이. 기울어진 머리의 높은 쪽도 이 아래에서 땅을 만난다. */
const BURIED = -46;

/** 각지게 꺾인 판의 공통 규격. */
const CREASED = { round: [false, false], edge: WORN } as const;

function face(both: Bench): void {
  // 눈썹. 안쪽이 낮은 곧은 처마 하나가 두 눈을 누르고, 그 위로 단이 이마로 물러난다
  const ledge = (ys: readonly number[], dz: number): Vec3[] => [[0.6, ys[0]!, 17 + dz], [5.4, ys[1]!, 16.1 + dz], [10.2, ys[2]!, 12.7 + dz], [13, ys[3]!, 7.2 + dz]];
  both.shell([ledge([-1.5, -0.5, 0.5, 0.5], 0.3), ledge([2, 3, 3.9, 3.7], 0.1)], { ...CREASED, paint: RU.brass, thick: 1.9, bevel: 0.5, skirt: 8 });
  both.shell([ledge([2.4, 3.4, 4.3, 4.1], -0.7), ledge([3.9, 4.7, 5.4, 5.2], -0.8)], { ...CREASED, paint: RU.bronze, thick: 1.2, bevel: 0.3, skirt: 5 });
  both.shell([ledge([4.3, 5.1, 5.8, 5.6], -1.9), ledge([7.8, 7.8, 7.8, 7.8], -2.2)], { round: [false, false], paint: RU.brass, thick: 1, bevel: 0.28, skirt: 4 });

  // 콧날의 옆면. 이마에서 코끝까지 한 장이다
  both.shell(
    [
      [[0.85, 1, 17.4], [2.8, 0.6, 12]],
      [[1.05, -5, 19], [3.6, -5.4, 12.9]],
      [[1.35, -10.7, 20.9], [4.4, -10.7, 14]],
    ],
    { paint: RU.brass, thick: 0.4, bevel: 0.14, skirt: 1.6, out: [1, 0, 0.6], round: [false, false] },
  );
  // 콧방울
  both.shell(
    [
      [[2.1, -7.9, 18.6], [3.8, -7.8, 16.6], [4.6, -7.7, 13.6]],
      [[2.5, -10.9, 19.6], [4.5, -10.8, 17.2], [5.3, -10.7, 13.6]],
    ],
    { ...CREASED, paint: RU.brass, thick: 0.6, bevel: 0.28, skirt: 2.4, out: [1, 0, 1] },
  );

  // 코와 콧수염 사이를 메우는 바탕
  both.shell([[[2, -9.6, 16.6], [5.4, -9.4, 14.6], [8.4, -10, 12.4]], [[2, -14, 16.8], [6, -14.6, 15], [8.6, -15, 12.8]]], { paint: RU.bronze, thick: 0.2, bevel: 0.06, round: [false, false] });

  // 콧수염. 코 밑에서 넓게 벌어지며 내려가 볼을 덮고, 끝이 층지어 잘린다
  both.shell(
    [
      [[0, -11.3, 18.2], [4.2, -11.6, 17.6], [7.6, -14.4, 15.8], [9.1, -17.4, 14]],
      [[0, -13.3, 18.5], [3.5, -13.6, 18], [6.1, -15.8, 16.6], [7.3, -18.8, 15]],
    ],
    { ...CREASED, paint: RU.brass, thick: 1.1, bevel: 0.32, skirt: 2.6 },
  );
  both.shell(
    [
      [[0.3, -11.8, 19.2], [4, -12.1, 18.6], [7, -14.7, 16.9], [8.2, -17, 15.4]],
      [[0.3, -12.8, 19.4], [3.7, -13.1, 18.9], [6.3, -15.4, 17.3], [7.4, -17.7, 15.9]],
    ],
    { ...CREASED, paint: RU.bronze, thick: 0.4, bevel: 0.16, skirt: 0.8 },
  );

  // 구레나룻 띠. 귀에서 입가까지 수염의 윗선을 긋는다
  const strap: readonly Vec3[] = [[7.6, -18, 14.6], [10.6, -15.6, 11.4], [12.8, -12.4, 7], [13.6, -8.6, 2.6]];
  both.shell([strap.map(([x, y, z]): Vec3 => [x, y + 0.5, z - 0.3]), strap.map(([x, y, z]): Vec3 => [x, y - 2, z])], { ...CREASED, paint: RU.bronze, thick: 1.4, bevel: 0.36, skirt: 1.4 });
}

/** 광대. 눈 밑에서 관자놀이로 오르는 곧은 처마다. */
const CHEEKBONE: readonly (readonly Vec3[])[] = [
  [[3.9, -7.4, 14], [7.2, -7.1, 14], [10.6, -6.5, 11.6], [13, -5.4, 6.8]],
  [[4.4, -9.4, 14.7], [7.4, -9, 14.8], [10.9, -8.2, 12.3], [13.2, -7, 7]],
];
/** 광대 아래로 꺼지는 볼. 두 면으로 꺾인 넓은 판이다. */
const CHEEK: readonly (readonly Vec3[])[] = [
  [[4.4, -9.6, 14.3], [7.6, -9.3, 14.1], [10.7, -8.5, 11.7], [12.9, -7.3, 6.6]],
  [[4.6, -13, 14.6], [7.8, -12.8, 13.2], [10.5, -11.8, 10.9], [12.6, -10, 6.6]],
  [[6.6, -18, 14], [8.6, -17.4, 12.8], [10.5, -15.8, 10.9], [12.5, -12.8, 6.6]],
];

function cheek(b: Bench): void {
  b.shell(CHEEKBONE, { ...CREASED, paint: RU.brass, thick: 1.4, bevel: 0.4, skirt: 4 });
  b.shell(CHEEK, { ...CREASED, paint: RU.brass, thick: 0.8, bevel: 0.3, skirt: 3 });
}

/** 뜯겨 나간 볼. 두껍게 부러진 판 안으로 갈비와 맞물린 톱니와 관이 보인다. */
function wound(b: Bench): void {
  const on = (net: readonly (readonly Vec3[])[], u: number, v: number, off = 0): Vec3 => {
    const p = along(net.map((row) => along(row.map((q) => new Vector3(...q)), u, false)), v, false);
    return [p.x + off * 0.5, p.y, p.z + off];
  };
  const shard = { ...CREASED, paint: RU.brass, thick: 1.3, bevel: 0.36, skirt: 1.5 } as const;
  const vs = [0, 0.2, 0.4, 0.6, 0.8, 1];
  // 코 옆과 귀 앞에 남은 조각, 눈 밑에서 부러진 광대
  b.shell(vs.map((v, i) => [on(CHEEK, 0, v), on(CHEEK, [0.36, 0.24, 0.3, 0.16, 0.3, 0.34][i]!, v)]), shard);
  b.shell(vs.map((v, i) => [on(CHEEK, [0.84, 0.93, 0.82, 0.92, 0.78, 0.7][i]!, v), on(CHEEK, 1, v)]), shard);
  const us = [0, 0.18, 0.34, 0.5, 0.66, 0.84, 1];
  b.shell([us.map((u) => on(CHEEKBONE, u, 0)), us.map((u, i) => on(CHEEKBONE, u, [1, 1, 0.46, 0.72, 0.36, 1, 1][i]!))], shard);
  // 갈비와 그 뒤의 어둠
  b.f.box([7.6, 14, 0.6], [8.2, -12.4, 6.4], RU.dark, { bevel: 0, rot: [0, 28, 0] });
  for (let i = 0; i < 4; i++) {
    const y = -8.2 - i * 2.5;
    const bow = (dy: number): Vec3[] => [[4.6, y + dy, 11.4], [7.4, y + dy + 0.1, 11], [10, y + dy + 0.7, 8.8], [11.9, y + dy + 1.6, 5.4]];
    b.shell([bow(0), bow(-0.9)], { paint: RU.bronze, thick: 0.8, bevel: 0.22, skirt: 0.8, round: [true, false], edge: WORN });
  }
  // 맞물린 톱니와 증기 관
  for (const [x, y, z, r, n, yaw, turn] of [[8.6, -13.2, 12.2, 2.5, 12, 26, 0], [10.4, -9.6, 10.4, 1.5, 8, 36, 14]] as const) {
    b.cog([x, y, z], r, r * 0.62, 0.9, RU.brass, n, [0, yaw, turn], WORN);
    b.f.lathe([x, y, z], [[r * 0.66, -0.3], [r * 0.66, 0.1], [r * 0.3, 0.2], [r * 0.3, 0.8], [0, 0.9]], RU.bronze, { rot: [90, yaw, 0], seg: 12 });
  }
  b.f.tube([[11, -8.4, 7.4], [10.8, -12, 9.6], [9.8, -15.6, 11], [8.6, -19.4, 11.2]], 0.6, RU.bronze, { steps: 12, seg: 8 });
}

/** 눈구멍. 네모 틀이 세 겹으로 깊이 물러난다. 바깥은 관자놀이의 판이 막는다. */
function socket(b: Bench): Bench {
  b.shell([[[10.6, 0.6, 10.8], [13, 0.2, 5.8]], [[10.7, -7.2, 10.9], [13.1, -6, 6]]], { paint: RU.brass, thick: 0.6, bevel: 0.2, skirt: 0.6, out: [1, 0, 1], round: [false, false] });
  const eye = b.on([7.2, -3.7, 12.1], [-2, 17, 0]);
  const rim = (w: number, h: number, t: number, z: number, deep: number, paint: Paint): void => {
    for (const k of [-1, 1]) {
      eye.f.box([w, t, deep], [0, k * (h - t) / 2, z - deep / 2], paint, { bevel: 0.16 });
      eye.f.box([t, h, deep], [k * (w - t) / 2, 0, z - deep / 2], paint, { bevel: 0.16 });
    }
  };
  rim(8.3, 7.4, 0.7, 1, 1.8, RU.brass);
  rim(7.6, 6, 0.7, -0.7, 1.8, RU.bronze);
  rim(6.3, 4.7, 0.5, -2.4, 3, SOOT);
  eye.f.box([7, 5, 0.6], [0, 0, -5.2], RU.dark, { bevel: 0 });
  return eye;
}

/** 무거운 꺼풀 한 쌍. gap은 위 꺼풀이 내려온 높이다. */
function lids(eye: Bench, gap: number): void {
  const lid = { ...CREASED, thick: 0.7, bevel: 0.24, skirt: 1.4 } as const;
  eye.shell([[[-3.1, 2.4, -2.7], [3.1, 2.4, -2.7]], [[-3.1, gap - 0.14, -1.4], [3.1, gap + 0.14, -1.5]]], { ...lid, paint: RU.brass });
  eye.shell([[[-3.1, -1.15, -2.4], [3.1, -1, -2.5]], [[-3.1, -2.4, -2], [3.1, -2.4, -2.1]]], { ...lid, thick: 0.6, paint: RU.bronze });
}

/** 살아 있는 눈. 거의 감긴 꺼풀 사이로 화덕의 불이 가늘게 남았다. */
function ember(eye: Bench): void {
  lids(eye, 0.3);
  eye.f.box([5.8, 1.9, 0.5], [0, -0.4, -2.6], EMBER_DIM, { bevel: 0.06 });
  eye.f.box([3, 1.7, 0.5], [0, -0.4, -2.46], EMBER, { bevel: 0.06 });
}

/** 불이 꺼진 눈. 꺼풀 한쪽이 주저앉았고 끊어진 관이 틀 밖으로 늘어졌다. */
function hollow(eye: Bench): void {
  lids(eye.on([0.2, -0.2, 0], [0, 0, -9]), 0.5);
  eye.f.tube([[0.6, 0, -3.6], [0.9, -1.6, -0.4], [1.2, -2.7, 3.2], [1.3, -4.2, 5], [1.1, -7.4, 5.2]], 0.42, RU.iron, { steps: 14, seg: 6 });
}

function mouth(mid: Bench): void {
  const bow = (y: number, z: number, droop: number, w: number): Vec3[] => [-1, -0.42, 0.42, 1].map((k): Vec3 => [k * w, y - droop * k * k, z - 1.5 * k * k]);
  mid.shell([bow(-11, 15.6, 0, 7.4), bow(-20, 15.6, 0, 7.4)], { paint: RU.dark, thick: 0.1, bevel: 0.04, round: [false, false] });
  // 굳게 다문 입. 얇은 두 입술 사이의 곧은 금만 어둡다
  mid.shell([bow(-12.6, 16.6, 0, 6), bow(-14.6, 16.8, 0.2, 6)], { paint: RU.bronze, thick: 0.4, bevel: 0.14, skirt: 2, round: [false, false] });
  mid.shell([bow(-14.2, 17.2, 0.1, 5.2), bow(-15.3, 17.5, 0.1, 5.4)], { ...CREASED, paint: RU.brass, thick: 0.6, bevel: 0.24, skirt: 2 });
  mid.shell([bow(-15.65, 17.3, 0.1, 5.2), bow(-16.9, 17, 0.1, 4.6)], { ...CREASED, paint: RU.brass, thick: 0.8, bevel: 0.3, skirt: 2 });
  // 콧수염 가운데를 여미는 걸쇠
  mid.f.box([2, 2.7, 1.6], [0, -12.4, 19.2], RU.bronze, { bevel: 0.3, cut: [[1, -1, 0, 0.8], [-1, -1, 0, 0.8]] });
  mid.f.box([1, 1.5, 1.4], [0, -12.4, 19.8], WORN, { bevel: 0.24 });
  // 콧날. 이마의 쐐기돌에서 코끝까지 곧은 한 획이다
  mid.shell([[[-1, 3, 17.6], [1, 3, 17.6]], [[-1.7, -11, 21.6], [1.7, -11, 21.6]]], { ...CREASED, paint: RU.brass, thick: 0.7, bevel: 0.34, skirt: 2.4 });
  mid.f.box([3, 1.4, 6.4], [0, -11, 18.4], RU.bronze, { bevel: 0.3 });
  for (const [i, [w, y]] of ([[5.6, 3], [3.9, 1.8], [2.2, 0.4]] as const).entries()) mid.f.extrude([[-w / 2, 5.4], [w / 2, 5.4], [w * 0.34, y - 3], [-w * 0.34, y - 3]], 5, [0, 3, 15.6 + i * 0.8], [RU.bronze, RU.brass, WORN][i]!, { bevel: 0.3, rot: [-12, 0, 0] });
}

/** 수염 한 가닥이 걸리는 자리: 옆, 앞, 도는 각도, 시작하는 높이, 너비. */
const LOCKS: readonly (readonly [number, number, number, number, number])[] = [
  [0, 17, 0, -17.2, 3.4], [3.7, 16.6, 6, -17.4, 3.3], [7.1, 14.8, 25, -18.8, 3.3], [10, 11.9, 43, -16.4, 3.4], [12.2, 7.8, 60, -12.8, 3.7],
];

/** 땋은 수염 한 가닥. 좌우의 긴 다발이 반 칸씩 어긋나 가운데 골로 엮인다. 매듭 고리의 높이는 모든 가닥이 같아 층이 가지런히 선다. */
function lock(b: Bench, [x, z, yaw, from, w]: (typeof LOCKS)[number]): void {
  const strand = b.on([x, 0, z], [0, yaw, 0]);
  const back: Vec3 = [0, 0, -1];
  const [first, tier] = [-28.4, 9.6];
  const row = tier / 5;
  for (let k = 0; first - tier * (k - 1) > BURIED; k++) {
    const end = first - tier * k;
    const top = Math.min(end + tier, from);
    const deep = -k * 0.9;
    strand.block([w * 1.2, top - end, 1], [0, (end + top) / 2, deep - 1.7], RU.dark, { bevel: 0, omit: back });
    strand.together(() => {
      for (let y = end + 0.6; y < top - 0.4; y += row) {
        for (const s of [-1, 1]) strand.block([w * 0.86, row * 0.74, 1.9], [s * w * 0.2, y + (s > 0 ? row / 2 : 0) + 0.4, deep - 0.7], RU.brass, { rot: [0, s * 20, s * 56], bevel: 0.3, omit: back });
      }
    });
    if (k === 0) strand.block([w * 0.98, 1.8, 2.4], [0, from - 0.6, 0.1], RU.bronze, { bevel: 0.3, omit: back });
    strand.block([w * 1.04, 2.4, 2.8], [0, end, deep], RU.bronze, { bevel: 0.34, omit: back });
    strand.block([w * 0.66, 1.1, 0.8], [0, end, deep + 1.4], WORN, { bevel: 0.22, omit: back });
  }
}

/** 꺾이며 이어지는 돋을새김 한 칸. 이웃한 칸은 위아래가 뒤집힌다. */
function meander(b: Bench, [x, y, z]: Vec3, w: number, h: number, flip: boolean): void {
  const [line, s] = [0.26, flip ? -1 : 1];
  const bar = (px: number, py: number, bw: number, bh: number): unknown => b.block([bw, bh, 0.36], [x + px * w, y + s * py * h, z], WORN, { bevel: 0.07, omit: [0, 0, -1] });
  bar(-0.4, 0, line, h);
  bar(-0.03, 0.5, w * 0.74 + line, line);
  bar(0.34, 0.12, line, h * 0.76);
  bar(0.16, -0.26, w * 0.36 + line, line);
  bar(-0.02, -0.07, line, h * 0.38);
}

function headband(both: Bench): void {
  for (let i = 0; i < 8; i++) {
    wrap(both, i, [7.7, 1.04], [8.9, 1.04], { paint: RU.brass, thick: 1.2, bevel: 0.26, edge: WORN, skirt: 2 });
    wrap(both, i, [9.1, 1.02], [12.6, 1.03], { paint: RU.bronze, thick: 0.7, bevel: 0.2, skirt: 2 });
    if (i < 4) {
      const [a, b] = [hoop(i, 1.025, 10.85), hoop(i + 1, 1.025, 10.85)];
      const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const yaw = Math.atan2(a[2] - b[2], b[0] - a[0]);
      const band = both.on([(a[0] + b[0]) / 2 + Math.sin(yaw) * 0.72, 10.85, (a[2] + b[2]) / 2 + Math.cos(yaw) * 0.72], [0, yaw / DEG, 0]);
      for (const k of [-1, 1]) meander(band, [k * (long - 0.7) * 0.25, 0, 0], (long - 0.7) * 0.46, 2.3, k > 0);
    }
    wrap(both, i, [12.8, 1.06], [14.6, 1.1], { paint: RU.brass, thick: 1.4, bevel: 0.34, edge: WORN, skirt: 2 });
  }
}

/** 층계 모양으로 좁아지는 판의 테두리. steps는 아래에서부터 [너비의 절반, 그 단의 꼭대기]다. */
function gable(steps: readonly Uv[]): Uv[] {
  const side: Uv[] = [];
  let y = 0;
  for (const [half, top] of steps) {
    side.push([half, y], [half, top]);
    y = top;
  }
  return [...side, ...side.map(([x, h]): Uv => [-x, h]).reverse()];
}

/** 둘레의 왼쪽 절반을 n칸으로 고르게 나눈 j번째 자리. 바깥이 +z를 본다. */
function seat(k: number, n: number, j: number, y: number): { at: Vec3; yaw: number; half: number } {
  const long = (i: number): number => Math.hypot(PLAN[i + 1]![0] - PLAN[i]![0], PLAN[i + 1]![1] - PLAN[i]![1]);
  const total = PLAN.slice(1).reduce((sum, _, i) => sum + long(i), 0);
  const spot = (t: number): Vec3 => {
    let [left, i] = [t * total, 0];
    while (i < PLAN.length - 2 && left > long(i)) left -= long(i++);
    const [a, b, f] = [hoop(i, k, y), hoop(i + 1, k, y), left / long(i)];
    return [a[0] + (b[0] - a[0]) * f, y, a[2] + (b[2] - a[2]) * f];
  };
  const [a, b] = [spot(j / n), spot((j + 1) / n)];
  return { at: [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2], yaw: Math.atan2(a[2] - b[2], b[0] - a[0]) / DEG, half: Math.hypot(b[0] - a[0], b[2] - a[2]) / 2 };
}

/** 관의 세 겹: 바닥 높이, 층계 판의 키, 둘레 비율, 절반에 선 판의 수. 뒤의 겹이 앞 겹의 사이로 솟는다. */
const PETALS = [[14.4, 9.4, 0.99, 6], [18.6, 11, 0.79, 5], [24, 10, 0.58, 4]] as const;

/** 관. 층계 모양 판이 꽃잎처럼 세 겹으로 둘러서고, 앞 가운데에 가장 높은 판이 해를 달고 선다. */
function crown(both: Bench, mid: Bench): void {
  for (const [s, [y, h, k, n]] of PETALS.entries()) {
    for (let j = 0; j < n; j++) {
      const { at, yaw, half } = seat(k, n, j, y);
      const leaf = both.on(at, [-5, yaw, 0]);
      const steps = (x: number, up: number): Uv[] => gable([[half - 0.1 - x, h * 0.6 - up], [half * 0.68 - x, h * 0.81 - up], [half * 0.36 - x * 0.8, h - up]]);
      leaf.f.extrude(steps(0, 0), 1.8, [0, 0, 0], RU.brass, { bevel: 0.36, edgePaint: RU.bronze });
      if (s < 2) leaf.f.extrude(steps(0.9, 1.2), 1.2, [0, 0, 0.75], s === 1 ? RU.brass : RU.bronze, { bevel: 0.24, edgePaint: WORN });
    }
    // 겹의 뿌리를 두르는 띠와 그 안의 바닥
    if (s > 0) for (let i = 0; i < 8; i++) wrap(both, i, [y - 0.6, k + 0.09], [y + 0.9, k + 0.07], { paint: RU.bronze, thick: 0.8, bevel: 0.26, skirt: 3, edge: WORN });
    const floor = PLAN.map(([x, z]): Uv => [x * k, -((z + 2.5) * k - 2.5)]);
    mid.f.extrude([...floor, ...floor.slice(1, -1).reverse().map(([x, z]): Uv => [-x, z])], 1, [0, y + 4.2, 0], RU.bronze, { rot: [-90, 0, 0], bevel: 0.2 });
  }
  mid.f.lathe([0, 28.4, -2.5], [[5.6, 0], [5.6, 2.4], [5, 2.8], [4.8, 4.2], [3.8, 5.8], [2.2, 6.8], [1.7, 7], [1.7, 8.2], [0.9, 8.7], [0, 11.4]], RU.bronze, { seg: 16, paints: { 1: WORN, 5: RU.brass, 6: RU.brass, 7: WORN } });
  // 이마 위의 큰 판. 세 겹의 층계가 앞으로 돋아 나온다
  const brow = mid.on([0, 14.4, 14.2], [-5, 0, 0]);
  brow.f.extrude(gable([[4.4, 14], [3, 18.6], [1.6, 21.4]]), 5, [0, 0, -2], RU.bronze, { bevel: 0.4 });
  brow.f.extrude(gable([[5.4, 11], [4.2, 15.4], [2.8, 18.8], [1.2, 21.8]]), 2.6, [0, 0, 0], RU.brass, { bevel: 0.4, edgePaint: RU.bronze });
  brow.f.extrude(gable([[4.4, 10], [3.2, 14.4], [1.8, 17.6]]), 2.2, [0, 0, 0.9], RU.bronze, { bevel: 0.3, edgePaint: WORN });
  brow.f.extrude(gable([[1.7, 13.4], [0.9, 16.2]]), 2, [0, 0, 1.6], RU.brass, { bevel: 0.3 });
  // 이마의 해. 겹겹의 고리와 이 달린 테
  brow.cog([0, 6, 3], 4.4, 3.2, 1.6, RU.bronze, 20, [0, 0, 0], RU.brass);
  brow.f.lathe([0, 6, 2.2], [[3.1, 0], [3.1, 1.4], [2.3, 1.8], [2.3, 1.2], [1.4, 1.2], [1.4, 2.2], [0.7, 2.7], [0, 2.7]], RU.brass, { rot: [90, 0, 0], seg: 20, paints: { 1: WORN, 5: WORN } });
}

/** 관자놀이의 톱니 고리. */
function temple(both: Bench): void {
  const g = both.on([13.6, -1.8, -1.6], [0, 74, 0]);
  g.cog([0, 0, 0.6], 7, 5.2, 2.2, RU.bronze, 20, [0, 0, 0], RU.brass);
  g.arc({ r: [4.4, 5.8], z: [-1, 2.8], paint: RU.brass, edge: WORN, step: 10 });
  g.arc({ r: [2.7, 4.2], z: [-1, 1.8], paint: RU.bronze, step: 12 });
  g.f.lathe([0, 0, 0], [[2.6, 0], [2.6, 2.6], [2, 3.2], [1.3, 3.2], [1.3, 2.4], [0, 2.4]], RU.brass, { rot: [90, 0, 0], seg: 16, paints: { 1: WORN } });
}

/** 옆머리와 목덜미. 가재 껍질처럼 위 판이 아래 판을 덮으며 땅속까지 내려간다. */
function nape(both: Bench, mid: Bench): void {
  const tall = 8.2;
  for (let t = 0; 7.4 - t * tall > BURIED; t++) {
    const y = 7.4 - t * tall;
    const wide = 1.03 + t * 0.014;
    for (let i = 3; i < 8; i++) {
      wrap(both, i, [y - tall - 0.6, wide], [y, 0.93 + t * 0.014], { paint: RU.brass, thick: 0.7, bevel: 0.2, skirt: 1.6 });
      wrap(both, i, [y - tall - 1, wide + 0.02], [y - tall + 1, wide], { paint: RU.bronze, thick: 1, bevel: 0.34, skirt: 1.6, edge: WORN });
    }
    // 뒤통수 한가운데의 등뼈
    const z = -2.7 - 17.3 * wide;
    mid.f.box([4.4, tall - 0.4, 2.6], [0, y - tall / 2, z - 0.3], RU.bronze, { bevel: 0.4, rot: [2, 0, 0], cut: [[1, 0, -1, 0.8], [-1, 0, -1, 0.8]] });
    mid.f.box([2.2, tall - 2.6, 1.6], [0, y - tall / 2, z - 1.7], RU.brass, { bevel: 0.34, rot: [2, 0, 0] });
  }
}

/** 톱니 고리에서 목으로 내려가는 굵은 관. */
function throat(both: Bench): void {
  for (const [z, r] of [[1.7, 0.9], [-1, 0.7], [-3.7, 0.9]] as const) {
    both.f.tube([[13.8, -6.6, z], [16.3, -10.4, z], [16.7, -24, z - 0.2], [17.8, BURIED, z - 0.6]], r, r > 0.8 ? RU.brass : RU.bronze, { steps: 12, seg: 8 });
    for (const y of [-13, -21.4, -29.8, -38.2]) both.f.lathe([16.2 - y * 0.018, y, z - 0.1], [[r, -0.7], [r * 1.5, -0.5], [r * 1.5, 0.5], [r, 0.7]], WORN, { seg: 8 });
  }
}

/** 판 뒤에서 틈을 막는 어두운 속. */
function core(both: Bench): void {
  for (let i = 0; i < 8; i++) {
    const inner = i < 3 ? 0.56 : 0.9;
    for (const [y0, y1, k] of [[BURIED, 6, inner], [6, 15, 0.9]] as const) wrap(both, i, [y0, k], [y1, k], { paint: RU.dark, thick: 0.1, bevel: 0.03, skirt: 0.1 });
  }
}

/** 머리에 난 문과 난간. 이마 띠의 윗면은 사람이 걷던 길이다. */
function dwellers(both: Bench, mid: Bench): void {
  for (let i = 0; i < 6; i++) rail(both, hoop(i, 1.13, 14.9), hoop(i + 1, 1.13, 14.9), 2.6);
  for (const [j, lit] of [[1, true], [2, false], [3, true], [5, false]] as const) {
    const { at, yaw } = seat(1.05, 6, j, 14.8);
    door(both.on(at, [0, yaw, 0]), [0, 0, 0.2], lit);
  }
  const top = mid.on([0, 14.4, 14.2], [-5, 0, 0]);
  for (const [x, y, z] of [[0, 13.4, 2.7], [-2.45, 12, 2.1], [2.45, 12, 2.1]] as const) top.block([0.5, 1.9, 0.4], [x, y, z], RU.window, { bevel: 0.05 });
}

/** 거신의 머리. 앞이 +z, 두 눈썹의 아래가 0이다. */
function godHead(): BufferGeometry {
  const [both, right, left, mid] = [new Bench(), new Bench(), new Bench(), new Bench()];
  face(both);
  core(both);
  headband(both);
  crown(both, mid);
  temple(both);
  nape(both, mid);
  throat(both);
  dwellers(both, mid);
  LOCKS.forEach((l, i) => lock(i === 0 ? mid : both, l));
  cheek(right);
  ember(socket(right));
  wound(left);
  hollow(socket(left));
  mouth(mid);
  const pair = both.bake();
  return fuse([pair, flipped(pair), flipped(right.bake()), left.bake(), mid.bake()]);
}

/* ───────────── 거신의 손 ───────────── */

const EIGHTH: readonly (readonly [number, number, number, number])[] = [[1, 0, 1, 0.84], [-1, 0, 1, 0.84], [1, 0, -1, 0.84], [-1, 0, -1, 0.84]];

/**
 * 손가락 하나. 뿌리에서 끝으로 가늘어지는 긴 마디를 이어 가며 손바닥(+z) 쪽으로 굽힌다.
 * bends와 longs는 마디마다의 각도와 길이. 손등에는 층진 등판이, 관절에는 굴대와 못과 고리가 있다.
 */
function finger(root: Bench, bends: readonly number[], longs: readonly number[], w: number, torn = false): void {
  let joint = root;
  longs.forEach((long, k) => {
    joint = joint.on([0, k === 0 ? 0 : longs[k - 1]!, 0], [bends[k]!, 0, 0]);
    const { f } = joint;
    const [wide, next] = [w * (1 - k * 0.1), w * (0.9 - k * 0.1)];
    const last = k === longs.length - 1;
    // 관절: 마디 사이에 낀 굴대, 옆에서 보이는 고리와 못, 손등을 덮는 층진 덮개
    const r = wide * 0.43;
    f.lathe([0, 0, 0], [[0, -wide * 0.5], [r * 0.86, -wide * 0.5], [r, -wide * 0.44], [r, wide * 0.44], [r * 0.86, wide * 0.5], [0, wide * 0.5]], RU.bronze, { rot: [0, 0, 90], seg: 16 });
    for (const s of [-1, 1]) f.lathe([s * wide * 0.48, 0, 0], [[r * 0.92, 0], [r * 0.92, 0.24], [r * 0.7, 0.4], [r * 0.5, 0.4], [r * 0.5, 0.18], [r * 0.3, 0.18], [r * 0.3, 0.6], [0, 0.72]], RU.brass, { rot: [0, 0, -90 * s], seg: 12, paints: { 1: WORN, 5: WORN, 6: WORN } });
    const cap = joint.on([0, 0, 0], [-bends[k]! / 2, 0, 0]);
    cap.f.box([wide * 0.84, r * 1.9, r * 0.8], [0, 0, -r * 0.86], RU.bronze, { bevel: 0.26, cut: [[0, 1, -1, 0.82], [0, -1, -1, 0.82]] });
    cap.f.box([wide * 0.5, r * 1.2, r * 0.7], [0, 0, -r * 1.12], RU.brass, { bevel: 0.24, cut: [[0, 1, -1, 0.84], [0, -1, -1, 0.84]] });
    const y0 = r * 0.7;
    if (torn && last) {
      // 끝마디가 부러져 갈라진 통과 심만 남았다
      f.box([wide * 0.92, long * 0.5, wide * 0.86], [0, y0 + long * 0.25, 0], RU.brass, { bevel: 0.2, cut: [...EIGHTH, [0.6, 1, 0.5, 0.62], [-0.8, 1, -0.2, 0.74]] });
      f.box([wide * 0.36, long * 0.66, wide * 0.36], [0.1, y0 + long * 0.42, 0], RU.iron, { bevel: 0.12, rot: [6, 20, 5], cut: [[0.5, 1, 0.3, 0.7]] });
      f.tube([[-0.5, y0 + long * 0.3, 0.3], [-0.9, y0 + long * 0.62, 0.7], [-1.7, y0 + long * 0.7, 1.7]], 0.22, RU.bronze, { steps: 8, seg: 6 });
      return;
    }
    const y1 = last ? long : long - next * 0.3;
    const [mid, h] = [(y0 + y1) / 2, y1 - y0];
    const slim = last ? 0.56 : next / wide;
    // 끝으로 갈수록 가늘어지는 팔각 통
    f.box([wide * 0.94, h, wide * 0.9], [0, mid, 0], RU.brass, { bevel: 0.32, top: [slim, slim], cut: EIGHTH });
    // 뿌리를 조이는 두 단의 고리
    f.box([wide * 1.1, h * 0.17, wide * 1.06], [0, y0 + h * 0.1, 0], RU.bronze, { bevel: 0.24, cut: EIGHTH });
    f.box([wide * 1.02, h * 0.1, wide * 0.98], [0, y0 + h * 0.24, 0], WORN, { bevel: 0.18, cut: EIGHTH });
    // 손등 쪽의 층진 등판과 손바닥 쪽의 살
    f.box([wide * 0.66, h * 0.62, wide * 0.36], [0, y0 + h * 0.62, -wide * 0.36 * (1 + slim) / 2], RU.bronze, { bevel: 0.24, top: [slim, 0.8], rot: [((1 - slim) * wide * 0.45) / h / DEG, 0, 0] });
    f.box([wide * 0.34, h * 0.46, wide * 0.34], [0, y0 + h * 0.62, -wide * 0.45 * (1 + slim) / 2], RU.brass, { bevel: 0.2, top: [slim, 0.8], rot: [((1 - slim) * wide * 0.45) / h / DEG, 0, 0] });
    f.box([wide * 0.6, h * 0.56, wide * 0.3], [0, y0 + h * 0.6, wide * 0.36 * (1 + slim) / 2], RU.bronze, { bevel: 0.24, top: [slim, 0.7], rot: [(-(1 - slim) * wide * 0.45) / h / DEG, 0, 0] });
    if (last) f.box([wide * 0.5, h * 0.4, wide * 0.26], [0, y1 - h * 0.12, -wide * 0.24], WORN, { bevel: 0.18, rot: [10, 0, 0], top: [0.7, 0.7] });
  });
}

/** 땅을 뚫고 나온 왼손. 손목이 원점, 손바닥이 +z, 엄지가 -x다. 젖힌 손바닥 위에서 손가락이 하늘을 움켜쥐려다 멈췄다. */
function godHand(): BufferGeometry {
  const base = new Bench();
  const arm = base.on([0, 0, 0], [6, 0, -9]);
  // 팔뚝. 층진 팔각 통이 손목으로 가늘어지며 두꺼운 띠를 두른다
  arm.f.lathe([0, 0, 0], [[7.6, -9], [7, 1.2], [8, 1.8], [8, 3.6], [6.9, 4.1], [6.2, 7.6], [7.1, 8.1], [7.1, 10], [5.7, 10.6], [5, 12.6], [0, 12.6]], RU.brass, { seg: 8, rot: [0, 22.5, 0], paints: { 1: WORN, 2: RU.bronze, 3: WORN, 5: WORN, 6: RU.bronze, 7: WORN } });
  const doors = new Map([[0, true], [1, false], [6, false]]);
  for (let i = 0; i < 8; i++) {
    const side = arm.on([0, 5.9, 0], [0, i * 45, 0]);
    side.f.stud([0, 3.1, 6.5], 0.42, WORN);
    const lit = doors.get(i);
    if (lit !== undefined) {
      door(side.on([0, -2, 6.3], [-11, 0, 0]), [0, 0, 0], lit, 0.95);
      continue;
    }
    side.f.box([2.9, 2.8, 0.9], [0, 0, 6.1], RU.bronze, { bevel: 0.24, rot: [-11, 0, 0] });
    side.f.box([1.7, 1.6, 0.9], [0, 0, 6.4], RU.brass, { bevel: 0.24, rot: [-11, 0, 0] });
  }
  // 손목 띠 위의 길. 사람이 드나들던 문이 있다
  for (let i = 0; i < 8; i++) {
    const at = (k: number): Vec3 => [Math.sin((k * 45 + 22.5) * DEG) * 7.7, 3.7, Math.cos((k * 45 + 22.5) * DEG) * 7.7];
    if (i !== 7) rail(arm, at(i), at(i + 1), 2.4);
  }
  // 손목 관절. 큰 굴대가 띠와 손바닥 사이에 물렸다
  arm.f.lathe([0, 13.4, 0], [[0, -5.6], [3.1, -5.6], [3.6, -5], [3.6, 5], [3.1, 5.6], [0, 5.6]], RU.bronze, { rot: [0, 0, 90], seg: 20 });
  // 관절을 앞뒤에서 덮는 층진 가리개
  for (const yaw of [0, 180]) {
    const guard = arm.on([0, 13.4, 0], [yaw ? 24 : -16, yaw, 0]);
    guard.f.box([8.4, 5, 1.6], [0, -0.2, 3.5], RU.brass, { bevel: 0.36, top: [0.86, 0.8], cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]] });
    guard.f.box([5.4, 3.4, 1.4], [0, -0.3, 4.2], RU.bronze, { bevel: 0.3, top: [0.86, 0.8], cut: [[1, 1, 0, 0.84], [-1, 1, 0, 0.84]] });
    guard.f.box([2.8, 1.8, 1.2], [0, -0.4, 4.8], RU.brass, { bevel: 0.26 });
  }
  for (const s of [-1, 1]) {
    arm.cog([s * 5.2, 13.4, 0], 3.3, 2, 1.2, RU.bronze, 14, [0, 90, 0], RU.brass);
    arm.f.lathe([s * 5.2, 13.4, 0], [[2, 0], [2, 0.8], [1.2, 1.2], [0, 1.2]], WORN, { rot: [0, 0, -90 * s], seg: 12 });
  }
  // 손바닥: 심, 층진 손등, 안쪽의 살집과 가운데의 빈 받침
  const palm = arm.on([0, 13.4, 0], [-38, 0, 0]).on([0, 1.6, 0]);
  const taper: readonly (readonly [number, number, number, number])[] = [[1, -1, 0, 0.82], [-1, -1, 0, 0.82]];
  palm.f.box([11.6, 11.8, 4], [0, 5.9, 0], RU.bronze, { bevel: 0.4, top: [1.2, 0.9], cut: taper });
  for (const [i, [w, h, z]] of ([[11, 10.6, -1.7], [8, 7.8, -2.6], [4.8, 5, -3.4]] as const).entries()) palm.f.box([w, h, 1.8], [0, 6.2, z], i === 1 ? RU.bronze : RU.brass, { bevel: 0.38, top: [1.18, 0.9], cut: taper });
  palm.f.box([13.6, 2.4, 4.8], [0, 11.6, 0], RU.brass, { bevel: 0.46 });
  palm.f.box([5, 9.4, 2.8], [-4.2, 4.8, 1.8], RU.brass, { bevel: 0.6, rot: [0, 0, 10], cut: [[1, 1, 0, 0.8], [-1, -1, 0, 0.84]] });
  palm.f.box([3.9, 8.8, 2.6], [4.5, 5.2, 1.7], RU.brass, { bevel: 0.6, rot: [0, 0, -6], cut: [[-1, 1, 0, 0.84], [1, -1, 0, 0.82]] });
  const dish = palm.on([0.7, 5.8, 1.6]);
  dish.arc({ r: [2.4, 3.5], z: [0, 2.2], paint: RU.brass, edge: WORN, step: 15 });
  dish.arc({ r: [1.3, 2], z: [0, 1.4], paint: RU.bronze, edge: WORN, step: 20 });
  dish.f.lathe([0, 0, 0], [[2.4, 0.5], [0.8, 0.5], [0.8, 1.1], [0, 1.2]], RU.dark, { rot: [90, 0, 0], seg: 16 });
  palm.f.studs([-5.4, 11.6, 2.45], [5.4, 11.6, 2.45], 5, 0.36, WORN);

  const root = (x: number, y: number, splay: number, twist = 0): Bench => palm.on([x, y, 0], [0, twist, splay]);
  finger(root(-5.4, 13, 21, 12), [12, 40, 46], [9, 7, 6], 4.1);
  finger(root(-1.8, 13.7, 6), [0, 36, 44], [10, 7.8, 6.6], 4.3);
  finger(root(2.1, 13.5, -8), [12, 48, 24], [9.2, 7, 5.4], 4.1, true);
  finger(root(5.7, 12.6, -25, -12), [2, 50, 46], [7.6, 5.8, 5], 3.5);
  finger(palm.on([-5.2, 3.2, 1.8], [22, 30, 58]), [0, 30, 40], [7.6, 6.6, 6], 4.7);

  base.f.lathe([0, 0, 0], [[16, -1], [12.5, 0.9], [9.4, 2.2], [0, 2.4]], RU.stoneDark, { seg: 15 });
  upheaval(base, 11.6, 11.6, 15, rng(77));
  return base.bake();
}

/* ───────────── 톱니 원형 문 ───────────── */

/** 고리의 a도(위에서 +x 쪽으로)에 겉을 +z로 두고 세운 자리. y가 바깥이다. */
const onRing = (b: Bench, a: number, r: number, z = 0): Bench => b.on([Math.sin(a * DEG) * r, Math.cos(a * DEG) * r, z], [0, 0, -a]);

/** 문의 이 하나. 세 단으로 좁아지는 지구라트다. y가 바깥이다. */
function fang(b: Bench): void {
  b.f.box([10.2, 4, 12], [0, 0.8, -0.5], RU.bronze, { top: [0.94, 0.96], bevel: 0.7 });
  b.f.box([7.2, 4, 11], [0, 3.8, -0.5], RU.brass, { top: [0.92, 0.96], bevel: 0.7 });
  b.f.box([4.2, 3.6, 10], [0, 7, -0.5], RU.bronze, { top: [0.86, 0.94], bevel: 0.7 });
}

/** 문의 바깥 테. 토막토막 이어 붙인 톱니 고리다. 부서진 자리에는 뼈대만 남았다. */
function rim(b: Bench): void {
  const parts = 24;
  const gone = new Set([3, 4, 19]);
  const toothless = new Set([4, 6, 7, 9, 15, 31, 32, 38, 41]);
  for (let i = 0; i < parts; i++) {
    const [a0, a1] = [(i * 360) / parts + 0.35, ((i + 1) * 360) / parts - 0.35];
    // 땅 밑의 토막은 만들지 않는다
    if (a0 > 128 && a1 < 232) continue;
    if (gone.has(i)) {
      for (const [r, z] of [[95, -3], [101, -3], [98, 3]] as const) b.arc({ r: [r - 0.8, r + 0.8], z: [z - 0.8, z + 0.8], a: [a0 - 0.6, i === 19 ? a1 : i === 3 ? a1 + 0.6 : a0 + 5 + (r % 5) * 1.6], paint: RU.iron, step: 3 });
      continue;
    }
    b.arc({ r: [91, 105], z: [-7, 6], a: [a0, a1], paint: i % 2 ? RU.brass : RU.bronze, edge: WORN, bevel: 1.1, step: 3 });
    b.arc({ r: [93.4, 102.6], z: [5, 7.6], a: [a0 + 1.1, a1 - 1.1], paint: i % 2 ? RU.bronze : RU.brass, edge: WORN, bevel: 0.7, step: 3 });
    b.arc({ r: [95.6, 100.4], z: [7, 9], a: [a0 + 2.3, a1 - 2.3], paint: i % 6 === 1 ? RU.verdigris : RU.brass, bevel: 0.5, step: 3 });
    for (const a of [a0 + 0.8, a1 - 0.8]) for (const r of [92.6, 103.4]) onRing(b, a, r, 6).f.stud([0, 0, 0], 0.7, WORN);
  }
  const teeth = 48;
  for (let i = 0; i < teeth; i++) {
    const a = ((i + 0.5) * 360) / teeth;
    if (toothless.has(i) || (a > 128 && a < 232) || gone.has(Math.floor((a * parts) / 360))) continue;
    fang(onRing(b, a, 105));
  }
}

/** 눈금 고리. 세 도마다 짧은 금, 열다섯 도마다 이름표와 등이 있다. */
function scale(b: Bench): void {
  for (const [a0, a1] of [[-126, 21], [27, 126]] as const) {
    b.arc({ r: [76, 86], z: [-3, 2.4], a: [a0, a1], paint: RU.brass, edge: WORN, bevel: 0.7, step: 3 });
    b.arc({ r: [75.4, 77.4], z: [-4, 4], a: [a0, a1], paint: RU.bronze, edge: WORN, bevel: 0.5, step: 3 });
    b.arc({ r: [84.6, 86.6], z: [-4, 4], a: [a0, a1], paint: RU.bronze, edge: WORN, bevel: 0.5, step: 3 });
  }
  for (let a = -126; a <= 126; a += 3) {
    if (a > 20 && a < 28) continue;
    const major = a % 15 === 0;
    const t = onRing(b, a, 81, 2.6);
    t.block([major ? 1.5 : 0.6, major ? 6.4 : 3.2, 1], [0, major ? 0 : 1.6, 0], major ? RU.brass : WORN, { bevel: major ? 0.2 : 0 });
    if (!major) continue;
    t.block([4, 4, 1], [0, 0, 0], RU.bronze, { bevel: 0.3 });
    t.block([2.7, 2.7, 1.8], [0, 0, 0], RU.brass, { bevel: 0.26 });
    if (a % 30 === 0 && a !== 60 && a !== -90) t.f.lathe([0, 0, 1], [[1, 0], [1, 0.5], [0.6, 0.9], [0, 1]], RU.lamp, { rot: [90, 0, 0], seg: 10 });
  }
  // 바깥 테에 붙드는 버팀대
  for (let a = -120; a <= 120; a += 20) if (a !== 60 && a !== -60) onRing(b, a, 89).f.box([4.4, 9, 5], [0, 0, 0], RU.iron, { bevel: 0.5, top: [1.5, 1] });
}

/** 바큇살. 축을 감싼 고리에서 눈금 고리까지 뻗는 통짜 쐐기다. 뿌리와 머리만 층지고 가운데는 비운다. 하나는 부러졌다. */
function spokes(b: Bench): void {
  b.arc({ r: [20, 26], z: [-10.4, -3.6], paint: RU.bronze, edge: WORN, bevel: 0.7, step: 6 });
  b.arc({ r: [21.6, 24.4], z: [-11.2, -2.4], paint: RU.brass, bevel: 0.5, step: 6 });
  for (const [a, to] of [[0, 77], [36, 77], [72, 44], [108, 77], [-36, 77], [-72, 77], [-108, 77]] as const) {
    const s = onRing(b, a, 0, -7);
    const [mid, long] = [(24 + to) / 2, to - 24];
    const broken = to < 70;
    const slim = broken ? 0.86 : 0.7;
    const torn: [number, number, number, number][] = broken ? [[0.7, 1, 0.2, 0.86]] : [];
    s.f.box([7, long, 4], [0, mid, 0], RU.bronze, { bevel: 0.6, top: [slim, 0.86], cut: torn });
    s.f.box([3.4, long - 3, 5.6], [0, mid, 0], RU.brass, { bevel: 0.5, top: [slim, 0.86], cut: torn });
    for (const [w, h, y] of [[11, 4, 27], [9, 3.4, 30.2]] as const) s.f.box([w, h, 6.4], [0, y, 0], y < 28 ? RU.brass : RU.bronze, { bevel: 0.6 });
    if (broken) continue;
    for (const [w, h, y] of [[14, 3.6, 76.4], [10.4, 3.4, 73.4], [7.6, 3, 70.6]] as const) s.f.box([w, h, 7], [0, y, 0], y > 76 || y < 72 ? RU.bronze : RU.brass, { bevel: 0.6 });
  }
}

/** 기울어진 고리 하나. 굴대를 바깥 고리에 걸고 돈다. 별 하나가 그 위를 돈다. */
function orbit(b: Bench, r: number, reach: number, wide: number, star: number, starAt: number, teeth: number): void {
  b.arc({ r: [r - wide, r], z: [-1.7, 1.7], paint: RU.brass, edge: WORN, bevel: 0.6, step: 4 });
  b.arc({ r: [r - wide * 0.72, r - wide * 0.28], z: [-2.5, 2.5], paint: RU.bronze, edge: WORN, bevel: 0.4, step: 4 });
  for (let i = 0; i < teeth; i++) {
    const a = (i * 360) / teeth;
    if (i % 17 !== 5) onRing(b, a, r - wide).block([(r * 3.1) / teeth, 1.8, 2.6], [0, -0.6, 0], RU.bronze, { bevel: 0, omit: [0, 1, 0] });
    if (i % 12 === 4) onRing(b, a, r - wide * 0.5, 2.6).f.lathe([0, 0, 0], [[0.8, 0], [0.8, 0.4], [0.4, 0.7], [0, 0.8]], RU.lamp, { rot: [90, 0, 0], seg: 8 });
  }
  for (const k of [0, 180]) {
    const pin = onRing(b, k, r);
    pin.f.lathe([0, -0.5, 0], [[2.6, 0], [2.6, 1.4], [1.5, 1.8], [1.5, reach - r + 1]], RU.bronze, { seg: 12 });
  }
  const s = onRing(b, starAt, r - wide / 2);
  s.f.lathe([0, 0, 0], globe(star), RU.verdigris, { seg: 18 });
  s.cog([0, 0, 0], star * 1.45, star * 1.1, star * 0.3, RU.brass, 0, [70, 0, 0]);
}

/** 공의 옆모습. */
const globe = (r: number, n = 12): [number, number][] => Array.from({ length: n + 1 }, (_, i) => [Math.sin((i / n) * Math.PI) * r, -Math.cos((i / n) * Math.PI) * r]);

/** 가운데의 구체. 굴대로 축 고리에 걸린 하늘 공이고, 이 달린 띠 하나가 비스듬히 돈다. */
function heart(b: Bench): void {
  const s = b.on([0, 0, -7], [0, 0, -22]);
  s.f.lathe([0, 0, 0], globe(13.4, 16), RU.bronze, { seg: 32 });
  for (let i = 0; i < 6; i++) s.on([0, 0, 0], [0, i * 30, 0]).arc({ r: [13, 14.4], z: [-0.8, 0.8], paint: RU.brass, edge: WORN, bevel: 0.2, step: 8 });
  for (const y of [-7.6, 7.6]) s.f.lathe([0, y, 0], [[10.6, -0.9], [12.2, -0.9], [12.2, 0.9], [10.6, 0.9]], RU.brass, { seg: 32 });
  for (const k of [0, 180]) s.on([0, 0, 0], [0, 0, k]).f.lathe([0, 12.8, 0], [[4, 0], [4, 1.2], [2.6, 1.8], [2.6, 3.6], [1.7, 4], [1.7, 9]], RU.brass, { seg: 16, paints: { 1: WORN } });
  const belt = b.on([0, 0, -7], [28, 0, -22]);
  belt.cog([0, 0, 0], 17.6, 15.6, 1.8, RU.brass, 30, [90, 0, 0], WORN);
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * DEG;
    if (i % 5 !== 2) s.block([1.5, 3, 0.7], [Math.sin(a) * 13.2, 0, Math.cos(a) * 13.2], RU.window, { rot: [0, a / DEG, 0], bevel: 0.1 });
  }
}

/** 겉이 +z를 보는 벽의 감실. 두 겹 기둥 위로 층계 모양 인방이 얹힌다. 원점은 벽의 바닥 가운데다. */
function alcove(wall: Bench, w: number, h: number, lit: boolean): void {
  const back: Vec3 = [0, 0, -1];
  wall.block([w * 0.6, h * 0.66, 0.6], [0, h * 0.42, 0.1], RU.stoneDark, { bevel: 0, omit: back });
  for (const s of [-1, 1]) {
    wall.block([w * 0.17, h * 0.7, 2.6], [s * w * 0.42, h * 0.41, 0.9], RU.stoneWarm, { bevel: 0.3, omit: back });
    wall.block([w * 0.1, h * 0.62, 1.5], [s * w * 0.29, h * 0.4, 0.5], RU.stone, { bevel: 0.2, omit: back });
  }
  for (const [i, k] of [1.12, 0.8, 0.46].entries()) wall.block([w * k, h * 0.07, 3 - i * 0.5], [0, h * (0.785 + i * 0.068), 1], i === 1 ? RU.stoneDark : RU.stoneWarm, { bevel: 0.26, omit: back });
  wall.block([w * 0.08, h * 0.6, 1.1], [0, h * 0.41, 0.4], RU.stone, { bevel: 0.16, omit: back });
  if (lit) for (const s of [-1, 1]) wall.block([w * 0.07, h * 0.2, 0.3], [s * w * 0.14, h * 0.5, 0.45], RU.window, { bevel: 0.04, omit: back });
}

/** 문을 양쪽에서 붙드는 층진 돌탑. 벽은 안으로 눕고 층마다 겹처마와 첨탑을 인 모서리 기둥이 있다. ruined면 꼭대기가 무너졌다. */
function tower(b: Bench, ruined: boolean, rnd: () => number): void {
  const tiers = [[50, 26, 0.92], [40, 27, 0.9], [30, 24, 0.9], [21, 19, 0.9], [13, 13, 0.9]] as const;
  const eight: readonly (readonly [number, number, number, number])[] = [[1, 0, 1, 0.92], [-1, 0, 1, 0.92], [1, 0, -1, 0.92], [-1, 0, -1, 0.92]];
  let y = -4;
  for (const [i, [w, h, lean]] of tiers.entries()) {
    if (ruined && i === 4) {
      // 무너진 꼭대기. 높이가 제각각인 벽 네 조각과 돌무더기만 남았다
      for (const [x, z, yaw, wide, tall, slope] of [[0, 5, 0, 12, 7, 0.6], [-5, 0, 90, 11, 11, -0.5], [0, -5, 0, 12, 4.6, -0.4], [5, -1.6, 90, 7, 5, 0.7]] as const) b.f.box([wide, tall, 2.8], [x, y + tall / 2, z], RU.stone, { bevel: 0.3, rot: [0, yaw, 0], cut: [[slope, 1, 0, 0.7]] });
      for (let k = 0; k < 5; k++) b.f.box([3 + rnd() * 3, 2 + rnd() * 2, 3 + rnd() * 3], [(rnd() - 0.5) * 13, y + 1.4, (rnd() - 0.5) * 13], RU.stoneDark, { bevel: 0.3, rot: [rnd() * 30, rnd() * 80, rnd() * 30], cut: [[rnd() - 0.5, 1, rnd() - 0.5, 0.7]] });
      return;
    }
    b.f.box([w, h, w], [0, y + h / 2, 0], i % 2 ? RU.stoneWarm : RU.stone, { bevel: 0.6, top: [lean, lean], cut: eight });
    if (i > 0) b.f.box([w * 1.05, 2, w * 1.05], [0, y + 1, 0], RU.stoneDark, { bevel: 0.4, cut: eight });
    // 겹처마와 그 밑의 황동 띠
    b.f.box([w * lean + 0.8, 1.2, w * lean + 0.8], [0, y + h - 3, 0], RU.brass, { bevel: 0.3, cut: eight });
    b.f.box([w * lean + 2.2, 1.8, w * lean + 2.2], [0, y + h - 1.2, 0], RU.stoneDark, { bevel: 0.4, cut: eight });
    b.f.box([w * lean + 4, 1.6, w * lean + 4], [0, y + h + 0.3, 0], RU.stone, { bevel: 0.4, cut: eight });
    const post = 2.4 + w * 0.05;
    const out = (w * (1 + lean)) / 4 - post * 0.2;
    for (const p of [-1, 1]) for (const q of [-1, 1]) {
      b.f.box([post, h + 3.6, post], [p * out, y + (h + 3.6) / 2, q * out], RU.stoneWarm, { bevel: 0.4, top: [0.84, 0.84] });
      b.f.box([post * 1.1, 1, post * 1.1], [p * out, y + h + 3.6, q * out], RU.bronze, { bevel: 0.24 });
      b.f.lathe([p * out, y + h + 4, q * out], [[post * 0.52, 0], [post * 0.36, post * 0.5], [post * 0.14, post * 0.9], [0, post * 1.9]], RU.brass, { seg: 4, rot: [0, 45, 0] });
    }
    // 뒷벽은 싸움터에서 보이지 않아 민벽으로 둔다
    for (const yaw of [0, 90, -90]) {
      const wall = b.on([0, y, 0], [0, yaw, 0]).on([0, 0, w / 2], [-Math.atan((w * (1 - lean)) / 2 / h) / DEG, 0, 0]);
      if (yaw === 0 && i === 0) for (const s of [-1, 1]) alcove(wall.on([s * 15.2, 0, 0]), 8.6, h, false);
      else if (yaw !== 0 || i !== 1) alcove(wall, w * 0.46, h, i > 1 || rnd() < 0.5);
    }
    if (i < 3) {
      const e = (w * lean) / 2 + 1.6;
      for (const [p, q] of [[[-e, e], [e, e]], [[e, e], [e, -e]], [[-e, e], [-e, -e]]] as const) rail(b, [p[0], y + h + 1.1, p[1]], [q[0], y + h + 1.1, q[1]], 4);
    }
    y += h;
  }
  b.f.lathe([0, y, 0], [[7, 0], [7, 2.6], [8, 3.2], [8, 5], [7.2, 5.4], [6.8, 8.4], [5, 11.6], [2.4, 13.4], [1.8, 13.8], [1.8, 16], [1, 16.6], [0, 24]], RU.brass, { seg: 8, rot: [0, 22.5, 0], paints: { 0: RU.stoneDark, 1: RU.bronze, 2: RU.bronze, 3: WORN, 8: RU.bronze } });
  b.cog([0, y + 15, 0], 4, 2.8, 0.8, RU.brass, 0, [90, 0, 0]);
}

/** 탑의 앞벽. 땅에서 첫 단까지 오르는 큰 계단, 그 위의 문, 벽 속에서 드러난 톱니. */
function porch(b: Bench): void {
  const flight = b.on([0, 0, 47]);
  stairs(flight, [0, 0, 0], 13, 40, 0.56, 0.61, RU.stoneWarm);
  for (const k of [-1, 1]) {
    flight.f.extrude([[0, 0], [24.6, 0], [24.6, 23.6], [0, 1.4]], 2.2, [k * 7.6, 0, 0], RU.stone, { rot: [0, 90, 0], bevel: 0.24 });
    rail(flight, [k * 7.6, 1.4, -0.3], [k * 7.6, 23.4, -24.2], 3);
    flight.f.box([3.4, 5.4, 3.4], [k * 7.6, 2.7, 1.4], RU.stoneWarm, { bevel: 0.3, top: [0.86, 0.86] });
    flight.block([1.5, 2, 1.5], [k * 7.6, 6.4, 1.4], RU.lamp, { bevel: 0.2 });
    flight.f.box([2.4, 0.8, 2.4], [k * 7.6, 7.8, 1.4], RU.bronze, { bevel: 0.2 });
  }
  const wall = b.on([0, 22, 20], [-4.2, 0, 0]);
  door(wall, [0, 0.6, 0.6], true, 1.7);
  for (const s of [-1, 1]) wall.block([3, 21, 2.6], [s * 11.6, 11, 0.6], RU.stoneWarm, { bevel: 0.36, omit: [0, 0, -1] });
  wall.block([22, 13.4, 0.5], [0, 14.6, 0], RU.stoneDark, { bevel: 0, omit: [0, 0, -1] });
  for (const [x, yy, r, n] of [[-3.6, 13.4, 5.6, 20], [5.2, 17, 3.4, 12]] as const) {
    const g = wall.on([x, yy, 1.3]);
    g.cog([0, 0, 0], r, r * 0.66, 1.5, RU.bronze, n, [0, 0, 0], RU.brass);
    for (const a of [0, 60, 120]) g.block([r * 0.16, r * 1.4, 0.8], [0, 0, 0], RU.brass, { rot: [0, 0, a], bevel: 0.12 });
    g.f.lathe([0, 0, 0], [[r * 0.24, 0], [r * 0.24, 1.2], [r * 0.14, 1.7], [0, 1.7]], WORN, { rot: [90, 0, 0], seg: 12 });
  }
}

/** 톱니 원형 문. 원점은 땅 위의 가운데, 광장 쪽이 +z다. */
function greatGate(): BufferGeometry {
  const rnd = rng(4091);
  const base = new Bench();
  const ring = base.on([0, 55, 0]);
  rim(ring);
  scale(ring);
  spokes(ring);
  const outer = ring.on([0, 0, 0], [0, 0, 24]).on([0, 0, 0], [0, 32, 0]);
  orbit(outer, 69, 76, 7.4, 4.6, 58, 96);
  const inner = outer.on([0, 0, 0], [0, 0, 78]).on([0, 0, 0], [0, -40, 0]);
  orbit(inner, 47, 62, 5.6, 3.4, 212, 72);
  heart(ring);
  for (const k of [-1, 1]) {
    const x = k * 124;
    const place = base.on([x, 0, -4]);
    tower(place, k < 0, rnd);
    porch(place);
    // 탑이 테를 무는 황동 집게
    for (const y of [38, 72]) {
      base.f.box([24, 6, 22], [k * 101, y, 0], RU.bronze, { bevel: 0.8 });
      base.f.box([18, 3, 24], [k * 101, y, 0], RU.brass, { bevel: 0.6 });
      base.f.studs([k * 101 - 6, y, 12.1], [k * 101 + 6, y, 12.1], 4, 0.7, WORN);
    }
  }
  // 문턱. 층진 단과 그 앞의 넓은 계단
  for (const [i, [w, d]] of ([[176, 60], [156, 48], [136, 36]] as const).entries()) base.f.box([w, 2.4, d], [0, 1.2 + i * 2.4, 0], i % 2 ? RU.stoneWarm : RU.stone, { bevel: 0.4 });
  stairs(base, [0, 0, 40.6], 34, 18, 0.4, 0.55, RU.stoneWarm);
  for (const k of [-1, 1]) {
    rail(base, [k * 17.6, 0.2, 40], [k * 17.6, 7.3, 30.6], 2.4);
    rail(base, [k * 18, 7.2, 17.4], [k * 67, 7.2, 17.4], 4);
    for (const x of [22, 44]) {
      base.block([2, 7, 2], [k * x, 8.3, 20], RU.stone, { bevel: 0.24, top: [0.7, 0.7] });
      base.block([1.3, 1.8, 1.3], [k * x, 12.4, 20], RU.lamp, { bevel: 0.2 });
      base.block([2, 0.6, 2], [k * x, 13.6, 20], RU.bronze, { bevel: 0.16 });
    }
  }
  // 떨어져 땅에 박힌 테 토막과 톱니
  const fallen = base.on([74, -76, 62], [-30, -34, 8]);
  fallen.arc({ r: [91, 105], z: [-7, 6], a: [-12, 7], paint: RU.brass, edge: WORN, bevel: 1.1, step: 3 });
  fallen.arc({ r: [93.4, 102.6], z: [5, 7.6], a: [-10.6, 5.6], paint: RU.bronze, edge: WORN, bevel: 0.7, step: 3 });
  for (const a of [-8, 0.4]) fang(onRing(fallen, a, 105));
  for (const [x, z, yaw] of [[-62, 58, 30], [-48, 74, 110], [96, 66, -40]] as const) fang(base.on([x, 2, z], [64, yaw, 14]));
  return base.bake();
}

/* ───────────── 자리 잡기 ───────────── */

function stand(g: BufferGeometry, at: Vec3, rot: Vec3, size = 1): BufferGeometry {
  return g.applyMatrix4(pose(at, rot).scale(new Vector3(size, size, size)));
}

/** 머리 둘레의 솟은 땅. 원점은 머리가 땅과 만나는 자리, 광장 쪽이 +z다. */
function grave(): BufferGeometry {
  const b = new Bench();
  b.f.lathe([0, 0, 0], [[30, -1.5], [25, 0.8], [19, 2.4], [0, 2.8]], RU.stoneDark, { seg: 19 });
  upheaval(b, 22, 24, 24, rng(311));
  return b.bake();
}

/** 이마 띠의 길까지 오르던 계단탑과 거기서 건너가는 다리. 원점은 탑의 바닥, 머리 쪽이 +x다. */
function approach(): BufferGeometry {
  const [h, reach] = [33, 17.4];
  const b = new Bench();
  winder(b, h, 2.75, 0);
  const deck = b.on([0, h + 0.2, 0], [0, 0, 3]);
  deck.f.box([reach, 0.8, 2.6], [reach / 2, 0, 0], RU.bronze, { bevel: 0.16 });
  for (const k of [-1, 1]) rail(deck, [-1, 0.4, k * 1.2], [reach - 1, 0.4, k * 1.2], 2.4);
  beam(deck, [1, -6, 0], [8, -0.3, 0], 0.7, RU.bronze, 0.12);
  return b.bake();
}

/** 머리가 묻힌 자리와 기울기. */
const HEAD_SPOT = { at: [150, 26, 210], rot: [-14, 209, 28], size: 0.95 } as const satisfies { at: Vec3; rot: Vec3; size: number };

/** 거신의 머리와 손(near), 톱니 원형 문(far)의 모양. */
export function cutColossi(): Sewn[] {
  const near = fuse([
    stand(godHead(), HEAD_SPOT.at, HEAD_SPOT.rot, HEAD_SPOT.size),
    stand(grave(), [136, 0, 213], [0, 215.5, 0]),
    stand(approach(), [175, 0, 186], [0, 223.7, 0]),
    stand(godHand(), [85, 0, 165], [0, 172, 0], 0.78),
  ]);
  const far = stand(greatGate(), [-40, 0, 330], [0, 180, 0]);
  return [near, far].flatMap((whole) => [...sews(carve(whole, 32))]);
}

export function buildColossi(material: Material): Object3D {
  const group = new Object3D();
  for (const { geometry, patches } of quarried('colossi') ?? cutColossi()) group.add(new Quilt(geometry, patches, material));
  return group;
}
