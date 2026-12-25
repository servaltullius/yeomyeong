import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import table from '../sound/score/make.py?raw';
import type { Desk } from '../src/audio/desk';
import { BAR, castOf, Score, SONGS, songOf, turnOf, type CodaId, type Scene, type SongId } from '../src/audio/score';
import { flip, gains, MOST, recallVolume, rememberVolume } from '../src/audio/volume';
import { fake, type Source } from './deck';

/** 곡의 길이(초). 싸움의 곡은 마디에 맞춰 자른다. */
const LONG: Readonly<Record<SongId | CodaId, number>> = { hearth: 125, march: 101.76, press: 94.08, mute: 109.44, after: 76.8, second: 94.08, won: 11, lost: 9.5 };
/** 지금 풀어 둔 곡. */
const held = new Set<string>();
/** 곡을 만들어 둔 컴퓨터인가. */
let made = true;

vi.mock('../src/audio/tapes', () => ({
  fetchTapes: async () => {},
  Shelf: class {
    constructor(_: unknown, private readonly into: Map<string, unknown>) {}
    async read(name: string) {
      if (!made) return false;
      held.add(name);
      this.into.set(name, [{ name, duration: LONG[name.slice(5) as SongId] }]);
      return true;
    }
    drop(name: string) {
      held.delete(name);
      this.into.delete(name);
    }
  },
}));

type Song = Source & { buffer: { name: string }; loopStart?: number; loopEnd?: number };
const field = (more: object = {}): Scene => ({ at: 'field', how: 'duel', rival: 'mute', raged: false, over: false, soon: false, ...more }) as Scene;
const REST: Scene = { at: 'rest' };

function stage() {
  const { ctx, sources, desk } = fake([]);
  const score = new Score(desk as Desk);
  const songs = sources as unknown as Song[];
  return {
    ctx, score, songs,
    /** seconds초 동안 매 프레임 같은 장면을 알린다. */
    pass(scene: Scene, seconds: number) {
      for (const until = ctx.currentTime + seconds; ctx.currentTime < until; ctx.currentTime += 1 / 60) score.follow(scene);
    },
    names: () => songs.map((s) => s.buffer.name.slice(5)),
    /** 끝나지 않고 울리는 곡. */
    ringing: () => songs.filter((s) => s.begun <= ctx.currentTime && s.ended > ctx.currentTime).map((s) => s.buffer.name.slice(5)),
  };
}

beforeEach(() => {
  held.clear();
  made = true;
  vi.stubGlobal('OfflineAudioContext', class {});
});
afterEach(() => vi.unstubAllGlobals());

