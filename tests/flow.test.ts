// 판의 셈과 이어서 설 문, 자판이 판을 끊지 않는지 본다.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { counsel, ending } from '../src/game/ending';
import { Input } from '../src/game/input';
import { Tally } from '../src/game/tally';
import { LORE } from '../src/lore';
import { fresh } from '../src/parts/hangar';
import { points, type Outfit, type Part } from '../src/parts/part';

describe('쓰러진 임무를 잇는다', () => {
  const plan = { ...fresh(), sortie: 'raid', rival: 'mute', danger: 3 } as const;
  /** 문 둘을 넘고 쓰러졌다. */
  const fallen = (): Tally => {
    const t = new Tally();
    t.start(plan, 0);
    Object.assign(t.run, { seconds: 90, wrecks: 24, prized: true });
    t.finish(plan, 'lose', 2, 7, 12);
    return t;
  };

  it('쓰러지면 마지막으로 넘은 문에서 잇고, 싸운 것도 이어서 센다', () => {
    const t = fallen();
    expect(t.gate(plan)).toBe(2);
    t.start(plan, 2);
    expect(t.run).toMatchObject({ seconds: 90, wrecks: 24, prized: true, hurt: 7, best: 12, retries: 1 });
    // 다시 쓰러지면 또 이어지고, 이기면 이을 것이 없다
    expect(t.finish(plan, 'lose', 3, 5, 4)).toMatchObject({ hurt: 12, best: 12, retries: 1 });
    expect(t.gate(plan)).toBe(3);
    t.start(plan, 3);
    expect(t.finish(plan, 'win', 3, 1, 30)).toMatchObject({ hurt: 13, best: 30, retries: 2 });
    expect(t.gate(plan)).toBe(0);
  });

  it('다시 설 때 공방에서 갈아입지 않았으면 처음 나갈 때의 차림을, 갈아입었으면 그 차림을 기억한다', () => {
    const [first, fused, chosen] = [101, 102, 103].map((id) => ({ ...plan.worn, legs: { ...plan.worn.legs, id } }));
    const again = (now: typeof plan.worn): Outfit => {
      const t = new Tally();
      t.start({ ...plan, worn: first! }, 0);
      t.finish({ ...plan, worn: fused! }, 'lose', 2, 0, 0);
      t.start({ ...plan, worn: now }, 2);
      return t.run.left;
    };
    expect(again(fused!)).toEqual(first);
    expect(again(chosen!)).toEqual(chosen);
  });

  it('이번에 서기 전에 얻은 것과 이번에 얻은 것을 가른다', () => {
    const t = fallen();
    t.run.got = { ...t.run.got, gained: [plan.worn.legs, plan.worn.arms] };
    t.finish(plan, 'lose', 2, 0, 0);
    t.start(plan, 2);
    expect(t.run.before).toBe(2);
  });

  it('내구를 1초마다 적고, 화면이 느려 한 번에 여러 초가 지나도 빠뜨리지 않는다', () => {
    const t = new Tally();
    t.start(plan, 0);
    for (let i = 0; i < 90; i++) t.pass(1 / 60, 1);
    t.note('hurt');
    t.pass(2.6, 0.4);
    expect(t.run.life).toEqual([1, 1, 0.4, 0.4, 0.4]);
    expect(t.run.beats).toMatchObject([{ kind: 'hurt', at: expect.closeTo(1.5) }]);
    t.finish(plan, 'lose', 1, 0, 0);
    t.start(plan, 1);
    expect(t.run.beats.map((b) => b.kind)).toEqual(['hurt', 'stand']);
  });

  it('상대나 위험 단계가 다르면 처음부터이고, 되돌리면 다시 그 문이다', () => {
    const t = fallen();
    expect(t.gate({ ...plan, danger: 4 })).toBe(0);
    expect(t.gate({ ...plan, rival: 'after' })).toBe(0);
    expect(t.gate({ ...plan, sortie: 'duel' })).toBe(0);
    expect(t.gate(plan)).toBe(2);
  });

  it('다른 상대나 위험으로 임무를 하고 와도 남고, 이겨서 위험이 올라도 지워지지 않는다', () => {
    const t = fallen();
    const easy = { ...plan, danger: 2 };
    t.start(easy, 0);
    expect(t.run).toMatchObject({ seconds: 0, wrecks: 0, retries: 0 });
    t.finish(easy, 'lose', 1, 1, 1);
    expect([t.gate(easy), t.gate(plan)]).toEqual([1, 2]);
    t.start(easy, 1);
    // 이기는 순간 위험 단계가 다음으로 올라간다
    t.finish(plan, 'win', 3, 1, 1);
    expect([t.gate(easy), t.gate(plan)]).toEqual([0, 2]);
    t.start(plan, 2);
    expect(t.run).toMatchObject({ seconds: 90, wrecks: 24, retries: 1 });
  });

  it('사이에 결투를 해도 임무는 남는다', () => {
    const t = fallen();
    const duel = { ...plan, sortie: 'duel' } as const;
    t.start(duel, 0);
    expect(t.run).toMatchObject({ seconds: 0, wrecks: 0, hurt: 0, retries: 0 });
    t.finish(duel, 'lose', null, 3, 3);
    expect(t.gate(duel)).toBe(0);
    expect(t.gate(plan)).toBe(2);
    t.start(plan, 2);
    expect(t.run).toMatchObject({ seconds: 90, wrecks: 24, hurt: 7 });
  });

  it('처음부터 나가거나 그만두거나 문을 넘지 못했으면 이을 것이 없다', () => {
    const anew = fallen();
    anew.start(plan, 0);
    expect(anew.run).toMatchObject({ seconds: 0, wrecks: 0, prized: false });
    expect(anew.gate(plan)).toBe(0);
    anew.finish(plan, 'lose', 0, 1, 1);
    expect(anew.gate(plan)).toBe(0);
    const quit = fallen();
    quit.start(plan, 2);
    quit.finish(plan, 'quit', 2, 0, 0);
    expect(quit.gate(plan)).toBe(0);
  });
});

