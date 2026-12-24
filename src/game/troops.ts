// 임무 전장을 지키는 무인 기계들. 한 대는 약하고, 여럿이 다른 높이와 거리에서 쏜다.
import { Vector3 } from 'three';
import { clamp, follow, lerp, wrapAngle } from '../core/math';
import { LORE } from '../lore';
import type { BattleEvent } from './events';
import type { Prey } from './prey';
import type { Mark, Rounds, RoundSpec } from './rounds';
import type { Terrain } from './terrain';
import type { Threat } from './tune';

/** 화면의 이름은 drone이 떠도는 구체, walker가 두 발로 걷는 파수병, turret이 지붕 위의 신상 쇠뇌, bastion이 네 발로 걷는 문지기 거상이다. */
export const TROOPS = ['drone', 'walker', 'turret', 'bastion'] as const;
export type TroopKind = (typeof TROOPS)[number];

/** 한 번의 사격. 겨누는 동안 불빛으로 알리고 쏜다. */
interface Fire {
  round: RoundSpec;
  /** 알리고 나서 첫 발까지. */
  tell: number;
  count: number;
  gap: number;
  spread: number;
  /** 움직이는 상대를 앞질러 겨누는 정도(0~1). */
  lead: number;
  cool: readonly [number, number];
  range: readonly [number, number];
  /** 총구. 몸이 보는 쪽을 앞으로 한 자리들이고, 번갈아 쓴다. */
  from: readonly (readonly [number, number, number])[];
  /** 쏘아 올리는 방향. 없으면 겨눈 쪽으로 쏜다. */
  out?: readonly [number, number, number];
  /** 겨누는 줄을 그어 어디를 노리는지 보인다. */
  line?: true;
}

/** 발을 굴러 땅에 파동을 낸다. */
interface Stomp {
  tell: number;
  cool: readonly [number, number];
  /** 이 안에 상대가 낮게 있으면 구른다. */
  reach: number;
  speed: number;
  most: number;
  high: number;
  damage: number;
  impact: number;
}

/** 몸을 던져 스치고 지나가며 쏟아붓는다. 지나친 다음에는 낮게 늘어져 벨 틈을 준다. */
interface Swoop {
  tell: number;
  cool: readonly [number, number];
  range: readonly [number, number];
  speed: number;
  /** 여명을 이만큼(m) 지나치면 힘을 뺀다. 벽에 막혀도 seconds(초)가 지나면 그친다. */
  past: number;
  seconds: number;
  /** 지나친 뒤에 늘어져 있는 시간(초). */
  spent: number;
  fire: Fire;
}

export interface TroopSpec {
  name: string;
  /** 이름 옆에 적는 한마디. 이름이 화면에 뜨는 큰 것만 있다. */
  what?: string;
  hull: number;
  /** 버티는 균형. 없으면 무너지지 않고, 큰 충격에 잠깐 밀릴 뿐이다. */
  guard?: number;
  girth: number;
  lo: number;
  hi: number;
  /** 겨눠지는 높이. */
  heart: number;
  /** 몸을 두는 법. hover는 떠서 돌고, walk는 걸어서 거리를 지키고, stand는 움직이지 않는다. */
  move: { how: 'hover'; keep: number; speed: number; above: number } | { how: 'walk'; keep: number; speed: number } | { how: 'stand' };
  /** 몸과 포를 돌리는 빠르기(초당 라디안). */
  turn: number;
  /** 포를 이보다 더 숙이지 못한다. 없으면 거의 발밑까지 숙인다. */
  dip?: number;
  fires: readonly Fire[];
  stomp?: Stomp;
  swoop?: Swoop;
  /** 같은 종류가 동시에 겨눌 수 있는 수. 한꺼번에 쏘아 피할 틈이 없는 일을 막는다. */
  crew: number;
}

const DRONE_GUNS = [[-0.7, -0.75, 1.5], [0.7, -0.75, 1.5]] as const;

