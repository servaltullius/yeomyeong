// 시설을 짓는 데 두루 쓰는 재료와 부속. 발진장과 임무 전장이 함께 쓴다.
import { Vector3 } from 'three';
import { Sink, type BoxSpec, type Paint, type Vec3 } from '../geo/solid';

export const C = {
  concrete: { color: 0x77787a, metal: 0, rough: 0.82 },
  concreteDark: { color: 0x47494d, metal: 0, rough: 0.85 },
  steel: { color: 0x4d5259, metal: 0.65, rough: 0.5 },
  steelDark: { color: 0x25282d, metal: 0.6, rough: 0.58 },
  pipe: { color: 0x6d6f70, metal: 0.55, rough: 0.46 },
  rust: { color: 0x6b3a24, metal: 0.35, rough: 0.68 },
  dish: { color: 0xa9abab, metal: 0.15, rough: 0.52 },
  yellow: { color: 0xa87416, metal: 0.2, rough: 0.55 },
  red: { color: 0x7c2417, metal: 0.2, rough: 0.58 },
  blue: { color: 0x213d5a, metal: 0.2, rough: 0.58 },
  green: { color: 0x2c4a40, metal: 0.2, rough: 0.58 },
  black: { color: 0x101114, metal: 0.4, rough: 0.6 },
  glass: { color: 0x0c1118, metal: 0.6, rough: 0.14 },
  lamp: { color: 0xffd2a0, metal: 0, rough: 0.4, glow: 11 },
  flood: { color: 0xcfe6ff, metal: 0, rough: 0.4, glow: 14 },
  window: { color: 0xffb566, metal: 0, rough: 0.3, glow: 2.2 },
  windowCold: { color: 0x9ccbff, metal: 0, rough: 0.3, glow: 1.6 },
  beacon: { color: 0xff3018, metal: 0, rough: 0.4, glow: 16 },
} as const satisfies Record<string, Paint>;

export const DEG = Math.PI / 180;
export type Random = () => number;

/** 한 자리에 세우는 구조물. 자리와 방향을 정해 두고 그 안의 좌표로 그린다. */
export class Site {
  private readonly cos: number;
  private readonly sin: number;

  constructor(readonly s: Sink, private readonly x: number, private readonly z: number, private readonly yaw: number) {
    this.cos = Math.cos(yaw * DEG);
    this.sin = Math.sin(yaw * DEG);
  }

  at([x, y, z]: Vec3): Vec3 {
    return [this.x + x * this.cos + z * this.sin, y, this.z - x * this.sin + z * this.cos];
  }

  turn(rot: Vec3 = [0, 0, 0]): Vec3 {
    return [rot[0], rot[1] + this.yaw, rot[2]];
  }

  box(size: Vec3, at: Vec3, paint: Paint, more: Partial<BoxSpec> = {}): this {
    this.s.box({ bevel: 0.08, ...more, size, paint, at: this.at(at), rot: this.turn(more.rot) });
    return this;
  }

  drum(radius: number, height: number, at: Vec3, paint: Paint, rot?: Vec3, seg = 20): this {
    this.s.drum({ radius, height, at: this.at(at), rot: this.turn(rot), seg, bevel: Math.min(radius * 0.12, 0.25), paint });
    return this;
  }

  pipe(radius: number, path: readonly Vec3[], paint: Paint, steps = 12, rib = 0): this {
    this.s.tube({ path: path.map((p) => this.at(p)), radius, steps, seg: 10, rib, paint });
    return this;
  }

  /** 두 점을 잇는 각재. */
  beam(a: Vec3, b: Vec3, w: number, paint: Paint, bevel = 0): this {
    const va = new Vector3(...this.at(a));
    const vb = new Vector3(...this.at(b));
    const dir = vb.clone().sub(va);
    const len = dir.length();
    dir.divideScalar(len);
    const mid = va.add(vb).multiplyScalar(0.5);
    this.s.box({ size: [w, len, w], at: [mid.x, mid.y, mid.z], rot: [Math.acos(dir.y) / DEG, Math.atan2(dir.x, dir.z) / DEG, 0], bevel, paint });
    return this;
  }

