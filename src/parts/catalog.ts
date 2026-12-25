import { tr } from '../core/tongue';
import type { FoeKind, Trait, Tune } from '../game/tune';
import { LORE } from '../lore';

/** 부품을 다는 자리. 저장되는 글의 차례가 여기서 나오므로, 새 자리는 언제나 끝에 더한다. */
export const SLOTS = ['blade', 'arms', 'shoulders', 'legs', 'back', 'jets', 'core'] as const;
export type Slot = (typeof SLOTS)[number];
/** 싸우는 도중에 뜯어낼 수 있는 자리. 무기는 쓰러뜨려야 떨어진다. */
export type TearSlot = Exclude<Slot, 'blade'>;
/** 이미 뜯어 갔는지 적어 두는 곳. cargo는 문지기 거상의 짐이다. */
export const SITES = ['arms', 'shoulders', 'legs', 'back', 'jets', 'core', 'cargo'] as const satisfies readonly (TearSlot | 'cargo')[];
export type Site = (typeof SITES)[number];

export const LINES = ['dawn', 'mute', 'after'] as const;
export type Line = (typeof LINES)[number];

export const GRADES = ['stock', 'tuned', 'custom', 'proto'] as const;
export type Grade = (typeof GRADES)[number];

/** 직접 뜯어고치는 법 셋. 가볍게, 전력을 아끼게, 무겁고 세게. */
export const MODS = ['light', 'save', 'over'] as const;
export type Mod = (typeof MODS)[number];

/** 개조마다의 이름과 하는 일, 주 능력치에 곱하는 값. 무게와 전력의 몫은 build.ts에 있다. */
export const MOD: Record<Mod, { name: string; what: string; power: number }> = {
  light: { name: tr('경량', 'Light'), what: tr('깎아 내 가볍게', 'Shaved down to weigh less'), power: 0.94 },
  save: { name: tr('절전', 'Lean'), what: tr('전력을 아끼게', 'Uses less power'), power: 0.94 },
  over: { name: tr('강화', 'Heavy'), what: tr('덧대어 무겁고 세게', 'Plated over, heavier and stronger'), power: 1.07 },
};

/** 부품이 올리는 수치. 앞의 일곱은 자리마다 하나씩 맡는 주 능력치다. */
export type Stat = Exclude<keyof Tune, 'traits' | 'kit' | 'body' | 'sear'>;
export type Main = 'attack' | 'crush' | 'armor' | 'hull' | 'cannon' | 'drive' | 'output';

export const SLOT: Record<Slot, { name: string; main: Main; trait: Trait }> = {
  blade: { name: LORE.slots.blade, main: 'attack', trait: 'echo' },
  arms: { name: LORE.slots.arms, main: 'crush', trait: 'quake' },
  shoulders: { name: LORE.slots.shoulders, main: 'armor', trait: 'stand' },
  legs: { name: LORE.slots.legs, main: 'hull', trait: 'ram' },
  back: { name: LORE.slots.back, main: 'cannon', trait: 'twice' },
  jets: { name: LORE.slots.jets, main: 'drive', trait: 'gust' },
  core: { name: LORE.slots.core, main: 'output', trait: 'linger' },
};

/** 주 능력치의 이름과, 무엇이 달라지는지. */
export const MAIN: Record<Main, { name: string; what: string }> = {
  attack: { name: tr('공격', 'Attack'), what: tr('연격 피해', 'Damage of chained strikes') },
  crush: { name: LORE.poise.name, what: LORE.poise.force },
  armor: { name: tr('장갑', 'Armor'), what: tr('받는 피해를 줄임', 'Cuts the damage you take') },
  hull: { name: 'AP', what: tr('버티는 양', 'How much you can take') },
  cannon: { name: tr('포격', 'Cannon'), what: tr('어깨 포 피해', 'Damage of the back cannon') },
  drive: { name: tr('돌진', 'Drive'), what: tr('걷어차기와, 돌격하며 쏘는 힘', 'Kicks, and shots fired in an assault') },
  output: { name: LORE.surge, what: tr('모아치기 피해', 'Damage of charged strikes') },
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
  mute: { ...LORE.lines.mute, lean: { armor: 0.02 }, set: 'steady' },
  after: { ...LORE.lines.after, lean: { hull: -0.015 }, set: 'wake' },
};

interface EnemyInfo {
  name: string;
  what: string;
  /** 이 단계까지 가야 만난다. */
  meet: number;
}

/** 맞서는 상대. 무엇을 달고 나오는지는 rigging.ts가 정한다. */
export const ENEMY: Record<FoeKind, EnemyInfo> = {
  mute: { ...LORE.foes.mute, meet: 1 },
  after: { ...LORE.foes.after, meet: 2 },
};

interface GradeInfo {
  name: string;
  /** 주 능력치에 곱한다. */
  power: number;
  /** 붙는 옵션 수의 범위. */
  bonuses: readonly [number, number];
  /** 상대가 이 등급을 달고 나올 가중치. */
  weight: number;
}

export const GRADE: Record<Grade, GradeInfo> = {
  stock: { name: LORE.grades.stock, power: 1, bonuses: [0, 0], weight: 22 },
  tuned: { name: LORE.grades.tuned, power: 1.04, bonuses: [1, 2], weight: 45 },
  custom: { name: LORE.grades.custom, power: 1.09, bonuses: [3, 3], weight: 25 },
  proto: { name: LORE.grades.proto, power: 1.22, bonuses: [3, 3], weight: 8 },
};

interface BonusInfo {
  name: string;
  /** 굴리는 범위(백분율). 줄어드는 것이 좋은 수치는 음수다. */
  range: readonly [number, number];
}

export const BONUS: Record<Stat, BonusInfo> = {
  attack: { name: tr('연격 피해', 'Chain damage'), range: [3, 7] },
  crush: { name: LORE.poise.force, range: [3, 7] },
  armor: { name: tr('장갑', 'Armor'), range: [3, 7] },
  hull: { name: 'AP', range: [3, 7] },
  cannon: { name: tr('어깨 포 피해', 'Cannon damage'), range: [4, 9] },
  drive: { name: tr('돌진', 'Drive'), range: [3, 7] },
  output: { name: tr('모아치기 피해', 'Charge damage'), range: [4, 9] },
  charge: { name: tr('모으는 시간', 'Charge time'), range: [-4, -9] },
  cool: { name: tr('회피 대기', 'Dodge wait'), range: [-4, -9] },
  boost: { name: tr('분사 속도', 'Thrust speed'), range: [2, 6] },
  haste: { name: tr('무기 빠르기', 'Weapon speed'), range: [2, 4] },
  punish: { name: tr('무너진 적 피해', 'Damage to staggered'), range: [5, 12] },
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

/** 한 자리에 가질 수 있는 수. 단 것까지 센다. */
export const ROOM = 13;
/** 가장 높은 위험 단계. 이기면 더 열리지 않고 이 단계를 되풀이한다. */
export const TOP_LEVEL = 99;
