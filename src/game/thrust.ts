import type { Build } from '../parts/build';

/** 에너지의 쓰임. 여명의 화로가 담는 양이 100이고, 시간은 초다. */
export const ENERGY = {
  dash: 15, rise: 21, assault: 17, spool: 5, chase: 9,
  /** 1초에 차는 양. 땅을 밟고 있으면 훨씬 빠르다. */
  ground: 78, air: 15,
  /** 쓰고 나서 다시 차기 시작할 때까지. 바닥까지 쓰면 길어진다. */
  wait: 0.4, dry: 1.35,
} as const;

/** 위아래 움직임. */
export const FLIGHT = {
  /** 땅을 박차는 빠르기와, 톡 눌러도 오르는 시간. */
  leap: 30, least: 0.17,
  ascend: 31, lift: 125,
  /** 달리며 떠 있을 때와 가만히 떠 있을 때 가라앉는 빠르기, 떨어지는 세기. */
  glide: 11, sink: 25, gravity: 68,
  ceiling: 58,
} as const;

/** 추진기가 나눠 쓰는 에너지. 남아 있기만 하면 모자라도 한 번은 쓸 수 있고, 그러면 바닥난다. */
export class Energy {
  /** 화로가 담는 양. 여명의 것이 100이다. */
  full = 100;
  left = 100;
  private wait = 0;
  /** 차는 빠르기와, 다시 차기까지 기다리는 시간의 배율. */
  private flow = 1;
  private pause = 1;

  /** 단 화로에 맞춘다. 남은 양은 담는 양에 대한 비율을 지킨다. */
  fit({ capacity, regen, wait }: Pick<Build, 'capacity' | 'regen' | 'wait'>): void {
    this.left *= capacity / this.full;
    this.full = capacity;
    this.flow = regen;
    this.pause = wait;
  }

  reset(): void {
    this.left = this.full;
    this.wait = 0;
  }

  /** 바닥나서 다시 차기를 기다리는 중인가. */
  get dry(): boolean {
    return this.left <= 0;
  }

  /** 한 번에 쓴다. 바닥나 있으면 쓰지 못한다. */
  spend(amount: number): boolean {
    if (this.dry) return false;
    this.left = Math.max(0, this.left - amount);
    this.wait = Math.max(this.wait, (this.dry ? ENERGY.dry : ENERGY.wait) * this.pause);
    return true;
  }

  rest(dt: number, grounded: boolean): void {
    this.wait -= dt;
    if (this.wait > 0) return;
    this.left = Math.min(this.full, this.left + (grounded ? ENERGY.ground : ENERGY.air) * this.flow * dt);
  }
}
