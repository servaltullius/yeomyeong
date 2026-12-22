import type { Vector3 } from 'three';
import type { Mark } from './rounds';

/** 여명이 겨누고, 쏘고, 벨 수 있는 하나. 맞서는 상대와 잡졸이 모두 이것이다. */
export interface Prey extends Mark {
  /** 겨눠지는 한가운데. */
  core(out: Vector3): Vector3;
  /** 칼로 벨 때 여명의 발이 있어야 할 높이. */
  readonly level: number;
  /** 떠밀리는 힘. 앞질러 겨눌 때 셈한다. */
  readonly shove: Vector3;
  /** 쏘아 맞힐 수 있나. 하늘에서 내려오는 동안에는 겨누지 못한다. */
  readonly exposed: boolean;
  /** 칼이 닿나. 흘려 피하는 동안에는 베이지 않는다. */
  readonly cuttable: boolean;
  /** 균형이 무너져 굳어 있나. */
  readonly stunned: boolean;
  /** 나타나면 카메라가 저절로 붙잡는 큰 상대인가. */
  readonly great: boolean;
}
