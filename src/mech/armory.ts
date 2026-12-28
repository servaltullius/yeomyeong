// 무기를 뼈에 달고 움직인다. 모양은 계열마다 따로 깎는다. 여기서는 어느 덩어리가 어느 축에서 도는지만 정한다.
import { Mesh, Object3D, Quaternion, Vector3, type BufferGeometry, type Material } from 'three';
import { clamp, follow, smooth } from '../core/math';
import type { Mount } from '../game/events';
import { repaint, type Swap } from '../geo/repaint';
import { weld } from '../geo/carve';
import type { Sink, Vec3 } from '../geo/solid';
import { quarried } from '../gfx/quarry';
import { LINES, type Line } from '../parts/catalog';
import { AFTER_GUN_AXIS, AFTER_POD_HINGE, beam, chimes, lance } from './armsAfter';
import { blossom, DAWN_CANNON_FURL, DAWN_GUN_AXIS, DAWN_POD_HINGE, organ, rotary } from './armsDawn';
import { TUCK, type GunSet, type Shape } from './armsKit';
import { burster, BURSTER_AXIS, crucibles, mortar, MUTE_POD_HINGE, scatter, SCATTER_AXIS, siege } from './armsMute';
import { CANNON, GUN_MUZZLE, MUTE_CANNON, MUTE_GUN_MUZZLE, POD_TOP } from './mounts';
import { COATS, PROTO, SHROUD, type Coat } from './paints';
import type { Body, BoneName } from './skeleton';

/** 어깨 포를 접어 두는 방향. 거의 곧게 세우고 어깨 지붕의 경사를 따라 바깥으로 기울여, 머리 옆으로 하늘이 비치게 한다. 뒤로 눕히면 벌어지는 날개가 포열을 뚫는다. 접는 동안에는 포열도 TUCK만큼 들어간다. */
const STOWED = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(-0.29, 0.95, 0.06).normalize());
/** 뚜껑을 연 각도(라디안). */
const LID = -1.9;
const FORWARD = new Vector3(0, 0, 1);

interface Model {
  /** 뼈에 다는 덩어리. */
  root: Object3D;
  still: Mesh;
  /** 도는 축과 그 안의 덩어리들. */
  pivot: Object3D;
  frame: Mesh | null;
  slider: Mesh;
}

/** 무엇을 싣나. foe는 상대만 쓰는 무기다. */
export type Arms = 'mute' | 'after' | null;

const geometries = new Map<string, readonly BufferGeometry[]>();

/** 모양은 처음 쓸 때 한 번만 깎는다. */
function carve(key: string, make: () => readonly Sink[], ...paints: readonly (readonly Swap[])[]): readonly BufferGeometry[] {
  let made = geometries.get(key);
  if (!made) {
    made = make().map((s) => weld(paints.reduce((g, list) => repaint(g, list), s.toGeometry())));
    geometries.set(key, made);
  }
  return made;
}

const list = (s: Shape): readonly Sink[] => [s.still, s.moving];
const parts = (g: GunSet): readonly Sink[] => [g.pedestal, g.breech, g.barrel];
const onArm = (y: number): Vec3 => [GUN_MUZZLE[0], y, GUN_MUZZLE[2]];
const onPod = ([x, y, z]: Vec3): Vec3 => [POD_TOP[0] + x, POD_TOP[1] + y, POD_TOP[2] + z];

/** 무기 하나를 깎는 법과, 움직이는 덩어리의 축(뼈 기준). */
interface Make {
  carve: () => readonly Sink[];
  axis: Vec3;
  /** 접었을 때 포열을 축 쪽으로 오므리는 비율. 없으면 굵기가 그대로다. */
  furl?: number;
}

/** 여명이 싣는 무기. */
const STOCK: Readonly<Record<Line, Readonly<Record<Mount, Make>>>> = {
  dawn: {
    gun: { carve: () => list(rotary()), axis: onArm(DAWN_GUN_AXIS) },
    pod: { carve: () => list(organ()), axis: onPod(DAWN_POD_HINGE) },
    cannon: { carve: () => parts(blossom()), axis: CANNON.axis, furl: DAWN_CANNON_FURL },
  },
  mute: {
    gun: { carve: () => list(scatter()), axis: onArm(SCATTER_AXIS) },
    pod: { carve: () => list(crucibles()), axis: onPod(MUTE_POD_HINGE) },
    cannon: { carve: () => parts(siege()), axis: CANNON.axis },
  },
  after: {
    gun: { carve: () => list(beam()), axis: onArm(AFTER_GUN_AXIS) },
    pod: { carve: () => list(chimes()), axis: onPod(AFTER_POD_HINGE) },
    cannon: { carve: () => parts(lance()), axis: CANNON.axis },
  },
};

