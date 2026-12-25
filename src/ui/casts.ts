// 싸우지 않는 동안의 화면에 다는 황동과 쇠. 넓은 면은 검게 식은 쇠, 손이 닿는 모서리와 재는 자리는 닳은 황동이다.
import { DENSE, forge, wideOf, type Art, type Layer, type Pen } from './forge';
import { PAD, all, band, broken, shape, spokes, stud, turn, type Dot, type Fault } from './mould';
import { FAMILY, LIVE } from './scope';

const rect = (x: number, y: number, w: number, h: number) => (g: Pen): void => g.fillRect(x, y, w, h);

/** 직각으로 꺾여 들어가는 띠 무늬 한 마디. 성문에 새긴 것과 같다. */
const maze = (x: number, y: number, size: number, flip: boolean) => (g: Pen): void => {
  const u = size / 6;
  const at = (dots: readonly Dot[]): void => {
    g.beginPath();
    for (const [a, b] of dots) g.lineTo(x + (flip ? 6 - a : a) * u, y + b * u);
    g.lineWidth = u * 0.8;
    g.lineJoin = 'miter';
    g.stroke();
  };
  at([[0, 5.4], [5.4, 5.4], [5.4, 0.6], [1.4, 0.6], [1.4, 3.8], [3.6, 3.8], [3.6, 2.2]]);
};

/** 세로로 선 자. 판의 가장자리에 서서 칸을 나눈다. 폭 안에서 눈금은 왼쪽으로 난다. */
const RAIL = { wide: 14 };
export function rail(long: number): OffscreenCanvas {
  const [w, x] = [RAIL.wide + PAD * 2, PAD];
  const marks = (g: Pen): void => {
    for (let y = 0; y <= long; y += 9) g.fillRect(x + (y % 45 === 0 ? 0 : 4), y, y % 45 === 0 ? 8 : 4, y % 45 === 0 ? 2 : 1.2);
  };
  return forge(w, long, [
    { draw: rect(x, -8, RAIL.wide, long + 16), rise: 2, bevel: 1.6, of: 'iron' },
    { draw: rect(x + 9, -8, 5, long + 16), rise: 2, bevel: 1.8 },
    { draw: marks, rise: 1.2, bevel: 0.8 },
  ]);
}

/** 화면을 가로지르는 문지방. 출격하는 줄과 결과의 단추가 이 위에 놓인다. 아래는 화면 밖으로 이어진다. */
const SILL = { high: 92, lip: 12 };
export function sill(long: number): OffscreenCanvas {
  const [top, h] = [PAD, SILL.high + PAD];
  const mid = long / 2;
  const step = 34;
  const row = (g: Pen): void => {
    for (let i = 0; mid - 90 - step * (i + 1) > 0; i++) for (const s of [-1, 1]) maze(s < 0 ? mid - 90 - step * (i + 1) : mid + 90 + step * i, top + SILL.high - 20, 26, s > 0)(g);
  };
  return forge(long, h, [
    { draw: rect(-8, top, long + 16, SILL.high + 20), rise: 3, bevel: 2, of: 'iron' },
    { draw: rect(-8, top, long + 16, 6), rise: 2.2, bevel: 2 },
    { draw: rect(-8, top + SILL.lip, long + 16, SILL.high - SILL.lip - 26), rise: -3, bevel: 2.4, of: 'dark' },
    { draw: row, rise: -1.2, bevel: 0.9, of: 'iron' },
    { draw: all(shape([mid - 60, top + 1], [mid + 60, top + 1], [mid + 40, top - 6], [mid - 40, top - 6]), stud(mid, top + 1, 9, 1)), rise: 2.6, bevel: 3 },
  ]);
}

