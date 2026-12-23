// 유물을 달면 주조품과 한눈에 갈리는지, 갈아 칠한 넓이와 빛깔 차이로 본다.
import type { BufferAttribute, BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { repaint } from '../src/geo/repaint';
import { heroBlade, heroParts } from '../src/mech/hero';
import { afterCore, afterJets } from '../src/mech/afterDrive';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from '../src/mech/lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from '../src/mech/lineMute';
import { muteCore, muteJets } from '../src/mech/muteDrive';
import { PROTO } from '../src/mech/paints';
import { LINES, SLOTS, type Line, type Slot } from '../src/parts/catalog';

const body = heroParts();
/** 자리마다 바뀌는 덩어리들. 추진기는 등짐과 꼬리가 함께 바뀐다. */
type Shapes = Record<Slot, () => BufferGeometry[]>;
type Carved = { toGeometry(): BufferGeometry };
const carved = (of: Record<Slot, () => Carved | Record<string, Carved>>): Shapes => Object.fromEntries(SLOTS.map((slot) => [slot, () => {
  const made = of[slot]();
  return ('toGeometry' in made ? [made as Carved] : Object.values(made)).map((s) => s.toGeometry());
}])) as Shapes;
const SHAPES: Record<Line, Shapes> = {
  dawn: { blade: () => [heroBlade().body.toGeometry()], arms: () => [body.foreL!], shoulders: () => [body.pauldronL!], legs: () => [body.shinL!], back: () => [body.wingL!], jets: () => [body.pack!, body.tailL!], core: () => [body.core!] },
  mute: carved({ blade: muteBlade, arms: muteForeArm, shoulders: mutePauldron, legs: muteShin, back: muteWing, jets: muteJets, core: muteCore }),
  after: carved({ blade: afterBlade, arms: afterForeArm, shoulders: afterPauldron, legs: afterShin, back: afterWing, jets: afterJets, core: afterCore }),
};

/** 겉넓이 가운데, 빛깔이 눈에 띄게(감마를 먹인 0~1에서 0.08 넘게) 바뀐 몫. */
function changed(shapes: readonly BufferGeometry[]): number {
  const seen = (v: number): number => Math.max(v, 0) ** (1 / 2.2);
  let [all, new_] = [0, 0];
  for (const from of shapes) {
    const to = repaint(from, PROTO);
    const [p, a, b] = [from.getAttribute('position'), from.getAttribute('color'), to.getAttribute('color')] as BufferAttribute[];
    const index = from.getIndex();
    const at = (i: number): number => (index ? index.getX(i) : i);
    for (let i = 0; i < (index?.count ?? p!.count); i += 3) {
      const [u, v, w] = [at(i), at(i + 1), at(i + 2)] as const;
      const e = [v, w].map((k) => [p!.getX(k) - p!.getX(u), p!.getY(k) - p!.getY(u), p!.getZ(k) - p!.getZ(u)] as const);
      const [[ax, ay, az], [bx, by, bz]] = e as [readonly [number, number, number], readonly [number, number, number]];
      const area = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2;
      const off = Math.hypot(seen(a!.getX(u)) - seen(b!.getX(u)), seen(a!.getY(u)) - seen(b!.getY(u)), seen(a!.getZ(u)) - seen(b!.getZ(u)));
      all += area;
      if (off > 0.08) new_ += area;
    }
  }
  return new_ / all;
}

describe('유물의 도장', () => {
  it.each(LINES.flatMap((line) => SLOTS.map((slot) => [line, slot] as const)))('%s %s', (line, slot) => {
    expect(changed(SHAPES[line][slot]())).toBeGreaterThan(0.24);
  });
});
