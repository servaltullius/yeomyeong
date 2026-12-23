import { Vector3, type PerspectiveCamera } from 'three';
import { calm } from '../core/calm';
import { clamp, follow, lerp, smooth, Spring, wrapAngle } from '../core/math';
import { MAX_SHELLS } from '../gfx/armor';
import { HERO_RADIUS } from './battle';
import type { Block, Terrain } from './terrain';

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

/** 통째로 걷는 건물과, 걷은 정도(0~1). */
export interface Shell {
  readonly block: Block;
  k: number;
}

const UP = new Vector3(0, 1, 0);
/** 광장에서 카메라가 물러날 수 있는 끝. 이 밖에는 건물이 있다. */
const REACH = 134;
/** 여명이 이 안에 있으면 신의 광장에서 싸우는 것이다. */
const ARENA = 100;
const ASIDE = 0.62;
/** 표적을 붙잡지 않았을 때 여명까지의 거리. */
const LOOSE = 34;
/** 올려다볼 수 있는 끝과 내려다볼 수 있는 끝. 붙잡고 있으면 표적이 화면을 벗어나지 않게 덜 올려다본다. */
const TILT = { held: -0.16, loose: -0.55, down: 0.7 };
/** 벽에 막혀도 여명에게 이보다 다가가지 않는다. 그때는 막아선 벽을 걷어 내고 본다. */
const CLOSEST = 22;
/** 막혔는지 볼 때 기준으로 삼는 여명의 가슴 높이. */
const EYE = 10;
/** 막혔는지 볼 때 카메라의 굵기. */
const BULK = 1.4;

/** at을 hero를 가운데로 a만큼 돌린다. */
function swing(at: Vector3, hero: Vector3, a: number): void {
  const [x, z] = [at.x - hero.x, at.z - hero.z];
  at.x = hero.x + x * Math.cos(a) + z * Math.sin(a);
  at.z = hero.z + z * Math.cos(a) - x * Math.sin(a);
}
/** 자유 시점의 높이. 눈을 들면 카메라가 내려가다가, 바닥에 닿은 뒤로는 바라보는 곳이 올라간다. */
const lift = (pitch: number): { at: number; look: number } => ({ at: 6.5 + Math.sin(Math.max(pitch, -0.14)) * LOOSE, look: 10.5 + Math.max(-0.05 - pitch, 0) * 44 });

/**
 * 뒤에서 따라가며 적을 함께 담는 카메라.
 * 맞은 충격은 흔들지 않고, 벤 방향으로 한 번 밀렸다 돌아온다.
 */
export class Chase {
  yaw = 0;
  private pitch = 0.05;
  /** 표적을 붙잡고 있으면 표적 쪽에서 비켜선 각도, 아니면 보는 방향 그대로다. */
  private freeYaw = 0;
  private loose = true;
  private readonly at = new Vector3(0, 7, -40);
  private readonly look = new Vector3(0, 10, 0);
  private readonly pushX = new Spring(210, 19);
  private readonly pushY = new Spring(210, 19);
  private readonly roll = new Spring(170, 17);
  private readonly zoom = new Spring(150, 17);
  /** 떨어진 것을 몸에 대는 동안 화면을 얼마나 조일까(0~1). */
  close = 0;
  private closing = 0;
  private bank = 0;
  /** 적과 겹치는 쪽으로 달릴 때 미리 더 돌아 나가 있는 각도. */
  private aside = 0;
  private reach = 0;
  /** 옆에서 보는 자리로 옮겨 간 정도(0~1). */
  private cross = 0;
  /** 막힌 만큼 여명 쪽으로 당긴 정도. 1이면 막히지 않은 것이다. */
  private pull = 1;
  /** 보고 있는 곳과, 그 앞을 막아선 것을 걷어 낸 정도(0~1). */
  readonly sight = new Vector3();
  veil = 0;
  /** 카메라가 들어가 버린 건물들. 처마와 기둥까지 통째로 걷는다. 옆 건물로 넘어가도 튀지 않게 저마다 천천히 사라지고 돌아온다. */
  readonly shells: Shell[] = [];
  /** 여명이 딛고 선 건물. 지붕의 탑이 시야를 막아 걷을 때도 발밑의 바닥은 남긴다. */
  perch: Block | null = null;
  private shot: Shot | null = null;
  private shotT = 0;
  /** 뒤따르는 빠르기. 스쳐 지나갈 때는 낮춰서 기체가 화면 안으로 뻗어 나가게 한다. */
  lag = 1;
  /** 적이 여명을 뚫고 오가는 중인가. 그 길을 옆에서 넓게 본다. 뒤에 서 있으면 적이 카메라로 달려든다. */
  crossing = false;
  /** 앞으로 가기를 눌렀을 때 나아갈 방향. 적을 잡고 있으면 비켜선 카메라가 아니라 적 쪽이다. */
  steer = 0;
  /** 시야를 막는 건물들. 신의 광장에서만 싸울 때는 비운다. */
  terrain: Terrain | null = null;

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

  /** hero의 뒤에서 yaw 쪽을 보는 자리로 곧바로 옮긴다. */
  snap(yaw: number, hero: Vector3): void {
    this.yaw = this.freeYaw = this.steer = yaw;
    this.loose = true;
    this.pitch = 0.05;
    const { at, look } = lift(this.pitch);
    this.at.set(hero.x - Math.sin(yaw) * LOOSE, hero.y + at, hero.z - Math.cos(yaw) * LOOSE);
    this.look.set(hero.x, hero.y + look, hero.z);
    this.pull = 1;
    this.veil = 0;
    this.shells.length = 0;
    this.perch = null;
    this.bank = this.reach = this.aside = this.cross = 0;
    this.crossing = false;
    for (const s of [this.pushX, this.pushY, this.roll, this.zoom]) s.reset();
  }

