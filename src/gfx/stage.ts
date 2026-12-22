import { BoxGeometry, InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, type Material } from 'three';
import { rng } from '../core/math';
import { Sink, type BoxSpec, type Paint, type Vec3 } from '../geo/solid';
import { NOISE_GLSL } from './world';

const C = {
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

const DEG = Math.PI / 180;
type Random = () => number;

/** 한 자리에 세우는 구조물. 자리와 방향을 정해 두고 그 안의 좌표로 그린다. */
class Site {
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

/** 접시 안테나. tilt가 클수록 지평선을 본다. */
function dish(s: Sink, x: number, z: number, r: number, yaw: number, tilt: number, base = r * 1.15): void {
  const site = new Site(s, x, z, yaw);
  site.box([r * 1.2, base * 0.6, r * 1.2], [0, base * 0.3, 0], C.concrete, { top: [0.72, 0.72], bevel: 0.3, faces: [{ dir: [0, 0, 1], inset: r * 0.12, depth: r * 0.05, paint: C.concreteDark, slats: 8 }] });
  site.drum(r * 0.36, base * 0.45, [0, base * 0.78, 0], C.steel, undefined, 28);
  for (const k of [-1, 1]) site.box([r * 0.12, r * 0.7, r * 0.5], [k * r * 0.34, base * 1.05, -r * 0.05], C.steelDark, { top: [1, 0.5], bevel: 0.15 });
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt * DEG);
  const p = (px: number, py: number, pz: number): Vec3 => {
    const w = new Vector3(px, py, pz).applyQuaternion(q);
    return [w.x, w.y + base * 1.12, w.z];
  };
  const curve = (t: number): number => r * 0.32 * t * t + r * 0.18;
  const profile = Array.from({ length: 13 }, (_, i) => [(r * i) / 12, curve(i / 12)] as const);
  const spot = { at: site.at(p(0, 0, 0)), rot: site.turn([tilt, 0, 0]), seg: 60 };
  s.lathe({ ...spot, paint: C.dish, profile: [...profile].reverse() });
  s.lathe({ ...spot, paint: C.steel, profile: [...profile.map(([a, b]) => [a, b - 0.4] as const), [r, r * 0.5]] });
  const n = 20;
  const on = (a: number, t: number, off: number): Vec3 => p(Math.sin(a) * r * t, curve(t) - off, Math.cos(a) * r * t);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = ((i + 1) / n) * Math.PI * 2;
    site.beam(on(a, 0.16, r * 0.12), on(a, 0.97, 0.5), r * 0.012, C.steel);
    site.beam(on(a, 0.16, r * 0.12), on(a, 0.55, 0.5), r * 0.01, C.steel);
    for (const t of [0.55, 0.97]) site.beam(on(a, t, 0.6), on(b, t, 0.6), r * 0.01, C.steel);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    site.beam(on(a, 0.8, -0.1), p(0, r * 1.02, 0), r * 0.011, C.steel);
  }
  s.drum({ radius: r * 0.085, height: r * 0.2, at: site.at(p(0, r * 1.02, 0)), rot: site.turn([tilt, 0, 0]), bevel: 0.1, seg: 18, paint: C.black });
  site.box([0.7, 0.7, 0.7], p(0, r * 1.16, 0), C.beacon, { bevel: 0.05 });
}

