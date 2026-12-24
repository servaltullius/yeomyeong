// 임무 전장의 모습. 규칙이 쓰는 표(field.ts)를 그대로 읽어 덩어리마다 눈 덮인 황동 도시의 옷을 입힌다.
// 딛고 설 수 있는 면은 표의 높이와 같게 두고, 벽면에서 나온 것과 들어간 것은 모두 1m 안쪽이다. 벽은 속이 꽉 차 있어 뚫려 보이지 않는다.
// 남쪽부터 황동 지붕의 공방이 모인 바깥 뜰, 높은 돌집과 다리가 선 버려진 거리, 넓고 엄숙한 의식의 뜰이다.
import { BufferGeometry, Mesh, Object3D, ShapeUtils, Vector2, Vector3, type Material } from 'three';
import { clamp, lerp, rng, smooth } from '../core/math';
import { AXIS, DOORS, OPENING, PLOTS, type Plot, type Skin } from '../game/field';
import type { Block } from '../game/terrain';
import { carve, weld } from '../geo/carve';
import { Heap, Sink, type Paint, type Vec3 } from '../geo/solid';
import { AK, DEG, Frame, RU } from '../mech/brass';
import { digging, quarried } from './quarry';
import { Quilt, sews, type Sewn } from './quilt';
import { RoofChart, type Chart } from './roofs';

type Random = () => number;
type Uv = readonly [number, number];

/** 정팔각이 되게 귀를 자르는 비율. */
const OCT = 1 - Math.SQRT1_2;
/** 큰 벽의 몸. 모서리와 버팀벽(RU.stone)보다 어두워 덩어리가 무겁게 읽힌다. */
const WALL: Paint = { color: 0x6e6a63, metal: 0, rough: 0.88 };
/** 닫힌 문의 잔불. 붉은 심장과 같은 빛이 거의 꺼져 간다. */
const EMBER: Paint = { ...AK.heart, color: 0x74160a, glow: 0.7 };
/** 재질이 테두리 무늬를 새기지 않는 자리까지의 거리. */
const PLAIN = 0.16;
/** 이보다 잘게 나누어 돌린 것은 둥근 것으로 본다. */
const ROUND = 14;
/** 바닥을 나누는 칸의 폭(m). 화면 밖의 칸은 그리지 않는다. */
const CELL = 40;
/** 벽에 붙는 조각이 벽면 뒤로 묻히는 깊이. 건물의 속은 이보다 조금 얕은 데서 시작한다. */
const BACK = 1;

/** 면에 파낸 넓은 홈. */
interface Panel {
  inset: number;
  depth: number;
  paint?: Paint;
}

interface Shape {
  /** 윗면의 x, z 배율. */
  top?: Uv;
  /** 윗면이 사방으로 안으로 드는 거리. */
  inset?: number;
  /** 윗면을 밀어낸 거리 x, z. */
  shift?: Uv;
  /** 네 귀를 잘라 낸 길이. */
  corner?: number;
  /** 윗면의 둘레를 깎은 너비. */
  bevel?: number;
  /** 부러져 기운 윗면. +x와 +z 끝이 내려앉은 높이다. 음수면 반대쪽이 내려앉는다. */
  slant?: Uv;
  panel?: Panel;
  /** 밑면의 가운데를 축으로 도는 각도(도, YXZ 순서). */
  rot?: Vec3;
  /** 밑면도 만든다. 허공에 뜬 조각이다. */
  under?: boolean;
  /** 뒷면(-z)이 벽에 묻혔다. */
  flush?: boolean;
}

/** 조각을 모으는 곳. 둥글고 매끈한 것은 Sink에 맡기고, 면만 있는 조각은 여기서 바로 만들어 삼각형을 아낀다. */
class Yard {
  readonly sink = new Sink();
  private readonly heap = new Heap();
  private readonly lots: { home: number; from: readonly [number, number]; to: readonly [number, number] }[] = [];
  private pieces = 0;

  /** 조각마다 다른 난수. */
  next(): number {
    const s = Math.sin(++this.pieces * 91.7 + 4.3) * 43758.5453;
    return s - Math.floor(s);
  }

  /** 볼록한 면 하나. 점은 겉에서 보아 시계 반대 방향이다. rim은 점마다 테두리까지의 거리, bent는 둥근 겉에서 점마다 보는 쪽과 무늬 자리, edge는 닳은 모서리인지. 무늬 자리는 세상 좌표라서 돌의 켜가 옆 조각과 이어진다. */
  facet(pts: readonly Vector3[], paint: Paint, seed: number, edge = 0, rim?: readonly number[], bent?: readonly { readonly look: Vector3; readonly uv: Uv }[]): void {
    const n = new Vector3().subVectors(pts[1]!, pts[0]!).cross(new Vector3().subVectors(pts[2]!, pts[0]!));
    if (n.lengthSq() < 1e-10) return;
    n.normalize();
    const u = Math.abs(n.y) > 0.92 ? new Vector3(1, 0, 0) : new Vector3(n.z, 0, -n.x).normalize();
    const v = new Vector3().crossVectors(n, u);
    for (let k = 1; k + 1 < pts.length; k++) for (const i of [0, k, k + 1]) {
      const p = pts[i]!;
      const round = bent?.[i];
      const to = round?.look ?? n;
      this.heap.put(p.x, p.y, p.z, to.x, to.y, to.z, paint, edge, round ? round.uv[0] : u.dot(p), round ? round.uv[1] : v.dot(p), rim ? rim[i]! : PLAIN, seed);
    }
  }

  /** 지금까지 놓은 점의 수. corners에 넘기면 그 뒤에 놓은 것만 돌려준다. */
  get size(): readonly [number, number] {
    return [this.sink.vertexCount, this.heap.size];
  }

  corners([sunk, flat]: readonly [number, number]): number[][] {
    return [this.sink.corners(sunk), this.heap.corners(flat)];
  }

  /** since 뒤에 놓은 것이 몇 번 건물의 것인지 적는다. 맞붙은 이웃과 섞이지 않고 한 채만 걷을 수 있다. */
  claim(home: number, since: readonly [number, number] = [0, 0]): this {
    this.lots.push({ home, from: since, to: this.size });
    return this;
  }

  toGeometry(): BufferGeometry {
    // 난수의 정수 부분이 건물의 번호다. 0이면 어느 건물의 것도 아니다
    const heaps = [this.sink.heap, this.heap] as const;
    for (const { home, from, to } of this.lots) for (const [k, heap] of heaps.entries()) heap.reseed(from[k]!, to[k]!, (seed) => home + Math.min(seed, 0.9999));
    return Heap.geometry(...heaps);
  }
}

/** 돌려 깎은 쇠의 짧은 마디는 닳은 모서리로 친다. */
const worn = (paint: Paint, p: Uv, q: Uv): number => (paint.metal > 0.5 && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.36 ? 1 : 0);

/** 한 자리. 벽에 붙는 것은 벽면이 z=0이고 겉이 +z다. */
class Spot extends Frame {
  constructor(readonly yard: Yard, at: Vec3, rot: Vec3 = [0, 0, 0]) { super(yard.sink, at, rot); }

  sub(at: Vec3, rot: Vec3 = [0, 0, 0]): Spot {
    return new Spot(this.yard, this.at(at), this.rot(rot));
  }

  private put([x, y, z]: Vec3): Vector3 {
    return new Vector3(...this.at([x, y, z]));
  }

  /** 각뿔대. at은 밑면의 가운데다. */
  slab([w, h, d]: Vec3, at: Vec3, paint: Paint, { top = [1, 1], inset = 0, shift = [0, 0], corner = 0, bevel = 0, slant = [0, 0], panel, rot, under = false, flush = false }: Shape = {}): this {
    const f = rot ? this.sub(at, rot) : this;
    const [ox, oy, oz] = rot ? [0, 0, 0] : at;
    const seed = this.yard.next();
    const [hx, hz] = [(w * top[0]) / 2 - inset, (d * top[1]) / 2 - inset];
    const ring = (t: number, trim = 0): Vector3[] => {
      const [x, z] = [lerp(w / 2, hx, t) - trim, lerp(d / 2, hz, t) - trim];
      const c = corner > 0 ? Math.max(corner * lerp(1, Math.min(hx / (w / 2), hz / (d / 2)), t) - trim * 0.58, 0.01) : 0;
      const list: Uv[] = corner === 0 ? [[-x, z], [x, z], [x, -z], [-x, -z]]
        : flush ? [[c - x, z], [x - c, z], [x, z - c], [x, -z], [-x, -z], [-x, z - c]]
        : [[c - x, z], [x - c, z], [x, z - c], [x, c - z], [x - c, -z], [c - x, -z], [-x, c - z], [-x, z - c]];
      return list.map(([px, pz]) => {
        const sunk = t < 1 ? 0 : [slant[0] * (px / x), slant[1] * (pz / z)].reduce((sum, v, i) => sum + (v + Math.abs(slant[i]!)) / 2, 0);
        return f.put([ox + px + shift[0] * t, oy + h * t - sunk, oz + pz + shift[1] * t]);
      });
    };
    const [low, high] = [ring(0), ring(bevel > 0 ? 1 - bevel / h : 1)];
    const roof = bevel > 0 ? ring(1, bevel) : high;
    const n = low.length;
    const behind = !flush ? -1 : corner > 0 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      if (k === behind) continue;
      const j = (k + 1) % n;
      const side = [low[k]!, low[j]!, high[j]!, high[k]!] as const;
      const main = corner === 0 || (flush ? k !== 1 && k !== 5 : k % 2 === 0);
      if (panel && main) this.carve(side, paint, panel, seed);
      else if (main) this.face(side, paint, seed);
      else this.yard.facet(side, paint, seed, corner < 0.6 ? 1 : 0);
      if (bevel > 0) this.yard.facet([high[k]!, high[j]!, roof[j]!, roof[k]!], paint, seed, 1);
    }
    this.yard.facet(roof, paint, seed);
    if (under) this.yard.facet([...low].reverse(), paint, seed);
    return this;
  }

  /** 네모난 면. 넓은 황동에는 테두리까지의 거리를 실어, 재질이 홈과 못과 새김 띠를 두르게 한다. */
  private face(side: readonly [Vector3, Vector3, Vector3, Vector3], paint: Paint, seed: number): void {
    const [a, b, , d] = side;
    const room = Math.min(a.distanceTo(b), a.distanceTo(d)) / 2;
    if (paint.metal < 0.5 || paint.glow || room < 0.7) return this.yard.facet(side, paint, seed);
    // 새김 띠는 테두리에서 3.5m 안까지 들어온다. 다 들어가지 못하는 판에는 홈과 못만 두른다
    const m = room > 3.7 ? 3.6 : Math.min(room * 0.96, 1.3);
    const hole = this.within(side, m);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      this.yard.facet([side[k]!, side[j]!, hole[j]!, hole[k]!], paint, seed, 0, [0, 0, m, m]);
    }
    this.yard.facet(hole, paint, seed, 0, [m, m, m, m]);
  }

  /** 네모를 by만큼 안으로 줄인다. */
  private within([a, b, c, d]: readonly [Vector3, Vector3, Vector3, Vector3], by: number): Vector3[] {
    const [s, t] = [by / a.distanceTo(b), by / a.distanceTo(d)];
    const on = (u: number, v: number): Vector3 => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);
    return [on(s, t), on(1 - s, t), on(1 - s, 1 - t), on(s, 1 - t)];
  }

  /** 네모난 면을 테두리만 남기고 파낸다. */
  private carve(side: readonly [Vector3, Vector3, Vector3, Vector3], paint: Paint, { inset, depth, paint: inner = RU.stoneDark }: Panel, seed: number): void {
    const [a, b, , d] = side;
    if (inset > 0.4 * Math.min(a.distanceTo(b), a.distanceTo(d))) return this.face(side, paint, seed);
    const hole = this.within(side, inset);
    const sunk = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(d, a)).normalize().multiplyScalar(-depth);
    const floor = hole.map((p) => p.clone().add(sunk));
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      this.yard.facet([side[k]!, side[j]!, hole[j]!, hole[k]!], paint, seed);
      this.yard.facet([hole[k]!, hole[j]!, floor[j]!, floor[k]!], inner, seed);
    }
    this.yard.facet(floor, inner, seed);
  }

  /** 외곽선을 z0에서 z1까지 뽑은 판. 오목해도 된다. 앞면의 둘레를 bevel만큼 깎고, both면 뒤도 덮는다. */
  cut(outline: readonly Uv[], [z0, z1]: Uv, paint: Paint, bevel = 0, both = false): this {
    let line = outline.map(([x, y]) => new Vector2(x, y));
    if (ShapeUtils.area(line) < 0) line = line.reverse();
    const n = line.length;
    const seed = this.yard.next();
    const out = line.map((a, k) => { const b = line[(k + 1) % n]!; return new Vector2(b.y - a.y, a.x - b.x).normalize(); });
    const inner = line.map((p, k) => {
      const [n0, n1] = [out[(k + n - 1) % n]!, out[k]!];
      const mid = n0.clone().add(n1).normalize();
      return p.clone().addScaledVector(mid, -bevel / Math.max(mid.dot(n1), 0.4));
    });
    for (const tri of ShapeUtils.triangulateShape(inner, []) as [number, number, number][]) {
      const cw = ShapeUtils.area(tri.map((i) => inner[i]!)) < 0;
      const order = cw ? [...tri].reverse() : tri;
      this.yard.facet(order.map((i) => this.put([inner[i]!.x, inner[i]!.y, z1])), paint, seed);
      if (both) this.yard.facet([...order].reverse().map((i) => this.put([line[i]!.x, line[i]!.y, z0])), paint, seed);
    }
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      const [a, b, c, d] = [line[k]!, line[j]!, inner[j]!, inner[k]!];
      this.yard.facet([this.put([a.x, a.y, z0]), this.put([b.x, b.y, z0]), this.put([b.x, b.y, z1 - bevel]), this.put([a.x, a.y, z1 - bevel])], paint, seed);
      if (bevel > 0) this.yard.facet([this.put([a.x, a.y, z1 - bevel]), this.put([b.x, b.y, z1 - bevel]), this.put([c.x, c.y, z1]), this.put([d.x, d.y, z1])], paint, seed, 1);
    }
    return this;
  }

  /** 옆모습 [반지름, z]를 +z축 둘레로 돌린다. 각도는 위(+y)에서 +x 쪽으로 잰 도. 겉이 바깥을 보게 뒤에서 앞, 앞에서 안쪽 차례로 적는다. 짧은 마디는 닳은 모서리로 친다. */
  spin([x, y, z]: Vec3, side: readonly Uv[], paint: Paint, { n = 32, from = 0, to = 360, caps = false }: { n?: number; from?: number; to?: number; caps?: boolean } = {}): this {
    const seed = this.yard.next();
    const on = ([r, up]: Uv, i: number): Vector3 => { const a = lerp(from, to, i / n) * DEG; return this.put([x + Math.sin(a) * r, y + Math.cos(a) * r, z + up]); };
    if (n >= ROUND) this.turned([x, y, z], side, paint, seed, n, from, to);
    else for (let k = 0; k + 1 < side.length; k++) {
      const [p, q] = [side[k]!, side[k + 1]!];
      const edge = worn(paint, p, q);
      for (let i = 0; i < n; i++) {
        const quad = p[0] === 0 ? [on(p, i), on(q, i), on(q, i + 1)] : q[0] === 0 ? [on(p, i), on(q, i), on(p, i + 1)] : [on(p, i), on(q, i), on(q, i + 1), on(p, i + 1)];
        this.yard.facet(quad, paint, seed, edge);
      }
    }
    if (caps) {
      this.yard.facet(side.map((p) => on(p, 0)).reverse(), paint, seed);
      this.yard.facet(side.map((p) => on(p, n)), paint, seed);
    }
    return this;
  }

  /** 잘게 나누어 돌린 둥근 것. 모로 깎은 것과 달리 빛과 결이 면마다 끊기지 않고 한 바퀴를 돈다. */
  private turned([x, y, z]: Vec3, side: readonly Uv[], paint: Paint, seed: number, n: number, from: number, to: number): void {
    const hub = this.put([x, y, z]);
    const axis = this.put([x, y, z + 1]).sub(hub);
    const level = Math.abs(axis.y) < 0.5;
    const across = level ? new Vector3(axis.z, 0, -axis.x).normalize() : new Vector3(1, 0, 0);
    const up = new Vector3().crossVectors(axis, across);
    const wide = Math.max(...side.map((p) => p[0]));
    const turn = (i: number): number => lerp(from, to, i / n) * DEG;
    const on = (r: number, rise: number, a: number): Vector3 => this.put([x + Math.sin(a) * r, y + Math.cos(a) * r, z + rise]);
    // 마디마다 보는 쪽. 완만하게 꺾인 데는 이웃과 섞어 볼록하게 보이고, 날카로운 모서리는 그대로 둔다
    const looks = side.slice(1).map((q, k): Uv => { const p = side[k]!; const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / len, (p[0] - q[0]) / len]; });
    const blend = (k: number, near: number): Uv => { const [s, t] = [looks[k]!, looks[near]]; return t && s[0] * t[0] + s[1] * t[1] > 0.8 ? [s[0] + t[0], s[1] + t[1]] : s; };
    for (let k = 0; k + 1 < side.length; k++) {
      const [p, q] = [side[k]!, side[k + 1]!];
      const edge = worn(paint, p, q);
      const ends = [[p, blend(k, k - 1)], [q, blend(k, k + 1)]] as const;
      // 앞을 보는 마디는 앞에서 비추고, 옆을 보는 마디는 펴서 두른다. 누운 통의 옆구리는 양쪽 모두 아래로 흐르게 한다
      const front = looks[k]![1] > 0.5;
      const lay = (at: Vector3, rise: number, a: number): Uv => {
        if (front) return [across.dot(at), up.dot(at)];
        const half = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        return level ? [rise + across.dot(hub), wide * (Math.PI - half) + hub.y] : [a * wide + across.dot(hub), axis.y * rise + hub.y];
      };
      for (let i = 0; i < n; i++) {
        const ring = p[0] === 0 ? [[0, i], [1, i], [1, i + 1]] as const : q[0] === 0 ? [[0, i], [1, i], [0, i + 1]] as const : [[0, i], [1, i], [1, i + 1], [0, i + 1]] as const;
        const corners = ring.map(([end, j]) => { const [[r, rise], [out, fore]] = ends[end]; const a = turn(j); const at = on(r, rise, a); return { at, look: on(out, fore, a).sub(hub).normalize(), uv: lay(at, rise, a) }; });
        this.yard.facet(corners.map((c) => c.at), paint, seed, edge, undefined, corners);
      }
    }
  }

  /** 벽에 붙은 둥근 테. z0에서 z1까지 솟는다. */
  hoop(at: Vec3, r0: number, r1: number, [z0, z1]: Uv, paint: Paint, more: { n?: number; from?: number; to?: number; caps?: boolean } = {}): this {
    const b = Math.min(0.22, (r1 - r0) * 0.25, (z1 - z0) * 0.5);
    return this.spin(at, [[r1, z0], [r1, z1 - b], [r1 - b, z1], [r0 + b, z1], [r0, z1 - b], [r0, z0]], paint, more);
  }

  /** 벽에 붙은 둥근 판. */
  disc(at: Vec3, r: number, [z0, z1]: Uv, paint: Paint, n = 24): this {
    const b = Math.min(0.2, r * 0.2, (z1 - z0) * 0.5);
    return this.spin(at, [[r, z0], [r, z1 - b], [r - b, z1], [0, z1]], paint, { n });
  }
}

