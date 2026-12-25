import { Vector3 } from 'three';
import { clamp, smooth } from '../core/math';
import type { Who } from './events';
import type { Terrain } from './terrain';

/** 날아가는 것들의 생김새. */
export type RoundKind =
  /** 포탄 줄기와 흩어지는 쇳조각, 빛줄기. */
  | 'slug' | 'pellet' | 'bolt'
  /** 따라가는 것들. 작은 떼와 굵은 한 발. */
  | 'missile' | 'torpedo'
  /** 어깨 포. 터지는 것과 꿰뚫는 것. */
  | 'shell' | 'rail'
  /** 칼이 날려 보낸 초승달과, 철퇴로 쳐 날린 황동 조각. */
  | 'crescent' | 'scrap';

export interface RoundSpec {
  kind: RoundKind;
  speed: number;
  /** 스스로 사라지거나 터질 때까지(초). */
  life: number;
  damage: number;
  /** 균형을 깎는 힘. */
  impact: number;
  /** 맞은 것으로 치는 굵기. */
  girth: number;
  /** 위아래로 치는 두께. 없으면 girth와 같다. 초승달은 넓고 얇다. */
  tall?: number;
  /** 터지는 반지름. 없으면 터지지 않는다. */
  blast?: number;
  /** 떨어지는 빠르기(초당 미터 제곱). */
  drop?: number;
  home?: Homing;
}

interface Homing {
  /** 이때부터 따라간다. */
  wait: number;
  /** 방향을 트는 빠르기(초당 라디안). */
  turn: number;
  accel: number;
  top: number;
}

export interface Round {
  readonly from: Who;
  readonly spec: RoundSpec;
  /** 쏜 몸의 한가운데. 첫 걸음을 떼고 나면 비운다. */
  body: Vector3 | null;
  readonly at: Vector3;
  /** 한 걸음 앞의 자리. */
  readonly was: Vector3;
  readonly v: Vector3;
  /** 피해와 충격에 곱한다. 부품과 위험 단계가 정한다. */
  readonly power: number;
  readonly force: number;
  /** 유도탄이 쫓는 것. 사라지면 가까운 다른 것을 쫓는다. */
  seek: Mark | null;
  age: number;
  /** 지나쳐서 더 따라가지 않나. */
  lost: boolean;
  gone: boolean;
}

/** 맞을 수 있는 몸. 세로로 선 기둥이다. */
export interface Mark {
  readonly who: Who;
  readonly at: Vector3;
  readonly v: Vector3;
  girth: number;
  /** 발바닥에서 잰 기둥의 아래와 위, 유도탄이 노리는 높이. */
  lo: number;
  hi: number;
  heart: number;
  /** 부서져 없어졌나. */
  readonly gone: boolean;
}

/** 바닥을 훑으며 퍼지는 파동. 뛰어넘거나 순간 회피로 지나간다. */
export interface Ring {
  readonly at: Vector3;
  r: number;
  readonly speed: number;
  readonly most: number;
  readonly high: number;
  readonly damage: number;
  readonly impact: number;
  /** 이미 여명을 지나갔나. */
  passed: boolean;
}

/** 곧 닿을 것과 남은 시간(초). */
export interface Inbound {
  kind: RoundKind;
  left: number;
  /** 지금 있는 자리. */
  at: Vector3;
}

export interface RoundReport {
  /** share는 폭발의 가장자리일수록 작은 몫(0~1). */
  hit(round: Round, mark: Mark, at: Vector3, share: number): void;
  /** 땅이나 벽에 닿거나 수명이 다해 터졌다. normal은 닿은 면의 바깥 방향이고, 허공에서 터졌으면 null이다. */
  burst(round: Round, at: Vector3, normal: Vector3 | null): void;
}

/** 이보다 크게 빗나가면 놓친 것으로 친다(라디안). */
const MISS = 1.75;
/** 노리는 쪽과 이만큼 어긋나 있으면 가속하지 않는다(라디안). */
const SWING = 1.1;
/** 쫓던 것이 사라진 유도탄이 다음 것을 찾는 거리. */
const NEXT = 70;
/** 하늘로 넘긴 것은 표적의 몸에서 이만큼(m) 안쪽에 떨어질 때만 닿는다고 알린다. */
const FALL_NEAR = 3;
/** 벽에 닿은 것으로 치는 굵기는 몸에 맞는 굵기보다 가늘다. 모서리를 스친 총알이 허공에서 막히지 않는다. */
export const SLIM = 0.4;
const UP = new Vector3(0, 1, 0);

