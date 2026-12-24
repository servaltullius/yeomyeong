// 박기. 떨어진 부품은 지금 달 수 있는 기회이고, 박은 뒤의 몸은 처음부터 그것을 달고 나온 몸과 같아야 한다.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { Intent } from '../src/game/battle';
import { GRAFT } from '../src/game/drops';
import { LINES, SLOTS, type Grade, type Line, type Slot } from '../src/parts/catalog';
import { issued, outfit, type Outfit, type Part } from '../src/parts/part';
import { made, mash, meet, wearing, type Hunt, type Meeting } from './hunting';

/** 규칙이 한 번에 나아가는 가장 긴 시간. */
const STEP = 1 / 120;
const HOLD = (): Partial<Intent> => ({ graft: true });

/** 여명의 발 앞에 부품들을 떨어뜨려 둔 싸움. */
function offered(parts: readonly Part[], how: Meeting = {}): Hunt {
  const g = meet({ gap: 60, ...how });
  const { battle, hero } = g;
  parts.forEach((p, i) => battle.drops.launch(p, true, hero.position.clone().setY(2), hero.position.clone().add(new Vector3(i * 2, 0, 3))));
  g.run(2, () => ({}), () => g.count('settle') === parts.length);
  g.events.length = 0;
  return g;
}
/** 박힐 때까지 누르고 있는다. 걸린 시간을 돌려준다. */
const graft = (g: Hunt, fps = 60): number => {
  const from = g.count('graft');
  const took = g.walk(3, HOLD, () => g.count('graft') > from, fps);
  expect(g.count('graft')).toBe(from + 1);
  return took;
};
const blade = made('blade', 'mute');

describe('누르고 있기', () => {
  it('누르고 있으면 정한 시간 뒤에 박히고, 부품마다 시간이 다르지 않다', () => {
    for (const slot of SLOTS) for (const line of LINES) {
      const part = made(slot, line, 'proto', 3);
      const g = offered([part]);
      const took = graft(g);
      expect(took).toBeGreaterThan(GRAFT.seconds - 1e-9);
      expect(took).toBeLessThan(GRAFT.seconds + STEP + 1e-9);
      expect(g.of('grip')).toMatchObject([{ id: part.id }]);
      expect(g.of('graft')).toMatchObject([{ part, was: issued(slot) }]);
      expect(g.battle.worn).toEqual(wearing(part));
      expect([g.battle.drops.list.length, g.battle.hero.graft]).toEqual([0, null]);
    }
  });

  it('1초에 몇 번을 그려도 박히는 데 걸리는 시간은 한 걸음 안에서 같다', () => {
    const took = [30, 60, 144].map((fps) => graft(offered([blade]), fps));
    expect(Math.max(...took) - Math.min(...took)).toBeLessThan(STEP + 1e-9);
    for (const t of took) expect(Math.abs(t - GRAFT.seconds)).toBeLessThan(STEP + 1e-9);
  });

  it('손을 떼면 채운 만큼이 천천히 줄고, 다시 누르면 이어진다', () => {
    const g = offered([blade]);
    g.walk(0.5, HOLD);
    g.walk(0.2, () => ({}));
    expect(g.battle.hero.graft).toMatchObject({ on: false });
    expect(g.battle.hero.graft!.t).toBeCloseTo(0.3, 1);
    expect(g.count('slack')).toBe(0);
    expect(Math.abs(graft(g) - 0.4)).toBeLessThan(STEP * 3);
  });

  it('채운 만큼보다 오래 떼고 있으면 놓쳐서 처음부터다', () => {
    const g = offered([blade]);
    g.walk(0.3, HOLD);
    g.walk(0.4, () => ({}));
    expect(g.battle.hero.graft).toBeNull();
    expect(g.of('slack')).toMatchObject([{ hurt: false }]);
    expect(Math.abs(graft(g) - GRAFT.seconds)).toBeLessThan(STEP + 1e-9);
  });

  it('손이 닿지 않거나 아직 머리 위로 높이 날아오는 것은 잡히지 않는다', () => {
    const far = offered([blade]);
    far.hero.position.x += GRAFT.reach + 1;
    far.walk(1.5, HOLD);
    expect([far.count('grip'), far.count('graft')]).toEqual([0, 0]);
    const g = meet({ gap: 60 });
    g.battle.drops.launch(blade, true, g.hero.position.clone().setY(24), g.hero.position.clone());
    const [drop] = g.battle.drops.list;
    g.walk(3, HOLD, () => g.count('grip') > 0);
    expect(drop!.age).toBeGreaterThan(GRAFT.snatch.from);
    expect(drop!.at.y - g.hero.position.y).toBeGreaterThan(GRAFT.snatch.high - 1);
    expect(drop!.at.y - g.hero.position.y).toBeLessThanOrEqual(GRAFT.snatch.high);
  });

  it('여럿이면 보는 쪽의 것부터 하나씩 박히고, 대던 것을 바꾸지 않는다', () => {
    const [near, wide] = [made('blade', 'mute'), made('arms', 'after')];
    const g = offered([near, wide]);
    g.walk(0.3, HOLD);
    expect(g.battle.hero.graft).toMatchObject({ id: near.id });
    // 다른 쪽을 보아도 대던 것이 이어진다
    g.walk(0.2, () => ({ graft: true, look: Math.PI / 2 }));
    expect(g.battle.hero.graft).toMatchObject({ id: near.id });
    graft(g);
    graft(g);
    expect(g.of('graft').map((e) => e.part.id)).toEqual([near.id, wide.id]);
    expect(g.battle.worn).toEqual(wearing(near, wide));
  });
});