/** 중계탑. 다리 사이로 사람과 차가 지나다닐 만큼 크다. */
function pylon(s: Sink, x: number, z: number, yaw: number, h: number, base: number, rnd: Random): void {
  const site = new Site(s, x, z, yaw);
  const knee = 0.62;
  const width = (t: number): number => base * (1 - (1 - 0.3) * Math.min(t / knee, 1));
  const corner = (k: number, t: number): Vec3 => {
    const r = width(t) / 2;
    return [k === 0 || k === 3 ? -r : r, h * t, k < 2 ? -r : r];
  };
  for (let k = 0; k < 4; k++) {
    const [fx, , fz] = corner(k, 0);
    site.box([base * 0.2, 6, base * 0.2], [fx, 3, fz], C.concrete, { top: [0.7, 0.7], bevel: 0.25 });
    site.beam(corner(k, 0), corner(k, knee), base * 0.06, C.steel, 0.2);
  }
  const levels = [0.13, 0.26, 0.39, 0.51, knee];
  levels.forEach((t, i) => {
    const below = i === 0 ? 0.02 : levels[i - 1]!;
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      site.beam(corner(k, t), corner(n, t), base * 0.035, C.steel);
      site.beam(corner(k, below), corner(n, t), base * 0.02, C.steelDark);
      site.beam(corner(n, below), corner(k, t), base * 0.02, C.steelDark);
    }
    const w = width(t) + 5;
    site.box([w, 0.9, w], [0, h * t, 0], C.steelDark, { bevel: 0.12 });
    const r = w / 2;
    for (const k of [-1, 1]) {
      site.rail([-r, h * t + 0.45, k * r], [r, h * t + 0.45, k * r], 3.4);
      site.rail([k * r, h * t + 0.45, -r], [k * r, h * t + 0.45, r], 3.4);
    }
    // 층마다 얹힌 기계실
    for (let j = 0; j < 4; j++) {
      const mw = 3.5 + rnd() * width(t) * 0.22;
      const mh = 4 + rnd() * h * 0.05;
      const mx = (rnd() - 0.5) * width(t) * 0.8;
      const mz = (rnd() - 0.5) * width(t) * 0.8;
      site.box([mw, mh, mw * (0.7 + rnd() * 0.6)], [mx, h * t + mh / 2, mz], rnd() < 0.3 ? C.rust : C.steel, { bevel: 0.15, faces: [{ dir: [0, 0, -1], inset: 0.5, depth: 0.25, paint: C.black, slats: 6 }, { dir: [1, 0, 0], inset: 0.5, depth: 0.2, paint: C.steelDark, slats: 4 }] });
      if (rnd() < 0.6) site.box([mw * 0.6, 0.6, 0.2], [mx, h * t + mh * 0.75, mz - mw * 0.72], rnd() < 0.5 ? C.window : C.windowCold, { bevel: 0.03 });
    }
  });
  // 가운데 굴대와 배관
  const core = base * 0.17;
  site.box([core, h * knee, core], [0, (h * knee) / 2, 0], C.concreteDark, { bevel: 0.4 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = core * 0.86;
    site.pipe(0.45 + rnd() * 0.5, [[Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * r, h * knee * (0.6 + rnd() * 0.4), Math.cos(a) * r]], rnd() < 0.3 ? C.rust : C.pipe, 2);
  }
  // 위쪽 안테나 기둥
  site.lattice([0, h * knee, 0], [0, h * 0.95, 0], base * 0.24, base * 0.08, 9, base * 0.018, C.steel);
  for (const t of [0.7, 0.8, 0.88]) {
    const r = base * (0.3 - (t - 0.7) * 0.7);
    s.lathe({ at: site.at([0, h * t, 0]), rot: site.turn(), seg: 24, paint: C.steelDark, profile: [[r * 0.8, 0], [r, 0], [r, 0.7], [r * 0.8, 0.7]] });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      site.box([1.3, h * 0.055, 0.6], [Math.sin(a) * r, h * (t + 0.02), Math.cos(a) * r], C.dish, { rot: [0, a / DEG, 0], bevel: 0.1 });
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = rnd() * 360;
    const t = 0.2 + rnd() * 0.45;
    const r = width(t) * 0.5 + 1.6;
    const [dx, dz] = [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];
    site.drum(2.4 + rnd() * 2.4, 1.4, [dx, h * t + 4, dz], C.dish, [84, a, 0], 24);
  }
  site.beam([0, h * 0.95, 0], [0, h * 1.08, 0], 0.5, C.steel);
  site.box([1.2, 1.2, 1.2], [0, h * 1.085, 0], C.beacon, { bevel: 0.1 });
  for (let k = 0; k < 4; k++) for (const t of [0.26, 0.51]) {
    const [cx, cy, cz] = corner(k, t);
    site.box([0.8, 0.8, 0.8], [cx * 1.12, cy + 1.4, cz * 1.12], C.beacon, { bevel: 0.08 });
  }
}

