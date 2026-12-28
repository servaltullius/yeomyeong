import { Color, Mesh, Vector3, type BufferGeometry, type Object3D } from 'three';
import { Debris } from '../fx/debris';
import { Flames } from '../fx/flames';
import { Ghosts } from '../fx/ghosts';
import type { DepthUniforms } from '../fx/shared';
import { Trail } from '../fx/trail';
import { repaint, type Swap } from '../geo/repaint';
import { weld } from '../geo/carve';
import type { Paint } from '../geo/solid';
import { armorMaterial, type ArmorOptions } from '../gfx/armor';
import { quarried } from '../gfx/quarry';
import { Actor } from '../mech/actor';
import { Armory } from '../mech/armory';
import { AFTER_BODY, AFTER_RIG, afterParts, afterSword } from '../mech/after';
import { FOE_BODY, FOE_RIG, foeMaul, foeParts, MAUL } from '../mech/foe';
import { BLADE } from '../mech/hero';
import { MU } from '../mech/foePaint';
import { PATINA, PROTO, SHROUD } from '../mech/paints';
import { Rig, type RigSpec } from '../mech/pose';
import { Body, type BoneName, type PartSet, type Proportions } from '../mech/skeleton';
import { HERO_STRUTS, mirrored, Struts, type Strut } from '../mech/struts';
import { CARRIES } from './arms';
import { AFTER_HIP_JETS, layJets, type Jet } from './jets';
import { SLOTS, type Slot, type TearSlot } from '../parts/catalog';
import { plain, type Rigging } from '../parts/rigging';
import { BONES, type Wardrobe } from '../mech/wardrobe';
import { wounds } from '../mech/wounds';
import type { FoeKind } from './tune';

type Rgb = readonly [number, number, number];

/** 상대마다 다른 생김새, 불빛, 무게. */
interface Look {
  body: Proportions;
  rig: RigSpec;
  parts: () => PartSet;
  weapon: () => BufferGeometry;
  armor: ArmorOptions;
  struts: { list: readonly Strut[]; paints: readonly [Paint, Paint, Paint] };
  /** 튀는 쇳조각의 색. */
  chips: readonly [Paint, Paint];
  /** 무기가 지나간 자리의 빛과, 무기에서 빛나는 구간. */
  trail: { color: Rgb; from: number; to: number; life: number };
  flame: Rgb;
  /** 분사가 몸과 바닥을 물들이는 빛. idle은 분사하지 않을 때의 세기다. */
  light: { color: number; idle: number; full: number };
  /** 쏜 것과 파동의 빛. */
  shot: Rgb;
  /** 여명과 겹쳤을 때 앞선 윤곽에 걸리는 불빛. */
  edge: Rgb;
  /** 때리기 전에 번쩍이는 눈빛과, 머리에서 그 눈이 있는 자리. */
  eye: Rgb;
  gaze: Rgb;
  /** 가슴에서 심장이 타는 자리. 불씨가 여기서 흩날린다. */
  hearth: Rgb;
  /** 자리마다 이음매가 갈라지는 곳. 짝이 있는 자리는 양쪽에서 함께 빛난다. */
  seams: Readonly<Record<TearSlot, readonly Seam[]>>;
  /** 연기가 새는 곳과 짙기. */
  vents: { at: readonly (readonly [BoneName, number, number, number])[]; alpha: number };
  /** 몸에서 흩날리는 불씨. 없으면 흩날리지 않는다. */
  embers: Rgb | null;
  /** 잔상의 빛. 없으면 남기지 않는다. */
  ghost: Rgb | null;
  /** 발소리와 휘두르는 소리의 세기. */
  weight: { step: number; swing: number };
  jets: (jets: Flames<Jet>, body: Body, rig: Rig) => void;
}

/** 뼈에 묶인 이음매. normal에 수직인 면이 몸을 지나는 자리가 빛난다. */
export interface Seam {
  readonly bone: BoneName;
  readonly at: readonly [number, number, number];
  readonly normal: readonly [number, number, number];
  readonly reach: number;
}
const seam = (bone: BoneName, at: Seam['at'], normal: Seam['normal'], reach: number): Seam => ({ bone, at, normal, reach });
/** 왼쪽의 것을 오른쪽에도 뒤집어 단다. */
const both = (s: Seam): readonly Seam[] => [s, { ...s, bone: s.bone.replace(/L$/, 'R') as BoneName, at: [-s.at[0], s.at[1], s.at[2]], normal: [-s.normal[0], s.normal[1], s.normal[2]] }];

