// 이름표가 빠짐없이 채워졌는지, 이름을 넣어 만드는 문장이 어긋나지 않는지 본다.
import { describe, expect, it } from 'vitest';
import page from '../index.html?raw';
import { BEDS } from '../src/audio/beds';
import { SHOTS } from '../src/audio/cues';
import { counsel } from '../src/game/ending';
import { STAGES } from '../src/game/field';
import { DAWN } from '../src/dawn';
import { DAYBREAK } from '../src/daybreak';
import { LORE } from '../src/lore';
import { leaked, onlyTheirs } from '../tools/theirs';
import { BONUS, ENEMY, GRADE, GRADES, LINE, LINES, MAIN, MOD, NAMES, SLOT, SLOTS, TRAIT } from '../src/parts/catalog';

/** 이름표에 든 글을 자리와 함께 모두 꺼낸다. */
function texts(of: unknown, at = ''): [string, string][] {
  return typeof of === 'string' ? [[at, of]] : Object.entries(of as object).flatMap(([key, v]) => texts(v, at ? `${at}.${key}` : key));
}

/** 받침으로 끝나는 한글인가. */
const closed = (name: string): boolean => (name.charCodeAt(name.length - 1) - 0xac00) % 28 > 0;

describe.each([['배포본', DAWN], ['배포본의 영어', DAYBREAK], ['지금 쓰는 것', LORE]])('이름표: %s', (_, lore) => {
  it('빈 글이나 앞뒤에 남은 빈칸이 없다. 결과 화면의 한 줄만 비워도 된다', () => {
    for (const [at, text] of texts(lore)) {
      expect(text, at).toBe(text.trim());
      if (!/^ends\.\w+\.line$/.test(at)) expect(text, at).not.toBe('');
    }
  });

  it('부품 이름이 서로 겹치지 않는다', () => {
    const names = LINES.flatMap((line) => SLOTS.flatMap((slot) => lore.parts[line][slot]));
    expect(new Set(names).size).toBe(names.length);
  });

  it('요령은 그 구역에서 만나는 기계의 이름을 부른다', () => {
    const { drone, turret, bastion } = lore.troops;
    expect(lore.tips.places[0]).toContain(drone.name.split(' ').at(-1));
    expect(lore.tips.places[1]).toContain(turret.name.split(' ').at(-1));
    expect(lore.tips.places[2]).toContain(bastion.name);
    expect(lore.tips.duel).toMatch(/Shift.*R/);
    expect(lore.places[2].order).toContain(bastion.name);
  });
});

describe.each([['배포본', DAWN], ['지금 쓰는 것', LORE]])('한국어 이름표: %s', (_, lore) => {
  it('상대의 이름은 받침으로 끝난다. 뒤에 이와 을을 붙여 쓴다', () => {
    for (const foe of Object.values(lore.foes)) expect(closed(foe.name), foe.name).toBe(true);
  });
});

