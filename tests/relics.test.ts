// 유물의 값. 쓸 때마다 내구가 하얗게 바래고, 상대를 무너뜨려야 돌아온다. 팔이 그것을 막아 준다.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { Intent } from '../src/game/battle';
import { seared, unburnt } from '../src/game/relics';
import { FOES, type Tune } from '../src/game/tune';
import { GRADES, SLOT, SLOTS, type Slot } from '../src/parts/catalog';
import { issued, outfit, tune, type Outfit } from '../src/parts/part';
import { made, mash, meet, wearing, type Hunt } from './hunting';

const RELICS: readonly Slot[] = ['blade', 'shoulders', 'back', 'jets', 'core', 'arms', 'legs'];
const relic = (slot: Slot, level = 1) => made(slot, 'mute', 'proto', level);
const cost = (worn: Outfit): Slot[] => SLOTS.filter((s) => seared(worn).has(s));

describe('팔이 막는 유물', () => {
  it('주조품과 단조품 팔은 하나도 막지 못한다', () => {
    for (const grade of ['stock', 'tuned'] as const) {
      const worn = wearing(made('arms', 'dawn', grade, 9), ...RELICS.filter((s) => s !== 'arms').map((s) => relic(s)));
      expect(cost(worn)).toEqual(SLOTS.filter((s) => s !== 'arms'));
    }
  });

  it('장인품 팔은 하나를, 유물 팔은 셋을 비싼 것부터 막는다', () => {
    const arms = made('arms', 'mute', 'custom');
    expect(cost(wearing(arms, relic('blade')))).toEqual([]);
    expect(cost(wearing(arms, relic('legs'), relic('blade')))).toEqual(['legs']);
    expect(cost(wearing(arms, relic('legs'), relic('jets'), relic('back')))).toEqual(['legs', 'jets']);
    expect(cost(wearing(relic('arms'), relic('blade'), relic('back')))).toEqual([]);
    expect(cost(wearing(relic('arms'), relic('blade'), relic('shoulders'), relic('back'), relic('legs')))).toEqual(['arms', 'legs']);
    // 유물 팔을 하나 더 단다고 더 치르지는 않는다
    for (const slot of SLOTS) if (slot !== 'arms') expect(cost(wearing(relic('arms'), relic(slot)))).toEqual([]);
  });

  it('여명의 유물 팔은 저보다 두 단계 높은 것까지 모두 막고, 그보다 높은 것은 막지 못한다', () => {
    const arms = made('arms', 'dawn', 'proto', 3);
    const rest = SLOTS.filter((s) => s !== 'arms');
    expect(cost(wearing(arms, ...rest.map((s) => relic(s, 5))))).toEqual([]);
    expect(cost(wearing(arms, ...rest.map((s) => relic(s, 6))))).toEqual(rest);
    expect(cost(wearing(arms, relic('blade', 6), relic('back', 5)))).toEqual(['blade']);
    expect(SLOTS.map((s) => unburnt(wearing(made(s, 'dawn', 'proto'))))).toEqual(SLOTS.map((s) => s === 'arms'));
    expect(unburnt(wearing(made('arms', 'dawn', 'custom')))).toBe(false);
  });

  it('값은 유물만 치른다. 기본 차림과 유물이 없는 차림은 치를 것이 없다', () => {
    expect(cost(outfit(issued))).toEqual([]);
    for (const grade of GRADES.filter((g) => g !== 'proto')) expect(cost(outfit((s) => made(s, 'after', grade, 20)))).toEqual([]);
  });
});

