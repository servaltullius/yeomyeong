import { Vector3 } from 'three';
import { clamp, smooth } from '../core/math';
import type { Who } from './events';

/** 날아가는 것들의 생김새. */
export type RoundKind =
  /** 포탄 줄기와 흩어지는 쇳조각, 빛줄기. */
  | 'slug' | 'pellet' | 'bolt'
  /** 따라가는 것들. 작은 떼와 굵은 한 발. */
  | 'missile' | 'torpedo'
  /** 어깨 포. 터지는 것과 꿰뚫는 것. */
  | 'shell' | 'rail'
  /** 칼이 날려 보낸 초승달. */
  | 'crescent';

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
  readonly at: Vector3;
  /** 한 걸음 앞의 자리. */
  readonly was: Vector3;
  readonly v: Vector3;
  /** 피해와 충격에 곱한다. 부품과 위험 단계가 정한다. */
  readonly power: number;
  readonly force: number;
  age: number;
  /** 지나쳐서 더 따라가지 않나. */
  lost: boolean;
  gone: boolean;
}

/** 맞을 수 있는 몸. 세로로 선 기둥이다. */
export interface Mark {
  readonly at: Vector3;
  readonly v: Vector3;
  girth: number;
  /** 발바닥에서 잰 기둥의 아래와 위. */
  lo: number;
  hi: number;
}

export type Marks = Record<Who, Mark | null>;

/** 땅을 훑으며 퍼지는 파동. 뛰어넘거나 순간 회피로 지나간다. */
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
}

export interface RoundReport {
  /** share는 폭발의 가장자리일수록 작은 몫(0~1). */
  hit(round: Round, who: Who, at: Vector3, share: number): void;
  /** 땅에 닿거나 수명이 다해 터졌다. */
  burst(round: Round, at: Vector3): void;
}

/** 이보다 크게 빗나가면 놓친 것으로 친다(라디안). */
const MISS = 1.75;
/** 노리는 쪽과 이만큼 어긋나 있으면 가속하지 않는다(라디안). */
const SWING = 1.1;
/** 놓치지 않은 유도탄이 노리는 높이(발바닥 기준). */
const HEART = 9;

const other = (who: Who): Who => (who === 'hero' ? 'foe' : 'hero');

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

  launch(from: Who, spec: RoundSpec, at: Vector3, dir: Vector3, power = 1, force = 1, speed = spec.speed): Round {
    const round: Round = { from, spec, at: at.clone(), was: at.clone(), v: dir.clone().normalize().multiplyScalar(speed), power, force, age: 0, lost: false, gone: false };
    this.live.push(round);
    return round;
  }

  ring(at: Vector3, speed: number, most: number, high: number, damage: number, impact: number): void {
    this.rings.push({ at: at.clone().setY(0), r: 3, speed, most, high, damage, impact, passed: false });
  }

  /** who에게 날아오는 것 가운데 가장 먼저 닿을 것. counts는 셈에 넣을 종류를 고른다. */
  nearest(who: Who, mark: Mark, counts: (kind: RoundKind) => boolean): Inbound | null {
    let soon: Inbound | null = null;
    for (const r of this.live) {
      if (r.from === who || r.lost || !counts(r.spec.kind)) continue;
      this.want.copy(mark.at).setY(mark.at.y + HEART).sub(r.at);
      const away = this.want.length();
      const closing = (r.v.dot(this.want) - mark.v.dot(this.want)) / (away || 1);
      if (closing <= 8) continue;
      const left = Math.max(away - mark.girth - r.spec.girth, 0) / closing;
      if (!soon || left < soon.left) soon = { kind: r.spec.kind, left };
    }
    return soon;
  }

  step(dt: number, marks: Marks, report: RoundReport): void {
    // 맞은 순간 새것이 생겨도 이번 걸음에는 움직이지 않는다
    const count = this.live.length;
    for (let i = 0; i < count; i++) this.move(this.live[i]!, dt, marks, report);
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

  private move(r: Round, dt: number, marks: Marks, report: RoundReport): void {
    const { spec } = r;
    const who = other(r.from);
    const mark = marks[who];
    r.age += dt;
    r.was.copy(r.at);
    if (spec.home && mark && !r.lost && r.age > spec.home.wait) this.steer(r, spec.home, mark, dt);
    if (spec.drop) r.v.y -= spec.drop * dt;
    r.at.addScaledVector(r.v, dt);
    if (mark && graze(r.was, r.at, mark, spec.girth, spec.tall ?? spec.girth, this.spot) <= 0) {
      r.gone = true;
      report.hit(r, who, this.spot.clone(), 1);
      return;
    }
    const grounded = r.at.y <= 0;
    if (!grounded && r.age < spec.life) return;
    r.gone = true;
    if (grounded) r.at.y = 0;
    // 줄기는 멀리서 조용히 사라지고, 터지는 것만 허공에서도 터진다
    if (!grounded && !spec.blast) return;
    report.burst(r, r.at.clone());
    if (!spec.blast || !mark) return;
    const gap = graze(r.at, r.at, mark, 0, 0, this.spot);
    if (gap < spec.blast) report.hit(r, who, r.at.clone(), 1 - 0.65 * Math.max(gap, 0) / spec.blast);
  }

  private steer(r: Round, home: Homing, mark: Mark, dt: number): void {
    const { want } = this;
    const speed = r.v.length();
    want.copy(mark.at).setY(mark.at.y + HEART).sub(r.at);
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
