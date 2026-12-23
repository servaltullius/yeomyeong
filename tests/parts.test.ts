import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { PLAIN } from '../src/game/tune';
import { BONUS, GRADE, GRADES, LIMIT, LINE, LINES, MOD, MODS, ROOM, SLOT, SLOTS, STATS, TOP_LEVEL, type Line, type Slot } from '../src/parts/catalog';
import { advance, choices, equip, fresh, mark, met, parse, read, shelved, stow, type Stock } from '../src/parts/hangar';
import { count, forge, issued, matched, outfit, power, shattered, threat, tune, worth, type Part } from '../src/parts/part';
import { inBrowser, Store, Unreadable, type Shelf } from '../src/parts/store';

const part = (slot: Slot, over: Partial<Part> = {}): Part => ({ ...issued(slot), id: 1, level: 1, ...over });
/** 한 판에서 자리마다 하나씩 뜯어 온 것. */
const ALL = SLOTS;
/** 묵언의 단조품을 slots의 차례로 하나씩 굴린다. */
const torn = (slots: readonly Slot[], seed = 2, from = 1): Part[] => {
  const random = rng(seed);
  return slots.map((slot, i) => forge(slot, 'mute', 'tuned', 1, from + i, random));
};

const stowAll = (stock: Stock, parts: readonly Part[]): Stock => parts.reduce((s, p) => stow(s, p)[0], stock);

describe('부품 굴리기', () => {
  it('어떤 부품이 나와도 등급에 맞는 옵션이 붙고, 저장했다가 그대로 읽힌다', () => {
    const random = rng(3);
    for (let i = 1; i <= 3000; i++) {
      const [slot, line, grade] = [SLOTS[i % SLOTS.length]!, LINES[i % LINES.length]!, GRADES[i % GRADES.length]!];
      const p = forge(slot, line, grade, 1 + (i % 40), i, random);
      expect(p).toMatchObject({ slot, line, grade, level: 1 + (i % 40), id: i });
      const [least, most] = GRADE[grade].bonuses;
      expect(p.bonuses.length).toBeGreaterThanOrEqual(least);
      expect(p.bonuses.length).toBeLessThanOrEqual(most);
      expect(new Set(p.bonuses.map((b) => b.stat)).size).toBe(p.bonuses.length);
      expect(p.bonuses.map((b) => b.stat)).not.toContain(SLOT[slot].main);
      const back = read(JSON.parse(JSON.stringify({ ...fresh(), shelf: [p] })));
      expect(back?.shelf).toEqual([p]);
    }
  });

  it('주 능력치가 아닌 모든 옵션이 정한 범위 안에서 고루 나온다', () => {
    const random = rng(6);
    const seen = new Map<string, number[]>();
    for (let i = 1; i <= 4000; i++) for (const { stat, value } of forge('blade', 'after', 'custom', 1, i, random).bonuses) seen.set(stat, [...(seen.get(stat) ?? []), value]);
    expect([...seen.keys()].sort()).toEqual(STATS.filter((s) => s !== 'attack').sort());
    for (const [stat, values] of seen) {
      const range = [...BONUS[stat as keyof typeof BONUS].range].sort((a, b) => a - b);
      expect([Math.min(...values), Math.max(...values)]).toEqual(range);
      expect(values.length).toBeGreaterThan((4000 * 3) / seen.size / 2);
    }
  });

  it('같은 씨앗이면 같은 것이 나온다', () => {
    for (const slot of SLOTS) expect(forge(slot, 'mute', 'custom', 7, 4, rng(9))).toEqual(forge(slot, 'mute', 'custom', 7, 4, rng(9)));
  });
});

