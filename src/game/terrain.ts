// 부딪히고 올라설 수 있는 덩어리와, 나갈 수 없는 끝. 그림은 보지 않는다.
import { Vector3 } from 'three';
import { clamp } from '../core/math';
import { Routes } from './route';

/** 덩어리 하나. 네모이거나, round면 지름이 w인 원기둥이다. */
export interface Block {
  readonly x: number;
  readonly z: number;
  /** 가로와 세로의 길이. */
  readonly w: number;
  readonly d: number;
  /** 도는 각도(라디안). */
  readonly yaw: number;
  /** 밑면과 윗면의 높이. 밑면이 떠 있으면 그 아래로 지나갈 수 있다. */
  readonly low: number;
  readonly top: number;
  readonly round?: boolean;
}

/** 들어갈 수 있는 땅 한 조각. after는 이 조각이 열리는 데 필요한 문의 수. */
export type Room = { readonly after: number } & (
  | { readonly how: 'rect'; readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }
  | { readonly how: 'disc'; readonly x: number; readonly z: number; readonly r: number }
);

/** 그림으로만 선 덩어리. after를 적으면 문이 그만큼 열린 뒤부터 선다. */
export interface Scene extends Block {
  readonly after?: number;
}

/** 싸움터 하나의 지형. */
export interface Layout {
  readonly blocks: readonly Block[];
  /** 차례로 열리는 문. */
  readonly gates: readonly Block[];
  readonly rooms: readonly Room[];
  /** 갈 수 없는 곳에 그림으로만 선 덩어리. 규칙은 보지 않고 카메라만 막힌다. */
  readonly scenery?: readonly Scene[];
}

/** 판정 위로 솟은 지붕의 그림. 부딪히지는 않고 시야만 가린다. */
export interface Roofs {
  /** b의 (x, z)에서 fat 안에 그려진 가장 높은 곳. 솟은 것이 없으면 0이다. */
  at(b: Block, x: number, z: number, fat: number): number;
}

/** 선이 덩어리에 닿은 곳. s는 처음을 0, 끝을 1로 한 자리다. */
export interface Touch {
  s: number;
  readonly normal: Vector3;
}

/** 이보다 낮은 턱은 그냥 올라선다. */
const STEP = 1.2;
/** 지붕에 가렸는지, 구역 밖을 지나는지 볼 때 곧은 길을 훑는 간격. */
const GLANCE = 1.5;
/** 가장자리를 이만큼 벗어나야 떨어진다. 몸 굵기에 곱한다. */
const EDGE = 0.5;
/** 떨어지다 겹친 몸을 한 걸음에 밀어내는 거리. 한꺼번에 밀면 튄다. */
export const EASE = 0.35;
/** 선이 닿은 자리에서 이만큼 앞에 멈춘다. 벽 안에서 다시 시작하지 않게 한다. */
const HAIR = 1e-4;
/** 길을 따로 찾는 높이의 간격. */
const LEVEL = 8;
/** 길을 찾을 때 몸의 키. 이보다 높이 떠 있는 것 아래로는 지나간다. */
const HEAD = 16;

/** 덩어리의 자리와 방향을 기준으로 잰 좌표. */
export function inside(b: Block, x: number, z: number): [number, number] {
  const c = Math.cos(b.yaw);
  const s = Math.sin(b.yaw);
  const dx = x - b.x;
  const dz = z - b.z;
  return [dx * c - dz * s, dx * s + dz * c];
}

function world(b: Block, x: number, z: number): [number, number] {
  const c = Math.cos(b.yaw);
  const s = Math.sin(b.yaw);
  return [x * c + z * s, -x * s + z * c];
}

