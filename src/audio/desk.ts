import { makeMaterials, type MaterialName, type Materials } from './materials';

/** 여기까지는 그대로 내보내고, 넘치면 PEAK에 닿기 전에 눌린다. */
const KNEE = 0.62;
const PEAK = 0.92;
const LOUD = 0.9;
/** 자리마다 맞춘 크기를 그대로 두고 게임 전체를 키우는 폭(5dB). 6dB부터는 큰 타격이 천장에 눌려 갈리는 몫이 부쩍 는다. */
const LIFT = 10 ** (5 / 20);
/** 되울림으로 돌아오는 몫. */
const ROOM = 0.3;
/** 들리지 않는 크기. 지수로 잦아드는 값은 0이 될 수 없다. */
const SILENCE = 0.0001;
/** 이어 트는 녹음의 크기가 새 값을 따라가는 빠르기(초). */
const REEL_EASE = 0.04;

const shape = (n: number, f: (x: number) => number): Float32Array<ArrayBuffer> => Float32Array.from({ length: n }, (_, i) => f((i / (n - 1)) * 2 - 1));
const DIRT = shape(1024, (x) => Math.tanh(x * 2.6));
const CEILING = shape(2049, (x) => {
  const v = x * 2;
  const over = Math.abs(v) - KNEE;
  return over <= 0 ? v : Math.sign(v) * (KNEE + (PEAK - KNEE) * Math.tanh(over / (PEAK - KNEE)));
});

/**
 * 소리가 지나는 길. clear는 간파로 세상이 멀어져도 또렷이 남고, world는 함께 멀어진다.
 * floor는 늘 깔려 있는 걸음과 분사와 바람이라 큰 것이 울릴 때 비켜선다. crowd는 잇달아 쏟아지는 포성이라 함께 비켜서되 조금 덜 물러난다.
 * panel은 화면의 계기라 싸움을 멈춰도 난다.
 */
export type Lane = 'clear' | 'world' | 'crowd' | 'floor' | 'panel';

/** 소리가 난 자리. near는 가까운 정도(0~1), pan은 왼쪽 -1에서 오른쪽 1이다. */
export interface Spot {
  near: number;
  pan: number;
}
const HERE: Spot = { near: 1, pan: 0 };

const PASS = { low: 'lowpass', high: 'highpass', band: 'bandpass' } as const;

/** 다 열린 거름의 주파수. 이보다 높은 소리는 어차피 들리지 않는다. */
const OPEN = 20000;
/** 큰 것이 울릴 때, 떼로 나는 포성과 음악이 바닥의 소리에 견주어 비켜서는 몫. */
const CROWD = 0.8;
const MUSIC = 0.6;
/** 비켜서는 데 걸리는 빠르기(초). 때리는 첫 순간보다 늦으면 비켜 준 뜻이 없다. */
const YIELD = 0.006;
/** 정적이 깨지는 빠르기(초). 뒤이은 타격의 첫 순간을 깎지 않는다. */
const SNAP = 0.0005;

/** 잠깐 눌렀다가 되돌리는 손잡이. 겹쳐 누르면 더 깊은 쪽이 더 오래 간다. */
class Dip {
  private until = 0;
  private low = Infinity;

  constructor(
    private readonly param: AudioParam,
    private readonly rest: number,
  ) {
    param.value = rest;
  }

  press(low: number, at: number, seconds: number, back: number): void {
    const held = at < this.until;
    this.low = held ? Math.min(low, this.low) : low;
    this.until = Math.max(at + seconds, held ? this.until : 0);
    this.param.cancelScheduledValues(at);
    this.param.setTargetAtTime(this.low, at, YIELD);
    this.param.setTargetAtTime(this.rest, this.until, back);
  }

  /** 누르던 것을 곧바로 놓는다. */
  free(at: number): void {
    if (at >= this.until) return;
    this.until = at;
    this.param.cancelScheduledValues(at);
    this.param.setTargetAtTime(this.rest, at, SNAP);
  }
}

/** 길 하나. 그대로 가는 입구와 되울림으로 가는 입구가 함께 눌린다. */
interface Way {
  dry: GainNode;
  wet: GainNode;
}