/** 여명이 싣는 무기의 모양. 받침, (포라면 포가,) 움직이는 덩어리의 차례다. */
export const armShapes = (mount: Mount, line: Line, coat: Coat = 'plain'): readonly BufferGeometry[] => carve(`${mount}-${line}${coat === 'plain' ? '' : `-${coat}`}`, STOCK[line][mount].carve, ...(coat === 'plain' ? [] : [COATS[coat]]));

/** 움직이는 덩어리가 도는 축. 뼈를 기준으로 잡는다. */
export const armAxis = (mount: Mount, line: Line): Vec3 => STOCK[line][mount].axis;

const own = (key: string, make: () => readonly Sink[], relic: boolean, ...paints: readonly (readonly Swap[])[]): readonly BufferGeometry[] => carve(relic ? `${key}-proto` : key, make, ...paints, ...(relic ? [PROTO] : []));
/** 상대가 처음부터 싣고 있는 무기. 없는 자리는 비어 있다. 무기를 실은 부품이 유물이면 무기에도 도장을 입힌다. */
const OWN: Readonly<Record<'mute' | 'after', Readonly<Partial<Record<Mount, (relic: boolean) => { shape: readonly BufferGeometry[]; axis: Vec3 }>>>>> = {
  mute: {
    gun: (relic) => ({ shape: own('foe-burster', () => list(burster()), relic), axis: [MUTE_GUN_MUZZLE[0], BURSTER_AXIS, MUTE_GUN_MUZZLE[2]] }),
    cannon: (relic) => ({ shape: own('foe-mortar', () => parts(mortar()), relic), axis: MUTE_CANNON.axis }),
  },
  after: {
    gun: (relic) => ({ shape: own('foe-beam', STOCK.after.gun.carve, relic, SHROUD), axis: STOCK.after.gun.axis }),
    pod: (relic) => ({ shape: own('foe-pod', STOCK.after.pod.carve, relic, SHROUD), axis: STOCK.after.pod.axis }),
  },
};
const MOUNTS = ['gun', 'pod', 'cannon'] as const satisfies readonly Mount[];

/** 유물을 뺀 모든 무기의 모양. 이름은 carve가 찾는 것과 같다. 통째로 건네질 것이라 여기에는 남기지 않는다. */
export function cutArms(): Record<string, readonly BufferGeometry[]> {
  for (const mount of MOUNTS) {
    for (const line of LINES) armShapes(mount, line);
    for (const foe of [OWN.mute, OWN.after]) foe[mount]?.(false);
  }
  const all = Object.fromEntries(geometries);
  geometries.clear();
  return all;
}

/** 기체 하나가 실은 무기 셋. 규칙이 쏘았다고 알리면 움직인다. */
export class Armory {
  readonly gun: Model;
  readonly pod: Model;
  readonly cannon: Model;
  private readonly recoil: Record<Mount, number> = { gun: 0, pod: 0, cannon: 0 };
  private spin = 0;
  private whirl = 0;
  private lid = 0;
  private podOpen = 0;
  private deploy = 0;
  private rotary = false;
  private furl = 1;
  private readonly aim = new Quaternion();
  private readonly want = new Quaternion();
  private readonly dir = new Vector3();

  constructor(private readonly body: Body, material: Material, private readonly arms: Arms = null) {
    const model = (bone: BoneName, mesh = false): Model => {
      const make = (): Mesh => {
        const m = new Mesh(undefined, material);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };
      const root = new Object3D();
      const still = make();
      const pivot = new Object3D();
      const slider = make();
      const frame = mesh ? make() : null;
      root.add(still, pivot);
      if (frame) pivot.add(frame);
      pivot.add(slider);
      body.bones[bone].add(root);
      return { root, still, pivot, frame, slider };
    };
    this.gun = model('foreL');
    this.pod = model('chest');
    this.cannon = model('chest', true);
    for (const [key, shape] of Object.entries(quarried('arms') ?? {})) geometries.set(key, shape);
    for (const mount of MOUNTS) this.restore(mount);
  }

