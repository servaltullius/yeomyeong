// 여명이 싣는 무기. 자리마다 계열이 다르면 다른 무기가 된다.
import type { Line, Slot } from '../parts/catalog';
import type { Mount } from './events';
import type { RoundSpec } from './rounds';

interface WeaponInfo {
  name: string;
  what: string;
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
    name: '연사포', what: '멀리서도 고르게 맞고 균형을 꾸준히 깎는다',
    round: { kind: 'slug', speed: 330, life: 0.62, damage: 7, impact: 1.5, girth: 0.5 },
    every: 0.1, pellets: 1, spread: 0.009, mag: 36, reload: 1.7,
  },
  mute: {
    name: '산탄포', what: '가까울수록 균형을 크게 깎는다',
    round: { kind: 'pellet', speed: 250, life: 0.3, damage: 7.5, impact: 2.2, girth: 0.4 },
    every: 0.68, pellets: 10, spread: 0.085, mag: 7, reload: 2.3,
  },
  after: {
    name: '광선포', what: '빠르고 아프지만 균형은 덜 깎는다',
    round: { kind: 'bolt', speed: 520, life: 0.45, damage: 17, impact: 2, girth: 0.6 },
    every: 0.21, pellets: 1, spread: 0.002, mag: 14, reload: 1.5,
  },
};

/** 어깨 계열이 정한다. */
export const PODS: Readonly<Record<Line, PodSpec>> = {
  dawn: {
    name: '추적 유도탄', what: '여덟 발이 솟았다가 적에게 꽂힌다',
    round: { kind: 'missile', speed: 46, life: 3.2, damage: 15, impact: 4.6, girth: 0.9, blast: 3, home: missile },
    count: 8, gap: 0.055, cool: 6,
  },
  mute: {
    name: '대형 유도탄', what: '느린 두 발. 맞으면 균형이 크게 깎인다',
    round: { kind: 'torpedo', speed: 30, life: 4.4, damage: 74, impact: 26, girth: 1.4, blast: 7, home: { wait: 0.35, turn: 3, accel: 105, top: 112 } },
    count: 2, gap: 0.24, cool: 8,
  },
  after: {
    name: '분산 유도탄', what: '열여섯 발이 사방에서 한꺼번에 모인다',
    round: { kind: 'missile', speed: 62, life: 2.6, damage: 7.5, impact: 2.3, girth: 0.8, blast: 2.4, home: { wait: 0.14, turn: 6.4, accel: 240, top: 175 } },
    count: 16, gap: 0.03, cool: 5.6,
  },
};

/** 등 계열이 정한다. */
export const CANNONS: Readonly<Record<Line, CannonSpec>> = {
  dawn: {
    name: '유탄포', what: '멈춰 서서 한 발. 땅에 맞아도 터진다',
    round: { kind: 'shell', speed: 215, life: 1.4, damage: 165, impact: 44, girth: 1, blast: 8 },
    aim: 0.26, brace: 0.62, cool: 7, kick: 30,
  },
  mute: {
    name: '파성포', what: '오래 버티고 쏘는 가장 무거운 한 발',
    round: { kind: 'shell', speed: 175, life: 1.8, damage: 270, impact: 78, girth: 1.4, blast: 11 },
    aim: 0.46, brace: 0.95, cool: 10.5, kick: 46,
  },
  after: {
    name: '관통포', what: '거의 멈추지 않고 쏘는 빛의 창',
    round: { kind: 'rail', speed: 900, life: 0.32, damage: 180, impact: 30, girth: 0.9 },
    aim: 0.16, brace: 0.36, cool: 6.4, kick: 20,
  },
};

/** 다리 계열이 정하는 움직임. */
export interface LegSpec {
  what: string;
  /** 오르는 빠르기와 떠 있을 때 드는 에너지. */
  climb: number;
  drain: number;
  /** 버티는 균형. */
  firm: number;
}
export const LEGS: Readonly<Record<Line, LegSpec>> = {
  dawn: { what: '땅과 하늘을 고르게 쓴다', climb: 1, drain: 1, firm: 1 },
  mute: { what: '느리게 오르지만 좀처럼 균형을 잃지 않는다', climb: 0.8, drain: 1.12, firm: 1.45 },
  after: { what: '빠르게 솟고 오래 떠 있다. 충격에는 약하다', climb: 1.22, drain: 0.8, firm: 0.82 },
};

/** 칼 계열이 정하는 버릇. */
export interface EdgeSpec {
  what: string;
  /** 다 쓴 칼이 식는 시간과, 한 번 벨 때 균형을 깎는 힘. */
  rest: number;
  crush: number;
}
export const EDGES: Readonly<Record<Line, EdgeSpec>> = {
  dawn: { what: '베는 힘과 식는 시간이 고르다', rest: 1, crush: 1 },
  mute: { what: '균형을 크게 깎고 천천히 식는다', rest: 1.25, crush: 1.3 },
  after: { what: '빨리 식어 자주 벤다', rest: 0.72, crush: 0.88 },
};

const WEAPONS: Partial<Record<Slot, Readonly<Record<Line, WeaponInfo>>>> = { arms: GUNS, shoulders: PODS, back: CANNONS };

/** 자리와 계열이 정하는 무기나 버릇을 한 줄로 적는다. */
export function gear(slot: Slot, line: Line): string {
  const weapon = WEAPONS[slot]?.[line];
  if (weapon) return `<b>${weapon.name}</b>${weapon.what}`;
  return (slot === 'legs' ? LEGS : EDGES)[line].what;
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

  /** 시간을 흘리고, 막 장전이 끝난 것을 알린다. */
  tick(dt: number, loaded: (mount: Mount) => void): void {
    this.next -= dt;
    this.gap -= dt;
    if (this.filling > 0) {
      this.filling -= dt;
      if (this.filling <= 0) {
        this.filling = 0;
        this.left = this.gun.mag;
        loaded('gun');
      }
    }
    if (this.podCool > 0 && this.queued === 0) {
      this.podCool = Math.max(0, this.podCool - dt);
      if (this.podCool === 0) loaded('pod');
    }
    if (this.cannonCool > 0) {
      this.cannonCool = Math.max(0, this.cannonCool - dt);
      if (this.cannonCool === 0) loaded('cannon');
    }
  }

  /** 이번 걸음에 한 발 나가나. 탄창이 비면 스스로 장전한다. */
  pull(): boolean {
    if (this.filling > 0 || this.next > 0 || this.left <= 0) return false;
    this.next = this.gun.every;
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
    this.gap = this.pod.gap;
    this.queued--;
    return this.pod.count - 1 - this.queued;
  }

  spendCannon(): boolean {
    if (this.cannonCool > 0) return false;
    this.cannonCool = this.cannon.cool;
    return true;
  }
}
