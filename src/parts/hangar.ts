import { FOES, type FoeKind } from '../game/tune';
import { BONUS, ENEMY, GRADE, GRADES, LINES, ROOM, SLOTS, STATS, TOP_LEVEL, type Slot } from './catalog';
import { issued, outfit, worth, type Bonus, type Part } from './part';

/** 출격하는 방식. raid는 부대를 뚫고 상대에게 가는 임무, duel은 상대와 곧바로 맞붙는 결투다. */
export const SORTIES = ['raid', 'duel'] as const;
export type Sortie = (typeof SORTIES)[number];

/** 저장되는 전부. */
export interface Stock {
  worn: Record<Slot, Part>;
  shelf: Part[];
  /** 갈 수 있는 가장 높은 위험 단계. */
  reached: number;
  /** 다음에 싸울 위험 단계. */
  danger: number;
  /** 다음 부품에 붙일 번호. */
  next: number;
  /** 다음에 싸울 상대. */
  rival: FoeKind;
  sortie: Sortie;
}

/** 한 판에서 얻은 것. */
export interface Haul {
  gained: readonly Part[];
  /** 자리가 모자라 버린 것. 이번에 얻은 것도 들어갈 수 있다. */
  dropped: readonly Part[];
  /** 이번에 새로 열린 위험 단계. */
  opened: number | null;
}

/** 저장된 글의 표시. HTTP의 etag 꼴이다. 답을 받지 못해도, 보낸 글의 표시는 보낸 쪽이 안다. */
export function mark(text: string | null): string {
  if (text === null) return '"none"';
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return `"${text.length}-${(h >>> 0).toString(16)}"`;
}

export const fresh = (): Stock => ({ worn: { ...outfit(issued) }, shelf: [], reached: 1, danger: 1, next: 1, rival: 'mute', sortie: 'raid' });

/** 만날 수 있는 상대. */
export const met = (stock: Pick<Stock, 'reached'>): FoeKind[] => FOES.filter((f) => ENEMY[f].meet <= stock.reached);

export const shelved = (stock: Stock, slot: Slot): Part[] => stock.shelf.filter((p) => p.slot === slot).sort((a, b) => worth(b) - worth(a));

/** 이 자리에 달 수 있는 전부. 단 것, 창고의 것을 좋은 순서로, 언제나 꺼낼 수 있는 기본 부품. */
export const choices = (stock: Stock, slot: Slot): Part[] => {
  const on = stock.worn[slot];
  return [on, ...shelved(stock, slot), ...(on.id === 0 ? [] : [issued(slot)])];
};

/** 부품을 단다. 달고 있던 것은 창고로 간다. 번호가 0인 기본 부품은 창고에 쌓지 않는다. */
export function equip(stock: Stock, slot: Slot, id: number): Stock {
  const part = id === 0 ? issued(slot) : stock.shelf.find((p) => p.id === id && p.slot === slot);
  if (!part || stock.worn[slot].id === id) return stock;
  const off = stock.worn[slot];
  const shelf = stock.shelf.filter((p) => p.id !== id);
  if (off.id !== 0) shelf.push(off);
  return { ...stock, worn: { ...stock.worn, [slot]: part }, shelf };
}

/** 뜯어낸 부품을 들여놓는다. 자리가 넘치면 유물이 아닌 것부터 약한 차례로 버리고, 버린 것을 함께 돌려준다. 단 것은 버리지 않는다. */
export function stow(stock: Stock, part: Part): [Stock, Part[]] {
  const all = { ...stock, shelf: [...stock.shelf, part], next: Math.max(stock.next, part.id + 1) };
  const spare = shelved(all, part.slot);
  const relic = (p: Part): boolean => p.grade === 'proto';
  const over = [...spare.filter(relic), ...spare.filter((p) => !relic(p))].slice(ROOM - (stock.worn[part.slot].id === 0 ? 0 : 1));
  return [{ ...all, shelf: all.shelf.filter((p) => !over.includes(p)) }, over];
}