/** 발진장 위를 가로지르는 문형 기중기. 기체를 옮기던 갈고리가 매달려 있다. */
function gantry(s: Sink, x: number, z: number, yaw: number, span: number, h: number): void {
  const site = new Site(s, x, z, yaw);
  for (const k of [-1, 1]) {
    const lx = (k * span) / 2;
    for (const f of [-1, 1]) {
      site.lattice([lx, 3, f * 11], [lx - k * 2, h, f * 3.4], 4.4, 3, 9, 0.6, C.yellow);
      site.box([5.6, 3, 7.5], [lx, 1.5, f * 11], C.steelDark, { bevel: 0.2, faces: [{ dir: [k, 0, 0], inset: 0.4, depth: 0.2, paint: C.black, slats: 3 }] });
      for (const w of [-2.3, 2.3]) site.drum(1.1, 1.2, [lx, 1.1, f * 11 + w], C.steel, [0, 0, 90], 18);
    }
    site.beam([lx, h * 0.36, -8.5], [lx, h * 0.36, 8.5], 1.4, C.yellow);
    site.beam([lx, h * 0.68, -5.8], [lx, h * 0.68, 5.8], 1.2, C.yellow);
  }
  for (const f of [-1, 1]) {
    // 위아래 현재와 사이의 빗살
    const zf = f * 4;
    const reach = span / 2 + 16;
    for (const y of [h, h + 7]) site.beam([-reach, y, zf], [reach, y, zf], 1.1, C.yellow, 0.08);
    const n = 20;
    for (let i = 0; i < n; i++) {
      const [a, b] = [-reach + (2 * reach * i) / n, -reach + (2 * reach * (i + 1)) / n];
      site.beam([i % 2 ? a : b, h, zf], [i % 2 ? b : a, h + 7, zf], 0.55, C.yellow);
      site.beam([b, h, zf], [b, h + 7, zf], 0.4, C.yellow);
      if (f > 0) site.beam([b, h, -4], [b, h, 4], 0.4, C.steelDark);
    }
    site.rail([-reach, h + 7.5, zf], [reach, h + 7.5, zf], 3.6);
  }
  // 옮김 장치와 갈고리
  const tx = span * 0.17;
  site.box([13, 4.2, 11], [tx, h + 9.4, 0], C.steel, { bevel: 0.2, faces: [{ dir: [0, 0, -1], inset: 0.6, depth: 0.3, paint: C.black, slats: 5 }] });
  site.drum(1.9, 9, [tx - 2, h + 12.4, 0], C.rust, [90, 0, 0], 24);
  site.box([5, 4, 5], [tx - 13, h - 2.2, -2], C.steelDark, { bevel: 0.2 });
  site.box([4.2, 1.5, 0.2], [tx - 13, h - 1.6, -4.55], C.window, { bevel: 0.03 });
  for (const [cx, cz] of [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]] as const) site.beam([tx + cx, h * 0.62, cz], [tx + cx, h + 7.5, cz], 0.2, C.black);
  site.box([5.4, 3.4, 4.2], [tx, h * 0.6, 0], C.yellow, { top: [0.8, 0.8], bevel: 0.25, faces: [{ dir: [0, 0, -1], inset: 0.5, depth: 0.25, paint: C.black }] });
  s.lathe({ at: site.at([tx, h * 0.6 - 4.6, 0]), rot: site.turn([90, 90, 0]), seg: 20, paint: C.steelDark, profile: [[1.5, -0.5], [2.6, -0.5], [2.6, 0.5], [1.5, 0.5], [1.5, -0.5]] });
  for (const k of [-1, 1]) site.box([1.6, 0.8, 0.5], [k * span * 0.28, h - 1, -4.4], C.flood, { rot: [35, 0, 0], bevel: 0.05 });
}

