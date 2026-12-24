// 황동 기계의 재료와, 어디에나 되풀이되는 장식. 몸과 무기와 유적이 함께 쓴다.
import { Matrix4, Euler, Quaternion, Vector3 } from 'three';
import { ribbon, shell, type RibbonSpec, type Shell, type ShellSpec } from '../geo/shell';
import type { Paint, Placement, Sink, Vec3 } from '../geo/solid';

export const BR = {
  /** 큰 겉판. 오래 닦이지 않은 황동. */
  brass: { color: 0x96743e, metal: 0.94, rough: 0.38 },
  /** 겉판 아래에 겹친 판과 관절 덮개. */
  bronze: { color: 0x5e452c, metal: 0.92, rough: 0.46 },
  /** 판의 말린 테두리와 볼트. 손이 닿아 겉판보다 조금 밝다. */
  trim: { color: 0xa8834a, metal: 0.96, rough: 0.3 },
  /** 눈이 먼저 갈 곳에만 쓴다. 화로의 테, 얼굴, 후광의 눈금. */
  gold: { color: 0xcda35a, metal: 0.98, rough: 0.25 },
  /** 판 사이로 보이는 속. */
  dark: { color: 0x241c15, metal: 0.75, rough: 0.55 },
  /** 하늘로 열린 깊은 속. 열기가 올라와 눈이 쌓이지 않는다. 빛나는 면에는 재질이 눈을 얹지 않으므로 보이지 않을 만큼만 빛을 준다. */
  pit: { color: 0x14100d, metal: 0, rough: 0.8, glow: 0.012 },
  /** 굴대와 뼈대. 검게 그을린 쇠. */
  iron: { color: 0x4b453d, metal: 0.9, rough: 0.42 },
  /** 통 안을 드나드는 막대. 늘 닦여 번들거린다. */
  rod: { color: 0x9c8f7c, metal: 1, rough: 0.16 },
  /** 증기와 등불의 빛. */
  amber: { color: 0xffa23c, metal: 0, rough: 0.4, glow: 5 },
  /** 새벽빛 보석. 여명의 심장과 눈. */
  heart: { color: 0x7dffcf, metal: 0, rough: 0.2, glow: 9 },
  /** 심장의 힘이 흐르는 새김. */
  vein: { color: 0x58f0bd, metal: 0, rough: 0.3, glow: 3 },
  /** 여명이 쥔 칼의 수정 날. */
  crystal: { color: 0x8fdcf6, metal: 0.1, rough: 0.06, glow: 1 },
} as const satisfies Record<string, Paint>;

/** 묵언. 화산 밑에서 짓다 만 두 번째 황동 신. */
export const AK = {
  shell: { color: 0x452e25, metal: 0.86, rough: 0.5 },
  bone: { color: 0x6f452c, metal: 0.92, rough: 0.4 },
  scorch: { color: 0x1b1614, metal: 0.6, rough: 0.68 },
  iron: { color: 0x3d3733, metal: 0.9, rough: 0.46 },
  edge: { color: 0xa2643a, metal: 0.95, rough: 0.3 },
  /** 묵언의 갈비 속에 매달린 심장. */
  heart: { color: 0xff2f1c, metal: 0, rough: 0.3, glow: 11 },
} as const satisfies Record<string, Paint>;

/** 유적의 돌과 눈. */
export const RU = {
  stone: { color: 0x8c8a84, metal: 0, rough: 0.86 },
  stoneDark: { color: 0x55544f, metal: 0, rough: 0.9 },
  stoneWarm: { color: 0x9a8f7c, metal: 0, rough: 0.86 },
  brass: { color: 0xa47d3f, metal: 0.92, rough: 0.42 },
  bronze: { color: 0x6b4e2c, metal: 0.9, rough: 0.5 },
  verdigris: { color: 0x4d8a78, metal: 0.2, rough: 0.74 },
  iron: { color: 0x3a3631, metal: 0.8, rough: 0.56 },
  dark: { color: 0x15130f, metal: 0.3, rough: 0.8 },
  lamp: { color: 0xffa844, metal: 0, rough: 0.4, glow: 9 },
  window: { color: 0xff9a38, metal: 0, rough: 0.4, glow: 3 },
} as const satisfies Record<string, Paint>;

export const DEG = Math.PI / 180;

