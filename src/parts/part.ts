import { seared } from '../game/relics';
import { FIRST, PLAIN, type Threat, type Trait, type Tune } from '../game/tune';
import { build } from './build';
import { BONUS, GRADE, GRADES, GROWTH, LIMIT, LINE, LINES, MOD, NAMES, RIVAL, SLOT, SLOTS, STATS, TEMPO, type Grade, type Line, type Mod, type Slot, type Stat } from './catalog';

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
  /** 직접 고른 개조. 하지 않았으면 적지 않는다. */
  mod?: Mod;
}

export type Outfit = Readonly<Record<Slot, Part>>;

export const name = (p: Part): string => NAMES[p.line][p.slot][p.grade === 'proto' ? 1 : 0];

/** 처음부터 달고 있는 부품. 이것만 달면 성능이 모두 1이다. */
export const issued = (slot: Slot): Part => ({ id: 0, slot, line: 'dawn', grade: 'stock', level: 0, bonuses: [] });
/** 두 차림이 같은 부품으로 되어 있나. */
export const alike = (a: Outfit, b: Outfit): boolean => SLOTS.every((s) => a[s].id === b[s].id);

export const outfit = (pick: (slot: Slot) => Part): Outfit => Object.fromEntries(SLOTS.map((s) => [s, pick(s)])) as Record<Slot, Part>;

/** 개조하기 전의 주 능력치. 1이 기본 부품이다. */
const might = (p: Part): number => GROWTH ** p.level * GRADE[p.grade].power;
export const power = (p: Part): number => might(p) * (p.mod ? MOD[p.mod].power : 1);

export function draw<T extends string>(from: readonly T[], weight: (t: T) => number, random: () => number): T {
  let left = random() * from.reduce((n, t) => n + weight(t), 0);
  for (const t of from) {
    left -= weight(t);
    if (left < 0) return t;
  }
  return from[from.length - 1]!;
}

/** 자리와 계열과 등급이 정해진 부품 하나를 굴린다. 우연이 정하는 것은 옵션뿐이다. */
export function forge(slot: Slot, line: Line, grade: Grade, level: number, id: number, random: () => number): Part {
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

/** 깨진 부품. 한 등급 낮아지고, 옵션은 그 등급이 가질 수 있는 만큼만 남는다. */
export function shattered(p: Part): Part {
  const grade = GRADES[Math.max(GRADES.indexOf(p.grade) - 1, 0)]!;
  return { ...p, grade, bonuses: p.bonuses.slice(0, GRADE[grade].bonuses[1]) };
}

/** 뜯어낸 부품 가운데 이 계열을 몇 개 달았나. 처음부터 단 기본 부품은 세지 않는다. */
export const count = (worn: Outfit, line: Line): number => SLOTS.filter((s) => worn[s].line === line && worn[s].level > 0).length;

/** 세 개를 맞춘 계열들. 일곱 자리라 둘까지 함께 맞출 수 있다. */
export const matched = (worn: Outfit): readonly Line[] => LINES.filter((l) => count(worn, l) >= 3);

/** 단 부품을 모두 더한 성능. */
export function tune(worn: Outfit): Tune {
  const out = { ...PLAIN };
  const body = build(worn);
  const traits = new Set<Trait>();
  const extra = Object.fromEntries(STATS.map((s) => [s, 0])) as Record<Stat, number>;
  for (const slot of SLOTS) {
    const part = worn[slot];
    out[SLOT[slot].main] = power(part);
    for (const { stat, value } of part.bonuses) extra[stat] += value / 100;
    for (const [stat, value] of Object.entries(LINE[part.line].lean) as [Stat, number][]) extra[stat] += value;
    if (part.grade === 'proto') traits.add(SLOT[slot].trait);
  }
  for (const line of matched(worn)) traits.add(LINE[line].set);
  // 달리는 속도와 회피 대기는 무게까지 곱한 뒤에 선을 긋는다
  out.boost = body.push;
  out.cool = body.rest;
  for (const stat of STATS) {
    const limit = LIMIT[stat];
    const value = out[stat] * (1 + extra[stat]);
    out[stat] = limit === undefined ? value : limit < 1 ? Math.max(value, limit) : Math.min(value, limit);
  }
  const fit = (slot: Slot): { line: Line; power: number } => ({ line: worn[slot].line, power: power(worn[slot]) });
  const kit = { gun: fit('arms'), pod: fit('shoulders'), cannon: { line: worn.back.line, power: out.cannon }, legs: worn.legs.line, edge: worn.blade.line };
  return { ...out, traits, kit, body, sear: seared(worn) };
}

/** 화면에 적는 부품의 값. */
export const points = (p: Part): number => Math.round(power(p) * 100);

/** 위험 단계의 상대. 1단계는 그대로다. */
export function threat(danger: number): Threat {
  const n = danger - 1;
  return { hull: FIRST.hull * RIVAL.hull ** n, damage: FIRST.damage * RIVAL.damage ** n, guard: FIRST.guard * RIVAL.guard ** n, tempo: Math.min(FIRST.tempo + TEMPO.step * n, TEMPO.most) };
}

/** 부품 하나의 값어치. 창고가 넘칠 때 무엇을 버릴지와, 새것이 나은지 한눈에 볼 때 쓴다. 언제든 되돌릴 수 있는 개조는 셈하지 않는다. */
export function worth(p: Part): number {
  const bonus = p.bonuses.reduce((n, b) => {
    const [a, z] = BONUS[b.stat].range;
    return n + 0.02 + 0.03 * ((b.value - a) / (z - a || 1));
  }, 0);
  return might(p) * (1 + bonus + (p.grade === 'proto' ? 0.12 : 0));
}