describe('깨진 부품', () => {
  it('한 등급 낮아지고, 옵션은 그 등급이 가질 수 있는 만큼만 남는다', () => {
    const random = rng(7);
    for (let i = 1; i <= 600; i++) {
      const whole = forge(SLOTS[i % SLOTS.length]!, LINES[i % 3]!, GRADES[i % 4]!, 1 + (i % 9), i, random);
      const broken = shattered(whole);
      expect(broken).toMatchObject({ id: whole.id, slot: whole.slot, line: whole.line, level: whole.level });
      expect(GRADES.indexOf(broken.grade)).toBe(Math.max(GRADES.indexOf(whole.grade) - 1, 0));
      expect(broken.bonuses.length).toBeLessThanOrEqual(GRADE[broken.grade].bonuses[1]);
      // 남은 옵션은 온전한 것이 가졌던 그대로다
      for (const b of broken.bonuses) expect(whole.bonuses).toContainEqual(b);
      if (whole.grade !== 'stock') expect(worth(broken)).toBeLessThan(worth(whole));
      // 깨진 것도 저장된다
      expect(read(JSON.parse(JSON.stringify({ ...fresh(), shelf: [broken] })))?.shelf).toEqual([broken]);
    }
  });

  it('유물이 깨지면 특성을 잃은 장인품이 되고, 옵션은 모두 남는다', () => {
    for (const slot of SLOTS) {
      const relic = forge(slot, 'dawn', 'proto', 5, 1, rng(2));
      const wear = (p: Part) => tune(outfit((s) => (s === slot ? p : issued(s)))).traits;
      expect([wear(relic).has(SLOT[slot].trait), wear(shattered(relic)).has(SLOT[slot].trait)]).toEqual([true, false]);
      expect(shattered(relic)).toMatchObject({ grade: 'custom', bonuses: relic.bonuses });
    }
  });

  it('주조품은 깨져도 그대로다', () => {
    const p = part('legs', { line: 'mute' });
    expect(shattered(p)).toEqual(p);
  });
});

