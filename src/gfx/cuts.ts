// 일꾼이 깎을 것의 목록. 화면 쪽은 이 파일의 형만 읽는다.
import { weld } from '../geo/carve';
import { cutArms } from '../mech/armory';
import { afterParts } from '../mech/after';
import { foeParts } from '../mech/foe';
import { heroParts } from '../mech/hero';
import type { PartSet } from '../mech/skeleton';
import { cutLimbs } from '../mech/troopers';
import { cutGarb } from '../mech/wardrobe';
import { cutWounds } from '../mech/wounds';
import { cutColossi } from './colossi';
import { cutPeaks } from './peaks';
import { cutStage } from './stage';
import { cutTown } from './town';

/** 몸은 뼈에 달 때 점을 줄인다. 그것까지 여기서 끝낸다. */
const welded = (parts: PartSet): PartSet => Object.fromEntries(Object.entries(parts).map(([bone, g]) => [bone, weld(g)]));

export const CUTS = {
  peaks: cutPeaks,
  mute: () => welded(foeParts()),
  hero: () => welded(heroParts()),
  after: () => welded(afterParts()),
  arms: cutArms,
  muteWounds: () => cutWounds('mute'),
  afterWounds: () => cutWounds('after'),
  limbs: cutLimbs,
  colossi: cutColossi,
  stage: cutStage,
  muteGarb: () => cutGarb('mute'),
  afterGarb: () => cutGarb('after'),
  town: () => {
    const cutting = cutTown();
    for (;;) {
      const { done, value } = cutting.next();
      if (done) return value;
    }
  },
};

/** 이름마다 나오는 것. */
export type Cuts = { [K in keyof typeof CUTS]: ReturnType<(typeof CUTS)[K]> };