describe('곡 고르기', () => {
  it('장면마다 다른 곡을 깔고, 어느 쪽이든 쓰러지면 비운다', () => {
    expect(songOf(REST)).toBe('hearth');
    expect(songOf({ at: 'hush' })).toBeNull();
    expect(songOf(field({ how: 'go' }))).toBe('march');
    expect(songOf(field({ how: 'fight' }))).toBe('press');
    expect([songOf(field()), songOf(field({ rival: 'after' })), songOf(field({ raged: true }))]).toEqual(['mute', 'after', 'second']);
    for (const how of ['go', 'fight', 'duel']) expect(songOf(field({ how, over: true, raged: true }))).toBeNull();
  });

  it('울릴 수 있는 곡은 그 장면에서 미리 풀어 둔다', () => {
    const scenes = [REST, ...['mute', 'after'].flatMap((rival) => [true, false].flatMap((raged) => (['go', 'fight', 'duel'] as const).flatMap((how) => [true, false].map((soon) => field({ rival, raged: raged && how === 'duel', how, soon })))))];
    for (const scene of scenes) expect(castOf(scene)).toContain(songOf(scene));
    // 마지막 구역에서는 이어질 결투의 곡까지 풀어 두어, 상대가 내려올 때 끊기지 않는다
    expect(castOf(field({ how: 'fight', soon: true }))).toEqual(expect.arrayContaining(['mute', 'second', 'won', 'lost']));
    expect(castOf(field({ how: 'fight' }))).not.toContain('mute');
    expect(castOf({ at: 'hush' })).toEqual([]);
  });

  it('되돌아가는 자리는 곡을 만들 때 고른 마디와 같다', () => {
    const songs = [...table.matchAll(/^ {4}'(\w+)': Song\('\w+', [\d.]+, (\d+), (\d+), (\d+)/gm)].map(([, name, start, back, end]) => [name as SongId, Number(back) - Number(start), Number(end) - Number(start)] as const);
    expect(songs.map(([name]) => name).sort()).toEqual(Object.keys(SONGS).filter((id) => id !== 'hearth').sort());
    for (const [name, back, end] of songs) {
      expect(SONGS[name].back, name).toBeCloseTo(back * BAR, 6);
      expect(LONG[name], name).toBeCloseTo(end * BAR, 6);
    }
  });
});

describe('곡 넘기기', () => {
  it('같은 장면에서는 한 번만 걸고, 끝까지 가면 정한 자리로 되돌아간다', () => {
    const { pass, songs, names } = stage();
    pass(field(), 5);
    expect(names()).toEqual(['mute']);
    expect(songs[0]).toMatchObject({ loop: true, loopStart: SONGS.mute.back, loopEnd: LONG.mute, skipped: 0, ended: Infinity });
  });

  it('임무의 두 곡은 마디의 머리에서 갈아타고, 떠난 마디에서 이어 튼다', () => {
    const { pass, songs, names } = stage();
    pass(field({ how: 'go' }), 5);
    pass(field({ how: 'fight' }), 31.3);
    pass(field({ how: 'go' }), 8);
    pass(field({ how: 'fight' }), 4);
    expect(names()).toEqual(['march', 'press', 'march', 'press']);
    for (const [a, b] of [[0, 1], [1, 2], [2, 3]] as const) {
      const bars = (songs[b]!.begun - songs[a]!.begun) / BAR;
      expect(bars, `${a}→${b}`).toBeCloseTo(Math.round(bars), 6);
    }
    // 두 번째로 드는 곡은 앞머리를 되풀이하지 않는다. 싸움이 끝나면 두 마디를 비웠다가 행군의 곡이 든다
    const quiet = turnOf('press', 'march').gap;
    expect(songs[2]!.skipped).toBeCloseTo(songs[1]!.begun - songs[0]!.begun, 6);
    expect(songs[3]!.skipped).toBeCloseTo(songs[2]!.begun - quiet - songs[1]!.begun, 6);
    // 앞 곡은 새 곡이 든 뒤에야 끝난다
    for (const [a, b] of [[0, 1], [1, 2], [2, 3]] as const) expect(songs[a]!.ended).toBeGreaterThan(songs[b]!.begun);
  });

  it('싸움이 끊긴 사이가 짧으면 행군의 곡이 들리기 전에 싸움의 곡으로 돌아온다', () => {
    const { pass, songs, names } = stage();
    pass(field({ how: 'fight' }), 20);
    pass(field({ how: 'go' }), 2);
    pass(field({ how: 'fight' }), 8);
    expect(names()).toEqual(['press', 'march', 'press']);
    expect(songs[1]!.ended - songs[1]!.begun).toBeLessThan(2.1);
    expect(songs[2]!.begun).toBeLessThanOrEqual(songs[1]!.begun + 1e-6);
    expect(songs[2]!.skipped).toBeGreaterThan(15);
  });

  it('한 바퀴를 넘겨 떠나도 되풀이하는 자리 안의 마디에서 이어 튼다', () => {
    const { pass, songs, names } = stage();
    pass(field({ how: 'fight' }), LONG.press + 20);
    pass(field({ how: 'go' }), 6);
    pass(field({ how: 'fight' }), 4);
    expect(names()).toEqual(['press', 'march', 'press']);
    const { skipped } = songs[2]!;
    expect(skipped).toBeGreaterThanOrEqual(SONGS.press.back);
    expect(skipped).toBeLessThan(LONG.press);
    expect(skipped / BAR).toBeCloseTo(Math.round(skipped / BAR), 6);
  });

  it('상대가 힘을 다 풀면 곡을 끊고, 숨을 멈춘 뒤 새 곡이 처음부터 터진다', () => {
    const { ctx, pass, songs, names } = stage();
    pass(field(), 10);
    const at = ctx.currentTime;
    pass(field({ raged: true }), 3);
    expect(names()).toEqual(['mute', 'second']);
    expect(songs[0]!.ended - at).toBeLessThan(0.4);
    expect(songs[1]!.begun - at).toBeCloseTo(turnOf('mute', 'second').gap, 1);
    expect(songs[1]!.skipped).toBe(0);
  });

  it('상대가 한 번 더 일어서면 곡이 멎었다가 앞머리 없이 다시 몰아친다', () => {
    const { ctx, score, pass, songs, names } = stage();
    pass(field({ raged: true }), 10);
    const at = ctx.currentTime;
    score.gasp(1.2);
    pass(field({ raged: true }), 3);
    expect(names()).toEqual(['second', 'second']);
    expect(songs[1]!.begun - at).toBeCloseTo(1.2, 1);
    expect(songs[1]!.skipped).toBe(SONGS.second.back);
  });

  it.each(['won', 'lost'] as const)('승패가 나면 악구 하나(%s)로 맺고, 다 울린 뒤에 쉬는 곡이 든다', (end) => {
    const { score, pass, songs, names } = stage();
    pass(field(), 10);
    score.close(end);
    pass(field({ over: true }), 4);
    pass(REST, 12);
    expect(names()).toEqual(['mute', end, 'hearth']);
    expect(songs[1]).toMatchObject({ loop: false, ended: Infinity });
    expect(songs[2]!.begun).toBeGreaterThan(songs[1]!.begun + LONG[end] - 2);
  });

  it('악구가 울리는 중에 다시 나가면 악구를 거두고 바로 새 곡을 깐다', () => {
    const { ctx, score, pass, songs, names } = stage();
    pass(field(), 10);
    score.close('lost');
    pass(field({ over: true }), 2);
    const at = ctx.currentTime;
    pass(field({ how: 'go' }), 3);
    expect(names()).toEqual(['mute', 'lost', 'march']);
    expect(songs[1]!.ended - at).toBeLessThan(2);
    expect(songs[2]!.begun - at).toBeLessThan(1);
  });

  it('언제 어떤 차례로 장면이 바뀌어도 이어지는 곡은 하나뿐이고, 풀어 둔 곡은 그 장면의 것뿐이다', () => {
    const { ctx, score, pass, ringing, songs } = stage();
    const scenes = [REST, field({ how: 'go' }), field({ how: 'fight' }), field({ how: 'fight', soon: true }), field(), field({ raged: true }), field({ over: true }), field({ rival: 'after' }), { at: 'hush' } as const];
    let dice = 7;
    const roll = (n: number) => (dice = (dice * 16807) % 2147483647) % n;
    for (let i = 0; i < 400; i++) {
      const scene = scenes[roll(scenes.length)]!;
      if (roll(9) === 0) score.gasp(1.2);
      if (roll(9) === 0) score.close(roll(2) ? 'won' : 'lost');
      pass(scene, 0.1 + roll(50) / 10);
      const now = songs.filter((s) => s.begun <= ctx.currentTime && s.ended === Infinity && s.loop);
      expect(now.length, `${i}`).toBeLessThanOrEqual(1);
      expect([...held].sort()).toEqual(castOf(scene).map((id) => `song_${id}`).sort());
    }
    // 마지막에는 그 장면의 곡만 남는다
    pass(field(), 20);
    expect(ringing()).toEqual(['mute']);
  });

  it('곡이 없는 컴퓨터에서는 조용히 넘어간다', () => {
    made = false;
    const { score, pass, songs } = stage();
    pass(field(), 1);
    score.close('won');
    score.gasp(1);
    expect(songs).toEqual([]);
  });
});

describe('화면과 곡', () => {
  it('멈춘 동안에도 싸움의 곡이 이어지고, 소리 고르는 방에 다녀와도 다시 깔린다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    const { Game } = await import('../src/game/game');
    const { ctx, score, ringing } = stage();
    const lean = vi.spyOn(score, 'lean');
    const game = Object.assign(Object.create(Game.prototype) as object, {
      phase: 'play', synth: { score }, trial: false, mission: null, met: { rival: 'mute' },
      battle: { stake: null, hero: { mode: 'free', brink: 0 }, foe: { mode: 'stalk', raged: false } },
    });
    const pass = (phase: string): string[] => {
      Object.assign(game, { phase });
      for (const until = ctx.currentTime + 4; ctx.currentTime < until; ctx.currentTime += 1 / 60) Game.prototype['conduct'].call(game as never);
      return ringing();
    };
    expect(pass('play')).toEqual(['mute']);
    expect(pass('pause')).toEqual(['mute']);
    expect(lean).toHaveBeenLastCalledWith('aside');
    expect(pass('room')).toEqual([]);
    expect(pass('pause')).toEqual(['mute']);
    expect(lean).toHaveBeenLastCalledWith('aside');
    expect(pass('result')).toEqual(['hearth']);
  });
});