/** 모든 소리가 모이는 자리. 되울림과 크기 제한을 맡는다. */
export class Desk {
  private readonly out: GainNode;
  private readonly ways: Readonly<Record<Lane, Way>>;
  /** 세상을 어둡게 하는 거름과, 세상과 바닥과 포성의 크기를 누르는 손잡이들. */
  private readonly veil: Dip;
  private readonly far: readonly Dip[];
  private readonly low: readonly Dip[];
  private readonly mob: readonly Dip[];
  /** 음악이 들어가는 입구. 싸움을 멈춰도 울려야 하므로 따로 나가되, 싸움의 소리가 비켜서고 멀어지고 끊길 때 함께 그렇게 한다. */
  readonly score: BiquadFilterNode;
  private readonly tune: Readonly<Record<'tone' | 'yield' | 'far' | 'air', Dip>>;
  /** 싸움의 소리를 통째로 끊는 손잡이. */
  private readonly air: Dip;
  /** 천장까지 지난 소리 전체의 크기. */
  private readonly master: GainNode;
  /** 녹음마다 방금 튼 변형. */
  private readonly last = new Map<string, number>();

  constructor(
    readonly ctx: BaseAudioContext,
    readonly materials: Materials = makeMaterials(ctx.sampleRate),
    readonly random: () => number = Math.random,
    lift = LIFT,
  ) {
    const gain = (value: number, ...to: AudioNode[]): GainNode => {
      const g = ctx.createGain();
      g.gain.value = value;
      for (const node of to) g.connect(node);
      return g;
    };
    // 압축기는 쓰지 않는다. 때리는 첫 순간을 눌러, 가장 센 때가 5ms에서 60ms 뒤로 밀린다(__dev.ear로 쟀다).
    // 넘친 만큼만 둥글게 눌러 스피커에서 찢어지지 않게 한다
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = CEILING;
    // 촘촘히 셈하지 않으면, 누를 때 생긴 높은 소리가 접혀 돌아와 지직거린다
    ceiling.oversample = '4x';
    this.master = gain(1, ctx.destination);
    ceiling.connect(this.master);
    const half = gain(0.5 * lift, ceiling);
    this.out = gain(LOUD, half);

    const room = ctx.createConvolver();
    room.buffer = this.materials.room;
    // 정적은 남은 울림까지 끊어야 정적이다
    const air = gain(1, this.out);
    this.air = new Dip(air.gain, 1);
    room.connect(air);
    const clear: Way = { dry: gain(1, air), wet: gain(ROOM, room) };
    // 세상은 거름을 거쳐 나간다. 간파하면 문이 닫히듯 어둡고 작아진다
    const veil = ctx.createBiquadFilter();
    veil.type = PASS.low;
    veil.Q.value = 0.5;
    veil.connect(clear.dry);
    const world: Way = { dry: gain(1, veil), wet: gain(1, clear.wet) };
    const floor: Way = { dry: gain(1, world.dry), wet: gain(1, world.wet) };
    const crowd: Way = { dry: gain(1, world.dry), wet: gain(1, world.wet) };
    // 화면의 계기는 싸움을 멈춰도 나야 하므로 따로 나간다. 손에 잡히는 물건이라 되울림이 없다
    const panel: Way = { dry: gain(LOUD, half), wet: gain(0) };
    this.ways = { clear, world, crowd, floor, panel };
    const stops = { air: gain(1, panel.dry), far: gain(1), yield: gain(1) };
    this.score = ctx.createBiquadFilter();
    this.score.type = PASS.low;
    this.score.Q.value = 0.5;
    this.score.connect(stops.yield).connect(stops.far).connect(stops.air);
    this.tune = { tone: new Dip(this.score.frequency, OPEN), yield: new Dip(stops.yield.gain, 1), far: new Dip(stops.far.gain, 1), air: new Dip(stops.air.gain, 1) };
    this.veil = new Dip(veil.frequency, OPEN);
    this.far = [world.dry, world.wet].map((g) => new Dip(g.gain, 1));
    this.low = [floor.dry, floor.wet].map((g) => new Dip(g.gain, 1));
    this.mob = [crowd.dry, crowd.wet].map((g) => new Dip(g.gain, 1));
  }

  way(lane: Lane): Way {
    return this.ways[lane];
  }

