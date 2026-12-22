import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { reader } from '../src/game/pilots';
import { FIRST, PLAIN, type Threat, type Trait, type Tune } from '../src/game/tune';
import { issued, outfit, threat, tune as perform } from '../src/parts/part';
import { make } from './ring';

/** 정한 성능으로 적과 맞붙은 자리에서 시작한다. */
function faceOff(tune: Partial<Tune> = {}, threat: Partial<Threat> = {}, seed = 1) {
  const g = make(seed);
  g.battle.fit({ ...PLAIN, ...tune }, { ...FIRST, ...threat });
  g.battle.reset();
  g.battle.engage();
  g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
  const lost = (): number => g.battle.foe.max - g.battle.foe.hp;
  const traits = (): Trait[] => g.events.flatMap((e) => (e.type === 'trait' ? [e.trait] : []));
  return { ...g, lost, traits };
}
const having = (...t: Trait[]): Partial<Tune> => ({ traits: new Set(t) });
const mash = (t: number) => ({ slash: Math.floor(t * 60) % 8 === 0 });
/** 예고를 보고 옆으로 피하는 손. */
function dodge(g: ReturnType<typeof faceOff>): void {
  let told = -1;
  g.run(9, (t) => {
    if (told < 0 && g.count('tell') > 0) told = t;
    const now = told >= 0 && (g.battle.foe.move === 'rush' ? g.battle.distance < 16 : t >= told + (g.battle.foe.move === 'slam' ? 0.34 : 0.28));
    return { dash: now, mx: now ? 1 : 0 };
  }, () => g.count('evade') > 0);
}

describe('성능이 싸움에 먹히는가', () => {
  it('공격은 연격만, 출력은 모아 베기만 올린다', () => {
    const combo = faceOff({ attack: 2, output: 3 });
    combo.run(2.6, mash, () => combo.count('hit') >= 3);
    expect(combo.lost()).toBe(260 * 2);
    const flash = faceOff({ attack: 2, output: 3 });
    flash.run(3, (t) => ({ charge: t < 0.9 }), () => flash.count('hit') > 0);
    expect(flash.lost()).toBe(250 * 3);
  });

  it('내구와 장갑은 버티는 양을, 위험 단계는 상대를 키운다', () => {
    const hurt = (tune: Partial<Tune>, threat: Partial<Threat>): number => {
      const g = faceOff(tune, threat);
      g.run(9, () => ({}), () => g.count('hurt') > 0);
      return g.battle.hero.max - g.battle.hero.hp;
    };
    const base = hurt({}, {});
    expect(hurt({ armor: 2 }, {})).toBe(Math.round(base / 2));
    expect(hurt({}, { damage: 2 })).toBe(base * 2);
    const g = faceOff({ hull: 1.5 }, { hull: 2, guard: 1.5 });
    expect(g.battle.hero.max).toBe(150);
    expect(g.battle.foe).toMatchObject({ max: 4800, guard: 150 });
  });

  it('칼이 빨라지면 세 번 베는 데 걸리는 시간이 줄고, 피해와 파고드는 거리는 같다', () => {
    const slow = faceOff();
    const fast = faceOff({ haste: 1.2 });
    const a = slow.run(3, mash, () => slow.count('hit') >= 3);
    const b = fast.run(3, mash, () => fast.count('hit') >= 3);
    expect(b).toBeLessThan(a * 0.93);
    expect(fast.lost()).toBe(slow.lost());
    expect(Math.abs(fast.battle.distance - slow.battle.distance)).toBeLessThan(0.8);
  });

  it('모으는 시간과 분사 속도가 바뀐다', () => {
    const ready = (charge: number): number => {
      const g = faceOff({ charge });
      return g.run(2, () => ({ charge: true }), () => g.battle.hero.ready);
    };
    expect(ready(0.6)).toBeLessThan(ready(1) * 0.65);
    const top = (boost: number): number => {
      const g = faceOff({ boost });
      let v = 0;
      g.run(0.7, () => {
        v = Math.max(v, g.hero.velocity.length());
        return { mx: 1, boost: true };
      });
      return v;
    };
    expect(top(1.3)).toBeGreaterThan(top(1) * 1.2);
  });
});

