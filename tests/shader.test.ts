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

/** 숫자와 이름과 사칙연산과 max, min으로만 된 식에, 이름마다 v를 넣은 값. 셈할 수 없으면 null이다. */
function value(expr: string, v: number): number | null {
  const plain = expr.replace(/\b(max|min)\(/g, '(').replace(/(?<![\w.])[A-Za-z_][\w.]*(?!\s*\()/g, '');
  if (/[^\d\s.+\-*/(),]/.test(plain)) return null;
  const filled = expr.replace(/(?<![\w.])[A-Za-z_][\w.]*/g, (name) => (name === 'max' || name === 'min' ? `Math.${name}` : `(${v})`));
  return new Function(`return (${filled});`)() as number;
}

describe('셰이더', () => {
  it('smoothstep의 앞 경계는 뒤 경계보다 작다. 거꾸로 쓰면 결과가 정해져 있지 않다', () => {
    let count = 0;
    let blind = 0;
    const wrong: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) for (const [from, to, x] of calls(text, 'smoothstep')) {
      count++;
      if (NUMBER.test(from!) && NUMBER.test(to ?? '') && Number(from) >= Number(to)) wrong.push(`${file}: smoothstep(${from}, ${to}, ${x})`);
      // 이름이 든 식은 이름에 0에서 1까지 넣어 보고, 한 번이라도 앞이 크면 거꾸로다
      const pairs = [0, 0.3, 0.5, 1].map((v) => [value(from!, v), value(to ?? '?', v)] as const);
      if (pairs.some(([a, b]) => a === null || b === null)) blind++;
      else if (pairs.some(([a, b]) => a! > b!)) wrong.push(`${file}: smoothstep(${from}, ${to}, ${x})`);
    }
    expect(count).toBeGreaterThan(100);
    // 함수나 끼워 넣은 글이 든 식은 셈하지 못한다. 그런 것이 늘어 시험이 헛도는 일을 막는다
    expect(blind).toBeLessThan(count * 0.12);
    expect(wrong).toEqual([]);
  });

  it('표를 읽는 셰이더 조각을 쓰는 곳은 그 표도 함께 건다. 빠지면 검게 나온다', () => {
    const missing: string[] = [];
    // .glsl.ts는 글만 담는다. 거는 일은 그것을 쓰는 쪽이 한다
    for (const [file, text] of Object.entries(SOURCES).filter(([file]) => !file.endsWith('.glsl.ts'))) for (const [piece, uniforms] of [['NOISE_GLSL', 'NOISE_UNIFORMS'], ['READ_GLSL', 'STONE_UNIFORMS'], ['METAL_GLSL', 'METAL_UNIFORMS']] as const) {
      // fxMaterial은 잡음 표를 늘 건다
      if (new RegExp(`\\$\\{[^}]*\\b${piece}\\b`).test(text) && !text.includes(`${uniforms}`) && !(piece === 'NOISE_GLSL' && text.includes('fxMaterial('))) missing.push(`${file}: ${piece}`);
    }
    expect(missing).toEqual([]);
  });
});
