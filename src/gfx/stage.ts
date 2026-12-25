// 눈 덮인 산꼭대기의 버려진 황동 도시. 가운데 광장(반지름 100)은 비우고, 둘레와 먼 곳에만 세운다.
// 소리로 신을 깨우려던 도시라서 도시가 곧 악기다. 가장 높은 탑은 소리굽쇠, 신전은 파이프오르간이고, 지붕마다 작은 소리굽쇠가 선다.
// 광장의 둘레는 열두 모다. 한 변마다 생김새와 높이가 다르고, 해가 드는 쪽은 낮춰 빛이 바닥까지 들어온다.
import { BufferGeometry, Object3D, Vector3, type Material } from 'three';
import { clamp, lerp, rng } from '../core/math';
import { HOMES, RING, RING_TURN, SCENERY } from '../game/field';
import type { Block } from '../game/terrain';
import { carve } from '../geo/carve';
import { Heap, Sink, type BoxSpec, type Paint, type Vec3 } from '../geo/solid';
import { DEG, Frame, RU } from '../mech/brass';
import { quarried } from './quarry';
import { Quilt, sews, type Sewn } from './quilt';

type Random = () => number;
type Uv = readonly [number, number];

const HALF = Math.SQRT1_2;
/** 정팔각이 되게 귀를 자르는 비율. */
const OCT = 1 - HALF;
/** 큰 벽의 몸. 모서리와 버팀벽(RU.stone)보다 어두워 덩어리가 무겁게 읽힌다. */
const WALL: Paint = { color: 0x6e6a63, metal: 0, rough: 0.88 };
/** 불의 열기로 눈이 녹은 황동. 재질은 조금이라도 빛나는 면에 눈을 얹지 않는다. */
const THAWED: Paint = { ...RU.bronze, glow: 0.02 };
const AROUND = [0, 90, 180, 270] as const;
/** 재질이 테두리 무늬를 새기지 않는 자리까지의 거리. */
const PLAIN = 0.16;

/** 면에 파낸 넓은 홈. */
interface Panel {
  inset: number;
  depth: number;
  /** 앞면에만 판다. 아니면 네 면 모두다. */
  front?: boolean;
}

interface Shape extends Partial<Pick<BoxSpec, 'top' | 'shift' | 'cut' | 'bevel' | 'rot' | 'omit'>> {
  /** 윗면이 사방으로 안으로 드는 거리. */
  inset?: number;
  /** 네 귀를 잘라 낸 길이. */
  corner?: number;
  panel?: Panel;
  /** 부러져 기운 윗면. +x와 +z 끝이 내려앉은 높이다. 음수면 반대쪽이 내려앉는다. */
  slant?: Uv;
  /** 밑면도 만든다. 허공에 뜬 조각이다. */
  under?: boolean;
}

/** 조각을 모으는 곳. 모서리를 깎거나 둥근 것은 Sink에 맡기고, 면만 있는 조각은 여기서 바로 만들어 삼각형을 아낀다. */
class Yard {
  readonly sink = new Sink();
  private readonly heap = new Heap();
  private pieces = 0;
  private readonly lots: { home: number; from: readonly [number, number]; to: readonly [number, number] }[] = [];

  /** 지금까지 놓은 점의 수. */
  get size(): readonly [number, number] {
    return [this.sink.vertexCount, this.heap.size];
  }

  /** since 뒤에 놓은 것이 몇 번 덩어리의 것인지 적는다. */
  claim(home: number, since: readonly [number, number]): void {
    this.lots.push({ home, from: since, to: this.size });
  }

  /** 조각마다 다른 난수. */
  next(): number {
    const s = Math.sin(++this.pieces * 91.7 + 4.3) * 43758.5453;
    return s - Math.floor(s);
  }

  /** 볼록한 면 하나. 점은 겉에서 보아 시계 반대 방향이다. 무늬 자리는 세상 좌표라서 돌의 켜가 옆 조각과 이어진다. */
  facet(pts: readonly Vector3[], paint: Paint, seed: number): void {
    const n = new Vector3().subVectors(pts[1]!, pts[0]!).cross(new Vector3().subVectors(pts[2]!, pts[0]!));
    if (n.lengthSq() < 1e-10) return;
    n.normalize();
    const u = Math.abs(n.y) > 0.92 ? new Vector3(1, 0, 0) : new Vector3(n.z, 0, -n.x).normalize();
    const v = new Vector3().crossVectors(n, u);
    for (let k = 1; k + 1 < pts.length; k++) for (const p of [pts[0]!, pts[k]!, pts[k + 1]!]) {
      this.heap.put(p.x, p.y, p.z, n.x, n.y, n.z, paint, 0, u.dot(p), v.dot(p), PLAIN, seed);
    }
  }

  toGeometry(): BufferGeometry {
    // 난수의 정수 부분이 덩어리의 번호다. 0이면 걷지 않는다
    const heaps = [this.sink.heap, this.heap] as const;
    for (const { home, from, to } of this.lots) for (const [k, heap] of heaps.entries()) heap.reseed(from[k]!, to[k]!, (seed) => home + Math.min(seed, 0.9999));
    return Heap.geometry(...heaps);
  }
}

/** 한 자리. fine이 거짓이면 먼 곳이라 모서리를 깎지 않는다. */
class Spot extends Frame {
  constructor(readonly yard: Yard, at: Vec3, rot: Vec3, readonly fine: boolean) { super(yard.sink, at, rot); }

  sub(at: Vec3, rot: Vec3 = [0, 0, 0], fine = this.fine): Spot {
    return new Spot(this.yard, this.at(at), this.rot(rot), fine);
  }

  override box(size: Vec3, at: Vec3, paint: Paint, more: Partial<BoxSpec> = {}): this {
    if (this.fine && more.bevel !== 0) return super.box(size, at, paint, more);
    return this.slab(size, at, paint, { top: more.top, shift: more.shift, rot: more.rot, under: true });
  }

  /** 면만 있는 각뿔대. at은 한가운데다. */
  slab([w, h, d]: Vec3, at: Vec3, paint: Paint, { top = [1, 1], shift = [0, 0], corner = 0, rot, panel, slant = [0, 0], under = false }: Shape = {}): this {
    const f = rot ? this.sub(at, rot) : this;
    const [ox, oy, oz] = rot ? [0, 0, 0] : at;
    const seed = this.yard.next();
    const ring = (high: boolean): Vector3[] => {
      const [x, z] = high ? [(w * top[0]) / 2, (d * top[1]) / 2] : [w / 2, d / 2];
      const c = high ? corner * Math.min(top[0], top[1]) : corner;
      const list: Uv[] = corner > 0 ? [[c - x, z], [x - c, z], [x, z - c], [x, c - z], [x - c, -z], [c - x, -z], [-x, c - z], [-x, z - c]] : [[-x, z], [x, z], [x, -z], [-x, -z]];
      return list.map(([px, pz]) => {
        const sunk = high ? [slant[0] * (px / x), slant[1] * (pz / z)].reduce((sum, v, i) => sum + (v + Math.abs(slant[i]!)) / 2, 0) : 0;
        const [sx, sz] = high ? shift : [0, 0];
        return new Vector3(...f.at([ox + px + sx, oy + (high ? h / 2 - sunk : -h / 2), oz + pz + sz]));
      });
    };
    const [low, high] = [ring(false), ring(true)];
    const n = low.length;
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      const side = [low[k]!, low[j]!, high[j]!, high[k]!] as const;
      const main = corner > 0 ? k % 2 === 0 : true;
      if (panel && main && (panel.front ? k === 0 : true)) this.wall(side, paint, panel, seed);
      else this.yard.facet(side, paint, seed);
    }
    this.yard.facet(high, paint, seed);
    if (under) this.yard.facet([...low].reverse(), paint, seed);
    return this;
  }

  /** 네모난 면을 테두리만 남기고 파낸다. */
  wall(side: readonly [Vector3, Vector3, Vector3, Vector3], paint: Paint, { inset, depth }: Panel, seed: number): void {
    const [a, b, c, d] = side;
    const [s, t] = [inset / a.distanceTo(b), inset / a.distanceTo(d)];
    if (s > 0.4 || t > 0.4) return this.yard.facet(side, paint, seed);
    const on = (u: number, v: number): Vector3 => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);
    const hole = [on(s, t), on(1 - s, t), on(1 - s, 1 - t), on(s, 1 - t)];
    const sunk = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(d, a)).normalize().multiplyScalar(-depth);
    const floor = hole.map((p) => p.clone().add(sunk));
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      this.yard.facet([side[k]!, side[j]!, hole[j]!, hole[k]!], paint, seed);
      this.yard.facet([hole[k]!, hole[j]!, floor[j]!, floor[k]!], RU.stoneDark, seed);
    }
    this.yard.facet(floor, RU.stoneDark, seed);
  }
}

/** 가운데를 마주 보는 자리를 잡아 준다. phi는 +z에서 +x 쪽으로 잰 도. 앞(+z)이 가운데를 보고 +x가 보는 사람의 오른쪽이다. */
type Post = (phi: number, r: number, y?: number) => Spot;
const posts = (yard: Yard, fine: boolean): Post => (phi, r, y = 0) => new Spot(yard, [Math.sin(phi * DEG) * r, y, Math.cos(phi * DEG) * r], [0, phi + 180, 0], fine);

/** 위로 갈수록 좁아지고 네 귀가 잘린 돌덩이. at은 밑면의 가운데다. */
function mass(f: Spot, size: Vec3, [x, y, z]: Vec3, paint: Paint, shape: Shape = {}): void {
  const [w, h, d] = size;
  const { inset = 0, corner = 0, cut = [], panel, ...more } = shape;
  const top = more.top ?? [(w - inset * 2) / w, (d - inset * 2) / d];
  if (!f.fine || more.bevel === 0) {
    f.slab(size, [x, y + h / 2, z], paint, { ...shape, top });
    return;
  }
  const cuts = [...cut];
  if (corner > 0) {
    const [w1, d1] = [w * top[0], d * top[1]];
    const [o0, o1] = [((w + d) / 2) * HALF, ((w1 + d1) / 2) * HALF];
    const [a0, a1] = [o0 - corner * HALF, o1 - corner * Math.min(top[0], top[1]) * HALF];
    const k = (a0 - a1) / h;
    const t = (a0 + a1) / 2 / Math.max(o0 - (k * h) / 2, o1 + (k * h) / 2);
    for (const sx of [-HALF, HALF]) for (const sz of [-HALF, HALF]) cuts.push([sx, k, sz, t]);
  }
  const faces = panel && (panel.front ? [0] : AROUND).map((a) => ({ dir: [Math.sin(a * DEG), 0, Math.cos(a * DEG)] as const, inset: panel.inset, depth: panel.depth, paint: RU.stoneDark }));
  f.box(size, [x, y + h / 2, z], paint, { bevel: clamp(Math.min(w, h, d) * 0.06, 0.05, 0.5), omit: [0, -1, 0], ...more, top, cut: cuts, ...(faces ? { faces } : {}) });
}

/** 세 번 내민 처마. 맨 위의 높이를 돌려준다. */
function crown(f: Spot, w: number, d: number, [x, y, z]: Vec3, out: number, h: number, corner = 0, trim: Paint = RU.stone): number {
  for (const [i, k] of [0.4, 0.72, 1].entries()) {
    const o = out * k;
    mass(f, [w + o * 2, h / 3, d + o * 2], [x, y + (h * i) / 3, z], i === 1 ? trim : RU.stone, { corner: corner > 0 ? corner + o * 0.6 : 0, bevel: 0, under: true });
  }
  return y + h;
}

/** 두 점을 잇는 각재. */
function beam(f: Spot, a: Vec3, b: Vec3, w: number, paint: Paint): void {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  f.box([w, len, w], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], paint, { rot: [Math.acos(clamp(d[1] / len, -1, 1)) / DEG, Math.atan2(d[0], d[2]) / DEG, 0], bevel: 0 });
}

/** 난간. 사람 키를 알려 주는 눈금이다. */
function rail(f: Spot, a: Vec3, b: Vec3, step = 3): void {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
  const on = (t: number, up: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + up, lerp(a[2], b[2], t)];
  for (let i = 0; i <= n; i++) beam(f, on(i / n, 0), on(i / n, 1.15), 0.2, RU.bronze);
  beam(f, on(0, 1.1), on(1, 1.1), 0.16, RU.brass);
  beam(f, on(0, 0.6), on(1, 0.6), 0.1, RU.bronze);
}

/** 사람이 드나드는 문. 문짝이 1.3 x 2.4미터다. 겉이 +z를 본다. */
function door(f: Spot, [x, y, z]: Vec3, lit = true): void {
  mass(f, [3, 3.7, 1], [x, y, z], RU.stoneDark, { inset: 0.3 });
  mass(f, [3.8, 0.45, 1.5], [x, y + 3.5, z + 0.1], RU.stone, { bevel: 0 });
  f.box([1.3, 2.4, 0.3], [x, y + 1.2, z + 0.45], RU.brass, { bevel: 0 });
  f.box([3, 0.25, 1.6], [x, y + 0.12, z + 1.1], RU.stone, { bevel: 0 });
  if (lit) f.box([0.7, 0.32, 0.3], [x, y + 2.9, z + 0.5], RU.lamp, { bevel: 0 });
}

/** 문 앞의 잔 계단. y가 문턱의 높이다. 땅에 쌓인 눈에 문이 묻히지 않게 들어 올린다. */
function stoop(f: Spot, [x, y, z]: Vec3, rise = 0.6): void {
  const n = Math.round(y / rise);
  for (let i = 0; i < n; i++) f.slab([3 + i * 0.5, y - i * rise, 0.8], [x, (y - i * rise) / 2, z + 0.4 + i * 0.8], RU.stoneWarm);
}