describe('누르는 동안', () => {
  it('느리게 움직이고, 떼면 제 빠르기로 돌아온다', () => {
    const speed = (graft: boolean): number => {
      const g = offered([blade]);
      let top = 0;
      g.walk(0.6, () => ({ graft, mx: 1 }), () => {
        if (!graft || g.battle.grafting) top = Math.max(top, Math.hypot(g.hero.velocity.x, g.hero.velocity.z));
        return false;
      });
      return top;
    };
    expect(speed(true)).toBeLessThan(speed(false) * (GRAFT.walk + 0.05));
    expect(speed(true)).toBeGreaterThan(3);
  });

  it('팔 포는 쉬지만 구체는 나간다', () => {
    const g = offered([blade]);
    g.run(0.5, () => ({ fire: true }));
    const guns = (): number => g.of('shot').filter((e) => e.mount === 'gun').length;
    expect(guns()).toBeGreaterThan(1);
    const from = guns();
    g.walk(0.6, () => ({ graft: true, fire: true, pod: true }));
    expect(guns()).toBe(from);
    expect(g.of('shot').some((e) => e.mount === 'pod')).toBe(true);
    g.walk(1, () => ({ fire: true }));
    expect(guns()).toBeGreaterThan(from);
  });

  it('회피는 되고, 피하는 동안 채운 만큼이 줄 뿐이다', () => {
    const g = offered([blade]);
    g.walk(0.5, HOLD);
    g.walk(0.1, () => ({ graft: true, dash: true, mz: 1 }));
    expect([g.count('dash'), g.battle.hero.mode]).toEqual([1, 'dash']);
    expect(g.battle.hero.graft!.t).toBeLessThan(0.5);
    expect(g.battle.hero.graft!.t).toBeGreaterThan(0.3);
    expect(g.count('slack')).toBe(0);
  });
});

