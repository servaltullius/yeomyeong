import { makeMaterials, type MaterialName, type Materials } from './materials';

/** 여기까지는 그대로 내보내고, 넘치면 PEAK에 닿기 전에 눌린다. */
const KNEE = 0.62;
const PEAK = 0.96;
const LOUD = 0.9;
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

/** 모든 소리가 모이는 자리. 되울림과 크기 제한을 맡는다. */
export class Desk {
  readonly bus: GainNode;
  readonly wet: GainNode;
  private readonly out: GainNode;
  /** 녹음마다 방금 튼 변형. */
  private readonly last = new Map<string, number>();

  constructor(
    readonly ctx: BaseAudioContext,
    readonly materials: Materials = makeMaterials(ctx.sampleRate),
    readonly random: () => number = Math.random,
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = LOUD;
    this.bus = ctx.createGain();
    this.bus.connect(this.out);
    // 압축기는 쓰지 않는다. 때리는 첫 순간을 눌러, 가장 센 때가 5ms에서 60ms 뒤로 밀린다(__dev.ear로 쟀다).
    // 넘친 만큼만 둥글게 눌러 스피커에서 찢어지지 않게 한다
    const half = ctx.createGain();
    half.gain.value = 0.5;
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = CEILING;
    this.out.connect(half);
    half.connect(ceiling);
    ceiling.connect(ctx.destination);

    this.wet = ctx.createGain();
    this.wet.gain.value = 0.3;
    const room = ctx.createConvolver();
    room.buffer = this.materials.room;
    this.wet.connect(room);
    room.connect(this.bus);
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

  mute(on: boolean): void {
    this.out.gain.setTargetAtTime(on ? 0 : LOUD, this.ctx.currentTime, 0.05);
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
  pass?: 'low' | 'high' | 'band';
  sweep?: readonly number[];
  q?: number;
  /** 틀 때마다 빠르기를 조금씩 흔들지 않는다. */
  steady?: boolean;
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

const PASS = { low: 'lowpass', high: 'highpass', band: 'bandpass' } as const;

/** 소리 하나. 겹겹이 쌓은 조각을 한 덩어리로 다루어, 크기를 맞추거나 중간에 끊을 수 있다. */
export class Voice {
  /** 그대로 나가는 입구와 찌그러지는 입구. */
  readonly dry: GainNode;
  readonly dirt: GainNode;
  private readonly send: GainNode;
  private readonly sources = new Set<AudioScheduledSourceNode>();

  constructor(
    private readonly desk: Desk,
    readonly at: number,
    level = 1,
  ) {
    const { ctx } = desk;
    this.dry = ctx.createGain();
    this.dry.gain.value = level;
    this.dry.connect(desk.bus);
    this.send = ctx.createGain();
    this.send.gain.value = level;
    this.send.connect(desk.wet);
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

  /** 부드럽게 끊는다. */
  fade(seconds: number): void {
    const now = this.ctx.currentTime;
    for (const g of [this.dry, this.send]) g.gain.setTargetAtTime(0, now, seconds / 4);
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
    if (buffer) this.spin(t, buffer, o, false);
  }

  private spin(t: number, buffer: AudioBuffer, o: Strike, loop: boolean): void {
    const at = this.at + t;
    const n = this.keep(this.ctx.createBufferSource());
    n.buffer = buffer;
    const rate = o.steady ? o.rate : o.rate * (0.96 + this.random() * 0.08);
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
