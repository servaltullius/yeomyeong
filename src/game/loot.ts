// 떨어진 부품의 모습. 상자나 표시가 아니라, 여명이 달게 될 모양 그대로 땅에 눕는다. 빛깔은 뜯긴 몸의 것이고, 박히는 순간 여명의 것이 된다. 자리는 규칙(drops.ts)이 정한다.
import { Box3, Matrix4, Mesh, Object3D, Quaternion, Vector3, type BufferGeometry, type Material } from 'three';
import { clamp, follow, rng, smooth } from '../core/math';
import type { Part } from '../parts/part';
import type { Assembly, Wardrobe } from '../mech/wardrobe';
import type { Drop } from './drops';
import type { FoeKind } from './tune';

/** 덩어리 사이의 틈. */
const GAP = 0.35;
/** 칼이 땅에 박히는 깊이와 기운 각도(라디안). */
const STAB = { deep: 2.4, lean: 0.2 };
/** 날아오는 동안 도는 횟수. */
const TURNS = 1.4;
/** 몸에 다 댔을 때도 이만큼은 떨어져 있다. 나머지는 박히는 순간에 메운다. */
const SHY = 0.25;

/** 떨어진 부품을 이루는 덩어리 하나. 뼈를 기준으로 잡은 틀을 그대로 옮긴다. */
interface Piece {
  readonly frame: Object3D;
  /** 땅에 누운 자리와 각도. 더미의 가운데가 기준이다. */
  readonly at: Vector3;
  readonly turn: Quaternion;
  /** 박힐 뼈와, 거기서 물러나 있는 쪽. */
  readonly bone: Object3D;
  readonly from: Vector3;
}

interface Pile {
  readonly part: Part;
  readonly root: Object3D;
  readonly pieces: readonly Piece[];
  readonly middle: Vector3;
  readonly axis: Vector3;
  readonly yaw: Quaternion;
  /** 몸에 얼마나 갖다 댔나(0~1). */
  near: number;
}

/** 지금 몸에 대고 있는 것과 그 정도. */
export interface Grip {
  readonly id: number;
  readonly full: number;
}

const UP = new Vector3(0, 1, 0);

export class Loot {
  readonly group = new Object3D();
  private readonly piles = new Map<number, Pile>();
  /** 문지기 거상의 등에 묶인 짐. */
  private cargo: Pile | null = null;

  constructor(private readonly wardrobe: Wardrobe, private readonly material: Material) {
    this.group.matrixAutoUpdate = false;
  }

  part(id: number): Part | null {
    return this.piles.get(id)?.part ?? null;
  }

  /** 떨어져 있는 것을 규칙에 맞춘다. 여명의 뼈가 자리를 잡은 뒤에 부른다. */
  update(dt: number, drops: readonly Drop[], grip: Grip | null): void {
    for (const [id, pile] of this.piles) {
      if (drops.some((d) => d.part.id === id)) continue;
      this.group.remove(pile.root);
      this.piles.delete(id);
    }
    for (const d of drops) {
      const pile = this.piles.get(d.part.id) ?? this.heap(d.part, d.owner);
      if (!this.piles.has(d.part.id)) {
        this.piles.set(d.part.id, pile);
        this.group.add(pile.root);
      }
      this.settle(pile, d);
      const want = grip?.id === d.part.id ? grip.full : 0;
      // 놓치면 툭 떨어진다
      pile.near = want > pile.near ? want : pile.near + (want - pile.near) * follow(16, dt);
      this.lift(pile);
    }
  }

  /** 거상의 등에 짐을 묶는다. hull은 몸통의 자리이고, 없으면 짐도 없다. */
  carry(part: Part | null, hull: Matrix4 | null, at: Vector3): void {
    if (this.cargo && this.cargo.part !== part) {
      this.group.remove(this.cargo.root);
      this.cargo = null;
    }
    if (!part) return;
    this.cargo ??= this.heap(part, null);
    const { root } = this.cargo;
    root.visible = hull !== null;
    if (!hull) return;
    if (!root.parent) this.group.add(root);
    root.position.copy(at).applyMatrix4(hull);
    root.quaternion.setFromRotationMatrix(hull);
    for (const p of this.cargo.pieces) this.lay(p);
  }

