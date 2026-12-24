// 장갑판의 문법. 능선이 선 단면과 드리운 판, 증기 구멍처럼 여러 몸이 함께 쓰는 꼴이다.
import { Euler, Matrix4, Vector3 } from 'three';
import { arc, shape, type Knot, type Mark, type Shell, type ShellSpec } from '../geo/shell';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';

/** 가운데를 기준으로 양쪽에 똑같이 만든다. */
export function sym(target: Sink, draw: (f: Frame) => void): void {
  const one = new Sink();
  draw(new Frame(one, [0, 0, 0]));
  target.append(one).append(one.mirrored());
}

/** 앞(+z)에 능선이 선 단면. span은 옆으로 감싸는 각도, keel은 능선이 솟은 높이다. */
export function keeled(w: number, d: number, keel: number, { span = 118, pow = 2.2, crease = 0.06, near = 26, n = 4, dz = 0 }: { span?: number; pow?: number; crease?: number; near?: number; n?: number; dz?: number } = {}): Knot[] {
  return shape([...arc(-span, -near, w, d, { n, pow }), [0, d + keel, crease], ...arc(near, span, w, d, { n, pow })], 1, 1, 0, dz);
}

/** 바깥(+x)에 능선이 선 단면. from에서 to까지 감싼다. 앞이 0도, 바깥이 90도, 뒤가 180도다. */
export function flank(from: number, to: number, rx: number, rz: number, keel: number, { pow = 2.3, near = 16, n = 4, crease = 0.06 }: { pow?: number; near?: number; n?: number; crease?: number } = {}): Knot[] {
  return [...arc(from, 90 - near, rx, rz, { n, pow }), [rx + keel, 0, crease], ...arc(90 + near, to, rx, rz, { n, pow })];
}

export interface Drape {
  /** 아래가 위보다 벌어지는 비율. */
  flare?: number;
  paint?: Paint;
  trim?: Paint;
  back?: Paint;
  /** 아래 끝이 가운데로 갈수록 처지는 몫. */
  point?: number;
  marks?: readonly Mark[];
  keel?: number;
  span?: number;
  hem?: readonly [number, number, number, number];
  thick?: number;
  plain?: boolean;
}

/** 아래로 드리운 굽은 판 한 마디. 위가 원점이고 -y로 늘어진다. 겉은 +z다. */
export function drape(f: Frame, at: Vec3, rot: Vec3, w: number, d: number, h: number, { flare = 1.12, paint = BR.brass, trim = BR.trim, back = BR.dark, point = 0.12, marks, keel = 0.08, span = 62, hem = [0.1, 0.1, 0.13, 0.1], thick = 0.12, plain }: Drape = {}): Shell {
  const ring = (k: number): Knot[] => keeled(w * k, d * k, keel, { span, near: 18, n: 3, dz: -d });
  return f.sub(at, rot).shell({ thick, paint, back, bevel: 0.045, marks, plain, stations: [{ y: -h, ring: ring(flare) }, { y: -h * 0.5, ring: ring((1 + flare) / 2 - 0.02) }, { y: 0, ring: ring(1) }], lo: [[0, point], [0.5, 0, 1], [1, point]], hem: { width: hem, height: 0.055, paint: trim } });
}

/** 증기 구멍을 칠하는 물감. */
export interface VentPaint {
  body: Paint;
  lip: Paint;
  fire: Paint;
}

/** 증기 구멍. 입구가 -y를 본다. 꽃잎 여덟 장이 입을 두르고, 속에 바람을 가르는 날개가 보인다. */
export function vent(f: Frame, at: Vec3, rot: Vec3, r: number, len: number, { body, lip, fire }: VentPaint = { body: BR.bronze, lip: BR.trim, fire: BR.amber }): void {
  const g = f.sub(at, rot);
  g.lathe([0, 0, 0], [[0, -len * 0.3], [r * 0.28, -len * 0.32], [r * 0.32, -len * 0.46], [r * 0.5, -len * 0.34], [r * 0.7, -len * 0.4], [r * 0.8, -len * 0.92], [r * 0.9, -len * 0.98], [r * 1.0, -len * 0.92], [r * 0.98, -len * 0.4], [r * 1.12, -len * 0.34], [r * 1.12, -len * 0.08], [r * 0.7, len * 0.12], [0, len * 0.14]], body, {
    seg: Math.max(16, Math.round(16 + r * 14)), paints: { 0: lip, 1: lip, 2: fire, 3: fire, 4: BR.dark, 5: lip, 6: lip, 9: lip },
  });
  if (r < 0.26) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, [x, z] = [Math.sin(a), Math.cos(a)];
    g.box([r * 0.05, len * 0.34, r * 0.4], [x * r * 0.54, -len * 0.58, z * r * 0.54], BR.iron, { rot: [0, (i / 8) * 360, 0], bevel: 0 });
    // 입을 두른 꽃잎. 바깥으로 살짝 벌어진다
    g.box([r * 0.66, len * 0.52, r * 0.1], [x * r * 1.03, -len * 0.82, z * r * 1.03], i % 2 ? body : lip, { rot: [-7, (i / 8) * 360, 0], top: [0.8, 1], cut: [[1, -1, 0, 0.84], [-1, -1, 0, 0.84]], bevel: r > 0.4 ? r * 0.03 : 0 });
  }
}

/** 길의 한 점에 세운 자리. 안에서는 +y가 길을 따라가고 +z가 out 쪽이다. */
function pose(prev: Vec3, next: Vec3, out: Vec3): Vec3 {
  const y = new Vector3(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]).normalize();
  const z = new Vector3(...out);
  z.addScaledVector(y, -z.dot(y)).normalize();
  const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(y, z), y, z), 'YXZ');
  return [e.x / DEG, e.y / DEG, e.z / DEG];
}

/** 판의 두께와 새김처럼, 단면과 물감을 뺀 나머지. */
export type Skin = Partial<Omit<ShellSpec, 'stations' | 'paint'>>;

/** 단면을 길 따라 옮겨 만든 덩어리나 판. out은 단면의 +z가 보는 쪽이고, 점마다 다르게 줄 수 있다. */
export function sweep(f: Frame, path: readonly Vec3[], section: (t: number, i: number) => readonly Knot[], paint: Paint, out: Vec3 | ((i: number) => Vec3), more: Skin = {}): Shell {
  const n = path.length;
  return f.shell({
    // 닫힌 몸은 어느 쪽이 겉인지 스스로 안다
    bend: 13, bevel: 0.05, ...(more.closed || typeof out === 'function' ? {} : { out }), ...more, paint,
    stations: path.map((at, i) => ({ at, rot: pose(path[Math.max(i - 1, 0)]!, path[Math.min(i + 1, n - 1)]!, typeof out === 'function' ? out(i) : out), ring: section(i / (n - 1), i) })),
  });
}
