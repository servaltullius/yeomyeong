import { InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, Vector3, type Material } from 'three';
import { Sink, type Paint } from '../geo/solid';

const COUNT = 180;
const GRAVITY = 26;

interface Piece {
  p: Vector3;
  v: Vector3;
  q: Quaternion;
  spin: Vector3;
  size: number;
  life: number;
  /** 바닥에 멈췄다. */
  rest: boolean;
}

export interface Wreck {
  object: Object3D;
  v: Vector3;
  spin: Vector3;
  radius: number;
  /** 불타며 연기를 내는 남은 시간. */
  burn: number;
  /** 바닥을 한 번이라도 때렸나. */
  bounced: boolean;
  rest: boolean;
}

const turn = new Quaternion();
const axis = new Vector3();

function rotate(q: Quaternion, spin: Vector3, dt: number): void {
  const w = spin.length();
  if (w < 1e-4) return;
  q.premultiply(turn.setFromAxisAngle(axis.copy(spin).divideScalar(w), w * dt));
}

/** 떨어져 나간 쇳조각과 통째로 뜯긴 장갑판. */
export class Debris {
  readonly mesh: InstancedMesh;
  readonly wrecks: Wreck[] = [];
  /** 큰 조각이 땅을 때렸을 때. */
  onImpact: (at: Vector3, speed: number, radius: number) => void = () => {};
  /** 그 자리에서 딛고 설 수 있는 높이. 건물 위에서 부서진 것은 지붕에 떨어진다. */
  floor: (at: Vector3) => number = () => 0;
  private readonly pieces: Piece[] = [];
  private head = 0;

  constructor(private readonly scene: Object3D, material: Material, paints: readonly Paint[]) {
    const s = new Sink();
    s.box({ size: [1, 0.3, 0.7], cut: [[1, 0, 1, 0.6], [-1, 0, 1, 0.8], [1, 1, 0, 0.8]], bevel: 0.05, paint: paints[0]! });
    s.box({ size: [0.5, 0.35, 0.4], at: [0.1, 0.2, 0], bevel: 0.04, paint: paints[1] ?? paints[0]! });
    this.mesh = new InstancedMesh(s.toGeometry(), material, COUNT);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    const zero = new Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < COUNT; i++) {
      this.pieces.push({ p: new Vector3(), v: new Vector3(), q: new Quaternion(), spin: new Vector3(), size: 0, life: 0, rest: true });
      this.mesh.setMatrixAt(i, zero);
    }
    scene.add(this.mesh);
  }

  scatter(at: Vector3, dir: Vector3, count: number, speed: number, size: readonly [number, number]): void {
    for (let i = 0; i < count; i++) {
      const c = this.pieces[this.head]!;
      this.head = (this.head + 1) % COUNT;
      c.p.copy(at).add(new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5));
      c.v.set(Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.5).multiplyScalar(1.3).add(dir).normalize().multiplyScalar(speed * (0.35 + Math.random() * 0.9));
      c.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(26);
      c.size = size[0] + (size[1] - size[0]) * Math.random() ** 2.5;
      c.life = 5 + Math.random() * 5;
      c.rest = false;
    }
  }

  /** 기체에 붙어 있던 부위를 그대로 떼어 날린다. burn은 불타는 시간이다. */
  detach(part: Mesh, v: Vector3, spin: Vector3, burn = 0): void {
    this.toss(part, v, spin, burn);
    part.visible = false;
  }

  /** 부위와 같은 것을 하나 만들어 날린다. 원래의 것은 그대로 둔다. */
  toss(part: Mesh, v: Vector3, spin: Vector3, burn = 0): void {
    part.updateWorldMatrix(true, false);
    if (!part.geometry.boundingSphere) part.geometry.computeBoundingSphere();
    const sphere = part.geometry.boundingSphere!;
    const object = new Object3D();
    const copy = new Mesh(part.geometry, part.material);
    copy.castShadow = true;
    copy.receiveShadow = true;
    copy.position.copy(sphere.center).negate();
    object.add(copy);
    part.matrixWorld.decompose(object.position, object.quaternion, object.scale);
    object.position.add(sphere.center.clone().applyQuaternion(object.quaternion));
    this.scene.add(object);
    this.wrecks.push({ object, v: v.clone(), spin: spin.clone(), radius: sphere.radius * 0.5, burn, bounced: false, rest: false });
  }

  /** 오래된 것부터 치워 most개만 남긴다. */
  trim(most: number): void {
    let over = this.wrecks.length - most;
    for (const w of this.wrecks.filter(() => over-- > 0)) {
      this.scene.remove(w.object);
      this.wrecks.splice(this.wrecks.indexOf(w), 1);
    }
  }

  clear(): void {
    for (const w of this.wrecks) this.scene.remove(w.object);
    this.wrecks.length = 0;
    for (const c of this.pieces) c.life = 0;
  }

  update(dt: number): void {
    const m = new Matrix4();
    const scale = new Vector3();
    this.pieces.forEach((c, i) => {
      if (c.life <= 0 && c.size === 0) return;
      c.life -= dt;
      if (c.life <= 0) c.size = 0;
      const floor = c.size > 0 && !c.rest ? this.floor(c.p) + c.size * 0.18 : 0;
      if (c.size > 0 && !c.rest) {
        c.v.y -= GRAVITY * dt;
        c.p.addScaledVector(c.v, dt);
        rotate(c.q, c.spin, dt);
        if (c.p.y < floor) {
          c.p.y = floor;
          c.v.y = Math.abs(c.v.y) * 0.34;
          c.v.x *= 0.62;
          c.v.z *= 0.62;
          c.spin.multiplyScalar(0.55);
          c.rest = c.v.y < 0.6;
        }
      }
      m.compose(c.p, c.q, scale.setScalar(c.size * Math.min(1, Math.max(c.life, 0))));
      this.mesh.setMatrixAt(i, m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    for (const w of this.wrecks) {
      w.burn = Math.max(0, w.burn - dt);
      if (w.rest) continue;
      w.v.y -= GRAVITY * dt;
      w.object.position.addScaledVector(w.v, dt);
      rotate(w.object.quaternion, w.spin, dt);
      const floor = this.floor(w.object.position) + w.radius;
      if (w.object.position.y < floor) {
        const speed = -w.v.y;
        w.object.position.y = floor;
        w.bounced = true;
        if (speed > 3) this.onImpact(w.object.position, speed, w.radius);
        w.v.set(w.v.x * 0.55, speed * 0.24, w.v.z * 0.55);
        w.spin.multiplyScalar(0.42);
        if (speed < 1.6) w.rest = true;
      }
    }
  }
}