describe('낚아채기', () => {
  it('날아오는 것을 잡으면 떨어지지 않고, 땅에서 주울 때의 절반 만에 박힌다', () => {
    const g = meet({ gap: 60 });
    g.battle.drops.launch(blade, true, g.hero.position.clone().setY(8), g.hero.position.clone());
    g.walk(0.3, () => ({}));
    const took = graft(g);
    expect(g.of('grip')).toMatchObject([{ id: blade.id, snatched: true }]);
    expect(took).toBeCloseTo(GRAFT.seconds - GRAFT.snatch.ahead, 1);
    expect(g.count('settle')).toBe(0);
  });

  it('쥐었다가 놓으면 마저 떨어지고, 땅에서 다시 주울 수 있다', () => {
    const g = meet({ gap: 60 });
    g.battle.drops.launch(blade, true, g.hero.position.clone().setY(8), g.hero.position.clone());
    g.walk(0.3, () => ({}));
    g.walk(0.1, HOLD);
    g.walk(2, () => ({}), () => g.count('settle') > 0);
    expect([g.count('settle'), g.count('graft')]).toEqual([1, 0]);
    graft(g);
  });

  it('뜯은 칼을 다 거두기 전에 손을 뻗어, 상대가 아직 무너져 있을 때 박는다', () => {
    const g = meet();
    g.fell(0, 11);
    g.run(3, (t) => ({ slash: Math.floor(t * 60) % 6 === 0 }), () => g.count('tear') > 0);
    // 뜯은 순간 세상이 붙들린 만큼은 상대도 함께 멎어 있으므로 싸움이 흐른 시간으로 잰다
    const from = g.battle.time;
    g.run(3, () => ({ graft: true }), () => g.count('graft') > 0);
    expect(g.battle.time - from).toBeLessThan(0.9);
    expect(g.battle.foe.mode).toBe('stagger');
  });
});

describe('맞으면', () => {
  it('휘두른 무기에 맞으면 처음부터다', () => {
    const g = offered([blade], { gap: 14 });
    g.send('sweep', 14);
    // 닿기 직전까지 누르고 있던 것을 놓친다
    g.run(3, () => ({ graft: (g.battle.incoming?.left ?? 9) < 0.5 }), () => g.count('hurt') > 0);
    expect(g.of('hurt')).toMatchObject([{ blow: true }]);
    expect(g.of('slack')).toMatchObject([{ hurt: true }]);
    expect([g.count('graft'), g.battle.hero.graft]).toEqual([0, null]);
    g.hush();
    g.run(3, () => ({}), () => g.battle.hero.mode === 'free');
    g.battle.drops.clear();
    g.battle.drops.launch(blade, true, g.hero.position.clone().setY(1), g.hero.position.clone());
    g.run(2, () => ({}), () => g.battle.drops.list[0]!.age >= g.battle.drops.list[0]!.flight);
    expect(Math.abs(graft(g) - GRAFT.seconds)).toBeLessThan(STEP + 1e-9);
  });

  it('총알은 끊지 않는다', () => {
    for (const kind of ['mute', 'after'] as const) {
      const g = offered([blade], { kind, gap: 40 });
      g.battle['sideCool'][0] = 0;
      const bites = (): number => g.of('bite').filter((e) => e.who === 'hero').length;
      g.run(3, () => ({}), () => bites() > 0);
      const from = bites();
      const took = graft(g);
      expect(bites()).toBeGreaterThan(from);
      expect([g.count('slack'), took < GRAFT.seconds + STEP + 1e-9]).toEqual([0, true]);
    }
  });

  it('쓰러진 뒤에는 박히지 않는다', () => {
    const g = offered([blade]);
    g.walk(0.3, HOLD);
    g.battle['spared'] = true;
    g.battle['rattle'](1e6, 1, g.hero.position.clone(), new Vector3(0, 0, 1), 'slug');
    g.walk(2, HOLD);
    expect([g.battle.hero.mode, g.count('graft'), g.battle.grafting]).toEqual(['down', 0, false]);
  });
});

