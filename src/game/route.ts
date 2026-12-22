// 땅에서 막힌 곳을 돌아가는 길. 싸움터를 칸으로 나누고, 갈 곳에서 거꾸로 퍼뜨린 거리를 따라 내려간다.
import type { Vector3 } from 'three';
import type { Block, Room } from './terrain';

/** 칸 하나의 너비. 가장 좁은 길(고가도로 다리와 건물 사이)보다 좁다. */
const CELL = 3;
/** 몸의 굵기에 더 두는 틈. 모서리를 스치면 걸린다. */
const SPARE = 0.7;
/** 갈 곳이 건물 속이나 지붕이면 이만큼 떨어진 칸까지 땅을 찾는다. */
const NEAREST = 14;
/** 길을 따라 이만큼 앞을 먼저 보고, 막혔으면 가까운 곳을 본다. 멀리 볼수록 길이 곧다. */
const AHEAD = [28, 18, 11, 6, 3, 1] as const;
/** 함께 기억해 둘 목적지의 수. 굵기가 다른 몸들이 번갈아 묻는다. */
const KEEP = 6;
const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]] as const;

/** 점에서 덩어리의 옆면까지의 거리. */
type Gap = (b: Block, x: number, z: number) => number;

interface Field {
  readonly goal: number;
  readonly far: Float32Array;
  /** 아직 퍼뜨리지 않은 칸들. 묻는 곳에 닿으면 멈춰 두고, 더 먼 곳을 물으면 이어서 퍼뜨린다. */
  edge: number[];
}

/** 굵기와 높이가 같은 몸이 다닐 수 있는 칸들. */
export class Routes {
  private readonly x0: number;
  private readonly z0: number;
  private readonly nx: number;
  private readonly nz: number;
  private readonly free: Uint8Array;
  /** 칸마다 갈 수 있는 옆 칸. STEPS의 차례대로 한 비트씩이다. */
  private readonly ways: Uint8Array;
  private readonly offs: readonly number[];
  private readonly fields: Field[] = [];

  /** blocks는 이 몸을 막는 것만 담는다. */
  constructor(blocks: readonly Block[], rooms: readonly Room[], girth: number, gap: Gap) {
    const ends = rooms.map((r) => (r.how === 'rect' ? r : { x0: r.x - r.r, x1: r.x + r.r, z0: r.z - r.r, z1: r.z + r.r }));
    this.x0 = Math.min(...ends.map((e) => e.x0));
    this.z0 = Math.min(...ends.map((e) => e.z0));
    this.nx = Math.ceil((Math.max(...ends.map((e) => e.x1)) - this.x0) / CELL);
    this.nz = Math.ceil((Math.max(...ends.map((e) => e.z1)) - this.z0) / CELL);
    this.free = new Uint8Array(this.nx * this.nz);
    const inside = (x: number, z: number): boolean => rooms.some((r) => (r.how === 'rect' ? x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 : Math.hypot(x - r.x, z - r.z) <= r.r));
    for (let i = 0; i < this.free.length; i++) this.free[i] = inside(...this.center(i)) ? 1 : 0;
    const room = girth + SPARE;
    for (const b of blocks) {
      const r = Math.hypot(b.w, b.round ? 0 : b.d) / 2 + room;
      for (let cz = Math.max(0, this.row(b.z - r)); cz <= Math.min(this.nz - 1, this.row(b.z + r)); cz++) {
        for (let cx = Math.max(0, this.column(b.x - r)); cx <= Math.min(this.nx - 1, this.column(b.x + r)); cx++) {
          const i = cz * this.nx + cx;
          if (this.free[i] && gap(b, ...this.center(i)) < room) this.free[i] = 0;
        }
      }
    }
    this.offs = STEPS.map(([dx, dz]) => dx + dz * this.nx);
    this.ways = this.free.map((free, i) => (free ? STEPS.reduce((bits, [dx, dz], k) => bits | (this.open(i, dx, dz) ? 1 << k : 0), 0) : 0));
  }