/** 가슴에 꽂혀 있는 칼. 자루가 앞으로 나오고 날 끝이 등을 뚫고 나온다. */
const STUCK = { at: [0.9, 2.0, 5.6], rot: [-97, 50, -10] } as const;

const FOE_STRUTS: readonly Strut[] = [
  { from: 'thighL', a: [0.42, -1.4, -0.78], to: 'shinL', b: [0.42, -1.35, -1.08], radius: 0.2, sleeve: 1.4 },
  { from: 'thighL', a: [-0.42, -1.4, -0.78], to: 'shinL', b: [-0.42, -1.35, -1.08], radius: 0.2, sleeve: 1.4 },
  { from: 'shinL', a: [0.4, -2.9, -1.5], to: 'footL', b: [0.36, -0.5, -1.55], radius: 0.21, sleeve: 0.8 },
  { from: 'shinL', a: [-0.4, -2.9, -1.5], to: 'footL', b: [-0.36, -0.5, -1.55], radius: 0.21, sleeve: 0.8 },
  { from: 'chest', a: [2.3, 3.2, -1.62], to: 'armL', b: [0.1, -1.42, -0.86], radius: 0.24, sleeve: 1.4 },
  { from: 'hips', a: [1.15, 0.7, -0.95], to: 'chest', b: [1.55, 0.05, -0.62], radius: 0.2, sleeve: 0.7 },
];

const LOOKS: Readonly<Record<FoeKind, Look>> = {
  mute: {
    body: FOE_BODY,
    rig: FOE_RIG,
    parts: () => quarried('mute') ?? foeParts(),
    weapon: () => foeMaul().toGeometry(),
    armor: { kind: 'other', wear: 0.85, char: 1 },
    struts: { list: FOE_STRUTS, paints: [MU.iron, MU.iron, MU.under] },
    chips: [MU.hull, MU.rim],
    trail: { color: [5, 0.62, 0.2], from: 5.5, to: MAUL.tip, life: 0.3 },
    flame: [1.9, 0.36, 0.09],
    light: { color: 0xff5a2c, idle: 34, full: 520 },
    shot: [21, 3.1, 1.4],
    edge: [1, 0.17, 0.05],
    eye: [15, 1.3, 0.45],
    gaze: [0.47, 0.89, 1],
    hearth: [0, 0.2, 0.6],
    seams: {
      arms: [seam('foreL', [0, -0.5, 0], [0, 1, 0], 2.6)],
      shoulders: both(seam('pauldronL', [0.2, 0, 0], [1, 0.15, 0], 3.6)),
      legs: both(seam('shinL', [0, -0.7, 0], [0, 1, 0], 2.8)),
      back: both(seam('wingL', [0.2, 0.9, -0.4], [0, 1, 0], 2.6)),
      jets: [seam('pack', [0, -0.6, -0.6], [0, 1, 0], 3.8)],
      core: [seam('core', [0, 1, 2.2], [0, 1, 0.2], 2.6)],
    },
    vents: { at: [['wingL', 0.24, 4.6, -0.66], ['wingR', -0.24, 4.6, -0.66]], alpha: 0.34 },
    embers: [7, 1.7, 0.4],
    ghost: null,
    weight: { step: 1.7, swing: 2 },
    jets: (jets, body, rig) => {
      for (const m of [false, true]) jets.add('main', body.bones.pack, [1.86, -1.2, -0.96], [14, 0, 0], 0.52, 8, m);
      for (const y of [8.58, 9.82]) jets.add('main', rig.weapon, [0, y, -1.9], [90, 0, 0], 0.4, 5.5);
    },
  },
  after: {
    body: AFTER_BODY,
    rig: AFTER_RIG,
    parts: () => quarried('after') ?? afterParts(),
    weapon: afterSword,
    armor: { kind: 'other', wear: 0.7 },
    struts: { list: HERO_STRUTS, paints: [PATINA.iron, PATINA.trim, PATINA.copper] },
    chips: [PATINA.silver, PATINA.copper],
    trail: { color: [2.5, 1.7, 5.6], from: BLADE.base + 1.2, to: BLADE.tip, life: 0.36 },
    flame: [0.95, 0.66, 1.8],
    light: { color: 0x9a78ff, idle: 70, full: 430 },
    shot: [8.6, 5.6, 19],
    edge: [0.42, 0.27, 1],
    eye: [7, 4.8, 15],
    gaze: [0, 1.5, 0.78],
    hearth: [0, 1.25, 1.2],
    seams: {
      arms: [seam('foreL', [0, -0.4, 0], [0, 1, 0], 2.3)],
      shoulders: both(seam('pauldronL', [0.1, 0, 0], [1, 0.15, 0], 3)),
      legs: both(seam('shinL', [0, -0.6, 0], [0, 1, 0], 2.4)),
      back: both(seam('wingL', [0.2, 0.7, -0.3], [0, 1, 0], 2.2)),
      jets: [seam('pack', [0, -0.5, -0.5], [0, 1, 0], 3)],
      core: [seam('core', [0, 1.38, 1.6], [0, 1, 0.1], 2.2)],
    },
    vents: { at: [['wingL', 0.6, 4.9, -0.1], ['chest', 0.95, 2.2, 0.9]], alpha: 0.16 },
    embers: [3, 2, 7],
    ghost: [1.2, 0.8, 2.8],
    weight: { step: 0.8, swing: 1.2 },
    jets: (jets, body) => layJets(jets, body.bones, AFTER_HIP_JETS),
  },
};

