import { BEDS, type BedId, type BedTake, type Lever } from './beds';
import { takeOf, type Cue, type CueId, type Picks } from './catalog';
import { SHOTS, type Shot, type ShotId, type Take } from './cues';
import { Desk, Voice } from './desk';
import type { Materials } from './materials';
import { loadTapes } from './tapes';
import { rng } from '../core/math';

interface Running {
  take: BedTake;
  voice: Voice;
  set: Lever;
}

const tapesOf = (take: Take | BedTake): readonly string[] => ('tapes' in take && take.tapes) || [];

/** 소리 하나를 악보에 얹는다. 게임과 파형 그리기, 크기 재기가 모두 이것을 쓴다. */
export function perform(desk: Desk, cue: Cue, take: Take | BedTake, at: number, power?: number): Voice {
  const voice = new Voice(desk, at, take.trim);
  if (cue.kind === 'shot') {
    (take as Take).play(voice, power ?? cue.power);
    return voice;
  }
  const set = (take as BedTake).build(voice);
  for (let t = 0; t < cue.seconds; t += 0.05) set(cue.rehearse(t), at + t);
  return voice;
}

/** 화면 밖에서 미리 돌려 본 소리. 왼쪽 귀의 파형이다. */
export async function render(cue: Cue, take: Take | BedTake, materials: Materials, seconds: number, seed = 1, power?: number): Promise<AudioBuffer> {
  const rate = materials.room.sampleRate;
  const ctx = new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
  perform(new Desk(ctx, materials, rng(seed)), cue, take, 0, power);
  return ctx.startRendering();
}

/** 싸움의 사건을 고른 소리로 바꾸어 낸다. */
export class Synth {
  readonly desk: Desk;
  /** 녹음을 다 읽으면 끝난다. 읽지 못한 소리가 있으면 false다. */
  readonly loaded: Promise<boolean>;
  private readonly loading: ReadonlyMap<string, Promise<boolean>>;
  private readonly beds = new Map<BedId, Running>();
  private levels: Record<BedId, number> = { jet: 0, charge: 0, wind: 1 };
  /** 지금 들어 보는 안. 고르기 전에도 싸움에 잠깐 얹어 본다. */
  private trial: Picks = {};
  private sample: Voice | null = null;
  /** 녹음 읽기가 모두 끝났나. 그 전에는 못 내는 안도 곧 낼 수 있을지 모른다. */
  private settled = false;

  constructor(
    readonly ctx: BaseAudioContext,
    private readonly picks: Picks,
  ) {
    this.desk = new Desk(ctx);
    this.loading = loadTapes(ctx, this.desk.materials.tapes);
    this.loaded = Promise.all(this.loading.values()).then((all) => all.every(Boolean));
    this.swap();
    // 이어지는 소리는 부를 때마다 고르지 않으므로, 고른 녹음을 읽는 대로 갈아 끼운다
    for (const take of Object.values(BEDS).flatMap((bed) => bed.takes)) if (tapesOf(take).length) void this.ready(take).then(() => this.swap());
    void this.loaded.then(() => {
      this.settled = true;
      this.swap();
    });
  }

  private get using(): Picks {
    return { ...this.picks, ...this.trial };
  }

  play(id: ShotId, power?: number): void {
    const cue: Shot = SHOTS[id];
    const want = takeOf(cue, this.using);
    // 고른 녹음을 읽지 못했으면 낼 수 있는 다른 안으로 대신한다
    const take = this.playable(want) ? want : cue.takes.find((t) => this.playable(t));
    if (take) perform(this.desk, cue, take, this.ctx.currentTime, power);
  }

  /** 지금 이 안을 낼 수 있나. 녹음을 쓰는 안은 읽은 뒤에야 난다. */
  playable(take: Take | BedTake): boolean {
    const tapes = tapesOf(take);
    return tapes.length === 0 || tapes.some((name) => this.desk.materials.tapes.has(name));
  }

  /** 이 안의 녹음을 다 읽을 때까지 기다린 뒤, 낼 수 있는지 알려 준다. */
  async ready(take: Take | BedTake): Promise<boolean> {
    await Promise.all(tapesOf(take).map((name) => this.loading.get(name)));
    return this.playable(take);
  }

  /** 이 컴퓨터에 파일이 아예 없는 안인가. 다시 읽어도 나지 않는다. */
  absent(take: Take | BedTake): boolean {
    return tapesOf(take).some((name) => !this.loading.has(name));
  }

  /** 이 자리에서 게임이 실제로 내는 안. 고른 녹음을 읽지 못했으면 대신 나는 안이다. */
  async standing(cue: Cue): Promise<Take | BedTake | undefined> {
    const want = takeOf(cue, this.picks);
    if (await this.ready(want)) return want;
    await this.loaded;
    return cue.takes.find((t) => this.playable(t));
  }

  /** 분사와 모으기의 세기(0~1)를 매 프레임 알린다. */
  drive(jet: number, charge: number): void {
    this.levels = { ...this.levels, jet, charge };
    for (const id of ['jet', 'charge'] as const) this.beds.get(id)?.set(this.levels[id], this.ctx.currentTime);
  }

  /** 소리 하나를 고르거나 되돌린 뒤에 부른다. 들어 보던 안이 고른 것을 가리지 않게 거둔다. */
  chosen(id: CueId): void {
    if (id in this.trial) this.trial = {};
    this.swap();
  }

  /** 이어지는 소리 가운데 안이 바뀐 것만 갈아 끼운다. */
  private swap(): void {
    for (const bed of Object.values(BEDS)) {
      const want = takeOf(bed, this.using);
      const old = this.beds.get(bed.id);
      // 고른 녹음을 아직 읽는 중이면 울리던 것을 그대로 둔다. 먼저 읽힌 다른 안을 거치면 소리가 겹친다
      const spare = (!this.settled && old?.take) || bed.takes.find((t) => this.playable(t));
      const take = this.playable(want) ? want : spare ?? want;
      if (old?.take === take) continue;
      old?.voice.fade(0.3);
      const voice = new Voice(this.desk, this.ctx.currentTime, take.trim);
      const set = take.build(voice);
      set(this.levels[bed.id], this.ctx.currentTime);
      this.beds.set(bed.id, { take, voice, set });
    }
  }

  /** 안 하나를 들려준다. 앞서 들려주던 것은 끊어서 겹치지 않게 한다. */
  audition(cue: Cue, take: Take | BedTake): void {
    this.trial = { [cue.id]: take.id } as Record<CueId, string>;
    this.swap();
    this.sample?.fade(0.06);
    // 늘 깔려 있는 소리는 갈아 끼우기만 해도 들린다
    this.sample = cue.id === 'wind' ? null : perform(this.desk, cue, take, this.ctx.currentTime + 0.02);
  }

  /** 들어 보기를 그만두고 고른 소리로 돌아간다. */
  settle(): void {
    this.trial = {};
    this.sample?.fade(0.1);
    this.sample = null;
    this.swap();
  }

  mute(on: boolean): void {
    this.desk.mute(on);
  }
}
