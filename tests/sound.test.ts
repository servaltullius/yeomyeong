import { afterEach, describe, expect, it, vi } from 'vitest';
import { PerspectiveCamera, Scene, Texture, Vector3 } from 'three';
import { clean, CUES, GROUPS, isCue, NONE, takeOf, type Cue, type Picks } from '../src/audio/catalog';
import { SHOTS, type Shot, type Take } from '../src/audio/cues';
import { BEDS, type BedTake } from '../src/audio/beds';
import { Voice, type Spot, type Strike } from '../src/audio/desk';
import { aside, Ballot, FORMER, lay, loadPicks, prior, savePick } from '../src/audio/picks';
import { crate, CRATES, front } from '../src/audio/front';
import { SONGS } from '../src/audio/score';
import { perform, Synth } from '../src/audio/synth';
import { CANNONS } from '../src/game/arms';
import type { Battle, BattleEvent } from '../src/game/battle';
import { Rounds, type Mark } from '../src/game/rounds';
import { open, Terrain } from '../src/game/terrain';
import made from '../sound/brass/made.json';
import cutter from '../sound/originals.py?raw';
import plan from '../sound/titan/plan.py?raw';
import { fake, type FakeParam } from './deck';

/** 안들이 쓰는 녹음의 이름. */
const TAPES = CUES.flatMap((c) => c.takes.flatMap((t) => ('tapes' in t ? t.tapes ?? [] : [])));
/** 거신의 무게를 만들어 둔 컴퓨터인가. git에 올리지 않으므로, 없으면 황동 거신의 소리가 첫 안을 대신한다. */
const STANDARD = Object.keys(import.meta.glob('../src/audio/originals/hit_titan_*.ogg')).length > 0 ? 'titan' : 'brass';
/** 겹쳐 만든 녹음의 이름. 나머지는 완성된 소리다. */
const recordedNames = new Set(Object.keys(import.meta.glob('../src/audio/recorded/*.ogg')).map((path) => /([a-z_]+)_\d+\.ogg$/.exec(path)![1]!));

const all: [string, Cue, Take | BedTake][] = CUES.flatMap((cue) => cue.takes.map((take): [string, Cue, Take | BedTake] => [`${cue.id}/${take.id}`, cue, take]));

describe('소리 목록', () => {
  it('모든 자리가 고르는 방에 한 번씩 나오고, 첫 안은 거신의 무게다. 튀는 돌과 바람은 황동 거신의 소리를 그대로 쓴다', () => {
    expect(GROUPS.flatMap((g) => g.cues.map((c) => c.id)).sort()).toEqual([...Object.keys(SHOTS), ...Object.keys(BEDS)].sort());
    for (const [id, cue] of [...Object.entries(SHOTS), ...Object.entries(BEDS)]) expect(cue.id).toBe(id);
    for (const cue of CUES) {
      const n = cue.takes.length;
      expect(cue.takes[0]!.id, cue.id).toBe(['omen', 'rent', 'trace', 'wind'].includes(cue.id) ? 'brass' : 'titan');
      // 숫자 키 하나로 고른다
      expect(n, cue.id).toBeLessThanOrEqual(9);
      expect(new Set(cue.takes.map((t) => t.id)).size, cue.id).toBe(n);
      expect(new Set(cue.takes.map((t) => t.name)).size, cue.id).toBe(n);
    }
  });

  const nameOf = (path: string) => /([a-z_]+)_\d+\.ogg$/.exec(path)![1]!;
  const recorded = Object.keys(import.meta.glob('../src/audio/recorded/*.ogg')).map(nameOf);
  const originals = Object.keys(import.meta.glob('../src/audio/originals/*.ogg')).map(nameOf);

  const songs = [...Object.keys(SONGS), 'won', 'lost'].map((id) => `song_${id}`);

  it('녹음을 쓰는 안마다 파일이 있고, 쓰지 않는 파일은 없다. 겹쳐 만든 것은 변형이 셋 넘게 있다', () => {
    expect([...recorded, ...originals].filter((f) => !TAPES.includes(f) && !songs.includes(f))).toEqual([]);
    // 황동 거신의 소리는 자리마다 필요한 수가 달라, 만든 것을 적어 둔 목록과 견준다
    for (const name of new Set(recorded)) if (!name.includes('_brass')) expect(recorded.filter((f) => f === name).length, name).toBeGreaterThanOrEqual(3);
    const brass = Object.keys(import.meta.glob('../src/audio/recorded/*_brass*.ogg')).map((path) => /(\w+)\.ogg$/.exec(path)![1]!);
    expect(brass.sort()).toEqual(Object.keys(made.files).sort());
    expect(TAPES.filter((name) => name.includes('_brass') && !recorded.includes(name))).toEqual([]);
    // 완성된 소리는 git에 올리지 않으므로, 하나도 없는 것은 아직 만들지 않은 것이다
    if (originals.length === 0) return;
    expect([...TAPES, ...songs].filter((name) => !recorded.includes(name) && !originals.includes(name))).toEqual([]);
    // 쏠 때마다 다르다고 적은 소리다
    expect(originals.filter((name) => name === 'dash_blast')).toHaveLength(4);
    expect(originals.filter((name) => name === 'evade_surge')).toHaveLength(8);
    expect(originals.filter((name) => name === 'leap_cannon')).toHaveLength(5);
  });

  it('git에 올리지 않는 소리가 하나도 없으면 자리마다 황동 거신의 소리가 난다', () => {
    for (const cue of CUES) expect(cue.takes.find((t) => !('tapes' in t && t.tapes) || t.tapes.every((name) => recorded.includes(name)))?.id, cue.id).toBe('brass');
  });

  it('배포본이 먼저 받는 묶음은 고르지 않았을 때 나는 소리와 같다', () => {
    const due = (id: (cue: Cue) => string) => new Set(CUES.flatMap((cue) => (cue.takes.find((t) => t.id === id(cue)) as Take).tapes ?? []));
    const every = new Set(TAPES);
    expect(new Set(TAPES.filter((name) => front(name, every)))).toEqual(due((cue) => cue.takes[0]!.id));
    // 거신의 무게를 만들지 않은 컴퓨터에서 빌드할 때
    const open = new Set(recorded);
    expect(new Set(recorded.filter((name) => front(name, open)))).toEqual(due(() => 'brass'));
  });

  it('음악은 싸움의 소리와 다른 묶음에 담고, 빈 묶음은 없다', () => {
    const every = new Set([...TAPES, ...songs]);
    const boxes = songs.map((name) => crate(name, every));
    expect(boxes.filter((box) => box === 'front' || box === 'rest')).toEqual([]);
    expect(new Set([...every].map((name) => crate(name, every)))).toEqual(new Set(CRATES));
    expect(() => crate('song_없음', every)).toThrow('front.ts');
  });

  it('저장하는 서버가 받는 이름만 쓴다', () => {
    for (const cue of CUES) for (const word of [cue.id, NONE, ...cue.takes.map((t) => t.id)]) expect(word).toMatch(/^[a-z]{1,20}$/);
  });

  it('고른 것이 없거나 다 별로면 첫 소리를 쓴다', () => {
    const cue = CUES[0]!;
    expect(takeOf(cue, {})).toBe(cue.takes[0]);
    expect(takeOf(cue, { [cue.id]: NONE })).toBe(cue.takes[0]);
    expect(takeOf(cue, { [cue.id]: cue.takes[2]!.id })).toBe(cue.takes[2]);
  });

  it('저장된 것 가운데 지금도 있는 것만 읽는다', () => {
    expect(clean({ hit: 'fist', swing: NONE, step: '없는안', 없는소리: 'x', constructor: 'x', dash: 3 })).toEqual({ hit: 'fist', swing: NONE });
    for (const junk of [null, 'hit', 3, [], undefined]) expect(clean(junk)).toEqual({});
    expect(isCue('toString')).toBe(false);
  });
});

