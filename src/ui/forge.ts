// 화면의 틀을 황동으로 주조한다. 평면에 그린 모양마다 두께와 빗면을 주어 높낮이를 만들고, 거신의 몸과 같은 황동빛을 입힌다.
// 그림 파일 없이 불러올 때 한 번만 만들어 둔다. 화면을 멈추지 않게 일꾼(foundry.worker.ts)이 굽는다.

export type Pen = OffscreenCanvasRenderingContext2D;
/** 구워 둔 그림. */
export type Art = OffscreenCanvas | ImageBitmap;

/** 겹쳐 쌓는 모양 하나. 속을 채운 곳이 돋거나 파인다. */
export interface Layer {
  /** 흰색으로 채운 곳이 이 모양이다. */
  readonly draw: (g: Pen) => void;
  /** 돋은 높이. 음수면 파인다. */
  readonly rise: number;
  /** 가장자리에서 그 높이까지 비스듬히 오르는 폭. */
  readonly bevel: number;
  /** iron은 검게 식은 쇠, dark는 빛이 들지 않는 홈의 바닥이다. */
  readonly of?: 'brass' | 'iron' | 'dark';
}

/** 화면의 1만큼을 몇 점으로 굽는지. */
export const DENSE = 2;
/** 틀 밖으로 번지는 그늘. 눈밭 위에서도 틀이 떠 보인다. */
const SHADE = { spread: 5, alpha: 0.62 };
const FAR = 1e9;

/** 빛깔을 정하는 자리들. 앞의 수는 면이 위를 보는 정도(-1은 아래, 1은 위)다. 하늘은 밝고 지평선에서 한 번 어두워진다. */
const SKY: readonly (readonly [at: number, r: number, g: number, b: number])[] = [
  [-1, 16, 11, 7], [-0.5, 38, 27, 16], [-0.16, 70, 53, 31], [0, 98, 77, 46], [0.16, 122, 98, 60], [0.4, 172, 142, 90], [0.62, 236, 211, 158], [1, 150, 128, 88],
];
/** 오래된 황동의 파인 곳에 앉은 녹. */
const RUST = [70, 98, 88] as const;
const PIT = [9, 13, 14] as const;
/** 검게 식은 쇠는 황동보다 이만큼 어둡고 차다. */
const COAL = [0.36, 0.39, 0.5] as const;

/** 자리마다 늘 같은 얼룩. 0부터 1까지다. 점마다 여러 번 읽으므로 미리 적어 둔 표를 되풀이해 쓴다. */
const GRAIN = Float32Array.from({ length: 1 << 16 }, (_, i) => {
  const n = Math.sin((i & 255) * 127.1 + (i >> 8) * 311.7) * 43758.5453;
  return n - Math.floor(n);
});
const grain = (x: number, y: number): number => GRAIN[(x & 255) | ((y & 255) << 8)]!;
/** 넓게 번진 얼룩. */
function stain(x: number, y: number): number {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [x - ix, y - iy];
  const [u, v] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)];
  const top = grain(ix, iy) * (1 - u) + grain(ix + 1, iy) * u;
  const low = grain(ix, iy + 1) * (1 - u) + grain(ix + 1, iy + 1) * u;
  return top * (1 - v) + low * v;
}

/** 줄 하나에서 가장 가까운 0까지의 거리(제곱). */
function sweep(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
  let k = 0;
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do {
      const p = v[k]!;
      s = (f[q]! + q * q - f[p]! - p * p) / (2 * q - 2 * p);
    } while (s <= z[k]! && --k > -1);
    v[++k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1]! < q) k++;
    const p = v[k]!;
    d[q] = (q - p) * (q - p) + f[p]!;
  }
}

