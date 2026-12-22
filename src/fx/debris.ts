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
}

export interface Wreck {
  object: Object3D;
  v: Vector3;
  spin: Vector3;
  radius: number;
  life: number;
  smoke: number;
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
      this.pieces.push({ p: new Vector3(), v: new Vector3(), q: new Quaternion(), spin: new Vector3(), size: 0, life: 0 });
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
    }
  }

  /** 기체에 붙어 있던 부위를 그대로 떼어 날린다. */
  detach(part: Mesh, v: Vector3, spin: Vector3): void {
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
    this.wrecks.push({ object, v: v.clone(), spin: spin.clone(), radius: sphere.radius * 0.5, life: 60, smoke: 0, rest: false });
    part.visible = false;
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
      const floor = c.size * 0.18;
      if (c.p.y > floor + 0.01 || Math.abs(c.v.y) > 0.6) {
        c.v.y -= GRAVITY * dt;
        c.p.addScaledVector(c.v, dt);
        rotate(c.q, c.spin, dt);
        if (c.p.y < floor) {
          c.p.y = floor;
          c.v.y = Math.abs(c.v.y) * 0.34;
          c.v.x *= 0.62;
          c.v.z *= 0.62;
          c.spin.multiplyScalar(0.55);
        }
      }
      m.compose(c.p, c.q, scale.setScalar(c.size * Math.min(1, Math.max(c.life, 0))));
      this.mesh.setMatrixAt(i, m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    for (const w of this.wrecks) {
      if (w.rest) continue;
      w.v.y -= GRAVITY * dt;
      w.object.position.addScaledVector(w.v, dt);
      rotate(w.object.quaternion, w.spin, dt);
      if (w.object.position.y < w.radius) {
        const speed = -w.v.y;
        w.object.position.y = w.radius;
        if (speed > 3) this.onImpact(w.object.position, speed, w.radius);
        w.v.set(w.v.x * 0.55, speed * 0.24, w.v.z * 0.55);
        w.spin.multiplyScalar(0.42);
        if (speed < 1.6) w.rest = true;
      }
    }
  }
}
