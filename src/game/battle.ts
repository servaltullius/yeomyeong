import { Vector3 } from 'three';
import { clamp, follow, lerp, wrapAngle } from '../core/math';
import type { Actor } from '../mech/actor';
import { BLADE } from '../mech/hero';
import { BOOST, COIL, COMBO, FLASH, KNEEL, REEL, RUN, SKID, type Attack } from '../mech/motions';
import type { Blow, FoeAttack, FoeMove } from '../mech/foeMotions';
import { STAND } from '../mech/pose';
import type { BoneName, Side } from '../mech/skeleton';
import { FOE, type FoeSpec } from './foes';
import { FIRST, PLAIN, type FoeKind, type Threat, type Trait, type Tune } from './tune';

/** 한 걸음의 가장 긴 시간. 칼이 1초에 200m 넘게 움직여서 잘게 나눈다. */
const STEP = 1 / 120;
const ARENA = 40;
/** 파고든 뒤 멈춰 서는 세기. */
const BRAKE = 16;
/** 이보다 빠르게 달리다 힘을 빼면 발로 땅을 긁으며 멈춘다. */
const SKID_FROM = 24;
/** 적의 둘레를 도는 가장 빠른 각속도(초당 라디안). 코앞에서 전속력으로 돌면 눈이 돌고, 적이 절대 따라잡지 못한다. */
const ORBIT = 2.1;
/** 멈춤이 풀린 뒤 칼이 장갑을 뚫고 나가는 동안의 빠르기와 시간. */
const BITE = { slow: 0.3, seconds: 0.075 };
/** 모아 베기가 준비되는 시간. */
const CHARGE = 0.7;

const HERO_RADIUS = 2.3;
const FOE_RADIUS = 3.6;
/** 몸으로 들이받을 때 닿는 거리. */
const BUMP = FOE_RADIUS + HERO_RADIUS + 1.8;
const GAP = 7.2;
const DASH_TIME = 0.3;
const DASH_GRACE = 0.24;
const BUFFER = 0.28;
const COOL = 0.42;
/** 연속 점화가 있으면 회피하던 중에도 이때부터 다시 튄다. */
const REDASH = 0.15;
/** 모아 베기로 스쳐 지나가는 동안은 맞지 않는다(초). 그 뒤로는 회피로 뒷동작을 끊을 수 있다. */
const FLASH_SAFE = 0.6;
const HULL = 100;
/** 이보다 높이 떠 있으면 칼이 닿지 않는다. */
const ALOFT = 6;
/** 마지막 타격 뒤 이만큼 지나면 틈이다. */
const OPEN = 0.34;
/** 휘두르는 소리는 이만큼 뒤에 가장 커진다. 칼이 닿기 전에 바람이 먼저 지나가게 앞당겨 알린다. */
const SWISH = 0.1;
/** 특성이 더하는 크기. */
const EXTRA = { echo: 0.45, echoDelay: 0.24, quake: 1.7, ram: 1.7, ramFrom: 30, wake: 1.35, wakeFor: 1.2, mend: 0.12 };

/** 조종. 방향은 세계 좌표다. */
export interface Intent {
  mx: number;
  mz: number;
  dash: boolean;
  boost: boolean;
  slash: boolean;
  charge: boolean;
}

export type Strike = 'rise' | 'sweep' | 'crash' | 'flash';
export type Who = 'hero' | 'foe';

export type BattleEvent =
  | { type: 'step'; who: Who; side: Side; x: number; z: number; stride: number }
  | { type: 'swing'; who: Who; move: Strike | FoeMove }
  | { type: 'hit'; move: Strike; at: Vector3; dir: Vector3; normal: Vector3; power: number; heavy: boolean }
  | { type: 'graze'; at: Vector3; dir: Vector3; /** 지나가서 멈출 자리. */ end: Vector3 }
  | { type: 'plow'; at: Vector3; power: number }
  | { type: 'hurt'; at: Vector3; dir: Vector3; damage: number }
  | { type: 'slam'; at: Vector3; radius: number }
  | { type: 'tell'; move: FoeMove }
  | { type: 'dash'; dir: Vector3 }
  | { type: 'skid'; speed: number }
  | { type: 'evade' }
  | { type: 'charging' }
  | { type: 'charged' }
  | { type: 'release' }
  | { type: 'break'; bones: readonly BoneName[]; dir: Vector3 }
  /** 적에게서 쓸 만한 부품이 떨어져 나왔다. order는 몇 번째인지, clean은 모아 베기로 떼어 냈는지다. */
  | { type: 'spoil'; order: number; clean: boolean; at: Vector3; dir: Vector3 }
  /** 특성이 힘을 냈다. */
  | { type: 'trait'; trait: Trait }
  | { type: 'stagger' }
  | { type: 'land'; at: Vector3; /** 땅을 부수며 내려섰나. */ quakes: boolean }
  /** 적이 칼을 흘려 피했다. */
  | { type: 'slip'; dir: Vector3; /** 이미 읽힌 칼을 또 휘둘렀나. */ again: boolean }
  /** 적이 남은 힘을 다 푼다. */
  | { type: 'ignite' }
  /** 적이 파고들기 시작했다. */
  | { type: 'surge'; dir: Vector3; speed: number }
  | { type: 'fall'; who: Who }
  | { type: 'explode'; at: Vector3 }
  | { type: 'engage' };

type HeroMode = 'free' | 'dash' | 'attack' | 'coil' | 'reel' | 'down';
type FoeMode = 'away' | 'drop' | 'stalk' | 'slip' | 'attack' | 'ignite' | 'stagger' | 'fall' | 'gone';

const DAMAGE: Record<Strike, readonly [number, number]> = { rise: [58, 14], sweep: [72, 18], crash: [130, 40], flash: [250, 75] };

/** 곧 터질 베기. 지나간 자리와 겹날이 한 박자 늦게 터진다. */
interface Late {
  at: number;
  move: Strike;
  scale: number;
  dir: Vector3;
  normal: Vector3;
}