/** 덩어리의 옆면까지의 거리와 바깥 방향. 안에 있으면 거리가 0보다 작다. */
function side(b: Block, x: number, z: number): { gap: number; nx: number; nz: number } {
  const [lx, lz] = inside(b, x, z);
  if (b.round) {
    const r = Math.hypot(lx, lz);
    const [nx, nz] = r > 1e-6 ? world(b, lx / r, lz / r) : [1, 0];
    return { gap: r - b.w / 2, nx, nz };
  }
  const ox = Math.abs(lx) - b.w / 2;
  const oz = Math.abs(lz) - b.d / 2;
  if (ox <= 0 && oz <= 0) {
    const across = ox > oz;
    const [nx, nz] = world(b, across ? Math.sign(lx) || 1 : 0, across ? 0 : Math.sign(lz) || 1);
    return { gap: Math.max(ox, oz), nx, nz };
  }
  const ex = Math.max(ox, 0) * (Math.sign(lx) || 1);
  const ez = Math.max(oz, 0) * (Math.sign(lz) || 1);
  const gap = Math.hypot(ex, ez);
  const [nx, nz] = world(b, ex / gap, ez / gap);
  return { gap, nx, nz };
}

/** 덩어리를 fat만큼 부풀려, 선분 a→b가 처음 닿는 곳. 안에서 시작하면 닿지 않은 것으로 친다. */
function cross(b: Block, from: Vector3, to: Vector3, fat: number): Touch | null {
  const [ax, az] = inside(b, from.x, from.z);
  const [bx, bz] = inside(b, to.x, to.z);
  const dx = bx - ax;
  const dy = to.y - from.y;
  const dz = bz - az;
  let s0 = 0;
  let s1 = 1;
  let nx = 0;
  let ny = 0;
  let nz = 0;
  let entered = false;
  const slab = (p: number, v: number, lo: number, hi: number, set: (sign: number) => void): boolean => {
    if (Math.abs(v) < 1e-9) return p > lo && p < hi;
    const near = (v > 0 ? lo - p : hi - p) / v;
    const far = (v > 0 ? hi - p : lo - p) / v;
    if (near > s0) {
      s0 = near;
      entered = true;
      set(v > 0 ? -1 : 1);
    }
    s1 = Math.min(s1, far);
    return s0 < s1;
  };
  const lay = (x: number, y: number, z: number): void => {
    nx = x;
    ny = y;
    nz = z;
  };
  if (!slab(from.y, dy, b.low - fat, b.top + fat, (k) => lay(0, k, 0))) return null;
  if (b.round) {
    const r = b.w / 2 + fat;
    const qa = dx * dx + dz * dz;
    const qb = ax * dx + az * dz;
    const qc = ax * ax + az * az - r * r;
    if (qa < 1e-12) {
      if (qc >= 0) return null;
    } else {
      const root = qb * qb - qa * qc;
      if (root <= 0) return null;
      const near = (-qb - Math.sqrt(root)) / qa;
      const far = (-qb + Math.sqrt(root)) / qa;
      if (near > s0) {
        s0 = near;
        entered = true;
        lay((ax + dx * near) / r, 0, (az + dz * near) / r);
      }
      s1 = Math.min(s1, far);
      if (s0 >= s1) return null;
    }
  } else {
    if (!slab(ax, dx, -b.w / 2 - fat, b.w / 2 + fat, (k) => lay(k, 0, 0))) return null;
    if (!slab(az, dz, -b.d / 2 - fat, b.d / 2 + fat, (k) => lay(0, 0, k))) return null;
  }
  if (!entered) return null;
  const [wx, wz] = world(b, nx, nz);
  return { s: s0, normal: new Vector3(wx, ny, wz) };
}

/** 아무것도 없는 둥근 터. 상대와 곧바로 맞붙을 때 쓴다. */
export const open = (r: number): Layout => ({ blocks: [], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r }] });

/** 한 판의 지형. 문이 몇 개 열렸는지만 바뀐다. */
export class Terrain {
  private unlocked = 0;
  private solid: readonly Block[];
  /** 눈앞을 가릴 수 있는 덩어리들. 부딪히는 것에 그림으로만 선 것을 더했다. */
  private shown: readonly Block[];
  private rooms: readonly Room[];
  private readonly known = new Map<string, Routes>();
  /** 카메라가 보는 지붕. 규칙은 쓰지 않는다. */
  roofs: Roofs | null = null;

