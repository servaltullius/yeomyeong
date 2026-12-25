import type { FoeKind } from '../game/tune';
import type { Desk } from './desk';
import { fetchTapes, Shelf, type Tapes } from './tapes';

/** 장면마다 까는 곡. 결투는 상대마다 다르고, second는 상대가 남은 힘을 다 푼 뒤의 곡이다. */
export type SongId = 'hearth' | 'march' | 'press' | FoeKind | 'second';
/** 승패가 난 뒤 한 번 울리고 끝나는 악구. */
export type CodaId = 'won' | 'lost';

/** 곡을 고르는 데 필요한 지금 장면. */
export type Scene =
  /** 첫 화면과 공방과 결과 화면. */
  | { readonly at: 'rest' }
  /** 소리를 견주어 듣는 방처럼 음악이 없어야 하는 곳. */
  | { readonly at: 'hush' }
  | { readonly at: 'field'; readonly how: 'go' | 'fight' | 'duel'; readonly rival: FoeKind; /** 상대가 남은 힘을 다 풀었나. */ readonly raged: boolean; /** 어느 쪽이든 쓰러졌나. */ readonly over: boolean; /** 임무의 마지막 구역이라 곧 결투인가. */ readonly soon: boolean };

/** 지금 장면의 곡. 쓰러지는 순간부터는 악구만 남긴다. */
export function songOf(scene: Scene): SongId | null {
  if (scene.at !== 'field') return scene.at === 'rest' ? 'hearth' : null;
  if (scene.over) return null;
  if (scene.how !== 'duel') return scene.how === 'go' ? 'march' : 'press';
  return scene.raged ? 'second' : scene.rival;
}

/** 이 장면에서 곧 필요한 곡과 악구. 곡 하나를 풀면 메모리를 30MB쯤 쓰므로, 여기에 없는 것은 버린다. */
export function castOf(scene: Scene): readonly (SongId | CodaId)[] {
  if (scene.at !== 'field') return scene.at === 'rest' ? ['hearth'] : [];
  const duel = [scene.rival, 'second', 'won', 'lost'] as const;
  if (scene.how === 'duel') return duel;
  return scene.soon ? ['march', 'press', ...duel] : ['march', 'press', 'lost'];
}

/** 싸움의 곡은 모두 125BPM이라 한 마디가 이만큼이다(초). */
export const BAR = 1.92;

/** back은 끝까지 간 뒤 되돌아갈 자리(초)이고 sound/score/make.py가 정한다. level은 곡마다 곱하는 크기다. */
export const SONGS: Readonly<Record<SongId, { readonly back: number; readonly level: number }>> = {
  hearth: { back: 0, level: 1 },
  march: { back: 17.28, level: 0.95 },
  press: { back: 32.64, level: 1.15 },
  mute: { back: 48, level: 1.2 },
  after: { back: 23.04, level: 1.2 },
  second: { back: 32.64, level: 1.3 },
};

/** 쓰러진 뒤 악구까지의 틈(초). 이긴 쪽은 상대가 터진 때부터, 진 쪽은 무릎을 꿇은 때부터 잰다. */
const CODAS: Readonly<Record<CodaId, { readonly after: number; readonly level: number }>> = {
  won: { after: 0.6, level: 1.1 },
  lost: { after: 0.9, level: 1 },
};

/** 곡을 넘기는 법(초). bar면 지금 마디를 채우고 넘긴다. gap은 앞 곡이 빠지기 시작해 새 곡이 들어올 때까지다. */
export interface Turn {
  readonly bar: boolean;
  readonly fade: number;
  readonly gap: number;
  readonly rise: number;
}

/** 앞 곡과 새 곡 사이를 어떻게 넘기나. */
export function turnOf(from: SongId | null, to: SongId | null): Turn {
  if (to === null) return { bar: false, fade: 0.4, gap: 0, rise: 0 };
  if (to === 'hearth') return { bar: false, fade: 1.4, gap: from ? 1.2 : 0, rise: 3 };
  // 뚝 끊고 숨을 멈췄다가, 화로가 활짝 열리는 소리 위로 터진다
  if (to === 'second') return { bar: false, fade: 0.12, gap: 0.95, rise: 0 };
  if (to === 'press' && from === 'march') return { bar: true, fade: 1, gap: 0, rise: 0.03 };
  // 싸움이 끝나면 두 마디를 비운다. 그 안에 다시 싸우면 행군의 곡은 들리지 않는다
  if (to === 'march') return from === 'press' ? { bar: true, fade: 2.5, gap: 2 * BAR, rise: 1.5 } : { bar: false, fade: 0.8, gap: 0.5, rise: 1.5 };
  return { bar: false, fade: 0.8, gap: from ? 0.5 : 0, rise: 0.03 };
}