/** 상대 하나의 몸과 거기에 딸린 불꽃, 궤적, 잔해. */
export class Rival {
  readonly look: Look;
  readonly body: Body;
  readonly actor: Actor;
  readonly armor: ReturnType<typeof armorMaterial>;
  readonly struts: Struts;
  /** 팔과 어깨에 실은 무기. */
  readonly arms: Armory;
  readonly jets: Flames<Jet>;
  readonly trail: Trail;
  readonly debris: Debris;
  readonly ghosts: Ghosts | null;
  /** 뜯긴 자리마다 뼈대가 드러난 곳. 여기서 증기가 샌다. */
  readonly sores: { readonly bone: Object3D; readonly at: Vector3 }[] = [];
  private readonly native: ReadonlyMap<BoneName, BufferGeometry>;
  /** 갈아 칠한 덩어리. 본디 덩어리마다 한 번만 칠한다. */
  private readonly dyed = new Map<string, BufferGeometry>();
  private readonly wounds: ReturnType<typeof wounds>;
  /** 가슴에 꽂힌 칼. */
  private readonly stuck: Mesh;
  private rig: Rigging;
  private lost = new Set<TearSlot>();
  /** 파고들 때 한 번 세게 뿜는 힘. */
  burst = 0;

  constructor(readonly kind: FoeKind, scene: Object3D, fx: Object3D, shared: DepthUniforms, private readonly wardrobe: Wardrobe) {
    const look = (this.look = LOOKS[kind]);
    this.armor = armorMaterial(look.armor);
    const { material, scrap } = this.armor;
    this.body = new Body(look.body, look.parts(), material);
    const rig = new Rig(this.body, look.rig);
    const weapon = new Mesh(weld(look.weapon()), material);
    weapon.castShadow = true;
    weapon.receiveShadow = true;
    rig.weapon.add(weapon);
    this.arms = new Armory(this.body, material, kind);
    this.native = new Map(this.body.meshes.map((m) => [m.parent!.name as BoneName, m.geometry]));
    this.wounds = wounds(kind);
    this.stuck = new Mesh(wardrobe.shape({ slot: 'blade', line: 'dawn', grade: 'proto', level: 0 })[0], material);
    this.stuck.castShadow = true;
    this.stuck.receiveShadow = true;
    this.stuck.position.set(...STUCK.at);
    this.stuck.rotation.set(...(STUCK.rot.map((d) => (d * Math.PI) / 180) as [number, number, number]));
    this.body.bones.core.add(this.stuck);
    this.rig = plain(kind);
    this.actor = new Actor(this.body, rig);
    this.struts = new Struts(rig, mirrored(look.struts.list), material, ...look.struts.paints);
    this.body.group.add(this.struts.group);
    this.jets = new Flames(shared, new Color(...look.flame));
    look.jets(this.jets, this.body, rig);
    this.trail = new Trail(shared, new Color(...look.trail.color), look.trail.life);
    this.debris = new Debris(scene, scrap, look.chips);
    this.ghosts = look.ghost ? new Ghosts(shared, [...this.body.meshes, weapon, ...this.arms.meshes], new Color(...look.ghost)) : null;
    scene.add(this.body.group);
    fx.add(this.trail.mesh, ...this.jets.meshes);
    if (this.ghosts) fx.add(this.ghosts.group);
    this.shown = false;
  }

  /** 화면에 나와 있나. 나와 있지 않은 상대는 그리지도 움직이지도 않는다. */
  get shown(): boolean {
    return this.body.group.visible;
  }

  set shown(on: boolean) {
    this.body.group.visible = on;
    this.debris.mesh.visible = on;
    this.trail.mesh.visible = on;
    if (!on) for (const mesh of this.jets.meshes) mesh.visible = false;
  }

