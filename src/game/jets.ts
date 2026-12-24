import type { Object3D } from 'three';
import { clamp } from '../core/math';
import type { Flames } from '../fx/flames';
import type { Vec3 } from '../geo/solid';
import type { Actor } from '../mech/actor';
import { HALO_JETS } from '../mech/hero';
import type { BoneName } from '../mech/skeleton';

/** 분사구 갈래. 뒤로 미는 큰 것들과, 네 쪽으로 튀는 작은 것들. wing과 halo는 등에 무엇을 달았느냐에 따라 한쪽만 뿜는다. */
export type Jet = 'main' | 'wing' | 'halo' | 'left' | 'right' | 'front' | 'back';

/** 골반 옆치마 뒤에 달린 분사구. 여명의 것은 치마판의 뒤끝을 물고 서 있고, 잔광의 것은 그보다 앞에 있다. */
const HIP_JETS: readonly Vec3[] = [[0.42, -0.42, -1.28], [0.42, -1.16, -1.38]];
export const AFTER_HIP_JETS: readonly Vec3[] = [[0.6, -0.42, -1.0], [0.6, -1.16, -1.0]];

/** 주인공과 같은 틀의 몸에 분사구를 단다. 갈아 끼우는 부품은 계열이 달라도 분사구 자리가 같고, 처음부터 달린 후광만 자리가 다르다. */
export function layJets(jets: Flames<Jet>, b: Readonly<Record<BoneName, Object3D>>, hips = HIP_JETS): void {
  for (const m of [false, true]) {
    const s = m ? 'R' : 'L';
    const side = m ? 'right' : 'left';
    // 뒤에서 보면 허리와 허벅지 앞을 지나므로 짧고 옅게 뿜는다
    jets.add('main', b.pack, [0.72, -1.24, -0.98], [26, 0, 0], 0.62, 5.6, m, 0.36);
    jets.add('wing', b[`wing${s}`], [0.62, 2.2, -1.0], [80, 0, 0], 0.45, 6.5, m);
    jets.add('wing', b[`wing${s}`], [0.62, 4.1, -1.0], [80, 0, 0], 0.36, 5.2, m);
    for (const j of HALO_JETS) jets.add('halo', b[`wing${s}`], j.at, j.rot, 0.34, 6.2, m);
    jets.add('main', b[`shin${s}`], [0.46, -3.22, -1.18], [36, 0, 0], 0.37, 3.6, m);
    jets.add('main', b[`shin${s}`], [-0.46, -3.22, -1.18], [36, 0, 0], 0.37, 3.6, m);
    jets.add(side, b[`skirtS${s}`], [1.0, -0.5, 0], [0, 0, 84], 0.32, 4.6, m);
    for (const z of [0.42, -0.42]) jets.add(side, b[`pauldron${s}`], [2.02, 0.74, z], [0, 0, 94], 0.24, 4.2, m);
    for (const x of [0.44, 1.02]) {
      jets.add('front', b[`pauldron${s}`], [x, 0.28, 1.46], [-90, 0, 0], 0.21, 3.4, m);
      jets.add('back', b[`pauldron${s}`], [x, 0.28, -1.46], [90, 0, 0], 0.21, 3.4, m);
    }
    for (const at of hips) jets.add('back', b[`skirtS${s}`], at, [76, 0, 4], 0.28, 3.8, m);
  }
}

/** 가는 쪽의 반대로 뿜는 세기. main은 큰 분사구, small은 작은 분사구, kick은 한 번 세게 미는 힘이다. way가 -1이면 제동하느라 거꾸로 뿜는다. halo는 등에 후광을 달았는지다. */
export function vector(actor: Actor, main: number, small: number, kick = 0, way = 1, halo = false): Record<Jet, number> {
  const v = actor.velocity;
  const speed = Math.max(Math.hypot(v.x, v.z), 1);
  const c = Math.cos(actor.yaw);
  const s = Math.sin(actor.yaw);
  const x = ((v.x * c - v.z * s) / speed) * way;
  const z = ((v.x * s + v.z * c) / speed) * way;
  const fast = clamp(speed / 26, 0, 1);
  const push = main * (fast > 0.5 ? 0.35 + 0.65 * Math.max(z, 0) : 1) + kick * Math.max(z, 0);
  return {
    main: push, wing: halo ? 0 : push, halo: halo ? push : 0,
    left: small * Math.max(-x, 0), right: small * Math.max(x, 0), front: small * Math.max(-z, 0), back: small * Math.max(z, 0),
  };
}
