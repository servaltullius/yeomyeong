import { Vector3 } from 'three';
import { clamp, DEG, follow, lerp, smooth, wrapAngle } from '../core/math';
import type { Actor } from '../mech/actor';
import { BLADE } from '../mech/hero';
import { AIR, ASSAULT, BOOST, BRACE, COIL, COMBO, FLASH, KICK, KNEEL, REEL, RISE, RUN, SHAKEN, SINK, SKID, SPOOL, type Attack } from '../mech/motions';
import { LOB, SCRAP, type Blow, type FoeAttack, type FoeMove, type Muzzle, type Volley } from '../mech/foeMotions';
import { CANNON, GUN_MUZZLE, podCell } from '../mech/mounts';
import { STAND, type Pose } from '../mech/pose';
import type { Slot, TearSlot } from '../parts/catalog';
import { issued, outfit, shattered, tune as tuned, type Outfit, type Part } from '../parts/part';
import { plain, type Rigging } from '../parts/rigging';
import { Aim } from './aim';
import { Drops, GRAFT, type Drop } from './drops';
import { CARRIES, EDGES, LEGS, Rack } from './arms';
import type { BattleEvent, Intent, Mount, Strike } from './events';
import { ALOFT, FOE, HURL_FROM, type FoeSpec, type Roam, type SideArm } from './foes';
import type { Prey } from './prey';
import { COST, FADE, RETURN } from './relics';
import { Rounds, SLIM as SKIM, type Inbound, type Mark, type Round, type RoundReport, type RoundSpec } from './rounds';
import { facing, SEAM } from './seams';
import { EASE, open, Terrain } from './terrain';
import { ENERGY, Energy, FLIGHT } from './thrust';
import { Troop, Troops } from './troops';
import { FIRST, PLAIN, type FoeKind, type Threat, type Trait, type Tune } from './tune';

export type { BattleEvent, Intent, Strike, Who } from './events';
export { IDLE } from './events';

/** 한 걸음의 가장 긴 시간. 칼이 1초에 200m 넘게 움직여서 잘게 나눈다. */
const STEP = 1 / 120;
/** 결투가 벌어지는 신의 광장의 반지름. */
export const ARENA = 100;
const DUEL = new Terrain(open(ARENA));
/** 땅과 하늘에서 달리는 빠르기. 이보다 느리면 걷는 모습이다. */
const RIDE = 40;
const WING = 44;
const WALKING = 17;
/** 파고든 뒤 멈춰 서는 세기. */
const BRAKE = 16;
/** 이보다 빠르게 달리다 힘을 빼면 발로 땅을 긁으며 멈춘다. */
const SKID_FROM = 24;
/** 적의 둘레를 도는 가장 빠른 각속도(초당 라디안). 코앞에서 전속력으로 돌면 눈이 돌고, 적이 절대 따라잡지 못한다. */
const ORBIT = 2.1;
/** 작은 것의 둘레에서는 이 거리에 있는 것처럼 돈다. 코앞의 드론이 발을 묶지 않는다. */
const ORBIT_LEAST = 24;
/** 멈춤이 풀린 뒤 칼이 장갑을 뚫고 나가는 동안의 빠르기와 시간. */
const BITE = { slow: 0.3, seconds: 0.075 };
/** 모아 베기가 준비되는 시간. */
const CHARGE = 0.7;
/** 칼을 누른 채 이만큼 지나면 모으기로 넘어간다. 칼을 치켜드는 동안이라 이어진 동작으로 보인다. */
const HOLD = 0.13;
/** 누른 지 이보다 오래됐으면 모으기로 넘어가지 않는다. 앞의 칼을 아직 쥐고 있는 것이다. */
const HOLD_LATEST = 0.6;
/** 다 쓴 칼이 식는 시간. 균형이 무너진 적은 식기를 기다리지 않고 벤다. */
const REST = { crash: 1.5, flash: 2.3 };

export const HERO_RADIUS = 2.3;
export const FOE_RADIUS = 3.6;
/** 넘어갈 것을 찾을 때의 굵기. 몸의 굵기대로 보면 맞닿은 벽이 빠진다. */
const SLIM = FOE_RADIUS * 0.9;
/** 몸으로 들이받을 때 닿는 거리. */
const BUMP = FOE_RADIUS + HERO_RADIUS + 1.8;
/** 몸과 몸 사이의 거리. 상대의 굵기에 더한다. */
const REACH = 3.6;
const GAP = FOE_RADIUS + REACH;
/** 몸의 키. 높이가 이만큼 어긋나면 서로 닿지 않는다. */
const TALL = 14;
/** 하늘로 넘긴 황동의 길을 이만큼으로 나누어 벽에 걸리는지 본다. */
const LOB_LOOKS = 14;
/** 넘긴 황동은 여명의 자리에 떨어질 때보다 이만큼(초) 더 날아간다. 여명이 비켰으면 바닥에 떨어진다. */
const LOB_LINGER = 0.6;
/** 넘겨 던질 자리를 잡을 때 벽에서 더 떨어지는 거리(m). */
const LOB_SPARE = 3;
/** 뛰어올랐다 내리꽂히는 길. 전체 시간의 peak까지 솟고 나머지에 떨어진다. rise와 fall이 클수록 처음 솟을 때와 마지막에 떨어질 때 빠르다. */
const ARC = { peak: 0.72, rise: 2.4, fall: 1.7 };
/** 지금 자리에서 지붕 위의 여명을 맞힐 수 없으면 찾아보는 자리. 제 둘레를 가까운 것부터 rings(m)만큼 떨어져 ways갈래로 본다. every(초)마다 한 번까지만 찾고, 여명이 moved(m) 넘게 움직였으면 다시 찾는다. step은 더 다가가도 맞힐 수 있는지 미리 보는 거리(m), 여명이 moved 안에서 lull(초) 넘게 머물면 far(m)부터 자리를 잡고, 둘 사이가 구역 밖을 지나면 apart(m)부터 잡는다. 넘긴 것은 2초 넘게 날아가서 달리는 여명에게는 잘 닿지 않으므로, 그때는 RIDE_FROM 안까지 다가간 다음에 잡는다. */
const BERTH = { rings: [7, 14, 22, 32, 44], ways: 16, every: 0.6, moved: 6, reached: 1.5, step: 6, far: 60, apart: 80, lull: 1.5 };
/** 딛고 선 지붕이 여명보다 high만큼(m) 높으면, 덤비기 전에 여명의 곁에 먼저 내려앉는다. near는 내려앉을 자리를 찾아보는 거리를 가까운 것부터 적은 것, ways는 살펴보는 방향의 수, eye는 막혔는지 보는 높이다. patience(초)가 지나도 내려앉지 못하면 그냥 덤빈다. */
const PERCH = { high: 9, near: [10, 18, 26], ways: 12, eye: 2, patience: 3 };
/** 벽과 천장에 닿는 키. */
const BODY = 16;
/** 한 번에 이만큼씩 나아가며 벽을 본다. 스쳐 지나가는 빠르기로도 벽을 뚫지 못한다. */
const STRIDE = 1;
/** 이보다 빠르게 부딪히면 소리가 난다. */
const CLASH = 22;
/** 붙잡지 않은 표적은 이 안에 있거나 쏘는 동안에만 몸을 돌려 바라본다. */
const HEED = 62;
/** 유도탄을 나눠 보내는 표적의 수. */
const SPLIT = 4;
/** 파고들기 시작한 뒤에도 이만큼은 적 쪽으로 몸을 튼다(초). */
const AIMING = 0.04;
/** 모아 베기가 지나가는 길에서 이만큼 떨어진 것까지 벤다. */
const SWATH = 5;
/** 천장 아래 이만큼부터는 무엇으로 솟든 느려진다. */
const HUSH = 10;
/** 겨눌 것이 없을 때 바라보는 거리. */
const BLIND = 160;
const DASH_TIME = 0.3;
const DASH_GRACE = 0.24;
/** 회피하며 오르는 빠르기. 그냥 오를 때와의 비율이다. */
const DASH_CLIMB = 0.6;
const BUFFER = 0.28;
const COOL = 0.42;
/** 연속 점화가 있으면 회피하던 중에도 이때부터 다시 튄다. */
const REDASH = 0.15;
/** 모아 베기로 스쳐 지나가는 동안은 맞지 않는다(초). 그 뒤로는 회피로 뒷동작을 끊을 수 있다. */
const FLASH_SAFE = 0.6;
/** 모아 베기가 뻗는 가장 먼 거리와, 위아래로 따라가는 폭. */
const FLASH_REACH = SEAM.reach;
const FLASH_CLIMB = 12;
/** 돌격 분사. 모으는 시간, 빠르기, 도는 세기, 누르고 있어야 하는 시간, 걷어차는 거리. */
const RUSH = { spool: 0.2, speed: 88, turn: 4.4, hold: 0.2, kick: 1.4 };
/** 돌격해 걷어차는 피해와 충격. */
const BOOT = { damage: 62, impact: 24 };
/** 칼을 들고 날아들 수 있는 거리와 빠르기, 가장 긴 시간. */
const HUNT = { reach: 64, speed: 108, seconds: 0.56 };
/** 돌격하며 준 충격과 받는 충격에 곱한다. */
const RUSH_FORCE = 1.35;
const RUSH_GUARD = 0.5;
/** 균형이 무너진 적은 무엇에 맞아도 이만큼 더 아프다. */
const DIRECT = 1.55;
/** 충격이 멎고 이만큼 지나면 균형이 돌아오기 시작한다. rate는 1초에 돌아오는 비율. */
const RECOVER = { wait: 2.2, rate: 0.1 };
/** 여명이 버티는 충격과 돌아오는 빠르기, 균형을 잃고 굳는 동안 더 받는 피해. */
const STRAIN = { most: 100, wait: 1.8, rate: 26, open: 1.35 };
/** 수리. */
export const KITS = { count: 3, share: 0.4 };
const HULL = 100;
/** 넘치게 실은 몸으로 내려앉았을 때의 빠르기. */
const STUCK = 0.12;
/** 마지막 타격 뒤 이만큼 지나면 틈이다. */
const OPEN = 0.34;
/** 휘두르는 소리는 이만큼 뒤에 가장 커진다. 칼이 닿기 전에 바람이 먼저 지나가게 앞당겨 알린다. */
const SWISH = 0.1;
/** 뜯길 때마다 공격 사이가 이만큼 짧아지고, 맨몸이 되면 더 짧아진다. */
const FURY = { each: 0.06, bare: 1.12 };
/** 뜯긴 몸의 걸음. 다리를 잃으면 느려지고, 추진기를 잃으면 미끄러지지 못한다. */
const LIMP = { walk: 0.7, ride: 20 };
/** 걷는 상대는 이보다(m) 멀면 미끄러져 온다. */
const RIDE_FROM = 42;

/** 특성이 더하는 크기. */
const EXTRA = { echo: 0.45, echoDelay: 0.24, quake: 1.7, ram: 1.6, wake: 1.35, wakeFor: 1.2, mend: 0.12, standFor: 1.5, gustFor: 0.3, linger: 0.5 };

type HeroMode = 'free' | 'dash' | 'spool' | 'assault' | 'chase' | 'kick' | 'attack' | 'coil' | 'brace' | 'reel' | 'down';
type FoeMode = 'away' | 'drop' | 'stalk' | 'slip' | 'attack' | 'ignite' | 'stagger' | 'fall' | 'gone';

const DAMAGE: Record<Strike, readonly [number, number]> = { rise: [58, 14], sweep: [72, 18], crash: [130, 40], flash: [250, 75] };

/** 칼이 박힌 순간 멈추는 시간. */
const PAUSE: Record<Strike, number> = { rise: 0.065, sweep: 0.08, crash: 0.135, flash: 0.2 };

/** 팔 포를 쏠 수 있는 때. 두 손으로 칼을 휘두르는 동안에만 쉰다. */
const ARMED: ReadonlySet<HeroMode> = new Set(['free', 'dash', 'spool', 'assault', 'chase', 'kick']);
/** 칼을 쓰는 때. 어깨 포를 눌러도 자세를 잡지 않고 그대로 쏜다. */
const CUTTING: ReadonlySet<HeroMode> = new Set(['chase', 'attack', 'coil']);
/** 휘두른 무기에 맞을 때 쌓이는 충격. 피해에 곱한다. */
const HEFT = 1.2;

/** 한 번에 이어 쏘는 중인 묶음. */
interface Salvo {
  volley: Volley;
  t: number;
  nth: number;
  /** 움직이며 쏘는 무기의 것인가. */
  side: boolean;
  /** 이 자리가 뜯기면 그친다. */
  needs: TearSlot | undefined;
  /** 유도탄이 쫓는다고 알렸나. */
  told: boolean;
}

/** 상처 하나. */
interface Wound {
  damage: number;
  /** 균형을 깎는 힘. */
  impact: number;
  clean: boolean;
}

/** 곧 터질 베기. 지나간 자리와 겹날이 한 박자 늦게 터진다. */
interface Late {
  at: number;
  move: Strike;
  scale: number;
  dir: Vector3;
  normal: Vector3;
  on: Prey;
  /** 스친 순간에 열려 있던 이음매나 문지기 거상의 짐. 터질 때 뜯긴다. */
  seam: TearSlot | 'cargo' | null;
}

/** 한 판에 실려 온 것. 내가 단 것, 상대가 단 것, 문지기 거상이 지고 온 것. */
export interface Gear {
  worn: Outfit;
  rig: Rigging;
  cargo: Part | null;
  /** 시운전. 상대는 서서 맞기만 하고 쓰러지지 않으며, 뜯긴 자리는 잠시 뒤 다시 붙는다. */
  drill?: boolean;
}

/** 공격하던 자리가 뜯긴 상대가 다시 덤빌 때까지(초). */
const TORN_WAIT = 0.7;
/** 시운전에서 뜯긴 자리가 다시 붙을 때까지(초). */
const REGROW = 6;

export class Battle {
  /** 규칙 안의 시간. 히트스톱과 느린 동작의 영향을 받는다. */
  time = 0;
  readonly hero: {
    hp: number; max: number; mode: HeroMode; charge: number; ready: boolean; combo: number; hits: number;
    /** 쌓인 충격(0~100). 가득 차면 균형을 잃고 굳는다. */
    strain: number;
    /** 칼이 식을 때까지. */
    heat: number;
    kits: number;
    /** 유물을 써서 하얗게 바랜 내구. 상대를 무너뜨리면 돌아오고, 그러지 못하면 조금씩 굳어 잃는다. */
    pale: number;
    /** 몸에 대던 부품과 지금까지 누른 시간. on이 거짓이면 피하거나 손을 떼어 조금씩 풀리는 중이다. */
    graft: { id: number; t: number; on: boolean } | null;
  };
  readonly foe: { hp: number; max: number; mode: FoeMode; poise: number; /** 무너지기까지 버티는 힘. 무너질 때마다 커진다. */ guard: number; move: FoeMove | null; /** 남은 힘을 다 풀었나. */ raged: boolean; /** 칼을 읽었나. 여명이 제때 피할 때까지 균형이 깎이지 않는다. */ reads: boolean };
  /** 멈춤이 끝날 때까지 남은 실제 시간. */
  freeze = 0;
  slow = 1;
  locked = false;
  /** 발로 땅을 긁으며 멈추는 중. */
  skidding = false;
  private slowLeft = 0;
  readonly energy = new Energy();
  readonly rack = new Rack();
  readonly rounds = new Rounds();
  readonly drops = new Drops();
  /** 뜯긴 자리들과, 자리마다 간 금(0~1). */
  readonly lost: ReadonlySet<TearSlot> = new Set();
  /** 시운전에서 뜯긴 자리마다 다시 붙을 때까지 남은 시간. */
  private readonly healing = new Map<TearSlot, number>();
  readonly cracks: Record<TearSlot, number> = { arms: 0, shoulders: 0, legs: 0, back: 0, jets: 0, core: 0 };
  /** 지금 빛나는 이음매. lit이면 가를 수 있고, 아니면 어렴풋이 비칠 뿐이다. held면 칼을 시작해 고정됐다. */
  readonly seam: { slot: TearSlot | null; lit: boolean; held: boolean } = { slot: null, lit: false, held: false };
  worn: Outfit = outfit(issued);
  rig: Rigging;
  /** 문지기 거상이 아직 지고 있는 것. */
  cargo: Part | null = null;
  readonly aim = new Aim();
  readonly troops: Troops;
  /** 싸움터의 지형. enter로 바꾼다. */
  terrain = DUEL;
  /** 맞붙을 상대. 겨누고 맞는 쪽에서 본 모습이다. */
  readonly rivalPrey: Prey = rivalOf(this);
  private readonly self: Mark = { who: 'hero', at: new Vector3(), v: new Vector3(), girth: HERO_RADIUS, lo: 2, hi: 15.5, heart: 9, gone: false };
  private readonly report: RoundReport = {
    hit: (round, on, at, share) => (on.who === 'hero' ? this.pelt(round, at, share) : on instanceof Troop ? this.riddle(on, round, at, share) : this.pierce(round, at, share)),
    burst: (round, at, normal) => this.emit({ type: 'burst', kind: round.spec.kind, at, blast: round.spec.blast ?? 0, normal }),
  };
  /** 보는 방향. 겨눌 것을 고르고, 겨눌 것이 없으면 이쪽으로 쏜다. */
  private look = 0;
  /** 이번에 쏘는 유도탄이 나눠 쫓을 것들. */
  private seek: Prey[] = [];
  /** 이번 휘두르기에 이미 벤 잡졸들. */
  private readonly cut = new Set<Troop>();
  /** 이번 휘두르기에 실린 배수. 처음 닿은 순간에 정해진다. */
  private edge = 0;
  /** 벽에 붙어 있나. 부딪힌 소리를 한 번만 낸다. */
  private pressed = false;
  private salvos: Salvo[] = [];
  /** 움직이며 쏘는 무기마다 다시 쏠 때까지. */
  private sideCool: number[] = [];
  private pulseAt = 0;
  private jumpFrom = 0;
  private jumpHigh = 0;
  /** 이번 타격에서 파고들 거리. */
  private lungeFar = 0;
  private podAt = -9;
  private cannonAt = -9;
  /** 돌격 분사를 누르고 있은 시간과, 오르기를 톡 눌러도 오르는 남은 시간. */
  private assaultHeld = 0;
  /** 이번에 누른 것으로 이미 돌격했나. 한 번 누르면 한 번만 날아든다. */
  private rushed = false;
  private leapLeft = 0;
  /** 오르기와 팔 포를 누르고 있나. 막 누른 순간을 가려낸다. */
  private rising = false;
  private firing = false;
  /** 막 누른 때. 톡 눌러도, 멈춘 사이에 눌러도 한 번은 듣는다. */
  private riseAt = -9;
  private fireAt = -9;
  /** 팔을 들어 겨누고 있을 남은 시간. */
  private aimLeft = 0;
  /** 어깨 포가 나갈 때까지. 겨누지 않으면 Infinity다. */
  private shotIn = Infinity;
  /** 돌격하던 기세로 벤다. */
  private surging = false;
  /** 날아든 다음 이을 베기. */
  private next = 0;
  private startled = false;
  private strainWait = 0;
  private shaken = false;
  private guardWait = 0;
  private lungeY = 0;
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
  /** 버팀쇠가 버텨 주는 때까지. */
  private standUntil = -9;
  /** 이때까지 돌격하면 예열 없이 튀어 나간다. */
  private gustUntil = -9;
  /** 이때까지 내려앉은 무게에 발이 묶인다. */
  private stuckUntil = -9;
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
  /** 여명에게 가는 길. straight는 곧장, around는 막힌 것을 돌아서, alight는 지붕에서 여명의 곁으로 내려앉으며 간다. */
  private tack: 'straight' | 'around' | 'alight' = 'straight';
  /** 내려앉으려 한 시간(초). */
  private alightT = 0;
  /** 지붕 위의 여명을 맞히러 가는 자리와, 그 자리를 찾을 때 여명이 있던 곳, 다시 찾을 때까지 남은 시간(초). */
  private berth: Vector3 | null = null;
  private readonly berthFor = new Vector3();
  private berthT = 0;
  /** 여명이 머물고 있는 곳과 머문 시간(초). */
  private readonly lullAt = new Vector3();
  private lullT = 0;
  private readonly slipDir = new Vector3();
  /** 때리고 싶은데 상대가 옆으로 돌아 정면에 두지 못한 시간. */
  private foeLost = 0;
  private issue: Gear | null = null;
  /** 이번 판에 무너진 횟수. */
  private falls = 0;
  /** 공격하다 모아치기에 끊긴 적이 있어, 균형이 바닥나기 전에는 또 끊기지 않나. */
  private wary = false;
  /** 이번 무너짐에 이미 하나를 뜯었나. */
  private torn = false;
  /** 모아치기가 스치고 지나가 곧 뜯길 자리. 그때까지 다른 칼은 가르지 못한다. */
  private sealed = false;
  private heldLeft = 0;
  /** 문지기가 진 짐에 쌓인 금. */
  private cargoCrack = 0;
  /** 솟지 못하는 몸으로 뛰어올라 찌르는 중인가. */
  private vaulting = false;
  /** 뛰어오르며 물러나는 빠르기(m/s). 아직 뛰지 않았으면 null이다. */
  private recoil: number | null = null;
  /** 마지막 일격이 모아치기였나. */
  private felled = false;
  private lastMove: FoeMove | null = null;
  private readonly prevBase = new Vector3();
  private readonly prevTip = new Vector3();
  private readonly base = new Vector3();
  private readonly tip = new Vector3();
  private readonly dashDir = new Vector3(0, 0, 1);
  /** 회피를 시작한 자리. 여기를 때렸다면 제때 피한 것이다. */
  private readonly dashFrom = new Vector3();
  private readonly slide = new Vector3();
  /** 이번 걸음을 떼기 전에 서 있던 자리. */
  private readonly origin = new Vector3();
  /** 떠밀리는 힘. rivalPrey가 함께 본다. */
  readonly foeSlide = new Vector3();

