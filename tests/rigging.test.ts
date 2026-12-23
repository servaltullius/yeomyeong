// 상대가 입고 나오는 것. 이 표가 모습과 공격과 전리품을 모두 정하므로, 다시 만나도 같아야 하고 이겨야만 바뀌어야 한다.
import { describe, expect, it } from 'vitest';
import { FOES, type FoeKind } from '../src/game/tune';
import { GRADES, SITES, SLOTS, type Line, type Slot, type TearSlot } from '../src/parts/catalog';
import { felled, fresh, owned, scar, stow, type Stock } from '../src/parts/hangar';
import { shattered, type Part } from '../src/parts/part';
import { burden, plain, rigging, TREASURE, type Hunt, type Rigging } from '../src/parts/rigging';
import { made } from './hunting';

const day = (n: number): Hunt => ({ day: n, torn: [] });
const DAYS = Array.from({ length: 200 }, (_, i) => day(i));
const relic = (kind: FoeKind, level = 1): Part => made(TREASURE[kind].slot, TREASURE[kind].line, 'proto', level);
/** 번호를 뺀 모습. 창고에 든 것이 달라지면 번호는 밀려도 된다. */
const look = (rig: Rigging): Omit<Part, 'id'>[] => SLOTS.map((s) => ({ ...rig[s], id: 0 }));
/** 다음 출격의 상대. */
const next = (stock: Stock, kind: FoeKind): Rigging => rigging(kind, stock.danger, stock.hunts[kind], owned(stock), stock.next);

describe('같은 상대는 같은 차림으로 나온다', () => {
  it.each(FOES)('%s: 상대와 위험과 횟수가 같으면 부품의 옵션까지 같다', (kind) => {
    for (const danger of [1, 7, 40]) for (const hunt of DAYS.slice(0, 20)) expect(rigging(kind, danger, hunt, [], 5)).toEqual(rigging(kind, danger, hunt, [], 5));
  });

  it.each(FOES)('%s: 횟수나 위험이 다르면 차림이 다르다', (kind) => {
    const seen = new Set(DAYS.map((hunt) => JSON.stringify(look(rigging(kind, 3, hunt, [], 1)))));
    expect(seen.size).toBe(DAYS.length);
    // 단계만 오르고 나머지가 같은 옷을 되풀이하지 않는다
    const grades = (danger: number): string => SLOTS.map((s) => rigging(kind, danger, day(0), [], 1)[s].grade).join();
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(grades)).size).toBeGreaterThan(4);
  });

  it('부품은 모두 그 위험 단계의 것이고, 네 등급이 다 나온다', () => {
    const seen = new Set<string>();
    for (const kind of FOES) for (const hunt of DAYS) for (const p of Object.values(rigging(kind, 6, hunt, [], 1))) {
      expect(p.level).toBe(6);
      seen.add(p.grade);
    }
    expect([...seen].sort()).toEqual([...GRADES].sort());
  });
});

describe('이겨야 바뀐다', () => {
  it.each(FOES)('%s: 하나를 뜯고 물러나면 그 자리에만 주조품을 메우고 온다', (kind) => {
    for (const site of SITES.filter((s): s is TearSlot => s !== 'cargo')) {
      const start: Stock = { ...fresh(), danger: 2, reached: 2 };
      const rig = next(start, kind);
      const after = scar(stow(start, rig[site])[0], kind, site);
      const again = next(after, kind);
      for (const slot of SLOTS) {
        if (slot === site) expect(again[slot]).toMatchObject({ slot, line: kind, grade: 'stock', level: 2, bonuses: [] });
        else expect({ ...again[slot], id: 0 }).toEqual({ ...rig[slot], id: 0 });
      }
    }
  });

  it('다른 단계의 차림에는 뜯긴 자리가 남지 않는다', () => {
    const at = (stock: Stock, danger: number): Stock => ({ ...stock, danger, reached: 9 });
    const start = at(fresh(), 9);
    const lower = next(at(scar(start, 'mute', 'legs'), 5), 'mute');
    expect(look(lower)).toEqual(look(next(at(fresh(), 5), 'mute')));
  });

  it('첫 부품만 챙기고 나가기를 되풀이하면 좋은 것이 남지 않는다', () => {
    let stock = fresh();
    for (const site of SITES) stock = scar(stock, 'mute', site);
    const rig = next(stock, 'mute');
    expect(SLOTS.filter((s) => s !== 'blade').map((s) => rig[s].grade)).toEqual(Array(6).fill('stock'));
    expect(burden('mute', 1, stock.hunts.mute, 1)).toMatchObject({ grade: 'stock', bonuses: [] });
  });

  it.each(FOES)('%s: 쓰러뜨리면 새로 차려입고, 뜯긴 자리도 다시 채워 나온다', (kind) => {
    const start = scar(scar(fresh(), kind, 'legs'), kind, 'cargo');
    const won = felled(start, kind);
    expect(won.hunts[kind]).toEqual({ day: 1, torn: [] });
    expect(look(next(won, kind))).toEqual(look(rigging(kind, 1, day(1), [], 1)));
    expect(look(next(won, kind))).not.toEqual(look(next(start, kind)));
    // 다른 상대의 차림은 그대로다
    const other = FOES.find((f) => f !== kind)!;
    expect(next(won, other)).toEqual(next(start, other));
  });
});

