import { rng } from '../core/math';
import type { Tapes } from './tapes';

/** 계산으로 미리 만들어 두는 재료 소리. */
export type MaterialName =
  | 'white' | 'brown'
  | 'panel' | 'sheet' | 'lid' | 'slab'
  | 'hull' | 'anvil' | 'scrap' | 'gravel' | 'scrape';

export interface Materials {
  readonly sounds: Readonly<Record<MaterialName, AudioBuffer>>;
  /** 녹음으로 만든 소리. 읽어 들이는 동안에는 비어 있다. */
  readonly tapes: Tapes;
  /** 넓은 공터와 먼 건물의 되울림. */
  readonly room: AudioBuffer;
}

interface Mode { f: number; amp: number; decay: number; phase?: number }

/** 잦아드는 사인 하나를 더한다. 표본마다 sin을 부르지 않고 점화식으로 돌린다. */
function sing(d: Float32Array, rate: number, start: number, { f, amp, decay, phase = 0 }: Mode): void {
  if (f >= rate * 0.46) return;
  const w = (2 * Math.PI * f) / rate;
  const r = Math.exp(-decay / rate);
  const k = 2 * r * Math.cos(w);
  let a = amp * Math.sin(phase);
  let b = amp * r * Math.sin(phase + w);
  // 들리지 않을 만큼 작아지면 그만둔다
  const end = Math.min(d.length, start + Math.ceil((rate * 9) / decay));
  for (let i = start; i < end; i++) {
    d[i]! += a;
    const c = k * b - r * r * a;
    a = b;
    b = c;
  }
}

/** 가장 큰 곳을 1로 맞춘다. 되풀이할 소리가 아니면 앞뒤를 살짝 깎아 딱 소리를 막는다. */
function level(d: Float32Array, fadeIn: number, loop = false): Float32Array {
  let top = 1e-9;
  for (const x of d) top = Math.max(top, Math.abs(x));
  const tail = Math.min(2000, d.length >> 2);
  for (let i = 0; i < d.length; i++) d[i]! *= (1 / top) * (loop ? 1 : Math.min(1, i / fadeIn) * Math.min(1, (d.length - 1 - i) / tail));
  return d;
}

/** 이어 붙여 되풀이해도 이음매가 들리지 않게 끝을 처음에 섞는다. */
function seamless(d: Float32Array, over: number): Float32Array {
  const n = d.length - over;
  const out = d.slice(0, n);
  for (let i = 0; i < over; i++) {
    const k = i / over;
    out[i] = d[i]! * Math.sqrt(k) + d[n + i]! * Math.sqrt(1 - k);
  }
  return out;
}

