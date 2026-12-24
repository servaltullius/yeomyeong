// 맞은 몸이 꺾이고, 멈춘 동안 그대로 버티다가, 제 무게로 되돌아온다.
// 그림에만 얹는다. 무기가 어디에 닿는지는 규칙의 자세로 셈하므로, 여기서 무엇이 꺾여도 싸움의 결과는 같다.
import type { Vector3 } from 'three';
import { clamp, DEG, EASE, follow, lerp, smooth } from '../core/math';
import type { Pose } from './pose';

/** 꺾인 모양. 각도는 도, 길이는 미터이고 기체 기준이다. 앞은 +z, 왼쪽은 +x다. */
export interface Bend {
  /** 윗몸이 앞으로 숙고, 왼쪽으로 틀리고, 오른쪽으로 눕는 각도. */
  pitch: number; twist: number; lean: number;
  /** 맞은 높이(0~1). 높으면 가슴이 더 꺾이고, 낮으면 골반이 더 꺾인다. */
  high: number;
  /** 발을 땅에 둔 채 골반이 밀린 거리와 내려앉은 깊이. */
  x: number; z: number; sink: number;
  /** 칼을 쥐지 않은 왼팔이 벌어지는 각도. */
  arm: number;
}

type BendKey = keyof Bend;

const NONE: Readonly<Bend> = { pitch: 0, twist: 0, lean: 0, high: 0.5, x: 0, z: 0, sink: 0, arm: 0 };
const KEYS = Object.keys(NONE) as BendKey[];
/** 겹쳐 맞아도 이보다 더 꺾이지 않는다. 이 밖에서는 관절이 어긋나 보인다. */
const MOST: Readonly<Omit<Bend, 'high'>> = { pitch: 44, twist: 46, lean: 36, x: 1.9, z: 2.1, sink: 3, arm: 62 };
/** 자세가 이미 꺾여 있으면 그만큼 덜 꺾인다. 등뼈를 다 더한 각도가 여기까지다. */
const FOLD = 58;
/** 무게 1인 한 방이 만드는 꺾임. down은 내리누르는 힘이 몸을 접는 각도와 앉히는 깊이다. */
const GIVE = { pitch: 17, twist: 19, lean: 16, x: 0.7, z: 0.8, sink: 0.35, arm: 24, down: { pitch: 11, sink: 1 } };
/** 고개와 왼팔이 몸을 뒤따르는 빠르기와, 뒤처진 만큼 더 꺾이는 정도. */
const WHIP = { rate: 13, head: 0.9, arm: 1.1 };
/** 되돌아올 때 제자리를 지나치는 정도. 1이면 지나치지 않는다. */
const DAMP = 0.56;

/** 한 방의 빠르기. snap은 꺾이는 데 걸리는 실제 시간, back은 제자리로 돌아올 때까지의 게임 시간이다. */
export interface Beat {
  snap: number;
  back: number;
  /** 다 꺾인 다음 이어서 받는 힘. 당겨졌다가 튕겨 나갈 때 쓴다. */
  then?: { bend: Bend; beat: Beat };
}

/**
 * 한 방이 몸을 꺾는 모양. force는 힘이 가는 쪽(길이 1), at은 맞은 자리(발밑이 0)이고 둘 다 기체 기준이다.
 * weight는 가벼운 한 칼이 1이다. 가슴 위를 맞으면 힘이 가는 쪽으로 젖혀지고, 배 아래를 맞으면 맞은 자리를 감싸며 접힌다.
 */
export function bendBy(force: Vector3, at: Vector3, weight: number): Bend {
  const high = clamp((at.y - 4) / 9, 0, 1);
  const fold = lerp(-0.9, 1, smooth(high * 1.6));
  const out = Math.max(Math.hypot(at.x, at.z), 0.01);
  const down = Math.max(-force.y, 0);
  return {
    pitch: (force.z * GIVE.pitch * fold + down * GIVE.down.pitch) * weight,
    twist: ((at.z * force.x - at.x * force.z) / out) * GIVE.twist * weight,
    lean: -force.x * GIVE.lean * fold * weight,
    high,
    x: force.x * GIVE.x * weight,
    z: force.z * GIVE.z * weight,
    sink: (GIVE.sink + down * GIVE.down.sink) * weight,
    arm: GIVE.arm * weight,
  };
}

/** 몸 하나가 지금 얼마나 꺾였나. */
export class Flinch {
  readonly now: Bend = { ...NONE };
  /** 몸을 한 박자 늦게 따라오는 값. 고개와 팔이 이만큼 뒤처진다. */
  private readonly trail: Bend = { ...NONE };
  private from: Bend = { ...NONE };
  private to: Bend = { ...NONE };
  private beat: Beat = { snap: 0, back: 1 };
  private t = Infinity;
  /** 무기를 규칙의 자리에 붙들어 둔 정도(0~1). 휘두르는 동안에는 그림의 칼이 판정과 어긋나지 않는다. */
  grip = 0;

