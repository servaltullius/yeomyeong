// 상대가 읽는 여명의 버릇. 몇 초에 걸쳐 되풀이한 것만 버릇으로 친다. 누른 단추를 그 자리에서 읽지 않으므로, 버릇을 바꾸면 상대도 잊는다.
import { Vector3 } from 'three';
import { clamp, follow, lerp } from '../core/math';

/** 상대가 읽고 맞서는 버릇. 쏘기만 한다, 한쪽으로만 돈다, 서둘러 피한다, 모은 칼을 쥐고 기다린다. */
export type Habit = 'guns' | 'whirl' | 'rash' | 'coiled';

/** 이보다 크면 버릇이 든 것이다. */
export const WONT = 0.5;
/** 칼을 쓰지 않은 지 dry초부터 쏘기만 하는 것으로 보고 ramp초에 걸쳐 굳어진다. 쏘지 않은 지 lull초가 지나면 푼다. */
const GUNS = { dry: 6, ramp: 3, lull: 1.2 };
/** 이보다 빠르게(m/s) 옆으로 움직여야 도는 것이다. */
const ROUND = 14;
/** 버릇이 드는 빠르기(1초에). */
const RATE = { whirl: 0.45, coiled: 0.7, fades: 0.12 };
/** 타격이 이만큼(초) 넘게 남았는데 피하면 서두른 것이다. */
const EARLY = 0.32;
/** 회피 한 번이 버릇을 바꾸는 몫. */
const LEARN = 0.34;

/** 이번 걸음에 여명이 한 것. */
export interface Deed {
  firing: boolean;
  /** 칼을 휘두르거나 걷어차는 중인가. */
  cutting: boolean;
  coiling: boolean;
  /** 여명이 선 자리와, 상대가 여명을 보는 방향(라디안). */
  at: Vector3;
  yaw: number;
}

export class Habits {
  /** 도는 쪽. 상대의 왼쪽으로만 돌면 1, 오른쪽으로만 돌면 -1에 가까워진다. */
  whirl = 0;
  /** 휘두르기 한참 전에 서둘러 피하는 정도(0~1). */
  rash = 0;
  /** 모은 칼을 쥐고 기다리는 정도(0~1). */
  coiled = 0;
  /** 여명이 정말로 움직인 빠르기. 벽에 대고 달리는 것은 움직인 것이 아니다. */
  readonly drift = new Vector3();
  private readonly was = new Vector3();
  private seen = false;
  private dry = 0;
  private lull = GUNS.lull;

  /** 칼을 거두고 쏘기만 하는 정도(0~1). */
  get guns(): number {
    return this.lull < GUNS.lull ? clamp((this.dry - GUNS.dry) / GUNS.ramp, 0, 1) : 0;
  }

  reset(): void {
    this.whirl = this.rash = this.coiled = this.dry = 0;
    this.lull = GUNS.lull;
    this.drift.set(0, 0, 0);
    this.seen = false;
  }

  step(dt: number, { firing, cutting, coiling, at, yaw }: Deed): void {
    this.dry = cutting ? 0 : this.dry + dt;
    this.lull = firing ? 0 : this.lull + dt;
    if (this.seen) this.drift.subVectors(at, this.was).divideScalar(dt);
    this.was.copy(at);
    this.seen = true;
    const across = this.drift.x * Math.cos(yaw) - this.drift.z * Math.sin(yaw);
    this.whirl = lerp(this.whirl, Math.abs(across) > ROUND ? Math.sign(across) : 0, follow(RATE.whirl, dt));
    this.coiled = lerp(this.coiled, coiling ? 1 : 0, follow(RATE.coiled, dt));
    this.rash = lerp(this.rash, 0, follow(RATE.fades, dt));
  }

  /** 회피했다. left는 상대의 타격이 닿기까지 남은 시간(초)이다. */
  dodge(left: number): void {
    this.rash = lerp(this.rash, left > EARLY ? 1 : 0, LEARN);
  }
}
