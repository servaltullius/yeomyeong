// 상대가 오늘 무엇을 입고 나왔나. 이 표가 상대의 모습과, 쓸 수 있는 공격과, 떨어지는 전리품을 모두 정한다.
import { rng } from '../core/math';
import type { FoeKind } from '../game/tune';
import { GRADE, GRADES, SLOTS, type Line, type Site, type Slot, type TearSlot } from './catalog';
import { draw, forge, outfit, type Outfit, type Part } from './part';

/** 열쇠는 상대의 몸에서 그것이 달린 자리다. 갈비 안에 꽂힌 칼처럼 부품의 자리와 다를 수 있다. */
export type Rigging = Outfit;

/** 뜯어 간 자리와 그때의 위험 단계. 차림은 단계마다 다르므로 뜯긴 자리도 그 단계에만 남는다. */
export interface Wound {
  readonly site: Site;
  readonly danger: number;
}

/** 한 상대를 이긴 횟수와, 아직 쓰러뜨리지 못한 차림에서 이미 뜯어 간 자리. 횟수가 늘어야 차림이 바뀐다. */
export interface Hunt {
  readonly day: number;
  readonly torn: readonly Wound[];
}

/** 이 단계의 차림에서 이미 뜯어 간 자리인가. */
export const wounded = ({ torn }: Hunt, danger: number, site: Site): boolean => torn.some((w) => w.site === site && w.danger === danger);

/** 상대마다 지닌 여명의 유물. 온전한 것을 가질 때까지 늘 달고 나온다. */
export const TREASURE: Readonly<Record<FoeKind, { readonly at: TearSlot; readonly slot: Slot; readonly line: Line }>> = {
  mute: { at: 'core', slot: 'blade', line: 'dawn' },
  after: { at: 'arms', slot: 'arms', line: 'dawn' },
};
/** 가진 것보다 위험이 이만큼 높으면 새것을 달고 다시 나온다. */
const RENEW = 3;
/** 잔광이 자리마다 여명의 것을 걸칠 가능성. 묵언은 몸의 비율이 달라 제 것만 단다. */
const BORROWED = 0.25;

const seed = (kind: FoeKind, danger: number, day: number, salt: number): number => ((kind === 'mute' ? 1 : 2) * 73_856_093) ^ (danger * 19_349_663) ^ (day * 83_492_791) ^ (salt * 2_654_435);
const grade = (random: () => number) => draw(GRADES, (g) => GRADE[g].weight, random);
/** 뜯긴 자리를 메운 주조품. */
const patch = (slot: Slot, line: Line, level: number, id: number): Part => ({ id, slot, line, grade: 'stock', level, bonuses: [] });

/** 오늘의 차림. 번호는 first부터 자리의 차례대로 붙인다. */
export function rigging(kind: FoeKind, danger: number, hunt: Hunt, owned: readonly Part[], first: number): Rigging {
  const treasure = TREASURE[kind];
  const mine = owned.filter((p) => p.slot === treasure.slot && p.line === treasure.line && p.grade === 'proto').map((p) => p.level);
  return outfit((slot) => {
    const i = SLOTS.indexOf(slot);
    // 자리마다 따로 굴려, 한 자리를 메워도 다른 자리가 바뀌지 않는다
    const random = rng(seed(kind, danger, hunt.day, i + 1));
    const rank = grade(random);
    const line = random() < BORROWED && kind === 'after' && slot !== 'blade' ? 'dawn' : kind;
    const id = first + i;
    if (slot !== 'blade' && wounded(hunt, danger, slot)) return patch(slot, kind, danger, id);
    // 막는 힘이 단계를 따르는 팔만 새것으로 바꾸러 나온다
    const wanted = mine.length === 0 || rank === 'proto' || (treasure.slot === 'arms' && danger >= Math.max(...mine) + RENEW);
    if (slot === treasure.at && wanted) return forge(treasure.slot, treasure.line, 'proto', danger, id, random);
    return forge(slot, line, rank, danger, id, random);
  });
}

/** 문지기 거상이 등에 지고 오는 여명의 부품 하나. 번호는 상대의 차림 바로 뒤를 쓴다. */
export function burden(kind: FoeKind, danger: number, hunt: Hunt, first: number): Part {
  const random = rng(seed(kind, danger, hunt.day, SLOTS.length + 1));
  const slot = SLOTS[Math.floor(random() * SLOTS.length)]!;
  const id = first + SLOTS.length;
  return wounded(hunt, danger, 'cargo') ? patch(slot, 'dawn', danger, id) : forge(slot, 'dawn', grade(random), danger, id, random);
}

/** 규칙만 볼 때 쓰는 차림. 모두 제 계열의 단조품이다. */
export const plain = (kind: FoeKind): Rigging => outfit((slot) => ({ ...patch(slot, kind, 1, SLOTS.indexOf(slot) + 1), grade: 'tuned' }));