  constructor(
    readonly heroActor: Actor,
    private rival: { kind: FoeKind; actor: Actor },
    private readonly tell: (e: BattleEvent) => void,
    private readonly random: () => number = Math.random,
  ) {
    this.hero = { hp: HULL, max: HULL, mode: 'free', charge: 0, ready: false, combo: 0, hits: 0, strain: 0, heat: 0, kits: KITS.count, pale: 0, graft: null };
    this.rig = plain(rival.kind);
    this.foe = { hp: 1, max: 1, mode: 'away', poise: 1, guard: 1, move: null, raged: false, reads: false };
    heroActor.onFoot = (e) => this.emit({ type: 'step', who: 'hero', ...e });
    const battle = this;
    this.troops = new Troops({
      hero: { at: heroActor.position, v: heroActor.velocity, get down() { return battle.hero.mode === 'down'; }, trunk: (out) => heroActor.trunk(out) },
      get terrain() { return battle.terrain; },
      get threat() { return battle.threat; },
      rounds: this.rounds,
      target: this.self,
      random,
      emit: (e) => this.hear(e),
    });
    this.face(rival);
    this.reset();
  }

  private emit(e: BattleEvent): void {
    this.tell(e);
  }

  /** 잡졸이 무너지고 부서진 것은 유물의 값을 되돌린다. 짐을 진 것이 부서지면 짐이 떨어진다. */
  private hear(e: BattleEvent): void {
    if (e.type === 'topple') this.absolve(this.hero.max);
    else if (e.type === 'wreck' && e.own) {
      this.absolve(this.hero.max * RETURN);
      // 모아치기로 가른 짐은 그것이 터지기 전에 다른 것에 부서져도 온전히 떨어진다
      const cut = this.late.some((c) => c.seam === 'cargo' && c.on instanceof Troop && c.on.id === e.id);
      if (e.kind === 'bastion') this.unload(e.clean || cut, e.at, e.dir);
    }
    this.emit(e);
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

  /** 단 부품과 상대의 세기, 상대의 차림을 정한다. 다음 reset부터 쓴다. gear가 없으면 규칙만 보는 싸움이다. */
  fit(tune: Tune, threat: Threat, gear: Gear | null = null): void {
    this.issue = gear;
    this.tune = tune;
    this.threat = threat;
    this.rack.fit(tune.kit);
    this.energy.fit(tune.body);
  }

  /** 싸울 곳을 바꾼다. 비우면 상대와 곧바로 맞붙는 신의 광장이다. 다음 reset부터 쓴다. */
  enter(terrain: Terrain = DUEL): void {
    this.terrain = terrain;
  }

  private has(trait: Trait): boolean {
    return this.tune.traits.has(trait);
  }

  /** 여명을 세우고 처음으로 되돌린다. */
  reset(x = 0, z = -30, yaw = 0): void {
    this.hero.max = Math.round(HULL * this.tune.hull);
    this.foe.max = Math.round(this.spec.hull * this.threat.hull);
    const guard = this.spec.guard[0] * this.threat.guard;
    Object.assign(this.hero, { hp: this.hero.max, mode: 'free', charge: 0, ready: false, combo: 0, hits: 0, strain: 0, heat: 0, kits: KITS.count, pale: 0, graft: null });
    Object.assign(this.foe, { hp: this.foe.max, mode: 'away', poise: guard, guard, move: null, raged: false, reads: false });
    this.heroActor.stop();
    this.foeActor.stop();
    // 무너진 채로 끝난 싸움이 늘여 놓은 빠르기를 되돌린다
    this.foeActor.pace = 1;
    this.healing.clear();
    Object.assign(this.heroActor.target, STAND);
    Object.assign(this.heroActor.pose, STAND);
    Object.assign(this.foeActor.target, this.spec.entry.pose);
    Object.assign(this.foeActor.pose, this.spec.entry.pose);
    this.heroActor.place(x, z, yaw);
    this.foeActor.place(0, 32, Math.PI);
    this.heroActor.rig.reset();
    this.foeActor.rig.reset();
    this.energy.reset();
    this.rack.reset();
    this.rounds.clear();
    this.drops.clear();
    this.worn = this.issue?.worn ?? outfit(issued);
    this.rig = this.issue?.rig ?? plain(this.rival.kind);
    this.cargo = this.issue?.cargo ?? null;
    (this.lost as Set<TearSlot>).clear();
    for (const slot of Object.keys(this.cracks) as TearSlot[]) this.cracks[slot] = 0;
    Object.assign(this.seam, { slot: null, lit: false, held: false });
    this.torn = this.sealed = this.vaulting = this.felled = this.wary = false;
    this.falls = 0;
    this.heldLeft = this.cargoCrack = 0;
    this.troops.clear();
    this.aim.clear();
    this.look = yaw;
    this.seek.length = 0;
    this.cut.clear();
    this.pressed = false;
    this.salvos.length = 0;
    this.sideCool = this.arms.map((arm) => this.between(arm.cool));
    this.rushed = false;
    this.pulseAt = this.assaultHeld = this.leapLeft = this.aimLeft = this.strainWait = this.guardWait = 0;
    this.podAt = this.cannonAt = this.riseAt = this.fireAt = -9;
    this.shotIn = Infinity;
    this.rising = this.firing = this.surging = this.startled = this.shaken = false;
    this.foeActor.position.y = 400;
    this.freeze = 0;
    this.slow = 1;
    this.slowLeft = 0;
    this.attack = null;
    this.late.length = 0;
    this.stood = this.ramming = false;
    this.spare = this.has('twice');
    this.wakeUntil = this.standUntil = this.gustUntil = this.stuckUntil = -9;
    this.foeAttack = null;
    this.locked = false;
    this.counter = 0;
    this.dashCool = 0;
    this.slashAt = this.dashAt = this.chargeAt = -9;
    this.holding = false;
    this.skidding = false;
    this.lastMove = null;
    this.foeLost = this.slipCool = this.since = this.roamLeft = 0;
    this.tack = 'straight';
    this.alightT = 0;
    this.berth = null;
    this.berthT = this.lullT = 0;
    this.slide.set(0, 0, 0);
    this.foeSlide.set(0, 0, 0);
  }

  /** 적이 하늘에서 떨어진다. */
  engage(): void {
    this.foe.mode = 'drop';
    this.foeT = 0;
    this.foeActor.position.y = this.spec.entry.from;
    this.locked = true;
    this.aim.take(this.rivalPrey, true);
    this.emit({ type: 'engage' });
  }

  /** 탄과 수리, 내구를 채운다. */
  supply(): void {
    const { hero } = this;
    if (hero.mode === 'down') return;
    Object.assign(hero, { hp: hero.max, kits: KITS.count, strain: 0, heat: 0, pale: 0 });
    this.rack.reset();
    this.energy.reset();
    this.emit({ type: 'supply' });
  }

  /** 지금 겨누는 것. */
  get prey(): Prey | null {
    return this.aim.prey;
  }

  /** 겨눌 수 있는 것 전부. */
  get preys(): readonly Prey[] {
    return this.locked && this.foeAlive ? [this.rivalPrey, ...this.troops.list] : this.troops.list;
  }

  /** 겨누는 것까지의 수평 거리와, 높이까지 셈한 거리. 없으면 Infinity. */
  get away(): number {
    const { prey } = this;
    const a = this.heroActor.position;
    return prey ? Math.hypot(a.x - prey.at.x, a.z - prey.at.z) : Infinity;
  }

  get sightRange(): number {
    const { prey } = this;
    return prey ? Math.hypot(this.away, this.heroActor.position.y - prey.level) : Infinity;
  }

  /** 맞서는 상대까지의 수평 거리. */
  get distance(): number {
    const a = this.heroActor.position;
    const b = this.foeActor.position;
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  /** 높이까지 셈한 거리. */
  get range(): number {
    return Math.hypot(this.distance, this.heroActor.position.y - this.foeLift);
  }

  /** 적의 발이 떠 있는 높이. 동작으로 뛰어오른 것까지 센다. */
  get foeLift(): number {
    const a = this.foeActor;
    return a.position.y + (a.pose.py > 2 ? a.pose.py : 0);
  }

  /** 피해야 할 것이 닿기까지 남은 시간. 없으면 Infinity. 흩뿌리는 총알은 세지 않는다. */
  get alarm(): number {
    return this.rounds.nearest(this.self, ({ kind }) => kind !== 'slug' && kind !== 'pellet')?.left ?? Infinity;
  }

  /** 날아오는 것 가운데 보고 피할 만큼 느린 것. 무엇이 언제 닿는지 알려 준다. 황동은 하늘로 넘긴 것만 센다. */
  get inbound(): Inbound | null {
    return this.rounds.nearest(this.self, ({ kind, drop }) => kind !== 'slug' && kind !== 'pellet' && kind !== 'bolt' && (kind !== 'scrap' || drop !== undefined));
  }

  /** 어깨 포를 겨누는 중인가. */
  get aiming(): boolean {
    return this.shotIn < Infinity;
  }

  /** 여명이 쏘거나 벤 것 가운데 아직 닿지 않은 것이 있나. */
  get unsettled(): boolean {
    return this.late.length > 0 || this.rack.queued > 0 || this.rounds.live.some((r) => r.from === 'hero');
  }

  /** 승패가 정해졌다. 아직 닿지 않은 여명의 공격을 거둔다. */
  settle(): void {
    this.late.length = 0;
    this.rack.queued = 0;
    this.rounds.recall('hero');
  }

  /** 여명이 균형을 잃고 굳어 있나. */
  get heroShaken(): boolean {
    return this.shaken && this.hero.mode === 'reel';
  }

  /** 무기를 쓸 수 있는 정도(0~1). */
  readiness(mount: Mount | 'blade'): number {
    if (mount !== 'blade') return this.rack.ready(mount);
    const { heat } = this.hero;
    return heat <= 0 || this.prey?.stunned ? 1 : 1 - Math.min(heat / (REST.flash * EDGES[this.tune.kit.edge].rest), 1);
  }

  private between([a, b]: readonly [number, number]): number {
    return a + this.random() * (b - a);
  }

  get foeAlive(): boolean {
    return this.foe.mode !== 'away' && this.foe.mode !== 'fall' && this.foe.mode !== 'gone';
  }

  /** 임무 전장인가. 겨눌 것이 없어도 앞으로 쏠 수 있다. */
  get roaming(): boolean {
    return this.terrain !== DUEL;
  }

  /** 쏠 수 있나. 하늘에서 내려오는 상대는 겨누지 못한다. */
  private get able(): boolean {
    const { prey } = this;
    return prey ? prey.exposed : this.roaming;
  }

  /** 상대가 칼에 베이는 상태인가. 떨어져 내리거나 흘려 피하는 동안에는 베이지 않는다. */
  get foeInReach(): boolean {
    return this.foeAlive && this.foe.mode !== 'drop' && this.foe.mode !== 'slip';
  }

  /** 몸을 돌려 바라볼 것. 멀리 있는 잡졸은 쏠 때만 바라본다. */
  private get heeded(): Prey | null {
    const { prey } = this;
    return prey && (this.aim.held || this.aimLeft > 0 || this.away < HEED) ? prey : null;
  }

  /** 칼을 휘두르면 그쪽으로 파고들 것. 멀리 있는 잡졸에게는 끌려가지 않는다. */
  private get cornered(): Prey | null {
    const { prey } = this;
    return prey && (prey.great || this.away < HUNT.reach * 2) ? prey : null;
  }

  /** 겨누는 것과 맞닿지 않고 설 수 있는 거리. */
  private get room(): number {
    return (this.prey?.girth ?? FOE_RADIUS) + REACH;
  }

  /** 겨누는 것과 높이가 어긋난 정도. 위에 있으면 양수다. */
  private get climbTo(): number {
    const { prey } = this;
    return prey ? prey.level - this.heroActor.position.y : 0;
  }

  /** 발밑에서 가장 높은 면. */
  private floor(a: Actor): number {
    const p = a.position;
    return this.terrain.floor(p.x, p.z, p.y, a === this.heroActor ? HERO_RADIUS : FOE_RADIUS);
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

  /** 스치고 지나온 것이 터질 때까지 실제로 남은 시간(초). 남은 것이 없으면 null. 간파해 느려진 동안에는 그만큼 늦게 터진다. */
  get omen(): number | null {
    const next = this.late.reduce((t, c) => (c.move === 'flash' && !c.on.gone ? Math.min(t, c.at) : t), Infinity);
    if (next === Infinity) return null;
    const left = Math.max(next - this.time, 0);
    // 멈춘 동안에도 느린 시간은 줄어든다
    const lag = Math.max(this.slowLeft - this.freeze, 0);
    const slowed = lag * this.slow;
    return this.freeze + (left <= slowed ? left / this.slow : lag + left - slowed);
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
    if (intent.pod) this.podAt = this.clock;
    if (intent.cannon && !this.aiming) this.cannonAt = this.clock;
    if (intent.rise && !this.rising) this.riseAt = this.clock;
    if (intent.fire && !this.firing) this.fireAt = this.clock;
    this.rising = intent.rise;
    this.firing = intent.fire;
    // 한 화면을 여러 걸음으로 나눠도 한 번 누르면 하나만 쓴다
    if (intent.mend) this.repair();
    this.look = intent.look ?? this.heroActor.yaw;
    if (intent.hold || intent.swap) this.retarget(intent);
    this.assaultHeld = intent.assault ? this.assaultHeld + real : 0;
    this.rushed &&= intent.assault;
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

  /** 겨누는 것을 손으로 붙잡거나 놓고, 옆으로 넘긴다. 맞서는 상대만 있을 때는 놓지 못한다. */
  private retarget({ hold, swap }: Intent): void {
    if (!this.roaming) return;
    const eye = this.heroActor.trunk(new Vector3());
    if (swap && this.aim.swap(swap, this.preys, eye, this.look, this.terrain)) this.emit({ type: 'aim', held: this.aim.held });
    if (!hold) return;
    const held = this.aim.toggle();
    if (held === null) this.emit({ type: 'click', mount: 'gun' });
    else this.emit({ type: 'aim', held });
  }

  /** 게임을 멈출 때 부른다. 미리 누른 입력과 모으던 힘을 내려놓아, 이어 할 때 저절로 움직이지 않는다. */
  letGo(): void {
    this.slashAt = this.dashAt = this.chargeAt = this.podAt = this.cannonAt = this.riseAt = this.fireAt = -9;
    this.holding = this.rising = this.firing = false;
    this.assaultHeld = 0;
    this.rushed = false;
    if (this.hero.mode === 'coil') this.go('free');
    this.slack(false);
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
    this.origin.copy(this.heroActor.position);
    this.aim.step(dt, this.preys, this.heroActor.trunk(new Vector3()), this.look, this.terrain);
    this.moveHero(dt, intent);
    this.moveFoe(dt);
    this.glint(dt);
    this.troops.step(dt);
    this.separate();
    this.sight(dt, intent);
    this.heroActor.update(dt);
    this.foeActor.update(dt);
    this.heroActor.weaponPoint(BLADE.base, this.base);
    this.heroActor.weaponPoint(BLADE.tip, this.tip);
    this.shoot(dt, intent);
    this.shootBack(dt);
    this.fly(dt);
    this.drops.step(dt, (d) => this.emit({ type: 'settle', id: d.part.id, at: d.at.clone() }));
    this.heroBlade();
    this.foeMaul();
    this.lateCuts();
    this.graft(dt, intent);
    this.hero.pale *= Math.exp(-dt / FADE);
  }

  // ---- 여명 ----

  /** 겨누는 것이 있는 방향. */
  private bearing(prey: Prey): number {
    const a = this.heroActor.position;
    return Math.atan2(prey.at.x - a.x, prey.at.z - a.z);
  }

  /** 겨누는 것 쪽으로 몸을 돌린다. */
  private watch(rate: number, dt: number, prey = this.heeded): void {
    if (prey) this.turn(this.heroActor, this.bearing(prey), rate, dt);
  }

  private wants(at: number): boolean {
    return this.clock - at < BUFFER;
  }

  private moveHero(dt: number, intent: Intent): void {
    const { hero, heroActor: a, energy } = this;
    // 모아 베기는 카메라와 박자가 맞물려 있어 빨라지지 않는다
    a.pace = hero.mode === 'attack' && this.strike !== 'flash' ? this.tune.haste : 1;
    this.heroT += dt * a.pace;
    this.dashCool -= dt;
    this.counter = Math.max(0, this.counter - dt);
    hero.heat = Math.max(0, hero.heat - dt);
    this.strainWait -= dt;
    if (this.strainWait <= 0) hero.strain = Math.max(0, hero.strain - STRAIN.rate * dt);
    energy.rest(dt, !a.flying);
    const wish = new Vector3(intent.mx, 0, intent.mz);
    if (wish.lengthSq() > 1) wish.normalize();
    const moving = wish.lengthSq() > 0.02;
    this.slide.multiplyScalar(Math.exp(-5.5 * dt));

    const loose = hero.mode !== 'dash' && hero.mode !== 'attack' && hero.mode !== 'reel' && hero.mode !== 'down';
    const canDash = loose || (hero.mode === 'attack' && (this.strike === 'flash' ? this.heroT >= FLASH_SAFE : this.landed || this.heroT < 0.1 || this.answered));
    if (this.dashCool <= 0) this.spare = this.has('twice');
    const again = this.spare && (canDash || (hero.mode === 'dash' && this.heroT >= REDASH));
    if (this.wants(this.dashAt) && (this.dashCool <= 0 ? canDash : again)) {
      this.dashAt = -9;
      // 회피로 끊은 칼은 잊는다. 남겨 두면 간파한 순간 저절로 되받아친다
      if (this.slashAt < this.clock) this.slashAt = -9;
      if (this.chargeAt < this.clock) this.chargeAt = -9;
      if (!this.spend(ENERGY.dash)) this.emit({ type: 'dry' });
      else {
        if (this.dashCool > 0) {
          this.spare = false;
          this.emit({ type: 'trait', trait: 'twice' });
        }
        this.wakeUntil = this.time + EXTRA.wakeFor;
        this.dashDir.copy(moving ? wish : new Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw))).normalize();
        this.dashCool = COOL * this.tune.cool;
        this.dashFrom.copy(a.position);
        this.go('dash');
        this.emit({ type: 'dash', dir: this.dashDir.clone() });
        this.sear('jets', COST.dash);
      }
    }

    this.wield(dt, intent);

    switch (hero.mode) {
      case 'free': {
        if (intent.assault && !this.rushed && this.assaultHeld >= RUSH.hold && this.spend(ENERGY.spool)) {
          this.rushed = true;
          if (this.has('gust') && this.time < this.gustUntil) {
            this.emit({ type: 'trait', trait: 'gust' });
            this.launch(this.hunted ? this.bearing(this.hunted) : moving ? Math.atan2(wish.x, wish.z) : a.yaw);
            break;
          }
          this.go('spool');
          this.emit({ type: 'spool' });
          break;
        }
        const speed = Math.hypot(a.velocity.x, a.velocity.z);
        const skid = !a.flying && !moving && speed > (this.skidding ? 9 : SKID_FROM);
        if (skid && !this.skidding) this.emit({ type: 'skid', speed });
        this.skidding = skid;
        this.steer(wish, (a.flying ? WING : RIDE) * this.tune.boost * (this.time < this.stuckUntil ? STUCK : 1) * (this.grafting ? GRAFT.walk : 1), (moving ? (a.flying ? 4 : 5) : a.flying ? 2.4 : skid ? 4.6 : 8) * this.tune.body.turn, dt);
        const { heeded } = this;
        this.turn(a, heeded ? this.bearing(heeded) : moving ? Math.atan2(wish.x, wish.z) : this.aimLeft > 0 ? this.look : a.yaw, moving ? 6 : 7, dt);
        this.climb(dt, intent.rise, moving);
        this.lean(moving, intent.rise);
        a.settle = a.flying ? 9 : skid ? 15 : 9;
        break;
      }
      case 'dash': {
        const k = this.heroT / DASH_TIME;
        const speed = lerp(98, 44, Math.min(k, 1) ** 0.6) * this.tune.body.reach;
        // 튀면서도 오를 수 있다. 오르는 만큼 에너지가 더 든다
        const up = this.lifting(dt, intent.rise);
        if (up && !a.flying) this.hop();
        else a.velocity.y = up ? this.ascent * DASH_CLIMB : 0;
        if (up) this.burn(ENERGY.rise * LEGS[this.tune.kit.legs].drain * DASH_CLIMB, dt);
        a.velocity.x = this.dashDir.x * speed;
        a.velocity.z = this.dashDir.z * speed;
        this.watch(12, dt);
        this.lean(true, false);
        a.settle = 22;
        if (k < 1) break;
        this.gustUntil = this.time + EXTRA.gustFor;
        this.go('free');
        break;
      }
      case 'spool':
        this.steer(wish, 16, 7, dt);
        a.velocity.y = lerp(a.velocity.y, a.position.y - this.floor(a) < 1 ? 9 : 3, follow(9, dt));
        if (this.hunted) this.watch(12, dt, this.hunted);
        else this.turn(a, moving ? Math.atan2(wish.x, wish.z) : this.roaming ? this.look : a.yaw, 12, dt);
        Object.assign(a.target, SPOOL);
        a.settle = 20;
        if (this.heroT >= RUSH.spool) this.launch(a.yaw);
        break;
      case 'assault':
        this.rush(dt, intent, wish);
        break;
      case 'chase': {
        // 누르고 있으면 날아들던 것을 멈추고 모은다
        if (this.gripping) {
          this.wind();
          break;
        }
        const { prey } = this;
        if (!prey) {
          this.begin(this.next);
          break;
        }
        this.toward(prey, this.dashDir);
        a.velocity.copy(this.dashDir).multiplyScalar(HUNT.speed);
        this.watch(20, dt, prey);
        Object.assign(a.target, ASSAULT, { hx: 40, nx: -36, gx: -3.6, gy: -2.2, gz: -1.6, az: -154, el: -26 } satisfies Partial<Pose>);
        a.settle = 24;
        const met = this.away < this.room + 6 && Math.abs(this.climbTo) < 4;
        if (met || this.heroT > HUNT.seconds) this.begin(this.next);
        break;
      }
      case 'kick':
        this.brake(a, 5, dt);
        a.velocity.y = lerp(a.velocity.y, 0, follow(5, dt));
        this.watch(12, dt);
        if (this.heroT > KICK.duration - 0.16) this.go('free');
        break;
      case 'coil': {
        this.steer(wish, a.flying ? 14 : 6, 7, dt);
        a.velocity.y = a.flying ? lerp(a.velocity.y, -3, follow(6, dt)) : 0;
        this.watch(9, dt);
        Object.assign(a.target, COIL);
        if (a.flying) Object.assign(a.target, { lz: -2.4, ly: 1.2, lp: 30, rz: 0.8, ry: 2.4, rp: 24 } satisfies Partial<Pose>);
        a.settle = 13;
        break;
      }
      case 'brace': {
        const { cannon } = this.rack;
        this.steer(wish, 0, 7, dt);
        a.velocity.y = a.flying ? lerp(a.velocity.y, 0, follow(9, dt)) : 0;
        this.watch(14, dt, this.prey);
        Object.assign(a.target, BRACE);
        if (a.flying) Object.assign(a.target, { py: -0.4, hx: 2, lx: 1.7, ly: 1.4, lz: 1.8, lp: 10, rx: -1.8, ry: 2.4, rz: -2.4, rp: 40, wo: 1, bo: 0.8, air: 1 } satisfies Partial<Pose>);
        a.settle = 18;
        if (this.heroT >= cannon.brace) this.go('free');
        break;
      }
      case 'attack':
        this.runAttack(dt, wish, moving);
        break;
      case 'reel':
        a.velocity.set(this.slide.x, this.sinking(dt), this.slide.z);
        if (this.heroT > (this.shaken ? SHAKEN : REEL).duration - 0.18) {
          this.shaken = false;
          this.go('free');
        }
        break;
      case 'down':
        this.brake(a, 6, dt);
        a.velocity.y = this.sinking(dt);
        break;
    }
    this.level(dt);
    this.lift(a, dt, 'hero');
    this.drift(a, dt, 'hero');
  }

  /** 붙잡고 있어 돌격이 뒤쫓을 것. 붙잡지 않았으면 가고 싶은 쪽으로 돌격한다. */
  private get hunted(): Prey | null {
    return this.aim.held ? this.prey : null;
  }

  /** 칼과 어깨 포를 받아 준다. */
  private wield(dt: number, intent: Intent): void {
    const { hero } = this;
    const ready = hero.mode === 'free' || hero.mode === 'assault' || hero.mode === 'spool' || (hero.mode === 'dash' && this.heroT > 0.16) || (hero.mode === 'kick' && this.heroT > 0.2);
    // 간파한 틈에는 회피하던 몸을 끊고 곧바로 되받아친다
    if (this.counter > 0 && this.wants(this.chargeAt) && (ready || hero.mode === 'dash')) return this.begin('flash');
    if (ready && this.wants(this.slashAt)) {
      if (this.edged) return this.draw(0);
      this.slashAt = -9;
      this.emit({ type: 'click', mount: 'blade' });
    }
    if ((ready || CUTTING.has(hero.mode)) && this.wants(this.cannonAt)) {
      this.cannonAt = -9;
      if (this.able && this.rack.ready('cannon') === 1) {
        // 칼을 쓰던 중이면 멈춰 서지 않고 어깨 너머로 쏜다
        if (ready) this.go('brace');
        this.shotIn = this.rack.cannon.aim;
        this.emit({ type: 'brace' });
      } else this.emit({ type: 'click', mount: 'cannon' });
      if (ready) return;
    }
    if (hero.mode === 'free' && intent.charge && this.edged) {
      this.wind();
      hero.charge = this.counter > 0 ? 1 : 0;
    } else if (hero.mode === 'coil') {
      hero.charge = Math.min(1, hero.charge + dt / (CHARGE * this.tune.charge));
      if (hero.charge >= 1 && !hero.ready) {
        hero.ready = true;
        this.emit({ type: 'charged' });
      }
      if (intent.charge) return;
      // 덜 모으고 놓으면 그냥 벤다. 누른 것이 아무 일도 없이 사라지지 않는다
      if (hero.ready) this.begin('flash');
      else this.draw(0);
    }
  }

  /** 칼을 허리로 감고 힘을 모으기 시작한다. */
  private wind(): void {
    this.go('coil');
    this.hero.charge = 0;
    this.hero.ready = false;
    this.emit({ type: 'charging' });
  }

  /** 칼을 눌렀다가 떼지 않고 있나. 이만큼 누르고 있으면 모으려는 것이다. */
  private get gripping(): boolean {
    const held = this.clock - this.chargeAt;
    return this.holding && held >= HOLD && held < HOLD_LATEST;
  }

  /** 떨어진 부품을 몸에 대고 있나. */
  get grafting(): boolean {
    return this.hero.graft?.on === true;
  }

  /** 내구를 채운다. 바랜 것은 잃은 내구 안에만 남으므로, 더해서 최대를 넘는 몫은 사라진다. 같은 내구를 두 번 돌려받지 않는다. */
  private heal(amount: number): void {
    const { hero } = this;
    hero.hp = Math.min(hero.max, hero.hp + amount);
    hero.pale = Math.min(hero.pale, hero.max - hero.hp);
  }

  private repair(): void {
    const { hero } = this;
    if (hero.kits <= 0 || hero.hp >= hero.max || hero.mode === 'down') return;
    hero.kits--;
    this.heal(hero.max * KITS.share);
    this.emit({ type: 'mend' });
  }

  /** 오르고 가라앉는다. 톡 눌러도 한 번은 뛰어오른다. */
  private climb(dt: number, rise: boolean, moving: boolean): void {
    const a = this.heroActor;
    const v = a.velocity;
    if (!this.lifting(dt, rise)) {
      if (!a.flying) v.y = 0;
      else {
        const want = -(moving ? FLIGHT.glide : FLIGHT.sink);
        v.y = v.y > want ? Math.max(want, v.y - FLIGHT.gravity * dt) : Math.min(want, v.y + FLIGHT.lift * dt);
      }
      return;
    }
    if (!a.flying) this.hop();
    this.burn(ENERGY.rise * LEGS[this.tune.kit.legs].drain, dt);
    const want = this.ascent;
    v.y = v.y < want ? Math.min(want, v.y + FLIGHT.lift * dt) : Math.max(want, v.y - FLIGHT.lift * dt);
  }

  /** 이번 걸음에 오르는가. 톡 누른 것도 잠깐은 오른다. */
  private lifting(dt: number, rise: boolean): boolean {
    if (this.wants(this.riseAt) && !this.energy.dry) {
      this.riseAt = -9;
      this.leapLeft = FLIGHT.least;
    }
    this.leapLeft -= dt;
    return (rise || this.leapLeft > 0) && !this.energy.dry;
  }

  /** 땅을 박찬다. */
  private hop(): void {
    this.heroActor.velocity.y = FLIGHT.leap * this.tune.body.climb;
    this.emit({ type: 'leap', who: 'hero' });
    this.sear('legs', COST.kick);
  }

  /** 천장까지 남은 틈. 천장 아래 HUSH 안에서 1에서 0으로 줄어든다. */
  private get headroom(): number {
    return 1 - smooth((this.heroActor.position.y - FLIGHT.ceiling + HUSH) / HUSH);
  }

  /** 오르는 빠르기. 천장에 가까워지면 줄어든다. */
  private get ascent(): number {
    return FLIGHT.ascend * this.tune.body.climb * this.headroom;
  }

  /** 힘을 잃고 떨어지는 빠르기. */
  private sinking(dt: number): number {
    const a = this.heroActor;
    return a.flying ? Math.max(-46, a.velocity.y - FLIGHT.gravity * dt) : 0;
  }

  /** 이어서 태운다. 바닥나는 순간을 알린다. */
  private burn(rate: number, dt: number): void {
    this.spend(rate * dt);
  }

  /** 에너지를 쓴다. 바닥나 있으면 쓰지 못하고 false. */
  private spend(amount: number): boolean {
    if (!this.energy.spend(amount)) return false;
    if (this.energy.dry) this.emit({ type: 'dry' });
    return true;
  }

  /** 돌격 분사로 튀어 나간다. 붙잡은 것이 있으면 그쪽으로, 없으면 yaw 쪽으로 간다. */
  private launch(yaw: number): void {
    this.go('assault');
    if (this.hunted) this.toward(this.hunted, this.dashDir);
    else this.dashDir.set(Math.sin(yaw), 0, Math.cos(yaw));
    this.emit({ type: 'assault', dir: this.dashDir.clone() });
    this.sear('jets', COST.assault);
  }

  /** 돌격 분사로 난다. 옆으로는 휘고, 물러서려 하면 그친다. */
  private rush(dt: number, intent: Intent, wish: Vector3): void {
    const a = this.heroActor;
    const { hunted, prey } = this;
    const want = hunted ? this.toward(hunted, new Vector3()) : new Vector3(wish.x, intent.rise ? 0.5 : 0, wish.z);
    if (want.lengthSq() < 0.02) want.copy(this.dashDir).setY(0);
    const ahead = wish.x * want.x + wish.z * want.z;
    if (hunted) {
      const to = this.bearing(hunted);
      const across = wish.x * Math.cos(to) - wish.z * Math.sin(to);
      want.x += Math.cos(to) * across * 0.62;
      want.z -= Math.sin(to) * across * 0.62;
      if (intent.rise) want.y += 0.4;
    }
    this.dashDir.lerp(want.normalize(), follow(RUSH.turn, dt)).normalize();
    const speed = RUSH.speed * this.tune.boost;
    a.velocity.copy(this.dashDir).multiplyScalar(lerp(speed * 0.62, speed, Math.min(this.heroT / 0.16, 1)));
    // 땅에 배를 긁지 않게 조금 띄운다
    const low = this.floor(a) + 2.2;
    if (a.position.y < low) a.velocity.y = Math.max(a.velocity.y, (low - a.position.y) * 8);
    if (hunted) this.watch(14, dt, hunted);
    else this.turn(a, Math.atan2(this.dashDir.x, this.dashDir.z), 10, dt);
    this.burn(ENERGY.assault * this.tune.body.burn, dt);
    Object.assign(a.target, ASSAULT);
    const side = (a.velocity.x * Math.cos(a.yaw) - a.velocity.z * Math.sin(a.yaw)) / speed;
    a.target.hz = -side * 30;
    a.settle = 15;
    if (prey?.cuttable && this.away < this.room + RUSH.kick && Math.abs(this.climbTo) < TALL - 4) return this.boot(prey);
    if (!intent.assault || this.energy.dry || ahead < -0.5) this.go('free');
  }

  /** 돌격한 몸으로 걷어차고 튕겨 나온다. */
  private boot(prey: Prey): void {
    const a = this.heroActor;
    const dir = this.dashDir.clone();
    const at = prey.core(new Vector3()).addScaledVector(dir, -prey.girth * 0.8);
    this.go('kick');
    a.play(KICK);
    a.velocity.set(-dir.x * 20, 9, -dir.z * 20);
    this.emit({ type: 'kick', who: prey.who, at, dir });
    this.sear('legs', COST.kick);
    this.stop(0.11);
    this.slowdown(BITE.slow, 0.11 + BITE.seconds);
    const push = dir.clone().setY(0).normalize();
    const force = this.tune.drive * this.tune.body.boot;
    if (prey instanceof Troop) {
      const open = this.laden(prey);
      this.troops.wound(prey, { damage: BOOT.damage * force, impact: BOOT.impact * force, at, dir: push, clean: false, open: this.tune.punish });
      if (open) this.pry(prey, BOOT.damage, false, at, push);
      return;
    }
    this.grasp();
    this.carve(BOOT.damage, at, push);
    this.foeSlide.addScaledVector(push, 24);
    this.foeActor.rig.jolt(-300, 0, 0, 7);
    this.wound({ damage: BOOT.damage * force, impact: BOOT.impact * force, clean: false });
  }

  /** 땅과 지붕을 떠나고 밟는다. */
  private lift(a: Actor, dt: number, who: 'hero' | 'foe'): void {
    const { position: p, velocity: v } = a;
    // 돌격하던 기세로도 천장을 넘지 못한다
    if (who === 'hero' && p.y > FLIGHT.ceiling - HUSH) v.y = Math.min(v.y, RUSH.speed * this.tune.boost * this.headroom);
    if (!this.settles(p, v, dt, who === 'hero' ? HERO_RADIUS : FOE_RADIUS)) {
      a.flying = true;
      return;
    }
    if (!a.flying) return;
    a.flying = false;
    const speed = -a.velocity.y;
    a.velocity.y = 0;
    if (speed <= 4) return;
    a.rig.jolt(speed * 3.2, 0, 0, speed * 0.42);
    // 다리가 받치는 것보다 무겁게 실었으면 내려앉은 자리에서 잠깐 발이 묶인다
    if (who === 'hero') this.stuckUntil = this.time + this.tune.body.stall;
    this.emit({ type: 'touch', who, speed });
  }

  /** p를 위아래로 한 걸음 옮긴다. 땅이나 지붕을 딛고 있으면 true. */
  private settles(p: Vector3, v: Vector3, dt: number, girth: number): boolean {
    const floor = this.terrain.floor(p.x, p.z, p.y, girth);
    const was = p.y;
    p.y += v.y * dt;
    if (v.y > 0) {
      // 고가 아래처럼 머리가 막힌 곳에서는 거기까지만 오른다
      const lid = this.terrain.ceiling(p.x, p.z, was, girth, BODY);
      if (p.y > lid) {
        p.y = Math.max(was, lid);
        v.y = 0;
      }
    }
    // 막 박찬 걸음은 아주 짧을 수 있다. 솟는 중이면 높이가 얼마든 떠난 것이다
    if (p.y > floor + 0.05 || v.y > 0) return false;
    p.y = floor;
    return true;
  }

  /** 위아래의 적에게 몸과 고개를 겨눈다. */
  private level(dt: number): void {
    const a = this.heroActor;
    const up = this.heeded ? Math.atan2(this.climbTo, Math.max(this.away, 8)) : 0;
    const { mode } = this.hero;
    const share = mode === 'attack' || mode === 'chase' || mode === 'assault' || mode === 'coil' ? 0.85 : 0.4;
    const want = a.flying ? -clamp(up, -0.8, 0.8) * share : 0;
    a.pitch = lerp(a.pitch, want, follow(9, dt));
    a.rig.gaze = lerp(a.rig.gaze, clamp(up + a.pitch, -0.6, 0.7) / DEG, follow(8, dt));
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
    if (mode !== 'attack' && mode !== 'reel' && mode !== 'kick' && mode !== 'down') this.heroActor.stop();
    // 돌격하던 기세는 그대로 이어 벨 때만 실린다
    if (mode !== 'chase' && mode !== 'attack') this.surging = this.ramming = false;
    // 쏘기 전에 피하거나 맞으면 포를 거둔다
    if (mode === 'dash' || mode === 'reel' || mode === 'down') this.shotIn = Infinity;
  }

  /** 칼을 휘두른다. 멀거나 높이가 어긋나면 먼저 날아든다. */
  private draw(index: number): void {
    this.slashAt = -9;
    this.surging = this.hero.mode === 'assault';
    const { prey } = this;
    const near = COMBO[index]!.lunge[2] * 2.4 + this.room;
    const far = prey?.cuttable && this.sightRange < HUNT.reach && (this.away > near || Math.abs(this.climbTo) > 5);
    if (!prey || !far || !this.spend(ENERGY.chase)) return this.begin(index);
    this.next = index;
    this.go('chase');
    this.emit({ type: 'chase', dir: this.toward(prey, new Vector3()) });
  }

  /** 여명에서 겨누는 것으로 향하는 방향. */
  private toward(prey: Prey, out: Vector3): Vector3 {
    const a = this.heroActor.position;
    return out.set(prey.at.x - a.x, prey.level - a.y, prey.at.z - a.z).normalize();
  }

  private begin(index: number | 'flash'): void {
    const attack = index === 'flash' ? FLASH : COMBO[index]!;
    this.ramming = this.has('ram') && this.surging;
    this.startled = index === 'flash';
    if (this.startled) this.startle();
    this.go('attack');
    this.attack = attack;
    this.strike = attack.clip.name as Strike;
    this.hero.combo = index === 'flash' ? 0 : index;
    this.landed = false;
    this.swung = false;
    this.cut.clear();
    const [t0, t1, reach] = attack.lunge;
    // 멀면 더 파고들고, 가까우면 앞에서 멈춘다
    const gap = this.cornered ? this.away - this.room - 0.6 : reach;
    this.lunge = index === 'flash' ? clamp(this.away + 13, reach, FLASH_REACH) / (t1 - t0) : clamp(gap, 0, reach * 2.4) / (t1 - t0);
    this.lungeY = index === 'flash' && this.away < FLASH_REACH ? clamp(this.climbTo, -FLIGHT.ceiling, FLASH_CLIMB) / (t1 - t0) : 0;
    if (this.strike === 'crash' || this.strike === 'flash') this.hero.heat = attack.chain + REST[this.strike] * EDGES[this.tune.kit.edge].rest;
    this.heroActor.play(attack.clip);
    this.grasp();
    this.sear('blade', COST.swing[this.strike]);
    if (index === 'flash') {
      this.sear('core', COST.surge);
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
    // 누르고 있으면 치켜든 칼을 그대로 허리로 감는다
    if (!this.startled && this.gripping) return this.wind();
    if (!this.startled && (!this.holding || this.clock - this.chargeAt >= HOLD_LATEST)) {
      this.startled = true;
      this.startle();
    }
    const prey = this.cornered;
    if (t < t0 + AIMING && prey) this.watch(20, dt, prey);
    else if (t < t0 && moving) this.turn(a, Math.atan2(wish.x, wish.z), 14, dt);
    let speed = 0;
    if (t >= t0 && t < t1) {
      speed = this.lunge * a.pace;
      if (this.strike !== 'flash' && this.away < this.room + 0.3) speed = 0;
    }
    if (speed > 0) a.velocity.set(Math.sin(a.yaw) * speed, a.velocity.y, Math.cos(a.yaw) * speed);
    else this.brake(a, BRAKE, dt);
    // 떠서 벨 때는 적의 높이로 끌려간다. 베는 동안에는 떨어지지 않는다
    if (this.strike === 'flash') a.velocity.y = speed > 0 ? this.lungeY : 0;
    else a.velocity.y = prey?.cuttable && t < attack.hit[1] ? clamp(this.climbTo * 11, -78, 60) : 0;
    // 누른 채라면 아직 벨지 모을지 모른다. 모으려고 든 칼에서 휘두르는 소리가 새지 않게 기다린다
    if (!this.swung && this.startled && t >= attack.hit[0] - (this.strike === 'flash' ? 0.03 : SWISH)) {
      this.swung = true;
      this.emit({ type: 'swing', who: 'hero', move: this.strike });
      if (this.strike === 'flash') this.passThrough();
    }
    if (t >= attack.chain) {
      // 무너진 상대 앞에서는 앞의 칼을 쥔 채로도 곧바로 모은다
      if (this.holding && this.clock - this.chargeAt >= HOLD && this.prey?.stunned && this.strike !== 'flash') return this.wind();
      const next = this.strike === 'flash' ? 0 : (this.hero.combo + 1) % COMBO.length;
      if (this.wants(this.slashAt) && (next > 0 || this.edged)) return this.draw(next);
      if (moving || t >= attack.clip.duration) this.go('free');
    }
  }

  /** 상대가 모아 베기가 닿는 거리와 높이에 있나. */
  private get flashReaches(): boolean {
    const climb = this.foeLift - this.heroActor.position.y;
    const left = this.lungeY * Math.max(this.attack!.lunge[1] - this.heroT, 0);
    return this.foeInReach && this.distance < FLASH_REACH && Math.abs(climb - left) < TALL - 2;
  }

  /** 모아 베기로 지나갈 길. 실제로 움직일 때와 똑같이 벽을 타고 미끄러지고 지붕에서 내려선다. */
  private get course(): Vector3[] {
    const a = this.heroActor;
    const [t0, t1] = this.attack!.lunge;
    const prey = this.cornered;
    const p = a.position.clone();
    const v = new Vector3();
    const road = [p.clone()];
    let { yaw } = a;
    for (let t = this.heroT; t < t1 || Math.hypot(v.x, v.z) > 1; t += STEP) {
      if (t < t0 + AIMING && prey) yaw = wrapAngle(yaw + wrapAngle(Math.atan2(prey.at.x - p.x, prey.at.z - p.z) - yaw) * follow(20, STEP));
      if (t < t1) v.set(Math.sin(yaw) * this.lunge, this.lungeY, Math.cos(yaw) * this.lunge);
      else v.multiplyScalar(Math.exp(-BRAKE * STEP)).setY(0);
      this.settles(p, v, STEP, HERO_RADIUS);
      const wall = this.slips(p, v, STEP, HERO_RADIUS);
      if (wall) along(v, wall);
      this.terrain.hold(p);
      road.push(p.clone());
    }
    return road;
  }

  /**
   * 길에 걸린 것들. 지나치는 차례다. 칼은 지나는 높이에서 내려서는(솟는) 높이까지를 훑으므로, 바로 위에서 내리꽂혀도 벤다.
   * 사이를 덩어리가 막은 것과 등 뒤에 둔 것은 베이지 않는다. 겨누던 것과는 몸이 겹쳐 있어도 벤다.
   */
  private crossed(road: readonly Vector3[], list: readonly Prey[]): Prey[] {
    const on = new Set<Prey>();
    const goal = road.at(-1)!.y;
    const chest = new Vector3();
    const core = new Vector3();
    for (let i = 1; i < road.length; i++) {
      const [from, to] = [road[i - 1]!, road[i]!];
      const [x, z] = [to.x - from.x, to.z - from.z];
      const long = x * x + z * z || 1;
      for (const p of list) {
        if (!p.cuttable || on.has(p)) continue;
        const ahead = ((p.at.x - from.x) * x + (p.at.z - from.z) * z) / long;
        if (p !== this.prey && ahead * Math.sqrt(long) < -p.girth) continue;
        const k = clamp(ahead, 0, 1);
        chest.lerpVectors(from, to, k);
        const [low, high] = [Math.min(chest.y, goal), Math.max(chest.y, goal)];
        if (Math.hypot(chest.x - p.at.x, chest.z - p.at.z) > p.girth + SWATH || p.level < low - TALL + 2 || p.level > high + TALL - 2) continue;
        chest.y += TALL / 2;
        if (this.terrain.clear(chest, p.core(core))) on.add(p);
      }
    }
    return [...on];
  }

  /** 칼이 식었나. 균형이 무너진 적 앞에서는 기다리지 않는다. */
  private get edged(): boolean {
    return this.hero.heat <= 0 || this.prey?.stunned === true;
  }

  /** 옆으로 가던 힘만 줄인다. */
  private brake(a: Actor, rate: number, dt: number): void {
    const k = Math.exp(-rate * dt);
    a.velocity.x *= k;
    a.velocity.z *= k;
  }

  /** 스쳐 지나간다. 벤 자리는 한 박자 뒤에 터진다. */
  private passThrough(): void {
    const a = this.heroActor;
    const dir = new Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw));
    const road = this.course;
    const end = road.at(-1)!;
    const on = [...(this.flashReaches ? this.crossed(road, [this.rivalPrey]) : []), ...this.crossed(road, this.troops.list)];
    if (on.length === 0) return;
    const scale = this.surge();
    const normal = new Vector3(dir.z * 0.16, 1, -dir.x * 0.16).normalize();
    // 여럿을 지나쳤으면 지나친 차례로 잇달아 터진다
    on.forEach((prey, i) => {
      const seam = prey === this.rivalPrey ? this.seal() : prey instanceof Troop && this.laden(prey) ? 'cargo' : null;
      this.late.push({ at: this.time + 0.44 + i * 0.07, move: 'flash', scale, dir, normal, on: prey, seam });
    });
    this.emit({ type: 'graze', who: on[0]!.who, great: on.some((p) => p.great), at: on[0]!.core(new Vector3()), dir: dir.clone(), end });
  }

  private lateCuts(): void {
    if (!this.late.some((c) => this.time >= c.at)) return;
    const due = this.late.filter((c) => this.time >= c.at);
    this.late = this.late.filter((c) => this.time < c.at);
    // 여럿이 함께 다시 베여도 특성이 돈 것은 한 번이다
    if (due.some((c) => c.move === 'crash' && !c.on.gone)) this.emit({ type: 'trait', trait: 'echo' });
    for (const c of due) {
      if (c.on.gone) continue;
      const at = c.on.core(new Vector3());
      if (c.on instanceof Troop) this.damageTroop(c.on, c.move, at, c.dir, c.normal, c.scale, c.seam === 'cargo');
      else this.damageFoe(c.move, at, c.dir, c.normal, c.scale, c.seam === 'cargo' ? null : c.seam);
    }
  }

  private steer(wish: Vector3, speed: number, rate: number, dt: number): void {
    const v = this.heroActor.velocity;
    const k = follow(rate, dt);
    const { heeded } = this;
    const to = heeded ? this.bearing(heeded) : 0;
    // 무너진 상대의 둘레는 마음껏 돈다. 어느 쪽에 서느냐가 무엇을 뜯을지를 정한다
    const most = heeded ? ORBIT * Math.max(this.away, heeded.great && !heeded.stunned ? 0 : ORBIT_LEAST) : Infinity;
    /** 둘레를 도는 빠르기에서 한도를 넘은 만큼. */
    const over = (x: number, z: number): number => {
      const across = x * Math.cos(to) - z * Math.sin(to);
      return across - clamp(across, -most, most);
    };
    const x = wish.x * speed;
    const z = wish.z * speed;
    const asked = over(x, z);
    v.x = lerp(v.x, x - Math.cos(to) * asked + this.slide.x, k);
    v.z = lerp(v.z, z + Math.sin(to) * asked + this.slide.z, k);
    // 도는 동안에는 조금 전에 안으로 밀던 힘이 옆으로 새어 들어온다
    const leaked = over(v.x - this.slide.x, v.z - this.slide.z) * follow(16, dt);
    v.x -= Math.cos(to) * leaked;
    v.z += Math.sin(to) * leaked;
  }

  private turn(a: Actor, yaw: number, rate: number, dt: number): void {
    a.yaw = wrapAngle(a.yaw + wrapAngle(yaw - a.yaw) * follow(rate, dt));
  }

  /** 움직이는 쪽으로 몸을 기울인다. */
  private lean(moving: boolean, rise: boolean): void {
    const a = this.heroActor;
    const speed = Math.hypot(a.velocity.x, a.velocity.z);
    const riding = !a.flying && moving && speed > WALKING;
    const base = a.flying ? (rise && speed < 30 ? RISE : moving ? AIR : SINK) : riding ? BOOST : this.skidding ? SKID : STAND;
    Object.assign(a.target, base);
    if (speed < 1.5) return;
    const c = Math.cos(a.yaw);
    const s = Math.sin(a.yaw);
    const fwd = (a.velocity.x * s + a.velocity.z * c) / speed;
    const side = (a.velocity.x * c - a.velocity.z * s) / speed;
    const t = a.target;
    if (a.flying) {
      const k = Math.min(speed / WING, 1.2);
      t.hx = lerp(base.hx * 0.3, base.hx, fwd * 0.5 + 0.5) - (fwd < 0 ? 14 * k : 0);
      t.hz = -side * 24 * k;
      t.wz = -side * 7 * k;
      t.nz = side * 18 * k;
      // 다리는 가는 쪽의 반대로 흐른다
      t.lx -= side * 1.9 * k;
      t.rx -= side * 1.9 * k;
      if (fwd < 0) {
        t.lz -= fwd * 3.2 * k;
        t.rz -= fwd * 3.2 * k;
        t.lp *= 0.5;
        t.rp *= 0.6;
      }
      if (rise) t.bo = 1;
      return;
    }
    if (riding) {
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

  // ---- 여명의 사격 ----

  /** 왼팔을 들어 겨눈다. */
  private sight(dt: number, intent: Intent): void {
    const { rig } = this.heroActor;
    const { prey } = this;
    const able = (prey !== null || this.roaming) && ARMED.has(this.hero.mode);
    this.aimLeft = able && (intent.fire || this.wants(this.fireAt)) ? 0.5 : this.aimLeft - dt;
    const on = able && this.aimLeft > 0;
    rig.sight.on = lerp(rig.sight.on, on ? 1 : 0, follow(on ? 28 : 9, dt));
    if (rig.sight.on < 0.01) return;
    const at = this.focus(new Vector3()).sub(this.heroActor.heart(new Vector3()));
    rig.sight.dir.copy(this.heroActor.inward(at));
  }

  /** 겨누는 곳. 겨눌 것이 없으면 보는 쪽의 앞이다. */
  private focus(out: Vector3): Vector3 {
    const { prey } = this;
    if (prey) return prey.core(out);
    return this.heroActor.heart(out).add(new Vector3(Math.sin(this.look) * BLIND, 0, Math.cos(this.look) * BLIND));
  }

  /** 총구에서, 겨누는 것이 갈 자리로 향하는 방향. */
  private lead(from: Vector3, speed: number): Vector3 {
    const { prey } = this;
    const at = this.focus(new Vector3());
    if (prey) {
      const t = at.distanceTo(from) / speed;
      at.addScaledVector(prey.v, t).addScaledVector(prey.shove, t);
    }
    return at.sub(from).normalize();
  }

  private shoot(dt: number, intent: Intent): void {
    const { rack, heroActor: a, hero } = this;
    rack.tick(dt, this.tune.body.reload, (mount) => this.emit({ type: 'loaded', mount }));
    const { able } = this;
    if (this.wants(this.podAt) && hero.mode !== 'down' && hero.mode !== 'reel') {
      this.podAt = -9;
      if (!able || !rack.loose()) this.emit({ type: 'click', mount: 'pod' });
      else {
        this.sear('shoulders', COST.volley);
        this.seek = this.aim.held ? [this.prey!] : this.aim.ahead(this.preys, a.trunk(new Vector3()), this.look, this.terrain, SPLIT);
      }
    }
    const fresh = this.wants(this.fireAt);
    if ((intent.fire || fresh) && able && !this.grafting && ARMED.has(hero.mode)) {
      if (rack.reloading) {
        if (fresh) this.emit({ type: 'click', mount: 'gun' });
        this.fireAt = -9;
      } else if (a.rig.sight.on > 0.35 && rack.pull()) {
        this.fireAt = -9;
        this.fireGun();
      }
    }
    if (!able) {
      this.shotIn = Infinity;
      return;
    }
    for (let nth = rack.shed(); nth !== null; nth = rack.shed()) this.loosen(nth);
    this.shotIn -= dt;
    if (this.shotIn > 0) return;
    this.shotIn = Infinity;
    rack.spendCannon();
    this.fireCannon();
  }

  private fireGun(): void {
    const { gun } = this.rack;
    const { power } = this.tune.kit.gun;
    const a = this.heroActor;
    const at = a.spot('foreL', GUN_MUZZLE, new Vector3());
    const dir = this.lead(at, gun.round.speed);
    const force = this.hero.mode === 'assault' ? this.tune.drive * RUSH_FORCE : this.tune.crush;
    for (let i = 0; i < gun.pellets; i++) this.rounds.launch('hero', gun.round, a.trunk(new Vector3()), at, this.scatter(dir, gun.spread), power, force);
    a.rig.recoil(gun.pellets > 1 ? 210 : gun.round.kind === 'bolt' ? 95 : 62);
    this.emit({ type: 'shot', who: 'hero', kind: gun.round.kind, at, dir, nth: this.rack.left, mount: 'gun' });
    this.sear('arms', COST.magazine / gun.mag);
  }

  private loosen(nth: number): void {
    const { pod } = this.rack;
    const a = this.heroActor;
    const at = a.spot('chest', podCell(pod.count, nth), new Vector3());
    const fan = pod.count > 1 ? (nth / (pod.count - 1)) * 2 - 1 : 0;
    const dir = a.outward(new Vector3(0.25 + fan * 0.6, 1, -0.1 - Math.abs(fan) * 0.25)).normalize();
    this.rounds.launch('hero', pod.round, a.trunk(new Vector3()), at, this.scatter(dir, 0.08), this.tune.kit.pod.power, this.tune.crush, this.seek.length ? this.seek[nth % this.seek.length]! : null);
    this.emit({ type: 'shot', who: 'hero', kind: pod.round.kind, at, dir, nth, mount: 'pod' });
  }

  private fireCannon(): void {
    const { cannon } = this.rack;
    const a = this.heroActor;
    const at = a.spot('chest', CANNON.axis, new Vector3());
    const dir = this.lead(at, cannon.round.speed);
    at.addScaledVector(dir, CANNON.reach);
    this.rounds.launch('hero', cannon.round, a.trunk(new Vector3()), at, dir, this.tune.kit.cannon.power, this.tune.crush);
    // 되미는 힘으로 두 발이 땅을 긁으며 밀려난다. 칼을 쓰던 중이면 파고드는 힘이 이긴다
    if (!CUTTING.has(this.hero.mode)) {
      this.slide.set(-dir.x, 0, -dir.z).normalize().multiplyScalar(cannon.kick);
      a.velocity.x += this.slide.x;
      a.velocity.z += this.slide.z;
    }
    a.rig.jolt(-170, -120, 40, 2);
    this.emit({ type: 'shot', who: 'hero', kind: cannon.round.kind, at, dir, nth: 0, mount: 'cannon' });
    this.sear('back', COST.cannon);
  }

  /** 방향을 조금 흩뜨린다. */
  private scatter(dir: Vector3, spread: number): Vector3 {
    const r = (): number => (this.random() + this.random() - 1) * spread * 1.4;
    return new Vector3(dir.x + r(), dir.y + r(), dir.z + r()).normalize();
  }

  /** 쏜 것들과 파동을 움직인다. */
  private fly(dt: number): void {
    const { self, terrain } = this;
    const a = this.heroActor;
    self.at.copy(a.position);
    self.v.copy(a.velocity);
    // 순간 회피로 튀는 찰나에는 무엇도 닿지 않는다
    const safe = this.hero.mode === 'down' || (this.hero.mode === 'dash' && this.heroT < DASH_GRACE) || (this.flashing && this.heroT < FLASH_SAFE);
    const marks: Mark[] = safe ? [] : [self];
    if (this.foeAlive && this.foe.mode !== 'drop') marks.push(this.rivalPrey);
    marks.push(...this.troops.list.filter((t) => t.exposed));
    this.rounds.step(dt, marks, terrain, this.report);
    for (const ring of this.rounds.rings) {
      if (ring.passed) continue;
      const d = Math.hypot(a.position.x - ring.at.x, a.position.z - ring.at.z);
      if (ring.r > d + 3) ring.passed = true;
      else if (!safe && Math.abs(ring.r - d) < 2.4 && Math.abs(a.position.y - ring.at.y) < ring.high) {
        ring.passed = true;
        // 벽 뒤까지는 퍼지지 못한다
        if (!terrain.clear(ring.at.clone().setY(ring.at.y + 2), a.position.clone().setY(a.position.y + 2))) continue;
        const dir = new Vector3(a.position.x - ring.at.x, 0, a.position.z - ring.at.z).normalize();
        const at = a.position.clone().setY(a.position.y + 3);
        const damage = this.loss(ring.damage);
        this.emit({ type: 'scour', at, dir, damage });
        this.rattle(damage, ring.impact, at, dir);
      }
    }
  }

  /** 여명이 쏜 것이 적에게 맞았다. */
  private pierce(r: Round, at: Vector3, share: number): void {
    if (!this.foeAlive) return;
    const { spec } = r;
    const dir = r.v.clone().normalize();
    const push = dir.clone().setY(0).normalize();
    const heavy = spec.damage > 100;
    const jolt = clamp(spec.damage * 1.5, 9, 260) * share;
    const yaw = this.random() - 0.5;
    this.foeActor.rig.jolt(-jolt, yaw * jolt, yaw * jolt * 0.6, heavy ? 6 : 0);
    this.foeSlide.addScaledVector(push, clamp(spec.damage * 0.1, 0, 20) * share);
    // 무거운 한 발은 칼처럼 박힌다
    if (heavy) this.stop(0.07);
    const damage = spec.damage * r.power * share;
    this.emit({ type: 'bite', who: 'foe', kind: spec.kind, at, dir, damage, blast: spec.blast ?? 0 });
    this.wound({ damage, impact: spec.impact * r.force * share, clean: false });
  }

  /** 옆으로 나아간다. 벽에서는 미끄러지고, 싸움터 밖으로는 나가지 못한다. */
  private drift(a: Actor, dt: number, who: 'hero' | 'foe', shove?: Vector3): void {
    const { position: p, velocity: v } = a;
    const girth = who === 'hero' ? HERO_RADIUS : FOE_RADIUS;
    const wall = this.slips(p, v, dt, girth, shove);
    if (wall) {
      const into = along(v, wall);
      if (who === 'hero' && !this.pressed && -into > CLASH) this.emit({ type: 'bump', at: a.heart(new Vector3()).addScaledVector(wall, -girth), normal: wall.clone(), speed: -into });
    }
    if (who === 'hero') this.pressed = wall !== null;
    if (this.terrain.hold(p) && who === 'hero' && this.roaming) this.emit({ type: 'edge' });
  }

  /** p를 옆으로 한 걸음 옮긴다. 벽에 닿았으면 벽의 바깥 방향을 돌려준다. */
  private slips(p: Vector3, v: Vector3, dt: number, girth: number, shove?: Vector3): Vector3 | null {
    const was = p.clone();
    if (shove) p.addScaledVector(shove, dt);
    p.x += v.x * dt;
    p.z += v.z * dt;
    const goal = p.clone();
    const count = Math.ceil(Math.hypot(goal.x - was.x, goal.z - was.z) / STRIDE);
    let wall: Vector3 | null = null;
    if (count <= 1) wall = this.terrain.push(p, was, girth, BODY);
    else {
      const [sx, sz] = [(goal.x - was.x) / count, (goal.z - was.z) / count];
      p.x = was.x;
      p.z = was.z;
      for (let i = 0; i < count && !wall; i++) {
        was.copy(p);
        p.x += sx;
        p.z += sz;
        wall = this.terrain.push(p, was, girth, BODY);
      }
      // 부딪히지 않았으면 나눠 더하며 생긴 셈의 어긋남을 버린다
      if (!wall) p.copy(goal);
    }
    return wall;
  }

  /** 몸과 몸이 겹치지 않게 벌린다. */
  private separate(): void {
    const { heroActor: h } = this;
    const a = h.position;
    const was = a.clone();
    for (const t of this.troops.list) {
      if (t.gone || t.spec.move.how === 'hover' || a.y > t.at.y + t.hi || a.y + TALL < t.at.y || this.flashing) continue;
      const d = Math.max(Math.hypot(a.x - t.at.x, a.z - t.at.z), 0.01);
      const min = t.girth + HERO_RADIUS + 0.6;
      if (d >= min) continue;
      // 가벼운 것은 밀쳐 내고, 큰 것 앞에서는 여명이 밀려난다
      const firm = t.great || t.spec.move.how === 'stand';
      const [on, from] = firm ? [a, was] : [t.at, t.at.clone()];
      // 위에서 내려와 겹쳤으면 어느 쪽이든 조금씩 비켜난다. 이번 걸음에 파고든 만큼은 다 밀어내서, 달려도 뚫지 못한다
      const before = Math.hypot(this.origin.x - t.at.x, this.origin.z - t.at.z);
      const by = (Math.min(min - d, Math.max(before - d, 0) + EASE) / d) * (firm ? 1 : -1);
      on.x += (a.x - t.at.x) * by;
      on.z += (a.z - t.at.z) * by;
      this.terrain.push(on, from, firm ? HERO_RADIUS : t.girth, BODY);
      if (firm) this.terrain.hold(a);
    }
    if (this.foe.mode === 'away' || this.foe.mode === 'gone' || this.flashing || Math.abs(a.y - this.foeLift) > TALL || this.blow?.through) return;
    const b = this.foeActor.position;
    const d = Math.max(this.distance, 0.01);
    const min = this.foe.mode === 'fall' ? GAP + 2.2 : this.hero.mode === 'dash' ? 4 : GAP - 0.4;
    if (d >= min) return;
    const k = (min - d) / d;
    a.x += (a.x - b.x) * k;
    a.z += (a.z - b.z) * k;
    this.terrain.push(a, was, HERO_RADIUS, BODY);
    this.terrain.hold(a);
  }

  private heroBlade(): void {
    const attack = this.attack;
    if (!attack || this.strike === 'flash') return;
    const [t0, t1] = attack.hit;
    if (this.heroT < t0 || this.heroT > t1 + STEP) return;
    const soil = this.floor(this.heroActor);
    if (this.strike === 'crash' && this.tip.y < soil + 0.8 && this.prevTip.y >= soil + 0.8) this.emit({ type: 'plow', at: new Vector3(this.tip.x, soil, this.tip.z), power: attack.power * (this.has('quake') ? EXTRA.quake : 1) });
    this.reap();
    if (this.landed || !this.foeInReach) return;
    const p = this.foeActor.position;
    const lift = this.foeLift;
    const hit = nearest(this.base, this.tip, p.x, p.z, lift + 1, lift + 18);
    if (hit.gap > FOE_RADIUS + 0.6) return;
    const [at, dir, normal] = this.slice(new Vector3(p.x, clamp(hit.point.y, lift + 4, lift + 14), p.z), FOE_RADIUS);
    this.damageFoe(this.strike, at, dir, normal, this.land());
    this.echo(this.rivalPrey, dir, normal);
  }

  /** 겹날이 있으면 내리찍은 것이 한 박자 뒤에 한 번 더 베인다. */
  private echo(on: Prey, dir: Vector3, normal: Vector3): void {
    if (this.strike !== 'crash' || !this.has('echo') || on.gone) return;
    this.late.push({ at: this.time + EXTRA.echoDelay, move: 'crash', scale: EXTRA.echo, dir: dir.clone(), normal: new Vector3(-normal.x, normal.y, -normal.z), on, seam: null });
  }

  /** 칼이 균형을 깎는 힘. 여진은 땅을 찍은 베기에만 실린다. 겹날은 땅을 다시 찍지 않는다. */
  private shock(move: Strike, scale: number): number {
    const { tune } = this;
    return DAMAGE[move][1] * scale * tune.crush * EDGES[tune.kit.edge].crush * (move === 'crash' && scale >= 1 && this.has('quake') ? EXTRA.quake : 1);
  }

  /** 지금 휘두르는 칼에 닿은 잡졸을 모두 벤다. 한 번 휘두르면 하나를 한 번만 벤다. */
  private reap(): void {
    for (const t of this.troops.list) {
      if (!t.cuttable || this.cut.has(t)) continue;
      const hit = nearest(this.base, this.tip, t.at.x, t.at.z, t.at.y + t.lo - 1, t.at.y + t.hi + 1);
      if (hit.gap > t.girth + 1.4) continue;
      this.cut.add(t);
      const [at, dir, normal] = this.slice(t.core(new Vector3()), t.girth);
      this.damageTroop(t, this.strike, at, dir, normal, this.land());
      this.echo(t, dir, normal);
    }
  }

  /** 칼이 지나간 결. 닿은 자리와 방향, 베인 면을 돌려준다. */
  private slice(core: Vector3, girth: number): [at: Vector3, dir: Vector3, normal: Vector3] {
    const a = this.heroActor.position;
    const dir = this.tip.clone().sub(this.prevTip).normalize();
    const out = new Vector3(a.x - core.x, 0, a.z - core.z).normalize();
    const along = this.tip.clone().sub(this.base).normalize();
    return [core.clone().addScaledVector(out, girth * 0.75), dir, new Vector3().crossVectors(along, dir).normalize()];
  }

  /** 이번 휘두르기가 처음 닿았다. 실린 배수를 정하고, 함께 베이는 것에도 똑같이 싣는다. */
  private land(): number {
    if (!this.landed) this.edge = this.surge();
    this.landed = true;
    return this.edge;
  }

  /** 잡졸이 칼에 베였다. sealed는 모아치기가 스친 순간에 짐이 갈릴 수 있었나다. */
  private damageTroop(t: Troop, move: Strike, at: Vector3, dir: Vector3, normal: Vector3, scale: number, sealed = false): void {
    const { tune } = this;
    const [damage] = DAMAGE[move];
    const heavy = move === 'crash' || move === 'flash';
    const clean = move === 'flash';
    this.hero.hits++;
    // 얇은 것을 베면 짧게 걸린다
    const pause = PAUSE[move] * (t.great ? 1 : 0.7);
    this.stop(pause);
    if (this.slowLeft < pause + BITE.seconds) this.slowdown(BITE.slow, pause + BITE.seconds);
    this.emit({ type: 'hit', who: 'troop', move, at, dir, normal, power: damage / 100, heavy });
    const push = clean ? dir.clone() : new Vector3(t.at.x - this.heroActor.position.x, 0, t.at.z - this.heroActor.position.z).normalize();
    // 막 무너뜨린 칼이 짐까지 가르지는 않는다
    const open = clean ? sealed : this.laden(t);
    this.troops.wound(t, { damage: damage * scale * (clean ? tune.output : tune.attack), impact: this.shock(move, scale), at, dir: push, clean, open: tune.punish });
    if (open) this.pry(t, damage * Math.min(scale, 1), clean, at, push);
  }

  /** 여명이 쏜 것이 잡졸에게 맞았다. */
  private riddle(t: Troop, r: Round, at: Vector3, share: number): void {
    if (t.gone) return;
    const { spec } = r;
    const dir = r.v.clone().normalize();
    const damage = spec.damage * r.power * share;
    this.emit({ type: 'bite', who: 'troop', kind: spec.kind, at, dir, damage, blast: spec.blast ?? 0 });
    this.troops.wound(t, { damage, impact: spec.impact * r.force * share, at, dir: dir.clone().setY(0).normalize(), clean: false, open: this.tune.punish });
  }

  /** 돌입과 잔상이 이번 베기에 더하는 배수. 한 번 쓰면 사라진다. */
  private surge(): number {
    let k = 1;
    if (this.surging) {
      this.surging = false;
      k *= RUSH_FORCE;
    }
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

  private damageFoe(move: Strike, at: Vector3, dir: Vector3, normal: Vector3, scale: number, seam: TearSlot | null = null): void {
    const { foe, foeActor: a, tune } = this;
    const heavy = move === 'crash' || move === 'flash';
    const force = this.shock(move, scale);
    this.hero.hits++;
    const push = new Vector3(a.position.x - this.heroActor.position.x, 0, a.position.z - this.heroActor.position.z).normalize();
    if (move === 'flash') push.copy(dir);
    this.foeSlide.addScaledVector(push, heavy ? 26 : 9);
    // 벤 방향으로 몸이 돌아간다
    const lx = dir.x * Math.cos(a.yaw) - dir.z * Math.sin(a.yaw);
    const k = heavy ? 1.9 : 1;
    a.rig.jolt((-150 - dir.y * 90) * k * (move === 'crash' ? -1.2 : 1), lx * 260 * k, -lx * 190 * k, heavy ? 9 : 2);
    const pause = PAUSE[move];
    this.stop(pause);
    // 멈췄다가 바로 풀리지 않고, 저항을 뚫고 나간다
    if (this.slowLeft < pause + BITE.seconds) this.slowdown(BITE.slow, pause + BITE.seconds);
    this.emit({ type: 'hit', who: 'foe', move, at, dir, normal, power: DAMAGE[move][0] / 100, heavy });
    const clean = move === 'flash';
    const attacking = foe.mode === 'attack';
    // 내구를 깎기 전에 뜯는다. 마지막 일격으로 가른 것도 떨어진다
    if (seam) this.tear(seam, true, at, push);
    else if (!clean) this.carve(DAMAGE[move][0] * Math.min(scale, 1), at, push);
    this.wound({
      damage: DAMAGE[move][0] * scale * (clean ? tune.output : tune.attack),
      // 읽힌 칼로는 균형을 흔들지 못한다. 모아 베기는 읽어도 막지 못한다
      impact: clean || !foe.reads ? force : 0,
      clean,
    });
    // 때리려는 적은 균형이 바닥나거나 모아 베기를 맞아야 끊긴다. 누르기만 해서는 맞는다.
    // 이음매를 가른 모아치기는 뜯는 것으로 끝난다. 무너뜨리기까지 하면 무너짐 한 번으로 여섯을 다 뜯는다.
    // 한 번 끊긴 상대는 균형이 바닥나기 전까지 또 끊기지 않는다. 모은 칼을 쥐고 기다리기만 해서 이기지 못한다
    if (clean && !seam && attacking && foe.mode === 'attack' && !this.wary) {
      this.topple();
      this.wary = true;
    }
  }

  /** 내구와 균형을 깎고, 무너지거나 쓰러지는 것을 정한다. */
  private wound({ damage, impact, clean }: Wound): void {
    const { foe, foeActor: a } = this;
    const open = foe.mode === 'stagger';
    foe.hp = Math.max(this.issue?.drill ? 1 : 0, foe.hp - damage * (open ? DIRECT * this.tune.punish : 1));
    if (!open && foe.mode !== 'ignite' && impact > 0) {
      foe.poise -= impact;
      this.guardWait = RECOVER.wait;
    }
    if (foe.hp <= 0) {
      // 스쳐 둔 모아치기가 터지기 전에 쓰러져도 가른 것은 떨어진다
      const owed = this.late.find((c) => c.on === this.rivalPrey && c.seam !== null && c.seam !== 'cargo' && !this.lost.has(c.seam));
      if (owed) this.tear(owed.seam as TearSlot, true, this.rivalPrey.core(new Vector3()), owed.dir);
      foe.mode = 'fall';
      this.foeT = 0;
      this.foeAttack = null;
      foe.move = null;
      this.salvos.length = 0;
      a.play(this.spec.fall);
      a.pace = 1;
      this.slowdown(0.22, 0.9);
      this.felled = clean || owed !== undefined;
      this.absolve(this.hero.max);
      this.emit({ type: 'fall', who: 'foe' });
      return;
    }
    if (foe.poise <= 0 && !open && foe.mode !== 'ignite') this.topple();
  }

  /** 적의 균형이 무너진다. */
  private topple(): void {
    const { foe } = this;
    const [first, growth, most] = this.spec.guard;
    this.falls++;
    // 뜯길수록 이를 악물고 버틴다. 한 판에 다 뜯지는 못하니 무엇부터 뜯을지 골라야 한다
    foe.guard = Math.min(first + growth * this.falls, most) * this.threat.guard * (1 + SEAM.brace * this.lost.size);
    foe.poise = foe.guard;
    this.wary = false;
    foe.mode = 'stagger';
    foe.reads = false;
    this.foeT = 0;
    this.foeAttack = null;
    foe.move = null;
    this.salvos.length = 0;
    this.torn = false;
    this.foeActor.play(this.spec.stagger);
    const { duration } = this.spec.stagger;
    this.foeActor.pace = duration / this.reeling;
    if (this.has('linger')) this.emit({ type: 'trait', trait: 'linger' });
    this.absolve(this.hero.max);
    this.emit({ type: 'stagger' });
  }

  /** 무너진 상대가 굳어 있는 시간. */
  private get reeling(): number {
    return this.spec.stagger.duration + (this.has('linger') ? EXTRA.linger : 0);
  }

  // ---- 뜯기 ----

  /** 여명이 상대의 어느 쪽에 섰나(도). 정면이 0, 상대의 왼쪽이 90이다. */
  get azimuth(): number {
    const [a, b] = [this.heroActor.position, this.foeActor.position];
    return wrapAngle(Math.atan2(a.x - b.x, a.z - b.z) - this.foeActor.yaw) / DEG;
  }

  /** 여명이 선 쪽의 이음매를 고른다. 칼을 시작했으면 고른 것을 지킨다. */
  private glint(dt: number): void {
    const { seam, foe } = this;
    if (this.sealed) return;
    const lit = foe.mode === 'stagger' && !this.torn;
    const { mode } = this.hero;
    if (mode === 'attack' || mode === 'kick') this.heldLeft = SEAM.release;
    else this.heldLeft -= dt;
    seam.held &&= lit && this.heldLeft > 0;
    if (seam.held) return;
    const hint = (foe.mode === 'stalk' || foe.mode === 'attack') && foe.poise < foe.guard * SEAM.hint;
    const slot = (lit || hint) && this.range < SEAM.reach ? facing(this.azimuth, this.lost, foe.raged, seam.slot) : null;
    if (slot === seam.slot && lit === seam.lit) return;
    Object.assign(seam, { slot, lit });
    this.emit({ type: 'seam', slot, lit });
  }

  /** 칼을 시작한 순간의 이음매로 고정한다. 모아치기는 상대를 지나쳐 반대편으로 가므로, 고정하지 않으면 엉뚱한 쪽이 갈린다. */
  private grasp(): void {
    const { seam } = this;
    seam.held = seam.lit && seam.slot !== null;
    this.heldLeft = SEAM.release;
  }

  /** 모아치기가 스친 이음매를 터질 때까지 맡아 둔다. */
  private seal(): TearSlot | null {
    const { seam } = this;
    if (!seam.lit || !seam.slot || this.sealed) return null;
    this.sealed = true;
    return seam.slot;
  }

  /** 빛나는 이음매를 가른다. 다 갈라지면 깨진 채로 떨어진다. */
  private carve(amount: number, at: Vector3, dir: Vector3): void {
    const { seam, cracks } = this;
    const { slot } = seam;
    if (!slot || !seam.lit || this.sealed || this.foe.mode !== 'stagger') return;
    cracks[slot] = Math.min(1, cracks[slot] + amount / SEAM.need);
    if (cracks[slot] >= 1) return this.tear(slot, false, at, dir);
    this.emit({ type: 'crack', slot, full: cracks[slot], at: at.clone() });
  }

  /** 뜯긴 자리를 바꾼다. 상대는 잃은 만큼 이를 악물어, 이번 무너짐에서 일어서면 곧바로 더 버틴다. 다시 붙으면 도로 준다. */
  private lack(change: (lost: Set<TearSlot>) => void): void {
    const { foe } = this;
    const firm = (): number => 1 + SEAM.brace * this.lost.size;
    const before = firm();
    change(this.lost as Set<TearSlot>);
    foe.guard *= firm() / before;
    foe.poise *= firm() / before;
  }

  /** 자리 하나가 뜯겨 나간다. 상대는 그 자리의 공격을 잃는다. */
  private tear(slot: TearSlot, clean: boolean, at: Vector3, dir: Vector3): void {
    const { foe } = this;
    this.sealed = this.seam.held = false;
    this.torn = true;
    this.cracks[slot] = 1;
    this.lack((lost) => lost.add(slot));
    if (this.issue?.drill) this.healing.set(slot, REGROW);
    this.salvos = this.salvos.filter((s) => s.needs !== slot);
    // 휘두르던 팔이 뜯기면 그 공격도 끝난다
    if (foe.mode === 'attack' && this.foeAttack?.needs === slot) this.calm(TORN_WAIT);
    // 깨뜨리면 부품이 상하는 만큼 상대도 상한다
    if (!clean) foe.hp = Math.max(this.issue?.drill ? 1 : 0, foe.hp - foe.max * SEAM.smash);
    this.shed(slot, this.rig[slot], clean, at, dir);
  }

  /** 시운전에서 뜯긴 자리가 다시 붙는다. 땅에 남은 같은 부품은 사라진다. */
  private regrow(dt: number): void {
    for (const [slot, left] of this.healing) {
      if (left > dt) {
        this.healing.set(slot, left - dt);
        continue;
      }
      // 몸에 대고 있는 동안에는 기다려 준다
      if (this.hero.graft?.id === this.rig[slot].id) continue;
      this.healing.delete(slot);
      this.lack((lost) => lost.delete(slot));
      this.cracks[slot] = 0;
      this.drops.take(this.rig[slot].id);
      this.foe.hp = this.foe.max;
      this.emit({ type: 'regrow', slot });
    }
  }

  /** 떨어져 나온 부품을 여명 쪽으로 날린다. */
  private shed(site: TearSlot | 'cargo' | 'blade', whole: Part, clean: boolean, at: Vector3, dir: Vector3, from = this.foeActor.position): void {
    const part = clean ? whole : shattered(whole);
    this.emit({ type: 'tear', site, part, clean, at: at.clone(), dir: dir.clone() });
    this.drops.launch(part, clean, at, this.landing(from));
  }

  /** 떨어질 자리. 여명에게서 상대 쪽으로 몇 걸음 앞이고, 벽이 막으면 발밑이다. */
  private landing(from: Vector3): Vector3 {
    const { terrain } = this;
    const p = this.heroActor.position;
    const way = new Vector3(p.x - from.x, 0, p.z - from.z);
    const away = Math.max(way.length(), 0.01);
    const to = way.multiplyScalar(clamp(away - 4, 8, 26) / away).add(from).setY(p.y);
    terrain.hold(to);
    if (!terrain.clear(p.clone().setY(p.y + 4), to.clone().setY(p.y + 4))) to.copy(p);
    return to.setY(terrain.floor(to.x, to.z, p.y + 1, HERO_RADIUS));
  }

  /** 지금 이 기계의 짐을 가를 수 있나. 문지기 거상이 무너져 있을 때뿐이다. */
  private laden(t: Troop): boolean {
    return this.cargo !== null && t.kind === 'bastion' && !t.gone && t.stunned;
  }

  /** 문지기 거상이 진 짐을 가른다. */
  private pry(t: Troop, amount: number, clean: boolean, at: Vector3, dir: Vector3): void {
    this.cargoCrack += clean ? 1 : amount / SEAM.need;
    if (this.cargoCrack >= 1) this.unload(clean, at, dir, t.at);
  }

  private unload(clean: boolean, at: Vector3, dir: Vector3, from = at): void {
    const { cargo } = this;
    if (!cargo) return;
    this.cargo = null;
    this.shed('cargo', cargo, clean, at, dir, from);
  }

  /** 쓰러뜨린 상대가 쥐고 있던 무기. */
  get prize(): Part {
    return this.felled ? this.rig.blade : shattered(this.rig.blade);
  }

  // ---- 박기 ----

  /** 손이 닿아 지금 박을 수 있는 것. 대던 것이 있으면 손이 닿는 동안에는 다른 것으로 바꾸지 않는다. */
  get handy(): Drop | null {
    return this.drops.near(this.heroActor.position, this.look, this.hero.graft?.id);
  }

  /** 가까이에서 누르고 있으면 떨어진 부품이 몸에 박힌다. */
  private graft(dt: number, { graft }: Intent): void {
    const { hero, drops } = this;
    const able = graft && hero.mode === 'free';
    const on = able ? this.handy : null;
    if (!on) {
      if (!hero.graft) return;
      // 피하거나 손을 떼도 처음부터 다시는 아니다
      hero.graft.on = false;
      if ((hero.graft.t -= dt) <= 0) this.slack(false);
      return;
    }
    if (hero.graft?.id !== on.part.id) {
      hero.graft = { id: on.part.id, t: 0, on: true };
      this.emit({ type: 'grip', id: on.part.id });
    }
    hero.graft.on = true;
    hero.graft.t += dt;
    if (hero.graft.t < GRAFT.seconds) return;
    hero.graft = null;
    drops.take(on.part.id);
    this.mount(on.part);
  }

  /** 몸에 대던 것을 놓친다. */
  private slack(hurt: boolean): void {
    if (!this.hero.graft) return;
    this.hero.graft = null;
    this.emit({ type: 'slack', hurt });
  }

  /** 부품을 단다. 성능을 처음부터 다시 셈하고, 내구는 비율을 지킨다. */
  private mount(part: Part): void {
    const { hero } = this;
    const was = this.worn[part.slot];
    this.worn = { ...this.worn, [part.slot]: part };
    this.tune = tuned(this.worn);
    const max = Math.round(HULL * this.tune.hull);
    const k = max / hero.max;
    // 가득 찼던 것은 가득 찬 그대로다. 곱셈의 오차로 모자라면 채울 것 없는 수리가 쓰인다
    Object.assign(hero, { max, hp: hero.hp >= hero.max ? max : hero.hp * k, pale: hero.pale * k });
    this.energy.fit(this.tune.body);
    const mount = CARRIES[part.slot];
    if (mount) this.rack.swap(mount, part.line);
    if (mount === 'cannon') this.shotIn = Infinity;
    this.stop(0.09);
    this.emit({ type: 'graft', part, was });
    // 벗겨진 것이 튕겨 나가며 둘레를 울린다
    const p = this.heroActor.position;
    for (const t of this.troops.list) {
      if (t.gone || t.at.distanceTo(p) > GRAFT.range) continue;
      const push = new Vector3(t.at.x - p.x, 0, t.at.z - p.z).normalize();
      this.troops.wound(t, { damage: 0, impact: GRAFT.impact, at: t.core(new Vector3()), dir: push, clean: false, open: 1 });
    }
    if (!this.foeInReach || this.range > GRAFT.range) return;
    this.wound({ damage: 0, impact: GRAFT.impact, clean: false });
  }

  // ---- 유물의 값 ----

  /** 유물을 쓴 만큼 내구가 하얗게 바랜다. 이것만으로는 쓰러지지 않는다. */
  private sear(slot: Slot, share: number): void {
    const { hero } = this;
    if (!this.tune.sear.has(slot)) return;
    const cost = Math.min(share * hero.max, hero.hp - 1);
    if (cost <= 0) return;
    hero.hp -= cost;
    hero.pale += cost;
    this.emit({ type: 'sear', slot, cost });
  }

  /** 바랜 내구를 많아야 most만큼 되돌린다. */
  private absolve(most: number): void {
    const { hero } = this;
    const back = Math.min(hero.pale, most);
    if (back < 0.5 || hero.mode === 'down') return;
    hero.pale -= back;
    hero.hp = Math.min(hero.max, hero.hp + back);
    this.emit({ type: 'absolve', amount: back });
  }

  // ---- 적 ----

  /** 지금의 움직임. 힘을 다 풀면 달라진다. */
  private get roam(): Roam {
    const { roam, wild } = this.spec;
    return this.foe.raged && wild && !this.lost.has('jets') ? wild : roam;
  }

  /** 여명의 높이를 따라 떠오를 수 있나. */
  private get soaring(): boolean {
    const { roam } = this;
    return roam.how === 'glide' && roam.soars && !this.lost.has('jets');
  }

  /** 공격 사이를 줄이는 배율. 뜯길수록 사나워진다. */
  private get tempo(): number {
    const { size } = this.lost;
    return this.threat.tempo * (1 + FURY.each * size) * (size >= SEAM.bare ? FURY.bare : 1);
  }

  /** 움직이며 쏘는 무기들. 왼팔의 포는 팔에 단 부품의 계열이 정한다. */
  private get arms(): readonly SideArm[] {
    const { arms, guns } = this.spec;
    const own = guns?.[this.rig.arms.line];
    return own ? arms.map((arm) => (arm.needs === 'arms' ? own : arm)) : arms;
  }

  private get stance(): Pose {
    const { roam } = this;
    return roam.how === 'glide' ? roam.pose : this.spec.stand;
  }

  /** 이 공격에 쓸 자리가 아직 붙어 있나. */
  private armed(move: FoeMove): boolean {
    const { needs } = this.spec.attacks[move]!;
    return !needs || !this.lost.has(needs);
  }

  /** yaw를 보고 p에 선 묵언의 몸에서 쳐 낸 황동이 떠날 자리. */
  private hand(p = this.foeActor.position, yaw = this.foeActor.yaw): Vector3 {
    const [side, high, ahead] = HURL_FROM;
    const s = Math.sin(yaw);
    const c = Math.cos(yaw);
    return new Vector3(p.x + side * c + ahead * s, p.y + high, p.z - side * s + ahead * c);
  }

  /** at에 서서 yaw를 보는 상대가 쳐 날린 황동이 여명에게 곧장 닿나. */
  private open(at = this.foeActor.position, yaw = this.foeActor.yaw): boolean {
    const hand = this.hand(at, yaw);
    // 손이 벽 속에 들어가 있으면 손에서 재는 길은 트여 보인다. 쏠 때처럼 몸통에서 손까지도 본다
    return this.terrain.clear(this.trunkAt(at), hand) && this.passes(hand, this.skin(hand));
  }

  /** from에서 여명의 심장으로 갈 때 먼저 닿는 몸의 겉. 벽에 붙어 선 여명은 심장까지 재면 벽에 걸린 것으로 나온다. */
  private skin(from: Vector3): Vector3 {
    const heart = this.heroActor.heart(new Vector3());
    const far = heart.distanceTo(from) || 1;
    return heart.lerp(from, Math.min(HERO_RADIUS / far, 1));
  }

  /** 황동이 from에서 to까지 걸리지 않고 지나가나. 벽에 바짝 붙어 떠나면 굵기만큼은 이미 겹쳐 있으므로, 날아가며 벽에 닿는 굵기로도 본다. */
  private passes(from: Vector3, to: Vector3): boolean {
    return this.terrain.clear(from, to, SCRAP.girth) && this.terrain.clear(from, to, SCRAP.girth * SKIM);
  }

  /** 상대가 at에 섰을 때 몸통의 한가운데. */
  private trunkAt(at: Vector3): Vector3 {
    return this.foeActor.trunk(new Vector3()).sub(this.foeActor.position).add(at);
  }

  /**
   * at에서 하늘로 쳐올려 벽을 넘기는 길. 벽에 걸리지 않는 가장 낮은 것을 고른다.
   * 어떻게 올려도 걸리면(다리 밑처럼 머리 위가 막혔으면) null.
   */
  private lob(at: Vector3): { v: Vector3; time: number } | null {
    const hero = this.heroActor;
    const heart = hero.heart(new Vector3());
    const { drop } = LOB;
    for (const over of LOB.over) {
      const top = Math.max(at.y, heart.y) + over;
      const up = Math.sqrt(2 * drop * (top - at.y));
      const time = (up + Math.sqrt(2 * drop * (top - heart.y))) / drop;
      const v = new Vector3((heart.x + hero.velocity.x * LOB.lead - at.x) / time, up, (heart.z + hero.velocity.z * LOB.lead - at.z) / time);
      if (this.lofts(at, v, time)) return { v, time };
    }
    return null;
  }

  /** at에서 v로 쳐올린 황동이 떨어질 때까지 벽에 걸리지 않나. */
  private lofts(at: Vector3, v: Vector3, time: number): boolean {
    const from = at.clone();
    const to = new Vector3();
    // 여명의 몸에 닿을 때까지만 본다
    const flown = time - HERO_RADIUS / v.length();
    for (let i = 1; i <= LOB_LOOKS; i++) {
      const t = (flown * i) / LOB_LOOKS;
      to.set(at.x + v.x * t, at.y + (v.y - (LOB.drop * t) / 2) * t, at.z + v.z * t);
      if (!this.passes(from, to)) return false;
      from.copy(to);
    }
    return true;
  }

  /**
   * 솟지도 뛰어 덮치지도 못하는 몸이 지붕 위의 여명을 노릴 때 설 자리. 여기서 맞힐 수 있으면 'hold', 벽 밑이나 다리 밑이라 그럴 수 없으면 맞힐 수 있는 자리.
   * 곧장 던질 수 있는 묵언은 더 다가가도 가리지 않는 동안 다가온다(null). 아직 멀거나 그런 자리가 없어도 다가온다(null).
   */
  private footing(dt: number): 'hold' | Vector3 | null {
    this.berthT -= dt;
    const throws = this.spec.attacks.hurl && !this.armed('leap') && !this.armed('swarm');
    const { position: at, yaw } = this.foeActor;
    const hero = this.heroActor.position;
    this.lullT = Math.hypot(hero.x - this.lullAt.x, hero.z - this.lullAt.z) > BERTH.moved ? 0 : this.lullT + dt;
    if (this.lullT === 0) this.lullAt.copy(hero);
    // 구역을 나누는 벽 위에 버티고 선 여명은 문을 지나 돌아가면 더 가리기도 한다
    const most = this.lullT < BERTH.lull ? RIDE_FROM : this.terrain.leaves(at, hero) ? BERTH.apart : BERTH.far;
    if (hero.y <= ALOFT || this.distance > most || !(throws || (this.spring && !this.soaring))) {
      this.berth = null;
      return null;
    }
    if (throws && this.open()) {
      this.berth = null;
      const step = Math.min(BERTH.step / (this.distance || 1), 1);
      return this.reaches(new Vector3(lerp(at.x, hero.x, step), at.y, lerp(at.z, hero.z, step))) ? null : 'hold';
    }
    if (throws ? this.roomy(at, yaw) : this.springs(at)) {
      this.berth = null;
      return 'hold';
    }
    const stale = !this.berth || hero.distanceTo(this.berthFor) > BERTH.moved || Math.hypot(this.berth.x - at.x, this.berth.z - at.z) < BERTH.reached;
    if (stale && this.berthT <= 0) {
      this.berth = this.moor();
      this.berthFor.copy(hero);
      this.berthT = BERTH.every;
    }
    return this.berth;
  }

  /** 뛰어올라 높은 데의 여명에게 닿는 타격. 그런 공격이 없는 상대면 undefined다. */
  private get spring(): Blow | undefined {
    return Object.values(this.spec.attacks).flatMap((attack) => attack.blows ?? []).find((blow) => blow.vault);
  }

  /** at에서 뛰어올라 지붕 위의 여명에게 닿을 수 있나. 머리 위가 여명의 높이까지 트이고, 거기서 여명의 코앞까지 몸이 걸리지 않아야 한다. */
  private springs(at: Vector3): boolean {
    const { lunge, stop = 0, vault } = this.spring!;
    const hero = this.heroActor.position;
    const far = Math.hypot(hero.x - at.x, hero.z - at.z);
    const high = hero.y + vault!.over;
    if (far > lunge[2] + stop || this.terrain.leaves(at, hero)) return false;
    const p = new Vector3();
    for (let gone = 0; gone === 0 || gone < far - stop; gone += FOE_RADIUS) {
      p.lerpVectors(at, hero, gone / Math.max(far, 1)).setY(hero.y + FOE_RADIUS);
      // 여명이 선 지붕은 스치고 지나간다. 그보다 솟은 벽과 머리가 닿는 들보에만 걸린다
      if (this.terrain.ceiling(p.x, p.z, at.y, FOE_RADIUS, BODY) < high || this.terrain.around(p, FOE_RADIUS).length > 0) return false;
    }
    return true;
  }

  /** at이 지붕 위의 여명을 맞힐 수 있는 자리인가. 묵언은 황동을 곧장이든 넘겨서든 던지고, 잔광은 뛰어올라 찌른다. */
  private reaches(at: Vector3): boolean {
    const hero = this.heroActor.position;
    const yaw = Math.atan2(hero.x - at.x, hero.z - at.z);
    return this.terrain.around(at, FOE_RADIUS).length === 0 && (this.spring ? this.springs(at) : this.open(at, yaw) || this.roomy(at, yaw));
  }

  /** 제 둘레에서 지붕 위의 여명을 맞힐 수 있는 자리. 가까운 둘레부터 찾고, 그 가운데 여명에게 가까운 곳을 고른다. 같은 구역에 없으면 문 건너편에서 찾는다. 없으면 null이다. */
  private moor(): Vector3 | null {
    const { terrain } = this;
    const from = this.foeActor.position;
    const hero = this.heroActor.position;
    const gap = (at: Vector3): number => Math.hypot(hero.x - at.x, hero.z - at.z);
    let across: Vector3 | null = null;
    for (const ring of BERTH.rings) {
      const spots = Array.from({ length: BERTH.ways }, (_, i) => {
        const turn = (i / BERTH.ways) * Math.PI * 2;
        return new Vector3(from.x + Math.sin(turn) * ring, from.y, from.z + Math.cos(turn) * ring);
      }).filter((at) => gap(at) < BERTH.far - BERTH.reached).sort((a, b) => gap(a) - gap(b));
      for (const at of spots) {
        if (terrain.hold(at)) continue;
        const apart = terrain.leaves(from, at);
        if ((apart && across) || !this.reaches(at)) continue;
        if (!apart) return at;
        across = at;
      }
    }
    return across;
  }

  /**
   * at에 서서 yaw를 보고 황동을 넘겨 던질 수 있나. 던지는 동안 손이 움직여 걸리는 일이 없게, 여명 쪽으로 조금 더 다가선 데서도 넘길 수 있어야 한다.
   * 벽 속에서 떠나는 줄은 벽에 닿지 않는 것으로 나오므로, 몸통에서 거기까지 트였는지부터 본다.
   */
  private roomy(at: Vector3, yaw: number): boolean {
    const hand = this.hand(at, yaw);
    const to = this.heroActor.position;
    const far = Math.hypot(to.x - hand.x, to.z - hand.z) || 1;
    const near = hand.clone();
    near.x += ((to.x - hand.x) / far) * LOB_SPARE;
    near.z += ((to.z - hand.z) / far) * LOB_SPARE;
    return this.terrain.clear(this.trunkAt(at), hand) && this.terrain.clear(hand, near) && this.lob(hand) !== null && this.lob(near) !== null;
  }

  /** 지금 선 자리에서 황동을 하늘로 넘겨 던질 수 있나. */
  private lofty(): boolean {
    const hand = this.hand();
    return this.terrain.clear(this.foeActor.trunk(new Vector3()), hand) && this.lob(hand) !== null;
  }

  private moveFoe(dt: number): void {
    const { foe, foeActor: a } = this;
    this.foeT += dt;
    this.regrow(dt);
    this.slipCool -= dt;
    this.guardWait -= dt;
    if (this.guardWait <= 0 && foe.mode !== 'stagger') foe.poise = Math.min(foe.guard, foe.poise + foe.guard * RECOVER.rate * dt);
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
        a.flying = true;
        const floor = this.floor(a);
        a.position.y = Math.max(floor, a.position.y - speed * dt);
        if (a.position.y > floor) return;
        a.velocity.set(0, 0, 0);
        a.flying = false;
        if (quakes) {
          a.pose.air = 0;
          a.rig.jolt(260, 0, 0, 34);
          this.stop(0.09);
        }
        Object.assign(a.target, this.stance);
        foe.mode = 'stalk';
        this.foeT = 0;
        this.foeCool = 1.5;
        this.emit({ type: 'land', at: a.position.clone(), quakes });
        return;
      }
      case 'stalk':
        this.stalk(dt, yaw);
        this.soar(dt, 26, this.tack === 'around');
        break;
      case 'slip': {
        const { seconds, speed, then } = this.spec.slip!;
        a.velocity.x = this.slipDir.x * speed * (1 - 0.6 * Math.min(this.foeT / seconds, 1));
        a.velocity.z = this.slipDir.z * speed * (1 - 0.6 * Math.min(this.foeT / seconds, 1));
        this.turn(a, yaw, 14, dt);
        this.hover(1);
        this.soar(dt, 40);
        if (this.foeT >= seconds) this.assail(then);
        break;
      }
      case 'ignite':
        this.brake(a, 6, dt);
        this.soar(dt, 0);
        if (this.foeT > this.spec.ignite!.clip.duration - 0.25) this.calm(0.2);
        break;
      case 'attack':
        this.press(dt, yaw);
        break;
      case 'stagger':
        this.brake(a, 6, dt);
        this.drop(dt, 40);
        if (this.foeT > this.reeling - 0.2) this.calm(0.25);
        break;
      case 'fall':
        this.brake(a, 6, dt);
        this.drop(dt, 70);
        if (this.foeT > 2.1) {
          foe.mode = 'gone';
          this.locked = false;
          this.slowdown(0.3, 0.7);
          this.stop(0.12);
          this.emit({ type: 'explode', at: a.heart(new Vector3()) });
          this.shed('blade', this.rig.blade, this.felled, a.heart(new Vector3()), new Vector3(0, 1, 0));
          return;
        }
        break;
    }
    this.lift(a, dt, 'foe');
    this.drift(a, dt, 'foe', this.foeSlide);
  }

  /** 힘을 잃고 가라앉는다. */
  private drop(dt: number, gravity: number): void {
    const a = this.foeActor;
    a.velocity.y = a.flying ? Math.max(-44, a.velocity.y - gravity * dt) : 0;
  }

  /** 떠오르는 상대는 여명의 높이를 따라간다. 아니면 땅으로 내려온다. rate는 가장 빠른 빠르기, low면 땅의 길을 따라가느라 낮게 난다. */
  private soar(dt: number, rate: number, low = false): void {
    const a = this.foeActor;
    if (rate === 0) {
      a.velocity.y = 0;
      return;
    }
    if (!this.soaring) return this.drop(dt, 70);
    const hero = this.heroActor;
    const y = hero.position.y;
    // 사이를 막은 건물은 넘어간다. 여명이 벽에 붙어 섰을 뿐 여명의 높이에서 곧장 보이면 막힌 것이 아니다
    const to = hero.position.clone().setY(y + PERCH.eye);
    const from = a.position.clone().setY(to.y);
    const over = this.terrain.around(from).length === 0 && this.terrain.clear(from, to) ? 0 : this.terrain.hurdle(a.position, hero.position, SLIM);
    let want = this.hero.mode === 'down' || low ? 0 : Math.max(y - this.floor(hero) < 5 ? this.floor(hero) : Math.min(y - 1.5, 46), over > 0 ? over + 2 : 0);
    // 그 높이로 가다 들보나 다리에 머리가 걸리면 그것까지 넘는다
    while (want > 0) {
      from.y = to.y = want + BODY;
      const lid = this.terrain.hurdle(from, to, SLIM, true);
      if (lid <= want) break;
      want = lid + 2;
    }
    a.velocity.y = lerp(a.velocity.y, clamp((want - a.position.y) * 6, -rate * 1.2, rate), follow(12, dt));
    if (!a.flying && a.velocity.y < 0.5) a.velocity.y = 0;
  }

  /** 공격을 이어 간다. */
  private press(dt: number, yaw: number): void {
    const { foe, foeActor: a } = this;
    const attack = this.foeAttack!;
    const t = this.foeT;
    // 앞의 타격이 끝나야 다음 타격을 본다
    if (this.blow && t > this.blow.hit[1] + STEP * 2 && this.blowAt < attack.blows.length - 1) {
      this.blowAt++;
      this.foeHit = this.foeSlam = this.foeTold = this.foeSwung = this.foeSurged = false;
      this.recoil = null;
    }
    const { blow } = this;
    const aim = blow?.aim ?? attack.aim;
    if (aim && t >= aim[0] && t < aim[1]) this.turn(a, yaw, blow?.turn ?? 5, dt);
    const tell = blow?.tell ?? attack.tell ?? Infinity;
    if (!this.foeTold && t >= tell) {
      this.foeTold = true;
      this.emit({ type: 'tell', move: foe.move! });
    }
    const pulse = attack.pulses?.[this.pulseAt];
    if (pulse && t >= pulse.at) {
      this.pulseAt++;
      this.rounds.ring(a.position, pulse.speed, pulse.most, 5.5, pulse.damage * this.threat.damage, 30);
      this.emit({ type: 'ring', who: 'foe', at: a.position.clone() });
    }
    let speed = 0;
    if (blow) {
      if (!this.foeSwung && t >= blow.hit[0] - SWISH) {
        this.foeSwung = true;
        // 몸으로 받는 것은 휘두르는 것이 아니다. 달려드는 소리가 끝까지 끌고 간다
        if (!blow.body) this.emit({ type: 'swing', who: 'foe', move: foe.move! });
      }
      const [t0, t1, reach] = blow.lunge;
      const lunging = t >= t0 && t < t1 && !(this.foeHit && blow.body);
      if (lunging && !this.foeSurged) {
        this.foeSurged = true;
        this.lungeFar = clamp(this.distance + (blow.stop === undefined ? 12 : -blow.stop), reach, Math.max(blow.far ?? 0, reach));
        this.emit({ type: 'surge', dir: new Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)), speed: this.lungeFar / (t1 - t0) });
      }
      const top = this.lungeFar / (t1 - t0);
      speed = !lunging ? 0 : blow.stop === undefined ? top : clamp((this.distance - blow.stop) / Math.max(t1 - t, dt), 0, top);
      // 벽 밑에 붙은 채 곧게 솟으면 무기가 여명을 지나쳐 버린다. 뛰는 순간의 거리를 보고, 솟는 동안 내지를 만큼 물러난다
      if (blow.vault && this.vaulting && t >= blow.vault.from && t < t0) {
        this.recoil ??= Math.max((blow.stop ?? 0) - this.distance, 0) / (t0 - blow.vault.from);
        speed = -this.recoil;
      }
      if (blow.jump) this.bound(blow.jump, t, dt);
      else if (blow.vault && this.vaulting) this.bound(blow.vault, t, dt, blow.vault.over);
      else this.soar(dt, 64);
    } else this.soar(dt, 40);
    if (speed !== 0) {
      a.velocity.x = Math.sin(a.yaw) * speed;
      a.velocity.z = Math.cos(a.yaw) * speed;
    } else this.brake(a, this.spec.brake, dt);
    if (t >= attack.clip.duration - 0.25) this.calm(this.between(this.spec.rest) / this.tempo);
  }

