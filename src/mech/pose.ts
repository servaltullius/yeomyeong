import { Matrix4, Mesh, Object3D, Quaternion, Vector3 } from 'three';
import { clamp, DEG, EASE, follow, lerp, Spring, type EaseName } from '../core/math';
import { Flinch } from './flinch';
import { outline, settle, sunk, type Aside, type Bent, type Bulk, type Ground } from './settle';
import { SIDES, SOLE, type Body, type BoneName, type Side } from './skeleton';

export { SOLE } from './skeleton';

/**
 * 자세는 숫자 묶음 하나다. 칼은 가슴 앞 공간에서 손잡이 자리와 칼끝 방향으로 적고, 팔은 칼을 따라간다.
 * 발은 땅 위의 자리로 적고, 다리가 그 자리를 따라간다.
 *
 * 각도는 도, 길이는 미터. 앞은 +z, 기체의 왼쪽이 +x다.
 */
export interface Pose {
  /** 골반을 선 자세에서 옮긴 거리. */
  px: number; py: number; pz: number;
  hx: number; hy: number; hz: number;
  wx: number; wy: number; wz: number;
  cx: number; cy: number; cz: number;
  nx: number; ny: number; nz: number;
  /** 손잡이 자리(가슴 관절에서 위로 1.6m인 점 기준). */
  gx: number; gy: number; gz: number;
  /** 칼끝 방향: 0이면 앞, +면 왼쪽. */
  az: number;
  /** 칼끝 높이: 90이면 하늘. */
  el: number;
  /** 날이 보는 쪽: 0 아래, 90 왼쪽으로 베기, -90 오른쪽으로 베기, 180 위. */
  ro: number;
  /** 왼손이 손잡이를 쥔 정도. */
  two: number;
  /** 팔꿈치를 바깥으로 든 각도. */
  re: number; le: number;
  /** 칼을 쥐지 않은 왼팔: 앞으로, 옆으로, 비틀기, 팔꿈치 굽힘. */
  af: number; ao: number; at: number; ae: number;
  /** 왼발, 오른발: 자리, 발끝 방향, 발목 숙임. */
  lx: number; ly: number; lz: number; lw: number; lp: number;
  rx: number; ry: number; rz: number; rw: number; rp: number;
  /** 날개 펼침과 분사 세기(0~1). */
  wo: number;
  bo: number;
  /** 1이면 발을 땅에 심지 않는다. */
  air: number;
  /** 왼발과 오른발을 저마다 땅에서 뗀 정도. 발놀림을 적어 둔 동작(Swing)만 쓴다. */
  lf: number;
  rf: number;
}

export type PoseKey = keyof Pose;

/** 여명이 선 자세. 칼을 끄는 오른쪽 다리에 무게를 싣고, 골반과 어깨가 서로 엇갈려 기운다. 왼 다리는 앞에서 쉰다. */
export const STAND: Pose = {
  px: -0.8, py: -0.42, pz: -0.2, hx: 5, hy: -4, hz: -6, wx: 3, wy: -10, wz: 6, cx: 6, cy: -15, cz: 6, nx: -9, ny: 25, nz: -4,
  gx: -3.6, gy: -4.0, gz: 0.3, az: -146, el: -20, ro: 90, two: 0, re: 28, le: 20,
  af: 6, ao: 20, at: 10, ae: 30,
  lx: 1.9, ly: 0, lz: 1.9, lw: 24, lp: 0, rx: -1.75, ry: 0, rz: -0.8, rw: -30, rp: 0,
  wo: 0, bo: 0, air: 0, lf: 0, rf: 0,
};

/** 무게를 몸 한가운데로 되돌린 자세. 움직이는 자세와 동작은 여기서 갈라져 나온다. */
export const LEVEL: Pose = {
  ...STAND,
  px: 0, pz: 0, hy: -16, hz: 0, wy: -4, wz: 0, cy: -8, cz: 0, ny: 22, nz: 0,
  af: 14, ao: 17, ae: 38,
};

const KEYS = Object.keys(STAND) as PoseKey[];
const BODY_KEYS = new Set<PoseKey>(['px', 'py', 'pz', 'hx', 'hy', 'hz', 'wx', 'wy', 'wz', 'cx', 'cy', 'cz']);

