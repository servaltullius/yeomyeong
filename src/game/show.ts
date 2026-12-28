import { Color, Mesh, Object3D, PointLight, Quaternion, Vector2, Vector3, type BufferGeometry, type Material } from 'three';
import type { ShotId } from '../audio/cues';
import type { Spot } from '../audio/desk';
import type { Synth } from '../audio/synth';
import { calm } from '../core/calm';
import { clamp, follow, lerp } from '../core/math';
import { tr } from '../core/tongue';
import { Air } from '../fx/air';
import { Beacons } from '../fx/beacon';
import { Clouds } from '../fx/clouds';
import type { Debris } from '../fx/debris';
import { Flames } from '../fx/flames';
import { Sights } from '../fx/sights';
import { Sparks } from '../fx/sparks';
import { Tones } from '../fx/tones';
import { sung, Tracers } from '../fx/tracers';
import { Trail } from '../fx/trail';
import { armorMaterial, MAX_CUTS } from '../gfx/armor';
import { weld } from '../geo/carve';
import { MAX_WAVES } from '../gfx/pipeline';
import { Portraits } from '../gfx/portraits';
import { quarried } from '../gfx/quarry';
import type { View } from '../gfx/renderer';
import { LORE } from '../lore';
import { Actor } from '../mech/actor';
import { Armory } from '../mech/armory';
import { BR } from '../mech/brass';
import { bendBy, dragBy, HEART, type Beat, type Bend } from '../mech/flinch';
import { BLADE, HERO_BODY, HERO_RIG, heroBlade, heroParts } from '../mech/hero';
import { CANNON } from '../mech/mounts';
import { Rig } from '../mech/pose';
import { Body, SIDES, type BoneName, type Side } from '../mech/skeleton';
import { HERO_STRUTS, mirrored, Struts } from '../mech/struts';
import { Wardrobe } from '../mech/wardrobe';
import { ENEMY, GRADES, SLOTS, TRAIT, type Grade, type Slot, type TearSlot } from '../parts/catalog';
import { issued, outfit, type Outfit, type Part } from '../parts/part';
import type { Rigging } from '../parts/rigging';
import { BRINK, type Battle, type BattleEvent } from './battle';
import type { Chase } from './chase';
import type { Hud } from './hud';
import type { Fault, Mount, Strike, Who } from './events';
import { DOORS, STAGES } from './field';
import { CARRIES } from './arms';
import { GRAFT } from './drops';
import { layJets, vector, type Jet } from './jets';
import { Loot } from './loot';
import { blame, slip } from './readout';
import { seared } from './relics';
import { Rival, type Seam } from './rival';
import type { Round, RoundKind } from './rounds';
import { Squad } from './squad';
import { type Terrain } from './terrain';
import { TROOP, type Troop, type TroopKind } from './troops';
import type { FoeKind, Trait } from './tune';

type Rgb = readonly [number, number, number];

/** 부딪친 쇠에서 튀는 쇳물. 달아오른 황동의 빛이다. */
const HOT: Rgb = [27, 12, 3.4];
const EMBER: Rgb = [16, 4.8, 0.9];
/** 여명의 음조. 심장과 수정 칼에서 나는 옅은 청록이고, 알갱이로 흩날릴 때의 밝기다. */
const SIGNAL: Rgb = [7, 15.4, 12.6];
/** 음조가 고리로 퍼질 때의 밝기와, 한순간 맺힐 때의 밝기. */
const CHIME: Rgb = [1.6, 3.5, 2.9];
const GLEAM: Rgb = [1.7, 3.7, 3.1];
/** 여명의 아궁이. 증기를 뿜는 구멍의 불빛과, 한순간 터질 때의 밝기다. */
const FURNACE: Rgb = [2.1, 0.86, 0.2];
const BREATH: Rgb = [3.6, 1.7, 0.5];
const STONE: Rgb = [0.62, 0.6, 0.57];
const SNOW: Rgb = [0.97, 1, 1.05];
const STEAM: Rgb = [1, 1, 1];
const SOOT: Rgb = [0.2, 0.19, 0.19];
const BRASS: Rgb = [3.2, 2.1, 0.7];
/** 여명이 쏜 황동 화살의 옅은 금빛과, 어깨 포가 내는 음조의 빛. */
const SHOT: Rgb = [12, 10.4, 6.2];
/** 여명의 총구에서 터지는 불길. 탄보다 붉어 금빛 몸과 갈린다. */
const MUZZLE: Rgb = [13, 7.6, 2.7];
const SONG: Rgb = [6.4, 14, 11.5];
/** 잡졸이 쏜 것의 빛과, 저격의 빛. 여명의 금빛과 한눈에 갈리게 붉다. */
const RAID: Rgb = [18, 2.9, 1.4];
const SNIPE: Rgb = [24, 2.2, 1];
const RAID_LIGHT = 0xff7040;
/** 둘레를 물들이는 빛의 색. */
const TONE_LIGHT = 0x86ffd6;
const FURNACE_LIGHT = 0xffa64a;
/** 같은 소리가 이보다 촘촘하면 하나로 친다(초). */
const CROWD = { ping: 0.05, blast: 0.05, gun: 0.03, volley: 0.03, missile: 0.05, step: 0.06, land: 0.12, lunge: 0.2, draw: 0.3, heave: 0.3, mount: 0.12, hit: 0.3, slam: 0.15, wreck: 0.05, whiz: 0.35, sear: 0.6 } as const;
/** 모아치기가 터지기 이만큼 앞서 돌이 먼저 튀고, 이만큼 앞에서 모든 소리가 끊긴다(초). */
const OMEN = 0.26;
const STILL = 0.09;
/** 간파한 뒤 태엽이 멎어 있다가 다시 물리는 때(초). 세상이 돌아오는 때와 같다. */
const SKIP = { evade: 0.72, graft: 1.1 };
/** 힘이 맞물린 칼은 이만큼 더 달아오른다. 그냥 휘두르면 1이다. */
const MESHED = 1.8;
/** 이만큼 지나서 다시 간파하면 두 시간이 갈라지는 긴 소리가 난다(초). */
const RARE = 10;
/** 큰 타격과 함께 무너지면 이만큼 늦게 무릎을 꿇는다. 틈은 첫 무릎 앞에서 벌어진다(초). */
const LATE = 0.45;
/** 힘을 모으는 동안 태엽은 이만큼만 들린다. 두 톱니의 박자가 엉키지 않게 한다. */
const HUSHED = 0.3;
/** 먼 도시의 기계가 숨 쉬는 간격(초). */
const SIGH = [25, 70] as const;
/** 도시 어딘가에서 문과 사슬과 증기가 우는 간격(초). */
const FAR = [8, 20] as const;
/** 적의 탄이 몸의 겉에서 이만큼(m) 안쪽으로 비켜 가면 스치는 소리가 난다. ahead는 가장 가까운 순간보다 앞서 거는 때다(초). */
const WHIZ = { reach: 9, ahead: 0.1 };
/** 탄의 종류마다 스치는 소리의 세기. 적지 않은 것은 1이다. */
const HEFT: Partial<Record<RoundKind, number>> = { slug: 0.55, pellet: 0.55, bolt: 0.8, torpedo: 1.6, shell: 1.7, rail: 1.7 };
/** 상대의 몸이 가만히 서 있을 때 들리는 크기. 온 힘으로 움직일 때를 1로 친다. */
const IDLING = 0.45;
/** 내가 쏘는 동안 남의 연발은 이만큼만 들린다. */
const UNDER = 0.45;
/** 소리가 한쪽 귀로 쏠리는 한도와, 이보다 가까우면 방향을 눌러 두는 거리(m). */
const PAN = 0.72;
const CLOSE = 18;
/** 발밑이 이만큼 가까우면 눈이 인다. */
const LOW = 5;
/** 구역 끝에 닿았다고 다시 알리기까지(초). */
const NAG = 6;
const UP = new Vector3(0, 1, 0);
/** 증기 구멍을 모두 연다. */
const ALL_JETS: Readonly<Record<Jet, number>> = { main: 1, wing: 1, halo: 1, left: 1, right: 1, front: 1, back: 1 };

/** 떨어진 부품의 등급마다 다른 빛. 좋을수록 옅은 김에서 음조, 황동, 달아오른 쇠로 간다. */
const GLOW: Record<Grade, Rgb> = { stock: [0.62, 0.58, 0.5], tuned: [0.9, 2, 1.65], custom: [3.6, 2.1, 0.5], proto: [6.5, 1.7, 0.3] };
/** 황동 공방에서 자리를 가리키는 점. 부품이 바뀌어도 움직이지 않게 뼈를 기준으로 잡는다. */
const SPOT: Record<Slot, readonly [BoneName | 'weapon', number, number, number]> = {
  blade: ['weapon', 0, 9, 0],
  arms: ['foreL', 0.6, -1.2, 0],
  shoulders: ['pauldronL', 1.4, 0.3, 0],
  legs: ['shinL', 0, -1.6, 0.4],
  back: ['wingL', 0.7, 3.6, 0],
  jets: ['pack', 0.72, -1.4, -1],
  core: ['core', 0, 1.38, 1.9],
};
/** 날아와 붙기까지(초). */
const MOUNT = 0.38;
/** 싸우다 박을 때는 이미 몸에 다 댔으니 마지막 뼘만 남았다. */
const PRESSED = 0.91;
/** 칼자국 가운데 맨 끝의 몇은 이음매의 몫으로 남겨 둔다. */
const SEAMS = 2;
/** 이음매가 비치는 밝기. 0.6을 넘으면 하얘져서 칼자국과 헷갈린다. */
const SEAM_GLOW = { hint: 0.16, lit: 0.42, crack: 0.14 };
/** 멀리서도 알게, 열린 이음매에서 고리가 하나씩 퍼지는 사이(초). */
const SEAM_TOLL = 0.4;
/** 거상의 등에서 짐이 묶이는 곳. 뒷벽의 음관 앞 테라스다. */
const CARGO = new Vector3(0, 9.1, -5.4);
/** 톱니가 물리는 횟수. */
const TEETH = 3;
/** 몸에 대는 부품이 가장 잘 보이는 각도(rad). 표적 쪽에서 카메라가 비켜선 만큼이라, 작으면 등이 보이고 크면 가슴이 보인다. 없는 자리는 어디서나 잘 보인다. */
const FACING: Readonly<Partial<Record<Slot, number>>> = { arms: 1.4, shoulders: 1.4, back: 1, jets: 0.65, core: 1.75 };
/** 박은 자리로 다가서는 정도와, 그 자리를 보고 있는 시간(초). near를 더 키우면 발이나 등에 솟은 것이 화면 밖으로 잘린다. */
const GAZE = { near: 0.25, hold: 0.35, stay: 0.7 };
/** 박히는 힘에 몸이 밀리는 정도. */
const SEAT = { weight: 0.9, snap: 0.05, back: 0.36 };
/** 벗겨진 부품이 카메라에서 멀어지는 쪽으로 더 튕기는 정도. 앞으로 튀면 갓 박힌 것을 가린다. */
const CLEAR = 0.7;
/** 갓 박힌 추진기와 화로가 깨어났다가 잦아드는 빠르기와, 새 화로의 불이 온몸의 틈으로 번지는 밝기. */
const AWAKE = { out: 3.2, glow: 2.6 };
/** 유물에 간 금의 밝기. 가만히 있을 때, 바랜 만큼 더, 값을 치르는 순간. */
const FLAW = { rest: 0.07, pale: 0.4, flash: 0.58 };
/** 이보다 먼 것의 그림자는 챙기지 않는다. */
const REACH = 130;
/** 이 안에 이어 맞은 것은 한 번으로 센다(초). */
const SPELL = 0.6;
/** 승부수가 닿기 이만큼 앞서 돌이 튄다(초). 듣고 누르면 간파하는 동안에 든다. */
const DREAD = 0.4;
/** 멎어 가는 심장이 뛰는 사이. 처음과 마지막이고, 두 번째 소리는 곧바로 따라온다(초). */
const PULSE = { from: 0.95, to: 0.42, second: 0.17 };
/** 심장이 멎어 가는 동안 세상이 바래고 어두워지는 정도와, 뛸 때마다 되밝아지는 정도. */
const FAINT = { gray: 0.62, dark: 0.3, beat: 0.14 };
/** 온 힘을 모으는 동안 태엽이 멎어 있다(초). 가슴으로 빨려 드는 불티는 1초에 INHALE줄기다. */
const DRAWN = 1.1;
const INHALE = 180;

/** 한 방이 맞은 몸을 꺾는 무게와 빠르기. bear는 카메라가 다가서는 정도와 버티는 시간이다. 가벼운 칼에는 다가서지 않는다. */
interface Dent extends Beat {
  weight: number;
  bear?: readonly [power: number, hold: number];
}
const DENT: Record<Strike | 'kick' | 'shell' | 'rail' | 'torpedo', Dent> = {
  rise: { weight: 1, snap: 0.05, back: 0.54 },
  sweep: { weight: 1.25, snap: 0.05, back: 0.62 },
  veer: { weight: 1.2, snap: 0.05, back: 0.58 },
  thrust: { weight: 1.7, snap: 0.05, back: 0.64, bear: [0.24, 0.16] },
  crash: { weight: 2, snap: 0.06, back: 0.78, bear: [0.4, 0.24] },
  plunge: { weight: 2.2, snap: 0.06, back: 0.86, bear: [0.46, 0.28] },
  flash: { weight: 2.3, snap: 0.07, back: 0.95, bear: [0.5, 0.34] },
  kick: { weight: 2.1, snap: 0.06, back: 0.78, bear: [0.4, 0.22] },
  shell: { weight: 1.6, snap: 0.06, back: 0.5, bear: [0.22, 0.14] },
  rail: { weight: 1.5, snap: 0.06, back: 0.5, bear: [0.22, 0.14] },
  torpedo: { weight: 0.8, snap: 0.05, back: 0.36 },
};
/** 무너지고, 쓰러지고, 뜯기는 몸. 뜯길 때는 먼저 여명 쪽으로 딸려 왔다가(pull) 떨어져 나가며 튕겨 나간다. */
const RUIN: Record<'break' | 'last' | 'pull' | 'part', Dent & Required<Pick<Dent, 'bear'>>> = {
  break: { weight: 2, snap: 0.08, back: 0.8, bear: [0.85, 0.5] },
  last: { weight: 2.6, snap: 0.08, back: 1, bear: [1, 0.42] },
  pull: { weight: 1.7, snap: 0.09, back: 0.5, bear: [0.75, 0.42] },
  part: { weight: 2.3, snap: 0.07, back: 0.9, bear: [0.95, 0.6] },
};
/** 작은 탄은 한 발마다 몸을 조금씩 떠민다. per는 무게 1이 되는 피해다. 큰 것에 맞아 under도 넘게 꺾여 있으면 그대로 둔다. */
const PELT = { per: 42, most: 0.42, under: 7, snap: 0.04, back: 0.22 };
/** 발로 찬 것은 배에 꽂힌다(m). */
const BELLY = 4.4;
/** 버티는 힘이 바닥날수록 같은 것에 맞아도 이만큼까지 더 꺾인다. 무너질 때가 몸에서 먼저 보인다. */
const TIRED = 0.45;

interface Cut {
  /** 어느 덩어리에 난 자국인가. 덩어리가 움직이면 따라간다. */
  bone: Object3D;
  at: Vector3;
  normal: Vector3;
  length: number;
  heat: number;
}

/** 옆으로 벤 칼이 그리는 몸을 베어 가는 쪽으로 끄는 빠르기(m/s)와 그것이 잦아드는 빠르기. 규칙의 몸은 옆으로 밀리지 않는다. */
const SWEPT = { light: 8, heavy: 14, fade: 5 };
/** 몸이 받은 힘. edge는 칼날이 몸을 가로지른 쪽과 정도(길이 0~1)이고, 부딪힌 것이면 없다. push는 밀린 쪽이다. 모두 세계 좌표다. */
interface Shove {
  edge: Vector3 | null;
  push: Vector3;
  at: Vector3;
}