/** 쏜 쪽에서 볼 때 맞혀도 되는 상대인가. 여명 말고는 모두 한편이다. */
export const hostile = (from: Who, who: Who): boolean => (from === 'hero') !== (who === 'hero');

/**
 * 선분 a→b가 기둥에 가장 깊이 들어가는 자리와, 거기서 기둥까지의 거리. 기둥 안이면 0보다 작다.
 * 기둥의 높이를 지나는 동안에서만 고른다. 위에서 비스듬히 꽂히면 옆으로 가장 가까운 점은 기둥의 위나 아래일 수 있다.
 */
function graze(a: Vector3, b: Vector3, mark: Mark, girth: number, tall: number, out: Vector3): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const wx = mark.at.x - a.x;
  const wz = mark.at.z - a.z;
  const dy = b.y - a.y;
  let s = (dx * wx + dz * wz) / (dx * dx + dz * dz || 1);
  if (dy !== 0) {
    const foot = (mark.at.y + mark.lo - tall - a.y) / dy;
    const top = (mark.at.y + mark.hi + tall - a.y) / dy;
    s = clamp(s, Math.min(foot, top), Math.max(foot, top));
  }
  s = clamp(s, 0, 1);
  out.lerpVectors(a, b, s);
  const flat = Math.hypot(out.x - mark.at.x, out.z - mark.at.z) - mark.girth - girth;
  const y = out.y - mark.at.y;
  const high = Math.max(mark.lo - y, y - mark.hi) - tall;
  return Math.max(flat, high);
}

/** 맞지 않고 곁을 지나가는 것. */
export interface Passing {
  readonly round: Round;
  /** 가장 가까워지는 자리와, 그때 몸의 겉에서 떨어진 거리(m). */
  readonly at: Vector3;
  readonly gap: number;
}

/** 쏜 것과 퍼지는 것을 움직인다. 누구에게 맞았는지만 알리고, 얼마나 아픈지는 battle.ts가 정한다. */
export class Rounds {
  readonly live: Round[] = [];
  readonly rings: Ring[] = [];
  private readonly spot = new Vector3();
  private readonly want = new Vector3();

  clear(): void {
    this.live.length = 0;
    this.rings.length = 0;
  }

  /** body는 쏘는 몸의 한가운데. 총구 at이 벽 속이나 너머로 나와 있으면 그 벽에 맞는다. */
  launch(from: Who, spec: RoundSpec, body: Vector3, at: Vector3, dir: Vector3, power = 1, force = 1, seek: Mark | null = null): Round {
    const round: Round = { from, spec, body: body.clone(), at: at.clone(), was: at.clone(), v: dir.clone().normalize().multiplyScalar(spec.speed), power, force, seek, age: 0, lost: false, gone: false };
    this.live.push(round);
    return round;
  }

  ring(at: Vector3, speed: number, most: number, high: number, damage: number, impact: number): void {
    this.rings.push({ at: at.clone(), r: 3, speed, most, high, damage, impact, passed: false });
  }

  /** mark에게 날아오는 것 가운데 가장 먼저 닿을 것. counts는 셈에 넣을 종류를 고른다. */
  nearest(mark: Mark, counts: (spec: RoundSpec) => boolean): Inbound | null {
    let soon: Inbound | null = null;
    for (const r of this.live) {
      if (!hostile(r.from, mark.who) || r.lost || !counts(r.spec)) continue;
      if (r.spec.drop) {
        const left = this.falls(r, r.spec.drop, mark);
        if (left !== null && (!soon || left < soon.left)) soon = { kind: r.spec.kind, left, at: r.at };
        continue;
      }
      this.want.copy(mark.at).setY(mark.at.y + mark.heart).sub(r.at);
      const away = this.want.length();
      const closing = (r.v.dot(this.want) - mark.v.dot(this.want)) / (away || 1);
      if (closing <= 8) continue;
      const left = Math.max(away - mark.girth - r.spec.girth, 0) / closing;
      if (!soon || left < soon.left) soon = { kind: r.spec.kind, left, at: r.at };
    }
    return soon;
  }

