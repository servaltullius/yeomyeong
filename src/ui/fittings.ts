// 싸우는 동안의 계기에 다는 황동 물건들. 모양은 여기서 그리고, 굽는 일은 forge.ts가 한다.
// 도시의 문틀과 거신의 갑주처럼 계단으로 깎은 면, 쐐기 끝, 마름모 못만 쓴다. 둥근 것은 재는 도구뿐이다.
import { forge, type Layer, type Pen } from './forge';
import { PAD, all, band, broken, shape, spokes, stud, turn, type Dot } from './mould';

/** 내 몸의 막대. 양 끝이 쐐기인 홈이고, 계기의 막대가 이 안에 찬다. long은 홈의 길이, deep은 홈의 높이다. */
export const HULL = { long: 330, deep: 13 };
export function hull(): OffscreenCanvas {
  const { long, deep } = HULL;
  const rim = Math.max(deep * 0.34, 4);
  const tip = deep + rim * 2.4;
  const [w, h] = [long + (rim + tip + PAD) * 2, deep + rim * 2 + PAD * 2];
  const [x0, x1, y] = [PAD, w - PAD, h / 2];
  const high = deep / 2 + rim;
  const layers: Layer[] = [
    { draw: shape([x0, y], [x0 + tip * 0.62, y - high * 0.62], [x0 + tip, y - high * 0.62], [x0 + tip + rim * 0.4, y - high], [x1 - tip - rim * 0.4, y - high], [x1 - tip, y - high * 0.62], [x1 - tip * 0.62, y - high * 0.62], [x1, y], [x1 - tip * 0.62, y + high * 0.62], [x1 - tip, y + high * 0.62], [x1 - tip - rim * 0.4, y + high], [x0 + tip + rim * 0.4, y + high], [x0 + tip, y + high * 0.62], [x0 + tip * 0.62, y + high * 0.62]), rise: 3, bevel: 2 },
    { draw: (g) => g.fillRect(x0 + tip + rim, y - deep / 2, long, deep), rise: -3, bevel: 1.2, of: 'dark' },
    { draw: all(stud(x0 + tip * 0.66, y, high * 0.34), stud(x1 - tip * 0.66, y, high * 0.34)), rise: 2, bevel: 3 },
  ];
  return forge(w, h, layers);
}

/** 조준 고리의 자. 고리는 네 턱으로 갈라지고, 다물면 이 반지름의 온전한 원이 된다. bite는 턱의 안쪽 날, scale은 등에 새긴 잔눈금이 서는 자리다. */
export const JAW = { r: 114, band: 3.4, bite: 97, scale: 134 };
/** 턱이 선 쪽(도). 오른쪽이 0이고 시계 방향으로 돈다. 턱마다 빛을 받는 면이 달라 따로 굽고, 이 수가 그림의 이름 뒤에 붙는다. */
export const JAWS = [-90, 0, 90, 180] as const;
export type Mid = (typeof JAWS)[number];
/** 턱과 잔눈금을 굽는 그림의 자. 호의 가운데에서 잰 안쪽 끝과 바깥 끝, 턱이 선 쪽에서 양옆으로 벌어진 각도다. */
const SLICE = { near: 60, far: 152, half: 50 };
const [LONG, DEEP] = [SLICE.far * Math.sin(turn(SLICE.half)) * 2, SLICE.far - SLICE.near];
/** mid쪽(도)에 선 턱의 그림. 호의 가운데가 그림의 가운데에서 떨어진 만큼이 hub다. */
export function seated(mid: number): Dot {
  const out = (SLICE.near + SLICE.far) / 2;
  return [-Math.round(Math.cos(turn(mid))) * out, -Math.round(Math.sin(turn(mid))) * out];
}
/** 그림의 폭과 높이, 그 안에서 호의 가운데가 놓이는 자리. */
function slice(mid: number): readonly [w: number, h: number, x: number, y: number] {
  const [ux, uy] = seated(mid);
  const [w, h] = [(uy ? LONG : DEEP) + PAD * 2, (uy ? DEEP : LONG) + PAD * 2];
  return [w, h, w / 2 + ux, h / 2 + uy];
}
/** 턱의 끝에 달린 걸쇠. 이웃한 턱의 걸쇠와 맞물려 고리를 닫는다. 각도는 이웃과 만나는 자리에서 잰다. */
const CLASP = { r: JAW.r + 7, wide: 14, from: 0.6, to: 6.4 };
/**
 * 재는 집게의 턱 하나. 양 끝의 걸쇠에서 안쪽으로 날이 서고, 그 사이의 등에 계기가 앉는다.
 * 위쪽 턱은 한쪽 걸쇠가 부러졌다가 어긋난 채 맞물려 있다. 값을 재는 자리는 온전하다.
 */
