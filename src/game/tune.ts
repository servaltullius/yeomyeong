import { EVEN, type Build } from '../parts/build';
import type { Slot } from '../parts/catalog';
import { STOCK_KIT, type Kit } from './arms';

/** 부품이 싸움에 더하는 특별한 규칙. */
export type Trait =
  /** 내리찍기가 한 박자 뒤 한 번 더 벤다. */
  | 'echo'
  /** 내리찍기의 울림이 균형을 더 깎는다. */
  | 'quake'
  /** 한 판에 한 번, 쓰러질 공격을 맞고도 잠시 버틴다. */
  | 'stand'
  /** 돌격 분사로 달려들어 벤 첫 칼이 세진다. */
  | 'ram'
  /** 회피를 곧바로 한 번 더 쓴다. */
  | 'twice'
  /** 회피하자마자 돌격하면 예열 없이 튀어 나간다. */
  | 'gust'
  /** 무너진 상대가 더 오래 굳어 있다. */
  | 'linger'
  /** 간파하면 내구가 돌아온다. */
  | 'mend'
  /** 베는 동안 맞아도 동작이 끊기지 않는다. */
  | 'steady'
  /** 회피하고 처음 맞힌 베기가 세진다. */
  | 'wake';

/** 여명의 성능. 1은 기본 부품을 단 상태다. */
export interface Tune {
  /** 연격 피해. */
  attack: number;
  /** 균형을 깎는 힘. */
  crush: number;
  /** 받는 피해를 나누는 값. */
  armor: number;
  /** 내구. */
  hull: number;
  /** 어깨 포 피해. */
  cannon: number;
  /** 걷어차기의 피해와 충격, 돌격하며 쏘는 포의 충격. */
  drive: number;
  /** 모아 베기 피해. */
  output: number;
  /** 모으는 데 걸리는 시간. */
  charge: number;
  /** 회피를 다시 쓸 때까지 걸리는 시간. */
  cool: number;
  /** 분사 이동 속도. */
  boost: number;
  /** 칼을 휘두르는 빠르기. */
  haste: number;
  /** 균형이 무너진 적에게 주는 피해. */
  punish: number;
  traits: ReadonlySet<Trait>;
  /** 자리마다 어느 계열의 무기를 실었나. */
  kit: Kit;
  /** 무게와 전력이 정한 몸놀림. 달리는 속도와 회피 대기에는 이미 곱해 두었다. */
  body: Build;
  /** 쓸 때마다 값을 치러야 하는 유물의 자리. */
  sear: ReadonlySet<Slot>;
}

/** 맞서는 상대. mute는 묵언, after는 잔광이다. */
export const FOES = ['mute', 'after'] as const;
export type FoeKind = (typeof FOES)[number];

/** 상대의 성능. 1은 첫 단계다. */
export interface Threat {
  hull: number;
  damage: number;
  guard: number;
  /** 몰아치는 빠르기. 클수록 공격 사이가 짧다. */
  tempo: number;
}

export const PLAIN: Tune = { attack: 1, crush: 1, armor: 1, hull: 1, cannon: 1, drive: 1, output: 1, charge: 1, cool: 1, boost: 1, haste: 1, punish: 1, traits: new Set(), kit: STOCK_KIT, body: EVEN, sear: new Set() };
export const FIRST: Threat = { hull: 1, damage: 1, guard: 1, tempo: 1 };
