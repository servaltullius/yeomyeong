import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three';

const SIZE = 256;

function hash(x: number, y: number, k: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 이어 붙는 뭉게구름의 결. r은 넓은 흐름, g는 큰 봉우리, b는 작은 봉우리, a는 부스러기다. */
export function billow(): DataTexture {
  const data = new Uint8Array(SIZE * SIZE * 4);
  const wrap = (i: number, n: number): number => ((i % n) + n) % n;
  // 칸마다 점 하나. 가까운 점까지의 거리를 뒤집으면 둥근 봉우리와 그 사이의 골이 된다
  const lobe = (u: number, v: number, n: number): number => {
    const [x, y] = [u * n, v * n];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    let best = 9;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const [p, q] = [wrap(i + a, n), wrap(j + b, n)];
      best = Math.min(best, (i + a + hash(p, q, n) - x) ** 2 + (j + b + hash(p, q, n + 1) - y) ** 2);
    }
    return Math.max(1 - Math.sqrt(best), 0);
  };
  const soft = (u: number, v: number, n: number): number => {
    const [x, y] = [u * n, v * n];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [f, g] = [x - i, y - j];
    const [s, t] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
    const slope = (a: number, b: number): number => {
      const r = hash(wrap(i + a, n), wrap(j + b, n), n + 7) * Math.PI * 2;
      return Math.cos(r) * (f - a) + Math.sin(r) * (g - b);
    };
    return (slope(0, 0) * (1 - s) + slope(1, 0) * s) * (1 - t) + (slope(0, 1) * (1 - s) + slope(1, 1) * s) * t;
  };
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const [u, v, k] = [(x + 0.5) / SIZE, (y + 0.5) / SIZE, (y * SIZE + x) * 4];
    const [a, b, c, d] = [lobe(u, v, 4), lobe(u, v, 8), lobe(u, v, 16), lobe(u, v, 32)];
    const wide = soft(u, v, 4) * 0.6 + soft(u, v, 8) * 0.3 + soft(u, v, 16) * 0.15;
    data[k] = Math.min(Math.max(0.5 + wide * 0.9, 0), 1) * 255;
    data[k + 1] = (a * 0.55 + b * 0.3 + c * 0.15) * 255;
    data[k + 2] = (b * 0.5 + c * 0.32 + d * 0.18) * 255;
    data[k + 3] = (c * 0.55 + d * 0.45) * 255;
  }
  const map = new DataTexture(data, SIZE, SIZE, RGBAFormat, UnsignedByteType);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