/** 발진장을 두른 방폭벽. */
function blastWall(s: Sink, x: number, z: number, yaw: number, len: number, h: number, rnd: Random): void {
  const site = new Site(s, x, z, yaw);
  site.box([len, h, 5], [0, h / 2, 0], C.concrete, { top: [1, 0.62], shift: [0, 0.7], bevel: 0.2 });
  const n = Math.round(len / 9);
  for (let i = 0; i <= n; i++) site.box([1.5, h * 0.96, 3], [-len / 2 + (len * i) / n, h * 0.48, -3], C.concrete, { top: [0.8, 0.3], shift: [0, 1], bevel: 0.12 });
  site.box([len + 1, 0.9, 5.2], [0, h + 0.4, 0.4], C.concreteDark, { bevel: 0.12 });
  site.rail([-len / 2, h + 0.85, -1.8], [len / 2, h + 0.85, -1.8], 2.8);
  [[1.1, 0.55], [2.5, 0.42], [3.5, 0.3]].forEach(([y, r], i) => site.pipe(r!, [[-len / 2, y!, -4.9], [len / 2, y!, -4.9]], i === 1 ? C.rust : C.pipe, 2));
  for (let i = 0; i < n; i++) {
    const cx = -len / 2 + (len * (i + 0.5)) / n;
    const pick = rnd();
    if (pick < 0.25) {
      // 사람 크기의 문과 계단참
      site.box([1.3, 2.3, 0.3], [cx, 5.6, -2.6], C.steelDark, { bevel: 0.04 });
      site.box([0.5, 0.18, 0.3], [cx, 7.1, -2.75], C.lamp, { bevel: 0.03 });
      site.box([3.4, 0.2, 2.2], [cx, 4.4, -3.6], C.steel, { bevel: 0.03 });
      site.rail([cx - 1.7, 4.5, -4.6], [cx + 1.7, 4.5, -4.6], 1.7);
      site.beam([cx + 1.7, 4.4, -4], [cx + 6, 0, -4], 0.3, C.steel);
    } else if (pick < 0.55) {
      site.box([4.6, 3.2, 1.6], [cx, h * 0.62, -2.6], C.steel, { bevel: 0.12, faces: [{ dir: [0, 0, -1], inset: 0.35, depth: 0.25, paint: C.black, slats: 6 }] });
    } else if (pick < 0.75) {
      site.pipe(0.5, [[cx, 0.5, -4.4], [cx, h * 0.55, -4], [cx, h * 0.8, -2.6], [cx, h + 0.4, -2.2]], C.pipe, 14);
    }
    if (i % 2 === 0) site.box([1.8, 0.7, 0.5], [cx, h - 1, -2.3], C.flood, { rot: [40, 0, 0], bevel: 0.05 });
  }
}