export class Battle {
  /** 규칙 안의 시간. 히트스톱과 느린 동작의 영향을 받는다. */
  time = 0;
  readonly hero: { hp: number; max: number; mode: HeroMode; charge: number; ready: boolean; combo: number; hits: number };
  readonly foe: { hp: number; max: number; mode: FoeMode; poise: number; /** 무너지기까지 버티는 힘. 무너질 때마다 커진다. */ guard: number; move: FoeMove | null; /** 남은 힘을 다 풀었나. */ raged: boolean; /** 칼을 읽었나. 여명이 제때 피할 때까지 균형이 깎이지 않는다. */ reads: boolean };
  /** 멈춤이 끝날 때까지 남은 실제 시간. */
  freeze = 0;
  slow = 1;
  locked = false;
  /** 발로 땅을 긁으며 멈추는 중. */
  skidding = false;
  private slowLeft = 0;
  private heroT = 0;
  private foeT = 0;
  private attack: Attack | null = null;
  private strike: Strike = 'rise';
  private lunge = 0;
  private landed = false;
  private swung = false;
  private slashAt = -9;
  private dashAt = -9;
  private chargeAt = -9;
  private holding = false;
  private clock = 0;
  private dashCool = 0;
  private counter = 0;
  private late: Late[] = [];
  private tune: Tune = PLAIN;
  private threat: Threat = FIRST;
  /** 연속 점화로 한 번 더 튈 수 있는가. */
  private spare = false;
  private stood = false;
  private ramming = false;
  /** 잔상이 남아 있는 때까지. */
  private wakeUntil = -9;
  private foeAttack: FoeAttack | null = null;
  /** 공격 안에서 지금 노리는 타격. */
  private blowAt = 0;
  private foeSurged = false;
  private foeHit = false;
  private foeSlam = false;
  private foeTold = false;
  private foeSwung = false;
  private foeCool = 1;
  private slipCool = 0;
  /** 가장 큰 공격을 한 뒤로 공격한 횟수. */
  private since = 0;
  /** 둘레를 도는 쪽과, 쪽을 바꿀 때까지 남은 시간. */
  private roamSide = 1;
  private roamLeft = 0;
  private readonly slipDir = new Vector3();
  /** 때리고 싶은데 상대가 옆으로 돌아 정면에 두지 못한 시간. */
  private foeLost = 0;
  private plates = 0;
  private lastMove: FoeMove | null = null;
  private readonly prevBase = new Vector3();
  private readonly prevTip = new Vector3();
  private readonly base = new Vector3();
  private readonly tip = new Vector3();
  private readonly dashDir = new Vector3(0, 0, 1);
  /** 회피를 시작한 자리. 여기를 때렸다면 제때 피한 것이다. */
  private readonly dashFrom = new Vector3();
  private readonly slide = new Vector3();
  private readonly foeSlide = new Vector3();

  constructor(
    readonly heroActor: Actor,
    private rival: { kind: FoeKind; actor: Actor },
    private readonly emit: (e: BattleEvent) => void,
    private readonly random: () => number = Math.random,
  ) {
    this.hero = { hp: HULL, max: HULL, mode: 'free', charge: 0, ready: false, combo: 0, hits: 0 };
    this.foe = { hp: 1, max: 1, mode: 'away', poise: 1, guard: 1, move: null, raged: false, reads: false };
    heroActor.onFoot = (e) => this.emit({ type: 'step', who: 'hero', ...e });
    this.face(rival);
    this.reset();
  }

  get kind(): FoeKind {
    return this.rival.kind;
  }

  get foeActor(): Actor {
    return this.rival.actor;
  }

  private get spec(): FoeSpec {
    return FOE[this.rival.kind];
  }

  /** 맞설 상대를 바꾼다. 다음 reset부터 싸운다. */
  face(rival: { kind: FoeKind; actor: Actor }): void {
    this.rival = rival;
    rival.actor.onFoot = (e) => this.emit({ type: 'step', who: 'foe', ...e });
    rival.actor.gait = this.spec.gait;
  }

  /** 단 부품과 상대의 세기를 정한다. 다음 reset부터 쓴다. */
  fit(tune: Tune, threat: Threat): void {
    this.tune = tune;
    this.threat = threat;
  }

  private has(trait: Trait): boolean {
    return this.tune.traits.has(trait);
  }

  reset(): void {
    this.hero.max = Math.round(HULL * this.tune.hull);
    this.foe.max = Math.round(this.spec.hull * this.threat.hull);
    const guard = this.spec.guard[0] * this.threat.guard;
    Object.assign(this.hero, { hp: this.hero.max, mode: 'free', charge: 0, ready: false, combo: 0, hits: 0 });
    Object.assign(this.foe, { hp: this.foe.max, mode: 'away', poise: guard, guard, move: null, raged: false, reads: false });
    this.heroActor.stop();
    this.foeActor.stop();
    Object.assign(this.heroActor.target, STAND);
    Object.assign(this.heroActor.pose, STAND);
    Object.assign(this.foeActor.target, this.spec.entry.pose);
    Object.assign(this.foeActor.pose, this.spec.entry.pose);
    this.heroActor.place(0, -14, 0);
    this.foeActor.place(0, 15, Math.PI);
    this.foeActor.position.y = 400;
    this.freeze = 0;
    this.slow = 1;
    this.slowLeft = 0;
    this.attack = null;
    this.late.length = 0;
    this.stood = this.ramming = false;
    this.spare = this.has('twice');
    this.wakeUntil = -9;
    this.foeAttack = null;
    this.plates = 0;
    this.locked = false;
    this.counter = 0;
    this.dashCool = 0;
    this.slashAt = this.dashAt = this.chargeAt = -9;
    this.holding = false;
    this.skidding = false;
    this.lastMove = null;
    this.foeLost = this.slipCool = this.since = this.roamLeft = 0;
    this.slide.set(0, 0, 0);
    this.foeSlide.set(0, 0, 0);
  }

  /** 적이 하늘에서 떨어진다. */
  engage(): void {
    this.foe.mode = 'drop';
    this.foeT = 0;
    this.foeActor.position.y = this.spec.entry.from;
    this.locked = true;
    this.emit({ type: 'engage' });
  }