/** 네 귀퉁이가 계단으로 물린 틀. CSS가 귀퉁이만 남기고 변을 늘여 쓴다. */
const CARD = { size: 220, corner: 54, rim: 7 };
export function card(): OffscreenCanvas {
  const { size, corner: c, rim } = CARD;
  const p = PAD - 4;
  const four = (draw: (g: Pen) => void) => (g: Pen): void => {
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
      g.save();
      g.translate(sx > 0 ? 0 : size, sy > 0 ? 0 : size);
      g.scale(sx, sy);
      draw(g);
      g.restore();
    }
  };
  const edge = (from: number, width: number) => (g: Pen): void => {
    g.lineWidth = width;
    g.strokeRect(from + width / 2, from + width / 2, size - from * 2 - width, size - from * 2 - width);
  };
  return forge(size, size, [
    { draw: edge(p + 3, rim), rise: 2, bevel: 1.8, of: 'iron' },
    { draw: edge(p + 3, 2), rise: 1.4, bevel: 1 },
    // 귀퉁이의 겹친 걸쇠
    { draw: four(shape([p - 2, p - 2], [c - 8, p - 2], [c - 14, p + 11], [p + 26, p + 11], [p + 26, p + 18], [p + 18, p + 26], [p + 11, p + 26], [p + 11, c - 14], [p - 2, c - 8])), rise: 2.6, bevel: 2.2 },
    { draw: four((g) => {
      g.lineWidth = 2;
      g.beginPath();
      for (const [x, y] of [[c - 18, p + 5], [p + 5, p + 5], [p + 5, c - 18]] as const) g.lineTo(x, y);
      g.stroke();
    }), rise: -1.6, bevel: 0.9, of: 'dark' },
    { draw: four(stud(p + 18, p + 18, 6, 1)), rise: 2.6, bevel: 3 },
  ]);
}

/** 고른 줄의 왼쪽 끝에 물리는 쐐기. */
export function mark(): OffscreenCanvas {
  const [w, h] = [40 + PAD, 34 + PAD * 2];
  const y = h / 2;
  return forge(w, h, [
    { draw: shape([0, y - 15], [12, y - 15], [18, y - 7], [28, y - 7], [40, y], [28, y + 7], [18, y + 7], [12, y + 15], [0, y + 15]), rise: 3, bevel: 2.4 },
    { draw: stud(15, y, 6.5, 1.1), rise: -2.6, bevel: 1.6, of: 'dark' },
  ]);
}

/** 양 끝이 쐐기인 명판. 가장 큰 일을 하는 단추 하나에만 쓴다. CSS가 가운데를 늘여 쓴다. */
const PLATE = { wide: 220, high: 74, end: 46 };
export function plate(): OffscreenCanvas {
  const { wide, high, end } = PLATE;
  const [y, top, low] = [high / 2, PAD - 4, high - PAD + 4];
  const hull = (d: number): Dot[] => [[6 + d * 1.6, y], [end - 14 + d, y - 14], [end - 14 + d, top + 6 + d * 0.4], [end - 6 + d, top + d], [wide - end + 6 - d, top + d], [wide - end + 14 - d, top + 6 + d * 0.4], [wide - end + 14 - d, y - 14], [wide - 6 - d * 1.6, y], [wide - end + 14 - d, y + 14], [wide - end + 14 - d, low - 6 - d * 0.4], [wide - end + 6 - d, low - d], [end - 6 + d, low - d], [end - 14 + d, low - 6 - d * 0.4], [end - 14 + d, y + 14]];
  return forge(wide, high, [
    { draw: shape(...hull(0)), rise: 3.4, bevel: 2.4 },
    { draw: shape(...hull(7)), rise: -3, bevel: 1.8, of: 'dark' },
  ]);
}

/** 값을 돌리는 손잡이. 왼쪽을 가리킨다. */
export function knob(): OffscreenCanvas {
  const [w, h] = [26 + PAD * 2, 36 + PAD * 2];
  const [x, y] = [PAD, h / 2];
  return forge(w, h, [
    { draw: shape([x, y], [x + 16, y - 18], [x + 26, y - 18], [x + 19, y], [x + 26, y + 18], [x + 16, y + 18]), rise: 3, bevel: 2.6 },
  ]);
}

/** 압력계의 얼굴. 바늘과 붉은 칸은 화면이 그 위에 긋는다. */
export const FACE = { r: 58, half: 66 + PAD };
export function face(): OffscreenCanvas {
  const { r, half } = FACE;
  return forge(half * 2, half * 2, [
    { draw: band(half, half, r + 4, 10), rise: 2.6, bevel: 2, of: 'iron' },
    { draw: band(half, half, r + 7, 4), rise: 1.8, bevel: 1.6 },
    { draw: (g) => { g.beginPath(); g.arc(half, half, r - 1, 0, 7); g.fill(); }, rise: 0.01, bevel: 1, of: 'dark' },
    { draw: (g) => {
      g.save();
      g.beginPath();
      g.moveTo(half, half);
      g.arc(half, half, r + 4, turn(149), turn(391));
      g.clip();
      spokes(half, half, r, 36, (i) => (i % 3 ? 5 : 9), (i) => (i % 3 ? 1.3 : 2.2))(g);
      g.restore();
    }, rise: 1.6, bevel: 1 },
  ]);
}