  /** ahead초 안에 mark의 곁을 맞지 않고 지나갈 것들. 그 전에 벽에 막힐 것은 뺀다. */
  passing(mark: Mark, ahead: number, terrain: Terrain): Passing[] {
    const out: Passing[] = [];
    for (const round of this.live) {
      if (round.gone || !hostile(round.from, mark.who)) continue;
      const { at, v, spec: { girth, tall = girth } } = round;
      // 몸이 멈춰 있다고 보고, 1초 동안 다가올 길에서 가장 가까운 자리를 찾는다
      const path = v.clone().sub(mark.v);
      const gap = graze(at, path.clone().add(at), mark, girth, tall, this.want);
      const left = this.want.distanceTo(at) / Math.max(path.length(), 1);
      if (gap <= 0 || left <= 0 || left > ahead) continue;
      const nearest = at.clone().addScaledVector(v, left);
      if (terrain.clear(at, nearest, girth * SLIM)) out.push({ round, at: nearest, gap });
    }
    return out;
  }

  /** 하늘로 넘긴 것이 표적의 몸에 닿을 때까지 남은 시간(초). 곁에도 떨어지지 않거나 이미 지나쳤으면 null. */
  private falls(r: Round, drop: number, mark: Mark): number | null {
    // 정수리의 높이까지 내려온 때부터 발밑으로 빠지는 때까지가 맞을 수 있는 동안이다
    const at = (y: number): number => {
      const reach = r.v.y * r.v.y - 2 * drop * (y - r.at.y);
      return reach < 0 ? 0 : (r.v.y + Math.sqrt(reach)) / drop;
    };
    const [top, bottom] = [at(mark.at.y + mark.hi + r.spec.girth), at(mark.at.y + mark.lo - r.spec.girth)];
    // 그동안 옆으로도 몸의 굵기 안에 들어오는 때. 스치지도 않으면 가장 가까워지는 때로 친다
    const [x, z] = [mark.at.x - r.at.x, mark.at.z - r.at.z];
    const [vx, vz] = [r.v.x - mark.v.x, r.v.z - mark.v.z];
    const speed = vx * vx + vz * vz || 1e-6;
    const abeam = (x * vx + z * vz) / speed;
    const wide = mark.girth + r.spec.girth;
    const miss = Math.hypot(vx * abeam - x, vz * abeam - z);
    const half = Math.sqrt(Math.max(wide * wide - miss * miss, 0) / speed);
    const left = Math.max(top, abeam - half, 0);
    if (left >= bottom || abeam + half < 0) return null;
    return Math.hypot(vx * left - x, vz * left - z) < wide + FALL_NEAR ? left : null;
  }

  /** marks는 지금 맞을 수 있는 몸들이다. */
  step(dt: number, marks: readonly Mark[], terrain: Terrain, report: RoundReport): void {
    // 맞은 순간 새것이 생겨도 이번 걸음에는 움직이지 않는다
    const count = this.live.length;
    for (let i = 0; i < count; i++) this.move(this.live[i]!, dt, marks, terrain, report);
    if (this.live.some((r) => r.gone)) this.keep((r) => !r.gone);
    for (const ring of this.rings) ring.r += ring.speed * dt;
    for (let i = this.rings.length - 1; i >= 0; i--) if (this.rings[i]!.r > this.rings[i]!.most) this.rings.splice(i, 1);
  }

  /** who가 쏜 것을 모두 거둔다. */
  recall(who: Who): void {
    this.keep((r) => r.from !== who);
  }

  private keep(stays: (r: Round) => boolean): void {
    const left = this.live.filter(stays);
    this.live.length = 0;
    this.live.push(...left);
  }

