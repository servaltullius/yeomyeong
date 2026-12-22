import { afterEach, describe, expect, it, vi } from 'vitest';
import { PerspectiveCamera, Scene, Texture, Vector3 } from 'three';
import { clean, CUES, GROUPS, isCue, NONE, takeOf, type Cue, type Picks } from '../src/audio/catalog';
import type { Take } from '../src/audio/cues';
import { BEDS, type BedTake } from '../src/audio/beds';
import { Desk, Voice, type Strike } from '../src/audio/desk';
import type { Materials } from '../src/audio/materials';
import { Ballot, loadPicks, savePick } from '../src/audio/picks';
import { perform, Synth } from '../src/audio/synth';
import { rng } from '../src/core/math';
import cutter from '../sound/originals.py?raw';

/** 진짜 소리 장치가 거절하거나 조용히 망가지는 값을 바로 드러내는 가짜. */
class FakeParam {
  private last: number;
  private when = -1;
  constructor(private v = 0) {
    this.last = v;
  }
  get value(): number {
    return this.v;
  }
  set value(v: number) {
    if (!Number.isFinite(v)) throw new Error(`값이 잘못됐다: ${v}`);
    this.v = this.last = v;
  }
  get latest(): number {
    return this.last;
  }
  private note(v: number, t: number): void {
    if (!Number.isFinite(v)) throw new Error(`값이 잘못됐다: ${v}`);
    if (!Number.isFinite(t) || t < 0) throw new Error(`때가 잘못됐다: ${t}`);
    this.last = v;
  }
  private ramp(v: number, t: number): void {
    if (t < this.when) throw new Error(`앞선 약속보다 이르다: ${t} < ${this.when}`);
    this.when = t;
    this.note(v, t);
  }
  setValueAtTime(v: number, t: number): void {
    this.ramp(v, t);
  }
  linearRampToValueAtTime(v: number, t: number): void {
    this.ramp(v, t);
  }
  exponentialRampToValueAtTime(v: number, t: number): void {
    if (!(v * this.last > 0)) throw new Error(`지수로 옮길 수 없다: ${this.last} → ${v}`);
    this.ramp(v, t);
  }
  setTargetAtTime(v: number, t: number, k: number): void {
    if (!(k >= 0)) throw new Error(`빠르기가 잘못됐다: ${k}`);
    this.note(v, t);
  }
}

interface Source {
  begun: number;
  skipped: number;
  ended: number;
  loop: boolean;
  loopStart?: number;
  playbackRate?: FakeParam;
}

/** 안들이 쓰는 녹음의 이름. */
const TAPES = CUES.flatMap((c) => c.takes.flatMap((t) => ('tapes' in t ? t.tapes ?? [] : [])));
/** 겹쳐 만든 녹음의 이름. 나머지는 완성된 소리다. */
const recordedNames = new Set(Object.keys(import.meta.glob('../src/audio/recorded/*.ogg')).map((path) => /([a-z_]+)_\d+\.ogg$/.exec(path)![1]!));

function fake() {
  const sources: Source[] = [];
  const node = (params: string[] = [], more: object = {}) => ({ connect: (to: unknown) => to, disconnect: () => {}, ...Object.fromEntries(params.map((p) => [p, new FakeParam(p === 'gain' || p === 'playbackRate' ? 1 : 0)])), ...more });
  const source = (params: string[]) => {
    const s = {
      ...node(params),
      begun: -1,
      skipped: 0,
      ended: Infinity,
      loop: false,
      start(t = 0, offset = 0) {
        if (!(t >= ctx.currentTime) || !(offset >= 0)) throw new Error(`시작이 잘못됐다: ${t}, ${offset}`);
        s.begun = t;
        s.skipped = offset;
      },
      stop(t = 0) {
        if (s.begun < 0 || !(t >= 0)) throw new Error(`멈춤이 잘못됐다: ${t}`);
        s.ended = t;
      },
    };
    sources.push(s);
    return s;
  };
  const ctx = {
    currentTime: 0,
    sampleRate: 48000,
    destination: node(),
    createGain: () => node(['gain']),
    createBufferSource: () => source(['playbackRate', 'detune']),
    createOscillator: () => source(['frequency', 'detune']),
    createBiquadFilter: () => node(['frequency', 'Q', 'gain']),
    createWaveShaper: () => node(),
    createConvolver: () => node(),
    createStereoPanner: () => node(['pan']),
    createDelay: () => node(['delayTime']),
  };
  const tapes = new Map(TAPES.map((name) => [name, [1, 2, 3].map((n) => ({ duration: 1, name, n }))]));
  const materials = { sounds: new Proxy({}, { get: () => ({ duration: 2 }) }), tapes, room: { sampleRate: 48000 } } as unknown as Materials;
  return { ctx, sources, desk: new Desk(ctx as unknown as BaseAudioContext, materials, rng(3)) };
}