describe('성능 합산', () => {
  it('기본 부품만 달면 지금까지의 여명과 똑같다', () => {
    expect(tune(outfit(issued))).toEqual(PLAIN);
    expect(threat(1)).toEqual({ hull: 1, damage: 1, guard: 1, tempo: 1 });
  });

  it('자리마다 맡은 능력치가 따로 있고, 그것만 오른다', () => {
    expect(new Set(SLOTS.map((s) => SLOT[s].main)).size).toBe(SLOTS.length);
    for (const slot of SLOTS) {
      const t = tune(outfit((s) => (s === slot ? part(s, { level: 5 }) : issued(s))));
      for (const stat of STATS) expect(t[stat]).toBeCloseTo(stat === SLOT[slot].main ? 1.06 ** 5 : 1, 9);
    }
  });

  it('개조는 그 자리가 맡은 능력치에만 곱해지고, 옵션과 특성은 건드리지 않는다', () => {
    for (const slot of SLOTS) for (const mod of MODS) {
      const p = forge(slot, 'dawn', 'proto', 4, 1, rng(3));
      const [bare, done] = [p, { ...p, mod }].map((q) => tune(outfit((s) => (s === slot ? q : issued(s)))));
      for (const stat of STATS) {
        // 달리는 속도와 회피 대기는 무게를 따라 움직인다
        if (stat === 'boost' || stat === 'cool') continue;
        expect(done![stat] / bare![stat]).toBeCloseTo(stat === SLOT[slot].main ? MOD[mod].power : 1, 9);
      }
      expect(done!.traits).toEqual(bare!.traits);
    }
  });

  it('무기의 피해는 그것을 단 자리의 부품이 정한다', () => {
    const { kit } = tune(outfit((s) => part(s, { level: { arms: 3, shoulders: 5, back: 8 }[s as string] ?? 0, line: s === 'back' ? 'after' : 'mute' })));
    expect(kit.gun).toEqual({ line: 'mute', power: power(part('arms', { level: 3 })) });
    expect(kit.pod).toEqual({ line: 'mute', power: power(part('shoulders', { level: 5 })) });
    expect(kit.cannon.line).toBe('after');
    expect(kit.cannon.power).toBeCloseTo(power(part('back', { level: 8 })), 9);
    // 등의 포는 포격 옵션까지 받는다
    const tuned = tune(outfit((s) => (s === 'legs' ? part(s, { bonuses: [{ stat: 'cannon', value: 9 }] }) : issued(s))));
    expect(tuned.kit.cannon.power).toBeCloseTo(1.09, 9);
  });

  it('같은 계열을 셋 달아야 세트 효과가 켜지고, 기본 부품은 세지 않는다', () => {
    const wear = (n: number, line: Line) => tune(outfit((s) => (SLOTS.indexOf(s) < n ? part(s, { line }) : issued(s)))).traits;
    expect([...wear(2, 'mute')]).toEqual([]);
    expect([...wear(3, 'mute')]).toEqual(['steady']);
    expect([...wear(3, 'after')]).toEqual(['wake']);
    expect([...wear(2, 'dawn')]).toEqual([]);
    expect([...wear(3, 'dawn')]).toEqual(['mend']);
  });

  it('일곱 자리라 두 계열을 함께 맞출 수 있고, 맞춘 것은 모두 켜진다', () => {
    const lines: readonly Line[] = ['mute', 'mute', 'mute', 'after', 'after', 'after', 'dawn'];
    const wear = (order: readonly (Line | null)[]) => outfit((s) => { const line = order[SLOTS.indexOf(s)]; return line ? part(s, { line }) : issued(s); });
    const both = wear(lines);
    expect(LINES.map((l) => count(both, l))).toEqual([1, 3, 3]);
    expect(matched(both)).toEqual(['mute', 'after']);
    expect(tune(both).traits).toEqual(new Set([LINE.mute.set, LINE.after.set]));
    // 기본 부품으로 채운 자리는 여명을 맞춘 것이 아니다
    expect(matched(wear(['mute', 'mute', 'mute', null, null, null, null]))).toEqual(['mute']);
    expect(matched(wear(['dawn', 'dawn', 'dawn', 'mute', 'mute', 'mute', 'mute']))).toEqual(['dawn', 'mute']);
    for (const p of SLOTS) expect(matched({ ...both, [p]: issued(p) }).length).toBe(p === 'core' ? 2 : 1);
  });

  it('유물은 자리마다 다른 특성을 준다', () => {
    const t = tune(outfit((s) => part(s, { grade: 'proto' })));
    for (const slot of SLOTS) expect(t.traits.has(SLOT[slot].trait)).toBe(true);
    expect(new Set(SLOTS.map((s) => SLOT[s].trait)).size).toBe(SLOTS.length);
  });

  it('유물의 배율은 두 단계 위의 단조품과 비기고, 세 단계 위에는 진다', () => {
    const relic = power(part('blade', { level: 5, grade: 'proto' }));
    expect(relic / power(part('blade', { level: 7, grade: 'tuned' }))).toBeCloseTo(1, 1);
    expect(relic).toBeLessThan(power(part('blade', { level: 8, grade: 'tuned' })));
  });

  it('조작감을 바꾸는 수치는 정한 선을 넘지 않는다', () => {
    const best = tune(outfit((s) => part(s, { line: 'after', bonuses: (['charge', 'cool', 'boost', 'haste'] as const).map((stat) => ({ stat, value: BONUS[stat].range[1] * 5 })) })));
    expect(best).toMatchObject({ charge: LIMIT.charge, cool: LIMIT.cool, boost: LIMIT.boost, haste: LIMIT.haste });
  });

  it('단계가 오르면 상대가 부품보다 조금 더 빨리 자란다', () => {
    const gear = power(part('blade', { level: 10 }));
    expect(threat(11).hull).toBeGreaterThan(gear);
    expect(threat(11).hull).toBeLessThan(power(part('blade', { level: 10, grade: 'proto' })) * 1.25);
  });
});

