import { Color, Mesh, type BufferGeometry, type Object3D } from 'three';
import { Debris } from '../fx/debris';
import { Flames } from '../fx/flames';
import { Ghosts } from '../fx/ghosts';
import type { DepthUniforms } from '../fx/shared';
import { Trail } from '../fx/trail';
import type { Paint } from '../geo/solid';
import { armorMaterial, type ArmorOptions } from '../gfx/armor';
import { Actor } from '../mech/actor';
import { Armory } from '../mech/armory';
import { AFTER_BODY, AFTER_RIG, afterParts, afterSword } from '../mech/after';
import { FOE_BODY, FOE_RIG, foeMaul, foeParts, MAUL } from '../mech/foe';
import { BLADE } from '../mech/hero';
import { AFTER, FOE, HERO } from '../mech/paints';
import { Rig, type RigSpec } from '../mech/pose';
import { Body, type BoneName, type PartSet, type Proportions } from '../mech/skeleton';
import { HERO_STRUTS, mirrored, Struts, type Strut } from '../mech/struts';
import { layJets, type Jet } from './jets';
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
  /** 때리기 전에 번쩍이는 눈빛. */
  eye: Rgb;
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

const FOE_STRUTS: readonly Strut[] = [
  { from: 'thighL', a: [0.55, -1.5, -0.95], to: 'shinL', b: [0.55, -1.1, -1.15], radius: 0.24, sleeve: 1.4 },
  { from: 'thighL', a: [-0.55, -1.5, -0.95], to: 'shinL', b: [-0.55, -1.1, -1.15], radius: 0.24, sleeve: 1.4 },
  { from: 'chest', a: [2.1, 0.1, -1.3], to: 'armL', b: [0.2, -2.0, -0.85], radius: 0.27, sleeve: 1.6 },
  { from: 'hips', a: [1.1, 0.2, -0.95], to: 'chest', b: [1.4, 0.1, -1.2], radius: 0.24, sleeve: 0.9 },
];

const LOOKS: Readonly<Record<FoeKind, Look>> = {
  mute: {
    body: FOE_BODY,
    rig: FOE_RIG,
    parts: foeParts,
    weapon: () => foeMaul().toGeometry(),
    armor: { marks: 'foe', wear: 0.85, clearcoat: 0.22 },
    struts: { list: FOE_STRUTS, paints: [FOE.frame, FOE.steel, FOE.brass] },
    chips: [FOE.plate, FOE.steel],
    trail: { color: [4.6, 0.95, 0.16], from: 5.5, to: MAUL.tip, life: 0.3 },
    flame: [1.9, 0.5, 0.1],
    light: { color: 0xff7a30, idle: 0, full: 520 },
    shot: [21, 7.6, 1.9],
    eye: [15, 1.6, 0.5],
    vents: { at: [['wingL', 0.35, 4.6, -0.5], ['wingR', -0.35, 4.6, -0.5]], alpha: 0.3 },
    embers: null,
    ghost: null,
    weight: { step: 1.7, swing: 2 },
    jets: (jets, body, rig) => {
      for (const m of [false, true]) jets.add('main', body.bones.pack, [1.0, -1.7, -1.1], [22, 0, 0], 0.56, 8, m);
      for (const y of [8.3, 10.1]) jets.add('main', rig.weapon, [0, y, -1.6], [90, 0, 0], 0.56, 5.5);
    },
  },
  after: {
    body: AFTER_BODY,
    rig: AFTER_RIG,
    parts: afterParts,
    weapon: afterSword,
    armor: { marks: 'shared', wear: 0.7, clearcoat: 0.4 },
    struts: { list: HERO_STRUTS, paints: [HERO.frame, HERO.steel, AFTER.lemon] },
    chips: [AFTER.indigo, HERO.steel],
    trail: { color: [5.4, 0.8, 2.3], from: BLADE.base + 1.2, to: BLADE.tip, life: 0.36 },
    flame: [1.7, 0.28, 0.75],
    light: { color: 0xff4c92, idle: 70, full: 430 },
    shot: [19, 3.2, 9.6],
    eye: [15, 2.2, 6.5],
    vents: { at: [['wingL', 0.6, 4.9, -0.1], ['chest', 0.95, 2.2, 0.9]], alpha: 0.16 },
    embers: [7, 1.1, 3.2],
    ghost: [2.9, 0.42, 1.35],
    weight: { step: 0.8, swing: 1.2 },
    jets: (jets, body) => layJets(jets, body.bones),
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
  /** 파고들 때 한 번 세게 뿜는 힘. */
  burst = 0;

  constructor(readonly kind: FoeKind, scene: Object3D, fx: Object3D, shared: DepthUniforms) {
    const look = (this.look = LOOKS[kind]);
    this.armor = armorMaterial(look.armor);
    const { material } = this.armor;
    this.body = new Body(look.body, look.parts(), material);
    const rig = new Rig(this.body, look.rig);
    const weapon = new Mesh(look.weapon(), material);
    weapon.castShadow = true;
    weapon.receiveShadow = true;
    rig.weapon.add(weapon);
    this.arms = new Armory(this.body, material, kind);
    this.actor = new Actor(this.body, rig);
    this.struts = new Struts(rig, mirrored(look.struts.list), material, ...look.struts.paints);
    this.body.group.add(this.struts.group);
    this.jets = new Flames(shared, new Color(...look.flame));
    look.jets(this.jets, this.body, rig);
    this.trail = new Trail(shared, new Color(...look.trail.color), look.trail.life);
    this.debris = new Debris(scene, material, look.chips);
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

  /** 온전한 몸으로 되돌린다. */
  reset(): void {
    this.trail.clear();
    this.debris.clear();
    this.ghosts?.clear();
    this.burst = 0;
    for (const bone of Object.values(this.body.bones)) bone.visible = true;
    for (const mesh of this.body.meshes) mesh.visible = true;
    this.arms.reset();
  }
}
