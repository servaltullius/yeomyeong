import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, type Texture } from 'three';

/** 표식 도안 한 장의 칸 나눔. 갈래마다 첫 칸과 칸 수. 여명과 묵언은 가운데의 정비 표식(shared)을 함께 쓰고, 이름은 저마다 따로 쓴다. */
export const DECALS = { cols: 4, rows: 8, sets: { hero: [0, 21], shared: [4, 17], foe: [4, 20], site: [24, 8] } } as const;

const W = 256;
const H = 128;
const INK = '#f00';
const ACCENT = '#0f0';
const NARROW = '"Bahnschrift SemiCondensed", Bahnschrift, "Arial Narrow", "Malgun Gothic", sans-serif';
const HANGUL = '"Malgun Gothic", "Noto Sans KR", sans-serif';

type Pen = CanvasRenderingContext2D;

function text(g: Pen, s: string, x: number, y: number, size: number, color = INK, family = NARROW, weight = 700): void {
  g.font = `${weight} ${size}px ${family}`;
  g.fillStyle = color;
  g.fillText(s, x, y, W - x - 6);
}

/** 읽히지 않을 만큼 작은 안내문. 가까이 가야 줄이 보인다. */
function small(g: Pen, x: number, y: number, w: number, lines: number, seed: number): void {
  g.fillStyle = INK;
  let k = seed;
  for (let i = 0; i < lines; i++) {
    let at = x;
    const end = x + w * (i === lines - 1 ? 0.6 : 1);
    while (at < end) {
      k = (k * 16807) % 2147483647;
      const n = 14 + (k % 34);
      g.fillRect(at, y + i * 11, Math.min(n, end - at), 3);
      at += n + 5;
    }
  }
}

function warn(g: Pen, x: number, y: number, r: number): void {
  g.strokeStyle = ACCENT;
  g.lineWidth = r * 0.16;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r, y + r * 0.8);
  g.lineTo(x - r, y + r * 0.8);
  g.closePath();
  g.stroke();
  g.fillStyle = ACCENT;
  g.fillRect(x - r * 0.09, y - r * 0.38, r * 0.18, r * 0.62);
  g.fillRect(x - r * 0.09, y + r * 0.36, r * 0.18, r * 0.18);
}

function stripes(g: Pen, x: number, y: number, w: number, h: number, step: number): void {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = ACCENT;
  for (let i = -h; i < w; i += step * 2) {
    g.beginPath();
    g.moveTo(x + i, y + h);
    g.lineTo(x + i + step, y + h);
    g.lineTo(x + i + step + h, y);
    g.lineTo(x + i + h, y);
    g.fill();
  }
  g.restore();
}

function bars(g: Pen, x: number, y: number, w: number, h: number, seed: number): void {
  g.fillStyle = INK;
  let k = seed;
  let at = x;
  while (at < x + w) {
    k = (k * 48271) % 2147483647;
    const n = 2 + (k % 6);
    g.fillRect(at, y, n, h);
    at += n + 2 + (k % 5);
  }
}

function arrow(g: Pen, x: number, y: number, r: number, turn: number, color = ACCENT): void {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, -r);
  g.lineTo(r * 0.8, r * 0.1);
  g.lineTo(r * 0.28, r * 0.1);
  g.lineTo(r * 0.28, r);
  g.lineTo(-r * 0.28, r);
  g.lineTo(-r * 0.28, r * 0.1);
  g.lineTo(-r * 0.8, r * 0.1);
  g.fill();
  g.restore();
}

