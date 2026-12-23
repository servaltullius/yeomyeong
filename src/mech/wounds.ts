// 뜯긴 자리에 남는 것. 겉이 벗겨진 뼈대와 끊긴 관이라, 판이 갈수록 상대의 몸이 비어 간다.
import type { BufferGeometry } from 'three';
import type { FoeKind } from '../game/tune';
import type { Sink } from '../geo/solid';
import type { TearSlot } from '../parts/catalog';
import * as after from './afterWounds';
import * as mute from './muteWounds';
import type { BoneName } from './skeleton';

/** 자리 하나를 뜯긴 뒤 뼈마다 남는 모양. null이면 아무것도 남지 않는다. */
export type Wound = Readonly<Partial<Record<BoneName, BufferGeometry | null>>>;

const pair = (bone: 'fore' | 'pauldron' | 'wing' | 'shin' | 'tail', s: Sink): Wound => ({ [`${bone}L`]: s.toGeometry(), [`${bone}R`]: s.mirrored().toGeometry() });

/** 왼팔은 팔꿈치부터 통째로, 오른팔은 무기를 쥐어야 하니 겉판만 뜯긴다. */
export function wounds(kind: FoeKind): Readonly<Record<TearSlot, Wound>> {
  const from = { mute, after }[kind];
  const jets: { pack: Sink; tailL?: Sink } = from.bareJets();
  return {
    arms: { foreL: from.bareArm().foreL.toGeometry(), handL: null, foreR: from.bareFore().foreL.mirrored().toGeometry() },
    shoulders: pair('pauldron', from.bareShoulder().pauldronL),
    legs: pair('shin', from.bareLeg().shinL),
    back: pair('wing', from.bareBack().wingL),
    jets: { pack: jets.pack.toGeometry(), ...(jets.tailL ? pair('tail', jets.tailL) : {}) },
    core: { core: from.bareCore().core.toGeometry() },
  };
}