describe('부품의 번호', () => {
  it('한 번에 나오는 부품과 짐의 번호가 서로 겹치지 않고, 가진 것과도 겹치지 않는다', () => {
    let stock = fresh();
    for (let i = 0; i < 40; i++) {
      const kind = FOES[i % 2]!;
      const hunt = stock.hunts[kind];
      const parts = [...Object.values(next(stock, kind)), burden(kind, stock.danger, hunt, stock.next)];
      const ids = [...owned(stock), ...parts].map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(Math.min(...parts.map((p) => p.id))).toBeGreaterThan(0);
      // 몇 개만 챙기고, 세 판에 한 번은 진다
      for (const p of parts.filter((_, n) => (n + i) % 3 === 0)) stock = stow(stock, p)[0];
      if (i % 3) stock = felled(stock, kind);
    }
  });
});

describe('계열', () => {
  it('묵언은 갈비 안에 꽂힌 칼을 빼고는 제 것만 단다', () => {
    for (const hunt of DAYS) for (const mine of [[], [relic('mute')]]) {
      const rig = rigging('mute', 4, hunt, mine, 1);
      for (const at of SLOTS) if (rig[at].slot === at) expect([at, rig[at].line]).toEqual([at, 'mute']);
      expect(SLOTS.filter((at) => rig[at].slot !== at).every((at) => at === 'core')).toBe(true);
    }
  });

  it('잔광은 자리마다 넷에 하나쯤 여명의 것을 걸치고, 무기는 언제나 제 것이다', () => {
    const lines = new Map<Line, number>();
    // 왼팔에는 간판 유물이 달려 있으므로 뺀다
    for (const hunt of DAYS) {
      const rig = rigging('after', 4, hunt, [], 1);
      expect(rig.blade.line).toBe('after');
      for (const slot of ['shoulders', 'legs', 'back', 'jets', 'core'] as const) lines.set(rig[slot].line, (lines.get(rig[slot].line) ?? 0) + 1);
    }
    expect([...lines.keys()].sort()).toEqual(['after', 'dawn']);
    expect(Math.abs(lines.get('dawn')! / (DAYS.length * 5) - 0.25)).toBeLessThan(0.05);
  });

  it('문지기 거상은 여명의 부품 하나를 지고 오고, 어느 자리의 것이든 나온다', () => {
    const slots = new Set<Slot>();
    for (const kind of FOES) for (const hunt of DAYS) {
      const p = burden(kind, 5, hunt, 1);
      expect([p.line, p.level]).toEqual(['dawn', 5]);
      slots.add(p.slot);
    }
    expect(slots.size).toBe(SLOTS.length);
  });

  it('규칙만 볼 때의 차림은 모두 제 계열의 단조품이다', () => {
    for (const kind of FOES) for (const slot of SLOTS) expect(plain(kind)[slot]).toMatchObject({ slot, line: kind, grade: 'tuned' });
  });
});

describe('간판 유물', () => {
  /** 간판 유물을 달고 나온 날의 비율. */
  const often = (kind: FoeKind, danger: number, mine: readonly Part[]): number => DAYS.filter((hunt) => {
    const p = rigging(kind, danger, hunt, mine, 1)[TREASURE[kind].at];
    return p.slot === TREASURE[kind].slot && p.line === TREASURE[kind].line && p.grade === 'proto';
  }).length / DAYS.length;

  it('묵언의 갈비 안에는 여명의 칼이, 잔광의 왼팔에는 여명의 팔이 있다', () => {
    expect(rigging('mute', 2, day(0), [], 1).core).toMatchObject({ slot: 'blade', line: 'dawn', grade: 'proto', level: 2 });
    expect(rigging('after', 2, day(0), [], 1).arms).toMatchObject({ slot: 'arms', line: 'dawn', grade: 'proto', level: 2 });
  });

  it.each(FOES)('%s: 온전한 것을 가질 때까지 늘 달고 나오고, 가지면 그친다', (kind) => {
    expect(often(kind, 3, [])).toBe(1);
    // 깨진 것과 다른 유물은 가진 것으로 치지 않는다
    expect(often(kind, 3, [shattered(relic(kind, 3)), made('legs', 'dawn', 'proto', 3)])).toBe(1);
    // 가졌으면 그 자리에 유물이 나올 차례에만 드물게 섞인다
    expect(often(kind, 3, [relic(kind, 3)])).toBeLessThan(0.15);
  });

  it.each(FOES)('%s: 뜯어 간 날에는 주조품으로 메우고, 깨뜨렸으면 이긴 다음에 다시 달고 나온다', (kind) => {
    const { at } = TREASURE[kind];
    const start = fresh();
    const whole = next(start, kind)[at];
    const broke = scar(stow(start, shattered(whole))[0], kind, at);
    expect(next(broke, kind)[at]).toMatchObject({ slot: at, line: kind, grade: 'stock' });
    expect(next(felled(broke, kind), kind)[at]).toMatchObject({ slot: TREASURE[kind].slot, line: 'dawn', grade: 'proto' });
  });

  it('막는 힘이 단계를 따르는 팔은, 위험이 가진 것보다 세 단계 높아지면 새것을 달고 나온다', () => {
    const mine = [relic('after', 2), relic('after', 4)];
    expect(often('after', 6, mine)).toBeLessThan(0.15);
    expect(often('after', 7, mine)).toBe(1);
  });
});