/** 화면 왼쪽에 걸친 큰 고리. 가운데는 화면 밖에 있다. */
export const ORBIT = { r: 640, inner: 592, groove: 620, wide: 24, outer: 656, clasps: [-45, -15, 15, 45] };
/** 고리가 부러진 자리. 고리의 가운데에서 잰다. 위쪽 조각이 밀려나 있다. */
const ORBIT_FAULT: Fault = { x: Math.cos(turn(-26)) * 624, y: Math.sin(turn(-26)) * 624, slip: 13, gap: 3 };
/** 고리의 가운데가 화면 왼쪽 끝에서 떨어진 만큼. */
export const ORBIT_HUB = -150;
/** 그림의 오른쪽 끝이 고리의 가운데에서 떨어진 만큼. */
const ORBIT_TO = ORBIT.outer + 14 + PAD;
/** 높이가 high인 화면에서 고리가 보이기 시작하는 곳. 고리의 가운데에서 잰다. 화면의 위아래 끝에서 가장 왼쪽이고, 갈라져 어긋날 때 밀려 들어올 만큼 더 둔다. */
const orbitFrom = (high: number): number => Math.max(Math.sqrt(Math.max((ORBIT.inner - 8) ** 2 - (high / 2) ** 2, 0)) - 80, -ORBIT_HUB - 80);
export function orbit(high: number): OffscreenCanvas {
  const { r, inner, groove, wide, outer, clasps } = ORBIT;
  const from = orbitFrom(high);
  const [w, h] = [Math.ceil(ORBIT_TO - from), high];
  const [x, y] = [w - ORBIT_TO, h / 2];
  const each = (draw: (deg: number) => (g: Pen) => void) => all(...clasps.map(draw));
  const arc = (at: number, width: number) => band(x, y, at, width, -90, 90);
  const layers: Layer[] = [
    { draw: arc((inner + outer) / 2 - 6, outer - inner - 12), rise: 3, bevel: 2, of: 'iron' },
    { draw: arc(groove, wide), rise: -3, bevel: 1.8, of: 'dark' },
    { draw: arc(r, 7), rise: 2.6, bevel: 2.2 },
    { draw: arc(inner + 4, 5), rise: 2.2, bevel: 1.8 },
    { draw: each((deg) => band(x, y, (inner + outer) / 2 + 1, outer - inner + 14, deg - 1.7, deg + 1.7)), rise: 3.4, bevel: 2.6 },
    { draw: each((deg) => band(x, y, (inner + outer) / 2 + 1, outer - inner - 4, deg - 0.75, deg + 0.75)), rise: -2.6, bevel: 1.6, of: 'dark' },
    { draw: each((deg) => stud(x + Math.cos(turn(deg)) * (outer + 1), y + Math.sin(turn(deg)) * (outer + 1), 8, 1)), rise: 3, bevel: 4 },
  ];
  return forge(w, h, broken({ ...ORBIT_FAULT, x: x + ORBIT_FAULT.x, y: y + ORBIT_FAULT.y }, -1, layers));
}
/** 고리의 가운데가 그림의 가운데에서 떨어진 만큼. */
export const orbitHub = (art: Art): number => wideOf(art) / 2 - ORBIT_TO;

/** 홈을 따라 미끄러지며 고른 것을 가리키는 바늘. 오른쪽을 가리킨다. */
export function pointer(): OffscreenCanvas {
  const [w, h] = [96 + PAD * 2, 44 + PAD * 2];
  const [x, y] = [PAD, h / 2];
  return forge(w, h, [
    { draw: shape([x, y - 13], [x + 40, y - 20], [x + 48, y - 12], [x + 62, y - 7], [x + 96, y], [x + 62, y + 7], [x + 48, y + 12], [x + 40, y + 20], [x, y + 13]), rise: 4, bevel: 3 },
    { draw: stud(x + 34, y, 12, 1), rise: -3, bevel: 2, of: 'dark' },
  ]);
}

/** 이 게임의 이름만 그린 글꼴. 다른 글에 쓰면 낱말 가운데 몇 글자만 튀므로 제목을 주조할 때만 부른다. */
export const TITLE = 'Yeomyeong Title';
/** 획의 굵기가 고른 고딕이라야 홈을 파도 획이 남는다. 더 굵으면 테가 획 사이를 메운다. */
const fontOf = (size: number, face?: string): string => `600 ${size}px ${face === 'title' ? `"${TITLE}", ` : ''}${FAMILY}`;