describe('특성', () => {
  it('겹날은 내리찍기 뒤에만 한 번 더 베고, 겹날이 겹날을 부르지 않는다', () => {
    const g = faceOff(having('echo'));
    g.run(2.6, (t) => (g.count('hit') < 3 ? mash(t) : {}), () => g.count('hit') >= 3);
    g.run(1.2);
    expect(g.count('hit')).toBe(4);
    expect(g.lost()).toBe(260 + Math.round(130 * 0.45));
  });

  it('여진은 균형을 더 깎는다', () => {
    const guard = (t: Partial<Tune>): number => {
      const g = faceOff(t, { guard: 2 });
      g.run(2.6, mash, () => g.count('hit') >= 3);
      return g.battle.foe.poise;
    };
    expect(guard({})).toBe(200 - 14 - 18 - 40);
    expect(guard(having('quake'))).toBeCloseTo(200 - 14 - 18 - 40 * 1.7, 6);
  });

  it('버팀쇠는 쓰러질 공격을 한 판에 한 번만 버틴다', () => {
    const g = faceOff(having('stand'), { damage: 50 });
    g.run(12, () => ({}), () => g.count('hurt') > 0);
    expect(g.battle.hero.hp).toBe(1);
    expect(g.battle.hero.mode).not.toBe('down');
    g.run(12, () => ({}), () => g.count('hurt') > 1);
    expect(g.battle.hero.mode).toBe('down');
    expect(g.traits()).toEqual(['stand']);
    g.battle.reset();
    g.battle.engage();
    g.run(15, () => ({}), () => g.count('hurt') > 2);
    expect(g.battle.hero.hp).toBe(1);
  });

  it('돌입은 분사하며 달려든 첫 베기만 세진다', () => {
    const run = (t: Partial<Tune>, boost: boolean): number => {
      const g = faceOff(t);
      g.run(0.55, () => ({ mz: -1, boost: true }));
      g.run(3, () => ({ mz: 1, boost, slash: g.battle.distance < 17 }), () => g.count('hit') > 0);
      return g.lost();
    };
    expect(run(having('ram'), true)).toBe(Math.round(58 * 1.7));
    expect(run({}, true)).toBe(58);
    const near = faceOff(having('ram'));
    near.run(1, mash, () => near.count('hit') > 0);
    expect(near.lost()).toBe(58);
  });

  it('연속 점화는 잇달아 두 번까지만 튄다', () => {
    const dashes = (t: Partial<Tune>): number => {
      const g = faceOff(t);
      g.run(0.4, () => ({ dash: true, mx: 1 }));
      return g.count('dash');
    };
    expect(dashes({})).toBe(1);
    expect(dashes(having('twice'))).toBe(2);
  });

  it('재기동은 간파하면 내구가 돌아오고, 가득 차 있으면 아무 일도 없다', () => {
    const g = faceOff(having('mend'), {}, 2);
    g.battle.hero.hp = 40;
    dodge(g);
    expect(g.count('evade')).toBe(1);
    expect(g.battle.hero.hp).toBe(52);
    const full = faceOff(having('mend'), {}, 2);
    dodge(full);
    expect(full.count('evade')).toBe(1);
    expect(full.traits()).toEqual([]);
  });

  it('부동은 베는 동안 맞아도 끊기지 않는다', () => {
    const reels = (t: Partial<Tune>): number => {
      const g = faceOff({ ...t, hull: 100 });
      let n = 0;
      let was = '';
      g.run(25, (s) => {
        const mode = g.battle.hero.mode;
        if (mode === 'reel' && was !== 'reel') n++;
        was = mode;
        return mash(s);
      }, () => !g.battle.foeAlive);
      return n;
    };
    expect(reels(having('steady'))).toBeLessThan(reels({}) / 2);
  });

  it('잔상은 회피하고 처음 맞힌 베기 하나만 세진다', () => {
    const g = faceOff(having('wake'));
    g.run(0.32, (t) => ({ dash: t === 0, mz: 1 }));
    g.run(2.5, mash, () => g.count('hit') >= 2);
    expect(g.lost()).toBe(Math.round(58 * 1.35) + 72);
  });

  it('잔상은 간파하고 되받아친 모아 베기에도 실린다', () => {
    const counter = (t: Partial<Tune>): number => {
      const g = faceOff(t, {}, 2);
      dodge(g);
      expect(g.count('evade')).toBe(1);
      const before = g.lost();
      g.run(2, (s) => ({ charge: s < 0.05 }), () => g.lost() > before);
      return g.lost() - before;
    };
    expect(counter(having('wake'))).toBe(Math.round(counter({}) * 1.35));
  });
});

describe('뜯어낸 부품', () => {
  it('쓰러뜨리면 다섯 자리가 차례로 하나씩 나온다', () => {
    const g = faceOff({ hull: 1000 });
    g.run(90, mash, () => g.battle.foe.mode === 'gone');
    expect(g.events.flatMap((e) => (e.type === 'spoil' ? [e.order] : []))).toEqual([0, 1, 2, 3, 4]);
    expect(g.events.some((e) => e.type === 'spoil' && e.clean)).toBe(false);
  });

  it('한 번에 여러 장갑이 뜯겨도 빠지지 않고, 모아 베기로 뜯으면 깨끗하다', () => {
    const g = faceOff({ output: 100 });
    g.run(4, (t) => ({ charge: t < 0.9 }), () => g.battle.foe.mode === 'gone');
    expect(g.events.flatMap((e) => (e.type === 'spoil' ? [[e.order, e.clean]] : []))).toEqual([0, 1, 2, 3, 4].map((n) => [n, true]));
  });
});

describe('위험 단계', () => {
  /** 같은 부품을 다섯 자리에 달고, 조금 늦거나 빗나가게 피하는 사람이 여덟 판을 싸운다. */
  const wins = (level: number, danger: number): number => {
    let won = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const g = make(seed);
      g.battle.fit(perform(outfit((slot) => ({ ...issued(slot), id: 1, level, grade: level ? 'tuned' : 'stock' }))), threat(danger));
      g.battle.reset();
      g.battle.engage();
      const pilot = reader(rng(seed + 50), 0.3);
      for (let t = 0; t < 120 && g.battle.foe.mode !== 'gone' && g.battle.hero.mode !== 'down'; t += 1 / 60) g.battle.play(1 / 60, pilot(g.battle, 1 / 60), () => g.battle.freeze > 0);
      if (g.battle.foe.mode === 'gone') won++;
    }
    return won;
  };

  it('바로 아래 단계의 부품을 챙기면 이길 만하고, 처음 부품으로는 버겁다', () => {
    expect(wins(9, 10)).toBeGreaterThanOrEqual(6);
    expect(wins(0, 10)).toBeLessThanOrEqual(3);
  });
});
