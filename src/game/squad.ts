// 잡졸을 그린다. 몸은 규칙의 자리를 따라가고, 다리는 발을 땅에 붙인 채 몸이 멀어지면 옮긴다.
import { Color, type InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry, type Material, type Object3D } from 'three';
import { quarried } from '../gfx/quarry';
import { herd } from '../gfx/herd';
import { clamp, follow, smooth, Spring } from '../core/math';
import { Debris } from '../fx/debris';
import { GUARD } from '../mech/paints';
import { BASTION_LEG, cutLimbs, LIMBS, WALKER_LEG, type LegSpec, type Limb } from '../mech/troopers';
import { ARRIVE, type Troop, type TroopKind } from './troops';

/** 부위마다 한꺼번에 그릴 수 있는 수. 구역에 나오는 부대보다 넉넉하다. */
const MOST: Readonly<Record<Limb, number>> = {
  drone: 16, walkerBody: 10, walkerGuns: 10, walkerThigh: 20, walkerShin: 20, walkerFoot: 20, turretBase: 6, turretHead: 6, turretGun: 6,
  bastionHull: 2, bastionGuns: 2, bastionThigh: 8, bastionShin: 8, bastionFoot: 8,
};
/** 남겨 둘 잔해의 수. */
const REMAINS = 26;

/** 걷는 법. stride만큼 멀어지면 time초에 걸쳐 lift만큼 들어 옮긴다. */
interface Gait {
  leg: LegSpec;
  /** 다리마다 좌우와 앞뒤를 뒤집는 배수. */
  sides: readonly (readonly [number, number])[];
  /** 함께 드는 다리끼리 묶는다. 한 묶음이 떠 있는 동안 다른 묶음은 딛고 있다. */
  group: readonly number[];
  stride: number;
  time: number;
  lift: number;
  /** 두 발로 걷는 것이 두 발 사이에 두는 폭. 옆으로 걸을 때 발이 겹치지 않는다. */
  apart?: number;
  /** 무릎이 꺾이는 쪽. 몸의 앞을 +z로 한다. */
  pole: (x: number, z: number) => Vector3;
}
const GAITS: Readonly<Partial<Record<TroopKind, Gait>>> = {
  walker: { leg: WALKER_LEG, sides: [[1, 1], [-1, 1]], group: [0, 1], stride: 1.5, time: 0.3, lift: 1.3, apart: 2.7, pole: () => new Vector3(0, 0.1, -1) },
  bastion: { leg: BASTION_LEG, sides: [[1, 1], [-1, 1], [1, -1], [-1, -1]], group: [0, 1, 1, 0], stride: 2.6, time: 0.42, lift: 2.4, pole: (x, z) => new Vector3(x * 0.7, 1, z * 0.6) },
};

/** 한 칼에 맞고 받는 기우는 빠르기(rad/s). 가벼운 것은 크게 젖혀지고 방벽은 조금만 밀린다. */
const REEL: Readonly<Record<TroopKind, number>> = { drone: 9, walker: 6, turret: 2.6, bastion: 1.7 };
/** 맞은 자리에서 이만큼 안에 있는 것이 맞은 것이다(m). */
const TOUCH = 14;

/** 디딜 자리가 딛고 있는 발과 겹치면 제 쪽으로 비킨다. */
function spread(to: Vector3, other: Vector3, yaw: number, side: number, wide: number): void {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const short = wide - ((to.x - other.x) * cy - (to.z - other.z) * sy) * side;
  if (short <= 0) return;
  to.x += short * side * cy;
  to.z -= short * side * sy;
}

interface Foot {
  /** 지금 자리와, 옮기는 발이 떠난 자리와 닿을 자리. */
  at: Vector3;
  from: Vector3;
  to: Vector3;
  /** 옮긴 정도(0~1). 1이면 땅을 딛고 있다. */
  t: number;
}
/** 한 대의 움직임에서 규칙이 모르는 부분. */
interface Life {
  feet: Foot[];
  /** 디딜 때마다 몸이 내려앉았다 돌아온다. */
  dip: Spring;
  /** 포가 되밀린 정도(0~1). */
  kick: number;
  fired: number;
  /** 굳어서 주저앉은 정도(0~1). */
  sag: number;
  /** 구르려고 앞발을 든 정도(0~1). */
  rear: number;
  landed: boolean;
  /** 드론이 기운 각도. */
  lean: [number, number];
  /** 맞아서 앞뒤와 옆으로 기운 각도. 싸움이 멈춘 동안에도 젖혀진다. */
  pitch: Spring;
  roll: Spring;
  /** 마지막으로 그린 부위들. 부서질 때 이 자리에서 조각을 뗀다. */
  drawn: { limb: Limb; m: Matrix4 }[];
}