/** 세로로 긴 창. 대개 어둡고 드물게 불이 남아 있다. */
function slit(f: Spot, [x, y, z]: Vec3, w: number, h: number, lit: boolean): void {
  f.slab([w * 1.9, h * 0.1, w * 0.9], [x, y + h * 1.05, z + w * 0.12], RU.stone, { under: true });
  f.slab([w * 1.5, h * 0.06, w * 0.8], [x, y - h * 0.03, z + w * 0.1], RU.stone);
  f.slab([w, h, w * 0.3], [x, y + h / 2, z], lit ? RU.window : RU.dark);
}

/** 한 처마 아래 나란히 난 세 줄의 좁고 긴 창. */
function lights(f: Spot, [x, y, z]: Vec3, w: number, h: number, lit: number, rnd: Random): void {
  f.slab([w, h * 0.09, w * 0.16], [x, y + h * 1.06, z + w * 0.05], RU.stone, { under: true });
  f.slab([w * 0.84, h * 0.07, w * 0.12], [x, y - h * 0.035, z + w * 0.03], RU.stone);
  for (const k of [-1, 0, 1]) f.slab([w * 0.17, k === 0 ? h : h * 0.84, w * 0.06], [x + k * w * 0.27, y + (k === 0 ? h : h * 0.84) / 2, z], rnd() < (k === 0 ? lit : lit * 0.5) ? RU.window : RU.dark);
}

/** 위로 갈수록 세 번 물러나는 버팀벽. 벽면(z)에서 out만큼 나온다. */
function fin(f: Spot, [x, y, z]: Vec3, w: number, h: number, out: number, cap: Paint = RU.stone): void {
  for (const [k, from, tall] of [[1, 0, 0.44], [0.8, 0.44, 0.3], [0.6, 0.74, 0.2]] as const) {
    const o = out * k + 1;
    mass(f, [w * k, h * tall, o], [x, y + h * from, z - 1 + o / 2], RU.stone, { inset: 0.18, bevel: 0.16, ...(k === 1 && w >= 5 ? { panel: { inset: w * 0.24, depth: 0.5, front: true } } : {}) });
    mass(f, [w * k + 0.7, h * 0.03, o + 0.4], [x, y + h * (from + tall) - h * 0.015, z - 1 + o / 2], RU.stone, { bevel: 0, under: true });
  }
  mass(f, [w * 0.58, h * 0.09, out * 0.6 + 1], [x, y + h * 0.95, z - 1 + (out * 0.6 + 1) / 2], cap, { inset: w * 0.16 });
}

interface Tier {
  h: number;
  /** 아래층 벽면에서 물러난 거리. */
  back: number;
}

/** 계단처럼 물러나며 솟는 옹벽. 겉이 z=0에서 +z를 본다. outer면 임무 길에서 보이는 뒷면에도 버팀벽과 창을 낸다. 층마다 바닥의 높이와 벽면 자리를 돌려준다. */
function rampart(f: Spot, x0: number, x1: number, tiers: readonly Tier[], depth: number, outer = false): { y: number; z: number }[] {
  const [w, x] = [x1 - x0, (x0 + x1) / 2];
  const floors: { y: number; z: number }[] = [];
  let [y, z] = [0, 0];
  for (const { h, back } of tiers) {
    z -= back;
    const d = depth + z;
    const lean = h * 0.07;
    floors.push({ y, z });
    mass(f, [w, h, d], [x, y, z - d / 2], WALL, { top: [1, (d - lean) / d], shift: [0, -lean / 2], bevel: 0.3, panel: { inset: h * 0.17, depth: 0.7, front: !outer } });
    mass(f, [w, h * 0.14, 3], [x, y, z - 0.6], RU.stone, { inset: 0.15 });
    for (const [i, out] of [0.35, 0.8, 1.2].entries()) mass(f, [w, 0.6, 3], [x, y + h - 1.8 + i * 0.6, z - lean - 1.5 + out], RU.stone, { bevel: i === 2 ? 0.1 : 0 });
    y += h;
  }
  if (outer) {
    const g = f.sub([x, 0, -depth], [0, 180, 0], false);
    const n = Math.max(1, Math.round(w / 13));
    const at = (i: number): number => lerp(-w / 2 + 3, w / 2 - 3, i / n);
    for (let i = 0; i <= n; i++) fin(g, [at(i), 0, 0], 4.6, y * 1.06, 2.4, i % 2 ? RU.stone : RU.brass);
    for (let i = 0; i < n; i++) for (const t of [0.24, 0.66]) slit(g, [at(i + 0.5), y * t, -0.8], 1.4, y * 0.15, (i + (t > 0.5 ? 1 : 0)) % 3 === 0);
    for (const [k, out] of [0.3, 0.8].entries()) mass(g, [w, 0.8, 2], [0, y - 1.6 + k * 0.8, out - 1], RU.stone, { bevel: 0, under: true });
  }
  floors.push({ y, z });
  return floors;
}

/** 돌 한 켜의 높이. 재질이 그리는 벽돌 줄과 같다. */
const COURSE = 2.3;

/** 부서져 내려앉은 벽. x0의 높이 h0에서 x1의 높이 h1로, 켜를 따라 들쭉날쭉 낮아진다. */
function crumble(f: Spot, x0: number, x1: number, h0: number, h1: number, depth: number, rnd: Random): void {
  const [dir, long] = [Math.sign(x1 - x0), Math.abs(x1 - x0)];
  for (const back of [0, 1]) {
    for (let run = 0; run < long;) {
      const w = Math.min(3.2 + rnd() * 4.6, Math.max(long - run, 2.4));
      const tall = lerp(h0, h1, (run + w / 2) / long) * (0.7 + rnd() * 0.55) * (back ? 0.75 + rnd() * 0.6 : 1);
      const h = Math.max(0.5, Math.round(tall / COURSE)) * COURSE;
      const d = depth * (0.46 + rnd() * 0.1);
      const at: Vec3 = [x0 + dir * (run + w / 2), 0, -depth * (0.25 + back * 0.48) + rnd() * 1.2];
      const paint = rnd() < 0.3 ? RU.stoneDark : WALL;
      mass(f, [w * 1.04, h, d], at, paint, { rot: [0, (rnd() - 0.5) * 7, 0], bevel: 0.16, cut: [[(rnd() - 0.5) * 2.4, 1, rnd() * 0.9, 0.86 + rnd() * 0.12]] });
      // 윗켜에 한두 장 남은 돌
      for (let left = w * 0.92, u = -w * 0.46; left > 1.4 && rnd() < 0.7;) {
        const wide = Math.min(left, 1.4 + rnd() * 2.6);
        mass(f, [wide, COURSE * (0.5 + rnd() * 0.5), d * (0.4 + rnd() * 0.4)], [at[0] + u + wide / 2, h - 0.12, at[2] + (rnd() - 0.5) * d * 0.3], rnd() < 0.4 ? RU.stone : paint, { rot: [(rnd() - 0.5) * 6, (rnd() - 0.5) * 22, (rnd() - 0.5) * 6], bevel: 0.12 });
        u += wide + 0.2;
        left -= wide + 0.2;
      }
      run += w;
    }
  }
}

/** 굴러떨어진 돌. */
function rock(f: Spot, [x, y, z]: Vec3, size: number, rnd: Random): void {
  const side = (): number => size * (0.6 + rnd() * 0.7);
  f.box([side(), side() * 0.8, side()], [x, y + size * 0.2, z], rnd() < 0.35 ? RU.stoneDark : WALL, {
    rot: [(rnd() - 0.5) * 50, rnd() * 360, (rnd() - 0.5) * 50], bevel: size > 1.6 ? size * 0.05 : 0,
    cut: [[rnd() - 0.5, rnd(), rnd() - 0.5, 0.74 + rnd() * 0.2], [rnd() - 0.5, rnd() - 0.5, 1, 0.72 + rnd() * 0.2], [1, rnd() - 0.5, rnd() - 0.5, 0.76 + rnd() * 0.2]],
  });
}

/** 무너진 자리에 쌓인 돌무더기. 큰 돌은 적고 잔돌은 많다. */
function scree(f: Spot, [x, y, z]: Vec3, wide: number, deep: number, n: number, most: number, rnd: Random): void {
  for (let i = 0; i < n; i++) {
    const [u, v] = [rnd() + rnd() - 1, rnd() + rnd() - 1];
    rock(f, [x + u * wide, y + most * 0.5 * Math.max(0, 1 - Math.hypot(u, v) * 1.6) * rnd(), z + v * deep], most * (0.14 + 0.86 * rnd() ** 3), rnd);
  }
}

/** 작은 소리굽쇠. 지붕마다 꼭대기에 서서 큰 탑의 모양을 되풀이한다. y가 밑이다. */
function tine(f: Spot, [x, y, z]: Vec3, h: number, paint: Paint = RU.brass): void {
  const [w, wide] = [h * 0.085, h * 0.3];
  mass(f, [w * 2.6, h * 0.46, w * 2.6], [x, y, z], RU.bronze, { bevel: 0, inset: w * 0.8, corner: w * 0.7 });
  mass(f, [wide, w * 1.1, w * 1.3], [x, y + h * 0.44, z], paint, { bevel: 0, under: true });
  for (const k of [-1, 1]) mass(f, [w, h * 0.52, w * 1.2], [x + k * (wide - w) / 2, y + h * 0.48, z], paint, { bevel: 0, inset: w * 0.14 });
}

/** 황동 지붕의 층: 아래와 위의 반지름, 아래와 위의 높이. 위층이 아래층 속으로 들어가 켜마다 처마가 진다. */
const HULL: readonly (readonly [number, number, number, number])[] = [[0.86, 1, 0, 0.18], [1, 0.95, 0.18, 0.62], [0.88, 0.74, 0.62, 1], [0.67, 0.49, 1, 1.32], [0.42, 0.24, 1.32, 1.58]];

/** 층층이 끼워 맞춘 배부른 황동 지붕. grand면 여덟 폭의 두꺼운 판과 굵은 갈비로 짓고 불 켜진 들창을 낸다. r은 가장 넓은 데의 반지름. */
function dome(f: Spot, [x, y, z]: Vec3, r: number, grand = false): void {
  const wide = 2 * Math.tan(Math.PI / 8);
  const ring = (w: number, h: number, at: number, paint: Paint): void => mass(f, [r * w * 2, r * h, r * w * 2], [x, y + r * at, z], paint, { corner: r * w * 2 * OCT, bevel: 0, under: true });
  for (const [j, [r0, r1, y0, y1]] of HULL.entries()) {
    const paint = j === 0 ? RU.bronze : RU.brass;
    if (j > 0) ring(r0 + 0.035, 0.07, y0 - 0.02, RU.bronze);
    if (!grand) {
      mass(f, [r0 * 2 * r, (y1 - y0) * r, r0 * 2 * r], [x, y + y0 * r, z], paint, { corner: r0 * 2 * r * OCT, top: [r1 / r0, r1 / r0], bevel: 0 });
      continue;
    }
    for (let i = 0; i < 8; i++) {
      const a = i * 45;
      const mid = ((r0 + r1) / 2 - 0.045) * r;
      f.box([r0 * wide * r * 0.97, Math.hypot(r1 - r0, y1 - y0) * r, r * 0.09], [x + Math.sin(a * DEG) * mid, y + ((y0 + y1) / 2) * r, z + Math.cos(a * DEG) * mid], paint, {
        rot: [Math.atan2(r1 - r0, y1 - y0) / DEG, a, 0], top: [r1 / r0, 1], bevel: r * 0.02, omit: [0, 0, -1],
      });
      // 모서리를 누르는 굵은 갈비
      const b = (a + 22.5) * DEG;
      const [e0, e1] = [r0 / Math.cos(Math.PI / 8), r1 / Math.cos(Math.PI / 8)];
      if (j > 0) beam(f, [x + Math.sin(b) * e0 * r, y + y0 * r, z + Math.cos(b) * e0 * r], [x + Math.sin(b) * e1 * r, y + (y1 + 0.03) * r, z + Math.cos(b) * e1 * r], r * 0.11, RU.bronze);
    }
  }
  if (grand) for (const a of AROUND) {
    const g = f.sub([x, y, z], [0, a, 0]);
    mass(g, [r * 0.42, r * 0.36, r * 0.26], [0, r * 0.14, r * 0.96], RU.bronze, { bevel: 0, inset: r * 0.02 });
    mass(g, [r * 0.5, r * 0.2, r * 0.36], [0, r * 0.5, r * 0.96], RU.brass, { bevel: 0, inset: r * 0.12, under: true });
    for (const k of [-1, 1]) g.slab([r * 0.09, r * 0.22, r * 0.05], [k * r * 0.085, r * 0.32, r * 1.09], RU.lamp);
  }
  ring(0.3, 0.09, 1.56, RU.bronze);
  tine(f, [x, y + r * 1.62, z], r * (grand ? 0.7 : 0.8));
}