export function copyPose(from: Pose, to: Pose): Pose {
  for (const k of KEYS) to[k] = from[k];
  return to;
}

export function blendPose(a: Pose, b: Pose, t: number, out: Pose): Pose {
  for (const k of KEYS) out[k] = lerp(a[k], b[k], t);
  return out;
}

export interface KeyFrame {
  t: number;
  /** 이 자세에 닿기까지의 빠르기 변화. */
  ease?: EaseName;
  pose: Partial<Pose>;
}

/** 동작 하나. 첫 자세는 시작할 때의 자세를 그대로 이어받는다. */
export class Clip {
  readonly duration: number;
  protected readonly frames: { t: number; ease: EaseName; pose: Pose }[] = [];

  constructor(
    readonly name: string,
    keys: readonly KeyFrame[],
    /** 몸통이 칼보다 먼저 움직이는 시간. 허리에서 칼끝으로 힘이 옮겨 가게 한다. */
    readonly lead = 0.05,
    base: Pose = LEVEL,
  ) {
    let last = base;
    for (const key of keys) {
      const pose = { ...last, ...key.pose };
      this.frames.push({ t: key.t, ease: key.ease ?? 'inout', pose });
      last = pose;
    }
    this.duration = keys[keys.length - 1]!.t;
  }

  sample(t: number, from: Pose, out: Pose): Pose {
    this.at(t, from, out, false);
    this.at(Math.min(t + this.lead, this.duration), from, out, true);
    return out;
  }

  private at(t: number, from: Pose, out: Pose, body: boolean): void {
    let i = 0;
    while (i < this.frames.length - 1 && t > this.frames[i]!.t) i++;
    const b = this.frames[i]!;
    const a = i > 0 ? this.frames[i - 1]! : { t: 0, pose: from };
    const span = b.t - a.t;
    const k = EASE[b.ease](span > 0 ? clamp((t - a.t) / span, 0, 1) : 1);
    for (const key of KEYS) if (BODY_KEYS.has(key) === body) out[key] = lerp(a.pose[key], b.pose[key], k);
  }
}

const X = new Vector3(1, 0, 0);

/** 도로 적은 세 각도를 회전으로(YXZ). */
export function eulerQ(x: number, y: number, z: number, out: Quaternion): Quaternion {
  const c1 = Math.cos((x * DEG) / 2), c2 = Math.cos((y * DEG) / 2), c3 = Math.cos((z * DEG) / 2);
  const s1 = Math.sin((x * DEG) / 2), s2 = Math.sin((y * DEG) / 2), s3 = Math.sin((z * DEG) / 2);
  return out.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3);
}

interface Frame {
  p: Vector3;
  q: Quaternion;
}
const frame = (): Frame => ({ p: new Vector3(), q: new Quaternion() });
type Frames = Map<BoneName, Frame>;

/** 용수철이 이번 걸음에 남긴 것. 자세를 다시 풀 때 그대로 쓴다. */
const STILL = { x: 0, y: 0, z: 0, drop: 0, swayX: 0, swayZ: 0, wingX: 0, wingZ: 0, lift: 0 };

export interface RigSpec {
  /** 왼손이 쥐는 자리(무기 길이 방향). */
  offGrip: number;
  /** 등에 단 위쪽 부품과 아래쪽 부품의 기본 각도: 뒤로 눕힘, 바깥으로 벌림(도). */
  wing: readonly [number, number];
  /** 위쪽 부품이 기본 각도에서 앞으로 기우는 한계(도). 더 기울면 어깨에 세워 둔 포를 뚫는다. */
  fore: number;
  tail: readonly [number, number];
}

/** 손목에서 손잡이 한가운데까지. */
const PALM = 0.9;
/** 꺾인 몸을 그릴 때 손이 손잡이에서 이만큼까지는 더 벌어져도 된다. */
const SLIP = 0.2;
/** 꺾인 몸의 어긋난 곳을 되돌리는 횟수. 골반을 당기면 팔과 자루도 움직이므로 몇 번 되풀이한다. */
const SETTLE = 7;
/** 비켜 든 무기가 제자리로 돌아오는 빠르기와, 다 돌아왔다고 보는 각도(라디안)와 거리(m). */
const ASIDE = { rate: 12, done: 0.01 };

