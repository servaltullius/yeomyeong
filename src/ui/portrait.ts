import type { Line, Slot } from '../parts/catalog';
import type { Part } from '../parts/part';

/** 부품의 생김새를 정하는 것. 같은 자리, 같은 계열이라도 유물인지와 처음부터 달고 있던 것인지에 따라 도장이 다르다. */
export type Look = Readonly<Pick<Part, 'slot' | 'line' | 'grade' | 'level'>>;

/** 부품의 모습이 걸릴 빈 틀. 그림은 hang이 채운다. */
export const frame = ({ slot, line, grade, level }: Look): string => `<canvas class="portrait" data-look="${slot}/${line}/${grade}/${level}" aria-hidden="true"></canvas>`;

/** 빈 틀마다 부품의 모습을 그린다. */
export function hang(root: ParentNode, draw: (look: Look, into: HTMLCanvasElement) => void): void {
  for (const canvas of root.querySelectorAll<HTMLCanvasElement>('canvas[data-look]')) {
    const [slot, line, grade, level] = canvas.dataset['look']!.split('/') as [Slot, Line, Part['grade'], string];
    draw({ slot, line, grade, level: Number(level) }, canvas);
  }
}