export const TROOP: Readonly<Record<TroopKind, TroopSpec>> = {
  drone: {
    ...LORE.troops.drone, hull: 34, girth: 2.3, lo: -1.7, hi: 1.9, heart: 0, turn: 5, crew: 3,
    move: { how: 'hover', keep: 36, speed: 25, above: 10 },
    fires: [{ round: { kind: 'slug', speed: 170, life: 0.7, damage: 0.9, impact: 2.6, girth: 0.4 }, tell: 0.4, count: 4, gap: 0.09, spread: 0.02, lead: 0.6, cool: [2.2, 4], range: [0, 85], from: DRONE_GUNS }],
    swoop: {
      tell: 0.6, cool: [7, 12], range: [20, 62], speed: 74, past: 2, seconds: 1.2, spent: 1.3,
      fire: { round: { kind: 'slug', speed: 190, life: 0.5, damage: 1.1, impact: 3.4, girth: 0.4 }, tell: 0, count: 7, gap: 0.08, spread: 0.03, lead: 0.35, cool: [0, 0], range: [0, 85], from: DRONE_GUNS },
    },
  },
  walker: {
    ...LORE.troops.walker, hull: 190, girth: 3, lo: 0, hi: 10.5, heart: 7, turn: 2.2, crew: 2,
    move: { how: 'walk', keep: 46, speed: 10 },
    fires: [
      { round: { kind: 'slug', speed: 185, life: 0.75, damage: 0.9, impact: 2.8, girth: 0.4 }, tell: 0.45, count: 8, gap: 0.085, spread: 0.018, lead: 0.7, cool: [2.6, 4.2], range: [0, 100], from: [[-2.5, 6.9, 2.6], [2.5, 6.9, 2.6]] },
      { round: { kind: 'shell', speed: 135, life: 1.4, damage: 8, impact: 24, girth: 0.9, blast: 5 }, tell: 0.75, count: 1, gap: 0, spread: 0, lead: 0.75, cool: [5, 8], range: [18, 130], from: [[0, 9.6, 3.4]] },
    ],
  },
  turret: {
    ...LORE.troops.turret, hull: 210, girth: 3.4, lo: 0, hi: 8, heart: 5, turn: 1.7, crew: 2,
    move: { how: 'stand' },
    fires: [{ round: { kind: 'bolt', speed: 420, life: 0.6, damage: 12, impact: 34, girth: 0.9 }, tell: 1.35, count: 1, gap: 0, spread: 0, lead: 0.55, cool: [2.6, 4], range: [0, 210], from: [[0, 5.4, 7]], line: true }],
  },
  bastion: {
    ...LORE.troops.bastion, hull: 4200, guard: 150, girth: 6.6, lo: 0, hi: 14, heart: 8.5, turn: 1.15, dip: -0.25, crew: 1,
    move: { how: 'walk', keep: 40, speed: 8 },
    fires: [
      { round: { kind: 'slug', speed: 195, life: 0.8, damage: 0.55, impact: 2.6, girth: 0.4 }, tell: 0.4, count: 18, gap: 0.06, spread: 0.022, lead: 0.7, cool: [3.4, 5], range: [0, 120], from: [[-4.4, 7.2, 4.6], [4.4, 7.2, 4.6]] },
      { round: { kind: 'missile', speed: 44, life: 4.4, damage: 5, impact: 10, girth: 0.7, blast: 2.6, home: { wait: 0.35, turn: 2, accel: 72, top: 82 } }, tell: 0.6, count: 8, gap: 0.09, spread: 0.24, lead: 0, cool: [6.5, 9], range: [16, 170], from: [[-2.6, 12.2, -2.4], [2.6, 12.2, -2.4], [-3.6, 12.2, -3.6], [3.6, 12.2, -3.6]], out: [0, 1, 0.12] },
      { round: { kind: 'shell', speed: 175, life: 1.5, damage: 11, impact: 44, girth: 1.1, blast: 7 }, tell: 1, count: 2, gap: 0.55, spread: 0, lead: 0.8, cool: [6, 8.5], range: [14, 180], from: [[0, 11.2, 9.4]], line: true },
    ],
    stomp: { tell: 0.8, cool: [4.5, 6.5], reach: 25, speed: 40, most: 58, high: 5.5, damage: 13, impact: 28 },
  },
};

/** nth번째 총구의 자리를 세계 좌표로. 몸은 yaw만큼 돌고, 포는 pitch만큼 든다. 정한 쪽으로만 솟는 관은 몸에 박혀 있어 포를 따라 들리지 않는다. */
const muzzle = (t: Troop, fire: Fire, nth: number, out: Vector3): Vector3 => {
  const { heart } = t.spec;
  const [x, y, z] = fire.from[nth % fire.from.length]!;
  const pitch = fire.out ? 0 : t.pitch;
  const c = Math.cos(pitch);
  const s = Math.sin(pitch);
  const up = y - heart;
  out.set(x, heart + up * c + z * s, z * c - up * s);
  const [cy, sy] = [Math.cos(t.yaw), Math.sin(t.yaw)];
  return out.set(t.at.x + out.x * cy + out.z * sy, t.at.y + out.y, t.at.z - out.x * sy + out.z * cy);
};