export function jaw(mid: number): OffscreenCanvas {
  const [w, h, x, y] = slice(mid);
  const at = (deg: number, r: number): Dot => [x + Math.cos(turn(deg)) * r, y + Math.sin(turn(deg)) * r];
  const both = (draw: (end: number, s: 1 | -1) => (g: Pen) => void) => all(draw(mid - 45, 1), draw(mid + 45, -1));
  const layers: Layer[] = [
    // 날. 걸쇠에서 가운데 쪽으로 계단지며 좁아진다
    { draw: both((end, s) => shape(at(end + s * 0.6, JAW.r + 1), at(end + s * 0.8, JAW.bite), at(end + s * 3.2, JAW.bite + 6), at(end + s * 3.8, JAW.r - 6), at(end + s * 9, JAW.r - 4), at(end + s * 11, JAW.r + 1))), rise: 2.6, bevel: 1.8 },
    { draw: both((end, s) => band(x, y, CLASP.r, CLASP.wide, Math.min(end + s * CLASP.from, end + s * CLASP.to), Math.max(end + s * CLASP.from, end + s * CLASP.to))), rise: 2.6, bevel: 1.8 },
    { draw: both((end, s) => band(x, y, CLASP.r + 2, 3.6, Math.min(end + s * 1.8, end + s * 5), Math.max(end + s * 1.8, end + s * 5))), rise: -2, bevel: 1.2, of: 'dark' },
    { draw: band(x, y, JAW.r, JAW.band, mid - 44.4, mid + 44.4), rise: 2.4, bevel: 1.6 },
    { draw: both((end, s) => stud(...at(end + s * 7.6, JAW.r - 1), 3.4, 1)), rise: 2.2, bevel: 2.6 },
  ];
  const [fx, fy] = at(-49.4, JAW.r);
  return forge(w, h, mid === -90 ? broken({ x: fx, y: fy, slip: 5, gap: 1.8 }, 1, layers) : layers);
}
/** 턱의 등에서 따로 움직이는 잔눈금. 쓸데없이 촘촘하다. 이것을 만든 이들은 재지 않아도 될 것까지 쟀다. */
export function rule(mid: number): OffscreenCanvas {
  const [w, h, x, y] = slice(mid);
  return forge(w, h, [
    { draw: band(x, y, JAW.scale - 0.4, 1.3, mid - 37.8, mid + 37.8), rise: 1.4, bevel: 0.8 },
    { draw: (g) => {
      for (let i = -34; i <= 34; i++) {
        const [a, long] = [turn(mid + i * 1.1), i % 34 === 0 ? 10 : i % 10 === 0 ? 7.5 : i % 5 === 0 ? 5 : 2.6];
        g.beginPath();
        g.moveTo(x + Math.cos(a) * JAW.scale, y + Math.sin(a) * JAW.scale);
        g.lineTo(x + Math.cos(a) * (JAW.scale + long), y + Math.sin(a) * (JAW.scale + long));
        g.lineWidth = i % 5 === 0 ? 1.7 : 0.9;
        g.stroke();
      }
    }, rise: 1.4, bevel: 0.8 },
  ]);
}