/** 규칙에서 일어난 일을 그림, 소리, 카메라로 바꾼다. */
export class Show {
  readonly heroBody: Body;
  /** 부품의 사진. 공방과 결과 화면이 쓴다. */
  readonly portraits: Portraits;
  readonly hero: Actor;
  readonly wardrobe: Wardrobe;
  private readonly arms: Armory;
  private readonly heroArmor = armorMaterial({ kind: 'hero', wear: 0.3 });
  /** 아직 여명의 것이 아닌 부품과 날아가는 화살. 겉은 여명과 같다. */
  private readonly plainArmor = armorMaterial({ kind: 'hero', wear: 0.3 });
  private readonly rivals: Readonly<Record<FoeKind, Rival>>;
  /** 지금 맞서는 상대. */
  private rival: Rival;
  private readonly sparks: Sparks;
  /** 발에 차이고 바람에 밀려 튀는 눈 알갱이. */
  private readonly grit: Sparks;
  private readonly clouds: Clouds;
  private readonly tones: Tones;
  private lastImpact = -Infinity;
  private readonly tracers: Tracers;
  private readonly heard = new Map<string, number>();
  private readonly heroTrail: Trail;
  private readonly heroJets: Flames<Jet>;
  private readonly heroStruts: Struts;
  private readonly air: Air;
  /** 잡졸의 몸과 저격선. */
  private readonly raidArmor = armorMaterial({ kind: 'other', wear: 0.35 });
  private readonly squad: Squad;
  private readonly sights: Sights;
  /** 임무 전장의 지형. 신의 광장에서 맞붙을 때는 null이다. */
  private terrain: Terrain | null = null;
  private nagAt = -Infinity;
  private embers = 0;
  private readonly beacons: Beacons;
  private readonly loot: Loot;
  private mounting: { slot: Slot; t: number; /** 박히는 소리가 이미 났나. */ rung?: true } | null = null;
  /** 지금 입은 것과, 그 가운데 값을 치르는 유물. */
  private worn: Outfit = outfit(issued);
  private flaws = new Map<Slot, number>();
  /** 몸에 대던 부품의 톱니가 몇 번 물렸나. */
  private bites = 0;
  /** 몸에 대고 있거나 막 박은 자리와, 카메라가 그 자리를 더 보고 있을 시간. */
  private gaze: { slot: Slot; left: number } | null = null;
  /** 갓 박힌 추진기와 화로가 깨어난 정도(0~1). */
  private readonly awake = { jets: 0, core: 0 };
  private seamGlow = 0;
  private seamAt = 0;
  /** 모아치기로 스친 자리. 터지기 전에 여기서 돌이 먼저 튄다. 튀고 나면 비운다. */
  private omenAt: Vector3 | null = null;
  /** 이번 모아치기의 가장 큰 타격이 아직 남았나. */
  private foretold = false;
  /** 모아치기가 터진 때, 간파한 때, 내가 쏜 때. 모두 실제 시간이다. */
  private brokeAt = -Infinity;
  private readAt = -Infinity;
  private firedAt = -Infinity;
  /** 무너진 상대의 틈이 벌어질 때와, 이미 벌어졌나. */
  private gapesAt = 0;
  private gaped = false;
  /** 내 태엽이 들려야 하는 크기(0~1). 조용한 화면에서는 또렷하고 싸울 때는 멀다. */
  purr = 0;
  private purred = 0;
  private sighIn: number = SIGH[0];
  private farIn: number = FAR[0];
  /** 상대의 몸이 도는 소리의 크기. */
  private growl = 0;
  /** 스치는 소리를 이미 낸 탄. */
  private readonly passed = new WeakSet<Round>();
  private readonly hitLight = new PointLight(0xff8a3c, 0, 90, 1.7);
  private readonly bladeLight = new PointLight(TONE_LIGHT, 0, 60, 1.7);
  /** 아궁이 불빛. 증기를 뿜을 때 몸의 뒤쪽과 바닥의 눈을 물들인다. */
  private readonly heroJetLight = new PointLight(FURNACE_LIGHT, 0, 70, 1.6);
  private readonly foeJetLight = new PointLight(0xff7a30, 0, 70, 1.6);
  private readonly cuts: (Cut | null)[] = Array.from({ length: MAX_CUTS }, () => null);
  private cutHead = 0;
  private now = 1;
  private light = 0;
  private readonly waves: { at: Vector3; t: number; power: number; speed: number }[] = [];
  private radial = 0;
  private split = 0;
  private cool = 0;
  private hold = 0;
  private exhaust = 0;
  /** 도시의 증기 구멍을 차례로 돈다. */
  private breath = 0;
  /** 등에 처음부터 달린 후광을 달고 있나. 증기 구멍의 자리가 다르다. */
  private halo = true;
  private swing = 0;
  /** 심장이 멎어 가는 정도(0~1)와, 다음에 뛸 때까지(초), 방금 뛴 세기. */
  private faint = 0;
  private pulseIn = 0;
  private thud = 0;
  /** 승부수가 온다고 이미 알렸나. */
  private dreaded = false;
  /** 마지막으로 맞을 때 피하려던 것이 어떻게 어긋났나. */
  private fault: Fault = null;
  private hush = 0;
  /** 회피할 때 한 번 세게 뿜는 힘. */
  private burst = 0;
  /** 돌격 분사가 터진 뒤 남은 기세(0~1). */
  private rush = 0;
  /** 상대를 마지막으로 친 힘과 자리. 무너지고 쓰러질 때 그쪽으로 꺾인다. */
  private struck: Shove | null = null;
  /** 옆으로 벤 칼에 상대의 그리는 몸이 끌리는 빠르기. */
  private readonly swept = new Vector3();
  /** 상대의 버티는 힘이 깎인 정도(0~1). */
  private tired = 0;
  private readonly feet = new Map<string, Vector3>();
  best = 0;
  hurtCount = 0;
  private hurtAt = -Infinity;

  constructor(
    private readonly view: View,
    private readonly chase: Chase,
    private readonly hud: Hud,
    private readonly sound: () => Synth | null,
    private readonly clock: () => number,
  ) {
    const { scene, fxScene, pipeline } = view;
    this.heroBody = new Body(HERO_BODY, quarried('hero') ?? heroParts(), this.heroArmor.material);
    const heroRig = new Rig(this.heroBody, HERO_RIG);
    const blade = heroBlade();
    const heroWeapon = new Mesh(weld(blade.body.append(blade.edge).toGeometry()), this.heroArmor.material);
    heroWeapon.castShadow = true;
    heroWeapon.receiveShadow = true;
    heroRig.weapon.add(heroWeapon);
    this.arms = new Armory(this.heroBody, this.heroArmor.material);
    this.wardrobe = new Wardrobe(this.heroBody, heroWeapon, this.arms);
    this.portraits = new Portraits(view.renderer, scene, this.wardrobe, armorMaterial({ kind: 'hero', wear: 0.3, photo: true }).material);
    this.loot = new Loot(this.wardrobe, this.plainArmor.material);
    this.hero = new Actor(this.heroBody, heroRig);
    scene.add(this.heroBody.group, this.loot.group, this.hitLight, this.bladeLight, this.heroJetLight, this.foeJetLight);
    this.heroStruts = new Struts(heroRig, mirrored(HERO_STRUTS), this.heroArmor.material, BR.iron, BR.rod, BR.trim);
    this.heroBody.group.add(this.heroStruts.group);

    const { shared } = pipeline;
    this.sparks = new Sparks(shared);
    this.grit = new Sparks(shared, 'snow', 3600);
    this.clouds = new Clouds(shared);
    this.tones = new Tones(shared);
    this.heroTrail = new Trail(shared, new Color(...CHIME), 0.38);
    this.tracers = new Tracers(shared, this.plainArmor.material, BR.bronze, BR.gold, BR.amber);
    scene.add(...Object.values(this.tracers.solids));
    this.heroJets = new Flames(shared, new Color(...FURNACE));
    this.heroJets.onShed = (at, dir, radius, power) => this.wisp(at, dir, radius, power);
    layJets(this.heroJets, this.heroBody.bones);
    this.air = new Air(shared);
    this.beacons = new Beacons(shared);
    this.sights = new Sights(shared);
    this.sparks.floor = this.grit.floor = (at) => this.floor(at);
    fxScene.add(this.air.group, ...this.beacons.meshes, this.clouds.mesh, this.heroTrail.mesh, this.sparks.mesh, this.grit.mesh, this.tones.mesh, this.sights.mesh, ...this.heroJets.meshes, ...this.tracers.meshes);
    const thud: Debris['onImpact'] = (at, speed, radius) => {
      this.snow(at, 5, radius * 2.2, 0.55);
      this.sparks.burst({ at, dir: UP, spread: 1.2, count: Math.round(speed * 0.5), speed: [4, 20], life: [0.2, 0.7], size: [0.02, 0.05], color: EMBER });
      // 조각은 기체의 발보다 가볍다. 우르르 떨어질 때는 앞 조각과 가까울수록 작게 내고, 거의 겹치면 한 소리로 친다.
      // 화면이 느려져도 귀에 들리는 간격은 그대로이므로 실제 시간으로 잰다
      const now = clock();
      const gap = now - this.lastImpact;
      if (gap < 0.04) return;
      this.lastImpact = now;
      this.hear('shard', Math.min(speed / 9, 2) * (gap < 0.15 ? 0.16 : gap < 0.25 ? 0.25 : 0.4), at);
    };
    const wire = (debris: Debris): void => {
      debris.onImpact = thud;
      debris.floor = (at) => this.floor(at);
    };
    this.squad = new Squad(scene, this.raidArmor);
    wire(this.squad.debris);
    this.squad.onStep = (at, weight) => this.trudge(at, weight);
    this.squad.onLand = (at, kind) => this.arrive(at, kind);
    const rival = (kind: FoeKind): Rival => {
      const made = new Rival(kind, scene, fxScene, shared, this.wardrobe);
      made.jets.onShed = (at, dir, radius, power) => this.wisp(at, dir, radius, power);
      wire(made.debris);
      return made;
    };
    this.rivals = { mute: rival('mute'), after: rival('after') };
    this.rival = this.rivals.mute;
  }

  get foe(): Actor {
    return this.rival.actor;
  }

  /** 맞설 상대를 바꾼다. 다음 reset부터 온전한 모습으로 선다. */
  face(kind: FoeKind): void {
    if (this.rival.kind === kind) return;
    const { shown } = this.rival;
    this.rival.reset();
    this.rival.shown = false;
    this.rival = this.rivals[kind];
    this.foeJetLight.color.set(this.rival.look.light.color);
    this.rival.shown = shown;
  }

  /** 싸울 땅을 바꾼다. null이면 아무것도 없는 신의 광장이다. */
  enter(terrain: Terrain | null): void {
    this.terrain = terrain;
    this.view.town.reset(terrain?.opened ?? 0);
  }

  /** 그 자리에서 딛고 설 수 있는 높이. */
  private floor(at: Vector3): number {
    return this.terrain?.floor(at.x, at.z, at.y, 0.6) ?? 0;
  }

  /** 그 자리의 발밑. above만큼 띄운다. */
  private under(at: Vector3, above = 0.2): Vector3 {
    return new Vector3(at.x, this.floor(at) + above, at.z);
  }

  /** 바닥에 바짝 붙어 있나. */
  private low(at: Vector3, within = LOW): boolean {
    return at.y - this.floor(at) < within;
  }

  /** 땅이 갈라진다. 건물 위에서는 갈라지지 않는다. */
  private crack(at: Vector3, radius: number): void {
    if (this.floor(at) < 0.5) this.view.ground.crack(at.x, at.z, radius);
  }

  /**
   * 상대마다 불꽃까지 켜고 화면 밖에 있어도 한 번 그려, 첫 싸움 도중에 재질을 만드느라 멈칫하지 않게 한다.
   * draw는 그리기만 해야 한다. 싸움을 진행시키면 켜 둔 것이 그 자리에서 다시 꺼진다.
   */
  warm(draw: () => void): void {
    const { kind, shown } = this.rival;
    this.rival.shown = true;
    this.squad.warm(true);
    this.wardrobe.prepare();
    this.heroBody.group.updateMatrixWorld(true);
    this.heroJets.update(1, ALL_JETS);
    for (const mesh of this.beacons.meshes) mesh.visible = true;
    this.tracers.warm(true);
    for (const next of ['after', 'mute'] as const) {
      this.face(next);
      const { body, jets, ghosts, actor } = this.rival;
      body.group.updateMatrixWorld(true);
      jets.update(1, ALL_JETS);
      ghosts?.trace(this.now, actor.position.clone().addScalar(99));
      const hidden: Object3D[] = [];
      body.group.traverse((part) => {
        if (part.frustumCulled) hidden.push(part);
        part.frustumCulled = false;
      });
      draw();
      for (const part of hidden) part.frustumCulled = true;
      ghosts?.clear();
    }
    for (const mesh of this.beacons.meshes) mesh.visible = false;
    this.tracers.warm(false);
    this.squad.warm(false);
    this.face(kind);
    this.rival.shown = shown;
  }

  /**
   * 이번 판에 입고 나올 것과 박을 수 있는 것을 모두 한 번 그려 둔다. 싸우는 도중에 처음 그리면 그 장면이 끊긴다.
   * draw는 그리기만 해야 한다.
   */
  load(rig: Rigging, cargo: Part | null, draw: () => void): void {
    this.rival.wear(rig);
    const { kind, shown } = this.rival;
    const list: { part: Part; owner: FoeKind | null }[] = [...SLOTS.map((s) => ({ part: rig[s], owner: kind })), ...(cargo ? [{ part: cargo, owner: null }] : [])];
    // 유물은 깨져서 떨어지면 도장이 다르다
    const looks = list.flatMap((l) => (l.part.grade === 'proto' ? [l, { ...l, part: { ...l.part, grade: 'custom' as const } }] : [l]));
    // 박으면 무기 창에 비칠 것도 미리 찍는다
    for (const { part } of looks) if (part.slot === 'blade' || CARRIES[part.slot]) this.portraits.keep(part);
    const stage = new Object3D();
    const show = (geometry: BufferGeometry, material: Material): void => {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      stage.add(mesh);
    };
    for (const { part, owner } of looks) {
      for (const { shapes } of this.wardrobe.assemble(part)) for (const { geometry } of shapes) show(geometry, this.heroArmor.material);
      for (const { shapes } of this.wardrobe.loose(part, owner)) for (const { geometry } of shapes) show(geometry, this.plainArmor.material);
    }
    for (const geometry of this.rival.spare) show(geometry, this.rival.armor.material);
    this.rival.shown = true;
    this.view.scene.add(stage);
    draw();
    this.view.scene.remove(stage);
    this.rival.shown = shown;
  }

  /** 벌어진 시간을 곧바로 맞문다. 싸움을 멈춘 채 다른 화면을 띄울 때 부른다. */
  whole(): void {
    this.view.pipeline.fx.rift = 0;
  }

  reset(): void {
    for (const c of [this.sparks, this.grit, this.tones, this.clouds, this.beacons, this.heroTrail, this.tracers, this.heard, this.squad]) c.clear();
    this.sights.update([]);
    this.arms.reset();
    this.rival.reset();
    // 상대는 싸우러 내려올 때 나타난다
    this.rival.shown = false;
    this.nagAt = -Infinity;
    this.loot.clear();
    this.bites = 0;
    this.gaze = null;
    this.awake.jets = this.awake.core = 0;
    this.seamGlow = 0;
    this.lastImpact = -Infinity;
    this.settle();
    this.cuts.fill(null);
    for (let i = 0; i < MAX_CUTS; i++) this.rival.armor.uniforms.uCutPlane.value[i]!.set(0, 0, 0, 0);
    this.view.ground.clearScars();
    this.view.ground.tracks.clear();
    this.waves.length = 0;
    this.light = this.radial = this.split = this.cool = this.hold = this.hush = this.burst = this.rush = 0;
    this.feet.clear();
    this.struck = null;
    this.swept.set(0, 0, 0);
    this.tired = 0;
    this.best = this.hurtCount = 0;
    this.hurtAt = this.brokeAt = this.readAt = this.firedAt = -Infinity;
    this.omenAt = null;
    this.foretold = this.gaped = this.dreaded = false;
    this.faint = this.pulseIn = this.thud = 0;
    this.fault = null;
  }

  // ---- 부품 ----

  /** 여명을 이 차림으로 바꾼다. 날아오던 부품은 그 자리에서 붙은 것으로 친다. */
  dress(worn: Outfit): void {
    if (this.mounting && !this.mounting.rung) this.hear('mount');
    this.settle();
    this.wardrobe.wear(worn);
    this.halo = worn.back.line === 'dawn';
    this.worn = worn;
    this.flaws = new Map([...seared(worn)].map((slot) => [slot, FLAW.rest]));
  }

  /** 이 자리의 부품이 날아와 붙는다. */
  mount(slot: Slot): void {
    this.settle();
    this.mounting = { slot, t: 0 };
    this.hear('swing', 0.7);
  }

  /** 날아오던 부품을 제자리에 둔다. */
  private settle(): void {
    if (!this.mounting) return;
    for (const [part] of this.wardrobe.movers(this.mounting.slot)) part.position.set(0, 0, 0);
    this.mounting = null;
  }

  private fly(dt: number): void {
    const m = this.mounting;
    if (!m) return;
    m.t += dt;
    const { slot } = m;
    const meshes = this.wardrobe.meshes(slot);
    if (m.t < MOUNT) {
      const k = 1 - (m.t / MOUNT) ** 3;
      for (const [part, from] of this.wardrobe.movers(slot)) part.position.copy(from).multiplyScalar(k);
      return;
    }
    this.settle();
    for (const mesh of meshes) {
      const at = mesh.localToWorld(mesh.geometry.boundingSphere!.center.clone());
      this.sparks.burst({ at, dir: UP, spread: 1.6, count: 90, speed: [6, 34], life: [0.2, 0.9], size: [0.02, 0.06], color: HOT });
      this.clouds.puff({ kind: 'flash', at, life: 0.16, size: [1, 4.5], color: BREATH });
      this.steam(at, UP, 5, 9, 1.5);
      this.flare(at, 0.5, FURNACE_LIGHT);
    }
    if (!m.rung) this.hear('mount');
    this.chase.push(0, -26, 0);
    this.chase.punch(-24);
  }

  /** 이 자리가 지금 세계의 어디에 있나. */
  spot(slot: Slot): Vector3 {
    const [bone, x, y, z] = SPOT[slot];
    const at = bone === 'weapon' ? this.hero.rig.weapon : this.heroBody.bones[bone];
    return at.localToWorld(new Vector3(x, y, z));
  }

  /** 상대를 오늘의 차림으로 세워 둔다. null이면 치운다. 공방에서 뜯을 것을 미리 볼 때 쓴다. */
  present(rig: Rigging | null, at = new Vector3()): void {
    this.rival.shown = rig !== null;
    if (!rig) return;
    this.rival.wear(rig);
    this.foe.place(at.x, at.z, Math.PI);
    this.foe.position.y = 0;
  }