/** 새 곡이 걸리는 데 드는 틈(초). 마디의 끝이 이보다 가까우면 다음 마디까지 기다린다. */
const HASTE = 0.06;
/** 임무에서 번갈아 나는 두 곡은 떠난 자리에서 이어 틀어, 같은 앞머리를 되풀이하지 않는다. */
const RESUMES: ReadonlySet<SongId> = new Set(['march', 'press']);
/** 곡을 푸는 표본 수. 만들 때와 같다(sound/score/make.py). */
const RATE = 32000;
const file = (id: SongId | CodaId): string => `song_${id}`;

/** 음악의 기분. held는 상대가 온 힘을 모으는 동안, faint는 내 심장이 멎어 가는 동안, aside는 멈춤 화면이다. */
export type Mood = 'full' | 'held' | 'faint' | 'aside';
/** 기분마다 작아지는 폭(dB), 남는 높이(Hz), 옮겨 가는 빠르기(초). */
const MOODS: Readonly<Record<Mood, readonly [depth: number, tone: number, pace: number]>> = {
  full: [0, 20000, 0.25],
  held: [-14, 700, 0.12],
  faint: [-6, 500, 0.3],
  aside: [-7, 900, 0.12],
};

/** 다음에 들 곡이 들어오는 때와 법. midway면 앞머리 없이, 되풀이하는 자리부터 튼다. */
interface Entry {
  readonly at: number;
  readonly rise: number;
  readonly midway: boolean;
}

interface Playing {
  readonly id: SongId | CodaId;
  readonly node: AudioBufferSourceNode;
  /** 떠날 때 잠그는 손잡이. 들어오는 손잡이와 따로 두어, 들어오다 떠나도 튀지 않는다. */
  readonly door: GainNode;
  readonly at: number;
  readonly skip: number;
  readonly length: number;
}

/** 곡의 앞에서부터 잰 자리. 끝까지 갔으면 되돌아온 만큼 접는다. */
function place({ id, at, skip, length }: Playing, now: number): number {
  const run = skip + Math.max(now - at, 0);
  const { back } = SONGS[id as SongId];
  return run < length ? run : back + ((run - length) % (length - back));
}

/** 음악을 미리 내려받는다. 한 장면의 것끼리 차례로 받아, 싸움의 소리보다 앞서지 않게 한다. */
export async function prefetchSongs(): Promise<void> {
  for (const ids of [['hearth'], ['march', 'press'], ['mute', 'after', 'second', 'won', 'lost']] as const) await fetchTapes(ids.map(file));
}

/** 장면을 따라 곡을 넘긴다. 파일이 없는 컴퓨터에서는 조용히 넘어간다. */
export class Score {
  private readonly tapes: Tapes = new Map();
  private readonly loud: GainNode;
  private readonly mood: { readonly gain: GainNode; readonly tone: BiquadFilterNode };
  private feeling: Mood = 'full';
  private shelf: Shelf | null = null;
  private wanted: ReadonlySet<SongId | CodaId> = new Set();
  private song: Playing | null = null;
  private coda: Playing | null = null;
  private want: SongId | null = null;
  private entry: Entry = { at: 0, rise: 0, midway: false };
  /** 악구가 잦아들어 새 곡이 들어올 수 있는 때. */
  private free = 0;
  private readonly left = new Map<SongId, number>();

  constructor(private readonly desk: Desk) {
    const { ctx } = desk;
    const gain = ctx.createGain();
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.Q.value = 0.5;
    tone.frequency.value = MOODS.full[1];
    this.loud = ctx.createGain();
    this.loud.connect(gain).connect(tone).connect(desk.score);
    this.mood = { gain, tone };
  }

  /** 매 프레임 지금 장면을 알린다. 곡이 바뀔 때만 일한다. */
  follow(scene: Scene): void {
    const now = this.desk.ctx.currentTime;
    void this.prepare(castOf(scene));
    const want = songOf(scene);
    // 악구는 쓰러진 뒤와 쉬는 화면에서만 울린다. 바로 다시 나가면 거둔다
    if (this.coda && (want ?? 'hearth') !== 'hearth') this.hush(now);
    if (want !== this.want) {
      const turn = turnOf(this.song && (this.song.id as SongId), want);
      const at = now + (this.song && turn.bar ? this.rest(this.song, now) : 0);
      this.end(at, turn.fade);
      this.entry = { at: Math.max(at + turn.gap, this.free), rise: turn.rise, midway: false };
      this.want = want;
      if (want === 'hearth') this.left.clear();
    }
    if (want && !this.song) this.begin(want, now);
  }