  /** foe는 붙잡은 표적이 떠오른 높이까지 담은 자리(붙잡지 않았으면 null), speed는 기체의 속도, boost는 분사로 달리는 정도(0~1). */
  update(dt: number, hero: Vector3, speed: Vector3, foe: Vector3 | null, lookX: number, lookY: number, boost: number): void {
    const loose = foe === null;
    // 붙잡거나 놓는 순간에도 보던 쪽을 그대로 본다
    if (loose !== this.loose) this.freeYaw = loose ? this.yaw : 0;
    this.loose = loose;
    const tilted = this.pitch;
    this.pitch = clamp(this.pitch + lookY, loose ? TILT.loose : TILT.held, TILT.down);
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
      const now = lift(this.pitch);
      const was = lift(tilted);
      // 둘러보는 손은 곧바로 따르고, 여명의 움직임만 부드럽게 따라간다
      for (const v of [this.at, this.look]) swing(v, hero, -lookX);
      this.at.y += now.at - was.at;
      this.look.y += now.look - was.look;
      at.set(hero.x - Math.sin(this.yaw) * LOOSE, hero.y + now.at, hero.z - Math.cos(this.yaw) * LOOSE);
      look.set(hero.x, hero.y + now.look, hero.z);
    }
    at.y = Math.max(at.y, (this.terrain?.floor(at.x, at.z, hero.y, 0) ?? 0) + 1.6);
    const r = Math.hypot(at.x, at.z);
    if (r > REACH && (!this.terrain || Math.hypot(hero.x, hero.z) < ARENA)) at.set((at.x * REACH) / r, at.y, (at.z * REACH) / r);
    this.at.lerp(at, follow(7.5 * this.lag, dt));
    this.look.lerp(look, follow(9 * this.lag, dt));

    const c = this.camera;
    const p = this.unblocked(dt, hero);
    const q = this.look.clone();
    this.sight.set(hero.x, hero.y + EYE, hero.z);
    // 바짝 다가선 만큼 넓게 본다
    fov += (1 - this.pull) * 24;
    if (this.shot) {
      const s = this.shot;
      this.shotT += dt;
      const t = this.shotT;
      const k = t < s.in ? smooth(t / Math.max(s.in, 1e-3)) : t < s.in + s.hold ? 1 : 1 - smooth((t - s.in - s.hold) / Math.max(s.out, 1e-3));
      const from = (typeof s.at === 'function' ? s.at() : s.at).clone();
      if (s.drift) from.addScaledVector(s.drift, t);
      p.lerp(from, k);
      const seen = typeof s.look === 'function' ? s.look() : s.look;
      q.lerp(seen, k);
      this.sight.lerp(seen, k);
      fov = lerp(fov, s.fov, k);
      if (t > s.in + s.hold + s.out) this.shot = null;
    }
    const hidden = this.terrain !== null && !this.terrain.seen(this.sight, p);
    this.veil += ((hidden ? 1 : 0) - this.veil) * follow(hidden ? 16 : 6, dt);
    if (this.veil < 0.01) this.veil = 0;
    this.enclose(dt, p, hero);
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
    this.closing += (this.close - this.closing) * follow(7, dt);
    c.fov = clamp(fov + this.zoom.step(0, dt) - (this.shot || calm() ? 0 : this.closing * 8), 18, 80);
    c.updateProjectionMatrix();
  }

  /** 카메라가 건물 속에 있으면 그 건물을 걷고, 나오면 되돌린다. */
  private enclose(dt: number, at: Vector3, hero: Vector3): void {
    const { terrain, shells } = this;
    // 여명도 함께 든 건물과, 여명이 딛고 선 지붕은 걷지 않는다. 발밑이 사라진다
    const under = terrain?.beneath(hero.x, hero.z, hero.y, HERO_RADIUS) ?? [];
    this.perch = under[0] ?? null;
    const own = [...(terrain?.around(this.sight, BULK) ?? []), ...under];
    const inside = (terrain?.around(at, BULK) ?? []).filter((b) => !own.includes(b));
    for (const block of inside) if (shells.length < MAX_SHELLS && !shells.some((s) => s.block === block)) shells.push({ block, k: 0 });
    for (const s of shells) {
      const on = inside.includes(s.block);
      s.k += ((on ? 1 : 0) - s.k) * follow(on ? 16 : 6, dt);
    }
    for (let i = shells.length - 1; i >= 0; i--) if (shells[i]!.k < 0.01 && !inside.includes(shells[i]!.block)) shells.splice(i, 1);
  }

  /** 여명과 카메라 사이에 건물이 끼면 여명 쪽으로 당긴다. 여명이 카메라 쪽으로 튀어도 CLOSEST보다 가까워지지 않는다. */
  private unblocked(dt: number, hero: Vector3): Vector3 {
    if (!this.terrain) return this.at.clone();
    const eye = new Vector3(hero.x, hero.y + EYE, hero.z);
    const touch = this.terrain.strike(eye, this.at, BULK);
    const want = touch ? Math.min(Math.max(touch.s, CLOSEST / Math.max(eye.distanceTo(this.at), CLOSEST)), 1) : 1;
    this.pull += (want - this.pull) * follow(want < this.pull ? 18 : 2.6, dt);
    const p = eye.clone().lerp(this.at, this.pull);
    const away = p.distanceTo(eye);
    if (away >= CLOSEST) return p;
    if (away < 1) p.set(eye.x - Math.sin(this.yaw), eye.y, eye.z - Math.cos(this.yaw));
    return p.sub(eye).setLength(CLOSEST).add(eye);
  }
}