/** 세 번 내민 처마. 맨 위의 높이를 돌려준다. */
function crown(f: Spot, w: number, d: number, [x, y, z]: Vec3, out: number, h: number, corner = 0, trim: Paint = RU.stone): number {
  for (const [i, k] of [0.4, 0.72, 1].entries()) {
    const o = out * k;
    f.slab([w + o * 2, h / 3, d + o * 2], [x, y + (h * i) / 3, z], i === 1 ? trim : RU.stone, { corner: corner > 0 ? corner + o * 0.6 : 0, under: true });
  }
  return y + h;
}

/** 두 점을 잇는 각재. */
function rod(f: Spot, a: Vec3, b: Vec3, w: number, paint: Paint): void {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  f.slab([w, len, w], a, paint, { rot: [Math.acos(clamp(d[1] / len, -1, 1)) / DEG, Math.atan2(d[0], d[2]) / DEG, 0] });
}

/** 난간. 사람 키를 알려 주는 눈금이다. */
function rail(f: Spot, a: Vec3, b: Vec3, step = 3): void {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
  const on = (t: number, up: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + up, lerp(a[2], b[2], t)];
  for (let i = 0; i <= n; i++) rod(f, on(i / n, 0), on(i / n, 1.15), 0.18, RU.bronze);
  rod(f, on(0, 1.1), on(1, 1.1), 0.16, RU.brass);
  rod(f, on(0, 0.6), on(1, 0.6), 0.1, RU.bronze);
}

/** 사람이 드나드는 문. 문짝이 1.3 x 2.4미터다. */
function door(f: Spot, [x, y, z]: Vec3, lit = true): void {
  f.slab([2.8, 3.5, 0.5], [x, y, z + 0.05], RU.stoneDark, { inset: 0.12, flush: true });
  f.slab([3.4, 0.4, 0.9], [x, y + 3.3, z + 0.2], RU.stone, { flush: true, under: true });
  f.slab([1.3, 2.4, 0.3], [x, y, z + 0.3], RU.brass, { flush: true, bevel: 0.08 });
  if (lit) f.slab([0.6, 0.3, 0.3], [x, y + 2.75, z + 0.35], RU.lamp, { flush: true });
}

/** 세로로 긴 창. 대개 어둡고 드물게 불이 남아 있다. */
function slit(f: Spot, [x, y, z]: Vec3, w: number, h: number, lit: boolean): void {
  f.slab([w * 1.9, h * 0.08, 0.7], [x, y + h, z + 0.1], RU.stone, { flush: true, under: true });
  f.slab([w * 1.5, h * 0.06, 0.6], [x, y - h * 0.06, z + 0.05], RU.stone, { flush: true });
  f.slab([w, h, 0.3], [x, y, z - 0.05], lit ? RU.window : RU.dark, { flush: true });
  if (lit) grate(f, [x, y, z + 0.1], w, h, 1);
}

/** 불빛 앞에 세로로 선 쇠창살. 넓은 불빛을 가늘고 긴 줄로 나눈다. */
function grate(f: Spot, [x, y, z]: Vec3, w: number, h: number, posts: number): void {
  for (let i = 1; i <= posts; i++) f.slab([Math.min(0.34, (w / (posts + 1)) * 0.5), h, 0.3], [x - w / 2 + (w * i) / (posts + 1), y, z], RU.iron, { flush: true });
}

/** 계단진 돋을새김. 층마다 좁아지는 네모 셋이고 꼭대기에 황동을 얹는다. 벽과 다리와 옥상의 윤곽을 끊는다. at은 밑면의 가운데다. */
function crest(f: Spot, [x, y, z]: Vec3, [w, h, d]: Vec3, cap: Paint = RU.brass): void {
  for (const [k, from, tall] of [[1, 0, 0.34], [0.68, 0.34, 0.32], [0.36, 0.66, 0.34]] as const) f.slab([w * k, h * tall, d * lerp(0.8, 1, k)], [x, y + h * from, z], k < 0.5 ? cap : RU.stone, { inset: 0.08, under: true });
}

/** 계단처럼 깎은 네모 돋을새김. 가운데로 갈수록 솟는다. at은 가운데이고 벽면이 z다. */
function ziggurat(f: Spot, [x, y, z]: Vec3, w: number, h: number, paints: readonly Paint[], step: number, rise: number): void {
  for (const [i, paint] of paints.entries()) {
    const [pw, ph] = [w - step * 2 * i, h - step * 2 * i];
    f.slab([pw, ph, 0.5 + rise * (i + 1)], [x, y - ph / 2, z + (rise * (i + 1) - 0.5) / 2], paint, { flush: true, corner: Math.min(pw, ph) * 0.1, under: true });
  }
}

/** 큰 톱니 고리의 양옆에 계단처럼 쌓은 돌 어깨. 벽면 밖에 붙어 솟으므로 걸을 수 있는 윗면을 막지 않는다. steps는 층마다 [안쪽 끝, 바깥 끝]이다. */
function shoulders(f: Spot, y: number, tall: number, steps: readonly Uv[], paints: readonly [Paint, Paint]): void {
  for (const [i, [a, b]] of steps.entries()) for (const k of [-1, 1]) f.slab([b - a, tall, 1], [(k * (a + b)) / 2, y + i * tall, 0.1], paints[i % 2]!, { inset: 0.08, under: true });
}

/** 벽의 겉 한 조각. 벽면 뒤에서 out까지의 두께를 가진다. */
function skin(f: Spot, x0: number, x1: number, y0: number, y1: number, out: number, paint: Paint, more: Shape = {}): void {
  f.slab([x1 - x0, y1 - y0, BACK + out], [(x0 + x1) / 2, y0, (out - BACK) / 2], paint, { flush: true, ...more });
}

/** 위로 갈수록 물러나는 버팀벽. 끝을 황동으로 씌운다. */
function fin(f: Spot, x: number, y: number, w: number, h: number, out: number, cap: Paint = RU.stone): void {
  for (const [k, from, tall] of [[1, 0, 0.46], [0.78, 0.46, 0.3], [0.56, 0.76, 0.18]] as const) {
    skin(f, x - (w * k) / 2, x + (w * k) / 2, y + h * from, y + h * (from + tall), out * k, RU.stone, { corner: w * 0.1 });
    skin(f, x - (w * k) / 2 - 0.25, x + (w * k) / 2 + 0.25, y + h * (from + tall) - 0.5, y + h * (from + tall), Math.min(out * k + 0.2, 0.98), k === 0.78 ? cap : RU.stone, { under: true });
  }
  skin(f, x - w * 0.24, x + w * 0.24, y + h * 0.94, y + h, out * 0.4, cap, { top: [0.4, 0.8] });
}

/** 꺾이며 이어지는 돋을새김 띠. w 너비 안에서 n번 되풀이한다. */
function meander(f: Spot, w: number, h: number, [x, y, z]: Vec3, n: number, paint: Paint, line: number, out: number): void {
  const cell = w / n;
  const bar = (u: number, v: number, bw: number, bh: number): void => void f.slab([bw, bh, out * 2], [u, v - bh / 2, z], paint, { flush: true, under: true });
  for (let i = 0; i < n; i++) {
    const u = x - w / 2 + cell * i;
    const at = (t: number): number => y + h * (i % 2 === 1 ? 1 - t : t);
    bar(u + cell * 0.12, at(0.5), line, h);
    bar(u + cell * 0.46, at(1), cell * 0.68 + line, line);
    bar(u + cell * 0.8, at(0.62), line, h * 0.76);
    bar(u + cell * 0.63, at(0.24), cell * 0.34 + line, line);
    bar(u + cell * 0.46, at(0.42), line, h * 0.36 + line);
    if (i + 1 < n) bar(u + cell, at(1), cell * 0.4, line);
  }
}

/** 톱니바퀴. 바퀴살 사이가 검은 판으로 막힌 두꺼운 것이다. 축이 +z이고 at이 두께의 가운데다. gone은 부러진 이의 번호. */
function cog(f: Spot, at: Vec3, r: number, thick: number, teeth: number, turn = 0, gone: readonly number[] = []): void {
  const g = f.sub(at, [0, 0, turn]);
  const [t, n] = [thick / 2, clamp(Math.round(r * 5), 20, 44)];
  g.hoop([0, 0, 0], r * 0.72, r, [-t, t], RU.bronze, { n });
  g.hoop([0, 0, 0], r * 0.79, r * 0.92, [t * 0.8, t * 1.3], RU.brass, { n });
  g.disc([0, 0, 0], r * 0.74, [-t, -t * 0.2], RU.iron, n);
  g.spin([0, 0, 0], [[r * 0.34, -t * 0.4], [r * 0.34, t * 1.1], [r * 0.24, t * 1.3], [r * 0.24, t * 1.6], [r * 0.12, t * 1.6], [r * 0.12, t * 1.9], [0, t * 1.9]], RU.brass, { n: 8 });
  const wide = ((Math.PI * 2 * r) / teeth) * 0.54;
  for (let i = 0; i < teeth; i++) if (!gone.includes(i)) g.sub([0, 0, 0], [0, 0, (-360 * i) / teeth]).slab([wide, wide * 1.2, thick * 0.94], [0, r * 0.98, 0], RU.brass, { top: [0.6, 0.9], bevel: wide * 0.1 });
  for (let i = 0; i < 6; i++) g.sub([0, 0, 0], [0, 0, i * 60 + 30]).slab([r * 0.2, r * 0.44, thick * 0.86], [0, r * 0.31, 0], RU.bronze, { top: [0.76, 1] });
}

/** 꺾이는 자리를 둥글린 굵은 관. every미터마다 이음테가 끼워진다. */
function main(f: Spot, points: readonly Vec3[], r: number, every = 9, paint: Paint = RU.bronze): void {
  const path: Vec3[] = [points[0]!];
  for (let i = 1; i < points.length; i++) {
    const [a, b, c] = [points[i - 1]!, points[i]!, points[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const d: Vec3 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len];
    const n = Math.max(1, Math.round(len / every));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * len;
      f.lathe([a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], [[r, -r * 0.4], [r * 1.34, -r * 0.34], [r * 1.34, r * 0.34], [r, r * 0.4]], RU.brass, { rot: [Math.acos(clamp(d[1], -1, 1)) / DEG, Math.atan2(d[0], d[2]) / DEG, 0], seg: 10 });
    }
    if (!c) { path.push(b); continue; }
    const next = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const bend = Math.min(r * 2.6, len * 0.45, next * 0.45);
    for (const t of [0, 0.33, 0.67, 1]) {
      const mix = (k: 0 | 1 | 2): number => (1 - t) ** 2 * (b[k] - d[k] * bend) + 2 * t * (1 - t) * b[k] + t * t * (b[k] + ((c[k] - b[k]) / next) * bend);
      path.push([mix(0), mix(1), mix(2)]);
    }
  }
  f.tube(path, r, paint, { steps: path.length - 1, seg: 9 });
}

/** 소리관 하나. 밑에 바람이 새던 입이 있다. */
function reed(f: Spot, at: Vec3, r: number, h: number, paint: Paint = RU.brass): void {
  f.lathe(at, [[r * 0.5, 0], [r, r * 2], [r, h - r * 0.9], [r * 1.22, h - r * 0.7], [r * 1.22, h], [r * 0.84, h], [r * 0.84, h - r * 1.4], [0, h - r * 1.4]], paint, { seg: 10, paints: { 5: RU.dark, 6: RU.dark } });
  f.slab([r * 1.1, r * 1.3, r * 0.4], [at[0], at[1] + r * 2.7, at[2] + r * 0.86], RU.dark, { flush: true });
  f.slab([r * 1.5, r * 0.36, r * 0.9], [at[0], at[1] + r * 4, at[2] + r * 0.8], RU.bronze, { flush: true, under: true });
}

/** 줄지어 선 소리관. 높이가 0이면 관이 빠진 자리다. */
function organ(f: Spot, [x, y, z]: Vec3, step: number, r: number, heights: readonly number[]): void {
  const n = heights.length;
  heights.forEach((h, i) => { if (h > 0) reed(f, [x + (i - (n - 1) / 2) * step, y, z], r, h, i % 3 === 1 ? RU.bronze : RU.brass); });
  const least = Math.min(...heights.filter((h) => h > 0));
  for (const t of [0.44, 0.86]) f.slab([(n - 1) * step + r * 2.6, r * 0.6, r * 2.5], [x, y + least * t, z], RU.bronze, { under: true });
}

/** 종처럼 배부른 황동 지붕. 어깨에서 한 번 물러나 바늘처럼 솟는다. r은 가장 넓은 데의 반지름. */
function bell(f: Spot, [x, y, z]: Vec3, r: number): void {
  const ring = (w: number, h: number, at: number, paint: Paint, inset = 0, bevel = 0): void => void f.slab([r * w, r * h, r * w], [x, y + r * at, z], paint, { corner: r * w * OCT, inset: r * inset, bevel: r * bevel, under: true });
  ring(1.76, 0.14, -0.06, RU.bronze);
  for (const [r0, y0, r1, y1, paint] of [[0.78, 0.06, 1, 0.24, RU.brass], [1, 0.24, 1, 0.44, RU.bronze], [1, 0.44, 0.86, 0.78, RU.brass], [0.86, 0.78, 0.6, 1.04, RU.brass], [0.6, 1.04, 0.34, 1.18, RU.brass]] as const) f.slab([r0 * 2 * r, (y1 - y0) * r, r0 * 2 * r], [x, y + y0 * r, z], paint, { corner: r0 * 2 * r * OCT, top: [r1 / r0, r1 / r0] });
  for (let i = 0; i < 8; i++) f.sub([x, y, z], [0, i * 45 + 22.5, 0]).slab([r * 0.14, r * 0.62, r * 0.18], [0, r * 0.12, r * 1.06], RU.bronze, { top: [0.6, 0.6], shift: [0, -r * 0.04] });
  ring(0.86, 0.12, 1.12, RU.bronze);
  ring(0.5, 0.3, 1.24, RU.brass, 0.04);
  ring(0.62, 0.08, 1.54, RU.bronze);
  ring(0.32, 1.3, 1.62, RU.brass, 0.14);
}

/** 등불. 여덟 살 안에 호박색 불이 들어 있고 종 지붕을 썼다. */
function lantern(f: Spot, [x, y, z]: Vec3, r: number, lit = true): void {
  f.slab([r * 2.7, r * 0.34, r * 2.7], [x, y, z], RU.bronze, { corner: r * 2.7 * OCT, under: true });
  f.slab([r * 1.5, r * 1.64, r * 1.5], [x, y + r * 0.34, z], lit ? RU.lamp : RU.dark, { corner: r * 1.5 * OCT });
  for (let i = 0; i < 8; i++) f.sub([x, y, z], [0, i * 45 + 22.5, 0]).slab([r * 0.24, r * 1.6, r * 0.34], [0, r * 0.32, r], RU.brass);
  bell(f, [x, y + r * 1.96, z], r * 1.24);
}

/** 작은 첨탑. 네모 받침 위의 뾰족한 황동이다. */
function spire(f: Spot, [x, y, z]: Vec3, w: number, h: number): void {
  f.slab([w, h * 0.2, w], [x, y, z], RU.stone, { inset: w * 0.04 });
  f.slab([w * 1.2, h * 0.06, w * 1.2], [x, y + h * 0.2, z], RU.bronze, { under: true });
  f.slab([w * 0.74, h * 0.16, w * 0.74], [x, y + h * 0.26, z], RU.brass, { corner: w * 0.74 * OCT });
  f.slab([w * 0.9, h * 0.05, w * 0.9], [x, y + h * 0.42, z], RU.bronze, { corner: w * 0.9 * OCT, under: true });
  f.slab([w * 0.56, h * 0.53, w * 0.56], [x, y + h * 0.47, z], RU.brass, { corner: w * 0.56 * OCT, top: [0.08, 0.08] });
}

/** 겹겹이 틀을 두른 거인의 황동 문. 벽에 새긴 것이라 열리지 않는다. 문짝 안에 사람의 문이 따로 있다. */
function portal(f: Spot, x: number, w: number, h: number, small = true): void {
  for (const [k, tall, out, paint] of [[1.62, 1.2, 0.95, RU.stone], [1.4, 1.13, 0.6, RU.stoneDark], [1.2, 1.06, 0.3, RU.stone]] as const) {
    // 문 자리를 비운 틀. 위로 갈수록 조금 좁아진다
    const [a, b, c, d] = [(w * k) / 2, (w * k * 0.86) / 2, (w * (k - 0.22)) / 2, (w * (k - 0.22) * 0.86) / 2];
    f.sub([x, 0, 0]).cut([[-a, 0], [-c, 0], [-d, h * (tall - 0.09)], [d, h * (tall - 0.09)], [c, 0], [a, 0], [b, h * tall], [-b, h * tall]], [-BACK, out], paint, 0.12);
  }
  const g = f.sub([x, 0, 0]);
  g.slab([w * 1.04, h, 1], [0, 0, -0.6], RU.dark, { top: [0.88, 1], flush: true });
  for (const k of [-1, 1]) {
    g.slab([w * 0.47, h * 0.97, 0.7], [k * w * 0.245, 0, -0.1], RU.bronze, { top: [0.86, 1], shift: [-k * w * 0.032, 0], bevel: 0.1, flush: true });
    g.slab([w * 0.05, h * 0.9, 0.5], [k * w * 0.42, h * 0.02, 0.2], RU.brass, { shift: [-k * w * 0.05, 0], flush: true });
  }
  const mid: Vec3 = [0, h * 0.56, 0];
  g.hoop(mid, w * 0.3, w * 0.36, [0, 0.62], RU.brass, { n: 28 });
  g.hoop(mid, w * 0.17, w * 0.22, [0, 0.56], RU.brass, { n: 24 });
  g.disc(mid, w * 0.1, [0, 0.8], RU.brass, 8);
  for (let i = 0; i < 8; i++) g.sub(mid, [0, 0, i * 45 + 22.5]).slab([w * 0.045, w * 0.1, 0.7], [0, w * 0.21, 0.2], RU.bronze, { flush: true });
  g.slab([w * 0.9, h * 0.035, 0.6], [0, h * 0.14, 0.2], RU.brass, { flush: true, under: true });
  if (small) door(g, [w * 0.25, 0, 0.35]);
}

/** 굴러떨어진 돌. */
function rock(f: Spot, [x, y, z]: Vec3, size: number, rnd: Random): void {
  const side = (): number => size * (0.6 + rnd() * 0.7);
  f.slab([side(), side() * 0.8, side()], [x, y - size * 0.15, z], rnd() < 0.35 ? RU.stoneDark : WALL, { rot: [(rnd() - 0.5) * 50, rnd() * 360, (rnd() - 0.5) * 50], top: [0.6 + rnd() * 0.4, 0.6 + rnd() * 0.4], corner: size * 0.14, slant: [size * rnd() * 0.3, size * rnd() * 0.3] });
}

/** 무너진 자리에 쌓인 돌무더기. 큰 돌은 적고 잔돌은 많다. */
function scree(f: Spot, [x, y, z]: Vec3, wide: number, deep: number, n: number, most: number, rnd: Random): void {
  for (let i = 0; i < n; i++) {
    const [u, v] = [rnd() + rnd() - 1, rnd() + rnd() - 1];
    rock(f, [x + u * wide, y + most * 0.4 * Math.max(0, 1 - Math.hypot(u, v) * 1.6) * rnd(), z + v * deep], most * (0.14 + 0.86 * rnd() ** 3), rnd);
  }
}