/** 글자를 가로지른 금이 밀려난 만큼과 벌어진 틈. 글자의 크기에 견준 것이다. */
const CLEFT = { slip: 0.05, gap: 0.016 };
/** 글의 폭에서 crack(0~1)만큼 온 곳이 부러진 글자. 0이면 온전하다. x와 y는 글의 왼쪽 끝과 가운데 높이다. */
const cleave = (layers: readonly Layer[], crack: number, x: number, y: number, wide: number, size: number): readonly Layer[] =>
  crack === 0 ? layers : broken({ x: x + wide * crack, y, slip: size * CLEFT.slip, gap: Math.max(size * CLEFT.gap, 1.8) }, 1, layers);

/** 주조한 글자의 홈에 찬 빛. letters와 같은 크기로 나와 그대로 겹친다. */
export const VEIN = 'vein/';
export function vein(text: string, size: number, face = '', crack = 0): OffscreenCanvas {
  const [side, y] = [size * 0.1 + PAD, size * 0.62 + PAD / 2];
  const ruler = new OffscreenCanvas(1, 1).getContext('2d')!;
  const font = fontOf(size, face);
  ruler.font = font;
  const long = ruler.measureText(text).width;
  const [w, h] = [long + side * 2, size * 1.24 + PAD];
  const blank = (): [OffscreenCanvas, Pen] => {
    const c = new OffscreenCanvas(Math.ceil(w * DENSE), Math.ceil(h * DENSE));
    const g = c.getContext('2d')!;
    g.scale(DENSE, DENSE);
    return [c, g];
  };
  const [core, g] = blank();
  Object.assign(g, { font, textBaseline: 'middle', lineJoin: 'miter', miterLimit: 2, fillStyle: '#c9fff2', lineWidth: size * 0.075 });
  const glow = (on: Pen): void => {
    on.globalCompositeOperation = 'source-over';
    on.fillText(text, side, y);
    on.globalCompositeOperation = 'destination-out';
    on.strokeText(text, side, y);
  };
  // 글자가 부러진 자리는 빛도 부러진다
  for (const { draw } of cleave([{ draw: glow, rise: 1, bevel: 1 }], crack, side, y, long, size)) draw(g);
  const [out, on] = blank();
  // 홈에서 넘친 빛이 획의 둘레로 번진다
  for (const [soft, alpha] of [[size * 0.09, 0.9], [size * 0.03, 1]] as const) {
    on.filter = `blur(${soft}px)`;
    on.globalAlpha = alpha;
    on.fillStyle = LIVE;
    on.drawImage(core, 0, 0, w, h);
  }
  on.filter = 'none';
  on.globalAlpha = 1;
  on.drawImage(core, 0, 0, w, h);
  return out;
}

/** 홈의 양옆에 남기는 황동의 두께. 글자의 크기에 견준 것이다. 획이 굵은 글일수록 넉넉히 남겨야 홈이 획을 다 먹지 않는다. */
const RIM = { title: 0.047, plain: 0.1 };

/** 글자를 두꺼운 황동으로 주조한다. 획의 가운데에는 빛이 흐를 홈을 판다. */
export function letters(text: string, size: number, face = '', crack = 0): OffscreenCanvas {
  const font = fontOf(size, face);
  const ruler = new OffscreenCanvas(1, 1).getContext('2d')!;
  ruler.font = font;
  const long = ruler.measureText(text).width;
  const [side, y] = [size * 0.1 + PAD, size * 0.62 + PAD / 2];
  const write = (g: Pen, edge: number): void => {
    g.font = font;
    g.textBaseline = 'middle';
    g.lineJoin = 'miter';
    g.miterLimit = 2;
    g.lineWidth = edge;
    g.strokeText(text, side, y);
    g.fillText(text, side, y);
  };
  const layers: Layer[] = [
    { draw: (g) => write(g, size * 0.05), rise: 4, bevel: 2.2 },
    { draw: (g) => {
      write(g, 0.1);
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = size * (face === 'title' ? RIM.title : RIM.plain);
      g.strokeText(text, side, y);
      g.globalCompositeOperation = 'source-over';
    }, rise: -3, bevel: 1.2, of: 'dark' },
  ];
  return forge(long + side * 2, size * 1.24 + PAD, cleave(layers, crack, side, y, long, size));
}