  clear(): void {
    this.piles.clear();
    this.cargo = null;
    this.group.clear();
  }

  /** 나는 동안에는 구르고, 닿으면 멈춘다. */
  private settle({ root, middle, axis, yaw }: Pile, d: Drop): void {
    const left = 1 - clamp(d.age / d.flight, 0, 1);
    root.quaternion.setFromAxisAngle(axis, left * TURNS * Math.PI * 2).multiply(yaw);
    // 바닥이 아니라 더미의 가운데를 축으로 돈다
    root.position.copy(middle).applyQuaternion(root.quaternion).negate().add(middle).add(d.at);
  }

  /** 누운 자리에서 몸에 붙을 자리로 끌어올린다. */
  private lift({ root, pieces, near }: Pile): void {
    if (near < 0.002) {
      for (const p of pieces) this.lay(p);
      return;
    }
    root.updateMatrix();
    const inverse = root.matrix.clone().invert();
    pieces.forEach((p, i) => {
      // 덩어리마다 조금씩 늦게 뜬다
      const k = smooth(clamp(near * 1.25 - (i / pieces.length) * 0.25, 0, 1));
      const to = p.bone.localToWorld(p.from.clone().multiplyScalar(SHY)).applyMatrix4(inverse);
      p.frame.position.lerpVectors(p.at, to, k);
      p.frame.position.y += Math.sin(k * Math.PI) * 1.6;
      const turn = p.bone.getWorldQuaternion(new Quaternion()).premultiply(root.quaternion.clone().invert());
      p.frame.quaternion.slerpQuaternions(p.turn, turn, k);
    });
  }

  private lay(p: Piece): void {
    p.frame.position.copy(p.at);
    p.frame.quaternion.copy(p.turn);
  }

  /** 부품을 이루는 덩어리들을 눕혀 나란히 놓는다. */
  private heap(part: Part, owner: FoeKind | null): Pile {
    const random = rng(part.id * 7919 + 17);
    const root = new Object3D();
    let edge = 0;
    const laid = this.wardrobe.loose(part, owner).map((a) => {
      const box = bounds(a);
      const size = box.getSize(new Vector3());
      const turn = new Quaternion();
      if (part.slot === 'blade') turn.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI + STAB.lean);
      // 선 채로 놓으면 넘어질 것은 눕힌다
      else if (size.y > Math.max(size.x, size.z) * 1.1) turn.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
      const down = box.clone().applyMatrix4(new Matrix4().makeRotationFromQuaternion(turn));
      const wide = down.max.x - down.min.x;
      const at = new Vector3(edge - down.min.x, part.slot === 'blade' ? -down.min.y - STAB.deep : -down.min.y - 0.08, -(down.min.z + down.max.z) / 2 + (random() - 0.5) * 0.8);
      edge += wide + GAP;
      return { a, turn, at, high: down.max.y - down.min.y };
    });
    const pieces = laid.map(({ a, turn, at }): Piece => {
      at.x -= (edge - GAP) / 2;
      const frame = new Object3D();
      for (const { geometry, at: spot } of a.shapes) {
        const mesh = new Mesh(geometry, this.material);
        mesh.position.copy(spot);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        frame.add(mesh);
      }
      root.add(frame);
      return { frame, at, turn, bone: a.bone, from: a.from };
    });
    const high = Math.max(...laid.map((l) => l.high));
    return {
      part, root, pieces, near: 0,
      middle: new Vector3(0, high / 2, 0),
      axis: new Vector3(random() - 0.5, 0.25, random() - 0.5).normalize(),
      yaw: new Quaternion().setFromAxisAngle(UP, random() * Math.PI * 2),
    };
  }
}

/** 함께 움직이는 덩어리들을 모두 담는 상자. */
function bounds({ shapes }: Assembly): Box3 {
  const box = new Box3();
  for (const { geometry, at } of shapes) box.union(boxOf(geometry).clone().translate(at));
  return box;
}

function boxOf(g: BufferGeometry): Box3 {
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox!;
}