/** 모양의 안쪽 점마다 가장자리까지의 거리. 바깥은 0이다. */
export function depth(mask: Float32Array, w: number, h: number): Float32Array {
  const long = Math.max(w, h);
  const [f, d, v, z] = [new Float64Array(long), new Float64Array(long), new Int32Array(long), new Float64Array(long + 1)];
  const grid = new Float64Array(w * h);
  for (let i = 0; i < grid.length; i++) grid[i] = mask[i]! > 0.5 ? FAR : 0;
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x]!;
    sweep(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y]!;
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x]!;
    sweep(f, w, d, v, z);
    // 가장자리의 반쯤 덮인 점은 덮인 만큼만 들어온 것으로 친다. 빗면이 계단지지 않는다
    for (let x = 0; x < w; x++) out[y * w + x] = Math.max(Math.sqrt(Math.min(d[x]!, FAR)) - 1 + mask[y * w + x]!, 0);
  }
  return out;
}

/** 모양이 놓인 네모. 둘레에 한 점을 더 둔다. 그림의 끝에 닿은 쪽은 더 두지 않으므로, 거기서는 빗면이 지지 않고 이어진다. */
function extent(mask: Float32Array, w: number, h: number): [x: number, y: number, w: number, h: number] {
  let [l, t, r, b] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (mask[y * w + x]! <= 0) continue;
    if (x < l) l = x;
    if (x > r) r = x;
    if (y < t) t = y;
    b = y;
  }
  if (r < 0) return [0, 0, 0, 0];
  [l, t, r, b] = [Math.max(l - 1, 0), Math.max(t - 1, 0), Math.min(r + 1, w - 1), Math.min(b + 1, h - 1)];
  return [l, t, r - l + 1, b - t + 1];
}