  /** 승패가 났다. 울리던 곡을 끊고 악구 하나로 맺는다. */
  close(id: CodaId): void {
    const now = this.desk.ctx.currentTime;
    this.end(now, 0.4);
    this.hush(now);
    const { after, level } = CODAS[id];
    this.coda = this.start(id, now + after, 0, 0, level);
    // 악구의 끝이 잦아드는 위로 쉬는 곡이 들어온다
    if (this.coda) this.free = this.coda.at + this.coda.length - 1.5;
  }

  /** 곡을 뚝 끊고, seconds초 뒤에 앞머리 없이 다시 몰아친다. */
  gasp(seconds: number): void {
    const now = this.desk.ctx.currentTime;
    this.end(now, 0.12);
    this.entry = { at: now + seconds, rise: 0, midway: true };
  }

  /** 음악의 크기. 1이면 싸움의 소리에 맞춘 크기 그대로다. */
  volume(to: number): void {
    this.loud.gain.setTargetAtTime(to, this.desk.ctx.currentTime, 0.05);
  }

  lean(mood: Mood): void {
    if (mood === this.feeling) return;
    this.feeling = mood;
    const [depth, tone, pace] = MOODS[mood];
    const now = this.desk.ctx.currentTime;
    this.mood.gain.gain.setTargetAtTime(10 ** (depth / 20), now, pace);
    this.mood.tone.frequency.setTargetAtTime(tone, now, pace);
  }

  /** 곧 필요한 것만 풀어 두고 나머지는 버린다. 다 풀면 끝난다. */
  prepare(ids: readonly (SongId | CodaId)[]): Promise<unknown> {
    if (ids.length === this.wanted.size && ids.every((id) => this.wanted.has(id))) return Promise.resolve();
    // 소리 장치와 다른 표본 수로 풀어야 메모리를 덜 쓴다. 푸는 일만 하므로 길이는 아무래도 좋다
    this.shelf ??= new Shelf(new OfflineAudioContext(2, 1, RATE), this.tapes);
    const { shelf } = this;
    for (const id of this.wanted) if (!ids.includes(id)) shelf.drop(file(id));
    this.wanted = new Set(ids);
    return Promise.all(ids.map((id) => shelf.read(file(id))));
  }

  /** 지금 마디가 끝날 때까지 남은 시간. 아직 들어오지 않은 곡이면 들어올 때에 맞춰 센다. */
  private rest({ at, skip }: Playing, now: number): number {
    const left = BAR - ((((now - at + skip) % BAR) + BAR) % BAR);
    return left < HASTE ? left + BAR : left;
  }

  /** 곡을 건다. 아직 풀리지 않았으면 다음 프레임에 다시 본다. */
  private begin(id: SongId, now: number): void {
    const { at, rise, midway } = this.entry;
    const { back, level } = SONGS[id];
    this.song = this.start(id, Math.max(at, now), midway ? back : this.left.get(id) ?? 0, rise, level);
  }

  private start(id: SongId | CodaId, at: number, skip: number, rise: number, level: number): Playing | null {
    const buffer = this.tapes.get(file(id))?.[0];
    if (!buffer) return null;
    const { ctx } = this.desk;
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    if (id in SONGS) {
      node.loop = true;
      node.loopStart = SONGS[id as SongId].back;
      node.loopEnd = buffer.duration;
    }
    const door = ctx.createGain();
    const lift = ctx.createGain();
    lift.gain.setValueAtTime(rise > 0 ? 0 : level, at);
    if (rise > 0) lift.gain.linearRampToValueAtTime(level, at + rise);
    node.connect(lift).connect(door).connect(this.loud);
    node.start(at, skip);
    return { id, node, door, at, skip, length: buffer.duration };
  }

  private end(at: number, fade: number): void {
    const { song } = this;
    if (!song) return;
    const id = song.id as SongId;
    // 마디의 머리에서 이어야 하므로 앞 마디로 되돌려 적는다. 마디 끝에서 떠났으면 그 자리 그대로다
    if (RESUMES.has(id)) this.left.set(id, Math.floor(place(song, at) / BAR + 0.01) * BAR);
    this.leave(song, at, fade);
    this.song = null;
  }

  /** 울리던 악구를 거둔다. */
  private hush(now: number): void {
    if (this.coda && now < this.coda.at + this.coda.length) this.leave(this.coda, now, 0.5);
    this.coda = null;
    this.free = 0;
  }

  private leave({ node, door }: Playing, at: number, fade: number): void {
    door.gain.setTargetAtTime(0, at, fade / 4);
    node.stop(at + fade * 2);
  }
}
