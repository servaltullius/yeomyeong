import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, type Texture } from 'three';

/** 새김 도안 한 장의 칸 나눔. 시설의 넓은 황동 판을 도는 띠에 쓴다. */
export const DECALS = { cols: 4, rows: 2 } as const;

const W = 256;
const H = 128;
/** 파낸 홈. 어두운 청동으로 가라앉는다. */
const CUT = '#f00';
/** 홈에 낀 녹청. 한 칸에 많아야 한 군데만 쓴다. */
const PATINA = '#0f0';
const TURN = Math.PI * 2;

type Pen = CanvasRenderingContext2D;
type Dot = readonly [number, number];

function trace(g: Pen, dots: readonly Dot[], shut: boolean): void {
  g.beginPath();
  dots.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (shut) g.closePath();
}

/** 꺾은 선을 판다. */
function carve(g: Pen, dots: readonly Dot[], width = 6, shut = false): void {
  trace(g, dots, shut);
  g.strokeStyle = CUT;
  g.lineWidth = width;
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
  g.stroke();
}

/** 안쪽까지 파낸다. */
function sink(g: Pen, dots: readonly Dot[], color = CUT): void {
  trace(g, dots, true);
  g.fillStyle = color;
  g.fill();
}

function ring(g: Pen, x: number, y: number, r: number, width = 6, from = 0, to = TURN): void {
  g.beginPath();
  g.arc(x, y, r, from, to);
  g.strokeStyle = CUT;
  g.lineWidth = width;
  g.stroke();
}

/** 둥근 눈금 n개. long번째마다 길다. from과 to 사이에 고르게 놓는다. */
function dial(g: Pen, x: number, y: number, r: number, n: number, long: number, size: number, from = 0, to = TURN): void {
  const last = to - from < TURN ? n : n - 1;
  for (let i = 0; i <= last; i++) {
    const a = from + ((to - from) * i) / n;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const reach = i % long ? size * 0.55 : size;
    carve(g, [[x + c * r, y + s * r], [x + c * (r + reach), y + s * (r + reach)]], i % long ? 3 : 5);
  }
}

/** 네 귀가 n층 계단으로 든 네모. */
function terrace(x: number, y: number, w: number, h: number, step: number, n: number): Dot[] {
  const quarter: Dot[] = [];
  for (let i = n; i > 0; i--) quarter.push([w / 2 - step * i, h / 2 - step * (n - i)], [w / 2 - step * i, h / 2 - step * (n - i + 1)]);
  quarter.push([w / 2, h / 2 - step * n]);
  const flip = (sx: number, sy: number, back: boolean): Dot[] => (back ? [...quarter].reverse() : quarter).map(([a, b]) => [x + a * sx, y + b * sy]);
  return [...flip(1, -1, false), ...flip(1, 1, true), ...flip(-1, 1, false), ...flip(-1, -1, true)];
}