/** 켜마다 처마가 진 둥근 황동 지붕. gone이 참인 자리는 판이 떨어져 갈비와 어두운 속이 드러난다. */
function shell(f: Spot, at: Vec3, r: number, tall: number, gores: number, rows: number, gone: (turn: number, row: number) => boolean): void {
  const on = (row: number, out = 1): Uv => { const t = (row / rows) * 80 * DEG; return [Math.cos(t) ** 0.86 * r * out, Math.sin(t) * tall]; };
  const wide = 2 * Math.tan(Math.PI / gores);
  // 안쪽을 보는 어두운 벽
  f.lathe(at, Array.from({ length: rows + 1 }, (_, i) => on(rows - i, 0.87)), RU.dark, { seg: gores * 2 });
  for (let j = 0; j < rows; j++) {
    const [[r0, y0], [r1, y1]] = [on(j), on(j + 1)];
    for (let i = 0; i < gores; i++) {
      const a = (i / gores) * Math.PI * 2;
      const rib = ((i + 0.5) / gores) * Math.PI * 2;
      beam(f, [at[0] + Math.sin(rib) * r0 * 1.02, at[1] + y0, at[2] + Math.cos(rib) * r0 * 1.02], [at[0] + Math.sin(rib) * r1 * 1.02, at[1] + y1, at[2] + Math.cos(rib) * r1 * 1.02], r * 0.05, RU.bronze);
      if (gone(i / gores, j)) continue;
      // 판마다 아랫단이 들려 아래 켜를 덮는다
      const [low, high] = [r0 * 1.035, r1 * 0.995];
      const mid = (low + high) / 2 - r * 0.03;
      f.slab([low * wide * 0.97, Math.hypot(high - low, y1 - y0) * 1.04, r * 0.07], [at[0] + Math.sin(a) * mid, at[1] + (y0 + y1) / 2, at[2] + Math.cos(a) * mid], j % 3 === 1 ? RU.bronze : RU.brass, {
        rot: [Math.atan2(high - low, y1 - y0) / DEG, a / DEG, 0], top: [high / low, 1], under: true,
      });
    }
  }
  const [cap, up] = on(rows);
  mass(f, [cap * 2.3, r * 0.1, cap * 2.3], [at[0], at[1] + up - r * 0.03, at[2]], RU.bronze, { corner: cap * 2.3 * OCT, under: true });
  mass(f, [cap * 1.7, r * 0.16, cap * 1.7], [at[0], at[1] + up + r * 0.07, at[2]], RU.brass, { corner: cap * 1.7 * OCT, inset: r * 0.03 });
  tine(f, [at[0], at[1] + up + r * 0.22, at[2]], r * 0.46);
}

/** 이 빠진 톱니바퀴. 바퀴살 사이가 판으로 막힌 두꺼운 것이다. 축이 +z다. gone은 부러진 이의 번호. */
function cog(f: Spot, at: Vec3, r: number, thick: number, teeth: number, rot: Vec3 = [0, 0, 0], gone: readonly number[] = []): void {
  const g = f.sub(at, rot);
  g.gear([0, 0, 0], r, r * 0.7, thick, RU.bronze);
  g.gear([0, 0, 0], r * 0.92, r * 0.78, thick * 1.24, RU.brass);
  g.gear([0, 0, 0], r * 0.72, r * 0.26, thick * 0.4, RU.iron);
  g.gear([0, 0, 0], r * 0.36, r * 0.22, thick * 1.36, RU.brass);
  g.lathe([0, 0, 0], [[r * 0.23, -thick * 1.5], [r * 0.23, thick * 0.8], [r * 0.15, thick * 0.86], [r * 0.15, thick * 1.15], [0, thick * 1.15]], RU.bronze, { rot: [90, 0, 0], seg: 8 });
  const wide = ((Math.PI * 2 * r) / teeth) * 0.54;
  for (let i = 0; i < teeth; i++) {
    if (gone.includes(i)) continue;
    const a = (i / teeth) * Math.PI * 2;
    g.box([wide, wide * 1.3, thick * 0.92], [Math.sin(a) * (r + wide * 0.42), Math.cos(a) * (r + wide * 0.42), 0], RU.brass, { rot: [0, 0, -a / DEG], top: [0.6, 0.9], bevel: wide * 0.08, omit: [0, -1, 0] });
  }
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * Math.PI * 2;
    g.box([r * 0.2, r * 0.42, thick * 0.86], [Math.sin(a) * r * 0.54, Math.cos(a) * r * 0.54, 0], RU.bronze, { rot: [0, 0, -a / DEG], top: [0.8, 1], bevel: r * 0.02 });
    g.stud([Math.sin(a) * r * 0.85, Math.cos(a) * r * 0.85, thick * 0.6], r * 0.045, RU.bronze);
  }
}

/** 꺾이는 자리를 둥글린 굵은 관. every미터마다 이음테가 끼워진다. */
function main(f: Spot, points: readonly Vec3[], r: number, every = 11, paint: Paint = RU.bronze): void {
  const path: Vec3[] = [points[0]!];
  for (let i = 1; i < points.length; i++) {
    const [a, b, c] = [points[i - 1]!, points[i]!, points[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const d: Vec3 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len];
    const n = Math.max(1, Math.round(len / every));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * len;
      f.lathe([a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], [[r, -r * 0.34], [r * 1.36, -r * 0.3], [r * 1.36, r * 0.3], [r, r * 0.34]], RU.brass, { rot: [Math.acos(d[1]) / DEG, Math.atan2(d[0], d[2]) / DEG, 0], seg: 12 });
    }
    if (!c) { path.push(b); continue; }
    const next = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const bend = Math.min(r * 2.6, len * 0.45, next * 0.45);
    const from: Vec3 = [b[0] - d[0] * bend, b[1] - d[1] * bend, b[2] - d[2] * bend];
    const to: Vec3 = [b[0] + ((c[0] - b[0]) / next) * bend, b[1] + ((c[1] - b[1]) / next) * bend, b[2] + ((c[2] - b[2]) / next) * bend];
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const mix = (k: 0 | 1 | 2): number => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * b[k] + t * t * to[k];
      path.push([mix(0), mix(1), mix(2)]);
    }
  }
  f.tube(path, r, paint, { steps: path.length - 1, seg: f.fine ? 12 : 8 });
}

/** 줄지어 선 소리관. 관마다 밑에 바람이 새던 입이 있다. 높이가 0이면 관이 빠진 자리다. */
function organ(f: Spot, [x, y, z]: Vec3, step: number, r: number, heights: readonly number[]): void {
  const n = heights.length;
  heights.forEach((h, i) => {
    if (h === 0) return;
    const at: Vec3 = [x + (i - (n - 1) / 2) * step, y, z];
    f.lathe(at, [[r * 0.45, 0], [r * 0.5, r * 0.8], [r, r * 2.2], [r, h - r * 0.9], [r * 1.24, h - r * 0.7], [r * 1.24, h], [r * 0.86, h], [r * 0.86, h - r * 1.6], [0, h - r * 1.6]], i % 3 === 1 ? RU.bronze : RU.brass, { seg: f.fine ? 14 : 10, paints: { 4: RU.brass, 6: RU.dark, 7: RU.dark } });
    f.box([r * 1.1, r * 1.3, r * 0.5], [at[0], y + r * 3.4, z + r * 0.86], RU.dark, { bevel: 0 });
    f.box([r * 1.5, r * 0.36, r * 0.9], [at[0], y + r * 4.2, z + r * 0.86], RU.bronze, { bevel: 0 });
  });
  const least = Math.min(...heights.filter((h) => h > 0));
  for (const t of [0.42, 0.84]) f.box([(n - 1) * step + r * 2.6, r * 0.6, r * 2.5], [x, y + least * t, z], RU.bronze, { bevel: 0 });
}

/** 증기가 나오는 관의 끝. 벽에서 나와 비스듬히 위를 본다. */
function vent(f: Spot, [x, y, z]: Vec3, r: number, vents: Vec3[]): void {
  mass(f, [r * 3.4, r * 3.4, 1.2], [x, y - r * 1.7, z - 0.3], RU.bronze, { inset: 0.1 });
  const g = f.sub([x, y, z], [48, 0, 0]);
  g.lathe([0, 0, 0], [[r, -r], [r, r * 1.5], [r * 1.34, r * 1.7], [r * 1.34, r * 2.2], [r * 0.96, r * 2.2], [r * 0.86, r * 0.6], [0, r * 0.6]], RU.brass, { seg: 14, paints: { 4: RU.dark, 5: RU.dark } });
  vents.push(g.at([0, r * 2.4, 0]));
}

/** 등불. 여덟 살 안에 호박색 불이 들어 있고 황동 지붕을 썼다. */
function lantern(f: Spot, [x, y, z]: Vec3, r: number, lit = true): void {
  mass(f, [r * 2.7, r * 0.34, r * 2.7], [x, y, z], RU.bronze, { corner: r * 2.7 * OCT, bevel: 0, under: true });
  mass(f, [r * 1.5, r * 1.64, r * 1.5], [x, y + r * 0.34, z], lit ? RU.lamp : RU.dark, { corner: r * 1.5 * OCT, bevel: 0 });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    f.box([r * 0.24, r * 1.56, r * 0.34], [x + Math.sin(a) * r, y + r * 1.1, z + Math.cos(a) * r], RU.brass, { rot: [0, a / DEG, 0], bevel: 0 });
  }
  dome(f, [x, y + r * 1.96, z], r * 1.22);
}

/** 기체보다 큰 여덟 모 기둥. 밑에 사람의 문이 있고 꼭대기에 등불이 있다. */
function pillar(f: Spot, [x, y, z]: Vec3, h: number, w: number, top: 'lamp' | 'dark' | 'broken', rnd: Random): void {
  mass(f, [w * 1.9, 1.5, w * 1.9], [x, y, z], RU.stoneDark, { corner: w * 0.3 });
  mass(f, [w * 1.6, 2, w * 1.6], [x, y + 1.5, z], RU.stone, { corner: w * 0.3, inset: 0.15 });
  mass(f, [w * 1.3, 4, w * 1.3], [x, y + 3.5, z], RU.stone, { corner: w * 0.34, inset: 0.3 });
  door(f, [x, y + 3.5, z + w * 0.65]);
  for (let i = 0; i < 3; i++) f.box([3, 1.16 * (3 - i), 0.7], [x, y + 0.58 * (3 - i), z + w * 0.8 + 0.6 + i * 0.7], RU.stone, { bevel: 0 });
  const foot = y + 7.5;
  const shaft = h - 7.5;
  mass(f, [w, shaft * 0.56, w], [x, foot, z], WALL, { inset: w * 0.04, corner: w * OCT, panel: { inset: w * 0.13, depth: w * 0.06 }, ...(top === 'broken' ? { cut: [[0.5, 1, 0.3, 0.86], [-0.7, 1, 0.2, 0.9]] } : {}) });
  mass(f, [w * 1.12, 1.4, w * 1.12], [x, foot + shaft * 0.1, z], RU.brass, { corner: w * 1.12 * OCT });
  if (top === 'broken') {
    for (let i = 0; i < 3; i++) rock(f, [x + (rnd() - 0.5) * w * 0.5, foot + shaft * 0.5, z + (rnd() - 0.5) * w * 0.5], w * 0.5, rnd);
    return;
  }
  const waist = crown(f, w * 0.92, w * 0.92, [x, foot + shaft * 0.56, z], w * 0.14, 1.5, w * 0.92 * OCT, RU.brass);
  mass(f, [w * 0.8, foot + shaft - waist, w * 0.8], [x, waist, z], RU.stone, { inset: w * 0.03, corner: w * 0.8 * OCT });
  lantern(f, [x, crown(f, w * 0.74, w * 0.74, [x, foot + shaft, z], w * 0.5, 2.8, w * 0.74 * OCT), z], w * 0.52, top === 'lamp');
}

/** 넘어져 토막 난 기둥. dir은 넘어진 쪽(도)이다. */
function fallen(f: Spot, [x, y, z]: Vec3, dir: number, w: number, lengths: readonly number[], rnd: Random): void {
  const [sin, cos] = [Math.sin(dir * DEG), Math.cos(dir * DEG)];
  let run = 0;
  for (const len of lengths) {
    const off = (rnd() - 0.5) * w * 0.5;
    const g = f.sub([x + sin * (run + len / 2) + cos * off, y + w * 0.4, z + cos * (run + len / 2) - sin * off], [90 + (rnd() - 0.5) * 7, dir + (rnd() - 0.5) * 14, 0]);
    mass(g, [w, len, w], [0, -len / 2, 0], WALL, { corner: w * OCT, omit: [0, 0, 1], cut: [[rnd() - 0.5, 1, rnd() - 0.5, 0.86], [rnd() - 0.5, -1, rnd() - 0.5, 0.88]] });
    run += len + w * (0.2 + rnd() * 0.5);
  }
}

interface Tower {
  w: number;
  h: number;
  tiers: number;
  top: 'dome' | 'altar' | 'obelisk' | 'wheel' | 'organ' | 'broken';
  /** 불이 남은 창의 비율. */
  lit?: number;
  shrink?: number;
}