  /** 뛰어올랐다 내리꽂힌다. 솟는 동안은 길고, 떨어지는 동안은 짧다. over는 떠 있는 상대보다 얼마나 높이 오르나다. */
  private bound(jump: NonNullable<Blow['jump']>, t: number, dt: number, over = 7): void {
    const a = this.foeActor;
    if (t < jump.from) {
      this.jumpFrom = a.position.y;
      this.jumpHigh = Math.max(jump.high, Math.min(this.heroActor.position.y + over, 52));
      a.velocity.y = 0;
      return;
    }
    if (t >= jump.to) {
      a.velocity.y = a.flying ? -60 : 0;
      return;
    }
    const long = jump.to - jump.from;
    const k = (t - jump.from) / long;
    const { peak, rise, fall } = ARC;
    const y = k < peak ? lerp(this.jumpFrom, this.jumpHigh, 1 - (1 - k / peak) ** rise) : this.jumpHigh * (1 - ((k - peak) / (1 - peak)) ** fall);
    // 다리에 머리가 걸렸다 풀리거나 지붕 끝에서 미끄러져도, 걸리지 않았을 때의 가장 빠른 만큼만 따라잡는다
    const climb = ((this.jumpHigh - this.jumpFrom) * rise) / peak / long;
    const plunge = (this.jumpHigh * fall) / (1 - peak) / long;
    a.velocity.y = clamp((y - a.position.y) / Math.max(dt, 1e-4), -Math.max(plunge, -climb), Math.max(climb, 0));
  }