  /** 큰 것이 울리는 동안 늘 깔리던 소리와 떼로 나던 포성이 depth(dB)만큼 비켜선다. 음악은 그보다 덜 비켜서고 천천히 돌아온다. */
  yield(depth: number, at: number, seconds: number): void {
    for (const g of this.low) g.press(10 ** (-depth / 20), at, seconds, 0.09);
    for (const g of this.mob) g.press(10 ** ((-depth * CROWD) / 20), at, seconds, 0.09);
    this.tune.yield.press(10 ** ((-depth * MUSIC) / 20), at, seconds, 0.2);
  }

  /** 세상을 멀리 둔다. 또렷한 길의 소리만 가까이 남는다. */
  hush(depth: number, tone: number, at: number, seconds: number): void {
    for (const g of this.far) g.press(10 ** (-depth / 20), at, seconds, 0.05);
    this.veil.press(tone, at, seconds, 0.05);
    this.tune.far.press(10 ** (-depth / 20), at, seconds, 0.05);
    this.tune.tone.press(tone, at, seconds, 0.05);
  }

  /** at부터 잠깐 아무 소리도 나지 않는다. 가장 큰 타격이 터지기 바로 앞에 둔다. */
  still(at: number, seconds: number): void {
    for (const g of [this.air, this.tune.air]) g.press(0, at, seconds, YIELD);
  }

  /** 정적을 깬다. */
  breathe(at: number): void {
    for (const g of [this.air, this.tune.air]) g.free(at);
  }

  /** 녹음의 변형 하나를 뽑는다. 같은 것이 잇달아 나오면 기계처럼 들리므로 방금 튼 것은 피한다. */
  draw(name: string): AudioBuffer | undefined {
    const takes = this.materials.tapes.get(name);
    if (!takes) return undefined;
    const last = this.last.get(name);
    let i = Math.floor(this.random() * (last === undefined ? takes.length : Math.max(takes.length - 1, 1)));
    if (last !== undefined && i >= last && takes.length > 1) i++;
    this.last.set(name, i);
    return takes[i];
  }

  /** 싸움의 소리를 끈다. 화면의 계기와 음악은 그대로 난다. */
  mute(on: boolean): void {
    this.out.gain.setTargetAtTime(on ? 0 : LOUD, this.ctx.currentTime, 0.05);
  }

  /** 모든 소리의 크기(0~1). */
  volume(to: number): void {
    this.master.gain.setTargetAtTime(to, this.ctx.currentTime, 0.05);
  }
}

interface Route {
  /** 찌그러뜨리는 길로 보낸다. 큰 타격에 살을 붙인다. */
  dirt?: boolean;
  /** 되울림으로 보내는 양. */
  wet?: number;
}

export interface Hiss extends Route {
  of?: 'white' | 'brown';
  pass: 'low' | 'high' | 'band';
  /** 거르는 주파수가 지나는 자리들. 같은 간격으로 옮겨 간다. */
  sweep: readonly number[];
  q?: number;
  attack?: number;
  decay: number;
  peak: number;
}

export interface Strike extends Route {
  /** 되감는 빠르기. 낮을수록 크고 무거운 쇠가 된다. */
  rate: number;
  /** 소리가 나는 동안 이 빠르기로 옮겨 간다. */
  rateTo?: number;
  attack?: number;
  /** 적으면 재료가 스스로 잦아들 때까지 둔다. 되풀이하는 재료에는 꼭 적는다. */
  decay?: number;
  peak: number;
  /** 녹음마다 따로 곱하는 크기. 적지 않은 것은 1이다. */
  levels?: Readonly<Record<string, number>>;
  pass?: 'low' | 'high' | 'band';
  sweep?: readonly number[];
  q?: number;
  /** 틀 때마다 빠르기를 흔드는 폭. 적지 않으면 0.04다. 0이면 늘 같다. */
  loose?: number;
}

export interface Tone extends Route {
  wave?: OscillatorType;
  /** 음높이가 지나는 자리들. */
  pitch: readonly number[];
  /** 마지막 음높이에 닿는 시간. 적지 않으면 소리가 끝날 때. */
  over?: number;
  attack?: number;
  decay: number;
  peak: number;
  /** 저음만 남기는 거름. 지나는 자리들. */
  dull?: readonly number[];
  /** 떨림: 초당 횟수와 깊이(0~1). */
  shiver?: readonly [number, number];
}

