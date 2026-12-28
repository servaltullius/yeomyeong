import { Vector3, type PerspectiveCamera } from 'three';
import { calm } from '../core/calm';
import { clamp, follow, lerp, smooth, Spring, wrapAngle } from '../core/math';
import { MAX_SHELLS } from '../gfx/armor';
import { HERO_RADIUS } from './battle';
import type { Block, Terrain } from './terrain';

/** 연출로 잠깐 바꾸는 시점. */
export interface Shot {
  /** 서 있을 곳과 바라볼 곳. 함수면 움직이는 것을 따라간다. dt는 앞 장에서 흐른 시간으로, 한 박자 늦게 따라갈 때 쓴다. */
  at: Vector3 | ((dt: number) => Vector3);
  look: Vector3 | (() => Vector3);
  fov: number;
  /** 옮겨 가기 전에 지금 보는 자리에서 버티는 시간. 다른 연출 시점으로 보고 있었으면 그 시점에서 이어 옮겨 간다. */
  wait?: number;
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
/** 적의 옆구리를 돌아 나갈 때 따라 도는 빠르기와, 본래 빠르기로 되돌아오는 빠르기. */
const ROUND = { slow: 2, back: 1 };
/**
 * 붙잡은 표적의 둘레를 도는 빠르기의 끝(초당 라디안). free는 초당 150도다. 서로 뚫고 지나가 앞뒤가 뒤집혀도 화면이 채찍처럼 돌지 않는다. 꺾어 베고 돌아 나가는 동안에는 round까지 낮춘다.
 * 붙어서 분사하면 여명이 그보다 빨리 표적을 돈다. 그대로 묶으면 카메라가 뒤처져 여명이 적을 가리므로, 둘 사이가 apart(m)만큼 벌어져 있으면 도는 빠르기의 more배까지 따라간다. hug는 그래도 넘지 않는 끝이다.
 */
const SPIN = { free: 2.6, round: 1.4, hug: 7, more: 1.3, sure: 10, apart: [6, 12] } as const;
/** 광장에서 카메라가 물러날 수 있는 끝. 이 밖에는 건물이 있다. */
const REACH = 134;
/** 여명이 이 안에 있으면 신의 광장에서 싸우는 것이다. */
const ARENA = 100;
const ASIDE = 0.62;
/**
 * 붙잡은 표적 쪽에서 비켜선 각도(rad). 맞붙으면(from) near까지 돌아 두 몸을 화면의 양쪽으로 가르고, 멀어지면 far만 비켜서 뒤에 선다.
 * span(m)에 걸쳐 천천히 바뀌어서 다가서거나 물러나는 동안 눈이 돌지 않는다. near를 더 키우면 이번에는 상대가 여명을 가린다.
 */
const FLANK = { near: 1.35, far: 0.5, from: 8, span: 40 };
/**
 * 부품을 몸에 대는 동안 그 자리가 보이게 더 도는 끝(rad)과, 돌아가는 빠르기와 되돌아오는 빠르기. most를 더 키우면 여명이 상대를 가린다.
 * 손으로 돌려 본 각도와 더해져도 상대가 화면 너비의 edge 안에 남는 만큼만 돈다. tight는 그동안 화각이 조여드는 끝(도)이다.
 */
const FACE = { most: 0.6, in: 5, out: 2.4, edge: 0.8, tight: 10 };
/** 표적을 붙잡지 않았을 때 여명까지의 거리. */
const LOOSE = 34;
/** 올려다볼 수 있는 끝과 내려다볼 수 있는 끝. 붙잡고 있으면 표적이 화면을 벗어나지 않게 덜 올려다본다. */
const TILT = { held: -0.16, loose: -0.55, down: 0.7 };
/** 벽에 막혀도 여명에게 이보다 다가가지 않는다. 그때는 막아선 벽을 걷어 내고 본다. */
const CLOSEST = 22;
/** 막혔는지 볼 때 기준으로 삼는 여명의 가슴 높이. */
const EYE = 10;
/**
 * 큰 한 방에 다가서는 정도. 1만큼 실으면 맞은 자리 쪽으로 near만큼 다가가고, look만큼 그쪽을 보고, fov만큼 조인다. 다가설 때는 빠르고 물러날 때는 느리다.
 * 다가서 있는 동안에는 돌던 것도 grip만큼 붙든다. full은 다 붙드는 데 드는 정도다.
 */
const BEAR = { near: 0.3, look: 0.42, fov: 7, in: 15, out: 2.6, grip: 0.85, full: 0.35 };
/** 막혔는지 볼 때 카메라의 굵기. */
const BULK = 1.4;
/** 연출 시점이 이만큼 덮으면 평소 시점은 보이지 않는다. */
const UNSEEN = 0.98;
/** 두 시점 사이의 곧은 길이 여명에게 이만큼(m) 다가서면 여명을 돌아서 간다. CLOSEST까지 다가서면 온전히 돈다. */
const BERTH = 32;
/** 놓아줄 수 있는 연출 시점에서 여명을 이보다 많이(rad) 돌아야 돌아올 수 있으면, 휘둘러 돌지 않고 끊어서 돌아온다. */
const SWEEP = 1.75;

/** at을 hero를 가운데로 a만큼 돌린다. */
function swing(at: Vector3, hero: Vector3, a: number): void {
  const [x, z] = [at.x - hero.x, at.z - hero.z];
  at.x = hero.x + x * Math.cos(a) + z * Math.sin(a);
  at.z = hero.z + z * Math.cos(a) - x * Math.sin(a);
}
/** body에서 볼 때 a에서 b까지 도는 각도. */
const around = (body: Vector3, a: Vector3, b: Vector3): number => wrapAngle(Math.atan2(b.x - body.x, b.z - body.z) - Math.atan2(a.x - body.x, a.z - body.z));

/** 카메라 p를 to로 k만큼 옮긴다. 곧은 길이 여명(body)을 뚫거나 코앞을 스치면, 거리를 지키며 둘레를 돌아간다. */
function skirt(p: Vector3, to: Vector3, k: number, body: Vector3): void {
  const [ax, az, dx, dz] = [p.x - body.x, p.z - body.z, to.x - p.x, to.z - p.z];
  const s = clamp(-(ax * dx + az * dz) / Math.max(dx * dx + dz * dz, 1e-6), 0, 1);
  const bend = smooth((BERTH - Math.hypot(ax + dx * s, az + dz * s)) / (BERTH - CLOSEST));
  const angle = Math.atan2(ax, az) + around(body, p, to) * k;
  const away = lerp(Math.hypot(ax, az), Math.hypot(to.x - body.x, to.z - body.z), k);
  p.lerp(to, k);
  p.x = lerp(p.x, body.x + Math.sin(angle) * away, bend);
  p.z = lerp(p.z, body.z + Math.cos(angle) * away, bend);
}

/** 연출 시점이 t초째에 평소 시점을 덮는 정도(0~1). */
function cover(s: Shot, t: number): number {
  if (t < s.in) return smooth(t / Math.max(s.in, 1e-3));
  return t < s.in + s.hold ? 1 : 1 - smooth((t - s.in - s.hold) / Math.max(s.out, 1e-3));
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
  /** 몸에 대는 자리가 가장 잘 보이는 각도. 표적 쪽에서 비켜선 만큼이고, null이면 평소대로 선다. 카메라가 서는 자리만 옮긴다. yaw와 steer는 부품을 고르고 달릴 쪽을 정하는 데도 쓰이므로 건드리지 않는다. */
  face: number | null = null;
  private facing = 0;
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
  /** 새 시점이 다 들어올 때까지 밑에 깔아 두는 앞의 시점. */
  private prior: { shot: Shot; t: number } | null = null;
  /** 연출 시점이 평소 시점을 덮은 정도(0~1). */
  staged = 0;
  /** 맞은 자리로 다가선 정도와, 다가서서 버틸 남은 시간. */
  private bearing = 0;
  private borne = { at: (): Vector3 => new Vector3(), power: 0, left: 0, grip: 0 };
  private readonly brunt = new Vector3();
  /** 뒤따르는 빠르기. 스쳐 지나갈 때는 낮춰서 기체가 화면 안으로 뻗어 나가게 한다. */
  lag = 1;
  /** 적이 여명을 뚫고 오가는 중인가. 그 길을 옆에서 넓게 본다. 뒤에 서 있으면 적이 카메라로 달려든다. */
  crossing = false;
  /** 여명이 적의 옆구리를 돌아 나가는 중인가. 도는 만큼 곧바로 따라 돌면 화면이 휙 돌아간다. */
  rounding = false;
  /** 얼마나 느긋하게 도는가(0~1). 돌아 나간 뒤에도 천천히 풀린다. */
  private ease = 0;
  /** 적이 있는 쪽과, 여명이 그 둘레를 이어서 도는 빠르기. */
  private bearingTo = 0;
  private swirl = 0;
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

  /** 맞은 자리로 한 걸음 다가서서 hold초 동안 버티고, 천천히 물러난다. 흔들지 않고 돌지도 않는다. 더 큰 것에 다가서 있으면 그대로 둔다. grip은 그동안 돌던 것을 붙드는 정도다. */
  bear(at: () => Vector3, power: number, hold: number, grip = BEAR.grip): void {
    if (calm() || (this.borne.left > 0 && power < this.borne.power)) return;
    if (this.bearing < 0.05) this.brunt.copy(at());
    this.borne = { at, power, left: hold, grip };
  }

  /** d를 따라 맞선 둘의 양옆 가운데 지금 보고 있는 쪽. 건너편으로 넘어가면 둘 사이를 뚫고 지나가며 좌우가 뒤집힌다. */
  side(d: Vector3, at: Vector3): Vector3 {
    const side = new Vector3(d.z, 0, -d.x);
    return this.camera.position.clone().sub(at).dot(side) < 0 ? side.negate() : side;
  }

  play(shot: Shot): void {
    this.prior = shot.wait && this.shot ? { shot: this.shot, t: this.shotT - (this.shot.wait ?? 0) } : null;
    this.shot = shot;
    this.shotT = 0;
  }

  cancel(): void {
    this.shot = this.prior = null;
  }

  /** 여명을 움직이기 시작했다. 놓아줄 수 있는 연출 시점이면 짧게 돌아온다. */
  yield(): void {
    const s = this.shot;
    const t = this.shotT - (s?.wait ?? 0);
    if (!s?.yields || t < s.in || t >= s.in + s.hold) return;
    this.shot = { ...s, hold: t - s.in, out: Math.min(s.out, 0.35) };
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
    this.bank = this.reach = this.aside = this.facing = this.cross = this.ease = this.swirl = this.staged = this.bearing = this.borne.left = 0;
    this.crossing = this.rounding = false;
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
    const free = 1 - Math.min(this.bearing / BEAR.full, 1) * this.borne.grip;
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
      const off = lerp(FLANK.far, FLANK.near, smooth(1 - (d - FLANK.from) / FLANK.span));
      const turned = this.face === null || this.crossing || calm() ? 0 : clamp(this.face - off, -FACE.most, FACE.most);
      this.facing += (turned - this.facing) * follow(turned === 0 ? FACE.out : FACE.in, dt);
      const behind = to + this.freeYaw + this.aside + off;
      // 연출 시점에 가려 있는 동안에는 미리 돌아가 있는다. 여명이 적을 지나친 뒤라면, 뒤처진 채로 되돌아오다가 여명의 몸을 뚫고 지나간다
      const away = this.staged > UNSEEN;
      // 오가는 길의 양옆 가운데 지금 서 있는 쪽에 가까운 곳. 연출 시점이면 그 카메라가 선 쪽이다
      const { position: eye } = this.camera;
      const beside = to + (wrapAngle((away ? Math.atan2(hero.x - eye.x, hero.z - eye.z) : this.yaw) - to) < 0 ? -1.4 : 1.4);
      const want = this.crossing ? beside : behind;
      this.ease = this.rounding ? 1 : this.ease * Math.exp(-ROUND.back * dt);
      const turn = wrapAngle(want - this.yaw) * follow((this.crossing ? 3.5 : lerp(6, ROUND.slow, this.ease)) * free, dt);
      const orbit = Math.min(Math.abs(wrapAngle(to - this.bearingTo)) / Math.max(dt, 1e-4), SPIN.hug) * smooth((d - SPIN.apart[0]) / (SPIN.apart[1] - SPIN.apart[0]));
      this.bearingTo = to;
      this.swirl += (orbit - this.swirl) * follow(SPIN.sure, dt);
      const most = lerp(Math.max(SPIN.free, this.swirl * SPIN.more * (1 - this.ease)), SPIN.round, this.ease) * dt;
      this.yaw = wrapAngle(this.yaw + (away ? wrapAngle(want - this.yaw) : clamp(turn, -most, most)));
      // 적이 앞뒤로 오가는 동안에는 화면에 보이는 대로 움직인다
      this.steer = this.crossing ? this.yaw : to;
      // 서로 높이가 다르면 물러나며 반대쪽으로 비켜서 둘 다 담는다
      const over = clamp(hero.y - foe.y, -40, 50);
      const dist = lerp(37 + clamp(d, 8, 40) * 0.26 + Math.abs(over) * 0.12 + this.reach * 2.5, 54, this.cross);
      const mid = lerp(0.5, 0.3, this.cross);
      look.set(lerp(hero.x, foe.x, mid), 10.6 + lerp(hero.y, foe.y, foe.y > 60 ? 0.2 : 0.44 - clamp(over / 40, 0, 1) * 0.12), lerp(hero.z, foe.z, mid));
      // 여명을 왼쪽 앞에, 적을 오른쪽 안쪽에 둔다
      const left = 5 * (1 - this.cross);
      const stand = (yaw: number): Vector3 => at.set(hero.x - Math.sin(yaw) * dist - Math.cos(yaw) * left, hero.y + 4.4 + over * (over > 0 ? 0.42 : 0.2) + Math.sin(this.pitch) * dist, hero.z - Math.cos(yaw) * dist + Math.sin(yaw) * left);
      stand(this.yaw + this.facing * this.spare((k) => stand(this.yaw + this.facing * k), look, foe, fov - FACE.tight));
    } else {
      this.freeYaw = wrapAngle(this.freeYaw - lookX);
      this.yaw = this.steer = this.freeYaw;
      this.facing = 0;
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
    this.at.lerp(at, this.staged > UNSEEN ? 1 : follow(7.5 * this.lag * free, dt));
    this.look.lerp(look, this.staged > UNSEEN ? 1 : follow(9 * this.lag * free, dt));

    const c = this.camera;
    const p = this.unblocked(dt, hero);
    const q = this.look.clone();
    this.sight.set(hero.x, hero.y + EYE, hero.z);
    // 바짝 다가선 만큼 넓게 본다
    fov += (1 - this.pull) * 24;
    this.lunge(dt, p, q, hero);
    /** 평소 시점이 남아 있는 몫. */
    let own = 1;
    const cast = (s: Shot, t: number, k: number): void => {
      const from = (typeof s.at === 'function' ? s.at(dt) : s.at).clone();
      if (s.drift) from.addScaledVector(s.drift, t);
      // 멀리 돌아와야 하면 물러나는 첫 장에서 끊는다
      if (own === 1 && s.yields && k < 1 && t > s.in + s.hold && this.staged > UNSEEN && Math.abs(around(hero, from, p)) > SWEEP) {
        if (s === this.shot) this.shot = null;
        else this.prior = null;
        return;
      }
      skirt(p, from, k, hero);
      const seen = typeof s.look === 'function' ? s.look() : s.look;
      q.lerp(seen, k);
      this.sight.lerp(seen, k);
      fov = lerp(fov, s.fov, k);
      own *= 1 - k;
    };
    const { shot, prior } = this;
    if (prior) {
      // 새 시점이 들어올 때까지 놓지 않는다. 이미 물러나던 것이면 마저 물러난다
      const full = prior.shot.in + prior.shot.hold;
      prior.t = prior.t > full ? prior.t + dt : Math.min(prior.t + dt, full);
      cast(prior.shot, prior.t, cover(prior.shot, prior.t));
    }
    if (shot) {
      this.shotT += dt;
      const t = Math.max(this.shotT - (shot.wait ?? 0), 0);
      cast(shot, t, cover(shot, t));
      if (t >= shot.in) this.prior = null;
      if (t > shot.in + shot.hold + shot.out) this.shot = null;
    }
    this.staged = 1 - own;
    const hidden = this.terrain !== null && !this.terrain.seen(this.sight, p);
    this.veil += ((hidden ? 1 : 0) - this.veil) * follow(hidden ? 16 : 6, dt);
    if (this.veil < 0.01) this.veil = 0;
    this.enclose(dt, p, hero, foe);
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
    c.rotateZ((this.roll.step(0, dt) - (calm() ? 0 : this.bank * own)) * 0.0175);
    this.closing += (this.close - this.closing) * follow(7, dt);
    c.fov = clamp(fov + this.zoom.step(0, dt) - this.bearing * BEAR.fov - (calm() ? 0 : this.closing * 8 * own), 18, 80);
    c.updateProjectionMatrix();
  }

  /** 몸에 대느라 더 도는 것 가운데 상대(foe)가 화면 안에 남는 몫(0~1). stand(k)는 k만큼 돌았을 때 서는 자리다. */
  private spare(stand: (k: number) => Vector3, look: Vector3, foe: Vector3, fov: number): number {
    if (Math.abs(this.facing) < 1e-4) return 0;
    const wide = Math.tan((fov * Math.PI) / 360) * this.camera.aspect * FACE.edge;
    const fits = (k: number): boolean => {
      const p = stand(k);
      const [fx, fz, tx, tz] = [look.x - p.x, look.z - p.z, foe.x - p.x, foe.z - p.z];
      return Math.abs(fx * tz - fz * tx) < (fx * tx + fz * tz) * wide;
    };
    if (fits(1)) return 1;
    let [least, most] = [0, 1];
    for (let i = 0; i < 8; i++) {
      const k = (least + most) / 2;
      if (fits(k)) least = k;
      else most = k;
    }
    return least;
  }

  /** 다가선 만큼 카메라(p)와 바라보는 곳(q)을 맞은 자리로 옮긴다. */
  private lunge(dt: number, p: Vector3, q: Vector3, hero: Vector3): void {
    const { borne } = this;
    borne.left -= dt;
    const want = borne.left > 0 ? borne.power : 0;
    this.bearing += (want - this.bearing) * follow(want > this.bearing ? BEAR.in : BEAR.out, dt);
    if (this.bearing < 0.002) return;
    this.brunt.lerp(borne.at(), follow(12, dt));
    // 여명의 몸속으로는 들어가지 않는다
    const body = hero.clone().setY(hero.y + EYE);
    const least = Math.min(p.distanceTo(body), CLOSEST);
    p.lerp(this.brunt, this.bearing * BEAR.near);
    if (p.distanceTo(body) < least) p.sub(body).setLength(least).add(body);
    q.lerp(this.brunt, this.bearing * BEAR.look);
  }

  /** 카메라가 든 건물과 두 몸을 가린 건물을 통째로 걷고, 비키면 되돌린다. 벽을 뚫고 뒤로 빠진 카메라 앞에 그 벽이 되살아나지 않는다. */
  private enclose(dt: number, at: Vector3, hero: Vector3, foe: Vector3 | null): void {
    const { terrain, shells } = this;
    // 여명도 함께 든 건물과, 여명이 딛고 선 지붕은 걷지 않는다. 발밑이 사라진다
    const under = terrain?.beneath(hero.x, hero.z, hero.y, HERO_RADIUS) ?? [];
    this.perch = under[0] ?? null;
    const own = [...(terrain?.engulfing(this.sight, BULK) ?? []), ...under];
    const gone = terrain ? [...terrain.engulfing(at, BULK), ...terrain.screening(this.sight, at), ...this.before(terrain, at, foe)].filter((b) => !own.includes(b)) : [];
    for (const block of gone) if (shells.length < MAX_SHELLS && !shells.some((s) => s.block === block)) shells.push({ block, k: 0 });
    for (const s of shells) {
      const on = gone.includes(s.block);
      s.k += ((on ? 1 : 0) - s.k) * follow(on ? 16 : 6, dt);
    }
    for (let i = shells.length - 1; i >= 0; i--) if (shells[i]!.k < 0.01 && !gone.includes(shells[i]!.block)) shells.splice(i, 1);
  }

  /** 붙잡은 표적을 가린 건물. 여명보다 카메라에 가까운 것만 친다. 표적이 등진 엄폐물은 걷지 않는다. */
  private before(terrain: Terrain, at: Vector3, foe: Vector3 | null): Block[] {
    if (!foe) return [];
    const [ray, away] = [this.sight.clone().sub(at), new Vector3(foe.x, foe.y + EYE, foe.z).sub(at)];
    const deep = ray.length() - HERO_RADIUS;
    const along = away.dot(ray.normalize());
    if (along <= 0 || deep <= 0) return [];
    return terrain.screening(at.clone().addScaledVector(away, Math.min(deep / along, 1)), at);
  }

  /** 여명과 카메라 사이에 건물이 끼면 여명 쪽으로 당긴다. 여명이 카메라 쪽으로 튀어도 CLOSEST보다 가까워지지 않는다. */
  private unblocked(dt: number, hero: Vector3): Vector3 {
    const eye = new Vector3(hero.x, hero.y + EYE, hero.z);
    const touch = this.terrain?.bump(eye, this.at, BULK);
    const want = touch ? Math.min(Math.max(touch.s, CLOSEST / Math.max(eye.distanceTo(this.at), CLOSEST)), 1) : 1;
    this.pull += (want - this.pull) * follow(want < this.pull ? 18 : 2.6, dt);
    const p = eye.clone().lerp(this.at, this.pull);
    const away = p.distanceTo(eye);
    if (away >= CLOSEST) return p;
    if (away < 1) p.set(eye.x - Math.sin(this.yaw), eye.y, eye.z - Math.cos(this.yaw));
    return p.sub(eye).setLength(CLOSEST).add(eye);
  }
}
