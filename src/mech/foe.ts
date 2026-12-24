import type { Sink } from '../geo/solid';
import { foeForeArm, foeHand, foePauldronBig, foePauldronSmall, foeUpperArm } from './foeArms';
import { foePack, foeStackShort, foeStackTall } from './foeBack';
import { foeHead } from './foeHead';
import { foeCore } from './foeHeart';
import { foeFoot, foeShin, foeThighBare, foeThighPlated } from './foeLegs';
import { MAUL } from './foeMaul';
import { foeChest, foeHips, foeSideBig, foeSideStub, foeSkirtL, foeSkirtStub, foeTail, foeWaist } from './foeTorso';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

export { MAUL, foeMaul } from './foeMaul';

/** 묵언. 화산 밑에서 짓다 만 두 번째 황동 신. 갈비 속은 비었고, 거기에 심장만 매달려 있다. */
export const FOE_BODY: Proportions = {
  hipHeight: 8.63,
  waist: 0.55,
  chest: 1.25,
  neck: [0, 2.55, 1.85],
  shoulder: [3.75, 2.5, 0.15],
  pauldron: [3.55, 2.9, 0.05],
  upperArm: 2.9,
  foreArm: 3.35,
  hipHalf: 1.55,
  hipDrop: 0.35,
  thigh: 3.3,
  shin: 3.9,
  pack: [0, 2.0, -1.9],
  wing: [1.5, 1.3, -0.7],
  tail: [1.6, -1.2, -0.4],
};

export const FOE_RIG: RigSpec = { offGrip: MAUL.offGrip, wing: [18, 9], fore: 0, tail: [20, 10] };

/** 좌우가 다른 몸이다. 오른쪽 부품도 왼쪽 좌표로 그려 뒤집는다. */
export function foeParts(): PartSet {
  const whole: Record<string, Sink> = {
    head: foeHead(), chest: foeChest(), core: foeCore(), waist: foeWaist(), hips: foeHips(), pack: foePack(), skirtB: foeTail(),
  };
  const [hand, shin, foot] = [foeHand(), foeShin(), foeFoot()];
  const pairs: Record<string, readonly [Sink, Sink]> = {
    arm: [foeUpperArm(true), foeUpperArm(false)],
    fore: [foeForeArm(true), foeForeArm(false)],
    hand: [hand, hand],
    pauldron: [foePauldronSmall(), foePauldronBig()],
    thigh: [foeThighPlated(), foeThighBare()],
    shin: [shin, shin],
    foot: [foot, foot],
    skirtF: [foeSkirtL(), foeSkirtStub()],
    skirtS: [foeSideStub(), foeSideBig()],
    wing: [foeStackTall(), foeStackShort()],
  };
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {};
  for (const [name, sink] of Object.entries(whole)) out[name] = sink.toGeometry();
  for (const [name, [left, right]] of Object.entries(pairs)) {
    out[`${name}L`] = left.toGeometry();
    out[`${name}R`] = right.mirrored().toGeometry();
  }
  return out as PartSet;
}