  /** from에서 to로 가는 길에서 다음에 향할 자리를 out에 적는다. seen은 그 자리까지 곧장 갈 수 있는지 답한다. 길이 없으면 false다. */
  next(from: Vector3, to: Vector3, seen: (x: number, z: number) => boolean, out: Vector3): boolean {
    const goal = this.nearest(to.x, to.z);
    const start = this.nearest(from.x, from.z);
    if (goal < 0 || start < 0) return false;
    const far = this.field(goal, start);
    if (far[start] === Infinity) return false;
    const path = [start];
    for (let i = start; i !== goal && path.length <= AHEAD[0]; path.push(i)) i = this.down(i, far);
    for (const n of AHEAD) {
      const i = path[Math.min(n, path.length - 1)]!;
      const [x, z] = this.center(i);
      if (n > 1 && !seen(x, z)) continue;
      out.set(x, to.y, z);
      return true;
    }
    return false;
  }

  private column(x: number): number {
    return Math.floor((x - this.x0) / CELL);
  }

  private row(z: number): number {
    return Math.floor((z - this.z0) / CELL);
  }

  private center(i: number): [number, number] {
    return [this.x0 + ((i % this.nx) + 0.5) * CELL, this.z0 + (Math.floor(i / this.nx) + 0.5) * CELL];
  }

  /** 가장 가까운 빈 칸. 없으면 -1이다. */
  private nearest(x: number, z: number): number {
    const [cx, cz] = [this.column(x), this.row(z)];
    let found = -1;
    let least = Infinity;
    for (let r = 0; r <= NEAREST && r * CELL < least + CELL; r++) {
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx += Math.abs(dz) === r ? 1 : Math.max(r * 2, 1)) {
        const [px, pz] = [cx + dx, cz + dz];
        if (px < 0 || pz < 0 || px >= this.nx || pz >= this.nz || !this.free[pz * this.nx + px]) continue;
        const [mx, mz] = this.center(pz * this.nx + px);
        const d = Math.hypot(mx - x, mz - z);
        if (d >= least) continue;
        least = d;
        found = pz * this.nx + px;
      }
    }
    return found;
  }

  /** 옆 칸으로 갈 수 있나. 비스듬히 갈 때는 양옆 칸도 비어 있어야 한다. */
  private open(i: number, dx: number, dz: number): boolean {
    const cx = (i % this.nx) + dx;
    const cz = Math.floor(i / this.nx) + dz;
    if (cx < 0 || cz < 0 || cx >= this.nx || cz >= this.nz) return false;
    return this.free[cz * this.nx + cx]! + this.free[i + dx]! + this.free[i + dz * this.nx]! === 3;
  }

  private down(i: number, far: Float32Array): number {
    let best = i;
    let least = far[i]!;
    for (let k = 0; k < STEPS.length; k++) {
      if (!(this.ways[i]! & (1 << k))) continue;
      const j = i + this.offs[k]!;
      if (far[j]! >= least) continue;
      least = far[j]!;
      best = j;
    }
    return best;
  }

  /** goal까지의 거리. start까지의 값이 정해질 만큼만 셈한다. */
  private field(goal: number, start: number): Float32Array {
    const known = this.fields.findIndex((f) => f.goal === goal);
    let f: Field;
    if (known >= 0) f = this.fields.splice(known, 1)[0]!;
    else {
      f = { goal, far: this.fields.length < KEEP ? new Float32Array(this.free.length) : this.fields.pop()!.far, edge: [goal] };
      f.far.fill(Infinity);
      f.far[goal] = 0;
    }
    this.fields.unshift(f);
    const { far } = f;
    const { ways, offs } = this;
    // 물결의 가장 앞선 칸보다 가까우면 더 줄어들지 않는다
    let front = f.edge.reduce((least, i) => Math.min(least, far[i]!), Infinity);
    while (f.edge.length > 0 && far[start]! >= front) {
      const grown: number[] = [];
      front = Infinity;
      for (const i of f.edge) {
        const bits = ways[i]!;
        const here = far[i]!;
        for (let k = 0; k < 8; k++) {
          if (!(bits & (1 << k))) continue;
          const j = i + offs[k]!;
          const cost = here + STEPS[k]![2];
          if (cost >= far[j]! - 1e-3) continue;
          far[j] = cost;
          grown.push(j);
          if (cost < front) front = cost;
        }
      }
      f.edge = grown;
    }
    return far;
  }
}
