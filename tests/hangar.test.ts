// 창고가 지키는 것. 옛 저장이 약해지지 않아야 하고, 박고 고치고 갈아입는 사이에 부품이 사라지거나 늘지 않아야 한다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { build } from '../src/parts/build';
import { GRADES, LINES, MODS, ROOM, SITES, SLOTS, type Grade, type Slot } from '../src/parts/catalog';
import { don, draft, dress, equip, felled, fresh, kept, mark, owned, parse, planned, PLANS, read, refit, scar, settle, shelved, stow, type Stock } from '../src/parts/hangar';
import { forge, issued, power, tune, worth, type Part } from '../src/parts/part';
import { inBrowser, Store } from '../src/parts/store';

const part = (slot: Slot, id: number, over: Partial<Part> = {}): Part => ({ ...issued(slot), id, level: 1, ...over });
const stowAll = (stock: Stock, parts: readonly Part[]): Stock => parts.reduce((s, p) => stow(s, p)[0], stock);
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const ids = (parts: readonly Part[]): number[] => parts.map((p) => p.id).sort((a, b) => a - b);
/** 부품과 설계도와 뜯은 자리까지 모두 든 창고. */
const rich = (): Stock => {
  const random = rng(3);
  let stock: Stock = { ...fresh(), reached: 5, danger: 4, rival: 'after' };
  for (let i = 0; i < 40; i++) stock = stow(stock, forge(SLOTS[i % SLOTS.length]!, LINES[i % 3]!, GRADES[i % 4]!, 1 + (i % 5), stock.next, random))[0];
  for (const slot of SLOTS) stock = equip(stock, slot, shelved(stock, slot)[0]!.id);
  stock = refit(refit(stock, stock.worn.legs.id, 'light'), stock.shelf[0]!.id, 'over');
  return draft(scar(scar(felled(stock, 'mute'), 'mute', 'legs'), 'mute', 'cargo'), 1);
};

describe('자리가 다섯이던 때의 저장', () => {
  /** 그때의 글. 나중에 생긴 항목은 하나도 없다. */
  const old = (back: Part = part('back', 3, { line: 'mute', grade: 'tuned', level: 6, bonuses: [{ stat: 'output', value: 5 }] })) => ({
    worn: { blade: part('blade', 8, { line: 'mute' }), arms: part('arms', 7, { line: 'after' }), shoulders: issued('shoulders'), legs: part('legs', 2, { level: 4 }), back },
    shelf: [part('legs', 5, { line: 'mute' }), part('back', 6)],
    reached: 6, danger: 5, next: 13,
  });

  it('멀쩡한 옛 저장으로 읽고, 가진 것을 하나도 잃지 않는다', () => {
    for (const extra of [{}, { rival: 'after' }, { rival: 'after', sortie: 'duel' }]) {
      const { stock, intact, older } = parse(JSON.stringify({ ...old(), ...extra }));
      expect([intact, older]).toEqual([true, true]);
      expect(stock).toMatchObject({ ...old(), ...extra });
      expect([stock!.worn.jets, stock!.worn.core]).toEqual([issued('jets'), issued('core')]);
    }
  });

  it('추진기와 화로에는 등의 단계만큼 자란 여명의 주조품이 달리고, 번호가 겹치지 않는다', () => {
    const { stock } = parse(JSON.stringify(old()));
    const next = settle(stock!);
    for (const slot of ['jets', 'core'] as const) expect(next.worn[slot]).toMatchObject({ slot, line: 'dawn', grade: 'stock', level: 6, bonuses: [] });
    expect(new Set(ids(owned(next))).size).toBe(owned(next).length);
    expect(next.next).toBeGreaterThan(Math.max(...ids(owned(next))));
    // 등이 맡던 모아치기와 돌진이 약해지지 않는다
    const was = power(part('back', 1, { level: 6 }));
    expect([tune(next.worn).output >= was, tune(next.worn).drive >= was]).toEqual([true, true]);
    // 다시 저장하면 이제 옛 저장이 아니다
    expect(parse(JSON.stringify(next))).toEqual({ stock: next, intact: true, older: false });
  });

  it('등에 기본 부품만 달고 있었으면 더 줄 것이 없다', () => {
    const { stock, older } = parse(JSON.stringify(old(issued('back'))));
    expect(older).toBe(true);
    expect(settle(stock!)).toEqual(stock);
  });

  it('새 저장에서 일부러 뺀 추진기와 화로를 옛 저장으로 여기지 않는다', () => {
    const now = { ...rich(), worn: { ...rich().worn, jets: issued('jets'), core: issued('core') } };
    expect(parse(JSON.stringify(now))).toEqual({ stock: now, intact: true, older: false });
  });

  it('게임을 열면 이어지고, 다시 열어도 두 번 이어지지 않는다', async () => {
    const kept = new Map([['yeomyeong.stock', JSON.stringify(old())]]);
    let clock = 0;
    const open = () => new Store(inBrowser(() => ({ getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v) }), () => ++clock));
    const first = open();
    const stock = await first.load();
    expect([stock.worn.jets.level, stock.worn.core.level]).toEqual([6, 6]);
    await first.save(stock);
    expect(await open().load()).toEqual(stock);
    // 멀쩡한 것이므로 망가진 글로 따로 남기지 않는다
    expect(kept.size).toBe(1);
  });
});