describe('배포본에서 고른 소리 남기기', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const shelf = (setItem?: () => void) => {
    const kept = new Map<string, string>();
    vi.stubEnv('DEV', false);
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: setItem ?? ((k: string, v: string) => void kept.set(k, v)), removeItem: (k: string) => void kept.delete(k) });
    return kept;
  };

  it('이 브라우저에 하나씩 쌓이고, 거두면 사라진다', async () => {
    shelf();
    await savePick('hit', 'fist');
    await savePick('swing', NONE);
    expect(loadPicks({})).toEqual({ hit: 'fist', swing: NONE });
    await savePick('hit', null);
    expect(loadPicks({})).toEqual({ swing: NONE });
  });

  it('함께 넣어 만든 고름보다 이 브라우저의 것이 앞선다. 거둔 것도 그렇다', async () => {
    shelf();
    const file = { hit: 'fist', swing: NONE, dash: 'blast' };
    expect(loadPicks(file)).toEqual(file);
    await savePick('hit', 'robot');
    await savePick('swing', null);
    expect(loadPicks(file)).toEqual({ hit: 'robot', dash: 'blast' });
  });

  it('황동 거신의 소리를 만들기 전에 이 브라우저에서 고른 것도 전에 고른 소리로 돌아온다', async () => {
    const kept = shelf();
    const { default: file } = await import('../src/audio/picks.json');
    const [first, second] = Object.keys(clean(file));
    const other = CUES.find((c) => !(c.id in clean(file)))!.id;
    kept.set('yeomyeong.picks', JSON.stringify({ [other]: NONE, [first!]: null }));
    vi.resetModules();
    const { FORMER } = await import('../src/audio/picks');
    expect(FORMER).toMatchObject({ [other]: NONE, [second!]: clean(file)[second as keyof Picks] });
    expect(FORMER).not.toHaveProperty(first!);
    // 옛 고름은 견줄 때만 쓰고, 지금 고른 것으로 치지 않는다
    expect(loadPicks({})).toEqual({});
  });

  it('한꺼번에 되돌리기 전에 고르고 있던 것을 적어 두었다가, 고르지 않은 자리까지 그대로 돌려준다', () => {
    const kept = shelf();
    expect(aside()).toBeNull();
    lay({ hit: 'fist', dash: 'blast' }, ['hit', 'swing']);
    expect(aside()).toEqual({ hit: 'fist' });
    lay(null);
    expect([aside(), kept.size]).toEqual([null, 0]);
    // 아무것도 고르지 않았던 것도 적어 둔 것이다
    lay({}, ['hit', 'swing']);
    expect(aside()).toEqual({});
    shelf(() => {
      throw new Error('막힘');
    });
    expect(() => lay({}, ['hit'])).toThrow('적어 두지 못했습니다');
  });

  it('되돌린 뒤 한 자리만 바꾸고 또 되돌려도, 처음에 고르고 있던 것을 잃지 않는다', () => {
    const mine = { hit: 'robot', dash: 'blast' } as const;
    const ids = ['hit', 'dash', 'swing'] as const;
    // 적어 둔 것이 없으면 지금 것을 적는다
    expect(prior(mine, null, ids)).toEqual(mine);
    const reverted = { ...FORMER, swing: 'brass' };
    expect(prior(reverted, mine, ids)).toEqual({ ...mine, swing: 'brass' });
  });

  it('남긴 것이 깨졌거나 막혀 있어도 게임은 켜지고, 저장이 안 되면 알린다', async () => {
    const kept = shelf();
    await savePick('hit', 'fist');
    for (const k of kept.keys()) kept.set(k, '{깨짐');
    expect(() => loadPicks()).not.toThrow();
    vi.unstubAllGlobals();
    shelf(() => {
      throw new Error('막힘');
    });
    await expect(savePick('hit', 'fist')).rejects.toThrow('브라우저가 저장을 막고 있습니다');
  });
});