  get distance(): number {
    const a = this.heroActor.position;
    const b = this.foeActor.position;
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  get foeAlive(): boolean {
    return this.foe.mode !== 'away' && this.foe.mode !== 'fall' && this.foe.mode !== 'gone';
  }

  /** 칼이 닿는 곳에 있는가. 떨어져 내리거나 높이 떠 있거나 흘려 피하는 동안에는 베이지 않는다. */
  private get foeInReach(): boolean {
    return this.foeAlive && this.foe.mode !== 'drop' && this.foe.mode !== 'slip' && !this.aloft;
  }

  /** 반격으로 모으지 않고 벨 수 있는 남은 시간. */
  get counterLeft(): number {
    return this.counter;
  }

  get flashing(): boolean {
    return this.hero.mode === 'attack' && this.strike === 'flash';
  }

  /** 칼이 베는 구간을 지나는 중인가. 치켜들거나 거두는 동안은 아니다. */
  get heroCuts(): boolean {
    return within(this.heroT, this.attack?.hit);
  }

  /** 적이 칼을 흘려 피하고 되받아치는 중인가. 이때는 헛친 칼도 거두고 피할 수 있다. */
  private get answered(): boolean {
    const { mode, move } = this.foe;
    return mode === 'slip' || (mode === 'attack' && move === this.spec.slip?.then);
  }

  get foeCuts(): boolean {
    return within(this.foeT, this.blow?.hit);
  }

  private get blow(): Blow | undefined {
    return this.foeAttack?.blows[this.blowAt];
  }

  /** 적이 뚫고 지나가는 공격을 하는 중인가. 카메라가 적을 따라 돌면 눈이 돈다. */
  get foePiercing(): boolean {
    return this.foeAttack?.blows.some((b) => b.through) === true && this.foeT < this.foeAttack.blows.at(-1)!.hit[1] + 0.5;
  }

  /** 지금 오는 타격. left는 닿기까지 남은 시간이고, 지나간 뒤에는 null이다. */
  get incoming(): { nth: number; left: number } | null {
    const { blow } = this;
    if (!blow || this.foe.mode !== 'attack' || this.foeHit || this.foeT > blow.hit[1]) return null;
    let at = blow.hit[0];
    if (blow.body) {
      const [t0, t1, reach] = blow.lunge;
      const from = Math.max(this.foeT, t0);
      at = Math.max(at, from + Math.max(this.distance - BUMP, 0) / (reach / (t1 - t0)));
    }
    return { nth: this.blowAt, left: at - this.foeT };
  }

  /** 적이 헛치고 굳어 있는 틈인가. */
  get foeOpen(): boolean {
    const last = this.foeAttack?.blows.at(-1);
    return this.foe.mode === 'attack' && last !== undefined && this.foeT > last.hit[0] + OPEN;
  }

  get heroAttackTime(): number {
    return this.hero.mode === 'attack' ? this.heroT : -1;
  }

  /**
   * 실제 시간 real초를 흘리고, 규칙이 나아간 시간을 돌려준다.
   * 멈춤과 느린 동작을 뺀 시간을 STEP보다 길지 않게 고루 나눠 걸어서, 느린 동작에서도 화면마다 조금씩 움직인다.
   * 걸음마다 after를 부르고, true면 남은 걸음을 버린다.
   */
  play(real: number, intent: Intent, after: (dt: number) => boolean): number {
    const span = this.advance(real, intent);
    const count = Math.ceil(span / STEP - 1e-6);
    let walked = 0;
    for (let i = 0; i < count; i++) {
      this.step(intent, span / count);
      walked += span / count;
      if (after(span / count)) break;
    }
    return walked;
  }

  private advance(real: number, intent: Intent): number {
    this.clock += real;
    if (intent.slash) this.slashAt = this.clock;
    if (intent.dash) this.dashAt = this.clock;
    if (intent.charge && !this.holding) this.chargeAt = this.clock;
    this.holding = intent.charge;
    if (this.slowLeft > 0) {
      this.slowLeft -= real;
      if (this.slowLeft <= 0) this.slow = 1;
    }
    let left = real;
    if (this.freeze > 0) {
      const used = Math.min(this.freeze, left);
      this.freeze -= used;
      left -= used;
    }
    return left * this.slow;
  }

  /** 게임을 멈출 때 부른다. 미리 누른 입력과 모으던 힘을 내려놓아, 이어 할 때 저절로 움직이지 않는다. */
  letGo(): void {
    this.slashAt = this.dashAt = this.chargeAt = -9;
    this.holding = false;
    if (this.hero.mode === 'coil') this.go('free');
  }

  stop(seconds: number): void {
    this.freeze = Math.max(this.freeze, seconds);
  }

  slowdown(scale: number, seconds: number): void {
    this.slow = scale;
    this.slowLeft = seconds;
  }

  private step(intent: Intent, dt: number): void {
    this.time += dt;
    this.heroActor.weaponPoint(BLADE.base, this.prevBase);
    this.heroActor.weaponPoint(BLADE.tip, this.prevTip);
    this.moveHero(dt, intent);
    this.moveFoe(dt);
    this.separate();
    this.heroActor.update(dt);
    this.foeActor.update(dt);
    this.heroActor.weaponPoint(BLADE.base, this.base);
    this.heroActor.weaponPoint(BLADE.tip, this.tip);
    this.heroBlade();
    this.foeMaul();
    this.lateCuts();
  }

  // ---- 여명 ----

  private toFoe(): number {
    const a = this.heroActor.position;
    const b = this.foeActor.position;
    return Math.atan2(b.x - a.x, b.z - a.z);
  }

  private wants(at: number): boolean {
    return this.clock - at < BUFFER;
  }

  private moveHero(dt: number, intent: Intent): void {
    const { hero, heroActor: a } = this;
    // 모아 베기는 카메라와 박자가 맞물려 있어 빨라지지 않는다
    a.pace = hero.mode === 'attack' && this.strike !== 'flash' ? this.tune.haste : 1;
    this.heroT += dt * a.pace;
    this.dashCool -= dt;
    this.counter = Math.max(0, this.counter - dt);
    const wish = new Vector3(intent.mx, 0, intent.mz);
    if (wish.lengthSq() > 1) wish.normalize();
    const moving = wish.lengthSq() > 0.02;
    this.slide.multiplyScalar(Math.exp(-5.5 * dt));

    const canDash = hero.mode === 'free' || hero.mode === 'coil' || (hero.mode === 'attack' && (this.strike === 'flash' ? this.heroT >= FLASH_SAFE : this.landed || this.heroT < 0.1 || this.answered));
    if (this.dashCool <= 0) this.spare = this.has('twice');
    const again = this.spare && (canDash || (hero.mode === 'dash' && this.heroT >= REDASH));
    if (this.wants(this.dashAt) && (this.dashCool <= 0 ? canDash : again)) {
      if (this.dashCool > 0) {
        this.spare = false;
        this.emit({ type: 'trait', trait: 'twice' });
      }
      this.dashAt = -9;
      this.wakeUntil = this.time + EXTRA.wakeFor;
      this.dashDir.copy(moving ? wish : new Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)).multiplyScalar(-1)).normalize();
      this.dashCool = COOL * this.tune.cool;
      this.dashFrom.copy(a.position);
      this.go('dash');
      this.emit({ type: 'dash', dir: this.dashDir.clone() });
    }