describe('저장하고 읽기', () => {
  it('개조와 뜯은 자리와 설계도까지 글자 그대로 돌아온다', () => {
    const stock = rich();
    expect(stock.plans[1]).not.toBeNull();
    expect(stock.hunts.mute).toEqual({ day: 1, torn: [{ site: 'legs', danger: 4 }, { site: 'cargo', danger: 4 }] });
    expect(JSON.stringify(read(copy(stock)))).toBe(JSON.stringify(stock));
    expect(parse(JSON.stringify(stock)).intact).toBe(true);
    expect(mark(JSON.stringify(read(copy(stock))))).toBe(mark(JSON.stringify(stock)));
  });

  it('모르는 개조가 적힌 부품은 개조만 버리고 살린다', () => {
    const stock = rich();
    const raw = copy(stock) as unknown as { shelf: { mod?: unknown }[] };
    raw.shelf[0]!.mod = 'gold';
    const { stock: back, intact } = parse(JSON.stringify(raw));
    expect(intact).toBe(false);
    const { mod: _, ...bare } = stock.shelf[0]!;
    expect(back!.shelf[0]).toEqual(bare);
    expect(back!.shelf.slice(1)).toEqual(stock.shelf.slice(1));
  });

  it.each([
    ['없는 자리', { mute: { day: 2, torn: [{ site: 'tail', danger: 1 }, { site: 'legs', danger: 1 }, { site: 'blade', danger: 1 }] } }, { day: 2, torn: [{ site: 'legs', danger: 1 }] }],
    ['없는 단계', { mute: { day: 2, torn: [{ site: 'legs', danger: 0 }, { site: 'legs', danger: 2.5 }, { site: 'legs' }, 'legs', null] } }, { day: 2, torn: [] }],
    ['두 번 적힌 자리', { mute: { day: 2, torn: [{ site: 'legs', danger: 3 }, { site: 'legs', danger: 3 }, { site: 'legs', danger: 4 }] } }, { day: 2, torn: [{ site: 'legs', danger: 3 }, { site: 'legs', danger: 4 }] }],
    ['음수인 횟수', { mute: { day: -4, torn: [{ site: 'core', danger: 1 }] } }, { day: 0, torn: [{ site: 'core', danger: 1 }] }],
    ['글자인 횟수', { mute: { day: '3', torn: [] } }, { day: 0, torn: [] }],
    ['목록이 아닌 것', { mute: { day: 1, torn: 'legs' } }, { day: 1, torn: [] }],
    ['통째로 없는 것', {}, { day: 0, torn: [] }],
    ['엉뚱한 것', 7, { day: 0, torn: [] }],
  ])('망가진 사냥 기록: %s', (_, hunts, mute) => {
    const back = parse(JSON.stringify({ ...rich(), hunts }));
    expect(back.intact).toBe(false);
    expect(back.stock!.hunts).toEqual({ mute, after: { day: 0, torn: [] } });
    expect(back.stock!.shelf).toEqual(rich().shelf);
  });

  it.each([
    ['자리가 빠진 것', [{ blade: 1 }]],
    ['번호가 아닌 것', [Object.fromEntries(SLOTS.map((s) => [s, 'x']))]],
    ['음수인 번호', [Object.fromEntries(SLOTS.map((s) => [s, -1]))]],
    ['목록이 아닌 것', 'plans'],
    ['모자란 것', []],
  ])('망가진 설계도는 비운다: %s', (_, plans) => {
    const back = parse(JSON.stringify({ ...rich(), plans }));
    expect([back.intact, back.stock!.plans]).toEqual([false, Array(PLANS).fill(null)]);
  });

  it('설계도가 넘치게 적혀 있으면 앞의 것만 읽는다', () => {
    const plan = planned(rich().worn);
    const back = parse(JSON.stringify({ ...rich(), plans: Array(PLANS + 2).fill(plan) }));
    expect([back.intact, back.stock!.plans]).toEqual([false, Array(PLANS).fill(plan)]);
  });
});