/** 자리마다 그 유물을 한 번 쓰는 법. */
const USES: readonly (readonly [Slot, string, (t: number, g: Hunt) => Partial<Intent>, number])[] = [
  ['blade', '한 번 벤다', (t) => ({ slash: t === 0 }), 0.6],
  ['blade', '모아친다', (_, g) => ({ charge: g.battle.hero.mode !== 'attack' && !g.battle.hero.ready && g.count('graze') === 0 }), 1.6],
  ['arms', '팔 포를 한 발 쏜다', (_, g) => ({ fire: g.count('shot') === 0 }), 0.8],
  ['shoulders', '구체를 띄운다', (t) => ({ pod: t === 0 }), 1],
  ['back', '등의 포를 쏜다', (t) => ({ cannon: t === 0 }), 1],
  ['jets', '피한다', (t) => ({ dash: t === 0, mx: 1 }), 0.6],
  ['core', '모아친다', (_, g) => ({ charge: g.battle.hero.mode !== 'attack' && !g.battle.hero.ready && g.count('graze') === 0 }), 1.6],
];
/** 팔이 막지 못하게 하고 그 자리의 유물을 단다. 팔은 넷째부터라야 값을 치른다. */
const burning = (slot: Slot): Outfit => (slot === 'arms' ? wearing(relic('arms'), relic('blade'), relic('shoulders'), relic('back')) : wearing(relic(slot)));

describe('쓸 때마다', () => {
  it.each(USES)('%s: %s', (slot, _, use, seconds) => {
    const g = meet({ worn: burning(slot), gap: 20 });
    g.run(seconds, (t) => use(t, g));
    const mine = g.of('sear').filter((e) => e.slot === slot);
    expect(mine).toHaveLength(1);
    const { hp, max } = g.battle.hero;
    expect(max - hp).toBeCloseTo(g.of('sear').reduce((n, e) => n + e.cost, 0), 9);
    // 한 번은 가볍고, 한 판이 쌓여야 무겁다
    expect(mine[0]!.cost / max).toBeGreaterThan(0.0003);
    expect(mine[0]!.cost / max).toBeLessThan(0.03);
  });

  it('돌격과 걷어차기도 추진기와 다리의 값을 치른다', () => {
    const g = meet({ worn: wearing(relic('jets'), relic('legs')), gap: 40 });
    g.run(3, () => ({ assault: true }), () => g.count('kick') > 0);
    expect(new Set(g.of('sear').map((e) => e.slot))).toEqual(new Set(['jets', 'legs']));
  });

  it('유물을 달지 않은 자리와 팔이 막아 준 유물은 아무리 써도 바래지 않는다', () => {
    const calm = [outfit(issued), wearing(made('arms', 'after', 'custom'), relic('blade')), outfit((s) => made(s, 'dawn', 'proto'))];
    for (const worn of calm) {
      const g = meet({ worn });
      g.run(6, (t) => ({ ...mash(t), fire: true, pod: true, cannon: true, dash: Math.floor(t * 60) % 50 === 0, mx: 1 }), () => {
        g.battle.foe.poise = g.battle.foe.guard;
        return false;
      });
      expect(g.count('hit') + g.count('shot')).toBeGreaterThan(20);
      expect([g.count('sear'), g.battle.hero.hp]).toEqual([0, g.battle.hero.max]);
    }
  });

  it('탄창을 비우면 치르는 값은 계열마다 한 발의 수가 달라도 같다', () => {
    const spent = (['mute', 'after'] as const).map((line) => {
      const g = meet({ worn: wearing(made('arms', line, 'proto'), relic('blade'), relic('shoulders'), relic('back')), gap: 40 });
      g.run(9, () => ({ fire: true }), () => g.battle.rack.reloading);
      return g.of('sear').reduce((n, e) => n + e.cost, 0) / g.battle.hero.max;
    });
    expect(spent[0]).toBeCloseTo(spent[1]!, 9);
    expect(spent[0]).toBeGreaterThan(0.01);
  });

  it('에너지가 없어 쓰지 못한 것은 값을 치르지 않는다', () => {
    const g = meet({ worn: wearing(relic('jets')) });
    g.battle.energy.spend(1e3);
    g.run(0.3, (t) => ({ dash: t === 0, mx: 1 }));
    expect([g.count('dash'), g.count('sear')]).toEqual([0, 0]);
  });
});