/** 그리는 두 발과 골반이 규칙의 몸에서 벗어난 만큼(기체 기준)과, 발을 들고 젖히는 비율. */
export interface Slide extends Readonly<Record<Side | 'hips', Vector3>> { low: number }

export class Rig {
  /** 칼은 손이 아니라 기체에 달고, 손이 칼을 쥔다. 화면에 그리는 자리다. */
  readonly weapon = new Object3D();
  /** 규칙이 보는 칼의 자리. 맞은 몸이 꺾여 그림의 칼이 딸려 가도 이 자리는 그대로다. */
  readonly held: Readonly<Frame> = frame();
  /** 맞은 몸이 꺾인 모양. 그림에만 얹는다. */
  readonly flinch = new Flinch();
  /** 규칙의 뼈와 그리는 뼈. 꺾이지 않았으면 그리는 뼈도 규칙의 것이다. */
  private readonly ruled: Frames = new Map();
  private readonly shown: Frames = new Map();
  private frames = this.ruled;
  /** 지금 화면에 규칙의 자세가 아니라 그리는 자세가 있나. */
  private apart = false;
  /** 그리는 무기를 비켜 든 것. 장마다 앞 장의 것에서 이어 푼다. 처음부터 다시 풀면 다리의 어느 쪽으로 비킬지가 장마다 바뀌어 무기가 튄다. */
  private readonly aside: Aside = { turn: new Quaternion(), shift: new Vector3() };
  private readonly last: Pose = { ...STAND };
  private readonly felt = { ...STILL };
  private readonly springs = {
    wingX: new Spring(70, 7), wingZ: new Spring(70, 7), hitX: new Spring(120, 11), hitZ: new Spring(120, 11), hitY: new Spring(110, 11), drop: new Spring(150, 14), shoulder: new Spring(160, 12), recoil: new Spring(420, 26), swayX: new Spring(85, 9), swayZ: new Spring(85, 9),
  };
  private readonly lastHips = new Vector3();
  private readonly lastVel = new Vector3();
  private readonly tmp = { m: new Matrix4(), q: new Quaternion(), a: new Vector3(), b: new Vector3(), c: new Vector3(), d: new Vector3() };
  private readonly q0 = new Quaternion();
  /** 마지막으로 푼 두 발이 디딜 자리까지 모자란 만큼. */
  private readonly short = { L: new Vector3(), R: new Vector3() };
  private kick = 0;
  private warm = false;
  /** 왼팔이 겨누는 곳(기체 기준 방향)과 겨눈 정도(0~1). 쏠 때마다 팔이 한 번 튄다. */
  readonly sight = { dir: new Vector3(0, 0, 1), on: 0 };
  /** 고개를 드는 각도(도). 위나 아래의 상대를 본다. */
  gaze = 0;

  constructor(readonly body: Body, private readonly spec: RigSpec) {
    body.group.add(this.weapon);
    for (const name of Object.keys(body.bones) as BoneName[]) for (const frames of [this.ruled, this.shown]) frames.set(name, frame());
  }

  /** 흔들리던 것과 겨누던 것을 모두 가라앉히고 pose로 선다. */
  reset(pose: Pose): void {
    for (const spring of Object.values(this.springs)) spring.reset();
    this.flinch.reset();
    this.kick = this.gaze = this.sight.on = 0;
    this.sight.dir.set(0, 0, 1);
    this.warm = false;
    Object.assign(this.felt, STILL);
    this.frames = this.ruled;
    this.apart = false;
    this.rest();
    this.solve(pose);
    this.held.p.copy(this.weapon.position);
    this.held.q.copy(this.weapon.quaternion);
  }

  /** 맞은 충격. 앞뒤, 좌우, 비틀림을 도 단위 속도로 준다. */
  jolt(x: number, y: number, z: number, drop = 0): void {
    this.springs.hitX.kick(x);
    this.springs.hitY.kick(y);
    this.springs.hitZ.kick(z);
    this.springs.drop.kick(-drop);
    this.springs.shoulder.kick(Math.abs(x) + Math.abs(z));
  }

  /** 팔에 단 포의 반동. */
  recoil(power: number): void {
    this.springs.recoil.kick(power);
    this.springs.hitY.kick(power * 0.35);
    this.springs.hitX.kick(-power * 0.18);
  }