/** 넘어져 토막 난 기둥. dir은 넘어진 쪽(도)이다. */
function fallen(f: Spot, [x, y, z]: Vec3, dir: number, w: number, lengths: readonly number[], rnd: Random): void {
  let run = 0;
  for (const [i, len] of lengths.entries()) {
    const off = (rnd() - 0.5) * w * 0.5;
    const [sin, cos] = [Math.sin(dir * DEG), Math.cos(dir * DEG)];
    const g = f.sub([x + sin * run + cos * off, y + w * 0.38, z + cos * run - sin * off], [90 + (rnd() - 0.5) * 7, dir + (rnd() - 0.5) * 14, 0]);
    g.slab([w, len, w], [0, 0, 0], WALL, { corner: w * OCT, slant: [w * 0.3 * (rnd() - 0.5), w * 0.3 * (rnd() - 0.5)], under: true });
    if (i === 0) g.slab([w * 1.34, w * 0.36, w * 1.34], [0, -w * 0.3, 0], RU.stone, { corner: w * 1.34 * OCT, under: true });
    else if (i % 2 === 0) g.slab([w * 1.12, w * 0.2, w * 1.12], [0, len * 0.6, 0], RU.bronze, { corner: w * 1.12 * OCT, under: true });
    run += len + w * (0.2 + rnd() * 0.5);
  }
}

/** 벽 한 면의 옷감. */
interface Coat {
  body: Paint;
  /** 띠와 덮개. */
  trim: Paint;
  /** 불이 남은 창의 비율. */
  lit: number;
  rnd: Random;
}
/** 벽 한 면. 귀퉁이 기둥 사이의 너비 w와 처마 밑까지의 높이 h를 채운다. */
type Facade = (g: Spot, w: number, h: number, c: Coat) => void;

/** 민 벽. 아무도 보지 않는 면이다. */
const plain: Facade = (g, w, h, c) => skin(g, -w / 2, w / 2, 0, h, 0, c.body);

/** 꺾인 홍예의 선. 왼쪽 아래에서 오른쪽 아래로 간다. */
const vault = (span: number, rise: number, grow = 0): Uv[] => ([[-0.5, 0], [-0.5, 0.58], [-0.42, 0.82], [-0.2, 1], [0.2, 1], [0.42, 0.82], [0.5, 0.58], [0.5, 0]] as const).map(([u, v]): Uv => [u * (span + grow * 2), v * rise + (v > 0 ? grow : 0)]);

/** 홍예를 도려낸 벽과 그 둘레의 쐐기돌. 홍예 안은 벽면보다 1m 가까이 깊다. */
function arched(g: Spot, w: number, h: number, span: number, rise: number, c: Coat): void {
  const hole = vault(span, rise);
  g.cut([[-w / 2, 0], ...hole, [w / 2, 0], [w / 2, h], [-w / 2, h]], [-BACK, 0], c.body, 0.15);
  g.cut([...hole, ...vault(span, rise, 1.5).reverse()], [-0.2, 0.55], RU.stone, 0.2);
  if (h - rise > 5) meander(g, w * 0.86, Math.min(2.2, (h - rise) * 0.24), [0, h - Math.min(2.4, (h - rise) * 0.3), 0], Math.round(w / 4.4), c.trim, 0.34, 0.3);
  g.slab([span * 0.16, 3.4, 1.9], [0, rise - 0.5, -0.05], c.trim, { top: [1.35, 1], flush: true, bevel: 0.15, under: true });
  for (const k of [-1, 1]) g.slab([2.2, 0.8, 1.6], [k * (span / 2 + 0.75), rise * 0.56, 0], c.trim, { flush: true, under: true });
}

/** 기둥집: 밑동에서 처마까지 뻗은 기둥 사이가 두 토막의 긴 홈이고, 홈마다 가는 창 한 줄이 박혔다. */
const piers: Facade = (g, w, h, c) => {
  const n = Math.max(2, Math.round(w / 6.4));
  const [bay, foot] = [w / n, clamp(h * 0.24, 5.5, 9)];
  skin(g, -w / 2, w / 2, 0, foot, 0, c.body);
  g.slab([w, 0.9, 1.9], [0, foot - 0.45, 0], c.trim, { flush: true, under: true });
  const entry = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5) - w / 2;
    if (i === entry) { door(g, [x, 1.2, 0]); g.slab([3.4, 0.6, 1.9], [x, 0.7, 0], RU.stone, { flush: true }); }
    else skin(g, x - bay * 0.3, x + bay * 0.3, 1.2, foot - 1.4, 0.3, RU.stone, { panel: { inset: 0.5, depth: 0.5 } });
  }
  const waist = foot + (h - foot) * 0.6;
  for (let i = 0; i <= n; i++) {
    const x = clamp(bay * i - w / 2, 0.4 - w / 2, w / 2 - 0.4);
    skin(g, x - 1.15, x + 1.15, foot, waist, 0.75, RU.stone, { corner: 0.35, top: [0.9, 1] });
    skin(g, x - 0.75, x + 0.75, waist, h, 0.4, RU.stone, { corner: 0.25 });
    g.slab([2.7, 0.9, 1.95], [x, waist - 0.6, 0], c.trim, { flush: true, under: true });
  }
  for (let i = 0; i < n; i++) for (const [y0, y1] of [[foot, waist], [waist, h]] as const) {
    const [x, tall] = [bay * (i + 0.5) - w / 2, y1 - y0];
    skin(g, x - bay / 2, x + bay / 2, y0, y1, -0.6, RU.stoneDark);
    skin(g, x - bay / 2, x + bay / 2, y1 - tall * 0.13, y1, -0.1, c.body, { under: true });
    skin(g, x - bay / 2, x + bay / 2, y0, y0 + tall * 0.11, -0.2, c.body);
    slit(g, [x, y0 + tall * 0.2, -0.65], bay * 0.17, tall * 0.54, c.rnd() < c.lit);
  }
};

/** 홍예집: 큰 홍예 하나가 벽을 차지한다. fill이 그 안을 채운다. */
const archway = (fill: (g: Spot, span: number, rise: number, c: Coat) => void, wide = 0.5): Facade => (g, w, h, c) => {
  const span = clamp(w * wide, 8, 20);
  const rise = Math.min(h * 0.76, span * 1.9);
  arched(g, w, h, span, rise, c);
  fill(g, span, rise, c);
  const rest = (w - span) / 2 - 1.5;
  for (const k of [-1, 1]) {
    const x = k * (span / 2 + 1.5 + rest / 2);
    const rows = Math.max(1, Math.floor(h / 10));
    for (let j = 0; j < rows; j++) if (rest > 3) slit(g, [x, 4.5 + (j * (h - 8)) / rows, 0], 1.15, Math.min(5, (h / rows) * 0.52), c.rnd() < c.lit);
  }
};

/** 홍예 안의 거인의 문. */
const withGate = (g: Spot, span: number, rise: number): void => {
  const f = g.sub([0, 0, -0.95]);
  portal(f, 0, span * 0.5, rise * 0.56);
  g.slab([span, 0.9, 1.2], [0, rise * 0.72, -0.4], RU.stone, { flush: true, under: true });
  for (const u of [-0.24, 0, 0.24]) g.slab([span * 0.1, rise * 0.16, 0.3], [u * span, rise * 0.78, -0.85], u === 0 ? RU.window : RU.dark, { flush: true });
  grate(g, [0, rise * 0.78, -0.65], span * 0.1, rise * 0.16, 2);
};
/** 홍예 안에서 멈춘 톱니바퀴 둘. */
const withCogs = (g: Spot, span: number, rise: number): void => {
  const r = span * 0.4;
  cog(g, [-span * 0.05, r * 0.82, -0.2], r, 1, 18, 6, [4, 5]);
  cog(g, [span * 0.2, r * 2.18, -0.35], r * 0.5, 0.9, 11, 12);
  for (const u of [-0.36, -0.28]) g.lathe([u * span, 0, -0.6], [[0.4, 0], [0.4, rise * 0.8]], RU.bronze, { seg: 8 });
};
/** 홍예 안에 늘어선 소리관. 뒤에서 불빛이 샌다. */
const withPipes = (g: Spot, span: number, rise: number, c: Coat): void => {
  const n = Math.max(5, Math.floor(span / 1.9) | 1);
  g.slab([span, rise * 0.14, 1.6], [0, 0, -0.2], RU.stone, { flush: true });
  g.slab([span * 0.96, 0.7, 1.9], [0, rise * 0.14, -0.1], c.trim, { flush: true });
  g.slab([span * 0.7, rise * 0.05, 0.2], [0, rise * 0.2, -0.88], RU.window, { flush: true });
  organ(g, [0, rise * 0.14 + 0.7, -0.15], (span * 0.9) / n, Math.min(0.72, span / n / 2.5), Array.from({ length: n }, (_, i) => rise * (0.62 - Math.abs(i - (n - 1) / 2) * (0.34 / n) - (c.rnd() < 0.14 ? 0.3 : 0))));
};
/** 홍예 안의 천구의. 크고 작은 테가 엇갈려 멈췄다. */
const withRings = (g: Spot, span: number, rise: number): void => {
  const r = span * 0.42;
  const mid: Vec3 = [0, rise * 0.55, -0.5];
  g.hoop(mid, r * 0.9, r, [0, 0.9], RU.brass, { n: 40 });
  g.hoop(mid, r * 0.6, r * 0.68, [0, 0.7], RU.bronze, { n: 32 });
  g.hoop([r * 0.12, mid[1] - r * 0.12, -0.5], r * 0.32, r * 0.39, [0, 0.95], RU.brass, { n: 24 });
  g.disc(mid, r * 0.14, [0, 1.1], RU.lamp, 8);
  for (const [a, k, s] of [[40, 0.95, 0.13], [165, 0.64, 0.1], [285, 0.95, 0.09]] as const) g.disc([Math.sin(a * DEG) * r * k, mid[1] + Math.cos(a * DEG) * r * k, -0.5], r * s, [0, 1.3], RU.brass, 10);
  for (let i = 0; i < 12; i++) g.sub(mid, [0, 0, i * 30]).slab([r * 0.05, r * 0.24, 0.5], [0, r * 0.68, 0.1], RU.bronze, { flush: true });
};

/** 돌을 한 켜씩 내밀어 좁힌 계단 홍예의 선. */
const corbel = (span: number, rise: number): Uv[] => ([[-0.5, 0], [-0.5, 0.6], [-0.36, 0.6], [-0.36, 0.8], [-0.2, 0.8], [-0.2, 1], [0.2, 1], [0.2, 0.8], [0.36, 0.8], [0.36, 0.6], [0.5, 0.6], [0.5, 0]] as const).map(([u, v]): Uv => [u * span, v * rise]);

/** 회랑집: 민 돌 밑동 위로 층마다 계단진 깊은 홍예가 늘어선다. 사람의 난간은 첫 층에만 있다. */
const gallery: Facade = (g, w, h, c) => {
  const foot = clamp(h * 0.24, 5.5, 10);
  skin(g, -w / 2, w / 2, 0, foot, 0.5, c.body, { top: [1, 0.84], shift: [0, -0.12] });
  door(g, [-w * 0.18, 1.1, 0.3]);
  g.slab([w, 1, 1.95], [0, foot - 0.6, 0], c.trim, { flush: true, under: true });
  rail(g, [-w / 2 + 0.6, foot + 0.4, 0.82], [w / 2 - 0.6, foot + 0.4, 0.82], 3.4);
  const floors = Math.max(1, Math.round((h - foot) / 9.5));
  const n = Math.max(2, Math.round(w / 7.4));
  const [tall, bay] = [(h - foot) / floors, w / n];
  for (let j = 0; j < floors; j++) for (let i = 0; i < n; i++) {
    const f = g.sub([bay * (i + 0.5) - w / 2, foot + tall * j, 0]);
    const [span, rise] = [bay * 0.64, tall * 0.74];
    f.cut([[-bay / 2, 0], ...corbel(span, rise), [bay / 2, 0], [bay / 2, tall], [-bay / 2, tall]], [-BACK, -0.1], j % 2 ? RU.stone : c.body, 0.14);
    // 홍예 안의 낮은 돌난간과 그 뒤의 좁은 창
    f.slab([span, tall * 0.15, 0.9], [0, 0.3, -0.5], RU.stone, { flush: true, inset: 0.06 });
    const lit = c.rnd() < c.lit * 1.4;
    f.slab([span * 0.24, rise * 0.56, 0.3], [0, rise * 0.24, -0.85], lit ? RU.window : RU.dark, { flush: true });
    if (lit) grate(f, [0, rise * 0.24, -0.68], span * 0.24, rise * 0.56, 2);
    f.slab([1.5, tall * 0.8, 1.5], [bay / 2, 0, -0.2], RU.stone, { flush: true, corner: 0.3 });
    f.slab([2.2, 0.7, 1.9], [bay / 2, tall * 0.8, -0.1], c.trim, { flush: true, under: true });
  }
  for (let j = 1; j < floors; j++) g.slab([w, 0.8, 1.9], [0, foot + tall * j - 0.5, 0], RU.stone, { flush: true, under: true });
};

/** 소리관집: 비스듬한 돌 밑동 위에 관이 늘어선 큰 감실이 있다. */
const pipes: Facade = (g, w, h, c) => {
  const foot = h * 0.4;
  skin(g, -w / 2, w / 2, 0, foot, 0.7, c.body, { top: [1, 0.76], shift: [0, -0.2] });
  g.slab([w, 0.9, 1.95], [0, foot - 0.1, 0], c.trim, { flush: true, under: true });
  door(g, [w * 0.28, 1.1, 0.42]);
  // 밑동의 버팀벽과 그 사이의 창. 관 밑으로 꺾임무늬가 지나간다
  for (const u of [-0.44, -0.2, 0, 0.2, 0.44]) skin(g, u * w - 1.2, u * w + 1.2, 0, foot * 0.72, 0.98, RU.stone, { corner: 0.3, top: [0.7, 0.86], shift: [0, -0.12] });
  for (const u of [-0.32, -0.1, 0.1]) slit(g, [u * w, foot * 0.3, 0.4], 1.2, foot * 0.36, c.rnd() < c.lit);
  meander(g, w * 0.88, foot * 0.13, [0, foot * 0.86, 0.25], Math.round(w / 4.4), c.trim, 0.36, 0.34);
  const [a, b] = [w * 0.38, h * 0.94];
  for (const k of [-1, 1]) skin(g, k > 0 ? a : -w / 2, k > 0 ? w / 2 : -a, foot, h, 0.2, RU.stone, { panel: { inset: Math.min(1, w * 0.03), depth: 0.4 } });
  skin(g, -a, a, b, h, 0.1, RU.stone, { under: true });
  const n = Math.max(5, Math.round((a * 2) / 2.7));
  const peak = (c.rnd() - 0.5) * 0.7;
  organ(g, [0, foot + 0.8, -0.05], (a * 2) / n, 0.78, Array.from({ length: n }, (_, i) => (b - foot - 1.4) * (1 - 0.4 * Math.abs((i / (n - 1)) * 2 - 1 - peak) - (c.rnd() < 0.12 ? 0.3 : 0))));
  g.slab([a * 1.5, 0.5, 0.2], [0, foot + 1.6, -0.86], RU.window, { flush: true });
  grate(g, [0, foot + 1.6, -0.76], a * 1.5, 0.5, n * 2);
};

/** 얼굴 신전: 투구를 쓴 옛 장인의 얼굴이 벽 하나를 채운다. 수염이 소리관이다. */
const face: Facade = (g, w, h, c) => {
  skin(g, -w / 2, w / 2, 0, h, -0.55, RU.stoneDark);
  for (const k of [-1, 1]) {
    skin(g, k > 0 ? w * 0.32 : -w / 2, k > 0 ? w / 2 : -w * 0.32, 0, h, 0, c.body);
    for (const u of [0.36, 0.45]) fin(g, k * w * u, 0, 2.6, h * 0.94, 0.9, c.trim);
  }
  const s = Math.min(h / 34, w / 38);
  const [x, y] = [(u: number): number => u * s, (v: number): number => h - (34 - v) * s];
  const plate = (line: readonly Uv[], z0: number, z1: number, paint: Paint): void => { for (const k of [-1, 1]) g.cut(line.map(([u, v]): Uv => [x(u) * k, y(v)]), [z0, z1], paint, 0.14); };
  const slab = (u: number, v: number, sw: number, sh: number, z1: number, paint: Paint, more: Shape = {}): void => void g.slab([sw * s, sh * s, BACK + z1], [x(u), y(v), (z1 - BACK) / 2], paint, { flush: true, under: true, ...more });
  // 투구: 층층이 좁아지는 이마와 세 줄 볏
  plate([[0, 25.6], [9.6, 23.4], [9.6, 27], [7.6, 29.6], [0, 29.6]], -0.9, 0.3, RU.bronze);
  plate([[0, 29.4], [7, 29.4], [5.4, 32.6], [0, 32.6]], -0.9, 0.05, RU.brass);
  for (const [u, top] of [[-3.4, 33], [0, 35], [3.4, 33]] as const) slab(u, 25.4, 1.3, top - 25.4, 0.75, RU.brass, { top: [0.6, 0.9] });
  // 눈썹과 눈
  plate([[0.4, 22.2], [9.9, 24.6], [9.9, 22.2], [2.2, 19.9], [0.4, 19.9]], -0.9, 0.95, RU.brass);
  for (const k of [-1, 1]) {
    slab(k * 5, 18.6, 5.8, 2.8, -0.45, RU.dark);
    slab(k * 5.1, 19, 3.6, 0.95, -0.25, RU.window);
    slab(k * 5, 17.9, 6.2, 0.8, 0.3, RU.bronze);
  }
  // 뺨과 코와 입
  plate([[2, 18], [8.8, 18], [9.6, 22], [9.6, 12.4], [6.4, 9.8], [3, 10.6]], -0.9, 0.12, RU.brass);
  g.cut(([[-1.1, 21.6], [-2.1, 12.6], [2.1, 12.6], [1.1, 21.6]] as const).map(([u, v]): Uv => [x(u), y(v)]), [-0.9, 0.98], RU.brass, 0.3);
  slab(0, 10, 7, 1.9, -0.35, RU.dark);
  for (let i = -3; i <= 3; i++) slab(i * 0.95, 10, 0.34, 1.9, -0.05, RU.bronze);
  slab(0, 11.8, 8.4, 0.9, 0.5, RU.bronze);
  // 수염: 가운데로 갈수록 긴 관
  for (let i = -5; i <= 5; i++) {
    const foot = y(-2 + Math.abs(i) * 1.6);
    reed(g, [x(i * 1.5), Math.max(foot, 0.6), -0.05], 0.66 * s, y(9.8 - Math.abs(i) * 0.1) - Math.max(foot, 0.6), i % 2 ? RU.bronze : RU.brass);
  }
  slab(0, 9, 17.4, 0.9, 0.7, RU.brass);
  // 귀를 덮은 톱니
  for (const k of [-1, 1]) cog(g, [x(k * 11.2), y(18.6), 0], 2.9 * s, 1.1, 12, k * 8);
};

