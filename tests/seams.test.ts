// 어느 쪽에 서면 어디가 갈라지나. 여명이 돌아간 자리에 언제나 가를 것이 있어야 한다.
import { describe, expect, it } from 'vitest';
import { facing, SEAM, wayTo } from '../src/game/seams';
import type { TearSlot } from '../src/parts/catalog';
import { LOSSES, TEARS } from './hunting';

const none: ReadonlySet<TearSlot> = new Set();
const without = (...slots: TearSlot[]): ReadonlySet<TearSlot> => new Set(slots);
const only = (...slots: TearSlot[]): ReadonlySet<TearSlot> => new Set(TEARS.filter((s) => !slots.includes(s)));
/** -180도부터 180도까지. */
const ROUND = Array.from({ length: 73 }, (_, i) => i * 5 - 180);
/** 두 방위가 벌어진 각도. */
const apart = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

describe('선 쪽의 이음매', () => {
  it.each([
    ['정면', [0, 20, -20], 'legs'],
    ['상대의 왼쪽', [60, 90, 115], 'arms'],
    ['상대의 오른쪽', [-60, -90, -115], 'shoulders'],
    ['등 뒤', [180, -180, 150, -150], 'back'],
  ] as const)('%s에서는 그쪽의 것이 빛난다', (_, ways, slot) => {
    for (const way of ways) expect([way, facing(way, none, false, null)]).toEqual([way, slot]);
  });

  it('알려 준 방위로 돌아가면 그 자리가 빛난다', () => {
    for (const slot of ['arms', 'shoulders', 'legs', 'back'] as const) expect(facing(wayTo(slot), none, false, null)).toBe(slot);
    expect(facing(wayTo('jets'), without('back'), false, null)).toBe('jets');
    expect(facing(wayTo('core'), without('legs'), true, null)).toBe('core');
  });
});

describe('감춰진 자리', () => {
  it('추진기는 등을 뜯은 뒤에야 등 뒤에서 드러난다', () => {
    for (const way of ROUND) expect(facing(way, none, true, null)).not.toBe('jets');
    expect(facing(180, without('back'), false, null)).toBe('jets');
    // 등만 뜯었으면 다른 쪽은 그대로다
    expect([0, 90, -90].map((way) => facing(way, without('back'), false, null))).toEqual(['legs', 'arms', 'shoulders']);
  });

  it('화로는 힘을 다 풀고 다리까지 뜯긴 뒤에야 정면에서 열린다', () => {
    for (const way of ROUND) {
      expect(facing(way, none, true, null)).not.toBe('core');
      expect(facing(way, without('legs'), false, null)).not.toBe('core');
    }
    expect(facing(0, without('legs'), true, null)).toBe('core');
    expect(facing(180, without('legs'), true, null)).toBe('back');
  });

  it('감춰진 것만 남았으면 어디에 서도 그것이 드러난다', () => {
    for (const way of ROUND) {
      expect(facing(way, only('core'), false, null)).toBe('core');
      expect(facing(way, only('jets'), false, null)).toBe('jets');
      // 추진기는 등이 뜯겨 이미 드러났으므로 화로보다 먼저다
      expect(facing(way, only('jets', 'core'), false, null)).toBe('jets');
    }
  });
});

describe('그쪽에 남은 것이 없을 때', () => {
  it('가장 가까운 남은 것이 빛난다', () => {
    // 왼팔이 없으면 왼쪽에서는, 앞으로 치우치면 다리, 뒤로 치우치면 등이다
    expect(facing(60, without('arms'), false, null)).toBe('legs');
    expect(facing(115, without('arms'), false, null)).toBe('back');
    expect(facing(-60, without('shoulders'), false, null)).toBe('legs');
    expect(facing(-115, without('shoulders'), false, null)).toBe('back');
    // 정면이 비었으면 조금이라도 가까운 옆이다
    expect(facing(10, without('legs'), false, null)).toBe('arms');
    expect(facing(-10, without('legs'), false, null)).toBe('shoulders');
  });

  it('64가지 뜯긴 상태와 모든 방위에서, 여섯을 다 뜯었을 때만 빛나는 것이 없다', () => {
    for (const lost of LOSSES) for (const raged of [false, true]) for (const now of [null, ...TEARS]) for (const way of ROUND) {
      const slot = facing(way, new Set(lost), raged, now);
      expect(slot === null).toBe(lost.length === TEARS.length);
      if (slot) expect(lost).not.toContain(slot);
    }
  });
});

describe('두 자리의 경계', () => {
  it('경계에 서서 조금씩 흔들려도 빛나는 자리가 깜박이지 않는다', () => {
    for (const lost of LOSSES.filter((l) => l.length < TEARS.length)) for (const raged of [false, true]) for (let way = -180; way < 180; way++) {
      let now = facing(way, new Set(lost), raged, null);
      let turns = 0;
      for (let i = 0; i < 6; i++) {
        const next = facing(way + (i % 2 ? 3 : -3), new Set(lost), raged, now);
        if (next !== now) turns++;
        now = next;
      }
      expect(turns, `${lost.join('+')} ${way}도`).toBeLessThanOrEqual(1);
    }
  });

  it('넉넉히 돌아가면 옮겨 가고, 빛나던 것이 뜯기면 곧바로 옮겨 간다', () => {
    const edge = ROUND.find((way) => way > 0 && facing(way, none, false, null) === 'arms')!;
    expect(facing(edge, none, false, 'legs')).toBe('legs');
    expect(facing(edge + SEAM.stick * 2, none, false, 'legs')).toBe('arms');
    for (const way of ROUND) {
      const now = facing(way, none, false, null)!;
      const next = facing(way, without(now), false, now)!;
      expect(next).not.toBe(now);
      // 등을 뜯은 자리에서는 그 밑의 추진기가 이어서 빛난다
      if (now === 'back') expect([next, apart(way, wayTo(next)) <= 50]).toEqual(['jets', true]);
    }
  });
});
