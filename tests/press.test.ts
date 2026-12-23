import { describe, expect, it } from 'vitest';
import { steady } from '../src/ui/press';

describe('이어 누르기', () => {
  it('처음 누른 뒤 같은 자리에 온 다른 단추에는 듣지 않는다', () => {
    const takes = steady();
    expect(takes(1, '황동 공방')).toBe(true);
    expect(takes(2, 'plan-more')).toBe(false);
    expect(takes(3, 'plan-more')).toBe(false);
    // 손을 뗐다가 보고 누르면 듣는다
    expect(takes(1, 'plan-more')).toBe(true);
  });

  it('같은 단추를 빠르게 여러 번 누르는 것은 다 듣는다', () => {
    const takes = steady();
    expect([1, 2, 3, 4].map((n) => takes(n, 'danger-more'))).toEqual([true, true, true, true]);
  });

  it('자판으로 누른 것은 언제나 듣는다', () => {
    const takes = steady();
    takes(1, 'row-1');
    expect(takes(0, 'row-2')).toBe(true);
    expect(takes(0, 'leave')).toBe(true);
  });
});