  /** 이 차림을 입고 온전한 몸으로 선다. */
  wear(rig: Rigging): void {
    this.rig = rig;
    this.reset();
  }

  /** 온전한 몸으로 되돌린다. */
  reset(): void {
    this.trail.clear();
    this.debris.clear();
    this.ghosts?.clear();
    this.burst = 0;
    this.sores.length = 0;
    this.lost.clear();
    this.jets.revive();
    for (const mesh of this.body.meshes) mesh.visible = true;
    for (const slot of SLOTS) if (slot !== 'blade') this.clothe(slot);
    this.stuck.visible = this.rig.core.slot === 'blade';
    this.arms.reset();
    this.ghosts?.match();
  }

  /** 뜯긴 자리가 다시 붙는다. */
  regrow(slot: TearSlot): void {
    this.lost.delete(slot);
    for (const bone of Object.keys(this.wounds[slot]) as BoneName[]) {
      this.jets.revive(this.body.bones[bone]);
      const at = this.sores.findIndex((s) => s.bone === this.body.bones[bone]);
      if (at >= 0) this.sores.splice(at, 1);
      const mesh = this.body.mesh(bone);
      if (mesh) mesh.visible = true;
    }
    this.clothe(slot);
    if (slot === 'core') this.stuck.visible = this.rig.core.slot === 'blade';
    this.ghosts?.match();
  }

  /** 자리 하나를 오늘 입은 부품의 모습으로 만든다. */
  private clothe(slot: TearSlot): void {
    const part = this.rig[slot];
    const relic = part.grade === 'proto' && part.slot === slot;
    // 잔광의 몸은 여명과 같은 틀에서 나와 여명의 부품이 그대로 맞는다. 빛깔은 제 몸을 따른다
    const lent = part.slot === slot && part.line !== this.kind ? this.wardrobe.shape({ ...part, grade: 'stock', level: 0 }) : null;
    BONES[slot].forEach((bone, i) => {
      const mesh = this.body.mesh(bone);
      const own = lent?.[i] ?? this.native.get(bone);
      if (mesh && own) mesh.geometry = this.dye(own, [...(lent ? [SHROUD] : []), ...(relic ? [PROTO] : [])]);
    });
    const mount = CARRIES[slot];
    if (!mount) return;
    this.arms.restore(mount, relic);
    if (lent && this.arms[mount].root.visible) this.arms.fit(mount, part.line, relic ? 'relic' : 'plain');
  }

  /** 덩어리를 차례로 갈아 칠한다. */
  private dye(from: BufferGeometry, coats: readonly (readonly Swap[])[]): BufferGeometry {
    if (coats.length === 0) return from;
    const key = `${from.uuid}${coats.includes(PROTO) ? '-proto' : ''}`;
    const made = this.dyed.get(key) ?? coats.reduce(repaint, from);
    this.dyed.set(key, made);
    return made;
  }

  /** 이 자리를 이루는 덩어리들. */
  pieces(slot: Slot): Object3D[] {
    if (slot === 'blade') return [this.actor.rig.weapon];
    const mount = CARRIES[slot];
    return [...BONES[slot].flatMap((bone) => this.body.mesh(bone) ?? []), ...(mount ? [this.arms[mount].root] : [])];
  }

  /** 자리 하나가 뜯겨 나갔다. 뼈대와 끊긴 관만 남는다. */
  strip(slot: TearSlot): void {
    this.lost.add(slot);
    for (const [bone, left] of Object.entries(this.wounds[slot]) as [BoneName, BufferGeometry | null][]) {
      const mesh = this.body.mesh(bone);
      if (!mesh) continue;
      mesh.visible = left !== null;
      this.jets.kill(this.body.bones[bone]);
      if (!left) continue;
      mesh.geometry = left;
      if (!left.boundingSphere) left.computeBoundingSphere();
      this.sores.push({ bone: this.body.bones[bone], at: left.boundingSphere!.center });
    }
    const mount = CARRIES[slot];
    if (mount) this.arms.strip(mount);
    if (slot === 'core') this.stuck.visible = false;
    this.ghosts?.match();
  }

  /** 이 뼈가 아직 제 모습인가. */
  whole(bone: BoneName): boolean {
    return ![...this.lost].some((slot) => bone in this.wounds[slot]);
  }

  /** 싸우는 도중에 쓸지도 모르는 모양 모두. */
  get spare(): BufferGeometry[] {
    return Object.values(this.wounds).flatMap((w) => Object.values(w).filter((g) => g !== null));
  }
}