/** 맨 위의 계기. 방위를 읽는 창 하나와, 그 밑에 매달린 상대의 막대다. */
export const LINTEL = { half: 320, open: 24, foe: { half: 250, deep: 11, drop: 30 }, tone: { deep: 4, drop: 43 } };
export function lintel(): OffscreenCanvas {
  const { half, open, foe, tone } = LINTEL;
  const [w, h] = [half * 2 + 190, open + 100];
  const [mx, y] = [w / 2, PAD + 6 + open / 2];
  const both = (draw: (s: 1 | -1) => (g: Pen) => void) => all(draw(-1), draw(1));
  const [top, low] = [y - open / 2 - 5, y + open / 2 + 5];
  const under = y + tone.drop + tone.deep / 2 + 4;
  // 방위를 읽는 창은 온전하고, 오른쪽 날개만 부러져 내려앉았다
  return forge(w, h, broken({ x: mx + half + 25, y, slip: -5, gap: 1.8 }, 1, [
    { draw: shape([mx - half - 74, y], [mx - half - 44, y - 8], [mx - half - 26, y - 8], [mx - half - 14, top], [mx + half + 14, top], [mx + half + 26, y - 8], [mx + half + 44, y - 8], [mx + half + 74, y], [mx + half + 44, y + 8], [mx + half + 26, y + 8], [mx + half + 14, low], [mx - half - 14, low], [mx - half - 26, y + 8], [mx - half - 44, y + 8]), rise: 3, bevel: 2 },
    { draw: shape([mx - foe.half - 52, low - 3], [mx + foe.half + 52, low - 3], [mx + foe.half + 30, y + foe.drop - 4], [mx + foe.half + 16, under], [mx - foe.half - 16, under], [mx - foe.half - 30, y + foe.drop - 4]), rise: 2.4, bevel: 2 },
    { draw: (g) => g.fillRect(mx - half, y - open / 2, half * 2, open), rise: -3, bevel: 1.4, of: 'dark' },
    { draw: (g) => g.fillRect(mx - foe.half, y + foe.drop - foe.deep / 2, foe.half * 2, foe.deep), rise: -2.4, bevel: 1.2, of: 'dark' },
    { draw: (g) => g.fillRect(mx - foe.half, y + tone.drop - tone.deep / 2, foe.half * 2, tone.deep), rise: -2, bevel: 1, of: 'dark' },
    { draw: both((s) => all(stud(mx + s * (half + 34), y, 6), stud(mx + s * (half + 54), y, 3.4), stud(mx + s * (foe.half + 20), y + foe.drop + 2, 5.5))), rise: 2.4, bevel: 3 },
    { draw: all(shape([mx - 13, low - 9], [mx + 13, low - 9], [mx + 5, low - 2], [mx, low + 10], [mx - 5, low - 2]), shape([mx - 9, top + 8], [mx + 9, top + 8], [mx, top + 15])), rise: 3.4, bevel: 3 },
  ]));
}
/** 계기를 놓는 자리. 방위 창의 가운데가 그림의 위에서 이만큼 내려온 곳이다. */
export const LINTEL_EYE = PAD + 6 + LINTEL.open / 2;

/** 무기를 들여다보는 둥근 창. 테의 홈에는 다시 차는 정도가 돈다. */
export const PORT = { r: 34, groove: 39.5, deep: 5 };
export function port(): OffscreenCanvas {
  const edge = PORT.groove + PORT.deep / 2 + 3.5;
  const half = edge + PAD;
  return forge(half * 2, half * 2, [
    { draw: spokes(half, half, edge + 5, 60, (i) => (i % 5 === 0 ? 5 : 2.6), (i) => (i % 5 === 0 ? 1.6 : 0.9)), rise: 1.4, bevel: 0.8 },
    { draw: all(band(half, half, PORT.r + (edge - PORT.r) / 2, edge - PORT.r), ...[0, 90, 180, 270].map((deg) => (g: Pen): void => {
      g.save();
      g.translate(half, half);
      g.rotate(turn(deg));
      shape([edge - 3, -7], [edge + 5, 0], [edge - 3, 7])(g);
      g.restore();
    })), rise: 2.6, bevel: 1.6 },
    { draw: (g) => { g.beginPath(); g.arc(half, half, PORT.r + 0.5, 0, 7); g.fill(); }, rise: 0.01, bevel: 1, of: 'dark' },
    { draw: band(half, half, PORT.groove, PORT.deep), rise: -2.4, bevel: 1.2, of: 'dark' },
  ]);
}

