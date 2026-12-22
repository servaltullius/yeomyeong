import { FIRST, PLAIN, type FoeKind, type Threat, type Trait, type Tune } from '../game/tune';
import { BONUS, ENEMY, GRADE, GRADES, GROWTH, LIMIT, LINE, LINES, NAMES, RIVAL, SLOT, SLOTS, STATS, TEMPO, type Grade, type Line, type Slot, type Stat } from './catalog';

export interface Bonus {
  stat: Stat;
  /** 백분율. -6이면 6% 줄인다. */
  value: number;
}

export interface Part {
  id: number;
  slot: Slot;
  line: Line;
  grade: Grade;
  /** 나온 위험 단계. 기본 부품은 0이다. */
  level: number;
  bonuses: readonly Bonus[];
}

export type Outfit = Readonly<Record<Slot, Part>>;

export const name = (p: Part): string => NAMES[p.line][p.slot][p.grade === 'proto' ? 1 : 0];

/** 처음부터 달고 있는 부품. 이것만 달면 성능이 모두 1이다. */
export const issued = (slot: Slot): Part => ({ id: 0, slot, line: 'dawn', grade: 'stock', level: 0, bonuses: [] });
export const outfit = (pick: (slot: Slot) => Part): Outfit => Object.fromEntries(SLOTS.map((s) => [s, pick(s)])) as Record<Slot, Part>;

/** 주 능력치. 1이 기본 부품이다. */
export const power = (p: Part): number => GROWTH ** p.level * GRADE[p.grade].power;

function draw<T extends string>(from: readonly T[], weight: (t: T) => number, random: () => number): T {
  let left = random() * from.reduce((n, t) => n + weight(t), 0);
  for (const t of from) {
    left -= weight(t);
    if (left < 0) return t;
  }
  return from[from.length - 1]!;
}

/** 이 상대에게서 뜯어낸 부품 하나를 굴린다. clean은 모아 베기로 깨끗하게 떼어 냈다는 뜻이고, 좋은 등급이 더 자주 나온다. */
export function roll(from: FoeKind, slot: Slot, level: number, clean: boolean, id: number, random: () => number): Part {
  const grade = draw(GRADES, (g) => (clean ? GRADE[g].clean : GRADE[g].weight), random);
  const line = draw(LINES, (l) => ENEMY[from].lines[l], random);
  const [least, most] = GRADE[grade].bonuses;
  const count = least + Math.floor(random() * (most - least + 1));
  // 주 능력치와 같은 옵션은 빼서, 옵션마다 다른 것을 올리게 한다
  const pool = STATS.filter((s) => s !== SLOT[slot].main);
  const bonuses: Bonus[] = [];
  while (bonuses.length < count) {
    const [stat] = pool.splice(Math.floor(random() * pool.length), 1);
    const [a, b] = BONUS[stat!].range;
    bonuses.push({ stat: stat!, value: Math.round(a + (b - a) * random()) });
  }
  return { id, slot, line, grade, level, bonuses };
}

/** 뜯어낸 부품 가운데 이 계열을 몇 개 달았나. 처음부터 단 기본 부품은 세지 않는다. */
export const count = (worn: Outfit, line: Line): number => SLOTS.filter((s) => worn[s].line === line && worn[s].level > 0).length;

/** 세 개를 맞춘 계열. 다섯 자리라 하나뿐이다. */
export const matched = (worn: Outfit): Line | null => LINES.find((l) => count(worn, l) >= 3) ?? null;

/** 단 부품을 모두 더한 성능. */
export function tune(worn: Outfit): Tune {
  const out = { ...PLAIN };
  const traits = new Set<Trait>();
  const extra = Object.fromEntries(STATS.map((s) => [s, 0])) as Record<Stat, number>;
  for (const slot of SLOTS) {
    const part = worn[slot];
    out[SLOT[slot].main] = power(part);
    for (const { stat, value } of part.bonuses) extra[stat] += value / 100;
    for (const [stat, value] of Object.entries(LINE[part.line].lean) as [Stat, number][]) extra[stat] += value;
    if (part.grade === 'proto') traits.add(SLOT[slot].trait);
  }
  const set = matched(worn);
  if (set) traits.add(LINE[set].set);
  for (const stat of STATS) {
    const limit = LIMIT[stat];
    const value = out[stat] * (1 + extra[stat]);
    out[stat] = limit === undefined ? value : limit < 1 ? Math.max(value, limit) : Math.min(value, limit);
  }
  const fit = (slot: Slot): { line: Line; power: number } => ({ line: worn[slot].line, power: power(worn[slot]) });
  return { ...out, traits, kit: { gun: fit('arms'), pod: fit('shoulders'), cannon: fit('back'), legs: worn.legs.line, edge: worn.blade.line } };
}

/** 위험 단계의 상대. 1단계는 그대로다. */
export function threat(danger: number): Threat {
  const n = danger - 1;
  return { hull: FIRST.hull * RIVAL.hull ** n, damage: FIRST.damage * RIVAL.damage ** n, guard: FIRST.guard * RIVAL.guard ** n, tempo: Math.min(FIRST.tempo + TEMPO.step * n, TEMPO.most) };
}

/** 부품 하나의 값어치. 창고가 넘칠 때 무엇을 버릴지와, 새것이 나은지 한눈에 볼 때 쓴다. */
export function worth(p: Part): number {
  const bonus = p.bonuses.reduce((n, b) => {
    const [a, z] = BONUS[b.stat].range;
    return n + 0.02 + 0.03 * ((b.value - a) / (z - a || 1));
  }, 0);
  return power(p) * (1 + bonus + (p.grade === 'proto' ? 0.12 : 0));
}
