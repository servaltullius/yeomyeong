import { batter, carve, cleave, fold, hammer, haul, heel, hoist, leap, pierce, plunge, reap, scoop, skim, whirl, wipe, type Form } from './forms';
import { FLASH_CLIP } from './motions';
import type { Side } from './skeleton';

/** 칼의 이름. 피해와 무게와 소리는 이것으로 갈린다. */
export type Strike = 'rise' | 'sweep' | 'crash' | 'veer' | 'thrust' | 'plunge' | 'flash';

type Forms = readonly [Form, ...Form[]];

/** 여명의 칼 하나. 시간표와 이름은 하나고 몸놀림은 여럿이다. 어떤 몸놀림으로 베든 규칙은 같다. */
export interface Cut {
  name: Strike;
  forms: Forms;
  /** 앞으로 파고드는 [시작, 끝, 거리]. */
  lunge: readonly [number, number, number];
  hit: readonly [number, number];
  /** 이 시각부터 다음 동작으로 넘어갈 수 있다. */
  chain: number;
  /** 이 시각이면 아무것도 누르지 않아도 다 거둔 것으로 친다. 몸놀림이 더 길면 남은 자세는 선 자세로 녹는다. */
  done: number;
  /** 이 시각부터 왼손이 풀려 팔 포를 쏜다. */
  loose: number;
  power: number;
}

/** 첫 칼. */
const rise: Cut = { name: 'rise', forms: [scoop, cleave, reap], lunge: [0.13, 0.36, 7.5], hit: [0.225, 0.36], chain: 0.42, done: 1.05, loose: 0.38, power: 1 };
/** 첫 칼이 간 쪽에서 되받아 잇는 칼. */
const sweep: Cut = { name: 'sweep', forms: [fold, haul, wipe, whirl], lunge: [0.16, 0.38, 8], hit: [0.255, 0.385], chain: 0.46, done: 1.1, loose: 0.43, power: 1.25 };
/** 온 무게를 실어 땅까지 가르는 끝. */
const crash: Cut = { name: 'crash', forms: [leap, hammer], lunge: [0.2, 0.6, 10], hit: [0.55, 0.66], chain: 0.98, done: 1.5, loose: 0.98, power: 2.1 };
/** 무거운 칼은 첫 칼부터 두 손으로 온몸을 돌려 벤다. */
const heave: Cut = { ...sweep, forms: [batter, hoist, wipe] };

/** 칼의 계열마다 이어지는 차례. 무거운 것은 두 번에 끝나고, 가벼운 것은 다섯 번을 잇는다. */
export const COMBOS = { dawn: [rise, sweep, crash], mute: [heave, crash], after: [rise, sweep, rise, sweep, crash] } as const satisfies Record<string, readonly Cut[]>;

/** 회피하던 기세로 상대의 옆구리를 돌아 나가며 벤다. 왼쪽으로 돌 때와 오른쪽으로 돌 때의 몸놀림이다. */
export const VEER = { name: 'veer', forms: [carve, skim], lunge: [0.02, 0.22, 9], hit: [0.1, 0.235], chain: 0.38, done: 0.92, loose: 0.3, power: 1.1 } as const satisfies Cut;
export const THRUST: Cut = { name: 'thrust', forms: [pierce], lunge: [0, 0.3, 16], hit: [0.12, 0.3], chain: 0.44, done: 1, loose: 0.34, power: 1.5 };
export const HEEL: Cut = { name: 'crash', forms: [heel], lunge: [0.04, 0.33, 11], hit: [0.275, 0.385], chain: 0.7, done: 1.2, loose: 0.7, power: 2.1 };
export const PLUNGE: Cut = { name: 'plunge', forms: [plunge], lunge: [0, 0.09, 8], hit: [0.03, 0.16], chain: 0.6, done: 1.05, loose: 0.6, power: 2.4 };
/** 모아 베기. 한 줄기로 뚫고 지나가며 벤다. */
export const FLASH: Cut = { name: 'flash', forms: [{ clip: FLASH_CLIP, from: ['R', 'L'] }], lunge: [0.03, 0.2, 34], hit: [0.06, 0.2], chain: 0.95, done: 1.35, loose: 0.6, power: 3.4 };

/** 같은 칼의 몸놀림을 번갈아 꺼낸다. 칼이 지금 있는 쪽에서 이어지는 것 가운데 가장 오래 쓰지 않은 것을 고른다. */
export class Repertoire {
  /** 쓴 몸놀림. 뒤에 있을수록 최근에 썼다. */
  private used: Form[] = [];

  reset(): void {
    this.used = [];
  }

  pick(forms: Forms, side: Side): Form {
    const near = forms.filter((f) => f.from.includes(side));
    const form = (near.length ? near : forms).reduce((a, b) => (this.used.indexOf(b) < this.used.indexOf(a) ? b : a));
    this.used = [...this.used.filter((f) => f !== form), form];
    return form;
  }
}
