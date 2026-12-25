// 싸우는 동안의 계기에 다는 황동 물건들. 모양은 여기서 그리고, 굽는 일은 forge.ts가 한다.
// 도시의 문틀과 거신의 갑주처럼 계단으로 깎은 면, 쐐기 끝, 마름모 못만 쓴다. 둥근 것은 재는 도구뿐이다.
import { forge, type Layer, type Pen } from './forge';
import { PAD, all, band, broken, shape, stud, turn, type Dot } from './mould';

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
/** 턱의 등에서 따로 움직이는 눈금. 싸우는 동안 상대의 몸 곁에 늘 떠 있으므로, 큰 눈금만 성기게 새긴다. */
export function rule(mid: number): OffscreenCanvas {
  const [w, h, x, y] = slice(mid);
  return forge(w, h, [
    { draw: band(x, y, JAW.scale - 0.4, 1.3, mid - 37.8, mid + 37.8), rise: 1.4, bevel: 0.8 },
    { draw: (g) => {
      for (let i = -3; i <= 3; i++) {
        const [a, long] = [turn(mid + i * 12.4), i % 3 === 0 ? 9 : 5];
        g.beginPath();
        g.moveTo(x + Math.cos(a) * JAW.scale, y + Math.sin(a) * JAW.scale);
        g.lineTo(x + Math.cos(a) * (JAW.scale + long), y + Math.sin(a) * (JAW.scale + long));
        g.lineWidth = 1.7;
        g.stroke();
      }
    }, rise: 1.4, bevel: 0.8 },
  ]);
}

/** 구역에서 싸울 때 맨 위에 걸리는 방위 창. 상대와 맞붙으면 그 자리에 상대의 막대(CREST)가 걸린다. 둘은 함께 나오지 않는다. */
export const TAPE = { half: 236, open: 20 };
export function tape(): OffscreenCanvas {
  const { half, open } = TAPE;
  const [w, h] = [half * 2 + 130, open + 44];
  const [mx, y] = [w / 2, PAD + 4 + open / 2];
  const [top, low] = [y - open / 2 - 3.5, y + open / 2 + 3.5];
  // 방위를 읽는 창은 온전하고, 오른쪽 날개만 부러져 내려앉았다
  return forge(w, h, broken({ x: mx + half + 17, y, slip: -4, gap: 1.8 }, 1, [
    { draw: shape([mx - half - 46, y], [mx - half - 18, y - 6], [mx - half - 8, top], [mx + half + 8, top], [mx + half + 18, y - 6], [mx + half + 46, y], [mx + half + 18, y + 6], [mx + half + 8, low], [mx - half - 8, low], [mx - half - 18, y + 6]), rise: 2.6, bevel: 1.8 },
    { draw: (g) => g.fillRect(mx - half, y - open / 2, half * 2, open), rise: -3, bevel: 1.4, of: 'dark' },
    { draw: shape([mx - 9, low - 6], [mx + 9, low - 6], [mx, low + 7]), rise: 3, bevel: 2.4 },
  ]));
}
/** 방위 창의 가운데가 그림의 위에서 내려온 만큼. */
export const TAPE_EYE = PAD + 4 + TAPE.open / 2;

/** 상대의 막대. 위의 홈은 내구, 밑의 가는 홈은 쌓인 울림이다. */
export const CREST = { half: 250, deep: 10, tone: { deep: 4, drop: 12 } };
export function crest(): OffscreenCanvas {
  const { half, deep, tone } = CREST;
  const [w, h] = [half * 2 + 110, deep + tone.drop + 50];
  const [mx, y] = [w / 2, CREST_EYE];
  const [top, low] = [y - deep / 2 - 3.5, y + tone.drop + tone.deep / 2 + 3];
  return forge(w, h, [
    { draw: shape([mx - half - 40, y], [mx - half - 6, top], [mx + half + 6, top], [mx + half + 40, y], [mx + half + 8, low], [mx - half - 8, low]), rise: 2.6, bevel: 1.8 },
    { draw: (g) => g.fillRect(mx - half, y - deep / 2, half * 2, deep), rise: -2.4, bevel: 1.2, of: 'dark' },
    { draw: (g) => g.fillRect(mx - half, y + tone.drop - tone.deep / 2, half * 2, tone.deep), rise: -2, bevel: 1, of: 'dark' },
  ]);
}
/** 내구 홈의 가운데가 그림의 위에서 내려온 만큼. */
export const CREST_EYE = PAD + 4 + CREST.deep / 2;

/** 무기를 들여다보는 둥근 창. 테의 홈에는 다시 차는 정도가 돈다. */
export const PORT = { r: 29, groove: 34, deep: 5 };
export function port(): OffscreenCanvas {
  const edge = PORT.groove + PORT.deep / 2 + 3.5;
  const half = edge + PAD;
  return forge(half * 2, half * 2, [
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