/** 기둥 신전: 여덟 모 기둥이 처마를 받치고, 그 사이의 어둠에 불빛 몇 줄이 남아 있다. */
const columns: Facade = (g, w, h, c) => {
  const n = Math.max(3, Math.round(w / 7)) | 1;
  const bay = w / n;
  const [r, top] = [1.5, h * 0.84];
  skin(g, -w / 2, w / 2, top, h, 0.1, c.body, { under: true });
  skin(g, -w / 2, w / 2, 0, 2.2, 0.4, RU.stone);
  meander(g, w * 0.92, (h - top) * 0.42, [0, h - (h - top) * 0.46, 0.1], Math.round(w / 5), c.trim, 0.42, 0.3);
  for (let i = 0; i <= n; i++) {
    const x = bay * i - w / 2;
    g.slab([r * 2.7, 1.5, 1.9], [x, 2.2, 0], RU.stone, { flush: true });
    skin(g, x - r, x + r, 3.7, top - 2.8, 0.8, RU.stone, { corner: 0.75, top: [0.9, 1] });
    for (const t of [0.24, 0.8]) skin(g, x - r - 0.1, x + r + 0.1, lerp(3.7, top - 2.8, t), lerp(3.7, top - 2.8, t) + 0.9, 0.95, c.trim, { corner: 0.75, under: true });
    for (const [j, k] of [1.1, 1.36, 1.66].entries()) g.slab([r * 2 * k, 0.94, 1.7 + j * 0.12], [x, top - 2.8 + j * 0.93, 0], j === 1 ? c.trim : RU.stone, { flush: true, under: true });
  }
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5) - w / 2;
    if (i === (n - 1) / 2) { portal(g.sub([0, 2.2, -0.9]), 0, Math.min(bay * 0.62, 6), top * 0.48, false); continue; }
    // 가운데 문의 양옆 칸에만 불이 남아 있다
    const lit = Math.abs(i - (n - 1) / 2) === 1;
    g.slab([bay * 0.36, top * 0.66, 0.3], [x, top * 0.17, -0.86], RU.dark, { flush: true });
    if (lit) g.slab([bay * 0.13, top * 0.5, 0.3], [x, top * 0.23, -0.78], RU.window, { flush: true });
    for (const t of [0.3, 0.4, 0.5, 0.6, 0.7]) g.slab([bay * 0.4, 0.4, 0.5], [x, top * t, -0.7], RU.bronze, { flush: true, under: true });
    for (const k of [-1, 1]) g.slab([0.3, top * 0.66, 0.5], [x + k * bay * 0.14, top * 0.17, -0.7], RU.bronze, { flush: true });
  }
};

/** 톱니 공방: 벽을 도려낸 자리에 도시를 돌리던 큰 톱니가 박혀 있다. */
const works: Facade = (g, w, h, c) => {
  const [a, b] = [w * 0.33, h * 0.78];
  for (const k of [-1, 1]) {
    skin(g, k > 0 ? a : -w / 2, k > 0 ? w / 2 : -a, 0, h, 0, c.body);
    fin(g, k * (a + 1.7), 0, 3.2, h * 0.97, 0.95, c.trim);
    slit(g, [k * (a + w / 2 + 3) / 2, h * 0.3, 0], 1.2, h * 0.2, c.rnd() < c.lit);
    door(g, [k * (a + w / 2 + 3) / 2, 1.1, 0]);
  }
  skin(g, -a, a, b, h, 0.15, RU.stone, { under: true });
  meander(g, a * 1.8, (h - b) * 0.46, [0, (h + b) / 2, 0.15], Math.round(a / 2.6), c.trim, 0.5, 0.3);
  const r = Math.min(b * 0.36, a * 0.62);
  cog(g, [-a * 0.3, r * 0.8, -0.15], r, 1.1, 20, 4, [3, 4]);
  cog(g, [a * 0.44, r * 1.62, -0.3], r * 0.56, 0.9, 12, 10);
  cog(g, [-a * 0.5, b - r * 0.42, -0.4], r * 0.42, 0.8, 10, 3);
  for (const [u, s] of [[0.72, 0.5], [0.86, 0.36], [0.2, 0.42]] as const) g.lathe([u * a, 0, -0.5], [[s, 0], [s, b]], RU.bronze, { seg: 8 });
  for (const u of [-0.8, 0.06]) g.slab([1.4, 4.5, 0.2], [u * a, b * 0.6, -0.88], RU.window, { flush: true });
};

/** 화덕 공방: 불 꺼지지 않은 화덕의 입이 늘어서고, 굴뚝 관이 벽을 타고 지붕을 뚫는다. */
const forge: Facade = (g, w, h, c) => {
  const n = Math.max(2, Math.round(w / 13));
  const bay = w / n;
  skin(g, -w / 2, w / 2, h * 0.42, h, 0, c.body);
  g.slab([w, 1, 1.95], [0, h * 0.42 - 0.2, 0], c.trim, { flush: true, under: true });
  for (let i = 0; i < n; i++) {
    const f = g.sub([bay * (i + 0.5) - w / 2, 0, 0]);
    arched(f, bay, h * 0.42, bay * 0.52, h * 0.32, c);
    f.slab([bay * 0.52, h * 0.05, 1.7], [0, 0, -0.1], RU.iron, { flush: true });
    f.slab([bay * 0.36, h * 0.07, 0.2], [0, h * 0.09, -0.85], i === 1 ? RU.dark : RU.lamp, { flush: true });
    for (let k = -3; k <= 3; k++) f.slab([0.36, h * 0.24, 0.5], [(k * bay * 0.46) / 6, h * 0.05, -0.65], RU.iron, { flush: true });
    f.slab([bay * 0.5, h * 0.05, 0.6], [0, h * 0.19, -0.6], RU.bronze, { flush: true, under: true });
    // 화덕의 숨을 모으는 황동 고깔
    f.slab([bay * 0.5, h * 0.17, 1.8], [0, h * 0.45, -0.05], RU.brass, { top: [0.34, 1], flush: true });
    f.slab([bay * 0.24, 0.8, 1.95], [0, h * 0.62, 0], RU.bronze, { flush: true, under: true });
    f.lathe([0, h * 0.62, -0.05], [[0.95, 0], [0.95, h * 0.5]], RU.bronze, { seg: 10 });
    for (const t of [0.72, 0.86]) f.lathe([0, h * t, -0.05], [[0.9, 0], [1.02, 0.1], [1.02, 0.8], [0.9, 0.9]], RU.brass, { seg: 10 });
    for (const k of [-1, 1]) slit(f, [k * bay * 0.34, h * 0.6, 0], 1.1, h * 0.17, c.rnd() < c.lit);
  }
};

/** 창고: 거대한 황동 문 하나와 그 위의 높은 창. 벽을 따라 굵은 관이 돈다. */
const depot: Facade = (g, w, h, c) => {
  skin(g, -w / 2, w / 2, 0, h, 0, c.body);
  const tall = Math.min(h * 0.62, 21);
  portal(g, 0, tall * 0.74, tall);
  for (const u of [-0.32, -0.16, 0, 0.16, 0.32]) slit(g, [u * w, h * 0.79, 0], 1.3, h * 0.12, c.rnd() < c.lit);
  for (const k of [-1, 1]) {
    for (const u of [0.31, 0.46]) fin(g, k * w * u, 0, 3, h * 0.72, 0.95, c.trim);
    main(g, [[k * w * 0.5, h * 0.3, 0.2], [k * w * 0.36, h * 0.3, 0.2], [k * w * 0.36, h * 0.74, 0.2], [k * w * 0.5, h * 0.74, 0.2]], 0.62, 5);
    skin(g, k > 0 ? w * 0.36 : -w * 0.42, k > 0 ? w * 0.42 : -w * 0.36, h * 0.08, h * 0.24, 0.3, RU.bronze, { bevel: 0.1 });
  }
};

/** 층집: 층마다 얕게 물러나는 벽. 건물 전체를 두르는 띠와 버팀벽이 뼈대다. */
const steps: Facade = (g, w, h, c) => {
  const share = [0.4, 0.33, 0.27];
  let y = 0;
  for (const [i, t] of share.entries()) {
    const [tall, out] = [h * t, [0.55, 0.05, -0.45][i]!];
    skin(g, -w / 2, w / 2, y, y + tall, out, c.body, { panel: { inset: Math.min(tall * 0.16, 2), depth: 0.4, paint: c.body } });
    g.slab([w, 0.8, BACK + out + 0.35], [0, y + tall - 0.8, (out + 0.35 - BACK) / 2], i === 1 ? c.trim : RU.stone, { flush: true, under: true });
    const n = Math.max(2, Math.round(w / 9));
    for (let k = 0; k < n; k++) {
      const x = (w * (k + 0.5)) / n - w / 2;
      const lit = c.rnd() < c.lit;
      if (i === 0 && k === Math.floor(n / 2)) { portal(g.sub([0, 0, out - 0.65]), x, 4.6, tall * 0.62, false); continue; }
      for (const u of i === 1 ? [-1.5, 0, 1.5] : [-0.9, 0.9]) slit(g, [x + u, y + tall * 0.3, out - 0.4], 0.8, tall * 0.42, lit);
    }
    y += tall;
  }
};

/** 옥상에 얹는 것. 올라설 수 없는 건물에만 쓴다. */
type Roof = 'vault' | 'stacks' | 'bell' | 'steps' | 'organ' | 'crown' | 'needle' | 'broken' | 'dial';

/** 배부른 황동 지붕. 길이는 z를 따라간다. */
function barrel(f: Spot, [x, y, z]: Vec3, w: number, h: number, long: number): void {
  const line: Uv[] = [[0.5, 0], [0.5, 0.26], [0.42, 0.62], [0.24, 0.9], [0, 1], [-0.24, 0.9], [-0.42, 0.62], [-0.5, 0.26], [-0.5, 0]];
  const at = (k: number, i = 0): Uv[] => line.map(([u, v]): Uv => [u * (w * k + i), v * (h * k + i / 2)]);
  const g = f.sub([x, y, z]);
  g.cut(at(1), [-long / 2, long / 2], RU.brass, 0, true);
  const n = Math.round(long / 6.5);
  for (let i = 0; i <= n; i++) {
    const u = lerp(-long / 2 + 0.5, long / 2 - 0.5, i / n);
    g.cut(at(1, 1.1), [u - 0.5, u + 0.5], RU.bronze, 0, true);
  }
  g.slab([1.6, 1.4, long * 0.94], [0, h * 0.98, 0], RU.bronze, { inset: 0.2 });
}

function attic(f: Spot, w: number, d: number, h: number, roof: Roof, c: Coat): void {
  const { rnd } = c;
  const least = Math.min(w, d);
  const tier = (k: number, tall: number, y: number, paint: Paint = c.body, corner = 0): number => {
    f.slab([w * k, tall, d * k], [0, y, 0], paint, { inset: 0.4, corner });
    return crown(f, w * k - 0.8, d * k - 0.8, [0, y + tall, 0], 0.9, 1.5, corner, c.trim);
  };
  if (roof === 'vault') {
    f.slab([w * 0.86, 3, d * 0.92], [0, h, 0], c.body, { inset: 0.3 });
    barrel(f, [0, h + 3, 0], w * 0.74, w * 0.3, d * 0.86);
    for (const v of [-0.3, 0.02, 0.34]) for (const k of [-1, 1]) f.lathe([k * w * 0.42, h, v * d], [[1.3, 0], [1.3, 5], [1.7, 5.3], [1.7, 6.2], [1.1, 6.2], [1.1, 5], [0, 5]], RU.bronze, { seg: 10, paints: { 4: RU.dark, 5: RU.dark } });
  } else if (roof === 'stacks') {
    const y = tier(0.7, 5, h);
    const along = d > w;
    // 남쪽 끝의 긴 격납동은 가운데에 큰 돔을 이고, 굴뚝은 양옆으로 비켜선다
    const vast = w > 100;
    if (vast) {
      f.slab([30, 5, d * 0.72], [0, y, 0], c.body, { inset: 0.5 });
      f.slab([24, 4, 24], [0, y + crown(f, 29, d * 0.72 - 1, [0, 5, 0], 0.9, 1.5, 0, c.trim), 0], RU.stoneDark, { corner: 24 * OCT });
      bell(f, [0, y + 10.6, 0], 12.6);
    }
    for (const [i, tall] of (vast ? [16, 23, 23, 16] : [18, 25, 21]).entries()) {
      const [x, z, r] = [along ? -w * 0.16 : vast ? [-0.31, -0.22, 0.22, 0.31][i]! * w : (i - 1) * w * 0.26, along ? (i - 1) * d * 0.22 : 0, vast ? 2.3 : 2.1 - i * 0.2];
      f.slab([r * 3.4, 2.4, r * 3.4], [x, y, z], RU.stoneDark, { inset: 0.4 });
      f.lathe([x, y + 2.4, z], [[r * 1.3, 0], [r, tall * 0.2], [r * 0.9, tall * 0.86], [r * 1.3, tall * 0.9], [r * 1.3, tall], [r * 0.9, tall], [r * 0.9, tall * 0.9], [0, tall * 0.9]], RU.bronze, { seg: 12, paints: { 2: RU.brass, 3: RU.brass, 5: RU.dark, 6: RU.dark } });
      for (const t of [0.34, 0.6]) f.lathe([x, y + 2.4 + tall * t, z], [[r * 0.9, 0], [r * 1.14, 0.2], [r * 1.14, 0.9], [r * 0.9, 1.1]], RU.brass, { seg: 12 });
    }
    if (along) f.slab([w * 0.24, 4, d * 0.5], [w * 0.2, y, 0], RU.stone, { inset: 0.3 });
    if (along) barrel(f, [w * 0.2, y + 4, 0], w * 0.24, 3.4, d * 0.5);
  } else if (roof === 'bell') {
    const y = tier(0.72, 7, h);
    const r = least * 0.27;
    f.slab([r * 2, 5, r * 2], [0, y, 0], RU.stoneDark, { corner: r * 2 * OCT });
    for (let i = 0; i < 8; i++) f.sub([0, y, 0], [0, i * 45, 0]).slab([r * 0.3, 3.4, 0.4], [0, 0.8, r], i % 3 === 0 ? RU.window : RU.dark, { flush: true });
    bell(f, [0, y + 5.4, 0], r * 1.1);
  } else if (roof === 'steps') {
    let y = h;
    for (const k of [0.8, 0.6, 0.4]) y = tier(k, 7, y);
    f.slab([least * 0.22, 3, least * 0.22], [0, y, 0], RU.lamp);
    for (const u of [-1, 1]) for (const v of [-1, 1]) f.slab([1.6, 3, 1.6], [u * least * 0.11, y, v * least * 0.11], RU.bronze);
    f.slab([least * 0.32, 1, least * 0.32], [0, y + 3, 0], RU.bronze, { under: true });
    f.slab([least * 0.24, 11, least * 0.24], [0, y + 4, 0], RU.brass, { top: [0.06, 0.06] });
  } else if (roof === 'organ') {
    const y = tier(0.7, 6, h);
    for (const [i, v] of [-0.14, 0.14].entries()) organ(f, [0, y, v * d], least * 0.09, least * 0.035, [0.5, 0.66, 0.84, 1, 0.8, 0, 0.46].map((t) => t * (22 - i * 5)));
  } else if (roof === 'crown') {
    // 누운 톱니를 왕관으로 썼다
    let y = tier(0.7, 6, h);
    const r = least * 0.28;
    f.slab([r * 1.7, 3, r * 1.7], [0, y, 0], RU.stoneDark, { corner: r * 1.7 * OCT });
    f.slab([r * 2.3, 2.6, r * 2.3], [0, y + 3, 0], RU.bronze, { corner: r * 2.3 * OCT, under: true });
    for (let i = 0; i < 16; i++) f.sub([0, y + 2.6, 0], [0, i * 22.5, 0]).slab([r * 0.27, 3.6, r * 0.46], [0, 0, r * 1.28], RU.brass, { top: [0.8, 0.76], under: true });
    y += 5.6;
    f.slab([r * 1.5, 4, r * 1.5], [0, y, 0], RU.stone, { corner: r * 1.5 * OCT, inset: 0.6 });
    bell(f, [0, y + 4.4, 0], r * 0.7);
  } else if (roof === 'needle') {
    const y = tier(0.62, 9, h);
    const r = least * 0.17;
    for (const u of [-1, 1]) for (const v of [-1, 1]) spire(f, [u * w * 0.38, h, v * d * 0.38], 3, 13);
    f.slab([r * 2, 13, r * 2], [0, y, 0], c.body, { corner: r * 2 * OCT, inset: 0.5, panel: { inset: 1, depth: 0.5 } });
    const top = crown(f, r * 2 - 1, r * 2 - 1, [0, y + 13, 0], 1, 1.8, (r * 2 - 1) * OCT, c.trim);
    lantern(f, [0, top, 0], r * 0.6);
  } else if (roof === 'dial') {
    // 별의 길을 재던 큰 고리. 비스듬히 멈췄다
    const y = tier(0.66, 5, h);
    const r = least * 0.34;
    f.slab([r * 0.8, r * 0.5, r * 0.8], [0, y, 0], RU.stone, { inset: 0.8 });
    for (const [k, turn, tilt, paint] of [[1, 24, 0, RU.brass], [0.78, 70, 62, RU.bronze]] as const) for (const back of [0, 180]) f.sub([0, y + r * 1.24, 0], [tilt, turn, 0]).sub([0, 0, 0], [0, back, 0]).hoop([0, 0, 0], r * k * 0.82, r * k, [-1.2, 1.2], paint, { n: 32 });
    for (let i = 0; i < 24; i++) f.sub([0, y + r * 1.24, 0], [0, 24, 0]).sub([0, 0, 0], [0, 0, i * 15]).slab([r * 0.09, r * 0.1, 1.5], [0, r * 0.98, 0], RU.bronze, { top: [0.6, 1] });
    f.slab([2.6, 3, 2.6], [0, y + r * 1.24 - 1.5, 0], RU.lamp, { corner: 0.8, under: true });
    f.slab([0.8, r * 2.7, 0.8], [0, y, 0], RU.bronze);
  } else {
    // 무너진 위층. 남은 벽이 톱니처럼 서 있다
    f.slab([w * 0.8, 1.4, d * 0.8], [0, h, 0], RU.stoneDark);
    let left = 9 + rnd() * 6;
    for (let k = 0; k < 4; k++) {
      const [long, half] = k % 2 === 1 ? [d * 0.8, w * 0.4] : [w * 0.8, d * 0.4];
      const g = f.sub([Math.sin(k * 90 * DEG) * half, h + 1.2, Math.cos(k * 90 * DEG) * half], [0, k * 90, 0]);
      const n = Math.round(long / 4.2);
      for (let i = 0; i < n; i++) {
        left = clamp(left + (rnd() - 0.5) * 8, 2, 17);
        const x = (long * (i + 0.5)) / n - long / 2;
        g.slab([long / n + 0.1, left, 2.2], [x, 0, -1.1], rnd() < 0.2 ? RU.stone : c.body, { slant: [(rnd() - 0.5) * 4, 0.8] });
        if (left > 7 && i % 2 === 0) g.slab([1.1, left * 0.4, 0.3], [x, 2.2, 0], RU.dark, { flush: true });
      }
    }
    for (let i = 0; i < 9; i++) rock(f, [(rnd() - 0.5) * w * 0.6, h + 2, (rnd() - 0.5) * d * 0.6], 4, rnd);
  }
}

/** 건물의 생김새. roof가 없으면 옥상이 비어 올라설 수 있다. */
interface Look {
  /** 길을 보는 면과 그 옆면. */
  front: Facade;
  side: Facade;
  /** 귀퉁이 기둥의 생김새. */
  corner: 'square' | 'round' | 'none';
  body: Paint;
  trim: Paint;
  roof?: Roof;
  lit?: number;
}

/** 길을 보는 면, 옆면, 아무도 보지 않는 면. */
type Shown = 'front' | 'side' | 'hidden';

