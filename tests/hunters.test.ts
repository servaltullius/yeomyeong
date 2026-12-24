// 뜯고 박으며 끝까지 싸우는 손으로 여러 판을 돌린다. 어느 순간에도 어긋나면 안 되는 것만 본다.
import { beforeAll, describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { hunter } from '../src/game/pilots';
import { FOES } from '../src/game/tune';
import { GRADES, LINES, SLOTS } from '../src/parts/catalog';
import { shattered, forge, issued, outfit, threat, tune, type Part } from '../src/parts/part';
import { burden, rigging } from '../src/parts/rigging';
import { TEARS } from './hunting';
import { make } from './ring';

/** 상대도 위험도 차림도 노리는 자리도 저마다 다른 한 판. */
function hunt(seed: number) {
  const random = rng(seed);
  const pick = <T,>(from: readonly T[]): T => from[Math.floor(random() * from.length)]!;
  const [kind, danger, day] = [FOES[seed % 2]!, 1 + (seed % 6), { day: seed, torn: [] }];
  const worn = outfit((s) => (random() < 0.3 ? issued(s) : forge(s, pick(LINES), random() < 0.4 ? 'proto' : pick(GRADES), danger, 1000 + SLOTS.indexOf(s), random)));
  const g = make(seed, rng(seed), kind);
  const { battle } = g;
  const how = seed % 3 ? 'clean' : 'break';
  battle.fit(tune(worn), { ...threat(danger), damage: 0.5 }, { worn, rig: rigging(kind, danger, day, [], 1), cargo: burden(kind, danger, day, 1) });
  battle.reset();
  battle.engage();
  const pilot = hunter(rng(seed + 9), 0.06, { aim: [...TEARS].sort(() => random() - 0.5), how, graft: true, react: 0.2 });
  let read = 0;
  const grafted = new Map<number, Part>();
  g.run(240, () => pilot(battle, 1 / 60), () => {
    for (const e of g.events.slice(read)) {
      // 박을 때마다, 단 것을 처음부터 셈한 성능과 같아야 한다
      if (e.type === 'graft') {
        grafted.set(e.part.id, e.part);
        expect(battle['tune']).toEqual(tune(battle.worn));
      }
    }
    read = g.events.length;
    const { hp, max } = battle.hero;
    expect(hp >= 0 && hp <= max + 1e-9).toBe(true);
    return battle.foe.mode === 'gone' || battle.hero.mode === 'down';
  });
  return { ...g, how, grafted, tears: g.events.flatMap((e) => (e.type === 'tear' ? [e] : [])) };
}

describe('끝까지 사냥한 판', () => {
  let all: ReturnType<typeof hunt>[] = [];
  beforeAll(() => {
    all = Array.from({ length: 24 }, (_, i) => hunt(i + 1));
  }, 60000);

  it('같은 자리가 두 번 떨어지지 않고, 무너뜨린 횟수보다 많이 뜯기지 않는다', () => {
    for (const { tears, count, battle } of all) {
      const sites = tears.map((e) => e.site);
      expect(new Set(sites).size).toBe(sites.length);
      const body = sites.filter((s) => s !== 'blade');
      expect(new Set(body)).toEqual(battle.lost);
      expect(body.length).toBeLessThanOrEqual(count('stagger'));
      expect(sites.indexOf('blade')).toBe(battle.foeAlive ? -1 : sites.length - 1);
    }
  });

  it('떨어진 것은 상대가 입고 있던 것이거나, 그것이 깨진 것이다', () => {
    for (const { tears, battle } of all) for (const { site, part, clean } of tears) {
      if (site === 'cargo') continue;
      expect(part).toEqual(clean ? battle.rig[site] : shattered(battle.rig[site]));
    }
  });

  it('박은 것은 모두 떨어졌던 것이고, 땅에서 사라져 몸에 있다', () => {
    let count = 0;
    for (const { tears, grafted, battle } of all) for (const [id, part] of grafted) {
      count++;
      expect(tears.map((e) => e.part)).toContainEqual(part);
      expect(battle.drops.list.some((d) => d.part.id === id)).toBe(false);
      expect(SLOTS.some((s) => battle.worn[s].id === id) || [...grafted.values()].filter((p) => p.slot === part.slot).length > 1).toBe(true);
    }
    expect(count).toBeGreaterThan(all.length);
  });

  it('온전히 뜯으려는 손은 대개 온전히 얻고, 깨뜨리는 손은 무기 말고는 깨뜨려 얻는다', () => {
    /** 승부수를 간파해 무너뜨렸으면 되받아치는 첫 칼이 모아치기여서 어느 손이든 온전히 뜯는다. 그것은 뺀다. */
    const earned = ({ events }: ReturnType<typeof hunt>) => {
      let [spent, gift] = [false, false];
      return events.flatMap((e) => {
        if (e.type === 'evade') spent = e.stake;
        if (e.type === 'stagger') [gift, spent] = [spent, false];
        return e.type === 'tear' && e.site !== 'blade' && !gift ? [e] : [];
      });
    };
    const share = (how: string): number => {
      const got = all.filter((h) => h.how === how).flatMap(earned);
      expect(got.length).toBeGreaterThan(10);
      return got.filter((e) => e.clean).length / got.length;
    };
    expect(share('clean')).toBeGreaterThan(share('break') + 0.3);
  });
});