/** 이겼다. 갈 수 있는 가장 높은 단계였으면 다음 단계를 열고, 그 단계를 함께 돌려준다. 새 단계에서는 다른 상대가 기다린다. */
export function advance(stock: Stock): [Stock, number | null] {
  if (stock.danger < stock.reached || stock.danger >= TOP_LEVEL) return [stock, null];
  const opened = stock.danger + 1;
  const others = met({ reached: opened });
  const rival = others[(others.indexOf(stock.rival) + 1) % others.length]!;
  return [{ ...stock, reached: opened, danger: opened, rival }, opened];
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);
const whole = (v: unknown, lo: number, hi: number): v is number => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;

function readBonus(raw: unknown): Bonus | null {
  if (!isRecord(raw) || !oneOf(STATS, raw.stat)) return null;
  const [a, b] = BONUS[raw.stat].range;
  return whole(raw.value, Math.min(a, b), Math.max(a, b)) ? { stat: raw.stat, value: raw.value } : null;
}

function readPart(raw: unknown): Part | null {
  if (!isRecord(raw) || !oneOf(SLOTS, raw.slot) || !oneOf(LINES, raw.line) || !oneOf(GRADES, raw.grade)) return null;
  if (!whole(raw.id, 1, Number.MAX_SAFE_INTEGER) || !whole(raw.level, 1, TOP_LEVEL) || !Array.isArray(raw.bonuses)) return null;
  const bonuses = raw.bonuses.map(readBonus);
  if (bonuses.length > GRADE[raw.grade].bonuses[1] || bonuses.includes(null)) return null;
  return { id: raw.id, slot: raw.slot, line: raw.line, grade: raw.grade, level: raw.level, bonuses: bonuses as Bonus[] };
}

/** 저장된 것을 읽는다. 알아볼 수 없는 부품만 빼고 나머지는 살린다. 통째로 읽을 수 없으면 null이다. 멀쩡한 것은 읽어도 그대로다. */
export function read(raw: unknown): Stock | null {
  if (!isRecord(raw) || !isRecord(raw.worn) || !Array.isArray(raw.shelf)) return null;
  const worn = raw.worn;
  const seen = new Set<number>();
  const keep = (p: Part | null): p is Part => p !== null && !seen.has(p.id) && seen.add(p.id) !== undefined;
  const on = outfit((slot) => {
    const p = readPart(worn[slot]);
    return p?.slot === slot && keep(p) ? p : issued(slot);
  });
  const shelf = raw.shelf.map(readPart).filter(keep);
  const reached = whole(raw.reached, 1, TOP_LEVEL) ? raw.reached : 1;
  return {
    worn: { ...on },
    shelf,
    reached,
    danger: whole(raw.danger, 1, reached) ? raw.danger : reached,
    next: Math.max(whole(raw.next, 1, Number.MAX_SAFE_INTEGER) ? raw.next : 1, ...[...seen].map((id) => id + 1)),
    // 상대가 하나뿐이던 때의 저장이면 그 뒤에 나타난 상대부터 만난다
    rival: oneOf(met({ reached }), raw.rival) ? raw.rival : 'rival' in raw ? 'mute' : met({ reached }).at(-1)!,
    sortie: oneOf(SORTIES, raw.sortie) ? raw.sortie : 'raid',
  };
}

/** 나중에 생긴 항목. 없으면 그 전의 저장이고, 망가진 것이 아니다. */
const LATE = ['rival', 'sortie'] as const satisfies readonly (keyof Stock)[];

/** 저장된 글을 읽는다. 빠진 것이 있으면 intact가 거짓이고, 덮어쓰기 전에 원래 글을 따로 남겨야 한다. */
export function parse(text: string): { stock: Stock | null; intact: boolean } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { stock: null, intact: false };
  }
  const stock = read(raw);
  const late = (key: string): boolean => oneOf(LATE, key);
  const full = isRecord(raw) && stock ? { ...Object.fromEntries(Object.entries(raw).filter(([k]) => !late(k))), ...Object.fromEntries(LATE.map((k) => [k, k in raw ? raw[k] : stock[k]])) } : raw;
  return { stock, intact: stock !== null && JSON.stringify(stock) === JSON.stringify(full) };
}