const DRAW: readonly ((g: Pen) => void)[] = [
  // 여명
  (g) => { text(g, 'YM-07', 8, 78, 84); text(g, 'RELAY RECOVERY UNIT', 10, 112, 24, INK, NARROW, 400); },
  (g) => { bars(g, 8, 10, 236, 62, 17); text(g, 'RRU 07-2231-C', 8, 108, 32, INK, NARROW, 400); },
  (g) => { text(g, '07', 6, 116, 138); },
  (g) => { text(g, '여명', 8, 74, 78, INK, HANGUL, 800); text(g, 'DAWN', 12, 116, 38, ACCENT); },
  // 두 기체가 함께 쓰는 정비 표식
  (g) => { warn(g, 40, 62, 30); text(g, '주의', 84, 58, 46, ACCENT, HANGUL, 800); small(g, 86, 74, 150, 4, 71); },
  (g) => { text(g, '점검구', 8, 52, 46, INK, HANGUL, 800); small(g, 10, 68, 210, 5, 13); },
  (g) => { stripes(g, 4, 6, 248, 26, 18); text(g, 'NO STEP', 6, 88, 58); small(g, 8, 102, 180, 2, 91); },
  (g) => { arrow(g, 34, 62, 30, 0); text(g, 'HOIST', 78, 60, 46); text(g, '들어 올리는 곳', 80, 96, 26, INK, HANGUL, 600); },
  (g) => { text(g, '밟지 마시오', 6, 56, 44, INK, HANGUL, 800); text(g, 'KEEP OFF', 8, 112, 50, ACCENT); },
  (g) => { warn(g, 38, 44, 28); text(g, '고온', 80, 56, 48, ACCENT, HANGUL, 800); text(g, 'EXHAUST', 8, 112, 40); },
  (g) => { text(g, '전원 차단', 8, 48, 40, INK, HANGUL, 800); arrow(g, 226, 34, 24, Math.PI / 2); small(g, 10, 66, 220, 5, 47); },
  (g) => { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(62, 64, 48, 0, 7); g.moveTo(14, 64); g.lineTo(110, 64); g.moveTo(62, 16); g.lineTo(62, 112); g.stroke(); text(g, '무게중심', 122, 60, 30, INK, HANGUL, 700); small(g, 124, 74, 116, 3, 5); },
  (g) => { stripes(g, 4, 4, 248, 40, 24); small(g, 8, 60, 236, 5, 63); },
  (g) => { text(g, 'COOLANT', 6, 46, 44); small(g, 8, 60, 160, 5, 37); arrow(g, 214, 82, 28, Math.PI); },
  (g) => { g.fillStyle = ACCENT; g.fillRect(4, 8, 248, 16); text(g, 'SIGNAL IN', 6, 78, 54); small(g, 8, 92, 200, 3, 83); },
  (g) => { text(g, '3φ 440V', 6, 60, 60); small(g, 8, 76, 220, 4, 101); },
  (g) => { g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(10 + i * 48, 14, 30, 30); small(g, 10, 62, 230, 5, 107); },
  (g) => { text(g, '작동유', 8, 50, 44, INK, HANGUL, 800); text(g, 'HYD 21 MPa', 8, 104, 44); },
  (g) => { arrow(g, 40, 64, 40, Math.PI / 2); arrow(g, 118, 64, 40, Math.PI / 2); arrow(g, 196, 64, 40, Math.PI / 2); },
  (g) => { g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(8, 8, 238, 112); text(g, '취급 주의', 22, 60, 40, INK, HANGUL, 800); small(g, 24, 76, 200, 3, 59); },
  (g) => { text(g, 'LOCK', 6, 60, 60); arrow(g, 200, 42, 34, Math.PI, INK); small(g, 8, 78, 230, 4, 43); },
  // 묵언
  (g) => { text(g, '묵언', 8, 78, 84, INK, HANGUL, 800); text(g, 'JAMMER UNIT', 10, 114, 30, ACCENT); },
  (g) => { text(g, 'M-02', 6, 104, 116); },
  (g) => { text(g, 'A-3', 6, 100, 112); },
  // 시설
  (g) => { text(g, '07', 6, 120, 146); },
  (g) => { text(g, '발진장 3', 4, 88, 70, INK, HANGUL, 800); },
  (g) => { stripes(g, 0, 30, 256, 64, 40); },
  (g) => { text(g, '중계 2국', 4, 88, 70, INK, HANGUL, 800); },
  (g) => { text(g, 'B-12', 6, 112, 120); },
  (g) => { arrow(g, 62, 64, 58, -Math.PI / 2, INK); text(g, 'GATE 4', 128, 88, 60); },
  (g) => { warn(g, 62, 66, 52); text(g, '고압', 126, 88, 60, ACCENT, HANGUL, 800); },
  (g) => { text(g, '제한 60t', 4, 88, 66, INK, HANGUL, 800); },
];

let shared: Texture | null = null;

/** 빨강은 바탕과 대비되는 먹, 초록은 경고색이다. 색은 재질이 바탕을 보고 고른다. */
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
    g.rect(2, 2, W - 4, H - 4);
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
