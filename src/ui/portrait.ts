import type { Line, Slot } from '../parts/catalog';
import type { Part } from '../parts/part';

/** 부품의 생김새. 같은 자리, 같은 계열이면 유물만 모양이 다르다. */
export interface Look { readonly slot: Slot; readonly line: Line; readonly grade: Part['grade'] }

/** 부품의 모습이 걸릴 빈 틀. 그림은 hang이 채운다. */
export const frame = ({ slot, line, grade }: Look): string => `<canvas class="portrait" data-look="${slot}/${line}/${grade}" aria-hidden="true"></canvas>`;

/** 빈 틀마다 부품의 모습을 그린다. */
export function hang(root: ParentNode, draw: (look: Look, into: HTMLCanvasElement) => void): void {
  for (const canvas of root.querySelectorAll<HTMLCanvasElement>('canvas[data-look]')) {
    const [slot, line, grade] = canvas.dataset['look']!.split('/') as [Slot, Line, Part['grade']];
    draw({ slot, line, grade }, canvas);
  }
}