/** 가로세로로 번갈아 문질러 흐린다. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  let from = src;
  const rub = (in_: Float32Array, step: number, line: number, count: number, gap: number): Float32Array => {
    const out = new Float32Array(in_.length);
    for (let c = 0; c < count; c++) {
      const at = c * gap;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += in_[at + Math.min(Math.max(i, 0), line - 1) * step]!;
      for (let i = 0; i < line; i++) {
        out[at + i * step] = sum / (r * 2 + 1);
        sum += in_[at + Math.min(i + r + 1, line - 1) * step]! - in_[at + Math.max(i - r, 0) * step]!;
      }
    }
    return out;
  };
  for (let i = 0; i < 2; i++) from = rub(rub(from, 1, w, h, w), w, h, w, 1);
  return from;
}

/** 모양들을 쌓아 황동으로 굽는다. 폭과 높이는 화면의 자로 재고, 둘레의 그늘이 들어갈 자리를 두어야 한다. */
export function forge(wide: number, high: number, layers: readonly Layer[]): OffscreenCanvas {
  const [w, h] = [Math.ceil(wide * DENSE), Math.ceil(high * DENSE)];
  const canvas = new OffscreenCanvas(w, h);
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  const size = w * h;
  const height = new Float32Array(size);
  const cover = new Float32Array(size);
  const pit = new Float32Array(size);
  const coal = new Float32Array(size);
  for (const { draw, rise, bevel, of = 'brass' } of layers) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.setTransform(DENSE, 0, 0, DENSE, 0, 0);
    g.fillStyle = g.strokeStyle = '#fff';
    draw(g);
    const seen = g.getImageData(0, 0, w, h).data;
    const mask = new Float32Array(size);
    for (let i = 0; i < size; i++) mask[i] = seen[i * 4 + 3]! / 255;
    // 모양이 놓인 네모 안에서만 거리를 잰다. 못 몇 개를 박으려고 그림 전체를 훑지 않는다
    const [x0, y0, bw, bh] = extent(mask, w, h);
    if (bw === 0) continue;
    const patch = new Float32Array(bw * bh);
    for (let y = 0; y < bh; y++) patch.set(mask.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + bw), y * bw);
    const inside = depth(patch, bw, bh);
    const slope = bevel * DENSE;
    for (let j = 0; j < inside.length; j++) {
      const i = (y0 + Math.floor(j / bw)) * w + x0 + (j % bw);
      if (mask[i]! <= 0) continue;
      const t = Math.min(inside[j]! / slope, 1);
      height[i]! += rise * DENSE * t;
      if (rise > 0) cover[i] = Math.max(cover[i]!, mask[i]!);
      if (of === 'dark') {
        pit[i] = Math.max(pit[i]!, mask[i]! * Math.min(t * 1.6, 1));
        continue;
      }
      if (rise > 0) pit[i]! *= 1 - mask[i]!;
      // 깎아 낸 금은 바탕의 쇠붙이를 그대로 드러낸다
      if (rise > 0 || of === 'iron') coal[i]! += ((of === 'iron' ? 1 : 0) - coal[i]!) * mask[i]!;
    }
  }
  const soft = blur(height, w, h, 5 * DENSE);
  const shade = blur(cover, w, h, SHADE.spread * DENSE);
  const image = g.createImageData(w, h);
  const { data } = image;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const o = i * 4;
      const a = cover[i]!;
      const fog = Math.min(shade[i]! * 1.7, 1) * SHADE.alpha;
      if (a <= 0) {
        data[o + 3] = fog * 255;
        continue;
      }
      const [l, r] = [height[y * w + Math.max(x - 1, 0)]!, height[y * w + Math.min(x + 1, w - 1)]!];
      const [u, d] = [height[Math.max(y - 1, 0) * w + x]!, height[Math.min(y + 1, h - 1) * w + x]!];
      const [nx, ny] = [(l - r) / 2, (u - d) / 2];
      const long = Math.hypot(nx, ny, 1);
      // 결은 가로로 길게 문질러 나 있고, 망치 자국이 얕게 남았다
      const brush = (grain(Math.floor(x / 26), y) - 0.5) * 0.1 + (stain(x / 7, y / 7) - 0.5) * 0.2 + (stain(x / 44, y / 44) - 0.5) * 0.22;
      const up = Math.min(Math.max((-ny * 0.92 - nx * 0.38) / long * 1.05 + brush, -1), 1);
      let s = 1;
      while (s < SKY.length - 1 && SKY[s]![0] < up) s++;
      const [p, q] = [SKY[s - 1]!, SKY[s]!];
      const k = (up - p[0]) / (q[0] - p[0]);
      // 둘레보다 낮은 곳은 어둡고 녹이 슬었다. 튀어나온 모서리는 닳아 밝다
      const low = Math.min(Math.max((soft[i]! - height[i]!) / (2.4 * DENSE), -1), 1);
      const dim = 1 - Math.max(low, 0) * 0.66 + Math.max(-low, 0) * 0.42;
      const rust = Math.max(low * 1.1 - 0.12, 0) * (0.3 + stain(x / 22 + 7, y / 22) * 0.9) + Math.max(stain(x / 34, y / 34 + 3) - 0.56, 0) * 1.4 * stain(x / 5, y / 5);
      const deep = pit[i]!;
      const black = coal[i]!;
      for (let c = 0; c < 3; c++) {
        const metal = (p[c + 1]! + (q[c + 1]! - p[c + 1]!) * k) * dim * (1 + (COAL[c]! - 1) * black);
        const old = metal + (RUST[c]! * (0.5 + (up + 1) * 0.35) - metal) * Math.min(rust, 0.72) * (1 - black * 0.7);
        data[o + c] = (old + (PIT[c]! - old) * deep) * a;
      }
      // 홈의 바닥은 비쳐 보인다. 틀이 싸움을 가리지 않는다
      data[o + 3] = Math.max(a * (1 - deep * 0.3), fog * (1 - a)) * 255;
      if (a < 1) for (let c = 0; c < 3; c++) data[o + c]! /= Math.max(a, 0.001);
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.putImageData(image, 0, 0);
  return canvas;
}

/** 화면의 자로 잰 그림의 크기. */
export const wideOf = (c: { width: number }): number => c.width / DENSE;
export const highOf = (c: { height: number }): number => c.height / DENSE;