/** 층층이 물러나며 솟는 두꺼운 탑. 층마다 귀에 선 네 기둥이 윗층의 허리까지 올라가 계단진 어깨가 된다. */
function tower(f: Spot, [x, y, z]: Vec3, { w, h, tiers, top, lit = 0.1, shrink = 0.78 }: Tower, rnd: Random): void {
  const share = Array.from({ length: tiers }, (_, i) => 1 - i * 0.16);
  const sum = share.reduce((a, b) => a + b, 0);
  let [foot, wide] = [y, w];
  for (let i = 0; i < tiers; i++) {
    const tall = (h * share[i]!) / sum;
    const torn = i === tiers - 1 && top === 'broken';
    const cut = torn ? { cut: [[0.6, 1, 0.5, 0.8], [-0.9, 1, -0.2, 0.82]] as const, slant: [wide * 0.5, -wide * 0.24] as const } : {};
    // 속 기둥은 안으로 들고, 네 귀의 굵은 기둥과 아래위의 띠돌이 둘러 벽감이 된다
    mass(f, [wide * 0.88, tall, wide * 0.88], [x, foot, z], WALL, { inset: wide * 0.04, ...cut });
    mass(f, [wide * 0.97, tall * 0.1, wide * 0.97], [x, foot, z], RU.stone, { inset: wide * 0.01, bevel: 0 });
    if (!torn) for (const [k, up] of [[0.9, 0.8], [0.95, 0.86]] as const) mass(f, [wide * k, tall * 0.07, wide * k], [x, foot + tall * up, z], RU.stone, { bevel: 0, under: true });
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const rise = tall * (torn ? 0.3 + rnd() * 0.5 : 1.16);
      const p = wide * 0.27;
      const at: Vec3 = [x + u * wide * 0.365, foot, z + v * wide * 0.365];
      mass(f, [p, rise, p], at, RU.stone, { inset: p * 0.1, bevel: f.fine ? 0.2 : 0, ...(torn ? { slant: [p * 0.4 * u, p * 0.3] } : {}) });
      if (!torn) mass(f, [p * 0.72, p * 0.32, p * 0.72], [at[0], foot + rise, at[2]], i === 0 ? RU.brass : RU.stone, { inset: p * 0.17, bevel: 0 });
    }
    // 벽감 속의 창. 먼 탑의 뒷면은 보이지 않는다
    const rows = Math.max(1, Math.round(tall / (wide * 0.8)));
    for (const a of f.fine ? AROUND : [0, 90, 270]) {
      const g = f.sub([x, foot, z], [0, a, 0]);
      const face = (t: number): number => wide * (0.44 - 0.04 * t);
      for (let n = 0; n < rows; n++) {
        const t = 0.14 + (0.66 * (n + 0.16)) / rows;
        lights(g, [0, tall * t, face(t) + wide * 0.004], wide * 0.32, (tall * 0.66 * 0.7) / rows, lit, rnd);
      }
      for (const u of [-1, 1]) mass(g, [wide * 0.05, tall * 0.72, wide * 0.05], [u * wide * 0.2, tall * 0.1, face(0.1)], RU.stone, { bevel: 0, shift: [0, -wide * 0.03] });
    }
    foot += tall;
    if (torn) return;
    foot = crown(f, wide * 0.92, wide * 0.92, [x, foot, z], wide * 0.06, wide * 0.1, wide * 0.1, i % 2 === 1 ? RU.brass : RU.stone);
    wide *= shrink;
  }
  const r = (wide / shrink) * 0.5;
  if (top === 'dome') {
    mass(f, [r * 1.7, r * 0.4, r * 1.7], [x, foot, z], RU.stoneDark, { corner: r * 1.7 * OCT });
    dome(f, [x, foot + r * 0.4, z], r * 0.98, f.fine || r > 9);
  } else if (top === 'obelisk') {
    // 끼워 맞춘 세 마디의 뭉툭한 각기둥. 마디마다 면이 파이고 귀에 받침이 선다
    let [up, w1] = [foot, r * 1.42];
    for (const [i, tall] of [1.1, 0.95, 0.75].entries()) {
      mass(f, [w1, r * tall, w1], [x, up, z], i === 2 ? RU.brass : WALL, { inset: w1 * 0.04, corner: w1 * 0.16, panel: { inset: w1 * 0.19, depth: w1 * 0.07 } });
      for (const u of [-1, 1]) for (const v of [-1, 1]) mass(f, [w1 * 0.26, r * tall * 0.52, w1 * 0.26], [x + u * w1 * 0.42, up, z + v * w1 * 0.42], RU.stone, { bevel: 0, inset: w1 * 0.05 });
      up = crown(f, w1 * 0.9, w1 * 0.9, [x, up + r * tall, z], w1 * 0.06, r * 0.16, w1 * 0.14, i === 1 ? RU.brass : RU.stone);
      w1 *= 0.7;
    }
    for (const [k, tall, paint] of [[1, 0.2, RU.bronze], [0.74, 0.24, RU.brass], [0.44, 0.24, RU.brass]] as const) {
      mass(f, [w1 * k, r * tall, w1 * k], [x, up, z], paint, { inset: w1 * 0.05, bevel: 0 });
      up += r * tall;
    }
  } else if (top === 'wheel') {
    // 두 벽 사이에 세운 큰 톱니. 도시를 돌리던 힘이 여기서 나왔다
    const big = r * 1.42;
    cog(f, [x, foot + big * 0.86, z], big, r * 0.42, 16);
    for (const k of [-1, 1]) {
      mass(f, [r * 1.3, big * 0.42, r * 0.5], [x, foot, z + k * r * 0.56], RU.stone, { inset: r * 0.06 });
      mass(f, [r * 0.8, big * 0.4, r * 0.36], [x, foot + big * 0.42, z + k * r * 0.52], WALL, { inset: r * 0.08 });
      mass(f, [r * 0.62, r * 0.26, r * 0.46], [x, foot + big * 0.76, z + k * r * 0.52], RU.brass, { inset: r * 0.06, under: true });
    }
    for (const k of [-1, 1]) mass(f, [r * 0.5, big * 0.5, r * 1.5], [x + k * r * 0.72, foot, z], WALL, { inset: r * 0.08 });
  } else if (top === 'altar') {
    // 늘 불을 피워 두던 하늘 제단
    let [up, w1] = [foot, r * 1.7];
    for (let i = 0; i < 2; i++) {
      mass(f, [w1, r * 0.34, w1], [x, up, z], RU.stone, { inset: r * 0.05, corner: w1 * 0.12 });
      up += r * 0.34;
      w1 -= r * 0.3;
    }
    mass(f, [w1 * 0.46, r * 0.8, w1 * 0.46], [x, up, z], RU.lamp, { bevel: 0, corner: w1 * 0.1 });
    for (const u of [-1, 1]) for (const v of [-1, 1]) mass(f, [w1 * 0.24, r * 0.86, w1 * 0.24], [x + u * w1 * 0.36, up, z + v * w1 * 0.36], RU.stone, { bevel: 0 });
    up += r * 0.84;
    for (const [k, tall, paint] of [[1.16, 0.2, RU.stone], [1, 0.24, RU.brass], [0.7, 0.3, RU.bronze], [0.42, 0.3, RU.brass]] as const) {
      mass(f, [w1 * k, r * tall, w1 * k], [x, up, z], paint, { inset: w1 * 0.05, corner: w1 * k * 0.16, bevel: 0, under: true });
      up += r * tall;
    }
    tine(f, [x, up, z], r * 0.8);
  } else {
    mass(f, [r * 1.7, r * 0.7, r * 1.2], [x, foot, z], RU.stoneDark, { inset: r * 0.1, corner: r * 0.3 });
    for (const [i, k] of [-1, 1].entries()) organ(f, [x, foot + r * 0.6, z + k * r * 0.24], r * 0.38, r * 0.18, [2.1, 2.9, 3.7, 2.7, 1.8].map((t) => t * r * (0.8 + i * 0.14)));
  }
}

/** 각진 홍예의 아래 선. 반쪽마다 세 번 꺾인다. */
const VAULT: readonly Uv[] = [[-0.5, 0], [-0.44, 0.5], [-0.22, 1], [0.22, 1], [0.44, 0.5], [0.5, 0]];
/** 부러지고 남은 홍예의 뿌리. t가 클수록 길게 남는다. */
const root = (span: number, rise: number, t: number): Uv[] => { const [a, b, c] = [VAULT[0]!, VAULT[1]!, VAULT[2]!]; return [a, b, [lerp(b[0], c[0], t), lerp(b[1], c[1], t)] as const].map(([u, v]): Uv => [u * span, v * rise]); };

interface Bridge {
  /** 다리 윗면의 높이. */
  h: number;
  spans: number;
  wide: number;
  /** 끊어진 칸의 번호. */
  gone?: readonly number[];
  /** 위에 얹힌 관의 굵기. 0이면 난간을 두른다. */
  pipe?: number;
  /** 다리 허리에 홍예를 한 겹 더 둘렀다. */
  twice?: boolean;
}

/** 각진 홍예를 이어 놓은 다리. a에서 b로 간다. */
function viaduct(yard: Yard, a: Uv, b: Uv, { h, spans, wide, gone = [], pipe = 0, twice = false }: Bridge, rnd: Random): void {
  const f = new Spot(yard, [a[0], 0, a[1]], [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / DEG, 0], false);
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]) / spans;
  const leg = span * 0.3;
  const hole = span - leg * 0.94;
  const rise = Math.min(hole * 0.56, h * 0.5);
  const spring = h - rise - span * 0.13;
  for (let i = 0; i <= spans; i++) {
    const x = span * i;
    const cut = gone.includes(i) && gone.includes(i - 1);
    const tall = cut ? spring * (0.3 + rnd() * 0.45) : spring;
    mass(f, [leg * 1.5, h * 0.1, wide * 1.4], [x, 0, 0], RU.stoneDark, { inset: leg * 0.06 });
    mass(f, [leg * 1.14, tall, wide * 1.08], [x, 0, 0], WALL, { inset: leg * 0.08, ...(cut ? { slant: [leg * 0.7, wide * 0.3] } : {}) });
    if (cut) continue;
    mass(f, [leg * 1.24, span * 0.05, wide * 1.16], [x, spring - span * 0.05, 0], RU.stone);
    // 다리 옆을 타고 올라 난간 위로 솟는 버팀
    for (const k of [-1, 1]) for (const [t, w] of [[0.62, 0.62], [1.14, 0.4]] as const) mass(f, [leg * w, h * t, wide * 0.3], [x, 0, k * wide * 0.52], RU.stone, { inset: leg * 0.04 });
  }
  for (let i = 0; i < spans; i++) {
    const x = span * (i + 0.5);
    if (twice && (!gone.includes(i) || rnd() < 0.5)) {
      const [low, belt] = [h * 0.5 - rise * 0.8 - span * 0.1, h * 0.5];
      f.extrude([...VAULT.map(([u, v]): Uv => [u * hole, low + v * rise * 0.8]), [span / 2, low], [span / 2, belt], [-span / 2, belt], [-span / 2, low]], wide * 0.78, [x, 0, 0], WALL, { bevel: 0.2 });
      f.box([span, span * 0.04, wide * 0.92], [x, belt + span * 0.02, 0], RU.stone, { bevel: 0 });
    }
    if (gone.includes(i)) {
      for (const k of [-1, 1]) {
        if (gone.includes(i + k)) continue;
        const under = root(hole, rise, 0.25 + rnd() * 0.6).map(([u, v]): Uv => [u * -k, spring + v]);
        const [tip, high] = under[2]!;
        f.extrude([...under, [tip + k * span * 0.02, high + (h - high) * 0.5], [tip + k * span * 0.07, h - span * 0.04], [tip + k * span * 0.08, h], [(k * span) / 2, h], [(k * span) / 2, spring]], wide, [x, 0, 0], WALL, { bevel: 0.2 });
      }
      continue;
    }
    f.extrude([...VAULT.map(([u, v]): Uv => [u * hole, spring + v * rise]), [span / 2, spring], [span / 2, h], [-span / 2, h], [-span / 2, spring]], wide, [x, 0, 0], WALL, { bevel: 0.2 });
    f.box([hole * 0.17, span * 0.16, wide * 1.08], [x, h - span * 0.07, 0], RU.brass, { top: [1.3, 1], bevel: 0 });
    f.box([span, span * 0.04, wide * 1.16], [x, h + span * 0.02, 0], RU.stone, { bevel: 0 });
    if (pipe === 0) for (const k of [-1, 1]) f.box([span, 1.5, 0.9], [x, h + span * 0.04 + 0.7, k * wide * 0.52], RU.stone, { bevel: 0 });
  }
  if (pipe === 0) return;
  // 물 대신 증기를 나르던 관. 다리가 끊어진 데서 관도 끊긴다
  let from = 0;
  for (let i = 0; i <= spans; i++) {
    if (i < spans && !gone.includes(i)) continue;
    const to = span * i;
    if (to > from) main(f, [[from - span * 0.2, h + span * 0.04 + pipe, 0], [to + span * 0.24, h + span * 0.04 + pipe, 0]], pipe, span / 2);
    from = span * (i + 1);
  }
}

/** 단 위에 늘어선 집채. 귀마다 기둥이 섰고, 윗층은 뒤로 물러나거나 황동 지붕을 썼다. 길이 z=0 앞에 난다. */
function ward(f: Spot, wide: number, y: number, rnd: Random, lit: number): void {
  for (let x = -wide / 2; ;) {
    const w = 13 + rnd() * 11;
    if (x + w > wide / 2) return;
    const h = 8 + rnd() * 10;
    const d = 17 + rnd() * 5;
    const front = -rnd() * 3;
    const at: Vec3 = [x + w / 2, y, front - d / 2];
    mass(f, [w, h, d], at, WALL, { inset: 0.5, panel: { inset: h * 0.2, depth: 0.7 } });
    for (const u of [-1, 1]) mass(f, [2.6, h * 1.14, 2.6], [at[0] + u * (w / 2 - 0.9), y, front - 0.7], RU.stone, { inset: 0.3 });
    const top = crown(f, w - 1, d - 1, [at[0], y + h, at[2]], 0.9, 1.5);
    const kind = rnd();
    if (kind < 0.36) {
      // 모서리를 눌러 접은 황동 지붕
      mass(f, [w * 0.86, 2.6, d * 0.8], [at[0], top, at[2]], RU.bronze, { inset: 1.2 });
      mass(f, [w * 0.66, 2.8, d * 0.6], [at[0], top + 2.4, at[2]], RU.brass, { inset: Math.min(w, d) * 0.2 });
    } else if (kind < 0.64) {
      const h2 = h * (0.45 + rnd() * 0.5);
      mass(f, [w * 0.64, h2, d * 0.6], [at[0], top, at[2] - d * 0.1], WALL, { inset: 0.4, corner: w * 0.1 });
      slit(f, [at[0], top + h2 * 0.3, at[2] + d * 0.19], 1, h2 * 0.4, rnd() < lit * 2);
      crown(f, w * 0.64 - 0.8, d * 0.6 - 0.8, [at[0], top + h2, at[2] - d * 0.1], 0.8, 1.2, w * 0.1, RU.brass);
    } else if (kind < 0.8) dome(f, [at[0], top, at[2]], w * 0.3);
    else if (kind < 0.92) organ(f, [at[0], top - 0.4, at[2]], 1.7, 0.8, [5, 7, 9, 6].map((t) => t * (0.7 + rnd() * 0.5)));
    else tower(f, [at[0], top, at[2]], { w: w * 0.5, h: h * 0.7, tiers: 1, top: 'altar', lit }, rnd);
    door(f, [at[0] + (rnd() - 0.5) * w * 0.3, y, front - 0.4], rnd() < 0.4);
    for (const u of [-0.27, 0.27]) slit(f, [at[0] + u * w, y + h * 0.42, front - 0.8], 0.9, h * 0.3, rnd() < lit);
    x += w + 1.2 + rnd() * 5;
  }
}

