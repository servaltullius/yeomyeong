import { Quaternion, Vector3 } from 'three';
import { clamp, DEG, follow, lerp, smooth, wrapAngle } from '../core/math';
import { blendPose, copyPose, SOLE, STAND, type Clip, type Pose, type Rig } from './pose';
import { Swing } from './swing';
import type { Vec3 } from '../geo/solid';
import { SIDES, type Body, type BoneName, type Side } from './skeleton';

interface Foot {
  x: number; y: number; z: number; yaw: number; pitch: number;
  stepping: boolean;
  t: number; duration: number; height: number;
  fx: number; fz: number; fyaw: number;
  /** 적어 둔 발놀림이 들어 올려 옮기는 중인가. */
  swung: boolean;
}

export interface FootEvent {
  side: Side;
  x: number;
  /** 딛고 선 면의 높이. */
  y: number;
  z: number;
  /** 디딘 걸음의 크기(미터). */
  stride: number;
}

const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
const LEGS = ['lx', 'ly', 'lz', 'lw', 'lp', 'rx', 'ry', 'rz', 'rw', 'rp'] as const;
/** 한 바퀴 넘게 돈 각도(도)를 가까운 쪽으로. */
const spin = (deg: number): number => wrapAngle(deg * DEG) / DEG;
/** 몸을 기울이는 축의 높이. */
const WAIST = 9;
/** 심은 발이 고관절에서 멀어질 수 있는 끝. 다리 길이의 비율이다. 넘으면 뒤꿈치가 들리고 발끝이 끌려온다. */
const TAUT = 0.975;
/** 발끝으로 끌려올 때 뒤꿈치를 든 각도(도). */
const TIPTOE = 46;
/** 심은 발이 적어 둔 발끝 방향과 발목 각을 따라가는 빠르기. */
const PIVOT = 22;
/**
 * 몸을 받치는 발이 몸무게보다 ahead(m) 넘게 앞에 남으면 발을 들어 몸 밑의 under(m)에 다시 딛는다. 두면 발끝에 매달려 뒤로 넘어가는 몸이 되고, 땅에 붙인 채 끌면 미끄러진다.
 * torso는 상체를 숙인 쪽으로 무게가 옮겨 가는 길이(m), seconds는 옮겨 딛는 시간, height는 드는 높이(m)와 옮기는 거리에 따라 더 드는 비율.
 */
const RESET = { ahead: 1.3, under: 0.3, torso: 1.4, seconds: 0.12, height: 0.35, rise: 0.16 };

/** 세계 안에 선 기체 하나. 자세를 고르고, 발을 땅에 심고, 뼈대에 입힌다. */
export class Actor {
  readonly position = new Vector3();
  readonly velocity = new Vector3();
  yaw = 0;
  /** 고개를 숙인 각도(라디안). 떠서 위나 아래의 상대에게 몸을 겨눌 때만 쓴다. */
  pitch = 0;
  /** 땅에서 떨어져 있나. 그동안에는 발을 땅에 심지 않는다. */
  flying = false;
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
  /** 떠서 벨 때의 다리와, 그것을 칼마다 따로 적어 두었나. 벤 다음에도 그 모양에서 천천히 풀린다. */
  private readonly slack: Pose = { ...STAND };
  private aloft = false;
  /** 동작을 꺼낼 때 그려져 있던 자세. 떠 있던 다리가 거기서부터 움직인다. */
  private readonly drawn: Pose = { ...STAND };
  private readonly feet: Record<Side, Foot>;
  private lastSide: Side = 'R';
  private bob = 0;
  /** 땅에서 떨어진 정도와, 땅을 딛던 다리가 늘어진 정도(0~1). */
  private lift = 0;
  private dangle = 0;
  private readonly turn = new Quaternion();
  private readonly back = new Quaternion();

