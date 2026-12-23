// 싸우는 동안 화면이 알려야 할 것이 규칙과 어긋나지 않는지 본다.
import { describe, expect, it } from 'vitest';
import { FOE } from '../src/game/foes';
import { GRAFT } from '../src/game/drops';
import { armed, offers, opening, vitals } from '../src/game/readout';
import { wayTo } from '../src/game/seams';
import { LORE } from '../src/lore';
import { name } from '../src/parts/part';
import { made, meet, TEARS, wearing } from './hunting';

describe('여명의 몸', () => {
  it('화로가 담는 양이 달라도 가득 차면 1이다', () => {
    for (const line of ['dawn', 'mute', 'after'] as const) {
      const { battle } = meet({ worn: wearing(made('core', line)) });
      battle.energy.reset();
      expect(vitals(battle).energy, line).toBe(1);
    }
  });

  it('바랜 내구는 남은 내구에 이어지고, 둘을 더해도 막대를 넘지 않는다', () => {
    const { battle } = meet();
    Object.assign(battle.hero, { hp: battle.hero.max * 0.6, pale: battle.hero.max * 0.1 });
    expect(vitals(battle)).toMatchObject({ share: 0.6, pale: expect.closeTo(0.1) });
    battle.hero.pale = battle.hero.max;
    const { share, pale } = vitals(battle);
    expect(share + pale).toBeLessThanOrEqual(1);
  });
});

describe('빛나는 이음매', () => {
  it('선 쪽의 자리와, 그것을 뜯으면 상대가 잃는 공격을 알린다', () => {
    for (const kind of ['mute', 'after'] as const) {
      const g = meet({ kind });
      expect(opening(g.battle)).toBeNull();
      g.fell(wayTo('back'));
      expect(opening(g.battle)).toEqual({ slot: 'back', lit: true, crack: 0, loses: LORE.losses[kind].back });
    }
  });

  it('자리마다 정말 잃는 공격이 있다', () => {
    for (const [kind, { attacks, arms }] of Object.entries(FOE)) {
      const needed = new Set([...Object.values(attacks).map((a) => a.needs), ...arms.map((a) => a.needs)]);
      for (const slot of TEARS) expect(needed.has(slot), `${kind} ${slot}`).toBe(true);
    }
  });
});

describe('떨어진 부품', () => {
  const torn = () => {
    const g = meet();
    g.fell(wayTo('arms'));
    g.flash();
    g.recover();
    const drop = g.battle.drops.list[0]!;
    g.walk(2, () => ({}), () => drop.age >= drop.flight);
    return { ...g, drop };
  };

  it('날아가는 동안에는 알리지 않는다', () => {
    const g = meet();
    g.fell(wayTo('arms'));
    g.flash();
    expect(g.battle.drops.list).toHaveLength(1);
    expect(offers(g.battle)).toEqual([]);
  });

  it('닿지 않으면 자리만, 닿으면 누른 만큼까지 알린다', () => {
    const { battle, hero, drop, walk } = torn();
    hero.position.copy(drop.at).x += GRAFT.reach + 6;
    expect(offers(battle)).toMatchObject([{ part: drop.part, near: false, full: 0, on: false, better: true }]);
    hero.position.copy(drop.at).x += 3;
    hero.velocity.set(0, 0, 0);
    expect(offers(battle)[0]!.near).toBe(true);
    walk(GRAFT.seconds / 2, () => ({ graft: true }));
    const [half] = offers(battle);
    expect(half!.on).toBe(true);
    expect(half!.full).toBeGreaterThan(0.3);
    expect(half!.full).toBeLessThan(0.8);
  });

  it('박으면 목록에서 빠지고 무기 이름과 탄이 곧바로 바뀐다', () => {
    const { battle, hero, drop, walk } = torn();
    const before = armed(battle, 'gun').name;
    hero.position.copy(drop.at).x += 3;
    hero.velocity.set(0, 0, 0);
    walk(3, () => ({ graft: true }), () => battle.worn.arms === drop.part);
    expect(offers(battle)).toEqual([]);
    const now = armed(battle, 'gun');
    expect(now.name).toBe(LORE.weapons.gun.mute.name);
    expect(now.name).not.toBe(before);
    expect(now.rounds![0]).toBe(now.rounds![1]);
  });
});

it('유물 무기는 제 이름으로 부른다', () => {
  const blade = made('blade', 'mute', 'proto');
  expect(armed(meet({ worn: wearing(blade) }).battle, 'blade')).toMatchObject({ name: name(blade), relic: true });
  expect(armed(meet().battle, 'blade')).toMatchObject({ name: LORE.blades.dawn, relic: false });
});