/** 가운데를 둘러싸고 도는 옹벽의 단. from에서 to까지(도) r0에 벽이 서고 r1까지 윗면이 깔린다. y는 앞 단의 높이. */
interface Terrace {
  from: number;
  to: number;
  r0: number;
  r1: number;
  y: number;
  h: number;
}

/** 산을 깎아 두른 거대한 단. 층층이 뒤로 물러나 도시가 산을 타고 오른다. */
function terrace(yard: Yard, { from, to, r0, r1, y, h }: Terrace, rnd: Random, lit: number, homes = true): void {
  const post = posts(yard, false);
  const at = (phi: number, r: number, up: number): Vector3 => new Vector3(Math.sin(phi * DEG) * r, up, Math.cos(phi * DEG) * r);
  const top = y + h;
  const back = r0 + h * 0.09;
  const n = Math.max(1, Math.round(((to - from) * DEG * r0) / 46));
  const turn = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + turn * i, from + turn * (i + 1)];
    const seed = yard.next();
    const f = post((a + b) / 2, r0 * Math.cos((turn / 2) * DEG));
    const wide = 2 * r0 * Math.sin((turn / 2) * DEG);
    f.wall([at(b, r0, y), at(a, r0, y), at(a, back, top), at(b, back, top)], WALL, { inset: h * 0.17, depth: 1.2 }, seed);
    yard.facet([at(b, back, top), at(a, back, top), at(a, r1, top), at(b, r1, top)], RU.stone, seed);
    const p = 4 + h * 0.1;
    for (const [k, u] of [-0.5, 0, 0.5].entries()) if (k > 0 || i === 0) fin(f, [u * wide, y, -0.4], p, h * (k === 1 ? 1.02 : 1.24), p * 0.7, k === 1 ? RU.stone : RU.brass);
    for (const u of [-0.32, -0.18, 0.18, 0.32]) if (rnd() < 0.8) slit(f, [u * wide, y + h * 0.34, -h * 0.03 - 0.9], 1.5, h * 0.3, rnd() < lit);
    for (const [k, out] of [0.5, 1.3].entries()) mass(f, [wide + 1, 1.1, 3], [0, top - 1.3 + k * 1.1, -h * 0.09 - 1.5 + out], RU.stone, { bevel: 0, under: true });
    if (homes) ward(f.sub([0, 0, -h * 0.09 - 7]), wide - 6, top, rnd, lit);
  }
  // 양 끝의 옆벽. 임무 길에서 올려다보이므로 버팀벽과 창을 낸다
  for (const [phi, k] of [[from, -1], [to, 1]] as const) {
    const side = [at(phi, r0, 0), at(phi, r1, 0), at(phi, r1, top), at(phi, back, top)];
    yard.facet(k < 0 ? side : [side[1]!, side[0]!, side[3]!, side[2]!], WALL, 0.31);
    const g = post(phi, r0).sub([0, 0, 0], [0, -k * 90, 0]);
    const long = r1 - r0;
    const m = Math.max(2, Math.round(long / 15));
    for (let i = 0; i <= m; i++) fin(g, [-k * lerp(3, long - 3, i / m), 0, 0], 5, top * 1.04, 3.2, i % 2 ? RU.stone : RU.brass);
    for (let i = 0; i < m; i++) for (let up = 4; up + 8 < top; up += 14) if (rnd() < 0.8) slit(g, [-k * lerp(3, long - 3, (i + 0.5) / m), up, 0.1], 1.5, 5.6, rnd() < lit);
    mass(g, [long, 1.4, 3], [(-k * long) / 2, top - 1.4, -0.8], RU.stone, { bevel: 0, under: true });
  }
}

/** 층계 신전. 거인의 계단이 가운데를 곧게 오르고 꼭대기에 탑이 앉는다. 앞면이 z=0이다. */
function ziggurat(f: Spot, w: number, d: number, h: number, levels: number, crest: Tower['top'], rnd: Random, lit = 0.16): void {
  const size = (i: number): number => 1 - (i / levels) * 0.72;
  let y = 0;
  for (let i = 0; i < levels; i++) {
    const k = size(i);
    const tall = (h / levels) * (1.16 - (i / (levels - 1)) * 0.32);
    const front = (-d * (1 - k)) / 2;
    mass(f, [w * k, tall, d * k], [0, y, -d / 2], WALL, { inset: tall * 0.1, corner: w * k * 0.07, panel: { inset: tall * 0.18, depth: 1.2 } });
    const n = Math.max(1, Math.round((w * k) / 34));
    for (const side of [-1, 1]) for (let j = 0; j <= n; j++) {
      const x = side * lerp(w * 0.13, w * k * 0.41, j / n);
      if (w * k * 0.41 < w * 0.15 && j > 0) break;
      fin(f, [x, y, front - tall * 0.02], tall * 0.24, tall * 1.1, tall * 0.18, j === n ? RU.brass : RU.stone);
      if (j < n) slit(f, [side * lerp(w * 0.13, w * k * 0.41, (j + 0.5) / n), y + tall * 0.34, front - tall * 0.05 - 0.8], tall * 0.09, tall * 0.34, rnd() < lit);
    }
    // 옆면. 임무 길에서 먼저 보이는 얼굴이다
    for (const a of [-90, 90]) {
      const g = f.sub([0, 0, -d / 2], [0, a, 0]);
      const m = Math.max(2, Math.round((d * k) / 26));
      for (let j = 0; j <= m; j++) fin(g, [lerp(-d * k * 0.41, d * k * 0.41, j / m), y, (w * k) / 2 - tall * 0.02], tall * 0.24, tall * 1.1, tall * 0.18, j % m ? RU.stone : RU.brass);
      for (let j = 0; j < m; j++) slit(g, [lerp(-d * k * 0.41, d * k * 0.41, (j + 0.5) / m), y + tall * 0.34, (w * k) / 2 - tall * 0.05 - 0.8], tall * 0.09, tall * 0.34, rnd() < lit);
    }
    y = crown(f, w * k - tall * 0.2, d * k - tall * 0.2, [0, y + tall, -d / 2], tall * 0.1, tall * 0.15, w * k * 0.07, i === levels - 2 ? RU.brass : RU.stone);
  }
  const reach = (d * (1 - size(levels - 1))) / 2;
  const n = 24;
  for (let i = 0; i < n; i++) {
    const z = lerp(12, -reach, i / n);
    f.slab([w * 0.15, (y * (i + 1)) / n, 14], [0, (y * (i + 1)) / n / 2, z - 7], RU.stone);
  }
  for (const k of [-1, 1]) for (let i = 0; i < 5; i++) {
    const z = lerp(14, -reach, i / 5);
    const tall = (y * (i + 1)) / 5 + 4;
    mass(f, [w * 0.036, tall, reach / 4 + 6], [k * w * 0.093, 0, z - reach / 8 - 3], WALL, { inset: 0.2 });
    mass(f, [w * 0.044, 1.6, 6], [k * w * 0.093, tall, z - 3.4], i % 2 ? RU.stone : RU.brass, { inset: 0.4 });
  }
  const last = Math.min(w, d) * size(levels - 1);
  tower(f, [0, y, -d / 2], { w: last * 0.72, h: last * 0.5, tiers: 1, top: crest, lit: 0.6 }, rnd);
}

/** 도시를 받치는 거대한 단. 앞면이 z=0이다. flank는 임무 길을 보는 옆면(1이면 +x)이고 0이면 없다. 윗면의 높이를 돌려준다. */
function bank(f: Spot, w: number, h: number, d: number, flank: number, rnd: Random): number {
  mass(f, [w, h, d], [0, 0, -d / 2], WALL, { inset: h * 0.09, corner: Math.min(w, d) * 0.14, panel: { inset: h * 0.16, depth: 1.2, front: flank === 0 } });
  const wall = (g: Spot, wide: number): void => {
    const n = Math.max(2, Math.round(wide / 21));
    for (let i = 0; i <= n; i++) fin(g, [lerp(-wide / 2, wide / 2, i / n), 0, -h * 0.05], 6, h * (rnd() < 0.3 ? 1.3 : 1.06), 4.6, rnd() < 0.3 ? RU.brass : RU.stone);
    for (let i = 0; i < n; i++) for (const t of h > 30 ? [0.26, 0.6] : [0.36]) if (rnd() < 0.8) slit(g, [lerp(-wide / 2, wide / 2, (i + 0.5) / n), h * t, -h * 0.07 - 0.6], 2.2, h * 0.17, rnd() < 0.16);
  };
  wall(f, w * 0.8);
  if (flank !== 0) wall(f.sub([(flank * w) / 2, 0, -d / 2], [0, flank * 90, 0]), d * 0.62);
  return crown(f, w - h * 0.18, d - h * 0.18, [0, h, -d / 2], 2.4, 3.6, Math.min(w, d) * 0.14);
}

/** 거인의 계단. 한 단이 1.2미터이고, 양옆에 사람이 오르던 잔 계단이 새겨져 있다. */
function stairs(f: Spot, wide: number, n: number, front: number, lanes: readonly number[]): void {
  const [rise, run] = [1.2, 3.2];
  for (let i = 0; i < n; i++) {
    const z = front - run * i;
    f.box([wide, rise, run + 1.2], [0, rise * (i + 0.5), z - (run + 1.2) / 2], RU.stone, { bevel: 0.1, omit: [0, -1, 0] });
    for (const x of lanes) for (let k = 0; k < 4; k++) f.box([4.4, (rise * (k + 1)) / 5, run / 5], [x, rise * i + (rise * (k + 1)) / 10, z + run * (0.7 - k * 0.2)], RU.stoneWarm, { bevel: 0, omit: [0, -1, 0] });
  }
  for (const x of lanes) for (const k of [-1, 1]) rail(f, [x + k * 2.5, 0, front + run * 0.8], [x + k * 2.5, rise * n, front - run * (n - 0.8)], 3.4);
}

/** 겹겹이 틀을 두른 거인의 문. 문짝 안에 사람의 문이 따로 있다. */
function portal(f: Spot, [x, y, z]: Vec3, w: number, h: number): void {
  for (const [i, k] of [1.7, 1.48, 1.26].entries()) mass(f, [w * k, h * (1.24 - i * 0.07), 4 + i * 1.1], [x, y, z - 1.6 + i * 0.5], i === 1 ? RU.stoneDark : RU.stone, { inset: w * 0.09, bevel: 0.35 });
  const g = f.sub([x, y, z + 2]);
  g.box([w, h, 1.4], [0, h / 2, 0], RU.dark, { top: [0.84, 1], bevel: 0 });
  for (const k of [-1, 1]) {
    const u = k * w * 0.235;
    g.box([w * 0.44, h * 0.96, 1], [u, h * 0.48, 0.7], RU.bronze, { top: [0.82, 1], shift: [-k * w * 0.025, 0], bevel: 0.16 });
    g.steps(w * 0.32, h * 0.3, [u * 0.98, h * 0.68, 1.1], [RU.brass, RU.bronze, RU.brass], 0.62, 0.22);
    g.steps(w * 0.34, h * 0.24, [u, h * 0.3, 1.1], [RU.brass, RU.bronze], 0.62, 0.22);
    if (f.fine) g.studs([k * w * 0.05, h * 0.06, 1.2], [k * w * 0.05, h * 0.9, 1.2], 11, 0.32, RU.brass);
  }
  g.box([w * 0.8, h * 0.035, 1.1], [0, h * 0.48, 1], RU.brass, { bevel: 0.1 });
  door(g, [w * 0.24, 0, 1.2]);
}

/** 문기둥 한 쪽의 옆모습. 기둥 사이를 1로 본 너비와 높이. 허리가 잘록하고 어깨가 세 번 내민다. */
const PIER: readonly Uv[] = [[0.31, 0], [0.31, 0.11], [0.25, 0.13], [0.185, 0.58], [0.25, 0.62], [0.25, 0.71], [0.34, 0.73], [0.34, 0.82], [0.43, 0.84], [0.43, 0.93]];

