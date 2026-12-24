import { Color, type InstancedMesh, Matrix4, Object3D, Quaternion, Vector3, type Material } from 'three';
import { weld } from '../geo/carve';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { herd } from '../gfx/herd';
import type { Rig } from './pose';
import type { BoneName } from './skeleton';

/** 두 뼈 사이에 건 유압 피스톤. 관절이 굽으면 막대가 통 안으로 들어간다. */
export interface Strut {
  /** 통이 달리는 쪽. */
  from: BoneName;
  a: Vec3;
  /** 막대가 달리는 쪽. */
  to: BoneName;
  b: Vec3;
  radius: number;
  /** 통의 길이. */
  sleeve: number;
}

/** 여명과 같은 틀의 몸에 다는 것. 왼쪽만 적는다. */
export const HERO_STRUTS: readonly Strut[] = [
  { from: 'thighL', a: [0.3, -2.1, -0.66], to: 'shinL', b: [0.3, -0.95, -0.92], radius: 0.16, sleeve: 1.15 },
  { from: 'thighL', a: [-0.28, -2.1, -0.66], to: 'shinL', b: [-0.28, -0.95, -0.92], radius: 0.16, sleeve: 1.15 },
  { from: 'shinL', a: [0.5, -3.55, 0.72], to: 'footL', b: [0.46, -0.3, 1.25], radius: 0.13, sleeve: 0.7 },
  { from: 'shinL', a: [-0.5, -3.55, 0.72], to: 'footL', b: [-0.46, -0.3, 1.25], radius: 0.13, sleeve: 0.7 },
  { from: 'hips', a: [0.62, 0.3, -0.72], to: 'chest', b: [0.8, -0.35, -0.8], radius: 0.15, sleeve: 0.85 },
];

/** 왼쪽에 단 것을 오른쪽에도 단다. */
export function mirrored(list: readonly Strut[]): Strut[] {
  const right = (n: BoneName): BoneName => n.replace(/L$/, 'R') as BoneName;
  return list.flatMap((s) => [s, { ...s, from: right(s.from), to: right(s.to), a: [-s.a[0], s.a[1], s.a[2]], b: [-s.b[0], s.b[1], s.b[2]] }]);
}

const UP = new Vector3(0, 1, 0);

export class Struts {
  readonly group = new Object3D();
  private readonly sleeves: InstancedMesh;
  private readonly rods: InstancedMesh;
  private readonly tmp = { m: new Matrix4(), q: new Quaternion(), a: new Vector3(), b: new Vector3(), d: new Vector3(), s: new Vector3() };

  constructor(private readonly rig: Rig, private readonly specs: readonly Strut[], material: Material, body: Paint, rod: Paint, band: Paint) {
    const outer = new Sink();
    outer.lathe({ at: [0, 0, 0], seg: 18, paint: body, paints: { 0: rod, 5: band, 6: band, 7: rod }, profile: [[0, -0.05], [0.8, -0.05], [1, 0.02], [1, 0.62], [1.14, 0.64], [1.14, 0.78], [1, 0.8], [1, 0.97], [0.62, 1], [0, 1]] });
    const inner = new Sink();
    inner.lathe({ at: [0, 0, 0], seg: 16, paint: rod, paints: { 0: body, 1: body, 2: body }, profile: [[0, -0.04], [0.95, -0.04], [0.95, 0.1], [0.56, 0.13], [0.56, 1], [0, 1]] });
    [this.sleeves, this.rods] = [outer, inner].map((s) => {
      const mesh = herd(weld(s.toGeometry()), material, specs.length);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      // 색을 쓰는 것과 같은 셰이더로 그리게 흰 빛깔을 입힌다. 곱해도 색은 그대로다
      mesh.setColorAt(0, new Color(1, 1, 1));
      this.group.add(mesh);
      return mesh;
    }) as [InstancedMesh, InstancedMesh];
  }

  /** 자세를 입힌 뒤에 부른다. 좌표는 기체 기준이다. */
  update(): void {
    const { m, q, a, b, d, s } = this.tmp;
    this.specs.forEach((spec, i) => {
      const from = this.rig.seen(spec.from);
      const to = this.rig.seen(spec.to);
      a.set(...spec.a).applyQuaternion(from.q).add(from.p);
      b.set(...spec.b).applyQuaternion(to.q).add(to.p);
      d.subVectors(b, a);
      const length = Math.max(d.length(), 0.01);
      d.divideScalar(length);
      const sleeve = Math.min(spec.sleeve, length * 0.94);
      this.sleeves.setMatrixAt(i, m.compose(a, q.setFromUnitVectors(UP, d), s.set(spec.radius, sleeve, spec.radius)));
      this.rods.setMatrixAt(i, m.compose(b, q.setFromUnitVectors(UP, d.negate()), s.set(spec.radius, length - sleeve * 0.5, spec.radius)));
    });
    this.sleeves.instanceMatrix.needsUpdate = true;
    this.rods.instanceMatrix.needsUpdate = true;
  }
}
