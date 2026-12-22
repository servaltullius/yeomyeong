import { Color, type BufferAttribute, type BufferGeometry } from 'three';
import type { Paint } from './solid';

/** [바꿀 색, 새 색]. */
export type Swap = readonly [Paint, Paint];

/** 정해 둔 색을 칠한 정점만 갈아 칠한 새 덩어리를 만든다. */
export function repaint(from: BufferGeometry, list: readonly Swap[]): BufferGeometry {
  const out = from.clone();
  const color = out.getAttribute('color') as BufferAttribute;
  const surf = out.getAttribute('aSurf') as BufferAttribute;
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-4;
  const swaps = list.map(([a, b]) => ({ from: new Color(a.color), to: new Color(b.color), paint: b }));
  for (let i = 0; i < color.count; i++) {
    const swap = swaps.find((s) => near(color.getX(i), s.from.r) && near(color.getY(i), s.from.g) && near(color.getZ(i), s.from.b));
    if (!swap) continue;
    color.setXYZ(i, swap.to.r, swap.to.g, swap.to.b);
    surf.setX(i, swap.paint.metal);
    surf.setY(i, swap.paint.rough);
    surf.setZ(i, swap.paint.glow ?? 0);
  }
  return out;
}