describe('쓰러진 뒤의 안내', () => {
  const part = {} as Part;
  const tip = (passed: number, gained: number): string => counsel({ end: 'lose', passed, run: { prized: passed === 3, got: { gained: Array<Part>(gained).fill(part), broken: [], dropped: [], opened: null } } }).join(' ');

  it('쓰러진 구역에 맞는 요령을 알려 준다. 상대 앞에서는 문지기의 부품이 있어도 알려 준다', () => {
    for (const [passed, how] of LORE.tips.places.entries()) expect(tip(passed, 0)).toContain(how);
    expect(tip(3, 1)).toContain(LORE.tips.duel);
    for (const passed of [1, 2, 3]) expect(tip(passed, 0)).toContain(`${passed}개를 넘었습니다`);
  });

  it('부품을 늘어놓을 때는 줄이고, 이기거나 그만두면 없다', () => {
    expect(tip(0, 1)).toBe('');
    expect(tip(3, 2)).not.toContain('Shift');
    expect(counsel({ end: 'win', passed: null, run: { prized: false, got: { gained: [], broken: [], dropped: [], opened: null } } })).toEqual([]);
  });
});

describe('결과에 적는 부품', () => {
  it('문에서 이어 서기 전에 얻어 공방에서 개조한 것이 버려져도, 그 부품에 버렸다고 적는다', () => {
    const legs: Part = { id: 7, slot: 'legs', line: 'mute', level: 1, grade: 'tuned', bonuses: [] };
    const better: Part = { ...legs, id: 8, level: 3 };
    const t = new Tally();
    const plan = { ...fresh(), sortie: 'raid', rival: 'mute', danger: 1 } as const;
    t.start(plan, 0);
    Object.assign(t.run, { got: { gained: [legs, better], broken: [], dropped: [{ ...legs, mod: 'light' }], opened: null } });
    const page = ending({ end: 'lose', run: t.run, worn: plan.worn, rival: 'mute', danger: 1, passed: 2 });
    const rows = page.match(/<li .*?<\/li>/g)!;
    expect(rows.map((r) => r.includes('버림'))).toEqual([true, false]);
    // 공방에서 보는 값을 여기서도 적어, 가 보지 않아도 얼마짜리인지 안다
    expect(rows.map((r) => Number(/<strong>(\d+)<\/strong>/.exec(r)![1]))).toEqual([points(legs), points(better)]);
    // 어느 것이 버려졌는지 줄에 적었으므로 따로 세지 않는다
    expect(page.match(/버렸습니다/g)).toBeNull();
  });
});

describe('자판', () => {
  afterEach(() => vi.unstubAllGlobals());
  const press = (playing: boolean, codes: readonly { code: string; repeat?: boolean; ctrlKey?: boolean }[]) => {
    const window = new EventTarget();
    vi.stubGlobal('window', window);
    vi.stubGlobal('document', new EventTarget());
    vi.stubGlobal('HTMLButtonElement', class {});
    const input = new Input(new EventTarget() as unknown as HTMLElement, () => playing);
    const stopped = codes.map(({ code, repeat = false, ctrlKey = false }) => {
      const e = Object.assign(new Event('keydown', { cancelable: true }), { code, repeat, ctrlKey });
      window.dispatchEvent(e);
      return e.defaultPrevented;
    });
    return { input, stopped };
  };

  it('싸우는 동안 Tab을 누르고 있어도 초점이 게임 밖으로 나가지 않고, 붙잡기는 한 번만 바뀐다', () => {
    const { input, stopped } = press(true, [{ code: 'Tab' }, { code: 'Tab', repeat: true }, { code: 'Tab', repeat: true }]);
    expect(stopped).toEqual([true, true, true]);
    expect([input.read(0, 0).hold, input.read(0, 0).hold]).toEqual([true, false]);
  });

  it('R은 다시 나가지만, 새로 고치는 Ctrl+R은 그러지 않는다', () => {
    expect(press(false, [{ code: 'KeyR' }]).input.restart).toBe(true);
    expect(press(false, [{ code: 'KeyR', ctrlKey: true }]).input.restart).toBe(false);
  });

  it('싸우지 않을 때는 Tab으로 단추를 고를 수 있다', () => {
    expect(press(false, [{ code: 'Tab' }, { code: 'Tab', repeat: true }]).stopped).toEqual([false, false]);
  });
});
