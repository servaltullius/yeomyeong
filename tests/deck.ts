import { Desk } from '../src/audio/desk';
import type { Materials } from '../src/audio/materials';
import { rng } from '../src/core/math';

/** 진짜 소리 장치가 거절하거나 조용히 망가지는 값을 바로 드러내는 가짜. */
export class FakeParam {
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
  cancelScheduledValues(t: number): void {
    if (!Number.isFinite(t) || t < 0) throw new Error(`때가 잘못됐다: ${t}`);
    this.when = Math.min(this.when, t);
  }
}

export interface Source {
  begun: number;
  skipped: number;
  ended: number;
  loop: boolean;
  loopStart?: number;
  playbackRate?: FakeParam;
}

/** 소리 장치와 믹서. names는 이미 풀어 둔 녹음의 이름이다. */
export function fake(names: readonly string[]) {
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
  const tapes = new Map(names.map((name) => [name, [1, 2, 3].map((n) => ({ duration: 1, name, n }))]));
  const materials = { sounds: new Proxy({}, { get: () => ({ duration: 2 }) }), tapes, room: { sampleRate: 48000 } } as unknown as Materials;
  return { ctx, sources, desk: new Desk(ctx as unknown as BaseAudioContext, materials, rng(3)) };
}