  /** 왼팔을 겨누는 쪽으로 뻗는다. 위팔은 조금 내리고 아래팔이 곧게 가리킨다. */
  private point(chest: Frame, shoulder: Vector3, la: number, lb: number): void {
    const { on } = this.sight;
    const d = this.sight.dir.clone().normalize();
    d.y += this.kick * DEG;
    d.normalize();
    const out = new Vector3(1, 0, 0).applyQuaternion(chest.q);
    const across = (dir: Vector3): Quaternion => {
      const y = dir.clone().negate();
      const x = out.clone().addScaledVector(y, -out.dot(y)).normalize();
      this.tmp.m.makeBasis(x, y, new Vector3().crossVectors(x, y));
      return new Quaternion().setFromRotationMatrix(this.tmp.m);
    };
    const upper = d.clone().multiplyScalar(0.62).add(new Vector3(0, -0.72, 0).applyQuaternion(chest.q)).addScaledVector(out, 0.3).normalize();
    const arm = this.frame('armL');
    const fore = this.frame('foreL');
    const hand = this.frame('handL');
    arm.q.slerp(across(upper), on);
    arm.p.copy(shoulder);
    fore.p.copy(new Vector3(0, -la, 0).applyQuaternion(arm.q)).add(shoulder);
    fore.q.slerp(across(d), on);
    hand.p.copy(new Vector3(0, -lb, 0).applyQuaternion(fore.q)).add(fore.p);
    hand.q.slerp(fore.q, on);
  }

  /** 마지막으로 잡은 뼈의 자리(기체 기준). */
  joint(name: BoneName): Readonly<Frame> {
    return this.frame(name);
  }

  /** 화면에 그린 뼈의 자리(기체 기준). */
  seen(name: BoneName): Readonly<Frame> {
    return (this.apart ? this.shown : this.ruled).get(name)!;
  }

  private frame(name: BoneName): Frame {
    return this.frames.get(name)!;
  }

  /** 부모 기준 회전 local로 뼈의 자리를 잡는다. */
  private fk(name: BoneName, parent: BoneName | null, local: Quaternion, offset?: Vector3): Frame {
    const f = this.frame(name);
    const rest = this.body.rest[name];
    if (parent) {
      const p = this.frame(parent);
      f.q.copy(p.q).multiply(local);
      f.p.copy(rest);
      if (offset) f.p.add(offset);
      f.p.applyQuaternion(p.q).add(p.p);
    } else {
      f.q.copy(local);
      f.p.copy(rest);
      if (offset) f.p.add(offset);
    }
    return f;
  }

  /** 두 마디 팔다리를 목표에 맞춘다. pole은 가운데 관절이 튀어나올 쪽이다. */
  private limb(upper: BoneName, lower: BoneName, root: Vector3, target: Vector3, pole: Vector3, la: number, lb: number, hinge: 1 | -1): void {
    const { a, b, c, d, m } = this.tmp;
    const to = a.copy(target).sub(root);
    const dist = clamp(to.length(), Math.abs(la - lb) + 0.05, la + lb - 0.015);
    to.normalize();
    const cos = clamp((la * la + dist * dist - lb * lb) / (2 * la * dist), -1, 1);
    const side = b.copy(pole).addScaledVector(to, -pole.dot(to));
    if (side.lengthSq() < 1e-6) side.set(0, 0, 1).addScaledVector(to, -to.z);
    side.normalize();
    const mid = c.copy(root).addScaledVector(to, cos * la).addScaledVector(side, Math.sqrt(1 - cos * cos) * la);
    const end = d.copy(root).addScaledVector(to, dist);
    const x = new Vector3().crossVectors(side, to).multiplyScalar(hinge).normalize();
    const place = (name: BoneName, from: Vector3, until: Vector3): void => {
      const y = new Vector3().subVectors(from, until).normalize();
      const z = new Vector3().crossVectors(x, y).normalize();
      m.makeBasis(x, y, z);
      const f = this.frame(name);
      f.q.setFromRotationMatrix(m);
      f.p.copy(from);
    };
    place(upper, root, mid);
    place(lower, mid, end);
  }

