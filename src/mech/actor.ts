import { Quaternion, Vector3 } from 'three';
import { clamp, DEG, follow, lerp, smooth, wrapAngle } from '../core/math';
import { blendPose, copyPose, STAND, type Clip, type Pose, type Rig } from './pose';
import { SIDES, type Body, type Side } from './skeleton';

interface Foot {
  x: number; y: number; z: number; yaw: number; pitch: number;
  stepping: boolean;
  t: number; duration: number; height: number;
  fx: number; fz: number; fyaw: number;
}

export interface FootEvent {
  side: Side;
  x: number;
  z: number;
  /** 디딘 걸음의 크기(미터). */
  stride: number;
}

const UP = new Vector3(0, 1, 0);

/** 세계 안에 선 기체 하나. 자세를 고르고, 발을 땅에 심고, 뼈대에 입힌다. */
export class Actor {
  readonly position = new Vector3();
  readonly velocity = new Vector3();
  yaw = 0;
  readonly pose: Pose = { ...STAND };
  readonly target: Pose = { ...STAND };
  /** 동작이 없을 때 목표 자세를 따라가는 빠르기. */
  settle = 9;
  /** 걸음의 무게. 클수록 발을 오래, 넓게 옮긴다. */
  gait = 1;
  /** 동작을 재생하는 빠르기. */
  pace = 1;
  onFoot: (e: FootEvent) => void = () => {};
  clip: Clip | null = null;
  clipTime = 0;
  private readonly from: Pose = { ...STAND };
  private readonly solved: Pose = { ...STAND };
  private readonly feet: Record<Side, Foot>;
  private lastSide: Side = 'R';
  private bob = 0;
  private readonly turn = new Quaternion();

