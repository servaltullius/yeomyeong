import { BEDS, type BedId, type BedTake, type Lever } from './beds';
import { cueOf, CUES, takeOf, type Cue, type CueId, type Picks } from './catalog';
import { SHOTS, type Shot, type ShotId, type Take } from './cues';
import { Desk, Voice, type Spot } from './desk';
import type { Materials } from './materials';
import { prefetchSongs, Score } from './score';
import { fetchTapes, has, Shelf } from './tapes';
import { rng } from '../core/math';

interface Running {
  take: BedTake;
  voice: Voice;
  set: Lever;
}

/** 이 안에 잇달아 난 것은 한 번에 난 것으로 친다(초). */
const TOGETHER = 0.09;
/** 앞선 타격의 꼬리가 물러나는 몫. 늘 깔리던 소리가 비켜서는 폭에 곱한다. */
const TAIL = 1.2;
/** 타격의 꼬리가 가장 오래 남는 시간(초). */
const LINGER = 2.5;

const tapesOf = (take: Take | BedTake): readonly string[] => ('tapes' in take && take.tapes) || [];

/** 이 자리에서 낼 안의 차례. 고른 안이 먼저이고, 이 컴퓨터에 파일이 없는 안은 뺀다. */
function order(cue: Cue, picks: Picks): readonly (Take | BedTake)[] {
  const want = takeOf(cue, picks);
  return [want, ...cue.takes.filter((t) => t !== want)].filter((t) => tapesOf(t).length === 0 || tapesOf(t).some(has));
}

/** 고른 소리의 녹음과 음악을 미리 받아 둔다. 소리 장치를 켜기 전에 불러 두면 첫 소리부터 나온다. 음악은 크므로 소리를 다 받은 뒤에 받는다. */
export async function prefetch(picks: Picks): Promise<void> {
  await fetchTapes(CUES.flatMap((cue) => tapesOf(order(cue, picks)[0]!)));
  await prefetchSongs();
}

/** 소리 하나를 악보에 얹는다. 게임과 파형 그리기, 크기 재기가 모두 이것을 쓴다. */
export function perform(desk: Desk, cue: Cue, take: Take | BedTake, at: number, power?: number, spot?: Spot): Voice {
  if (cue.kind === 'shot') {
    const force = power ?? cue.power;
    const voice = new Voice(desk, at, take.trim, typeof cue.lane === 'function' ? cue.lane(force) : cue.lane, spot);
    (take as Take).play(voice, force);
    return voice;
  }
  const voice = new Voice(desk, at, take.trim, cue.lane, spot, cue.roams);
  const set = (take as BedTake).build(voice);
  for (let t = 0; t < cue.seconds; t += 0.05) set(cue.rehearse(t), at + t);
  set(0, at + cue.seconds);
  return voice;
}

/** 화면 밖에서 미리 돌려 본 소리. 왼쪽 귀의 파형이다. 천장에 눌리지 않은 제 크기를 재야 하므로 게임처럼 키우지 않는다. */
export async function render(cue: Cue, take: Take | BedTake, materials: Materials, seconds: number, seed = 1, power?: number): Promise<AudioBuffer> {
  const rate = materials.room.sampleRate;
  const ctx = new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
  perform(new Desk(ctx, materials, rng(seed), 1), cue, take, 0, power);
  return ctx.startRendering();
}

