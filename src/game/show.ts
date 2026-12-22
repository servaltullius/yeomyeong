import { Color, Mesh, type Object3D, PointLight, Quaternion, Vector2, Vector3 } from 'three';
import type { Synth } from '../audio/synth';
import { calm } from '../core/calm';
import { clamp, follow } from '../core/math';
import { Air } from '../fx/air';
import { Beacons } from '../fx/beacon';
import { Clouds } from '../fx/clouds';
import type { Debris, Wreck } from '../fx/debris';
import { Flames } from '../fx/flames';
import { Sights } from '../fx/sights';
import { Sparks } from '../fx/sparks';
import { Tracers } from '../fx/tracers';
import { Trail } from '../fx/trail';
import { armorMaterial, MAX_CUTS } from '../gfx/armor';
import { MAX_WAVES } from '../gfx/pipeline';
import type { View } from '../gfx/renderer';
import { Actor } from '../mech/actor';
import { Armory } from '../mech/armory';
import { BLADE, HERO_BODY, HERO_RIG, heroBlade, heroParts } from '../mech/hero';
import { CANNON } from '../mech/mounts';
import { HERO } from '../mech/paints';
import { Rig } from '../mech/pose';
import { Body, SIDES, type BoneName, type Side } from '../mech/skeleton';
import { HERO_STRUTS, mirrored, Struts } from '../mech/struts';
import { Wardrobe } from '../mech/wardrobe';
import { ENEMY, TRAIT, type Grade, type Slot } from '../parts/catalog';
import type { Outfit } from '../parts/part';
import type { Battle, BattleEvent } from './battle';
import type { Chase } from './chase';
import type { Hud } from './hud';
import type { Mount, Who } from './events';
import { DOORS, STAGES } from './field';
import { layJets, vector, type Jet } from './jets';
import { Rival } from './rival';
import type { Round, RoundKind } from './rounds';
import { Squad } from './squad';
import { type Terrain } from './terrain';
import { TROOP, type Troop, type TroopKind } from './troops';
import type { FoeKind, Trait } from './tune';

const HOT = [30, 13, 4] as const;
const EMBER = [16, 4.4, 0.8] as const;
const WATER = [0.5, 0.62, 0.72] as const;
const SIGNAL = [3, 16, 24] as const;
const DUST = [0.62, 0.6, 0.57] as const;
const SOOT = [0.2, 0.19, 0.19] as const;
const BRASS = [3.2, 2.1, 0.7] as const;
/** 여명이 쏜 것의 빛. 적의 것과 한눈에 갈린다. */
const SHOT = [4.4, 11.5, 18] as const;
/** 잡졸이 쏜 것의 빛과, 저격의 빛. 맞서는 상대의 것과도 갈린다. */
const RAID = [15, 9.4, 2.4] as const;
const SNIPE = [24, 2.2, 1] as const;
const RAID_LIGHT = 0xffb45a;
/** 같은 소리가 이보다 촘촘하면 하나로 친다(초). */
const CROWD = { ping: 0.05, blast: 0.05, gun: 0.03, missile: 0.05, step: 0.06, land: 0.12, dash: 0.2, tell: 0.3, mount: 0.12 } as const;
/** 발밑이 이만큼 가까우면 먼지와 물이 인다. */
const LOW = 5;
/** 구역 끝에 닿았다고 다시 알리기까지(초). */
const NAG = 6;
const UP = new Vector3(0, 1, 0);

/** 떨어진 부품의 등급마다 다른 빛. style.css의 등급 색과 같다. */
const GLOW: Record<Grade, readonly [number, number, number]> = { stock: [0.5, 0.58, 0.62], tuned: [0.4, 1.5, 4.2], custom: [3.8, 2.3, 0.4], proto: [6.5, 1.5, 0.25] };
/** 격납고에서 자리를 가리키는 점. 부품이 바뀌어도 움직이지 않게 뼈를 기준으로 잡는다. */
const SPOT: Record<Slot, readonly [BoneName | 'weapon', number, number, number]> = {
  blade: ['weapon', 0, 9, 0],
  arms: ['foreL', 0.6, -1.2, 0],
  shoulders: ['pauldronL', 1.4, 0.3, 0],
  legs: ['shinL', 0, -1.6, 0.4],
  back: ['wingL', 0.7, 3.6, 0],
};
/** 새 부품이 날아오는 쪽. 왼쪽 부품 기준이고, 오른쪽은 뒤집는다. */
const FROM: Record<Slot, readonly [number, number, number]> = { blade: [0, 7, 0], arms: [4.5, 0, 1], shoulders: [4.5, 2.5, 0], legs: [2.5, 0, 4], back: [1.5, 2, -5] };
/** 날아와 붙기까지(초). */
const MOUNT = 0.38;
/** 이보다 먼 것의 그림자는 챙기지 않는다. */
const REACH = 130;
/** 이 안에 이어 맞은 것은 한 번으로 센다(초). */
const SPELL = 0.6;

interface Cut {
  at: Vector3;
  normal: Vector3;
  length: number;
  heat: number;
}

/** 규칙에서 일어난 일을 그림, 소리, 카메라로 바꾼다. */
export class Show {
  readonly heroBody: Body;
  readonly hero: Actor;
  readonly wardrobe: Wardrobe;
  private readonly arms: Armory;
  private readonly heroArmor = armorMaterial({ marks: 'hero', wear: 0.3 });
  private readonly rivals: Readonly<Record<FoeKind, Rival>>;
  /** 지금 맞서는 상대. */
  private rival: Rival;
  private readonly sparks: Sparks;
  private readonly clouds: Clouds;
  private lastImpact = -Infinity;
  private readonly tracers: Tracers;
  private readonly heard = new Map<string, number>();
  private readonly heroTrail: Trail;
  private readonly heroJets: Flames<Jet>;
  private readonly heroStruts: Struts;
  private readonly air: Air;
  /** 잡졸의 몸과 저격선. */
  private readonly raidArmor = armorMaterial({ marks: 'shared', wear: 0.9, clearcoat: 0.12 });
  private readonly squad: Squad;
  private readonly sights: Sights;
  /** 임무 전장의 지형. 발진장에서 맞붙을 때는 null이다. */
  private terrain: Terrain | null = null;
  private nagAt = -Infinity;
  private embers = 0;
  private readonly beacons: Beacons;
  /** 방금 떨어져 나간 것들. 그 가운데 가장 큰 것이 쓸 만한 부품이다. */
  private torn: readonly Wreck[] = [];
  private mounting: { slot: Slot; t: number } | null = null;
  private readonly hitLight = new PointLight(0xff8a3c, 0, 90, 1.7);
  private readonly bladeLight = new PointLight(0x58d8ff, 0, 60, 1.7);
  /** 분사 불빛. 몸의 뒤쪽과 젖은 바닥을 물들인다. */
  private readonly heroJetLight = new PointLight(0x79c6ff, 0, 70, 1.6);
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
  private swing = 0;
  private hush = 0;
  /** 회피할 때 한 번 세게 뿜는 힘. */
  private burst = 0;
  /** 돌격 분사가 터진 뒤 남은 기세(0~1). */
  private rush = 0;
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
    this.heroBody = new Body(HERO_BODY, heroParts(), this.heroArmor.material);
    const heroRig = new Rig(this.heroBody, HERO_RIG);
    const blade = heroBlade();
    const heroWeapon = new Mesh(blade.body.append(blade.edge).toGeometry(), this.heroArmor.material);
    heroWeapon.castShadow = true;
    heroWeapon.receiveShadow = true;
    heroRig.weapon.add(heroWeapon);
    this.arms = new Armory(this.heroBody, this.heroArmor.material);
    this.wardrobe = new Wardrobe(this.heroBody, heroWeapon, this.arms);
    this.hero = new Actor(this.heroBody, heroRig);
    scene.add(this.heroBody.group, this.hitLight, this.bladeLight, this.heroJetLight, this.foeJetLight);
    this.heroStruts = new Struts(heroRig, mirrored(HERO_STRUTS), this.heroArmor.material, HERO.frame, HERO.steel, HERO.orange);
    this.heroBody.group.add(this.heroStruts.group);