/** 배관과 저장조가 얽힌 동력 시설. */
function plant(s: Sink, x: number, z: number, yaw: number, w: number, h: number, d: number, rnd: Random): void {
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

function container(s: Sink, at: Vec3, yaw: number, paint: Paint): void {
  const ribs = { inset: 0.14, depth: 0.08, paint, slats: 34, slatsVertical: true } as const;
  s.box({ size: [2.44, 2.6, 12.2], at: [at[0], at[1] + 1.3, at[2]], rot: [0, yaw, 0], bevel: 0.06, paint, faces: [{ ...ribs, dir: [1, 0, 0] }, { ...ribs, dir: [-1, 0, 0] }, { dir: [0, 0, 1], inset: 0.12, depth: 0.06, paint, slats: 2, slatsVertical: true }] });
}

function truck(s: Sink, x: number, z: number, yaw: number, paint: Paint): void {
  const site = new Site(s, x, z, yaw);
  site.box([2.2, 0.3, 7], [0, 0.8, 0], C.black, { bevel: 0.05 });
  site.box([2.3, 2.3, 4.9], [0, 2.1, -1], C.concrete, { bevel: 0.06 });
  site.box([2.2, 1.9, 1.7], [0, 1.85, 2.5], paint, { top: [0.92, 0.7], shift: [0, -0.2] });
  site.box([1.9, 0.7, 0.1], [0, 2.25, 3.12], C.glass, { rot: [-16, 0, 0], bevel: 0.02 });
  for (const wx of [-1, 1]) for (const wz of [-2.6, -1.4, 2.4]) site.drum(0.5, 0.32, [wx, 0.5, wz], C.black, [0, 0, 90], 14);
  for (const lx of [-0.8, 0.8]) site.box([0.3, 0.18, 0.06], [lx, 1.2, 3.36], C.lamp, { bevel: 0 });
}

function floodMast(s: Sink, x: number, z: number): void {
  const site = new Site(s, x, z, Math.atan2(-x, -z) / DEG);
  site.box([2.6, 1, 2.6], [0, 0.5, 0], C.concrete, { bevel: 0.1 });
  site.lattice([0, 1, 0], [0, 24, 0], 1.5, 0.9, 12, 0.16, C.steel);
  site.box([5.4, 0.3, 1.6], [0, 24.1, 0], C.steelDark, { bevel: 0.05 });
  for (let i = 0; i < 4; i++) for (const y of [24.9, 26]) site.box([1, 0.8, 0.3], [-1.95 + i * 1.3, y, 0.6], C.flood, { rot: [-24, 0, 0], bevel: 0.04 });
}

/** 끊어진 고리 안테나. 대륙의 신호를 잇던 것이고, 이 이야기의 이유다. */
function brokenRing(s: Sink, x: number, z: number, yaw: number, r: number, lift: number): void {
  const site = new Site(s, x, z, yaw);
  const n = 64;
  const on = (deg: number, rr: number, zz = 0): Vec3 => [Math.cos(deg * DEG) * rr, lift + Math.sin(deg * DEG) * rr, zz];
  const arc = (2 * Math.PI * r) / n;
  for (let i = 0; i < n; i++) {
    const deg = ((i + 0.5) / n) * 360;
    if (deg > 34 && deg < 71) continue;
    if (on(deg, r)[1] < -30) continue;
    const spin: Vec3 = [0, 0, deg];
    site.box([r * 0.085, arc * 0.93, r * 0.12], on(deg, r), C.concreteDark, { rot: spin, bevel: 0.8, faces: [{ dir: [0, 0, -1], inset: 2.4, depth: 1.6, paint: C.steelDark, slats: 5 }] });
    site.box([r * 0.03, arc * 0.7, r * 0.15], on(deg, r * 0.945), C.steel, { rot: spin, bevel: 0.4 });
    site.box([r * 0.05, arc * 0.24, r * 0.16], on(deg + 180 / n, r * 1.02), C.steel, { rot: [0, 0, deg + 180 / n], bevel: 0.5 });
    if (i % 2 === 0) site.box([1.6, arc * 0.4, 0.8], on(deg, r * 0.985, -r * 0.062), i % 6 === 0 ? C.beacon : C.windowCold, { rot: spin, bevel: 0.1 });
  }
  // 부러진 끝에서 늘어진 골재와 전선
  for (const [deg, k] of [[34, 1], [71, -1]] as const) {
    for (let i = 0; i < 7; i++) {
      const rr = r * (0.965 + i * 0.012);
      site.beam(on(deg - k, rr, (i % 3) * 8 - 8), on(deg + k * (2.5 + (i % 4) * 1.4), rr - i * 1.5, (i % 3) * 8 - 8), 1.2, C.steelDark);
    }
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = on(deg + k * 1.5, r * (0.97 + i * 0.02));
      site.pipe(0.7, [[ax, ay, i * 5 - 8], [ax + k * 3, ay - 24 - i * 9, i * 5 - 8], [ax - k * 2, ay - 52 - i * 16, i * 5 - 6]], C.black, 10);
    }
  }
  // 받침 기둥
  for (const k of [-1, 1]) for (const f of [-1, 1]) {
    site.beam([k * r * 0.62, -4, f * r * 0.3], on(k > 0 ? -28 : 208, r * 1.02, f * 8), r * 0.04, C.concreteDark, 1);
    site.beam([k * r * 1.28, -4, f * r * 0.24], on(k > 0 ? -10 : 190, r * 1.03, f * 8), r * 0.036, C.concreteDark, 1);
  }
}