/** 싸움의 사건을 고른 소리로 바꾸어 낸다. */
export class Synth {
  readonly desk: Desk;
  readonly score: Score;
  /** 고른 소리의 녹음을 다 읽으면 끝난다. 읽지 못한 소리가 있으면 false다. */
  readonly loaded: Promise<boolean>;
  private readonly shelf: Shelf;
  private readonly beds = new Map<BedId, Running>();
  private levels: Record<BedId, number> = { jet: 0, charge: 0, wind: 1, hum: 0, bore: 0, moan: 0, whir: 0 };
  /** 옮겨 다니는 소리가 지금 나는 자리. */
  private readonly seats = new Map<BedId, Spot>();
  /** 이어지는 소리가 끊긴 채 기다리는 때. 지나면 처음부터 다시 돈다. */
  private readonly gaps = new Map<BedId, number>();
  /** 지금 들어 보는 안. 고르기 전에도 싸움에 잠깐 얹어 본다. */
  private trial: Picks = {};
  private sample: Voice | null = null;
  /** 녹음을 읽고 있는 자리. 읽는 중에는 못 내는 안도 곧 낼 수 있을지 모른다. */
  private readonly pending = new Map<CueId, symbol>();
  /** 앞날에 걸어 둔 소리와 그것이 날 때. */
  private ahead: { readonly at: number; readonly voice: Voice }[] = [];
  /** 꼬리가 남아 있을 수 있는 타격과 그것이 난 때. */
  private tails: { readonly at: number; readonly voice: Voice }[] = [];
  /** 장치가 켜지기를 기다리는 소리. 하나씩만 걸어, 켜지는 순간 한꺼번에 터지지 않게 한다. */
  private readonly stalled = new Set<ShotId>();

  constructor(
    readonly ctx: BaseAudioContext,
    private readonly picks: Picks,
  ) {
    this.desk = new Desk(ctx);
    this.score = new Score(this.desk);
    this.shelf = new Shelf(ctx, this.desk.materials.tapes);
    this.loaded = Promise.all(CUES.map((cue) => this.fill(cue))).then((all) => all.every(Boolean));
    this.swap();
  }

  /** 자리 하나에서 낼 안을 읽는다. 읽지 못하면 다음 안을 읽는다. 부른 녹음을 빠짐없이 읽었는지 알려 준다. */
  private async fill(cue: Cue): Promise<boolean> {
    const mine = Symbol();
    this.pending.set(cue.id, mine);
    let whole = true;
    for (const take of order(cue, this.picks)) {
      const all = await Promise.all(tapesOf(take).filter(has).map((name) => this.shelf.read(name)));
      whole &&= all.every(Boolean);
      if (this.playable(take)) break;
    }
    if (this.pending.get(cue.id) === mine) this.pending.delete(cue.id);
    // 이어지는 소리는 부를 때마다 고르지 않으므로, 읽는 대로 갈아 끼운다
    if (cue.kind === 'bed') this.swap();
    return whole;
  }

  private get using(): Picks {
    return { ...this.picks, ...this.trial };
  }

  /** 소리 하나를 낸다. spot은 난 자리이고, 적지 않으면 내 몸에서 난 것이다. after초 뒤에 나게 미리 걸어 둘 수 있다. */
  play(id: ShotId, power = SHOTS[id].power, spot?: Spot, after = 0): void {
    const cue: Shot = SHOTS[id];
    const want = takeOf(cue, this.using);
    // 고른 녹음을 읽지 못했으면 낼 수 있는 다른 안으로 대신한다
    const take = this.playable(want) ? want : cue.takes.find((t) => this.playable(t));
    if (!take) return;
    if (this.ctx.state !== 'suspended') this.stalled.clear();
    else if (this.stalled.has(id)) return;
    else this.stalled.add(id);
    const at = this.ctx.currentTime + after;
    const near = Math.max(spot?.near ?? 1, cue.carry ?? 0);
    this.tails = this.tails.filter((t) => t.at > at - LINGER);
    // 멀리서 난 것까지 비켜 주면 바닥이 까닭 없이 꺼진다
    const [depth, seconds] = cue.stir?.(power) ?? [0, 0];
    if (depth * near > 1) {
      this.desk.yield(depth * near, at, seconds);
      // 함께 터진 것은 한 덩어리로 두고, 먼저 난 것의 꼬리만 밟는다
      for (const t of this.tails) if (t.at < at - TOGETHER) t.voice.cede(depth * near * TAIL, at);
    }
    if (cue.hush) {
      const [far, tone, long] = cue.hush;
      this.desk.hush(far, tone, at, long);
    }
    const voice = perform(this.desk, cue, take, at, power, spot && { ...spot, near });
    if (cue.brief?.(power)) this.tails.push({ at, voice });
    if (after > 0) this.ahead = [...this.ahead.filter((a) => a.at > this.ctx.currentTime), { at, voice }];
  }

