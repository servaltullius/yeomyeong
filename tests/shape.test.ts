import { Mesh, MeshBasicMaterial, Vector3, type Object3D, type Quaternion } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import type { Flames } from '../src/fx/flames';
import { layJets, type Jet } from '../src/game/jets';
import { reader } from '../src/game/pilots';
import { afterCore, afterJets } from '../src/mech/afterDrive';
import { Armory } from '../src/mech/armory';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from '../src/mech/lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from '../src/mech/lineMute';
import { muteCore, muteJets } from '../src/mech/muteDrive';
import { FOE_BODY, foeParts } from '../src/mech/foe';
import { BLADE, HERO_BODY, heroParts } from '../src/mech/hero';
import { Body, type BoneName } from '../src/mech/skeleton';
import { Wardrobe } from '../src/mech/wardrobe';
import { LINES } from '../src/parts/catalog';
import { forge, issued, outfit } from '../src/parts/part';
import { clash } from './clash';
import { make } from './ring';

const SHAPES = {
  muteBlade, muteForeArm, mutePauldron, muteShin, muteWing, mutePack: () => muteJets().pack, muteTail: () => muteJets().tailL, muteCore: () => muteCore().core,
  afterBlade, afterForeArm, afterPauldron, afterShin, afterWing, afterPack: () => afterJets().pack, afterTail: () => afterJets().tailL, afterCore: () => afterCore().core,
};
/** 갈아 끼우는 부품이 붙는 왼쪽 뼈. */
const WORN = { pauldronL: 'Pauldron', shinL: 'Shin', wingL: 'Wing', pack: 'Pack' } as const;
/** 갈아 끼우는 부품에서 불꽃이 나가는 자리. 처음부터 달린 후광은 여명의 등에만 있다. */
const NOZZLES = (() => {
  const all: { bone: BoneName; at: readonly number[] }[] = [];
  const bones = new Proxy({}, { get: (_, name) => ({ name }) }) as Record<BoneName, Object3D>;
  const add = (jet: Jet, bone: Object3D, at: readonly number[]): void => void (jet !== 'halo' && bone.name in WORN && all.push({ bone: bone.name as BoneName, at }));
  layJets({ add } as unknown as Flames<Jet>, bones);
  return all as { bone: keyof typeof WORN; at: readonly [number, number, number] }[];
})();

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
    expect(new Set(NOZZLES.map((n) => n.bone))).toEqual(new Set(Object.keys(WORN)));
    for (const bone of Object.keys(WORN) as (keyof typeof WORN)[]) {
      const p = SHAPES[`${line}${WORN[bone]}`]().toGeometry().getAttribute('position');
      for (const { at: [x, y, z] } of NOZZLES.filter((n) => n.bone === bone)) {
        let near = Infinity;
        for (let i = 0; i < p.count; i++) near = Math.min(near, Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z));
        expect(near, `${bone} ${[x, y, z]}`).toBeLessThan(0.45);
      }
    }
  });

  it.each(['mute', 'after'] as const)('%s 칼은 벤 자국이 남는 곳까지 닿는다', (line) => {
    const g = SHAPES[`${line}Blade`]().toGeometry();
    g.computeBoundingBox();
    expect(Math.abs(g.boundingBox!.max.y - BLADE.tip)).toBeLessThan(0.5);
  });
});

describe('어깨에 세워 둔 포와 벌어지는 날개', () => {
  /** 한 판을 싸우는 동안 두 기체의 오른쪽 날개가 움직인 각도들. */
  const g = make(3);
  const turns: Record<'hero' | 'foe', Quaternion[]> = { hero: [], foe: [] };
  g.battle.engage();
  const pilot = reader(rng(53), 0.1);
  for (let t = 0; t < 18; t += 0.6) {
    g.run(0.6, () => pilot(g.battle, 1 / 60));
    for (const who of ['hero', 'foe'] as const) turns[who].push(g[who].rig.body.bones.wingR.quaternion.clone());
  }
  const material = new MeshBasicMaterial();
  /** 포가 날개를 5cm 넘게 뚫은 때의 수. */
  const pierced = (body: Body, { cannon }: Armory, seen: readonly Quaternion[]): number => seen.filter((q) => {
    body.bones.wingR.quaternion.copy(q);
    return clash([cannon.frame!, cannon.slider], [body.mesh('wingR')!]) > 0.05;
  }).length;

  it('여명은 어느 등을 달고 움직여도 포가 날개를 뚫지 않는다', () => {
    const body = new Body(HERO_BODY, heroParts(), material);
    const arms = new Armory(body, material);
    const wardrobe = new Wardrobe(body, new Mesh(), arms);
    for (const line of LINES) {
      wardrobe.wear(outfit((slot) => (slot === 'back' ? forge(slot, line, 'custom', 1, 9, rng(1)) : issued(slot))));
      arms.reset();
      expect(pierced(body, arms, turns.hero), line).toBeLessThanOrEqual(1);
    }
  });

  it('묵언도 뚫지 않는다', () => {
    const body = new Body(FOE_BODY, foeParts(), material);
    expect(pierced(body, new Armory(body, material, 'mute'), turns.foe)).toBeLessThanOrEqual(1);
  });
});
