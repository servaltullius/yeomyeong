import type { Object3D } from 'three';
import { clamp } from '../core/math';
import type { Flames } from '../fx/flames';
import type { Actor } from '../mech/actor';
import type { BoneName } from '../mech/skeleton';

/** 분사구 갈래. 뒤로 미는 큰 것들과, 네 쪽으로 튀는 작은 것들. */
export type Jet = 'main' | 'left' | 'right' | 'front' | 'back';

/** 여명과 같은 틀의 몸에 불꽃을 단다. 계열이 달라도 분사구 자리는 같다. */
export function layJets(jets: Flames<Jet>, b: Readonly<Record<BoneName, Object3D>>): void {
  for (const m of [false, true]) {
    const s = m ? 'R' : 'L';
    const side = m ? 'right' : 'left';
    jets.add('main', b.pack, [0.72, -1.24, -0.98], [26, 0, 0], 0.62, 8.5, m);
    jets.add('main', b[`wing${s}`], [0.62, 2.2, -1.0], [80, 0, 0], 0.45, 6.5, m);
    jets.add('main', b[`wing${s}`], [0.62, 4.1, -1.0], [80, 0, 0], 0.36, 5.2, m);
    jets.add('main', b[`shin${s}`], [0.46, -3.22, -1.18], [36, 0, 0], 0.37, 3.6, m);
    jets.add('main', b[`shin${s}`], [-0.46, -3.22, -1.18], [36, 0, 0], 0.37, 3.6, m);
    jets.add(side, b[`skirtS${s}`], [1.0, -0.5, 0], [0, 0, 84], 0.32, 4.6, m);
    for (const z of [0.42, -0.42]) jets.add(side, b[`pauldron${s}`], [2.02, 0.74, z], [0, 0, 94], 0.24, 4.2, m);
    for (const x of [0.44, 1.02]) {
      jets.add('front', b[`pauldron${s}`], [x, 0.28, 1.46], [-90, 0, 0], 0.21, 3.4, m);
      jets.add('back', b[`pauldron${s}`], [x, 0.28, -1.46], [90, 0, 0], 0.21, 3.4, m);
    }
    for (const y of [-0.42, -1.16]) jets.add('back', b[`skirtS${s}`], [0.6, y, -1.0], [76, 0, 4], 0.28, 3.8, m);
  }
}

/** 가는 쪽의 반대로 뿜는 세기. main은 큰 분사구, small은 작은 분사구, kick은 한 번 세게 미는 힘이다. way가 -1이면 제동하느라 거꾸로 뿜는다. */
export function vector(actor: Actor, main: number, small: number, kick = 0, way = 1): Record<Jet, number> {
  const v = actor.velocity;
  const speed = Math.max(Math.hypot(v.x, v.z), 1);
  const c = Math.cos(actor.yaw);
  const s = Math.sin(actor.yaw);
  const x = ((v.x * c - v.z * s) / speed) * way;
  const z = ((v.x * s + v.z * c) / speed) * way;
  const fast = clamp(speed / 26, 0, 1);
  return {
    main: main * (fast > 0.5 ? 0.35 + 0.65 * Math.max(z, 0) : 1) + kick * Math.max(z, 0),
    left: small * Math.max(-x, 0), right: small * Math.max(x, 0), front: small * Math.max(-z, 0), back: small * Math.max(z, 0),
  };
}
