// 황동을 구울 때 모양을 그리는 연장. 곧은 변, 마름모 못, 고리와 눈금뿐이다.

import type { Layer, Pen } from './forge';

export type Dot = readonly [x: number, y: number];

/** 도를 라디안으로. */
export const turn = (deg: number): number => (deg * Math.PI) / 180;
/** 점을 이은 모양의 속을 채운다. */
export const shape = (...dots: readonly Dot[]) => (g: Pen): void => {
  g.beginPath();
  for (const [x, y] of dots) g.lineTo(x, y);
  g.closePath();
  g.fill();
};
/** 여러 모양을 한 겹으로 그린다. */
export const all = (...draws: readonly ((g: Pen) => void)[]) => (g: Pen): void => draws.forEach((draw) => draw(g));
/** 마름모 못. */
export const stud = (x: number, y: number, r: number, tall = 1.25) => shape([x - r, y], [x, y - r * tall], [x + r, y], [x, y + r * tall]);
/** 고리나 그 토막. 각도는 오른쪽이 0이고 시계 방향으로 돈다. */
export const band = (x: number, y: number, r: number, width: number, from = 0, to = 360) => (g: Pen): void => {
  g.beginPath();
  g.arc(x, y, r, turn(from), turn(to));
  g.lineWidth = width;
  g.stroke();
};
/** 방사형으로 새긴 금. */
export const spokes = (x: number, y: number, r: number, count: number, long: (i: number) => number, width: (i: number) => number) => (g: Pen): void => {
  for (let i = 0; i < count; i++) {
    const [c, s] = [Math.cos(turn((i * 360) / count)), Math.sin(turn((i * 360) / count))];
    g.beginPath();
    g.moveTo(x + c * r, y + s * r);
    g.lineTo(x + c * (r - long(i)), y + s * (r - long(i)));
    g.lineWidth = width(i);
    g.stroke();
  }
};

/** 부러졌다가 어긋난 채 맞물린 금. (x, y)를 지나고, 한쪽 조각이 금을 따라 slip만큼 밀려나 있다. 이것을 만든 이들이 재던 시간이 부러진 자리다. */
export interface Fault { readonly x: number; readonly y: number; readonly slip: number; readonly gap: number }
/** 금은 어디에 났든 모두 같은 쪽으로 기운다. 하나의 금이 모든 계기를 지나갔다. */
const LEAN = turn(-64);
/** 금이 뻗은 쪽. */
const RUN: Dot = [Math.cos(LEAN), Math.sin(LEAN)];
/** 깨진 단면의 이. 한 칸의 길이와 깊이다. */
const JAG = { step: 5, deep: 1.7 };
const REACH = 1400;

/** 겹마다 금을 낸다. 밀려나는 쪽은 side가 1이면 오른쪽, -1이면 왼쪽이다. */
export function broken({ x, y, slip, gap }: Fault, side: 1 | -1, layers: readonly Layer[]): Layer[] {
  const [ux, uy] = RUN;
  const half = (g: Pen, s: 1 | -1): void => {
    const at = (along: number, off: number): Dot => [x + ux * along - uy * off, y + uy * along + ux * off];
    g.beginPath();
    for (let i = -REACH / JAG.step; i <= REACH / JAG.step; i++) g.lineTo(...at(i * JAG.step, s * gap * 0.5 + Math.sin(i * 12.9898) * Math.sin(i * 4.1414) * JAG.deep));
    g.lineTo(...at(REACH, s * REACH));
    g.lineTo(...at(-REACH, s * REACH));
    g.closePath();
    g.clip();
  };
  return layers.map((layer) => ({
    ...layer,
    draw: (g) => {
      for (const s of [1, -1] as const) {
        g.save();
        if (s === side) g.translate(ux * slip, uy * slip);
        half(g, s);
        layer.draw(g);
        g.restore();
      }
    },
  }));
}

/** 그늘이 번질 자리. */
export const PAD = 12;