/** 처진 전선. */
function cable(s: Sink, a: Vec3, b: Vec3, sag: number, r = 0.22): void {
  const path = Array.from({ length: 7 }, (_, i): Vec3 => {
    const t = i / 6;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
  s.tube({ path, radius: r, steps: 24, seg: 5, paint: C.black });
}

export function buildStage(material: Material): Object3D {
  const group = new Object3D();
  const rnd = rng(20261222);
  const near = new Sink();
  const far = new Sink();

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    floodMast(near, Math.sin(a) * 146, Math.cos(a) * 146);
  }
  gantry(near, 12, 172, -4, 150, 66);
  // 방폭벽: 해 뜨는 쪽과 뒤쪽 출입구만 트여 있다
  for (let deg = 32; deg <= 304; deg += 15.5) {
    if (deg > 146 && deg < 192) continue;
    const a = deg * DEG;
    blastWall(near, Math.sin(a) * 164, Math.cos(a) * 164, deg, 43, 13 + rnd() * 7, rnd);
  }
  // 바닥에 묻은 유도등. 넓은 바닥에서 빠르기를 읽게 해 주는 눈금이다
  for (const r of [54, 104]) {
    const n = Math.round(r * 0.36);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const site = new Site(near, Math.sin(a) * r, Math.cos(a) * r, a / DEG);
      site.box([1.5, 0.22, 1.5], [0, 0.08, 0], C.steelDark, { top: [0.7, 0.7], bevel: 0.05 });
      site.box([0.7, 0.14, 0.34], [0, 0.23, 0], r > 100 ? C.beacon : C.lamp, { bevel: 0.03 });
    }
  }
  const paints = [C.red, C.blue, C.green, C.yellow, C.concreteDark];
  const pick = (): Paint => paints[Math.floor(rnd() * paints.length)]!;
  for (const [x, z, yaw, n] of [[-134, 62, 12, 3], [-142, 30, 84, 2], [134, -52, -20, 4], [146, 12, 95, 2], [-106, -108, 130, 3], [-74, 136, 96, 1], [96, 116, 40, 3]] as const) {
    const [c, q] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG)];
    for (let k = 0; k < n; k++) for (const side of [-1.4, 1.4]) if (k < n - 1 || side < 0) container(near, [x + c * side, k * 2.62, z - q * side], yaw + (rnd() - 0.5) * 3, pick());
  }
  for (const [x, z, yaw] of [[-100, 112, 150], [118, 84, 210], [-140, -22, 80], [96, -112, 20]] as const) truck(near, x, z, yaw, pick());

  for (const [x, z, yaw, w, h, d] of [[-206, 92, 64, 66, 30, 34], [-214, -14, 92, 76, 42, 38], [-196, -88, 72, 50, 26, 30], [214, 84, -70, 70, 36, 36], [220, -34, -98, 80, 46, 38], [-150, -158, 45, 72, 36, 36], [150, -164, -42, 76, 42, 36], [0, -222, 0, 104, 50, 40]] as const) {
    plant(far, x, z, yaw, w, h, d, rnd);
  }
  pylon(far, -176, 236, 14, 214, 56, rnd);
  pylon(far, 208, 236, -22, 182, 50, rnd);
  pylon(far, 284, -84, 40, 206, 54, rnd);
  pylon(far, -296, -122, 10, 230, 58, rnd);
  pylon(far, 92, -298, 30, 196, 52, rnd);
  dish(far, -322, 132, 66, 112, 50);
  dish(far, 318, 116, 58, 250, 46);
  dish(far, -98, -326, 60, 18, 52);
  brokenRing(far, -210, 760, 195, 250, 96);
  // 탑과 탑, 탑과 기중기를 잇는 굵은 전선
  for (let i = 0; i < 4; i++) {
    const o = i * 3 - 4.5;
    cable(far, [-170 + o, 128, 228], [208 + o, 108, 230], 34);
    cable(far, [-170, 108 + o, 228], [-62 + o, 76, 174], 8);
    cable(far, [204, 90 + o, 230], [86 + o, 76, 168], 8);
    cable(far, [208 + o, 108, 230], [282, 124 + o, -80], 32);
    cable(far, [-178 + o, 128, 234], [-294, 136 + o, -118], 34);
    cable(far, [282 + o, 124, -88], [94, 118 + o, -294], 28);
    cable(far, [-294 + o, 136, -124], [88, 118 + o, -296], 38);
  }

  for (const [sink, shadow] of [[near, true], [far, false]] as const) {
    const mesh = new Mesh(sink.toGeometry(), material);
    mesh.receiveShadow = shadow;
    mesh.castShadow = shadow;
    group.add(mesh);
  }
  group.add(skyline(rnd));
  return group;
}