/** 굳어 있는 시간과, 균형이 돌아오기 시작할 때까지. */
const STUN = 3.6;
const RECOVER = { wait: 2.5, rate: 0.1 };
/** 부서지기 전에 큰 충격에 밀려 쏘지 못하는 시간. */
const FLINCH = 0.55;
/** 이보다 센 한 방에는 겨누던 것을 놓친다. */
const FLINCH_AT = 14;
/** 하늘에서 내려오거나 솟아 나오는 시간. 그동안은 쏘지 않는다. */
export const ARRIVE = 0.9;
/** 떠 있는 것을 벨 때 여명의 발에서 그것까지의 높이. */
const WAIST = 8;
const DOWN = new Vector3(0, -1, 0);
/** 신호가 끊긴 드론이 가라앉는 힘. */
const SAG = 60;
/** 드론이 오를 수 있는 끝. */
const CEILING = 50;

/** 내리꽂히는 것이 여명의 발보다 이만큼(m) 위를 스친다. 지나친 다음에도 이 높이에 늘어져 있어 칼이 닿는다. */
const SKIM = 5;
/** 여명의 몸에서 이만큼(m) 비켜 스친다. 곧장 가면 몸을 뚫고 지나간다. */
const GRAZE = 6;
/** 여명에게 이만큼(m) 다가갈 때까지 쏜다. 더 다가가면 몸을 돌려야 겨눌 수 있다. */
const PARTING = 10;
/** 동료와 이만큼(라디안) 넘게 벌어져 서면 더 벌리지 않는다. */
const PINCER = 1.9;

/** aim은 겨누는 중, burst는 쏘는 중, stomp는 발을 드는 중, swoop은 내리꽂히는 중, spent는 지나친 뒤 늘어진 것, stun은 균형을 잃고 굳은 것, cut은 신호가 끊겨 멈춘 것이다. */
type TroopMode = 'arrive' | 'roam' | 'aim' | 'burst' | 'stomp' | 'swoop' | 'spent' | 'stun' | 'cut' | 'gone';

/** 잡졸 한 대. */
export class Troop implements Prey {
  readonly who = 'troop';
  readonly at = new Vector3();
  readonly v = new Vector3();
  readonly girth: number;
  readonly lo: number;
  readonly hi: number;
  readonly heart: number;
  readonly max: number;
  hp: number;
  /** 버티는 균형과 가득 찼을 때의 값. 무너지지 않는 것은 0이다. */
  poise: number;
  readonly guard: number;
  yaw: number;
  /** 포를 든 각도. 위가 양수다. */
  pitch = 0;
  mode: TroopMode = 'arrive';
  /** 지금 상태가 된 뒤로 흐른 시간. */
  t = 0;
  /** 지금 쓰는 무기와 쏜 수. */
  arm = 0;
  shots = 0;
  /** 여태 쏜 수. 그림이 이것이 느는 것을 보고 포신을 되민다. */
  fired = 0;
  /** 걸은 거리. 다리를 옮기는 박자가 된다. */
  walked = 0;
  /** 맞은 순간의 달아오름(0~1). 그림이 쓴다. */
  heat = 0;
  /** 무기마다 다시 쏠 때까지. 마지막 칸은 발구르기나 내리꽂기다. */
  readonly cools: number[];
  /** 도는 쪽과, 쪽을 바꿀 때까지. */
  side: number;
  turnLeft = 0;
  /** 저마다 다른 박자. */
  readonly phase: number;
  /** 떠밀리는 힘과, 내리꽂히는 쪽, 내리꽂히면서 쏘는 곳과 스쳐 지나갈 곳. */
  readonly shove = new Vector3();
  readonly dive = new Vector3();
  readonly mark = new Vector3();
  readonly by = new Vector3();
  calmed = 0;

  constructor(readonly id: number, readonly kind: TroopKind, x: number, y: number, z: number, yaw: number, threat: Threat, random: () => number) {
    const { spec } = this;
    this.at.set(x, y, z);
    this.yaw = yaw;
    this.girth = spec.girth;
    this.lo = spec.lo;
    this.hi = spec.hi;
    this.heart = spec.heart;
    this.hp = this.max = Math.round(spec.hull * threat.hull);
    this.poise = this.guard = (spec.guard ?? 0) * threat.guard;
    this.side = random() < 0.5 ? -1 : 1;
    this.phase = random() * Math.PI * 2;
    // 나타나자마자 한꺼번에 쏘지 않게 처음 쏠 때를 흩어 둔다
    this.cools = [...spec.fires, ...(spec.stomp ? [spec.stomp] : []), ...(spec.swoop ? [spec.swoop] : [])].map((f) => f.cool[0] * (0.3 + random() * 0.9));
  }

  get spec(): TroopSpec {
    return TROOP[this.kind];
  }

