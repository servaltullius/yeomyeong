import { Color, type BufferAttribute, type BufferGeometry, type Mesh } from 'three';
import type { Paint, Sink } from '../geo/solid';
import type { Line, Slot } from '../parts/catalog';
import type { Outfit } from '../parts/part';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from './lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from './lineMute';
import { PROTO } from './paints';
import type { Body, BoneName } from './skeleton';

/** 자리마다 바뀌는 뼈. 칼은 뼈가 아니라 손에 든 덩어리다. */
const BONES: Record<Exclude<Slot, 'blade'>, readonly [BoneName, BoneName]> = {
  arms: ['foreL', 'foreR'],
  shoulders: ['pauldronL', 'pauldronR'],
  legs: ['shinL', 'shinR'],
  back: ['wingL', 'wingR'],
};

const SHAPES: Record<Exclude<Line, 'dawn'>, Record<Slot, () => Sink>> = {
  mute: { blade: muteBlade, arms: muteForeArm, shoulders: mutePauldron, legs: muteShin, back: muteWing },
  after: { blade: afterBlade, arms: afterForeArm, shoulders: afterPauldron, legs: afterShin, back: afterWing },
};

/** 계열의 큰 색은 두고, 정해 둔 색을 칠한 정점만 갈아 칠한 새 덩어리를 만든다. */
function repaint(from: BufferGeometry): BufferGeometry {
  const out = from.clone();
  const color = out.getAttribute('color') as BufferAttribute;
  const surf = out.getAttribute('aSurf') as BufferAttribute;
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-4;
  const swaps = PROTO.map(([a, b]: readonly [Paint, Paint]) => ({ a, from: new Color(a.color), b, to: new Color(b.color) }));
  for (let i = 0; i < color.count; i++) {
    const swap = swaps.find((s) => near(color.getX(i), s.from.r) && near(color.getY(i), s.from.g) && near(color.getZ(i), s.from.b));
    if (!swap) continue;
    color.setXYZ(i, swap.to.r, swap.to.g, swap.to.b);
    surf.setX(i, swap.b.metal);
    surf.setY(i, swap.b.rough);
  }
  return out;
}

/** 단 부품에 맞춰 여명의 모습을 바꾼다. 모양은 처음 달 때 한 번만 깎는다. */
export class Wardrobe {
  private readonly made = new Map<string, readonly BufferGeometry[]>();

  constructor(
    private readonly body: Body,
    private readonly blade: Mesh,
  ) {
    for (const slot of ['blade', 'arms', 'shoulders', 'legs', 'back'] as const) this.made.set(`${slot}-dawn`, this.meshes(slot).map((m) => m.geometry));
  }

  /** 이 자리를 이루는 덩어리들. 왼쪽이 먼저다. */
  meshes(slot: Slot): readonly Mesh[] {
    return slot === 'blade' ? [this.blade] : BONES[slot].map((bone) => this.body.mesh(bone)!);
  }

  shape(slot: Slot, line: Line, proto: boolean): readonly BufferGeometry[] {
    const key = `${slot}-${line}${proto ? '-proto' : ''}`;
    let shape = this.made.get(key);
    if (!shape) {
      if (proto) shape = this.shape(slot, line, false).map(repaint);
      else {
        const sink = SHAPES[line as Exclude<Line, 'dawn'>][slot]();
        shape = slot === 'blade' ? [sink.toGeometry()] : [sink.toGeometry(), sink.mirrored().toGeometry()];
      }
      this.made.set(key, shape);
    }
    return shape;
  }

  /** 바뀐 자리들을 돌려준다. */
  wear(worn: Outfit): Slot[] {
    const changed: Slot[] = [];
    for (const [slot, part] of Object.entries(worn) as [Slot, Outfit[Slot]][]) {
      const shape = this.shape(slot, part.line, part.grade === 'proto');
      const meshes = this.meshes(slot);
      if (meshes[0]!.geometry === shape[0]) continue;
      meshes.forEach((m, i) => { m.geometry = shape[i]!; });
      changed.push(slot);
    }
    return changed;
  }
}