/** 무기 창 넷을 한 덩이로 묶는 쇠. 가운데의 못에서 네 창으로 팔이 뻗는다. 창의 가운데끼리 떨어진 만큼에 맞춘다. */
export const YOKE = { wide: 172, high: 104 };
export function yoke(): OffscreenCanvas {
  const [w, h] = [YOKE.wide + PAD * 2, YOKE.high + PAD * 2];
  const [x, y] = [w / 2, h / 2];
  const long = Math.hypot(YOKE.wide, YOKE.high);
  const [dx, dy] = [YOKE.wide / long, YOKE.high / long];
  const arm = (thick: number, from: number, to: number) => (g: Pen): void => {
    g.lineWidth = thick;
    g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      g.moveTo(x + sx * dx * from, y + sy * dy * from);
      g.lineTo(x + sx * dx * to, y + sy * dy * to);
    }
    g.stroke();
  };
  return forge(w, h, [
    { draw: arm(9, 0, 62), rise: 2.6, bevel: 1.8, of: 'iron' },
    { draw: arm(2.4, 16, 60), rise: 1.6, bevel: 1.2 },
    { draw: stud(x, y, 15, 1.1), rise: 3, bevel: 2.6 },
    { draw: stud(x, y, 7, 1.1), rise: -2.4, bevel: 1.4, of: 'dark' },
  ]);
}

/** 보석이 박히는 거미발. */
export function socket(): OffscreenCanvas {
  const half = 13 + PAD;
  return forge(half * 2, half * 2, [
    { draw: stud(half, half, 12, 1.2), rise: 2.6, bevel: 2 },
    { draw: stud(half, half, 7, 1.2), rise: -2.4, bevel: 1.2, of: 'dark' },
  ]);
}

/** 떨어진 부품을 알리는 명판. 왼쪽에 키가 앉는 자리가 있고, 아래의 홈에는 누른 만큼 찬다. */
export const PLAQUE = { wide: 340, high: 84, well: { long: 292, deep: 5, drop: 30 } };
export function plaque(): OffscreenCanvas {
  const { wide, high, well } = PLAQUE;
  const [w, h] = [wide + 60, high + PAD * 2];
  const [mx, my] = [w / 2, h / 2];
  const [l, r, t, b] = [mx - wide / 2, mx + wide / 2, my - high / 2, my + high / 2];
  const hull = (d: number): Layer['draw'] => shape([l - 20 + d * 1.5, my], [l - 6 + d, my - 14], [l - 6 + d, t + 12], [l + 6 + d, t + d], [r - 6 - d, t + d], [r + 6 - d, t + 12], [r + 6 - d, my - 14], [r + 20 - d * 1.5, my], [r + 6 - d, my + 14], [r + 6 - d, b - 12], [r - 6 - d, b - d], [l + 6 + d, b - d], [l - 6 + d, b - 12], [l - 6 + d, my + 14]);
  return forge(w, h, [
    { draw: hull(0), rise: 3, bevel: 2.2 },
    { draw: hull(6), rise: -2.6, bevel: 1.6, of: 'dark' },
    { draw: (g) => g.fillRect(mx - well.long / 2 - 4, my + well.drop - well.deep / 2 - 3, well.long + 8, well.deep + 6), rise: 2, bevel: 1.4 },
    { draw: (g) => g.fillRect(mx - well.long / 2, my + well.drop - well.deep / 2, well.long, well.deep), rise: -2, bevel: 1, of: 'dark' },
  ]);
}