describe('자리가 모자랄 때 버리는 차례', () => {
  const full = (grade: Grade = 'stock'): Stock => stowAll(fresh(), Array.from({ length: ROOM }, (_, i) => part('blade', i + 1, { grade, level: i + 5 })));

  it('약한 것, 유물, 설계도에 적힌 것과 지키려는 것의 차례로 버린다', () => {
    // 가장 약한 셋이 저마다 설계도에 적힌 것, 유물, 이번 출격에 단 것이다
    const [planned, relic, kept] = [part('blade', 101), part('blade', 102, { grade: 'proto' }), part('blade', 103)];
    let stock = stowAll(fresh(), [planned, relic, kept]);
    stock = equip(draft(equip(stock, 'blade', planned.id), 0), 'blade', 0);
    const keep = new Set([kept.id]);
    const gone: number[] = [];
    // 새것은 언제나 더 세다
    for (let i = 0; i < ROOM * 2; i++) {
      const [next, over] = stow(stock, part('blade', 200 + i, { level: 20 + i }), keep);
      gone.push(...over.map((p) => p.id));
      stock = next;
    }
    expect(shelved(stock, 'blade')).toHaveLength(ROOM);
    expect(ids(shelved(stock, 'blade')).slice(0, 3)).toEqual([101, 102, 103]);
    // 보통 것은 약한 차례로 나갔다
    expect(gone).toEqual([...gone].sort((a, b) => a - b));
    expect(gone).toHaveLength(3 + ROOM);
    // 유물로 가득 차면 유물이 먼저 나가고, 지키려던 것은 남는다
    for (let i = 0; i < ROOM; i++) stock = stow(stock, part('blade', 300 + i, { level: 60, grade: 'proto' }), keep)[0];
    expect(shelved(stock, 'blade').map((p) => p.id)).toEqual(expect.arrayContaining([101, 103]));
    expect(shelved(stock, 'blade').map((p) => p.id)).not.toContain(102);
  });

  it('지키는 것끼리만 남으면 그 가운데 약한 것이 나가고, 정한 수를 넘지 않는다', () => {
    let stock = full();
    const keep = new Set(Array.from({ length: 40 }, (_, i) => i + 1));
    const [next, over] = stow(stock, part('blade', 40, { level: 9 }), keep);
    expect([shelved(next, 'blade').length, over.map((p) => p.id)]).toEqual([ROOM, [1]]);
    stock = next;
    expect(stock.next).toBe(41);
  });

  it('새로 얻은 것이 가장 약하면 그것이 버려지고, 무엇을 버렸는지 알려 준다', () => {
    const weak = part('blade', 50);
    const [next, over] = stow(full(), weak);
    expect(over).toEqual([weak]);
    expect(ids(next.shelf)).toEqual(ids(full().shelf));
    // 버린 것의 번호도 다시 쓰지 않는다
    expect(next.next).toBe(51);
  });

  it('개조로 힘을 뺀 부품을 약하다고 버리지 않는다', () => {
    const p = part('blade', 1, { grade: 'custom', level: 3 });
    for (const mod of MODS) expect(worth({ ...p, mod })).toBe(worth(p));
    expect(power({ ...p, mod: 'light' })).toBeLessThan(power(p));
    // 한 단계 아래의 멀쩡한 것보다 약해졌어도 남는다
    const lean = refit(stowAll(fresh(), [part('blade', 1, { level: 5 }), ...Array.from({ length: ROOM - 1 }, (_, i) => part('blade', i + 2, { level: 4 }))]), 1, 'light');
    expect(power(lean.shelf[0]!)).toBeLessThan(power(lean.shelf[1]!));
    expect(ids(stow(lean, part('blade', 90, { level: 6 }))[0].shelf)).toContain(1);
  });

  it('다른 자리의 것은 건드리지 않는다', () => {
    const stock = stow(full(), part('legs', 60))[0];
    const [next] = stow(stock, part('blade', 61, { level: 40 }));
    expect(shelved(next, 'legs')).toEqual(shelved(stock, 'legs'));
  });
});