  /** to로 걸어가려면 지금 향할 쪽. 막힌 것은 돌아간다. */
  private heading(to: Vector3): number {
    const { position: at } = this.foeActor;
    const way = this.terrain.detour(at, to, FOE_RADIUS, new Vector3());
    return Math.atan2(way.x - at.x, way.z - at.z);
  }

  /** from에서 여명에게 가는 길이 막혔으면 돌아갈 모서리 쪽. 곧장 갈 수 있으면 null이다. */
  private around(from: Vector3): number | null {
    const p = this.heroActor.position;
    const way = this.terrain.detour(from, p, FOE_RADIUS, new Vector3());
    return way.x === p.x && way.z === p.z ? null : Math.atan2(way.x - from.x, way.z - from.z);
  }

  /**
   * 곧장 가지 못할 때 돌아갈 쪽. 곧장 갈 수 있으면 null이다.
   * 떠오르는 상대는 건물을 넘어가지만 구역의 끝은 넘지 못한다. 그때는 땅의 길을 따라 문으로 간다.
   */
  private bypass(): number | null {
    const at = this.foeActor.position;
    if (!this.soaring) return this.around(at);
    return this.terrain.leaves(at, this.heroActor.position) ? this.around(at.clone().setY(0)) : null;
  }

  /** 여명보다 한참 높은 지붕에 올라서 있거나, 거기서 내려오는 중인가. */
  private get perched(): boolean {
    const a = this.foeActor;
    const { y } = this.heroActor.position;
    return a.position.y - y > PERCH.high && (this.tack === 'alight' || this.floor(a) - y > PERCH.high);
  }