  /** 관성으로 흔들리는 부위까지 포함해 자세를 기체에 입힌다. */
  apply(pose: Pose, dt: number, worldVelocity: Vector3): void {
    const { body, springs, felt } = this;
    this.kick = springs.recoil.step(0, dt);
    felt.x = springs.hitX.step(0, dt);
    felt.y = springs.hitY.step(0, dt);
    felt.z = springs.hitZ.step(0, dt);
    felt.drop = springs.drop.step(0, dt);
    const hips = new Vector3(pose.px, pose.py + felt.drop, pose.pz).add(body.rest.hips);
    // 속도 변화가 상체와 등과 날개에 남긴 관성. 다리가 먼저 가고 상체는 한 박자 늦게 따라온다
    // 첫 걸음에는 견줄 앞자리가 없다
    if (!this.warm) this.lastHips.copy(hips);
    const vel = worldVelocity.clone().addScaledVector(hips.clone().sub(this.lastHips), dt > 0 ? 1 / dt : 0);
    const acc = this.warm && dt > 0 ? vel.clone().sub(this.lastVel).divideScalar(dt) : new Vector3();
    this.lastHips.copy(hips);
    this.lastVel.copy(vel);
    this.warm = true;
    springs.swayX.kick(clamp(-acc.z * dt * 0.95, -80, 80));
    springs.swayZ.kick(clamp(acc.x * dt * 0.95, -80, 80));
    felt.swayX = clamp(springs.swayX.step(0, dt), -13, 13);
    felt.swayZ = clamp(springs.swayZ.step(0, dt), -13, 13);
    springs.wingX.kick(clamp(acc.z * 0.12 + acc.y * 0.1, -14, 14));
    springs.wingZ.kick(clamp(acc.x * 0.1, -10, 10));
    felt.wingX = clamp(springs.wingX.step(0, dt), -22, 22);
    felt.wingZ = clamp(springs.wingZ.step(0, dt), -16, 16);
    felt.lift = springs.shoulder.step(0, dt) * 0.12;
    copyPose(pose, this.last);
    this.solve(pose);
    this.held.p.copy(this.weapon.position);
    this.held.q.copy(this.weapon.quaternion);
    this.dress();
  }

  /**
   * 그리는 몸이 규칙의 몸과 달라야 하면 다시 그린다. 맞아서 꺾였거나, 밀려나며 발이 끌리거나(slide), 떠 있는 몸이 늘어뜨린 무기가 땅에 묻힐 때다.
   * dt는 실제로 흐른 시간, free는 땅을 딛지 않은 정도다.
   */
  draw(dt: number, free: number, ground: Ground, slide: Slide | null): void {
    const { held, bulk, flinch: { grip, on } } = this;
    const { turn, shift } = this.aside;
    turn.slerp(this.q0.identity(), follow(ASIDE.rate, dt));
    shift.multiplyScalar(1 - follow(ASIDE.rate, dt));
    if (!on && !slide && turn.angleTo(this.q0) + shift.length() < ASIDE.done && !sunk({ held, bulk, ground, free, grip })) {
      if (this.apart) this.dress();
      this.apart = false;
      this.rest();
      return;
    }
    const most = this.slip(held) + SLIP;
    this.frames = this.shown;
    this.apart = true;
    let aside = this.aside;
    const bend = (share: number): void => { aside = this.bend({ ruled: this.ruled, shown: this.shown, held, weapon: this.grasp, short: this.short, bulk, offGrip: this.spec.offGrip, ground, free, grip }, slide, share); };
    bend(1);
    if (grip > 0 && this.slip(this.grasp) > most) {
      // 다 꺾이면 붙들어 둔 칼에 팔이 닿지 않는다. 손이 칼을 놓치지 않는 데까지만 꺾는다
      let [low, high] = [0, 1];
      for (let i = 0; i < 5; i++) {
        const mid = (low + high) / 2;
        bend(mid);
        if (this.slip(this.grasp) > most) high = mid;
        else low = mid;
      }
      bend(low);
    }
    turn.copy(aside.turn);
    shift.copy(aside.shift);
    this.dress();
    this.frames = this.ruled;
  }

  /** 비켜 든 무기를 제자리에 둔다. */
  private rest(): void {
    this.aside.turn.identity();
    this.aside.shift.set(0, 0, 0);
  }