describe('창고', () => {
  const filled = (): Stock => stowAll(fresh(), torn(ALL));
  const owned = (s: Stock, slot: Slot): number => shelved(s, slot).length + (s.worn[slot].id === 0 ? 0 : 1);

  it('떨어질 때마다 하나씩 들어오고, 단계는 그대로다', () => {
    const stock = filled();
    expect(stock.shelf.map((p) => p.slot)).toEqual([...ALL]);
    expect([stock.reached, stock.danger, stock.next]).toEqual([1, 1, ALL.length + 1]);
  });

  it('가장 높은 단계를 이기면 다음 단계가 열리고, 낮은 단계나 마지막 단계에서는 열리지 않는다', () => {
    const [stock, opened] = advance(fresh());
    expect(opened).toBe(2);
    expect([stock.reached, stock.danger]).toEqual([2, 2]);
    for (const at of [{ reached: 4, danger: 2 }, { reached: TOP_LEVEL, danger: TOP_LEVEL }]) {
      const [same, none] = advance({ ...fresh(), ...at });
      expect(none).toBeNull();
      expect(same).toMatchObject(at);
    }
  });

  it('첫 상대를 이기면 새 상대가 나타나고, 새 단계마다 상대가 번갈아 온다', () => {
    let stock = fresh();
    expect(met(stock)).toEqual(['mute']);
    const order: string[] = [];
    for (let i = 0; i < 4; i++) {
      stock = advance(stock)[0];
      order.push(stock.rival);
    }
    expect(met(stock)).toEqual(['mute', 'after']);
    expect(order).toEqual(['after', 'mute', 'after', 'mute']);
    // 이미 연 단계를 다시 이기면 고른 상대가 그대로다
    expect(advance({ ...stock, danger: 1, rival: 'after' })[0].rival).toBe('after');
  });

  it('바꿔 달면 달고 있던 것이 창고로 가고, 부품이 늘거나 사라지지 않는다', () => {
    let stock = stowAll(filled(), torn(ALL, 9, filled().next));
    const ids = (s: Stock): number[] => [...s.shelf, ...SLOTS.map((k) => s.worn[k])].map((p) => p.id).filter((id) => id > 0).sort((a, b) => a - b);
    const before = ids(stock);
    for (const p of [...stock.shelf]) {
      stock = equip(stock, p.slot, p.id);
      expect(stock.worn[p.slot].id).toBe(p.id);
      expect(ids(stock)).toEqual(before);
    }
    expect(equip(stock, 'blade', 9999)).toBe(stock);
    expect(equip(stock, 'blade', stock.worn.blade.id)).toBe(stock);
  });

  it('기본 부품은 언제든 다시 달 수 있고, 창고에 쌓이지 않는다', () => {
    const start = filled();
    const best = shelved(start, 'back')[0]!;
    const on = equip(start, 'back', best.id);
    expect(choices(on, 'back').map((p) => p.id)).toEqual([best.id, 0]);
    const off = equip(on, 'back', 0);
    expect(off.worn.back).toEqual(issued('back'));
    expect(off.shelf).toHaveLength(ALL.length);
    expect(choices(off, 'back').map((p) => p.id)).toEqual([0, best.id]);
  });

  it('자리가 넘치면 값어치가 낮은 것부터 버리고, 단 것은 건드리지 않는다', () => {
    let stock = equip(filled(), 'blade', shelved(filled(), 'blade')[0]!.id);
    const worn = stock.worn.blade.id;
    const random = rng(21);
    let dropped = 0;
    for (let i = 0; i < 20; i++) {
      const [next, over] = stow(stock, forge('blade', 'mute', GRADES[i % 3]!, 1, stock.next, random));
      const kept = Math.min(...shelved(next, 'blade').map(worth));
      for (const p of over) expect(worth(p)).toBeLessThanOrEqual(kept);
      dropped += over.length;
      stock = next;
    }
    expect(owned(stock, 'blade')).toBe(ROOM);
    expect(dropped).toBe(21 - ROOM);
    expect(stock.worn.blade.id).toBe(worn);
  });

  it('유물은 약해져도 다른 것이 남아 있는 한 버리지 않는다', () => {
    const relic = part('blade', { grade: 'proto', id: 900 });
    const random = rng(8);
    let stock = stow(fresh(), relic)[0];
    for (let i = 0; i < 40; i++) stock = stow(stock, forge('blade', 'mute', 'custom', 20, stock.next, random))[0];
    expect(shelved(stock, 'blade').at(-1)).toEqual(relic);
    expect(owned(stock, 'blade')).toBe(ROOM);
    // 유물만으로 자리가 차면 그 가운데 가장 약한 것이 나간다
    let over: Part[] = [];
    for (let i = 0; i < ROOM; i++) [stock, over] = stow(stock, part('blade', { grade: 'proto', level: 30, id: stock.next }));
    expect(over).toEqual([relic]);
    expect(owned(stock, 'blade')).toBe(ROOM);
  });

  it('가득 찬 자리에서 무엇을 달고 떼도 가진 수가 정한 수를 넘지 않는다', () => {
    const random = rng(5);
    let stock = fresh();
    for (let i = 0; i < 400; i++) {
      const all = choices(stock, 'legs');
      stock = random() < 0.4 ? stow(stock, forge('legs', LINES[i % 3]!, GRADES[i % 4]!, 1, stock.next, random))[0] : equip(stock, 'legs', all[Math.floor(random() * all.length)]!.id);
      expect(owned(stock, 'legs')).toBeLessThanOrEqual(ROOM);
    }
    expect(owned(stock, 'legs')).toBe(ROOM);
  });

  it('버린 부품의 번호도 다시 쓰지 않는다', () => {
    const stock = { ...filled(), next: 40 };
    expect(stow(stock, forge('legs', 'mute', 'tuned', 1, 40, rng(1)))[0].next).toBe(41);
    expect(read(JSON.parse(JSON.stringify(stock)))!.next).toBe(40);
  });
});