/** 계단처럼 내민 어깨로 통돌 들보를 받치는 거대한 문기둥의 줄. gone은 부러진 기둥의 번호. */
function portico(f: Spot, x0: number, x1: number, n: number, [y, z]: Uv, h: number, gone: readonly number[], rnd: Random): void {
  const step = (x1 - x0) / (n - 1);
  const deep = Math.min(h * 0.32, step * 0.6);
  for (let i = 0; i < n; i++) {
    const x = x0 + step * i;
    const down = gone.includes(i);
    mass(f, [step * 0.7, h * 0.05, deep * 1.3], [x, y, z], RU.stoneDark, { inset: 0.3 });
    if (down) {
      const at = 0.28 + rnd() * 0.24;
      f.extrude([...PIER.slice(0, 3).map(([u, v]): Uv => [u * step, v * h]), [0.22 * step, at * h], [0.05 * step, (at + 0.04) * h], [-0.02 * step, (at - 0.05) * h], [-0.23 * step, (at - 0.09) * h], ...PIER.slice(0, 3).reverse().map(([u, v]): Uv => [-u * step, v * h])], deep, [x, y, z], WALL, { bevel: 0.3 });
      continue;
    }
    f.extrude([...PIER.map(([u, v]): Uv => [u * step, v * h]), ...[...PIER].reverse().map(([u, v]): Uv => [-u * step, v * h])], deep, [x, y, z], WALL, { bevel: 0.3 });
    mass(f, [step * 0.42, h * 0.04, deep * 1.12], [x, y + h * 0.56, z], RU.brass, { bevel: 0.1, under: true });
    for (const k of [-1, 1]) {
      mass(f, [step * 0.2, h * 0.5, deep * 0.12], [x, y + h * 0.05, z + k * deep * 0.52], RU.stone, { inset: step * 0.02 });
      mass(f, [step * 0.3, h * 0.2, deep * 0.14], [x, y + h * 0.73, z + k * deep * 0.52], RU.stone, { bevel: 0, under: true });
    }
    const joined = i + 1 < n && !gone.includes(i + 1);
    if (i + 1 < n) {
      const long = joined ? step : step * 0.62;
      const mid = x + (joined ? step / 2 : step * 0.1);
      const ragged = joined ? {} : { cut: [[1, -0.7, 0.2, 0.66]] as const };
      f.box([long, h * 0.12, deep * 1.08], [mid, y + h * 0.99, z], WALL, { bevel: 0.2, ...ragged });
      f.box([long, h * 0.05, deep * 1.36], [mid, y + h * 1.075, z], RU.stone, { bevel: 0.12, ...ragged });
    }
    mass(f, [step * 0.26, h * 0.166, deep * 1.2], [x, y + h * 0.935, z], RU.stone, { bevel: 0.12 });
    mass(f, [step * 0.34, h * 0.05, deep], [x, y + h * 1.1, z], RU.stone, { inset: step * 0.02 });
    mass(f, [step * 0.22, h * 0.05, deep * 0.7], [x, y + h * 1.15, z], i % 2 ? RU.stone : RU.brass, { inset: step * 0.03 });
  }
}

/** 소리굽쇠 탑. 이 도시에서 가장 높다. 두 갈래 사이의 빈 하늘이 멀리서도 읽히게 갈래를 곧고 굵게 세웠다. 왼쪽 갈래는 부러졌다. */
function fork(f: Spot, rnd: Random): void {
  let y = 0;
  for (const [w, h, d] of [[100, 21, 74], [82, 16, 60], [66, 12, 48]] as const) {
    mass(f, [w, h, d], [0, y, 0], WALL, { inset: h * 0.09, corner: w * 0.1, panel: { inset: h * 0.18, depth: 1.2 } });
    const n = Math.round(w / 17);
    for (let i = 0; i <= n; i++) if (Math.abs(i * 2 - n) > 1) fin(f, [lerp(-w * 0.38, w * 0.38, i / n), y, d / 2 - 0.6], 5.4, h * 1.12, 4.2, i % 2 ? RU.stone : RU.brass);
    for (let i = 0; i < n; i++) slit(f, [lerp(-w * 0.38, w * 0.38, (i + 0.5) / n), y + h * 0.34, d / 2 - 1.6], 1.9, h * 0.36, rnd() < 0.3);
    y = crown(f, w - h * 0.18, d - h * 0.18, [0, y + h, 0], 2.2, 3, w * 0.1);
  }
  portal(f, [0, 0, 38], 17, 21);
  for (const k of [-1, 1]) tower(f, [k * 40, 24, 24], { w: 15, h: 16, tiers: 1, top: k < 0 ? 'broken' : 'altar', lit: 0.4 }, rnd);

  const foot = y;
  const [gap, out, peak] = [13, 36, 190];
  const thick = (_: number, up: number): number => lerp(35, 24, clamp((up - foot) / (peak - foot), 0, 1));
  // 목에서 갈라져 나란히 오르는 두 갈래를 한 덩어리로 뜬다
  const whole: readonly Uv[] = [[out, peak - 20], [out - 2.6, peak - 20], [out - 2.6, peak - 12], [out - 5.6, peak - 12], [out - 5.6, peak - 4], [out - 8.6, peak], [gap + 8.6, peak], [gap + 5.6, peak - 4], [gap + 5.6, peak - 12], [gap + 2.6, peak - 12], [gap + 2.6, peak - 20], [gap, peak - 20]];
  const torn: readonly Uv[] = [[-gap, foot + 106], [-gap - 4, foot + 106], [-gap - 5, foot + 96], [-gap - 9, foot + 98], [-gap - 10, foot + 87], [-gap - 14, foot + 89], [-gap - 16, foot + 78], [-out, foot + 81]];
  f.s.extrude({ outline: [[-16, foot], [16, foot], [18, foot + 5], [26, foot + 8], [33, foot + 15], [out, foot + 25], ...whole, [gap, foot + 34], [8, foot + 26], [-8, foot + 26], [-gap, foot + 34], ...torn, [-out, foot + 25], [-33, foot + 15], [-26, foot + 8], [-18, foot + 5]], thick, bevel: 0.9, paint: WALL, at: f.at([0, 0, 0]), rot: f.rot() });
  mass(f, [40, 7, 42], [0, foot, 0], RU.stone, { inset: 1.4, corner: 7 });
  // 목의 곡선을 따라 한 겹씩 내민 테. 바깥은 돌, 안쪽은 황동이다
  const band = (outer: readonly Uv[], inner: readonly Uv[], more: number, paint: Paint): void => {
    const half: readonly Uv[] = [...outer, ...[...inner].reverse()];
    for (const k of [-1, 1]) f.s.extrude({ outline: half.map(([u, v]): Uv => [u * k, foot + v]), thick: (x, up) => thick(x, up) + more, bevel: 0.5, paint, at: f.at([0, 0, 0]), rot: f.rot() });
  };
  band([[0, 7], [17, 7], [25.4, 9.6], [32, 16], [out - 0.6, 25.6]], [[0, 11.5], [15.6, 11.5], [22.6, 13.8], [27.8, 18.8], [out - 5, 25.6]], 4, RU.stone);
  band([[0, 19.6], [9.6, 19.6], [gap + 4.6, 27]], [[0, 25.4], [8.2, 25.4], [gap + 0.4, 32]], 2.6, RU.brass);
  for (const k of [-1, 1]) {
    const mid = (k * (gap + out)) / 2;
    const end = k > 0 ? peak - 22 : foot + 78;
    // 뿌리를 싸는 돌 겉옷 두 켜. 안쪽은 빈 하늘을 좁히지 않게 얇다
    for (const [from, to, more] of [[25, 38, 4], [41, 50, 2]] as const) {
      const d = thick(0, foot + from) + more * 2;
      mass(f, [out - gap + more, to - from, d], [mid + k * more * 0.5, foot + from, 0], RU.stone, { inset: 0.5, corner: 3 });
      crown(f, out - gap + more - 1, d - 1, [mid + k * more * 0.5, foot + to, 0], 1.2, 3, 3, RU.brass);
    }
    // 갈래를 끝까지 타고 오르는 세로 골과 황동 줄. 창은 드물다
    const [low, long] = [foot + 53, end - foot - 53];
    const lean = (thick(0, low) - thick(0, low + long)) / 2;
    for (const face of [-1, 1]) {
      const z = (thick(0, low) / 2) * face;
      for (const [u, w, rise, paint] of [[-7.4, 4.4, 1.6, RU.stone], [7.4, 4.4, 1.6, RU.stone], [0, 4.6, 0.5, RU.dark], [0, 1.6, 1.2, RU.brass]] as const) mass(f, [w, long, 2], [mid + u, low, z + face * (rise - 1)], paint, { shift: [0, -face * lean] });
    }
    for (const up of [foot + 60, foot + 96]) if (up < end - 8) slit(f, [mid, up, thick(0, up) / 2 + 1], 2.4, 8, true);
    for (let up = foot + 76; up < end; up += 21) {
      const d = thick(0, up);
      mass(f, [out - gap + 2.6, 2.6, d + 4.4], [mid, up, 0], RU.brass, { corner: 2.4, bevel: 0, under: true });
      mass(f, [out - gap + 4.2, 1, d + 6], [mid, up + 0.8, 0], RU.bronze, { corner: 2.8, bevel: 0, under: true });
    }
  }
  // 온전한 갈래의 끝은 황동을 씌웠다
  mass(f, [out - gap - 6, 7, thick(0, peak) - 5], [(gap + out) / 2, peak - 12, 0], RU.brass, { bevel: 0 });
  // 부러진 자리에 드러난 뼈대
  for (const [x, up, long] of [[-17, 92, 22], [-23, 84, 36], [-31, 76, 17]] as const) beam(f, [x, foot + up, 4], [x - 3, foot + up + long, 0], 2.1, RU.bronze);
  // 갈래의 뿌리에 매달린 음의 핵
  const heart = foot + 40;
  f.gear([0, heart, 0], 9.6, 7.6, 2.8, RU.brass, 20, [0, 14, 0], RU.bronze);
  f.gear([0, heart, 0], 6.8, 5.5, 2, RU.bronze, 0, [62, 30, 0]);
  f.gem([0, heart, 0], 2.6, 7, RU.lamp);
  for (const k of [-1, 1]) f.box([5, 3, 3], [k * 11.4, heart, 0], RU.bronze, { bevel: 0 });
}

/** 천구 신전. 둥근 황동 지붕의 앞쪽이 벗겨져 갈비와 안에서 멈춘 고리가 드러났다. */
function orrery(f: Spot, rnd: Random): void {
  let y = 0;
  for (const [w, h, d] of [[146, 24, 112], [116, 18, 96]] as const) {
    mass(f, [w, h, d], [0, y, 0], WALL, { inset: h * 0.08, corner: w * 0.14, panel: { inset: h * 0.18, depth: 1.2 } });
    const n = Math.round(w / 21);
    for (let i = 0; i <= n; i++) fin(f, [lerp(-w * 0.35, w * 0.35, i / n), y, d / 2 - 0.6], 6, h * 1.12, 4.6, i % 2 ? RU.stone : RU.brass);
    for (let i = 0; i < n; i++) if (i % 3 !== 1) slit(f, [lerp(-w * 0.35, w * 0.35, (i + 0.5) / n), y + h * 0.34, d / 2 - 1.4], 2.2, h * 0.36, rnd() < 0.3);
    y = crown(f, w - h * 0.16, d - h * 0.16, [0, y + h, 0], 2.4, 3.4, w * 0.14);
  }
  portal(f, [0, 0, 57], 18, 21);
  mass(f, [92, 14, 92], [0, y, 0], WALL, { inset: 1.2, corner: 92 * OCT });
  for (let i = 0; i < 8; i++) {
    const g = f.sub([0, y, 0], [0, i * 45, 0]);
    for (const u of [-10, 0, 10]) slit(g, [u, 3.4, 45.4], 2.6, 7.4, i % 3 === 0 && u === 0);
    fin(g, [19, 0, 45], 5.6, 18, 4, RU.brass);
    fin(g, [-19, 0, 45], 5.6, 18, 4);
  }
  y = crown(f, 90, 90, [0, y + 14, 0], 2.6, 3.6, 90 * OCT, RU.brass);
  shell(f, [0, y, 0], 43, 50, 16, 7, (turn, row) => {
    const off = Math.abs(((turn - 0.09 + 1.5) % 1) - 0.5);
    return row > 0 && row < 6 && (off < 0.17 - Math.abs(row - 3) * 0.025 || (off < 0.23 && rnd() < 0.4));
  });
  f.gear([0, y + 20, 0], 34, 30, 3, RU.brass, 0, [70, 26, 0]);
  f.gear([0, y + 20, 0], 26, 22.4, 2.8, RU.brass, 24, [10, 34, 0], RU.bronze);
  f.gem([0, y + 20, 0], 9, 17, RU.bronze, [0, 0, 0], 8);
  // 멈춘 천구의 축. 안쪽에서 새는 불빛이 위아래로 가늘게 선다
  f.gem([0, y + 20, 0], 2.2, 44, RU.lamp);
  for (const [x, z, h, top] of [[-64, 44, 42, 'altar'], [64, 44, 40, 'broken'], [-62, -40, 62, 'obelisk'], [60, -40, 54, 'organ']] as const) tower(f, [x, 0, z], { w: 25, h, tiers: 2, top, lit: 0.2, shrink: 0.84 }, rnd);
}