/** 건물 하나. 속이 찬 덩어리에 면마다 옷을 입히고, 귀퉁이 기둥과 처마로 묶는다. shown은 +z, +x, -z, -x 차례다. */
function house(f: Spot, { w, d, top: h }: Plot, look: Look, shown: readonly Shown[], rnd: Random): void {
  const c: Coat = { body: look.body, trim: look.trim, lit: look.lit ?? 0.1, rnd };
  const eave = clamp(h * 0.07, 1.8, 3.4);
  const wide = look.corner === 'none' ? 0 : clamp(Math.min(w, d) * 0.1, 2.6, 4.4);
  f.slab([w - 1.8, h - 0.4, d - 1.8], [0, 0, 0], RU.stoneDark);
  f.slab([w + 1.5, 1.1, d + 1.5], [0, 0, 0], RU.stoneDark, { inset: 0.12 });
  for (let k = 0; k < 4; k++) {
    const a = k * 90;
    const [long, half] = k % 2 === 1 ? [d, w / 2] : [w, d / 2];
    const g = f.sub([Math.sin(a * DEG) * half, 0, Math.cos(a * DEG) * half], [0, a, 0]);
    const seen = shown[k]!;
    (seen === 'hidden' ? plain : look[seen])(g, long - wide * 2 + (wide > 0 ? 1.4 : 0), h - eave, c);
  }
  const post = (u: number, v: number, sw: number, y: number, tall: number, out: number, paint: Paint, inset = 0): void => {
    const at = (half: number): number => half + out - sw / 2;
    f.slab([sw, tall, sw], [u * at(w / 2), y, v * at(d / 2)], paint, { corner: look.corner === 'round' ? sw * OCT : 0, inset, under: true });
  };
  if (wide > 0) for (const u of [-1, 1]) for (const v of [-1, 1]) {
    const tall = h - eave;
    post(u, v, wide, 0, tall * 0.5, 0.7, RU.stone, 0.05);
    post(u, v, wide + 0.3, tall * 0.5 - 0.6, 1.1, 0.9, c.trim);
    post(u, v, wide - 0.5, tall * 0.5, tall * 0.32, 0.4, RU.stone);
    post(u, v, wide - 0.1, tall * 0.82 - 0.4, 0.9, 0.62, RU.stone);
    post(u, v, wide - 0.9, tall * 0.82, tall * 0.18, 0.15, RU.stone);
  }
  crown(f, w - 0.2, d - 0.2, [0, h - eave, 0], 0.95, eave, 0, c.trim);
  if (look.roof) return attic(f, w, d, h, look.roof, c);
  // 올라설 수 있는 옥상은 비우고 가장자리에 낮은 턱과 귀퉁이의 꼭지돌만 둔다. 총알은 판정의 윗면 위를 그대로 지나가므로 높이 세우지 않는다
  for (let k = 0; k < 4; k++) {
    const [long, half] = k % 2 === 1 ? [d, w / 2] : [w, d / 2];
    const g = f.sub([Math.sin(k * 90 * DEG) * half, h, Math.cos(k * 90 * DEG) * half], [0, k * 90, 0]);
    g.slab([long - 3, 0.55, 0.8], [0, 0, 0.35], RU.stone, { inset: 0.06 });
    for (const t of long > 34 ? [-0.24, 0.24] : [0]) crest(g, [long * t, 0.1, 0.3], [4.6, 1.5, 0.9], look.trim);
  }
  const tall = [2.2, 1.7, 0, 1.9] as const;
  const from = Math.floor(rnd() * 4);
  for (const [i, [u, v]] of ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).entries()) {
    const s = tall[(i + from) % 4]!;
    const at: Vec3 = [u * (w / 2 - 0.9), h, v * (d / 2 - 0.9)];
    if (s === 0) lantern(f, at, 0.38);
    else spire(f, at, 2.6, s);
  }
}

/** 덩어리 하나를 짓는다. nth는 같은 겉모습 가운데 몇 번째인지. */
type Build = (f: Spot, p: Plot, nth: number, rnd: Random) => void;

/** 길가의 돌집. 앞의 여덟은 멀리 물러난 높은 집이라 지붕에 올라설 수 없고, 나머지는 옥상이 비어 있다. */
const HOUSES: readonly Look[] = [
  { front: archway(withPipes), side: piers, corner: 'square', body: WALL, trim: RU.brass, roof: 'bell' },
  { front: piers, side: gallery, corner: 'round', body: RU.stoneDark, trim: RU.verdigris, roof: 'broken' },
  { front: gallery, side: steps, corner: 'square', body: WALL, trim: RU.bronze, roof: 'crown' },
  { front: archway(withRings), side: piers, corner: 'none', body: RU.stoneWarm, trim: RU.brass, roof: 'needle' },
  { front: pipes, side: piers, corner: 'round', body: WALL, trim: RU.verdigris, roof: 'steps' },
  { front: steps, side: gallery, corner: 'square', body: RU.stoneDark, trim: RU.brass, roof: 'organ' },
  { front: piers, side: steps, corner: 'none', body: RU.stoneWarm, trim: RU.bronze, roof: 'broken' },
  { front: archway(withGate), side: gallery, corner: 'round', body: WALL, trim: RU.brass, roof: 'dial' },
  { front: archway(withGate), side: gallery, corner: 'square', body: WALL, trim: RU.brass, lit: 0.12 },
  { front: piers, side: steps, corner: 'round', body: RU.stoneDark, trim: RU.bronze, lit: 0.1 },
  { front: pipes, side: gallery, corner: 'round', body: WALL, trim: RU.verdigris, lit: 0.1 },
  { front: gallery, side: archway(withCogs), corner: 'square', body: RU.stoneWarm, trim: RU.bronze, lit: 0.14 },
  { front: archway(withRings), side: steps, corner: 'none', body: RU.stoneDark, trim: RU.brass, lit: 0.1 },
  { front: steps, side: piers, corner: 'square', body: WALL, trim: RU.verdigris, lit: 0.1 },
  { front: archway(withPipes, 0.4), side: archway(withCogs, 0.5), corner: 'square', body: WALL, trim: RU.brass, lit: 0.2 },
];
const tower: Build = (f, p, nth, rnd) => {
  const u = p.x - AXIS;
  const far = Math.abs(u) > 90;
  const street = (k: number): boolean => Math.abs(u) < 5 || k === (u > 0 ? 3 : 1);
  const shown = [0, 1, 2, 3].map((k): Shown => (street(k) || (!far && k === 2) ? 'front' : far && k % 2 === 1 ? 'hidden' : 'side'));
  house(f, p, HOUSES[nth % HOUSES.length]!, shown, rnd);
};

/** 첫째는 남쪽 끝의 격납동, 그다음 여섯이 바깥 뜰의 공방, 나머지는 안쪽 뜰의 신전이다. */
const HALLS: readonly Look[] = [
  { front: (g, w, h, c) => { for (const [u, draw] of [[-1, works], [0, depot], [1, forge]] as const) draw(g.sub([(u * w) / 3, 0, 0]), w / 3, h, c); }, side: plain, corner: 'square', body: WALL, trim: RU.brass, roof: 'stacks' },
  { front: works, side: depot, corner: 'square', body: WALL, trim: RU.brass, roof: 'vault' },
  { front: forge, side: gallery, corner: 'square', body: RU.stoneWarm, trim: RU.bronze, roof: 'stacks' },
  { front: depot, side: works, corner: 'round', body: RU.stoneWarm, trim: RU.brass, roof: 'stacks' },
  { front: works, side: gallery, corner: 'square', body: WALL, trim: RU.bronze, roof: 'vault' },
  { front: forge, side: works, corner: 'square', body: WALL, trim: RU.brass, roof: 'bell' },
  { front: depot, side: forge, corner: 'square', body: RU.stoneWarm, trim: RU.brass, roof: 'vault' },
  ...[0, 1].map((): Look => ({ front: columns, side: columns, corner: 'square', body: RU.stoneWarm, trim: RU.brass, roof: 'bell', lit: 0.3 })),
  ...[0, 1].map((): Look => ({ front: face, side: columns, corner: 'square', body: WALL, trim: RU.brass, roof: 'dial', lit: 0.3 })),
  ...[0, 1].map((): Look => ({ front: columns, side: columns, corner: 'square', body: RU.stoneWarm, trim: RU.brass, roof: 'needle', lit: 0.3 })),
];
const hall: Build = (f, p, nth, rnd) => {
  const u = p.x - AXIS;
  const shown: readonly Shown[] = u === 0 ? ['front', 'hidden', 'hidden', 'hidden'] : ['side', u > 0 ? 'hidden' : 'front', 'side', u > 0 ? 'front' : 'hidden'];
  house(f, p, HALLS[nth % HALLS.length]!, shown, rnd);
};

/** 짐 하나를 놓는다. 크기를 꽉 채우고, 윗면이 평평하다. */
type Load = (g: Spot, size: Vec3, rnd: Random) => void;

/** 뚜껑이 층진 큰 황동 궤짝. 앞뒤와 옆을 계단진 돋을새김 하나로 비우고 둥근 자물쇠를 채웠다. */
const coffer: Load = (g, [w, h, d]) => {
  g.slab([w - 0.7, 0.5, d - 0.7], [0, 0, 0], RU.iron);
  g.slab([w - 0.4, h * 0.72, d - 0.4], [0, 0.4, 0], RU.bronze, { corner: 0.5 });
  g.slab([w, h * 0.11, d], [0, h * 0.7, 0], RU.brass, { corner: 0.6, bevel: 0.14, under: true });
  g.slab([w - 0.5, h * 0.11, d - 0.5], [0, h * 0.8, 0], RU.bronze, { corner: 0.5 });
  g.slab([w - 0.2, h * 0.1, d - 0.2], [0, h * 0.9, 0], RU.brass, { corner: 0.6, bevel: 0.14, under: true });
  for (let k = 0; k < 4; k++) {
    const [long, half] = k % 2 === 1 ? [d, w / 2] : [w, d / 2];
    const s = g.sub([Math.sin(k * 90 * DEG) * (half - 0.2), 0, Math.cos(k * 90 * DEG) * (half - 0.2)], [0, k * 90, 0]);
    ziggurat(s, [0, h * 0.37, 0], long * 0.72, h * 0.5, [RU.brass, RU.bronze, RU.brass], h * 0.08, 0.13);
    for (const u of [-0.44, 0.44]) s.slab([0.9, h * 0.68, 0.6], [u * long, 0.3, 0], RU.iron, { flush: true });
    if (k % 2 === 0) { s.hoop([0, h * 0.76, 0], h * 0.06, h * 0.13, [0, 0.5], RU.brass, { n: 16 }); s.disc([0, h * 0.76, 0], h * 0.07, [0, 0.3], RU.dark, 8); }
  }
};

/** 잘라 놓은 석재. 기체의 팔뚝만 한 돌을 층층이 쌓고 쇠띠로 묶었다. 돌끼리 바짝 붙여 깎은 모서리의 골만 남긴다. 틈을 벌리면 눈 사이로 해가 들지 않는 옆면이 까만 톱니로 보인다. */
const ashlar: Load = (g, [w, h, d], rnd) => {
  const rows = Math.max(1, Math.round(h / 2.3));
  const tall = h / rows;
  for (let j = 0; j < rows; j++) {
    const n = Math.max(1, Math.round(w / 5.4)) + (rows > 1 ? j % 2 : 0);
    for (let i = 0; i < n; i++) g.slab([w / n - 0.02, tall - (j + 1 < rows ? 0.02 : 0), d - rnd() * 0.7], [(w * (i + 0.5)) / n - w / 2, tall * j, (rnd() - 0.5) * 0.4], rnd() < 0.3 ? RU.stoneWarm : RU.stone, { bevel: 0.16, corner: 0.18 });
  }
  for (const u of [-0.3, 0.3]) g.slab([0.6, h - 0.06, d + 0.16], [u * w, 0, 0], RU.iron);
};

/** 신전에 쓰려던 기둥 토막. 여덟 모로 깎아 두 줄로 세워 두었다. */
const drums: Load = (g, [w, h, d]) => {
  const n = Math.max(1, Math.round(w / (d / 2)));
  const [cw, cd] = [w / n, d / 2];
  g.slab([w - 1.4, h - 0.5, d - 1.4], [0, 0, 0], RU.iron);
  for (let i = 0; i < n; i++) for (const v of [-1, 1]) {
    const at = (y: number): Vec3 => [cw * (i + 0.5) - w / 2, y, (v * cd) / 2];
    g.slab([cw - 0.16, h, cd - 0.16], at(0), RU.stoneWarm, { corner: Math.min(cw, cd) * 0.22, bevel: 0.2 });
    for (const [t, paint] of [[0.08, RU.bronze], [0.78, RU.brass]] as const) g.slab([cw, 0.7, cd], at(h * t), paint, { corner: Math.min(cw, cd) * 0.23, bevel: 0.12, under: true });
  }
};

/** 받침대에 세워 둔 큰 톱니바퀴. 굵은 들보 두 줄 사이에 하나씩 섰다. */
const wheels: Load = (g, [w, h, d]) => {
  g.slab([w - 1.9, h - 0.5, d - 1.9], [0, 0, 0], RU.iron);
  g.slab([w, 0.9, d], [0, 0, 0], RU.iron, { bevel: 0.16 });
  g.slab([w, 0.9, d], [0, h - 0.9, 0], RU.bronze, { bevel: 0.16, under: true });
  for (let k = 0; k < 4; k++) {
    const [long, half] = k % 2 === 1 ? [d, w / 2] : [w, d / 2];
    const s = g.sub([Math.sin(k * 90 * DEG) * half, 0, Math.cos(k * 90 * DEG) * half], [0, k * 90, 0]);
    const n = Math.max(1, Math.round(long / 8));
    for (let i = 0; i < n; i++) cog(s, [(long * (i + 0.5)) / n - long / 2, h / 2, -0.45], Math.min(h * 0.36, (long / n) * 0.36), 0.8, 14, i * 13 + k * 7, i === 1 ? [3, 4] : []);
    for (let i = 0; i <= n; i++) s.slab([1.1, h - 1.4, 0.9], [((long - 1.1) * i) / n - long / 2 + 0.55, 0.7, -0.45], RU.bronze, { flush: true, corner: 0.2 });
  }
};

/** 눕혀 쌓은 증기통. 둥근 머리가 앞뒤로 보인다. 위에 다른 짐을 이는 자리에만 쓴다. */
const kegs: Load = (g, [w, h, d]) => {
  g.slab([w - 1.2, h, d - 1.4], [0, 0, 0], RU.iron);
  const n = Math.max(1, Math.round(w / h));
  const r = Math.min(w / n, h) / 2;
  for (let i = 0; i < n; i++) for (const v of [0, 180]) {
    const s = g.sub([(w * (i + 0.5)) / n - w / 2, r, 0], [0, v, 0]);
    s.spin([0, 0, 0], [[r * 0.94, 0], [r * 0.94, d / 2 - 1], [r * 0.89, d / 2 - 0.66], [r * 0.74, d / 2 - 0.36], [r * 0.5, d / 2 - 0.14], [0, d / 2]], i % 2 ? RU.bronze : RU.brass, { n: 30 });
    for (const z of [0.7, d / 2 - 1]) s.hoop([0, 0, 0], r * 0.9, r, [z - 0.3, z + 0.3], RU.iron, { n: 30 });
    // 머리에는 못을 두른 테와 마개가 있다
    s.hoop([0, 0, d / 2 - 0.4], r * 0.4, r * 0.58, [0, 0.42], RU.iron, { n: 24 });
    for (let k = 0; k < 8; k++) s.disc([Math.sin((k + 0.5) * 45 * DEG) * r * 0.49, Math.cos((k + 0.5) * 45 * DEG) * r * 0.49, d / 2 - 0.02], r * 0.045, [0, 0.12], RU.brass, 6);
    s.disc([0, 0, d / 2 - 0.3], r * 0.24, [0, 0.5], RU.brass, 16);
  }
};

/** 짐 더미의 짜임. 층마다 높이의 몫과, 왼쪽부터 놓인 짐과 그 너비의 몫이다. 한 층을 큰 짐 한두 개로 채워 멀리서도 무엇인지 읽히게 한다. */
const PILES: readonly (readonly { tall: number; row: readonly (readonly [Load, number])[] }[])[] = [
  [{ tall: 0.56, row: [[coffer, 0.5], [coffer, 0.5]] }, { tall: 0.44, row: [[ashlar, 0.42], [coffer, 0.58]] }],
  [{ tall: 1, row: [[ashlar, 0.6], [coffer, 0.4]] }],
  [{ tall: 0.6, row: [[drums, 1]] }, { tall: 0.4, row: [[coffer, 0.5], [coffer, 0.5]] }],
  [{ tall: 0.62, row: [[wheels, 1]] }, { tall: 0.38, row: [[coffer, 0.6], [ashlar, 0.4]] }],
  [{ tall: 0.6, row: [[ashlar, 1]] }, { tall: 0.4, row: [[coffer, 0.46], [ashlar, 0.54]] }],
  [{ tall: 1, row: [[coffer, 0.5], [coffer, 0.5]] }],
  [{ tall: 0.56, row: [[kegs, 1]] }, { tall: 0.44, row: [[ashlar, 0.45], [coffer, 0.55]] }],
];

/** 쌓아 둔 짐. 맨 윗면이 표의 높이다. */
const stack: Build = (f, p, nth, rnd) => {
  const [long, wide, h] = [Math.max(p.w, p.d), Math.min(p.w, p.d), p.top];
  const g = f.sub([0, 0, 0], [0, p.w > p.d ? 0 : 90, 0]);
  // 짐 사이의 틈으로 건너편이 보이지 않게 속을 막는다
  g.slab([long - 1.6, h - 0.5, wide - 1.6], [0, 0, 0], RU.iron);
  let y = 0;
  for (const { tall, row } of PILES[nth % PILES.length]!) {
    let x = -long / 2;
    for (const [load, share] of row) {
      const w = long * share;
      load(g.sub([x + w / 2, y, 0]), [w - 0.12, h * tall, wide - 0.12], rnd);
      x += w;
    }
    y += h * tall;
  }
};

