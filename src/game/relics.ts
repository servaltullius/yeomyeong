// 유물의 값. 신의 도구는 쥔 자를 깎는다. 쓸 때마다 내구의 일부가 하얗게 바래고, 상대를 무너뜨려야 돌아온다.
import type { Outfit } from '../parts/part';
import type { Slot } from '../parts/catalog';

/** 한 번 쓸 때 바래는 양. 최대 내구에 대한 비율이다. 팔 포는 탄창 하나를 다 쏘았을 때의 값이다. */
export const COST = {
  swing: { rise: 0.004, sweep: 0.004, crash: 0.008, veer: 0.004, thrust: 0.005, plunge: 0.008, flash: 0.015 },
  magazine: 0.015, volley: 0.018, cannon: 0.02, dash: 0.004, assault: 0.008, kick: 0.004, surge: 0.01,
} as const;

/** 바랜 내구가 굳어 영영 잃는 빠르기. 이 시간(초)마다 3분의 1쯤만 남는다. */
export const FADE = 8;
/** 부순 잡졸 하나가 되돌려 주는 양(최대 내구의 비율). 큰 것을 무너뜨리면 모두 돌아온다. */
export const RETURN = 0.03;

/** 한 판에 많이 드는 차례. 팔은 비싼 것부터 막는다. */
const DEAR: readonly Slot[] = ['blade', 'shoulders', 'back', 'jets', 'core', 'arms', 'legs'];
/** 팔의 등급이 막아 주는 유물의 수. */
const COVER = { stock: 0, tuned: 0, custom: 1, proto: 3 } as const;
/** 여명의 유물 팔은 저보다 이만큼 높은 단계의 유물까지 모두 막는다. */
export const REACH = 2;

/** 값을 치르지 않는 팔인가. 심장을 만져도 타지 않게 지은 손이다. */
export const unburnt = (worn: Outfit): boolean => worn.arms.grade === 'proto' && worn.arms.line === 'dawn';

/** 값을 치러야 하는 자리들. 팔이 막아 주는 유물은 뺀다. */
export function seared(worn: Outfit): ReadonlySet<Slot> {
  const relics = DEAR.filter((s) => worn[s].grade === 'proto');
  if (unburnt(worn)) return new Set(relics.filter((s) => s !== 'arms' && worn[s].level > worn.arms.level + REACH));
  return new Set(relics.slice(COVER[worn.arms.grade]));
}