describe('싸우다 박은 부품', () => {
  it('뜯을 때 들어온 것을 달고, 벗은 것은 창고로 간다', () => {
    const [mine, torn] = [part('legs', 1), part('legs', 2, { line: 'mute' })];
    const start = equip(stow(fresh(), mine)[0], 'legs', 1);
    const [next, over] = don(stow(start, torn)[0], torn);
    expect([next.worn.legs, next.shelf, over]).toEqual([torn, [mine], []]);
    // 기본 부품을 벗으면 창고에 쌓이지 않는다
    expect(don(stow(fresh(), torn)[0], torn)[0].shelf).toEqual([]);
    // 이미 단 것을 다시 박아도 늘지 않는다
    expect(ids(owned(don(next, torn)[0]))).toEqual([1, 2]);
  });

  it('자리가 모자라 밀려났던 것도 박으면 다시 데려오고, 정한 수를 넘지 않는다', () => {
    let stock = stowAll(fresh(), Array.from({ length: ROOM }, (_, i) => part('arms', i + 1, { level: 9 })));
    stock = equip(stock, 'arms', 5);
    const weak = part('arms', 40);
    const [full, lost] = stow(stock, weak);
    expect(lost).toEqual([weak]);
    const [next, over] = don(full, weak);
    expect(next.worn.arms).toEqual(weak);
    expect(owned(next)).toHaveLength(ROOM);
    expect(over).toHaveLength(1);
    expect(ids([...owned(next), ...over])).toEqual(ids([...owned(full), weak]));
    // 나갈 때 달고 있던 것을 지키라고 하면 그것은 남는다
    const [safe] = don(full, weak, new Set([5]));
    expect(ids(safe.shelf)).toContain(5);
  });

  it('기본 부품을 단 채 밀려났던 것을 박아도 정한 수를 넘지 않는다', () => {
    const stock = stowAll(fresh(), Array.from({ length: ROOM }, (_, i) => part('legs', i + 1, { level: 9 })));
    const weak = part('legs', 40);
    const [full] = stow(stock, weak);
    const [next, over] = don(full, weak);
    expect(next.worn.legs).toEqual(weak);
    expect([owned(next).length, over.length]).toEqual([ROOM, 1]);
  });

  it('나갈 때의 차림으로 되돌릴 때, 그사이 버려진 부품의 자리에는 지금 것을 둔다', () => {
    const [legs, arms, now] = [part('legs', 1), part('arms', 2), part('arms', 3)];
    const start = equip(equip(stowAll(fresh(), [legs, arms]), 'legs', 1), 'arms', 2);
    const later = { ...stowAll(equip(start, 'legs', 0), [now]), worn: { ...start.worn, legs: issued('legs'), arms: now } };
    // 달고 나갔던 팔은 버려졌고, 다리는 창고에 있다
    expect(ids(owned(later))).toContain(1);
    expect(ids(owned(later))).not.toContain(2);
    const back = kept(later, start.worn, later.worn);
    expect([back.legs, back.arms, back.core]).toEqual([legs, now, issued('core')]);
  });

  it('뜯고 박기를 마구 되풀이해도 부품이 겹치거나 넘치지 않는다', () => {
    const random = rng(12);
    let stock = fresh();
    for (let i = 0; i < 600; i++) {
      const slot = SLOTS[Math.floor(random() * SLOTS.length)]!;
      const p = forge(slot, LINES[i % 3]!, GRADES[Math.floor(random() * 4)]!, 1 + Math.floor(i / 60), stock.next, random);
      stock = stow(stock, p)[0];
      if (random() < 0.5) stock = don(stock, p)[0];
      const all = ids(owned(stock));
      expect(new Set(all).size).toBe(all.length);
      for (const s of SLOTS) expect(owned(stock).filter((q) => q.slot === s).length).toBeLessThanOrEqual(ROOM);
      expect(stock.next).toBeGreaterThan(all.at(-1)!);
    }
  });
});

describe('개조', () => {
  const start = equip(stowAll(fresh(), [part('legs', 1), part('arms', 2)]), 'legs', 1);

  it('단 것이든 창고의 것이든 그 부품 하나만 고치고, 다른 개조로 바꾸거나 원래대로 돌릴 수 있다', () => {
    const light = refit(start, 1, 'light');
    expect([light.worn.legs.mod, light.shelf]).toEqual(['light', start.shelf]);
    expect(build(light.worn).weight).toBeLessThan(build(start.worn).weight);
    expect(refit(light, 1, 'over').worn.legs.mod).toBe('over');
    // 저장되는 글까지 처음과 같아야 한다
    for (const back of [refit(light, 1, 'light'), refit(light, 1, null), refit(refit(light, 1, 'save'), 1, 'save')]) expect(JSON.stringify(back)).toBe(JSON.stringify(start));
    expect(refit(start, 2, 'save').shelf[0]).toMatchObject({ id: 2, mod: 'save' });
  });

  it('기본 부품과 없는 부품은 고칠 수 없다', () => {
    for (const mod of MODS) expect(refit(start, 0, mod)).toEqual(start);
    expect(refit(start, 99, 'over')).toEqual(start);
  });

  it('벗고 다시 달아도, 설계도로 갈아입어도 남는다', () => {
    const light = draft(refit(start, 1, 'light'), 0);
    const off = equip(light, 'legs', 0);
    expect(equip(off, 'legs', 1).worn.legs.mod).toBe('light');
    expect(dress(off, light.plans[0]!).worn.legs.mod).toBe('light');
  });
});