  /** 상대의 이 자리가 지금 세계의 어디에 있나. */
  mark(slot: Slot): Vector3 {
    if (slot === 'blade') return this.foe.rig.weapon.localToWorld(new Vector3(0, 6, 0));
    const { bone, at } = this.rival.look.seams[slot][0]!;
    return this.rival.body.bones[bone].localToWorld(new Vector3(...at));
  }

  /** 이 자리의 부품에 선을 두른다. null이면 걷는다. foe면 상대의 몸에서 찾는다. */
  outline(slot: Slot | null, foe = false): void {
    const mount = slot && CARRIES[slot];
    const pieces = !slot ? [] : foe ? this.rival.pieces(slot) : [...this.wardrobe.meshes(slot), ...(mount ? [this.arms[mount].root] : [])];
    this.view.outline.ring(pieces);
  }

  private trait(trait: Trait): void {
    const heart = this.hero.heart(new Vector3());
    const ground = this.under(this.hero.position);
    this.hud.perk(trait);
    if (trait === 'stand') {
      // 쓰러질 것을 버틴 순간은 놓치면 안 된다
      this.hud.say(TRAIT.stand.name);
      this.hear('ready');
      this.cool = 1;
      this.hold = 0.5;
      this.clouds.puff({ kind: 'flash', at: heart, life: 0.35, size: [3, 10], color: scaled(BREATH, 1.3) });
      this.ripple(ground, 18, BREATH, 0.7);
      this.steam(heart, UP, 10, 16, 3);
      this.shock(heart, 0.03, 1.4);
    } else if (trait === 'mend') {
      this.ripple(ground, 12, CHIME, 0.7);
      this.sparks.burst({ at: ground, dir: UP, spread: 0.5, count: 90, speed: [6, 26], life: [0.4, 1.2], size: [0.03, 0.07], color: SIGNAL, gravity: -6 });
    } else if (trait === 'ram' || trait === 'wake') {
      const tip = this.hero.weaponPoint(9, new Vector3());
      this.sparks.burst({ at: tip, dir: heart.sub(tip).negate(), spread: 0.5, count: 110, speed: [20, 90], life: [0.15, 0.55], size: [0.03, 0.09], color: SIGNAL, stretch: 0.05, drag: 3 });
    } else if (trait === 'twice') {
      this.clouds.puff({ kind: 'flash', at: heart, life: 0.2, size: [2, 8], color: GLEAM });
      this.toll(heart, 9, null, 2);
    }
  }

  // ---- 자주 쓰는 조각 ----

