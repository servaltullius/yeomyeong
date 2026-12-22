import { Vector3, type PerspectiveCamera } from 'three';
import { calm } from '../core/calm';
import { clamp, follow, lerp, smooth, Spring, wrapAngle } from '../core/math';

/** 연출로 잠깐 바꾸는 시점. */
export interface Shot {
  /** 서 있을 곳과 바라볼 곳. 함수면 움직이는 것을 따라간다. */
  at: Vector3 | (() => Vector3);
  look: Vector3 | (() => Vector3);
  fov: number;
  /** 들어오고 머물고 나가는 시간(실제 초). */
  in: number;
  hold: number;
  out: number;
  /** 머무는 동안 천천히 흐르는 거리. */
  drift?: Vector3;
  /** 여명을 다시 움직이면 곧바로 평소 시점으로 돌아온다. */
  yields?: boolean;
}

const UP = new Vector3(0, 1, 0);
/** 카메라가 물러날 수 있는 끝. 이 밖에는 컨테이너와 창고가 있다. */
const REACH = 134;
const ASIDE = 0.62;

/**
 * 뒤에서 따라가며 적을 함께 담는 카메라.
 * 맞은 충격은 흔들지 않고, 벤 방향으로 한 번 밀렸다 돌아온다.
 */
export class Chase {
  yaw = 0;
  private pitch = 0.05;
  private freeYaw = 0;
  private readonly at = new Vector3(0, 7, -40);
  private readonly look = new Vector3(0, 10, 0);
  private readonly pushX = new Spring(210, 19);
  private readonly pushY = new Spring(210, 19);
  private readonly roll = new Spring(170, 17);
  private readonly zoom = new Spring(150, 17);
  private bank = 0;
  /** 적과 겹치는 쪽으로 달릴 때 미리 더 돌아 나가 있는 각도. */
  private aside = 0;
  private reach = 0;
  /** 옆에서 보는 자리로 옮겨 간 정도(0~1). */
  private cross = 0;
  private shot: Shot | null = null;
  private shotT = 0;
  /** 뒤따르는 빠르기. 스쳐 지나갈 때는 낮춰서 기체가 화면 안으로 뻗어 나가게 한다. */
  lag = 1;
  /** 적이 여명을 뚫고 오가는 중인가. 그 길을 옆에서 넓게 본다. 뒤에 서 있으면 적이 카메라로 달려든다. */
  crossing = false;
  /** 앞으로 가기를 눌렀을 때 나아갈 방향. 적을 잡고 있으면 비켜선 카메라가 아니라 적 쪽이다. */
  steer = 0;

  constructor(private readonly camera: PerspectiveCamera) {}

  /** 화면 기준 오른쪽, 위로 민다. */
  push(x: number, y: number, roll: number): void {
    if (calm()) return;
    this.pushX.kick(x);
    this.pushY.kick(y);
    this.roll.kick(roll);
  }

  punch(v: number): void {
    if (!calm()) this.zoom.kick(v);
  }

  play(shot: Shot): void {
    this.shot = shot;
    this.shotT = 0;
  }

  cancel(): void {
    this.shot = null;
  }

  /** 여명을 움직이기 시작했다. 놓아줄 수 있는 연출 시점이면 짧게 돌아온다. */
  yield(): void {
    const s = this.shot;
    if (!s?.yields || this.shotT < s.in || this.shotT >= s.in + s.hold) return;
    this.shot = { ...s, hold: this.shotT - s.in, out: Math.min(s.out, 0.35) };
  }

  snap(yaw: number): void {
    this.yaw = yaw;
    this.freeYaw = this.steer = 0;
    this.pitch = 0.05;
    this.bank = this.reach = this.aside = this.cross = 0;
    this.crossing = false;
    for (const s of [this.pushX, this.pushY, this.roll, this.zoom]) s.reset();
  }

