// 잔광. 황동 신을 짓기 전에 만들어 본 첫 시제품이다. 신의 심장 대신 가둔 불 여럿으로 움직이고, 오래 바다 밑에 잠겨 있었다.
// 여명과 뼈대가 같다. 떼어 낼 수 있는 자리는 부품으로 떨어지는 것과 같은 모양이고, 나머지도 이 몸에 맞게 깎는다.
import type { BufferGeometry } from 'three';
import { repaint } from '../geo/repaint';
import type { Sink } from '../geo/solid';
import { hand, upperArm } from './afterArms';
import { fan, windchest } from './afterDrive';
import { head } from './afterHead';
import { foot, thigh } from './afterLegs';
import { chest, core, hips, skirtBack, skirtFront, skirtSide, waist } from './afterTorso';
import { BLADE, HERO_BODY } from './hero';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing, backFork } from './lineAfter';
import { SHROUD } from './paints';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

export const AFTER_BODY: Proportions = { ...HERO_BODY, neck: [0, 3.0, 0.3], tail: [1.14, -0.56, -0.66] };
/** 날개는 뻣뻣하고, 허리 뒤의 긴 판은 옷자락처럼 늦게 따라온다. */
export const AFTER_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [30, 26], fore: 36, tail: [9, 7] };

const revive = (sink: Sink): BufferGeometry => repaint(sink.toGeometry(), SHROUD);

export function afterParts(): PartSet {
  const out: PartSet = { head: revive(head()), chest: revive(chest()), core: revive(core()), waist: revive(waist()), hips: revive(hips()), pack: revive(windchest(AFTER_BODY.tail)), skirtB: revive(skirtBack()) };
  const pairs = { arm: upperArm(), fore: afterForeArm(), hand: hand(), thigh: thigh(), shin: afterShin(), foot: foot(), skirtF: skirtFront(), skirtS: skirtSide(), tail: fan() };
  for (const [name, sink] of Object.entries(pairs) as [keyof typeof pairs, Sink][]) {
    out[`${name}L`] = revive(sink);
    out[`${name}R`] = revive(sink.mirrored());
  }
  out.pauldronL = revive(afterPauldron());
  out.pauldronR = revive(afterPauldron(true).mirrored());
  // 왼쪽 굽쇠는 여명에게 부러졌다
  out.wingL = revive(backFork([3.5, 5.5]));
  out.wingR = revive(afterWing().mirrored());
  return out;
}

export const afterSword = (): BufferGeometry => revive(afterBlade());