  /** 마지막 자세를 share만큼 꺾어 다시 푼다. 무기를 비켜 든 것을 돌려준다. */
  private bend(bent: Bent, slide: Slide | null, share: number): Aside {
    const pose = { ...this.last };
    const aside = { turn: this.aside.turn.clone(), shift: this.aside.shift.clone() };
    if (slide) {
      pose.px += slide.hips.x * share;
      pose.pz += slide.hips.z * share;
      for (const [side, x, y, z, tip] of [['L', 'lx', 'ly', 'lz', 'lp'], ['R', 'rx', 'ry', 'rz', 'rp']] as const) {
        pose[x] += slide[side].x;
        pose[z] += slide[side].z;
        pose[y] *= slide.low;
        pose[tip] *= slide.low;
      }
    }
    this.flinch.apply(pose, bent.free, share);
    this.solve(pose, bent.grip, aside);
    for (let i = 0; i < SETTLE && settle(bent, pose, aside); i++) this.solve(pose, bent.grip, aside);
    return aside;
  }

  /** 쥔 무기의 윤곽. 무기를 갈아 끼우면 그 모양을 따른다. */
  private get bulk(): Bulk {
    const [mesh] = this.weapon.children;
    return mesh instanceof Mesh ? outline(mesh.geometry) : [];
  }

  /** 그리는 칼의 자리. */
  private get grasp(): Frame {
    return { p: this.weapon.position, q: this.weapon.quaternion };
  }

  /** 칼을 쥔 손이 손잡이에서 떨어진 거리. 두 손으로 쥐었으면 더 벌어진 쪽이다. */
  private slip({ p, q }: Readonly<Frame>): number {
    const right = this.frame('handR').p.distanceTo(p);
    if (this.last.two < 0.95) return right;
    const { a } = this.tmp;
    return Math.max(right, this.frame('handL').p.distanceTo(a.set(0, this.spec.offGrip, 0).applyQuaternion(q).add(p)));
  }

