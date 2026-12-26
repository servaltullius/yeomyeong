// 뜯겨 떨어진 부품들. 뜯긴 순간 이미 창고에 있고, 여기 있는 것은 지금 몸에 박을 수 있는 기회다.
import { Vector3 } from 'three';
import { wrapAngle } from '../core/math';
import type { Part } from '../parts/part';
import type { FoeKind } from './tune';

export const GRAFT = {
  /** 이 안에서 누르고 있으면 박힌다. */
  reach: 9,
  seconds: 0.7,
  /** 누르는 동안의 빠르기. */
  walk: 0.45,
  /** 벗겨진 부품이 튕겨 나가며 이 안의 상대를 울리는 힘. */
  range: 30,
  impact: 40,
  /** 떨어지기 전에 머리 위(high)까지에서 낚아챌 수 있는 때(초)와, 낚아채면 벌써 끝나 있는 만큼(초). 칼을 벤 자리에서 상대에게서 막 떨어져 나온 것에 손이 닿는다(reach). */
  snatch: { from: 0.15, high: 18, ahead: 0.35, reach: 15 },
} as const;

const RISE = 9;
const FALL = 34;

export interface Drop {
  readonly part: Part;
  /** 온전히 떼어 냈나. */
  readonly clean: boolean;
  /** 이것을 달고 있던 거신. 짐으로 실려 온 것이면 null이다. */
  readonly owner: FoeKind | null;
  readonly at: Vector3;
  readonly from: Vector3;
  readonly to: Vector3;
  /** 날아가는 데 걸리는 시간과 떠난 뒤로 지난 시간. */
  readonly flight: number;
  age: number;
}

export class Drops {
  private all: Drop[] = [];

  get list(): readonly Drop[] {
    return this.all;
  }

  /** from에서 떠올라 to에 떨어진다. */
  launch(part: Part, clean: boolean, from: Vector3, to: Vector3, owner: FoeKind | null = null): void {
    const flight = (RISE + Math.sqrt(RISE * RISE + 2 * FALL * Math.max(from.y - to.y, 0))) / FALL;
    this.all.push({ part, clean, owner, at: from.clone(), from: from.clone(), to: to.clone(), flight, age: 0 });
  }

  /** 손에 쥔 것(held)은 떨어지지 않는다. */
  step(dt: number, landed: (drop: Drop) => void, held?: number): void {
    for (const d of this.all) {
      if (d.age >= d.flight || d.part.id === held) continue;
      d.age += dt;
      if (d.age >= d.flight) {
        d.at.copy(d.to);
        landed(d);
        continue;
      }
      d.at.lerpVectors(d.from, d.to, d.age / d.flight).setY(d.from.y + RISE * d.age - (FALL * d.age * d.age) / 2);
    }
  }

  /** p에서 손이 닿는 것. 여럿이면 쥐고 있던 것(held), 그다음은 보는 쪽에 가까운 것을 고른다. */
  near(p: Vector3, look: number, held?: number): Drop | null {
    let best: Drop | null = null;
    let least = Infinity;
    for (const d of this.all) {
      const flying = d.age < d.flight;
      const away = flying ? Math.hypot(d.at.x - p.x, d.at.z - p.z) : d.at.distanceTo(p);
      if (away > (flying ? GRAFT.snatch.reach : GRAFT.reach) || (flying && (d.age < GRAFT.snatch.from || Math.abs(d.at.y - p.y) > GRAFT.snatch.high))) continue;
      if (d.part.id === held) return d;
      const score = away * 0.1 + Math.abs(wrapAngle(Math.atan2(d.at.x - p.x, d.at.z - p.z) - look));
      if (score < least) [best, least] = [d, score];
    }
    return best;
  }

  take(id: number): void {
    this.all = this.all.filter((d) => d.part.id !== id);
  }

  clear(): void {
    this.all = [];
  }
}