  get gone(): boolean {
    return this.mode === 'gone';
  }

  get level(): number {
    return this.spec.move.how === 'hover' ? this.at.y - WAIST : this.at.y;
  }

  /** 내려오거나 솟아 나오는 동안에는 겨누지도 맞히지도 못한다. 그림이 아직 제자리에 없다. */
  get exposed(): boolean {
    return !this.gone && this.mode !== 'arrive';
  }

  get cuttable(): boolean {
    return this.exposed;
  }

  get stunned(): boolean {
    return this.mode === 'stun';
  }

  /** 힘이 빠져 늘어졌나. */
  get slack(): boolean {
    return this.mode === 'stun' || this.mode === 'cut';
  }

  get great(): boolean {
    return this.kind === 'bastion';
  }

  /** 겨누는 줄. 어디서 어느 쪽을 노리는지와 찬 정도(0~1). 긋지 않을 때는 null이다. */
  get laser(): { from: Vector3; dir: Vector3; full: number } | null {
    const fire = this.spec.fires[this.arm]!;
    if (!fire.line || (this.mode !== 'aim' && this.mode !== 'burst')) return null;
    const c = Math.cos(this.pitch);
    return { from: muzzle(this, fire, 0, new Vector3()), dir: new Vector3(Math.sin(this.yaw) * c, Math.sin(this.pitch), Math.cos(this.yaw) * c), full: this.mode === 'aim' ? clamp(this.t / fire.tell, 0, 1) : 1 };
  }

  core(out: Vector3): Vector3 {
    return out.copy(this.at).setY(this.at.y + this.heart);
  }

  go(mode: TroopMode): void {
    this.mode = mode;
    this.t = 0;
    this.shots = 0;
    this.dive.set(0, 0, 0);
  }
}

/** 잡졸이 맞은 상처. */
export interface Hurt {
  damage: number;
  impact: number;
  at: Vector3;
  dir: Vector3;
  /** 모아 베기로 냈나. */
  clean: boolean;
  /** 굳어 있을 때 더 아픈 배수. 단 부품이 정한다. */
  open: number;
}

/** 위험이 오를 때 빨라지고 아파지는 정도. 여럿이 함께 쏘므로 상대 한 대보다 완만하게 오른다. */
const HASTE = 0.3;
const HARM = 0.85;
/** 종류를 가리지 않고 동시에 겨눌 수 있는 수. */
const CREW = 3;
/** 굳어 있는 것은 무엇에 맞아도 이만큼 더 아프다. */
const DIRECT = 1.55;

/** 잡졸이 보는 세상. */
export interface Scene {
  readonly hero: { readonly at: Vector3; readonly v: Vector3; readonly down: boolean; trunk(out: Vector3): Vector3 };
  readonly terrain: Terrain;
  readonly rounds: Rounds;
  /** 여명이 맞을 몸. 유도탄이 이것을 쫓는다. */
  readonly target: Mark;
  readonly threat: Threat;
  readonly random: () => number;
  emit(e: BattleEvent): void;
}

/** 전장에 있는 잡졸 전부. */
export class Troops {
  readonly list: Troop[] = [];
  private nth = 0;
  /** 신호가 끊겼나. 새 부대가 나타나면 다시 이어진다. */
  private dead = false;
  private readonly a = new Vector3();
  private readonly b = new Vector3();

  constructor(private readonly scene: Scene) {}

  clear(): void {
    this.list.length = 0;
    this.dead = false;
  }

  /** 신호를 끊는다. 모두 그 자리에서 멈추고 더 쏘지 않는다. */
  silence(): void {
    this.dead = true;
    for (const t of this.list) if (!t.gone && t.mode !== 'arrive') t.go('cut');
  }

  /** 살아 있는 수. */
  left(kind?: TroopKind): number {
    return this.list.reduce((n, t) => n + (!t.gone && (!kind || t.kind === kind) ? 1 : 0), 0);
  }

  /** 한 대를 세운다. 땅을 딛는 것은 그 자리의 가장 높은 면에 선다. */
  deploy(kind: TroopKind, x: number, z: number, yaw: number, y?: number): Troop {
    const { scene } = this;
    const { move } = TROOP[kind];
    this.dead = false;
    const floor = scene.terrain.floor(x, z, 999, 0);
    const troop = new Troop(this.nth++, kind, x, y ?? (move.how === 'hover' ? floor + 16 : floor), z, yaw, scene.threat, scene.random);
    this.list.push(troop);
    scene.emit({ type: 'deploy', kind, at: troop.at.clone() });
    return troop;
  }

