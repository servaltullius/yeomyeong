// 무게와 전력. 무엇을 실었는지가 몸놀림으로 드러나야 하고, 한도를 넘긴 값은 정한 쪽으로만 치러야 한다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import type { Intent } from '../src/game/battle';
import { build, draw, EVEN, hold, mass, supply, type Build } from '../src/parts/build';
import { LINES, MODS, SLOTS, type Line, type Mod, type Slot } from '../src/parts/catalog';
import { issued, outfit, power, tune, type Outfit, type Part } from '../src/parts/part';
import { made, meet, wearing } from './hunting';

const piece = (slot: Slot, line: Line, mod?: Mod): Part => ({ ...issued(slot), line, ...(mod ? { mod } : {}) });
const all = (line: Line, mod?: Mod): Outfit => outfit((s) => piece(s, line, mod));
/** 계열의 모든 조합 2187가지. */
const EVERY: readonly Outfit[] = Array.from({ length: LINES.length ** SLOTS.length }, (_, n) => outfit((s) => piece(s, LINES[Math.floor(n / LINES.length ** SLOTS.indexOf(s)) % LINES.length]!)));
/** 계열과 개조를 마구 섞은 차림. */
const MIXED: readonly Outfit[] = (() => {
  const random = rng(4);
  const pick = <T,>(from: readonly T[]): T => from[Math.floor(random() * from.length)]!;
  return Array.from({ length: 3000 }, () => outfit((s) => piece(s, pick(LINES), pick([undefined, ...MODS]))));
})();
const change = (worn: Outfit, slot: Slot, mod: Mod): Outfit => {
  const { mod: _, ...bare } = worn[slot];
  return { ...worn, [slot]: { ...bare, mod } };
};
const bare = (worn: Outfit, slot: Slot): Outfit => {
  const { mod: _, ...rest } = worn[slot];
  return { ...worn, [slot]: rest };
};
/** 무게가 정하는 것 가운데 클수록 좋은 것과 작을수록 좋은 것. 무거워서 좋아지는 것은 따로 둔다. */
const LIVELY = ['push', 'turn', 'climb', 'reach'] as const satisfies readonly (keyof Build)[];
const SLUGGISH = ['rest', 'stall'] as const satisfies readonly (keyof Build)[];
const SOLID = ['firm', 'boot'] as const satisfies readonly (keyof Build)[];
const CHARGED = ['regen', 'reload'] as const satisfies readonly (keyof Build)[];

describe('기본 차림', () => {
  it('배율이 모두 정확히 1이고, 한도를 넘지 않는다', () => {
    const b = build(outfit(issued));
    for (const key of [...LIVELY, ...SOLID, ...CHARGED, 'rest', 'burn', 'wait'] as const) expect([key, b[key]]).toEqual([key, 1]);
    expect([b.capacity, b.stall, b.over]).toEqual([100, 0, 0]);
    expect(b.spare).toBeGreaterThan(0);
    expect(b).toEqual(EVEN);
  });

  it('등급과 단계는 무게와 전력을 바꾸지 않는다', () => {
    for (const line of LINES) expect(build(outfit((s) => made(s, line, 'proto', 30)))).toEqual(build(all(line)));
  });
});

describe('계열의 성격', () => {
  it('묵언은 무겁고 굳세며, 잔광은 가볍고 전력을 많이 먹는다', () => {
    const [dawn, mute, after] = LINES.map((l) => build(all(l))) as [Build, Build, Build];
    expect([after.weight < dawn.weight, dawn.weight < mute.weight]).toEqual([true, true]);
    expect([after.firm < dawn.firm, dawn.firm < mute.firm]).toEqual([true, true]);
    expect([after.turn > dawn.turn, dawn.turn > mute.turn]).toEqual([true, true]);
    expect([after.rest < dawn.rest, dawn.rest < mute.rest]).toEqual([true, true]);
    expect(after.use).toBeGreaterThan(dawn.use * 1.3);
    // 화로가 담는 양은 많지만 바닥난 뒤에 늦게 차거나, 적지만 곧바로 찬다
    expect([after.capacity < dawn.capacity, dawn.capacity < mute.capacity, after.wait < dawn.wait, dawn.wait < mute.wait]).toEqual([true, true, true, true]);
  });

  it('한 계열로 맞춘 차림은 무게도 전력도 한도 안이다', () => {
    for (const line of LINES) {
      const b = build(all(line));
      expect([line, b.over, b.stall, b.reload, b.spare >= 0]).toEqual([line, 0, 0, 1, true]);
    }
  });

  it('욕심내어 섞으면 한도를 넘는다. 묵언의 몸을 잔광의 다리에 싣거나, 잔광의 무기를 여명의 화로에 물리면 그렇다', () => {
    expect(build({ ...all('mute'), legs: piece('legs', 'after') }).over).toBeGreaterThan(0.3);
    expect(build({ ...all('after'), core: piece('core', 'dawn') }).spare).toBeLessThan(0);
    // 넘는 조합이 드물지 않지만, 넘지 않고 섞을 길이 더 많다
    const heavy = EVERY.filter((w) => build(w).over > 0).length / EVERY.length;
    const hungry = EVERY.filter((w) => build(w).spare < 0).length / EVERY.length;
    for (const share of [heavy, hungry]) {
      expect(share).toBeGreaterThan(0.04);
      expect(share).toBeLessThan(0.5);
    }
  });
});

