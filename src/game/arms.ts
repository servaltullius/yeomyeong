// 여명이 싣는 무기. 자리마다 계열이 다르면 다른 무기가 된다.
import { tr } from '../core/tongue';
import { LORE } from '../lore';
import { COMBOS, type Attack } from '../mech/motions';
import type { Line, Slot } from '../parts/catalog';
import type { Mount } from './events';
import type { RoundSpec } from './rounds';

/** 무기마다 실리는 자리. */
export const SEAT = { gun: 'arms', pod: 'shoulders', cannon: 'back' } as const satisfies Readonly<Record<Mount, Slot>>;
/** 자리마다 함께 실려 오는 무기. */
export const CARRIES: Readonly<Partial<Record<Slot, Mount>>> = Object.fromEntries(Object.entries(SEAT).map(([mount, slot]) => [slot, mount]));

interface WeaponInfo {
  round: RoundSpec;
}

export interface GunSpec extends WeaponInfo {
  /** 한 번 쏘고 다음까지(초). */
  every: number;
  /** 한 번에 나가는 수. */
  pellets: number;
  /** 흩어지는 정도(라디안). */
  spread: number;
  mag: number;
  reload: number;
}

export interface PodSpec extends WeaponInfo {
  count: number;
  /** 한 발씩 나가는 간격. */
  gap: number;
  cool: number;
}

export interface CannonSpec extends WeaponInfo {
  /** 버티기 시작해서 쏘기까지, 그리고 몸이 풀릴 때까지. */
  aim: number;
  brace: number;
  cool: number;
  /** 되밀리는 빠르기. */
  kick: number;
}

const missile = { wait: 0.22, turn: 5.2, accel: 190, top: 150 } as const;

/** 팔 계열이 정한다. */
export const GUNS: Readonly<Record<Line, GunSpec>> = {
  dawn: {
    round: { kind: 'slug', speed: 330, life: 0.62, damage: 7, impact: 1.5, girth: 0.5 },
    every: 0.1, pellets: 1, spread: 0.009, mag: 36, reload: 1.7,
  },
  mute: {
    round: { kind: 'pellet', speed: 250, life: 0.3, damage: 7.5, impact: 2.2, girth: 0.4 },
    every: 0.68, pellets: 10, spread: 0.085, mag: 7, reload: 2.3,
  },
  after: {
    round: { kind: 'bolt', speed: 520, life: 0.45, damage: 17, impact: 2, girth: 0.6 },
    every: 0.21, pellets: 1, spread: 0.002, mag: 14, reload: 1.5,
  },
};

/** 어깨 계열이 정한다. */
export const PODS: Readonly<Record<Line, PodSpec>> = {
  dawn: {
    round: { kind: 'missile', speed: 46, life: 3.2, damage: 15, impact: 4.6, girth: 0.9, blast: 3, home: missile },
    count: 8, gap: 0.055, cool: 6,
  },
  mute: {
    round: { kind: 'torpedo', speed: 30, life: 4.4, damage: 74, impact: 26, girth: 1.4, blast: 7, home: { wait: 0.35, turn: 3, accel: 105, top: 112 } },
    count: 2, gap: 0.24, cool: 8,
  },
  after: {
    round: { kind: 'missile', speed: 62, life: 2.6, damage: 7.5, impact: 2.3, girth: 0.8, blast: 2.4, home: { wait: 0.14, turn: 6.4, accel: 240, top: 175 } },
    count: 16, gap: 0.03, cool: 5.6,
  },
};

/** 등 계열이 정한다. */
export const CANNONS: Readonly<Record<Line, CannonSpec>> = {
  dawn: {
    round: { kind: 'shell', speed: 215, life: 1.4, damage: 165, impact: 44, girth: 1, blast: 8 },
    aim: 0.26, brace: 0.62, cool: 7, kick: 30,
  },
  mute: {
    round: { kind: 'shell', speed: 175, life: 1.8, damage: 270, impact: 78, girth: 1.4, blast: 11 },
    aim: 0.46, brace: 0.95, cool: 10.5, kick: 46,
  },
  after: {
    round: { kind: 'rail', speed: 900, life: 0.32, damage: 180, impact: 30, girth: 0.9 },
    aim: 0.16, brace: 0.36, cool: 6.4, kick: 20,
  },
};

/** 다리 계열이 정하는 움직임. 무게가 하는 몫은 parts/build.ts가 따로 곱한다. */
export interface LegSpec {
  what: string;
  /** 오르는 빠르기와 떠 있을 때 드는 에너지. */
  climb: number;
  drain: number;
  /** 버티는 균형. */
  firm: number;
}
export const LEGS: Readonly<Record<Line, LegSpec>> = {
  dawn: { what: tr('땅과 하늘을 고르게 쓴다', 'Even on the ground and in the air'), climb: 1, drain: 1, firm: 1 },
  mute: { what: tr('느리게 오르지만 좀처럼 균형을 잃지 않는다', 'Slow to climb, but hard to throw off balance'), climb: 0.85, drain: 1.12, firm: 1.36 },
  after: { what: tr('빠르게 솟고 오래 떠 있다. 충격에는 약하다', 'Rises fast and stays up long. Weak to impact'), climb: 1.16, drain: 0.8, firm: 0.86 },
};