  constructor(readonly layout: Layout) {
    this.solid = [...layout.blocks, ...layout.gates];
    this.shown = this.standing();
    this.rooms = layout.rooms.filter((r) => r.after === 0);
  }

  /** 열린 문의 수. */
  get opened(): number {
    return this.unlocked;
  }

  /** 지금 서 있는 덩어리들. */
  get blocks(): readonly Block[] {
    return this.solid;
  }

  /** 문을 count개까지 연다. 한 번 연 문은 닫히지 않는다. */
  unlock(count: number): void {
    if (count <= this.unlocked) return;
    this.unlocked = Math.min(count, this.layout.gates.length);
    this.solid = [...this.layout.blocks, ...this.layout.gates.slice(this.unlocked)];
    this.shown = this.standing();
    this.rooms = this.layout.rooms.filter((r) => r.after <= this.unlocked);
    this.known.clear();
  }

  /** 발밑의 높이. 발이 y에 있을 때 딛고 설 수 있는 가장 높은 면이다. */
  floor(x: number, z: number, y: number, girth: number): number {
    let high = 0;
    for (const b of this.solid) if (b.top > high && b.top <= y + STEP && this.bears(b, x, z, girth)) high = b.top;
    return high;
  }

  /** 그 자리에서 발밑이 되는 덩어리들. 윗면이 이어진 둘에 걸쳐 설 수도 있다. */
  beneath(x: number, z: number, y: number, girth: number): Block[] {
    const high = this.floor(x, z, y, girth);
    return high > 0 ? this.solid.filter((b) => b.top === high && this.bears(b, x, z, girth)) : [];
  }

  /** 굵기가 girth인 몸이 (x, z)에서 b의 윗면에 설 수 있나. */
  private bears(b: Block, x: number, z: number, girth: number): boolean {
    return this.near(b, x, z, girth) && side(b, x, z).gap < girth * EDGE;
  }

  /** 머리 위가 막혀 더 오르지 못하는 발의 높이. 없으면 Infinity. */
  ceiling(x: number, z: number, y: number, girth: number, tall: number): number {
    let low = Infinity;
    for (const b of this.solid) if (b.low > 0 && b.low < low && b.low > y + tall - 3 && this.near(b, x, z, girth) && side(b, x, z).gap < girth) low = b.low;
    return low - tall;
  }

  /**
   * 벽에 겹친 몸을 바깥으로 밀어낸다. was는 이번 걸음을 떼기 전의 자리다.
   * 이번 걸음에 파고든 만큼은 모두 되돌리므로 아무리 빨라도 뚫지 못한다. 부딪힌 면의 바깥 방향을 돌려준다.
   */
  push(at: Vector3, was: Vector3, girth: number, tall: number): Vector3 | null {
    let hit: Vector3 | null = null;
    // 모서리에 두 벽이 만나면 한쪽을 밀어낸 자리가 다른 쪽에 겹친다
    for (let round = 0; round < 3; round++) {
      let moved = false;
      for (const b of this.solid) {
        if (b.top <= at.y + STEP || b.low >= at.y + tall || !this.near(b, at.x, at.z, girth)) continue;
        const { gap, nx, nz } = side(b, at.x, at.z);
        if (gap >= girth - 1e-6) continue;
        const before = side(b, was.x, was.z).gap;
        const by = Math.min(girth - gap, Math.max(before - gap, 0) + EASE);
        at.x += nx * by;
        at.z += nz * by;
        hit = new Vector3(nx, 0, nz);
        moved = true;
      }
      if (!moved) break;
    }
    return hit;
  }

  /** 선분이 처음 닿는 덩어리. fat만큼 굵은 것이 지나간다고 본다. */
  strike(from: Vector3, to: Vector3, fat = 0): Touch | null {
    return this.first(this.solid, from, to, fat);
  }

  private standing(): readonly Block[] {
    return [...this.solid, ...(this.layout.scenery ?? []).filter((b) => (b.after ?? 0) <= this.unlocked)];
  }