  /** 바닥에서 눈이 둥글게 튄다. 솟은 눈보라는 곧 가라앉고, 낮은 눈안개가 바깥으로 깔려 흐른다. */
  private snow(at: Vector3, count: number, radius: number, alpha = 0.6): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random();
      const [c, z] = [Math.cos(a), Math.sin(a)];
      const p = new Vector3(at.x + c * radius * 0.35, at.y + 0.2, at.z + z * radius * 0.35);
      const thick = alpha * (0.7 + Math.random() * 0.5);
      if (i % 3 === 2) {
        const v = radius * (1.9 + Math.random() * 1.3);
        this.clouds.puff({ kind: 'mist', at: p, velocity: [c * v, 0, z * v], life: 1.3 + Math.random() * 1.2, size: [radius * 0.45, radius * (1.2 + Math.random() * 0.8)], color: SNOW, alpha: thick * 0.75 });
        continue;
      }
      const v = radius * (1.5 + Math.random() * 1.5);
      this.clouds.puff({ kind: 'snow', at: p, velocity: [c * v, 6 + Math.random() * radius * 2.6, z * v], life: 0.7 + Math.random() * 0.7, size: [radius * 0.22, radius * (0.6 + Math.random() * 0.5)], color: SNOW, alpha: thick });
    }
  }

  /** 눈 알갱이가 솟았다가 후두두 떨어진다. */
  private spray(at: Vector3, count: number, speed: number): void {
    this.grit.burst({ at: this.under(at, 0.3), dir: UP, spread: 1.4, count, speed: [speed * 0.3, speed], life: [0.45, 1.15], size: [0.035, 0.12], color: SNOW, gravity: 36, drag: 1.5, stretch: 0.02 });
  }

  /** 갇혀 있던 증기가 dir 쪽으로 터져 나온다. */
  private steam(at: Vector3, dir: Vector3, count: number, speed: number, size: number): void {
    for (let i = 0; i < count; i++) {
      const v = dir.clone().add(jitter(0.55)).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.9));
      this.clouds.puff({ kind: 'steam', at: at.clone().add(jitter(size * 0.25)), velocity: [v.x, v.y + 1.5, v.z], life: 0.4 + Math.random() * 0.5, size: [size * 0.2, size * (0.65 + Math.random() * 0.5)], color: STEAM, alpha: 0.5 });
    }
  }

  /** 뿜고 지나간 자리에 남아 떠오르는 증기 한 덩이. */
  private wisp(at: Vector3, dir: Vector3, radius: number, power: number): void {
    this.clouds.puff({ kind: 'steam', at, velocity: [dir.x * 13, dir.y * 13 + 2.4, dir.z * 13], life: 0.5 + Math.random() * 0.45, size: [radius * 2.2, radius * (5.5 + Math.random() * 3.5)], color: STEAM, alpha: 0.26 * power });
  }

  /** 바닥을 따라 가는 고리가 한 벌 퍼진다. */
  private ripple(at: Vector3, reach: number, color: Rgb = CHIME, life = 0.6): void {
    this.tones.strike({ at: this.under(at, 0.35), axis: UP, size: [reach * 0.12, reach], life, color, pitch: 16 });
  }

  /** 몸 둘레로 음조가 울린다. 고리들은 lean 쪽으로 기울고, 가운데가 가장 멀리 퍼진다. */
  private toll(at: Vector3, reach: number, lean: Vector3 | null, many = 3, color: Rgb = CHIME): void {
    const axis = lean ? UP.clone().addScaledVector(lean, 0.6).normalize() : UP;
    for (let i = 0; i < many; i++) {
      const off = i - (many - 1) / 2;
      this.tones.strike({ at: at.clone().addScaledVector(axis, off * 4.4), axis, size: [2.4, reach * (1 - Math.abs(off) * 0.26)], life: 0.4 + i * 0.05, color, pitch: 12 + i * 4, delay: i * 0.04 });
    }
  }

  private flare(at: Vector3, power: number, color: number): void {
    if (power < this.light) return;
    this.light = power;
    this.hitLight.color.set(color);
    this.hitLight.position.copy(at);
  }

  private shock(at: Vector3, power: number, speed = 1.5): void {
    this.waves.push({ at: at.clone(), t: 0, power, speed });
    if (this.waves.length > MAX_WAVES) this.waves.shift();
  }

  /** 세계의 방향 dir이 지금 화면에서 가리키는 쪽으로 카메라를 한 번 민다. 화면 깊이 쪽 힘은 그만큼 덜 민다. */
  private shove(dir: Vector3, power: number, roll: number): void {
    const v = dir.clone().transformDirection(this.view.camera.matrixWorldInverse);
    const k = power / Math.max(Math.hypot(v.x, v.y), 0.55);
    this.chase.push(v.x * k, v.y * k, -v.x * (k / power) * roll);
  }

  private near(at: Vector3): number {
    return clamp(1.3 - at.distanceTo(this.view.camera.position) / 110, 0.15, 1);
  }

  /** 땅을 때린다. color는 때린 쪽의 빛이다. */
  private quake(at: Vector3, radius: number, color: Rgb): void {
    this.crack(at, radius);
    const low = this.under(at, 0.4);
    this.ripple(at, radius * 2.1, color, 0.55);
    this.snow(low, 26, radius * 0.75, 0.8);
    for (let i = 0; i < 9; i++) this.clouds.puff({ kind: 'snow', at: low, velocity: [(Math.random() - 0.5) * 12, 22 + Math.random() * 26, (Math.random() - 0.5) * 12], life: 1.2 + Math.random() * 0.8, size: [1.2, 3.8 + Math.random() * 2.2], color: SNOW, alpha: 0.8 });
    this.spray(low, 220, 34);
    this.sparks.burst({ at: low, dir: UP, spread: 1.1, count: 70, speed: [8, 46], life: [0.3, 1.3], size: [0.03, 0.1], color: HOT });
    (this.rival.shown ? this.rival : this.squad).debris.scatter(low, UP, 16, 21, [0.3, 1.3]);
  }

  // ---- 사건 ----

  handle(e: BattleEvent): void {
    const { chase, hud, view } = this;
    switch (e.type) {
      case 'step': {
        const foe = e.who === 'foe';
        const weight = foe ? this.rival.look.weight.step : 0.85;
        const heavy = weight > 1;
        const at = new Vector3(e.x, e.y + 0.2, e.z);
        const k = clamp(e.stride / 5, 0.35, 1.2);
        this.snow(at, heavy ? 8 : 5, (heavy ? 3.4 : 2.3) * k, heavy ? 0.6 : 0.45);
        this.spray(at, Math.round((heavy ? 60 : 34) * k), heavy ? 16 : 12);
        if (this.floor(at) < 0.5) view.ground.tracks.press(e.x, e.z, (foe ? this.foe : this.hero).yaw, foe ? 1.4 : 1.15, foe ? 2.1 : 1.9, this.hero.position);
        const n = this.near(at);
        this.hear('step', weight * k, at);
        chase.push(0, (heavy ? -15 : -5) * k * n, 0);
        break;
      }
      case 'swing':
        if (e.who === 'hero') this.swing = Math.max(this.swing, e.geared ? MESHED : 1);
        if (e.who === 'foe') this.hear('swing', this.rival.look.weight.swing, this.foe.position);
        // 모아치기는 아무도 스치지 못해도 그 소리로 지나간다
        else if (e.move === 'flash') this.hear('flash');
        else this.hear('swing', e.move === 'crash' || e.move === 'plunge' ? 1.6 : e.move === 'thrust' ? 1.3 : 1);
        break;
      case 'hit':
        this.strike(e);
        hud.teach('hit');
        if (e.move !== 'flash') this.hear('hit', e.power * 1.5, e.at);
        else {
          // 여럿을 꿰뚫어도 시간은 한 번만 부러진다
          if (this.foretold) {
            this.sound()?.breathe();
            this.brokeAt = this.clock();
          }
          this.hear('hit', this.foretold ? 2.5 : 1, e.at);
          this.foretold = false;
        }
        if (e.move === 'flash') hud.breach(1, 0.7);
        this.best = Math.max(this.best, hud.hit());
        break;
      case 'graze': {
        this.hush = 0.5;
        this.omenAt = e.at.clone();
        this.foretold = true;
        const n = new Vector3(e.dir.z * 0.16, 1, -e.dir.x * 0.16).normalize();
        if (e.who === 'foe') this.addCut(e.at, n, 6.5, 0.32);
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.2, size: [1, 7], color: GLEAM });
        this.tones.strike({ at: e.at, axis: n, size: [1.5, 12], life: 0.5, color: CHIME, pitch: 20 });
        break;
      }
      case 'plow':
        this.quake(e.at, 8.5, CHIME);
        this.crowd('slam', 0.9, e.at);
        chase.push(0, -58, 0);
        break;
      case 'hurt':
        this.tally(e.blow);
        hud.hurt();
        this.hear('hurt', 0.75 + e.weight * 0.5, e.at);
        this.sparks.burst({ at: e.at, dir: e.dir, spread: 0.9, count: 150, speed: [12, 70], life: [0.2, 0.9], size: [0.03, 0.1], color: HOT });
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.18, size: [2, 7], color: [7, 3, 1] });
        this.snow(this.under(e.at), 10, 4);
        this.steam(e.at, e.dir, 6, 14, 2.4);
        this.heroArmor.uniforms.uHit.value = 1;
        this.flare(e.at, 1, 0xff7a30);
        // 스친 것은 작게, 무거운 것은 힘이 온 쪽으로 화면까지 밀린다
        this.shock(e.at, lerp(0.02, 0.06, e.weight));
        this.shove(e.force.clone().addScaledVector(UP, -0.3), lerp(34, 104, e.weight), 3.4);
        chase.punch(lerp(-30, -96, e.weight));
        this.split = lerp(0.005, 0.014, e.weight);
        this.radial = lerp(0.015, 0.055, e.weight);
        this.bend(this.hero, { edge: null, push: e.force, at: e.at }, 0.65 + e.weight * 0.65, { snap: 0.05, back: 0.26 + e.weight * 0.3 });
        if (e.weight > 0.6) chase.bear(() => this.hero.heart(new Vector3()), 0.3 + e.weight * 0.2, 0.3);
        this.fault = e.fault;
        if (e.stake) hud.say(slip(e.fault));
        break;
      case 'slam':
        this.quake(e.at, e.radius, scaled(this.rival.look.eye, 0.2));
        this.crowd('slam', 1, e.at);
        this.flare(e.at.clone().setY(e.at.y + 3), 1.1, 0xff6a20);
        this.shock(e.at, 0.02, 2.4);
        chase.push(0, -74 * this.near(e.at), 0);
        chase.punch(44);
        break;
      case 'land':
        if (!e.quakes) {
          // 소리 없이 내려선다. 눈만 둥글게 밀려난다
          this.ripple(e.at, 17, scaled(this.rival.look.eye, 0.08), 0.7);
          this.snow(e.at, 14, 6, 0.5);
          this.spray(e.at, 110, 17);
          this.hear('lunge', 0.7, e.at);
          break;
        }
        this.quake(e.at, 14, scaled(this.rival.look.eye, 0.2));
        this.snow(e.at, 18, 13, 0.5);
        this.hear('slam', 1.2, e.at);
        this.hear('hit', 1.6, e.at);
        this.shock(e.at.clone().setY(e.at.y + 2), 0.022, 2.4);
        chase.push(0, -110, 0);
        chase.punch(80);
        break;
      case 'tell': {
        hud.danger(e.stake);
        const eye = this.rival.body.bones.head.localToWorld(new Vector3(...this.rival.look.gaze));
        this.hear('tell', 1, eye);
        this.clouds.puff({ kind: 'flash', at: eye, life: 0.42, size: [1.5, 7.5], color: this.rival.look.eye });
        break;
      }
      case 'dash': {
        this.hear('dash');
        if (e.near) hud.teach('dash');
        const p = this.hero.position;
        if (this.low(p)) {
          this.snow(this.under(p), 12, 3.8, 0.7);
          this.spray(p, 110, 23);
        }
        this.radial = 0.045;
        this.burst = 1;
        chase.punch(56);
        // 뿜은 자리에 증기가 터지고, 몸 둘레로 음조가 울린다
        const heart = this.hero.heart(new Vector3());
        const from = heart.clone().addScaledVector(e.dir, -4);
        this.clouds.puff({ kind: 'flash', at: from, life: 0.16, size: [1.5, 5.5], color: BREATH });
        this.steam(from, e.dir.clone().negate(), 9, 24, 3);
        this.toll(heart, 9.5, e.dir);
        this.shock(from, 0.014, 2);
        break;
      }
      case 'surge': {
        const p = this.foe.position;
        const k = clamp(e.speed / 90, 0.3, 1.2);
        this.rival.burst = 1;
        // 이어 오자마자 옆으로 미끄러지면 김 빠지는 소리가 겹친다
        this.crowd('lunge', this.rival.look.weight.step > 1 ? 1.5 : k, p, 'foe');
        if (this.rival.kind === 'mute') break;
        if (this.low(p)) {
          this.snow(this.under(p), 9, 3.6 * k, 0.6);
          this.spray(p, Math.round(90 * k), 22);
        }
        const back = this.foe.heart(new Vector3()).addScaledVector(e.dir, -4);
        this.clouds.puff({ kind: 'flash', at: back, life: 0.16, size: [2, 7 * k], color: scaled(this.rival.look.eye, 0.3) });
        this.steam(back, e.dir.clone().negate(), Math.round(7 * k), 22, 2.8);
        break;
      }
      case 'slip': {
        const heart = this.foe.heart(new Vector3());
        this.rival.burst = 1;
        this.hear('parry', 1, heart);
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.2, size: [2, 8], color: scaled(this.rival.look.eye, 0.32) });
        this.toll(heart, 9, e.dir, 2, scaled(this.rival.look.eye, 0.2));
        this.shock(heart, 0.014, 2);
        this.spray(this.foe.position, 80, 20);
        hud.say(e.again ? LORE.calls.slipped : tr('흘려 피함', 'Sidestepped'));
        break;
      }
      case 'link': {
        // 거두지 않고 이어 온다. 증기가 다시 터지는 것으로 안다
        const heart = this.foe.heart(new Vector3());
        this.rival.burst = Math.max(this.rival.burst, 0.7);
        this.crowd('lunge', this.rival.look.weight.step > 1 ? 1 : 0.6, heart, 'foe');
        this.steam(heart, UP, 7, 20, 3);
        break;
      }
      case 'read':
        hud.say(LORE.calls.read[e.habit]);
        this.hear('heed', 1, this.foe.position);
        break;
      case 'ward': {
        const p = this.foe.position;
        this.rival.burst = 1;
        this.hear('heave', 1.2, p);
        this.snow(this.under(p), 14, 6, 0.6);
        this.spray(p, 90, 22);
        break;
      }
      case 'unward': {
        const heart = this.foe.heart(new Vector3());
        this.hear('hit', 1.4, heart);
        this.hear('crack', 1.2, heart);
        this.sparks.burst({ at: heart, dir: UP, spread: 1.5, count: 160, speed: [14, 80], life: [0.2, 0.9], size: [0.03, 0.1], color: HOT });
        this.chips('foe').scatter(heart, UP, 10, 22, [0.14, 0.7]);
        this.shock(heart, 0.02, 2);
        chase.punch(-50);
        break;
      }
      case 'stake': {
        hud.hush();
        hud.teach('stake');
        // 세상이 숨을 죽이고, 눈과 빛이 상대에게 빨려 든다
        const heart = this.foe.heart(new Vector3());
        const ground = this.under(heart);
        const { eye, light } = this.rival.look;
        this.dreaded = false;
        this.hear('heave', 1.4, heart);
        this.sound()?.skip('hum', DRAWN);
        this.cool = Math.max(this.cool, 0.8);
        this.hold = Math.max(this.hold, DRAWN);
        for (const [i, from] of [38, 30, 22].entries()) this.tones.strike({ at: ground.clone().setY(ground.y + 0.35), axis: UP, size: [from, 4], life: 0.5 + i * 0.14, color: scaled(eye, 0.34), pitch: 14 + i * 4 });
        this.steam(heart, UP, 8, 16, 3.4);
        this.flare(heart, 0.7, light.color);
        chase.punch(-34);
        break;
      }
      case 'ignite':
      case 'gambit':
      case 'defy': {
        const heart = this.foe.heart(new Vector3());
        const ground = this.under(heart);
        const { eye, light } = this.rival.look;
        const last = e.type === 'defy';
        hud.say(last ? tr('마지막 숨', 'Last breath') : LORE.calls[e.type][this.rival.kind]);
        this.hear('ignite', 1, heart);
        if (last) {
          this.sound()?.breathe();
          this.hear('collapse', 0.8, this.foe.position);
          hud.breach(0.7, 0.8);
          this.smoke(heart, 8, 4);
        }
        this.rival.burst = 1;
        this.cool = 1;
        this.hold = last ? 1 : 0.7;
        for (const [life, size] of [[0.6, 24], [1.0, 40]] as const) this.ripple(ground, size, scaled(eye, 0.3), life);
        this.toll(heart, 14, null, 3, scaled(eye, 0.24));
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.5, size: [3, 12], color: scaled(eye, 0.5) });
        this.steam(heart, UP, 14, 26, 4.4);
        this.sparks.burst({ at: heart, dir: UP, spread: 1.7, count: 260, speed: [12, 80], life: [0.4, 1.8], size: [0.03, 0.1], color: scaled(eye, 1.4), drag: 1.8 });
        this.snow(ground, 22, 9, 0.7);
        this.spray(heart, 200, 34);
        this.flare(heart, 1.3, light.color);
        this.shock(heart, 0.05, 1.5);
        chase.punch(-60);
        break;
      }
      case 'skid':
        this.hear('skid', e.speed / 40);
        break;
      case 'evade':
        // 자주 읽어 피하면 짧게 끊는다
        this.hear('evade', this.clock() - this.readAt > RARE ? 1.5 : 1);
        this.readAt = this.clock();
        this.sound()?.skip('hum', SKIP.evade);
        // 안내가 이른 대로 했으니 거둔다
        if (e.stake) hud.hush();
        hud.say(e.stake ? tr('승부수 간파', 'Gambit broken') : tr('간파', 'Perfect read'));
        hud.breach(e.stake ? 1.2 : 0.8, e.stake ? 1.1 : 0.75);
        if (e.stake) this.whiff();
        this.cool = 1;
        this.hold = 0.55;
        this.split = 0.008;
        this.shock(this.hero.heart(new Vector3()), 0.035, 1.1);
        this.toll(this.hero.heart(new Vector3()), 15, null, 4);
        break;
      case 'charging':
        break;
      case 'mesh':
        // 물린 톱니가 한 칸 돌고, 다음 칼이 달아오른 채로 나간다
        this.hear('load', 1.4);
        this.swing = MESHED;
        this.sparks.burst({ at: this.hero.weaponPoint(BLADE.base, new Vector3()), dir: UP, spread: 1.2, count: 46, speed: [6, 30], life: [0.12, 0.45], size: [0.02, 0.07], color: HOT });
        hud.mesh();
        break;
      case 'charged': {
        this.hear('ready');
        this.clouds.puff({ kind: 'flash', at: this.hero.weaponPoint(8, new Vector3()), life: 0.3, size: [1.5, 7], color: scaled(GLEAM, 1.4) });
        this.ripple(this.hero.position, 13);
        break;
      }
      case 'release': {
        this.radial = 0.09;
        chase.punch(130);
        const p = this.hero.position;
        if (this.low(p)) {
          this.snow(this.under(p), 18, 6, 0.85);
          this.spray(p, 220, 32);
        }
        this.toll(this.hero.heart(new Vector3()), 11, null);
        this.steam(this.behind(3), UP, 9, 18, 3);
        break;
      }
      case 'seam':
        if (!e.slot || !e.lit) break;
        // 틈은 한 번만 벌어진다. 그 뒤로는 겨눈 자리만 바뀐다
        if (this.gaped) this.hear('lock', 0.6);
        else this.hear('seam', 1, this.foe.heart(new Vector3()), Math.max(this.gapesAt - this.clock(), 0));
        this.gaped = true;
        this.seamAt = 0;
        break;
      case 'crack': {
        this.hear('crack', 0.6 + e.full * 0.8, this.foe.heart(new Vector3()));
        for (const { at, normal } of this.seamsOf(e.slot)) {
          this.sparks.burst({ at, dir: normal, spread: 1.5, count: Math.round(50 + 70 * e.full), speed: [10, 60], life: [0.2, 0.9], size: [0.03, 0.09], color: HOT });
          this.steam(at, UP, 4, 14, 1.8);
        }
        break;
      }
      case 'tear':
        if (e.site !== 'blade' && e.site !== 'cargo') this.tear(e.site, e.clean, e.dir);
        else this.sparks.burst({ at: e.at, dir: UP, spread: 1.2, count: 90, speed: [8, 44], life: [0.3, 1.1], size: [0.03, 0.09], color: HOT });
        if (e.site !== 'blade') this.hear('tear', e.clean ? 1 : 1.5, e.at);
        hud.teach('tear');
        break;
      case 'regrow':
        this.rival.regrow(e.slot);
        this.hear('mount', 0.7, this.foe.heart(new Vector3()));
        for (const { at, normal } of this.seamsOf(e.slot)) this.steam(at, normal, 6, 14, 2);
        break;
      case 'settle': {
        const { grade } = this.loot.part(e.id) ?? { grade: 'stock' as const };
        this.beacons.add(e.id, e.at, grade, GLOW[grade]);
        this.ripple(e.at, grade === 'proto' ? 13 : 8, GLOW[grade], 0.8);
        this.snow(e.at.clone().setY(e.at.y + 0.2), 9, 5, 0.55);
        this.spray(e.at, 70, 18);
        this.hear('drop', GRADES.indexOf(grade) >= 2 ? 2 : 1, e.at);
        break;
      }
      case 'grip':
        this.bites = 0;
        if (!e.snatched) break;
        // 날아오던 것을 손으로 쳐 잡는다
        this.hear('mount');
        this.chase.push(0, -14, 0);
        break;
      case 'slack':
        this.hear('empty', e.hurt ? 1 : 0.5);
        break;
      case 'graft':
        this.graft(e.part);
        break;
      case 'sear':
        this.flaws.set(e.slot, FLAW.flash);
        this.crowd('sear', 1);
        break;
      case 'absolve': {
        // 조금씩 돌아오는 것까지 알리면 시끄럽다
        if (e.amount < 25) break;
        const heart = this.hero.heart(new Vector3());
        this.hear('repair', 0.6);
        this.toll(heart, 9, null, 2, BRASS);
        this.sparks.burst({ at: heart, dir: UP, spread: 1.6, count: 80, speed: [4, 20], life: [0.3, 1], size: [0.03, 0.07], color: BRASS, gravity: -4 });
        break;
      }
      case 'stagger': {
        const late = this.clock() - this.brokeAt < 0.6 ? LATE : 0;
        this.gaped = false;
        this.gapesAt = this.clock() + late + LATE;
        this.hear('collapse', 1, this.foe.position, late);
        hud.breach(0.6, 0.5);
        this.ruin('break');
        this.smoke(this.foe.heart(new Vector3()), 6, 3.4);
        // 무릎과 어깨의 관이 터져 김이 뿜는다
        for (const side of SIDES) for (const bone of [`shin${side}`, `arm${side}`] as const) this.vent(this.rival.body.bones[bone].getWorldPosition(new Vector3()));
        break;
      }
      case 'kneel':
        this.quake(e.at, e.last ? 10 : 7.5, scaled(this.rival.look.eye, 0.12));
        this.crowd('slam', e.last ? 1.2 : 0.8, e.at);
        chase.push(0, (e.last ? -84 : -56) * this.near(e.at), 0);
        chase.punch(e.last ? 40 : 24);
        break;
      case 'brink':
        this.hear('down');
        hud.say(tr('쓰러지기 직전, 간파하면 되살아난다', 'On the brink. Dodge its blow in time to live'));
        hud.breach(1.2, 1.2);
        this.pulseIn = PULSE.from;
        this.smoke(this.hero.heart(new Vector3()), 7, 3);
        break;
      case 'numb':
        this.hear('empty');
        break;
      case 'rekindle': {
        const heart = this.hero.heart(new Vector3());
        this.hear('repair', 1.4);
        this.hear('rush');
        hud.say(tr('심장이 다시 뛴다', 'The heart beats again'));
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.45, size: [2, 10], color: BREATH });
        this.toll(heart, 18, null, 4);
        this.ripple(this.hero.position, 30);
        this.steam(this.behind(3), UP, 16, 26, 4);
        this.sparks.burst({ at: heart, dir: UP, spread: 1.6, count: 200, speed: [8, 46], life: [0.4, 1.5], size: [0.03, 0.09], color: HOT, gravity: -4 });
        this.flare(heart, 1.1, FURNACE_LIGHT);
        break;
      }
      case 'fall':
        if (e.who === 'hero') hud.say(blame(this.rival.kind, e.by, this.fault));
        hud.hush();
        if (e.who === 'foe') {
          hud.say(tr('마지막 일격', 'Final blow'));
          this.ruin('last');
          // 모아치기가 닿기 전에 다른 것이 쓰러뜨렸으면, 그 타격을 기다리던 정적이 쓰러지는 소리를 끊는다
          this.sound()?.breathe();
        }
        this.hear(e.who === 'foe' ? 'fall' : 'down', 1, e.who === 'foe' ? this.foe.position : undefined);
        hud.breach(1.2, 1.6);
        break;
      case 'explode':
        this.explode(e.at);
        this.hear('explode', 1, e.at);
        break;
      case 'trait':
        this.trait(e.trait);
        break;
      case 'leap':
      case 'touch':
        if (e.type === 'leap' && e.who === 'hero') hud.teach('high');
        this.tread(e);
        break;
      case 'spool':
        this.hear('spool');
        this.burst = Math.max(this.burst, 0.5);
        this.clouds.puff({ kind: 'flash', at: this.behind(3), life: 0.24, size: [1, 4], color: BREATH });
        this.steam(this.behind(3), UP, 4, 9, 2);
        break;
      case 'assault':
        this.hear('rush');
        hud.teach('assault');
        this.blaze(e.dir, 1);
        chase.punch(130);
        break;
      case 'chase':
        this.hear('rush', 0.7);
        this.blaze(e.dir, 0.7);
        chase.punch(96);
        break;
      case 'kick':
        this.clash(e.who, e.at, e.dir, true, false);
        if (e.who === 'foe') this.dent('kick', e.dir, e.at);
        else this.squad.jar(e.at, e.dir, 1.6);
        this.hear('hit', 1.8, e.at);
        hud.teach('kick');
        this.best = Math.max(this.best, hud.hit());
        break;
      case 'dry':
        this.hear('empty');
        hud.refuse('energy');
        break;
      case 'shot':
        this.fire(e);
        break;
      case 'bite':
        this.bite(e);
        break;
      case 'burst':
        this.pop(e.at, e.blast, e.kind, e.normal);
        break;
      case 'brace':
        this.hear('brace');
        if (this.low(this.hero.position, 2)) this.snow(this.under(this.hero.position), 8, 3, 0.5);
        this.steam(this.behind(2.5), UP, 4, 9, 1.8);
        break;
      case 'loaded':
        this.hear('load');
        hud.loaded(e.mount);
        break;
      case 'click':
        this.hear('empty');
        hud.refuse(e.mount);
        break;
      case 'ring':
        this.quake(e.at, 11, scaled(this.wave, 0.14));
        this.hear('wave', 1, e.at);
        this.flare(e.at.clone().setY(e.at.y + 4), 1.2, e.who === 'foe' ? this.rival.look.light.color : RAID_LIGHT);
        this.shock(e.at.clone().setY(e.at.y + 3), 0.04, 1.4);
        chase.push(0, -80 * this.near(e.at), 0);
        break;
      case 'scour':
        // 발밑의 불길이 다리를 훑고 지나간다
        this.tally();
        hud.sting(true);
        this.hear('hurt', 0.7, e.at);
        this.sparks.burst({ at: e.at, dir: e.dir.clone().addScaledVector(UP, 0.8), spread: 1.1, count: 120, speed: [10, 56], life: [0.2, 0.9], size: [0.03, 0.1], color: this.wave });
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.16, size: [2, 8], color: scaled(this.wave, 0.4) });
        this.heroArmor.uniforms.uHit.value = 1;
        this.shove(e.dir, 40, 2);
        this.split = Math.max(this.split, 0.006);
        break;
      case 'locked':
        this.hear('alert');
        hud.hunted();
        break;
      case 'overload':
        this.hear('falter');
        this.smoke(this.hero.heart(new Vector3()), 5, 3);
        break;
      case 'mend':
      case 'supply': {
        this.hear('repair');
        const heart = this.hero.heart(new Vector3());
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.4, size: [2, 8.5], color: GLEAM });
        this.toll(heart, 8, null, 2);
        this.sparks.burst({ at: heart, dir: UP, spread: 1.4, count: 120, speed: [5, 26], life: [0.4, 1.3], size: [0.03, 0.08], color: SIGNAL, gravity: -5 });
        break;
      }
      case 'engage':
        this.rival.shown = true;
        break;
      case 'bump': {
        const k = clamp(e.speed / 45, 0.3, 1.4);
        this.hear('land', k * 0.8, e.at);
        this.sparks.burst({ at: e.at, dir: e.normal, spread: 0.9, count: Math.round(50 * k), speed: [8, 40], life: [0.2, 0.8], size: [0.03, 0.09], color: HOT });
        for (let i = 0; i < 7 * k; i++) this.clouds.puff({ kind: 'dust', at: e.at.clone().add(jitter(2.4)), velocity: [e.normal.x * 9 + (Math.random() - 0.5) * 8, 1 + Math.random() * 4, e.normal.z * 9 + (Math.random() - 0.5) * 8], life: 0.8 + Math.random() * 0.7, size: [0.8, 4.4], color: STONE, alpha: 0.5 });
        this.shove(e.normal, 26 * k, 1.4);
        break;
      }
      case 'edge':
        if (this.now - this.nagAt < NAG) break;
        this.nagAt = this.now;
        hud.note(LORE.calls.bound);
        break;
      case 'deploy':
        if (e.kind === 'drone') this.crowd('lunge', 0.5, e.at);
        else if (e.kind === 'bastion') {
          hud.announce(TROOP.bastion.name, TROOP.bastion.what ?? '');
          this.hear('alert', 1.4);
        }
        break;
      case 'warn': {
        const color = e.kind === 'turret' ? SNIPE : RAID;
        this.clouds.puff({ kind: 'flash', at: e.at, life: e.heavy ? 0.42 : 0.22, size: e.heavy ? [1.2, 6] : [0.6, 2.6], color: scaled(color, e.heavy ? 0.7 : 0.4) });
        if (e.heavy) this.crowd(e.rears ? 'heave' : 'draw', 1, e.at);
        break;
      }
      case 'swoop':
        this.hear('lunge', 0.6, e.at);
        this.steam(e.at.clone().addScaledVector(e.dir, -2), e.dir.clone().negate(), 6, 20, 1.8);
        break;
      case 'topple':
        this.hear('collapse', 1, e.at);
        this.smoke(e.at, 9, 4.6);
        for (let i = 0; i < 6; i++) this.vent(e.at.clone().add(jitter(5)));
        chase.punch(-40);
        break;
      case 'wreck':
        this.wreck(e.kind, e.id, e.at, e.dir);
        break;
      case 'aim':
        this.hear('lock', e.held ? 1 : 0.6);
        break;
      case 'goal': {
        const stage = STAGES[e.nth];
        if (stage) hud.announce(stage.name, stage.order);
        else hud.announce(ENEMY[this.rival.kind].name, ENEMY[this.rival.kind].what);
        this.hear('toll');
        break;
      }
      case 'gate': {
        const door = DOORS[e.nth]!;
        this.view.town.open(e.nth);
        hud.say(tr('문이 열린다', 'The gate opens'));
        const foot = new Vector3(door.x, 0.2, door.z);
        this.hear('gate', 1, foot);
        this.snow(foot, 18, 9, 0.6);
        this.sparks.burst({ at: foot.clone().setY(door.top), dir: new Vector3(0, -1, 0), spread: 1.1, count: 90, speed: [4, 22], life: [0.5, 1.6], size: [0.03, 0.09], color: HOT });
        break;
      }
      case 'checkpoint':
        hud.tip(tr(`문 ${e.nth}/${DOORS.length}, AP와 탄을 채웠습니다`, `Gate ${e.nth} of ${DOORS.length}, AP and ammo refilled`));
        break;
    }
  }

  // ---- 잡졸 ----

  /** 잡졸이 발을 디뎠다. */
  private trudge(at: Vector3, weight: number): void {
    const n = this.near(at);
    this.snow(at.clone().setY(at.y + 0.1), Math.round(3 + weight * 2), 1.6 * weight, 0.42);
    if (this.floor(at) < 0.5) this.spray(at, Math.round(20 * weight), 12);
    this.crowd('step', 0.62 * weight, at);
    this.chase.push(0, -3.4 * weight * n, 0);
  }

  /** 하늘에서 내려오거나 옥상에서 솟았다. */
  private arrive(at: Vector3, kind: TroopKind): void {
    const n = this.near(at);
    if (kind === 'drone') return;
    if (kind === 'turret') {
      this.crowd('mount', 1, at);
      this.snow(at.clone().setY(at.y + 0.2), 9, 4, 0.55);
      return;
    }
    if (kind === 'walker') {
      this.crowd('land', 1.1, at);
      this.crack(at, 5);
      this.snow(at.clone().setY(at.y + 0.2), 12, 4.4, 0.7);
      this.spray(at, 90, 22);
      this.sparks.burst({ at: this.under(at, 0.4), dir: UP, spread: 1.4, count: 40, speed: [6, 30], life: [0.2, 0.8], size: [0.03, 0.08], color: HOT });
      this.chase.push(0, -20 * n, 0);
      return;
    }
    this.quake(at, 15, scaled(RAID, 0.14));
    this.snow(this.under(at), 20, 14, 0.55);
    this.hear('slam', 1.2, at);
    this.hear('hit', 1.6, at);
    this.shock(at.clone().setY(at.y + 3), 0.03, 2.2);
    this.chase.push(0, -120 * n, 0);
    this.chase.punch(70);
  }

  /** 잡졸이 부서졌다. 클수록 크게 터진다. */
  private wreck(kind: TroopKind, id: number, at: Vector3, dir: Vector3): void {
    this.squad.scrap(id, kind, dir);
    this.hud.mark(true);
    if (kind === 'bastion') {
      this.hud.fell(TROOP.bastion.name);
      this.detonate(at);
      this.squad.debris.scatter(at, UP, 70, 38, [0.3, 1.7]);
      this.hear('explode', 0.8, at);
      return;
    }
    const big = kind === 'drone' ? 0 : 1;
    this.pop(at, big ? 7.5 : 4.6, 'shell', null);
    this.squad.debris.scatter(at, dir.clone().addScaledVector(UP, 0.8), big ? 26 : 9, big ? 26 : 20, [0.16, big ? 0.95 : 0.55]);
    this.sparks.burst({ at, dir: dir.clone().addScaledVector(UP, 0.5), spread: 0.9, count: big ? 150 : 60, speed: [14, big ? 90 : 60], life: [0.3, 1.5], size: [0.03, 0.1], color: EMBER, drag: 1.4 });
    this.crowd('wreck', big ? 1 : 0.55, at);
  }

  /** 관이 터져 증기와 불꽃이 뿜는다. */
  private vent(at: Vector3): void {
    this.steam(at, jitter(1).setY(0.6).normalize(), 6, 20, 2.6);
    this.sparks.burst({ at, dir: UP, spread: 1.3, count: 34, speed: [6, 34], life: [0.2, 0.9], size: [0.03, 0.08], color: HOT });
  }

  /** 떨어진 잔해가 얼마 동안 불타며 연기를 올린다. */
  private smolder(dt: number): void {
    this.embers -= dt;
    if (this.embers > 0) return;
    this.embers = 0.1;
    for (const w of this.squad.debris.wrecks) {
      if (w.burn <= 0 || Math.random() < 0.45) continue;
      const at = w.object.position.clone().add(jitter(w.radius * 0.6));
      const k = clamp(w.burn / 2, 0.3, 1);
      this.clouds.puff({ kind: 'dust', at, velocity: [(Math.random() - 0.5) * 2, 5 + Math.random() * 3, (Math.random() - 0.5) * 2], life: 1.6 + Math.random(), size: [0.5 + w.radius * 0.3, 2 + w.radius * 1.4], color: SOOT, alpha: 0.5 * k });
      if (Math.random() < 0.6 * k) this.clouds.puff({ kind: 'fire', at, velocity: [0, 3 + Math.random() * 2, 0], life: 0.4 + Math.random() * 0.3, size: [0.3, 0.8 + w.radius * 0.7], color: SOOT, alpha: 0.9 });
    }
  }

  /** 저격선이 어디까지 뻗나. 벽이나 여명의 몸에서 끊는다. */
  private sight(t: Troop): { from: Vector3; to: Vector3; full: number } | null {
    const { laser } = t;
    if (!laser) return null;
    const { from, dir, full } = laser;
    const heart = this.hero.heart(new Vector3()).sub(from);
    const along = heart.dot(dir);
    const near = along > 0 && heart.addScaledVector(dir, -along).length() < 2.6;
    const to = from.clone().addScaledVector(dir, near ? along : 240);
    const wall = this.terrain?.strike(from, to);
    if (wall) to.lerpVectors(from, to, wall.s);
    return { from, to, full };
  }

  // ---- 하늘과 사격 ----

  /** 몸의 뒤로 away만큼 떨어진 자리. */
  private behind(away: number): Vector3 {
    const { yaw } = this.hero;
    return this.hero.heart(new Vector3()).add(new Vector3(-Math.sin(yaw) * away, 0, -Math.cos(yaw) * away));
  }

  /** 땅을 박차고 오르거나, 다시 밟는다. */
  private tread(e: Extract<BattleEvent, { type: 'leap' | 'touch' }>): void {
    const hero = e.who === 'hero';
    const actor = hero ? this.hero : this.foe;
    const at = this.under(actor.position);
    const n = this.near(at) * (hero ? 1 : this.rival.look.weight.step * 0.8);
    if (e.type === 'leap') {
      this.hear('leap', hero ? 1 : this.rival.look.weight.step * 0.8, at);
      if (hero) this.burst = Math.max(this.burst, 0.8);
      this.snow(at, 14, 4.6, 0.8);
      this.spray(at, 130, 25);
      this.ripple(at, 11, hero ? CHIME : scaled(this.rival.look.shot, 0.12), 0.5);
      this.chase.push(0, (hero ? -26 : -12) * n, 0);
      return;
    }
    const k = clamp(e.speed / 26, 0.25, 1.5);
    this.hear('land', k * (hero ? 1 : this.rival.look.weight.step * 0.8), at);
    this.snow(at, Math.round(14 * k) + 6, 2 + 4.2 * k, 0.85);
    this.spray(at, Math.round(150 * k), 23);
    this.sparks.burst({ at, dir: UP, spread: 1.6, count: Math.round(16 * k), speed: [6, 28], life: [0.2, 0.7], size: [0.03, 0.08], color: HOT });
    if (k > 0.8) this.crack(at, 3.4 * k);
    this.chase.push(0, -46 * k * n, 0);
  }

  /** 등 뒤에서 한꺼번에 터뜨려 튀어 나간다. */
  private blaze(dir: Vector3, k: number): void {
    this.burst = 0.8 + 0.5 * k;
    this.rush = k;
    this.radial = 0.05 + 0.04 * k;
    this.split = 0.004 * k;
    const from = this.behind(4);
    this.clouds.puff({ kind: 'flash', at: from, life: 0.2, size: [2, 6 + 2 * k], color: BREATH });
    this.sparks.burst({ at: from, dir: dir.clone().negate(), spread: 0.7, count: Math.round(70 * k), speed: [14, 80], life: [0.15, 0.6], size: [0.03, 0.08], color: HOT, drag: 2.4 });
    this.steam(from, dir.clone().negate(), Math.round(20 * k), 40, 3.4);
    this.toll(this.hero.heart(new Vector3()), 8 + 4 * k, dir);
    this.shock(from, 0.03 * k, 2);
    this.flare(from, 0.6 * k, FURNACE_LIGHT);
    const p = this.hero.position;
    if (!this.low(p)) return;
    this.snow(this.under(p), 18, 5.6, 0.85);
    this.spray(p, 200, 30);
  }

  /** 소리를 낸다. at은 소리가 난 자리다. 적지 않으면 내 몸이나 계기에서 나는 것으로 친다. */
  private hear(id: ShotId, power = 1, at?: Vector3, after = 0): void {
    this.sound()?.play(id, power, at && this.bearing(at), after);
  }

  /** 이 자리의 소리가 얼마나 가깝고 어느 쪽에서 오나. */
  private bearing(at: Vector3): Spot {
    const { x, z } = at.clone().applyMatrix4(this.view.camera.matrixWorldInverse);
    // 코앞에서는 조금만 비켜나도 방향이 크게 튀므로 눌러 둔다
    return { near: this.near(at), pan: clamp(x / Math.max(Math.hypot(x, z), CLOSE), -1, 1) * PAN };
  }

  /** 촘촘히 겹치는 소리는 하나만 낸다. 낸 쪽(who)이 다르면 따로 세어, 남의 연발이 내 발사음을 지우지 않는다. */
  private crowd(id: keyof typeof CROWD, power: number, at?: Vector3, who: Who | '' = ''): void {
    const now = this.clock();
    const key = `${id}${who}`;
    if (now - (this.heard.get(key) ?? -Infinity) < CROWD[id]) return;
    this.heard.set(key, now);
    this.hear(id, power, at);
  }

  /** 스친 것이 터지기 전에 결과가 먼저 들린다. 돌이 튀고, 정적이 오고, 그다음에 맞는다. */
  private portend(battle: Battle): void {
    const left = this.omenAt && battle.omen;
    // 화면 한 장 앞서 걸어 두어야 정확한 때에 난다
    if (!this.omenAt || left === null || left > OMEN + 1 / 30) return;
    this.hear('omen', 1, this.omenAt, Math.max(left - OMEN, 0));
    // 터질 때 정적을 깨므로, 끝은 조금 늦어도 된다
    this.sound()?.still(Math.max(left - STILL, 0), STILL * 1.5);
    this.omenAt = null;
  }

  /** 온 힘이 허공과 땅을 친다. 제 무게에 무릎이 먼저 꺾인다. */
  private whiff(): void {
    const at = this.foe.position.clone();
    if (!this.low(at)) return;
    this.quake(at, 9, scaled(this.rival.look.eye, 0.2));
    this.crowd('slam', 0.9, at);
    this.shock(at, 0.024, 2);
    this.chase.push(0, -60 * this.near(at), 0);
  }

  /** 온 힘을 모으는 동안. 불티가 가슴으로 빨려 들고, 닿기 바로 앞에 돌이 튄다. 빛나는 정도를 돌려준다. */
  private dread(stepped: number, battle: Battle): number {
    const come = battle.stake;
    if (!come) return 0;
    const heart = this.foe.heart(new Vector3());
    const { eye } = this.rival.look;
    // 화면이 얼마나 자주 그려지든 같은 만큼 빨려 든다
    for (let i = Math.floor(stepped * INHALE + Math.random()); i > 0; i--) {
      const out = jitter(1).normalize();
      const far = 7 + Math.random() * 6;
      this.sparks.burst({ at: heart.clone().addScaledVector(out, far), dir: out.negate(), spread: 0.08, count: 2, speed: [far / 0.34, far / 0.22], life: [0.2, 0.3], size: [0.04, 0.1], color: scaled(eye, 1.2), gravity: 0, drag: 0.4 });
    }
    if (!this.dreaded && come.left < DREAD) {
      this.dreaded = true;
      this.hear('omen', 1.4, heart);
      this.flare(heart, 0.9, this.rival.look.light.color);
    }
    return come.near;
  }

  /** 멎어 가는 심장. 멎을 때가 가까울수록 빨리 뛰고, 뛸 때마다 바랜 세상이 잠깐 밝아진다. */
  private ebb(real: number, battle: Battle): void {
    const left = battle.hero.brink / BRINK.seconds;
    this.faint += ((left > 0 ? 1 : 0) - this.faint) * follow(left > 0 ? 9 : 3, real);
    this.thud *= Math.exp(-5 * real);
    if (left <= 0) return;
    this.pulseIn -= real;
    if (this.pulseIn > 0) return;
    this.pulseIn += lerp(PULSE.to, PULSE.from, left);
    this.thud = 1;
    this.hear('step', 1.4);
    this.hear('step', 0.9, undefined, PULSE.second);
    this.sparks.burst({ at: this.hero.heart(new Vector3()), dir: UP, spread: 1.5, count: 14, speed: [3, 14], life: [0.3, 0.9], size: [0.03, 0.07], color: HOT, gravity: 6 });
  }

  /** 늘 도는 것들. 태엽은 purr만큼 들리고, 도시는 이따금 숨을 쉰다. */
  private hum(real: number, boost: number, charge: number, battle: Battle): void {
    const sound = this.sound();
    this.purred += (this.purr - this.purred) * follow(1.6, real);
    const { graft } = battle.hero;
    sound?.drive({ jet: boost, charge, hum: this.purred * (charge > 0 ? HUSHED : 1), bore: battle.grafting && graft ? Math.max(graft.t / GRAFT.seconds, 0.03) : 0 });
    if (!sound) return;
    this.prowl(real, battle, sound);
    this.farIn -= real;
    if (this.farIn <= 0) {
      this.farIn = lerp(...FAR, Math.random());
      sound.play('far', 1, { near: lerp(0.5, 1, Math.random()), pan: lerp(-0.9, 0.9, Math.random()) });
    }
    this.sighIn -= real;
    if (this.sighIn > 0) return;
    this.sighIn = lerp(...SIGH, Math.random());
    sound.play('sigh', 1, { near: 1, pan: 0 });
  }

  /** 상대의 몸이 도는 소리. 서 있기만 해도 들리고, 움직이거나 분사하거나 힘을 모을수록 커진다. 보지 않아도 어디 있는지 안다. */
  private prowl(real: number, battle: Battle, sound: Synth): void {
    const { foe, rival } = this;
    const alive = rival.shown && battle.foeAlive;
    const { x, z } = foe.velocity;
    const effort = clamp(Math.max(Math.hypot(x, z) / 42, foe.pose.bo * 0.8, battle.stake?.near ?? 0, battle.foe.mode === 'attack' ? 0.7 : 0), 0, 1);
    this.growl += ((alive ? lerp(IDLING, 1, effort) : 0) - this.growl) * follow(5, real);
    const [mine, other] = rival.kind === 'mute' ? (['moan', 'whir'] as const) : (['whir', 'moan'] as const);
    sound.drive({ [mine]: this.growl, [other]: 0 });
    if (alive) sound.place(mine, this.bearing(foe.heart(new Vector3())));
  }

  /** 맞지 않고 곁을 지나가는 적의 탄. 소리가 가장 커지는 때와 스치는 때가 맞게 조금 앞서 낸다. */
  private brush(battle: Battle): void {
    for (const { round, at, gap } of battle.passing(WHIZ.ahead)) {
      if (gap > WHIZ.reach || this.passed.has(round)) continue;
      this.passed.add(round);
      this.crowd('whiz', (HEFT[round.spec.kind] ?? 1) * lerp(1.1, 0.5, gap / WHIZ.reach), at);
    }
  }

  /** 쏜 쪽과 탄의 종류마다 다른 빛. 여명의 어깨 포와 칼이 날린 것은 음조로 빛난다. */
  private glow(who: Who, kind: RoundKind): Rgb {
    return who === 'hero' ? (kind === 'crescent' || sung(who, kind) ? SONG : SHOT) : who === 'foe' ? this.rival.look.shot : kind === 'bolt' ? SNIPE : RAID;
  }

  private readonly tint = (round: Round): Rgb => this.glow(round.from, round.spec.kind);

  /** 바닥을 훑는 파동의 빛. 상대가 내려오기 전에는 방벽의 것이다. */
  private get wave(): Rgb {
    return this.rival.shown ? this.rival.look.shot : RAID;
  }

  /** 총구의 불꽃과 되미는 힘. */
  private fire(e: Extract<BattleEvent, { type: 'shot' }>): void {
    const hero = e.who === 'hero';
    const { kind, at, dir } = e;
    const n = hero ? 1 : this.near(at);
    const troop = e.who === 'troop';
    const color = this.glow(e.who, kind);
    const light = hero ? (sung(e.who, kind) ? TONE_LIGHT : FURNACE_LIGHT) : troop ? RAID_LIGHT : this.rival.look.light.color;
    const mount = e.mount ?? MOUNTED[kind];
    if (mount && !troop) (hero ? this.arms : this.rival.arms).kick(mount);
    if (kind === 'slug' || kind === 'pellet' || kind === 'bolt') {
      const k = kind === 'pellet' ? 1.8 : kind === 'bolt' ? 1.15 : 0.85;
      // 내가 쏘는 것은 화면 구석의 팔에서 나므로, 쏘는 줄 알게 불길과 빛을 키운다. 달리는 몸을 불길이 따라간다
      const big = hero ? 1.75 : 1;
      const run = hero ? this.hero.velocity : null;
      this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, 0.6), ...(run && { velocity: [run.x, run.y, run.z] }), life: 0.07 * (hero ? 1.2 : 1), size: [0.6 * big, 3.1 * k * big], color: scaled(hero ? MUZZLE : color, hero ? 0.75 : 0.45) });
      if (run) this.clouds.puff({ kind: 'muzzle', at: at.clone().addScaledVector(run, 0.03), velocity: [dir.x, dir.y, dir.z], life: 0.075, size: [4 * k, 9.5 * k], color: MUZZLE, seed: (e.nth * 0.618) % 1 });
      this.sparks.burst({ at, dir, spread: 0.3 * k, count: Math.round(9 * k * k), speed: [20, 90], life: [0.05, 0.22], size: hero ? [0.05, 0.13] : [0.03, 0.07], color, drag: 5 });
      if (kind !== 'bolt') {
        // 탄피가 옆으로 튄다
        this.sparks.burst({ at: at.clone().addScaledVector(dir, -4.6), dir: new Vector3(dir.z, 1.1, -dir.x), spread: 0.35, count: kind === 'pellet' ? 3 : 1, speed: [7, 13], life: [0.8, 1.3], size: hero ? [0.12, 0.19] : [0.07, 0.11], color: BRASS, gravity: 34, drag: 0.3, stretch: 0.014 });
        if (Math.random() < 0.35 * k) this.clouds.puff({ kind: 'steam', at, velocity: [dir.x * 7, 2.5, dir.z * 7], life: 0.5, size: [0.4, 1.9 * k], color: STEAM, alpha: 0.26 });
      }
      this.flare(at, (hero ? 0.42 : 0.16) * k * n, light);
      // 저격은 멀리서도 들린다
      if (troop && kind === 'bolt') this.hear('cannon', 0.7, at);
      else this.crowd(hero ? 'gun' : 'volley', (kind === 'pellet' ? 1.5 : kind === 'bolt' ? 1.05 : troop ? 0.6 : 0.8) * (!hero && this.clock() - this.firedAt < 0.25 ? UNDER : 1), hero ? undefined : at, e.who);
      if (hero) this.firedAt = this.clock();
      if (hero) this.shove(dir.clone().negate(), kind === 'pellet' ? 34 : 3.4, 0.8);
      return;
    }
    if (kind === 'missile' || kind === 'torpedo') {
      const k = kind === 'torpedo' ? 1.9 : 1;
      this.clouds.puff({ kind: 'flash', at, life: 0.12, size: [0.6, 3.6 * k], color: scaled(color, 0.4) });
      this.steam(at, dir.clone().negate().addScaledVector(UP, -0.4), Math.round(2 * k), 10, 2.2 * k);
      this.crowd('missile', k, hero ? undefined : at, e.who);
      return;
    }
    if (kind === 'scrap') {
      // 쏘는 것이 아니라 철퇴로 쳐 날린다. 불길 없이 친 자리에서 불똥과 부스러기가 튄다
      this.clouds.puff({ kind: 'flash', at, life: 0.06, size: [0.5, 2.6], color: [5, 2.4, 0.8] });
      this.sparks.burst({ at, dir, spread: 0.75, count: 46, speed: [14, 95], life: [0.12, 0.6], size: [0.03, 0.09], color: HOT, gravity: 20, drag: 2.5 });
      this.chips('foe').scatter(at, dir, 3, 26, [0.12, 0.4]);
      this.flare(at, 0.22 * n, light);
      this.crowd('hit', 1, at);
      return;
    }
    if (kind === 'crescent') {
      this.clouds.puff({ kind: 'flash', at, life: 0.16, size: [2, 9], color: scaled(color, 0.45) });
      this.hear('crescent', 1, at);
      return;
    }
    // 어깨 포. 음조로 쏘면 포구 앞에 고리가 줄지어 울리고, 아니면 불길이 터진다. 양옆으로는 증기가 빠진다
    const song = sung(e.who, kind);
    this.hear('cannon', 1, hero ? undefined : at);
    this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, 1.4), life: 0.17, size: [2, song ? 7.5 : 10], color: scaled(color, song ? 0.4 : 0.55) });
    this.sparks.burst({ at, dir, spread: song ? 0.12 : 0.4, count: song ? 90 : 150, speed: [30, 170], life: [0.1, 0.5], size: [0.04, 0.12], color, drag: 4 });
    if (song) for (let i = 0; i < 5; i++) this.tones.strike({ at: at.clone().addScaledVector(dir, 1.5 + i * i * 1.5), axis: dir, size: [0.8, 5.6 - i * 0.75], life: 0.42, color: scaled(color, 0.26), pitch: 10 + i * 4, delay: i * 0.022 });
    else for (let i = 0; i < 8; i++) this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(dir, i * 0.5), velocity: [dir.x * (12 + i * 3), dir.y * 14 + 2, dir.z * (12 + i * 3)], life: 0.35 + Math.random() * 0.3, size: [0.8, 3 + Math.random() * 1.4], color: SOOT, alpha: 0.8 });
    for (const side of [-1, 1]) this.steam(at, new Vector3(dir.z * side - dir.x * 0.5, 0.15, -dir.x * side - dir.z * 0.5), 5, 24, 3);
    this.flare(at, 0.9 * n, light);
    this.shock(at, 0.026 * n, 2.1);
    const stand = hero ? this.hero.position : troop ? at : this.foe.position;
    if (this.low(stand, troop ? 14 : 4)) {
      this.snow(this.under(stand), 16, 5.5, 0.7);
      this.spray(stand, 130, 22);
    }
    if (!hero) return;
    this.shove(dir.clone().negate(), 74, 2.2);
    this.chase.punch(-64);
    this.radial = Math.max(this.radial, 0.03);
  }

  /** 맞은 횟수를 센다. 연발로 이어 맞은 것은 한 번으로 친다. 휘두른 무기에 맞은 것은 언제나 따로 센다. */
  private tally(always = false): void {
    if (always || this.now - this.hurtAt > SPELL) this.hurtCount++;
    this.hurtAt = this.now;
  }

  /** 쏜 것이 몸에 맞았다. */
  private bite(e: Extract<BattleEvent, { type: 'bite' }>): void {
    const { at, dir, kind, who } = e;
    const back = dir.clone().negate().addScaledVector(UP, 0.3);
    // 잡졸의 달아오름은 한 대씩 따로 그린다
    const armor = who === 'foe' ? this.rival.armor : who === 'hero' ? this.heroArmor : null;
    const heavy = kind === 'rail' || kind === 'shell' || kind === 'torpedo' || kind === 'crescent';
    // 앞을 막은 철퇴에 맞은 것은 옆으로 길게 튕겨 나가고, 맞았다는 표시가 뜨지 않는다
    if (e.blunt) {
      this.sparks.burst({ at, dir: back, spread: 1.5, count: 22, speed: [30, 90], life: [0.14, 0.5], size: [0.03, 0.08], color: HOT });
      if (e.blast > 0) this.pop(at, e.blast, kind, null);
      this.crowd('ping', 1.7, at, who);
      return;
    }
    this.sparks.burst({ at, dir: back, spread: 0.85, count: heavy ? 130 : kind === 'bolt' ? 26 : 13, speed: [8, heavy ? 80 : 46], life: [0.12, heavy ? 0.9 : 0.5], size: [0.03, heavy ? 0.1 : 0.07], color: HOT });
    this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, -0.8), life: 0.09, size: [0.6, heavy ? 6.5 : 2.4], color: [6, 3, 1] });
    if (armor) armor.uniforms.uHit.value = Math.max(armor.uniforms.uHit.value, heavy ? 1 : 0.22);
    if (e.blast > 0) this.pop(at, e.blast, kind, null);
    else this.crowd('ping', heavy ? 1.8 : kind === 'pellet' ? 0.7 : 1, at, who);
    if (who !== 'hero') {
      this.hud.mark(heavy);
      // 음조로 꿰뚫은 자리에서 고리가 되울린다
      if (heavy && kind !== 'torpedo') for (const k of [0, 1]) this.tones.strike({ at, axis: dir, size: [0.6, 8 - k * 3], life: 0.45, color: CHIME, pitch: 14 + k * 8, delay: k * 0.05 });
      if (Math.random() < 0.3 || heavy) this.chips(who).scatter(at, back, heavy ? 12 : 1, 18, [0.12, heavy ? 0.7 : 0.34]);
      if (who === 'foe') {
        // 작은 탄에 무너져도 그 탄이 밀던 쪽으로 무너진다
        this.struck = { edge: null, push: dir.clone(), at: at.clone() };
        if (kind === 'shell' || kind === 'rail' || kind === 'torpedo') this.dent(kind, dir, at);
        else if (this.foe.rig.flinch.size < PELT.under) this.bend(this.foe, { edge: null, push: dir, at }, Math.min(e.damage / PELT.per, PELT.most), PELT);
      }
      if (who === 'troop' && heavy) this.squad.jar(at, dir, 1);
      if (kind !== 'rail') return;
      if (who === 'foe') this.addCut(at, new Vector3(dir.z * 0.2, 1, -dir.x * 0.2).normalize(), 2.6, 1);
      this.smoke(at, 5, 2.6);
      this.chase.punch(-40);
      return;
    }
    this.tally();
    this.hud.sting(heavy);
    this.shove(dir, heavy ? 44 : 7, 1.4);
    if (!heavy) return;
    this.split = Math.max(this.split, 0.006);
    this.bend(this.hero, { edge: null, push: dir, at }, 0.8, { snap: 0.05, back: 0.32 });
  }

  /** 이 몸에서 떨어지는 쇳조각. */
  private chips(who: Who): Debris {
    return who === 'troop' ? this.squad.debris : this.rival.debris;
  }

  /** 터진다. r은 폭발의 반지름, normal은 닿은 면의 바깥 방향이다. */
  private pop(at: Vector3, r: number, kind: RoundKind, normal: Vector3 | null): void {
    if (r <= 0) {
      this.sparks.burst({ at, dir: normal ?? UP, spread: 1, count: 8, speed: [6, 26], life: [0.15, 0.5], size: [0.02, 0.06], color: HOT });
      if (!normal) return;
      // 땅과 벽에서 돌가루가 튄다
      const [x, y, z] = [normal.x * 6, normal.y * 5 + 1, normal.z * 6];
      for (let i = 0; i < 2; i++) this.clouds.puff({ kind: 'dust', at: at.clone().addScaledVector(normal, 0.4), velocity: [x + (Math.random() - 0.5) * 5, y + Math.random() * 2, z + (Math.random() - 0.5) * 5], life: 0.6 + Math.random() * 0.5, size: [0.3, 1.8 + Math.random()], color: STONE, alpha: 0.4 });
      return;
    }
    const n = this.near(at);
    const many = Math.round(2 + r * 1.1);
    this.clouds.puff({ kind: 'flash', at, life: 0.1 + r * 0.012, size: [r * 0.4, r * 1.7], color: [7, 3.2, 0.9] });
    for (let i = 0; i < many; i++) {
      const d = jitter(1).normalize();
      const v = r * (1.2 + Math.random() * 1.4);
      this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(d, r * 0.18), velocity: [d.x * v, Math.abs(d.y) * v + 2, d.z * v], life: 0.35 + Math.random() * 0.25 + r * 0.03, size: [r * 0.2, r * (0.55 + Math.random() * 0.35)], color: SOOT, alpha: 0.9 });
    }
    this.smoke(at, Math.round(1 + r * 0.5), 1 + r * 0.42);
    this.sparks.burst({ at, dir: UP, spread: 1.6, count: Math.round(18 + r * 13), speed: [8, 26 + r * 6], life: [0.2, 0.9], size: [0.03, 0.09], color: HOT });
    if (this.low(at, r)) {
      const low = this.under(at);
      this.snow(low, Math.round(5 + r * 1.4), r * 0.75, 0.8);
      if (r > 5) {
        this.crack(at, r * 0.8);
        this.spray(low, Math.round(r * 16), 27);
      }
    }
    this.flare(at, (0.25 + r * 0.075) * n, 0xff9140);
    this.crowd('blast', clamp(r / 5, 0.45, 1.8), at);
    this.shock(at, 0.003 * r * n, 2);
    this.chase.push(0, -4.5 * r * n, 0);
    if (kind === 'shell') this.chase.punch(-5 * r * n);
  }

  private strike(e: Extract<BattleEvent, { type: 'hit' }>): void {
    const flash = e.move === 'flash';
    this.clash(e.who, e.at, e.dir, e.heavy, flash);
    // 칼은 붙들려 있고 몸이 먼저 밀고 들어간다. 모아치기는 이미 지나온 뒤다
    if (!flash) this.dig(e.power);
    if (e.who === 'troop') this.squad.jar(e.at, e.dir, e.power);
    if (e.who !== 'foe') return;
    this.addCut(e.at, e.normal, flash ? 6.5 : 3.6 + (e.heavy ? 1.4 : 0), 1);
    this.dent(e.move, e.dir, e.at);
  }

  /** 맞은 몸을 꺾는다. */
  private bend(actor: Actor, by: Shove, weight: number, beat: Beat): void {
    actor.rig.flinch.take(this.bent(actor, by, weight), beat);
  }

  /** 받은 힘이 그 몸을 꺾는 모양. */
  private bent(actor: Actor, { edge, push, at }: Shove, weight: number): Bend {
    const spot = actor.inward(at.clone().sub(actor.position));
    // 무릎을 꿇었으면 심장도 낮다. 맞은 높이는 지금의 몸에 견준다
    spot.y *= HEART / Math.max(actor.heart(new Vector3()).y - actor.position.y, 1);
    const force = actor.inward(push.clone().normalize());
    return edge ? dragBy(actor.inward(edge.clone()), force, spot, weight) : bendBy(force, spot, weight);
  }

  /** 상대가 맞았다. 칼날은 지나가는 쪽으로 몸을 끌고, 찌르거나 박힌 것은 몸을 민다. */
  private dent(by: keyof typeof DENT, dir: Vector3, at: Vector3): void {
    const { weight, bear, ...beat } = DENT[by];
    this.struck = this.shoved(by, dir, at);
    const { edge } = this.struck;
    if (edge && by !== 'flash') this.swept.addScaledVector(edge.clone().setY(0), bear ? SWEPT.heavy : SWEPT.light);
    this.bend(this.foe, this.struck, weight * (1 + this.tired * TIRED), beat);
    if (bear) this.chase.bear(() => this.foe.heart(new Vector3()), ...bear);
  }

  /** 무엇에 맞았느냐에 따라 상대가 받는 힘. */
  private shoved(by: keyof typeof DENT, dir: Vector3, at: Vector3): Shove {
    const away = this.foe.position.clone().sub(this.hero.position).setY(0).normalize();
    if (by === 'shell' || by === 'rail' || by === 'torpedo') return { edge: null, push: dir.clone(), at: at.clone() };
    // 모아치기는 이미 뚫고 지나간 뒤다. 여명이 어디에 서 있든 벤 쪽으로 끌려간다
    if (by === 'flash') return { edge: dir.clone(), push: dir.clone(), at: at.clone() };
    // 찌르고 차는 것은 배에 꽂힌다
    if (by === 'thrust' || by === 'kick') return { edge: null, push: away, at: at.clone().setY(this.foe.position.y + BELLY) };
    // 칼끝은 닿는 순간 앞으로도 나아간다. 몸을 끌고 가는 것은 그것을 뺀 나머지, 곧 화면에서 베어 가는 쪽이다
    const edge = dir.clone().addScaledVector(away, -dir.dot(away));
    return { edge, push: away, at: at.clone() };
  }

  /** 상대가 무너지거나 쓰러진다. 마지막으로 맞은 쪽으로 크게 꺾인다. */
  private ruin(how: 'break' | 'last'): void {
    const { weight, bear, ...beat } = RUIN[how];
    const heart = this.foe.heart(new Vector3());
    this.bend(this.foe, this.struck ?? { edge: null, push: this.foe.position.clone().sub(this.hero.position).setY(0), at: heart }, weight, beat);
    this.chase.bear(() => this.foe.heart(new Vector3()), ...bear);
  }

  /** 칼을 박은 여명의 몸. 멈춘 동안 무게를 싣고 파고들었다가, 뚫고 나가며 한 번 되튄다. */
  private dig(power: number): void {
    const k = clamp(power, 0.5, 1.5);
    const rest = { twist: 0, lean: 0, high: 0.5, x: 0, toss: 0 };
    this.hero.rig.flinch.take({ ...rest, pitch: 9 * k, z: 0.7 * k, sink: 0.75 * k, arm: 10 * k }, {
      snap: 0.07, back: 0.3,
      then: { bend: { ...rest, pitch: -6 * k, z: -0.45 * k, sink: 0.3 * k, arm: 22 * k }, beat: { snap: 0.1, back: 0.34 } },
    });
  }

  /** 쇠와 쇠가 세게 부딪친다. */
  private clash(who: Who, at: Vector3, dir: Vector3, heavy: boolean, flash: boolean): void {
    const { chase } = this;
    const e = { at, dir };
    const big = heavy ? 1 : 0;
    const body = who === 'foe' ? this.foe.position : at;
    const out = this.hero.position.clone().sub(body).setY(0).normalize();
    // 베는 쪽으로 쏟아지는 줄기, 되튀는 줄기, 느리게 떨어지는 쇳물
    this.sparks.burst({ at: e.at, dir: e.dir.clone().addScaledVector(out, 0.25), spread: 0.34, count: 170 + big * 170, speed: [18, 105 + big * 45], life: [0.18, 0.85], size: [0.03, 0.1], color: HOT, stretch: 0.045, drag: 2.2 });
    this.sparks.burst({ at: e.at, dir: out.clone().addScaledVector(UP, 0.35), spread: 0.95, count: 80 + big * 90, speed: [8, 48], life: [0.3, 1.2], size: [0.025, 0.08], color: HOT });
    this.sparks.burst({ at: e.at, dir: e.dir.clone().addScaledVector(UP, 0.6), spread: 0.8, count: 26 + big * 30, speed: [5, 26], life: [0.7, 1.9], size: [0.1, 0.22], color: EMBER, gravity: 26, drag: 0.4, stretch: 0.03 });
    if (flash) this.sparks.burst({ at: e.at, dir: e.dir, spread: 0.2, count: 160, speed: [40, 170], life: [0.15, 0.6], size: [0.04, 0.12], color: SIGNAL, stretch: 0.05, drag: 3 });
    // 빛은 맞은 겉면에 붙는다. 더 크거나 앞으로 나오면 온몸으로 내리찍은 여명의 머리와 어깨를 덮는다
    this.clouds.puff({ kind: 'flash', at: e.at.clone().addScaledVector(out, 0.5), life: 0.16 + big * 0.04, size: [2, 5 + big * 1.6], color: flash ? scaled(GLEAM, 1.7) : [8.5, 4, 1.2] });
    // 수정 칼이 황동을 치면 맞은 자리에서 음조가 울려 나온다
    if (who !== 'hero' && heavy) this.toll(e.at, 9, e.dir, 2);
    for (let i = 0; i < 3 + big * 5; i++) this.clouds.puff({ kind: 'fire', at: e.at.clone().add(jitter(1 + big)), velocity: [e.dir.x * 9 + (Math.random() - 0.5) * 7, e.dir.y * 7 + 2, e.dir.z * 9 + (Math.random() - 0.5) * 7], life: 0.35 + Math.random() * 0.4, size: [0.6, 2 + big * 1.6 + Math.random()], color: SOOT, alpha: 0.9 });
    this.smoke(e.at, 3 + big * 4, 2.4 + big);
    this.chips(who).scatter(e.at, e.dir.clone().addScaledVector(out, 0.5), 5 + big * 12, 20 + big * 9, [0.18, 0.7 + big * 0.5]);
    if (who === 'foe') this.rival.armor.uniforms.uHit.value = 1;
    this.flare(e.at.clone().addScaledVector(out, 3), 0.9 + big * 0.5, flash ? 0xffb070 : 0xff8a3c);
    this.shock(e.at, 0.01 + big * 0.02, 2.2);
    if (this.low(body, who === 'foe' ? LOW : 12)) this.snow(this.under(body), 6 + big * 8, 3.4 + big * 2, 0.6);
    this.shove(e.dir, 48 + big * 44, 2.6 + big * 1.6);
    chase.punch(-46 - big * 44);
    this.radial = Math.max(this.radial, 0.012 + big * 0.028);
    this.split = Math.max(this.split, 0.002 + big * 0.005);
  }

  private smoke(at: Vector3, count: number, size: number): void {
    for (let i = 0; i < count; i++) this.clouds.puff({ kind: 'dust', at: at.clone().add(jitter(1.6)), velocity: [(Math.random() - 0.5) * 6, 3 + Math.random() * 5, (Math.random() - 0.5) * 6], life: 1.1 + Math.random() * 1.3, size: [size * 0.3, size * (0.8 + Math.random() * 0.6)], color: SOOT, alpha: 0.6 });
  }

  private addCut(at: Vector3, normal: Vector3, length: number, heat: number): void {
    const bone = this.rival.body.bones.chest;
    bone.updateWorldMatrix(true, false);
    const inv = bone.matrixWorld.clone().invert();
    this.cuts[this.cutHead] = { bone, at: at.clone().applyMatrix4(inv), normal: normal.clone().transformDirection(inv), length, heat };
    this.cutHead = (this.cutHead + 1) % (MAX_CUTS - SEAMS);
  }

  /** 이음매가 지금 세계의 어디에 있나. */
  private seamsOf(slot: TearSlot): { seam: Seam; at: Vector3; normal: Vector3 }[] {
    return this.rival.look.seams[slot].map((seam) => {
      const m = this.rival.body.bones[seam.bone].matrixWorld;
      return { seam, at: new Vector3(...seam.at).applyMatrix4(m), normal: new Vector3(...seam.normal).transformDirection(m) };
    });
  }

  /** 열린 이음매를 달군다. 금이 갈수록 밝고, 무너지기 전에는 숨 쉬듯 어렴풋하다. */
  private smoulder(dt: number, { seam, cracks }: Battle): void {
    const { slot, lit } = seam;
    const want = !slot ? 0 : lit ? SEAM_GLOW.lit + SEAM_GLOW.crack * cracks[slot] : SEAM_GLOW.hint * (0.75 + 0.25 * Math.sin(this.now * 5.2));
    this.seamGlow += (want - this.seamGlow) * follow(want > this.seamGlow ? 22 : 9, dt);
    const { uCutAt, uCutPlane } = this.rival.armor.uniforms;
    const open = slot ? this.seamsOf(slot) : [];
    for (let i = 0; i < SEAMS; i++) {
      const s = open[i];
      const k = MAX_CUTS - SEAMS + i;
      if (!s) {
        uCutPlane.value[k]!.set(0, 0, 0, 0);
        continue;
      }
      uCutAt.value[k]!.set(s.at.x, s.at.y, s.at.z, s.seam.reach);
      uCutPlane.value[k]!.set(s.normal.x, s.normal.y, s.normal.z, this.seamGlow);
    }
    this.seamAt -= dt;
    if (!lit || !open.length || this.seamAt > 0) return;
    this.seamAt = SEAM_TOLL;
    for (const { at, normal, seam: s } of open) {
      this.tones.strike({ at, axis: normal, size: [s.reach * 0.8, s.reach * 2.1], life: 0.5, color: BRASS, pitch: 18 });
      this.steam(at, normal, 2, 9, 1.1);
    }
  }

  /** 값을 치르는 유물에 금이 비친다. 바랜 것이 많을수록 밝다. */
  private flaw(dt: number, battle: Battle): void {
    const { uCutAt, uCutPlane } = this.heroArmor.uniforms;
    const rest = FLAW.rest + (FLAW.pale * battle.hero.pale) / battle.hero.max;
    let i = 0;
    for (const [slot, heat] of this.flaws) {
      const next = heat + (rest - heat) * follow(3.2, dt);
      this.flaws.set(slot, next);
      const at = this.spot(slot);
      const n = new Vector3(0.5, 0.7, 0.4).normalize().applyQuaternion(this.heroBody.bones.chest.getWorldQuaternion(new Quaternion()));
      uCutAt.value[i]!.set(at.x, at.y, at.z, 2.4);
      uCutPlane.value[i]!.set(n.x, n.y, n.z, next);
      i++;
    }
    for (; i < SLOTS.length; i++) uCutPlane.value[i]!.set(0, 0, 0, 0);
  }

  /** 떨어진 것을 몸에 대는 동안. 톱니가 물릴 때마다 한 번씩 걸리고, 카메라가 다가선다. */
  private press(dt: number, battle: Battle): void {
    const { graft } = battle.hero;
    const full = graft ? clamp(graft.t / GRAFT.seconds, 0, 1) : 0;
    this.loot.update(dt, battle.drops.list, graft && { id: graft.id, full });
    this.beacons.keep((id) => battle.drops.list.some((d) => d.part.id === id));
    this.chase.close = battle.grafting ? full : 0;
    const held = battle.grafting ? this.loot.part(graft!.id) : undefined;
    // 대다가 그만두면 곧바로 평소 자리로 돌아간다
    if (held) this.gaze = { slot: held.slot, left: 0 };
    else if (this.gaze && (this.gaze.left -= dt) <= 0) this.gaze = null;
    this.chase.face = (this.gaze && FACING[this.gaze.slot]) ?? null;
    const bites = Math.min(Math.floor(full * TEETH), TEETH - 1);
    if (battle.grafting && bites > this.bites) {
      this.chase.push(0, -9, 0);
      if (held) this.sparks.burst({ at: this.spot(held.slot), dir: UP, spread: 1.5, count: 40, speed: [5, 26], life: [0.15, 0.6], size: [0.02, 0.06], color: HOT });
    }
    this.bites = bites;
    const chief = battle.cargo ? battle.troops.list.find((t) => t.kind === 'bastion' && !t.gone) : undefined;
    this.loot.carry(chief ? battle.cargo : null, chief ? this.squad.hull(chief.id) : null, CARGO);
  }

  /** 뜯어 온 것이 몸에 박힌다. 벗겨진 것은 튕겨 나가 구른다. */
  private graft(part: Part): void {
    const { slot } = part;
    const heart = this.hero.heart(new Vector3());
    for (const mesh of this.wardrobe.meshes(slot)) {
      const at = mesh.getWorldPosition(new Vector3());
      const away = at.clone().sub(heart).setY(0);
      if (away.lengthSq() < 0.5) away.copy(this.behind(1)).sub(heart).setY(0);
      const eye = this.view.camera.position.clone().sub(at).setY(0).normalize();
      away.normalize().addScaledVector(eye, -Math.max(away.dot(eye), 0) - CLEAR);
      this.squad.debris.toss(mesh, away.normalize().multiplyScalar(13 + Math.random() * 6).addScaledVector(UP, 11 + Math.random() * 5), jitter(12), 0, this.plainArmor.material);
    }
    this.dress({ ...this.worn, [slot]: part });
    this.mounting = { slot, t: MOUNT * PRESSED, rung: true };
    this.wake(slot);
    this.gaze = { slot, left: GAZE.stay };
    const seat = this.spot(slot);
    this.bend(this.hero, { edge: null, push: heart.clone().sub(seat), at: seat }, SEAT.weight, SEAT);
    // 무기는 크고 몸 밖에 있어, 다가서면 오히려 끝이 잘린다
    if (slot !== 'blade') this.chase.bear(() => this.spot(slot), GAZE.near, GAZE.hold, 0);
    this.ripple(this.hero.position, 22, GLOW[part.grade], 0.7);
    this.toll(heart, 13, null, 3, GLOW[part.grade]);
    this.steam(heart, UP, 10, 18, 3);
    this.hear('graft');
    this.sound()?.skip('hum', SKIP.graft);
    this.hud.breach(0.5, 0.45);
    // 더 세게 흔들면 갓 박힌 부품이 일그러져 보인다
    this.shock(heart, 0.012, 1.5);
    this.chase.punch(-24);
  }

  /** 갓 박힌 것이 제 몸처럼 움직인다. 무기는 한 번 움찔하고, 추진기는 증기를 내뿜고, 화로는 온몸의 틈으로 불을 돌린다. */
  private wake(slot: Slot): void {
    const mount = CARRIES[slot];
    if (mount) this.arms.kick(mount);
    if (slot === 'jets' || slot === 'core') this.awake[slot] = 1;
  }

  /** 이음매가 터지며 부품이 통째로 떨어져 나간다. 깨뜨렸으면 조각이 더 많이 튄다. */
  private tear(slot: TearSlot, clean: boolean, dir: Vector3): void {
    const { rival } = this;
    const heart = this.foe.heart(new Vector3());
    rival.strip(slot);
    for (const { at } of this.seamsOf(slot)) {
      const away = at.clone().sub(heart).setY(0).normalize();
      this.sparks.burst({ at, dir: away.clone().addScaledVector(dir, 0.6).addScaledVector(UP, 0.6), spread: 0.9, count: clean ? 150 : 220, speed: [8, 60], life: [0.3, 1.4], size: [0.03, 0.1], color: HOT });
      rival.debris.scatter(at, away.addScaledVector(dir, 0.5), clean ? 8 : 24, clean ? 17 : 25, [0.2, clean ? 0.7 : 1.1]);
      this.clouds.puff({ kind: 'flash', at, life: 0.2, size: [1, 6], color: BREATH });
      this.steam(at, UP, 9, 22, 3);
      this.smoke(at, 4, 2.8);
    }
    this.flare(heart, 1.1, FURNACE_LIGHT);
    this.wrench(this.seamsOf(slot)[0]?.at ?? heart, dir, clean);
    if (clean) this.toll(heart, 15, dir, 3, BRASS);
  }

  /** 뜯기는 몸. 부품이 붙들린 채 여명 쪽으로 딸려 왔다가, 떨어져 나가는 순간 반대로 튕긴다. 온전히 가르면 벤 쪽으로 한 번에 꺾인다. */
  private wrench(at: Vector3, dir: Vector3, clean: boolean): void {
    const { weight, bear, ...beat } = clean ? RUIN.part : RUIN.pull;
    if (clean) this.bend(this.foe, { edge: null, push: dir, at }, weight, beat);
    else {
      const pull = this.hero.position.clone().sub(this.foe.position).setY(0).normalize();
      const { weight: more, snap, back } = RUIN.part;
      this.bend(this.foe, { edge: null, push: pull, at }, weight, { ...beat, then: { bend: this.bent(this.foe, { edge: null, push: pull.clone().negate(), at }, more), beat: { snap, back } } });
      this.shove(pull.addScaledVector(UP, 0.35), 58, 1.6);
    }
    this.chase.bear(() => at, ...bear);
  }

  private explode(at: Vector3): void {
    this.rival.body.group.updateMatrixWorld(true);
    for (const mesh of [...this.rival.body.meshes, ...this.rival.arms.meshes]) {
      if (!mesh.visible) continue;
      const from = mesh.parent!.getWorldPosition(new Vector3()).sub(at);
      const v = from.setY(from.y * 0.5 + 2).normalize().multiplyScalar(16 + Math.random() * 20).addScaledVector(UP, 12 + Math.random() * 14);
      this.rival.debris.detach(mesh, v, jitter(12));
    }
    this.rival.debris.scatter(at, UP, 70, 38, [0.3, 1.7]);
    // 터지는 빛은 아직 서 있는 상대의 것이다. 몸은 그 뒤에 지운다
    this.detonate(at);
    this.rival.body.group.visible = false;
  }

  /** 큰 기체의 속이 터진다. */
  private detonate(at: Vector3): void {
    this.clouds.puff({ kind: 'flash', at, life: 0.3, size: [4, 15], color: [7, 3, 0.9] });
    const color = scaled(this.wave, 0.16);
    this.ripple(at, 46, color, 0.9);
    this.toll(at, 24, null, 3, color);
    this.steam(at, UP, 20, 34, 7);
    for (let i = 0; i < 46; i++) {
      const d = jitter(2).normalize();
      const s = 6 + Math.random() * 22;
      this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(d, 2 + Math.random() * 2), velocity: [d.x * s, Math.abs(d.y) * s + 5, d.z * s], life: 0.8 + Math.random() * 1.7, size: [2, 6 + Math.random() * 5], color: SOOT, alpha: 0.95 });
    }
    for (let i = 0; i < 26; i++) this.clouds.puff({ kind: 'dust', at: at.clone().add(jitter(5)), velocity: [(Math.random() - 0.5) * 16, 9 + Math.random() * 15, (Math.random() - 0.5) * 16], life: 2.6 + Math.random() * 3, size: [3, 11 + Math.random() * 7], color: SOOT, alpha: 0.8 });
    this.sparks.burst({ at, dir: UP, spread: 1.7, count: 620, speed: [14, 120], life: [0.5, 2.6], size: [0.03, 0.11], color: EMBER, drag: 1.3 });
    this.quake(at, 17, color);
    this.flare(at, 2.4, 0xff7a2c);
    this.shock(at, 0.06, 1.9);
    this.chase.push(0, 76, 0);
    this.chase.punch(150);
    this.radial = 0.08;
    this.split = 0.01;
  }

  // ---- 매 걸음, 매 프레임 ----

  /** 규칙이 한 걸음 나아간 뒤. */
  afterStep(dt: number, battle: Battle): void {
    this.now += dt;
    this.heroTrail.add(this.now, this.hero.weaponPoint(BLADE.base + 1.2, new Vector3()), this.hero.weaponPoint(BLADE.tip, new Vector3()), battle.heroCuts);
    const { trail, look } = this.rival;
    if (this.rival.shown) trail.add(this.now, this.foe.weaponPoint(look.trail.from, new Vector3()), this.foe.weaponPoint(look.trail.to, new Vector3()), battle.foeCuts);
    this.rival.debris.update(dt);
    this.squad.debris.update(dt);
    this.tracers.trace(this.now, battle.rounds, this.tint);
    this.brush(battle);
  }

  /** 가는 쪽의 반대로 뿜는다. 제동할 때는 가는 쪽으로 뿜는다. */
  private thrust(dt: number, boost: number, battle: Battle): void {
    const { hero, foe, rival } = this;
    this.burst *= Math.exp(-6.5 * dt);
    this.rush = battle.hero.mode === 'assault' ? Math.max(this.rush, 0.55) : this.rush * Math.exp(-5 * dt);
    const v = hero.velocity;
    const speed = Math.max(Math.hypot(v.x, v.z), 1);
    const way = battle.skidding ? -1 : 1;
    const small = Math.max(boost * 0.6 * clamp(speed / 26, 0, 1), this.burst * 1.5);
    const main = Math.max(battle.skidding ? 0 : boost, this.awake.jets);
    this.heroJets.update(dt, vector(hero, main, small, battle.skidding ? 0 : this.burst * 0.7 + this.rush * 0.5, way, this.halo));
    const lit = this.heroJetLight;
    lit.position.set(hero.position.x, hero.position.y + 7.5 + hero.pose.py, hero.position.z).addScaledVector(v, (-5.5 * way) / speed);
    if (speed < 6) lit.position.add(new Vector3(-Math.sin(hero.yaw) * 5, 0, -Math.cos(hero.yaw) * 5));
    lit.intensity = (Math.max(boost, this.awake.jets) * 80 + this.burst * 280 + this.rush * 150) * (0.92 + Math.sin(this.now * 31) * 0.08);

    const { light } = rival.look;
    rival.burst *= Math.exp(-5 * dt);
    const heat = rival.shown ? clamp(foe.pose.bo, 0, 1) : 0;
    rival.jets.update(dt, vector(foe, heat, Math.max(heat * 0.5, rival.burst * 1.4)));
    this.foeJetLight.position.set(foe.position.x - Math.sin(foe.yaw) * 5, foe.position.y + 8, foe.position.z - Math.cos(foe.yaw) * 5);
    this.foeJetLight.intensity = ((rival.shown ? light.idle : 0) + heat * light.full) * (0.9 + Math.sin(this.now * 63) * 0.1);
  }

  /** 땅에 닿은 채 미끄러지는 발이 눈을 갈아엎고, 드러난 돌에서 불꽃이 튄다. */
  private scrape(actor: Actor, heavy: boolean, dt: number): void {
    const who = actor === this.hero ? 'hero' : 'foe';
    // 스스로 걸을 때는 빨라야 긁지만, 맞아서 밀려나는 발은 느려도 긁는다
    const slow = actor.shoved.length() > 2 ? 3 : 10;
    for (const side of SIDES) {
      const foot = actor.rig.seen(`foot${side}`).p;
      const [x, z] = actor.toWorld(foot.x, foot.z);
      const at = this.under(new Vector3(x, actor.position.y, z));
      const key = `${who}${side satisfies Side}`;
      const last = this.feet.get(key);
      this.feet.set(key, at);
      if (!last || foot.y > 1.5 || !this.low(actor.position, 0.5)) continue;
      const move = at.clone().sub(last);
      const speed = move.length() / dt;
      if (speed < slow || speed > 200) continue;
      const k = clamp((speed - slow + 2) / 30, 0, 1);
      const share = k * clamp(dt * 60, 0.3, 1.5);
      const dir = move.normalize();
      this.sparks.burst({ at, dir: dir.clone().addScaledVector(UP, 0.45), spread: 0.55, count: Math.round((heavy ? 7 : 4) * share), speed: [speed * 0.3, speed * 1.1], life: [0.2, 0.75], size: [0.03, heavy ? 0.1 : 0.075], color: HOT });
      this.grit.burst({ at, dir: dir.clone().addScaledVector(UP, 0.7), spread: 0.6, count: Math.round((heavy ? 20 : 14) * share), speed: [speed * 0.25, speed * 0.9], life: [0.3, 0.9], size: [0.035, 0.12], color: SNOW, gravity: 36, drag: 1.5, stretch: 0.02 });
      if (Math.random() < 0.7 * share) this.clouds.puff({ kind: 'snow', at, velocity: [dir.x * speed * 0.45, 7 + Math.random() * 5, dir.z * speed * 0.45], life: 0.6 + Math.random() * 0.5, size: [0.6, heavy ? 3.4 : 2.5], color: SNOW, alpha: 0.7 });
      if (Math.random() < 0.4 * share) this.clouds.puff({ kind: 'mist', at, velocity: [dir.x * speed * 0.3, 0, dir.z * speed * 0.3], life: 1.2 + Math.random() * 0.8, size: [1.2, heavy ? 6 : 4.6], color: SNOW, alpha: 0.42 });
    }
  }

  /** real은 실제로 흐른 시간. 멈춘 동안에도 불꽃은 아주 천천히 흐른다. */
  frame(real: number, stepped: number, battle: Battle): void {
    if (stepped === 0) {
      this.now += real * 0.12;
      this.rival.debris.update(real * 0.12);
      this.squad.debris.update(real * 0.12);
    }
    // 맞은 몸은 세상이 멈춘 동안에도 꺾인다. 휘두르는 칼은 판정이 지나는 자리에 그대로 그린다
    this.tired = battle.foe.mode === 'stagger' ? 0 : clamp(1 - battle.foe.poise / battle.foe.guard, 0, 1);
    this.swept.multiplyScalar(Math.exp(-SWEPT.fade * stepped));
    this.hero.flinch(real, stepped, battle.hero.mode === 'attack' || battle.hero.mode === 'kick', this.floor(this.hero.position));
    this.foe.flinch(real, stepped, battle.foe.mode === 'attack', this.floor(this.foe.position), battle.foeSlide, this.swept);
    this.squad.update(stepped, battle.troops.list, real);
    this.sights.update(battle.troops.list.flatMap((t) => this.sight(t) ?? []));
    this.view.town.update(stepped);
    this.view.ground.tracks.forget(this.hero.position);
    this.fly(real);
    const { heroBody, rival, view } = this;
    const { body: foeBody, look } = rival;
    heroBody.group.updateMatrixWorld(true);
    foeBody.group.updateMatrixWorld(true);
    const heroPose = this.hero.pose;
    const boost = clamp(heroPose.bo, 0, 1);
    const flow = stepped > 0 ? stepped : real * 0.12;
    this.air.update(real, flow, view.camera);
    this.heroStruts.update();
    this.aimCannons(flow, battle);
    rival.struts.update();
    this.thrust(flow, boost, battle);
    this.press(flow, battle);
    this.smoulder(flow, battle);
    this.flaw(flow, battle);
    for (const [actor, heavy] of [[this.hero, false], [this.foe, look.weight.step > 1]] as const) if (stepped > 0) this.scrape(actor, heavy, stepped);

    // 뿜으며 미끄러지면 눈보라가 뒤로 인다
    const speed = Math.hypot(this.hero.velocity.x, this.hero.velocity.z);
    if (stepped > 0 && boost > 0.5 && speed > 24 && this.low(this.hero.position, 4)) {
      const soil = this.floor(this.hero.position);
      const back = this.hero.velocity.clone().multiplyScalar(-1 / speed);
      this.grit.burst({ at: this.hero.position.clone().addScaledVector(back, 2).setY(soil + 0.3), dir: back.clone().addScaledVector(UP, 0.7), spread: 0.8, count: 14, speed: [8, 27], life: [0.35, 0.95], size: [0.035, 0.12], color: SNOW, gravity: 36, drag: 1.5, stretch: 0.02 });
      const from = this.hero.position.clone().addScaledVector(back, 3).add(jitter(1.2)).setY(soil + 0.2);
      if (Math.random() < 0.5) this.clouds.puff({ kind: 'snow', at: from, velocity: [back.x * 12, 9 + Math.random() * 6, back.z * 12], life: 0.8, size: [0.8, 3.4], color: SNOW, alpha: 0.7 });
      if (Math.random() < 0.35) this.clouds.puff({ kind: 'mist', at: from, velocity: [back.x * 7, 0, back.z * 7], life: 1.8, size: [1.6, 6.4], color: SNOW, alpha: 0.45 });
    }
    if (stepped > 0) {
      this.downwash(battle);
      this.smolder(stepped);
    }
    // 배기와 상처에서 새는 연기
    this.exhaust -= stepped;
    const breathes = this.exhaust <= 0;
    if (breathes) this.exhaust = 0.13;
    // 여명은 가만히 서 있어도 등의 구멍으로 천천히 증기를 내쉰다
    if (breathes && boost < 0.3) this.clouds.puff({ kind: 'steam', at: this.behind(3.4).add(jitter(0.5)).setY(this.hero.position.y + 14), velocity: [-Math.sin(this.hero.yaw) * 5, 5, -Math.cos(this.hero.yaw) * 5], life: 1.5, size: [0.5, 3.4], color: STEAM, alpha: 0.17 + 0.15 * Math.sin(this.now * 1.7) });
    if (breathes) {
      // 버려진 도시도 벽 틈으로 숨을 쉰다. 한 번에 한 곳씩 돌아가며 내쉰다
      const { vents } = view;
      const at = vents[this.breath++ % vents.length]!;
      this.clouds.puff({ kind: 'steam', at: at.clone().add(jitter(0.6)), velocity: [2.6 + Math.random(), 7 + Math.random() * 3, -1.4], life: 4.2, size: [1.4, 9 + Math.random() * 4], color: STEAM, alpha: 0.2 });
    }
    if (breathes && rival.shown) {
      const hurt = 1 - battle.foe.hp / battle.foe.max;
      for (const [bone, x, y, z] of look.vents.at) {
        if (!rival.whole(bone)) continue;
        const at = foeBody.bones[bone].localToWorld(new Vector3(x, y, z));
        this.clouds.puff({ kind: 'dust', at, velocity: [(Math.random() - 0.5) * 2, 6, (Math.random() - 0.5) * 2 - 1], life: 1.6, size: [0.6, 3], color: SOOT, alpha: look.vents.alpha + hurt * 0.35 });
      }
      // 뜯긴 자리에서는 끊긴 관이 증기를 흘리고 가끔 불꽃이 튄다
      for (const { bone, at: spot } of rival.sores) {
        if (Math.random() < 0.55) continue;
        const at = bone.localToWorld(spot.clone());
        this.clouds.puff({ kind: 'steam', at, velocity: [(Math.random() - 0.5) * 7, 3 + Math.random() * 4, (Math.random() - 0.5) * 7], life: 0.9, size: [0.4, 2.4], color: STEAM, alpha: 0.4 });
        if (Math.random() < 0.3) this.sparks.burst({ at, dir: UP, spread: 1.4, count: 7, speed: [4, 20], life: [0.2, 0.8], size: [0.02, 0.05], color: HOT });
      }
      if (look.embers) this.sparks.burst({ at: foeBody.bones.chest.localToWorld(new Vector3(...look.hearth)).add(jitter(0.9)), dir: UP, spread: 1.5, count: battle.foe.raged ? 9 : 3, speed: [1, 7], life: [0.6, 1.7], size: [0.03, 0.08], color: look.embers, gravity: -3, drag: 1 });
      if (battle.foe.mode === 'fall') {
        const at = this.foe.heart(new Vector3()).add(jitter(3));
        this.sparks.burst({ at, dir: UP, spread: 1.4, count: 26, speed: [6, 40], life: [0.2, 1], size: [0.03, 0.09], color: HOT });
        this.clouds.puff({ kind: 'fire', at, velocity: [0, 5, 0], life: 0.6, size: [0.8, 3.6], color: SOOT });
        this.flare(at, 0.26, 0xff7a30);
      }
    }

    // 장갑과 빛
    const charge = battle.hero.mode === 'coil' ? battle.hero.charge : 0;
    this.swing *= Math.exp(-6 * stepped);
    for (const slot of ['jets', 'core'] as const) this.awake[slot] *= Math.exp(-AWAKE.out * stepped);
    const hero = this.heroArmor.uniforms;
    hero.uTime.value = this.plainArmor.uniforms.uTime.value = this.now;
    hero.uOwn.value = 1;
    this.ebb(real, battle);
    hero.uGlow.value = (1 + charge * 1.7 + this.swing * 0.8 + this.awake.core * AWAKE.glow + (battle.hero.ready ? Math.sin(this.now * 40) * 0.25 : 0)) * (1 - this.faint * 0.75) + this.faint * this.thud * 1.3;
    hero.uHit.value *= Math.exp(-7 * real);
    const foe = rival.armor.uniforms;
    foe.uTime.value = this.now;
    this.raidArmor.uniforms.uTime.value = this.now;
    foe.uHit.value *= Math.exp(-9 * real);
    const { mode, raged } = battle.foe;
    foe.uGlow.value = mode === 'fall' ? 1.6 + Math.sin(this.now * 60) * 1.2 : (mode === 'attack' ? 1.9 : 1) + (raged ? 0.7 + Math.sin(this.now * 9) * 0.3 : 0) + this.dread(stepped, battle) * 1.8;
    // 빠르게 움직이는 동안 지나온 자리에 잔상이 남는다
    if (rival.ghosts) {
      if (rival.shown && (mode === 'slip' || mode === 'attack' || raged) && Math.hypot(this.foe.velocity.x, this.foe.velocity.z) > 26) rival.ghosts.trace(this.now, this.foe.position);
      rival.ghosts.update(this.now);
    }
    this.cuts.forEach((c, i) => {
      if (!c) return;
      const { matrixWorld } = c.bone;
      c.heat = Math.max(0.02, c.heat - stepped * (c.heat > 0.6 ? 0.9 : 0.22));
      const at = c.at.clone().applyMatrix4(matrixWorld);
      const n = c.normal.clone().transformDirection(matrixWorld);
      foe.uCutAt.value[i]!.set(at.x, at.y, at.z, c.length);
      foe.uCutPlane.value[i]!.set(n.x, n.y, n.z, c.heat);
    });
    this.light *= Math.exp(-8.5 * real);
    this.hitLight.intensity = this.light * 1500;
    this.hero.weaponPoint(8, this.bladeLight.position);
    this.bladeLight.intensity = 12 + charge * 330 + this.swing * 210;

    this.sparks.update(this.now);
    this.grit.update(this.now);
    this.tones.update(this.now);
    this.clouds.update(this.now);
    this.beacons.update(flow);
    this.tracers.update(this.now, battle.rounds, this.tint, this.wave);
    this.heroTrail.update(this.now);
    rival.trail.update(this.now);

    // 화면
    const fx = view.pipeline.fx;
    this.hold = Math.max(0, this.hold - real);
    this.hush = Math.max(0, this.hush - real);
    if (this.hold <= 0) this.cool += (0 - this.cool) * follow(5, real);
    this.radial *= Math.exp(-7 * real);
    this.split *= Math.exp(-7 * real);
    const warp = calm() ? 0 : 1;
    fx.radial = this.radial * warp;
    fx.split = this.split * warp;
    // 세계는 계기보다 먼저 맞물린다. 싸움이 오래 가려지지 않는다
    fx.rift = this.hud.rent ** 2 * warp;
    const quiet = Math.max(this.cool, this.hush > 0 ? 0.75 : 0);
    fx.desaturate += (Math.max(quiet * 0.28, this.faint * FAINT.gray) - fx.desaturate) * follow(14, real);
    fx.tint.set(1 - quiet * 0.12, 1 + quiet * 0.02, 1 + quiet * 0.06);
    fx.exposure = 1.12 * (1 - this.faint * (FAINT.dark - this.thud * FAINT.beat));
    // 겨누는 것을 가운데로 빨려 든다
    const { prey } = battle;
    const heart = prey?.core(new Vector3()).project(view.camera);
    fx.radialCenter.copy(heart && heart.z < 1 && prey?.exposed ? new Vector2(clamp(heart.x * 0.5 + 0.5, 0.2, 0.8), clamp(heart.y * 0.5 + 0.5, 0.2, 0.8)) : new Vector2(0.5, 0.5));
    for (let i = 0; i < MAX_WAVES; i++) {
      const w = this.waves[i];
      const slot = fx.waves[i]!;
      if (!w) {
        slot.set(0, 0, 0, 0);
        continue;
      }
      w.t += real;
      const p = w.at.clone().project(view.camera);
      const fade = clamp(1 - w.t / 0.5, 0, 1);
      slot.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, w.t * w.speed, p.z < 1 ? w.power * fade * fade * warp : 0);
    }
    for (let i = this.waves.length - 1; i >= 0; i--) if (this.waves[i]!.t > 0.5) this.waves.splice(i, 1);
    this.portend(battle);
    this.hum(real, boost, charge, battle);
    fx.foeLight.set(...rival.look.edge);
    this.hero.heart(fx.heart);
    // 멀리 떨어져 싸워도 겨누는 것의 그림자까지 남는다. 임무에서는 둘레의 건물도 담는다
    const a = this.hero.position;
    const b = prey?.exposed && battle.away < REACH ? prey.at : rival.shown && battle.foe.mode !== 'gone' ? this.foe.position : a;
    view.focus((a.x + b.x) / 2, (a.z + b.z) / 2, Math.hypot(a.x - b.x, a.z - b.z) / 2 + (this.terrain ? 58 : 26));
  }

  /** 어깨 포를 내려 겨눈다. 여명은 버티는 동안, 묵언은 힘을 다 푼 뒤에 눕힌다. */
  private aimCannons(dt: number, battle: Battle): void {
    // 칼을 쓰면서 쏠 때는 자세를 잡지 않아도 포가 내려온다
    const deployed = battle.aiming || battle.hero.mode === 'brace';
    const { prey } = battle;
    // 겨눌 것이 없으면 몸이 보는 쪽으로 쏜다
    const to = prey?.exposed ? prey.core(new Vector3()).sub(this.hero.spot('chest', CANNON.axis, new Vector3())).normalize() : new Vector3(Math.sin(this.hero.yaw), 0, Math.cos(this.hero.yaw));
    this.arms.update(dt, deployed ? to : null);
    const ahead = battle.foe.raged ? new Vector3(0, 0, 1).applyQuaternion(this.rival.body.bones.chest.getWorldQuaternion(new Quaternion())) : null;
    this.rival.arms.update(dt, ahead);
  }

  /** 낮게 떠서 뿜으면 땅의 눈이 둥글게 밀려난다. */
  private downwash(battle: Battle): void {
    for (const actor of [this.hero, this.foe]) {
      const y = actor.position.y - this.floor(actor.position);
      if (!actor.flying || y < 0.5 || y > 15 || actor.velocity.y < -4 || (actor === this.foe && !battle.foeAlive)) continue;
      const k = 1 - y / 16;
      const at = this.under(actor.position);
      if (Math.random() < 0.6 * k) this.snow(at, 3, 3.6 * k + 1, 0.5 * k);
      if (Math.random() < 0.5) this.spray(at, Math.round(20 * k), 18);
    }
  }
}

/** 상대가 쏜 것이 어느 무기에서 나갔나. */
const MOUNTED: Readonly<Partial<Record<RoundKind, Mount>>> = { slug: 'gun', bolt: 'gun', missile: 'pod', shell: 'cannon' };

const scaled = (c: Rgb, k: number): [number, number, number] => [c[0] * k, c[1] * k, c[2] * k];

function jitter(r: number): Vector3 {
  return new Vector3((Math.random() - 0.5) * 2 * r, (Math.random() - 0.5) * 2 * r, (Math.random() - 0.5) * 2 * r);
}