/** 안개 너머의 도시. 층층이 물러난 덩어리가 겹쳐 선다. */
function skyline(rnd: Random): InstancedMesh {
  const material = new ShaderMaterial({
    fog: true,
    uniforms: UniformsUtils.merge([UniformsLib.fog]),
    vertexShader: /* glsl */ `
#include <common>
#include <fog_pars_vertex>
varying vec3 vP; varying vec3 vN; varying float vId; varying vec3 vScale;
void main(){
  vec3 transformed = position;
  vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vP = position * vScale; vN = normalize(mat3(instanceMatrix) * normal); vId = float(gl_InstanceID);
  gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.);
  #include <fog_vertex>
}`,
    fragmentShader: /* glsl */ `
#include <common>
${NOISE_GLSL}
#include <fog_pars_fragment>
varying vec3 vP; varying vec3 vN; varying float vId; varying vec3 vScale;
void main(){
  float side = abs(vN.y) > .5 ? 0. : 1.;
  vec2 uv = vec2(abs(vP.x) > abs(vP.z) * vScale.x / vScale.z ? vP.z : vP.x, vP.y);
  vec2 g = uv / vec2(3.1, 3.6); vec2 id = floor(g); vec2 f = fract(g);
  float aa = clamp(1. - fwidth(g.y) * .9, 0., 1.);
  float win = step(.2, f.x) * step(f.x, .78) * step(.34, f.y) * step(f.y, .66);
  // 층이나 기둥 단위로 불이 몰려 켜진다
  float busy = step(.62, hash21(vec2(floor(g.x / 6.), floor(g.y / 9.)) + vId * 3.1));
  float dim = hash21(id * 2.3 + vId);
  float on = step(.955 - busy * .34, hash21(id + vId * 13.7)) * side * (.25 + dim * dim);
  float rib = smoothstep(.42, .5, abs(fract(uv.x / 9.3) - .5)) + smoothstep(.46, .5, abs(fract(uv.y / 28.) - .5));
  float sun = max(dot(vN, SUN_DIR), 0.);
  vec3 c = vec3(.034, .038, .047) * (1. + rib * .5) * (.75 + .5 * vnoise(uv * .06 + vId)) + vec3(.6, .28, .12) * sun * .5;
  vec3 warm = mix(vec3(1., .62, .3), vec3(.6, .8, 1.), step(.7, hash21(id * 1.7 + vId)));
  c += warm * mix(on * .16, win * on, aa) * 1.1;
  gl_FragColor = vec4(c, 1.);
  #include <fog_fragment>
}`,
  });
  const boxes: Matrix4[] = [];
  const q = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const put = (x: number, z: number, y0: number, w: number, h: number, d: number, yaw: number): void => {
    boxes.push(new Matrix4().compose(new Vector3(x, y0 + h / 2, z), q.setFromAxisAngle(up, yaw), new Vector3(w, h, d)));
  };
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 420 + rnd() ** 0.8 * 900;
    // 해 앞은 고리 안테나가 보이게 낮춘다
    const open = Math.abs(Math.atan2(Math.sin(a + 0.27), Math.cos(a + 0.27))) < 0.62 ? 0.32 : 1;
    const h = (50 + rnd() ** 2 * 330) * open * (0.6 + 0.4 * Math.sin(a * 3 + 1.2) ** 2);
    const w = 34 + rnd() * 52;
    const d = 34 + rnd() * 52;
    const yaw = rnd() * Math.PI;
    const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    const tiers = 2 + Math.floor(rnd() * 3);
    let y = 0;
    for (let k = 0; k < tiers; k++) {
      const s = 1 - k * 0.2 - rnd() * 0.06;
      const th = (h * (k === 0 ? 1.4 : 1)) / (tiers + 0.4);
      put(x, z, y, w * s, th, d * s, yaw);
      y += th;
    }
    if (rnd() < 0.5) put(x, z, y, 2.4, h * 0.22, 2.4, yaw);
    if (rnd() < 0.6) put(x + Math.cos(yaw) * w * 0.5, z - Math.sin(yaw) * w * 0.5, 0, w * 0.3, h * (0.5 + rnd() * 0.3), d * 0.5, yaw);
  }
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), material, boxes.length);
  boxes.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.frustumCulled = false;
  return mesh;
}