/** 팔이 막지 못하는 유물 여섯. */
const HEAVY = wearing(...RELICS.filter((s) => s !== 'arms').map((s) => relic(s)));
/** 가진 것을 쉬지 않고 모두 쓴다. */
const spree = (t: number): Partial<Intent> => ({ ...mash(t), fire: true, pod: true, cannon: true, dash: Math.floor(t * 60) % 70 === 0, mx: Math.sin(t) });

describe('바랜 내구', () => {
  it('값만으로는 쓰러지지 않지만, 바랜 몸은 작은 것에도 쓰러진다', () => {
    const g = meet({ worn: HEAVY });
    g.battle.hero.hp = 2;
    g.run(12, spree, () => {
      g.battle.foe.poise = g.battle.foe.guard;
      return false;
    });
    expect(g.count('sear')).toBeGreaterThan(0);
    expect(g.battle.hero.hp).toBeGreaterThanOrEqual(1);
    expect(g.battle.hero.mode).not.toBe('down');
    // 한 번 버티는 어깨의 특성이 없으면 총알 하나에 쓰러진다
    const bare = meet({ worn: wearing(relic('blade')) });
    bare.battle.hero.hp = 1.2;
    bare.run(1, (t) => ({ slash: t === 0 }));
    expect(bare.battle.hero.mode).not.toBe('down');
    bare.battle['spared'] = true;
    bare.battle['rattle'](7, 1, bare.hero.position.clone(), new Vector3(0, 0, 1), 'slug');
    expect(bare.battle.hero.mode).toBe('down');
  });

  it('시간이 지나면 조금씩 굳어 영영 잃는다. 쉬어도 쓰는 중에도 같은 빠르기다', () => {
    const left = (use: (t: number) => Partial<Intent>, seconds: number): number => {
      const g = meet({ worn: wearing(made('legs', 'dawn')) });
      Object.assign(g.battle.hero, { hp: 50, pale: 40 });
      g.walk(seconds, () => use(g.battle.time));
      return g.battle.hero.pale / 40;
    };
    const idle = [0, 2, 4, 8, 16].map((s) => left(() => ({}), s));
    expect(idle[0]).toBe(1);
    for (let i = 1; i < idle.length; i++) expect(idle[i]!).toBeLessThan(idle[i - 1]!);
    // 8초면 3분의 1쯤, 그 두 배면 열에 하나쯤 남는다
    expect(idle[3]).toBeGreaterThan(0.3);
    expect(idle[3]).toBeLessThan(0.45);
    expect(idle[4]).toBeLessThan(0.2);
    expect(left(() => ({ fire: true, mx: 1 }), 4)).toBeCloseTo(idle[2]!, 2);
  });

  it.each(FOES)('%s를 무너뜨리면 아직 굳지 않은 것이 모두 돌아온다', (kind) => {
    const g = meet({ kind, worn: HEAVY, gap: 11 });
    Object.assign(g.battle.foe, { poise: 1e6, guard: 1e6 });
    g.run(3, spree, () => g.battle.hero.pale > 5);
    g.recover();
    const { hp, pale, max } = g.battle.hero;
    expect(pale).toBeGreaterThan(3);
    g.battle['topple']();
    expect(g.battle.hero.hp).toBeCloseTo(hp + pale, 9);
    expect(g.battle.hero.pale).toBeCloseTo(0, 9);
    expect(g.of('absolve').at(-1)!.amount).toBeCloseTo(pale, 9);
    // 굳은 것은 돌아오지 않는다
    expect(g.battle.hero.hp).toBeLessThan(max);
  });

  it('쓰러뜨려도 돌아오고, 부순 잡졸은 조금만 돌려준다', () => {
    const g = meet({ worn: wearing(relic('blade')), gap: 11 });
    g.gasp();
    g.fell();
    Object.assign(g.battle.hero, { hp: 50, pale: 30 });
    g.run(2, mash, () => g.battle.foe.mode === 'fall');
    expect(g.battle.hero.hp).toBeGreaterThan(75);
    const h = meet({ worn: wearing(relic('blade')), gap: 60 });
    Object.assign(h.battle.hero, { hp: 50, pale: 30 });
    const drone = h.battle.troops.deploy('drone', h.hero.position.x, h.hero.position.z - 20, 0);
    h.battle.troops.wound(drone, { damage: 1e6, impact: 0, at: drone.at.clone(), dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    expect(h.battle.hero.hp).toBeCloseTo(50 + h.battle.hero.max * 0.03, 1);
    // 문지기 거상을 무너뜨리면 모두 돌아온다
    const beast = h.battle.troops.deploy('bastion', h.hero.position.x, h.hero.position.z - 30, 0);
    h.run(1.2);
    h.battle.troops.wound(beast, { damage: 0, impact: 1e6, at: beast.at.clone(), dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    expect(h.battle.hero.pale).toBeCloseTo(0, 9);
    expect(h.battle.hero.hp).toBeGreaterThan(74);
  });

  it('유물을 많이 달수록, 쉬지 않고 쓴 뒤에 잃은 것이 많다', () => {
    const lost = (...slots: Slot[]): number => {
      const g = meet({ worn: wearing(...slots.map((s) => relic(s))), over: { traits: new Set() } });
      g.run(12, spree, () => {
        g.battle.foe.poise = g.battle.foe.guard;
        return false;
      });
      const { hp, pale, max } = g.battle.hero;
      return (max - hp - pale) / max;
    };
    const steps = [[], ['blade'], ['blade', 'shoulders'], ['blade', 'shoulders', 'back'], ['blade', 'shoulders', 'back', 'jets']] as Slot[][];
    const all = steps.map((s) => lost(...s));
    expect(all[0]).toBeCloseTo(0, 9);
    for (let i = 1; i < all.length; i++) expect(all[i]!, steps[i]!.join('+')).toBeGreaterThan(all[i - 1]!);
  });

  it('바랜 것은 잃은 내구의 일부다. 수리한 뒤에도 둘을 더해 최대를 넘지 않는다', () => {
    const g = meet({ worn: HEAVY });
    let over = 0;
    g.run(20, (t) => ({ ...spree(t), mend: Math.floor(t * 60) % 240 === 239 }), () => {
      g.battle.foe.poise = g.battle.foe.guard;
      const { hp, pale, max } = g.battle.hero;
      over = Math.max(over, hp + pale - max);
      return false;
    });
    expect(g.count('mend')).toBeGreaterThan(0);
    expect(over).toBeLessThan(1e-6);
  });

  it('여명을 셋 맞춰 간파로 내구를 되찾은 뒤에도 그렇다', () => {
    const g = meet({ worn: wearing(relic('blade'), made('shoulders', 'dawn'), made('legs', 'dawn'), made('jets', 'dawn')), gap: 14 });
    const { max } = g.battle.hero;
    Object.assign(g.battle.hero, { hp: max * 0.85, pale: max * 0.15 });
    g.send('slam', 14);
    g.run(4, g.sidestep(), () => g.count('evade') > 0);
    expect(g.of('trait').map((e) => e.trait)).toContain('mend');
    expect(g.battle.hero.hp + g.battle.hero.pale).toBeLessThanOrEqual(max + 1e-6);
  });
});

it('유물은 치르는 값만큼 세다. 같은 단계의 장인품보다 능력치가 높고 특성이 하나 더 있다', () => {
  for (const slot of SLOTS) {
    const [good, best] = (['custom', 'proto'] as const).map((grade) => tune(wearing({ ...made(slot, 'mute', grade, 5), bonuses: [] }))) as [Tune, Tune];
    expect(best[SLOT[slot].main]).toBeGreaterThan(good[SLOT[slot].main] * 1.1);
    expect([...best.traits]).toEqual([...good.traits, SLOT[slot].trait]);
  }
});