  constructor(readonly body: Body, readonly rig: Rig) {
    const foot = (): Foot => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, stepping: false, t: 0, duration: 0.3, height: 1, fx: 0, fz: 0, fyaw: 0, swung: false });
    this.feet = { L: foot(), R: foot() };
  }

  place(x: number, z: number, yaw: number, y = 0): void {
    this.position.set(x, y, z);
    this.pitch = this.lift = this.dangle = this.bob = 0;
    this.flying = false;
    this.lastSide = 'R';
    this.velocity.set(0, 0, 0);
    this.yaw = yaw;
    this.aim();
    this.lastSide = 'R';
    this.aloft = false;
    for (const pose of [this.slack, this.drawn]) copyPose(STAND, pose);
    for (const side of SIDES) this.plant(side);
    this.rig.reset(this.pose);
  }

  play(clip: Clip, at = 0): void {
    this.unwind();
    copyPose(this.pose, this.from);
    copyPose(this.solved, this.drawn);
    this.clip = clip;
    this.clipTime = at;
  }

  stop(): void {
    this.clip = null;
    this.unwind();
  }

  /** 맴돌며 벤 몸은 한 바퀴 돌아간 각도로 남는다. 다음 자세로 가면서 되감기지 않게 턴다. */
  private unwind(): void {
    this.pose.hy = spin(this.pose.hy);
    this.solved.lw = spin(this.solved.lw);
    this.solved.rw = spin(this.solved.rw);
  }

  /** 무기 길이 방향으로 y만큼 떨어진 점의 세계 좌표. */
  weaponPoint(y: number, out: Vector3): Vector3 {
    const w = this.rig.held;
    return this.place3(out.set(0, y, 0).applyQuaternion(w.q).add(w.p));
  }

  /** 쥔 무기의 끝이 몸의 어느 쪽에 있나. 한가운데 있으면 쥔 손이 있는 오른쪽으로 친다. */
  sideOf(y: number): Side {
    const tip = this.weaponPoint(y, new Vector3());
    return this.toLocal(tip.x, tip.z)[0] > 1 ? 'L' : 'R';
  }

  /** 가슴 한가운데의 세계 좌표. */
  heart(out: Vector3): Vector3 {
    const chest = this.rig.joint('chest');
    return this.place3(out.set(0, 1.4, 0).applyQuaternion(chest.q).add(chest.p));
  }

  /**
   * 몸통의 축에서 가슴 높이인 자리. 돌격하느라 깊이 숙이면 가슴은 벽 속까지 나가지만 이 자리는 몸과 함께 벽 밖에 있다.
   * 벽이 사이에 있는지는 여기서 본다.
   */
  trunk(out: Vector3): Vector3 {
    const { y } = this.heart(out);
    return out.set(this.position.x, y, this.position.z);
  }

  /** 뼈에 붙은 점의 세계 좌표. */
  spot(bone: BoneName, at: Vec3, out: Vector3): Vector3 {
    const f = this.rig.joint(bone);
    return this.place3(out.set(...at).applyQuaternion(f.q).add(f.p));
  }

  /** 세계의 방향을 기체 기준으로. */
  inward(dir: Vector3): Vector3 {
    return dir.applyQuaternion(this.back.copy(this.turn).invert());
  }

  /** 기체 기준 방향을 세계로. */
  outward(dir: Vector3): Vector3 {
    return dir.applyQuaternion(this.turn);
  }

  /** 기체 기준 점을 세계 좌표로. */
  private place3(p: Vector3): Vector3 {
    p.y -= WAIST;
    p.applyQuaternion(this.turn).add(this.position);
    p.y += WAIST;
    return p;
  }

  /** 지금 보는 쪽과 기운 각도로 몸을 돌린다. */
  private aim(): void {
    this.turn.setFromAxisAngle(UP, this.yaw).multiply(this.back.setFromAxisAngle(ACROSS, this.pitch * this.lift));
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
    Object.assign(this.feet[side], { x: w.x, z: w.z, y: w.y, yaw: w.yaw, pitch: w.pitch, stepping: false, swung: false });
  }

  update(dt: number): void {
    if (this.clip) {
      this.clipTime += dt * this.pace;
      this.clip.sample(Math.min(this.clipTime, this.clip.duration), this.from, this.pose);
    } else {
      blendPose(this.pose, this.target, follow(this.settle, dt), this.pose);
    }
    this.lift = lerp(this.lift, this.flying ? 1 : 0, follow(this.flying ? 11 : 16, dt));
    this.dangle = lerp(this.dangle, this.flying && this.clip ? 1 : 0, follow(9, dt));
    this.aim();
    const swing = this.clip instanceof Swing ? this.clip : null;
    const led = !!swing && this.clipTime < swing.footed && !this.flying && this.pose.air <= 0.5;
    if (led) this.tread(dt);
    else this.walk(dt);
    const p = copyPose(this.pose, this.solved);
    const air = Math.max(this.pose.air, this.lift);
    for (const side of SIDES) {
      const f = this.feet[side];
      const [x, z] = this.toLocal(f.x, f.z);
      const yaw = wrapAngle(f.yaw - this.yaw) / DEG;
      const off = led ? Math.max(air, side === 'L' ? p.lf : p.rf) : air;
      if (side === 'L') {
        p.lx = lerp(x, p.lx, off); p.lz = lerp(z, p.lz, off); p.ly = lerp(f.y, p.ly, off); p.lw = yaw + spin(p.lw - yaw) * off; p.lp = lerp(f.pitch, p.lp, off);
      } else {
        p.rx = lerp(x, p.rx, off); p.rz = lerp(z, p.rz, off); p.ry = lerp(f.y, p.ry, off); p.rw = yaw + spin(p.rw - yaw) * off; p.rp = lerp(f.pitch, p.rp, off);
      }
    }
    const hang = this.dangle, { slack } = this;
    if (this.clip) this.aloft = !!swing;
    if (swing) swing.hang(this.clipTime, this.drawn, slack);
    else if (!this.aloft) {
      // 다리를 따로 적지 않은 동작을 떠서 하면, 땅을 딛던 다리가 뒤로 늘어진다
      Object.assign(slack, { lx: p.lx * 0.75, lz: p.lz * 0.5 - 1.0, ly: Math.max(p.ly, 0) + 0.7, lw: p.lw, lp: 26 });
      Object.assign(slack, { rx: p.rx * 0.75, rz: p.rz * 0.5 - 2.6, ry: Math.max(p.ry, 0) + 1.7, rw: p.rw, rp: 38 });
    }
    if (hang > 0.001) for (const key of LEGS) p[key] = lerp(p[key], slack[key], hang);
    // 디딜 때 몸이 내려앉고, 두 발의 한가운데로 무게가 실린다
    this.bob = lerp(this.bob, 0, follow(9, dt));
    const spread = clamp(Math.hypot(p.lx - p.rx, p.lz - p.rz) - 4, 0, 6);
    p.py += (this.bob - spread * 0.16) * (1 - air);
    p.px += ((p.lx + p.rx) / 2) * 0.35 * (1 - air);
    this.body.group.quaternion.copy(this.turn);
    this.place3(this.body.group.position.set(0, 0, 0));
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    const v = this.velocity;
    this.rig.apply(p, dt, new Vector3(v.x * c - v.z * s, v.y, v.x * s + v.z * c));
  }

  /** 맞아서 꺾인 몸을 그린다. real은 실제로 흐른 시간, world는 게임이 흐른 시간이고, gripped면 칼은 규칙의 자리에 둔다. */
  flinch(real: number, world: number, gripped: boolean): void {
    this.rig.flinch.step(real, world, gripped);
    this.rig.draw(Math.max(this.pose.air, this.lift));
  }

  /** 적어 둔 발놀림대로 딛는다. 뗀 발은 자세를 따라가고, 심은 발은 몸이 지나가도 그 자리를 지킨다. */
  private tread(dt: number): void {
    const { body: { proportions: m }, pose: p } = this;
    const reach = (m.thigh + m.shin) * TAUT;
    const tall = m.hipHeight + p.py - m.hipDrop - SOLE;
    const most = Math.sqrt(Math.max(reach * reach - tall * tall, 4));
    for (const side of SIDES) {
      const f = this.feet[side], w = this.want(side), off = side === 'L' ? p.lf : p.rf;
      if (off >= 0.99) {
        if (!f.swung) Object.assign(f, { swung: true, fx: f.x, fz: f.z });
        Object.assign(f, { x: w.x, z: w.z, y: w.y, yaw: w.yaw, pitch: w.pitch, stepping: false });
        continue;
      }
      if (f.swung) {
        // 땅을 밟았다. 온 무게가 실리며 몸이 내려앉는다
        const stride = Math.hypot(f.x - f.fx, f.z - f.fz);
        Object.assign(f, { swung: false, y: 0 });
        this.lastSide = side;
        this.bob = -Math.min(0.2 + stride * 0.06, 0.65);
        this.onFoot({ side, x: f.x, y: this.position.y, z: f.z, stride: Math.max(stride, 3) });
      }
      const [hx, hz] = this.toWorld(p.px + m.hipHalf * (side === 'L' ? 1 : -1), p.pz);
      const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)];
      const lean = RESET.torso * Math.sin((p.hx + p.wx) * DEG);
      if (f.stepping) {
        // 옮겨 딛던 발은 끝까지 옮긴다. 물러서는 몸이 다음에 있을 자리에 딛는다
        f.t += dt / f.duration;
        const k = smooth(f.t), left = f.duration * Math.max(1 - f.t, 0);
        f.x = lerp(f.fx, hx + s * (RESET.under + lean) + this.velocity.x * left, k);
        f.z = lerp(f.fz, hz + c * (RESET.under + lean) + this.velocity.z * left, k);
        f.yaw = f.fyaw + wrapAngle(w.yaw - f.fyaw) * k;
        f.y = Math.sin(Math.min(f.t, 1) * Math.PI) * f.height;
        f.pitch = Math.sin(Math.min(f.t, 1) * Math.PI) * 14;
        if (f.t < 1) continue;
        const stride = Math.hypot(f.x - f.fx, f.z - f.fz);
        // lastSide는 두지 않는다. 바꾸면 방금 내디딘 발까지 곧바로 들어 옮겨, 칼이 닿는 순간 뒷발 끝으로만 선다
        Object.assign(f, { stepping: false, y: 0, pitch: 0 });
        this.bob = -Math.min(0.12 + stride * 0.05, 0.45);
        this.onFoot({ side, x: f.x, y: this.position.y, z: f.z, stride });
      }
      f.y = 0;
      if (off > 0) continue;
      f.yaw += wrapAngle(w.yaw - f.yaw) * follow(PIVOT, dt);
      const far = Math.hypot(f.x - hx, f.z - hz);
      const over = (f.x - hx) * s + (f.z - hz) * c - lean - RESET.ahead;
      // 두 발을 다 딛고 있으면 방금 내디딘 발은 앞에 두고 뒤에 남은 발이 받친다
      if (over > 0 && (side !== this.lastSide || (side === 'L' ? p.rf : p.lf) > 0)) {
        Object.assign(f, { stepping: true, t: 0, duration: RESET.seconds, height: RESET.height + (over + RESET.ahead) * RESET.rise, fx: f.x, fz: f.z, fyaw: f.yaw });
        continue;
      }
      const drawn = far > most;
      f.pitch = lerp(f.pitch, drawn ? Math.max(w.pitch, TIPTOE) : w.pitch, follow(drawn ? PIVOT * 2 : PIVOT, dt));
      if (drawn) [f.x, f.z] = [hx + ((f.x - hx) * most) / far, hz + ((f.z - hz) * most) / far];
    }
  }

  private walk(dt: number): void {
    if (this.flying || this.pose.air > 0.5) {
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
        this.onFoot({ side, x: f.x, y: this.position.y, z: f.z, stride });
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