/** 자리 하나를 정해 두고 그 안의 좌표로 그리게 한다. rot은 도, YXZ 순서. */
export class Frame {
  private readonly m: Matrix4;
  private readonly q: Quaternion;

  constructor(readonly s: Sink, at: Vec3, rot: Vec3 = [0, 0, 0]) {
    this.q = new Quaternion().setFromEuler(new Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG, 'YXZ'));
    this.m = new Matrix4().compose(new Vector3(...at), this.q, new Vector3(1, 1, 1));
  }

  at(p: Vec3): Vec3 {
    const v = new Vector3(...p).applyMatrix4(this.m);
    return [v.x, v.y, v.z];
  }

  rot(r: Vec3 = [0, 0, 0]): Vec3 {
    const q = this.q.clone().multiply(new Quaternion().setFromEuler(new Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ')));
    const e = new Euler().setFromQuaternion(q, 'YXZ');
    return [e.x / DEG, e.y / DEG, e.z / DEG];
  }

  /** 바깥 좌표를 이 자리 안의 좌표로 되돌린다. */
  back(p: Vec3): Vec3 {
    const v = new Vector3(...p).applyMatrix4(this.m.clone().invert());
    return [v.x, v.y, v.z];
  }

  /** 바깥에서 본 각도를 이 자리 안의 각도로 되돌린다. */
  undo(r: Vec3): Vec3 {
    const q = this.q.clone().invert().multiply(new Quaternion().setFromEuler(new Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ')));
    const e = new Euler().setFromQuaternion(q, 'YXZ');
    return [e.x / DEG, e.y / DEG, e.z / DEG];
  }

  box(size: Vec3, at: Vec3, paint: Paint, more: Partial<Parameters<Sink['box']>[0]> = {}): this {
    this.s.box({ bevel: Math.min(...size) * 0.12, ...more, size, paint, at: this.at(at), rot: this.rot(more.rot) });
    return this;
  }

  lathe(at: Vec3, profile: readonly (readonly [number, number])[], paint: Paint, more: Partial<Parameters<Sink['lathe']>[0]> = {}): this {
    this.s.lathe({ seg: 24, ...more, profile, paint, at: this.at(at), rot: this.rot(more.rot) });
    return this;
  }

  tube(path: readonly Vec3[], radius: number, paint: Paint, more: Partial<Parameters<Sink['tube']>[0]> = {}): this {
    this.s.tube({ steps: 24, seg: 10, ...more, path: path.map((p) => this.at(p)), radius, paint });
    return this;
  }

  extrude(outline: readonly (readonly [number, number])[], thick: number, at: Vec3, paint: Paint, more: Partial<Parameters<Sink['extrude']>[0]> = {}): this {
    this.s.extrude({ bevel: thick * 0.2, ...more, outline, thick, paint, at: this.at(at), rot: this.rot(more.rot) });
    return this;
  }

  /** 굽은 장갑판. */
  shell(spec: ShellSpec): Shell {
    return shell(this.s, { ...spec, at: this.at(spec.at ?? [0, 0, 0]), rot: this.rot(spec.rot) });
  }

  /** 굽은 판 위에 새기는 띠. */
  ribbon(on: Shell, spec: RibbonSpec): this {
    ribbon(this.s, on, spec);
    return this;
  }

  /** 이 자리 안의 다른 자리. */
  sub(at: Vec3, rot: Vec3 = [0, 0, 0]): Frame {
    return new Frame(this.s, this.at(at), this.rot(rot));
  }

  /** 굽은 판이 알려 준 자리. 이미 셈이 끝난 좌표라 그대로 쓴다. */
  onto({ at, rot }: Required<Pick<Placement, 'at' | 'rot'>>): Frame {
    return new Frame(this.s, at, rot);
  }

  /** a에서 b로 뻗은 자리. 안에서는 a가 0이고 +y가 b쪽이다. */
  toward(a: Vec3, b: Vec3, roll = 0): Frame {
    const [p, q] = [new Vector3(...this.at(a)), new Vector3(...this.at(b))];
    const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), q.sub(p).normalize()).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), roll * DEG)), 'YXZ');
    return new Frame(this.s, [p.x, p.y, p.z], [e.x / DEG, e.y / DEG, e.z / DEG]);
  }

  /** 겉(+z)을 보는 못 머리. */
  stud(at: Vec3, r = 0.06, paint: Paint = BR.gold): this {
    return this.lathe(at, [[r, 0], [r, r * 0.35], [r * 0.62, r * 0.8], [0, r * 0.95]], paint, { rot: [90, 0, 0], seg: 8 });
  }

  /** a에서 b까지 못을 n개 박는다. */
  studs(a: Vec3, b: Vec3, n: number, r = 0.06, paint: Paint = BR.gold): this {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5;
      this.stud([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], r, paint);
    }
    return this;
  }

  /**
   * 층층이 솟은 네모 돋을새김. 황동 판의 바탕 무늬다. 겉이 +z를 본다.
   * paints는 바깥층부터. 층마다 step만큼 안으로 들고 rise만큼 솟는다.
   */
  steps(w: number, h: number, at: Vec3, paints: readonly Paint[], step = 0.12, rise = 0.06, corner = 0.8): this {
    paints.forEach((paint, i) => {
      const [pw, ph] = [w - step * 2 * i, h - step * 2 * i];
      if (pw <= 0.03 || ph <= 0.03) return;
      const deep = rise * (i + 1) * 2;
      this.box([pw, ph, deep], at, paint, { bevel: Math.min(rise * 0.45, pw * 0.2), cut: [[1, 1, 0, corner], [-1, 1, 0, corner], [1, -1, 0, corner], [-1, -1, 0, corner]] });
    });
    return this;
  }

  /** 꺾이며 이어지는 돋을새김 띠. w 너비 안에서 n번 되풀이한다. 겉이 +z를 본다. */
  fret(w: number, h: number, at: Vec3, n: number, paint: Paint = BR.gold, line = 0.05, rise = 0.05): this {
    const cell = w / n;
    const [x0, y0, z] = [at[0] - w / 2, at[1] - h / 2, at[2]];
    const bar = (x: number, y: number, bw: number, bh: number): void => void this.box([bw, bh, rise * 2], [x, y, z], paint, { bevel: rise * 0.35 });
    for (let i = 0; i < n; i++) {
      const x = x0 + cell * i;
      const flip = i % 2 === 1;
      const y = (t: number): number => y0 + h * (flip ? 1 - t : t);
      bar(x + cell * 0.12, y(0.5), line, h);
      bar(x + cell * 0.46, y(1), cell * 0.68 + line, line);
      bar(x + cell * 0.8, y(0.62), line, h * 0.76);
      bar(x + cell * 0.63, y(0.24), cell * 0.34 + line, line);
      bar(x + cell * 0.46, y(0.42), line, h * 0.36 + line);
      if (i + 1 < n) bar(x + cell * 1.0, y(1 - 0), cell * 0.4, line);
    }
    return this;
  }

  /** 톱니바퀴 고리. 축이 +z다. teeth가 0이면 매끈한 고리다. */
  gear(at: Vec3, outer: number, inner: number, thick: number, paint: Paint, teeth = 0, rot: Vec3 = [0, 0, 0], tooth: Paint = paint): this {
    const f = new Frame(this.s, this.at(at), this.rot(rot));
    const t = thick / 2;
    const b = Math.min(thick * 0.2, (outer - inner) * 0.2);
    f.lathe([0, 0, 0], [[inner, -t + b], [inner + b, -t], [outer - b, -t], [outer, -t + b], [outer, t - b], [outer - b, t], [inner + b, t], [inner, t - b], [inner, -t + b]], paint, { rot: [90, 0, 0], seg: Math.max(28, Math.min(teeth * 2, 72)) });
    const wide = ((Math.PI * 2 * outer) / Math.max(teeth, 1)) * 0.5;
    const tall = Math.min(wide * 0.9, outer * 0.2);
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      f.box([wide, tall * 1.3, thick * 0.86], [Math.sin(a) * (outer + tall * 0.35), Math.cos(a) * (outer + tall * 0.35), 0], tooth, { rot: [0, 0, -a / DEG], top: [0.66, 0.9], bevel: wide > 0.3 ? Math.min(wide, tall) * 0.12 : 0 });
    }
    return this;
  }

  /** 여섯 모로 깎은 보석. 축이 +y다. */
  gem(at: Vec3, r: number, h: number, paint: Paint, rot: Vec3 = [0, 0, 0], seg = 6): this {
    return this.lathe(at, [[0, -h * 0.5], [r * 0.72, -h * 0.26], [r, h * 0.02], [r * 0.62, h * 0.34], [0, h * 0.5]], paint, { rot, seg });
  }
}
