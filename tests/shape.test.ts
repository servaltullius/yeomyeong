import { Euler, Mesh, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { DEG, rng } from '../src/core/math';
import type { Flames } from '../src/fx/flames';
import { AFTER_HIP_JETS, layJets, type Jet } from '../src/game/jets';
import { reader } from '../src/game/pilots';
import type { Vec3 } from '../src/geo/solid';
import { afterCore, afterJets } from '../src/mech/afterDrive';
import { Armory } from '../src/mech/armory';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from '../src/mech/lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from '../src/mech/lineMute';
import { muteCore, muteJets } from '../src/mech/muteDrive';
import { afterParts, afterSword } from '../src/mech/after';
import { foeMaul } from '../src/mech/foeMaul';
import { FOE_BODY, foeParts } from '../src/mech/foe';
import { BLADE, HERO_BODY, heroBlade, heroParts } from '../src/mech/hero';
import { buildLimb, LIMBS, type Limb } from '../src/mech/troopers';
import { Body, type BoneName } from '../src/mech/skeleton';
import { Wardrobe } from '../src/mech/wardrobe';
import { LINES, SLOTS, type Line, type Slot } from '../src/parts/catalog';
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

  // 여명의 분사구는 속이 달아올라 있으니 빛나는 점만 본다. 잔광의 관은 속이 어두워 벽을 본다
  it.each([['여명', heroParts, 'wing', undefined, 1, 2], ['잔광', afterParts, 'halo', AFTER_HIP_JETS, 0, 0.8]] as const)('%s의 제 몸에서도 분사구가 불꽃을 둘러싼다', (_who, build, none, hips, glow, deep) => {
    const parts = build();
    let count = 0;
    const add = (jet: Jet, { name }: Object3D, at: Vec3, rot: Vec3, r: number, _: number, mirrored: boolean): void => {
      // 날개와 후광은 등에 단 쪽만 뿜는다. 어깨의 구멍과 옆치마의 틈은 둥근 분사구가 아니다
      if (mirrored || jet === none || jet === 'left' || name === 'pauldronL') return;
      const undo = new Quaternion().setFromEuler(new Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG, 'YXZ')).invert();
      const g = parts[name as BoneName]!, p = g.getAttribute('position'), surf = g.getAttribute('aSurf');
      /** 불꽃의 둘레를 여덟으로 나눈 쪽 가운데, 불꽃의 반지름 안에 분사구가 있는 쪽. */
      const around = new Set<number>();
      for (let i = 0; i < p.count; i++) {
        const v = new Vector3().fromBufferAttribute(p, i).sub(new Vector3(...at)).applyQuaternion(undo);
        if (surf.getZ(i) >= glow && Math.abs(v.y) < r * deep && Math.hypot(v.x, v.z) < r) around.add(Math.floor((Math.atan2(v.z, v.x) / Math.PI + 1) * 4) % 8);
      }
      expect(around.size, `${jet} ${name} ${at}`).toBe(8);
      count++;
    };
    layJets({ add } as unknown as Flames<Jet>, new Proxy({}, { get: (_, name) => ({ name }) }) as Record<BoneName, Object3D>, hips);
    expect(count).toBe(7);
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

describe('몸의 무게', () => {
  const count = (list: Iterable<BufferGeometry | undefined>): number => [...list].reduce((sum, g) => sum + (g ? (g.index ?? g.getAttribute('position')).count / 3 : 0), 0);
  /** 몸과 손에 든 것과 실은 무기를 더한 삼각형 수. */
  const whole = (body: Body, arms: Armory, hand: BufferGeometry): number => count([...body.meshes.map((m) => m.geometry), hand]) + count(arms.meshes.map((m) => m.geometry));
  const material = new MeshBasicMaterial();

  it('여명은 어느 계열을 온몸에 두르거나 섞어 입어도 가볍다', () => {
    const body = new Body(HERO_BODY, heroParts(), material);
    const { body: hilt, edge } = heroBlade();
    const blade = new Mesh(hilt.append(edge).toGeometry(), material);
    const arms = new Armory(body, material);
    const wardrobe = new Wardrobe(body, blade, arms);
    /** 자리마다 고른 계열을 입었을 때의 무게. */
    const worn = (line: (slot: Slot) => Line): number => {
      wardrobe.wear(outfit((slot) => forge(slot, line(slot), 'custom', 1, 9, rng(1))));
      return whole(body, arms, blade.geometry);
    };
    const own = worn(() => 'dawn');
    expect(own).toBeLessThan(250_000);
    for (const line of ['mute', 'after'] as const) expect(worn(() => line), line).toBeLessThan(250_000);
    // 자리마다 가장 무거운 것만 골라 섞은 차림
    const heavy = Object.fromEntries(SLOTS.map((slot) => [slot, LINES.reduce((a, b) => (worn((s) => (s === slot ? b : 'dawn')) > worn((s) => (s === slot ? a : 'dawn')) ? b : a), 'dawn')])) as Record<Slot, Line>;
    const most = worn((slot) => heavy[slot]);
    expect(most).toBeGreaterThanOrEqual(own);
    expect(most, JSON.stringify(heavy)).toBeLessThan(260_000);
  });

  it('상대는 여명보다 가볍다', () => {
    for (const [kind, parts, hand, most] of [['mute', foeParts(), foeMaul().toGeometry(), 165_000], ['after', afterParts(), afterSword(), 155_000]] as const) {
      const body = new Body(FOE_BODY, parts, material);
      expect(whole(body, new Armory(body, material, kind), hand), kind).toBeLessThan(most);
    }
  });

  it('여럿이 한꺼번에 나오는 잡졸은 조각마다 아낀다', () => {
    const of = (name: string): readonly Limb[] => LIMBS.filter((l) => l.startsWith(name));
    for (const [name, most] of [['drone', 4_500], ['turret', 11_000], ['walker', 13_000], ['bastion', 22_000]] as const) {
      const list = of(name);
      expect(list.length, name).toBeGreaterThan(0);
      expect(count(list.map((l) => buildLimb[l]().toGeometry())), name).toBeLessThan(most);
    }
  });
});
