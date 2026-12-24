// 뜯긴 자리에 남는 것. 겉이 벗겨진 뼈대와 끊긴 관이라, 판이 갈수록 상대의 몸이 비어 간다.
import type { BufferGeometry } from 'three';
import { weld } from '../geo/carve';
import { repaint } from '../geo/repaint';
import type { FoeKind } from '../game/tune';
import type { Sink } from '../geo/solid';
import { quarried } from '../gfx/quarry';
import type { TearSlot } from '../parts/catalog';
import * as after from './afterWounds';
import * as mute from './muteWounds';
import { SHROUD } from './paints';
import type { BoneName } from './skeleton';

/** 자리 하나를 뜯긴 뒤 뼈마다 남는 모양. null이면 아무것도 남지 않는다. */
export type Wound = Readonly<Partial<Record<BoneName, BufferGeometry | null>>>;

/** 왼팔은 팔꿈치부터 통째로, 오른팔은 무기를 쥐어야 하니 겉판만 뜯긴다. */
export function cutWounds(kind: FoeKind): Readonly<Record<TearSlot, Wound>> {
  const from = { mute, after }[kind];
  // 남은 조각도 그 몸의 것이라 몸과 같은 빛깔이어야 한다
  const cast = (s: Sink): BufferGeometry => weld(kind === 'after' ? repaint(s.toGeometry(), SHROUD) : s.toGeometry());
  const pair = (bone: 'fore' | 'pauldron' | 'wing' | 'shin' | 'tail', s: Sink): Wound => ({ [`${bone}L`]: cast(s), [`${bone}R`]: cast(s.mirrored()) });
  const jets: { pack: Sink; tailL?: Sink } = from.bareJets();
  return {
    arms: { foreL: cast(from.bareArm().foreL), handL: null, foreR: cast(from.bareFore().foreL.mirrored()) },
    shoulders: pair('pauldron', from.bareShoulder().pauldronL),
    legs: pair('shin', from.bareLeg().shinL),
    back: pair('wing', from.bareBack().wingL),
    jets: { pack: cast(jets.pack), ...(jets.tailL ? pair('tail', jets.tailL) : {}) },
    core: { core: cast(from.bareCore().core) },
  };
}

/** 뜯긴 자리의 모양을 꺼낸다. 일꾼이 깎아 둔 것이 있으면 그것을 쓴다. */
export const wounds = (kind: FoeKind): Readonly<Record<TearSlot, Wound>> => quarried(`${kind}Wounds`) ?? cutWounds(kind);
