import { Vector3, type BufferGeometry, type Mesh, type Object3D } from 'three';
import { CARRIES } from '../game/arms';
import { weld } from '../geo/carve';
import { repaint, type Swap } from '../geo/repaint';
import type { Sink } from '../geo/solid';
import { digging, quarried } from '../gfx/quarry';
import { LINES, SLOTS, type Line, type Slot, type TearSlot } from '../parts/catalog';
import type { Outfit, Part } from '../parts/part';
import { afterCore, afterJets } from './afterDrive';
import { armAxis, armShapes, type Armory } from './armory';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from './lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from './lineMute';
import { muteCore, muteJets } from './muteDrive';
import { COATS, PROTO, SHROUD, TARNISH, type Coat } from './paints';
import type { Body, BoneName } from './skeleton';

/** 자리마다 바뀌는 뼈. 짝이 있으면 왼쪽이 먼저다. 칼은 뼈가 아니라 손에 든 덩어리다. */
export const BONES: Readonly<Record<TearSlot, readonly BoneName[]>> = {
  arms: ['foreL', 'foreR'],
  shoulders: ['pauldronL', 'pauldronR'],
  legs: ['shinL', 'shinR'],
  back: ['wingL', 'wingR'],
  jets: ['pack', 'tailL', 'tailR'],
  core: ['core'],
};

/** 가운데에 하나 달리는 것과, 왼쪽을 깎아 오른쪽에 뒤집어 다는 것. */
export interface Cast {
  one?: Sink;
  pair?: Sink;
}
/** 뼈의 차례대로 늘어놓는다. */
export const pour = ({ one, pair }: Cast): BufferGeometry[] => [...(one ? [one] : []), ...(pair ? [pair, pair.mirrored()] : [])].map((s) => weld(s.toGeometry()));

/** 여명 것이 아닌 계열. */
type Foreign = Exclude<Line, 'dawn'>;
const SHAPES: Readonly<Record<Foreign, Readonly<Record<Slot, () => Cast>>>> = {
  mute: {
    blade: () => ({ one: muteBlade() }),
    arms: () => ({ pair: muteForeArm() }),
    shoulders: () => ({ pair: mutePauldron() }),
    legs: () => ({ pair: muteShin() }),
    back: () => ({ pair: muteWing() }),
    jets: () => {
      const { pack, tailL } = muteJets();
      return { one: pack, pair: tailL };
    },
    core: () => ({ one: muteCore().core }),
  },
  after: {
    blade: () => ({ one: afterBlade() }),
    arms: () => ({ pair: afterForeArm() }),
    shoulders: () => ({ pair: afterPauldron() }),
    legs: () => ({ pair: afterShin() }),
    back: () => ({ pair: afterWing() }),
    jets: () => {
      const { pack, tailL } = afterJets();
      return { one: pack, pair: tailL };
    },
    core: () => ({ one: afterCore().core }),
  },
};

/** 한 계열의 모양 모두. */
export const cutGarb = (line: Foreign): Record<Slot, BufferGeometry[]> => Object.fromEntries(SLOTS.map((slot) => [slot, pour(SHAPES[line][slot]())])) as Record<Slot, BufferGeometry[]>;

/** 새 부품이 날아오는 쪽. 왼쪽 부품 기준이고, 오른쪽은 뒤집는다. */
const FROM: Readonly<Record<Slot, readonly [number, number, number]>> = { blade: [0, 7, 0], arms: [4.5, 0, 1], shoulders: [4.5, 2.5, 0], legs: [2.5, 0, 4], back: [1.5, 2, -5], jets: [2, -3, -4.5], core: [0, 0, 6] };

/** 한 뼈에 함께 붙는 덩어리들. from은 붙기 전에 물러나 있는 자리다. */
export interface Assembly {
  readonly bone: Object3D;
  readonly shapes: readonly { readonly geometry: BufferGeometry; readonly at: Vector3 }[];
  readonly from: Vector3;
}

/** 부품의 모양을 정하는 것. 등급은 유물인지만, 단계는 처음부터 달고 있던 것(0)인지만 본다. */
export type Look = Pick<Part, 'slot' | 'line' | 'grade' | 'level'>;
/** 갓 깎아 도장을 입히지 않은 것. */
const plain = ({ slot, line }: Pick<Look, 'slot' | 'line'>): Look => ({ slot, line, grade: 'stock', level: 0 });
/** 여명이 달았을 때의 도장. */
export const coatOf = ({ line, grade, level }: Look): Coat => (grade === 'proto' ? 'relic' : line === 'dawn' && level > 0 ? 'regained' : 'plain');

/** 여명이 달기 전의 부품에 남아 있는 어두운 빛깔. 계열을 따르지만, 여명의 부품도 세 번째 거신이 달고 있던 것이면 그 몸빛이다. 여명의 칼은 누구에게 꽂혀 있었든 제 빛깔이다. null이면 여명이 단 것과 같다. */
export const hue = ({ slot, line }: Pick<Look, 'slot' | 'line'>, owner: Foreign | null): readonly Swap[] | null => (line === 'mute' ? TARNISH : line === 'after' || (owner === 'after' && slot !== 'blade') ? SHROUD : null);

/** 단 부품에 맞춰 여명의 모습을 바꾼다. 모양은 한 번만 깎는다. */
export class Wardrobe {
  private readonly made = new Map<string, readonly BufferGeometry[]>();
  /** 임자의 빛깔로 칠한 덩어리. */
  private readonly dyed = new Map<string, BufferGeometry>();