describe('저장', () => {
  it('저장했다 읽으면 같다', () => {
    let stock = stowAll(fresh(), torn(ALL));
    stock = equip(stock, stock.shelf[0]!.slot, stock.shelf[0]!.id);
    // 서버는 글자까지 같은지로 빠진 것이 없는지 본다
    expect(JSON.stringify(read(JSON.parse(JSON.stringify(stock))))).toBe(JSON.stringify(stock));
    expect(read(JSON.parse(JSON.stringify(fresh())))).toEqual(fresh());
  });

  it('상대가 하나뿐이던 때의 저장도 멀쩡한 것으로 읽고, 새로 나타난 상대부터 만난다', () => {
    const { rival: _, ...old } = { ...stowAll(fresh(), torn(ALL)), reached: 5, danger: 4 };
    expect(parse(JSON.stringify(old))).toEqual({ stock: { ...old, rival: 'after' }, intact: true, older: false });
    expect(read({ ...old, reached: 1, danger: 1 })?.rival).toBe('mute');
  });

  it('임무가 없던 때의 저장도 멀쩡한 것으로 읽고, 임무부터 권한다', () => {
    const { sortie: _, ...old } = { ...stowAll(fresh(), torn(ALL)), reached: 5, danger: 4, rival: 'after' as const };
    expect(parse(JSON.stringify(old))).toEqual({ stock: { ...old, sortie: 'raid' }, intact: true, older: false });
    expect(parse(JSON.stringify({ ...old, sortie: 'duel' })).stock?.sortie).toBe('duel');
    expect(parse(JSON.stringify({ ...old, sortie: 'race' })).intact).toBe(false);
  });

  it('아직 만나지 못한 상대나 모르는 상대가 적혀 있으면 묵언으로 돌아간다', () => {
    for (const [reached, rival] of [[1, 'after'], [3, 'dragon']] as const) {
      const back = parse(JSON.stringify({ ...fresh(), reached, rival }));
      expect(back.stock?.rival).toBe('mute');
      expect(back.intact).toBe(false);
    }
    expect(read({ ...fresh(), reached: 2, rival: 'after' })?.rival).toBe('after');
  });

  it('망가진 부품만 빼고 나머지는 살린다', () => {
    const stock = stowAll(fresh(), torn(ALL));
    const broken = JSON.parse(JSON.stringify(stock));
    broken.shelf[1].slot = 'tail';
    broken.shelf[2].level = -3;
    broken.shelf.push(broken.shelf[0]);
    broken.danger = 50;
    const back = read(broken)!;
    expect(back.shelf.map((p) => p.id)).toEqual(stock.shelf.filter((_, i) => i !== 1 && i !== 2).map((p) => p.id));
    expect(back.danger).toBe(back.reached);
  });

  it.each([null, 3, 'x', [], {}, { worn: {} }])('통째로 읽을 수 없으면 null이다: %j', (raw) => {
    expect(read(raw)).toBeNull();
  });

  it('저장이 밀리면 마지막 것만 쓰고, 실패해도 다음 저장이 된다', async () => {
    const wrote: number[] = [];
    const why: (string | null)[] = [];
    let fail = true;
    const store = new Store({
      get: async () => ({ text: null, mark: '' }),
      put: async (text) => {
        await Promise.resolve();
        if (fail) {
          fail = false;
          throw new Error('막힘');
        }
        wrote.push((JSON.parse(text) as Stock).next);
      },
    });
    store.told = (w) => why.push(w);
    const at = (next: number): Stock => ({ ...fresh(), next });
    void store.save(at(1));
    await Promise.resolve();
    void store.save(at(2));
    await store.save(at(3));
    expect(why).toEqual(['막힘', null]);
    expect(wrote).toEqual([3]);
    await store.save(at(4));
    expect(wrote).toEqual([3, 4]);
  });

  describe('서버의 답이 늦거나 오지 않을 때', () => {
    /** 표시가 맞을 때만 쓰는 서버. 답은 answer를 부를 때까지 붙들고 있다. */
    const slow = () => {
      const server = { text: null as string | null, posts: 0 };
      const held: (() => void)[] = [];
      const shelf: Shelf = {
        get: async () => ({ text: server.text, mark: mark(server.text) }),
        put: (text, seen) => {
          server.posts++;
          const fits = seen.includes(mark(server.text));
          if (fits) server.text = text;
          return new Promise((done, fail) => held.push(() => (fits ? done() : fail(new Error('다른 창')))));
        },
      };
      const kept = (): Stock => parse(server.text!).stock!;
      return { server, shelf, kept, answer: () => held.splice(0).forEach((go) => go()) };
    };
    const start = async (shelf: Shelf) => {
      const store = new Store(shelf);
      const why: (string | null)[] = [];
      store.told = (w) => why.push(w);
      return { store, stock: await store.load(), why };
    };
    const [first, second, third] = [1, 2, 3].map((n) => stowAll(fresh(), torn(ALL.slice(0, n)))) as [Stock, Stock, Stock];

    it('한 순간에 얻은 여러 부품은 첫 요청에 모두 담긴다', async () => {
      const { server, shelf, kept } = slow();
      const { store } = await start(shelf);
      void store.save(first);
      void store.save(second);
      await Promise.resolve();
      expect(server.posts).toBe(1);
      expect(kept()).toEqual(second);
    });

    it('앞의 답을 기다리다 창이 닫혀도 나중에 얻은 부품까지 보낸다', async () => {
      const { shelf, kept } = slow();
      const { store } = await start(shelf);
      void store.save(first);
      await Promise.resolve();
      void store.save(second);
      expect(kept()).toEqual(first);
      void store.flush();
      expect(kept()).toEqual(second);
    });

    it('닫히며 보낸 것이 먼저 닿아도, 늦게 닿은 앞의 것이 덮지 못한다', async () => {
      const sent: [string, readonly string[]][] = [];
      const { store } = await start({ get: async () => ({ text: null, mark: mark(null) }), put: (text, seen) => {
        sent.push([text, seen]);
        return new Promise(() => {});
      } });
      void store.save(first);
      await Promise.resolve();
      void store.save(second);
      void store.flush();
      let text: string | null = null;
      for (const [next, seen] of sent.reverse()) if (seen.includes(mark(text))) text = next;
      expect(parse(text!).stock).toEqual(second);
    });

    it('쓰고 나서 답만 잃었어도 다음 저장이 된다. 그 사이 다른 창이 썼으면 덮지 않는다', async () => {
      const { server, shelf, kept, answer } = slow();
      let lose = true;
      const { store, why } = await start({ ...shelf, put: async (text, seen) => {
        const answered = shelf.put(text, seen);
        answer();
        await answered;
        if (lose) throw new Error('답이 없다');
      } });
      await store.save(first);
      expect(why).toEqual(['답이 없다']);
      expect(kept()).toEqual(first);
      lose = false;
      await store.save(second);
      expect(why.at(-1)).toBeNull();
      expect(kept()).toEqual(second);
      const other = JSON.stringify(advance(second)[0]);
      server.text = other;
      await store.save(third);
      expect(why.at(-1)).toBe('다른 창');
      expect(server.text).toBe(other);
    });
  });

  describe('브라우저에 남길 때', () => {
    const KEY = 'yeomyeong.stock';
    const box = (first?: string) => {
      const kept = new Map(first === undefined ? [] : [[KEY, first]]);
      let clock = 0;
      const open = async (): Promise<{ store: Store; stock: Stock | null; why: string | null }> => {
        const tab = { store: new Store(inBrowser(() => ({ getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v) }), () => ++clock)), stock: null as Stock | null, why: null as string | null };
        tab.store.told = (w) => { tab.why = w; };
        tab.stock = await tab.store.load().catch((error: unknown) => {
          expect(error).toBeInstanceOf(Unreadable);
          return null;
        });
        return tab;
      };
      const aside = (): string[] => [...kept].filter(([k]) => k !== KEY).map(([, v]) => v);
      return { kept, open, aside };
    };

    it('오래 열어 둔 창은 다른 창에서 얻은 부품을 지우지 못하고, 까닭을 알린다', async () => {
      const { open, kept } = box();
      const [a, b] = [await open(), await open()];
      const richer = stowAll(a.stock!, torn(ALL));
      await a.store.save(richer);
      await b.store.save({ ...b.stock!, danger: 1 });
      expect(b.why).toContain('다른 창');
      expect(parse(kept.get(KEY)!).stock).toEqual(richer);
      await a.store.save(advance(richer)[0]);
      expect(a.why).toBeNull();
      expect((await open()).stock).toEqual(advance(richer)[0]);
    });

    it('저장소를 꺼내지도 못하게 막혀 있으면 까닭을 알린다. 망가진 것으로 여기지 않는다', async () => {
      const store = new Store(inBrowser(() => { throw new DOMException('denied', 'SecurityError'); }, () => 0));
      const why: (string | null)[] = [];
      store.told = (w) => why.push(w);
      const error = await store.load().catch((e: unknown) => e);
      expect(error).not.toBeInstanceOf(Unreadable);
      expect((error as Error).message).toContain('막고 있습니다');
      await store.save(fresh());
      expect(why[0]).toContain('막고 있습니다');
    });

    it.each(['{"worn":', '{}', 'null'])('통째로 망가졌으면 읽지 않고 멈추며, 새로 시작해도 원래 것이 남는다: %s', async (text) => {
      const { open, kept, aside } = box(text);
      const tab = await open();
      expect(tab.stock).toBeNull();
      expect(kept.get(KEY)).toBe(text);
      await tab.store.save(fresh());
      expect(tab.why).toBeNull();
      expect(aside()).toEqual([text]);
      expect((await open()).stock).toEqual(fresh());
    });

    it('일부만 망가졌으면 덮어쓰기 직전에 원래 것을 남긴다. 되풀이되어도 앞의 것을 덮지 않는다', async () => {
      const { open, kept, aside } = box();
      for (let i = 1; i <= 2; i++) {
        const stock = JSON.parse(JSON.stringify(stowAll(fresh(), torn(ALL, i)))) as { shelf: { level: number }[] };
        stock.shelf[0]!.level = -i;
        kept.set(KEY, JSON.stringify(stock));
        const tab = await open();
        expect(tab.stock!.shelf).toHaveLength(ALL.length - 1);
        expect(aside()).toHaveLength(i - 1);
        await tab.store.save(tab.stock!);
        expect(aside()).toHaveLength(i);
      }
    });
  });
});