/** 파이프오르간 신전. 해를 정면으로 받는 산비탈 위에 앉았고, 큰 황동 지붕의 양옆으로 소리관이 솟는다. */
function temple(f: Spot): void {
  mass(f, [124, 7, 86], [0, 0, 2], RU.stone, { inset: 0.6, corner: 6 });
  for (let i = 0; i < 6; i++) f.box([40, 1.2, 4.4], [0, 0.6 + i * 1.2, 55 - i * 2.4], RU.stone, { bevel: 0 });
  mass(f, [112, 32, 58], [0, 7, 4], WALL, { inset: 2, corner: 7 });
  portal(f, [0, 7, 32], 15, 21);
  for (const k of [-1, 1]) for (const [i, x] of [19, 31, 44].entries()) {
    fin(f, [k * x, 7, 31], 7, 38 - i * 3, 7, RU.brass);
    if (i < 2) slit(f, [k * (x + 6.4), 14, 32], 2.4, 14, k > 0 && i === 0);
  }
  let y = crown(f, 108, 54, [0, 39, 4], 2.4, 3.6, 7);
  mass(f, [86, 15, 48], [0, y, 2], WALL, { inset: 1.4, corner: 8 });
  for (let i = 0; i < 6; i++) fin(f, [lerp(-35, 35, i / 5), y, 25.4], 4.6, 17, 3.4);
  for (let i = 0; i < 5; i++) slit(f, [lerp(-28, 28, i / 4), y + 3.6, 25.4], 2.2, 8, i === 1);
  for (const k of [-1, 1]) {
    mass(f, [23, 8, 23], [k * 44, y, 16], WALL, { corner: 23 * OCT, inset: 0.5 });
    dome(f, [k * 44, crown(f, 22, 22, [k * 44, y + 8, 16], 1.2, 1.8, 22 * OCT) + 0.4, 16], 10.4, true);
  }
  y = crown(f, 83, 45, [0, y + 15, 2], 2, 3, 8);
  // 소리관. 가운데로 갈수록 길고, 해 진 쪽 몇은 부러졌다
  organ(f, [-26.6, y, -4], 5.2, 2.2, [22, 28, 35, 43, 52]);
  organ(f, [26.6, y, -4], 5.2, 2.2, [52, 43, 17, 0, 22]);
  organ(f, [0, y, -15], 5.2, 2.2, [40, 47, 54, 60, 66, 66, 60, 54, 47, 40]);
  mass(f, [42, 12, 34], [0, y, 6], WALL, { corner: 9, inset: 0.8 });
  for (const u of [-10, 0, 10]) slit(f, [u, y + 2.6, 22.6], 2.2, 7, u === 0);
  y = crown(f, 40, 32, [0, y + 12, 6], 2, 3, 9, RU.brass);
  mass(f, [30, 4, 30], [0, y, 6], RU.stoneDark, { corner: 30 * OCT });
  dome(f, [0, y + 4, 6], 17.6, true);
}

/** 광장의 둘레(near)와 먼 도시(far)의 모양. vents는 증기가 새는 자리다. */
export function cutStage(): { sewn: Sewn[]; vents: Vec3[] } {
  const rnd = rng(20261223);
  const near = new Yard();
  const far = new Yard();
  const vents: Vec3[] = [];

  plaza(near, rnd, vents);
  city(far, rnd);
  return { sewn: ([[near, 32], [far, 80]] as const).flatMap(([yard, cell]) => [...sews(carve(yard.toGeometry(), cell))]), vents };
}

export function buildStage(material: Material): Object3D {
  const group = new Object3D();
  const { sewn, vents } = quarried('stage') ?? cutStage();
  for (const { geometry, patches } of sewn) group.add(new Quilt(geometry, patches, material));
  // 증기가 새는 자리. 연출이 읽어 김을 피운다
  group.userData['vents'] = vents;
  return group;
}

/** 광장의 둘레. 낮은 해가 던진 그림자가 바닥까지 닿는다. */
function plaza(yard: Yard, rnd: Random, vents: Vec3[]): void {
  const post = posts(yard, true);
  const side = (k: number): Spot => post(RING_TURN + k * 30, RING);
  /** b의 자리에 짓고 그 번호를 적는다. 카메라가 이 속으로 물러나면 통째로 걷는다. */
  const stand = (b: Block, build: () => void): void => {
    const before = yard.size;
    build();
    yard.claim(HOMES.get(b)!, before);
  };

  // 바닥에 묻은 등. 넓은 바닥에서 빠르기를 읽게 해 주는 눈금이다
  for (const r of [54, 104]) {
    const n = Math.round(r * 0.36);
    for (let i = 0; i < n; i++) {
      const f = post((i / n) * 360, r);
      f.lathe([0, 0, 0], [[1.3, 0], [1.16, 0.24], [0.76, 0.3], [0.62, 0.16]], THAWED, { seg: 8 });
      f.lathe([0, 0, 0], [[0.62, 0.16], [0.36, 0.26], [0, 0.29]], RU.window, { seg: 8 });
    }
  }

  // 원형 문으로 오르는 큰 계단과, 그 위로 이어지는 기둥길
  const up = side(0);
  stairs(up, 52, 8, 7, [-19, 19]);
  mass(up, [76, 9.6, 58], [0, 0, -47], RU.stone, { inset: 0.4 });
  for (const k of [-1, 1]) {
    for (const [i, h] of [5, 9.6, 14.4].entries()) {
      mass(up, [12, h, 9.4], [k * 32, 0, 3 - i * 9], WALL, { inset: 0.4 });
      crown(up, 11.4, 8.8, [k * 32, h, 3 - i * 9], 0.8, 1.4, 0, i === 2 ? RU.brass : RU.stone);
    }
    pillar(up, [k * 45, 0, -4], 35, 6, 'lamp', rnd);
    for (const z of [-32, -50, -68]) pillar(up, [k * 28, 9.6, z], 27, 4.8, k < 0 && z === -50 ? 'broken' : k > 0 && z === -32 ? 'dark' : 'lamp', rnd);
    rail(up, [k * 37, 9.6, -20], [k * 37, 9.6, -74], 3.4);
  }
  fallen(up, [-22, 9.6, -48], 104, 4.4, [7, 5, 6], rnd);

  // 거신이 무너뜨린 벽. 벽에서 빠진 톱니가 눈에 묻혀 있다
  const torn = side(1);
  const [, ledge] = rampart(torn, 12, 31, [{ h: 15, back: 0 }, { h: 10, back: 6 }], 20);
  for (const x of [14, 29]) fin(torn, [x, 0, 0.4], 5.4, 18, 4.6);
  door(torn, [21.5, ledge!.y, ledge!.z]);
  rail(torn, [13, ledge!.y, -1.6], [30, ledge!.y, -1.6]);
  crumble(torn, 12, -24, 21, 3, 16, rnd);
  scree(torn, [0, 0, -0.4], 24, 6.4, 34, 5.5, rnd);
  cog(torn, [-8, 2.6, 2.6], 13, 3.4, 24, [-38, 16, 0], [1, 2, 7, 8, 21]);
  const low = side(2);
  crumble(low, 37, 4, 3, 5, 12, rnd);
  crumble(low, 4, -22, 5, 22, 16, rnd);
  scree(low, [14, 0, 0.6], 22, 5.4, 26, 4.6, rnd);
  fallen(low, [30, 0, 1], -87, 5, [9, 6, 8, 5], rnd);

  // 해를 받는 큰 벽. 가운데가 트여 도시를 돌리던 톱니가 보인다
  tower(post(68, RING + 19), [0, 0, 0], { w: 30, h: 42, tiers: 2, top: 'wheel', lit: 0.2, shrink: 0.82 }, rnd);
  const works = side(3);
  for (const [x0, x1] of [[-37, -20], [20, 29]] as const) {
    const floors = rampart(works, x0, x1, [{ h: 19, back: 0 }, { h: 12, back: 7 }, { h: 9, back: 7 }], 26);
    // 오른쪽은 톱니 탑이 바로 붙어 있어 길을 내지 않는다
    if (x0 < 0) for (const { y, z } of floors.slice(1, 3)) {
      rail(works, [x0 + 1, y, z + 5.4], [x1 - 1, y, z + 5.4]);
      door(works, [(x0 + x1) / 2, y, z - 0.2], y < 25);
      for (const k of [-1, 1]) slit(works, [(x0 + x1) / 2 + k * 4.4, y + 4, z - 0.5], 0.8, 3.2, rnd() < 0.3);
    }
  }
  mass(works, [42, 40, 12], [0, 0, -21], RU.dark, { bevel: 0 });
  mass(works, [42, 9, 16], [0, 32, -12], WALL, { bevel: 0.5 });
  crown(works, 42, 16, [0, 41, -12], 1.4, 2.2, 0, RU.brass);
  works.fret(37, 3.6, [0, 36.4, -4], 7, RU.brass, 0.7, 0.4);
  for (const k of [-1, 1]) {
    fin(works, [k * 23.4, 0, 0], 9, 47, 7, RU.brass);
    if (k < 0) fin(works, [-36, 0, 0], 6.4, 34, 5);
    for (let i = 0; i < 3; i++) works.box([4.4 - i * 1.2, 2.4, 14], [k * (19 - i * 0.6), 30.8 - i * 2.4, -11], RU.stone, { bevel: 0.2 });
  }
  cog(works, [-4.6, 7.4, -7], 15, 4.6, 26, [0, 0, 4], [5, 6]);
  cog(works, [14.8, 22.6, -7.4], 7.6, 4, 14, [0, 0, 9]);
  cog(works, [-13.6, 26.4, -11], 5.4, 2.6, 12);
  cog(works, [13.4, 3.6, -7], 7.2, 2.6, 16, [90, 0, 0]);
  for (const [x, r] of [[-17.4, 1.4], [2.6, 1.1], [7.4, 0.8]] as const) main(works, [[x, 0, -13.4], [x, 32, -13.4]], r, 7);
  for (const x of [-10, -1, 10.6]) works.box([1.6, 6, 0.5], [x, 16, -14.9], RU.window, { bevel: 0 });
  // 바닥에서 솟아 층층이 벽을 타고 신전으로 올라가는 굵은 관
  for (const [i, x] of [-32, -27].entries()) main(works, [[x, 0, 3.4], [x, 21.4 + i * 0.6, 3.4], [x, 21.4 + i * 0.6, -5], [x, 33.4, -5], [x, 33.4, -11.4], [x, 42.4, -11.4], [x, 42.4, -30]], 1.7, 8);

  // 거인의 문이 난 벽
  const gate = side(4);
  for (const [x0, x1] of [[-37, -15], [20, 37]] as const) {
    const floors = rampart(gate, x0, x1, [{ h: 15, back: 0 }, { h: 11, back: 7 }], 22, true);
    rail(gate, [x0 + 1, 15, -1.6], [x1 - 1, 15, -1.6]);
    for (const x of [x0 + 6, x1 - 6]) door(gate, [x, 15, floors[1]!.z - 0.2], rnd() < 0.6);
  }
  organ(gate, [-26, 26, -12], 3, 1.2, [9, 12, 15, 18, 15, 12]);
  mass(gate, [37, 32, 20], [2.5, 0, -11], WALL, { inset: 1.4 });
  crown(gate, 34, 17, [2.5, 32, -11], 1.6, 2.8, 0, RU.brass);
  mass(gate, [23, 6, 12], [2.5, 34.8, -11], WALL, { inset: 0.8 });
  crown(gate, 21, 10, [2.5, 40.8, -11], 1.2, 2);
  portal(gate, [2.5, 1.2, 0.6], 15, 23);
  stairs(gate, 30, 1, 7, []);
  for (const x of [-34, -17.5, 23, 35]) fin(gate, [x, 0, 0.2], 6, 19, 5);
  for (const k of [-1, 1]) pillar(gate, [2.5 + k * 19.6, 0, 1], 28, 4.8, k > 0 ? 'lamp' : 'dark', rnd);

  // 큰 관이 버팀벽을 넘으며 도는 벽
  stand(SCENERY.pipes, () => {
    const pipes = side(5);
    const [, shelf] = rampart(pipes, -18, 37, [{ h: 13, back: 0 }, { h: 8, back: 6 }], 17, true);
    crumble(pipes, -18, -34, 15, 4, 13, rnd);
    scree(pipes, [-28, 0, 0], 9, 5, 14, 3.6, rnd);
    for (const x of [35, 17, -1]) fin(pipes, [x, 0, 0.2], 5.4, 16.6, 4.4);
    for (const x of [26, 8]) { door(pipes, [x, shelf!.y, shelf!.z - 0.2]); slit(pipes, [x + 5, shelf!.y + 2.4, shelf!.z - 0.4], 0.8, 3, false); }
    rail(pipes, [-17, 13, -1.4], [36, 13, -1.4]);
    main(pipes, [[34.6, 4.4, 1.8], [21, 4.4, 1.8], [21, 4.4, 5.7], [13, 4.4, 5.7], [13, 4.4, 1.8], [3, 4.4, 1.8], [3, 4.4, 5.7], [-5, 4.4, 5.7], [-5, 4.4, 1.8], [-12, 4.4, 1.8], [-12, 17, 1.8], [-12, 17, -6]], 1.6);
    for (const x of [26, 8]) vent(pipes, [x, 9, 0.2], 1.1, vents);
  });

  // 임무 전장으로 트인 남쪽의 부러진 홍예문
  for (const [i, b] of SCENERY.gatehouses.entries()) stand(b, () => {
    const [h, k] = [b.top, i ? -1 : 1];
    const f = new Spot(yard, [b.x, 0, b.z], [0, 0, 0], true);
    mass(f, [21, h * 0.5, 10.6], [0, 0, 0], WALL, { inset: 1, corner: 1.8, panel: { inset: 2.6, depth: 0.7 } });
    crown(f, 18.8, 8.8, [0, h * 0.5, 0], 1.3, 2.2, 1.8);
    mass(f, [15, h * 0.4, 8.6], [0, h * 0.5 + 2.2, 0], WALL, { inset: 0.8, corner: 1.6 });
    crown(f, 13.4, 7.4, [0, h * 0.9 + 2.2, 0], 1.2, 1.8, 1.6, RU.brass);
    // 앞뒤가 같은 얼굴이다. 임무 길에서 올 때도 광장에서 볼 때도 톱니 문장이 보인다
    for (const turn of [0, 180]) {
      const g = f.sub([0, 0, 0], [0, turn, 0]);
      for (const u of [-1, 1]) fin(g, [u * 7.6, 0, 4.8], 4, h * 0.56, 1.5, RU.brass);
      g.gear([0, h * 0.7 + 2, 3.9], 4, 2.9, 1.4, RU.brass, 12);
      g.gear([0, h * 0.7 + 2, 3.8], 2.6, 1.5, 1.2, RU.bronze);
      g.slab([1.8, 1.8, 0.9], [0, h * 0.7 + 2, 3.8], RU.lamp, { rot: [0, 0, 45] });
      slit(g, [0, h * 0.26, 4.3], 1.5, h * 0.12, turn > 0);
    }
    lantern(f, [0, h * 0.9 + 4, 0], 3.4, k > 0);
    door(f, [0, 2.4, 4.7]);
    stoop(f, [0, 2.4, 5.3]);
    // 부러지고 남은 거대한 홍예. 쐐기돌이 반원을 그리며 오르다 허공에서 끊겼다
    const [wide, rise, spring] = [38, 27, 8];
    const left = k > 0 ? 6 : 3;
    for (let i = 0; i < left; i++) {
      const [a, b] = [(i / 9) * 90 * DEG, ((i + 1) / 9) * 90 * DEG];
      const at = (t: number, out: number): Uv => [k * (47 - Math.cos(t) * (wide + out)), spring + Math.sin(t) * (rise + out)];
      const slip = i === left - 1 ? 0.7 : 0;
      const thick = i % 2 ? 7.4 : 8.2;
      f.extrude([at(a, 0), at(b - 0.012, -slip), at(b - 0.012, 6.6 - slip), at(a, 6.6)], thick, [0, 0, 0], i % 2 ? WALL : RU.stone, { bevel: 0.35 });
      // 홍예와 문루 사이를 켜켜이 메운 돌
      const [[, low], [u, high]] = [at(a, 6), at(b, 6)];
      const far = Math.abs(u);
      if (far > 7) f.box([far - 6, high - low + 0.2, 6.6], [(k * (far + 6)) / 2, (high + low) / 2, 0], WALL, { bevel: 0.25 });
    }
    f.box([8, 5.6, 6.4], [k * 11.6, 1.4, 2.4], RU.stone, { rot: [9, 24 * k, 14], bevel: 0.35, cut: [[1, 0.6, 0.3, 0.82]] });
  });

  // 사람의 계단이 지그재그로 오르는 벽
  stand(SCENERY.climb, () => {
    const climb = side(7);
    const [, walk, roof] = rampart(climb, -37, 5, [{ h: 14, back: 0 }, { h: 9, back: 7 }], 13, true);
    rampart(climb, 5, 22, [{ h: 14, back: 0 }, { h: 5, back: 2.4 }], 6.8, true);
    for (const x of [-35, 12, 21]) fin(climb, [x, 0, 0.2], 6, 18, 5);
    for (const [x0, y0, x1, y1, z] of [[8, 0, -14, 7, 3.4], [-14, 7, 6, 14, 1.1]] as const) {
      const n = 24;
      const run = (x1 - x0) / n;
      for (let i = 0; i < n; i++) climb.slab([Math.abs(run), lerp(y0, y1, (i + 1) / n), 2.4], [x0 + run * (i + 0.5), lerp(y0, y1, (i + 1) / n) / 2, z], RU.stone);
      rail(climb, [x0, y0, z + 1.1], [x1, y1, z + 1.1], 2.6);
    }
    mass(climb, [4.4, 7, 4.8], [-16.2, 0, 2.2], RU.stone, { inset: 0.1 });
    rail(climb, [-18.2, 7, 4.4], [-14.2, 7, 4.4], 2);
    portico(climb, -31, -1, 4, [roof!.y, roof!.z - 3], 14, [2], rnd);
    for (const x of [-26, -4]) door(climb, [x, walk!.y, walk!.z - 0.2], x !== -4);
    rail(climb, [-36, 14, -1.4], [21, 14, -1.4]);
    main(climb, [[20.4, 3.4, 1.5], [16.6, 3.4, 1.5], [16.6, 15.6, 1.5], [16.6, 15.6, -4]], 1.3);
    vent(climb, [-24, 6, 0.2], 1.2, vents);
  });

  // 그늘진 벽. 등불과 증기가 여기에 모여 있다
  const shade = side(8);
  for (const [x0, x1] of [[-37, -13], [13, 37]] as const) {
    const floors = rampart(shade, x0, x1, [{ h: 17, back: 0 }, { h: 11, back: 6 }, { h: 7, back: 6 }], 24, true);
    const mid = (x0 + x1) / 2;
    for (const { y, z } of floors.slice(1, 3)) {
      rail(shade, [x0 + 1, y, z + 4.6], [x1 - 1, y, z + 4.6]);
      door(shade, [mid, y, z - 0.2]);
      for (const k of [-1, 1]) slit(shade, [mid + k * 6, y + 2.6, z - 0.5], 0.9, 3, rnd() < 0.5);
    }
    for (const x of [x0 + 2, mid, x1 - 2]) fin(shade, [x, 0, 0.2], 6, 21, 5);
    for (const x of [x0 + 7, x1 - 7]) shade.box([5.6, 8, 1.4], [x, 8, -0.2], RU.bronze, { bevel: 0.2, faces: [{ dir: [0, 0, 1], inset: 0.7, depth: 0.6, paint: RU.iron, slats: 7 }] });
  }
  tower(shade, [0, 0, -9], { w: 31, h: 38, tiers: 2, top: 'dome', lit: 0.4, shrink: 0.82 }, rnd);
  door(shade, [0, 2.4, 5.6]);
  stoop(shade, [0, 2.4, 6.2]);
  main(shade, [[-30, -2, 6.8], [-30, 13.4, 6.8], [-19.6, 13.4, 6.8], [-19.6, 4, 6.8], [-19.6, 4, -1]], 1.5);
  main(shade, [[34, -2, 6.6], [34, 4, 6.6], [19.6, 4, 6.6], [19.6, 24, 6.6], [19.6, 24, -8]], 1.7);
  organ(shade, [27, 35, -16], 3, 1.2, [8, 11, 14, 11, 8]);
  for (const x of [-10, 10]) vent(shade, [x, 30, -3.6], 1.2, vents);

  // 거인의 문기둥이 땅에서 바로 솟아 해를 등진다. 바닥에 굵은 줄무늬 그림자를 던진다
  const west = side(9);
  rampart(west, -37, 37, [{ h: 7, back: 0 }], 15);
  portico(west, -30, 30, 5, [0, -3.5], 36, [3], rnd);
  scree(west, [15, 0, 3.4], 8, 3.4, 14, 4.4, rnd);
  for (const x of [-22.5, -7.5]) vent(west, [x, 4.2, 0.2], 1, vents);

  // 해가 드는 트인 변. 난간 너머로 지는 해와 도시의 낮은 쪽이 보인다
  const open = side(10);
  stairs(open, 60, 2, 7, [0]);
  mass(open, [74, 2.4, 22], [0, 0, -10], RU.stone, { inset: 0.2 });
  for (const k of [-1, 1]) {
    pillar(open, [k * 21, 2.4, -6], 31, 5.4, 'lamp', rnd);
    for (const x of [13, 25.8, 32.2]) {
      mass(open, [5, 3.4, 2.4], [k * x, 2.4, -18], WALL, { inset: 0.2 });
      mass(open, [5.6, 0.7, 3], [k * x, 5.8, -18], RU.stone);
    }
  }
  fallen(open, [-33, 0, 1], 80, 4, [6, 7], rnd);

  // 큰 계단으로 이어지는 벽과 모서리의 탑
  const last = side(11);
  rampart(last, 0, 37, [{ h: 9, back: 0 }], 17);
  crumble(last, 0, -30, 9, 2.4, 13, rnd);
  portico(last, 6, 33, 3, [0, -3.2], 26, [0], rnd);
  scree(last, [-12, 0, 1], 16, 5, 20, 3.8, rnd);
  rail(last, [6, 9, -1], [36, 9, -1]);
  tower(post(-30, RING + 24), [0, 0, 0], { w: 28, h: 31, tiers: 2, top: 'dome', lit: 0.25, shrink: 0.84 }, rnd);
  tower(post(17, RING + 23), [0, 0, 0], { w: 26, h: 28, tiers: 2, top: 'broken', lit: 0.2 }, rnd);
}