  /** 여명의 둘레에서 위가 트이고 여명까지 막힌 것이 없는 자리. 여명에게 가까운 둘레부터 찾고, 그 가운데 상대에게 가장 가까운 곳을 고른다. 없으면 null이다. */
  private clearing(): Vector3 | null {
    const { terrain } = this;
    const a = this.foeActor.position;
    const eye = this.heroActor.position.clone();
    const { y } = eye;
    eye.y += PERCH.eye;
    for (const near of PERCH.near) {
      let best: Vector3 | null = null;
      for (let i = 0; i < PERCH.ways; i++) {
        const turn = (i / PERCH.ways) * Math.PI * 2;
        const at = new Vector3(eye.x + Math.sin(turn) * near, eye.y, eye.z + Math.cos(turn) * near);
        if (best && at.distanceToSquared(a) >= best.distanceToSquared(a)) continue;
        if (terrain.hold(at) || terrain.leaves(a, at) || terrain.around(at, FOE_RADIUS).length > 0 || terrain.ceiling(at.x, at.z, y, FOE_RADIUS, BODY) < a.y || !terrain.clear(at, eye)) continue;
        best = at;
      }
      if (best) return best;
    }
    return null;
  }

  /** 틈을 노리며 다가온다. */
  private stalk(dt: number, yaw: number): void {
    const a = this.foeActor;
    const { roam } = this;
    const d = this.distance;
    // 쓰러뜨린 뒤에는 한 걸음 물러나 내려다본다
    const down = this.hero.mode === 'down';
    // 지붕 위에서는 벽 밑에 붙은 여명을 치지 못한다. 여명의 곁에 내려앉은 다음에 덤빈다
    const stand = down ? null : this.footing(dt);
    const berth = stand === 'hold' ? null : stand;
    // 미끄러지는 몸은 여명이 선 건물을 돌아가려다 벽 밑에 붙지 않게, 맞힐 수 있는 자리를 먼저 따른다
    const go = down || (stand === 'hold' && roam.how === 'glide') ? null : berth && roam.how === 'glide' ? this.heading(berth) : this.bypass();
    const spot = go === null && !down && this.perched ? this.clearing() : null;
    this.tack = go !== null ? 'around' : spot ? 'alight' : 'straight';
    this.alightT = spot ? this.alightT + dt : 0;
    const way = go ?? (spot && Math.atan2(spot.x - a.position.x, spot.z - a.position.z));
    if (roam.how === 'march') {
      const near = stand === 'hold' || (d < 13 && !spot && !berth);
      const ride = !down && !berth && !near && d > RIDE_FROM;
      a.settle = 5;
      Object.assign(a.target, this.spec.stand, near ? {} : roam.pose, ride ? { hx: 24, nx: -34, lz: 1.8, rz: -2.6, wo: 0.8, bo: 0.9, air: 1, ly: 0.2, ry: 0.4 } : {});
      this.turn(a, yaw, 2.6, dt);
      const speed = down ? (d < 19 ? -8 : 0) : this.foeT < 0.6 || near ? 0 : berth ? LIMP.walk * roam.walk : ride ? (this.lost.has('jets') ? LIMP.ride : roam.ride) : roam.walk * (this.lost.has('legs') ? LIMP.walk : 1);
      const k = follow(ride ? 2.4 : 4, dt);
      const to = berth ? this.heading(berth) : (way ?? a.yaw);
      a.velocity.x = lerp(a.velocity.x, Math.sin(to) * speed, k);
      a.velocity.z = lerp(a.velocity.z, Math.cos(to) * speed, k);
    } else {
      // 떠서 둘레를 돈다. 가끔 도는 쪽을 바꾼다
      this.roamLeft -= dt;
      if (this.roamLeft <= 0) {
        this.roamLeft = 1.2 + this.random() * 1.6;
        this.roamSide = this.random() < 0.5 ? -1 : 1;
      }
      this.turn(a, yaw, 6, dt);
      const ahead = go !== null ? 46 : spot ? Math.min(Math.hypot(spot.x - a.position.x, spot.z - a.position.z) * 4, 46) : clamp((d - (down ? 24 : roam.keep)) * 1.6, -14, 46);
      const across = down || way !== null ? 0 : this.roamSide * roam.speed;
      const s = Math.sin(way ?? yaw);
      const c = Math.cos(way ?? yaw);
      const k = follow(3.2, dt);
      a.velocity.x = lerp(a.velocity.x, s * ahead + c * across, k);
      a.velocity.z = lerp(a.velocity.z, c * ahead - s * across, k);
      this.hover(0.35);
    }
    if (this.issue?.drill) return;
    this.foeCool -= dt;
    const facing = Math.abs(wrapAngle(yaw - a.yaw)) < 0.5;
    if (!down) this.rouse(dt, facing);
    this.foeLost = this.foeCool <= 0 && !facing ? this.foeLost + dt : 0;
    if (this.foeCool > 0 || down || (spot && this.alightT < PERCH.patience)) return;
    const move = this.spec.choose({ distance: d, above: this.heroActor.position.y, facing, lost: this.foeLost > 0.7, last: this.lastMove, raged: this.foe.raged, since: this.since, random: this.random, armed: (m) => this.armed(m), torn: this.lost.size, waited: this.foeT, walled: go !== null, open: () => this.open(), loft: () => this.lofty(), held: stand === 'hold' });
    if (move) this.assail(move);
  }

