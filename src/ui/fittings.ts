// 싸우는 동안의 계기에 다는 황동 물건들. 모양은 여기서 그리고, 굽는 일은 forge.ts가 한다.
// 도시의 문틀과 거신의 갑주처럼 계단으로 깎은 면, 쐐기 끝, 마름모 못만 쓴다. 둥근 것은 재는 도구뿐이다.
import { forge, type Layer, type Pen } from './forge';
import { PAD, all, band, broken, shape, spokes, stud, turn } from './mould';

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

/** 조준 고리의 자. 다른 계기가 이 반지름에 맞춘다. scale은 네 쪽의 계기 바깥에 새긴 잔눈금이 서는 자리다. */
export const RING = { r: 114, band: 3.4, scale: 134 };
/** 고리가 부러졌다가 어긋난 채 맞물린 자리. 걸쇠 하나를 지나므로 값을 재는 자리는 온전하다. 가운데에서 잰다. */
const RING_FAULT = { x: Math.cos(turn(-45)) * RING.r, y: Math.sin(turn(-45)) * RING.r, slip: 5, gap: 1.8 };
/** 고리에 달린 걸쇠 넷. 계기는 걸쇠와 걸쇠 사이에 놓인다. */
const CLASP = { r: RING.r + 7, wide: 14, half: 6 };
export function ring(): OffscreenCanvas {
  const half = RING.scale + 12 + PAD;
  const four = [45, 135, 225, 315];
  const on = (draw: (deg: number) => (g: Pen) => void) => all(...four.map(draw));
  return forge(half * 2, half * 2, broken({ ...RING_FAULT, x: half + RING_FAULT.x, y: half + RING_FAULT.y }, 1, [
    { draw: on((deg) => band(half, half, CLASP.r, CLASP.wide, deg - CLASP.half, deg + CLASP.half)), rise: 2.6, bevel: 1.8 },
    { draw: on((deg) => band(half, half, CLASP.r + 2, 3.6, deg - CLASP.half + 2, deg + CLASP.half - 2)), rise: -2, bevel: 1.2, of: 'dark' },
    { draw: band(half, half, RING.r, RING.band), rise: 2.4, bevel: 1.6 },
    // 잔눈금. 쓸데없이 촘촘하다. 이것을 만든 이들은 재지 않아도 될 것까지 쟀다
    { draw: (g) => {
      for (const mid of [0, 90, 180, 270]) for (let i = -34; i <= 34; i++) {
        const [a, long] = [turn(mid + i * 1.1), i % 34 === 0 ? 10 : i % 10 === 0 ? 7.5 : i % 5 === 0 ? 5 : 2.6];
        g.beginPath();
        g.moveTo(half + Math.cos(a) * RING.scale, half + Math.sin(a) * RING.scale);
        g.lineTo(half + Math.cos(a) * (RING.scale + long), half + Math.sin(a) * (RING.scale + long));
        g.lineWidth = i % 5 === 0 ? 1.7 : 0.9;
        g.stroke();
      }
    }, rise: 1.4, bevel: 0.8 },
    { draw: on((deg) => stud(half + Math.cos(turn(deg)) * (RING.r - 2), half + Math.sin(turn(deg)) * (RING.r - 2), 4, 1)), rise: 2.2, bevel: 2.6 },
  ]));
}
/** 고리 안쪽에서 도는 눈금 테. 재는 자리마다 이가 났고, 별을 가리키던 갈고리 바늘이 셋 달렸다. */
export function bezel(): OffscreenCanvas {
  const r = RING.r - RING.band / 2 - 1;
  const half = r + PAD;
  const hook = (deg: number, long: number) => (g: Pen): void => {
    g.save();
    g.translate(half, half);
    g.rotate(turn(deg));
    shape([r - 1, -5], [r - 1, 5], [r - long * 0.5, 2.4], [r - long, 6.5], [r - long * 0.62, -1.4])(g);
    g.restore();
  };
  return forge(half * 2, half * 2, [
    { draw: band(half, half, r - 1.4, 2.8), rise: 1.6, bevel: 1.2 },
    { draw: spokes(half, half, r - 1, 72, (i) => (i % 6 === 0 ? 9 : i % 3 === 0 ? 5.5 : 3.5), (i) => (i % 6 === 0 ? 2 : 1.2)), rise: 1.6, bevel: 1 },
    { draw: all(hook(20, 20), hook(131, 15), hook(262, 17)), rise: 2, bevel: 1.8 },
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