  /** 난간. 사람 키를 알려 주는 가장 작은 눈금이다. */
  rail(a: Vec3, b: Vec3, step = 2.4): this {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
    const mix = (t: number, up: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + up, a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i <= n; i++) this.beam(mix(i / n, 0), mix(i / n, 1.1), 0.09, C.yellow);
    this.beam(mix(0, 1.1), mix(1, 1.1), 0.09, C.yellow);
    this.beam(mix(0, 0.55), mix(1, 0.55), 0.06, C.yellow);
    return this;
  }

  /** 네 모서리를 잇는 격자 기둥. */
  lattice(from: Vec3, to: Vec3, w0: number, w1: number, cells: number, w: number, paint: Paint): this {
    const corner = (k: number, t: number): Vec3 => {
      const r = (w0 + (w1 - w0) * t) / 2;
      return [from[0] + (to[0] - from[0]) * t + (k === 0 || k === 3 ? -r : r), from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t + (k < 2 ? -r : r)];
    };
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      this.beam(corner(k, 0), corner(k, 1), w, paint);
      for (let i = 0; i < cells; i++) {
        const [t0, t1] = [i / cells, (i + 1) / cells];
        this.beam(corner(i % 2 ? k : n, t0), corner(i % 2 ? n : k, t1), w * 0.55, paint);
        this.beam(corner(k, t1), corner(n, t1), w * 0.6, paint);
      }
    }
    return this;
  }
}

/** 배관과 저장조가 얽힌 동력 시설. */
export function plant(s: Sink, x: number, z: number, yaw: number, w: number, h: number, d: number, rnd: Random): void {
  const site = new Site(s, x, z, yaw);
  site.box([w, h, d], [0, h / 2, 0], rnd() < 0.5 ? C.concrete : C.concreteDark, { bevel: 0.25 });
  const bays = Math.max(2, Math.round(w / 6));
  for (const f of [-1, 1]) {
    for (let i = 0; i <= bays; i++) site.box([1, h, 1.2], [-w / 2 + (w * i) / bays, h / 2, (f * d) / 2], C.concrete, { bevel: 0.08 });
    for (let i = 0; i < bays; i++) {
      const cx = -w / 2 + (w * (i + 0.5)) / bays;
      const pick = rnd();
      if (pick < 0.4) site.box([(w / bays) * 0.66, h * 0.36, 0.7], [cx, h * 0.7, (f * d) / 2], C.steel, { bevel: 0.06, faces: [{ dir: [0, 0, f], inset: 0.2, depth: 0.2, paint: C.black, slats: 9 }] });
      else for (let y = 3; y < h - 1; y += 3) if (rnd() < 0.7) site.box([1.7, 0.8, 0.2], [cx + (rnd() - 0.5), y, (f * d) / 2 + f * 0.05], rnd() < 0.26 ? C.window : rnd() < 0.2 ? C.windowCold : C.glass, { bevel: 0.02 });
    }
    site.pipe(0.6, [[-w / 2 - 3, h * 0.42, (f * d) / 2 + f * 1.6], [w / 2 + 3, h * 0.42, (f * d) / 2 + f * 1.6]], C.pipe, 2);
    site.pipe(0.35, [[-w / 2 - 3, h * 0.5, (f * d) / 2 + f * 1.5], [w / 2 + 3, h * 0.5, (f * d) / 2 + f * 1.5]], C.rust, 2);
  }
  site.box([w + 0.8, 0.7, d + 0.8], [0, h, 0], C.steelDark, { bevel: 0.1 });
  for (const k of [-1, 1]) site.rail([-w / 2, h + 0.35, (k * d) / 2], [w / 2, h + 0.35, (k * d) / 2], 2.8);
  // 지붕 위: 저장조, 굴뚝, 냉각기
  for (let i = 0; i < 3; i++) {
    const r = 2 + rnd() * 2.4;
    const th = 5 + rnd() * 9;
    const [tx, tz] = [(rnd() - 0.5) * w * 0.75, (rnd() - 0.5) * d * 0.5];
    site.drum(r, th, [tx, h + th / 2, tz], rnd() < 0.3 ? C.rust : C.pipe, undefined, 26);
    for (const t of [0.25, 0.75]) s.lathe({ at: site.at([tx, h + th * t, tz]), seg: 26, paint: C.steelDark, profile: [[r, 0], [r + 0.16, 0.05], [r + 0.16, 0.45], [r, 0.5]] });
    site.pipe(0.4, [[tx, h + th, tz], [tx + r, h + th + 2, tz], [tx + r * 2, h + th * 0.6, tz], [tx + r * 2, h, tz]], C.pipe, 16);
  }
  for (let i = 0; i < 4; i++) site.box([2.4 + rnd() * 4, 2 + rnd() * 3, 2.4 + rnd() * 3], [(rnd() - 0.5) * w * 0.85, h + 1.6, (rnd() - 0.5) * d * 0.8], C.steel, { bevel: 0.1, faces: [{ dir: [0, 0, -1], inset: 0.3, depth: 0.2, paint: C.black, slats: 5 }] });
  const sh = h * 1.2 + 14 + rnd() * 22;
  const sx = (rnd() < 0.5 ? -1 : 1) * w * 0.38;
  s.lathe({ at: site.at([sx, h, 0]), seg: 22, paint: C.concrete, paints: { 2: C.red, 4: C.red }, profile: [[2.4, 0], [1.9, sh * 0.72], [1.95, sh * 0.72], [1.9, sh * 0.8], [1.9, sh * 0.88], [1.85, sh], [1.5, sh], [1.5, sh * 0.9]] });
  site.box([0.6, 0.6, 0.6], [sx + 2, h + sh, 0], C.beacon, { bevel: 0.05 });
}