  /** 움직이면서 쏘는 무기를 때가 되면 쏜다. */
  private rouse(dt: number, facing: boolean): void {
    this.arms.forEach((arm, i) => {
      this.sideCool[i]! -= dt * this.tempo;
      const [near, far] = arm.range;
      if (this.sideCool[i]! > 0 || !facing || (arm.raged && !this.foe.raged) || this.range < near || this.range > far) return;
      if (this.lost.has(arm.needs)) return;
      this.sideCool[i] = this.between(arm.cool) + arm.volley.count * arm.volley.gap;
      this.salvos.push({ volley: arm.volley, t: 0, nth: 0, side: true, needs: arm.needs, told: false });
    });
  }

  /** 떠서 움직이는 쪽으로 몸이 끌려간다. */
  private hover(boost: number): void {
    const a = this.foeActor;
    const c = Math.cos(a.yaw);
    const s = Math.sin(a.yaw);
    const side = clamp((a.velocity.x * c - a.velocity.z * s) / 40, -1, 1);
    const fwd = clamp((a.velocity.x * s + a.velocity.z * c) / 40, -1, 1);
    Object.assign(a.target, this.stance);
    const t = a.target;
    a.settle = boost > 0.5 ? 16 : 6;
    t.bo = this.foe.raged ? Math.max(boost, 0.8) : boost;
    t.wo = this.foe.raged ? 1 : t.wo;
    t.py += Math.sin(this.time * 2.1) * 0.35;
    const lean = this.spec.entry.quakes ? 0.6 : 1;
    t.hx += fwd * 26 * lean;
    t.hz = -side * 34 * lean;
    t.nz += side * 14 * lean;
    t.lx += side * -1.6;
    t.rx += side * -1.6;
    t.lz -= fwd * 1.6;
    t.rz -= fwd * 1.6;
  }