  /** 자세를 뼈의 자리로 푼다. aside만큼 무기를 비켜 들고, grip만큼은 칼을 규칙의 자리에 붙들어 두고, 두 팔이 따라간다. */
  private solve(pose: Pose, grip = 0, aside: Aside | null = null): void {
    const { body, q0, felt } = this;
    const { swayX: sx, swayZ: sz, wingX: wx, wingZ: wz, lift } = felt;
    const dims = body.proportions;
    const ql = new Quaternion();
    this.fk('root', null, q0.identity());
    const hips = this.fk('hips', 'root', eulerQ(pose.hx + felt.x * 0.25, pose.hy + felt.y * 0.3, pose.hz + felt.z * 0.25, ql), new Vector3(pose.px, pose.py + felt.drop, pose.pz));
    this.fk('waist', 'hips', eulerQ(pose.wx + felt.x * 0.35 + sx * 0.5, pose.wy + felt.y * 0.35, pose.wz + felt.z * 0.35 + sz * 0.5, ql));
    const chest = this.fk('chest', 'waist', eulerQ(pose.cx + felt.x * 0.4 + sx * 0.5, pose.cy + felt.y * 0.4, pose.cz + felt.z * 0.4 + sz * 0.5, ql));
    this.fk('head', 'chest', eulerQ(pose.nx - this.gaze - felt.x * 0.5 - sx * 0.7, pose.ny - felt.y * 0.3, pose.nz - felt.z * 0.4 - sz * 0.7, ql));
    this.fk('pack', 'chest', ql.identity());
    this.fk('core', 'chest', ql.identity());
    const open = pose.wo;

    // 칼
    const az = pose.az * DEG;
    const el = pose.el * DEG;
    const ro = pose.ro * DEG;
    const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const down = new Vector3(Math.sin(az) * Math.sin(el), -Math.cos(el), Math.cos(az) * Math.sin(el));
    const turn = new Vector3(Math.cos(az), 0, -Math.sin(az));
    const edge = down.multiplyScalar(Math.cos(ro)).addScaledVector(turn, Math.sin(ro)).normalize();
    dir.applyQuaternion(chest.q);
    edge.applyQuaternion(chest.q);
    if (aside) for (const v of [dir, edge]) v.applyQuaternion(aside.turn);
    const palm = new Vector3(pose.gx, pose.gy + 1.6, pose.gz);
    if (aside) palm.add(aside.shift);
    palm.applyQuaternion(chest.q).add(chest.p);
    this.weapon.position.copy(palm);
    this.tmp.m.makeBasis(new Vector3().crossVectors(dir, edge), dir, edge);
    this.weapon.quaternion.setFromRotationMatrix(this.tmp.m);
    if (grip > 0) {
      palm.lerp(this.held.p, grip);
      this.weapon.position.copy(palm);
      dir.set(0, 1, 0).applyQuaternion(this.weapon.quaternion.slerp(this.held.q, grip));
    }

    for (const side of SIDES) this.solveArm(side, pose, chest, palm, dir);
    if (this.sight.on > 0.01) this.point(chest, body.rest.armL.clone().applyQuaternion(chest.q).add(chest.p), dims.upperArm, dims.foreArm);
    for (const side of SIDES) this.solveLeg(side, pose, hips, dims.thigh, dims.shin);

    for (const side of SIDES) {
      const s = side === 'L' ? 1 : -1;
      // 어깨 장갑은 팔을 반쯤만 따라간다
      const arm = this.frame(`arm${side}`);
      const rel = chest.q.clone().invert().multiply(arm.q);
      const raise = new Vector3(0, -1, 0).applyQuaternion(rel);
      const out = clamp(Math.asin(clamp(raise.x * s, -0.4, 1)) / DEG, -14, 70);
      const fwd = clamp(Math.atan2(raise.z, Math.max(-raise.y, 0.25)) / DEG, -50, 78);
      this.fk(`pauldron${side}`, 'chest', eulerQ(-fwd * 0.42 + lift, 0, s * (out * 0.55 + open * 5 + lift), ql));
      const thigh = this.frame(`thigh${side}`);
      const relT = new Vector3(0, -1, 0).applyQuaternion(hips.q.clone().invert().multiply(thigh.q));
      const tf = Math.atan2(relT.z, -relT.y) / DEG;
      const to = Math.atan2(relT.x * s, -relT.y) / DEG;
      this.fk(`skirtF${side}`, 'hips', eulerQ(-clamp(tf + 2, 0, 95) * 0.92 - wx * 0.2, 0, s * clamp(to, 0, 40) * 0.4, ql));
      this.fk(`skirtS${side}`, 'hips', eulerQ(-tf * 0.3 - wx * 0.35, 0, s * (clamp(to, 0, 60) * 0.9 + 3 + open * 9), ql));
      this.fk(`wing${side}`, 'pack', eulerQ(-this.spec.wing[0] + Math.min(open * 14 + wx, this.spec.fore), 0, -s * (this.spec.wing[1] + open * 30) + wz, ql));
      this.fk(`tail${side}`, 'pack', eulerQ(this.spec.tail[0] + open * 16 - wx * 0.7, 0, s * (this.spec.tail[1] + open * 26) + wz * 0.7, ql));
    }
    this.fk('skirtB', 'hips', eulerQ(6 - wx * 0.4 + open * 10, 0, 0, ql));

  }

  /** 뼈의 부모 기준 회전으로 되돌려 기체에 입힌다. */
  private dress(): void {
    for (const [name, bone] of Object.entries(this.body.bones) as [BoneName, Object3D][]) {
      const f = this.frame(name);
      const parentName = bone.parent?.name as BoneName | '';
      const parent = parentName ? this.frame(parentName) : null;
      if (!parent) {
        bone.position.copy(f.p);
        bone.quaternion.copy(f.q);
        continue;
      }
      const inv = parent.q.clone().invert();
      bone.quaternion.copy(inv).multiply(f.q);
      bone.position.copy(f.p).sub(parent.p).applyQuaternion(inv);
    }
  }

