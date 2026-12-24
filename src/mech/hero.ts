import type { Sink } from '../geo/solid';
import { foreArm, hand, pauldron, upperArm } from './heroArms';
import { BLADE } from './heroBlade';
import { wing } from './heroHalo';
import { head } from './heroHead';
import { foot, shin, thigh } from './heroLegs';
import { chest, heroCore, hips, pack, skirtBack, skirtFront, skirtSide, tail, waist } from './heroTorso';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

export { BLADE, heroBlade, type BladeParts } from './heroBlade';
export { HALO_JETS } from './heroHalo';
export { CORE, heroCore } from './heroTorso';

/** 여명. 층층이 덧댄 황동 판, 가슴에 박힌 새벽빛 보석, 등 뒤의 부서진 톱니 후광. */
export const HERO_BODY: Proportions = {
  hipHeight: 9.63,
  waist: 0.7,
  chest: 1.5,
  neck: [0, 3.05, 0.12],
  shoulder: [2.62, 2.3, 0],
  pauldron: [2.6, 2.6, 0],
  upperArm: 2.75,
  foreArm: 2.95,
  hipHalf: 1.08,
  hipDrop: 0.35,
  thigh: 3.7,
  shin: 4.5,
  pack: [0, 1.75, -1.35],
  wing: [0.95, 0.75, -0.55],
  tail: [0.85, -0.5, -0.6],
};

export const HERO_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [34, 38], fore: 6, tail: [24, 22] };

export function heroParts(): PartSet {
  const pairs: [string, Sink][] = [
    ['arm', upperArm()], ['fore', foreArm()], ['hand', hand()], ['pauldron', pauldron()], ['thigh', thigh()], ['shin', shin()], ['foot', foot()],
    ['skirtF', skirtFront()], ['skirtS', skirtSide()], ['wing', wing()], ['tail', tail()],
  ];
  const out: Record<string, ReturnType<Sink['toGeometry']>> = {
    head: head().toGeometry(),
    chest: chest().toGeometry(),
    core: heroCore().toGeometry(),
    waist: waist().toGeometry(),
    hips: hips().toGeometry(),
    pack: pack().toGeometry(),
    skirtB: skirtBack().toGeometry(),
  };
  for (const [name, sink] of pairs) {
    out[`${name}L`] = sink.toGeometry();
    out[`${name}R`] = sink.mirrored().toGeometry();
  }
  return out as PartSet;
}
