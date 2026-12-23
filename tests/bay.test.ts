// 공방이 알려 주는 말. 어디에 서야 하는지, 유물의 값이 어떻게 되는지가 싸움의 규칙과 어긋나면 거짓말이 된다.
import { describe, expect, it } from 'vitest';
import { quarries, sheet, side, toll } from '../src/game/bay';
import { facing } from '../src/game/seams';
import { SLOTS, type Slot } from '../src/parts/catalog';
import { draft, dress, equip, fresh, scar, shelved, stow, type Stock } from '../src/parts/hangar';
import { outfit, type Part } from '../src/parts/part';
import { made, wearing } from './hunting';

const relic = (slot: Slot) => made(slot, 'mute', 'proto');
const stowed = (...parts: Part[]): Stock => parts.reduce((s, p) => stow(s, p)[0], fresh());

describe('서야 하는 쪽', () => {
  it('적힌 쪽에 서면 정말 그 자리가 빛난다', () => {
    const azimuth = { 정면: 0, 왼쪽: 90, 오른쪽: -90, '등 뒤': 180 } as Record<string, number>;
    for (const site of ['legs', 'arms', 'shoulders', 'back'] as const) expect(facing(azimuth[side(site)]!, new Set(), false, null)).toBe(site);
    // 가려 있던 둘은 앞의 것을 뜯은 뒤에 같은 쪽에서 빛난다
    expect(facing(azimuth[side('jets')]!, new Set(['back']), false, null)).toBe('jets');
    expect(facing(azimuth[side('core')]!, new Set(['legs']), true, null)).toBe('core');
  });
});

describe('유물의 값', () => {
  it('막아 줄 팔이 없으면 바랜다 하고, 막아 주면 바래지 않는다 한다', () => {
    expect(toll(relic('blade'), wearing())).toContain('바랜다');
    expect(toll(relic('blade'), wearing(made('arms', 'mute', 'custom')))).toContain('바래지 않는다');
  });

  it('팔에는 막아 주는 유물의 수를 적고, 막을 것이 없으면 적지 않는다', () => {
    const arms = made('arms', 'mute', 'custom');
    expect(toll(arms, wearing(relic('blade'), relic('legs')))).toContain('2개 가운데 1개');
    expect(toll(arms, wearing(relic('blade')))).toContain('모두 막아 준다');
    expect(toll(arms, wearing())).toBe('');
  });

  it('유물이 아닌 부품에는 적지 않는다', () => {
    expect(toll(made('legs', 'mute', 'custom'), wearing(relic('blade')))).toBe('');
  });
});

describe('상대의 오늘 차림', () => {
  const worn = { ...outfit((s) => made(s, 'mute', 'tuned')), core: relic('blade') };

  it('가져 보지 못한 유물만 감추고, 갈비 안에 꽂힌 칼은 칼로 가린다', () => {
    const at = (stock: Stock) => quarries(stock, { worn, cargo: null }).filter((q) => q.secret).map((q) => q.site);
    expect(at(fresh())).toEqual(['core']);
    expect(at(stowed({ ...relic('core'), id: 1 }))).toEqual(['core']);
    expect(at(stowed({ ...relic('blade'), id: 1 }))).toEqual([]);
  });

  it('이미 뜯어 간 자리와 짐을 메운 것으로 알린다', () => {
    const stock = scar(scar(fresh(), 'mute', 'arms'), 'mute', 'cargo');
    const list = quarries(stock, { worn, cargo: made('legs', 'mute', 'stock') });
    expect(list.filter((q) => q.patched).map((q) => q.site)).toEqual(['arms', 'cargo']);
    expect(list.map((q) => q.site)).toEqual([...SLOTS, 'cargo']);
  });
});

describe('설계도', () => {
  const stock = stowed({ ...made('legs', 'mute', 'custom'), id: 1 }, { ...made('legs', 'after', 'custom'), id: 2 });

  it('적은 차림에서 갈아 달면 달라지고, 갈아입으면 다시 같다', () => {
    const wrote = draft(equip(stock, 'legs', 1), 0);
    const plan = wrote.plans[0]!;
    expect(sheet(wrote, plan)).toEqual({ same: true, gone: [] });
    const other = equip(wrote, 'legs', 2);
    expect(sheet(other, plan)).toEqual({ same: false, gone: [] });
    expect(sheet(dress(other, plan), plan)).toEqual({ same: true, gone: [] });
  });

  it('이제 없는 부품의 자리를 알리고, 거기에 남는 지금 것은 견주지 않는다', () => {
    const wrote = draft(equip(stock, 'legs', 1), 0);
    const other = equip(wrote, 'legs', 2);
    const lost = { ...other, shelf: other.shelf.filter((p) => p.id !== 1) };
    expect(shelved(lost, 'legs')).toEqual([]);
    expect(sheet(lost, wrote.plans[0]!)).toEqual({ same: true, gone: ['legs'] });
  });
});
