// 유물을 달면 주조품과 한눈에 갈리는지, 갈아 칠한 넓이와 빛깔 차이로 본다. 뜯긴 자리와 든 무기가 제 몸과 같은 빛깔인지도 여기서 본다.
import { Color, MeshBasicMaterial, type BufferAttribute, type BufferGeometry, type Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { CARRIES } from '../src/game/arms';
import { repaint, type Swap } from '../src/geo/repaint';
import { heroBlade, heroParts } from '../src/mech/hero';
import { AFTER_BODY, afterParts } from '../src/mech/after';
import { afterCore, afterJets } from '../src/mech/afterDrive';
import { Armory, armShapes } from '../src/mech/armory';
import { FOE_BODY, foeParts } from '../src/mech/foe';
import { MU } from '../src/mech/foePaint';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing } from '../src/mech/lineAfter';
import { muteBlade, muteForeArm, mutePauldron, muteShin, muteWing } from '../src/mech/lineMute';
import { muteCore, muteJets } from '../src/mech/muteDrive';
import { PROTO } from '../src/mech/paints';
import { Body, type BoneName, type PartSet } from '../src/mech/skeleton';
import { BONES, hue } from '../src/mech/wardrobe';
import { wounds } from '../src/mech/wounds';
import { LINES, SLOTS, type Line, type Slot, type TearSlot } from '../src/parts/catalog';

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

/** 세모마다 넓이와 첫 꼭짓점의 번호를 넘긴다. */
function faces(from: BufferGeometry, each: (area: number, vertex: number) => void): void {
  const p = from.getAttribute('position') as BufferAttribute;
  const index = from.getIndex();
  const at = (i: number): number => (index ? index.getX(i) : i);
  for (let i = 0; i < (index?.count ?? p.count); i += 3) {
    const [u, v, w] = [at(i), at(i + 1), at(i + 2)] as const;
    const e = [v, w].map((k) => [p.getX(k) - p.getX(u), p.getY(k) - p.getY(u), p.getZ(k) - p.getZ(u)] as const);
    const [[ax, ay, az], [bx, by, bz]] = e as [readonly [number, number, number], readonly [number, number, number]];
    each(Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2, u);
  }
}

/** 겉넓이 가운데, 빛깔이 눈에 띄게(감마를 먹인 0~1에서 0.08 넘게) 바뀐 몫. */
function changed(shapes: readonly BufferGeometry[]): number {
  const seen = (v: number): number => Math.max(v, 0) ** (1 / 2.2);
  let [all, new_] = [0, 0];
  for (const from of shapes) {
    const [a, b] = [from, repaint(from, PROTO)].map((g) => g.getAttribute('color')) as [BufferAttribute, BufferAttribute];
    faces(from, (area, u) => {
      const off = Math.hypot(seen(a.getX(u)) - seen(b.getX(u)), seen(a.getY(u)) - seen(b.getY(u)), seen(a.getZ(u)) - seen(b.getZ(u)));
      all += area;
      if (off > 0.08) new_ += area;
    });
  }
  return new_ / all;
}

/** 빛깔마다 차지하는 겉넓이의 몫. */
function palette(shapes: readonly BufferGeometry[]): Map<string, number> {
  const sum = new Map<string, number>();
  let all = 0;
  for (const g of shapes) {
    const c = g.getAttribute('color') as BufferAttribute;
    faces(g, (area, u) => {
      const key = [c.getX(u), c.getY(u), c.getZ(u)].map((v) => v.toFixed(3)).join();
      sum.set(key, (sum.get(key) ?? 0) + area);
      all += area;
    });
  }
  return new Map([...sum].map(([key, area]) => [key, area / all]));
}
/** 겉넓이 가운데 제 몸에 없는 빛깔인 몫. */
const strange = (shapes: readonly BufferGeometry[], own: ReadonlyMap<string, number>): number => [...palette(shapes)].reduce((sum, [key, share]) => sum + (own.has(key) ? 0 : share), 0);

/** 맞서는 두 거신의 온전한 몸. */
const FOES: Record<'mute' | 'after', PartSet> = { mute: foeParts(), after: afterParts() };
const TORN = SLOTS.filter((slot): slot is TearSlot => slot !== 'blade');