  /** 상처를 낸다. 부서졌으면 true. */
  wound(t: Troop, { damage, impact, at, dir, clean, open }: Hurt): boolean {
    if (t.gone) return false;
    t.hp = Math.max(0, t.hp - damage * (t.stunned ? DIRECT * open : 1));
    t.heat = 1;
    t.calmed = 0;
    if (t.hp <= 0) {
      t.v.addScaledVector(dir, 6);
      this.fall(t, dir, clean, true);
      return true;
    }
    if (t.guard > 0) {
      if (t.stunned) return false;
      t.poise -= impact;
      if (t.poise > 0) return false;
      t.poise = t.guard;
      t.go('stun');
      this.scene.emit({ type: 'topple', kind: t.kind, at: at.clone() });
      return false;
    }
    t.shove.addScaledVector(dir, clamp(impact * 0.5, 0, 18));
    if (impact >= FLINCH_AT && (t.mode === 'aim' || t.mode === 'burst' || t.mode === 'swoop')) {
      // 쏘려던 것을 놓치고 조금 뒤에 다시 겨눈다
      t.cools[t.mode === 'swoop' ? t.spec.fires.length : t.arm] = FLINCH + this.scene.random() * 0.8;
      t.go('roam');
    }
    return false;
  }

  /** 신호가 끊긴 것이 그 자리에 주저앉아 부서진다. 여명이 부순 것으로 치지 않는다. */
  crumble(t: Troop): void {
    if (!t.gone) this.fall(t, DOWN, false, false);
  }

  private fall(t: Troop, dir: Vector3, clean: boolean, own: boolean): void {
    t.hp = 0;
    t.go('gone');
    this.scene.emit({ type: 'wreck', kind: t.kind, id: t.id, at: t.core(new Vector3()), dir: dir.clone(), clean, own });
  }

  step(dt: number): void {
    for (const t of this.list) {
      if (t.gone) continue;
      t.t += dt;
      t.heat *= Math.exp(-7 * dt);
      t.shove.multiplyScalar(Math.exp(-4.5 * dt));
      t.calmed += dt;
      if (t.guard > 0 && !t.stunned && t.calmed > RECOVER.wait) t.poise = Math.min(t.guard, t.poise + t.guard * RECOVER.rate * dt);
      this.move(t, dt);
      this.act(t, dt);
    }
    this.spread(dt);
    // 부서진 것은 목록에서 바로 뺀다. 쫓던 유도탄은 gone을 보고 스스로 놓는다
    if (this.list.some((t) => t.gone)) this.list.splice(0, this.list.length, ...this.list.filter((t) => !t.gone));
  }

  /** 상대까지의 수평 거리. */
  private far(t: Troop): number {
    const { at } = this.scene.hero;
    return Math.hypot(at.x - t.at.x, at.z - t.at.z);
  }

  // ---- 몸 ----

