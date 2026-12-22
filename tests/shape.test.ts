import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from '../src/mech/lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from '../src/mech/lineMute';
import { BLADE } from '../src/mech/hero';

const SHAPES = { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing, afterBlade, afterForeArm, afterPauldron, afterShin, afterWing };
/** 불꽃이 나가는 자리. show.ts가 여명의 뼈에 붙인 그대로다. */
const NOZZLES = {
  Pauldron: [[2.02, 0.74, 0.42], [0.44, 0.28, 1.46], [1.02, 0.28, -1.46]],
  Shin: [[0.46, -3.22, -1.18], [-0.46, -3.22, -1.18]],
  Wing: [[0.62, 2.2, -1.0], [0.62, 4.1, -1.0]],
} as const;

describe('계열마다 다른 부품의 모양', () => {
  it.each(Object.entries(SHAPES))('%s: 깨진 값이 없고 면이 바깥을 본다', (_, build) => {
    const g = build().toGeometry();
    for (const key of ['position', 'normal', 'color', 'aSurf', 'aFace', 'aSeed']) expect(g.getAttribute(key).array.every(Number.isFinite)).toBe(true);
    const n = g.getAttribute('normal');
    for (let i = 0; i < n.count; i += 97) expect(new Vector3().fromBufferAttribute(n, i).length()).toBeCloseTo(1, 3);
    // 한 대에 열 덩어리를 달아도 가볍게
    expect(n.count).toBeLessThan(60000);
  });

  it.each(['mute', 'after'] as const)('%s 계열도 불꽃이 나가는 자리에 분사구가 있다', (line) => {
    for (const [slot, places] of Object.entries(NOZZLES)) {
      const p = SHAPES[`${line}${slot}` as keyof typeof SHAPES]().toGeometry().getAttribute('position');
      for (const [x, y, z] of places) {
        let near = Infinity;
        for (let i = 0; i < p.count; i++) near = Math.min(near, Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z));
        expect(near).toBeLessThan(0.45);
      }
    }
  });

  it.each(['mute', 'after'] as const)('%s 칼은 벤 자국이 남는 곳까지 닿는다', (line) => {
    const g = SHAPES[`${line}Blade`]().toGeometry();
    g.computeBoundingBox();
    expect(Math.abs(g.boundingBox!.max.y - BLADE.tip)).toBeLessThan(0.5);
  });
});