/** 난 자리가 옮겨 가는 것을 따라가는 빠르기(초). 카메라가 홱 돌아도 튀지 않는다. */
const ROAM = 0.06;

/** 난 자리에 맞춘 손잡이의 값. 먼 소리는 날이 먼저 닳고 몸통만 온다. 되울림은 거리에 덜 주어 멀수록 울림에 묻힌다. */
function seat(level: number, { near, pan }: Spot): { dry: number; send: number; tone: number; pan: number; side: number } {
  const side = Math.abs(Math.sin((pan * Math.PI) / 2));
  return { dry: (level * near) / Math.sqrt(1 + side), send: level * Math.sqrt(near), tone: Math.min(800 * 25 ** near, OPEN), pan, side };
}

/** 소리 하나. 겹겹이 쌓은 조각을 한 덩어리로 다루어, 크기를 맞추거나 중간에 끊을 수 있다. */
export class Voice {
  /** 그대로 나가는 입구와 찌그러지는 입구. */
  readonly dry: GainNode;
  readonly dirt: GainNode;
  private readonly send: GainNode;
  private readonly sources = new Set<AudioScheduledSourceNode>();
  /** 난 자리를 매기는 거름과 방향. 옮겨 다니는 소리에는 늘 달려 있다. */
  private readonly air: BiquadFilterNode | null;
  private readonly turn: StereoPannerNode | null;
  /** 물러나기 전의 크기와, 지금까지 가장 깊이 물러난 폭(dB). */
  private readonly full: readonly (readonly [GainNode, number])[];
  private ceded = 0;

  constructor(
    private readonly desk: Desk,
    readonly at: number,
    private readonly level = 1,
    lane: Lane = 'world',
    spot: Spot = HERE,
    /** 울리는 동안 난 자리가 옮겨 가나. */
    roams = false,
  ) {
    const { ctx } = desk;
    const way = desk.way(lane);
    this.dry = ctx.createGain();
    // 한 귀짜리 녹음도 두 귀로 펴 두어야, 가운데에서 났을 때 방향을 매기지 않은 소리와 크기가 같다
    this.dry.channelCount = 2;
    this.dry.channelCountMode = 'explicit';
    const { dry, send, tone, pan, side } = seat(level, spot);
    this.dry.gain.value = dry;
    this.air = roams || spot.near < 0.95 ? this.filter('low', tone, 0.5) : null;
    this.turn = roams || side > 0.05 ? ctx.createStereoPanner() : null;
    if (this.turn) this.turn.pan.value = pan;
    let tail: AudioNode = this.dry;
    for (const node of [this.air, this.turn]) {
      if (!node) continue;
      tail.connect(node);
      tail = node;
    }
    tail.connect(way.dry);
    this.send = ctx.createGain();
    this.send.gain.value = send;
    this.send.connect(way.wet);
    this.full = [this.dry, this.send].map((g) => [g, g.gain.value]);
    this.dirt = ctx.createGain();
    const crush = ctx.createWaveShaper();
    crush.curve = DIRT;
    crush.oversample = '2x';
    this.dirt.connect(crush);
    crush.connect(this.dry);
  }

  get ctx(): BaseAudioContext {
    return this.desk.ctx;
  }

  random(): number {
    return this.desk.random();
  }

  /** 뒤이어 난 큰 소리에 자리를 내준다. 이미 잦아드는 꼬리라 되돌리지 않고, 겹쳐 부르면 더 깊은 쪽만 따른다. */
  cede(depth: number, at: number): void {
    if (depth <= this.ceded) return;
    this.ceded = depth;
    for (const [g, full] of this.full) g.gain.setTargetAtTime(full * 10 ** (-depth / 20), at, 0.02);
  }

  /** 난 자리를 옮긴다. roams로 만든 소리에만 쓴다. */
  move(spot: Spot, at: number): void {
    const { dry, send, tone, pan } = seat(this.level, spot);
    for (const [param, to] of [[this.dry.gain, dry], [this.send.gain, send], [this.air?.frequency, tone], [this.turn?.pan, pan]] as const) param?.setTargetAtTime(to, at, ROAM);
  }