  /** 여명이 칼을 휘두르려 하면 옆으로 흘러 피한다. 간파당한 틈에는 피하지 못한다. */
  private startle(): void {
    const { slip } = this.spec;
    const { foe, foeActor: a } = this;
    if (!slip || this.issue?.drill || !this.armed(slip.then) || foe.mode !== 'stalk' || this.slipCool > 0 || this.counter > 0 || this.range > slip.range) return;
    this.slipCool = slip.cool / this.tempo;
    const to = Math.atan2(a.position.x - this.heroActor.position.x, a.position.z - this.heroActor.position.z);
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
    a.pace = 1;
    a.stop();
    Object.assign(a.target, this.stance);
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
    this.since = move === 'storm' || move === 'hush' ? 0 : this.since + 1;
    this.foeLost = 0;
    this.foe.mode = 'attack';
    this.foe.move = move;
    this.foeAttack = this.spec.attacks[move]!;
    this.foeT = 0;
    this.blowAt = this.pulseAt = 0;
    this.vaulting = !this.soaring && this.heroActor.position.y - this.foeActor.position.y > 9;
    this.foeHit = this.foeSlam = this.foeTold = this.foeSwung = this.foeSurged = false;
    this.recoil = null;
    // 팔로 쏘던 것은 거두고 두 손으로 무기를 쥔다
    this.salvos = this.salvos.filter((s) => !s.side || s.needs !== 'arms');
    for (const volley of this.foeAttack.volleys ?? []) this.salvos.push({ volley, t: 0, nth: 0, side: false, needs: this.foeAttack.needs, told: false });
    this.foeActor.play(this.foeAttack.clip);
  }