  private move(r: Round, dt: number, marks: readonly Mark[], terrain: Terrain, report: RoundReport): void {
    const { spec } = r;
    r.age += dt;
    r.was.copy(r.at);
    if (spec.home && !r.lost && r.age > spec.home.wait) {
      if (r.seek?.gone) r.seek = this.another(r, marks);
      // 순간 회피로 튀는 찰나에는 쫓지 못한다
      if (r.seek && marks.includes(r.seek)) this.steer(r, spec.home, r.seek, dt);
    }
    if (spec.drop) r.v.y -= spec.drop * dt;
    // 총구가 벽 너머로 나와 있으면 몸과 총구 사이의 벽에 맞는다
    let wall = r.body && terrain.strike(r.body, r.was);
    if (r.body && wall) {
      r.at.lerpVectors(r.body, r.was, wall.s);
      r.was.copy(r.body);
    } else {
      r.at.addScaledVector(r.v, dt);
      wall = terrain.strike(r.was, r.at, spec.girth * SLIM);
      if (wall) r.at.lerpVectors(r.was, r.at, wall.s);
    }
    r.body = null;
    const struck = this.first(r, marks);
    if (struck) {
      r.gone = true;
      const at = this.spot.clone();
      report.hit(r, struck, at, 1);
      if (spec.blast) this.splash(r, at, spec.blast, marks, struck, report);
      return;
    }
    const grounded = r.at.y <= 0;
    const landed = grounded || wall !== null;
    if (!landed && r.age < spec.life) return;
    r.gone = true;
    if (grounded) r.at.y = 0;
    // 줄기는 멀리서 조용히 사라지고, 터지는 것만 허공에서도 터진다
    if (!landed && !spec.blast) return;
    report.burst(r, r.at.clone(), grounded ? UP.clone() : (wall?.normal ?? null));
    if (spec.blast) this.splash(r, r.at.clone(), spec.blast, marks, null, report);
  }

  /** 이번 걸음에 지나온 길에서 가장 먼저 맞는 몸. 맞은 자리는 spot에 남긴다. */
  private first(r: Round, marks: readonly Mark[]): Mark | null {
    const { girth, tall = girth } = r.spec;
    let struck: Mark | null = null;
    let least = Infinity;
    for (const mark of marks) {
      if (mark.gone || !hostile(r.from, mark.who) || graze(r.was, r.at, mark, girth, tall, this.want) > 0) continue;
      const d = this.want.distanceToSquared(r.was);
      if (d >= least) continue;
      least = d;
      struck = mark;
      this.spot.copy(this.want);
    }
    return struck;
  }

  /** 터진 자리의 둘레에 있는 몸들. 곧바로 맞은 것은 뺀다. */
  private splash(r: Round, at: Vector3, blast: number, marks: readonly Mark[], struck: Mark | null, report: RoundReport): void {
    for (const mark of marks) {
      if (mark === struck || mark.gone || !hostile(r.from, mark.who)) continue;
      const gap = graze(at, at, mark, 0, 0, this.want);
      if (gap < blast) report.hit(r, mark, at.clone(), 1 - (0.65 * Math.max(gap, 0)) / blast);
    }
  }

  /** 쫓던 것이 사라졌다. 앞쪽에서 가까운 것을 다시 고른다. */
  private another(r: Round, marks: readonly Mark[]): Mark | null {
    let found: Mark | null = null;
    let least = NEXT;
    for (const mark of marks) {
      if (mark.gone || !hostile(r.from, mark.who)) continue;
      this.want.copy(mark.at).setY(mark.at.y + mark.heart).sub(r.at);
      const d = this.want.length();
      if (d >= least || this.want.dot(r.v) < 0) continue;
      least = d;
      found = mark;
    }
    return found;
  }

  private steer(r: Round, home: Homing, mark: Mark, dt: number): void {
    const { want } = this;
    const speed = r.v.length();
    want.copy(mark.at).setY(mark.at.y + mark.heart).sub(r.at);
    const away = want.length();
    want.divideScalar(away || 1);
    const now = r.v.divideScalar(speed || 1);
    const angle = Math.acos(clamp(now.dot(want), -1, 1));
    if (angle > MISS && away < 46 && r.age > home.wait + 0.5) r.lost = true;
    const most = home.turn * dt;
    if (angle > most) {
      // 두 방향이 만드는 평면 안에서 돌린다
      want.addScaledVector(now, -now.dot(want));
      if (want.lengthSq() < 1e-8) want.set(0, 1, 0);
      want.normalize();
      now.multiplyScalar(Math.cos(most)).addScaledVector(want, Math.sin(most)).normalize();
    } else now.copy(want);
    // 머리를 다 돌리기 전에는 속도를 아낀다. 빨라지면 크게 돌아 코앞의 상대를 지나친다
    r.v.multiplyScalar(Math.min(home.top, speed + home.accel * (1 - smooth(angle / SWING)) * dt));
  }
}
