// 선과 다른 글을 피해 이름표를 앉히고, 넘치는 줄을 좁혀 쌓는다.
import type { Spot } from './scope';

export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const apart = (a: Box, b: Box): boolean => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;

/** 선분이 상자를 지나는가. */
export function crosses([ax, ay]: Spot, [bx, by]: Spot, { left, right, top, bottom }: Box): boolean {
  let [from, to] = [0, 1];
  for (const [d, low, high] of [[bx - ax, left - ax, right - ax], [by - ay, top - ay, bottom - ay]] as const) {
    if (d === 0) {
      if (low >= 0 || high <= 0) return false;
      continue;
    }
    from = Math.max(from, Math.min(low / d, high / d));
    to = Math.min(to, Math.max(low / d, high / d));
  }
  return from < to;
}

/** 가까운 자리부터 차례로 대 보고, 처음으로 아무것도 가리지 않는 자리를 준다. 선에서는 room만큼 떨어져 앉는다. 없으면 null이다. */
export function seat(places: Iterable<Box>, lines: readonly (readonly Spot[])[], taken: readonly Box[], room = 0): Box | null {
  for (const box of places) {
    const wide = { left: box.left - room, right: box.right + room, top: box.top - room, bottom: box.bottom + room };
    if (taken.every((t) => apart(box, t)) && lines.every((line) => line.every((p, i) => i === 0 || !crosses(line[i - 1]!, p, wide)))) return box;
  }
  return null;
}

/** 얻은 부품 한 줄의 높이. 넉넉하면 두 줄로 적고, 많으면 한 줄로 줄인다. */
const ROW = { gap: 66, high: 60, tight: 34, least: 29 };

export interface Pile {
  /** 한 줄로 줄여 적는가. */
  readonly tight: boolean;
  /** 앞에서부터 접은 수. 접은 것이 있으면 그 수를 알리는 줄이 맨 위에 하나 더 든다. */
  readonly folded: number;
  /** 줄 사이. */
  readonly gap: number;
}

/** count줄을 room 안에 쌓는다. 줄여도 넘치면 먼저 얻은 것부터 접는다. 앞의 결과 화면에서 이미 본 것이다. */
export function pile(count: number, room: number): Pile {
  if (count * ROW.high <= room) return { tight: false, folded: 0, gap: Math.min(ROW.gap, room / Math.max(count, 1)) };
  const fit = Math.max(Math.floor(room / ROW.least), 2);
  const folded = count > fit ? count - fit + 1 : 0;
  return { tight: true, folded, gap: Math.min(ROW.tight, room / (count - folded + Math.sign(folded))) };
}