const Y = new Vector3(0, 1, 0);
const v = (): Vector3 => new Vector3();

/** 엉덩이와 발목 사이에서 무릎이 놓이는 자리. 닿지 않으면 end를 닿는 데까지 당긴다. */
function knee(hip: Vector3, end: Vector3, thigh: number, shin: number, pole: Vector3): Vector3 {
  const d = end.clone().sub(hip);
  const len = clamp(d.length(), Math.abs(thigh - shin) + 0.01, (thigh + shin) * 0.999);
  d.normalize();
  end.copy(hip).addScaledVector(d, len);
  const along = (thigh * thigh - shin * shin + len * len) / (2 * len);
  const off = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return hip.clone().addScaledVector(d, along).addScaledVector(off, Math.sqrt(Math.max(thigh * thigh - along * along, 0)));
}
/** a에서 b로 뻗은 부위의 자리. front가 부위의 앞이다. */
function limb(a: Vector3, b: Vector3, front: Vector3): Matrix4 {
  const y = a.clone().sub(b).normalize();
  const x = v().crossVectors(y, front).normalize();
  return new Matrix4().makeBasis(x, y, v().crossVectors(x, y)).setPosition(a);
}
/** 자리 at에서 yaw로 돈 다음, 높이 mid를 가운데로 앞뒤(pitch)와 옆(roll)으로 기운 몸. */
function stand(at: Vector3, yaw: number, mid = 0, pitch = 0, roll = 0): Matrix4 {
  return new Matrix4().makeRotationY(yaw).setPosition(at)
    .multiply(new Matrix4().makeTranslation(0, mid, 0))
    .multiply(new Matrix4().makeRotationX(pitch))
    .multiply(new Matrix4().makeRotationZ(roll))
    .multiply(new Matrix4().makeTranslation(0, -mid, 0));
}

/** 전장의 잡졸 전부의 그림. */
export class Squad {
  readonly debris: Debris;
  /** 발이 땅을 디뎠다. weight는 보행기를 1로 한 무게다. */
  onStep: (at: Vector3, weight: number) => void = () => {};
  /** 하늘에서 내려와 땅을 때렸다. */
  onLand: (at: Vector3, kind: TroopKind) => void = () => {};
  private readonly geometry: Readonly<Record<Limb, BufferGeometry>>;
  private readonly meshes: Readonly<Record<Limb, InstancedMesh>>;
  private readonly lives = new Map<number, Life>();
  /** 마지막으로 그린 부대. */
  private list: readonly Troop[] = [];
  private readonly tint = new Color();

