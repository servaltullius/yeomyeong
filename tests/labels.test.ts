import { describe, expect, it } from 'vitest';
import { crosses, pile, seat, type Box } from '../src/ui/labels';
import type { Spot } from '../src/ui/scope';

const box = (left: number, top: number, wide = 60, high = 24): Box => ({ left, right: left + wide, top, bottom: top + high });

describe('이름표 앉히기', () => {
  it('선이 상자를 지나는지는, 선을 잘게 나눠 점마다 물은 것과 같다', () => {
    const b = box(0, 0);
    for (let i = 0; i < 4000; i++) {
      const [ax, ay, bx, by] = [0, 1, 2, 3].map((k) => Math.sin(i * (k + 1.7) * 12.9898) * 90) as [number, number, number, number];
      const inside = Array.from({ length: 2001 }, (_, k) => k / 2000).some((t) => {
        const [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
        return x > b.left && x < b.right && y > b.top && y < b.bottom;
      });
      // 모서리를 스치기만 한 선은 점으로는 놓칠 수 있다
      if (inside) expect(crosses([ax, ay], [bx, by], b)).toBe(true);
      else if (crosses([ax, ay], [bx, by], b)) expect(crosses([ax, ay], [bx, by], { left: b.left + 0.2, right: b.right - 0.2, top: b.top + 0.2, bottom: b.bottom - 0.2 })).toBe(false);
    }
  });

  it('곧은 선이 상자의 옆을 지나면 가리지 않고, 가운데를 지나면 가린다', () => {
    expect(crosses([-50, 24], [90, 24], box(0, 0))).toBe(false);
    expect(crosses([-50, 12], [90, 12], box(0, 0))).toBe(true);
    expect(crosses([30, -40], [30, 60], box(0, 0))).toBe(true);
    expect(crosses([-50, 12], [-10, 12], box(0, 0))).toBe(false);
  });

  it('선과 먼저 앉은 글을 피해 가장 가까운 자리에 앉고, 자리가 없으면 앉지 않는다', () => {
    const line: readonly Spot[] = [[-20, 0], [40, 10], [120, 10]];
    const places = [0, -6, 6, -12, 12, -18, 18, -24, 24, -30, 30, -36, 36].map((d) => box(0, d - 12));
    const first = seat(places, [line], []);
    expect(first).toEqual(box(0, -24));
    const second = seat(places, [line], [first!]);
    expect(second).toEqual(box(0, 12));
    const third = seat(places, [line], [first!, second!]);
    expect(third).toEqual(box(0, -48));
    expect(seat(places, [line], [first!, second!, third!])).toBeNull();
  });

  it('떨어질 만큼을 주면 선에서는 그만큼 물러나고, 다른 글에는 그대로 붙어 앉는다', () => {
    const line: readonly Spot[] = [[-20, 0], [120, 0]];
    const places = Array.from({ length: 21 }, (_, i) => box(0, Math.ceil(i / 2) * 6 * (i % 2 ? 1 : -1) - 12));
    expect(seat(places, [line], [])).toEqual(box(0, 0));
    expect(seat(places, [line], [], 18)).toEqual(box(0, 18));
    expect(seat(places, [line], [box(0, 18)], 18)).toEqual(box(0, -42));
    expect(seat(places, [line], [], 60)).toBeNull();
  });
});

describe('얻은 부품 쌓기', () => {
  it('몇 개든 자리를 넘지 않고, 줄이 줄의 높이보다 좁아지지 않는다', () => {
    for (const room of [180, 330, 420, 520, 900]) for (let count = 1; count <= 60; count++) {
      const { tight, folded, gap } = pile(count, room);
      const lines = count - folded + (folded > 0 ? 1 : 0);
      expect(lines * gap, `${count}개, ${room}`).toBeLessThanOrEqual(room + 1e-6);
      // 두 줄로 적은 것은 60, 한 줄로 줄인 것은 29가 줄의 높이다(style.css의 .haul)
      expect(gap, `${count}개, ${room}`).toBeGreaterThanOrEqual((tight ? 29 : 60) - 1e-6);
      expect(folded).toBeLessThan(count);
    }
  });

  it('놓을 수 있으면 줄이지도 접지도 않는다', () => {
    expect(pile(8, 520)).toEqual({ tight: false, folded: 0, gap: 65 });
    expect(pile(9, 520)).toMatchObject({ tight: true, folded: 0 });
    expect(pile(17, 520)).toMatchObject({ tight: true, folded: 0 });
    expect(pile(20, 520)).toMatchObject({ tight: true, folded: 4 });
  });
});