  /** 굵기가 fat인 카메라가 from에서 to로 물러날 때 처음 닿는 덩어리. 그림으로만 선 것에도 막힌다. */
  bump(from: Vector3, to: Vector3, fat: number): Touch | null {
    return this.first(this.shown, from, to, fat);
  }

  private first(among: readonly Block[], from: Vector3, to: Vector3, fat: number): Touch | null {
    let first: Touch | null = null;
    const mx = (from.x + to.x) / 2;
    const mz = (from.z + to.z) / 2;
    const half = Math.hypot(to.x - from.x, to.z - from.z) / 2 + fat;
    for (const b of among) {
      if (!this.near(b, mx, mz, half)) continue;
      // 겉에서 fat보다 가까운 곳에서 떠나면 이미 부풀린 덩어리의 안이다. 그때는 가운데 줄이 닿는지 본다
      const touch = cross(b, from, to, fat) ?? (fat > 0 ? cross(b, from, to, 0) : null);
      if (touch && (!first || touch.s < first.s)) first = touch;
    }
    if (first) first.s = Math.max(first.s - HAIR, 0);
    return first;
  }

  /** 두 자리 사이가 트여 있나. fat만큼 굵은 것이 지나갈 수 있어야 트인 것으로 친다. */
  clear(from: Vector3, to: Vector3, fat = 0): boolean {
    return this.strike(from, to, fat) === null;
  }

  /** at을 품은 덩어리들. 판정 위로 솟은 지붕까지 치고, fat만큼 부풀려서 본다. */
  around(at: Vector3, fat = 0): Block[] {
    return this.within(this.solid, at, fat);
  }

  /** 카메라가 들어가 버린 덩어리들. 그림으로만 선 것도 친다. */
  engulfing(at: Vector3, fat: number): Block[] {
    return this.within(this.shown, at, fat);
  }

  private within(among: readonly Block[], at: Vector3, fat: number): Block[] {
    return among.filter((b) => at.y > b.low - fat && this.near(b, at.x, at.z, fat) && side(b, at.x, at.z).gap < fat && at.y < Math.max(b.top, this.roofs?.at(b, at.x, at.z, fat) ?? 0) + fat);
  }

  /** 두 자리 사이가 눈으로 보기에도 트여 있나. */
  seen(from: Vector3, to: Vector3): boolean {
    return !this.shown.some((b) => this.screens(b, from, to));
  }

  /** 두 자리 사이를 눈으로 보기에 가린 덩어리들. */
  screening(from: Vector3, to: Vector3): Block[] {
    return this.shown.filter((b) => this.screens(b, from, to));
  }

  /** b가 두 자리 사이를 가렸나. 솟은 지붕에 가린 것도 막힌 것으로 친다. */
  private screens(b: Block, from: Vector3, to: Vector3): boolean {
    const long = from.distanceTo(to);
    if (!this.near(b, (from.x + to.x) / 2, (from.z + to.z) / 2, long / 2)) return false;
    if (cross(b, from, to, 0)) return true;
    const { roofs } = this;
    if (!roofs || Math.max(from.y, to.y) <= b.top) return false;
    const count = Math.ceil(long / GLANCE);
    const p = new Vector3();
    for (let i = 1; i < count; i++) {
      p.lerpVectors(from, to, i / count);
      if (p.y > b.top && side(b, p.x, p.z).gap < 0 && p.y < roofs.at(b, p.x, p.z, 0)) return true;
    }
    return false;
  }

  /** 굵기가 fat인 몸이 from에서 to로 갈 때 b가 막아서나. 벽에 기대선 이에게 갈 때 그 벽은 사이를 막은 것이 아니므로 가운데 줄이 닿는지만 본다. */
  private bars(b: Block, from: Vector3, to: Vector3, fat: number): boolean {
    const half = Math.hypot(to.x - from.x, to.z - from.z) / 2 + fat;
    if (!this.near(b, (from.x + to.x) / 2, (from.z + to.z) / 2, half)) return false;
    return cross(b, from, to, 0) !== null || (side(b, to.x, to.z).gap >= fat && cross(b, from, to, fat) !== null);
  }