  /** material은 살아 있는 몸, scrap은 부서져 흩어진 조각의 겉이다. */
  constructor(scene: Object3D, private readonly armor: { material: Material; scrap: Material }) {
    const { material, scrap } = armor;
    this.geometry = quarried('limbs') ?? cutLimbs();
    this.meshes = Object.fromEntries(LIMBS.map((l) => {
      const mesh = herd(this.geometry[l], material, MOST[l]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.setColorAt(0, this.tint.setScalar(1));
      mesh.count = 0;
      mesh.visible = false;
      scene.add(mesh);
      return [l, mesh];
    })) as unknown as Record<Limb, InstancedMesh>;
    this.debris = new Debris(scene, scrap, [GUARD.shell, GUARD.under]);
  }

  clear(): void {
    this.lives.clear();
    this.debris.clear();
    for (const mesh of Object.values(this.meshes)) {
      mesh.count = 0;
      mesh.visible = false;
    }
  }

  /** 첫 부대가 나타날 때 멈칫하지 않게, 하나씩 켜 둔다. */
  warm(on: boolean): void {
    for (const mesh of Object.values(this.meshes)) {
      mesh.visible = on;
      mesh.count = on ? 1 : 0;
      mesh.setMatrixAt(0, new Matrix4().makeScale(0, 0, 0));
    }
  }

  /** 부서진 한 대를 조각내 날린다. 떨어져 나간 것들을 돌려준다. */
  scrap(id: number, kind: TroopKind, dir: Vector3): void {
    const life = this.lives.get(id);
    if (!life) return;
    this.lives.delete(id);
    const { debris } = this;
    const heavy = kind === 'bastion';
    const middle = v();
    for (const { m } of life.drawn) middle.add(v().setFromMatrixPosition(m));
    middle.divideScalar(Math.max(life.drawn.length, 1));
    for (const { limb: l, m } of life.drawn) {
      const part = new Mesh(this.geometry[l], this.armor.scrap);
      part.matrixAutoUpdate = false;
      part.matrix.copy(m);
      const away = v().setFromMatrixPosition(m).sub(middle).setY(0).normalize();
      const r = Math.random;
      const push = kind === 'drone' ? v().copy(dir).multiplyScalar(9 + r() * 6).addScaledVector(Y, 3 + r() * 5) : v().copy(dir).multiplyScalar(5 + r() * 6).addScaledVector(away, 7 + r() * 8).addScaledVector(Y, (heavy ? 9 : 8) + r() * 10);
      const spin = kind === 'drone' ? 7 : heavy ? 2.6 : 5;
      debris.detach(part, push, v().set((r() - 0.5) * 2 * spin, (r() - 0.5) * 2 * spin, (r() - 0.5) * 2 * spin), 2.5 + r() * (heavy ? 7 : 4));
    }
    debris.trim(REMAINS);
  }

  /** 다리로 걷는 것의 몸통이 지금 놓인 자리. */
  hull(id: number): Matrix4 | null {
    return this.lives.get(id)?.drawn[0]?.m ?? null;
  }

  /** at을 맞은 것이 dir 쪽으로 젖혀진다. power는 한 칼을 1로 한 세기다. */
  jar(at: Vector3, dir: Vector3, power: number): void {
    let near: Troop | null = null;
    let least = TOUCH;
    const core = v();
    for (const t of this.list) {
      const d = t.core(core).distanceTo(at);
      if (t.gone || d >= least || !this.lives.has(t.id)) continue;
      least = d;
      near = t;
    }
    if (!near) return;
    const life = this.lives.get(near.id)!;
    const [c, s] = [Math.cos(near.yaw), Math.sin(near.yaw)];
    const kick = REEL[near.kind] * clamp(power, 0.4, 2);
    life.pitch.kick((dir.x * s + dir.z * c) * kick);
    life.roll.kick(-(dir.x * c - dir.z * s) * kick);
  }

  /** dt는 게임이 흐른 시간. 멈춰 있을 때는 0이고, 그래도 자리는 다시 그린다. real은 실제로 흐른 시간이다. */
  update(dt: number, list: readonly Troop[], real = dt): void {
    this.list = list;
    for (const mesh of Object.values(this.meshes)) mesh.count = 0;
    for (const t of list) {
      if (t.gone) continue;
      let life = this.lives.get(t.id);
      if (!life) this.lives.set(t.id, (life = this.born(t)));
      life.drawn.length = 0;
      this.settle(t, life, dt);
      life.pitch.step(0, real);
      life.roll.step(0, real);
      this.tint.setRGB(1 + t.heat * 3, 1 + t.heat * 1.9, 1 + t.heat * 1.2);
      if (t.kind === 'drone') this.drone(t, life, dt);
      else if (t.kind === 'turret') this.turret(t, life);
      else this.legged(t, life, dt, GAITS[t.kind]!);
    }
    for (const mesh of Object.values(this.meshes)) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
  }

  private born(t: Troop): Life {
    const gait = GAITS[t.kind];
    const feet = (gait?.sides ?? []).map(([sx, sz]): Foot => {
      const at = this.home(t, gait!, sx, sz);
      return { at, from: at.clone(), to: at.clone(), t: 1 };
    });
    return { feet, dip: new Spring(t.kind === 'bastion' ? 70 : 130, t.kind === 'bastion' ? 9 : 13), kick: 0, fired: t.fired, sag: 0, rear: 0, landed: t.mode !== 'arrive', lean: [0, 0], pitch: new Spring(120, 10), roll: new Spring(120, 10), drawn: [] };
  }

  /** 발을 디딜 자리. 몸이 가는 쪽으로 앞서 딛는다. */
  private home(t: Troop, { leg, time, stride }: Gait, sx: number, sz: number): Vector3 {
    const [cy, sy] = [Math.cos(t.yaw), Math.sin(t.yaw)];
    const [x, z] = [leg.foot[0] * sx, leg.foot[2] * sz];
    const lead = clamp(time * 1.1, 0, stride / Math.max(Math.hypot(t.v.x, t.v.z), 0.1));
    return new Vector3(t.at.x + x * cy + z * sy + t.v.x * lead, t.at.y, t.at.z - x * sy + z * cy + t.v.z * lead);
  }

  private settle(t: Troop, life: Life, dt: number): void {
    if (t.fired > life.fired) life.kick = 1;
    life.fired = t.fired;
    life.kick *= Math.exp(-9 * dt);
    life.sag += ((t.slack ? 1 : 0) - life.sag) * follow(t.slack ? 7 : 2.5, dt);
    const stomp = t.spec.stomp;
    const rear = t.mode === 'stomp' && stomp ? smooth(t.t / (stomp.tell * 0.85)) : 0;
    // 드는 것은 천천히, 내리찍는 것은 한순간이다
    life.rear += (rear - life.rear) * follow(rear > life.rear ? 20 : 34, dt);
    // 화면이 느리면 내려오던 것이 다음 장에는 이미 움직이고 있을 수 있다. 그때도 내려선 것이다
    if (!life.landed && (t.mode !== 'arrive' || t.t >= ARRIVE * 0.98)) {
      life.landed = true;
      if (t.kind !== 'drone' && t.kind !== 'turret') life.dip.kick(t.kind === 'bastion' ? -17 : -14);
      this.onLand(t.at.clone(), t.kind);
    }
  }

  /** 나타나는 동안 제자리에서 벗어난 높이. 포대는 옥상에서 솟고, 나머지는 하늘에서 내려온다. */
  private entry(t: Troop): number {
    if (t.mode !== 'arrive') return 0;
    const k = 1 - clamp(t.t / ARRIVE, 0, 1);
    return t.kind === 'turret' ? -9 * k * k : t.kind === 'drone' ? 46 * k * k : 88 * k;
  }

  private draw(life: Life, l: Limb, m: Matrix4): void {
    const mesh = this.meshes[l];
    if (mesh.count >= MOST[l]) return;
    mesh.setMatrixAt(mesh.count, m);
    mesh.setColorAt(mesh.count, this.tint);
    mesh.count++;
    life.drawn.push({ limb: l, m });
  }

  private drone(t: Troop, life: Life, dt: number): void {
    // 가는 쪽으로 몸을 기울인다
    const ahead = t.v.x * Math.sin(t.yaw) + t.v.z * Math.cos(t.yaw);
    const across = t.v.x * Math.cos(t.yaw) - t.v.z * Math.sin(t.yaw);
    const k = follow(6, dt);
    life.lean[0] += (ahead * 0.014 - t.pitch * 0.5 - life.lean[0]) * k;
    life.lean[1] += (-across * 0.021 - life.lean[1]) * k;
    const at = t.at.clone().addScaledVector(Y, this.entry(t) + Math.sin(t.t * 2.6 + t.phase) * 0.14);
    this.draw(life, 'drone', stand(at, t.yaw, 0, life.lean[0] - life.kick * 0.05 + life.pitch.value, life.lean[1] + life.roll.value));
  }

  private turret(t: Troop, life: Life): void {
    const at = t.at.clone().addScaledVector(Y, this.entry(t));
    this.draw(life, 'turretBase', stand(at, t.phase));
    const head = stand(at, t.yaw, 0, life.pitch.value, life.roll.value);
    this.draw(life, 'turretHead', head);
    this.draw(life, 'turretGun', this.gun(head, t, life.kick * 1.5));
  }

  /** 몸에 얹혀 위아래로 드는 포. */
  private gun(body: Matrix4, t: Troop, back: number): Matrix4 {
    return body.clone().multiply(new Matrix4().makeTranslation(0, t.heart, 0)).multiply(new Matrix4().makeRotationX(-t.pitch)).multiply(new Matrix4().makeTranslation(0, 0, -back));
  }

  private legged(t: Troop, life: Life, dt: number, gait: Gait): void {
    const big = t.kind === 'bastion';
    const { leg, sides } = gait;
    const drop = this.entry(t);
    if (dt > 0 && drop === 0) this.walk(t, life, dt, gait);
    const feet = life.feet.map((f, i) => {
      const p = f.at.clone();
      p.y += drop;
      // 구르기 전에 앞발 둘을 든다
      if (life.rear > 0 && sides[i]![1] > 0) p.addScaledVector(Y, 5.4 * life.rear);
      return p;
    });
    const dip = life.dip.step(0, dt);
    // 딛고 있는 발 쪽으로 무게가 실린다
    let sway = 0;
    if (!big) life.feet.forEach((f, i) => { if (f.t < 1) sway -= Math.sin(f.t * Math.PI) * sides[i]![0]; });
    const at = t.at.clone().addScaledVector(Y, drop + clamp(dip, -1.6, 1.2) - life.sag * (big ? 1.7 : 1) + life.rear * 1.3);
    const speed = (t.v.x * Math.sin(t.yaw) + t.v.z * Math.cos(t.yaw)) / 10;
    const body = stand(at, t.yaw, t.heart * 0.6, (big ? 0.02 : 0.07) * speed - life.rear * 0.15 - life.kick * (big && t.arm === 2 ? 0.05 : 0.02) + life.sag * (big ? -0.2 : 0.07) + life.pitch.value, sway * 0.05 + life.sag * 0.1 + life.roll.value);
    this.draw(life, big ? 'bastionHull' : 'walkerBody', big ? body : body.clone().multiply(new Matrix4().makeTranslation(0, t.heart, 0)));
    const heavy = (big && t.arm === 2) || (!big && t.arm === 1);
    this.draw(life, big ? 'bastionGuns' : 'walkerGuns', this.gun(body, t, life.kick * (heavy ? (big ? 1.3 : 0.5) : 0.12)));
    const turn = new Quaternion().setFromAxisAngle(Y, t.yaw);
    const right = new Vector3(1, 0, 0).applyQuaternion(turn);
    feet.forEach((foot, i) => {
      const [sx, sz] = sides[i]!;
      const hip = new Vector3(leg.hip[0] * sx, leg.hip[1], leg.hip[2] * sz).applyMatrix4(body);
      const ankle = foot.clone().addScaledVector(Y, leg.ankle);
      const pole = gait.pole(sx, sz).applyQuaternion(turn);
      const joint = knee(hip, ankle, leg.thigh, leg.shin, pole);
      // 두 부위는 무릎의 축 하나를 함께 쓴다. 방벽의 축은 접힌 다리가 놓인 면에 곧게 서고, 보행기의 축은 늘 몸의 오른쪽이라 허벅지가 수평을 넘어 들려도 뒤집히지 않는다
      const axis = big ? v().crossVectors(joint.clone().sub(hip), ankle.clone().sub(joint)) : right;
      const front = (a: Vector3, b: Vector3): Vector3 => v().crossVectors(axis, a.clone().sub(b));
      this.draw(life, big ? 'bastionThigh' : 'walkerThigh', limb(hip, joint, front(hip, joint)));
      this.draw(life, big ? 'bastionShin' : 'walkerShin', limb(joint, ankle, front(joint, ankle)));
      const lifted = life.feet[i]!.t < 1 ? Math.sin(life.feet[i]!.t * Math.PI) * 0.3 : 0;
      this.draw(life, big ? 'bastionFoot' : 'walkerFoot', new Matrix4().makeRotationY(t.yaw).setPosition(ankle).multiply(new Matrix4().makeRotationX(lifted)));
    });
  }

  private walk(t: Troop, life: Life, dt: number, gait: Gait): void {
    const { sides, group, stride, time, lift } = gait;
    const { feet } = life;
    const up = feet.findIndex((f) => f.t < 1);
    const team = up < 0 ? -1 : group[up]!;
    // 가장 멀어진 발부터 든다
    let far = up < 0 ? stride : Infinity;
    let lead = -1;
    const homes = feet.map((f, i) => {
      const [sx, sz] = sides[i]!;
      const home = this.home(t, gait, sx, sz);
      const away = Math.hypot(home.x - f.at.x, home.z - f.at.z);
      // 떠밀려 다리가 찢어질 만큼 벌어지면 차례를 기다리지 않는다
      if (f.t >= 1 && (away > far || away > stride * 3.2)) {
        far = away;
        lead = i;
      }
      return home;
    });
    feet.forEach((f, i) => {
      if (f.t < 1) {
        f.t = Math.min(1, f.t + dt / time);
        f.to.copy(homes[i]!);
        if (gait.apart) spread(f.to, feet[1 - i]!.at, t.yaw, sides[i]![0], gait.apart);
        const k = smooth(f.t);
        f.at.lerpVectors(f.from, f.to, k).addScaledVector(Y, Math.sin(f.t * Math.PI) * lift);
        if (f.t < 1) return;
        f.at.copy(f.to);
        life.dip.kick(t.kind === 'bastion' ? -3.4 : -2.6);
        this.onStep(f.at.clone(), t.kind === 'bastion' ? 2.6 : 1);
        return;
      }
      if (lead < 0 || (group[i] !== group[lead] && i !== lead) || (team >= 0 && i !== lead)) return;
      f.from.copy(f.at);
      f.t = 0;
    });
  }
}