describe('한도를 넘으면', () => {
  it('짐이 무거워질수록 둔해지기만 하고, 대신 굳세진다', () => {
    for (const worn of MIXED) for (const slot of SLOTS) {
      if (slot === 'core') continue;
      // 전력은 그대로 두고 무게만 덜어 본다
      const [heavy, light] = [build(bare(worn, slot)), build(change(worn, slot, 'light'))];
      expect(light.weight).toBeLessThan(heavy.weight);
      for (const key of LIVELY) expect(light[key], key).toBeGreaterThan(heavy[key]);
      for (const key of SLUGGISH) expect(light[key], key).toBeLessThanOrEqual(heavy[key] + 1e-9);
      for (const key of SOLID) expect(light[key], key).toBeLessThan(heavy[key]);
      for (const key of [...CHARGED, 'spare', 'capacity', 'wait', 'burn'] as const) expect(light[key], key).toBe(heavy[key]);
    }
  });

  it('무게가 같아도 다리가 받치지 못하면 느려지고, 오르지 못하고, 회피가 늦고, 내려앉아 굳는다', () => {
    for (const worn of MIXED) {
      const b = build(worn);
      expect([b.over > 0, b.stall > 0]).toEqual([b.over > 0, b.over > 0]);
      if (b.over === 0) continue;
      // 넘은 만큼의 값을 뺀, 무게만의 몫
      const own = { push: b.push * (b.weight / EVEN.weight) ** 0.5, rest: b.rest / (b.weight / EVEN.weight) ** 0.35 };
      const free = build(all(worn.jets.line));
      expect(own.push).toBeLessThan(free.push * (free.weight / EVEN.weight) ** 0.5);
      expect(own.rest).toBeGreaterThan(free.rest / (free.weight / EVEN.weight) ** 0.35);
    }
  });

  it('전력이 모자랄수록 에너지와 무기가 느리게 차기만 하고, 몸놀림은 그대로다', () => {
    for (const worn of MIXED) for (const slot of SLOTS) {
      if (slot === 'core') continue;
      const [hungry, thrifty] = [build(bare(worn, slot)), build(change(worn, slot, 'save'))];
      expect(thrifty.spare).toBeGreaterThan(hungry.spare);
      for (const key of CHARGED) expect(thrifty[key], key).toBeGreaterThanOrEqual(hungry[key]);
      for (const key of [...LIVELY, ...SLUGGISH, ...SOLID, 'weight', 'over'] as const) expect(thrifty[key], key).toBe(hungry[key]);
    }
    for (const worn of MIXED) {
      const { spare, reload, regen } = build(worn);
      expect(reload < 1).toBe(spare < 0);
      if (spare < 0) expect(regen).toBeLessThan(0.6);
    }
  });

  it('아무리 욕심내도 움직이고 쏠 수는 있다', () => {
    for (const worn of [...EVERY, ...MIXED]) {
      const b = build(worn);
      for (const key of [...LIVELY, ...SOLID, ...CHARGED]) {
        expect(b[key], key).toBeGreaterThanOrEqual(0.2);
        expect(b[key], key).toBeLessThan(2);
      }
      expect(b.rest).toBeLessThan(3);
      expect(b.stall).toBeLessThanOrEqual(0.5);
    }
  });
});

describe('개조', () => {
  it('어느 자리에 무엇을 하든 얻는 것과 잃는 것이 함께 있다', () => {
    for (const slot of SLOTS) for (const line of LINES) {
      const p = piece(slot, line);
      const ratio = (mod: Mod) => {
        const q = piece(slot, line, mod);
        return { power: power(q) / power(p), mass: mass(q) / mass(p), draw: slot === 'core' ? supply(p) / supply(q) : draw(q) / draw(p) };
      };
      // 경량은 무게만, 절전은 전력만 덜고, 둘 다 힘을 조금 잃는다
      const [light, save, over] = MODS.map(ratio) as [ReturnType<typeof ratio>, ReturnType<typeof ratio>, ReturnType<typeof ratio>];
      expect([light.power < 1, light.mass < 0.8, light.draw]).toEqual([true, true, 1]);
      expect([save.power < 1, save.mass, save.draw < 0.95]).toEqual([true, 1, true]);
      // 강화는 힘을 얻고 무게와 전력으로 갚는다
      expect([over.power > 1, over.mass > 1.1, over.draw > 1.1]).toEqual([true, true, true]);
    }
  });

  it('다리를 깎아도 받치는 무게는 그대로다', () => {
    for (const line of LINES) for (const mod of MODS) expect(hold(piece('legs', line, mod))).toBe(hold(piece('legs', line)));
  });

  it('무거워 넘친 차림은 경량으로, 전력이 모자란 차림은 절전으로 한도 안에 들일 수 있다', () => {
    const heavy = { ...all('mute'), legs: piece('legs', 'dawn') };
    expect([build(heavy).over > 0, build({ ...heavy, back: piece('back', 'mute', 'light'), shoulders: piece('shoulders', 'mute', 'light'), core: piece('core', 'mute', 'light') }).over]).toEqual([true, 0]);
    const hungry = { ...all('after'), core: piece('core', 'dawn') };
    expect([build(hungry).spare < 0, build({ ...hungry, arms: piece('arms', 'after', 'save'), back: piece('back', 'after', 'save') }).spare > 0]).toEqual([true, true]);
  });
});

