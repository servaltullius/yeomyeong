import type { FoeKind, Trait, Tune } from '../game/tune';
import { LORE } from '../lore';

export const SLOTS = ['blade', 'arms', 'shoulders', 'legs', 'back'] as const;
export type Slot = (typeof SLOTS)[number];

export const LINES = ['dawn', 'mute', 'after'] as const;
export type Line = (typeof LINES)[number];

export const GRADES = ['stock', 'tuned', 'custom', 'proto'] as const;
export type Grade = (typeof GRADES)[number];

/** 부품이 올리는 수치. 앞의 다섯은 자리마다 하나씩 맡는 주 능력치다. */
export type Stat = Exclude<keyof Tune, 'traits' | 'kit'>;
export type Main = 'attack' | 'crush' | 'armor' | 'hull' | 'output';

export const SLOT: Record<Slot, { name: string; main: Main; trait: Trait }> = {
  blade: { name: LORE.slots.blade, main: 'attack', trait: 'echo' },
  arms: { name: LORE.slots.arms, main: 'crush', trait: 'quake' },
  shoulders: { name: LORE.slots.shoulders, main: 'armor', trait: 'stand' },
  legs: { name: LORE.slots.legs, main: 'hull', trait: 'ram' },
  back: { name: LORE.slots.back, main: 'output', trait: 'twice' },
};

/** 주 능력치의 이름과, 무엇이 달라지는지. */
export const MAIN: Record<Main, { name: string; what: string }> = {
  attack: { name: '공격', what: '연격 피해' },
  crush: { name: LORE.poise.name, what: LORE.poise.force },
  armor: { name: '장갑', what: '받는 피해를 줄임' },
  hull: { name: '내구', what: '버티는 양' },
  output: { name: LORE.surge, what: '모아치기 피해' },
};

interface LineInfo {
  name: string;
  from: string;
  /** 이 계열의 부품 하나마다 붙는 버릇. */
  lean: Partial<Record<Stat, number>>;
  /** 세 개를 맞췄을 때. */
  set: Trait;
}

export const LINE: Record<Line, LineInfo> = {
  dawn: { ...LORE.lines.dawn, lean: {}, set: 'mend' },
  mute: { ...LORE.lines.mute, lean: { armor: 0.03, boost: -0.015 }, set: 'steady' },
  after: { ...LORE.lines.after, lean: { boost: 0.02, cool: -0.02, hull: -0.02 }, set: 'wake' },
};

interface EnemyInfo {
  name: string;
  what: string;
  /** 이 단계까지 가야 만난다. */
  meet: number;
  /** 뜯어낸 부품의 계열이 나올 가중치. */
  lines: Record<Line, number>;
}

/** 맞서는 상대. 뜯어내려는 계열에 맞춰 고르게, 저마다 제 계열이 가장 많이 나온다. */
export const ENEMY: Record<FoeKind, EnemyInfo> = {
  mute: { ...LORE.foes.mute, meet: 1, lines: { dawn: 25, mute: 45, after: 30 } },
  after: { ...LORE.foes.after, meet: 2, lines: { dawn: 25, mute: 18, after: 57 } },
};

interface GradeInfo {
  name: string;
  /** 주 능력치에 곱한다. */
  power: number;
  /** 붙는 옵션 수의 범위. */
  bonuses: readonly [number, number];
  /** 나올 가중치. 모아 베기로 뜯으면 clean을 쓴다. */
  weight: number;
  clean: number;
}

export const GRADE: Record<Grade, GradeInfo> = {
  stock: { name: LORE.grades.stock, power: 1, bonuses: [0, 0], weight: 52, clean: 22 },
  tuned: { name: LORE.grades.tuned, power: 1.04, bonuses: [1, 2], weight: 33, clean: 45 },
  custom: { name: LORE.grades.custom, power: 1.09, bonuses: [3, 3], weight: 12.5, clean: 25 },
  proto: { name: LORE.grades.proto, power: 1.15, bonuses: [3, 3], weight: 2.5, clean: 8 },
};

interface BonusInfo {
  name: string;
  /** 굴리는 범위(백분율). 줄어드는 것이 좋은 수치는 음수다. */
  range: readonly [number, number];
}

export const BONUS: Record<Stat, BonusInfo> = {
  attack: { name: '연격 피해', range: [3, 7] },
  crush: { name: LORE.poise.force, range: [3, 7] },
  armor: { name: '장갑', range: [3, 7] },
  hull: { name: '내구', range: [3, 7] },
  output: { name: '모아치기 피해', range: [4, 9] },
  charge: { name: '모으는 시간', range: [-4, -9] },
  cool: { name: '회피 대기', range: [-4, -9] },
  boost: { name: '분사 속도', range: [2, 6] },
  haste: { name: '무기 빠르기', range: [2, 4] },
  punish: { name: '무너진 적 피해', range: [5, 12] },
};
export const STATS = Object.keys(BONUS) as Stat[];

/** 여러 부품을 더해도 이 선을 넘지 않는다. 조작이 다른 게임처럼 바뀌지 않게 막는다. */
export const LIMIT: Partial<Record<Stat, number>> = { charge: 0.6, cool: 0.72, boost: 1.3, haste: 1.2 };

export const TRAIT = LORE.traits;

/** 자리와 계열마다의 이름. 뒤의 것은 가장 좋은 등급에만 붙는다. */
export const NAMES = LORE.parts;

/** 한 단계 위의 부품은 주 능력치가 이만큼 세다. 상대는 조금 더 빨리 자라, 등급과 옵션으로 따라잡는다. */
export const GROWTH = 1.06;
export const RIVAL = { hull: 1.08, damage: 1.15, guard: 1.08 } as const;
/** 단계마다 공격 사이가 이만큼씩 짧아지고, 이 선에서 멈춘다. */
export const TEMPO = { step: 0.05, most: 2 } as const;

/** 뜯어낸 순서마다 나오는 자리. 마지막은 쓰러뜨렸을 때다. */
export const SPOILS: readonly Slot[] = ['shoulders', 'legs', 'back', 'arms', 'blade'];

/** 한 자리에 가질 수 있는 수. 단 것까지 센다. */
export const ROOM = 13;
/** 가장 높은 위험 단계. 이기면 더 열리지 않고 이 단계를 되풀이한다. */
export const TOP_LEVEL = 99;
