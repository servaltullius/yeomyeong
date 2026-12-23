// 셰이더의 글에서, 이 PC에서는 돌아가도 다른 그래픽 카드에서 달라질 수 있는 셈을 찾는다.
import { describe, expect, it } from 'vitest';

const SOURCES = import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });
const NUMBER = /^[-+]?(\d+\.?\d*|\.\d+)$/;

/** name(...)을 부른 곳마다 인자를 나눈다. */
function calls(text: string, name: string): string[][] {
  return [...text.matchAll(new RegExp(`\\b${name}\\(`, 'g'))].map((m) => {
    const args = [''];
    let depth = 1;
    for (let i = m.index + m[0].length; i < text.length; i++) {
      const c = text[i]!;
      if ('([{'.includes(c)) depth++;
      if (')]}'.includes(c) && --depth === 0) break;
      if (c === ',' && depth === 1) args.push('');
      else args[args.length - 1] += c;
    }
    return args.map((a) => a.trim());
  });
}

describe('셰이더', () => {
  it('smoothstep의 앞 경계는 뒤 경계보다 작다. 거꾸로 쓰면 결과가 정해져 있지 않다', () => {
    let count = 0;
    const wrong: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) for (const [from, to, x] of calls(text, 'smoothstep')) {
      count++;
      if (NUMBER.test(from!) && NUMBER.test(to ?? '') && Number(from) >= Number(to)) wrong.push(`${file}: smoothstep(${from}, ${to}, ${x})`);
      // 앞이 곱한 값이고 뒤가 같은 것의 더 작은 배수이거나 0이면 거꾸로다
      const [a, b] = [/^([\w.]+) \* ([\d.]+)$/.exec(from!), /^([\w.]+) \* ([\d.]+)$/.exec(to ?? '')];
      if (a && ((b && a[1] === b[1] && Number(a[2]) >= Number(b[2])) || (NUMBER.test(to!) && Number(to) === 0))) wrong.push(`${file}: smoothstep(${from}, ${to}, ${x})`);
    }
    expect(count).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  });
});