  constructor(
    private readonly body: Body,
    private readonly blade: Mesh,
    private readonly armory: Armory,
  ) {
    for (const slot of SLOTS) this.made.set(`${slot}-dawn`, this.meshes(slot).map((m) => m.geometry));
  }

  /** 모든 계열의 모양을 깎아 둔다. 싸우는 도중에 깎으면 화면이 끊긴다. */
  prepare(): void {
    for (const line of LINES) for (const slot of SLOTS) this.assemble(plain({ slot, line }));
  }

  /** 이 자리를 이루는 덩어리들. */
  meshes(slot: Slot): readonly Mesh[] {
    return slot === 'blade' ? [this.blade] : BONES[slot].map((bone) => this.body.mesh(bone)!);
  }

  /** 새 부품이 날아와 붙을 때 움직이는 것들과, 날아오는 자리. */
  movers(slot: Slot): readonly (readonly [Object3D, Vector3])[] {
    const mount = CARRIES[slot];
    const weapon = mount && this.armory[mount];
    const [x, y, z] = FROM[slot];
    const meshes = this.meshes(slot);
    // 덩어리가 홀수면 첫째가 가운데의 것이다
    const odd = meshes.length % 2;
    const from = (side: number): Vector3 => new Vector3(x * side, y, z);
    return [...meshes.map((m, i) => [m, from(i < odd ? 0 : (i - odd) % 2 ? -1 : 1)] as const), ...(weapon ? [[weapon.root, from(mount === 'cannon' ? -1 : 1)] as const] : [])];
  }

  /** 몸을 이루는 모양. 덩어리의 차례는 meshes와 같다. */
  shape(look: Look): readonly BufferGeometry[] {
    const { slot, line } = look;
    const coat = coatOf(look);
    const key = `${slot}-${line}${coat === 'plain' ? '' : `-${coat}`}`;
    let shape = this.made.get(key);
    if (!shape) {
      shape = coat === 'plain' ? this.cut(slot, line as Foreign) : this.shape(plain(look)).map((g) => repaint(g, COATS[coat]));
      this.made.set(key, shape);
    }
    return shape;
  }

  /** 일꾼이 이 계열을 다 깎아 두었으면 통째로 들이고, 아직 깎고 있으면 이 자리만 직접 깎는다. */
  private cut(slot: Slot, line: Foreign): readonly BufferGeometry[] {
    const garb = digging(`${line}Garb`) ? undefined : quarried(`${line}Garb`);
    // 이미 만든 자리는 입고 있을 수 있으니 그대로 둔다
    if (garb) for (const other of SLOTS) if (!this.made.has(`${other}-${line}`)) this.made.set(`${other}-${line}`, garb[other]);
    return garb?.[slot] ?? pour(SHAPES[line][slot]());
  }

  /** 달기 전의 부품을 이루는 덩어리들. 함께 실려 오는 무기까지다. */
  assemble(part: Look): readonly Assembly[] {
    const { slot, line } = part;
    const mount = CARRIES[slot];
    const movers = this.movers(slot);
    const origin = new Vector3();
    const body = this.shape(part).map((geometry, i) => ({ bone: this.meshes(slot)[i]!.parent!, shapes: [{ geometry, at: origin }], from: movers[i]![1] }));
    if (!mount) return body;
    const axis = new Vector3(...armAxis(mount, line));
    const arm = armShapes(mount, line, coatOf(part)).map((geometry, i) => ({ geometry, at: i === 0 ? origin : axis }));
    // 팔의 포는 왼팔에 붙어 있고, 어깨의 것은 따로 논다
    if (mount === 'gun') return body.map((a, i) => (i === 0 ? { ...a, shapes: [...a.shapes, ...arm] } : a));
    return [...body, { bone: this.armory[mount].root.parent!, shapes: arm, from: movers.at(-1)![1] }];
  }

  /** 뜯겨 나온 부품을 이루는 덩어리들. 박기 전까지는 달고 있던 거신(owner)의 빛깔이다. */
  loose(part: Look, owner: Foreign | null): readonly Assembly[] {
    const coat = hue(part, owner);
    if (!coat) return this.assemble(part);
    const relic = part.grade === 'proto';
    return this.assemble(plain(part)).map((a) => ({ ...a, shapes: a.shapes.map(({ geometry, at }) => ({ geometry: this.dye(geometry, coat, relic), at })) }));
  }

  private dye(from: BufferGeometry, coat: readonly Swap[], relic: boolean): BufferGeometry {
    const key = `${from.uuid}${relic ? '-proto' : ''}`;
    let made = this.dyed.get(key);
    if (!made) {
      made = repaint(from, coat);
      if (relic) made = repaint(made, PROTO);
      this.dyed.set(key, made);
    }
    return made;
  }

  /** 바뀐 자리들을 돌려준다. */
  wear(worn: Outfit): Slot[] {
    return SLOTS.filter((slot) => {
      const part = worn[slot];
      const shape = this.shape(part);
      const meshes = this.meshes(slot);
      if (meshes[0]!.geometry === shape[0]) return false;
      meshes.forEach((m, i) => { m.geometry = shape[i]!; });
      const mount = CARRIES[slot];
      if (mount) this.armory.fit(mount, part.line, coatOf(part));
      return true;
    });
  }
}