  // ---- 적의 사격 ----

  private shootBack(dt: number): void {
    const { rig } = this.foeActor;
    let arm = false;
    for (const s of this.salvos) {
      const { volley } = s;
      s.t += dt;
      arm ||= volley.from[0]!.bone === 'foreL';
      for (; s.nth < volley.count && s.t >= volley.at + s.nth * volley.gap; s.nth++) {
        this.volley(volley, s.nth);
        if (!volley.round.home || s.told) continue;
        s.told = true;
        this.emit({ type: 'locked' });
      }
    }
    if (this.salvos.some((s) => s.nth >= s.volley.count)) this.salvos = this.salvos.filter((s) => s.nth < s.volley.count);
    rig.sight.on = lerp(rig.sight.on, arm ? 1 : 0, follow(arm ? 12 : 7, dt));
    if (rig.sight.on > 0.01) rig.sight.dir.copy(this.foeActor.inward(this.heroActor.heart(new Vector3()).sub(this.foeActor.heart(new Vector3()))));
  }

  /** 한 발 쏜다. */
  private volley(v: Volley, nth: number): void {
    const from: Muzzle = v.from[nth % v.from.length]!;
    const a = this.foeActor;
    const hero = this.heroActor;
    const at = a.spot(from.bone, from.at, new Vector3());
    if (v.round.kind === 'scrap' && this.toss(v.round, at, nth)) return;
    const dir = from.out ? a.outward(new Vector3(...from.out)).normalize() : hero.heart(new Vector3()).addScaledVector(hero.velocity, (this.range / v.round.speed) * v.lead).sub(at).normalize();
    // 초승달은 땅을 파고들지 않게 눕혀 보낸다
    if (v.round.kind === 'crescent' && hero.position.y < 3 && a.position.y < 3) dir.setY(0).normalize();
    this.rounds.launch('foe', v.round, a.trunk(new Vector3()), at, this.scatter(dir, v.spread), this.threat.damage, 1, this.self);
    if (from.bone === 'foreL') a.rig.recoil(40);
    this.emit({ type: 'shot', who: 'foe', kind: v.round.kind, at, dir, nth });
  }

  /** 곧장 던질 길이 막혔으면 황동을 하늘로 넘겨 던진다. 트였거나 넘길 길도 없으면 false. */
  private toss(round: RoundSpec, hand: Vector3, nth: number): boolean {
    const trunk = this.foeActor.trunk(new Vector3());
    const free = this.terrain.clear(trunk, hand);
    if (free && this.passes(hand, this.skin(hand))) return false;
    // 손이 벽 속에 들어가 있으면 몸통 위로 쳐올린다
    const at = free ? hand : trunk;
    const path = this.lob(at);
    if (!path) return false;
    // 떨어질 자리를 조금씩 흩는다. 방향을 흩으면 높이 올린 것일수록 터무니없이 멀리 떨어진다
    const far = LOB.wide * Math.sqrt(this.random());
    const way = this.random() * Math.PI * 2;
    const wide = path.v.clone();
    wide.x += (Math.sin(way) * far) / path.time;
    wide.z += (Math.cos(way) * far) / path.time;
    // 흩은 쪽이 벽에 걸리면 흩지 않는다
    const v = this.lofts(at, wide, path.time) ? wide : path.v;
    const dir = v.clone().normalize();
    this.rounds.launch('foe', { ...round, speed: v.length(), drop: LOB.drop, life: path.time + LOB_LINGER }, trunk, at, dir, this.threat.damage, 1, this.self);
    this.emit({ type: 'shot', who: 'foe', kind: round.kind, at, dir, nth });
    return true;
  }

  /** 적이 쏜 것이 여명에게 맞았다. */
  private pelt(r: Round, at: Vector3, share: number): void {
    const { spec } = r;
    const dir = r.v.clone().normalize();
    const damage = this.loss(spec.damage * r.power * share);
    this.emit({ type: 'bite', who: 'hero', kind: spec.kind, at, dir, damage, blast: spec.blast ?? 0 });
    this.rattle(damage, spec.impact * share, at, dir.setY(0).normalize());
  }

  // ---- 여명이 맞는다 ----

  /** 장갑이 줄이고 무너진 자세가 키운 피해. 실제로 깎일 만큼이다. */
  private loss(damage: number): number {
    return (damage / this.tune.armor) * (this.heroShaken ? STRAIN.open : 1);
  }

  /** 내구를 깎는다. 쓰러질 것을 버팀쇠로 버텼으면 true. */
  private bleed(damage: number): boolean {
    const { hero } = this;
    const held = this.time < this.standUntil;
    const braced = damage >= hero.hp && (held || (!this.stood && this.has('stand')));
    hero.hp = braced ? 1 : Math.max(0, hero.hp - damage);
    if (braced && !held) {
      // 연발탄의 다음 한 발에 쓰러지지 않게 잠시 더 버틴다
      this.stood = true;
      this.standUntil = this.time + EXTRA.standFor;
      this.emit({ type: 'trait', trait: 'stand' });
    }
    return braced;
  }

  /** 총알이나 폭발, 파동에 맞는다. damage는 실제로 깎일 만큼이다. 몸은 버티지만 충격이 쌓이고, 가득 차면 굳는다. */
  private rattle(damage: number, impact: number, at: Vector3, dir: Vector3): void {
    const { hero, heroActor: a } = this;
    if (hero.mode === 'down') return;
    const open = this.heroShaken;
    this.bleed(damage);
    const jolt = clamp(impact * 3.4, 8, 190);
    a.rig.jolt(-jolt, (this.random() - 0.5) * jolt, 0, impact > 30 ? 4 : 0);
    if (hero.hp <= 0) return this.collapse(dir, 22);
    if (open || !this.burden(impact)) return;
    this.slide.copy(dir).multiplyScalar(16);
    this.overload();
    this.stop(0.08);
    this.emit({ type: 'hurt', at, dir, damage, blow: false });
  }

  /** 충격을 쌓는다. 가득 차서 굳어야 하면 true. */
  private burden(impact: number): boolean {
    const { hero } = this;
    this.strainWait = STRAIN.wait;
    hero.strain = Math.min(STRAIN.most, hero.strain + (impact / this.tune.body.firm) * (hero.mode === 'assault' ? RUSH_GUARD : 1));
    return hero.strain >= STRAIN.most && !(hero.mode === 'attack' && this.has('steady'));
  }

  /** 균형을 잃고 굳는다. */
  private overload(): void {
    this.slack(true);
    this.hero.strain = 0;
    this.shaken = true;
    this.go('reel');
    this.heroActor.play(SHAKEN);
    this.emit({ type: 'overload' });
  }

  private collapse(dir: Vector3, shove: number): void {
    this.slide.copy(dir).multiplyScalar(shove);
    this.go('down');
    this.rack.queued = 0;
    this.heroActor.velocity.copy(this.slide);
    this.heroActor.play(KNEEL);
    this.slowdown(0.3, 0.9);
    this.emit({ type: 'fall', who: 'hero' });
  }

  private foeMaul(): void {
    const { blow, foeActor: a } = this;
    if (!blow) return;
    const { weapon } = this.spec;
    const t = this.foeT;
    const head = a.weaponPoint(weapon.head, new Vector3());
    // 떠서 찍은 것은 땅을 울리지 않는다
    const ground = this.floor(a);
    const slam = blow.slam && !this.foeSlam && t >= blow.slam.at && a.position.y - ground < 4 ? blow.slam : null;
    if (slam) {
      this.foeSlam = true;
      this.stop(0.05);
      this.emit({ type: 'slam', at: new Vector3(head.x, ground, head.z), radius: slam.radius });
    }
    if (this.foeHit) return;
    const swinging = t >= blow.hit[0] && t <= blow.hit[1];
    const reaches = (p: Vector3): boolean => {
      if (slam && Math.abs(p.y - ground) < 6 && Math.hypot(p.x - head.x, p.z - head.z) < slam.radius) return true;
      if (!swinging) return false;
      // 몸으로 밀고 지나가는 공격은 코앞이라 칼 안쪽에 있어도 맞는다
      if ((blow.body || blow.through) && Math.hypot(p.x - a.position.x, p.z - a.position.z) < BUMP && Math.abs(p.y - a.position.y) < TALL) return true;
      if (blow.body) return false;
      return nearest(a.weaponPoint(weapon.base, new Vector3()), a.weaponPoint(weapon.tip, new Vector3()), p.x, p.z, p.y, p.y + 17).gap < HERO_RADIUS + weapon.reach;
    };
    if (this.hero.mode === 'dash' && this.heroT < DASH_GRACE) {
      if (reaches(this.dashFrom) || reaches(this.heroActor.position)) this.evade();
    } else if ((this.hero.mode !== 'reel' || this.shaken) && reaches(this.heroActor.position)) this.strikeHero(blow);
  }

  /** 맞기 직전에 피했다. 잠시 세상이 느려지고, 바로 벨 힘이 찬다. */
  private evade(): void {
    this.foeHit = true;
    this.counter = 2.2;
    this.foe.reads = false;
    this.slowdown(0.28, 0.75);
    this.emit({ type: 'evade' });
    if (!this.has('mend') || this.hero.hp >= this.hero.max) return;
    this.heal(Math.round(this.hero.max * EXTRA.mend));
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
    const open = this.heroShaken;
    const damage = Math.max(1, Math.round(this.loss(blow.damage * this.threat.damage)));
    // 부동은 베는 동안만, 버팀쇠는 그 한 번만 제자리에 선다
    const braced = this.bleed(damage);
    const firm = braced || (hero.hp > 0 && hero.mode === 'attack' && this.has('steady'));
    if (!firm) this.slide.copy(dir).multiplyScalar(blow.shove);
    this.slack(true);
    this.stop(0.12);
    this.heroActor.rig.jolt(-260, 160, 120, 6);
    this.emit({ type: 'hurt', at: this.heroActor.heart(new Vector3()).addScaledVector(dir, -1.6), dir, damage, blow: true });
    if (firm && !braced) this.emit({ type: 'trait', trait: 'steady' });
    if (hero.hp <= 0) return this.collapse(dir, blow.shove);
    // 이미 굳어 있었으면 그 한 방에 풀려 난다
    const full = !open && this.burden(blow.damage * HEFT);
    if (firm) return;
    if (full) return this.overload();
    this.shaken = false;
    this.go('reel');
    this.heroActor.play(REEL);
  }
}

/** 벽으로 파고들던 힘을 v에서 뺀다. 벽 쪽으로 가던 빠르기를 음수로 돌려준다. */
function along(v: Vector3, wall: Vector3): number {
  const into = Math.min(v.x * wall.x + v.z * wall.z, 0);
  v.x -= wall.x * into;
  v.z -= wall.z * into;
  return into;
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

/** 맞서는 상대를 겨누는 쪽에서 본 모습. 기체가 바뀌어도 그대로 쓴다. */
function rivalOf(b: Battle): Prey {
  const at = new Vector3();
  return {
    who: 'foe',
    girth: FOE_RADIUS,
    lo: 1.5,
    hi: 16,
    heart: 9,
    great: true,
    get at() { return at.copy(b.foeActor.position).setY(b.foeLift); },
    get v() { return b.foeActor.velocity; },
    get shove() { return b.foeSlide; },
    get level() { return b.foeLift; },
    get gone() { return !b.locked || !b.foeAlive; },
    get exposed() { return b.foeAlive && b.foe.mode !== 'drop'; },
    get cuttable() { return b.foeInReach; },
    get stunned() { return b.foe.mode === 'stagger'; },
    core: (out) => b.foeActor.heart(out),
  };
}