describe('듣는 크기', () => {
  const kept = new Map<string, string>();
  const shelf = (setItem = (k: string, v: string) => void kept.set(k, v)) => vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem });
  beforeEach(() => kept.clear());

  it('처음에는 맞춰 둔 크기 그대로이고, 고른 것이 남는다', () => {
    shelf();
    expect(gains(recallVolume())).toEqual({ all: 1, music: 1 });
    rememberVolume({ all: 4, music: 9, silent: true });
    expect(recallVolume()).toEqual({ all: 4, music: 9, silent: true });
    expect(gains(recallVolume()).music).toBe(0);
  });

  it('옮긴 만큼 고르게 커지고, 0이면 나지 않는다', () => {
    const steps = Array.from({ length: MOST + 1 }, (_, all) => gains({ all, music: all, silent: false }));
    for (let i = 1; i <= MOST; i++) for (const of of ['all', 'music'] as const) expect(steps[i]![of]).toBeGreaterThan(steps[i - 1]![of]);
    expect(steps[0]).toEqual({ all: 0, music: 0 });
  });

  it('끄면 고른 크기를 기억하고, 0까지 내려 둔 음악도 켜면 다시 들린다', () => {
    const chosen = { all: 8, music: 4, silent: false };
    expect(gains(flip(chosen)).music).toBe(0);
    expect(flip(flip(chosen))).toEqual(chosen);
    for (const silent of [false, true]) expect(gains(flip({ all: 8, music: 0, silent }))).toMatchObject({ music: 1 });
  });

  it('남긴 것이 깨졌거나 저장이 막혀 있어도 맞춰 둔 크기로 켜진다', () => {
    shelf(() => {
      throw new Error('막힘');
    });
    expect(() => rememberVolume({ all: 1, music: 1, silent: false })).not.toThrow();
    for (const junk of ['{깨짐', 'null', '[]', '{"all":99,"music":-1,"silent":"예"}', '{"all":2.5}']) {
      kept.set('yeomyeong.volume', junk);
      expect(gains(recallVolume()), junk).toEqual({ all: 1, music: 1 });
    }
    vi.stubGlobal('localStorage', undefined);
    expect(gains(recallVolume())).toEqual({ all: 1, music: 1 });
  });
});