describe('고르고 저장하기', () => {
  /** 답을 손으로 주는 저장소. */
  const slow = () => {
    const calls: { take: string | null; done: () => void; fail: () => void }[] = [];
    const save = (_: string, take: string | null) => new Promise<void>((done, no) => calls.push({ take, done, fail: () => no(new Error('못 썼다')) }));
    return { calls, save };
  };
  const settle = () => new Promise((r) => setTimeout(r));

  it('고르면 바로 바뀌고, 저장은 고른 차례대로 하나씩 한다', async () => {
    const { calls, save } = slow();
    const b = new Ballot({}, save);
    const a = b.choose('hit', 'fist');
    const c = b.choose('swing', 'gust');
    expect(b.now).toEqual({ hit: 'fist', swing: 'gust' });
    await settle();
    expect(calls).toHaveLength(1);
    calls[0]!.done();
    await a;
    await settle();
    calls[1]!.done();
    await c;
    expect(calls.map((x) => x.take)).toEqual(['fist', 'gust']);
  });

  it('먼저 고른 것이 저장되지 않아도 나중에 고른 것은 남는다', async () => {
    const { calls, save } = slow();
    const b = new Ballot({}, save);
    const all = ['fist', 'slash', 'fist'].map((take) => b.choose('hit', take));
    await settle();
    calls[0]!.fail();
    await settle();
    calls[1]!.done();
    await settle();
    calls[2]!.done();
    await Promise.all(all);
    expect(b.now).toEqual({ hit: 'fist' });
  });

  it('마지막에 고른 것이 저장되지 않으면 마지막으로 저장된 것으로 돌아가고 알린다', async () => {
    const { calls, save } = slow();
    const b = new Ballot({ hit: 'robot' }, save);
    const first = b.choose('hit', 'slash');
    const second = b.choose('hit', undefined);
    const told = expect(second).rejects.toThrow('못 썼다');
    await settle();
    calls[0]!.done();
    await first;
    await settle();
    calls[1]!.fail();
    await told;
    expect(b.now).toEqual({ hit: 'slash' });
  });
});