describe('박은 뒤의 몸', () => {
  /** 처음부터 이렇게 입고 나온 몸. */
  const born = (worn: Outfit): Hunt => meet({ worn, gap: 60 });
  const body = ({ battle }: Hunt) => ({
    tune: battle['tune'], max: battle.hero.max, full: battle.energy.full, worn: battle.worn,
    gun: battle.rack.gun, pod: battle.rack.pod, cannon: battle.rack.cannon,
  });

  it.each(SLOTS)('%s 자리에 박은 몸의 성능은 처음부터 그것을 단 몸과 같다', (slot) => {
    for (const line of LINES) for (const grade of ['stock', 'tuned', 'custom', 'proto'] as Grade[]) {
      const part = made(slot, line, grade, 4);
      const g = offered([part]);
      graft(g);
      expect(body(g)).toEqual(body(born(wearing(part))));
    }
  });

  it('다치지 않은 몸은 박은 뒤에도 가득 차 있어, 수리를 눌러도 헛되이 쓰이지 않는다', () => {
    for (const slot of SLOTS) for (const line of LINES) for (let level = 1; level <= 6; level++) {
      const g = offered([made(slot, line, 'custom', level)]);
      const { kits } = g.battle.hero;
      graft(g);
      expect(g.battle.hero.hp).toBe(g.battle.hero.max);
      g.run(0.5);
      g.run(1 / 30, () => ({ mend: true }));
      expect([g.battle.hero.kits, g.count('mend')]).toEqual([kits, 0]);
    }
  });

  it('입던 옷이 있어도, 박는 차례를 바꾸어도 같다', () => {
    const start = outfit((s) => made(s, 'after', 'tuned', 2));
    const parts = [made('legs', 'mute', 'proto', 3, 200), made('core', 'mute', 'custom', 3, 200), made('arms', 'dawn', 'proto', 3, 200), made('back', 'mute', 'custom', 3, 200)];
    const end = Object.fromEntries(SLOTS.map((s) => [s, parts.find((p) => p.slot === s) ?? start[s]])) as unknown as Outfit;
    for (const order of [parts, [...parts].reverse()]) {
      const g = offered(order, { worn: start });
      for (const _ of order) graft(g);
      expect(g.count('graft')).toBe(4);
      expect(body(g)).toEqual(body(born(end)));
    }
  });

  it('움직이고 때리는 것까지 처음부터 단 몸과 같다', () => {
    const parts = [made('blade', 'after', 'proto', 5), made('jets', 'after', 'custom', 5), made('legs', 'mute', 'custom', 5)];
    const g = offered(parts);
    for (const _ of parts) graft(g);
    const h = born(wearing(...parts));
    const feats = (x: Hunt): number[] => {
      x.battle.hero.hp = x.battle.hero.max;
      x.recover();
      x.battle.energy.reset();
      x.stand(60);
      let top = 0;
      x.run(2, () => ({ mx: 1 }), () => {
        top = Math.max(top, Math.hypot(x.hero.velocity.x, x.hero.velocity.z));
        return false;
      });
      x.recover();
      x.battle['topple']();
      x.post(0, 11);
      const from = x.battle.foe.hp;
      const hits = x.count('hit');
      x.run(2, mash, () => x.count('hit') > hits);
      return [top, from - x.battle.foe.hp];
    };
    const [mine, theirs] = [feats(g), feats(h)];
    expect(mine[0]! / theirs[0]!).toBeCloseTo(1, 2);
    expect(mine[1]).toBeCloseTo(theirs[1]!, 6);
    // 기본 차림과는 다르다
    const bare = feats(born(outfit(issued)));
    expect(mine[1]).toBeGreaterThan(bare[1]! * 1.1);
  });

  it('내구의 비율이 그대로다', () => {
    for (const part of [made('legs', 'mute', 'proto', 6), made('shoulders', 'mute', 'proto', 6), made('legs', 'after', 'stock', 1)]) {
      const g = offered([part]);
      g.battle.hero.hp = g.battle.hero.max * 0.37;
      const max = g.battle.hero.max;
      graft(g);
      expect(g.battle.hero.hp / g.battle.hero.max).toBeCloseTo(0.37, 9);
      if (part.slot === 'legs') expect(g.battle.hero.max).not.toBe(max);
    }
  });

  it('바랜 내구도 같은 비율로 남는다', () => {
    const g = offered([made('legs', 'mute', 'proto', 6)]);
    Object.assign(g.battle.hero, { hp: 60, pale: 20 });
    graft(g);
    const { hp, pale, max } = g.battle.hero;
    // 박는 동안에도 조금 굳는다
    expect(hp / max).toBeCloseTo(0.6, 9);
    expect(pale / max).toBeCloseTo(0.2 * Math.exp(-GRAFT.seconds / 8), 2);
  });
});