const lozenge = (x: number, y: number, rx: number, ry: number): Dot[] => [[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]];
const block = (x: number, y: number, w: number, h: number): Dot[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** 물린 돌. 녹청이 낀 마름모를 홈이 두른다. */
function jewel(g: Pen, x: number, y: number, rx: number, ry: number): void {
  sink(g, lozenge(x, y, rx, ry));
  sink(g, lozenge(x, y, rx * 0.62, ry * 0.62), PATINA);
}

function gear(g: Pen, x: number, y: number, r: number, teeth: number, depth: number, turn = 0): void {
  const rim: Dot[] = [];
  for (let i = 0; i < teeth; i++) {
    for (const [at, out] of [[-0.3, 0], [-0.19, depth], [0.19, depth], [0.3, 0]] as const) {
      const a = turn + ((i + at) / teeth) * TURN;
      rim.push([x + Math.cos(a) * (r + out), y + Math.sin(a) * (r + out)]);
    }
  }
  carve(g, rim, 5, true);
}

/** 위아래로 번갈아 꺾이며 안으로 감기는 띠. 왼쪽 끝과 오른쪽 끝의 높이가 같아 옆 칸과 이어진다. n은 짝수다. */
function fret(g: Pen, x: number, y: number, w: number, h: number, n: number, width = 6): void {
  const cell = w / n;
  const line: Dot[] = [[x, y + h]];
  for (let i = 0; i < n; i++) {
    const [from, to] = i % 2 ? [y, y + h] : [y + h, y];
    const at = x + cell * (i + 0.12);
    line.push([at, from], [at, to]);
    const dip = (t: number): number => to + (from - to) * t;
    carve(g, [[at + cell * 0.68, to], [at + cell * 0.68, dip(0.74)], [at + cell * 0.32, dip(0.74)], [at + cell * 0.32, dip(0.34)]], width);
  }
  line.push([x + w, y + h]);
  carve(g, line, width);
}

/** 음의 높낮이를 적은 표. 숫자마다 한 칸씩 그 높이(0~4)로 옮겨 가고, 뗀 마름모로 마친다. s는 한 칸의 너비. */
function tone(g: Pen, x: number, y: number, s: number, notes: string, width = 6): void {
  const high = (c: string): number => y - Number(c) * s;
  const line: Dot[] = [];
  [...notes].forEach((c, i) => line.push([x + i * s, high(c)], [x + (i + 1) * s, high(c)]));
  const end = line.pop()!;
  carve(g, [...line, [end[0] - s + width / 2, end[1]]], width);
  carve(g, [[x - width / 2, y + s * 0.9], [end[0], y + s * 0.9]], width * 0.6);
  sink(g, lozenge(end[0] - s * 0.3, end[1], s * 0.42, s * 0.5));
}

/** 띠의 위아래를 달리는 두 줄. 칸의 끝까지 이어진다. */
function rails(g: Pen): void {
  carve(g, [[-4, 9], [W + 4, 9]], 7);
  carve(g, [[-4, H - 9], [W + 4, H - 9]], 7);
}

/** 가운데 세로줄을 두고 왼쪽을 오른쪽에 되비춘다. */
function mirror(g: Pen, draw: () => void): void {
  draw();
  g.save();
  g.translate(W, 0);
  g.scale(-1, 1);
  draw();
  g.restore();
}

const DRAW: readonly ((g: Pen) => void)[] = [
  // 도시의 벽과 기둥을 도는 띠. 어느 칸이 옆에 와도 위아래 줄이 이어진다
  (g) => {
    rails(g);
    ring(g, 128, 64, 26, 7);
    dial(g, 128, 64, 33, 20, 5, 11);
    jewel(g, 128, 64, 11, 16);
    mirror(g, () => { carve(g, [[-4, 64], [30, 64]], 6); carve(g, [[72, 28], [44, 28], [44, 46], [30, 46], [30, 82], [44, 82], [44, 100], [72, 100]], 6); });
  },
  (g) => { rails(g); fret(g, 0, 30, W, 68, 4, 8); },
  (g) => { rails(g); ['0213', '4021', '1340', '2042'].forEach((notes, i) => tone(g, 12 + i * 63, 90, 12, notes, 6)); },
  (g) => {
    rails(g);
    for (const x of [64, 192]) { carve(g, terrace(x, 64, 108, 84, 9, 2), 6, true); carve(g, terrace(x, 64, 72, 52, 7, 2), 5, true); }
    sink(g, terrace(64, 64, 38, 20, 5, 1));
    sink(g, terrace(192, 64, 38, 20, 5, 1), PATINA);
  },
  (g) => {
    rails(g);
    for (let i = 0; i < 4; i++) for (const r of [28, 17]) ring(g, 32 + i * 64, 62, r, 6, Math.PI, TURN);
    for (let i = 0; i <= 4; i++) for (const r of [28, 17]) ring(g, i * 64, 104, r, 6, Math.PI, TURN);
  },
  (g) => {
    rails(g);
    gear(g, 128, 64, 31, 12, 9);
    ring(g, 128, 64, 17, 5);
    sink(g, lozenge(128, 64, 7, 7));
    mirror(g, () => { carve(g, lozenge(44, 64, 26, 38), 6, true); sink(g, lozenge(44, 64, 11, 17)); });
  },
  (g) => {
    rails(g);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + ((i + 0.5) / 9) * Math.PI;
      const [c, s] = [Math.cos(a) * 1.35, Math.sin(a)];
      sink(g, [[128 + c * 34 - s * 2, 114 + s * 34 + c * 2], [128 + c * 86 - s * 7, 114 + s * 86 + c * 5], [128 + c * 86 + s * 7, 114 + s * 86 - c * 5], [128 + c * 34 + s * 2, 114 + s * 34 - c * 2]]);
    }
    sink(g, [[108, 116], [108, 104], [116, 104], [116, 94], [140, 94], [140, 104], [148, 104], [148, 116]]);
  },
  (g) => {
    rails(g);
    for (let i = 0; i < 12; i++) {
      const near = Math.min(i, 11 - i);
      sink(g, block(9 + i * 20.4, 86 - near * 11, 13, 22 + near * 11));
    }
    carve(g, [[-4, 24], [W + 4, 24]], 4);
  },
];

let shared: Texture | null = null;

/** 빨강은 파낸 홈, 초록은 홈에 낀 녹청이다. 얼마나 어둡고 푸른지는 재질이 바탕을 보고 고른다. */
export function decalTexture(): Texture {
  if (shared) return shared;
  const c = document.createElement('canvas');
  c.width = W * DECALS.cols;
  c.height = H * DECALS.rows;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  DRAW.forEach((draw, i) => {
    g.save();
    g.translate((i % DECALS.cols) * W, Math.floor(i / DECALS.cols) * H);
    g.beginPath();
    // 띠는 옆 칸까지 이어진다. 위아래만 멀리서 이웃과 섞이지 않게 비운다
    g.rect(0, 2, W, H - 4);
    g.clip();
    draw(g);
    g.restore();
  });
  shared = new CanvasTexture(c);
  shared.colorSpace = NoColorSpace;
  shared.minFilter = LinearMipmapLinearFilter;
  shared.magFilter = LinearFilter;
  shared.anisotropy = 8;
  return shared;
}
