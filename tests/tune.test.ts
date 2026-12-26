import { describe, expect, it } from 'vitest';
import { GUNS, PODS, Rack } from '../src/game/arms';
import { FIRST, PLAIN, type Threat, type Trait, type Tune } from '../src/game/tune';
import { FOE } from '../src/game/foes';
import { make } from './ring';

/** 정한 성능으로, 스스로 덤비지 않는 적과 맞붙은 자리에서 시작한다. */
function faceOff(tune: Partial<Tune> = {}, threat: Partial<Threat> = {}, seed = 1) {
  const g = make(seed);
  g.battle.fit({ ...PLAIN, ...tune }, { ...FIRST, ...threat });
  g.battle.reset();
  g.battle.engage();
  g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.hush();
  g.stand(20);
  const lost = (): number => g.battle.foe.max - g.battle.foe.hp;
  const traits = (): Trait[] => g.events.flatMap((e) => (e.type === 'trait' ? [e.trait] : []));
  return { ...g, lost, traits };
}
const having = (...t: Trait[]): Partial<Tune> => ({ traits: new Set(t) });
const mash = (t: number) => ({ slash: Math.floor(t * 60) % 8 === 0 });
/** 내리찍기를 제때 피한다. */
function dodge(g: ReturnType<typeof faceOff>): void {
  g.send('slam', 14);
  g.run(4, g.sidestep(), () => g.count('evade') > 0);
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
      g.send('slam', 14);
      g.run(9, () => ({}), () => g.count('hurt') > 0);
      return g.battle.hero.max - g.battle.hero.hp;
    };
    const base = hurt({}, {});
    expect(hurt({ armor: 2 }, {})).toBe(Math.round(base / 2));
    expect(hurt({}, { damage: 2 })).toBe(base * 2);
    const g = faceOff({ hull: 1.5 }, { hull: 2, guard: 1.5 });
    expect(g.battle.hero.max).toBe(150);
    expect(g.battle.foe).toMatchObject({ max: FOE.mute.hull * 2, guard: FOE.mute.guard[0] * 1.5 });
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
        return { mx: 1 };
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
    expect(g.lost()).toBeCloseTo(260 + 130 * 0.45, 6);
  });

  it('여진은 균형을 더 깎는다', () => {
    const guard = (t: Partial<Tune>): number => {
      const g = faceOff(t, { guard: 2 });
      g.run(2.6, mash, () => g.count('hit') >= 3);
      return g.battle.foe.poise;
    };
    const full = FOE.mute.guard[0] * 2;
    expect(guard({})).toBe(full - 14 - 18 - 40);
    expect(guard(having('quake'))).toBeCloseTo(full - 14 - 18 - 40 * 1.7, 6);
  });

  it('버팀쇠는 쓰러질 공격을 한 판에 한 번만 맞고도 잠시 버틴다', () => {
    const g = faceOff(having('stand'), { damage: 50 });
    g.battle['spared'] = true;
    const slam = (): void => {
      const before = g.count('hurt');
      g.send('slam', 14);
      g.run(6, () => ({}), () => g.count('hurt') > before);
    };
    slam();
    expect(g.battle.hero).toMatchObject({ hp: 1 });
    expect(g.battle.hero.mode).not.toBe('down');
    g.run(2);
    slam();
    expect(g.battle.hero.mode).toBe('down');
    expect(g.traits()).toEqual(['stand']);
    g.battle.reset();
    g.battle.engage();
    g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
    slam();
    expect(g.battle.hero.hp).toBe(1);
  });

  it('버팀쇠는 잇달아 날아드는 연발탄도 다음 한 발에 끝나지 않고 버틴다', () => {
    const g = faceOff(having('stand'), { damage: 500 });
    g.stand(40);
    g.battle['salvos'].push({ volley: FOE.mute.arms[0]!.volley, t: 0, nth: 0, side: true, told: false, needs: 'arms' });
    g.run(3, () => ({}), () => g.traits().length > 0);
    const from = g.count('bite');
    g.run(0.6);
    expect(g.count('bite')).toBeGreaterThan(from + 3);
    expect(g.battle.hero.hp).toBe(1);
  });

  it('돌입은 돌격 분사로 달려들어 벤 첫 칼만 세진다', () => {
    const run = (t: Partial<Tune>): ReturnType<typeof faceOff> => {
      const g = faceOff(t);
      g.stand(60);
      g.run(3, (s) => ({ assault: true, slash: g.battle.hero.mode === 'assault' && s > 0.5 }), () => g.count('hit') > 0);
      return g;
    };
    const plain = run({}).lost();
    const g = run(having('ram'));
    expect(g.lost()).toBeCloseTo(plain * 1.6, 6);
    const first = g.lost();
    // 맞는 순간에 누르면 다음 칼이 맞물려 세진다. 여기서는 그때를 넘긴다
    g.run(0.25);
    g.run(2, mash, () => g.count('hit') > 1);
    expect(g.lost() - first).toBe(72);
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
      g.battle['foeCool'] = 0;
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
    expect(g.lost()).toBeCloseTo(58 * 1.35 + 72, 6);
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
    expect(counter(having('wake'))).toBeCloseTo(counter({}) * 1.35, 6);
  });
});