/** 증기 저장고. 여덟 모의 두꺼운 판을 귀기둥으로 조이고, 그 위에 배가 부른 둥근 돔을 얹었다. 귀마다 숨구멍이 솟는다. 여덟 모의 변은 부딪히는 둥근 벽에서 1m 안쪽이다. 셋째는 의식의 뜰 가운데 선 음조의 제단이다. */
const tank: Build = (f, p, nth) => {
  if (nth === 2) return altar(f, p);
  const [r, h] = [p.w / 2, p.top];
  const ring = (a: number, y: number, tall: number, paint: Paint, more: Shape = {}): void => void f.slab([a * 2, tall, a * 2], [0, y, 0], paint, { corner: a * 2 * OCT, under: true, ...more });
  const wide = 2 * r * Math.tan(Math.PI / 8);
  ring(r - 0.95, 0, h - 0.4, RU.iron);
  ring(r, 0, h * 0.05, RU.stoneDark, { inset: 0.15 });
  ring(r - 0.25, h * 0.05, h * 0.05, RU.stone, { inset: 0.12 });
  // 여덟 모 허리띠 위에 앉은 둥근 돔. 배가 부르고 위의 켜가 한 단 물러난다
  ring(r - 0.05, h * 0.46, h * 0.055, RU.bronze, { bevel: 0.3 });
  f.lathe([0, 0, 0], ([[-0.5, 0.51], [0.05, 0.53], [0.4, 0.58], [0.5, 0.64], [0.36, 0.71], [0.1, 0.77]] as const).map(([o, t]): Uv => [r + o, h * t]), RU.brass, { seg: 48 });
  f.lathe([0, 0, 0], ([[0.1, 0.765], [0.32, 0.772], [0.32, 0.8], [0.02, 0.808]] as const).map(([o, t]): Uv => [r + o, h * t]), RU.bronze, { seg: 48 });
  f.lathe([0, 0, 0], ([[-0.02, 0.8], [-0.14, 0.86], [-0.38, 0.92], [-0.7, 0.97], [-0.98, 1], [-r, 1]] as const).map(([o, t]): Uv => [r + o, h * t]), RU.brass, { seg: 48 });
  for (let i = 0; i < 8; i++) {
    const g = f.sub([0, 0, 0], [0, i * 45, 0]);
    g.slab([wide * 0.98, h * 0.37, 1.2], [0, h * 0.095, r - 0.85], RU.bronze, { flush: true, top: [0.985, 1], shift: [0, -0.12], ...(i % 2 ? { panel: { inset: wide * 0.15, depth: 0.45, paint: RU.bronze } } : {}) });
    if (i % 4 === 1) main(g, [[0, 0, r + 0.15], [0, h * 0.6, r + 0.15], [0, h * 0.6, r - 1]], 0.62, 4.5, RU.brass);
    if (i % 2 === 0) {
      // 잠금 바퀴. 여덟 모로 두 번 깎아 앉힌 자리에 박혔다
      const s = g.sub([0, h * 0.275, r - 0.25]);
      const q = Math.min(h * 0.155, wide * 0.38);
      for (const [k, out, paint] of [[1.12, 0.3, RU.brass], [0.96, 0.55, RU.bronze]] as const) s.slab([q * 2 * k, q * 2 * k, 0.6 + out], [0, -q * k, (out - 0.6) / 2], paint, { flush: true, corner: q * 2 * k * OCT, bevel: 0.12, under: true });
      s.disc([0, 0, 0.5], q * 0.84, [0, 0.12], RU.dark, 24);
      cog(s, [0, 0, 0.72], q * 0.62, 0.5, 12, i * 9);
      // 압력을 가리키던 둥근 판. 길을 보는 쪽만 바늘이 아직 달아 있다
      const t = g.sub([0, h * 0.64, r + 0.3]);
      const e = Math.min(h * 0.085, wide * 0.24);
      t.hoop([0, 0, 0], e * 0.74, e, [-0.4, 0.6], RU.bronze, { n: 24 });
      t.disc([0, 0, 0], e * 0.76, [-0.4, 0.3], RU.iron, 24);
      for (let k = -3; k <= 3; k++) t.sub([0, 0, 0.3], [0, 0, k * 40]).slab([e * 0.06, e * 0.16, 0.2], [0, e * 0.54, 0], RU.brass, { flush: true });
      t.sub([0, 0, 0.42], [0, 0, 48 + i * 11]).slab([e * 0.09, e * 0.66, 0.16], [0, 0, 0], i === 4 ? RU.window : RU.brass);
      t.disc([0, 0, 0], e * 0.16, [0, 0.5], RU.brass, 8);
    }
    const c = f.sub([0, 0, 0], [0, i * 45 + 22.5, 0]);
    c.slab([2.3, h * 0.36, 2.6], [0, h * 0.06, r - 0.35], RU.brass, { corner: 0.4, inset: 0.12 });
    c.slab([2.8, h * 0.045, 2.5], [0, h * 0.415, r - 0.35], RU.bronze, { corner: 0.5, bevel: 0.16, under: true });
    // 귀를 누르는 갈비. 지붕을 타고 휘어 오른다
    const rib: readonly Uv[] = [[0.55, 0.505], [0.86, 0.6], [0.8, 0.72], [0.5, 0.83], [0.15, 0.93], [-0.3, 1.01]];
    for (let j = 0; j + 1 < rib.length; j++) rod(c, [0, h * rib[j]![1], r + rib[j]![0] - 0.35], [0, h * rib[j + 1]![1] + 0.15, r + rib[j + 1]![0] - 0.35], 1.3, RU.bronze);
    for (const [out, t] of [[0.9, 0.62], [0.42, 0.86]] as const) c.slab([2, 0.8, 1.6], [0, h * t, r + out - 0.55], RU.brass, { corner: 0.4, bevel: 0.14, under: true });
    c.lathe([0, h - 0.6, r - 0.75], [[0.8, 0], [0.62, 0.7], [0.62, 1.9], [0.9, 2.2], [0.9, 2.8], [0.58, 2.8], [0.58, 1.8], [0, 1.8]], RU.bronze, { seg: 8, paints: { 3: RU.brass, 5: RU.dark, 6: RU.dark } });
  }
};

/** 음조의 제단. 사방에 선 거대한 소리굽쇠 넷이 속불을 품은 여덟 모 몸을 조이고, 갈래가 윗면 위로 솟아 왕관이 된다. 윗면은 평평하다. */
function altar(f: Spot, p: Plot): void {
  const [r, h] = [p.w / 2, p.top];
  const ring = (a: number, y: number, tall: number, paint: Paint, more: Shape = {}): void => void f.slab([a * 2, tall, a * 2], [0, y, 0], paint, { corner: a * 2 * OCT, under: true, ...more });
  ring(r + 0.3, 0, 1.2, RU.stoneDark, { inset: 0.12 });
  ring(r - 0.1, 1.2, 1.1, RU.stone, { inset: 0.12 });
  ring(r - 0.5, 2.3, 1.1, RU.bronze, { bevel: 0.2 });
  ring(r - 0.92, 3.4, h - 5.4, RU.iron);
  for (const [i, a] of [r - 0.5, r - 0.2, r - 0.02].entries()) ring(a, h - 2.1 + i * 0.7, 0.7, i === 1 ? RU.brass : RU.bronze, { bevel: i === 2 ? 0.14 : 0 });
  for (let i = 0; i < 4; i++) {
    const g = f.sub([0, 0, 0], [0, i * 90, 0]).sub([0, 0, r]);
    const half: readonly Uv[] = [[1.15, 2.4], [0.95, 5.8], [1.9, 6.5], [1.9, 7.3], [3, 8], [2.85, h + 2.9], [1.4, h + 2.9], [1.4, 10], [0.7, 9.4]];
    g.cut([...half, ...[...half].reverse().map(([u, v]): Uv => [-u, v])], [-1.2, 0.45], RU.brass, 0.18, true);
    for (const k of [-1, 1]) g.slab([1.9, 0.8, 2], [k * 2.13, h + 1.7, -0.35], RU.bronze, { bevel: 0.16, corner: 0.3, under: true });
    g.slab([2.6, 1.1, 1.7], [0, 3.3, -0.2], RU.bronze, { flush: true, corner: 0.4, bevel: 0.14, under: true });
    g.slab([2.4, h * 0.42, 0.4], [0, 9.6, -0.95], RU.dark, { flush: true });
    g.slab([0.5, h * 0.34, 0.4], [0, 10.4, -0.8], RU.lamp, { flush: true });
    // 굽쇠의 떨림을 받아 울리던 굵은 통. 밑에 바람이 새던 입이 있고, 나머지는 매끈하게 비웠다
    const c = f.sub([0, 0, 0], [0, i * 90 + 45, 0]).sub([0, 0, r - 1.75]);
    c.lathe([0, 3.3, 0], [[2.3, 0], [2.3, 0.9], [1.9, 1.5], [1.9, h * 0.6], [2.2, h * 0.6 + 0.3], [2.2, h * 0.6 + 1.2], [1.6, h * 0.6 + 1.9], [1.6, h - 5.2]], RU.bronze, { seg: 20, paints: { 0: RU.brass, 3: RU.brass, 4: RU.brass, 5: RU.brass } });
    c.slab([2, 2.4, 0.5], [0, 5.6, 1.6], RU.dark, { flush: true, top: [0.7, 1] });
    c.slab([2.7, 0.6, 1.4], [0, 8, 1.35], RU.brass, { flush: true, corner: 0.4, under: true });
  }
}