  /** foe는 적이 떠오른 높이까지 담은 자리, speed는 기체의 속도, boost는 분사로 달리는 정도(0~1). */
  update(dt: number, hero: Vector3, speed: Vector3, foe: Vector3 | null, lookX: number, lookY: number, boost: number): void {
    this.pitch = clamp(this.pitch + lookY, -0.16, 0.7);
    // 분사하면 한 발 물러나며 넓게 본다
    this.reach += (boost - this.reach) * follow(boost > this.reach ? 6 : 2.6, dt);
    let fov = 46 + this.reach * 8;
    const at = new Vector3();
    const look = new Vector3();
    if (foe) {
      const to = Math.atan2(foe.x - hero.x, foe.z - hero.z);
      const d = Math.hypot(foe.x - hero.x, foe.z - hero.z);
      this.freeYaw = clamp(this.freeYaw - lookX, -1.2, 1.2) * Math.exp(-0.35 * dt);
      // 맞붙으면 옆으로 돌아 칼과 적이 함께 보이게 한다
      // 화면 오른쪽으로 달리면 늦게 따라오는 카메라 앞에서 여명이 적을 가린다. 그만큼 앞서 돈다
      const across = speed.x * -Math.cos(to) + speed.z * Math.sin(to);
      this.aside += (clamp(across / 40, 0, 1.2) * ASIDE - this.aside) * follow(5, dt);
      this.cross += ((this.crossing ? 1 : 0) - this.cross) * follow(4, dt);
      const behind = to + this.freeYaw + this.aside + 0.42 + 0.56 * smooth(1 - (d - 8) / 24);
      // 오가는 길의 양옆 가운데 지금 서 있는 쪽에 가까운 곳
      const beside = to + (wrapAngle(this.yaw - to) < 0 ? -1.4 : 1.4);
      const want = this.crossing ? beside : behind;
      this.yaw = wrapAngle(this.yaw + wrapAngle(want - this.yaw) * follow(this.crossing ? 3.5 : d < 9 ? 6 : 8, dt));
      // 적이 앞뒤로 오가는 동안에는 화면에 보이는 대로 움직인다
      this.steer = this.crossing ? this.yaw : to;
      const dist = lerp(37 + clamp(d, 8, 40) * 0.26 + this.reach * 2.5, 54, this.cross);
      // 서로 높이가 다르면 반대쪽으로 비켜서 둘 다 담는다
      const over = clamp(hero.y - foe.y, -40, 50);
      at.set(hero.x - Math.sin(this.yaw) * dist, hero.y + 4.4 + over * (over > 0 ? 0.42 : 0.2) + Math.sin(this.pitch) * dist, hero.z - Math.cos(this.yaw) * dist);
      // 여명을 왼쪽 앞에, 적을 오른쪽 안쪽에 둔다
      const left = 5 * (1 - this.cross);
      at.x -= Math.cos(this.yaw) * left;
      at.z += Math.sin(this.yaw) * left;
      const mid = lerp(0.5, 0.3, this.cross);
      look.set(lerp(hero.x, foe.x, mid), 10.6 + lerp(hero.y, foe.y, foe.y > 60 ? 0.2 : 0.44 - clamp(over / 40, 0, 1) * 0.12), lerp(hero.z, foe.z, mid));
    } else {
      this.freeYaw = wrapAngle(this.freeYaw - lookX);
      this.yaw = this.steer = this.freeYaw;
      const dist = 34;
      at.set(hero.x - Math.sin(this.yaw) * dist, hero.y + 6.5 + Math.sin(this.pitch) * dist, hero.z - Math.cos(this.yaw) * dist);
      look.set(hero.x, hero.y + 10.5, hero.z);
    }
    at.y = Math.max(at.y, 1.6);
    const r = Math.hypot(at.x, at.z);
    if (r > REACH) at.set((at.x * REACH) / r, at.y, (at.z * REACH) / r);
    this.at.lerp(at, follow(7.5 * this.lag, dt));
    this.look.lerp(look, follow(9 * this.lag, dt));

    const c = this.camera;
    const p = this.at.clone();
    const q = this.look.clone();
    if (this.shot) {
      const s = this.shot;
      this.shotT += dt;
      const t = this.shotT;
      const k = t < s.in ? smooth(t / Math.max(s.in, 1e-3)) : t < s.in + s.hold ? 1 : 1 - smooth((t - s.in - s.hold) / Math.max(s.out, 1e-3));
      const from = (typeof s.at === 'function' ? s.at() : s.at).clone();
      if (s.drift) from.addScaledVector(s.drift, t);
      p.lerp(from, k);
      q.lerp(typeof s.look === 'function' ? s.look() : s.look, k);
      fov = lerp(fov, s.fov, k);
      if (t > s.in + s.hold + s.out) this.shot = null;
    }
    c.position.copy(p);
    c.up.copy(UP);
    c.lookAt(q);
    const dist = p.distanceTo(q) * 0.03;
    c.translateX(this.pushX.step(0, dt) * dist);
    c.translateY(this.pushY.step(0, dt) * dist);
    c.position.y = Math.max(c.position.y, 0.8);
    // 옆으로 달리면 그쪽으로 천천히 기운다
    const side = speed.x * -Math.cos(this.yaw) + speed.z * Math.sin(this.yaw);
    this.bank += (clamp(side / 42, -1.3, 1.3) * 2.8 - this.bank) * follow(4, dt);
    c.rotateZ((this.roll.step(0, dt) - (this.shot || calm() ? 0 : this.bank)) * 0.0175);
    c.fov = clamp(fov + this.zoom.step(0, dt), 18, 80);
    c.updateProjectionMatrix();
  }
}