  /** 꺾여 있나. */
  get on(): boolean {
    return this.t < Infinity;
  }

  /** 얼마나 꺾였는지를 각도 하나로. */
  get size(): number {
    return Math.hypot(this.now.pitch, this.now.twist * 0.7, this.now.lean);
  }

  reset(): void {
    Object.assign(this.now, NONE);
    Object.assign(this.trail, NONE);
    this.t = Infinity;
    this.grip = 0;
  }

  /** 한 방을 받는다. 아직 꺾여 있으면 그 자리에서 이어 꺾이고, 남은 것이 조금 더해진다. */
  take(bend: Bend, beat: Beat): void {
    this.from = { ...this.now };
    this.to = { ...bend };
    for (const k of KEYS) if (k !== 'high') this.to[k] = clamp(bend[k] + this.now[k] * 0.35, -MOST[k], MOST[k]);
    this.beat = beat;
    this.t = 0;
  }

  /** real은 실제로 흐른 시간, world는 게임이 흐른 시간이다. 꺾이는 것은 멈춘 동안에도 하고, 돌아오는 것은 게임의 시간으로 한다. */
  step(real: number, world: number, gripped: boolean): void {
    this.grip += ((gripped ? 1 : 0) - this.grip) * follow(gripped ? 24 : 9, real);
    if (!this.on) return;
    const { snap, back, then } = this.beat;
    // 다 꺾이고 남은 시간은 게임의 시간으로 이어 간다. 화면이 느려도 돌아오는 때가 밀리지 않는다
    const rest = snap - this.t;
    if (real <= rest) this.t += real;
    else this.t = Math.max(this.t, snap) + (rest > 0 ? (world * (real - rest)) / real : world);
    if (then && this.t > snap) return this.take(then.bend, then.beat);
    const k = this.t < snap ? EASE.out3(this.t / snap) : sway((this.t - snap) / back);
    for (const key of KEYS) this.now[key] = key === 'high' ? this.to.high : this.t < snap ? lerp(this.from[key], this.to[key], k) : this.to[key] * k;
    const lag = follow(WHIP.rate, real);
    for (const key of KEYS) this.trail[key] += (this.now[key] - this.trail[key]) * lag;
    if (this.t > snap + back * 3.2) this.reset();
  }

  /** 자세에 꺾인 것의 share만큼을 얹는다. free는 땅을 딛지 않은 정도다. 떠 있으면 발이 버티지 않으므로 골반이 밀리지 않는다. */
  apply(pose: Pose, free: number, share = 1): void {
    const b = scaled(this.now, share);
    const trail = scaled(this.trail, share);
    const legs = 1 - free;
    pose.px += b.x * legs;
    pose.pz += b.z * legs;
    pose.py -= b.sink * legs;
    const pitch = spare(b.pitch, pose.hx + pose.wx + pose.cx);
    const lean = spare(b.lean, pose.hz + pose.wz + pose.cz);
    const hips = lerp(0.4, 0.14, b.high);
    const shares = [['h', hips], ['w', 0.36], ['c', 0.64 - hips]] as const;
    let yaw = 0;
    for (const [j, part] of shares) {
      yaw += pose[`${j}y`] * DEG;
      const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
      // 허리가 틀려 있어도 힘이 온 쪽으로 꺾인다
      pose[`${j}x`] += (pitch * c - lean * s) * part;
      pose[`${j}z`] += (pitch * s + lean * c) * part;
      pose[`${j}y`] += b.twist * part;
    }
    const late = (k: 'pitch' | 'twist' | 'lean' | 'arm'): number => trail[k] - b[k];
    pose.nx += late('pitch') * WHIP.head;
    pose.ny += late('twist') * WHIP.head;
    pose.nz += late('lean') * WHIP.head;
    pose.ao += Math.max(trail.arm, 0) * (1 - pose.two);
    pose.af += late('pitch') * WHIP.arm * (1 - pose.two);
  }
}

/** 맞은 높이는 그대로 두고 꺾인 만큼만 share배로 줄인다. */
function scaled(bend: Bend, share: number): Bend {
  if (share === 1) return bend;
  const out = { ...bend };
  for (const k of KEYS) if (k !== 'high') out[k] *= share;
  return out;
}

/** 이미 bent만큼 꺾인 등뼈가 더 받을 수 있는 각도. */
function spare(add: number, bent: number): number {
  return clamp(add, Math.min(-FOLD - bent, 0), Math.max(FOLD - bent, 0));
}

/** 1에서 천천히 풀려나 0을 조금 지나쳤다가 가라앉는다. s가 1쯤일 때 처음 제자리를 지난다. */
function sway(s: number): number {
  const w = Math.PI - Math.acos(DAMP);
  const k = DAMP / Math.sqrt(1 - DAMP * DAMP);
  return Math.exp(-k * w * s) * (Math.cos(w * s) + k * Math.sin(w * s));
}