  /** 처음부터 싣고 있던 무기로 되돌린다. */
  restore(mount: Mount, relic = false): void {
    if (!this.arms) return this.fit(mount, 'dawn', 'plain');
    const made = OWN[this.arms][mount]?.(relic);
    this[mount].root.visible = made !== undefined;
    if (made) this.fill(this[mount], made.shape, made.axis);
    if (mount === 'gun') this.rotary = false;
    if (mount === 'cannon') this.furl = 1;
  }

  /** 무기가 뜯겨 나갔다. */
  strip(mount: Mount): void {
    this[mount].root.visible = false;
  }

  private fill(m: Model, shape: readonly BufferGeometry[], axis: Vec3): void {
    m.still.geometry = shape[0]!;
    if (m.frame) m.frame.geometry = shape[1]!;
    m.slider.geometry = shape[m.frame ? 2 : 1]!;
    m.pivot.position.set(...axis);
  }

  /** 이 자리에 이 계열의 무기를 싣는다. */
  fit(mount: Mount, line: Line, coat: Coat): void {
    // 세 번째 거신이 여명의 부품을 달면 무기도 제 몸빛을 입는다
    const shape = this.arms === 'after' ? own(`foe-${line}-${mount}`, STOCK[line][mount].carve, coat === 'relic', SHROUD) : armShapes(mount, line, coat);
    this[mount].root.visible = true;
    this.fill(this[mount], shape, armAxis(mount, line));
    if (mount === 'cannon') this.furl = STOCK[line].cannon.furl ?? 1;
    if (mount !== 'gun') return;
    this.rotary = line === 'dawn';
    this.whirl = this.spin = 0;
  }

  get meshes(): Mesh[] {
    return MOUNTS.map((mount) => this[mount]).flatMap((m) => (m.root.visible ? [m.still, ...(m.frame ? [m.frame] : []), m.slider] : []));
  }

  reset(): void {
    this.recoil.gun = this.recoil.pod = this.recoil.cannon = 0;
    this.whirl = this.lid = this.podOpen = this.deploy = 0;
    this.aim.copy(STOWED);
    for (const { still, frame, slider } of [this.gun, this.pod, this.cannon]) for (const mesh of [still, frame, slider]) if (mesh) mesh.visible = true;
    this.update(0, null);
  }

  /** 쏘았다. */
  kick(mount: Mount): void {
    this.recoil[mount] = 1;
    if (mount === 'gun') this.whirl = 26;
    if (mount === 'pod') this.podOpen = 0.6;
  }

  /** aim은 어깨 포를 겨눌 세계의 방향. 없으면 접는다. */
  update(dt: number, aim: Vector3 | null): void {
    const { gun, pod, cannon, recoil } = this;
    recoil.gun *= Math.exp(-(this.rotary ? 26 : 11) * dt);
    recoil.cannon *= Math.exp(-5.5 * dt);
    this.whirl *= Math.exp(-2.6 * dt);
    this.spin = (this.spin + this.whirl * dt) % (Math.PI * 2);
    gun.pivot.rotation.y = this.rotary ? this.spin : 0;
    // 포열이 물러나고, 포 전체도 팔뚝을 따라 한 뼘 밀린다. 총구의 자리는 뼈로 재므로 겨눔은 흔들리지 않는다
    gun.slider.position.y = recoil.gun * (this.rotary ? 0.6 : 0.85);
    gun.root.position.y = recoil.gun * 0.35;

    this.podOpen -= dt;
    this.lid += ((this.podOpen > 0 ? 1 : 0) - this.lid) * follow(this.podOpen > 0 ? 40 : 6, dt);
    pod.pivot.rotation.x = this.lid * LID;

    this.deploy = clamp(this.deploy + (aim ? dt / 0.13 : -dt / 0.45), 0, 1);
    if (aim) {
      const chest = this.body.bones.chest.getWorldQuaternion(this.want).invert();
      this.dir.copy(aim).applyQuaternion(chest);
      this.want.setFromUnitVectors(FORWARD, this.dir.normalize());
      this.aim.slerp(this.want, follow(24, dt));
    } else this.aim.slerp(STOWED, follow(7, dt));
    cannon.pivot.quaternion.copy(this.aim);
    cannon.slider.position.z = -recoil.cannon * 1.25 - (1 - smooth(this.deploy)) * TUCK;
    // 입은 포구를 다 빠져나온 뒤에 벌어지고, 쏘면 움찔 오므라든다
    const open = 1 - (1 - this.furl) * Math.max(1 - smooth(this.deploy * 2 - 1), recoil.cannon * 0.4);
    cannon.slider.scale.set(open, open, 1);
  }
}