describe('싸움에서 느껴지는 것', () => {
  /** 다리가 받치지 못하는 차림과, 화로가 대지 못하는 차림. */
  const heavy = { ...all('mute'), legs: piece('legs', 'after') };
  const hungry = wearing(piece('arms', 'after'), piece('shoulders', 'after'), piece('back', 'after'), piece('blade', 'after'));

  const fight = (worn: Outfit) => meet({ worn, gap: 70, over: { traits: new Set(), hull: 1e3 } });

  it('무거운 몸은 느리고, 회피가 짧고 더디다', () => {
    const feel = (worn: Outfit) => {
      const g = fight(worn);
      let top = 0;
      g.run(2, () => ({ mx: 1 }), () => {
        top = Math.max(top, Math.hypot(g.hero.velocity.x, g.hero.velocity.z));
        return false;
      });
      const h = fight(worn);
      const from = h.hero.position.clone();
      h.run(2, (t) => ({ dash: t === 0, mx: 1 }), () => h.battle.time > 0 && h.count('dash') > 0 && h.battle.hero.mode !== 'dash');
      const far = h.hero.position.distanceTo(from);
      const k = fight(worn);
      k.run(6, () => ({ dash: true, mx: 1 }), () => k.count('dash') === 2);
      return { top, far, wait: k.battle.time };
    };
    const [light, even, load] = [all('after'), outfit(issued), heavy].map(feel) as [ReturnType<typeof feel>, ReturnType<typeof feel>, ReturnType<typeof feel>];
    expect([light.top > even.top, even.top > load.top * 1.2]).toEqual([true, true]);
    expect([light.far > even.far, even.far > load.far]).toEqual([true, true]);
    expect(load.wait).toBeGreaterThan(even.wait);
    expect(even.wait).toBeGreaterThan(light.wait);
  });

  it('받치지 못하는 몸은 내려앉은 자리에서 잠깐 발이 묶인다', () => {
    const after = (worn: Outfit): number => {
      const g = fight(worn);
      g.run(0.5, () => ({ rise: true }));
      const landed = (): boolean => g.of('touch').some((e) => e.who === 'hero');
      g.run(4, () => ({}), landed);
      expect(landed()).toBe(true);
      const from = g.battle.time;
      g.run(2, () => ({ mx: 1 }), () => Math.hypot(g.hero.velocity.x, g.hero.velocity.z) > 15);
      return g.battle.time - from;
    };
    expect(after(heavy)).toBeGreaterThan(after(all('mute')) + 0.2);
  });

  it('전력이 모자라면 무기가 늦게 차고, 에너지도 늦게 돌아온다', () => {
    const waits = (worn: Outfit) => {
      const g = fight(worn);
      const use = (intent: Partial<Intent>, mount: 'pod' | 'cannon'): number => {
        g.run(3, () => intent, () => g.battle.rack.ready(mount) < 1);
        const from = g.battle.time;
        g.run(20, () => ({}), () => g.battle.rack.ready(mount) === 1);
        return g.battle.time - from;
      };
      const pod = use({ pod: true }, 'pod');
      g.battle.energy.left = 1;
      const from = g.battle.time;
      g.run(20, () => ({}), () => g.battle.energy.left >= g.battle.energy.full * 0.99);
      return { pod, energy: g.battle.time - from };
    };
    const fed = waits({ ...hungry, core: piece('core', 'mute') });
    const poor = waits({ ...hungry, core: piece('core', 'mute', 'over') });
    expect(build({ ...hungry, core: piece('core', 'mute') }).spare).toBeGreaterThan(0);
    expect(build({ ...hungry, core: piece('core', 'mute', 'over') }).spare).toBeLessThan(0);
    expect(poor.pod).toBeGreaterThan(fed.pod * 1.02);
    expect(poor.energy).toBeGreaterThan(fed.energy);
  });

  it('달리는 속도와 회피 대기에는 무게가 곱해져 나오고, 정한 선을 넘지 않는다', () => {
    for (const worn of EVERY) {
      const t = tune(worn);
      expect(t.boost).toBeCloseTo(Math.min(t.body.push, 1.3), 9);
      expect(t.cool).toBeCloseTo(Math.max(t.body.rest, 0.72), 9);
    }
  });
});