export function makeMaterials(rate: number): Materials {
  const make = (seconds: number, draw: (d: Float32Array) => Float32Array | void): AudioBuffer => {
    const d = new Float32Array(Math.floor(rate * seconds));
    const out = draw(d) ?? d;
    const buffer = new AudioBuffer({ length: out.length, sampleRate: rate, numberOfChannels: 1 });
    buffer.getChannelData(0).set(out);
    return buffer;
  };

  const white = make(2, (d) => {
    const r = rng(11);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  });
  const brown = make(4, (d) => {
    const r = rng(12);
    let v = 0;
    for (let i = 0; i < d.length; i++) {
      v = (v + (r() * 2 - 1) * 0.04) / 1.004;
      d[i] = v * 3.2;
    }
  });

  /** 두꺼운 철판을 때린 울림. 어긋난 배음 여러 개가 따로 잦아든다. */
  const plate = (base: number, seconds: number, seed: number): AudioBuffer => make(seconds, (d) => {
    let s = seed;
    const r = (): number => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let m = 0; m < 26; m++) {
      const f = base * (1 + m * 0.83 + m * m * 0.071 + r() * 0.5);
      const amp = (0.7 + r() * 0.6) / (1 + m * 0.22);
      const decay = 2.1 + m * 0.42 + r() * 1.6;
      sing(d, rate, 0, { f, amp, decay, phase: r() * 6.28 });
    }
    let top = 0;
    for (const x of d) top = Math.max(top, Math.abs(x));
    for (let i = 0; i < d.length; i++) d[i]! *= Math.min(1, i / 40) / top;
  });

  /** 속이 빈 커다란 선체. 낮은 울림이 오래 남고 높은 소리는 바로 죽는다. */
  const hull = make(3.4, (d) => {
    const r = rng(21);
    for (let m = 0; m < 18; m++) {
      const f = 36 * (1 + m * 0.62 + m * m * 0.09) * (1 + (r() - 0.5) * 0.06);
      const amp = 1 / (1 + m * 0.34);
      const decay = 1.3 + m * m * 0.11;
      // 살짝 어긋난 한 쌍이 천천히 맥놀이한다
      sing(d, rate, 0, { f, amp, decay, phase: r() * 6.28 });
      sing(d, rate, 0, { f: f * (1.006 + r() * 0.012), amp: amp * 0.7, decay: decay * 1.1, phase: r() * 6.28 });
    }
    return level(d, 60);
  });

  /** 모루. 높고 단단한 쇠. */
  const anvil = make(2.6, (d) => {
    const r = rng(22);
    for (const [k, amp, decay] of [[1, 0.8, 2.2], [2.32, 1, 2.6], [3.87, 0.8, 3.4], [5.93, 0.72, 4.2], [8.61, 0.5, 6], [11.4, 0.42, 8], [15.7, 0.3, 12], [21, 0.24, 18]] as const) {
      const f = 318 * k;
      sing(d, rate, 0, { f, amp, decay, phase: r() * 6.28 });
      sing(d, rate, 0, { f: f * (1.002 + r() * 0.004), amp: amp * 0.6, decay: decay * 1.2, phase: r() * 6.28 });
    }
    return level(d, 12);
  });

  /** 뜯긴 쇳조각이 바닥에 쏟아져 튄다. */
  const scrap = make(1.9, (d) => {
    const r = rng(23);
    for (let i = 0; i < 46; i++) {
      const t = r() ** 1.5 * 1.5;
      const big = r() ** 2.4;
      const f = 480 + (1 - big) * 2600 * (0.4 + r());
      const amp = (0.25 + big) * Math.exp(-t * 1.5);
      for (let m = 0; m < 5; m++) sing(d, rate, Math.floor(t * rate), { f: f * (1 + m * 0.71 + r() * 0.4), amp: amp / (1 + m * 0.5), decay: 16 + m * 9 + r() * 24 });
    }
    return level(d, 40);
  });

  /** 콘크리트가 부서져 구른다. */
  const gravel = make(1.7, (d) => {
    const r = rng(24);
    for (let i = 0; i < 420; i++) {
      const t = r() ** 1.9 * 1.45;
      const big = r() ** 5;
      const amp = (0.12 + big) * Math.exp(-t * 2.1);
      const f = 260 + (1 - big) * 2300 * r();
      const start = Math.floor(t * rate);
      const len = Math.floor(rate * (0.004 + big * 0.022));
      let low = 0;
      const k = Math.min(1, (f * 6.28) / rate);
      for (let n = 0; n < len && start + n < d.length; n++) {
        low += (r() * 2 - 1 - low) * k;
        d[start + n]! += low * amp * (1 - n / len) ** 2 * 3;
      }
      sing(d, rate, start, { f, amp: amp * 0.35, decay: 90 + r() * 90 });
    }
    return level(d, 40);
  });

  /** 쇠가 걸렸다 미끄러지기를 되풀이하며 긁힌다. */
  const scrape = make(1.5, (d) => {
    const r = rng(25);
    const body = [410, 673, 1130, 1790, 2740, 4150].map((f) => ({ f: f * (0.97 + r() * 0.06), amp: 0.5 + r() * 0.5 }));
    let t = 0;
    while (t < 1.5) {
      const grip = 0.35 + r() ** 2 * 0.9;
      for (const [i, m] of body.entries()) sing(d, rate, Math.floor(t * rate), { f: m.f * (0.985 + r() * 0.03), amp: (m.amp * grip) / (1 + i * 0.22), decay: 70 + i * 34, phase: r() * 6.28 });
      t += 0.0055 + r() ** 2 * 0.014;
    }
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      low += (r() * 2 - 1 - low) * 0.32;
      d[i]! += low * 0.5;
    }
    return level(seamless(d, Math.floor(rate * 0.12)), 0, true);
  });

  const room = new AudioBuffer({ length: Math.floor(rate * 2.6), sampleRate: rate, numberOfChannels: 2 });
  for (let c = 0; c < 2; c++) {
    const r = rng(31 + c);
    const d = room.getChannelData(c);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / rate;
      const k = 0.5 * Math.exp(-t * 1.1) + 0.03;
      low += (r() * 2 - 1 - low) * k;
      const slap = Math.exp(-(((t - 0.11 - c * 0.017) / 0.012) ** 2)) * 1.6 + Math.exp(-(((t - 0.27 + c * 0.021) / 0.02) ** 2));
      d[i] = low * (Math.exp(-t * 2.4) * 0.55 + slap) * 0.5;
    }
  }

  return {
    sounds: { white, brown, panel: plate(61, 1.6, 5), sheet: plate(83, 1.95, 102), lid: plate(118, 2.3, 199), slab: plate(47, 2.65, 296), hull, anvil, scrap, gravel, scrape },
    tapes: new Map(),
    room,
  };
}
