// 무게와 전력. 무엇을 싣고 무엇을 포기했는지를 몸놀림의 배율로 바꾼다. 기본 부품만 달면 모든 배율이 정확히 1이다.
import { LEGS } from '../game/arms';
import { SLOTS, type Line, type Mod, type Slot } from './catalog';
import type { Part } from './part';

/** 무게와 전력을 셈하는 데 필요한 것만 추린 부품. */
type Piece = Pick<Part, 'slot' | 'line' | 'mod'>;

/** 계열과 자리가 정하는 무게(t)와 쓰는 전력. 단계와 등급은 여기에 끼어들지 않는다. */
const MASS: Readonly<Record<Line, Readonly<Record<Slot, number>>>> = {
  dawn: { blade: 4, arms: 9, shoulders: 10, legs: 18, back: 9, jets: 5, core: 7 },
  mute: { blade: 7, arms: 14, shoulders: 16, legs: 27, back: 15, jets: 8, core: 13 },
  after: { blade: 2.5, arms: 6, shoulders: 6, legs: 11, back: 6.5, jets: 3.5, core: 4.5 },
};
const DRAW: Readonly<Record<Line, Readonly<Record<Exclude<Slot, 'core'>, number>>>> = {
  dawn: { blade: 6, arms: 10, shoulders: 12, legs: 8, back: 10, jets: 10 },
  mute: { blade: 5, arms: 9, shoulders: 12, legs: 10, back: 13, jets: 14 },
  after: { blade: 9, arms: 16, shoulders: 16, legs: 8, back: 18, jets: 14 },
};
/** 뼈대와 머리. 갈아 끼울 수 없다. */
const FRAME = 8;
/** 다리가 받치는 무게. 다리 자신은 세지 않는다. */
const HOLD: Readonly<Record<Line, number>> = { dawn: 60, mute: 80, after: 44 };

/** 추진기의 성격: 미는 힘, 오르는 힘, 회피 대기, 회피 거리, 돌격에 드는 에너지. */
const JETS: Readonly<Record<Line, { push: number; lift: number; rest: number; reach: number; burn: number }>> = {
  dawn: { push: 1, lift: 1, rest: 1, reach: 1, burn: 1 },
  mute: { push: 1.08, lift: 1.1, rest: 1.15, reach: 0.95, burn: 0.85 },
  after: { push: 0.97, lift: 0.95, rest: 0.82, reach: 1.08, burn: 1.2 },
};
/** 화로의 성격: 내는 전력, 에너지를 담는 양, 다시 차기까지 걸리는 시간. */
const CORES: Readonly<Record<Line, { supply: number; capacity: number; wait: number }>> = {
  dawn: { supply: 72, capacity: 100, wait: 1 },
  mute: { supply: 84, capacity: 135, wait: 1.4 },
  after: { supply: 82, capacity: 78, wait: 0.6 },
};

/** 개조가 무게와 전력에 곱하는 값. gain은 화로에 했을 때 내는 전력에 곱한다. 주 능력치의 몫은 part.ts에 있다. */
const REFIT: Readonly<Record<Mod, { mass: number; draw: number; gain: number }>> = {
  light: { mass: 0.7, draw: 1, gain: 1 },
  save: { mass: 1, draw: 0.7, gain: 1.1 },
  over: { mass: 1.25, draw: 1.25, gain: 0.9 },
};

/** 이 여유 전력에서 에너지가 제 빠르기로 찬다. */
const EVEN_SPARE = 16;
const EVEN_MASS = 70;

export interface Build {
  /** 다리를 뺀 무게와 그 한도, 몸 전체의 무게, 한도를 넘은 비율. */
  readonly load: number;
  readonly limit: number;
  readonly weight: number;
  readonly over: number;
  /** 쓰는 전력, 내는 전력, 남는 전력. */
  readonly use: number;
  readonly supply: number;
  readonly spare: number;
  /** 달리는 속도와 방향을 바꾸는 힘. */
  readonly push: number;
  readonly turn: number;
  /** 오르는 빠르기, 버티는 균형, 걷어차는 힘. */
  readonly climb: number;
  readonly firm: number;
  readonly boot: number;
  /** 회피를 다시 쓸 때까지, 회피로 가는 거리, 돌격에 드는 에너지. */
  readonly rest: number;
  readonly reach: number;
  readonly burn: number;
  /** 에너지를 담는 양, 차는 빠르기, 차기 시작할 때까지. */
  readonly capacity: number;
  readonly regen: number;
  readonly wait: number;
  /** 무기를 채우는 빠르기. */
  readonly reload: number;
  /** 내려앉을 때 굳는 시간(초). 한도를 넘었을 때만 있다. */
  readonly stall: number;
}

/** 부품 하나의 무게와 쓰는 전력. 화로는 전력을 쓰지 않는다. */
export const mass = (p: Piece): number => MASS[p.line][p.slot] * (p.mod ? REFIT[p.mod].mass : 1);
export const draw = (p: Piece): number => (p.slot === 'core' ? 0 : DRAW[p.line][p.slot] * (p.mod ? REFIT[p.mod].draw : 1));
/** 화로가 내는 전력과 다리가 받치는 무게. */
export const supply = (core: Piece): number => CORES[core.line].supply * (core.mod ? REFIT[core.mod].gain : 1);
export const hold = (legs: Piece): number => HOLD[legs.line];

export function build(worn: Readonly<Record<Slot, Piece>>): Build {
  const sum = (of: (p: Piece) => number): number => SLOTS.reduce((n, s) => n + of(worn[s]), 0);
  const [jets, core, legs] = [JETS[worn.jets.line], CORES[worn.core.line], LEGS[worn.legs.line]];
  const load = sum(mass) - mass(worn.legs);
  const limit = hold(worn.legs);
  const weight = load + mass(worn.legs) + FRAME;
  const over = Math.max(0, load / limit - 1);
  const use = sum(draw);
  const made = supply(worn.core);
  const spare = made - use;
  const m = weight / EVEN_MASS;
  const lag = 1 - Math.min(0.4, 1.2 * over);
  return {
    load, limit, weight, over, use, supply: made, spare,
    push: jets.push * m ** -0.5 * lag,
    turn: m ** -0.6,
    climb: legs.climb * jets.lift * m ** -0.5 * lag,
    firm: legs.firm * m ** 0.5,
    boot: m ** 0.6,
    rest: jets.rest * m ** 0.35 * (1 + 1.5 * over),
    reach: jets.reach * m ** -0.25,
    burn: jets.burn,
    capacity: core.capacity,
    regen: spare > EVEN_SPARE ? 1 + 0.5 * (1 - Math.exp((EVEN_SPARE - spare) / 32)) : spare >= 0 ? 1 - (0.45 * (EVEN_SPARE - spare)) / EVEN_SPARE : Math.max(0.2, 0.55 + spare * 0.02),
    wait: core.wait,
    reload: spare >= 0 ? 1 : Math.max(0.4, 1 + spare / 25),
    stall: Math.min(0.5, 2.5 * over),
  };
}

/** 기본 부품만 단 몸. 배율은 모두 1이다. */
export const EVEN: Build = build(Object.fromEntries(SLOTS.map((slot) => [slot, { slot, line: 'dawn' }])) as Record<Slot, Piece>);