describe('박은 무기', () => {
  /** 무기 셋을 모두 비운다. */
  const spent = (part: Part): Hunt => {
    const g = offered([part]);
    const { x, z } = g.hero.position;
    g.run(6, () => ({ fire: true, pod: true, cannon: true }), () => g.battle.rack.reloading);
    // 쏘는 힘에 밀려난 만큼 돌아온다
    g.hero.position.set(x, 0, z);
    return g;
  };
  const WEAPONS: readonly (readonly [Slot, 'gun' | 'pod' | 'cannon'])[] = [['arms', 'gun'], ['shoulders', 'pod'], ['back', 'cannon']];

  it.each(WEAPONS)('%s 자리에 박으면 그 무기만 가득 찬 채로 온다', (slot, mount) => {
    for (const line of LINES) {
      const g = spent(made(slot, line));
      expect(WEAPONS.map(([, m]) => g.battle.rack.ready(m) < 1)).toEqual([true, true, true]);
      graft(g);
      for (const [, m] of WEAPONS) expect([m, g.battle.rack.ready(m) === 1]).toEqual([m, m === mount]);
      if (mount === 'gun') expect(g.battle.rack.left).toBe(g.battle.rack.gun.mag);
    }
  });

  it('무기가 없는 자리에 박으면 아무것도 채워지지 않는다', () => {
    const g = spent(made('legs', 'after'));
    graft(g);
    for (const [, m] of WEAPONS) expect(g.battle.rack.ready(m)).toBeLessThan(1);
  });

  it('박자마자 새 계열의 무기가 나간다', () => {
    const fires = (line: Line): string => {
      const g = offered([made('arms', line)]);
      graft(g);
      g.run(1, () => ({ fire: true }), () => g.count('shot') > 0);
      return g.of('shot')[0]!.kind;
    };
    expect(LINES.map(fires)).toEqual(['slug', 'pellet', 'bolt']);
  });
});

describe('벗겨진 부품', () => {
  it('튕겨 나가며 가까운 상대만 울린다', () => {
    const shook = (gap: number): number => {
      const g = offered([blade]);
      g.stand(gap);
      const from = g.battle.foe.poise;
      graft(g);
      return from - g.battle.foe.poise;
    };
    expect(shook(GRAFT.range - 8)).toBeCloseTo(GRAFT.impact, 6);
    expect(shook(GRAFT.range + 12)).toBe(0);
  });

  it('바닥난 균형은 그것으로도 무너진다', () => {
    const g = offered([blade]);
    g.stand(14);
    g.battle.foe.poise = 10;
    graft(g);
    expect([g.count('stagger'), g.battle.foe.mode]).toEqual([1, 'stagger']);
  });
});

describe('싸움이 끝난 뒤', () => {
  it('쓰러뜨린 상대의 무기를 박을 수 있고, 다시 싸우면 떨어진 것이 없다', () => {
    const g = meet();
    g.gasp();
    g.fell();
    g.flash();
    g.run(5, () => ({}), () => g.count('settle') > 0);
    const { prize } = g.battle;
    const [drop] = g.battle.drops.list;
    g.hero.position.set(drop!.at.x, 0, drop!.at.z);
    graft(g);
    expect(g.battle.worn.blade).toEqual(prize);
    g.battle.drops.launch(blade, true, g.hero.position.clone(), g.hero.position.clone());
    g.battle.reset();
    expect([g.battle.drops.list.length, g.battle.hero.graft]).toEqual([0, null]);
    // 창고에 적은 차림으로 되돌아간다. 이어 입히는 것은 게임이 한다
    expect(g.battle.worn).toEqual(outfit(issued));
  });
});
