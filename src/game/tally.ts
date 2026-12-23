// 출격 한 번에 쌓이는 셈과, 쓰러진 뒤 이어서 설 문. 화면은 보지 않는다.
import type { Haul, Stock } from '../parts/hangar';
import { alike, issued, outfit, type Outfit, type Part } from '../parts/part';
import type { BattleEvent } from './events';

/** 결과 화면이 그리는 싸움의 고비. 크게 맞거나, 수리하거나, 뜯거나, 박거나, 문에서 다시 선 때다. */
export interface Beat {
  readonly at: number;
  readonly kind: 'hurt' | 'mend' | 'tear' | 'graft' | 'stand';
  readonly part?: Part;
}

/** 한 번에 최대 내구의 이만큼 넘게 깎이면 결과 화면에 적어 둘 만큼 크게 맞은 것이다. */
export const DEEP = 0.06;

/** 여명이 크게 맞은 일인가. 쌓인 충격에 굳은 것은 그 충격을 준 탄이나 파동이 따로 알리므로 다시 세지 않는다. */
export const deep = (e: BattleEvent, max: number): boolean => ((e.type === 'hurt' && e.blow) || e.type === 'scour' || (e.type === 'bite' && e.who === 'hero')) && e.damage > max * DEEP;

/** 내구를 적어 두는 간격(초). */
export const SAMPLE = 1;

/** 출격 한 번에 쌓이는 것. 쓰러져 문에서 다시 서도 이어진다. */
export interface Run {
  seconds: number;
  /** SAMPLE초마다의 내구(0~1)와, 그 사이의 고비들. */
  life: readonly number[];
  beats: readonly Beat[];
  hurt: number;
  best: number;
  /** 부순 기계와, 문에서 다시 선 횟수. */
  wrecks: number;
  retries: number;
  /** 문지기가 진 짐을 얻었나. */
  prized: boolean;
  got: Haul;
  /** got.gained 가운데 이번에 서기 전에 얻은 수. 창고가 넘칠 때 이번에 얻은 것만 지킨다. */
  before: number;
  /** 나갈 때의 차림. 싸우다 박은 것을 되돌릴 때 쓴다. */
  left: Outfit;
}

type Plan = Pick<Stock, 'rival' | 'danger' | 'sortie'>;
type Leaving = Plan & Pick<Stock, 'worn'>;

/** 쓰러진 임무. */
interface Halt {
  readonly passed: number;
  /** 쓰러질 때의 차림. */
  readonly worn: Outfit;
  readonly run: Run;
}

const keyOf = ({ rival, danger }: Plan): string => `${rival}/${danger}`;

const begun = (left: Outfit): Run => ({ left, before: 0, seconds: 0, life: [], beats: [], hurt: 0, best: 0, wrecks: 0, retries: 0, prized: false, got: { gained: [], broken: [], dropped: [], opened: null } });

export class Tally {
  run = begun(outfit(issued));
  /** 상대와 위험 단계마다 하나씩. 다른 임무를 하고 와도 남는다. */
  private readonly halts = new Map<string, Halt>();

  /** 이 계획으로 나가면 이어서 설 수 있는 문. 같은 상대와 위험 단계에서 쓰러진 적이 없으면 0이다. */
  gate(plan: Plan): number {
    return plan.sortie === 'raid' ? (this.halts.get(keyOf(plan))?.passed ?? 0) : 0;
  }

  /** 출격한다. 문에서 이어 서면 지금까지 싸운 것에 이어서 센다. */
  start(plan: Leaving, passed: number): void {
    const halt = this.halts.get(keyOf(plan));
    if (passed > 0 && halt) {
      const { run, worn } = halt;
      // 쓰러진 뒤 공방에서 갈아입었으면 그것이 나갈 때의 차림이다
      this.run = { ...run, beats: [...run.beats, { at: run.seconds, kind: 'stand' }], retries: run.retries + 1, before: run.got.gained.length, left: alike(worn, plan.worn) ? run.left : plan.worn };
    } else this.run = begun(plan.worn);
    if (plan.sortie === 'raid') this.halts.delete(keyOf(plan));
  }

  /** 싸운 시간이 흘렀다. left는 남은 내구(0~1)다. */
  pass(dt: number, left: number): void {
    const { run } = this;
    run.seconds += dt;
    const due = Math.floor(run.seconds / SAMPLE) + 1 - run.life.length;
    if (due > 0) run.life = [...run.life, ...Array<number>(due).fill(Math.max(left, 0))];
  }

  /** 고비를 적는다. */
  note(kind: Beat['kind'], part?: Part): void {
    const { run } = this;
    run.beats = [...run.beats, { at: run.seconds, kind, part }];
  }

  /** 끝났다. passed는 임무에서 넘은 문의 수이고, 결투였으면 null이다. hurt와 best는 이번에 선 동안의 것이다. */
  finish(plan: Leaving, end: 'win' | 'lose' | 'quit', passed: number | null, hurt: number, best: number): Run {
    this.run = { ...this.run, hurt: this.run.hurt + hurt, best: Math.max(this.run.best, best) };
    if (end === 'lose' && passed) this.halts.set(keyOf(plan), { passed, worn: plan.worn, run: this.run });
    return this.run;
  }
}
