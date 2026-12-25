// 영어로 켰을 때 화면에 한국어가 남지 않는지, 어느 말로 켤지 바르게 고르는지 본다.
import { parseAst } from 'vite';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/core/tongue', async (real) => ({ ...(await real<typeof import('../src/core/tongue')>()), TONGUE: 'en', tr: (_: unknown, en: unknown) => en }));

import { GROUPS } from '../src/audio/catalog';
import { GLOSS, gloss } from '../src/audio/gloss';
import { choose } from '../src/core/tongue';
import { many } from '../src/core/words';
import { DAYBREAK } from '../src/daybreak';
import { counsel } from '../src/game/ending';
import { blame, HANDS, slip } from '../src/game/readout';
import { LORE } from '../src/lore';
import { BONUS, ENEMY, GRADE, LINE, MAIN, MOD, SLOT, TRAIT } from '../src/parts/catalog';

const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;
const texts = (of: unknown): string[] => (typeof of === 'string' ? [of] : of && typeof of === 'object' ? Object.values(of).flatMap(texts) : []);
const korean = (of: unknown): string[] => texts(of).filter((t) => HANGUL.test(t));

describe('어느 말로 켤지', () => {
  it('고른 적이 없으면 브라우저가 바라는 말 가운데 아는 것을 쓴다', () => {
    expect(choose(null, ['ko-KR', 'ko', 'en-US'])).toBe('ko');
    expect(choose(null, ['en-US', 'ko'])).toBe('en');
    expect(choose(null, ['ja', 'ko-KR'])).toBe('ko');
  });

  it('아는 말이 하나도 없으면 영어로 쓴다', () => {
    expect(choose(null, ['fr-FR', 'de'])).toBe('en');
    expect(choose(null, [])).toBe('en');
    // kok는 콘칸어다. 앞의 두 글자만 보면 한국어로 잘못 읽는다
    expect(choose(null, ['kok-IN'])).toBe('en');
  });

  it('고른 말이 브라우저의 말보다 앞선다. 망가진 값이면 없던 것으로 친다', () => {
    expect(choose('en', ['ko-KR'])).toBe('en');
    expect(choose('ko', ['en-US'])).toBe('ko');
    expect(choose('??', ['ko-KR'])).toBe('ko');
  });
});

describe('영어로 켰을 때', () => {
  it('이름표와 부품 목록에 한국어가 없다', () => {
    expect(LORE.title).toMatch(/^[A-Za-z]+$/);
    expect(korean([DAYBREAK, LORE, SLOT, GRADE, LINE, ENEMY, MAIN, BONUS, TRAIT, MOD, HANDS])).toEqual([]);
  });

  it('소리 고르는 방의 이름과 설명이 모두 옮겨져 있다', () => {
    const all = GROUPS.flatMap((g) => [g.name, ...g.cues.flatMap((c) => [c.name, c.when, ...c.takes.flatMap((t) => [t.name, t.note])])]);
    expect(all.length).toBeGreaterThan(500);
    expect([...new Set(all)].filter((t) => HANGUL.test(gloss(t)))).toEqual([]);
    // 더는 쓰지 않는 글이 사전에 남아 있으면 안 된다
    const used = new Set(all);
    expect(Object.keys(GLOSS).filter((k) => !used.has(k))).toEqual([]);
  });

  it('쓰러진 까닭과 다음에 할 일을 온전한 문장으로 적는다', () => {
    expect(blame('mute', 'slam', null)).toBe(`Felled by ${LORE.foes.mute.name}'s slam`);
    expect(blame('mute', 'slam', 'dry')).toBe(`Felled by ${LORE.foes.mute.name}'s slam. ${slip('dry')}`);
    expect(blame('after', 'missile', null)).toBe(`Felled by a ${LORE.seeker.toLowerCase()}`);
    expect(korean([slip(null), slip(1), ...(['heart', 'slug', 'pellet', 'bolt', 'missile', 'torpedo', 'shell', 'rail', 'scrap', 'ring', 'verdict', 'requiem'] as const).map((by) => blame('mute', by, null))])).toEqual([]);
    const run = { prized: false, got: { gained: [], broken: [], dropped: [], opened: 4 } };
    expect(korean([...counsel({ end: 'lose', passed: 1, run }), ...counsel({ end: 'win', passed: null, run })])).toEqual([]);
  });

  it('하나와 여럿을 가려 센다', () => {
    expect([many(1, 'part'), many(3, 'part')]).toEqual(['1 part', '3 parts']);
  });
});

describe('소스에 적힌 글', () => {
  /** 한국어만 적어 두는 곳. 이름표와 소리의 표는 따로 옮기고, 개발용 화면은 배포하지 않는다. */
  const OWN = /^\/src\/(dawn\.ts|audio\/(cues|beds|catalog|gloss)\.ts|core\/words\.ts|dev\/)/;
  const NOTE = /\/\/.*|\/\*[^]*?\*\//g;
  interface Node { type: string; start: number; [key: string]: unknown }

  /** 두 말로 적지 않은 한국어를 줄과 함께 꺼낸다. 콘솔에 남기는 글과 개발자가 볼 오류는 뺀다. */
  function bare(code: string): string[] {
    const found: string[] = [];
    const walk = (node: unknown, hush: boolean): void => {
      if (Array.isArray(node)) for (const n of node) walk(n, hush);
      if (Array.isArray(node) || !node || typeof node !== 'object') return;
      const n = node as Node;
      const callee = n['callee'] as { name?: string; object?: { name?: string }; property?: { name?: string } } | undefined;
      const quiet = hush || (n.type === 'CallExpression' && (callee?.name === 'tr' || callee?.object?.name === 'console')) || (n.type === 'NewExpression' && callee?.name === 'Error');
      // 글꼴을 미리 부를 때 견본으로 준 글자다
      const sample = n.type === 'CallExpression' && callee?.property?.name === 'load';
      // 셰이더에 적은 설명은 화면에 나오지 않는다
      const text = String((n.type === 'Literal' ? n['value'] : n.type === 'TemplateElement' && (n['value'] as { raw: string }).raw) || '').replace(NOTE, '');
      if (HANGUL.test(text) && !quiet) found.push(`${code.slice(0, n.start).split('\n').length}: ${text}`);
      for (const [key, value] of Object.entries(n)) if (key !== 'type') walk(value, quiet || sample);
    };
    walk(parseAst(code, { lang: 'ts' }), false);
    return found;
  }

  it('빠뜨린 자리를 찾아낸다', () => {
    expect(bare("const a = tr('멈춤', 'Pause'); console.warn('안 된다');")).toEqual([]);
    expect(bare("const a = 1;\nconst b = `${a}개`; // 설명\nconst c = f('멈춤');")).toEqual(['2: 개', '3: 멈춤']);
  });

  it('화면에 나오는 한국어에는 언제나 영어가 나란히 있다', () => {
    const files = import.meta.glob<string>(['/src/**/*.ts', '!/src/**/*.d.ts'], { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(files).length).toBeGreaterThan(80);
    expect(Object.entries(files).filter(([path]) => !OWN.test(path)).flatMap(([path, code]) => bare(code).map((line) => `${path}:${line}`))).toEqual([]);
  });
});