  /** 두 자리 사이를 막아선 것 가운데 가장 높은 윗면. 막는 것이 없으면 0이다. hung이면 들보와 다리처럼 떠 있는 것만 본다. */
  hurdle(from: Vector3, to: Vector3, fat: number, hung = false): number {
    let high = 0;
    for (const b of this.solid) if (b.top > high && (!hung || b.low > 0) && this.bars(b, from, to, fat)) high = b.top;
    return high;
  }

  /** 구역 밖으로 나간 자리를 가장 가까운 끝으로 되돌린다. 나가려 했으면 true. */
  hold(at: Vector3): boolean {
    let least = Infinity;
    let bx = at.x;
    let bz = at.z;
    for (const r of this.rooms) {
      let x: number;
      let z: number;
      if (r.how === 'rect') {
        x = clamp(at.x, r.x0, r.x1);
        z = clamp(at.z, r.z0, r.z1);
      } else {
        const d = Math.hypot(at.x - r.x, at.z - r.z);
        const k = d > r.r ? r.r / d : 1;
        x = r.x + (at.x - r.x) * k;
        z = r.z + (at.z - r.z) * k;
      }
      const d = Math.hypot(at.x - x, at.z - z);
      if (d === 0) return false;
      if (d >= least) continue;
      least = d;
      bx = x;
      bz = z;
    }
    if (least === Infinity) return false;
    at.x = bx;
    at.z = bz;
    return true;
  }

  /** 두 자리를 곧게 이은 길이 구역 밖을 지나는가. */
  leaves(from: Vector3, to: Vector3): boolean {
    const count = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / GLANCE);
    const p = new Vector3();
    for (let i = 1; i < count; i++) if (this.hold(p.lerpVectors(from, to, i / count))) return true;
    return false;
  }

  /** 땅에서 from에서 to로 갈 때 먼저 향할 자리. 막혀 있으면 돌아가는 길을 찾고, 길이 없으면 곧장 간다. */
  detour(from: Vector3, to: Vector3, girth: number, out: Vector3): Vector3 {
    out.copy(to);
    const eye = from.clone().setY(from.y + STEP + 0.5);
    const goal = eye.clone();
    // 벽면에 딱 붙어 있으면 그 벽에는 닿지 않은 것으로 나온다. 구역의 끝을 넘는지도 함께 본다
    const seen = (x: number, z: number): boolean => this.strike(eye, goal.set(x, eye.y, z), girth * 0.9) === null && !this.leaves(eye, goal);
    goal.set(to.x, eye.y, to.z);
    if (this.solid.some((b) => this.bars(b, eye, goal, girth * 0.9)) || this.leaves(eye, goal)) this.routes(from.y, girth).next(from, to, seen, out);
    return out;
  }

  /** 높이 y에서 다닐 수 있는 길. 높이는 칸을 띄워 나눠서, 떠오르는 동안 내내 새로 만들지 않는다. 머리에 걸리는 들보만은 칸이 아니라 지금 높이로 센다. */
  private routes(y: number, girth: number): Routes {
    const foot = Math.max(y, 0);
    const level = Math.floor(foot / LEVEL) * LEVEL;
    const lids = this.solid.filter((b) => b.low > 0 && b.low < foot + HEAD).length;
    const key = `${girth}/${level}/${lids}`;
    let found = this.known.get(key);
    if (!found) {
      found = new Routes(this.solid.filter((b) => b.top > level + STEP && b.low < foot + HEAD), this.rooms, girth, (b, x, z) => side(b, x, z).gap);
      this.known.set(key, found);
    }
    return found;
  }

  private near(b: Block, x: number, z: number, more: number): boolean {
    // 모든 덩어리를 훑는 셈이라 느린 Math.hypot을 쓰지 않는다
    const r = Math.sqrt(b.w * b.w + (b.round ? 0 : b.d * b.d)) / 2 + more;
    return Math.abs(x - b.x) <= r && Math.abs(z - b.z) <= r;
  }
}
