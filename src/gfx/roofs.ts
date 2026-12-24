import { inside, type Block, type Roofs } from '../game/terrain';

/** 높이를 적는 칸의 크기. */
const CELL = 2;
/** 판정의 윗면에서 이보다 덜 솟은 것은 난간이나 장식이라 적지 않는다. */
const LEAST = 4;

/** 건물 하나의 표. */
export interface Chart {
  readonly nx: number;
  readonly nz: number;
  /** 칸마다 그려진 가장 높은 곳. */
  readonly high: Float32Array;
}

/**
 * 건물마다 지붕이 실제로 어디까지 솟았는지 모형에서 읽어 둔 표.
 * 부딪히는 규칙은 지붕을 모르므로, 카메라가 지붕에 들거나 가렸는지는 이것으로 본다.
 */
export class RoofChart implements Roofs {
  private readonly charts = new Map<Block, Chart>();

  /** b의 자리에 지은 삼각형들을 읽는다. 점마다 x, y, z가 이어진 목록들이고, 세 점이 한 삼각형이다. */
  read(b: Block, lists: readonly (readonly number[])[]): void {
    let peak = 0;
    for (const list of lists) for (let i = 1; i < list.length; i += 3) peak = Math.max(peak, list[i]!);
    if (peak < b.top + LEAST) return;
    const [nx, nz] = [Math.ceil(b.w / CELL), Math.ceil((b.round ? b.w : b.d) / CELL)];
    const high = new Float32Array(nx * nz);
    for (const list of lists) for (let t = 0; t < list.length; t += 9) {
      const [py, qy, ry] = [list[t + 1]!, list[t + 4]!, list[t + 7]!];
      if (Math.max(py, qy, ry) <= b.top) continue;
      const [px, pz, qx, qz, rx, rz] = [list[t]!, list[t + 2]!, list[t + 3]!, list[t + 5]!, list[t + 6]!, list[t + 8]!];
      const long = Math.max(Math.hypot(px - qx, pz - qz), Math.hypot(qx - rx, qz - rz), Math.hypot(rx - px, rz - pz));
      const n = Math.max(1, Math.ceil((long * 1.5) / CELL));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const [u, v] = [i / n, j / n];
        const w = 1 - u - v;
        const [x, z] = inside(b, px * u + qx * v + rx * w, pz * u + qz * v + rz * w);
        const [cx, cz] = [Math.floor(x / CELL + nx / 2), Math.floor(z / CELL + nz / 2)];
        if (cx < 0 || cz < 0 || cx >= nx || cz >= nz) continue;
        const k = cz * nx + cx;
        high[k] = Math.max(high[k]!, py * u + qy * v + ry * w);
      }
    }
    this.charts.set(b, { nx, nz, high });
  }

  /** 적어 둔 표. 적지 않은 건물은 null이다. */
  of(b: Block): Chart | null {
    return this.charts.get(b) ?? null;
  }

  /** 다른 곳에서 읽은 표를 옮겨 적는다. */
  put(b: Block, chart: Chart): void {
    this.charts.set(b, chart);
  }

  at(b: Block, x: number, z: number, fat: number): number {
    const chart = this.charts.get(b);
    if (!chart) return 0;
    const { nx, nz, high } = chart;
    const [u, v] = inside(b, x, z);
    const cell = (a: number, n: number): number => Math.min(Math.max(Math.floor(a / CELL + n / 2), 0), n - 1);
    let most = 0;
    for (let cz = cell(v - fat, nz); cz <= cell(v + fat, nz); cz++) for (let cx = cell(u - fat, nx); cx <= cell(u + fat, nx); cx++) most = Math.max(most, high[cz * nx + cx]!);
    return most;
  }
}