  constructor(readonly body: Body, readonly rig: Rig) {
    const foot = (): Foot => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, stepping: false, t: 0, duration: 0.3, height: 1, fx: 0, fz: 0, fyaw: 0 });
    this.feet = { L: foot(), R: foot() };
  }

  place(x: number, z: number, yaw: number): void {
    this.position.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.yaw = yaw;
    for (const side of SIDES) this.plant(side);
  }

  play(clip: Clip, at = 0): void {
    copyPose(this.pose, this.from);
    this.clip = clip;
    this.clipTime = at;
  }

  stop(): void {
    this.clip = null;
  }

  /** 무기 길이 방향으로 y만큼 떨어진 점의 세계 좌표. */
  weaponPoint(y: number, out: Vector3): Vector3 {
    const w = this.rig.weapon;
    return out.set(0, y, 0).applyQuaternion(w.quaternion).add(w.position).applyQuaternion(this.turn.setFromAxisAngle(UP, this.yaw)).add(this.position);
  }

  /** 가슴 한가운데의 세계 좌표. */
  heart(out: Vector3): Vector3 {
    const chest = this.rig.joint('chest');
    return out.set(0, 1.4, 0).applyQuaternion(chest.q).add(chest.p).applyQuaternion(this.turn.setFromAxisAngle(UP, this.yaw)).add(this.position);
  }

  /** 기체 기준 자리를 세계 좌표로. */
  toWorld(x: number, z: number): [number, number] {
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    return [this.position.x + x * c + z * s, this.position.z - x * s + z * c];
  }

  private toLocal(x: number, z: number): [number, number] {
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    const dx = x - this.position.x;
    const dz = z - this.position.z;
    return [dx * c - dz * s, dx * s + dz * c];
  }

  private want(side: Side): { x: number; z: number; yaw: number; y: number; pitch: number } {
    const p = this.pose;
    const [lx, ly, lz, lw, lp] = side === 'L' ? [p.lx, p.ly, p.lz, p.lw, p.lp] : [p.rx, p.ry, p.rz, p.rw, p.rp];
    const [x, z] = this.toWorld(lx, lz);
    return { x, z, yaw: this.yaw + lw * DEG, y: ly, pitch: lp };
  }

  private plant(side: Side): void {
    const w = this.want(side);
    Object.assign(this.feet[side], { x: w.x, z: w.z, y: w.y, yaw: w.yaw, pitch: w.pitch, stepping: false });
  }

  update(dt: number): void {
    if (this.clip) {
      this.clipTime += dt * this.pace;
      this.clip.sample(Math.min(this.clipTime, this.clip.duration), this.from, this.pose);
    } else {
      blendPose(this.pose, this.target, follow(this.settle, dt), this.pose);
    }
    this.walk(dt);
    const p = copyPose(this.pose, this.solved);
    const air = this.pose.air;
    for (const side of SIDES) {
      const f = this.feet[side];
      const [x, z] = this.toLocal(f.x, f.z);
      const yaw = wrapAngle(f.yaw - this.yaw) / DEG;
      if (side === 'L') {
        p.lx = lerp(x, p.lx, air); p.lz = lerp(z, p.lz, air); p.ly = lerp(f.y, p.ly, air); p.lw = lerp(yaw, p.lw, air); p.lp = lerp(f.pitch, p.lp, air);
      } else {
        p.rx = lerp(x, p.rx, air); p.rz = lerp(z, p.rz, air); p.ry = lerp(f.y, p.ry, air); p.rw = lerp(yaw, p.rw, air); p.rp = lerp(f.pitch, p.rp, air);
      }
    }
    // 디딜 때 몸이 내려앉고, 두 발의 한가운데로 무게가 실린다
    this.bob = lerp(this.bob, 0, follow(9, dt));
    const spread = clamp(Math.hypot(p.lx - p.rx, p.lz - p.rz) - 4, 0, 6);
    p.py += (this.bob - spread * 0.16) * (1 - air);
    p.px += ((p.lx + p.rx) / 2) * 0.35 * (1 - air);
    this.body.group.position.copy(this.position);
    this.body.group.rotation.y = this.yaw;
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    const v = this.velocity;
    this.rig.apply(p, dt, new Vector3(v.x * c - v.z * s, v.y, v.x * s + v.z * c));
  }

  private walk(dt: number): void {
    if (this.pose.air > 0.5) {
      for (const side of SIDES) this.plant(side);
      return;
    }
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    const errors = {} as Record<Side, number>;
    for (const side of SIDES) {
      const f = this.feet[side];
      const w = this.want(side);
      errors[side] = Math.hypot(w.x - f.x, w.z - f.z) + Math.abs(wrapAngle(w.yaw - f.yaw)) * 1.6;
      if (!f.stepping) continue;
      f.t += dt / f.duration;
      const k = smooth(Math.min(f.t, 1));
      const lead = f.duration * (1 - Math.min(f.t, 1)) + 0.12;
      const tx = w.x + this.velocity.x * lead;
      const tz = w.z + this.velocity.z * lead;
      f.x = lerp(f.fx, tx, k);
      f.z = lerp(f.fz, tz, k);
      f.yaw = f.fyaw + wrapAngle(w.yaw - f.fyaw) * k;
      f.y = Math.sin(Math.min(f.t, 1) * Math.PI) ** 0.8 * f.height + w.y;
      f.pitch = Math.sin(Math.min(f.t, 1) * Math.PI * 2) * (f.t < 0.5 ? 22 : 14) * Math.min(f.height, 1);
      if (f.t >= 1) {
        const stride = Math.hypot(f.x - f.fx, f.z - f.fz);
        Object.assign(f, { stepping: false, y: w.y, pitch: 0 });
        this.lastSide = side;
        this.bob = -Math.min(0.16 + stride * 0.07, 0.65);
        this.onFoot({ side, x: f.x, z: f.z, stride });
      }
    }
    const limit = (speed > 2 ? 1.6 : 0.7) * this.gait;
    const order: Side[] = this.lastSide === 'L' ? ['R', 'L'] : ['L', 'R'];
    for (const side of order) {
      const f = this.feet[side];
      const other = this.feet[side === 'L' ? 'R' : 'L'];
      if (f.stepping || errors[side] < limit) continue;
      const urgent = errors[side] > 4.5;
      if (other.stepping && !(urgent && other.t > 0.55)) continue;
      Object.assign(f, {
        stepping: true, t: 0, fx: f.x, fz: f.z, fyaw: f.yaw,
        duration: clamp(0.36 - speed * 0.006 - (urgent ? 0.1 : 0), 0.15, 0.36) * this.gait,
        height: clamp(0.45 + errors[side] * 0.22, 0.4, 1.7),
      });
      break;
    }
  }
}
