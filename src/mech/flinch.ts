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
  /** 두 손이 몸을 따라 치켜들린 높이. 음수면 처진다. */
  toss: number;
}

type BendKey = keyof Bend;

const NONE: Readonly<Bend> = { pitch: 0, twist: 0, lean: 0, high: 0.5, x: 0, z: 0, sink: 0, arm: 0, toss: 0 };
const KEYS = Object.keys(NONE) as BendKey[];
/**
 * 겹쳐 맞아도 이보다 더 꺾이지 않는다. 이 밖에서는 관절이 어긋나 보인다. 칸마다 자르면 비스듬히 벤 것이 모두 같은 모서리로 몰리므로,
 * 꺾인 각도(turn)와 밀린 거리(shift)는 방향을 두고 크기만 줄인다.
 */
const MOST = { turn: 36, shift: 2.1, sink: 3.8, arm: 62, toss: 2.4 };
/** 몸이 이보다 더 솟으면 다리가 다 펴져 발이 땅에서 뜬다. */
const RISE = 1.1;
/** 자세가 이미 꺾여 있으면 그만큼 덜 꺾인다. 등뼈를 다 더한 각도가 여기까지다. */
const FOLD = 58;
/** 맞은 자리는 이 높이를 심장으로 치고 적는다. 키가 다른 두 상대가 같은 식을 쓴다. */
export const HEART = 12;
/** 무게 1인 한 방이 만드는 꺾임. down은 내리누르는 힘이 몸을 접는 각도와 앉히는 깊이다. */
const GIVE = { pitch: 17, twist: 19, lean: 16, x: 0.7, z: 0.8, sink: 0.35, arm: 24, down: { pitch: 11, sink: 1 } };
/**
 * 칼날이 지나가며 만드는 꺾임. 몸은 밀리는 것이 아니라 날에 끌려간다. lift는 걷어 올릴 때, press는 내리누를 때 더해진다. 눌린 몸은 골반이 뒤로(back) 빠지며 주저앉는다. 무게가 heavy를 넘는 칼은 더 접지 않고 더 깊이 앉힌다.
 * low는 다리를 베인 몸이 끌려가는 쪽과 반대로 넘어지는 정도, nudge는 베이면서 뒤로도 밀리는 정도, bite는 이만큼 가로지르면 온전히 끌려가는 선이다.
 */
const DRAG = {
  pitch: 19, twist: 26, lean: 24, x: 1, z: 0.9, sink: 0.75, arm: 15, low: 0.75, nudge: 0.3, bite: 0.6,
  lift: { tilt: 36, sink: -2.4, toss: 1.9, arm: 16 },
  press: { tilt: 17, heavy: 1.7, sink: 2.2, back: 0.5, toss: -0.9 },
};
/** 고개와 왼팔과 쥔 무기가 몸을 뒤따르는 빠르기와, 뒤처진 만큼 더 꺾이는 정도. */
const WHIP = { rate: 13, head: 0.9, arm: 0.7, weapon: 0.7, raise: 10 };
/** 떠 있는 몸의 다리가 몸이 끌려간 거리의 몇 배만큼 흔들리나. 위를 맞으면 반대로, 다리를 맞으면 같은 쪽으로 간다. lift는 솟거나 꺼질 때 따라 움직이는 정도, rise는 걷어 올릴 때 더 솟는 정도다. */
const HANG = { low: 2, high: -1.6, lift: 0.8, rise: 1.2 };
/** 꺾인 각도에서 골반이 맡는 몫. 다리를 맞을수록 크다. sat은 주저앉은 몸이 골반부터 접히며 더 맡는 몫이고, 이것이 없으면 허리만 경첩처럼 꺾인다. */
const HIPS = { low: 0.42, high: 0.28, sat: 0.24 };
/** 되돌아올 때 제자리를 지나치는 정도. 1이면 지나치지 않는다. */
const DAMP = 0.74;

/** 한 방의 빠르기. snap은 꺾이는 데 걸리는 실제 시간, back은 제자리로 돌아올 때까지의 게임 시간이다. */
export interface Beat {
  snap: number;
  back: number;
  /** 다 꺾인 다음 이어서 받는 힘. 당겨졌다가 튕겨 나갈 때 쓴다. */
  then?: { bend: Bend; beat: Beat };
}

/**
 * 부딪힌 것이 몸을 미는 모양. force는 힘이 가는 쪽(길이 1), at은 맞은 자리(발밑이 0, 심장이 HEART)이고 둘 다 기체 기준이다.
 * weight는 가벼운 한 칼이 1이다. 가슴 위를 맞으면 힘이 가는 쪽으로 젖혀지고, 배 아래를 맞으면 맞은 자리를 감싸며 접힌다.
 */
export function bendBy(force: Vector3, at: Vector3, weight: number): Bend {
  const high = clamp((at.y - 4) / 9, 0, 1);
  const fold = lerp(-0.7, 1, smooth((high - 0.25) * 2));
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
    toss: 0,
  };
}

