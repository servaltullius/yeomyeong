import { BufferAttribute, BufferGeometry, Color, Euler, Matrix3, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';

/**
 * 판금 조형 도구.
 *
 * 장갑 조각 하나는 "평면으로 깎은 볼록 덩어리"다. 모서리마다 깎인 면을 넣고, 그 면의 법선을 양쪽 큰 면에서
 * 가져와서 빛이 모서리를 따라 맺히게 한다. 큰 면에는 파낸 패널, 돌출판, 환기구를 새길 수 있다.
 *
 * 정점마다 싣는 값:
 * - color: 도장 색
 * - aSurf: 금속성, 거칠기, 발광, 모서리(깎인 면이면 1)
 * - aFace: 면 위의 좌표(u, v, 미터)와 가장 가까운 모서리까지의 거리. 새기지 않는 판(shell의 plain)은 그 거리에 BARE를 더한다
 * - aSeed: 조각마다 다른 난수. 뒤집은 조각은 음수
 */

export type Vec3 = readonly [number, number, number];

export interface Paint {
  color: number;
  metal: number;
  rough: number;
  glow?: number;
  /** 면 전체를 모서리로 적는다(0~1). 수정에서는 모서리만 스스로 빛나므로, 온통 빛날 금과 날 끝에 쓴다. 0이면 깎은 모서리도 면으로 적어, 재질이 닳은 쇠로 밝히지 않는다. */
  edge?: number;
}

export interface FaceOp {
  /** 조각 좌표계에서 이 방향을 가장 많이 보는 큰 면에 새긴다. */
  dir: Vec3;
  inset: number;
  /** 양수면 파내고 음수면 돌출한다. */
  depth: number;
  paint?: Paint;
  /** 파낸 자리를 비스듬한 날개판으로 채운다. */
  slats?: number;
  /** 날개판을 세로로 세운다. */
  slatsVertical?: boolean;
  then?: Omit<FaceOp, 'dir'>;
}

export interface Placement {
  at?: Vec3;
  /** 도 단위, YXZ 순서. */
  rot?: Vec3;
}

export interface BoxSpec extends Placement {
  size: Vec3;
  /** 윗면의 x, z 배율. */
  top?: readonly [number, number];
  /** 윗면을 밀어낸 거리 x, z. */
  shift?: readonly [number, number];
  /** [nx, ny, nz, t]: 그 방향으로 가장 먼 점까지의 거리 가운데 t만 남기고 깎는다. */
  cut?: readonly (readonly [number, number, number, number])[];
  bevel?: number;
  paint: Paint;
  faces?: readonly FaceOp[];
  /** 이쪽을 보는 면은 만들지 않는다. 다른 덩어리에 묻혀 보이지 않는 면이다. */
  omit?: Vec3;
}

export interface ExtrudeSpec extends Placement {
  outline: readonly (readonly [number, number])[];
  /** 두께. 함수면 외곽선의 점마다 다른 두께를 준다. */
  thick: number | ((x: number, y: number) => number);
  bevel?: number;
  paint: Paint;
  edgePaint?: Paint;
}

export interface LatheSpec extends Placement {
  /** [반지름, 높이] 목록. 바깥 겉면이 위로 가도록 아래에서 위로 적는다. */
  profile: readonly (readonly [number, number])[];
  seg?: number;
  paint: Paint;
  /** 구간마다 다른 도장. */
  paints?: Readonly<Record<number, Paint>>;
}

export interface TubeSpec extends Placement {
  path: readonly Vec3[];
  radius: number;
  seg?: number;
  steps?: number;
  /** 주름 간격(미터). 0이면 매끈하다. */
  rib?: number;
  paint: Paint;
}

const DEG = Math.PI / 180;
const EPS = 1e-6;

type Uv = readonly [number, number];
/** 네 모서리의 펼친 좌표. */
type Unrolled = readonly [Uv, Uv, Uv, Uv];

/** 넓은 면에 두르는 테두리의 너비. 좁은 면에는 홈 한 줄이 들어갈 만큼만 두른다. */
export const BORDER = 0.42;
export const HEM = 0.16;
/**
 * 새기지 않는 판이 끝까지의 거리에 더하는 값. 재질은 이 값의 절반을 넘는 거리를 보면 홈과 못을 두르지 않고, 그을음과 녹과 닳음이 앉을 자리로만 쓴다.
 * 도시의 큰 면은 거리를 그대로 실어 80m를 넘기도 하므로, 어느 면의 거리보다도 훨씬 크게 둔다.
 */
export const BARE = 1024;

interface Polygon {
  pts: Vector3[];
  /** 변 k(pts[k] → pts[k+1])를 사이에 둔 이웃 평면 번호. */
  nb: number[];
}

interface Plane {
  n: Vector3;
  d: number;
}

export function placementMatrix(p: Placement): Matrix4 {
  const [rx, ry, rz] = p.rot ?? [0, 0, 0];
  const q = new Quaternion().setFromEuler(new Euler(rx * DEG, ry * DEG, rz * DEG, 'YXZ'));
  const at = p.at ?? [0, 0, 0];
  return new Matrix4().compose(new Vector3(...at), q, new Vector3(1, 1, 1));
}

/** 면 위의 가로, 세로 방향. 세로는 될 수 있으면 위쪽을 향한다. */
function faceBasis(n: Vector3): [Vector3, Vector3] {
  const up = Math.abs(n.y) > 0.92 ? new Vector3(0, 0, n.y > 0 ? -1 : 1) : new Vector3(0, 1, 0);
  const u = new Vector3().crossVectors(up, n).normalize();
  const v = new Vector3().crossVectors(n, u);
  return [u, v];
}

const UP = new Vector3(0, 1, 0);

/** 놓인 다음에 면의 위쪽이 아래를 보면 -1이다. 두 축을 함께 뒤집어야 녹물이 아래로 흐른다. 옆으로 누운 면은 그대로 둔다. */
export const upturn = (v: Vector3, nm: Matrix3): 1 | -1 => (v.clone().applyMatrix3(nm).normalize().y < -0.2 ? -1 : 1);

function clip(poly: Polygon, plane: Plane, id: number): Polygon {
  const out: Polygon = { pts: [], nb: [] };
  const count = poly.pts.length;
  for (let k = 0; k < count; k++) {
    const a = poly.pts[k]!;
    const b = poly.pts[(k + 1) % count]!;
    const da = plane.n.dot(a) - plane.d;
    const db = plane.n.dot(b) - plane.d;
    const aIn = da <= EPS;
    const bIn = db <= EPS;
    if (aIn) {
      out.pts.push(a);
      out.nb.push(poly.nb[k]!);
    }
    if (aIn !== bIn) {
      const p = a.clone().lerp(b, da / (da - db));
      out.pts.push(p);
      out.nb.push(aIn ? id : poly.nb[k]!);
    }
  }
  return dedupe(out);
}

function dedupe(poly: Polygon): Polygon {
  const out: Polygon = { pts: [], nb: [] };
  const count = poly.pts.length;
  for (let k = 0; k < count; k++) {
    const a = poly.pts[k]!;
    const b = poly.pts[(k + 1) % count]!;
    if (a.distanceToSquared(b) < 1e-9) continue;
    out.pts.push(a);
    out.nb.push(poly.nb[k]!);
  }
  return out;
}

function polyhedron(planes: readonly Plane[]): Polygon[] {
  return planes.map((plane, i) => {
    const [u, v] = faceBasis(plane.n);
    const c = plane.n.clone().multiplyScalar(plane.d);
    const S = 200;
    let poly: Polygon = {
      pts: [
        c.clone().addScaledVector(u, -S).addScaledVector(v, -S),
        c.clone().addScaledVector(u, S).addScaledVector(v, -S),
        c.clone().addScaledVector(u, S).addScaledVector(v, S),
        c.clone().addScaledVector(u, -S).addScaledVector(v, S),
      ],
      nb: [-1, -1, -1, -1],
    };
    for (let j = 0; j < planes.length && poly.pts.length >= 3; j++) {
      if (j !== i) poly = clip(poly, planes[j]!, j);
    }
    return poly.pts.length >= 3 ? poly : { pts: [], nb: [] };
  });
}

function centroid(pts: readonly Vector3[]): Vector3 {
  const c = new Vector3();
  let area = 0;
  const o = pts[0]!;
  const ab = new Vector3();
  const ac = new Vector3();
  for (let k = 1; k + 1 < pts.length; k++) {
    ab.subVectors(pts[k]!, o);
    ac.subVectors(pts[k + 1]!, o);
    const w = ab.cross(ac).length() / 2;
    area += w;
    c.addScaledVector(o, w / 3).addScaledVector(pts[k]!, w / 3).addScaledVector(pts[k + 1]!, w / 3);
  }
  return area > 0 ? c.divideScalar(area) : o.clone();
}

function edgeDistance(p: Vector3, a: Vector3, b: Vector3): number {
  const ab = new Vector3().subVectors(b, a);
  const ap = new Vector3().subVectors(p, a);
  return ap.cross(ab).length() / Math.max(ab.length(), EPS);
}

/** 볼록 다각형을 안쪽으로 줄인다. 다 사라지면 null. */
function insetPolygon(pts: readonly Vector3[], n: Vector3, by: number): Vector3[] | null {
  const count = pts.length;
  const lines = pts.map((a, k) => {
    const b = pts[(k + 1) % count]!;
    const inward = new Vector3().crossVectors(n, new Vector3().subVectors(b, a)).normalize();
    return { n: inward.clone().negate(), d: -inward.dot(a) - by };
  });
  let poly: Polygon = { pts: pts.map((p) => p.clone()), nb: pts.map((_, k) => k) };
  for (let k = 0; k < count; k++) {
    poly = clip(poly, lines[k]!, k);
    if (poly.pts.length < 3) return null;
  }
  return poly.pts;
}

/** 점 하나에 싣는 값들과 그 수. 그릇에는 이 차례로 이어서 담긴다. */
const ROWS = [['position', 3], ['normal', 3], ['color', 3], ['aSurf', 4], ['aFace', 3], ['aSeed', 1]] as const;
const WIDE = 17;

const tints = new Map<number, Color>();
/** 도장 색을 빛의 세기로 바꾼 것. 몇십 가지뿐이라 한 번만 셈한다. */
function tint(hex: number): Color {
  let c = tints.get(hex);
  if (!c) tints.set(hex, (c = new Color(hex)));
  return c;
}

/** 점을 차례로 담는 그릇. 자리가 모자라면 두 배로 넓힌다. */
export class Heap {
  // 64비트로 담는다. 지붕 높이표가 이 자리를 읽는데, 32비트로 깎으면 칸의 경계에 걸친 모서리가 옆 칸으로 넘어간다
  private data = new Float64Array(WIDE * 512);
  /** 담긴 점의 수. */
  size = 0;

  private room(more: number): number {
    const at = this.size * WIDE;
    const need = at + more * WIDE;
    if (need > this.data.length) {
      const wider = new Float64Array(Math.max(need, this.data.length * 2));
      wider.set(this.data.subarray(0, at));
      this.data = wider;
    }
    this.size += more;
    return at;
  }

  put(x: number, y: number, z: number, nx: number, ny: number, nz: number, paint: Paint, edge: number, u: number, v: number, dist: number, seed: number): void {
    const o = this.room(1);
    const { data } = this;
    const c = tint(paint.color);
    data[o] = x; data[o + 1] = y; data[o + 2] = z;
    data[o + 3] = nx; data[o + 4] = ny; data[o + 5] = nz;
    data[o + 6] = c.r; data[o + 7] = c.g; data[o + 8] = c.b;
    data[o + 9] = paint.metal; data[o + 10] = paint.rough; data[o + 11] = paint.glow ?? 0; data[o + 12] = paint.edge ?? edge;
    data[o + 13] = u; data[o + 14] = v; data[o + 15] = dist;
    data[o + 16] = seed;
  }

  append(other: Heap): void {
    const { data, size } = other;
    // room이 그릇을 바꿀 수 있어, 자리를 넓힌 다음에 this.data를 읽는다
    const at = this.room(size);
    this.data.set(data.subarray(0, size * WIDE), at);
  }

  /** x에 대해 뒤집은 것을 더한다. 부호가 뒤집힌 난수는 재질에게 거울상이라고 알린다. */
  mirror(other: Heap): void {
    const from = other.data;
    let o = this.room(other.size);
    const { data } = this;
    for (let t = 0; t < other.size; t += 3) for (const k of [t, t + 2, t + 1]) {
      const at = k * WIDE;
      for (let i = 0; i < WIDE; i++) data[o + i] = from[at + i]!;
      data[o] = -data[o]!;
      data[o + 3] = -data[o + 3]!;
      data[o + 13] = -data[o + 13]!;
      data[o + 16] = -data[o + 16]!;
      o += WIDE;
    }
  }

  /** from번째 점부터의 자리. 점마다 x, y, z가 이어진다. */
  corners(from = 0): number[] {
    const out: number[] = [];
    for (let o = from * WIDE; o < this.size * WIDE; o += WIDE) out.push(this.data[o]!, this.data[o + 1]!, this.data[o + 2]!);
    return out;
  }

  /** from부터 to 앞까지의 난수를 고친다. */
  reseed(from: number, to: number, change: (seed: number) => number): void {
    for (let o = from * WIDE + 16; o < to * WIDE; o += WIDE) this.data[o] = change(Math.fround(this.data[o]!));
  }

  /** 여러 그릇을 이어 한 덩어리로 만든다. */
  static geometry(...heaps: readonly Heap[]): BufferGeometry {
    const total = heaps.reduce((sum, h) => sum + h.size, 0);
    const g = new BufferGeometry();
    let first = 0;
    for (const [name, n] of ROWS) {
      const out = new Float32Array(total * n);
      let i = 0;
      for (const { data, size } of heaps) for (let o = first; o < size * WIDE; o += WIDE) for (let k = 0; k < n; k++) out[i++] = data[o + k]!;
      g.setAttribute(name, new BufferAttribute(out, n));
      first += n;
    }
    g.computeBoundingSphere();
    return g;
  }
}

/** 여러 조각을 한 덩어리의 정점 배열로 모은다. */
export class Sink {
  readonly heap = new Heap();
  /** 지금까지 놓은 평면의 수. 면마다 무늬 자리를 어긋나게 해서, 한 덩어리의 여러 면에 같은 표식이 되풀이되지 않게 한다. */
  private faces = 0;
  private pieces = 0;

  get vertexCount(): number {
    return this.heap.size;
  }

  /** from번째 점부터의 자리. 점마다 x, y, z가 이어진다. */
  corners(from = 0): number[] {
    return this.heap.corners(from);
  }

  /** 지금까지 넣은 조각을 x에 대해 뒤집어 더한다. 무늬는 대칭으로 두고 글자만 바로 세운다. */
  mirrored(): Sink {
    const out = new Sink();
    out.heap.mirror(this.heap);
    return out;
  }

  append(other: Sink): this {
    this.heap.append(other.heap);
    return this;
  }

  toGeometry(): BufferGeometry {
    return Heap.geometry(this.heap);
  }

  box(spec: BoxSpec): this {
    const [w, h, d] = spec.size;
    const [tx, tz] = spec.top ?? [1, 1];
    const [sx, sz] = spec.shift ?? [0, 0];
    const corner = (x: number, y: number, z: number): Vector3 =>
      y < 0
        ? new Vector3((x * w) / 2, -h / 2, (z * d) / 2)
        : new Vector3((x * w * tx) / 2 + sx, h / 2, (z * d * tz) / 2 + sz);
    const corners: Vector3[] = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push(corner(x, y, z));
    const through = (a: Vector3, b: Vector3, c: Vector3, out: Vector3): Plane => {
      const n = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).normalize();
      if (n.dot(out) < 0) n.negate();
      return { n, d: n.dot(a) };
    };
    const planes: Plane[] = [
      through(corner(1, -1, -1), corner(1, -1, 1), corner(1, 1, 1), new Vector3(1, 0, 0)),
      through(corner(-1, -1, -1), corner(-1, -1, 1), corner(-1, 1, 1), new Vector3(-1, 0, 0)),
      { n: new Vector3(0, 1, 0), d: h / 2 },
      { n: new Vector3(0, -1, 0), d: h / 2 },
      through(corner(-1, -1, 1), corner(1, -1, 1), corner(1, 1, 1), new Vector3(0, 0, 1)),
      through(corner(-1, -1, -1), corner(1, -1, -1), corner(1, 1, -1), new Vector3(0, 0, -1)),
    ];
    for (const [nx, ny, nz, t] of spec.cut ?? []) {
      const n = new Vector3(nx, ny, nz).normalize();
      const far = Math.max(...corners.map((c) => n.dot(c)));
      planes.push({ n, d: far * t });
    }
    this.convex(planes, spec);
    return this;
  }

  private convex(main: Plane[], spec: BoxSpec): void {
    const m = placementMatrix(spec);
    const nm = new Matrix3().getNormalMatrix(m);
    const seed = this.nextSeed();
    const bevel = spec.bevel ?? 0.05;
    const raw = polyhedron(main);
    const all = main.slice();
    const pair: [number, number][] = [];
    for (let i = 0; bevel > 0 && i < main.length; i++) {
      const poly = raw[i]!;
      for (let k = 0; k < poly.pts.length; k++) {
        const j = poly.nb[k]!;
        if (j <= i) continue;
        const ni = main[i]!.n;
        const nj = main[j]!.n;
        if (ni.dot(nj) > 0.985) continue;
        const a = poly.pts[k]!;
        const b = poly.pts[(k + 1) % poly.pts.length]!;
        const inward = new Vector3().crossVectors(ni, new Vector3().subVectors(b, a)).normalize();
        const n = ni.clone().add(nj).normalize();
        all.push({ n, d: n.dot(a.clone().addScaledVector(inward, bevel)) });
        pair.push([i, j]);
      }
    }
    const polys = bevel > 0 ? polyhedron(all) : raw;
    const ops = new Map<number, FaceOp[]>();
    for (const op of spec.faces ?? []) {
      const dir = new Vector3(...op.dir).normalize();
      let best = -1;
      let score = 0.5;
      for (let i = 0; i < main.length; i++) {
        if (polys[i]!.pts.length < 3) continue;
        const s = main[i]!.n.dot(dir);
        if (s > score) {
          score = s;
          best = i;
        }
      }
      if (best >= 0) ops.set(best, [...(ops.get(best) ?? []), op]);
    }
    const buried = spec.omit && new Vector3(...spec.omit).normalize();
    for (let i = 0; i < main.length; i++) {
      const poly = polys[i]!;
      if (poly.pts.length < 3 || (buried && main[i]!.n.dot(buried) > 0.9)) continue;
      const op = ops.get(i)?.[0];
      if (op) this.carved(poly.pts, main[i]!.n, spec.paint, op, m, nm, seed);
      else this.flat(poly.pts, main[i]!.n, spec.paint, m, nm, seed);
    }
    for (let e = 0; e < pair.length; e++) {
      const poly = polys[main.length + e]!;
      if (poly.pts.length < 3) continue;
      const normals = poly.pts.map((p) => {
        const sum = new Vector3();
        for (const plane of main) if (Math.abs(plane.n.dot(p) - plane.d) < 1e-4) sum.add(plane.n);
        if (sum.lengthSq() < 1e-6) for (const f of pair[e]!) sum.add(main[f]!.n);
        return sum.normalize();
      });
      this.fan(poly.pts, normals, spec.paint, 1, m, nm, seed);
    }
  }

  private flat(pts: readonly Vector3[], n: Vector3, paint: Paint, m: Matrix4, nm: Matrix3, seed: number): void {
    // 넓은 면은 테두리를 한 겹 두른다. 모서리까지의 거리가 귀퉁이에서도 맞아, 테두리를 따라가는 무늬가 끊기지 않는다
    const middle = centroid(pts);
    const room = Math.min(...pts.map((p, k) => edgeDistance(middle, p, pts[(k + 1) % pts.length]!)));
    const border = room > BORDER * 1.2 ? BORDER : HEM;
    const inner = room > HEM * 1.2 ? insetPolygon(pts, n, border) : null;
    if (!inner || inner.length !== pts.length) {
      // 작은 조각에는 아무것도 새기지 않는다
      this.fan(pts, pts.map(() => n), paint, 0, m, nm, seed, HEM, true);
      return;
    }
    const start = inner.reduce((best, p, k) => (p.distanceToSquared(pts[0]!) < inner[best]!.distanceToSquared(pts[0]!) ? k : best), 0);
    const at = (k: number): Vector3 => inner[(k + start) % inner.length]!;
    // 테두리와 안쪽을 같은 만큼 민다. 돌은 읽는 폭이 여럿이라 따로 밀면 줄눈이 끊긴다
    const slide = this.slide();
    for (let k = 0; k < pts.length; k++) this.quad(pts[k]!, pts[(k + 1) % pts.length]!, at(k + 1), at(k), n, n, n, n, paint, 0, m, nm, seed, [0, 0, border, border], undefined, UP, slide);
    this.fan(inner, inner.map(() => n), paint, 0, m, nm, seed, border, border === HEM, slide);
  }

  private carved(
    pts: readonly Vector3[],
    n: Vector3,
    paint: Paint,
    op: Omit<FaceOp, 'dir'>,
    m: Matrix4,
    nm: Matrix3,
    seed: number,
  ): void {
    const hole = insetPolygon(pts, n, op.inset);
    if (!hole || hole.length !== pts.length) {
      this.flat(pts, n, paint, m, nm, seed);
      return;
    }
    const inner = op.paint ?? paint;
    const drop = n.clone().multiplyScalar(-op.depth);
    const floor = hole.map((p) => p.clone().add(drop));
    // 줄어든 다각형의 시작점을 원래 다각형과 맞춘다.
    let shift = 0;
    let bestD = Infinity;
    for (let s = 0; s < hole.length; s++) {
      const dist = hole[s]!.distanceToSquared(pts[0]!);
      if (dist < bestD) {
        bestD = dist;
        shift = s;
      }
    }
    const at = (list: readonly Vector3[], k: number): Vector3 => list[(k + shift) % list.length]!;
    const count = pts.length;
    for (let k = 0; k < count; k++) {
      const a = pts[k]!;
      const b = pts[(k + 1) % count]!;
      const ha = at(hole, k);
      const hb = at(hole, k + 1);
      this.quad(a, b, hb, ha, n, n, n, n, paint, 0, m, nm, seed, [0, 0, op.inset, op.inset]);
      const fa = at(floor, k);
      const fb = at(floor, k + 1);
      const wall = new Vector3().subVectors(hb, ha).cross(n).normalize();
      if (op.depth > 0) {
        wall.negate();
        this.quad(ha, hb, fb, fa, wall, wall, wall, wall, inner, 0.35, m, nm, seed, [0, 0, 0, 0]);
      } else {
        this.quad(ha, hb, fb, fa, wall, wall, n, n, inner, 1, m, nm, seed, [0, 0, 0, 0]);
      }
    }
    if (op.slats) this.slats(floor, n, op, inner, m, nm, seed);
    else if (op.then) this.carved(floor, n, inner, op.then, m, nm, seed);
    else this.flat(floor, n, inner, m, nm, seed);
  }

  private slats(floor: readonly Vector3[], n: Vector3, op: Omit<FaceOp, 'dir'>, paint: Paint, m: Matrix4, nm: Matrix3, seed: number): void {
    const [u0, v0] = faceBasis(n);
    const along = op.slatsVertical ? u0 : v0;
    const lo = Math.min(...floor.map((p) => along.dot(p)));
    const hi = Math.max(...floor.map((p) => along.dot(p)));
    const count = op.slats ?? 1;
    const step = (hi - lo) / count;
    const rise = Math.abs(op.depth) * 0.85;
    for (let s = 0; s < count; s++) {
      const a = lo + step * s;
      const b = a + step * 0.9;
      let poly: Polygon = { pts: floor.map((p) => p.clone()), nb: floor.map((_, k) => k) };
      poly = clip(poly, { n: along.clone().negate(), d: -a }, -1);
      if (poly.pts.length >= 3) poly = clip(poly, { n: along, d: b }, -1);
      if (poly.pts.length < 3) continue;
      const lifted = poly.pts.map((p) => p.clone().addScaledVector(n, (rise * (along.dot(p) - a)) / (b - a)));
      const tilt = n.clone().multiplyScalar(b - a).addScaledVector(along, -rise).normalize();
      this.flat(lifted, tilt, paint, m, nm, seed);
    }
    this.flat(floor, n, { ...paint, color: 0x08090b, rough: 0.9, metal: 0.1 }, m, nm, seed);
  }

  extrude(spec: ExtrudeSpec): this {
    const m = placementMatrix(spec);
    const nm = new Matrix3().getNormalMatrix(m);
    const seed = this.nextSeed();
    const bevel = spec.bevel ?? 0.04;
    let outline = spec.outline.map(([x, y]) => new Vector2(x, y));
    if (ShapeUtils.area(outline) < 0) outline = outline.reverse();
    const count = outline.length;
    const half = (p: Vector2): number => (typeof spec.thick === 'number' ? spec.thick : spec.thick(p.x, p.y)) / 2;
    const sideNormals = outline.map((a, k) => {
      const b = outline[(k + 1) % count]!;
      return new Vector3(b.y - a.y, a.x - b.x, 0).normalize();
    });
    const inner = outline.map((p, k) => {
      const n0 = sideNormals[(k + count - 1) % count]!;
      const n1 = sideNormals[k]!;
      const mid = new Vector2(n0.x + n1.x, n0.y + n1.y);
      const len = mid.length();
      if (len < 1e-4) return p.clone();
      mid.divideScalar(len);
      const cos = Math.max(mid.x * n1.x + mid.y * n1.y, 0.35);
      return p.clone().addScaledVector(mid, -bevel / cos);
    });
    const tris = ShapeUtils.triangulateShape(inner, []);
    const edge = spec.edgePaint ?? spec.paint;
    for (const side of [1, -1]) {
      const n = new Vector3(0, 0, side);
      const cap = inner.map((p, k) => new Vector3(p.x, p.y, side * half(outline[k]!)));
      for (const [a, b, c] of tris as [number, number, number][]) {
        const order = side > 0 ? [a, b, c] : [a, c, b];
        const pts = order.map((i) => cap[i]!);
        const fn = new Vector3().subVectors(pts[1]!, pts[0]!).cross(new Vector3().subVectors(pts[2]!, pts[0]!));
        if (fn.lengthSq() < 1e-12) continue;
        fn.normalize();
        if (fn.dot(n) < 0) fn.negate();
        this.tri(pts[0]!, pts[1]!, pts[2]!, fn, fn, fn, spec.paint, 0, m, nm, seed, [0.3, 0.3, 0.3]);
      }
      for (let k = 0; k < count; k++) {
        const j = (k + 1) % count;
        const rim = (i: number): Vector3 => new Vector3(outline[i]!.x, outline[i]!.y, side * Math.max(half(outline[i]!) - bevel, 0));
        const sn = sideNormals[k]!;
        if (side > 0) this.quad(rim(k), rim(j), cap[j]!, cap[k]!, sn, sn, n, n, edge, 1, m, nm, seed, [0, 0, 0, 0]);
        else this.quad(rim(j), rim(k), cap[k]!, cap[j]!, sn, sn, n, n, edge, 1, m, nm, seed, [0, 0, 0, 0]);
      }
    }
    for (let k = 0; k < count; k++) {
      const j = (k + 1) % count;
      const zk = Math.max(half(outline[k]!) - bevel, 0);
      const zj = Math.max(half(outline[j]!) - bevel, 0);
      if (zk + zj < 1e-4) continue;
      const a = new Vector3(outline[k]!.x, outline[k]!.y, -zk);
      const b = new Vector3(outline[j]!.x, outline[j]!.y, -zj);
      const c = new Vector3(outline[j]!.x, outline[j]!.y, zj);
      const d = new Vector3(outline[k]!.x, outline[k]!.y, zk);
      const sn = sideNormals[k]!;
      this.quad(a, b, c, d, sn, sn, sn, sn, edge, 0, m, nm, seed, [0, 0, 0, 0]);
    }
    return this;
  }

  lathe(spec: LatheSpec): this {
    const m = placementMatrix(spec);
    const nm = new Matrix3().getNormalMatrix(m);
    const seed = this.nextSeed();
    const seg = spec.seg ?? 24;
    const widest = Math.max(...spec.profile.map(([r]) => r));
    let run = 0;
    for (let i = 0; i + 1 < spec.profile.length; i++) {
      const [r0, y0] = spec.profile[i]!;
      const [r1, y1] = spec.profile[i + 1]!;
      const paint = spec.paints?.[i] ?? spec.paint;
      const len = Math.hypot(r1 - r0, y1 - y0);
      if (len < 1e-6) continue;
      const nr = (y1 - y0) / len;
      const ny = -(r1 - r0) / len;
      const small = len < 0.09 ? 1 : 0;
      const [v0, v1] = [run, (run += len)];
      for (let s = 0; s < seg; s++) {
        const a0 = (s / seg) * Math.PI * 2;
        const a1 = ((s + 1) / seg) * Math.PI * 2;
        const p = (r: number, y: number, a: number): Vector3 => new Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
        const n = (a: number): Vector3 => new Vector3(Math.sin(a) * nr, ny, Math.cos(a) * nr);
        // 옆면은 펼친 좌표를 써서 무늬가 둘레를 따라 이어지게 한다
        const flat: Unrolled | undefined = Math.abs(ny) > 0.7 && widest < 3 ? undefined : [[a0 * widest, v0], [a1 * widest, v0], [a1 * widest, v1], [a0 * widest, v1]];
        this.quad(p(r0, y0, a0), p(r0, y0, a1), p(r1, y1, a1), p(r1, y1, a0), n(a0), n(a1), n(a1), n(a0), paint, small, m, nm, seed, [
          0.05, 0.05, 0.05, 0.05,
        ], flat);
      }
    }
    return this;
  }

  /** 양 끝을 막고 모서리를 깎은 원기둥. */
  drum(spec: Placement & { radius: number; height: number; bevel?: number; seg?: number; paint: Paint; cap?: Paint; dish?: number }): this {
    const { radius: r, height: h } = spec;
    const b = spec.bevel ?? 0.05;
    const dish = spec.dish ?? 0;
    const profile: [number, number][] = [[0, -h / 2 + dish], [r * 0.62, -h / 2 + dish], [r * 0.72, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r, h / 2 - b], [r - b, h / 2], [r * 0.72, h / 2], [r * 0.62, h / 2 - dish], [0, h / 2 - dish]];
    const cap = spec.cap;
    return this.lathe({
      ...spec,
      profile,
      ...(cap ? { paints: { 0: cap, 1: cap, 7: cap, 8: cap } } : {}),
    });
  }

  tube(spec: TubeSpec): this {
    const m = placementMatrix(spec);
    const nm = new Matrix3().getNormalMatrix(m);
    const seed = this.nextSeed();
    const seg = spec.seg ?? 10;
    const steps = spec.steps ?? 28;
    const ctrl = spec.path.map((p) => new Vector3(...p));
    const sample = (t: number): Vector3 => {
      const f = t * (ctrl.length - 1);
      const i = Math.min(Math.floor(f), ctrl.length - 2);
      const k = f - i;
      const p1 = ctrl[i]!;
      const p2 = ctrl[i + 1]!;
      const p0 = ctrl[i - 1] ?? p1.clone().multiplyScalar(2).sub(p2);
      const p3 = ctrl[i + 2] ?? p2.clone().multiplyScalar(2).sub(p1);
      const axis = (a: number, b: number, c: number, d: number): number =>
        0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
      return new Vector3(axis(p0.x, p1.x, p2.x, p3.x), axis(p0.y, p1.y, p2.y, p3.y), axis(p0.z, p1.z, p2.z, p3.z));
    };
    const centers = Array.from({ length: steps + 1 }, (_, i) => sample(i / steps));
    let side = new Vector3(1, 0, 0);
    let dist = 0;
    const rings = centers.map((c, i) => {
      const tan = new Vector3().subVectors(centers[Math.min(i + 1, steps)]!, centers[Math.max(i - 1, 0)]!).normalize();
      if (Math.abs(side.dot(tan)) > 0.95) side = new Vector3(0, 1, 0);
      side = side.clone().addScaledVector(tan, -side.dot(tan)).normalize();
      const other = new Vector3().crossVectors(tan, side);
      if (i > 0) dist += c.distanceTo(centers[i - 1]!);
      const r = spec.rib ? spec.radius * (Math.floor(dist / spec.rib) % 2 === 0 ? 1 : 0.82) : spec.radius;
      return Array.from({ length: seg }, (_, s) => {
        const a = (s / seg) * Math.PI * 2;
        const n = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(other, Math.sin(a));
        return { p: c.clone().addScaledVector(n, r), n };
      });
    });
    const along = centers.map((c, i) => (i > 0 ? c.distanceTo(centers[i - 1]!) : 0));
    for (let i = 1; i < along.length; i++) along[i]! += along[i - 1]!;
    const run = new Vector3().subVectors(centers[steps]!, centers[0]!);
    for (let i = 0; i < steps; i++) {
      for (let s = 0; s < seg; s++) {
        const a = rings[i]![s]!;
        const b = rings[i]![(s + 1) % seg]!;
        const c = rings[i + 1]![(s + 1) % seg]!;
        const d = rings[i + 1]![s]!;
        const [u0, u1] = [(s / seg) * Math.PI * 2 * spec.radius, ((s + 1) / seg) * Math.PI * 2 * spec.radius];
        this.quad(a.p, b.p, c.p, d.p, a.n, b.n, c.n, d.n, spec.paint, 0, m, nm, seed, [0.05, 0.05, 0.05, 0.05], [[u0, along[i]!], [u1, along[i]!], [u1, along[i + 1]!], [u0, along[i + 1]!]], run);
      }
    }
    return this;
  }

  /** 새 조각 하나의 난수. */
  nextSeed(): number {
    this.pieces++;
    const s = Math.sin(this.pieces * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  }

  /** 면마다 달리 미는 폭. 같은 결과 새김이 나란히 되풀이되지 않게 한다. */
  slide(): number {
    this.faces = (this.faces + 1) % 61;
    return this.faces * 19.3;
  }

  private fan(pts: readonly Vector3[], normals: readonly Vector3[], paint: Paint, edge: number, m: Matrix4, nm: Matrix3, seed: number, rim = 0, level = false, off = this.slide()): void {
    const c = centroid(pts);
    const cn = normals.reduce((s, n) => s.add(n), new Vector3()).normalize();
    const [u, v] = faceBasis(cn);
    const way = upturn(v, nm);
    u.multiplyScalar(way);
    v.multiplyScalar(way);
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k]!;
      const b = pts[(k + 1) % pts.length]!;
      const dist = level ? rim : edgeDistance(c, a, b) + rim;
      this.vertex(c, cn, paint, edge, m, nm, seed, u.dot(c) + off, v.dot(c), dist);
      this.vertex(a, normals[k]!, paint, edge, m, nm, seed, u.dot(a) + off, v.dot(a), rim);
      this.vertex(b, normals[(k + 1) % pts.length]!, paint, edge, m, nm, seed, u.dot(b) + off, v.dot(b), rim);
    }
  }

  private quad(
    a: Vector3, b: Vector3, c: Vector3, d: Vector3,
    na: Vector3, nb: Vector3, nc: Vector3, nd: Vector3,
    paint: Paint, edge: number, m: Matrix4, nm: Matrix3, seed: number, dist: readonly [number, number, number, number], flat?: Unrolled, axis = UP, off = 0,
  ): void {
    this.tri(a, b, c, na, nb, nc, paint, edge, m, nm, seed, [dist[0], dist[1], dist[2]], flat && [flat[0], flat[1], flat[2]], axis, off);
    this.tri(a, c, d, na, nc, nd, paint, edge, m, nm, seed, [dist[0], dist[2], dist[3]], flat && [flat[0], flat[2], flat[3]], axis, off);
  }

  private tri(
    a: Vector3, b: Vector3, c: Vector3, na: Vector3, nb: Vector3, nc: Vector3,
    paint: Paint, edge: number, m: Matrix4, nm: Matrix3, seed: number, dist: readonly [number, number, number], flat?: readonly [Uv, Uv, Uv], axis = UP, off = 0,
  ): void {
    const fn = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
    if (fn.lengthSq() < 1e-14) return;
    const mean = na.clone().add(nb).add(nc);
    const [u, v] = faceBasis(mean.normalize());
    const flip = fn.dot(mean) < 0;
    // 펴 놓은 옆면은 몸통의 축(axis)을 따라 한꺼번에 뒤집는다. 조각마다 따로 정하면 이어진 결이 끊긴다
    const way = upturn(flat ? axis : v, nm);
    const at = (p: Vector3, k: 0 | 1 | 2): Uv => {
      const [x, y] = flat?.[k] ?? [u.dot(p), v.dot(p)];
      return [x * way + off, y * way];
    };
    const list: [Vector3, Vector3, number, Uv][] = [[a, na, dist[0], at(a, 0)], [b, nb, dist[1], at(b, 1)], [c, nc, dist[2], at(c, 2)]];
    if (flip) list.push(list.splice(1, 1)[0]!);
    for (const [p, n, k, [x, y]] of list) this.vertex(p, n, paint, edge, m, nm, seed, x, y, k);
  }

  private readonly tmpP = new Vector3();
  private readonly tmpN = new Vector3();

  private vertex(p: Vector3, n: Vector3, paint: Paint, edge: number, m: Matrix4, nm: Matrix3, seed: number, u: number, v: number, dist: number): void {
    const q = this.tmpP.copy(p).applyMatrix4(m);
    const r = this.tmpN.copy(n).applyMatrix3(nm).normalize();
    this.heap.put(q.x, q.y, q.z, r.x, r.y, r.z, paint, edge, u, v, dist, seed);
  }
}