describe('황동 도시에 없는 말', () => {
  const odd = (all: [string, string][], words: string[]): string[] => all.flatMap(([at, text]) => words.filter((w) => text.includes(w)).map((w) => `${at}: ${w}`));

  it('이름표에 흔한 로봇 게임의 말이 없다', () => {
    expect(odd([...texts(DAWN), ...texts(LORE)], ['유도탄', '추적탄', '작전', '드론', '기체', '재기동', '포대', '임무', '출력', '격납고', '제압'])).toEqual([]);
  });

  it('상대에게 쌓이는 것은 언제나 울림이라고 부른다', () => {
    expect(odd([...texts(DAWN), ...texts(LORE)], ['균형'])).toEqual([]);
  });

  it('영어 이름표에도 흔한 로봇 게임의 말이 없다', () => {
    expect(texts(DAYBREAK).filter(([, text]) => /robot|drone|missile|mech\b|hangar|\bunit\b|reboot|stagger gauge/i.test(text))).toEqual([]);
  });

  it('소리 고르는 방도 같은 말을 쓴다', () => {
    const cues = Object.values({ ...SHOTS, ...BEDS }).flatMap((cue): [string, string][] => [[`${cue.id}.name`, cue.name], [`${cue.id}.when`, cue.when], ...cue.takes.map((t): [string, string] => [`${cue.id}.${t.id}`, `${t.name}. ${t.note}`])]);
    expect(cues.length).toBeGreaterThan(100);
    expect(odd(cues, ['유도탄', '추적탄', '작전', '기체', '특제품', '시제품', '콘크리트', '전선', '로봇', '드론'])).toEqual([]);
  });

  it('능력치와 등급의 이름도 같은 말을 쓴다', () => {
    expect(odd(texts({ MAIN, BONUS, GRADE, SLOT, LINE, ENEMY, TRAIT, MOD }), ['유도탄', '작전', '드론', '기체', '로봇', '출력', '균형', '제압', '특제품', '양산품', '개량품'])).toEqual([]);
  });
});

describe('공개되는 곳에 섞인 글 찾기', () => {
  const NAMES = /(?<![가-힣])가온누리|gaonnuri/i;
  const banned = onlyTheirs({ a: '가온누리의 집', b: ['하얀 시험 날', '짧다'], c: '함께 쓰는 글' }, { a: '여명의 집', c: '함께 쓰는 글' });

  it('저쪽에만 있는 네 글자 이상의 글만 막는다', () => {
    expect(banned).toEqual(['가온누리의 집', '하얀 시험 날']);
  });

  it('이름은 어디에 있어도 걸리고, 앞뒤를 함께 보여 준다', () => {
    expect(leaked('// 가온누리를 닮은 것', NAMES, [])).toContain('가온누리를 닮은');
    expect(leaked('art/Gaonnuri.png', NAMES, [])).toContain('Gaonnuri');
    expect(leaked('다른가온누리', NAMES, [])).toBeNull();
  });

  it('다른 낱말에 든 토막은 걸리지 않는다', () => {
    expect(leaked('하얀 시험 날짜', NAMES, banned)).toBeNull();
    for (const text of ['하얀 시험 날을 달았다', '"하얀 시험 날"']) expect(leaked(text, NAMES, banned), text).not.toBeNull();
  });
});

describe('이름표를 읽는 곳', () => {
  it('부품 목록과 상대의 이름은 지금 고른 이름표의 것이다', () => {
    expect(NAMES).toBe(LORE.parts);
    for (const line of LINES) expect(LINE[line]).toMatchObject(LORE.lines[line]);
    for (const slot of SLOTS) expect(SLOT[slot].name).toBe(LORE.slots[slot]);
    for (const grade of GRADES) expect(GRADE[grade].name).toBe(LORE.grades[grade]);
    expect(TRAIT).toBe(LORE.traits);
    expect([MAIN.crush.name, MAIN.crush.what, BONUS.crush.name]).toEqual([LORE.poise.name, LORE.poise.force, LORE.poise.force]);
    for (const kind of ['mute', 'after'] as const) expect(ENEMY[kind]).toMatchObject(LORE.foes[kind]);
  });

  it('구역마다 이름과 요령이 하나씩 있다', () => {
    expect(LORE.places).toHaveLength(STAGES.length);
    expect(LORE.tips.places).toHaveLength(STAGES.length);
  });

  it('쓰러진 뒤에는 부품을 갈아 다는 곳을 제 이름으로 부른다', () => {
    expect(counsel({ end: 'lose', passed: 1, run: { prized: false, got: { gained: [], broken: [], dropped: [], opened: null } } }).join(' ')).toContain(LORE.bay);
  });

  it('첫 문서에는 공개판의 제목이 두 말로 적혀 있다', () => {
    expect(page).toContain(`<title>${DAYBREAK.title} (${DAWN.title})</title>`);
  });
});