describe('뜯어낸 부품', () => {
  const torn = (g: ReturnType<typeof faceOff>): [string, boolean][] => g.events.flatMap((e) => (e.type === 'tear' ? [[e.site, e.clean]] : []) as [string, boolean][]);

  it('베기만 해서 쓰러뜨려도 무너뜨릴 때마다 하나씩 깨져 나오고, 같은 자리가 두 번 나오지 않으며, 무기가 마지막이다', () => {
    // 판마다 두 번 무너지기도 하고 세 번 무너지기도 한다. 세 번이 더 잦다
    const counts = [1, 2, 3, 4, 5, 6].map((seed) => {
      const g = faceOff({ hull: 1e4 }, {}, seed);
      g.battle['foeCool'] = 0;
      g.run(300, mash, () => g.battle.foe.mode === 'gone');
      const sites = torn(g).map(([site]) => site);
      expect(sites.length).toBeGreaterThan(1);
      expect(sites.length).toBeLessThanOrEqual(g.count('stagger') + 1);
      expect(new Set(sites).size).toBe(sites.length);
      expect(sites.at(-1)).toBe('blade');
      expect(torn(g).some(([, clean]) => clean)).toBe(false);
      return sites.length;
    });
    expect(counts.filter((n) => n > 2).length).toBeGreaterThanOrEqual(2);
  });

  it('한 칼에 내구를 바닥내고 마지막 숨까지 모아 베어 끊으면, 나오는 것은 온전한 무기 하나뿐이다', () => {
    const g = faceOff({ output: 100 });
    g.run(6, (t) => ({ charge: t < 0.9 }), () => g.battle.foe.last);
    g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
    g.battle['topple']();
    // 무너뜨린 순간 세상이 붙들리므로 다 모일 때까지 누른다
    g.run(6, () => ({ charge: g.battle.foeAlive && !g.battle.hero.ready }), () => g.battle.foe.mode === 'gone');
    expect(torn(g)).toEqual([['blade', true]]);
  });
});

describe('화면 빠르기와 연발', () => {
  it.each([30, 60, 75, 144, 240])('1초에 %d번 그려도 총과 유도탄은 정한 간격으로 나간다', (fps) => {
    const steps = Math.ceil(120 / fps - 1e-6);
    const dt = 1 / fps / steps;
    const rack = new Rack();
    rack.reset();
    // 오래 쉬었다고 첫 발들이 몰려 나가지도 않는다
    for (let t = 0; t < 5; t += dt) rack.tick(dt, 1, () => {});
    const shots: number[] = [];
    const pods: number[] = [];
    rack.loose();
    for (let t = 0; t < 3; t += dt) {
      rack.tick(dt, 1, () => {});
      if (rack.pull()) shots.push(t);
      if (rack.shed() !== null) pods.push(t);
    }
    const mean = (at: number[]): number => (at.at(-1)! - at[0]!) / (at.length - 1);
    expect(Math.abs(mean(shots) - GUNS.dawn.every)).toBeLessThan(dt / 20);
    expect(Math.min(...shots.slice(1).map((t, i) => t - shots[i]!))).toBeGreaterThan(GUNS.dawn.every - dt * 1.01);
    expect(pods).toHaveLength(PODS.dawn.count);
    expect(Math.abs(mean(pods) - PODS.dawn.gap)).toBeLessThan(dt / 6);
  });
});