describe('설계도', () => {
  const two = (): Stock => {
    const parts = SLOTS.flatMap((s, i) => [part(s, i * 2 + 1), part(s, i * 2 + 2, { line: 'mute' })]);
    let stock = stowAll(fresh(), parts);
    for (const [i, s] of SLOTS.entries()) stock = equip(stock, s, i * 2 + 1);
    stock = draft(stock, 0);
    for (const [i, s] of SLOTS.entries()) stock = equip(stock, s, i * 2 + 2);
    return draft(stock, 2);
  };

  it('적어 둔 차림으로 한 번에 갈아입고, 부품이 늘거나 사라지지 않는다', () => {
    const stock = two();
    expect(stock.plans.map((p) => p !== null)).toEqual([true, false, true]);
    const next = dress(stock, stock.plans[0]!);
    expect(planned(next.worn)).toEqual(stock.plans[0]);
    expect(ids(owned(next))).toEqual(ids(owned(stock)));
    expect(planned(dress(next, stock.plans[2]!).worn)).toEqual(planned(stock.worn));
  });

  it('기본 부품으로 적은 자리는 벗는다', () => {
    const stock = two();
    const next = dress(stock, planned(fresh().worn));
    expect(next.worn).toEqual(fresh().worn);
    expect(owned(next)).toHaveLength(SLOTS.length * 2);
  });

  it('이제 없는 부품의 자리는 지금 단 것을 남기고, 나머지는 갈아입는다', () => {
    const stock = two();
    const plan = stock.plans[0]!;
    const lost = { ...stock, shelf: stock.shelf.filter((p) => p.id !== plan.legs) };
    const next = dress(lost, plan);
    expect(planned(next.worn)).toEqual({ ...plan, legs: stock.worn.legs.id });
    // 다른 자리의 번호가 적혀 있어도 그 자리에 달지 않는다
    const odd = dress(stock, { ...plan, legs: plan.blade });
    expect(odd.worn.legs).toEqual(stock.worn.legs);
  });
});

describe('사냥 기록', () => {
  it('뜯어 간 자리는 한 번만 적히고, 이기면 지워지며 횟수가 오른다', () => {
    let stock = fresh();
    for (const site of [...SITES, ...SITES]) stock = scar(stock, 'after', site);
    expect(stock.hunts).toEqual({ mute: { day: 0, torn: [] }, after: { day: 0, torn: SITES.map((site) => ({ site, danger: 1 })) } });
    expect(scar(stock, 'after', 'legs')).toBe(stock);
    const won = felled(stock, 'after');
    expect(won.hunts).toEqual({ mute: { day: 0, torn: [] }, after: { day: 1, torn: [] } });
    // 창고와 단계는 그대로다
    expect({ ...won, hunts: null }).toEqual({ ...fresh(), hunts: null });
  });

  it('높은 단계에서 뜯고 진 자리는 낮은 단계에서 이겨도 메운 채로 남는다', () => {
    const at = (stock: Stock, danger: number): Stock => ({ ...stock, danger });
    let stock: Stock = { ...fresh(), reached: 10 };
    stock = scar(scar(at(stock, 10), 'mute', 'legs'), 'mute', 'cargo');
    stock = scar(at(stock, 2), 'mute', 'legs');
    const high = [{ site: 'legs', danger: 10 }, { site: 'cargo', danger: 10 }];
    expect(stock.hunts.mute.torn).toEqual([...high, { site: 'legs', danger: 2 }]);
    stock = felled(stock, 'mute');
    expect(stock.hunts.mute).toEqual({ day: 1, torn: high });
    // 그 단계를 이겨야 새로 차려입는다
    expect(felled(at(stock, 10), 'mute').hunts.mute).toEqual({ day: 2, torn: [] });
  });
});
