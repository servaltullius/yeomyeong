import { describe, expect, it } from 'vitest';
import { object, subject } from '../src/core/words';

describe('조사', () => {
  it('한글은 받침을 따르고, 숫자는 읽는 소리를 따른다', () => {
    expect(['묵언', '여명', '바퀴'].map(object)).toEqual(['묵언을', '여명을', '바퀴를']);
    expect(Array.from({ length: 10 }, (_, i) => subject(`위험 ${i + 1}`))).toEqual([
      '위험 1이', '위험 2가', '위험 3이', '위험 4가', '위험 5가', '위험 6이', '위험 7이', '위험 8이', '위험 9가', '위험 10이',
    ]);
  });
});