/** 무너진 석축. 신전 앞을 막던 문벽의 토막이다. 한쪽 끝 기둥은 어깨까지 온전하고 다른 쪽은 부러졌다. 홀수째에는 눈에 묻힌 톱니가 든 홍예가, 짝수째에는 깨진 큰 고리가 남아 있다. 딛는 윗면은 고르다. */
const berm: Build = (f, p, nth, rnd) => {
  const { w, d, top: h } = p;
  const whole = nth % 2 ? 1 : -1;
  const half = w / 2 - 4.7;
  f.slab([w - 1.9, h - 0.2, d - 1.9], [0, 0, 0], RU.stoneDark);
  f.slab([w - 1.2, 1.1, d - 0.5], [0, h - 1.1, 0], WALL, { bevel: 0.14, under: true });
  f.slab([w + 0.8, 1.3, d + 1.1], [0, 0, 0], RU.stoneDark, { inset: 0.16 });
  for (const u of [-1, 1]) {
    // 허리가 잘록하고 어깨가 세 번 내민 문기둥. 부러진 쪽은 어깨돌이 군데군데 빠졌다
    const x = u * (w / 2 - 2.4);
    f.slab([5.6, h * 0.16, d + 0.9], [x, 1.1, 0], RU.stone, { inset: 0.14, corner: 0.5, bevel: 0.2 });
    f.slab([4.6, h * 0.52, d - 0.2], [x, h * 0.2, 0], RU.stone, { inset: 0.42, corner: 0.5 });
    f.slab([4.7, 1, d - 0.1], [x, h * 0.6, 0], RU.bronze, { corner: 0.6, bevel: 0.16, under: true });
    for (const [i, out] of [0.05, 0.75, 1.4].entries()) {
      const y = h * (0.7 + i * 0.1);
      if (u === whole || i === 0) { f.slab([4.5 + out, h * 0.1, d - 0.2 + out], [x, y, 0], i === 1 ? RU.stone : WALL, { corner: 0.5, bevel: 0.16, under: true }); continue; }
      for (const v of [-1, 0, 1]) if (v !== i - 1) f.slab([4.3 + out - rnd() * 0.7, h * 0.1, (d + out) / 3 - 0.2], [x, y, (v * (d + out)) / 3], v ? WALL : RU.stone, { corner: 0.3, bevel: 0.16, rot: [0, (rnd() - 0.5) * 9, 0], under: true });
    }
    // 부러지고 남은 윗돌. 온전한 끝은 앞 가장자리에, 부러진 끝은 뒤 가장자리에만 섰다
    if (u === whole) f.slab([4.4, 2.8, 1.3], [x + u * 0.4, h, -d / 2 + 0.4], WALL, { slant: [-u * 2, 0.3], corner: 0.25 });
    else f.slab([2.6, 1.1, 1.3], [x, h, d / 2 - 0.4], RU.stone, { slant: [-u * 0.7, 0.3], corner: 0.25 });
  }
  for (const v of [-1, 1]) {
    const g = f.sub([0, 0, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    skin(g, -half, half, h * 0.8, h - 1, 0.25, RU.stone, { bevel: 0.14, under: true });
    if (nth % 2 === 0) {
      const [span, rise] = [Math.min(half * 1.1, 7.4), h * 0.64];
      g.cut([[-half, 0], ...vault(span, rise), [half, 0], [half, h * 0.8], [-half, h * 0.8]], [-BACK, -0.1], WALL, 0.16);
      g.cut([...vault(span, rise), ...vault(span, rise, 0.9).reverse()], [-0.3, 0.4], RU.stone, 0.16);
      cog(g, [v * whole * 0.5, 1.5, -0.35], span * 0.33, 0.9, 14, 8, [2, 3]);
    } else {
      skin(g, -half, half, 0, h * 0.8, -0.1, WALL);
      const mid: Vec3 = [0, h * 0.42, 0];
      const q = Math.min(h * 0.34, half * 0.94);
      g.hoop(mid, q * 0.8, q, [-0.3, 0.6], RU.brass, { n: 26, from: 38, to: 322, caps: true });
      g.hoop(mid, q * 0.4, q * 0.52, [-0.3, 0.5], RU.bronze, { n: 24 });
      for (const a of [-150, -90, 90, 150]) g.sub(mid, [0, 0, a]).slab([0.8, q * 0.36, 0.7], [0, q * 0.48, 0.1], RU.bronze, { flush: true });
    }
    // 부러진 쪽에서 비스듬히 내려온 금
    const s = -whole * v;
    g.cut(([[0.98, 0.8], [0.74, 0.62], [0.8, 0.5], [0.56, 0.3], [0.6, 0.28], [0.86, 0.5], [0.8, 0.61], [1.04, 0.78]] as const).map(([a, b]): Uv => [s * a * half, b * h]), [-0.2, -0.06], RU.dark);
    scree(f, [-whole * w * 0.3, 0, v * (d / 2 + 0.6)], w * 0.24, 1, 9, 2.4, rnd);
  }
  scree(f, [-whole * (w / 2 + 0.6), 0, 0], 1.4, d * 0.5, 9, 2.6, rnd);
  const k = nth === 3 ? 1 : -1;
  fallen(f, [-k * w * 0.36, 0, k * (d / 2 + 1.7)], k * 82, 2.3, [5.4, 4, 4.8], rnd);
};

/** 물길을 이고 가던 돌다리. 기둥과 기둥 사이를 넓고 낮은 홍예 하나가 건넌다. 홍예 밑은 1m 가까이 물러나 그늘이 진다. 윗면이 표의 높이다. */
const deck: Build = (f, p) => {
  const { w, d, low, top } = p;
  const thick = top - low;
  const feet = [-88, -29, 29, 88] as const;
  f.slab([w, thick - 0.4, d - 1.9], [0, low + 0.2, 0], RU.stoneDark, { under: true });
  f.slab([w, 0.9, d], [0, top - 0.9, 0], RU.stone, { bevel: 0.14, under: true });
  for (const v of [-1, 1]) {
    const g = f.sub([0, low, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    for (const [i, a] of [-w / 2, ...feet].entries()) {
      const b = feet[i] ?? w / 2;
      const [x, half, roof] = [(a + b) / 2, (b - a) / 2, thick - 0.9];
      if (half < 6) { skin(g, a, b, 0, roof, -0.05, WALL, { under: true }); continue; }
      const arc = (up: number): Uv[] => Array.from({ length: 13 }, (_, k): Uv => { const t = k / 6 - 1; return [x + t * (half - 3), 2.1 * (1 - t * t) + up]; });
      g.cut([[a, 0], ...arc(0), [b, 0], [b, roof], [a, roof]], [-0.96, -0.05], WALL, 0.12);
      g.cut([...arc(0), ...arc(0.72).reverse()], [-0.96, 0.45], RU.stone, 0.14);
      g.slab([2.2, 1.5, 1.7], [x, roof - 1.3, -0.05], RU.brass, { top: [1.3, 1], bevel: 0.14, flush: true, under: true });
      // 낮은 난간과 그 사이의 돌말뚝
      g.slab([half * 2 - 5, 0.5, 0.7], [x, thick, -0.15], RU.stone, { inset: 0.06, under: true });
      for (let k = -3; k <= 3; k++) g.slab([1.3, 0.85, 1], [x + k * (half * 0.27), thick, -0.15], RU.stone, { inset: 0.14, under: true });
    }
    // 다릿기둥 위로 이어진 돌기둥. 긴 옆선을 끊는다
    for (const u of feet) {
      skin(g, u - 2.7, u + 2.7, -0.3, thick - 0.3, 0.7, RU.stone, { corner: 0.5, under: true });
      g.hoop([u, thick * 0.46, 0.55], 0.75, 1.3, [0, 0.35], RU.brass, { n: 20 });
      crest(g, [u, thick, 0.2], [5.6, 2.7, 1.4]);
      g.slab([1.3, 1.2, 0.5], [u, thick + 0.35, 0.75], Math.abs(u) < 60 ? RU.lamp : RU.dark, { flush: true, corner: 0.3 });
    }
  }
  // 밑면의 깊은 우물천장과, 기둥에서 계단처럼 내민 어깨
  const n = 16;
  for (let i = 0; i <= n; i++) f.slab([2.6, 0.8, d - 1.6], [(w - 2.6) * (i / n - 0.5), low - 0.5, 0], RU.stone, { under: true });
  for (const v of [-0.34, 0, 0.34]) f.slab([w, 0.6, 2.2], [0, low - 0.3, v * d], WALL, { under: true });
  for (const u of feet) for (const k of [-1, 1]) {
    if (u * k > 80) continue;
    const line = ([[0, 0.3], [7, 0.3], [7, -0.4], [4.4, -0.4], [4.4, -1], [1.05, -1], [1.05, -3.8], [0.5, -3.8], [0.5, -6.6], [0, -6.6]] as const).map(([x, y]): Uv => [u + k * (2.4 + x), low + y]);
    for (const v of [-0.33, 0.33]) f.cut(line, [v * d - 1.5, v * d + 1.5], RU.stone, 0.14, true);
  }
};

const pier: Build = (f, p) => {
  const { w, d, top: h } = p;
  f.slab([w - 0.2, h, d - 0.2], [0, 0, 0], WALL, { corner: 0.9 });
  f.slab([w + 1.6, 1.4, d + 1.6], [0, 0, 0], RU.stoneDark, { corner: 1.2 });
  f.slab([w + 0.9, 2.2, d + 0.9], [0, 1.4, 0], RU.stone, { corner: 1, inset: 0.2 });
  for (const [t, paint] of [[0.42, RU.brass], [0.7, RU.stone]] as const) f.slab([w + 0.7, 0.9, d + 0.7], [0, h * t, 0], paint, { corner: 1.1, under: true });
  crown(f, w, d, [0, h - 1.6, 0], 0.9, 1.6, 0.9);
  for (let k = 0; k < 4; k++) {
    const [long, half] = k % 2 === 1 ? [d, w / 2] : [w, d / 2];
    const g = f.sub([Math.sin(k * 90 * DEG) * half, 0, Math.cos(k * 90 * DEG) * half], [0, k * 90, 0]);
    skin(g, -long * 0.24, long * 0.24, 3.6, h * 0.42, 0.45, RU.stone, { panel: { inset: 0.5, depth: 0.5 } });
    slit(g, [0, h * 0.5, -0.05], 0.9, h * 0.15, false);
  }
};

/** 기중기의 다리. 여덟 모 황동 기둥을 고리로 조였다. 마주 선 다리 쪽으로 계단진 어깨를 내밀어 들보의 밑을 받친다. */
const leg: Build = (f, p) => {
  const { w, d, top: h } = p;
  const inward = Math.sign(-661 - p.z);
  f.slab([w - 0.6, h - 0.2, d - 0.6], [0, 0, 0], RU.bronze, { corner: 1.3 });
  f.slab([w + 1.7, 2, d + 1.7], [0, 0, 0], RU.stoneDark, { corner: 1.6, inset: 0.15 });
  f.slab([w + 1, 3.4, d + 1], [0, 2, 0], RU.stone, { corner: 1.4, inset: 0.3 });
  for (const [t, tall] of [[0.42, 2], [0.76, 1.6]] as const) {
    f.slab([w + 0.4, tall, d + 0.4], [0, h * t, 0], RU.brass, { corner: 1.5, bevel: 0.2, under: true });
    f.slab([w + 1.1, tall * 0.4, d + 1.1], [0, h * t + tall * 0.3, 0], RU.iron, { corner: 1.7, bevel: 0.12, under: true });
  }
  crown(f, w - 0.6, d - 0.6, [0, h - 1.8, 0], 0.8, 1.8, 1, RU.brass);
  for (let k = 0; k < 4; k++) {
    const g = f.sub([Math.sin(k * 90 * DEG) * (w / 2 - 0.3), 0, Math.cos(k * 90 * DEG) * (w / 2 - 0.3)], [0, k * 90, 0]);
    // 사람이 오르던 발판은 한 면에만 있고, 나머지는 길고 민 판이다
    if (k === 1) for (let y = 5.8; y < h * 0.75; y += 1.3) g.slab([1.7, 0.4, 0.9], [0, y, 0], RU.brass, { flush: true, under: true });
    else for (const [a, b] of [[0.15, 0.4], [0.49, 0.74]] as const) g.slab([w * 0.46, h * (b - a), 1.1], [0, h * a, 0], RU.brass, { flush: true, corner: 0.6, inset: 0.06, under: true });
  }
  const g = f.sub([0, 0, 0], [0, -90 * inward, 0]);
  const line = ([[2.4, -8.4], [3.3, -8.4], [3.3, -5.6], [3.9, -5.6], [3.9, -1.15], [11.05, -1.15], [11.05, -0.05], [2.4, -0.05]] as const).map(([x, y]): Uv => [x, h + y]);
  g.cut(line, [-2.5, 2.5], RU.bronze, 0.2, true);
  g.cut(line.map(([x, y], i): Uv => [i > 0 && i < 6 ? x - 0.4 : x, i < 6 ? y + 0.35 : y - 0.3]), [-2.8, 2.8], RU.brass, 0.12, true);
};

/** 기중기의 들보. 밑에는 톱니 레일이 늘어서고, 가운데에는 온 뜰을 돌리던 큰 톱니의 집이 윗선 위로 솟는다. 나머지는 길고 민 판으로 비웠다. 윗면을 걸을 수 있다. */
const beam: Build = (f, p) => {
  const { w, d, low, top } = p;
  const h = top - low;
  f.slab([w, h - 0.8, d - 1.9], [0, low + 0.4, 0], RU.iron, { under: true });
  f.slab([w, 0.9, d - 0.2], [0, top - 0.9, 0], RU.bronze, { under: true });
  // 밑면의 등뼈와 갈비
  f.slab([w, 0.9, d * 0.3], [0, low - 0.4, 0], RU.bronze, { bevel: 0.16, under: true });
  for (let i = 0; i <= 28; i++) f.slab([1.3, 0.7, d - 1.4], [(w - 1.3) * (i / 28 - 0.5), low - 0.1, 0], i % 4 ? RU.bronze : RU.brass, { under: true });
  /** 큰 톱니집의 가운데 높이와 문턱까지의 반지름. */
  const [mid, hub]: Uv = [5, 4.7];
  for (const v of [-1, 1]) {
    const g = f.sub([0, low, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    for (const k of [-1, 1]) {
      const span = (x0: number, x1: number, y0: number, y1: number, out: number, paint: Paint, more: Shape = {}): void => skin(g, Math.min(k * x0, k * x1), Math.max(k * x0, k * x1), y0, y1, out, paint, { under: true, ...more });
      // 밑 띠와 세 번 내민 윗띠
      span(hub * 0.45, w / 2, 0, 1.4, 0.5, RU.brass, { bevel: 0.2 });
      span(hub * 0.62, w / 2, 1.4, 2, 0.1, RU.bronze);
      for (const [j, out] of [0.05, 0.4, 0.75].entries()) span(hub, w / 2, h - 2 + j * 0.62, j === 2 ? h : h - 1.38 + j * 0.62, out, j === 1 ? RU.brass : RU.bronze);
      // 칸막이 기둥. 다리 위의 것이 가장 크다
      for (const [u, wide, tall] of [[24, 3.4, 1.7], [44, 3.4, 1.7], [66, 8, 2.8]] as const) {
        span(u - wide / 2, u + wide / 2, -0.3, h, 0.9, RU.brass, { corner: 0.5 });
        crest(g, [k * u, h, 0], [wide * 1.15, tall, 1.6]);
      }
      ziggurat(g, [k * 66, h * 0.48, 0.8], 5, 4.6, [RU.bronze, RU.brass, RU.bronze], 0.6, 0.06);
      g.slab([2, 1.5, 0.5], [k * 66, h + 0.4, 0.7], RU.lamp, { flush: true, corner: 0.4 });
      // 길고 민 판 둘과, 꺾임무늬 띠 하나
      ziggurat(g, [k * 14.6, 4, -0.7], 14, 3.4, [RU.brass, RU.bronze, RU.brass], 0.5, 0.28);
      ziggurat(g, [k * 54, 4, -0.7], 14.6, 3.4, [RU.brass, RU.bronze, RU.brass], 0.5, 0.28);
      skin(g, k * 34 - 7.8, k * 34 + 7.8, 2.2, 5.8, -0.45, RU.bronze);
      meander(g, 14.4, 2.3, [k * 34, 4, -0.45], 5, RU.brass, 0.42, 0.5);
      for (let i = 0; i < 26; i++) { const x = hub + 1.4 + (i * (w / 2 - hub - 2.4)) / 25; g.slab([1.15, 1.2, 1.5], [k * x, -0.85, -0.2], RU.brass, { top: [1.4, 1], under: true }); }
    }
    // 톱니집: 계단진 어깨, 문턱 고리, 멈춘 톱니
    shoulders(g, h, 1.05, [[3.9, 8.5], [2.9, 6.2]], [RU.brass, RU.bronze]);
    g.disc([0, mid, 0], hub, [-0.95, -0.55], RU.dark, 32);
    g.hoop([0, mid, 0], hub - 0.6, hub + 0.5, [-0.9, 0.85], RU.brass, { n: 40 });
    cog(g, [0, mid, 0], hub * 0.68, 0.9, 16, 6);
    // 레일에 매달린 수레. 바퀴 둘이 톱니를 물고, 감아올린 집게는 들보에 바짝 붙어 있다
    const x = v * 34;
    skin(g, x - 5, x + 5, -0.9, 2.6, 0.95, RU.bronze, { corner: 0.9, bevel: 0.2, under: true });
    for (const k of [-1, 1]) { g.hoop([x + k * 2.5, 0.85, 0.6], 0.8, 1.5, [0, 0.45], RU.brass, { n: 20 }); g.disc([x + k * 2.5, 0.85, 0.6], 0.5, [0, 0.4], RU.iron, 8); }
  }
  f.slab([8.6, 1.3, d * 0.84], [34, low - 1, 0], RU.bronze, { bevel: 0.2, corner: 0.8, under: true });
  f.lathe([34, low - 1.5, 0], [[0, -3], [1, -3], [1, -2.2], [0.7, -2.2], [0.7, 2.2], [1, 2.2], [1, 3], [0, 3]], RU.brass, { rot: [90, 0, 0], seg: 14 });
};

/** 구역을 가르는 계단식 성벽. 남쪽 면은 앞 구역의, 북쪽 면은 다음 구역의 얼굴을 한다. 길에서 먼 끝은 건물에 가려 민 벽으로 둔다. */
const wall: Build = (f, p, nth, rnd) => {
  const { w, d, top: h } = p;
  const gate = Math.floor(nth / 2);
  const near = Math.sign(AXIS - p.x);
  const c: Coat = { body: WALL, trim: gate === 2 ? RU.brass : RU.bronze, lit: 0.12, rnd };
  const [low, mid] = [h * 0.4, h * 0.34];
  // 문짝이 이 속으로 미끄러져 들어온다. 속을 문짝보다 두껍게 둔다
  f.slab([w, h - 0.6, d - 1.6], [0, 0, 0], RU.stoneDark);
  for (const v of [-1, 1]) {
    const g = f.sub([0, 0, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    skin(g, -w / 2, w / 2, 0, low, 0.6, WALL, { top: [1, 0.86], shift: [0, -0.1] });
    g.slab([w, 0.9, 1.9], [0, low - 0.6, 0], RU.stone, { flush: true, under: true });
    skin(g, -w / 2, w / 2, low, low + mid, 0.1, WALL);
    g.slab([w, 0.9, 1.6], [0, low + mid - 0.5, -0.1], c.trim, { flush: true, under: true });
    skin(g, -w / 2, w / 2, low + mid, h, -0.35, RU.stone);
    const kind = v < 0 ? gate : gate + 1;
    const n = Math.round(w / 11);
    for (let i = 0; i < n; i++) {
      const x = near * v * (w / 2 - (i + 0.5) * 11);
      if (i > 5) break;
      const at = g.sub([x, 0, 0]);
      fin(at, near * v * 5.5, 0, 2.6, h * 0.98, 0.95, i % 2 ? RU.stone : RU.brass);
      if (kind === 0) {
        // 공방 쪽: 세 칸에 하나만 큰 톱니가 박혔고, 나머지는 굵은 관 한 줄이나 민 벽이다
        if (i % 3 === 1) { at.disc([0, 5.4, 0.3], 4.5, [0, 0.35], RU.dark, 28); cog(at, [0, 5.4, 0.6], 3.5, 0.42, 14, i * 9); }
        if (i % 3 === 2) main(at, [[0, 0, 0.18], [0, h * 0.7, 0.18]], 0.6, 6, RU.brass);
        if (i % 2 === 0) slit(at, [i % 3 === 2 ? 2.6 : 0, low + 1.8, 0.05], 1.2, mid * 0.5, i === 0);
      } else if (kind === 1) {
        // 거리 쪽: 눈먼 홍예와 좁은 창
        at.cut([...vault(5.6, low * 0.8), ...vault(5.6, low * 0.8, 0.9).reverse()], [0, 0.95], RU.stone, 0.14);
        at.slab([5.4, low * 0.72, 0.4], [0, 0.6, 0.45], RU.dark, { flush: true, top: [0.8, 1] });
        if (i % 2) for (const u of [-1.4, 1.4]) slit(at, [u, low + 1.8, 0.05], 0.9, mid * 0.5, rnd() < 0.2);
      } else {
        // 의식의 뜰: 감실마다 소리관 셋
        at.slab([6.4, h * 0.62, 0.5], [0, 1.4, 0.35], RU.dark, { flush: true, top: [0.9, 1] });
        for (const [j, t] of [0.46, 0.56, 0.46].entries()) reed(at, [(j - 1) * 1.8, 1.8, 0.25], 0.66, h * t, j === 1 ? RU.brass : RU.bronze);
        at.slab([7.2, 0.8, 1.6], [0, h * 0.63, 0], RU.brass, { flush: true, under: true });
        if (i % 2 === 0) slit(at, [0, h * 0.77, -0.35], 1.2, h * 0.12, i === 2);
      }
    }
    if (kind === 0) main(g, [[-w / 2, h * 0.7, 0.4], [w / 2, h * 0.7, 0.4]], 0.5, 8);
  }
  f.slab([w, 0.8, d + 1.2], [0, h - 0.8, 0], RU.stone, { under: true });
  // 벽의 윗선. 버팀벽마다 계단진 돌마루가 솟고 그 사이는 길게 비운다
  f.slab([w, 0.9, 3], [0, h, 0], WALL, { inset: 0.2 });
  for (let i = 0; i <= Math.min(Math.round(w / 11), 6); i++) crest(f, [near * (w / 2 - i * 11), h - 0.1, 0], [i % 2 ? 4.4 : 5.8, i % 2 ? 2.4 : 4, d + 0.9], i % 2 ? RU.stone : RU.brass);
};

/** 문 양옆의 탑. 앞뒤로 신호등이 든 세로 홈이 있고, 꼭대기에 큰 등불을 이었다. */
const post: Build = (f, p) => {
  const { w, d, top: h } = p;
  f.slab([w - 0.6, h - 0.2, d - 0.6], [0, 0, 0], WALL, { corner: 1.2 });
  f.slab([w + 1.7, 1.6, d + 1.7], [0, 0, 0], RU.stoneDark, { corner: 1.6 });
  for (const [t, tall, out] of [[0, 0.3, 1.2], [0.3, 0.3, 0.6]] as const) {
    f.slab([w + out, h * tall, d + out], [0, h * t, 0], RU.stone, { corner: 1.5, inset: 0.15 });
    f.slab([w + out + 0.6, 1.1, d + out + 0.6], [0, h * (t + tall) - 0.7, 0], RU.brass, { corner: 1.7, bevel: 0.15, under: true });
  }
  for (const v of [-1, 1]) {
    const g = f.sub([0, 0, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    // 신호의 홈: 길쭉한 여덟 모 테를 두 번 깎고 가운데에 좁은 불길을 냈다
    ziggurat(g, [0, h * 0.5, 0.3], 5, h * 0.66, [RU.stone, RU.bronze], 0.75, 0.3);
    g.slab([1.5, h * 0.55, 0.4], [0, h * 0.225, 0.74], RU.dark, { flush: true, corner: 0.4 });
    for (const t of [0.34, 0.5, 0.66]) g.slab([2.2, 0.7, 1.2], [0, h * t - 0.35, 0.42], RU.brass, { flush: true, corner: 0.3, bevel: 0.12, under: true });
    door(g, [0, 1.6, 0.3]);
  }
  // 문짝이 드나드는 홈의 문설주. 열린 문짝의 끝이 이 뒤에 숨는다
  const inner = Math.sign(AXIS - p.x) * (w / 2);
  f.slab([1.4, h - 9, 7], [inner, 0, 0], RU.stoneDark);
  for (const v of [-1, 1]) f.slab([1.8, h - 9, 0.8], [inner, 0, v * 3.4], RU.brass, { corner: 0.16 });
  for (let y = 4; y < h - 11; y += 5) f.slab([1.6, 1.1, 6], [inner, y, 0], RU.bronze, { bevel: 0.14, under: true });
  const top = crown(f, w - 0.8, d - 0.8, [0, h - 2.4, 0], 1, 2.4, 1.2, RU.brass);
  f.slab([w * 0.8, 1.6, w * 0.8], [0, top, 0], RU.stone, { corner: w * 0.8 * OCT, inset: 0.2 });
  lantern(f, [0, top + 1.6, 0], 2.3);
  for (const v of [-1, 1]) spire(f, [0, top, v * (d / 2 - 1.4)], 2.2, 2.8);
};

/** 문루의 톱니가 걸린 높이(들보 밑에서)와 불의 고리의 반지름. 신호등이 함께 쓴다. */
const SEAL = { y: 6, r: 4.75 } as const;

/** 문 위의 문루. 계단진 박공 가운데에 멈춘 톱니가 걸리고, 톱니 뒤로 불의 고리가 새어 나온다. */
const lintel: Build = (f, p) => {
  const { w, d, low, top } = p;
  const h = top - low;
  f.slab([w, h, d - 1.7], [0, low, 0], RU.stoneDark, { under: true });
  for (const v of [-1, 1]) {
    const g = f.sub([0, low, (v * d) / 2], [0, v > 0 ? 0 : 180, 0]);
    const side = SEAL.r + 0.8;
    for (const k of [-1, 1]) {
      const [x0, x1] = [Math.min(k * side, (k * w) / 2), Math.max(k * side, (k * w) / 2)];
      skin(g, x0, x1, 0, 2.4, 0.4, RU.bronze, { under: true, bevel: 0.2 });
      skin(g, x0, x1, 2.4, h - 1.8, -0.1, WALL);
      meander(g, 11.5, 2.5, [k * 13.2, 4.7, -0.1], 4, RU.brass, 0.46, 0.45);
      skin(g, k * 20.8 - 0.9, k * 20.8 + 0.9, 0, h, 0.7, RU.stone, { corner: 0.2 });
    }
    shoulders(g, h, 0.95, [[5.1, 15], [4.5, 10.5], [3.4, 6.8]], [RU.stone, RU.bronze]);
    g.disc([0, SEAL.y, 0], SEAL.r + 0.4, [-0.95, -0.5], RU.dark, 40);
    g.hoop([0, SEAL.y, 0], SEAL.r + 0.3, SEAL.r + 1.2, [-0.9, 0.8], RU.brass, { n: 44 });
    cog(g, [0, SEAL.y, 0.05], 3.55, 0.85, 16);
  }
  for (const k of [-1, 1]) crown(f.sub([k * (w / 4 + 3), 0, 0]), w / 2 - 6, d - 0.4, [0, top - 1.8, 0], 0.9, 1.8, 0, RU.brass);
  f.slab([w, 0.5, d - 0.2], [0, top - 0.5, 0], RU.stone, { under: true });
};

const BUILD: Readonly<Record<Exclude<Skin, 'gate'>, Build>> = { stack, tank, hall, tower, berm, deck, pier, leg, beam, wall, post, lintel };

/** 문짝 하나. 가운데 이음매를 x=0에 두고 side 쪽으로 뻗는다. 동심 고리와 톱니 자물쇠가 두 짝에 반씩 새겨져 있다. */
function leaf(p: Plot, side: number): Yard {
  const yard = new Yard();
  const f = new Spot(yard, [0, 0, 0]);
  const [w, h, d] = [p.w / 2, p.top, p.d];
  f.slab([w, h, d - 1.4], [(side * w) / 2, 0, 0], RU.brass, { under: true });
  for (const v of [-1, 1]) {
    const g = f.sub([0, 0, v * (d / 2 - 0.7)], [0, v > 0 ? 0 : 180, 0]);
    const k = side * v;
    const mid: Vec3 = [0, h / 2, 0];
    const half = k > 0 ? { from: 0, to: 180, caps: true } : { from: 180, to: 360, caps: true };
    const turn = (deg: number): number => (k > 0 ? -deg : deg);
    g.hoop(mid, 11.9, 13.6, [-0.1, 0.8], RU.brass, { ...half, n: 28 });
    g.hoop(mid, 8, 9, [-0.1, 0.7], RU.brass, { ...half, n: 24 });
    g.hoop(mid, 9, 11.9, [-0.1, 0.25], RU.iron, { ...half, n: 24 });
    g.hoop(mid, 0, 7.9, [-0.1, 0.2], RU.bronze, { ...half, n: 20 });
    for (let i = 0; i < 9; i++) g.sub(mid, [0, 0, turn(10 + i * 20)]).slab([1.9, 2.3, 0.9], [0, 9.3, 0.2], i % 2 ? RU.bronze : RU.brass, { top: [1.24, 1], bevel: 0.16 });
    // 자물쇠: 반쪽 톱니와 바큇살, 바깥 고리까지 뻗은 빗장
    g.hoop(mid, 2.9, 4.6, [0, 0.95], RU.brass, { ...half, n: 18 });
    g.hoop(mid, 0, 1.7, [0, 1], RU.brass, { ...half, n: 8 });
    for (let i = 0; i < 6; i++) g.sub(mid, [0, 0, turn(15 + i * 30)]).slab([1.5, 1.4, 0.9], [0, 4.5, 0.45], RU.brass, { top: [0.6, 0.9], bevel: 0.12 });
    for (const a of [30, 90, 150]) {
      g.sub(mid, [0, 0, turn(a)]).slab([1.3, 11, 0.8], [0, 1.5, 0.35], RU.bronze, { bevel: 0.16 });
      g.sub(mid, [0, 0, turn(a)]).slab([2.6, 1.8, 1], [0, 11.8, 0.45], RU.brass, { bevel: 0.2 });
    }
    // 고리 밖의 네 귀. 층층이 솟은 네모
    for (const y of [4.2, h - 4.2]) for (const [j, s] of [7, 5, 2.8].entries()) g.slab([s, s * 0.86, 0.6 + j * 0.3], [k * (w - 4.4), y - (s * 0.86) / 2, 0], j === 1 ? RU.bronze : RU.brass, { flush: true, corner: s * 0.18, under: true });
    g.slab([0.9, h, 1.1], [k * 0.45, 0, 0.1], RU.iron, { flush: true });
    for (let i = 0; i < 7; i++) if (Math.abs(i - 3) > 1) g.slab([1.7, 2.4, 1.3], [k * 0.85, (h * (i + 0.5)) / 7 - 1.2, 0.1], RU.brass, { flush: true, bevel: 0.16 });
    g.slab([w, 1.3, 1.1], [(k * w) / 2, 0, 0.1], RU.iron, { flush: true });
  }
  return yard;
}

/** 문이 열렸는지 알리는 불. 문탑의 세로 홈과, 문루에 걸린 톱니의 뒤와 축에 든다. */
function lamps(p: Plot, paint: Paint): Yard {
  const yard = new Yard();
  const f = new Spot(yard, [p.x, 0, p.z]);
  for (const v of [-1, 1]) {
    const g = f.sub([0, 0, 0], [0, v > 0 ? 0 : 180, 0]);
    // 문탑의 높이는 문짝보다 9m 높다
    const tall = p.top + 9;
    for (const k of [-1, 1]) g.slab([0.5, tall * 0.49, 0.4], [k * (p.w / 2 + 4), tall * 0.255, 7.78], paint, { flush: true });
    g.hoop([0, p.top + SEAL.y, 6], SEAL.r - 0.25, SEAL.r + 0.15, [-0.55, -0.35], paint, { n: 44 });
    g.disc([0, p.top + SEAL.y, 6.6], 0.62, [0, 0.42], paint, 8);
  }
  return yard;
}

/** 소리굽쇠 가로등. 두 갈래 사이에 등불이 걸려 있다. 갈래가 길을 가로로 본다. */
function lampPost(f: Spot, lit: boolean, tilt: number): void {
  f.slab([2.2, 0.7, 2.2], [0, 0, 0], RU.stoneDark, { corner: 0.6 });
  f.slab([1.5, 0.9, 1.5], [0, 0.7, 0], RU.stone, { corner: 0.4, inset: 0.12 });
  const g = f.sub([0, 1.5, 0], [tilt, 0, tilt * 0.6]);
  g.slab([0.7, 5, 0.7], [0, 0, 0], RU.bronze, { corner: 0.7 * OCT, inset: 0.08 });
  for (const y of [0.1, 2.2, 4.6]) g.slab([1.05, 0.36, 1.05], [0, y, 0], RU.brass, { corner: 1.05 * OCT, under: true });
  const fork: Uv[] = [[0.3, 4.9], [1.25, 5.9], [1.36, 10], [0.96, 10], [0.86, 6.3], [0, 5.5], [-0.86, 6.3], [-0.96, 10], [-1.36, 10], [-1.25, 5.9], [-0.3, 4.9]];
  g.cut(fork, [-0.22, 0.22], RU.brass, 0.08, true);
  for (const y of [6.35, 8.4]) g.slab([1.5, 0.2, 0.34], [0, y, 0], RU.bronze, { under: true });
  g.slab([0.84, 1.7, 0.84], [0, 6.6, 0], lit ? RU.lamp : RU.dark, { corner: 0.84 * OCT });
  g.slab([1.1, 0.24, 1.1], [0, 8.24, 0], RU.bronze, { corner: 1.1 * OCT, under: true });
  g.slab([0.7, 0.7, 0.7], [0, 8.5, 0], RU.brass, { corner: 0.7 * OCT, top: [0.2, 0.2] });
}

/** 부서져 눈에 묻힌 자동인형의 조각. 불은 꺼진 지 오래다. */
const WRECKS: readonly ((f: Spot, rnd: Random) => void)[] = [
  // 갈비가 드러난 몸통
  (f, rnd) => {
    const g = f.sub([0, 0.9, 0], [82 + rnd() * 10, 0, 0]);
    g.slab([2.6, 4.6, 2.2], [0, -2.3, 0], RU.dark, { corner: 0.7, top: [1.2, 1] });
    for (let i = 0; i < 5; i++) g.slab([3.2 + i * 0.12, 0.5, 2.8], [0, i * 0.86 - 2, 0], i % 2 ? RU.bronze : RU.brass, { corner: 0.9, bevel: 0.08, under: true });
    g.slab([3.8, 0.8, 3.2], [0, 2.2, 0], RU.bronze, { corner: 1, inset: 0.3, under: true });
    for (const k of [-1, 1]) g.sub([k * 1.9, 1.7, 0], [0, k * 90, 0]).hoop([0, 0, 0], 0.4, 1.1, [0, 0.6], RU.brass, { n: 14 });
    g.slab([1.1, 1, 1.1], [0, 3, 0], RU.iron, { corner: 0.3 });
  },
  // 갈라진 공 껍데기와 속의 톱니
  (f, rnd) => {
    const g = f.sub([0, 1.2, 0], [-34, rnd() * 40, 18]);
    for (let i = 0; i < 8; i++) if (i !== 2) g.sub([0, 0, 0], [0, i * 45, 0]).slab([1.9, 1.7, 0.3], [0, -1.5, 1], i % 2 ? RU.bronze : RU.brass, { top: [1.25, 1], shift: [0, 1.3], under: true });
    g.slab([1.8, 0.3, 1.8], [0, -1.6, 0], RU.bronze, { corner: 0.5, under: true });
    for (const back of [0, 180]) cog(g.sub([0, -0.2, 0], [-90 + back, 0, 0]), [0, 0, 0], 1.6, 0.4, 12);
    rock(f, [2.4, 0, 1.4], 0.8, rnd);
  },
  // 손을 편 팔
  (f) => {
    const g = f.sub([0, 0.7, 0], [90, 0, 0]);
    g.slab([1.3, 3, 1.3], [0, -3.4, 0], RU.bronze, { corner: 0.4, top: [1.1, 1.1], under: true });
    g.slab([1.9, 0.5, 1.9], [0, -0.6, 0], RU.brass, { corner: 0.6, bevel: 0.08, under: true });
    const e = f.sub([0, 0.8, 0], [58, 24, 0]);
    e.slab([1.7, 1.7, 1.7], [0, -0.8, 0], RU.iron, { corner: 0.5, under: true });
    e.slab([1.4, 3, 1.4], [0, 0.8, 0], RU.brass, { corner: 0.4, top: [1.2, 1.2], under: true });
    e.slab([2.1, 0.6, 2.1], [0, 3.6, 0], RU.bronze, { corner: 0.6, bevel: 0.08, under: true });
    for (const k of [-1, 0, 1]) { const p = e.sub([k * 0.66, 4.1, 0], [14, 0, -k * 16]); p.slab([0.5, 1.2, 0.6], [0, 0, 0], RU.bronze, { corner: 0.1 }); p.sub([0, 1.2, 0], [34, 0, 0]).slab([0.44, 1.2, 0.5], [0, 0, 0], RU.brass, { top: [0.4, 0.4] }); }
  },
  // 반쯤 묻힌 머리
  (f) => {
    const g = f.sub([0, 0.2, 0], [-26, 0, 14]);
    g.slab([2.4, 2.9, 2.2], [0, -0.6, 0], RU.bronze, { corner: 0.6, top: [0.9, 0.9] });
    g.slab([2.7, 0.5, 2.5], [0, 1.5, 0], RU.brass, { corner: 0.7, bevel: 0.08, under: true });
    g.slab([1.7, 0.8, 1.7], [0, 2.3, 0], RU.brass, { corner: 0.5, inset: 0.24 });
    g.slab([0.4, 2.1, 0.5], [0, 0.4, 1.1], RU.brass, { top: [0.6, 0.7] });
    for (const k of [-1, 1]) { g.slab([0.66, 0.34, 0.2], [k * 0.62, 1.02, 1.08], RU.dark); g.sub([k * 1.25, 0.9, 0], [0, k * 90, 0]).hoop([0, 0, 0], 0.24, 0.7, [0, 0.4], RU.brass, { n: 12 }); }
    for (let i = -2; i <= 2; i++) g.slab([0.24, 0.9, 0.3], [i * 0.34, -0.3, 1.08], RU.brass);
  },
  // 톱니 하나와 부러진 다리
  (f, rnd) => {
    for (const back of [0, 180]) cog(f.sub([0, 1.3, 0], [-58, 20, 0]).sub([0, 0, 0], [0, back, 0]), [0, 0, 0], 2.4, 0.7, 14, 0, [2, 3]);
    for (const [y, tilt] of [[0, 30], [2.2, 112]] as const) f.sub([2.8, 0.3 + y, 0.6], [tilt, 60, 0]).slab([0.8, 3.2, 0.8], [0, 0, 0], y ? RU.brass : RU.bronze, { corner: 0.2, top: [0.7, 0.7], under: true });
    rock(f, [-2.4, 0, 1], 1, rnd);
  },
];

/** 길가의 작은 것들. 크기를 알려 주는 눈금이고, 부딪히지 않는다. */
function litter(yard: Yard, rnd: Random): void {
  const at = (u: number, z: number, yaw = 0, y = 0): Spot => new Spot(yard, [AXIS + u, y, z], [0, yaw, 0]);
  // 같은 간격으로 선 가로등. 빠르기를 읽는 눈금이다
  let n = 0;
  const lamp = (u: number, z: number): void => { n++; lampPost(at(u, z), n % 7 !== 3, n % 11 === 5 ? 5 : 0); };
  for (let z = -542; z <= -352; z += 27) if (Math.abs(z + 484) > 12) for (const k of [-1, 1]) lamp(k * 18.5, z);
  for (let z = -726; z <= -586; z += 35) for (const k of [-1, 1]) lamp(k * 76, z);
  for (let z = -312; z <= -186; z += 31) for (const k of [-1, 1]) lamp(k * 74.5, z);
  // 길섶의 돌말뚝. 황동 모자를 쓴 사람 키만 한 돌이고 군데군데 빠졌다
  for (let z = -549; z < -344; z += 9) for (const k of [-1, 1]) if (Math.abs(z + 484) > 11 && (z + 549) % 27 !== 9 && rnd() < 0.84) {
    const f = at(k * 19.6, z, rnd() * 20, -0.1);
    const g = rnd() < 0.2 ? f.sub([0, 0, 0], [(rnd() - 0.5) * 26, 0, (rnd() - 0.5) * 26]) : f;
    g.slab([1, 1.5, 1], [0, 0, 0], RU.stone, { corner: OCT, inset: 0.08 });
    g.slab([1.04, 0.22, 1.04], [0, 1.4, 0], RU.bronze, { corner: 1.04 * OCT, under: true });
    g.slab([0.7, 0.42, 0.7], [0, 1.62, 0], RU.brass, { corner: 0.7 * OCT, top: [0.3, 0.3] });
  }
  // 의식의 길 양옆의 낮은 촛대. 하나 걸러 불이 남아 있다
  for (let z = -318, i = 0; z <= -178; z += 14, i++) for (const k of [-1, 1]) if (Math.abs(z + 262) > 13) {
    const f = at(k * 13, z);
    f.slab([1.6, 0.6, 1.6], [0, 0, 0], RU.stoneDark, { corner: 1.6 * OCT, inset: 0.1 });
    f.slab([0.5, 1.7, 0.5], [0, 0.6, 0], RU.bronze, { corner: 0.5 * OCT });
    f.slab([0.8, 0.9, 0.8], [0, 2.2, 0], RU.brass, { corner: 0.8 * OCT, top: [1.8, 1.8], under: true });
    f.slab([1.1, 0.24, 1.1], [0, 3, 0], (i + (k > 0 ? 1 : 0)) % 2 ? RU.lamp : RU.dark, { corner: 1.1 * OCT });
    for (let j = 0; j < 4; j++) f.sub([0, 2.9, 0], [0, j * 90, 0]).slab([0.22, 1, 0.22], [0, 0, 0.62], RU.brass, { top: [0.5, 0.5] });
  }
  for (const [i, [u, z, yaw]] of ([[-72, -724, 8], [-70, -708, 64], [70, -742, 174], [34, -738, 96], [70, -640, 12], [-26, -546, 78], [25, -506, 3], [-26, -468, 176], [27, -424, 5], [-26, -364, 182], [84, -462, 90], [-84, -430, 88], [-68, -318, 60], [68, -236, 8], [-68, -214, 170]] as const).entries()) WRECKS[i % WRECKS.length]!(at(u, z, yaw), rnd);
  for (const [u, z, dir, w, lengths] of [[-30, -556, 14, 2.6, [7, 5, 6]], [29, -478, 8, 2.4, [6, 4, 5]], [-31, -426, 60, 2.6, [6, 6]], [30, -416, 12, 2.4, [5, 7, 4]], [-66, -240, 20, 3, [8, 6, 5]], [66, -300, 170, 3, [7, 6]]] as const) fallen(at(u, z), [0, 0, 0], dir, w, lengths, rnd);
  for (const [u, z, wide, deep, count, most] of [[-34, -556, 5, 4, 10, 2.2], [33, -500, 3, 8, 14, 2.4], [-33, -470, 3, 6, 12, 2], [32, -424, 4, 5, 12, 2.2], [-34, -362, 3, 5, 10, 2], [-73, -626, 3, 6, 10, 2.2], [73, -704, 3, 6, 10, 2], [73, -270, 2, 8, 12, 2.2]] as const) scree(at(u, z), [0, 0, 0], wide, deep, count, most, rnd);
  // 길가의 사람 계단과 난간
  for (const [u, z, yaw] of [[-32.6, -392, 90], [35, -452, -90], [-34, -530, 90], [36, -532, -90]] as const) {
    const f = at(u, z, yaw);
    for (let i = 0; i < 6; i++) f.slab([5, 0.3 * (6 - i), 0.62], [0, 0, i * 0.6], RU.stone);
    for (const k of [-1, 1]) rail(f, [k * 2.6, 1.7, 0], [k * 2.6, 0.2, 3.4], 1.8);
  }
  // 바깥 뜰과 안쪽 뜰의 둘레를 막은 담. 건물 사이로 빠져나갈 수 없음을 보인다
  for (const [z, len, u] of [[-705, 10, 79.5], [-643, 14, 79.5], [-582, 12, 79.5], [-280, 12, 77.5], [-228, 10, 77.5], [-178, 12, 77.5]] as const) for (const k of [-1, 1]) {
    const f = at(k * u, z, k * -90);
    f.slab([len, 9, 1.6], [0, 0, 0], WALL);
    f.slab([len, 1.4, 2.4], [0, 0, 0], RU.stoneDark, { inset: 0.1 });
    f.slab([len, 0.7, 2.4], [0, 6.6, 0], RU.bronze, { under: true });
    f.slab([len, 0.7, 2.2], [0, 8.6, 0], RU.stone, { under: true });
    const m = Math.round(len / 3.4);
    crest(f, [0, 9.2, 0], [len * 0.55, 2.6, 2]);
    for (let i = 0; i < m; i++) f.slab([1.1, 3.4, 0.4], [(len * (i + 0.5)) / m - len / 2, 2.4, 0.75], RU.dark, { flush: true });
  }
}

interface Door {
  leaves: readonly [Mesh, Mesh];
  half: number;
  shut: Mesh;
  pass: Mesh;
  /** 열린 정도(0~1)와 열리는 중인지. */
  k: number;
  open: boolean;
}

/** 건물과 문의 번호. 1부터 센다. */
const HOMES: ReadonlyMap<Block, number> = new Map([...PLOTS, ...DOORS].map((p, i) => [p, i + 1]));

/** 도시의 모양. */
interface TownCut {
  readonly sewn: readonly Sewn[];
  /** DOORS의 차례다. */
  readonly doors: readonly { readonly leaves: readonly [BufferGeometry, BufferGeometry]; readonly shut: BufferGeometry; readonly pass: BufferGeometry }[];
  /** 지붕의 표. PLOTS의 차례다. */
  readonly roofs: readonly (Chart | null)[];
}

/** 도시를 깎는다. 건물 하나마다 쉬므로 부른 쪽이 화면에 틈을 줄 수 있다. */
export function* cutTown(): Generator<void, TownCut> {
  // 화면 밖의 것을 통째로 건너뛰게 구역과 좌우로 나눠 담는다
  const chunks = new Map<string, Yard>();
  const chunk = (x: number, z: number): Yard => {
    const key = `${DOORS.filter((d) => z > d.z).length}/${Math.floor((z % 1000) / 80)}/${Math.sign(Math.round((x - AXIS) / 20))}`;
    const found = chunks.get(key) ?? new Yard();
    chunks.set(key, found);
    return found;
  };
  const roofs = new RoofChart();
  const count = new Map<Skin, number>();
  for (const [i, p] of PLOTS.entries()) {
    if (p.skin === 'gate') continue;
    const nth = count.get(p.skin) ?? 0;
    count.set(p.skin, nth + 1);
    const yard = chunk(p.x, p.z);
    const before = yard.size;
    BUILD[p.skin](new Spot(yard, [p.x, 0, p.z], [0, p.yaw / DEG, 0]), p, nth, rng(i * 7919 + 23));
    roofs.read(p, yard.corners(before));
    yard.claim(HOMES.get(p)!, before);
    yield;
  }
  const small = new Yard();
  litter(small, rng(20261223));
  const parts: BufferGeometry[] = [];
  for (const yard of [...chunks.values(), small]) {
    yield;
    parts.push(...carve(yard.toGeometry(), CELL));
  }
  const sewn: Sewn[] = [];
  for (const one of sews(parts)) {
    yield;
    sewn.push(one);
  }
  yield;
  const doors = DOORS.map((p) => {
    const cut = (yard: Yard): BufferGeometry => weld(yard.claim(HOMES.get(p)!).toGeometry());
    return { leaves: [cut(leaf(p, -1)), cut(leaf(p, 1))] as const, shut: cut(lamps(p, EMBER)), pass: cut(lamps(p, RU.lamp)) };
  });
  return { sewn, doors, roofs: PLOTS.map((p) => roofs.of(p)) };
}

/** 임무 전장의 건물과 문. */
export class Town {
  readonly group = new Object3D();
  /** 카메라가 지붕에 들거나 가렸는지 보는 표. */
  readonly roofs = new RoofChart();
  /** 건물과 문의 번호. 1부터 센다. */
  readonly homes = HOMES;
  private doors: readonly Door[] = [];
  /** 처음에 열어 둘 문의 수. 문이 서기 전에 정해질 수도 있다. */
  private opened = 0;
  private rising: Generator<void, void> | null;

  /** later면 step을 부를 때 짓는다. 첫 화면에는 보이지 않아, 먼저 짓느라 기다리게 할 까닭이 없다. */
  constructor(private readonly material: Material, when: 'now' | 'later' = 'now') {
    this.rising = this.rise();
    if (when === 'now') this.step(Infinity);
  }

  /** 다 섰는지. */
  get done(): boolean {
    return !this.rising;
  }

  /** 남은 건물을 이만큼의 시간(밀리초) 안에서만 짓는다. 일꾼이 깎고 있으면 기다리되, 끝까지 지으라고 하면(Infinity) 직접 깎는다. 이번에 마지막 하나까지 섰으면 true. */
  step(ms: number): boolean {
    if (!this.rising || (ms !== Infinity && digging('town'))) return false;
    const until = performance.now() + ms;
    while (this.rising && performance.now() < until) if (this.rising.next().done) this.rising = null;
    return !this.rising;
  }

  private *rise(): Generator<void, void> {
    const { material } = this;
    const { sewn, doors, roofs } = quarried('town') ?? (yield* cutTown());
    PLOTS.forEach((p, i) => roofs[i] && this.roofs.put(p, roofs[i]));
    for (const { geometry, patches } of sewn) this.group.add(new Quilt(geometry, patches, material));
    this.doors = DOORS.map((p, i): Door => {
      const cut = doors[i]!;
      const leaves = cut.leaves.map((g) => {
        const mesh = this.mesh(g, material);
        mesh.position.set(p.x, 0, p.z);
        return mesh;
      }) as [Mesh, Mesh];
      const door = { leaves, half: p.w / 2, shut: this.mesh(cut.shut, material), pass: this.mesh(cut.pass, material), k: 0, open: false };
      this.group.add(...leaves, door.shut, door.pass);
      return door;
    });
    this.reset(this.opened);
  }

  private mesh(geometry: BufferGeometry, material: Material): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }

  /** 도시에 섞여 있지만 움직이거나 켜지고 꺼지는 것. */
  get movers(): ReadonlySet<Object3D> {
    return new Set(this.doors.flatMap((d) => [...d.leaves, d.shut, d.pass]));
  }

  /** 처음 opened개의 문을 열어 두고 나머지는 닫는다. */
  reset(opened: number): void {
    this.opened = opened;
    this.doors.forEach((d, i) => {
      d.open = i < opened;
      d.k = d.open ? 1 : 0;
      this.pose(d);
    });
  }

  open(nth: number): void {
    const door = this.doors[nth];
    if (door) door.open = true;
  }

  /** dt는 싸움에서 흐른 시간. 규칙이 문을 터 주는 때와 문짝이 다 비켜선 때가 같다. */
  update(dt: number): void {
    for (const d of this.doors) {
      if (!d.open || d.k >= 1) continue;
      d.k = Math.min(1, d.k + dt / OPENING);
      this.pose(d);
    }
  }

  /** 문짝은 옆으로 미끄러져 벽 속으로 들어간다. */
  private pose(d: Door): void {
    d.leaves.forEach((mesh, i) => (mesh.position.x = AXIS + (i ? 1 : -1) * d.half * 0.98 * smooth(d.k)));
    d.shut.visible = !d.open;
    d.pass.visible = d.open;
  }
}