describe('싸움의 소리', () => {
  /** 화면 없이 연출만 세우고, 무엇을 언제 내는지 적는다. */
  const stage = async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    vi.spyOn(await import('../src/gfx/decals'), 'decalTexture').mockReturnValue(new Texture());
    const { Show } = await import('../src/game/show');
    const { Chase } = await import('../src/game/chase');
    type Args = ConstructorParameters<typeof Show>;
    const view = { scene: new Scene(), fxScene: new Scene(), camera: new PerspectiveCamera(), pipeline: { shared: {} }, ground: { clearScars() {}, scar() {}, tracks: { clear() {}, press() {}, forget() {} } } };
    const play = vi.fn<(id: string, power: number, spot?: Spot, after?: number) => void>();
    const log: string[] = [];
    const still = vi.fn<(after: number, seconds: number) => void>();
    const synth = { play, still, breathe: () => void log.push('breathe'), skip: (id: string) => void log.push(`skip ${id}`) };
    play.mockImplementation((id, power) => void log.push(`${id} ${power}`));
    let now = 0;
    const hud = new Proxy({}, { get: () => () => 0 });
    const show = new Show(view as unknown as Args[0], new Chase(view.camera), hud as Args[2], () => synth as unknown as Synth, () => now);
    return { show, play, still, log, at: (t: number) => { now = t; } };
  };
  const swept = (n = 0): Extract<BattleEvent, { type: 'graze' }> => ({ type: 'graze', who: 'troop', great: false, at: new Vector3(n, 5, 0), dir: new Vector3(0, 0, 1), end: new Vector3(n, 5, 8) });
  const struck = (move: 'flash' | 'rise'): Extract<BattleEvent, { type: 'hit' }> => ({ type: 'hit', who: 'troop', move, at: new Vector3(0, 5, 0), dir: new Vector3(0, 0, 1), normal: new Vector3(1, 0, 0), power: 1.67, left: 1 } as unknown as Extract<BattleEvent, { type: 'hit' }>);
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('모아치기는 돌이 먼저 튀고, 정적이 오고, 맞는 순간 깨진다. 여럿을 꿰뚫어도 한 번뿐이다', async () => {
    const { show, still, play, log } = await stage();
    show.handle(swept());
    show.handle(swept(4));
    const omen = (left: number | null) => show['portend']({ omen: left } as unknown as Battle);
    omen(0.6);
    expect(play).not.toHaveBeenCalled();
    omen(0.28);
    omen(0.26);
    expect(log).toEqual(['omen 1']);
    expect(play.mock.lastCall![3]).toBeCloseTo(0.02);
    expect(still).toHaveBeenCalledTimes(1);
    const [after, seconds] = still.mock.lastCall!;
    expect(after).toBeCloseTo(0.19);
    // 터질 때까지는 조용하다
    expect(after + seconds).toBeGreaterThan(0.28);
    show.handle(struck('flash'));
    show.handle(struck('flash'));
    expect(log).toEqual(['omen 1', 'breathe', 'hit 2.5', 'hit 1']);
  });

  it('돌이 튄 뒤 다른 것에 먼저 쓰러지면, 쓰러지는 소리가 나기 전에 정적을 깬다', async () => {
    const { show, log } = await stage();
    show.handle(swept());
    show['portend']({ omen: 0.2 } as unknown as Battle);
    log.length = 0;
    show.handle({ type: 'fall', who: 'foe', by: 'slug' });
    expect(log.slice(0, 2)).toEqual(['breathe', 'fall 1']);
  });

  it('맞지 못하고 끝난 모아치기는 다음 판에 돌을 튀기지 않는다', async () => {
    const { show, play } = await stage();
    show.handle(swept());
    show.reset();
    show['portend']({ omen: 0.2 } as unknown as Battle);
    expect(play).not.toHaveBeenCalled();
  });

  it('남의 연발은 내 발사음을 지우지 않는다', async () => {
    const { show, play, at } = await stage();
    const shot = (who: 'hero' | 'foe') => show['crowd']('gun', 1, undefined, who);
    at(1);
    shot('foe');
    shot('hero');
    shot('hero');
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('적의 탄은 맞지 않고 곁을 지날 때 가장 가까운 순간에 한 번만 스친다', async () => {
    const { show, play, at } = await stage();
    const heart = show['hero'].position.clone().setY(9);
    const hero: Mark = { who: 'hero', at: show['hero'].position, v: new Vector3(), girth: 2.3, lo: 2, hi: 15.5, heart: 9, gone: false };
    const shoot = (off: number, from: 'foe' | 'hero' = 'foe', up = 0) => {
      play.mockClear();
      const rounds = new Rounds();
      rounds.launch(from, { ...CANNONS.after.round, speed: 120 }, heart, heart.clone().add(new Vector3(off, up, -60)), new Vector3(0, 0, 1));
      const round = rounds.live[0]!;
      let heard = null as number | null;
      for (let i = 0; i < 90; i++) {
        at((clock += 1 / 60));
        round.at.addScaledVector(round.v, 1 / 60);
        show['brush']({ passing: (ahead: number) => rounds.passing(hero, ahead, new Terrain(open(500))) } as unknown as Battle);
        if (heard === null && play.mock.calls.length > 0) heard = round.at.z - heart.z;
      }
      return { times: play.mock.calls.length, heard, power: play.mock.calls[0]?.[1] ?? 0 };
    };
    let clock = 10;
    const close = shoot(5);
    expect(close.times).toBe(1);
    // 소리가 커지는 데 드는 만큼 앞서 낸다
    expect(close.heard!).toBeGreaterThan(-15);
    expect(close.heard!).toBeLessThanOrEqual(0);
    expect(shoot(9).power).toBeLessThan(close.power);
    // 맞을 것, 멀리 가는 것, 내가 쏜 것은 스치는 소리가 없다
    expect([shoot(1).times, shoot(30).times, shoot(5, 'hero').times]).toEqual([0, 0, 0]);
    // 머리나 다리에 맞을 것도 맞을 것이다. 머리 위로 넘어가는 것은 스친다
    expect([shoot(0, 'foe', 5).times, shoot(0, 'foe', -5).times, shoot(0, 'foe', 12).times]).toEqual([0, 0, 1]);
  });

  it('상대의 몸은 서 있어도 들리고, 온 힘을 모으면 커지고, 쓰러지면 멎는다. 소리는 상대가 선 쪽에서 난다', async () => {
    const { show } = await stage();
    const level = { moan: 0, whir: 0 };
    const place = vi.fn<(id: string, spot: Spot) => void>();
    const synth = { drive: (levels: Partial<typeof level>) => void Object.assign(level, levels), place } as unknown as Synth;
    const live = (kind: 'mute' | 'after', more: object = {}) => {
      Object.assign(show['rival'], { kind, shown: true });
      for (let i = 0; i < 120; i++) show['prowl'](1 / 60, { foeAlive: true, stake: null, foe: { mode: 'stalk' }, ...more } as unknown as Battle, synth);
      return { ...level };
    };
    const still = live('mute');
    expect(still.moan).toBeGreaterThan(0.2);
    expect(still.whir).toBe(0);
    expect(live('mute', { stake: { near: 1, left: 1 } }).moan).toBeGreaterThan(still.moan * 1.5);
    expect(live('after')).toMatchObject({ moan: 0 });
    expect(level.whir).toBeGreaterThan(0.2);
    expect(place.mock.lastCall![0]).toBe('whir');
    place.mockClear();
    expect(live('after', { foeAlive: false }).whir).toBeLessThan(0.01);
    expect(place).not.toHaveBeenCalled();
  });

  it('파편은 몰려 떨어지면 더 작아지거나 합쳐진다. 화면 효과와 다음 판은 그대로다', async () => {
    const { show, play, at } = await stage();
    const sparks = vi.spyOn(show['sparks'], 'burst');
    const land = (t: number) => {
      at(t);
      show['rival'].debris.onImpact(new Vector3(), 30, 1);
    };
    for (const t of [2, 2, 2.03, 2.13, 2.33, 2.83]) land(t);
    expect(sparks).toHaveBeenCalledTimes(6);
    const [alone, close, near, apart] = play.mock.calls.map(([, power]) => power) as [number, number, number, number];
    expect(play).toHaveBeenCalledTimes(4);
    expect(new Set(play.mock.calls.map(([id]) => id))).toEqual(new Set(['shard']));
    expect(close).toBeLessThan(near);
    expect(near).toBeLessThan(alone);
    expect(apart).toBe(alone);
    show.reset();
    land(2.84);
    expect(play.mock.lastCall![1]).toBe(alone);
  });
});

describe('소리 내기', () => {
  it.each(all)('%s: 어떤 세기로도 잘못된 값이 없다', (_, cue, take) => {
    for (const power of cue.kind === 'shot' ? [0, 0.3, 1, 1.6] : [1]) {
      const { desk, sources } = fake(TAPES);
      perform(desk, cue, take, 0.5, power);
      expect(sources.length).toBeGreaterThan(0);
      expect(sources.every((s) => s.begun >= 0.5)).toBe(true);
      // 한 번 나는 소리에 끝나지 않는 음원이 있으면 싸울수록 쌓인다
      if (cue.kind === 'shot') expect(sources.filter((s) => s.loop && s.ended === Infinity)).toHaveLength(0);
    }
  });

  it('같은 녹음을 잇달아 틀지 않고, 변형을 골고루 쓴다', () => {
    const { desk } = fake(TAPES);
    const drawn = Array.from({ length: 60 }, () => (desk.draw('hit_fist') as unknown as { n: number }).n);
    for (let i = 1; i < drawn.length; i++) expect(drawn[i]).not.toBe(drawn[i - 1]);
    expect(new Set(drawn).size).toBe(3);
  });

  it('센 베기에는 크게 만든 녹음을 쓴다', () => {
    const { desk } = fake(TAPES);
    const heard: string[] = [];
    const draw = desk.draw.bind(desk);
    desk.draw = (name) => {
      heard.push(name);
      return draw(name);
    };
    const hit = CUES.find((c) => c.id === 'hit')!;
    const fist = hit.takes.find((t) => t.id === 'fist')!;
    for (const power of [0.87, 1.08, 1.95, 2.5]) perform(desk, hit, fist, 0, power);
    expect(heard).toEqual(['hit_fist', 'hit_fist', 'hit_fist_big', 'hit_fist_big']);
  });

  it('완성된 소리는 빠르기도 되울림도 건드리지 않고, 세기에 따라 크기만 바뀐다', () => {
    for (const cue of CUES) {
      for (const take of cue.takes) {
        const name = ('tapes' in take && take.tapes?.[0]) || '';
        if (cue.kind !== 'shot' || !name || ['titan', 'brass'].includes(take.id) || recordedNames.has(name)) continue;
        for (const power of [0.3, 1, 2.5]) {
          const { desk } = fake(TAPES);
          const played: Strike[] = [];
          const voice = new Voice(desk, 0);
          voice.tape = (_, __, o) => void played.push(o);
          (take as Take).play(voice, power);
          expect(played, name).toHaveLength(1);
          expect(played[0], name).toMatchObject({ rate: 1, loose: 0, wet: 0 });
          expect(played[0], name).not.toHaveProperty('pass');
        }
      }
    }
  });

  describe('완성된 소리를 이어 틀 때', () => {
    const reels = CUES.flatMap((cue) => (cue.kind === 'bed' ? cue.takes.filter((t) => t.tapes).map((take): [string, BedTake] => [take.tapes![0]!, take]) : []));

    it.each(reels)('%s: 누를 때마다 처음부터 틀고, 누르는 동안은 하나만 돌고, 놓으면 멎는다', (_, take) => {
      const { desk, sources } = fake(TAPES);
      const set = take.build(new Voice(desk, 0, take.trim));
      for (const [k, at] of [[0, 0], [0.005, 0.5], [0.5, 1], [1, 1.1], [1, 1.9]] as const) set(k, at);
      expect(sources).toHaveLength(1);
      expect(sources[0]).toMatchObject({ begun: 1, ended: Infinity, loop: true });
      expect(sources[0]!.playbackRate!.latest).toBe(1);
      set(0, 2);
      set(0, 2.1);
      expect(sources[0]!.ended).toBeGreaterThan(2);
      expect(sources[0]!.ended).toBeLessThan(2.5);
      set(1, 3);
      expect(sources).toHaveLength(2);
      expect(sources[1]).toMatchObject({ begun: 3, ended: Infinity });
    });

    it('힘이 이미 다 찬 채 켜지면 차오르는 앞부분을 건너뛴다', () => {
      const { desk, sources } = fake(TAPES);
      const set = BEDS.charge.takes[0]!.build(new Voice(desk, 0));
      set(0.03, 0);
      set(0, 1);
      set(1, 2);
      expect(sources.map((s) => s.skipped)).toEqual([0, sources[1]!.loopStart]);
    });

    it('되돌아가는 자리가 파일을 이어 붙인 자리와 같다', () => {
      const cut = [...cutter.matchAll(/^ {4}'(\w+)': \((?:\w+ \+ )?'[^']*', [\d.]+, ([\d.]+), [\d.]+, [\d.]+\),$/gm)].map((m) => [m[1]!, Number(m[2])] as const);
      const heavy = [...plan.matchAll(/^ {4}'(\w+)': \(\[.*\], ([\d.]+), [\d.]+, \[.*\]\),$/gm)].map((m) => [`${m[1]!}_titan`, Number(m[2])] as const);
      const intro = new Map([...cut, ...heavy, ...Object.entries(made.loops)]);
      expect([...intro.keys()].sort()).toEqual([...new Set(reels.map(([name]) => name))].sort());
      for (const [name, take] of reels) {
        const { desk, sources } = fake(TAPES);
        take.build(new Voice(desk, 0))(1, 0);
        expect(sources[0]!.loopStart, name).toBe(intro.get(name));
      }
    });
  });

  it.each(['titan', 'brass'])('%s: 세기에 맞는 녹음을 고르고, 크게 만든 것을 세기로 더 키우지 않는다', (id) => {
    const hit: Take = SHOTS.hit.takes.find((t) => t.id === id)!;
    const played = [0.87, 1.5, 1.55, 1.95, 2.39, 2.5, 9].map((power) => {
      const voice = new Voice(fake(TAPES).desk, 0);
      let got: [string, Strike] | undefined;
      voice.tape = (_, names, o) => void (got = [names[0]!, o]);
      hit.play(voice, power);
      return got!;
    });
    expect(played.map(([name]) => name)).toEqual(['', '', '_big', '_big', '_big', '_max', '_max'].map((size) => `hit_${id}${size}`));
    expect(played[0]![1].peak).toBeLessThan(played[1]![1].peak);
    expect(new Set(played.slice(2).map(([, o]) => o.peak)).size).toBe(1);
    // 돌이 되돌아오는 소리는 먼저 튄 돌과 똑같아야 하므로 흔들지 않는다
    expect(played.at(-1)![1].loose).toBe(0);
  });

  it('크게 만든 녹음에 곱하는 크기는 그 녹음을 틀 때만 듣는다', () => {
    const { desk } = fake(TAPES);
    const voice = new Voice(desk, 0);
    const peaks: number[] = [];
    voice['spin'] = (_t, _b, o) => void peaks.push(o.peak);
    const levels = { hit_brass_big: 0.5 };
    voice.tape(0, ['hit_brass_big', 'hit_brass'], { rate: 1, peak: 0.8, levels });
    // 큰 것을 읽지 못해 작은 것으로 대신할 때 작은 것까지 줄이지 않는다
    voice.tape(0, ['없는 녹음', 'hit_brass'], { rate: 1, peak: 0.8, levels });
    expect(peaks).toEqual([0.4, 0.8]);
  });

  it('큰 것이 울리면 떼로 나는 포성과 바닥의 소리가 비켜서고, 때리는 소리와 신호와 내 총소리는 그대로다', () => {
    const { desk } = fake(TAPES);
    const level = (lane: 'clear' | 'world' | 'crowd' | 'floor') => desk.way(lane).dry.gain.value;
    const pressed: Record<string, number> = {};
    for (const lane of ['clear', 'world', 'crowd', 'floor'] as const) {
      const param = desk.way(lane).dry.gain;
      param.setTargetAtTime = (to) => {
        pressed[lane] = Math.min(pressed[lane] ?? 1, to);
        return param;
      };
    }
    desk.yield(8, 0, 0.35);
    expect(level('clear')).toBe(1);
    expect(Object.keys(pressed).sort()).toEqual(['crowd', 'floor']);
    expect(pressed['floor']!).toBeLessThan(pressed['crowd']!);
    expect(pressed['crowd']!).toBeLessThan(0.6);
    // 떼로 나는 것만 그 길로 간다. 큰 폭발과, 쏘고 있는지 귀로 알아야 하는 내 총은 비켜서지 않는다
    const lane = (cue: Shot, power: number) => (typeof cue.lane === 'function' ? cue.lane(power) : cue.lane ?? 'world');
    expect([lane(SHOTS.volley, 1), lane(SHOTS.blast, 1)]).toEqual(['crowd', 'crowd']);
    expect([lane(SHOTS.gun, 1), lane(SHOTS.blast, 1.6), lane(SHOTS.hit, 1), lane(SHOTS.cannon, 1)]).not.toContain('crowd');
  });

  it('loose가 0이면 틀 때마다 같은 빠르기다', () => {
    const { desk, sources } = fake(TAPES);
    const voice = new Voice(desk, 0);
    for (let i = 0; i < 5; i++) voice.tape(0, ['hit_robot'], { rate: 1, loose: 0, peak: 1 });
    for (let i = 0; i < 5; i++) voice.tape(0, ['hit_fist'], { rate: 1, peak: 1 });
    const rates = sources.map((s) => (s as unknown as { playbackRate: FakeParam }).playbackRate.latest);
    expect(new Set(rates.slice(0, 5))).toEqual(new Set([1]));
    expect(new Set(rates.slice(5)).size).toBeGreaterThan(1);
  });

  describe('들어 보기', () => {
    class Shell {
      duration = 1;
      constructor(private readonly o: { length: number }) {}
      getChannelData() {
        return new Float32Array(this.o.length);
      }
      copyToChannel() {}
    }
    const jet = CUES.find((c) => c.id === 'jet')!;
    /** 읽지 못하면 다음 안을 읽으므로, 다 그칠 때까지 기다렸다가 가짜를 거둔다. */
    const reading: Promise<boolean>[] = [];
    const start = (picks: Picks) => {
      vi.stubGlobal('AudioBuffer', Shell);
      const { ctx, sources } = fake(TAPES);
      vi.stubGlobal('fetch', () => Promise.reject(new Error('막힘')));
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const synth = new Synth(ctx as unknown as BaseAudioContext, picks);
      reading.push(synth.loaded);
      return { synth, sources };
    };
    /** 그 안을 끊기지 않고 틀어 두는 데 드는 음원의 수로, 지금 무엇이 울리는지 알아본다. */
    const humming = (picks: Picks) => start(picks).sources.filter((s) => s.ended === Infinity).length;
    afterEach(async () => {
      await Promise.all(reading.splice(0));
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    it('앞날에 걸어 둔 소리는 나기 전에 거둘 수 있고, 이미 난 것은 그대로 둔다', () => {
      const { synth, sources } = start({});
      const slot = CUES.find((c) => c.kind === 'shot' && c.takes.some((t) => !t.tapes?.length));
      // 녹음 없이 나는 안이 없으면 녹음을 하나 넣어 준다
      const cue = (slot ?? CUES.find((c) => c.id === 'hit')!) as Extract<Cue, { kind: 'shot' }>;
      for (const name of cue.takes.flatMap((t) => t.tapes ?? [])) (synth.desk.materials.tapes as Map<string, unknown[]>).set(name, [{ duration: 1 }]);
      const before = sources.length;
      synth.play(cue.id);
      const now = sources.slice(before);
      synth.play(cue.id, undefined, undefined, 0.9);
      const later = sources.slice(before + now.length);
      expect(Math.min(...later.map((s) => s.begun))).toBeGreaterThanOrEqual(0.9);
      const ends = now.map((s) => s.ended);
      synth.recall();
      expect(later.every((s) => s.ended <= s.begun)).toBe(true);
      expect(now.map((s) => s.ended)).toEqual(ends);
    });

    it('큰 소리가 나면 먼저 난 타격의 꼬리만 물러난다. 함께 터진 것과 되돌아오는 돌은 남는다', () => {
      const { synth } = start({});
      for (const name of TAPES) (synth.desk.materials.tapes as Map<string, unknown[]>).set(name, [{ duration: 1 }]);
      const ceded = vi.spyOn(Voice.prototype, 'cede');
      const at = (t: number) => { (synth.ctx as unknown as { currentTime: number }).currentTime = t; };
      synth.play('swing', 2);
      at(0.05);
      synth.play('hit', 2);
      expect(ceded).not.toHaveBeenCalled();
      at(0.4);
      synth.play('hit', 2.5);
      expect(ceded).toHaveBeenCalledTimes(2);
      ceded.mockClear();
      at(0.9);
      synth.play('hit', 2);
      expect(ceded.mock.contexts.some((v) => (v as Voice).at === 0.4)).toBe(false);
      // 다 잦아든 것은 붙들고 있지 않는다
      at(9);
      ceded.mockClear();
      synth.play('hit', 2);
      at(9.5);
      synth.play('hit', 2);
      expect(ceded).toHaveBeenCalledTimes(1);
    });

    it('물러난 꼬리는 얕은 소리가 뒤따라도 도로 커지지 않는다', () => {
      const { synth } = start({});
      for (const name of TAPES) (synth.desk.materials.tapes as Map<string, unknown[]>).set(name, [{ duration: 1 }]);
      const ceded = vi.spyOn(Voice.prototype, 'cede');
      const at = (t: number) => { (synth.ctx as unknown as { currentTime: number }).currentTime = t; };
      synth.play('swing', 2);
      at(0.4);
      synth.play('hit', 2.5);
      const tail = (ceded.mock.contexts[0] as Voice).dry.gain as unknown as FakeParam;
      const deep = tail.latest;
      expect(deep).toBeLessThan(tail.value / 3);
      synth.play('hit', 1);
      synth.play('collapse', undefined, undefined, 0.45);
      expect(tail.latest).toBe(deep);
      // 끊은 소리도 뒤이은 소리가 되살리지 않는다
      (ceded.mock.contexts[0] as Voice).fade(0);
      synth.play('hit', 2.5);
      expect(tail.latest).toBe(0);
    });

    describe('녹음 읽기', () => {
      const cueOf = (id: string) => CUES.find((c) => c.id === id)! as Extract<Cue, { kind: 'shot' }>;
      /** 이름이 gone에 맞는 파일은 없고, late에 맞는 파일은 끝내 답이 오지 않는다. */
      const load = async (gone: RegExp | null, late: RegExp | null, picks: Picks = {}) => {
        vi.resetModules();
        vi.stubGlobal('AudioBuffer', Shell);
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.stubGlobal('fetch', async (url: string) => {
          if (late?.test(url)) await new Promise(() => {});
          return gone?.test(url) ? new Response(null, { status: 404 }) : new Response('소리');
        });
        const { ctx } = fake(TAPES);
        const { Synth } = await import('../src/audio/synth');
        const synth = new Synth({ ...ctx, decodeAudioData: async () => ({ duration: 1 }) } as unknown as BaseAudioContext, picks);
        const heard: string[] = [];
        const draw = synth.desk.draw.bind(synth.desk);
        synth.desk.draw = (name) => {
          heard.push(name);
          return draw(name);
        };
        return { synth, heard };
      };

      const takeIn = (id: string, take: string) => cueOf(id).takes.find((t) => t.id === take)!;

      it('하나가 늦어도 나머지는 읽는 대로 쓸 수 있다', async () => {
        const { synth, heard } = await load(null, /mount_(?:titan|brass)_01/);
        const [drop, mount] = [takeIn('drop', STANDARD), takeIn('mount', STANDARD)];
        expect(synth.playable(drop)).toBe(false);
        expect(await synth.ready(drop)).toBe(true);
        expect(await synth.ready(takeIn('mount', 'latch'))).toBe(true);
        expect(synth.playable(mount)).toBe(false);
        synth.play('drop');
        synth.play('mount');
        // 바람은 켜자마자 이어져 난다
        expect(heard.filter((name) => /^(?:drop|mount)_/.test(name))).toEqual([`drop_${STANDARD}`, 'mount_latch']);
      });

      it('고른 소리만 받고, 나머지 안은 부를 때 받는다', async () => {
        const { synth } = await load(null, null);
        const asked = vi.fn(async (_: string) => new Response('소리'));
        vi.stubGlobal('fetch', asked);
        expect(await synth.loaded).toBe(true);
        const [now, fist] = [takeIn('hit', STANDARD), takeIn('hit', 'fist')];
        expect([synth.playable(now), synth.playable(fist)]).toEqual([true, false]);
        expect(await synth.ready(fist)).toBe(true);
        expect(asked.mock.calls.every(([url]) => url.includes('hit_fist'))).toBe(true);
        expect(asked).toHaveBeenCalled();
      });

      it('방에서 다른 안으로 바꾸면 그 녹음을 받아 싸움에서 낸다. 이어지는 소리는 다른 안을 거치지 않는다', async () => {
        const picks: Picks = {};
        const { synth, heard } = await load(null, null, picks);
        await synth.loaded;
        synth.drive({ charge: 1 });
        heard.length = 0;
        Object.assign(picks, { hit: 'fist', charge: 'rev' });
        for (const id of ['hit', 'charge'] as const) synth.chosen(id);
        await synth.standing(cueOf('hit'));
        await synth.standing(CUES.find((c) => c.id === 'charge')!);
        synth.play('hit', 1);
        // 치솟는 엔진은 git에 올리지 않는 소리다
        expect(heard).toEqual(STANDARD === 'titan' ? ['charge_rev', 'hit_fist'] : ['hit_fist']);
      });

      it('황동 거신의 소리와 완성된 소리를 읽지 못하면 겹쳐 만든 소리로 대신한다', async () => {
        const { synth, heard } = await load(/originals|_brass|hit_(?:robot|slash|scifi)|step_(?:rusty|giant)/, null);
        await synth.loaded;
        synth.play('hit', 1);
        synth.play('step');
        expect(heard).toEqual(['hit_fist', 'step_plate']);
        // 방에서도 실제로 나는 그 소리를 들려준다
        expect((await synth.standing(cueOf('hit')))?.id).toBe('fist');
        expect((await synth.standing(cueOf('mount')))?.id).toBe('wrench');
        expect(await synth.standing(cueOf('tick'))).toBeUndefined();
      });

      it('이어지는 소리는 읽은 뒤에 갈아 끼우고, 읽지 못하면 낼 수 있는 안으로 대신한다', async () => {
        const drawn = async (gone: RegExp | null) => {
          const { synth, heard } = await load(gone, null);
          await synth.loaded;
          await new Promise((r) => setTimeout(r));
          synth.drive({ jet: 1, charge: 1 });
          return heard.filter((name) => /^(?:jet|charge)_/.test(name));
        };
        expect(await drawn(/originals|jet_|charge_/)).toEqual([]);
        expect(await drawn(null)).toEqual([`jet_${STANDARD}`, `charge_${STANDARD}`]);
        expect(await drawn(/originals/)).toEqual(['jet_brass', 'charge_brass']);
        // 완성된 소리는 git에 없으므로, 아직 만들지 않은 컴퓨터에서는 여기까지만 본다
        if (Object.keys(import.meta.glob('../src/audio/originals/jet_flame_*.ogg')).length === 0) return;
        expect(await drawn(/jet_(?:titan|brass)/)).toEqual(['jet_flame', `charge_${STANDARD}`]);
      });

      it('누르고 있는 동안 녹음이 어떤 차례로 읽혀도, 다른 안을 거치지 않고 고른 안으로 한 번만 바뀐다', async () => {
        const open = new Map<string, () => void>();
        vi.resetModules();
        vi.stubGlobal('AudioBuffer', Shell);
        vi.stubGlobal('fetch', async (url: string) => {
          const name = /(charge_[a-z]+)_\d+/.exec(url)?.[1];
          if (name) await new Promise<void>((r) => open.set(name, r));
          return new Response('소리');
        });
        const { ctx } = fake(TAPES);
        const { Synth } = await import('../src/audio/synth');
        const synth = new Synth({ ...ctx, decodeAudioData: async () => ({ duration: 1 }) } as unknown as BaseAudioContext, {});
        const heard: string[] = [];
        const draw = synth.desk.draw.bind(synth.desk);
        synth.desk.draw = (name) => {
          heard.push(name);
          return draw(name);
        };
        await new Promise((r) => setTimeout(r));
        const mine = () => heard.filter((name) => name.startsWith('charge_'));
        synth.drive({ jet: 0, charge: 0.63 });
        for (const name of ['charge_static', 'charge_spell', 'charge_rev', 'charge_brass', 'charge_titan'].filter((n) => n !== `charge_${STANDARD}`).concat(`charge_${STANDARD}`)) {
          expect(mine()).toEqual([]);
          open.get(name)?.();
          await new Promise((r) => setTimeout(r, 5));
        }
        expect(mine()).toEqual([`charge_${STANDARD}`]);
      });

      it('센 타격의 녹음만 읽지 못해도, 들어 본 안이 그대로 싸움에서 난다', async () => {
        const { synth, heard } = await load(/hit_(?:fist_big|brass_max|titan_max)/, null);
        expect(await synth.loaded).toBe(false);
        for (const [id, all] of [['fist', ['hit_fist', 'hit_fist', 'hit_fist']], ['brass', ['hit_brass', 'hit_brass', 'hit_brass_big']]] as const) {
          heard.length = 0;
          const take = takeIn('hit', id);
          expect(await synth.ready(take)).toBe(true);
          synth.audition(cueOf('hit'), take);
          synth.play('hit', 1);
          synth.play('hit', 2.5);
          expect(heard).toEqual(all);
        }
      });

      it('한 번 받지 못한 파일은 다음에 다시 받는다', async () => {
        const { synth } = await load(/hit_/, null);
        expect(await synth.loaded).toBe(false);
        vi.stubGlobal('fetch', async () => new Response('소리'));
        expect(await synth.ready(takeIn('hit', STANDARD))).toBe(true);
        expect((await synth.standing(cueOf('hit')))?.id).toBe(STANDARD);
      });
    });

    it('녹음을 읽지 못하면 알리고, 낼 수 있는 다른 안으로 대신한다. 대신할 것이 없으면 조용히 넘어간다', async () => {
      const { synth, sources } = start({});
      expect(await synth.loaded).toBe(false);
      const before = sources.length;
      synth.play('ready');
      expect(sources.length).toBeGreaterThan(before);
      const after = sources.length;
      synth.play('mount');
      expect(sources).toHaveLength(after);
    });

    it('들려주던 소리를 끊고, 그만두면 고른 소리로 돌아간다', () => {
      const { synth, sources } = start({});
      const before = sources.length;
      synth.audition(jet, jet.takes.at(-1)!);
      const trial = sources.slice(before);
      expect(trial.length).toBeGreaterThan(0);
      synth.settle();
      expect(trial.every((s) => s.ended < Infinity)).toBe(true);
      expect(sources.filter((s) => s.ended === Infinity)).toHaveLength(humming({}));
    });

    it('다른 안을 듣던 중에 골라도 고른 소리가 게임에 들어간다', () => {
      const picks: Picks = {};
      const { synth, sources } = start(picks);
      expect(humming({ wind: 'wires' })).not.toBe(humming({}));
      const wind = CUES.find((c) => c.id === 'wind')!;
      synth.audition(wind, wind.takes[0]!);
      picks.wind = 'wires';
      synth.chosen('wind');
      expect(sources.filter((s) => s.ended === Infinity)).toHaveLength(humming({ wind: 'wires' }));
    });
  });
});
