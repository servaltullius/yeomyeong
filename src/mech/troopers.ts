// 자동 기계 넷의 부위 목록과 다리의 틀. 모양은 troopersDrone, troopersWalker, troopersTurret, troopersBastion에 나누어 두었다.
import type { BufferGeometry } from 'three';
import { weld } from '../geo/carve';
import type { Sink, Vec3 } from '../geo/solid';
import { bastionFoot, bastionGuns, bastionHull, bastionShin, bastionThigh } from './troopersBastion';
import { drone } from './troopersDrone';
import { turretBase, turretGun, turretHead } from './troopersTurret';
import { walkerBody, walkerFoot, walkerGuns, walkerShin, walkerThigh } from './troopersWalker';

/** 한 덩어리로 움직이는 부위들. */
export const LIMBS = [
  'drone',
  'walkerBody', 'walkerGuns', 'walkerThigh', 'walkerShin', 'walkerFoot',
  'turretBase', 'turretHead', 'turretGun',
  'bastionHull', 'bastionGuns', 'bastionThigh', 'bastionShin', 'bastionFoot',
] as const;
export type Limb = (typeof LIMBS)[number];

/** 다리의 틀. hip은 몸 가운데의 바닥에서 잰 엉덩이 자리, foot은 발을 디딜 자리다. 왼쪽 앞다리 기준이고, 나머지는 뒤집는다. */
export interface LegSpec {
  hip: Vec3;
  foot: Vec3;
  thigh: number;
  shin: number;
  /** 바닥에서 발목까지. */
  ankle: number;
}
export const WALKER_LEG: LegSpec = { hip: [1.55, 4.75, -0.1], foot: [1.75, 0, 0.15], thigh: 2.7, shin: 3.1, ankle: 0.75 };
export const BASTION_LEG: LegSpec = { hip: [4.1, 6.3, 3.5], foot: [8.3, 0, 7.1], thigh: 5.2, shin: 7.3, ankle: 1.2 };

/** 부위마다의 모양. */
export const buildLimb: Readonly<Record<Limb, () => Sink>> = {
  drone, walkerBody, walkerGuns, walkerThigh, walkerShin, walkerFoot, turretBase, turretHead, turretGun, bastionHull, bastionGuns, bastionThigh, bastionShin, bastionFoot,
};

/** 모든 부위의 모양. */
export const cutLimbs = (): Record<Limb, BufferGeometry> => Object.fromEntries(LIMBS.map((l) => [l, weld(buildLimb[l]().toGeometry())])) as Record<Limb, BufferGeometry>;