/** 칼 계열이 정하는 버릇. */
export interface EdgeSpec {
  /** 이어 베는 차례. */
  combo: readonly Attack[];
  /** 다 쓴 칼이 식는 시간과, 한 번 벨 때 균형을 깎는 힘. */
  rest: number;
  crush: number;
  /** 한 번 벨 때의 피해와, 휘두르는 빠르기. 모아치기는 빼고 곱한다. */
  bite: number;
  pace: number;
}
export const EDGES: Readonly<Record<Line, EdgeSpec>> = {
  dawn: { combo: COMBOS.dawn, rest: 1, crush: 1, bite: 1, pace: 1 },
  mute: { combo: COMBOS.mute, rest: 1.25, crush: 1.3, bite: 1.25, pace: 0.88 },
  after: { combo: COMBOS.after, rest: 0.72, crush: 0.88, bite: 0.88, pace: 1.12 },
};

/** 다리와 칼의 계열이 정하는 버릇을 한 줄로 적는다. 무기의 이름과 설명은 lore.ts에 있다. */
export function gear(slot: 'legs' | 'blade', line: Line): string {
  return slot === 'legs' ? LEGS[line].what : LORE.edges[line];
}

/** 무기 하나를 무엇으로 싣고, 얼마나 센가. */
export interface Fit {
  line: Line;
  power: number;
}
export type Kit = Readonly<Record<Mount, Fit>> & { readonly legs: Line; readonly edge: Line };

export const STOCK_KIT: Kit = { gun: { line: 'dawn', power: 1 }, pod: { line: 'dawn', power: 1 }, cannon: { line: 'dawn', power: 1 }, legs: 'dawn', edge: 'dawn' };

/** 무기 셋의 장전 상태. */
export class Rack {
  gun: GunSpec = GUNS.dawn;
  pod: PodSpec = PODS.dawn;
  cannon: CannonSpec = CANNONS.dawn;
  /** 탄창에 남은 수, 다음 발까지, 장전이 끝날 때까지. */
  left = 0;
  private next = 0;
  private filling = 0;
  /** 어깨에서 아직 나가지 않은 유도탄과, 다음 한 발까지. */
  queued = 0;
  private gap = 0;
  private podCool = 0;
  private cannonCool = 0;

  fit(kit: Kit): void {
    this.gun = GUNS[kit.gun.line];
    this.pod = PODS[kit.pod.line];
    this.cannon = CANNONS[kit.cannon.line];
    this.reset();
  }

  /** 싸우는 도중에 한 자리만 갈아 끼운다. 새것은 가득 찬 채로 오고, 다른 자리는 건드리지 않는다. */
  swap(mount: Mount, line: Line): void {
    if (mount === 'gun') {
      this.gun = GUNS[line];
      this.left = this.gun.mag;
      this.next = this.filling = 0;
    } else if (mount === 'pod') {
      this.pod = PODS[line];
      this.queued = 0;
      this.gap = this.podCool = 0;
    } else {
      this.cannon = CANNONS[line];
      this.cannonCool = 0;
    }
  }

  reset(): void {
    this.left = this.gun.mag;
    this.next = this.filling = this.gap = this.podCool = this.cannonCool = 0;
    this.queued = 0;
  }

  /** 쓸 수 있는 정도(0~1). 1이면 바로 쏠 수 있다. */
  ready(mount: Mount): number {
    if (mount === 'gun') return this.filling > 0 ? 1 - this.filling / this.gun.reload : 1;
    if (mount === 'pod') return this.queued > 0 ? 0 : 1 - this.podCool / this.pod.cool;
    return 1 - this.cannonCool / this.cannon.cool;
  }

  get reloading(): boolean {
    return this.filling > 0;
  }

  /** 시간을 흘리고, 막 장전이 끝난 것을 알린다. pace는 채우는 빠르기다. 전력이 모자라면 느리다. */
  tick(dt: number, pace: number, loaded: (mount: Mount) => void): void {
    // 한 걸음 안에서 남은 시간은 다음 발로 넘긴다. 버리면 화면이 느릴수록 연발도 느려진다
    this.next = Math.max(this.next - dt, -dt);
    this.gap = Math.max(this.gap - dt, -dt);
    const fill = dt * pace;
    if (this.filling > 0) {
      this.filling -= fill;
      if (this.filling <= 0) {
        this.filling = 0;
        this.left = this.gun.mag;
        loaded('gun');
      }
    }
    if (this.podCool > 0 && this.queued === 0) {
      this.podCool = Math.max(0, this.podCool - fill);
      if (this.podCool === 0) loaded('pod');
    }
    if (this.cannonCool > 0) {
      this.cannonCool = Math.max(0, this.cannonCool - fill);
      if (this.cannonCool === 0) loaded('cannon');
    }
  }

  /** 이번 걸음에 한 발 나가나. 탄창이 비면 스스로 장전한다. */
  pull(): boolean {
    if (this.filling > 0 || this.next > 0 || this.left <= 0) return false;
    this.next += this.gun.every;
    if (--this.left === 0) this.filling = this.gun.reload;
    return true;
  }

  /** 어깨의 유도탄을 모두 내보내기 시작한다. */
  loose(): boolean {
    if (this.queued > 0 || this.podCool > 0) return false;
    this.queued = this.pod.count;
    this.podCool = this.pod.cool;
    this.gap = 0;
    return true;
  }

  /** 다음 유도탄이 나갈 차례면 그 순서를 돌려준다. */
  shed(): number | null {
    if (this.queued === 0 || this.gap > 0) return null;
    this.gap += this.pod.gap;
    this.queued--;
    return this.pod.count - 1 - this.queued;
  }

  spendCannon(): boolean {
    if (this.cannonCool > 0) return false;
    this.cannonCool = this.cannon.cool;
    return true;
  }
}