  /** 부드럽게 끊는다. */
  fade(seconds: number): void {
    const now = this.ctx.currentTime;
    this.ceded = Infinity;
    for (const [g] of this.full) g.gain.setTargetAtTime(0, now, seconds / 4);
    for (const s of this.sources) s.stop(now + seconds * 2);
  }

  private keep<T extends AudioScheduledSourceNode>(s: T): T {
    this.sources.add(s);
    s.onended = () => this.sources.delete(s);
    return s;
  }

  /** 커졌다가 잦아드는 문. */
  private gate(at: number, peak: number, attack: number, decay: number, { dirt = false, wet = 0.5 }: Route): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(SILENCE, at);
    g.gain.linearRampToValueAtTime(Math.max(peak, SILENCE), at + attack);
    g.gain.exponentialRampToValueAtTime(SILENCE, at + attack + decay);
    this.lead(g, { dirt, wet });
    return g;
  }

  private lead(from: AudioNode, { dirt = false, wet = 0.5 }: Route): void {
    from.connect(dirt ? this.dirt : this.dry);
    if (wet <= 0) return;
    const send = this.ctx.createGain();
    send.gain.value = wet;
    from.connect(send);
    send.connect(this.send);
  }

  private glide(param: AudioParam, points: readonly number[], at: number, over: number): void {
    param.setValueAtTime(points[0]!, at);
    for (let i = 1; i < points.length; i++) param.exponentialRampToValueAtTime(points[i]!, at + (over * i) / (points.length - 1));
  }

  filter(pass: 'low' | 'high' | 'band', f: number, q = 0.7): BiquadFilterNode {
    const n = this.ctx.createBiquadFilter();
    n.type = PASS[pass];
    n.frequency.value = f;
    n.Q.value = q;
    return n;
  }

  /** 뚝 떨어지는 낮은 음. 배로 느끼는 무게. */
  drop(t: number, from: number, to: number, fall: number, decay: number, peak: number, route: Route = {}): void {
    this.tone(t, { pitch: [from, to], over: fall, attack: 0.003, decay, peak, wet: 0.25, ...route });
  }

  /** 거른 잡음. 바람, 폭발의 살, 닿는 찰나의 딱 소리. */
  hiss(t: number, o: Hiss): void {
    const at = this.at + t;
    const attack = o.attack ?? 0.002;
    const end = at + attack + o.decay;
    const n = this.keep(this.ctx.createBufferSource());
    n.buffer = this.desk.materials.sounds[o.of ?? 'white'];
    n.loop = true;
    const f = this.filter(o.pass, o.sweep[0]!, o.q);
    this.glide(f.frequency, o.sweep, at, end - at);
    n.connect(f);
    f.connect(this.gate(at, o.peak, attack, o.decay, o));
    n.start(at, this.random() * 1.5);
    n.stop(end + 0.05);
  }

  /** 미리 만든 재료를 때리거나 긁는다. */
  strike(t: number, what: MaterialName, o: Strike): void {
    this.spin(t, this.desk.materials.sounds[what], o, what === 'scrape');
  }

  /** 녹음으로 만든 소리를 튼다. names 가운데 읽어 둔 첫 번째를 쓰고, 하나도 없으면 아무 소리도 내지 않는다. */
  tape(t: number, names: readonly string[], o: Strike): void {
    const name = names.find((n) => this.desk.materials.tapes.has(n));
    const buffer = name === undefined ? undefined : this.desk.draw(name);
    if (buffer) this.spin(t, buffer, { ...o, peak: o.peak * (o.levels?.[name!] ?? 1) }, false);
  }

  private spin(t: number, buffer: AudioBuffer, o: Strike, loop: boolean): void {
    const at = this.at + t;
    const n = this.keep(this.ctx.createBufferSource());
    n.buffer = buffer;
    const { loose = 0.04 } = o;
    const rate = o.rate * (1 - loose + this.random() * loose * 2);
    n.playbackRate.setValueAtTime(rate, at);
    const attack = o.attack ?? 0.001;
    let tail: AudioNode = n;
    if (o.pass) {
      const f = this.filter(o.pass, o.sweep?.[0] ?? 1000, o.q);
      if (o.sweep) this.glide(f.frequency, o.sweep, at, attack + (o.decay ?? 1));
      n.connect(f);
      tail = f;
    }
    const route = { dirt: o.dirt ?? false, wet: o.wet ?? 0.6 };
    if (o.decay === undefined) {
      const g = this.ctx.createGain();
      g.gain.value = o.peak;
      tail.connect(g);
      this.lead(g, route);
      n.start(at);
      return;
    }
    const end = at + attack + o.decay;
    if (o.rateTo !== undefined) n.playbackRate.exponentialRampToValueAtTime((o.rateTo * rate) / o.rate, end);
    n.loop = loop;
    tail.connect(this.gate(at, o.peak, attack, o.decay, route));
    n.start(at, n.loop ? this.random() : 0);
    n.stop(end + 0.05);
  }

  /** 음높이가 있는 소리. 경적, 종, 모터, 전기의 울음. */
  tone(t: number, o: Tone): void {
    const { ctx } = this;
    const at = this.at + t;
    const attack = o.attack ?? 0.004;
    const end = at + attack + o.decay;
    const over = o.over ?? end - at;
    const osc = this.keep(ctx.createOscillator());
    osc.type = o.wave ?? 'sine';
    this.glide(osc.frequency, o.pitch, at, over);
    let tail: AudioNode = osc;
    if (o.dull) {
      const f = this.filter('low', o.dull[0]!, 0.8);
      this.glide(f.frequency, o.dull, at, end - at);
      tail.connect(f);
      tail = f;
    }
    if (o.shiver) {
      const [speed, depth] = o.shiver;
      const g = ctx.createGain();
      g.gain.value = 1 - depth / 2;
      const lfo = this.keep(ctx.createOscillator());
      lfo.frequency.value = speed;
      const amount = ctx.createGain();
      amount.gain.value = depth / 2;
      lfo.connect(amount);
      amount.connect(g.gain);
      lfo.start(at);
      lfo.stop(end + 0.05);
      tail.connect(g);
      tail = g;
    }
    tail.connect(this.gate(at, o.peak, attack, o.decay, o));
    osc.start(at);
    osc.stop(end + 0.05);
  }

  /** 관절을 굽혀 버티는 유압 모터. */
  servo(t: number, peak: number, from = 210, to = 92, seconds = 0.26): void {
    const at = this.at + t;
    const o = this.keep(this.ctx.createOscillator());
    o.type = 'sawtooth';
    this.glide(o.frequency, [from, to], at, seconds);
    const f = this.filter('band', 780, 1.6);
    o.connect(f);
    f.connect(this.gate(at, peak, 0.03, seconds, { wet: 0.4 }));
    o.start(at);
    o.stop(at + seconds + 0.08);
  }

  /** 녹음을 skip초부터 틀고, 끝나면 from초로 돌아가 멈출 때까지 되풀이한다. 읽지 못한 녹음이면 아무것도 돌려주지 않는다. */
  reel(name: string, from: number, at: number, skip = 0): { level(to: number, at: number): void; stop(at: number): void } | undefined {
    const buffer = this.desk.draw(name);
    if (!buffer) return undefined;
    const n = this.keep(this.ctx.createBufferSource());
    n.buffer = buffer;
    n.loop = true;
    n.loopStart = from;
    n.loopEnd = buffer.duration;
    const g = this.knob();
    n.connect(g);
    n.start(at, skip);
    return {
      level: (to, when) => { g.gain.setTargetAtTime(to, when, REEL_EASE); },
      stop: (when) => n.stop(when + REEL_EASE * 8),
    };
  }

  /** 끊기지 않는 재료. 계속 울리는 소리에 쓴다. */
  loop(what: MaterialName, rate = 1): AudioBufferSourceNode {
    const n = this.keep(this.ctx.createBufferSource());
    n.buffer = this.desk.materials.sounds[what];
    n.loop = true;
    n.playbackRate.value = rate;
    n.start(this.at);
    return n;
  }

  /** 끊기지 않는 음. */
  drone(wave: OscillatorType, f: number): OscillatorNode {
    const o = this.keep(this.ctx.createOscillator());
    o.type = wave;
    o.frequency.value = f;
    o.start(this.at);
    return o;
  }

  /** 처음에는 잠긴 손잡이. */
  knob(to: AudioNode | AudioParam = this.dry, value = 0): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = value;
    if ('setTargetAtTime' in to) g.connect(to);
    else g.connect(to);
    return g;
  }
}