    const { shared } = pipeline;
    this.sparks = new Sparks(shared);
    this.clouds = new Clouds(shared);
    this.heroTrail = new Trail(shared, new Color(0.5, 3.4, 5.2), 0.34);
    this.tracers = new Tracers(shared, this.heroArmor.material, HERO.bone, HERO.orange, HERO.frame);
    scene.add(this.tracers.solid);
    this.heroJets = new Flames(shared, new Color(0.22, 0.85, 1.7));
    layJets(this.heroJets, this.heroBody.bones);
    this.air = new Air(shared);
    this.beacons = new Beacons(shared);
    this.sights = new Sights(shared);
    this.sparks.floor = (at) => this.floor(at);
    this.beacons.onLand = (at, grade) => {
      this.clouds.puff({ kind: 'ring', at: this.under(at), life: 0.7, size: [1, grade === 'proto' ? 13 : 8], color: GLOW[grade] });
      this.sound()?.play('drop', grade === 'custom' || grade === 'proto' ? 2 : 1);
    };
    fxScene.add(this.air.group, ...this.beacons.meshes, this.clouds.mesh, this.heroTrail.mesh, this.sparks.mesh, this.sights.mesh, ...this.heroJets.meshes, ...this.tracers.meshes);
    const thud: Debris['onImpact'] = (at, speed, radius) => {
      this.dust(at, 5, radius * 2.2, 0.5);
      this.sparks.burst({ at, dir: UP, spread: 1.2, count: Math.round(speed), speed: [4, 20], life: [0.2, 0.7], size: [0.02, 0.05], color: EMBER });
      // 조각은 기체의 발보다 가볍다. 우르르 떨어질 때는 앞 조각과 가까울수록 작게 내고, 거의 겹치면 한 소리로 친다.
      // 화면이 느려져도 귀에 들리는 간격은 그대로이므로 실제 시간으로 잰다
      const now = clock();
      const gap = now - this.lastImpact;
      if (gap < 0.04) return;
      this.lastImpact = now;
      this.sound()?.play('step', Math.min(speed / 9, 2) * (gap < 0.15 ? 0.16 : gap < 0.25 ? 0.25 : 0.4));
    };
    const wire = (debris: Debris): void => {
      debris.onImpact = thud;
      debris.floor = (at) => this.floor(at);
    };
    this.squad = new Squad(scene, this.raidArmor.material);
    wire(this.squad.debris);
    this.squad.onStep = (at, weight) => this.trudge(at, weight);
    this.squad.onLand = (at, kind) => this.arrive(at, kind);
    const rival = (kind: FoeKind): Rival => {
      const made = new Rival(kind, scene, fxScene, shared);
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

  /** 싸울 땅을 바꾼다. null이면 아무것도 없는 발진장이다. */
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
    this.heroBody.group.updateMatrixWorld(true);
    this.heroJets.update(1, { main: 1, left: 1, right: 1, front: 1, back: 1 });
    for (const mesh of this.beacons.meshes) mesh.visible = true;
    this.tracers.warm(true);
    for (const next of ['after', 'mute'] as const) {
      this.face(next);
      const { body, jets, ghosts, actor } = this.rival;
      body.group.updateMatrixWorld(true);
      jets.update(1, { main: 1, left: 1, right: 1, front: 1, back: 1 });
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

  reset(): void {
    for (const c of [this.sparks, this.clouds, this.beacons, this.heroTrail, this.tracers, this.heard, this.squad]) c.clear();
    this.sights.update([]);
    this.arms.reset();
    this.rival.reset();
    // 상대는 싸우러 내려올 때 나타난다
    this.rival.shown = false;
    this.nagAt = -Infinity;
    this.torn = [];
    this.lastImpact = -Infinity;
    this.settle();
    this.cuts.fill(null);
    for (let i = 0; i < MAX_CUTS; i++) this.rival.armor.uniforms.uCutPlane.value[i]!.set(0, 0, 0, 0);
    this.view.ground.clearScars();
    this.waves.length = 0;
    this.light = this.radial = this.split = this.cool = this.hold = this.hush = this.burst = this.rush = 0;
    this.feet.clear();
    this.best = this.hurtCount = 0;
    this.hurtAt = -Infinity;
  }

  // ---- 부품 ----

  /** 여명을 이 차림으로 바꾼다. 날아오던 부품은 그 자리에서 붙은 것으로 친다. */
  dress(worn: Outfit): void {
    if (this.mounting) this.sound()?.play('mount');
    this.settle();
    this.wardrobe.wear(worn);
  }

  /** 이 자리의 부품이 날아와 붙는다. */
  mount(slot: Slot): void {
    this.settle();
    this.mounting = { slot, t: 0 };
    this.sound()?.play('swing', 0.7);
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
      const [x, y, z] = FROM[slot];
      for (const [part, side] of this.wardrobe.movers(slot)) part.position.set(x * side * k, y * k, z * k);
      return;
    }
    this.settle();
    for (const mesh of meshes) {
      const at = mesh.localToWorld(mesh.geometry.boundingSphere!.center.clone());
      this.sparks.burst({ at, dir: UP, spread: 1.6, count: 90, speed: [6, 34], life: [0.2, 0.9], size: [0.02, 0.06], color: HOT });
      this.clouds.puff({ kind: 'flash', at, life: 0.16, size: [1, 5], color: [5, 3, 1.4] });
      for (let i = 0; i < 4; i++) this.clouds.puff({ kind: 'dust', at, velocity: [(Math.random() - 0.5) * 16, 2 + Math.random() * 5, (Math.random() - 0.5) * 16], life: 0.5 + Math.random() * 0.4, size: [0.4, 2.4], color: [1, 1, 1.05], alpha: 0.35 });
      this.flare(at, 0.5, 0xffa060);
    }
    this.sound()?.play('mount');
    this.chase.push(0, -26, 0);
    this.chase.punch(-24);
  }

  /** 이 자리가 지금 세계의 어디에 있나. */
  spot(slot: Slot): Vector3 {
    const [bone, x, y, z] = SPOT[slot];
    const at = bone === 'weapon' ? this.hero.rig.weapon : this.heroBody.bones[bone];
    return at.localToWorld(new Vector3(x, y, z));
  }

  /** 방금 떨어져 나간 것 위로 등급 색의 빛기둥을 세운다. */
  drop(grade: Grade): void {
    const best = this.torn.reduce<Wreck | null>((a, b) => (a && a.radius >= b.radius ? a : b), null);
    if (best) this.beacons.add(best, grade, GLOW[grade]);
  }

  private trait(trait: Trait): void {
    const heart = this.hero.heart(new Vector3());
    const ground = this.under(this.hero.position);
    this.hud.perk(trait);
    if (trait === 'stand') {
      // 쓰러질 것을 버틴 순간은 놓치면 안 된다
      this.hud.say(TRAIT.stand.name, 'hot');
      this.sound()?.play('ready');
      this.cool = 1;
      this.hold = 0.5;
      this.clouds.puff({ kind: 'flash', at: heart, life: 0.35, size: [3, 13], color: [9, 4.4, 1.6] });
      this.clouds.puff({ kind: 'ring', at: ground, life: 0.7, size: [2, 18], color: [4.5, 2, 0.7] });
      this.shock(heart, 0.03, 1.4);
    } else if (trait === 'mend') {
      this.clouds.puff({ kind: 'ring', at: ground, life: 0.7, size: [2, 12], color: [0.8, 3.6, 5] });
      this.sparks.burst({ at: ground, dir: UP, spread: 0.5, count: 90, speed: [6, 26], life: [0.4, 1.2], size: [0.03, 0.07], color: SIGNAL, gravity: -6 });
    } else if (trait === 'ram' || trait === 'wake') {
      const tip = this.hero.weaponPoint(9, new Vector3());
      this.sparks.burst({ at: tip, dir: heart.sub(tip).negate(), spread: 0.5, count: 110, speed: [20, 90], life: [0.15, 0.55], size: [0.03, 0.09], color: SIGNAL, stretch: 0.05, drag: 3 });
    } else if (trait === 'twice') {
      this.clouds.puff({ kind: 'flash', at: heart, life: 0.2, size: [2, 9], color: [1.4, 5, 8] });
    }
  }

  // ---- 자주 쓰는 조각 ----

  private dust(at: Vector3, count: number, radius: number, alpha = 0.6, color: readonly [number, number, number] = DUST): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random();
      const v = radius * (1.6 + Math.random() * 1.4);
      const p = new Vector3(at.x + Math.cos(a) * radius * 0.35, at.y + 0.5, at.z + Math.sin(a) * radius * 0.35);
      this.clouds.puff({ kind: 'dust', at: p, velocity: [Math.cos(a) * v, 1.5 + Math.random() * radius * 0.5, Math.sin(a) * v], life: 0.9 + Math.random() * 1.3, size: [radius * 0.25, radius * (0.6 + Math.random() * 0.5)], color, alpha: alpha * (0.6 + Math.random() * 0.4) });
    }
  }

  private splash(at: Vector3, count: number, speed: number): void {
    this.sparks.burst({ at: this.under(at, 0.3), dir: UP, spread: 1.5, count, speed: [speed * 0.3, speed], life: [0.35, 1.0], size: [0.03, 0.09], color: WATER, gravity: 30, stretch: 0.03 });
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

  private quake(at: Vector3, radius: number): void {
    this.crack(at, radius);
    const low = this.under(at, 0.4);
    this.clouds.puff({ kind: 'ring', at: this.under(at), life: 0.55, size: [1, radius * 2.1], color: [2.6, 1.5, 0.9] });
    this.dust(low, 26, radius * 0.75, 0.75);
    for (let i = 0; i < 9; i++) this.clouds.puff({ kind: 'dust', at: low, velocity: [(Math.random() - 0.5) * 9, 9 + Math.random() * 15, (Math.random() - 0.5) * 9], life: 1.4 + Math.random(), size: [1.4, 4.5 + Math.random() * 2.5], color: DUST, alpha: 0.75 });
    this.splash(low, 160, 30);
    this.sparks.burst({ at: low, dir: UP, spread: 1.1, count: 120, speed: [8, 46], life: [0.3, 1.3], size: [0.03, 0.1], color: HOT });
    (this.rival.shown ? this.rival : this.squad).debris.scatter(low, UP, 16, 21, [0.3, 1.3]);
  }

  // ---- 사건 ----

  handle(e: BattleEvent): void {
    const audio = this.sound();
    const { chase, hud } = this;
    switch (e.type) {
      case 'step': {
        const foe = e.who === 'foe';
        const weight = foe ? this.rival.look.weight.step : 0.85;
        const heavy = weight > 1;
        const at = new Vector3(e.x, e.y + 0.2, e.z);
        const k = clamp(e.stride / 5, 0.35, 1.2);
        this.dust(at, heavy ? 8 : 5, (heavy ? 3.4 : 2.1) * k, heavy ? 0.5 : 0.34);
        this.splash(at, Math.round((heavy ? 46 : 24) * k), heavy ? 15 : 11);
        const n = this.near(at);
        audio?.play('step', weight * k * n);
        chase.push(0, (heavy ? -15 : -5) * k * n, 0);
        break;
      }
      case 'swing':
        if (e.who === 'hero') this.swing = 1;
        audio?.play('swing', e.who === 'foe' ? this.rival.look.weight.swing : e.move === 'crash' ? 1.6 : 1);
        break;
      case 'hit':
        this.strike(e);
        audio?.play('hit', e.move === 'flash' ? 2.5 : e.power * 1.5);
        this.best = Math.max(this.best, hud.hit());
        break;
      case 'graze': {
        this.hush = 0.5;
        audio?.play('flash');
        const n = new Vector3(e.dir.z * 0.16, 1, -e.dir.x * 0.16).normalize();
        if (e.who === 'foe') this.addCut(e.at, n, 6.5, 0.32);
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.2, size: [1, 9], color: [1.2, 5, 7] });
        break;
      }
      case 'plow':
        this.quake(e.at, 8.5);
        audio?.play('slam');
        chase.push(0, -58, 0);
        break;
      case 'hurt':
        this.tally(e.blow);
        hud.hurt();
        audio?.play('hurt');
        this.sparks.burst({ at: e.at, dir: e.dir, spread: 0.9, count: 150, speed: [12, 70], life: [0.2, 0.9], size: [0.03, 0.1], color: HOT });
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.18, size: [2, 8], color: [9, 4, 1.5] });
        this.dust(this.under(e.at), 10, 4);
        this.heroArmor.uniforms.uHit.value = 1;
        this.flare(e.at, 1, 0xff7a30);
        this.shock(e.at, 0.05);
        this.shove(e.dir.clone().addScaledVector(UP, -0.4), 62, 3.4);
        chase.punch(-70);
        this.split = 0.012;
        this.radial = 0.045;
        break;
      case 'slam':
        this.quake(e.at, e.radius);
        audio?.play('slam');
        this.flare(e.at.clone().setY(e.at.y + 3), 1.1, 0xff6a20);
        this.shock(e.at, 0.02, 2.4);
        chase.push(0, -74 * this.near(e.at), 0);
        chase.punch(44);
        break;
      case 'land':
        if (!e.quakes) {
          // 소리 없이 내려선다. 물과 먼지만 둥글게 밀려난다
          this.clouds.puff({ kind: 'ring', at: this.under(e.at), life: 0.7, size: [2, 17], color: scaled(this.rival.look.eye, 0.06) });
          this.dust(e.at, 14, 6, 0.4);
          this.splash(e.at, 90, 16);
          audio?.play('dash', 0.7);
          break;
        }
        this.quake(e.at, 14);
        this.dust(e.at, 18, 13, 0.4);
        audio?.play('slam');
        audio?.play('hit', 1.6);
        this.shock(e.at.clone().setY(e.at.y + 2), 0.022, 2.4);
        chase.push(0, -110, 0);
        chase.punch(80);
        break;
      case 'tell': {
        hud.danger();
        audio?.play('tell');
        const eye = this.rival.body.bones.head.localToWorld(new Vector3(0.2, 0.5, 1.4));
        this.clouds.puff({ kind: 'flash', at: eye, life: 0.42, size: [1.5, 7.5], color: this.rival.look.eye });
        break;
      }
      case 'dash': {
        audio?.play('dash');
        const p = this.hero.position;
        if (this.low(p)) {
          this.dust(this.under(p), 9, 3.6, 0.5);
          this.splash(p, 70, 22);
        }
        this.radial = 0.045;
        this.burst = 1;
        chase.punch(56);
        // 뿜은 자리의 공기가 터진다
        const from = this.hero.heart(new Vector3()).addScaledVector(e.dir, -4);
        this.clouds.puff({ kind: 'flash', at: from, life: 0.16, size: [2, 8], color: [0.9, 3.2, 5.2] });
        this.shock(from, 0.014, 2);
        break;
      }
      case 'surge': {
        const p = this.foe.position;
        const k = clamp(e.speed / 90, 0.3, 1.2);
        this.rival.burst = 1;
        if (this.rival.kind === 'mute') break;
        if (this.low(p)) {
          this.dust(this.under(p), 8, 3.4 * k, 0.45);
          this.splash(p, Math.round(70 * k), 22);
        }
        this.clouds.puff({ kind: 'flash', at: this.foe.heart(new Vector3()).addScaledVector(e.dir, -4), life: 0.16, size: [2, 8 * k], color: scaled(this.rival.look.eye, 0.34) });
        audio?.play('dash', 0.75 * k * this.near(p));
        break;
      }
      case 'slip': {
        const heart = this.foe.heart(new Vector3());
        this.rival.burst = 1;
        audio?.play('dash', 0.85 * this.near(heart));
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.2, size: [2, 10], color: scaled(this.rival.look.eye, 0.4) });
        this.shock(heart, 0.014, 2);
        this.splash(this.foe.position, 60, 20);
        hud.say(e.again ? '피해야 칼이 통한다' : '흘려 피함', 'hot');
        break;
      }
      case 'ignite': {
        const heart = this.foe.heart(new Vector3());
        const ground = this.under(heart);
        const { eye, light } = this.rival.look;
        hud.say('출력 해방', 'hot');
        audio?.play('collapse');
        audio?.play('dash', 1.4);
        this.rival.burst = 1;
        this.cool = 1;
        this.hold = 0.7;
        for (const [life, size] of [[0.6, 24], [1.0, 40]] as const) this.clouds.puff({ kind: 'ring', at: ground, life, size: [2, size], color: scaled(eye, 0.3) });
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.5, size: [3, 17], color: scaled(eye, 0.6) });
        this.sparks.burst({ at: heart, dir: UP, spread: 1.7, count: 260, speed: [12, 80], life: [0.4, 1.8], size: [0.03, 0.1], color: scaled(eye, 1.4), drag: 1.8 });
        this.dust(ground, 22, 9, 0.55);
        this.splash(heart, 160, 34);
        this.flare(heart, 1.3, light.color);
        this.shock(heart, 0.05, 1.5);
        chase.punch(-60);
        break;
      }
      case 'skid':
        audio?.play('skid', e.speed / 40);
        break;
      case 'evade':
        audio?.play('evade');
        hud.say('간파', 'cool');
        this.cool = 1;
        this.hold = 0.55;
        this.split = 0.008;
        this.shock(this.hero.heart(new Vector3()), 0.035, 1.1);
        break;
      case 'charging':
        break;
      case 'charged': {
        audio?.play('ready');
        this.clouds.puff({ kind: 'flash', at: this.hero.weaponPoint(8, new Vector3()), life: 0.3, size: [2, 10], color: [2.5, 10, 14] });
        this.clouds.puff({ kind: 'ring', at: this.under(this.hero.position), life: 0.5, size: [2, 13], color: [0.8, 3.6, 5] });
        break;
      }
      case 'release': {
        this.radial = 0.09;
        chase.punch(130);
        const p = this.hero.position;
        if (this.low(p)) {
          this.dust(this.under(p), 16, 6, 0.7);
          this.splash(p, 160, 32);
        }
        break;
      }
      case 'break':
        this.tear(e.bones, e.dir);
        audio?.play('tear');
        break;
      case 'stagger':
        hud.say('균형 붕괴', 'hot');
        audio?.play('collapse');
        this.smoke(this.foe.heart(new Vector3()), 6, 3.4);
        // 무릎과 어깨의 관이 터져 김이 뿜는다
        for (const side of SIDES) for (const bone of [`shin${side}`, `arm${side}`] as const) this.vent(this.rival.body.bones[bone].getWorldPosition(new Vector3()));
        break;
      case 'fall':
        if (e.who === 'foe') hud.say('마지막 일격', 'hot');
        break;
      case 'explode':
        this.explode(e.at);
        audio?.play('explode');
        break;
      case 'trait':
        this.trait(e.trait);
        break;
      case 'leap':
      case 'touch':
        this.tread(e);
        break;
      case 'spool':
        this.burst = Math.max(this.burst, 0.5);
        this.clouds.puff({ kind: 'flash', at: this.behind(3), life: 0.24, size: [1, 5], color: [0.7, 2.6, 4.4] });
        break;
      case 'assault':
        audio?.play('rush');
        this.blaze(e.dir, 1);
        chase.punch(130);
        break;
      case 'chase':
        audio?.play('dash');
        this.blaze(e.dir, 0.7);
        chase.punch(96);
        break;
      case 'kick':
        this.clash(e.who, e.at, e.dir, true, false);
        audio?.play('hit', 2.2);
        audio?.play('slam');
        this.best = Math.max(this.best, hud.hit());
        break;
      case 'dry':
        audio?.play('empty');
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
        audio?.play('load', 1.4);
        if (this.low(this.hero.position, 2)) this.dust(this.under(this.hero.position), 8, 3, 0.4);
        break;
      case 'loaded':
        audio?.play('load', 0.6);
        hud.loaded(e.mount);
        break;
      case 'click':
        audio?.play('empty');
        hud.refuse(e.mount);
        break;
      case 'ring':
        this.quake(e.at, 11);
        audio?.play('slam');
        this.flare(e.at.clone().setY(e.at.y + 4), 1.2, e.who === 'foe' ? this.rival.look.light.color : RAID_LIGHT);
        this.shock(e.at.clone().setY(e.at.y + 3), 0.04, 1.4);
        chase.push(0, -80 * this.near(e.at), 0);
        break;
      case 'scour':
        // 발밑의 불길이 다리를 훑고 지나간다
        this.tally();
        hud.sting(true);
        audio?.play('hurt', 0.7);
        this.sparks.burst({ at: e.at, dir: e.dir.clone().addScaledVector(UP, 0.8), spread: 1.1, count: 120, speed: [10, 56], life: [0.2, 0.9], size: [0.03, 0.1], color: this.wave });
        this.clouds.puff({ kind: 'flash', at: e.at, life: 0.16, size: [2, 8], color: scaled(this.wave, 0.4) });
        this.heroArmor.uniforms.uHit.value = 1;
        this.shove(e.dir, 40, 2);
        this.split = Math.max(this.split, 0.006);
        break;
      case 'locked':
        audio?.play('alert');
        hud.hunted();
        break;
      case 'overload':
        audio?.play('collapse');
        hud.say('자세가 무너짐', 'hot');
        this.smoke(this.hero.heart(new Vector3()), 5, 3);
        break;
      case 'mend':
      case 'supply': {
        audio?.play('repair');
        const heart = this.hero.heart(new Vector3());
        this.clouds.puff({ kind: 'flash', at: heart, life: 0.4, size: [2, 11], color: [1.1, 4.6, 5.4] });
        this.sparks.burst({ at: heart, dir: UP, spread: 1.4, count: 120, speed: [5, 26], life: [0.4, 1.3], size: [0.03, 0.08], color: SIGNAL, gravity: -5 });
        break;
      }
      case 'engage':
        this.rival.shown = true;
        break;
      case 'bump': {
        const k = clamp(e.speed / 45, 0.3, 1.4);
        audio?.play('land', k * 0.8);
        this.sparks.burst({ at: e.at, dir: e.normal, spread: 0.9, count: Math.round(50 * k), speed: [8, 40], life: [0.2, 0.8], size: [0.03, 0.09], color: HOT });
        for (let i = 0; i < 7 * k; i++) this.clouds.puff({ kind: 'dust', at: e.at.clone().add(jitter(2.4)), velocity: [e.normal.x * 9 + (Math.random() - 0.5) * 8, 1 + Math.random() * 4, e.normal.z * 9 + (Math.random() - 0.5) * 8], life: 0.8 + Math.random() * 0.7, size: [0.8, 4.4], color: DUST, alpha: 0.5 });
        this.shove(e.normal, 26 * k, 1.4);
        break;
      }
      case 'edge':
        if (this.now - this.nagAt < NAG) break;
        this.nagAt = this.now;
        hud.note('작전 구역의 끝입니다');
        break;
      case 'deploy':
        if (e.kind === 'drone') this.crowd('dash', 0.5 * this.near(e.at));
        else if (e.kind === 'bastion') {
          hud.announce(TROOP.bastion.name, TROOP.bastion.what ?? '');
          audio?.play('alert', 1.4);
        }
        break;
      case 'warn': {
        const color = e.kind === 'turret' ? SNIPE : RAID;
        this.clouds.puff({ kind: 'flash', at: e.at, life: e.heavy ? 0.42 : 0.22, size: e.heavy ? [1.2, 6] : [0.6, 2.6], color: scaled(color, e.heavy ? 0.7 : 0.4) });
        if (e.heavy) this.crowd('tell', 0.8 * this.near(e.at));
        break;
      }
      case 'topple':
        hud.say('균형 붕괴', 'hot');
        audio?.play('collapse');
        this.smoke(e.at, 9, 4.6);
        for (let i = 0; i < 6; i++) this.vent(e.at.clone().add(jitter(5)));
        chase.punch(-40);
        break;
      case 'wreck':
        this.wreck(e.kind, e.id, e.at, e.dir);
        break;
      case 'aim':
        audio?.play('load', e.held ? 0.5 : 0.3);
        break;
      case 'goal': {
        const stage = STAGES[e.nth];
        if (stage) hud.announce(stage.name, stage.order);
        else hud.announce(ENEMY[this.rival.kind].name, ENEMY[this.rival.kind].what);
        audio?.play('ready', 0.7);
        break;
      }
      case 'gate': {
        const door = DOORS[e.nth]!;
        this.view.town.open(e.nth);
        hud.say('문이 열린다', 'cool');
        audio?.play('collapse', 0.9);
        const foot = new Vector3(door.x, 0.2, door.z);
        this.dust(foot, 16, 9, 0.5);
        this.sparks.burst({ at: foot.clone().setY(door.top), dir: new Vector3(0, -1, 0), spread: 1.1, count: 90, speed: [4, 22], life: [0.5, 1.6], size: [0.03, 0.09], color: HOT });
        break;
      }
      case 'checkpoint':
        hud.note(`문 ${DOORS.length}개 가운데 ${e.nth}개를 넘었습니다. 내구와 탄을 채웠고, 쓰러지면 여기서 다시 섭니다`);
        break;
      case 'spoil':
        break;
    }
  }

  // ---- 잡졸 ----

  /** 잡졸이 발을 디뎠다. */
  private trudge(at: Vector3, weight: number): void {
    const n = this.near(at);
    this.dust(at.clone().setY(at.y + 0.1), Math.round(3 + weight * 2), 1.6 * weight, 0.36);
    if (this.floor(at) < 0.5) this.splash(at, Math.round(16 * weight), 12);
    this.crowd('step', 0.62 * weight * n);
    this.chase.push(0, -3.4 * weight * n, 0);
  }

  /** 하늘에서 내려오거나 옥상에서 솟았다. */
  private arrive(at: Vector3, kind: TroopKind): void {
    const n = this.near(at);
    if (kind === 'drone') return;
    if (kind === 'turret') {
      this.crowd('mount', n);
      this.dust(at.clone().setY(at.y + 0.2), 9, 4, 0.5);
      return;
    }
    if (kind === 'walker') {
      this.crowd('land', 1.1 * n);
      this.crack(at, 5);
      this.dust(at.clone().setY(at.y + 0.2), 11, 4.4, 0.6);
      this.splash(at, 70, 22);
      this.sparks.burst({ at: this.under(at, 0.4), dir: UP, spread: 1.4, count: 40, speed: [6, 30], life: [0.2, 0.8], size: [0.03, 0.08], color: HOT });
      this.chase.push(0, -20 * n, 0);
      return;
    }
    this.quake(at, 15);
    this.dust(this.under(at), 20, 14, 0.45);
    this.sound()?.play('slam');
    this.sound()?.play('hit', 1.6);
    this.shock(at.clone().setY(at.y + 3), 0.03, 2.2);
    this.chase.push(0, -120 * n, 0);
    this.chase.punch(70);
  }

  /** 잡졸이 부서졌다. 클수록 크게 터진다. */
  private wreck(kind: TroopKind, id: number, at: Vector3, dir: Vector3): void {
    this.torn = this.squad.scrap(id, kind, dir);
    this.hud.mark(true);
    if (kind === 'bastion') {
      this.hud.say('방벽 격파', 'hot');
      this.detonate(at);
      this.squad.debris.scatter(at, UP, 70, 38, [0.3, 1.7]);
      this.sound()?.play('explode');
      return;
    }
    const big = kind === 'drone' ? 0 : 1;
    this.pop(at, big ? 7.5 : 4.6, 'shell', null);
    this.squad.debris.scatter(at, dir.clone().addScaledVector(UP, 0.8), big ? 26 : 9, big ? 26 : 20, [0.16, big ? 0.95 : 0.55]);
    this.sparks.burst({ at, dir: dir.clone().addScaledVector(UP, 0.5), spread: 0.9, count: big ? 150 : 60, speed: [14, big ? 90 : 60], life: [0.3, 1.5], size: [0.03, 0.1], color: EMBER, drag: 1.4 });
    if (big) this.sound()?.play('tear', 0.8 * this.near(at));
  }

  /** 관이 터져 김과 불꽃이 뿜는다. */
  private vent(at: Vector3): void {
    for (let i = 0; i < 4; i++) this.clouds.puff({ kind: 'dust', at, velocity: [(Math.random() - 0.5) * 22, 4 + Math.random() * 9, (Math.random() - 0.5) * 22], life: 0.6 + Math.random() * 0.5, size: [0.4, 3.2], color: [1.1, 1.1, 1.12], alpha: 0.5 });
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
      this.sound()?.play('leap', n);
      if (hero) this.burst = Math.max(this.burst, 0.8);
      this.dust(at, 12, 4.4, 0.6);
      this.splash(at, 90, 24);
      this.clouds.puff({ kind: 'ring', at, life: 0.5, size: [1, 11], color: hero ? [0.6, 1.9, 2.8] : scaled(this.rival.look.shot, 0.09) });
      this.chase.push(0, (hero ? -26 : -12) * n, 0);
      return;
    }
    const k = clamp(e.speed / 26, 0.25, 1.5);
    this.sound()?.play('land', k * n);
    this.dust(at, Math.round(12 * k) + 4, 4.6 * k, 0.6);
    this.splash(at, Math.round(110 * k), 22);
    this.sparks.burst({ at, dir: UP, spread: 1.6, count: Math.round(40 * k), speed: [6, 28], life: [0.2, 0.7], size: [0.03, 0.08], color: HOT });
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
    this.clouds.puff({ kind: 'flash', at: from, life: 0.22, size: [2, 9 + 5 * k], color: [1.2, 4.2, 6.8] });
    this.sparks.burst({ at: from, dir: dir.clone().negate(), spread: 0.7, count: Math.round(120 * k), speed: [14, 80], life: [0.15, 0.6], size: [0.03, 0.09], color: SIGNAL, drag: 2.4 });
    this.shock(from, 0.03 * k, 2);
    this.flare(from, 0.8 * k, 0x86d2ff);
    const p = this.hero.position;
    if (!this.low(p)) return;
    this.dust(this.under(p), 16, 5.4, 0.6);
    this.splash(p, 150, 30);
  }

  /** 촘촘히 겹치는 소리는 하나만 낸다. */
  private crowd(id: keyof typeof CROWD, power: number): void {
    const now = this.clock();
    if (now - (this.heard.get(id) ?? -Infinity) < CROWD[id]) return;
    this.heard.set(id, now);
    this.sound()?.play(id, power);
  }

  /** 쏜 쪽과 탄의 종류마다 다른 빛. */
  private glow(who: Who, kind: RoundKind): readonly [number, number, number] {
    return who === 'hero' ? SHOT : who === 'foe' ? this.rival.look.shot : kind === 'bolt' ? SNIPE : RAID;
  }

  private readonly tint = (round: Round): readonly [number, number, number] => this.glow(round.from, round.spec.kind);

  /** 바닥을 훑는 파동의 빛. 상대가 내려오기 전에는 방벽의 것이다. */
  private get wave(): readonly [number, number, number] {
    return this.rival.shown ? this.rival.look.shot : RAID;
  }

  /** 총구의 불꽃과 되미는 힘. */
  private fire(e: Extract<BattleEvent, { type: 'shot' }>): void {
    const hero = e.who === 'hero';
    const { kind, at, dir } = e;
    const n = hero ? 1 : this.near(at);
    const troop = e.who === 'troop';
    const color = this.glow(e.who, kind);
    const light = hero ? 0x9fdcff : troop ? RAID_LIGHT : this.rival.look.light.color;
    const mount = e.mount ?? MOUNTED[kind];
    if (mount && !troop) (hero ? this.arms : this.rival.arms).kick(mount);
    if (kind === 'slug' || kind === 'pellet' || kind === 'bolt') {
      const k = kind === 'pellet' ? 1.8 : kind === 'bolt' ? 1.15 : 0.85;
      this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, 0.6), life: 0.07, size: [0.6, 3.1 * k], color: scaled(color, 0.45) });
      this.sparks.burst({ at, dir, spread: 0.3 * k, count: Math.round(9 * k * k), speed: [20, 90], life: [0.05, 0.22], size: [0.03, 0.07], color, drag: 5 });
      if (kind !== 'bolt') {
        // 탄피가 옆으로 튄다
        this.sparks.burst({ at: at.clone().addScaledVector(dir, -4.6), dir: new Vector3(dir.z, 1.1, -dir.x), spread: 0.35, count: kind === 'pellet' ? 3 : 1, speed: [7, 13], life: [0.8, 1.3], size: [0.07, 0.11], color: BRASS, gravity: 34, drag: 0.3, stretch: 0.014 });
        if (Math.random() < 0.35 * k) this.clouds.puff({ kind: 'dust', at, velocity: [dir.x * 7, 2.5, dir.z * 7], life: 0.5, size: [0.4, 1.9 * k], color: DUST, alpha: 0.22 });
      }
      this.flare(at, 0.16 * k * n, light);
      // 저격은 멀리서도 들린다
      if (troop && kind === 'bolt') this.sound()?.play('cannon', 0.55 + 0.35 * n);
      this.crowd('gun', (kind === 'pellet' ? 1.5 : kind === 'bolt' ? 1.05 : troop ? 0.6 : 0.8) * n);
      if (hero) this.shove(dir.clone().negate(), kind === 'pellet' ? 34 : 3.4, 0.8);
      return;
    }
    if (kind === 'missile' || kind === 'torpedo') {
      const k = kind === 'torpedo' ? 1.9 : 1;
      this.clouds.puff({ kind: 'flash', at, life: 0.12, size: [0.6, 3.6 * k], color: scaled(color, 0.4) });
      for (let i = 0; i < 2 * k; i++) this.clouds.puff({ kind: 'dust', at, velocity: [-dir.x * 8 + (Math.random() - 0.5) * 6, -2 + Math.random() * 3, -dir.z * 8 + (Math.random() - 0.5) * 6], life: 0.7 + Math.random() * 0.4, size: [0.5, 2.6 * k], color: DUST, alpha: 0.34 });
      this.crowd('missile', k * n);
      return;
    }
    if (kind === 'crescent') {
      this.clouds.puff({ kind: 'flash', at, life: 0.16, size: [2, 9], color: scaled(color, 0.45) });
      this.sound()?.play('flash');
      return;
    }
    // 어깨 포. 앞으로는 불길이, 뒤와 발밑으로는 먼지가 터진다
    const rail = kind === 'rail';
    this.sound()?.play('cannon', n);
    this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, 1.4), life: 0.17, size: [2, rail ? 10 : 13], color: scaled(color, 0.7) });
    this.sparks.burst({ at, dir, spread: rail ? 0.12 : 0.4, count: 150, speed: [30, 170], life: [0.1, 0.5], size: [0.04, 0.12], color, drag: 4 });
    if (!rail) for (let i = 0; i < 8; i++) this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(dir, i * 0.5), velocity: [dir.x * (12 + i * 3), dir.y * 14 + 2, dir.z * (12 + i * 3)], life: 0.35 + Math.random() * 0.3, size: [0.8, 3 + Math.random() * 1.4], color: SOOT, alpha: 0.8 });
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) this.clouds.puff({ kind: 'dust', at, velocity: [dir.z * side * (10 + i * 5) - dir.x * 6, 2 + Math.random() * 3, -dir.x * side * (10 + i * 5) - dir.z * 6], life: 0.8 + Math.random() * 0.5, size: [0.8, 3.6], color: DUST, alpha: 0.42 });
    this.flare(at, 1.1 * n, hero ? 0xbfe6ff : light);
    this.shock(at, 0.026 * n, 2.1);
    const stand = hero ? this.hero.position : troop ? at : this.foe.position;
    if (this.low(stand, troop ? 14 : 4)) {
      this.dust(this.under(stand), 16, 5.5, 0.55);
      this.splash(stand, 110, 22);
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
    this.sparks.burst({ at, dir: back, spread: 0.85, count: heavy ? 130 : kind === 'bolt' ? 26 : 13, speed: [8, heavy ? 80 : 46], life: [0.12, heavy ? 0.9 : 0.5], size: [0.03, heavy ? 0.1 : 0.07], color: HOT });
    this.clouds.puff({ kind: 'flash', at: at.clone().addScaledVector(dir, -0.8), life: 0.09, size: [0.6, heavy ? 8 : 2.6], color: [7, 4, 1.8] });
    if (armor) armor.uniforms.uHit.value = Math.max(armor.uniforms.uHit.value, heavy ? 1 : 0.22);
    if (e.blast > 0) this.pop(at, e.blast, kind, null);
    else this.crowd('ping', (heavy ? 1.8 : kind === 'pellet' ? 0.7 : 1) * this.near(at));
    if (who !== 'hero') {
      this.hud.mark(heavy);
      if (Math.random() < 0.3 || heavy) this.chips(who).scatter(at, back, heavy ? 12 : 1, 18, [0.12, heavy ? 0.7 : 0.34]);
      if (kind !== 'rail') return;
      if (who === 'foe') this.addCut(at, new Vector3(dir.z * 0.2, 1, -dir.x * 0.2).normalize(), 2.6, 1);
      this.smoke(at, 5, 2.6);
      this.chase.punch(-40);
      return;
    }
    this.tally();
    this.hud.sting(heavy);
    this.shove(dir, heavy ? 44 : 7, 1.4);
    if (heavy) this.split = Math.max(this.split, 0.006);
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
      for (let i = 0; i < 2; i++) this.clouds.puff({ kind: 'dust', at: at.clone().addScaledVector(normal, 0.4), velocity: [x + (Math.random() - 0.5) * 5, y + Math.random() * 2, z + (Math.random() - 0.5) * 5], life: 0.6 + Math.random() * 0.5, size: [0.3, 1.8 + Math.random()], color: DUST, alpha: 0.4 });
      return;
    }
    const n = this.near(at);
    const many = Math.round(2 + r * 1.1);
    this.clouds.puff({ kind: 'flash', at, life: 0.1 + r * 0.012, size: [r * 0.4, r * 2], color: [10, 5.4, 2] });
    for (let i = 0; i < many; i++) {
      const d = jitter(1).normalize();
      const v = r * (1.2 + Math.random() * 1.4);
      this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(d, r * 0.18), velocity: [d.x * v, Math.abs(d.y) * v + 2, d.z * v], life: 0.35 + Math.random() * 0.25 + r * 0.03, size: [r * 0.2, r * (0.55 + Math.random() * 0.35)], color: SOOT, alpha: 0.9 });
    }
    this.smoke(at, Math.round(1 + r * 0.5), 1 + r * 0.42);
    this.sparks.burst({ at, dir: UP, spread: 1.6, count: Math.round(18 + r * 13), speed: [8, 26 + r * 6], life: [0.2, 0.9], size: [0.03, 0.09], color: HOT });
    if (this.low(at, r)) {
      const low = this.under(at);
      this.clouds.puff({ kind: 'ring', at: low, life: 0.45, size: [1, r * 2.2], color: [2.2, 1.2, 0.6] });
      this.dust(low, Math.round(3 + r), r * 0.7, 0.55);
      if (r > 5) {
        this.crack(at, r * 0.8);
        this.splash(low, Math.round(r * 12), 26);
      }
    }
    this.flare(at, (0.25 + r * 0.075) * n, 0xff9140);
    this.crowd('blast', clamp(r / 5, 0.45, 1.8) * n);
    this.shock(at, 0.003 * r * n, 2);
    this.chase.push(0, -4.5 * r * n, 0);
    if (kind === 'shell') this.chase.punch(-5 * r * n);
  }

  private strike(e: Extract<BattleEvent, { type: 'hit' }>): void {
    const flash = e.move === 'flash';
    this.clash(e.who, e.at, e.dir, e.heavy, flash);
    if (e.who === 'foe') this.addCut(e.at, e.normal, flash ? 6.5 : 3.6 + (e.heavy ? 1.4 : 0), 1);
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
    this.clouds.puff({ kind: 'flash', at: e.at.clone().addScaledVector(out, 1.5), life: 0.16 + big * 0.08, size: [2, 7.5 + big * 5], color: flash ? [5, 9, 12] : [12, 6.5, 2.6] });
    for (let i = 0; i < 3 + big * 5; i++) this.clouds.puff({ kind: 'fire', at: e.at.clone().add(jitter(1 + big)), velocity: [e.dir.x * 9 + (Math.random() - 0.5) * 7, e.dir.y * 7 + 2, e.dir.z * 9 + (Math.random() - 0.5) * 7], life: 0.35 + Math.random() * 0.4, size: [0.6, 2 + big * 1.6 + Math.random()], color: SOOT, alpha: 0.9 });
    this.smoke(e.at, 3 + big * 4, 2.4 + big);
    this.chips(who).scatter(e.at, e.dir.clone().addScaledVector(out, 0.5), 5 + big * 12, 20 + big * 9, [0.18, 0.7 + big * 0.5]);
    if (who === 'foe') this.rival.armor.uniforms.uHit.value = 1;
    this.flare(e.at.clone().addScaledVector(out, 3), 0.9 + big * 0.5, flash ? 0xffb070 : 0xff8a3c);
    this.shock(e.at, 0.01 + big * 0.02, 2.2);
    if (this.low(body, who === 'foe' ? LOW : 12)) this.dust(this.under(body), 6 + big * 8, 3.4 + big * 2, 0.45);
    this.shove(e.dir, 48 + big * 44, 2.6 + big * 1.6);
    chase.punch(-46 - big * 44);
    this.radial = Math.max(this.radial, 0.012 + big * 0.028);
    this.split = Math.max(this.split, 0.002 + big * 0.005);
  }

  private smoke(at: Vector3, count: number, size: number): void {
    for (let i = 0; i < count; i++) this.clouds.puff({ kind: 'dust', at: at.clone().add(jitter(1.6)), velocity: [(Math.random() - 0.5) * 6, 3 + Math.random() * 5, (Math.random() - 0.5) * 6], life: 1.1 + Math.random() * 1.3, size: [size * 0.3, size * (0.8 + Math.random() * 0.6)], color: SOOT, alpha: 0.6 });
  }

  private addCut(at: Vector3, normal: Vector3, length: number, heat: number): void {
    const chest = this.rival.body.bones.chest;
    chest.updateWorldMatrix(true, false);
    const inv = chest.matrixWorld.clone().invert();
    this.cuts[this.cutHead] = { at: at.clone().applyMatrix4(inv), normal: normal.clone().transformDirection(inv), length, heat };
    this.cutHead = (this.cutHead + 1) % MAX_CUTS;
  }

  private tear(bones: readonly BoneName[], dir: Vector3): void {
    const from = this.rival.debris.wrecks.length;
    for (const name of bones) {
      const bone = this.rival.body.bones[name];
      const mesh = this.rival.body.mesh(name);
      if (!mesh || !mesh.visible) continue;
      const at = bone.getWorldPosition(new Vector3());
      const away = at.clone().sub(this.foe.heart(new Vector3())).setY(0).normalize();
      const v = dir.clone().multiplyScalar(9 + Math.random() * 7).addScaledVector(away, 8).addScaledVector(UP, 13 + Math.random() * 6);
      this.rival.debris.detach(mesh, v, jitter(9));
      for (const part of this.rival.arms.on(name)) this.rival.debris.detach(part, v.clone().add(jitter(5)), jitter(11));
      bone.visible = false;
      this.sparks.burst({ at, dir: away.clone().addScaledVector(UP, 0.6), spread: 0.9, count: 110, speed: [8, 55], life: [0.3, 1.3], size: [0.03, 0.1], color: HOT });
      this.rival.debris.scatter(at, away, 10, 19, [0.2, 0.8]);
      this.smoke(at, 5, 2.8);
    }
    this.torn = this.rival.debris.wrecks.slice(from);
  }

  private explode(at: Vector3): void {
    const old = this.rival.debris.wrecks.length;
    this.rival.body.group.updateMatrixWorld(true);
    for (const mesh of [...this.rival.body.meshes, ...this.rival.arms.meshes]) {
      if (!mesh.visible || !mesh.parent!.visible) continue;
      const from = mesh.parent!.getWorldPosition(new Vector3()).sub(at);
      const v = from.setY(from.y * 0.5 + 2).normalize().multiplyScalar(16 + Math.random() * 20).addScaledVector(UP, 12 + Math.random() * 14);
      this.rival.debris.detach(mesh, v, jitter(12));
    }
    this.torn = this.rival.debris.wrecks.slice(old);
    this.rival.body.group.visible = false;
    this.rival.debris.scatter(at, UP, 70, 38, [0.3, 1.7]);
    this.detonate(at);
  }

  /** 큰 기체의 속이 터진다. */
  private detonate(at: Vector3): void {
    this.clouds.puff({ kind: 'flash', at, life: 0.3, size: [5, 22], color: [9, 4.4, 1.6] });
    this.clouds.puff({ kind: 'ring', at: this.under(at), life: 0.9, size: [3, 46], color: [2.4, 1.1, 0.45] });
    for (let i = 0; i < 46; i++) {
      const d = jitter(2).normalize();
      const s = 6 + Math.random() * 22;
      this.clouds.puff({ kind: 'fire', at: at.clone().addScaledVector(d, 2 + Math.random() * 2), velocity: [d.x * s, Math.abs(d.y) * s + 5, d.z * s], life: 0.8 + Math.random() * 1.7, size: [2, 6 + Math.random() * 5], color: SOOT, alpha: 0.95 });
    }
    for (let i = 0; i < 26; i++) this.clouds.puff({ kind: 'dust', at: at.clone().add(jitter(5)), velocity: [(Math.random() - 0.5) * 16, 9 + Math.random() * 15, (Math.random() - 0.5) * 16], life: 2.6 + Math.random() * 3, size: [3, 11 + Math.random() * 7], color: SOOT, alpha: 0.8 });
    this.sparks.burst({ at, dir: UP, spread: 1.7, count: 620, speed: [14, 120], life: [0.5, 2.6], size: [0.03, 0.11], color: EMBER, drag: 1.3 });
    this.quake(at, 17);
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
    this.heroJets.update(dt, vector(hero, battle.skidding ? 0 : boost, small, battle.skidding ? 0 : this.burst * 0.7 + this.rush * 0.5, way));
    const lit = this.heroJetLight;
    lit.position.set(hero.position.x, hero.position.y + 7.5 + hero.pose.py, hero.position.z).addScaledVector(v, (-5.5 * way) / speed);
    if (speed < 6) lit.position.add(new Vector3(-Math.sin(hero.yaw) * 5, 0, -Math.cos(hero.yaw) * 5));
    lit.intensity = (boost * 230 + this.burst * 950 + this.rush * 420) * (0.92 + Math.sin(this.now * 77) * 0.08);

    const { light } = rival.look;
    rival.burst *= Math.exp(-5 * dt);
    const heat = rival.shown ? clamp(foe.pose.bo, 0, 1) : 0;
    rival.jets.update(dt, vector(foe, heat, Math.max(heat * 0.5, rival.burst * 1.4)));
    this.foeJetLight.position.set(foe.position.x - Math.sin(foe.yaw) * 5, foe.position.y + 8, foe.position.z - Math.cos(foe.yaw) * 5);
    this.foeJetLight.intensity = ((rival.shown ? light.idle : 0) + heat * light.full) * (0.9 + Math.sin(this.now * 63) * 0.1);
  }

  /** 땅에 닿은 채 미끄러지는 발이 불꽃과 먼지를 낸다. */
  private scrape(actor: Actor, heavy: boolean, dt: number): void {
    const who = actor === this.hero ? 'hero' : 'foe';
    for (const side of SIDES) {
      const foot = actor.rig.joint(`foot${side}`).p;
      const [x, z] = actor.toWorld(foot.x, foot.z);
      const at = this.under(new Vector3(x, actor.position.y, z));
      const key = `${who}${side satisfies Side}`;
      const last = this.feet.get(key);
      this.feet.set(key, at);
      if (!last || foot.y > 1.5 || !this.low(actor.position, 0.5)) continue;
      const move = at.clone().sub(last);
      const speed = move.length() / dt;
      if (speed < 10 || speed > 200) continue;
      const k = clamp((speed - 8) / 30, 0, 1);
      const dir = move.normalize();
      this.sparks.burst({ at, dir: dir.clone().addScaledVector(UP, 0.45), spread: 0.55, count: Math.round((heavy ? 16 : 10) * k * clamp(dt * 60, 0.3, 1.5)), speed: [speed * 0.3, speed * 1.1], life: [0.2, 0.75], size: [0.03, heavy ? 0.1 : 0.075], color: HOT });
      if (Math.random() < 0.5 * k) this.clouds.puff({ kind: 'dust', at: at.clone().setY(at.y + 0.5), velocity: [dir.x * speed * 0.25, 2.4, dir.z * speed * 0.25], life: 0.8 + Math.random() * 0.5, size: [0.8, heavy ? 4.6 : 3.2], color: DUST, alpha: 0.34 });
    }
  }

  /** real은 실제로 흐른 시간. 멈춘 동안에도 불꽃은 아주 천천히 흐른다. */
  frame(real: number, stepped: number, battle: Battle): void {
    if (stepped === 0) {
      this.now += real * 0.12;
      this.rival.debris.update(real * 0.12);
      this.squad.debris.update(real * 0.12);
    }
    this.squad.update(stepped, battle.troops.list);
    this.sights.update(battle.troops.list.flatMap((t) => this.sight(t) ?? []));
    this.view.town.update(stepped);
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
    for (const [actor, heavy] of [[this.hero, false], [this.foe, look.weight.step > 1]] as const) if (stepped > 0) this.scrape(actor, heavy, stepped);

    // 분사하며 미끄러지면 물보라가 인다
    const speed = Math.hypot(this.hero.velocity.x, this.hero.velocity.z);
    if (stepped > 0 && boost > 0.5 && speed > 24 && this.low(this.hero.position, 4)) {
      const soil = this.floor(this.hero.position);
      const back = this.hero.velocity.clone().multiplyScalar(-1 / speed);
      this.sparks.burst({ at: this.hero.position.clone().addScaledVector(back, 2).setY(soil + 0.3), dir: back.clone().addScaledVector(UP, 0.7), spread: 0.8, count: 10, speed: [8, 26], life: [0.3, 0.8], size: [0.04, 0.1], color: WATER, gravity: 30 });
      if (Math.random() < 0.5) this.clouds.puff({ kind: 'dust', at: this.hero.position.clone().addScaledVector(back, 3).setY(soil + 0.8), velocity: [back.x * 6, 2, back.z * 6], life: 0.9, size: [1, 4], color: DUST, alpha: 0.35 });
    }
    if (stepped > 0) {
      this.downwash(battle);
      this.smolder(stepped);
    }
    // 배기와 상처에서 새는 연기
    this.exhaust -= stepped;
    if (this.exhaust <= 0 && rival.shown) {
      this.exhaust = 0.13;
      const hurt = 1 - battle.foe.hp / battle.foe.max;
      for (const [bone, x, y, z] of look.vents.at) {
        const vent = foeBody.bones[bone];
        const at = vent.localToWorld(new Vector3(x, y, z));
        this.clouds.puff({ kind: 'dust', at, velocity: [(Math.random() - 0.5) * 2, 6, (Math.random() - 0.5) * 2 - 1], life: 1.6, size: [0.6, 3], color: SOOT, alpha: look.vents.alpha + hurt * 0.35 });
        if (!vent.visible) this.sparks.burst({ at, dir: UP, spread: 1, count: 5, speed: [4, 18], life: [0.2, 0.8], size: [0.02, 0.05], color: HOT });
      }
      if (look.embers) this.sparks.burst({ at: this.foe.heart(new Vector3()).add(jitter(1.4)), dir: UP, spread: 1.5, count: battle.foe.raged ? 9 : 3, speed: [1, 7], life: [0.6, 1.7], size: [0.03, 0.08], color: look.embers, gravity: -3, drag: 1 });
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
    const hero = this.heroArmor.uniforms;
    hero.uTime.value = this.now;
    hero.uGlow.value = 1 + charge * 1.7 + this.swing * 0.8 + (battle.hero.ready ? Math.sin(this.now * 40) * 0.25 : 0);
    hero.uHit.value *= Math.exp(-7 * real);
    const foe = rival.armor.uniforms;
    foe.uTime.value = this.now;
    this.raidArmor.uniforms.uTime.value = this.now;
    foe.uHit.value *= Math.exp(-9 * real);
    const { mode, raged } = battle.foe;
    foe.uGlow.value = mode === 'fall' ? 1.6 + Math.sin(this.now * 60) * 1.2 : (mode === 'attack' ? 1.9 : 1) + (raged ? 0.7 + Math.sin(this.now * 9) * 0.3 : 0);
    // 빠르게 움직이는 동안 지나온 자리에 잔상이 남는다
    if (rival.ghosts) {
      if (rival.shown && (mode === 'slip' || mode === 'attack' || raged) && Math.hypot(this.foe.velocity.x, this.foe.velocity.z) > 26) rival.ghosts.trace(this.now, this.foe.position);
      rival.ghosts.update(this.now);
    }
    const chest = foeBody.bones.chest.matrixWorld;
    this.cuts.forEach((c, i) => {
      if (!c) return;
      c.heat = Math.max(0.02, c.heat - stepped * (c.heat > 0.6 ? 0.9 : 0.22));
      const at = c.at.clone().applyMatrix4(chest);
      const n = c.normal.clone().transformDirection(chest);
      foe.uCutAt.value[i]!.set(at.x, at.y, at.z, c.length);
      foe.uCutPlane.value[i]!.set(n.x, n.y, n.z, c.heat);
    });
    this.light *= Math.exp(-8.5 * real);
    this.hitLight.intensity = this.light * 1500;
    this.hero.weaponPoint(8, this.bladeLight.position);
    this.bladeLight.intensity = 60 + charge * 420 + this.swing * 520;

    this.sparks.update(this.now);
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
    const quiet = Math.max(this.cool, this.hush > 0 ? 0.75 : 0);
    fx.desaturate += (quiet * 0.6 - fx.desaturate) * follow(14, real);
    fx.tint.set(1 - quiet * 0.2, 1, 1 + quiet * 0.22);
    fx.exposure = 1.12;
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
    this.sound()?.drive(boost, charge);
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

  /** 낮게 떠서 뿜으면 땅의 물과 먼지가 둥글게 밀려난다. */
  private downwash(battle: Battle): void {
    for (const actor of [this.hero, this.foe]) {
      const y = actor.position.y - this.floor(actor.position);
      if (!actor.flying || y < 0.5 || y > 15 || actor.velocity.y < -4 || (actor === this.foe && !battle.foeAlive)) continue;
      const k = 1 - y / 16;
      const at = this.under(actor.position);
      if (Math.random() < 0.6 * k) this.dust(at, 2, 3.6 * k + 1, 0.3 * k);
      if (Math.random() < 0.5) this.splash(at, Math.round(16 * k), 18);
    }
  }
}

/** 상대가 쏜 것이 어느 무기에서 나갔나. */
const MOUNTED: Readonly<Partial<Record<RoundKind, Mount>>> = { slug: 'gun', bolt: 'gun', missile: 'pod', shell: 'cannon' };

const scaled = (c: readonly [number, number, number], k: number): [number, number, number] => [c[0] * k, c[1] * k, c[2] * k];

function jitter(r: number): Vector3 {
  return new Vector3((Math.random() - 0.5) * 2 * r, (Math.random() - 0.5) * 2 * r, (Math.random() - 0.5) * 2 * r);
}