  private move(t: Troop, dt: number): void {
    const { hero, terrain, random } = this.scene;
    const { move } = t.spec;
    const was = this.a.copy(t.at);
    if (t.slack) {
      t.v.multiplyScalar(Math.exp(-6 * dt));
      if (move.how === 'hover') t.v.y -= SAG * dt;
    }
    else if (t.mode === 'swoop' || t.mode === 'spent') this.plunge(t, dt);
    else if (move.how === 'hover') {
      t.turnLeft -= dt;
      if (t.turnLeft <= 0) {
        t.turnLeft = 1.4 + random() * 2.2;
        t.side = this.flank(t);
      }
      const to = Math.atan2(hero.at.x - t.at.x, hero.at.z - t.at.z);
      const ahead = clamp((this.far(t) - move.keep) * 1.2, -move.speed, move.speed * 1.5);
      // 겨누는 동안에는 느려진다. 그때가 떨어뜨릴 때다
      const pace = t.mode === 'aim' || t.mode === 'burst' ? 0.3 : 1;
      const across = t.side * move.speed * pace;
      const k = follow(2.4, dt);
      t.v.x = lerp(t.v.x, Math.sin(to) * ahead * pace + Math.cos(to) * across, k);
      t.v.z = lerp(t.v.z, Math.cos(to) * ahead * pace - Math.sin(to) * across, k);
      const floor = terrain.floor(t.at.x, t.at.z, 999, t.girth * 2);
      const want = clamp(Math.max(hero.at.y + move.above + Math.sin(t.t * 0.9 + t.phase) * 3.5, floor + 7), 7, CEILING);
      t.v.y = lerp(t.v.y, clamp((want - t.at.y) * 2, -14, 18), follow(4, dt));
    } else if (move.how === 'walk') {
      const far = this.far(t);
      const pace = t.mode === 'roam' ? 1 : t.mode === 'burst' ? 0.35 : 0;
      const sees = this.sees(t);
      const way = terrain.detour(t.at, hero.at, t.girth, this.b).sub(t.at).setY(0);
      const near = way.lengthSq();
      if (near > 1) way.multiplyScalar(1 / Math.sqrt(near));
      // 보이면 거리를 지키고, 보이지 않으면 볼 수 있는 곳까지 나아간다
      const ahead = sees ? clamp((far - move.keep) / 12, -0.7, 1) : 1;
      t.turnLeft -= dt;
      if (t.turnLeft <= 0) {
        t.turnLeft = 2 + random() * 3;
        t.side = this.flank(t);
      }
      const across = sees ? t.side * (1 - Math.abs(ahead)) * 0.6 : 0;
      const k = follow(2.6, dt);
      t.v.x = lerp(t.v.x, (way.x * ahead + way.z * across) * move.speed * pace, k);
      t.v.z = lerp(t.v.z, (way.z * ahead - way.x * across) * move.speed * pace, k);
      t.v.y = 0;
    } else t.v.set(0, 0, 0);
    if (move.how === 'stand') return;
    t.at.addScaledVector(t.v, dt).addScaledVector(t.shove, dt);
    if (move.how === 'hover') t.at.y = Math.max(t.at.y, terrain.floor(t.at.x, t.at.z, t.at.y, t.girth) + 2.5);
    else {
      t.at.y = was.y;
      const [x, z] = [t.at.x, t.at.z];
      // 딛고 선 면의 끝에서 멈춘다
      if (terrain.floor(x, z, was.y, 0) < was.y - 0.5) t.at.copy(was);
    }
    terrain.push(t.at, was, t.girth, move.how === 'hover' ? t.hi : t.hi - 1);
    terrain.hold(t.at);
    t.walked += Math.hypot(t.at.x - was.x, t.at.z - was.z);
  }

  /** 도는 쪽. 여명을 사이에 두고 가장 가까운 동료와 벌어지는 쪽으로 돌고, 넉넉히 벌어졌으면 그 동료와 같은 쪽으로 돌아 벌어진 채로 있는다. 혼자면 아무 쪽이나 돈다. */
  private flank(t: Troop): number {
    const { hero, random } = this.scene;
    const round = (o: Troop): number => Math.atan2(o.at.x - hero.at.x, o.at.z - hero.at.z);
    const mine = round(t);
    const [next] = this.list.filter((o) => o !== t && !o.gone && !o.slack).map((o) => ({ o, off: wrapAngle(mine - round(o)) })).sort((a, b) => Math.abs(a.off) - Math.abs(b.off));
    if (!next) return random() < 0.5 ? -1 : 1;
    if (Math.abs(next.off) > PINCER) return next.o.side;
    return next.off > 0 ? -1 : 1;
  }

  /** 내리꽂히는 것의 몸. 치솟아 겨누고, 여명의 곁을 스쳐 지나간 다음, 낮게 늘어진다. */
  private plunge(t: Troop, dt: number): void {
    const { hero } = this.scene;
    const { tell, speed } = t.spec.swoop!;
    if (t.mode === 'spent') {
      const k = follow(8, dt);
      t.v.x = lerp(t.v.x, 0, k);
      t.v.z = lerp(t.v.z, 0, k);
      t.v.y = lerp(t.v.y, clamp((hero.at.y + SKIM - t.at.y) * 3, -14, 14), k);
    } else if (t.t < tell) {
      const k = follow(6, dt);
      t.v.set(lerp(t.v.x, 0, k), lerp(t.v.y, 7, k), lerp(t.v.z, 0, k));
    } else t.v.copy(t.dive).multiplyScalar(speed);
  }

  /** to에 선 여명의 어느 곁을 스칠지 정한다. 돌던 쪽이 벽이나 구역의 끝에 막혔으면 반대쪽으로 간다. */
  private skirt(t: Troop, to: Vector3): void {
    const { terrain } = this.scene;
    const way = this.b.copy(to).sub(t.at).setY(0).normalize();
    const { x, z } = way;
    const aside = (side: number): boolean => {
      t.by.set(to.x + z * side * GRAZE, to.y + SKIM, to.z - x * side * GRAZE);
      return terrain.clear(t.at, t.by, t.girth) && !terrain.hold(way.copy(t.by));
    };
    if (!aside(t.side) && !aside(-t.side)) aside(t.side);
  }