  /** 걸어 두고 아직 나지 않은 소리를 거둔다. 화면이 바뀐 뒤에 지난 싸움의 소리가 나지 않게 한다. */
  recall(): void {
    for (const { at, voice } of this.ahead) if (at > this.ctx.currentTime) voice.fade(0);
    this.ahead = [];
  }

  /** after초 뒤 seconds초 동안 아무 소리도 나지 않는다. */
  still(after: number, seconds: number): void {
    this.desk.still(this.ctx.currentTime + after, seconds);
  }

  /** 정적을 곧바로 깬다. */
  breathe(): void {
    this.desk.breathe(this.ctx.currentTime);
  }

  /** 지금 이 안을 낼 수 있나. 녹음을 쓰는 안은 읽은 뒤에야 난다. */
  playable(take: Take | BedTake): boolean {
    const tapes = tapesOf(take);
    return tapes.length === 0 || tapes.some((name) => this.desk.materials.tapes.has(name));
  }

  /** 이 안의 녹음을 다 읽을 때까지 기다린 뒤, 낼 수 있는지 알려 준다. */
  async ready(take: Take | BedTake): Promise<boolean> {
    await Promise.all(tapesOf(take).map((name) => this.shelf.read(name)));
    return this.playable(take);
  }

  /** 이 컴퓨터에 파일이 아예 없는 안인가. 다시 읽어도 나지 않는다. */
  absent(take: Take | BedTake): boolean {
    return tapesOf(take).some((name) => !has(name));
  }

  /** 이 자리에서 게임이 실제로 내는 안. 고른 녹음을 읽지 못했으면 대신 나는 안이다. */
  async standing(cue: Cue): Promise<Take | BedTake | undefined> {
    await this.fill(cue);
    return order(cue, this.picks).find((t) => this.playable(t));
  }

  /** 이어지는 소리들의 세기(0~1)를 매 프레임 알린다. 적지 않은 것은 그대로 둔다. */
  drive(levels: Partial<Record<BedId, number>>): void {
    this.levels = { ...this.levels, ...levels };
    const now = this.ctx.currentTime;
    for (const id of Object.keys(levels) as BedId[]) {
      if (now < (this.gaps.get(id) ?? 0)) continue;
      this.gaps.delete(id);
      this.beds.get(id)?.set(this.levels[id], now);
    }
  }

  /** 남의 몸에서 이어지는 소리가 지금 어디서 나는지 알린다. */
  place(id: BedId, spot: Spot): void {
    this.seats.set(id, spot);
    this.beds.get(id)?.voice.move(spot, this.ctx.currentTime);
  }

  /** 이어지는 소리를 끊었다가 seconds초 뒤에 처음부터 다시 돌린다. */
  skip(id: BedId, seconds: number): void {
    const now = this.ctx.currentTime;
    this.gaps.set(id, now + seconds);
    this.beds.get(id)?.set(0, now);
  }

  /** 소리 하나를 고르거나 되돌린 뒤에 부른다. 들어 보던 안이 고른 것을 가리지 않게 거둔다. */
  chosen(id: CueId): void {
    if (id in this.trial) this.trial = {};
    void this.fill(cueOf(id));
    this.swap();
  }

  /** 이어지는 소리 가운데 안이 바뀐 것만 갈아 끼운다. */
  private swap(): void {
    for (const bed of Object.values(BEDS)) {
      const want = takeOf(bed, this.using);
      const old = this.beds.get(bed.id);
      // 고른 녹음을 아직 읽는 중이면 울리던 것을 그대로 둔다. 먼저 읽힌 다른 안을 거치면 소리가 겹친다
      const spare = (this.pending.has(bed.id) && old?.take) || bed.takes.find((t) => this.playable(t));
      const take = this.playable(want) ? want : spare ?? want;
      if (old?.take === take) continue;
      old?.voice.fade(0.3);
      const voice = new Voice(this.desk, this.ctx.currentTime, take.trim, bed.lane, this.seats.get(bed.id), bed.roams);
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

  /** 싸움의 소리만 끈다. */
  mute(on: boolean): void {
    this.desk.mute(on);
  }

  /** 소리 전체와 음악의 크기. all이 0이면 아무 소리도 나지 않는다. */
  volume(all: number, music: number): void {
    this.desk.volume(all);
    this.score.volume(music);
  }
}