const all: [string, Cue, Take | BedTake][] = CUES.flatMap((cue) => cue.takes.map((take): [string, Cue, Take | BedTake] => [`${cue.id}/${take.id}`, cue, take]));

describe('소리 목록', () => {
  it('자리마다 서로 다른 서너 가지가 있다', () => {
    expect(CUES).toHaveLength(31);
    expect(new Set(CUES.map((c) => c.id)).size).toBe(31);
    expect(GROUPS.flatMap((g) => g.cues)).toHaveLength(31);
    for (const cue of CUES) {
      const n = cue.takes.length;
      expect(n === 3 || n === 4, cue.id).toBe(true);
      expect(new Set(cue.takes.map((t) => t.id)).size, cue.id).toBe(n);
      expect(new Set(cue.takes.map((t) => t.name)).size, cue.id).toBe(n);
    }
  });

  const nameOf = (path: string) => /([a-z_]+)_\d+\.ogg$/.exec(path)![1]!;
  const recorded = Object.keys(import.meta.glob('../src/audio/recorded/*.ogg')).map(nameOf);
  const originals = Object.keys(import.meta.glob('../src/audio/originals/*.ogg')).map(nameOf);

  it('녹음을 쓰는 안마다 파일이 있고, 쓰지 않는 파일은 없다. 겹쳐 만든 것은 변형이 셋 넘게 있다', () => {
    expect([...recorded, ...originals].filter((f) => !TAPES.includes(f))).toEqual([]);
    for (const name of new Set(recorded)) expect(recorded.filter((f) => f === name).length, name).toBeGreaterThanOrEqual(3);
    // 완성된 소리는 git에 올리지 않으므로, 하나도 없는 것은 아직 만들지 않은 것이다
    if (originals.length === 0) return;
    expect(TAPES.filter((name) => !recorded.includes(name) && !originals.includes(name))).toEqual([]);
    // 쏠 때마다 다르다고 적은 소리다
    expect(originals.filter((name) => name === 'dash_blast')).toHaveLength(4);
    expect(originals.filter((name) => name === 'evade_surge')).toHaveLength(8);
    expect(originals.filter((name) => name === 'leap_cannon')).toHaveLength(5);
  });

  it('완성된 소리가 하나도 없어도 자리마다 낼 수 있는 안이 있다', () => {
    for (const cue of CUES) expect(cue.takes.some((t) => !('tapes' in t && t.tapes) || t.tapes.every((name) => recorded.includes(name))), cue.id).toBe(true);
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
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: setItem ?? ((k: string, v: string) => void kept.set(k, v)) });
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

describe('파편이 떨어지는 소리', () => {
  it('기체의 발보다 작고, 몰려 떨어지면 더 작아지거나 합쳐진다. 화면 효과와 다음 판은 그대로다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    try {
      vi.spyOn(await import('../src/gfx/decals'), 'decalTexture').mockReturnValue(new Texture());
      const { Show } = await import('../src/game/show');
      const { Chase } = await import('../src/game/chase');
      type Args = ConstructorParameters<typeof Show>;
      const view = { scene: new Scene(), fxScene: new Scene(), camera: new PerspectiveCamera(), pipeline: { shared: {} }, ground: { clearScars() {} } };
      const play = vi.fn<(id: string, power: number) => void>();
      let now = 0;
      const show = new Show(view as unknown as Args[0], new Chase(view.camera), {} as Args[2], () => ({ play } as unknown as Synth), () => now);
      const sparks = vi.spyOn(show['sparks'], 'burst');
      const land = (t: number) => {
        now = t;
        show['rival'].debris.onImpact(new Vector3(), 30, 1);
      };
      for (const t of [2, 2, 2.03, 2.13, 2.33, 2.83]) land(t);
      expect(sparks).toHaveBeenCalledTimes(6);
      const [alone, close, near, apart] = play.mock.calls.map(([, power]) => power) as [number, number, number, number];
      expect(play).toHaveBeenCalledTimes(4);
      show.handle({ type: 'step', who: 'hero', side: 'L', x: 0, y: 0, z: 0, stride: 5 });
      expect(alone).toBeLessThan(play.mock.lastCall![1]);
      expect(close).toBeLessThan(near);
      expect(near).toBeLessThan(alone);
      expect(apart).toBe(alone);
      show.reset();
      land(2.84);
      expect(play.mock.lastCall![1]).toBe(alone);
    } finally {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });
});

describe('소리 내기', () => {
  it.each(all)('%s: 어떤 세기로도 잘못된 값이 없다', (_, cue, take) => {
    for (const power of cue.kind === 'shot' ? [0, 0.3, 1, 1.6] : [1]) {
      const { desk, sources } = fake();
      perform(desk, cue, take, 0.5, power);
      expect(sources.length).toBeGreaterThan(0);
      expect(sources.every((s) => s.begun >= 0.5)).toBe(true);
      // 한 번 나는 소리에 끝나지 않는 음원이 있으면 싸울수록 쌓인다
      if (cue.kind === 'shot') expect(sources.filter((s) => s.loop && s.ended === Infinity)).toHaveLength(0);
    }
  });

  it('같은 녹음을 잇달아 틀지 않고, 변형을 골고루 쓴다', () => {
    const { desk } = fake();
    const drawn = Array.from({ length: 60 }, () => (desk.draw('hit_fist') as unknown as { n: number }).n);
    for (let i = 1; i < drawn.length; i++) expect(drawn[i]).not.toBe(drawn[i - 1]);
    expect(new Set(drawn).size).toBe(3);
  });

  it('센 베기에는 크게 만든 녹음을 쓴다', () => {
    const { desk } = fake();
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
        if (cue.kind !== 'shot' || !name || recordedNames.has(name)) continue;
        for (const power of [0.3, 1, 2.5]) {
          const { desk } = fake();
          const played: Strike[] = [];
          const voice = new Voice(desk, 0);
          voice.tape = (_, __, o) => void played.push(o);
          (take as Take).play(voice, power);
          expect(played, name).toHaveLength(1);
          expect(played[0], name).toMatchObject({ rate: 1, steady: true, wet: 0 });
          expect(played[0], name).not.toHaveProperty('pass');
        }
      }
    }
  });

  describe('완성된 소리를 이어 틀 때', () => {
    const reels = CUES.flatMap((cue) => (cue.kind === 'bed' ? cue.takes.filter((t) => t.tapes).map((take): [string, BedTake] => [take.tapes![0]!, take]) : []));

    it.each(reels)('%s: 누를 때마다 처음부터 틀고, 누르는 동안은 하나만 돌고, 놓으면 멎는다', (_, take) => {
      const { desk, sources } = fake();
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
      const { desk, sources } = fake();
      const set = BEDS.charge.takes[0]!.build(new Voice(desk, 0));
      set(0.03, 0);
      set(0, 1);
      set(1, 2);
      expect(sources.map((s) => s.skipped)).toEqual([0, sources[1]!.loopStart]);
    });

    it('되돌아가는 자리가 파일을 이어 붙인 자리와 같다', () => {
      const intro = new Map([...cutter.matchAll(/^ {4}'(\w+)': \((?:\w+ \+ )?'[^']*', [\d.]+, ([\d.]+), [\d.]+, [\d.]+\),$/gm)].map((m) => [m[1], Number(m[2])]));
      expect([...intro.keys()].sort()).toEqual(reels.map(([name]) => name).sort());
      for (const [name, take] of reels) {
        const { desk, sources } = fake();
        take.build(new Voice(desk, 0))(1, 0);
        expect(sources[0]!.loopStart, name).toBe(intro.get(name));
      }
    });
  });

  it('steady면 틀 때마다 같은 빠르기다', () => {
    const { desk, sources } = fake();
    const voice = new Voice(desk, 0);
    for (let i = 0; i < 5; i++) voice.tape(0, ['hit_robot'], { rate: 1, steady: true, peak: 1 });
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
    const start = (picks: Picks) => {
      vi.stubGlobal('AudioBuffer', Shell);
      const { ctx, sources } = fake();
      vi.stubGlobal('fetch', () => Promise.reject(new Error('막힘')));
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      return { synth: new Synth(ctx as unknown as BaseAudioContext, picks), sources };
    };
    /** 그 안을 끊기지 않고 틀어 두는 데 드는 음원의 수로, 지금 무엇이 울리는지 알아본다. */
    const humming = (picks: Picks) => start(picks).sources.filter((s) => s.ended === Infinity).length;
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    describe('녹음 읽기', () => {
      const cueOf = (id: string) => CUES.find((c) => c.id === id)! as Extract<Cue, { kind: 'shot' }>;
      /** 이름이 gone에 맞는 파일은 없고, late에 맞는 파일은 끝내 답이 오지 않는다. */
      const load = async (gone: RegExp | null, late: RegExp | null) => {
        vi.resetModules();
        vi.stubGlobal('AudioBuffer', Shell);
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.stubGlobal('fetch', async (url: string) => {
          if (late?.test(url)) await new Promise(() => {});
          return gone?.test(url) ? new Response(null, { status: 404 }) : new Response('소리');
        });
        const { ctx } = fake();
        const { Synth } = await import('../src/audio/synth');
        const synth = new Synth({ ...ctx, decodeAudioData: async () => ({ duration: 1 }) } as unknown as BaseAudioContext, {});
        const heard: string[] = [];
        const draw = synth.desk.draw.bind(synth.desk);
        synth.desk.draw = (name) => {
          heard.push(name);
          return draw(name);
        };
        return { synth, heard };
      };

      it('하나가 늦어도 나머지는 읽는 대로 쓸 수 있다', async () => {
        const { synth, heard } = await load(null, /mount_wrench_01/);
        const [drop, mount] = [cueOf('drop'), cueOf('mount')];
        expect(synth.playable(drop.takes[0]!)).toBe(false);
        expect(await synth.ready(drop.takes[0]!)).toBe(true);
        expect(await synth.ready(mount.takes[1]!)).toBe(true);
        expect(synth.playable(mount.takes[0]!)).toBe(false);
        synth.play('drop');
        synth.play('mount');
        expect(heard).toEqual(['drop_slab', 'mount_latch']);
      });

      it('완성된 소리를 읽지 못하면 겹쳐 만든 소리로 대신한다', async () => {
        const { synth, heard } = await load(/originals|hit_(?:robot|slash|scifi)|step_(?:rusty|giant)/, null);
        await synth.loaded;
        synth.play('hit', 1);
        synth.play('step');
        expect(heard).toEqual(['hit_fist', 'step_plate']);
        // 방에서도 실제로 나는 그 소리를 들려준다
        expect((await synth.standing(cueOf('hit')))?.id).toBe('fist');
        expect((await synth.standing(cueOf('mount')))?.id).toBe('wrench');
      });

      it('이어지는 소리는 읽은 뒤에 갈아 끼우고, 읽지 못하면 낼 수 있는 안으로 대신한다', async () => {
        const drawn = async (gone: RegExp | null) => {
          const { synth, heard } = await load(gone, null);
          await synth.loaded;
          await new Promise((r) => setTimeout(r));
          synth.drive(1, 1);
          return heard;
        };
        expect(await drawn(/originals|jet_|charge_/)).toEqual([]);
        // 완성된 소리는 git에 없으므로, 아직 만들지 않은 컴퓨터에서는 여기까지만 본다
        if (Object.keys(import.meta.glob('../src/audio/originals/jet_flame_*.ogg')).length === 0) return;
        expect(await drawn(null)).toEqual(['jet_flame', 'charge_rev']);
        expect(await drawn(/jet_flame/)).toEqual(['jet_liner', 'charge_rev']);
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
        const { ctx } = fake();
        const { Synth } = await import('../src/audio/synth');
        const synth = new Synth({ ...ctx, decodeAudioData: async () => ({ duration: 1 }) } as unknown as BaseAudioContext, {});
        const heard: string[] = [];
        const draw = synth.desk.draw.bind(synth.desk);
        synth.desk.draw = (name) => {
          heard.push(name);
          return draw(name);
        };
        await new Promise((r) => setTimeout(r));
        if (open.size === 0) return;
        synth.drive(0, 0.63);
        for (const name of ['charge_static', 'charge_spell', 'charge_rev']) {
          expect(heard).toEqual([]);
          open.get(name)!();
          await new Promise((r) => setTimeout(r, 5));
        }
        expect(heard).toEqual(['charge_rev']);
      });

      it('센 타격의 녹음만 읽지 못해도, 들어 본 안이 그대로 싸움에서 난다', async () => {
        const { synth, heard } = await load(/hit_fist_big/, null);
        expect(await synth.loaded).toBe(false);
        const fist = cueOf('hit').takes.find((t) => t.id === 'fist');
        expect(synth.playable(fist!)).toBe(true);
        synth.audition(cueOf('hit'), fist!);
        synth.play('hit', 1);
        synth.play('hit', 2.5);
        expect(heard).toEqual(['hit_fist', 'hit_fist', 'hit_fist']);
      });

      it('한 번 받지 못한 파일은 다음에 다시 받는다', async () => {
        const { synth } = await load(/hit_/, null);
        expect(await synth.loaded).toBe(false);
        vi.stubGlobal('fetch', async () => new Response('소리'));
        const { loadTapes } = await import('../src/audio/tapes');
        const again = loadTapes({ decodeAudioData: async () => ({ duration: 1 }) } as unknown as BaseAudioContext, new Map());
        expect((await Promise.all(again.values())).every(Boolean)).toBe(true);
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