    // 간파한 틈에는 회피하던 몸을 끊고 곧바로 되받아친다
    if (this.counter > 0 && this.wants(this.chargeAt) && (hero.mode === 'free' || hero.mode === 'dash')) {
      this.begin('flash');
    } else if (hero.mode === 'free' || hero.mode === 'coil') {
      if (hero.mode === 'free' && this.wants(this.slashAt)) {
        this.slashAt = -9;
        this.begin(0);
      } else if (intent.charge && hero.mode === 'free') {
        this.go('coil');
        hero.charge = this.counter > 0 ? 1 : 0;
        hero.ready = false;
        this.emit({ type: 'charging' });
      } else if (hero.mode === 'coil') {
        hero.charge = Math.min(1, hero.charge + dt / (CHARGE * this.tune.charge));
        if (hero.charge >= 1 && !hero.ready) {
          hero.ready = true;
          this.emit({ type: 'charged' });
        }
        if (!intent.charge) {
          if (hero.ready) this.begin('flash');
          else this.go('free');
        }
      }
    }

    switch (hero.mode) {
      case 'free': {
        const boost = intent.boost && moving;
        const speed = Math.hypot(a.velocity.x, a.velocity.z);
        const skid = !boost && speed > (this.skidding ? (moving ? 19 : 9) : SKID_FROM);
        if (skid && !this.skidding) this.emit({ type: 'skid', speed });
        this.skidding = skid;
        this.steer(wish, boost ? 42 * this.tune.boost : 17, boost ? 5 : skid ? 4.6 : 8, dt);
        const face = this.locked && this.foeAlive ? this.toFoe() : moving ? Math.atan2(wish.x, wish.z) : a.yaw;
        this.turn(a, face, boost ? 5 : 7, dt);
        this.lean(boost);
        a.settle = boost ? 8 : skid ? 15 : 9;
        break;
      }
      case 'dash': {
        const k = this.heroT / DASH_TIME;
        const speed = lerp(96, 40, Math.min(k, 1) ** 0.6);
        a.velocity.set(this.dashDir.x * speed, 0, this.dashDir.z * speed);
        if (this.locked && this.foeAlive) this.turn(a, this.toFoe(), 12, dt);
        this.lean(true);
        a.settle = 22;
        if (k >= 1) this.go('free');
        break;
      }
      case 'coil': {
        this.steer(wish, 6, 7, dt);
        if (this.foeAlive) this.turn(a, this.toFoe(), 9, dt);
        Object.assign(a.target, COIL);
        a.settle = 13;
        break;
      }
      case 'attack':
        this.runAttack(dt, wish, moving);
        break;
      case 'reel':
        a.velocity.set(this.slide.x, 0, this.slide.z);
        if (this.heroT > REEL.duration - 0.18) this.go('free');
        break;
      case 'down':
        a.velocity.multiplyScalar(Math.exp(-6 * dt));
        break;
    }
    this.drift(a, dt);
  }

  private go(mode: HeroMode): void {
    this.hero.mode = mode;
    this.heroT = 0;
    this.skidding = false;
    this.attack = null;
    if (mode !== 'coil') {
      this.hero.charge = 0;
      this.hero.ready = false;
    }
    if (mode === 'free' || mode === 'dash' || mode === 'coil') this.heroActor.stop();
  }

  private begin(index: number | 'flash'): void {
    const attack = index === 'flash' ? FLASH : COMBO[index]!;
    this.startle();
    const v = this.heroActor.velocity;
    this.ramming = this.has('ram') && this.hero.mode === 'free' && Math.hypot(v.x, v.z) > EXTRA.ramFrom;
    this.go('attack');
    this.attack = attack;
    this.strike = attack.clip.name as Strike;
    this.hero.combo = index === 'flash' ? 0 : index;
    this.landed = false;
    this.swung = false;
    const [t0, t1, reach] = attack.lunge;
    // 멀면 더 파고들고, 가까우면 앞에서 멈춘다
    const gap = this.foeAlive ? this.distance - GAP - 0.6 : reach;
    this.lunge = index === 'flash' ? Math.max(reach, this.distance + 13) / (t1 - t0) : clamp(gap, 0, reach * 2.4) / (t1 - t0);
    this.heroActor.play(attack.clip);
    if (index === 'flash') {
      this.counter = 0;
      this.chargeAt = -9;
      this.emit({ type: 'release' });
    }
  }

  private runAttack(dt: number, wish: Vector3, moving: boolean): void {
    const attack = this.attack!;
    const a = this.heroActor;
    const t = this.heroT;
    const [t0, t1] = attack.lunge;
    if (t < t0 + 0.04 && this.foeAlive) this.turn(a, this.toFoe(), 20, dt);
    else if (t < t0 && moving) this.turn(a, Math.atan2(wish.x, wish.z), 14, dt);
    let speed = 0;
    if (t >= t0 && t < t1) {
      speed = this.lunge * a.pace;
      if (this.strike !== 'flash' && this.foeAlive && this.distance < GAP + 0.3) speed = 0;
    }
    if (speed > 0) a.velocity.set(Math.sin(a.yaw) * speed, 0, Math.cos(a.yaw) * speed);
    else a.velocity.multiplyScalar(Math.exp(-BRAKE * dt));
    if (!this.swung && t >= attack.hit[0] - (this.strike === 'flash' ? 0.03 : SWISH)) {
      this.swung = true;
      this.emit({ type: 'swing', who: 'hero', move: this.strike });
      if (this.strike === 'flash' && this.foeInReach) this.passThrough();
    }
    if (t >= attack.chain) {
      if (this.wants(this.slashAt)) {
        this.slashAt = -9;
        this.begin(this.strike === 'flash' ? 0 : (this.hero.combo + 1) % COMBO.length);
        return;
      }
      if (moving || t >= attack.clip.duration) this.go('free');
    }
  }

  /** 스쳐 지나간다. 벤 자리는 한 박자 뒤에 터진다. */
  private passThrough(): void {
    const at = this.foeActor.heart(new Vector3());
    const dir = new Vector3(Math.sin(this.heroActor.yaw), 0, Math.cos(this.heroActor.yaw));
    this.late.push({ at: this.time + 0.44, move: 'flash', scale: this.surge(), dir, normal: new Vector3(dir.z * 0.16, 1, -dir.x * 0.16).normalize() });
    // 달리는 거리에, 멈추면서 미끄러지는 거리(속도 / 줄어드는 비율)를 더한다
    const end = this.heroActor.position.clone().addScaledVector(dir, this.lunge * (this.attack!.lunge[1] - this.heroT + 1 / BRAKE)).setY(0);
    end.clampLength(0, ARENA);
    this.emit({ type: 'graze', at: at.clone(), dir: dir.clone(), end });
  }

  private lateCuts(): void {
    const due = this.late.filter((c) => this.time >= c.at);
    if (due.length === 0) return;
    this.late = this.late.filter((c) => this.time < c.at);
    for (const c of due) {
      if (!this.foeAlive) return;
      if (c.move === 'crash') this.emit({ type: 'trait', trait: 'echo' });
      this.damageFoe(c.move, this.foeActor.heart(new Vector3()), c.dir, c.normal, c.scale);
    }
  }

  private steer(wish: Vector3, speed: number, rate: number, dt: number): void {
    const v = this.heroActor.velocity;
    const k = follow(rate, dt);
    let x = wish.x * speed;
    let z = wish.z * speed;
    if (this.locked && this.foeAlive) {
      const to = this.toFoe();
      const across = x * Math.cos(to) - z * Math.sin(to);
      const most = ORBIT * this.distance;
      const over = across - clamp(across, -most, most);
      x -= Math.cos(to) * over;
      z += Math.sin(to) * over;
    }
    v.x = lerp(v.x, x + this.slide.x, k);
    v.z = lerp(v.z, z + this.slide.z, k);
  }

  private turn(a: Actor, yaw: number, rate: number, dt: number): void {
    a.yaw = wrapAngle(a.yaw + wrapAngle(yaw - a.yaw) * follow(rate, dt));
  }

  /** 움직이는 쪽으로 몸을 기울인다. */
  private lean(boost: boolean): void {
    const a = this.heroActor;
    const speed = Math.hypot(a.velocity.x, a.velocity.z);
    Object.assign(a.target, boost ? BOOST : this.skidding ? SKID : STAND);
    if (speed < 1.5) return;
    const c = Math.cos(a.yaw);
    const s = Math.sin(a.yaw);
    const fwd = (a.velocity.x * s + a.velocity.z * c) / speed;
    const side = (a.velocity.x * c - a.velocity.z * s) / speed;
    const t = a.target;
    if (boost) {
      t.hx = lerp(6, BOOST.hx, fwd * 0.5 + 0.5) - (fwd < 0 ? 16 : 0);
      t.hz = -side * 20;
      t.wz = -side * 7;
      t.nz = side * 16;
      t.lx += side * 1.4;
      t.rx += side * 1.4;
      t.lz *= fwd * 0.5 + 0.5;
      t.rz *= fwd * 0.5 + 0.5;
      return;
    }
    if (this.skidding) {
      // 가던 쪽으로 다리를 뻗고 몸은 반대로 눕힌다
      t.hx = lerp(18, -15, fwd * 0.5 + 0.5);
      t.hz = side * 17;
      t.wz = side * 6;
      t.nz = -side * 12;
      t.lx += side * 1.3;
      t.rx += side * 1.3;
      t.lz += fwd * 1.5;
      t.rz += fwd * 0.9;
      return;
    }
    const k = Math.min(speed / 14, 1);
    for (const key of Object.keys(RUN) as (keyof typeof RUN)[]) t[key] = lerp(STAND[key], RUN[key]!, k * Math.max(fwd, 0.25));
    t.hx = lerp(STAND.hx, 15 * fwd, k);
    t.hz = -side * 9 * k;
    t.nz = side * 7 * k;
  }

  private drift(a: Actor, dt: number): void {
    a.position.x += a.velocity.x * dt;
    a.position.z += a.velocity.z * dt;
    const r = Math.hypot(a.position.x, a.position.z);
    if (r > ARENA) {
      a.position.x *= ARENA / r;
      a.position.z *= ARENA / r;
    }
  }

  private separate(): void {
    if (this.foe.mode === 'away' || this.foe.mode === 'gone' || this.flashing || this.foeActor.position.y > 12 || this.aloft || this.blow?.through) return;
    const a = this.heroActor.position;
    const b = this.foeActor.position;
    const d = Math.max(this.distance, 0.01);
    const min = this.foe.mode === 'fall' ? GAP + 2.2 : this.hero.mode === 'dash' ? 4 : GAP - 0.4;
    if (d >= min) return;
    const k = (min - d) / d;
    a.x += (a.x - b.x) * k;
    a.z += (a.z - b.z) * k;
  }

  private heroBlade(): void {
    const attack = this.attack;
    if (!attack || this.strike === 'flash') return;
    const [t0, t1] = attack.hit;
    if (this.heroT < t0 || this.heroT > t1 + STEP) return;
    if (this.strike === 'crash' && this.tip.y < 0.8 && this.prevTip.y >= 0.8) this.emit({ type: 'plow', at: new Vector3(this.tip.x, 0, this.tip.z), power: attack.power * (this.has('quake') ? EXTRA.quake : 1) });
    if (this.landed || !this.foeInReach) return;
    const p = this.foeActor.position;
    const hit = nearest(this.base, this.tip, p.x, p.z, 1, 18);
    if (hit.gap > FOE_RADIUS + 0.6) return;
    this.landed = true;
    const dir = this.tip.clone().sub(this.prevTip).normalize();
    const out = new Vector3(this.heroActor.position.x - p.x, 0, this.heroActor.position.z - p.z).normalize();
    const at = new Vector3(p.x, clamp(hit.point.y, 4, 14), p.z).addScaledVector(out, FOE_RADIUS * 0.75);
    const along = this.tip.clone().sub(this.base).normalize();
    const normal = new Vector3().crossVectors(along, dir).normalize();
    this.damageFoe(this.strike, at, dir, normal, this.surge());
    if (this.strike === 'crash' && this.has('echo') && this.foeAlive) this.late.push({ at: this.time + EXTRA.echoDelay, move: 'crash', scale: EXTRA.echo, dir: dir.clone(), normal: new Vector3(-normal.x, normal.y, -normal.z) });
  }

  /** 돌입과 잔상이 이번 베기에 더하는 배수. 한 번 쓰면 사라진다. */
  private surge(): number {
    let k = 1;
    if (this.ramming) {
      this.ramming = false;
      k *= EXTRA.ram;
      this.emit({ type: 'trait', trait: 'ram' });
    }
    if (this.has('wake') && this.time < this.wakeUntil) {
      this.wakeUntil = -9;
      k *= EXTRA.wake;
      this.emit({ type: 'trait', trait: 'wake' });
    }
    return k;
  }

  private damageFoe(move: Strike, at: Vector3, dir: Vector3, normal: Vector3, scale: number): void {
    const { foe, foeActor: a } = this;
    const { tune } = this;
    const damage = Math.round(DAMAGE[move][0] * scale * (move === 'flash' ? tune.output : tune.attack) * (foe.mode === 'stagger' ? tune.punish : 1));
    // 여진은 땅을 찍은 베기에만 실린다. 겹날은 땅을 다시 찍지 않는다
    const poise = DAMAGE[move][1] * scale * tune.crush * (move === 'crash' && scale >= 1 && this.has('quake') ? EXTRA.quake : 1);
    const heavy = move === 'crash' || move === 'flash';
    const clean = move === 'flash';
    foe.hp = Math.max(0, foe.hp - damage);
    // 읽힌 칼로는 균형을 흔들지 못한다. 모아 베기는 읽어도 막지 못한다
    if (foe.mode !== 'stagger' && foe.mode !== 'ignite' && (clean || !foe.reads)) foe.poise -= poise;
    this.hero.hits++;
    const push = new Vector3(a.position.x - this.heroActor.position.x, 0, a.position.z - this.heroActor.position.z).normalize();
    if (move === 'flash') push.copy(dir);
    this.foeSlide.addScaledVector(push, heavy ? 26 : 9);
    // 벤 방향으로 몸이 돌아간다
    const c = Math.cos(a.yaw);
    const s = Math.sin(a.yaw);
    const lx = dir.x * c - dir.z * s;
    const k = heavy ? 1.9 : 1;
    a.rig.jolt((-150 - dir.y * 90) * k * (move === 'crash' ? -1.2 : 1), lx * 260 * k, -lx * 190 * k, heavy ? 9 : 2);
    const pause = { rise: 0.065, sweep: 0.08, crash: 0.135, flash: 0.2 }[move];
    this.stop(pause);
    // 멈췄다가 바로 풀리지 않고, 저항을 뚫고 나간다
    if (this.slowLeft < pause + BITE.seconds) this.slowdown(BITE.slow, pause + BITE.seconds);
    this.emit({ type: 'hit', move, at, dir, normal, power: DAMAGE[move][0] / 100, heavy });
    const { plates } = this.spec;
    while (this.plates < plates.length && foe.hp / foe.max < plates[this.plates]!.below) {
      const away = dir.clone().addScaledVector(push, 0.7).normalize();
      this.emit({ type: 'break', bones: plates[this.plates]!.bones, dir: away });
      this.emit({ type: 'spoil', order: this.plates, clean, at: at.clone(), dir: away.clone() });
      this.plates++;
    }
    if (foe.hp <= 0) {
      foe.mode = 'fall';
      this.foeT = 0;
      this.foeAttack = null;
      foe.move = null;
      a.play(this.spec.fall);
      this.slowdown(0.22, 0.9);
      this.emit({ type: 'fall', who: 'foe' });
      this.emit({ type: 'spoil', order: plates.length, clean, at: at.clone(), dir: push.clone() });
      return;
    }
    // 때리려는 적은 균형이 바닥나거나 모아 베기를 맞아야 끊긴다. 누르기만 해서는 맞는다
    if (foe.mode !== 'ignite' && (foe.poise <= 0 || (move === 'flash' && foe.mode === 'attack'))) {
      const [, growth, most] = this.spec.guard;
      foe.guard = Math.min(foe.guard + growth * this.threat.guard, most * this.threat.guard);
      foe.poise = foe.guard;
      foe.mode = 'stagger';
      foe.reads = false;
      this.foeT = 0;
      this.foeAttack = null;
      foe.move = null;
      a.play(this.spec.stagger);
      this.emit({ type: 'stagger' });
    }
  }

  // ---- 적 ----

  private get aloft(): boolean {
    return this.foeActor.pose.py > ALOFT;
  }

  private moveFoe(dt: number): void {
    const { foe, foeActor: a } = this;
    this.foeT += dt;
    this.slipCool -= dt;
    this.foeSlide.multiplyScalar(Math.exp(-5 * dt));
    const p = this.heroActor.position;
    const yaw = Math.atan2(p.x - a.position.x, p.z - a.position.z);
    switch (foe.mode) {
      case 'away':
      case 'gone':
        return;
      case 'drop': {
        const { quakes } = this.spec.entry;
        const speed = quakes ? 130 : Math.max(a.position.y * 2.3, 7);
        a.velocity.set(0, -speed, 0);
        a.position.y = Math.max(0, a.position.y - speed * dt);
        if (a.position.y > 0) return;
        a.velocity.set(0, 0, 0);
        if (quakes) {
          a.pose.air = 0;
          a.rig.jolt(260, 0, 0, 34);
          this.stop(0.09);
        }
        Object.assign(a.target, this.spec.stand);
        foe.mode = 'stalk';
        this.foeT = 0;
        this.foeCool = 1.5;
        this.emit({ type: 'land', at: a.position.clone(), quakes });
        return;
      }
      case 'stalk':
        this.stalk(dt, yaw);
        break;
      case 'slip': {
        const { seconds, speed, then } = this.spec.slip!;
        a.velocity.copy(this.slipDir).multiplyScalar(speed * (1 - 0.6 * Math.min(this.foeT / seconds, 1)));
        this.turn(a, yaw, 14, dt);
        this.hover(1);
        if (this.foeT >= seconds) this.assail(then);
        break;
      }
      case 'ignite':
        a.velocity.multiplyScalar(Math.exp(-6 * dt));
        if (this.foeT > this.spec.ignite!.clip.duration - 0.25) this.calm(0.2);
        break;
      case 'attack': {
        const attack = this.foeAttack!;
        const t = this.foeT;
        // 앞의 타격이 끝나야 다음 타격을 본다
        if (t > this.blow!.hit[1] + STEP * 2 && this.blowAt < attack.blows.length - 1) {
          this.blowAt++;
          this.foeHit = this.foeSlam = this.foeTold = this.foeSwung = this.foeSurged = false;
        }
        const blow = this.blow!;
        if (t >= blow.aim[0] && t < blow.aim[1]) this.turn(a, yaw, blow.turn ?? 5, dt);
        if (!this.foeTold && t >= blow.tell) {
          this.foeTold = true;
          this.emit({ type: 'tell', move: foe.move! });
        }
        if (!this.foeSwung && t >= blow.hit[0] - SWISH) {
          this.foeSwung = true;
          this.emit({ type: 'swing', who: 'foe', move: foe.move! });
        }
        const [t0, t1, reach] = blow.lunge;
        const top = reach / (t1 - t0);
        const lunging = t >= t0 && t < t1 && !(this.foeHit && blow.body);
        const speed = !lunging ? 0 : blow.stop === undefined ? top : clamp((this.distance - blow.stop) / Math.max(t1 - t, dt), 0, top);
        if (speed > 0) a.velocity.set(Math.sin(a.yaw) * speed, 0, Math.cos(a.yaw) * speed);
        else a.velocity.multiplyScalar(Math.exp(-this.spec.brake * dt));
        if (lunging && !this.foeSurged) {
          this.foeSurged = true;
          this.emit({ type: 'surge', dir: new Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)), speed });
        }
        const [least, most] = this.spec.rest;
        if (t >= attack.clip.duration - 0.25) this.calm((least + this.random() * (most - least)) / this.threat.tempo);
        break;
      }
      case 'stagger':
        a.velocity.multiplyScalar(Math.exp(-6 * dt));
        if (this.foeT > this.spec.stagger.duration - 0.2) this.calm(0.25);
        break;
      case 'fall':
        a.velocity.multiplyScalar(Math.exp(-6 * dt));
        if (this.foeT > 2.1) {
          foe.mode = 'gone';
          this.locked = false;
          this.slowdown(0.3, 0.7);
          this.stop(0.12);
          this.emit({ type: 'explode', at: a.heart(new Vector3()) });
          return;
        }
        break;
    }
    a.position.addScaledVector(this.foeSlide, dt);
    this.drift(a, dt);
  }

  /** 틈을 노리며 다가온다. */
  private stalk(dt: number, yaw: number): void {
    const a = this.foeActor;
    const { roam } = this.spec;
    const d = this.distance;
    // 쓰러뜨린 뒤에는 한 걸음 물러나 내려다본다
    const down = this.hero.mode === 'down';
    if (roam.how === 'march') {
      const near = d < 13;
      a.settle = 5;
      Object.assign(a.target, this.spec.stand, near ? {} : roam.pose);
      this.turn(a, yaw, 2.4, dt);
      const speed = down ? (d < 19 ? -8 : 0) : this.foeT < 0.8 || near ? 0 : 9;
      const k = follow(4, dt);
      a.velocity.x = lerp(a.velocity.x, Math.sin(a.yaw) * speed, k);
      a.velocity.z = lerp(a.velocity.z, Math.cos(a.yaw) * speed, k);
    } else {
      // 떠서 둘레를 돈다. 가끔 도는 쪽을 바꾼다
      this.roamLeft -= dt;
      if (this.roamLeft <= 0) {
        this.roamLeft = 1.2 + this.random() * 1.6;
        this.roamSide = this.random() < 0.5 ? -1 : 1;
      }
      this.turn(a, yaw, 6, dt);
      const ahead = clamp((d - (down ? 24 : roam.keep)) * 1.6, -14, 24);
      const across = down ? 0 : this.roamSide * roam.speed;
      const s = Math.sin(yaw);
      const c = Math.cos(yaw);
      const k = follow(3.2, dt);
      a.velocity.x = lerp(a.velocity.x, s * ahead + c * across, k);
      a.velocity.z = lerp(a.velocity.z, c * ahead - s * across, k);
      this.hover(0.35);
    }
    this.foeCool -= dt;
    const facing = Math.abs(wrapAngle(yaw - a.yaw)) < 0.5;
    this.foeLost = this.foeCool <= 0 && !facing ? this.foeLost + dt : 0;
    if (this.foeCool > 0 || down) return;
    const move = this.spec.choose({ distance: d, facing, lost: this.foeLost > 0.7, last: this.lastMove, raged: this.foe.raged, since: this.since, random: this.random });
    if (move) this.assail(move);
  }

  /** 떠서 움직이는 쪽으로 몸이 끌려간다. */
  private hover(boost: number): void {
    const a = this.foeActor;
    const c = Math.cos(a.yaw);
    const s = Math.sin(a.yaw);
    const side = clamp((a.velocity.x * c - a.velocity.z * s) / 40, -1, 1);
    const fwd = clamp((a.velocity.x * s + a.velocity.z * c) / 40, -1, 1);
    Object.assign(a.target, this.spec.stand);
    const t = a.target;
    a.settle = boost > 0.5 ? 16 : 6;
    t.bo = this.foe.raged ? Math.max(boost, 0.8) : boost;
    t.wo = this.foe.raged ? 1 : t.wo;
    t.py += Math.sin(this.time * 2.1) * 0.35;
    t.hx += fwd * 26;
    t.hz = -side * 34;
    t.nz += side * 14;
    t.lx += side * -1.6;
    t.rx += side * -1.6;
    t.lz -= fwd * 1.6;
    t.rz -= fwd * 1.6;
  }

  /** 여명이 칼을 휘두르려 하면 옆으로 흘러 피한다. 간파당한 틈에는 피하지 못한다. */
  private startle(): void {
    const { slip } = this.spec;
    const { foe, foeActor: a } = this;
    if (!slip || foe.mode !== 'stalk' || this.slipCool > 0 || this.counter > 0 || this.distance > slip.range) return;
    this.slipCool = slip.cool / this.threat.tempo;
    const to = this.toFoe();
    const side = this.random() < 0.5 ? -1 : 1;
    // 둘레를 따라 돌되 조금 물러난다
    this.slipDir.set(Math.cos(to) * side + Math.sin(to) * 0.25, 0, -Math.sin(to) * side + Math.cos(to) * 0.25).normalize();
    foe.mode = 'slip';
    this.foeT = 0;
    a.stop();
    this.emit({ type: 'slip', dir: this.slipDir.clone(), again: foe.reads });
    foe.reads = true;
  }

  private calm(wait: number): void {
    const { foe, foeActor: a } = this;
    const { ignite } = this.spec;
    foe.move = null;
    this.foeAttack = null;
    this.foeT = 0;
    this.foeCool = wait;
    a.stop();
    Object.assign(a.target, this.spec.stand);
    foe.mode = 'stalk';
    if (!ignite || foe.raged || foe.hp / foe.max >= ignite.below) return;
    foe.raged = true;
    foe.mode = 'ignite';
    // 힘을 풀자마자 가장 큰 공격부터 한다
    this.since = 99;
    a.play(ignite.clip);
    this.emit({ type: 'ignite' });
  }

  private assail(move: FoeMove): void {
    this.lastMove = move;
    this.since = move === 'storm' ? 0 : this.since + 1;
    this.foeLost = 0;
    this.foe.mode = 'attack';
    this.foe.move = move;
    this.foeAttack = this.spec.attacks[move]!;
    this.foeT = 0;
    this.blowAt = 0;
    this.foeHit = this.foeSlam = this.foeTold = this.foeSwung = this.foeSurged = false;
    this.foeActor.play(this.foeAttack.clip);
  }

  private foeMaul(): void {
    const { blow, foeActor: a } = this;
    if (!blow) return;
    const { weapon } = this.spec;
    const t = this.foeT;
    const head = a.weaponPoint(weapon.head, new Vector3());
    const slam = blow.slam && !this.foeSlam && t >= blow.slam.at ? blow.slam : null;
    if (slam) {
      this.foeSlam = true;
      this.stop(0.05);
      this.emit({ type: 'slam', at: new Vector3(head.x, 0, head.z), radius: slam.radius });
    }
    if (this.foeHit) return;
    const swinging = t >= blow.hit[0] && t <= blow.hit[1];
    const reaches = (p: Vector3): boolean => {
      if (slam && Math.hypot(p.x - head.x, p.z - head.z) < slam.radius) return true;
      if (!swinging) return false;
      if (blow.body) return Math.hypot(p.x - a.position.x, p.z - a.position.z) < BUMP;
      return nearest(a.weaponPoint(weapon.base, new Vector3()), a.weaponPoint(weapon.tip, new Vector3()), p.x, p.z, 0, 17).gap < HERO_RADIUS + weapon.reach;
    };
    if (this.hero.mode === 'dash' && this.heroT < DASH_GRACE) {
      if (reaches(this.dashFrom) || reaches(this.heroActor.position)) this.evade();
    } else if (this.hero.mode !== 'reel' && reaches(this.heroActor.position)) this.strikeHero(blow);
  }

  /** 맞기 직전에 피했다. 잠시 세상이 느려지고, 바로 벨 힘이 찬다. */
  private evade(): void {
    this.foeHit = true;
    this.counter = 2.2;
    this.foe.reads = false;
    this.slowdown(0.28, 0.75);
    this.emit({ type: 'evade' });
    if (!this.has('mend') || this.hero.hp >= this.hero.max) return;
    this.hero.hp = Math.min(this.hero.max, this.hero.hp + Math.round(this.hero.max * EXTRA.mend));
    this.emit({ type: 'trait', trait: 'mend' });
  }

  private strikeHero(blow: Blow): void {
    const { hero } = this;
    if (hero.mode === 'down') return;
    this.foeHit = true;
    if (this.flashing && this.heroT < FLASH_SAFE) return;
    const p = this.heroActor.position;
    const q = this.foeActor.position;
    const dir = new Vector3(p.x - q.x, 0, p.z - q.z).normalize();
    const damage = Math.max(1, Math.round((blow.damage * this.threat.damage) / this.tune.armor));
    const braced = damage >= hero.hp && !this.stood && this.has('stand');
    if (braced) this.stood = true;
    hero.hp = braced ? 1 : Math.max(0, hero.hp - damage);
    // 부동은 베는 동안만, 버팀쇠는 그 한 번만 제자리에 선다
    const firm = braced || (hero.hp > 0 && hero.mode === 'attack' && this.has('steady'));
    if (!firm) this.slide.copy(dir).multiplyScalar(blow.shove);
    this.stop(0.12);
    this.heroActor.rig.jolt(-260, 160, 120, 6);
    this.emit({ type: 'hurt', at: this.heroActor.heart(new Vector3()).addScaledVector(dir, -1.6), dir, damage });
    if (firm) this.emit({ type: 'trait', trait: braced ? 'stand' : 'steady' });
    if (hero.hp <= 0) {
      this.go('down');
      this.heroActor.velocity.copy(this.slide);
      this.heroActor.play(KNEEL);
      this.slowdown(0.3, 0.9);
      this.emit({ type: 'fall', who: 'hero' });
      return;
    }
    if (firm) return;
    this.go('reel');
    this.heroActor.play(REEL);
  }
}

/** 맞는 구간의 앞뒤로 조금 더 넓게 본다. */
function within(t: number, hit: readonly [number, number] | undefined): boolean {
  return hit !== undefined && t > hit[0] - 0.05 && t < hit[1] + 0.07;
}

/** 선분에서 세로 기둥(x, z, 높이 lo~hi)에 가장 가까운 점과 수평 거리. */
function nearest(a: Vector3, b: Vector3, x: number, z: number, lo: number, hi: number): { point: Vector3; gap: number } {
  const point = new Vector3();
  let gap = Infinity;
  const q = new Vector3();
  for (let i = 0; i <= 12; i++) {
    q.lerpVectors(a, b, i / 12);
    const dy = Math.max(lo - q.y, 0, q.y - hi);
    const d = Math.hypot(q.x - x, q.z - z) + dy;
    if (d < gap) {
      gap = d;
      point.copy(q);
    }
  }
  return { point, gap };
}
