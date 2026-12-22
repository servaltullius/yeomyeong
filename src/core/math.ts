export const DEG = Math.PI / 180;
export const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
/** 프레임 속도와 상관없이 같은 빠르기로 따라가는 비율. */
export const follow = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
export const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export type EaseName = 'linear' | 'in' | 'in3' | 'out' | 'out3' | 'inout' | 'hold';
export const EASE: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t,
  in3: (t) => t * t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  out3: (t) => 1 - (1 - t) ** 3,
  inout: (t) => t * t * (3 - 2 * t),
  hold: (t) => (t < 1 ? 0 : 1),
};

/** 감쇠 용수철. 충격을 받은 부위가 밀렸다가 제자리로 돌아온다. */
export class Spring {
  value = 0;
  velocity = 0;
  constructor(private readonly stiffness: number, private readonly damping: number) {}
  kick(v: number): void { this.velocity += v; }
  step(target: number, dt: number): number {
    const n = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.velocity += (-(this.value - target) * this.stiffness - this.velocity * this.damping) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
  reset(): void { this.value = 0; this.velocity = 0; }
}

export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