/** 광장 밖의 도시. 앞에는 소리굽쇠 탑이 홀로 높고, 둥근 지붕과 층계 신전이 멀찍이서 받친다. 나머지는 낮은 단에 붙어 무리를 이룬다. */
function city(yard: Yard, rnd: Random): void {
  const post = posts(yard, false);
  fork(post(24, 366), rnd);
  orrery(post(-41, 426), rnd);
  temple(post(79, 362, 50));
  ziggurat(post(51, 376), 128, 100, 78, 4, 'altar', rnd);
  ziggurat(post(-105, 298), 156, 118, 66, 4, 'dome', rnd, 0.3);

  // 부러진 갈래의 끝. 광장 쪽으로 떨어져 눈에 박혔다
  const tip = post(16, 268).sub([0, 0, 0], [0, -52, 0]).sub([0, -6, 0], [0, 0, -52]);
  mass(tip, [23, 58, 24], [0, -8, 0], WALL, { inset: 0.6, panel: { inset: 6, depth: 1.4 } });
  for (const up of [12, 33]) mass(tip, [25.6, 3, 27], [0, up, 0], RU.brass, { corner: 2.6, bevel: 0, under: true });
  for (const [w, h, y] of [[17, 7, 50], [11, 6, 57]] as const) mass(tip, [w, h, w], [0, y, 0], RU.brass, { inset: 0.6 });
  scree(post(14.5, 254), [0, 0, 0], 17, 12, 14, 8, rnd);

  // 산을 두른 단. 해가 드는 쪽은 신전까지 세 층, 그늘 쪽은 두 층이다
  for (const t of [
    { from: 58, to: 118, r0: 206, r1: 252, y: 0, h: 15 },
    { from: 60, to: 118, r0: 248, r1: 296, y: 15, h: 17 },
    { from: 62, to: 97, r0: 292, r1: 430, y: 32, h: 18 },
  ]) terrace(yard, t, rnd, 0.14, t.y < 32);
  for (const t of [{ from: -118, to: -80, r0: 204, r1: 250, y: 0, h: 17 }, { from: -118, to: -84, r0: 246, r1: 300, y: 17, h: 16 }]) terrace(yard, t, rnd, 0.3);
  terrace(yard, { from: 40, to: 62, r0: 338, r1: 380, y: 0, h: 14 }, rnd, 0.2, false);
  terrace(yard, { from: -58, to: -29, r0: 332, r1: 374, y: 0, h: 11 }, rnd, 0.2, false);

  // 광장에서 천구 신전으로 건너가는 다리, 지는 해 앞을 가로지르는 겹다리, 탑으로 증기를 나르던 관다리
  viaduct(yard, [-92, 160], [-232, 306], { h: 34, spans: 5, wide: 13, gone: [2] }, rnd);
  viaduct(yard, [-320, 262], [-332, 18], { h: 68, spans: 6, wide: 15, gone: [2, 3], twice: true }, rnd);
  viaduct(yard, [-250, 462], [104, 470], { h: 66, spans: 8, wide: 15, gone: [3, 4], pipe: 3.4, twice: true }, rnd);
  viaduct(yard, [194, 312], [262, 288], { h: 42, spans: 2, wide: 14, pipe: 3 }, rnd);
  viaduct(yard, [246, -128], [264, -400], { h: 46, spans: 6, wide: 14, gone: [3], pipe: 3 }, rnd);

  // 도시를 받치는 단: [phi, r, 너비, 높이, 깊이]와 그 위의 탑들 [옆, 뒤, 폭, 높이, 층, 꼭대기]
  type Rise = readonly [number, number, number, number, number, Tower['top']];
  const banks: readonly (readonly [readonly [number, number, number, number, number], readonly Rise[]])[] = [
    // 소리굽쇠 탑과 거신 머리의 뒤. 낮게 깔아 탑의 빈 하늘을 지킨다
    [[33, 510, 190, 26, 70], [[-44, 34, 46, 40, 2, 'dome'], [44, 34, 50, 26, 1, 'broken']]],
    // 원형 문 너머. 고리 안으로 낮은 단과 하늘이 보인다
    [[-5, 560, 190, 24, 70], [[62, 36, 42, 40, 2, 'altar'], [-60, 38, 46, 24, 1, 'broken']]],
    // 원형 문과 천구 신전 사이
    [[-26, 540, 130, 32, 60], [[-16, 32, 50, 52, 2, 'dome'], [38, 34, 30, 26, 1, 'organ']]],
    // 해 아래에는 낮은 단과, 해를 등진 큰 톱니 탑
    [[-68, 450, 190, 16, 64], [[34, 32, 48, 54, 2, 'wheel'], [-50, 30, 36, 20, 1, 'broken']]],
    [[-92, 336, 120, 26, 60], [[-6, 30, 40, 30, 2, 'obelisk']]],
    // 거인의 문 뒤
    [[107, 342, 140, 54, 70], [[-20, 36, 48, 42, 2, 'obelisk'], [42, 34, 34, 30, 2, 'altar']]],
    [[122, 420, 140, 40, 60], [[0, 32, 48, 60, 2, 'organ']]],
  ];
  for (const [[phi, r, w, h, d], towers] of banks) {
    const f = post(phi, r);
    const top = bank(f, w, h, d, Math.abs(phi) > 60 ? -Math.sign(phi) : 0, rnd);
    for (const [x, back, tw, th, tiers, kind] of towers) tower(f, [x, top, -back], { w: tw, h: th, tiers, top: kind, lit: 0.16 }, rnd);
  }
}