/**
 * 칼날이 몸을 끌고 가는 모양. edge는 날이 몸을 가로지른 쪽, push는 벤 쪽에서 멀어지는 쪽이다. 나머지는 bendBy와 같다.
 * edge의 길이는 날이 가로지른 정도(0~1)다. 가로지르지 않고 곧게 밀고 들어온 날은 끌지 못하고 민다.
 * 옆으로 베면 그쪽으로 틀리며 눕고, 걷어 올리면 몸이 펴지며 뒤로 들리고, 내려 베면 무릎이 꺾이며 접힌다.
 * 다리를 베면 다리만 끌려가고 윗몸은 남아서 거꾸로 넘어간다.
 */
export function dragBy(edge: Vector3, push: Vector3, at: Vector3, weight: number): Bend {
  const out = Math.max(Math.hypot(at.x, at.z), 0.01);
  const across = edge.length();
  const hold = smooth(across / DRAG.bite);
  const bend = bendBy(push, at, weight * lerp(1, DRAG.nudge, hold));
  if (hold === 0) return bend;
  weight *= hold / across;
  const [up, down] = [Math.max(edge.y, 0), Math.max(-edge.y, 0)];
  const press = down * DRAG.press.tilt * Math.min(weight, DRAG.press.heavy);
  // 다리에 닿았어도 걷어 올리는 날은 곧 윗몸까지 훑는다
  const legs = (1 - smooth((at.y - 4.5) / 2)) * (1 - smooth((up / across) * 2));
  const fold = lerp(1, -DRAG.low, legs);
  bend.pitch += (edge.z * DRAG.pitch * fold + push.z * up * DRAG.lift.tilt) * weight + Math.abs(push.z) * press;
  bend.lean += (-edge.x * DRAG.lean * fold - push.x * up * DRAG.lift.tilt) * weight + push.x * press;
  bend.twist += ((at.z * edge.x - at.x * edge.z) / out) * DRAG.twist * weight;
  bend.x += (edge.x * DRAG.x * (1 + legs * 0.5) + push.x * down * DRAG.press.back) * weight;
  bend.z += (edge.z * DRAG.z * (1 + legs * 0.5) + push.z * down * DRAG.press.back) * weight;
  bend.sink += (DRAG.sink + up * DRAG.lift.sink + down * DRAG.press.sink) * weight;
  bend.arm += (DRAG.arm + up * DRAG.lift.arm) * weight;
  bend.toss += (up * DRAG.lift.toss + down * DRAG.press.toss) * weight;
  return bend;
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
    return turned(this.now);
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
    const to = { ...bend };
    for (const k of KEYS) if (k !== 'high') to[k] += this.now[k] * 0.35;
    const [turn, shift] = [Math.min(1, MOST.turn / turned(to)), Math.min(1, MOST.shift / Math.hypot(to.x, to.z))];
    for (const k of ['pitch', 'twist', 'lean'] as const) to[k] *= turn;
    for (const k of ['x', 'z'] as const) to[k] *= shift;
    to.sink = clamp(to.sink, -RISE, MOST.sink);
    to.arm = clamp(to.arm, -MOST.arm, MOST.arm);
    to.toss = clamp(to.toss, -MOST.toss, MOST.toss);
    this.to = to;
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

  /** 자세에 꺾인 것의 share만큼을 얹는다. free는 땅을 딛지 않은 정도다. 떠 있으면 발이 버티지 않으므로 몸이 허리를 축으로 돌고 다리가 반대로 흔들린다. */
  apply(pose: Pose, free: number, share = 1): void {
    const b = scaled(this.now, share);
    const trail = scaled(this.trail, share);
    const legs = 1 - free * 0.5;
    pose.px += b.x * legs;
    pose.pz += b.z * legs;
    // 떠 있는 몸은 걷어 올리면 발에 붙들리지 않고 통째로 솟는다
    pose.py -= b.sink * (b.sink < 0 ? 1 + free * HANG.rise : legs);
    const sway = lerp(HANG.low, HANG.high, b.high) * free;
    for (const s of ['l', 'r'] as const) {
      pose[`${s}x`] += trail.x * sway;
      pose[`${s}z`] += trail.z * sway;
      pose[`${s}y`] -= trail.sink * HANG.lift * free;
    }
    const pitch = spare(b.pitch, pose.hx + pose.wx + pose.cx);
    const lean = spare(b.lean, pose.hz + pose.wz + pose.cz);
    const hips = lerp(HIPS.low, HIPS.high, b.high) + HIPS.sat * clamp(b.sink / MOST.sink, 0, 1);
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
    // 무거운 무기는 가던 쪽을 그대로 가리키려 한다. 몸이 먼저 돌고 무기가 뒤따른다
    const [ca, sa] = [Math.cos(pose.az * DEG), Math.sin(pose.az * DEG)];
    pose.az += late('twist') * WHIP.weapon;
    pose.el += (late('lean') * sa - late('pitch') * ca) * WHIP.weapon;
    pose.gy += trail.toss;
    pose.af += Math.max(trail.toss, 0) * WHIP.raise * (1 - pose.two);
  }
}

/** 세 각도를 하나로. 틀리는 것은 눕거나 숙는 것보다 덜 커 보인다. */
function turned(b: Readonly<Bend>): number {
  return Math.hypot(b.pitch, b.twist * 0.7, b.lean);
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
