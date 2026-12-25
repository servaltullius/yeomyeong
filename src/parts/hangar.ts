import { FOES, type FoeKind } from '../game/tune';
import { BONUS, ENEMY, GRADE, GRADES, LINES, MODS, ROOM, SITES, SLOTS, STATS, TOP_LEVEL, type Mod, type Site, type Slot } from './catalog';
import { issued, outfit, worth, type Bonus, type Outfit, type Part } from './part';
import { wounded, type Hunt, type Wound } from './rigging';

/** 출격하는 방식. raid는 부대를 뚫고 상대에게 가는 임무, duel은 상대와 곧바로 맞붙는 결투다. */
export const SORTIES = ['raid', 'duel'] as const;
export type Sortie = (typeof SORTIES)[number];

/** 통째로 갈아입으려고 적어 둔 차림. 자리마다 부품의 번호이고, 0은 기본 부품이다. */
export type Plan = Readonly<Record<Slot, number>>;
export const PLANS = 3;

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
  hunts: Readonly<Record<FoeKind, Hunt>>;
  plans: readonly (Plan | null)[];
  /** 닫히지 않는 그날을 되풀이한 횟수. 나갈 때마다 하나씩 는다. */
  days: number;
}

/** 한 판에서 얻은 것. */
export interface Haul {
  gained: readonly Part[];
  /** 그 가운데 깨뜨려 뜯은 것의 번호. 나머지는 온전하다. */
  broken: readonly number[];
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

const unhunted = (): Record<FoeKind, Hunt> => ({ mute: { day: 0, torn: [] }, after: { day: 0, torn: [] } });
const unplanned = (): null[] => Array.from({ length: PLANS }, () => null);
/** 이만큼 출격할 때까지는 배우는 동안이다. 그동안만 누를 키와 뜻풀이를 화면에 적는다. */
export const GREEN = 3;

export const fresh = (): Stock => ({ worn: { ...outfit(issued) }, shelf: [], reached: 1, danger: 1, next: 1, rival: 'mute', sortie: 'raid', hunts: unhunted(), plans: unplanned(), days: 0 });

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

/** 가진 부품 전부. */
export const owned = (stock: Stock): Part[] => [...SLOTS.map((s) => stock.worn[s]).filter((p) => p.id !== 0), ...stock.shelf];

/**
 * 뜯어낸 부품을 들여놓는다. 자리가 넘치면 유물이 아닌 것부터 약한 차례로 버리고, 버린 것을 함께 돌려준다.
 * 단 것은 버리지 않고, 설계도에 적힌 것과 keep에 든 번호는 가장 나중에 버린다.
 */
export const stow = (stock: Stock, part: Part, keep?: ReadonlySet<number>): [Stock, Part[]] =>
  trim({ ...stock, shelf: [...stock.shelf, part], next: Math.max(stock.next, part.id + 1) }, part.slot, keep);

/** 한 자리에 넘치는 것을 버린다. */
function trim(stock: Stock, slot: Slot, keep: ReadonlySet<number> = new Set()): [Stock, Part[]] {
  const spare = shelved(stock, slot);
  const rank = (p: Part): number => (keep.has(p.id) || stock.plans.some((plan) => plan?.[slot] === p.id) ? 2 : p.grade === 'proto' ? 1 : 0);
  const over = [2, 1, 0].flatMap((r) => spare.filter((p) => rank(p) === r)).slice(ROOM - (stock.worn[slot].id === 0 ? 0 : 1));
  return [{ ...stock, shelf: stock.shelf.filter((p) => !over.includes(p)) }, over];
}

/** 싸우는 도중에 박은 부품을 단다. 자리가 모자라 이미 밀려난 것이어도 다시 데려온다. 벗은 것은 창고의 규칙을 따른다. */
export function don(stock: Stock, part: Part, keep?: ReadonlySet<number>): [Stock, Part[]] {
  const off = stock.worn[part.slot];
  const next = { ...stock, worn: { ...stock.worn, [part.slot]: part }, shelf: stock.shelf.filter((p) => p.id !== part.id), next: Math.max(stock.next, part.id + 1) };
  return off.id === 0 || off.id === part.id ? trim(next, part.slot, keep) : stow(next, off, keep);
}

/** 가진 부품 하나를 뜯어고친다. 같은 개조를 다시 고르거나 null이면 원래대로 돌린다. 기본 부품은 고치지 않는다. */
export function refit(stock: Stock, id: number, mod: Mod | null): Stock {
  const change = (p: Part): Part => {
    if (p.id !== id || id === 0) return p;
    const { mod: was, ...bare } = p;
    return mod === null || mod === was ? bare : { ...bare, mod };
  };
  return { ...stock, worn: outfit((s) => change(stock.worn[s])), shelf: stock.shelf.map(change) };
}

/** 차림을 부품의 번호로 적은 것. */
export const planned = (worn: Outfit): Plan => Object.fromEntries(SLOTS.map((s) => [s, worn[s].id])) as Record<Slot, number>;

/** 지금 차림을 설계도에 적는다. */
export const draft = (stock: Stock, at: number): Stock => ({ ...stock, plans: stock.plans.map((p, i) => (i === at ? planned(stock.worn) : p)) });

/** was 가운데 아직 가지고 있는 것. 버려진 부품의 자리에는 now의 것을 둔다. */
export function kept(stock: Stock, was: Outfit, now: Outfit): Outfit {
  const have = new Set(owned(stock).map((p) => p.id));
  return outfit((s) => (was[s].id === 0 || have.has(was[s].id) ? was[s] : now[s]));
}

/** 설계도대로 갈아입는다. 이제 없는 부품의 자리는 지금 단 것을 남긴다. */
export const dress = (stock: Stock, plan: Plan): Stock => SLOTS.reduce((s, slot) => equip(s, slot, plan[slot]), stock);

/** 지금 단계의 차림에서 이 자리를 뜯어 갔다. */
export function scar(stock: Stock, kind: FoeKind, site: Site): Stock {
  const hunt = stock.hunts[kind];
  return wounded(hunt, stock.danger, site) ? stock : { ...stock, hunts: { ...stock.hunts, [kind]: { ...hunt, torn: [...hunt.torn, { site, danger: stock.danger }] } } };
}

/**
 * 지금 단계에서 쓰러뜨렸다. 다음에는 새로 차려입고 나온다.
 * 더 높은 단계에서 뜯긴 자리는 메운 채로 남는다. 그러지 않으면 높은 단계에서 뜯고 지는 것을 낮은 단계의 승리로 되돌려 되풀이할 수 있다.
 */
export function felled(stock: Stock, kind: FoeKind): Stock {
  const { day, torn } = stock.hunts[kind];
  return { ...stock, hunts: { ...stock.hunts, [kind]: { day: day + 1, torn: torn.filter((w) => w.danger > stock.danger) } } };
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
  // 모르는 개조면 부품은 살리고 개조만 버린다
  return { id: raw.id, slot: raw.slot, line: raw.line, grade: raw.grade, level: raw.level, bonuses: bonuses as Bonus[], ...(oneOf(MODS, raw.mod) ? { mod: raw.mod } : {}) };
}

function readHunt(raw: unknown): Hunt {
  if (!isRecord(raw)) return { day: 0, torn: [] };
  const torn: Wound[] = [];
  for (const w of Array.isArray(raw.torn) ? raw.torn : []) {
    if (!isRecord(w) || !oneOf(SITES, w.site) || !whole(w.danger, 1, TOP_LEVEL)) continue;
    if (!torn.some((t) => t.site === w.site && t.danger === w.danger)) torn.push({ site: w.site, danger: w.danger });
  }
  return { day: whole(raw.day, 0, Number.MAX_SAFE_INTEGER) ? raw.day : 0, torn };
}

function readPlan(raw: unknown): Plan | null {
  if (!isRecord(raw) || !SLOTS.every((s) => whole(raw[s], 0, Number.MAX_SAFE_INTEGER))) return null;
  return Object.fromEntries(SLOTS.map((s) => [s, raw[s]])) as Record<Slot, number>;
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
    hunts: Object.fromEntries(FOES.map((f) => [f, readHunt(isRecord(raw.hunts) ? raw.hunts[f] : null)])) as Record<FoeKind, Hunt>,
    plans: unplanned().map((_, i) => readPlan(Array.isArray(raw.plans) ? raw.plans[i] : null)),
    days: whole(raw.days, 0, Number.MAX_SAFE_INTEGER) ? raw.days : 0,
  };
}

