import type { BufferGeometry, Mesh, Object3D } from 'three';
import type { Mount } from '../game/events';
import { repaint } from '../geo/repaint';
import type { Sink } from '../geo/solid';
import type { Line, Slot } from '../parts/catalog';
import type { Outfit } from '../parts/part';
import type { Armory } from './armory';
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

/** 자리마다 함께 바뀌는 무기. */
const ARMS: Partial<Record<Slot, Mount>> = { arms: 'gun', shoulders: 'pod', back: 'cannon' };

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
    private readonly armory: Armory,
  ) {
    for (const slot of ['blade', 'arms', 'shoulders', 'legs', 'back'] as const) this.made.set(`${slot}-dawn`, this.meshes(slot).map((m) => m.geometry));
  }

  /** 이 자리를 이루는 덩어리들. 왼쪽이 먼저다. */
  meshes(slot: Slot): readonly Mesh[] {
    return slot === 'blade' ? [this.blade] : BONES[slot].map((bone) => this.body.mesh(bone)!);
  }

  /** 새 부품이 날아와 붙을 때 움직이는 것들과, 어느 쪽에서 오는지(1이면 왼쪽). */
  movers(slot: Slot): readonly (readonly [Object3D, 1 | -1])[] {
    const mount = ARMS[slot];
    const weapon = mount && this.armory[mount];
    return [...this.meshes(slot).map((m, i) => [m, i === 0 ? 1 : -1] as const), ...(weapon ? [[weapon.root, mount === 'cannon' ? -1 : 1] as const] : [])];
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
      const mount = ARMS[slot];
      if (mount) this.armory.fit(mount, part.line, part.grade === 'proto');
      changed.push(slot);
    }
    return changed;
  }
}