  /** 서로 겹치지 않게 벌린다. */
  private spread(dt: number): void {
    const { list } = this;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [p, q] = [list[i]!, list[j]!];
        if (p.gone || q.gone || Math.abs(p.at.y - q.at.y) > 8) continue;
        const x = p.at.x - q.at.x;
        const z = p.at.z - q.at.z;
        const d = Math.hypot(x, z) || 0.01;
        const room = (p.girth + q.girth) * 1.5;
        if (d >= room) continue;
        const by = Math.min(room - d, 6 * dt) / d;
        for (const [t, k] of [[p, 0.5], [q, -0.5]] as const) {
          if (t.spec.move.how === 'stand') continue;
          t.at.x += x * by * k;
          t.at.z += z * by * k;
        }
      }
    }
  }

  // ---- 사격 ----

  /** 상대가 가려지지 않고 보이나. */
  private sees(t: Troop): boolean {
    const { hero, terrain } = this.scene;
    return terrain.clear(t.core(new Vector3()), hero.trunk(new Vector3()));
  }

  /** 상대가 갈 자리를 겨눈 방향. */
  private bearing(t: Troop, fire: Fire): { yaw: number; pitch: number } {
    const { hero } = this.scene;
    const from = t.core(this.a);
    const to = hero.trunk(this.b);
    const away = to.distanceTo(from);
    to.addScaledVector(hero.v, (away / fire.round.speed) * fire.lead).sub(from);
    return { yaw: Math.atan2(to.x, to.z), pitch: Math.atan2(to.y, Math.hypot(to.x, to.z)) };
  }

  private act(t: Troop, dt: number): void {
    const { scene } = this;
    const { fires, stomp, turn } = t.spec;
    for (let i = 0; i < t.cools.length; i++) t.cools[i]! -= dt * (1 + (scene.threat.tempo - 1) * HASTE);
    switch (t.mode) {
      case 'arrive':
        this.face(t, fires[0]!, turn, dt);
        if (t.t >= ARRIVE) t.go(this.dead ? 'cut' : 'roam');
        return;
      case 'roam': {
        const off = this.face(t, fires[0]!, turn, dt);
        if (scene.hero.down) return;
        const far = this.far(t);
        if (stomp && t.cools[fires.length]! <= 0 && far < stomp.reach && scene.hero.at.y - t.at.y < 8) {
          t.go('stomp');
          scene.emit({ type: 'warn', kind: t.kind, at: t.core(new Vector3()), heavy: true, rears: true });
          return;
        }
        if (off > 0.35 || !this.turnOf(t)) return;
        const { swoop } = t.spec;
        if (swoop && t.cools[fires.length]! <= 0 && far > swoop.range[0] && far < swoop.range[1] && t.at.y > scene.hero.at.y + SKIM && !this.list.some((o) => o.mode === 'swoop') && this.sees(t)) {
          t.go('swoop');
          scene.emit({ type: 'warn', kind: t.kind, at: t.core(new Vector3()), heavy: true });
          return;
        }
        const ready = fires.findIndex((f, i) => t.cools[i]! <= 0 && far >= f.range[0] && far <= f.range[1]);
        if (ready < 0 || !this.sees(t)) return;
        t.arm = ready;
        t.go('aim');
        scene.emit({ type: 'warn', kind: t.kind, at: muzzle(t, fires[ready]!, 0, new Vector3()), heavy: fires[ready]!.round.damage > 10 });
        return;
      }
      case 'aim': {
        const fire = fires[t.arm]!;
        // 쏘기 직전에는 겨눈 곳을 바꾸지 않는다. 그때 움직이면 피한다
        if (t.t < fire.tell - (fire.line ? 0.22 : 0.05)) this.face(t, fire, turn * 1.6, dt);
        // 벽 뒤로 숨으면 겨누던 것을 거둔다
        if (scene.hero.down || (!fire.out && !this.sees(t))) {
          t.cools[t.arm] = 0.7 + scene.random() * 0.6;
          t.go('roam');
        } else if (t.t >= fire.tell) t.go('burst');
        return;
      }
      case 'burst': {
        const fire = fires[t.arm]!;
        if (fire.count > 2) this.face(t, fire, turn * 0.8, dt);
        else if (fire.count > 1) this.face(t, fire, turn * 1.4, dt);
        for (; t.shots < fire.count && t.t >= t.shots * fire.gap; t.shots++) this.shoot(t, fire, t.shots);
        if (t.shots < fire.count) return;
        t.cools[t.arm] = fire.cool[0] + scene.random() * (fire.cool[1] - fire.cool[0]);
        t.go('roam');
        return;
      }
      case 'stomp': {
        if (t.t < stomp!.tell) return;
        const at = t.at.clone();
        scene.rounds.ring(at, stomp!.speed, stomp!.most, stomp!.high, stomp!.damage * scene.threat.damage ** HARM, stomp!.impact);
        scene.emit({ type: 'ring', at, who: 'troop' });
        t.cools[fires.length] = stomp!.cool[0] + scene.random() * (stomp!.cool[1] - stomp!.cool[0]);
        t.go('roam');
        return;
      }
      case 'swoop': {
        const { tell, past, seconds, fire, cool, speed } = t.spec.swoop!;
        if (t.t < tell) {
          this.face(t, fire, turn * 1.6, dt);
          return;
        }
        if (t.dive.lengthSq() === 0) {
          // 꽂히기 시작하면 갈 곳도 쏘는 곳도 바꾸지 않는다. 그때 옆으로 비키면 빗나간다
          const { hero } = scene;
          const lead = (this.far(t) / speed) * fire.lead;
          const run = new Vector3(hero.v.x, 0, hero.v.z).multiplyScalar(lead);
          hero.trunk(t.mark).add(run);
          this.skirt(t, this.a.copy(hero.at).add(run));
          t.dive.copy(t.by).sub(t.at).normalize();
          scene.emit({ type: 'swoop', at: t.core(new Vector3()), dir: t.dive.clone() });
        }
        const left = this.a.copy(t.mark).sub(t.core(this.b));
        const ahead = left.x * t.dive.x + left.z * t.dive.z;
        if (ahead > PARTING) {
          // 건물에 밀려도 스칠 곳으로 간다
          t.dive.copy(t.by).sub(t.at).normalize();
          t.yaw = Math.atan2(left.x, left.z);
          t.pitch = Math.atan2(left.y, Math.hypot(left.x, left.z));
          for (; t.shots < fire.count && t.t - tell >= t.shots * fire.gap; t.shots++) this.shoot(t, fire, t.shots);
        }
        if (t.at.y <= scene.hero.at.y + SKIM) t.dive.setY(0).normalize();
        if (ahead > -past && t.t < tell + seconds) return;
        t.cools[fires.length] = cool[0] + scene.random() * (cool[1] - cool[0]);
        t.go('spent');
        return;
      }
      case 'spent':
        if (t.t >= t.spec.swoop!.spent) t.go('roam');
        return;
      case 'stun':
        if (t.t >= STUN) t.go('roam');
        return;
      case 'cut':
      case 'gone':
        return;
    }
  }

  /** 쏠 차례인가. 같은 종류끼리, 또 모두 합쳐서 동시에 겨눌 수 있는 수가 정해져 있다. 큰 것은 언제나 쏜다. */
  private turnOf(t: Troop): boolean {
    let kin = 0;
    let all = 0;
    for (const o of this.list) {
      if (o.great || (o.mode !== 'aim' && o.mode !== 'burst' && o.mode !== 'swoop')) continue;
      all++;
      if (o.kind === t.kind) kin++;
    }
    return t.great || (kin < t.spec.crew && all < CREW);
  }

  /** 몸과 포를 상대 쪽으로 돌린다. 남은 각도를 돌려준다. */
  private face(t: Troop, fire: Fire, rate: number, dt: number): number {
    const want = this.bearing(t, fire);
    const off = wrapAngle(want.yaw - t.yaw);
    t.yaw = wrapAngle(t.yaw + clamp(off, -rate * dt, rate * dt));
    t.pitch += clamp(clamp(want.pitch, t.spec.dip ?? -0.9, 1.1) - t.pitch, -rate * dt, rate * dt);
    return Math.abs(off);
  }

  private shoot(t: Troop, fire: Fire, nth: number): void {
    t.fired++;
    const { rounds, threat, random, target } = this.scene;
    const at = muzzle(t, fire, nth, new Vector3());
    const dir = new Vector3();
    if (fire.out) {
      const [x, y, z] = fire.out;
      dir.set(x * Math.cos(t.yaw) + z * Math.sin(t.yaw), y, -x * Math.sin(t.yaw) + z * Math.cos(t.yaw));
    } else {
      const c = Math.cos(t.pitch);
      dir.set(Math.sin(t.yaw) * c, Math.sin(t.pitch), Math.cos(t.yaw) * c);
    }
    const r = (): number => (random() + random() - 1) * fire.spread * 1.4;
    dir.set(dir.x + r(), dir.y + r(), dir.z + r()).normalize();
    rounds.launch('troop', fire.round, t.core(new Vector3()), at, dir, threat.damage ** HARM, 1, fire.round.home ? target : null);
    this.scene.emit({ type: 'shot', who: 'troop', kind: fire.round.kind, at, dir, nth });
    if (fire.round.home && nth === 0) this.scene.emit({ type: 'locked' });
  }
}