describe('유물의 도장', () => {
  it.each(LINES.flatMap((line) => SLOTS.map((slot) => [line, slot] as const)))('%s %s', (line, slot) => {
    expect(changed(SHAPES[line][slot]())).toBeGreaterThan(0.24);
  });

  it.each((['mute', 'after'] as const).flatMap((kind) => TORN.map((slot) => [kind, slot] as const)))('%s이 제 몸에 단 %s', (kind, slot) => {
    const own = BONES[slot].flatMap((bone) => FOES[kind][bone] ?? []);
    expect(own.length).toBeGreaterThan(0);
    expect(changed(own)).toBeGreaterThan(0.24);
  });
});

describe('한 몸의 빛깔', () => {
  it('여명이 뜯어 와 단 묵언 부품에는 묵언의 제 물감이 섞이지 않는다', () => {
    const { hull, worn, under, rim, frame, iron, shaft, skull, bone, soot, ash } = MU;
    const own = new Map(Object.entries({ hull, worn, under, rim, frame, iron, shaft, skull, bone, soot, ash }).map(([name, { color }]) => [new Color(color).toArray().map((v) => v.toFixed(3)).join(), name]));
    const fitted = [...SLOTS.map((slot) => [slot, SHAPES.mute[slot]()] as const), ...(['gun', 'pod', 'cannon'] as const).map((mount) => [mount, armShapes(mount, 'mute', false)] as const)];
    expect(fitted.flatMap(([part, shapes]) => [...palette(shapes).keys()].filter((key) => own.has(key)).map((key) => `${part}: ${own.get(key)}`))).toEqual([]);
  });

  it.each((['mute', 'after'] as const).flatMap((kind) => TORN.map((slot) => [kind, slot] as const)))('%s의 %s을 뜯고 남은 것은 뜯기 전의 몸과 같은 빛깔이다', (kind, slot) => {
    const own = palette(Object.values(FOES[kind]));
    for (const [bone, left] of Object.entries(wounds(kind)[slot]) as [BoneName, BufferGeometry | null][]) if (left) expect([bone, strange([left], own) < 0.05]).toEqual([bone, true]);
  });

  /** 자리를 이루는 덩어리에 함께 실려 오는 무기까지 더한 것. */
  const whole = (line: Line, slot: Slot): BufferGeometry[] => [...SHAPES[line][slot](), ...(CARRIES[slot] ? armShapes(CARRIES[slot], line, false) : [])];
  const dyed = (shapes: readonly BufferGeometry[], coat: readonly Swap[] | null): BufferGeometry[] => shapes.map((g) => (coat ? repaint(g, coat) : g));

  it.each((['mute', 'after'] as const).flatMap((kind) => SLOTS.map((slot) => [kind, slot] as const)))('%s에게서 뜯은 %s은 박기 전까지 뜯긴 몸의 빛깔이다', (kind, slot) => {
    const own = palette(Object.values(FOES[kind]));
    const shapes = whole(kind, slot);
    expect(strange(dyed(shapes, hue({ slot, line: kind, grade: 'stock' }, kind)), own)).toBeLessThan(0.05);
    // 짐으로 실려 온 것도 같은 계열이면 같은 빛깔이다
    expect(hue({ slot, line: kind, grade: 'stock' }, null)).toBe(hue({ slot, line: kind, grade: 'stock' }, kind));
    // 여명이 달면 빛깔이 바뀐다
    expect(strange(shapes, own)).toBeGreaterThan(0.3);
  });

  it('여명의 부품은 세 번째 거신이 달고 있던 것만 그 몸빛을 띠고, 칼은 누구에게 꽂혀 있었든 제 빛깔이다', () => {
    const own = palette(Object.values(FOES.after));
    for (const slot of TORN) {
      const part = { slot, line: 'dawn', grade: 'stock' } as const;
      expect(strange(dyed(whole('dawn', slot), hue(part, 'after')), own), slot).toBeLessThan(0.05);
      expect([hue(part, null), hue(part, 'mute')], slot).toEqual([null, null]);
    }
    expect([null, 'mute', 'after'].map((owner) => hue({ slot: 'blade', line: 'dawn', grade: 'proto' }, owner as 'mute' | 'after' | null))).toEqual([null, null, null]);
  });

  it.each([['mute', FOE_BODY], ['after', AFTER_BODY]] as const)('%s이 처음부터 든 무기도 몸과 같은 빛깔이다', (kind, proportions) => {
    const material = new MeshBasicMaterial();
    const { meshes } = new Armory(new Body(proportions, {}, material), material, kind);
    expect(meshes.length).toBeGreaterThan(0);
    expect(strange(meshes.map((m: Mesh) => m.geometry), palette(Object.values(FOES[kind])))).toBeLessThan(0.05);
  });
});
