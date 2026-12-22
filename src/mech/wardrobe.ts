import type { BufferGeometry, Mesh } from 'three';
import { repaint } from '../geo/repaint';
import type { Sink } from '../geo/solid';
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
      if (proto) shape = this.shape(slot, line, false).map((g) => repaint(g, PROTO));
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
