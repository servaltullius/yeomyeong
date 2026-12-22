// 출격 한 번에 쌓이는 셈과, 쓰러진 뒤 이어서 설 문. 화면은 보지 않는다.
import type { Haul, Stock } from '../parts/hangar';

/** 출격 한 번에 쌓이는 것. 쓰러져 문에서 다시 서도 이어진다. */
export interface Run {
  seconds: number;
  hurt: number;
  best: number;
  /** 부순 기계와, 문에서 다시 선 횟수. */
  wrecks: number;
  retries: number;
  /** 방벽에게서 부품을 얻었나. 다시 서서 또 부숴도 한 번만 준다. */
  prized: boolean;
  got: Haul;
}

type Plan = Pick<Stock, 'rival' | 'danger' | 'sortie'>;

/** 쓰러진 임무. */
interface Halt {
  readonly passed: number;
  readonly run: Run;
}

const keyOf = ({ rival, danger }: Plan): string => `${rival}/${danger}`;

const begun = (): Run => ({ seconds: 0, hurt: 0, best: 0, wrecks: 0, retries: 0, prized: false, got: { gained: [], dropped: [], opened: null } });

export class Tally {
  run = begun();
  /** 상대와 위험 단계마다 하나씩. 다른 임무를 하고 와도 남는다. */
  private readonly halts = new Map<string, Halt>();

  /** 이 계획으로 나가면 이어서 설 수 있는 문. 같은 상대와 위험 단계에서 쓰러진 적이 없으면 0이다. */
  gate(plan: Plan): number {
    return plan.sortie === 'raid' ? (this.halts.get(keyOf(plan))?.passed ?? 0) : 0;
  }

  /** 출격한다. 문에서 이어 서면 지금까지 싸운 것에 이어서 센다. */
  start(plan: Plan, passed: number): void {
    const halt = this.halts.get(keyOf(plan));
    this.run = passed > 0 && halt ? { ...halt.run, retries: halt.run.retries + 1 } : begun();
    if (plan.sortie === 'raid') this.halts.delete(keyOf(plan));
  }

  /** 끝났다. passed는 임무에서 넘은 문의 수이고, 결투였으면 null이다. hurt와 best는 이번에 선 동안의 것이다. */
  finish(plan: Plan, end: 'win' | 'lose' | 'quit', passed: number | null, hurt: number, best: number): Run {
    this.run = { ...this.run, hurt: this.run.hurt + hurt, best: Math.max(this.run.best, best) };
    if (end === 'lose' && passed) this.halts.set(keyOf(plan), { passed, run: this.run });
    return this.run;
  }
}