/** 화물 컨테이너. 길이가 z를 향한다. */
export function container(s: Sink, at: Vec3, yaw: number, paint: Paint): void {
  const ribs = { inset: 0.14, depth: 0.08, paint, slats: 34, slatsVertical: true } as const;
  s.box({ size: [2.44, 2.6, 12.2], at: [at[0], at[1] + 1.3, at[2]], rot: [0, yaw, 0], bevel: 0.06, paint, faces: [{ ...ribs, dir: [1, 0, 0] }, { ...ribs, dir: [-1, 0, 0] }, { dir: [0, 0, 1], inset: 0.12, depth: 0.06, paint, slats: 2, slatsVertical: true }] });
}

export function truck(s: Sink, x: number, z: number, yaw: number, paint: Paint): void {
  const site = new Site(s, x, z, yaw);
  site.box([2.2, 0.3, 7], [0, 0.8, 0], C.black, { bevel: 0.05 });
  site.box([2.3, 2.3, 4.9], [0, 2.1, -1], C.concrete, { bevel: 0.06 });
  site.box([2.2, 1.9, 1.7], [0, 1.85, 2.5], paint, { top: [0.92, 0.7], shift: [0, -0.2] });
  site.box([1.9, 0.7, 0.1], [0, 2.25, 3.12], C.glass, { rot: [-16, 0, 0], bevel: 0.02 });
  for (const wx of [-1, 1]) for (const wz of [-2.6, -1.4, 2.4]) site.drum(0.5, 0.32, [wx, 0.5, wz], C.black, [0, 0, 90], 14);
  for (const lx of [-0.8, 0.8]) site.box([0.3, 0.18, 0.06], [lx, 1.2, 3.36], C.lamp, { bevel: 0 });
}

/** 처진 전선. */
export function cable(s: Sink, a: Vec3, b: Vec3, sag: number, r = 0.22): void {
  const path = Array.from({ length: 7 }, (_, i): Vec3 => {
    const t = i / 6;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
  s.tube({ path, radius: r, steps: 24, seg: 5, paint: C.black });
}