/** 나중에 생긴 항목. 없으면 그 전의 저장이고, 망가진 것이 아니다. */
const LATE = ['rival', 'sortie', 'hunts', 'plans', 'days'] as const satisfies readonly (keyof Stock)[];
/** 나중에 생긴 자리. */
const NEWER = ['jets', 'core'] as const satisfies readonly Slot[];

/**
 * 추진기와 화로가 따로 없던 때의 차림을 잇는다. 그때는 등에 단 것이 그 몫까지 했으므로, 등의 단계만큼 자란 여명의 것을 달아 준다.
 * 그러지 않으면 모아 온 몸이 하루아침에 약해진다.
 */
export function settle(stock: Stock): Stock {
  const { level } = stock.worn.back;
  if (level === 0) return stock;
  const cast = (slot: Slot, id: number): Part => ({ ...issued(slot), id, level });
  return { ...stock, worn: { ...stock.worn, jets: cast('jets', stock.next), core: cast('core', stock.next + 1) }, next: stock.next + 2 };
}

/** 저장된 글을 읽는다. 빠진 것이 있으면 intact가 거짓이고, 덮어쓰기 전에 원래 글을 따로 남겨야 한다. older는 자리가 다섯이던 때의 저장이라는 뜻이다. */
export function parse(text: string): { stock: Stock | null; intact: boolean; older: boolean } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { stock: null, intact: false, older: false };
  }
  const stock = read(raw);
  const late = (key: string): boolean => oneOf(LATE, key);
  if (!isRecord(raw) || !stock || !isRecord(raw.worn)) return { stock, intact: false, older: false };
  const before = raw.worn;
  const older = NEWER.every((s) => !(s in before));
  const worn = older ? { ...before, ...Object.fromEntries(NEWER.map((s) => [s, stock.worn[s]])) } : before;
  const full = { ...Object.fromEntries(Object.entries({ ...raw, worn }).filter(([k]) => !late(k))), ...Object.fromEntries(LATE.map((k) => [k, k in raw ? raw[k] : stock[k]])) };
  return { stock, intact: JSON.stringify(stock) === JSON.stringify(full), older };
}
