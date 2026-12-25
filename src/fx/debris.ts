import { Color, type InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, Vector3, type Material } from 'three';
import { weld } from '../geo/carve';
import { Sink, type Paint } from '../geo/solid';
import { herd } from '../gfx/herd';

const COUNT = 180;
/** 조각의 생김새 수. 저마다 COUNT의 3분의 1을 맡는다. */
const KINDS = 3;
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

/** 뜯긴 겉판, 부러진 관, 이가 남은 톱니의 토막. 셋 다 크기는 1m쯤이다. */
function shards(paints: readonly Paint[]): Sink[] {
  const [skin, bone] = [paints[0]!, paints[1] ?? paints[0]!];
  const arc = (r: number, from: number, to: number, n: number, warp: (k: number) => number = () => 0): [number, number][] =>
    Array.from({ length: n + 1 }, (_, k) => {
      const a = from + ((to - from) * k) / n;
      return [Math.sin(a) * (r + warp(k)), Math.cos(a) * (r + warp(k)) - 0.62];
    });
  const plate = new Sink();
  plate.extrude({ outline: [...arc(0.8, -0.78, 0.7, 7), ...arc(0.72, 0.58, -0.9, 7)], thick: (x) => 0.62 + 0.24 * Math.sin(x * 9), bevel: 0.02, paint: skin, edgePaint: bone });
  plate.box({ size: [0.5, 0.07, 0.1], at: [0.02, 0.06, 0.1], bevel: 0.02, paint: bone });
  const pipe = new Sink();
  pipe.lathe({ profile: [[0.11, -0.52], [0.16, -0.52], [0.16, 0.3], [0.25, 0.3], [0.25, 0.42], [0.11, 0.42], [0.11, -0.52]], seg: 9, rot: [0, 0, 78], paint: bone });
  pipe.box({ size: [0.2, 0.34, 0.05], at: [0.5, 0.16, 0.12], rot: [18, 30, 24], bevel: 0.01, paint: skin });
  const cog = new Sink();
  cog.extrude({ outline: [...arc(0.84, -0.66, 0.62, 12, (k) => (k % 3 === 1 ? 0.14 : 0)), ...arc(0.5, 0.5, -0.56, 6)], thick: 0.2, bevel: 0.025, paint: skin, edgePaint: bone });
  return [plate, pipe, cog];
}

/** 떨어져 나간 쇳조각과 통째로 뜯긴 장갑판. */
export class Debris {
  /** 생김새마다 한 벌씩. 날아다니는 것이 없으면 그리지 않는다. */
  readonly mesh = new Object3D();
  private readonly kinds: readonly InstancedMesh[];
  readonly wrecks: Wreck[] = [];
  /** 큰 조각이 땅을 때렸을 때. */
  onImpact: (at: Vector3, speed: number, radius: number) => void = () => {};
  /** 그 자리에서 딛고 설 수 있는 높이. 건물 위에서 부서진 것은 지붕에 떨어진다. */
  floor: (at: Vector3) => number = () => 0;
  private readonly pieces: Piece[] = [];
  private head = 0;

  /** material은 떨어져 나간 조각의 겉이다. 뜯긴 부위도 떨어지는 순간부터 이것을 입는다. */
  constructor(private readonly scene: Object3D, private readonly material: Material, paints: readonly Paint[]) {
    this.kinds = shards(paints).map((s) => {
      const mesh = herd(weld(s.toGeometry()), material, COUNT / KINDS);
      mesh.castShadow = true;
      // 색을 쓰는 것과 같은 셰이더로 그리게 흰 빛깔을 입힌다. 곱해도 색은 그대로다
      mesh.setColorAt(0, new Color(1, 1, 1));
      this.mesh.add(mesh);
      return mesh;
    });
    for (let i = 0; i < COUNT; i++) this.pieces.push({ p: new Vector3(), v: new Vector3(), q: new Quaternion(), spin: new Vector3(), size: 0, life: 0, rest: true });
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

  /** 부위와 같은 것을 하나 만들어 날린다. 원래의 것은 그대로 둔다. material은 겉이 달라질 때만 준다. */
  toss(part: Mesh, v: Vector3, spin: Vector3, burn = 0, material = this.material): void {
    part.updateWorldMatrix(true, false);
    if (!part.geometry.boundingSphere) part.geometry.computeBoundingSphere();
    const sphere = part.geometry.boundingSphere!;
    const object = new Object3D();
    const copy = new Mesh(part.geometry, material);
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
    for (const mesh of this.kinds) mesh.count = 0;
    this.pieces.forEach((c, i) => {
      if (c.life <= 0) return;
      c.life -= dt;
      if (c.life <= 0) return;
      if (!c.rest) {
        const floor = this.floor(c.p) + c.size * 0.18;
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
      const mesh = this.kinds[i % KINDS]!;
      mesh.setMatrixAt(mesh.count++, m.compose(c.p, c.q, scale.setScalar(c.size * Math.min(1, c.life))));
    });
    for (const mesh of this.kinds) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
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
