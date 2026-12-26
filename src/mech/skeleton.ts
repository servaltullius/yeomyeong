import { Mesh, Object3D, Vector3, type BufferGeometry, type Material } from 'three';
import { weld } from '../geo/carve';
import type { Vec3 } from '../geo/solid';

/**
 * 기체의 뼈대. 앞은 +z, 위는 +y다. 그래서 기체의 왼쪽이 +x, 오른쪽이 -x다.
 * 쉬는 자세에서는 모든 관절의 회전이 0이고 팔다리가 곧게 내려온다.
 */
export const SIDES = ['L', 'R'] as const;
export type Side = (typeof SIDES)[number];
/** 땅에서 발목까지. */
export const SOLE = 1.08;

export type BoneName =
  | 'root' | 'hips' | 'waist' | 'chest' | 'core' | 'head' | 'pack' | 'skirtB'
  | `${'arm' | 'fore' | 'hand' | 'pauldron' | 'thigh' | 'shin' | 'foot' | 'skirtF' | 'skirtS' | 'wing' | 'tail'}${Side}`;

export interface BoneSpec {
  parent: BoneName | null;
  at: Vec3;
}

export interface Proportions {
  hipHeight: number;
  waist: number;
  chest: number;
  neck: Vec3;
  shoulder: Vec3;
  pauldron: Vec3;
  upperArm: number;
  foreArm: number;
  hipHalf: number;
  hipDrop: number;
  thigh: number;
  shin: number;
  pack: Vec3;
  wing: Vec3;
  tail: Vec3;
}

function boneTable(p: Proportions): Record<BoneName, BoneSpec> {
  const table: Partial<Record<BoneName, BoneSpec>> = {
    root: { parent: null, at: [0, 0, 0] },
    hips: { parent: 'root', at: [0, p.hipHeight, 0] },
    waist: { parent: 'hips', at: [0, p.waist, 0] },
    chest: { parent: 'waist', at: [0, p.chest, 0] },
    // 가슴에 박힌 화로. 가슴을 그대로 따라가고, 이것만 따로 떼거나 갈아 끼운다
    core: { parent: 'chest', at: [0, 0, 0] },
    head: { parent: 'chest', at: p.neck },
    pack: { parent: 'chest', at: p.pack },
    skirtB: { parent: 'hips', at: [0, 0.1, -0.85] },
  };
  for (const side of SIDES) {
    const x = side === 'L' ? 1 : -1;
    const m = (v: Vec3): Vec3 => [v[0] * x, v[1], v[2]];
    table[`arm${side}`] = { parent: 'chest', at: m(p.shoulder) };
    table[`pauldron${side}`] = { parent: 'chest', at: m(p.pauldron) };
    table[`fore${side}`] = { parent: `arm${side}`, at: [0, -p.upperArm, 0] };
    table[`hand${side}`] = { parent: `fore${side}`, at: [0, -p.foreArm, 0] };
    table[`thigh${side}`] = { parent: 'hips', at: m([p.hipHalf, -p.hipDrop, 0]) };
    table[`shin${side}`] = { parent: `thigh${side}`, at: [0, -p.thigh, 0] };
    table[`foot${side}`] = { parent: `shin${side}`, at: [0, -p.shin, 0] };
    table[`skirtF${side}`] = { parent: 'hips', at: m([0.72, 0.2, 0.8]) };
    table[`skirtS${side}`] = { parent: 'hips', at: m([1.25, 0.25, 0]) };
    table[`wing${side}`] = { parent: 'pack', at: m(p.wing) };
    table[`tail${side}`] = { parent: 'pack', at: m(p.tail) };
  }
  return table as Record<BoneName, BoneSpec>;
}

export type PartSet = Partial<Record<BoneName, BufferGeometry>>;

/** 뼈마다 덩어리 하나를 단 기체의 몸. */
export class Body {
  readonly group = new Object3D();
  readonly bones: Record<BoneName, Object3D>;
  readonly rest: Record<BoneName, Vector3>;
  readonly meshes: Mesh[] = [];

  constructor(
    readonly proportions: Proportions,
    parts: PartSet,
    material: Material,
  ) {
    const table = boneTable(proportions);
    const bones: Partial<Record<BoneName, Object3D>> = {};
    const rest: Partial<Record<BoneName, Vector3>> = {};
    for (const [name, spec] of Object.entries(table) as [BoneName, BoneSpec][]) {
      const bone = new Object3D();
      bone.name = name;
      bone.rotation.order = 'YXZ';
      bone.position.set(...spec.at);
      rest[name] = bone.position.clone();
      bones[name] = bone;
      const geometry = parts[name];
      if (geometry) {
        const mesh = new Mesh(weld(geometry), material);
        mesh.name = `${name}-mesh`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        bone.add(mesh);
        this.meshes.push(mesh);
      }
    }
    this.bones = bones as Record<BoneName, Object3D>;
    this.rest = rest as Record<BoneName, Vector3>;
    for (const [name, spec] of Object.entries(table) as [BoneName, BoneSpec][]) {
      (spec.parent ? this.bones[spec.parent] : this.group).add(this.bones[name]);
    }
  }

  mesh(bone: BoneName): Mesh | undefined {
    return this.meshes.find((m) => m.parent === this.bones[bone]);
  }
}