  private solveArm(side: Side, pose: Pose, chest: Frame, grip: Vector3, dir: Vector3): void {
    const { body } = this;
    const dims = body.proportions;
    const s = side === 'L' ? 1 : -1;
    const shoulder = body.rest[`arm${side}`].clone().applyQuaternion(chest.q).add(chest.p);
    const palm = side === 'R' ? grip : grip.clone().addScaledVector(dir, this.spec.offGrip);
    const hold = side === 'R' ? 1 : pose.two;
    const elbowOut = (side === 'R' ? pose.re : pose.le) * DEG;
    const poleC = new Vector3(s * Math.sin(elbowOut), -Math.cos(elbowOut) * 0.85, -0.55).applyQuaternion(chest.q);
    const hand = this.frame(`hand${side}`);

    let wrist = new Vector3();
    const handQ = new Quaternion();
    // 손목은 아래팔이 뻗은 쪽으로 손잡이를 감싼다
    const reach = palm.clone().sub(shoulder).normalize();
    for (let i = 0; i < 3; i++) {
      const f = reach.clone().addScaledVector(dir, -reach.dot(dir));
      if (f.lengthSq() < 1e-4) f.set(0, -1, 0).applyQuaternion(chest.q).addScaledVector(dir, dir.y);
      f.normalize();
      wrist = palm.clone().addScaledVector(f, -PALM);
      this.limb(`arm${side}`, `fore${side}`, shoulder, wrist, poleC, dims.upperArm, dims.foreArm, -1);
      reach.copy(palm).sub(this.frame(`fore${side}`).p).normalize();
      const y = f.clone().negate();
      this.tmp.m.makeBasis(new Vector3().crossVectors(y, dir), y, dir);
      handQ.setFromRotationMatrix(this.tmp.m);
    }
    if (hold < 1) {
      const heldArm = this.frame(`arm${side}`).q.clone();
      const heldFore = this.frame(`fore${side}`).q.clone();
      const freeArm = chest.q.clone().multiply(eulerQ(-pose.af, s * -pose.at, s * pose.ao, new Quaternion()));
      const freeFore = freeArm.clone().multiply(new Quaternion().setFromAxisAngle(X, -pose.ae * DEG));
      const qa = freeArm.slerp(heldArm, hold);
      const qf = freeFore.clone().slerp(heldFore, hold);
      const arm = this.frame(`arm${side}`);
      arm.q.copy(qa);
      arm.p.copy(shoulder);
      const fore = this.frame(`fore${side}`);
      fore.p.copy(new Vector3(0, -dims.upperArm, 0).applyQuaternion(qa)).add(shoulder);
      fore.q.copy(qf);
      hand.p.copy(new Vector3(0, -dims.foreArm, 0).applyQuaternion(qf)).add(fore.p);
      hand.q.copy(qf).slerp(handQ, hold);
      return;
    }
    const fore = this.frame(`fore${side}`);
    hand.p.copy(new Vector3(0, -dims.foreArm, 0).applyQuaternion(fore.q)).add(fore.p);
    hand.q.copy(handQ);
  }

  private solveLeg(side: Side, pose: Pose, hips: Frame, lt: number, ls: number): void {
    const { body } = this;
    const s = side === 'L' ? 1 : -1;
    const [x, y, z, yaw, pitch] = side === 'L' ? [pose.lx, pose.ly, pose.lz, pose.lw, pose.lp] : [pose.rx, pose.ry, pose.rz, pose.rw, pose.rp];
    const joint = body.rest[`thigh${side}`].clone().applyQuaternion(hips.q).add(hips.p);
    const foot = this.frame(`foot${side}`);
    eulerQ(pitch, yaw, 0, foot.q);
    // 발목 숙임은 발끝이나 뒤꿈치를 축으로 돈다
    const pivot = pitch > 0 ? 2.3 : -1.3;
    const lift = new Vector3(0, SOLE, -pivot).applyQuaternion(foot.q).add(new Vector3(0, 0, pivot).applyAxisAngle(new Vector3(0, 1, 0), yaw * DEG));
    const ankle = new Vector3(x, y, z).add(lift);
    const knee = new Vector3(Math.sin(yaw * DEG) * 0.9 + s * 0.12, 0.05, Math.cos(yaw * DEG));
    this.limb(`thigh${side}`, `shin${side}`, joint, ankle, knee, lt, ls, 1);
    const shin = this.frame(`shin${side}`);
    foot.p.copy(new Vector3(0, -ls, 0).applyQuaternion(shin.q)).add(shin.p);
    this.short[side].subVectors(ankle, foot.p);
  }
}
